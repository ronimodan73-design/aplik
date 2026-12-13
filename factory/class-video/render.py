# מוזיאון הרגעים – הדגמה של 10 שניות. מפיק פריימים ל-ffmpeg
import numpy as np, cv2, math, random, subprocess, sys
from PIL import Image
from common import A, F, C, WORK, photos, group_photo
W, H, FPS, DUR = 1920, 1080, 30, 10.0
CX, CY, FL = W / 2, H / 2 + 40, 1050.0
HW_, FLOOR, CEIL = 3.0, -1.55, 2.35       # חצי רוחב המסדרון, רצפה, תקרה
ZEND = 23.0
def ld(n, alpha=False):
    im = Image.open(A + n).convert('RGBA' if alpha else 'RGB'); a = np.array(im)
    return cv2.cvtColor(a, cv2.COLOR_RGBA2BGRA if alpha else cv2.COLOR_RGB2BGR)
PH = [ld(f'p{i}.png') for i in range(1, 7)]
HERO = ld('hero.png'); PLQ = [ld(f'plq{i}.png') for i in range(1, 7)]; PLQH = ld('plq_hero.png')
TITLE, SUB1, SUB2, SUB3, END, DEMO, GUIDE = [ld(n, True) for n in ['title.png', 'sub1.png', 'sub2.png', 'sub3.png', 'end.png', 'demo.png', 'guide.png']]

def clamp(x, a=0., b=1.): return max(a, min(b, x))
def ease(x): x = clamp(x); return x * x * (3 - 2 * x)
def eio(x): x = clamp(x); return 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2
def win(t, a, b, f=.35):  # 0..1..0 חלון עם דהייה
    return ease((t - a) / f) * ease((b - t) / f)

def cam(t):
    if t < 2.0: return -2.0
    if t < 8.4: return -2.0 + 17.0 * eio((t - 2.0) / 6.4)
    return 15.0 + 6.6 * (ease((t - 8.4) / .8) ** 1.6)

def proj(p, cz):
    x, y, z = p; d = z - cz
    return (CX + FL * x / d, CY - FL * y / d)

# ---------- רקע המסדרון (קבוע, כי המצלמה זזה רק קדימה) ----------
def corridor_bg():
    bg = np.zeros((H, W, 3), np.float32)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    # צבע בסיס כחול לילה, בהיר יותר לכיוון נקודת המגוז
    r = np.sqrt(((xx - CX) / W) ** 2 + ((yy - CY) / H) ** 2)
    bg[:] = np.array([38, 18, 14], np.float32)  # BGR
    bg += (np.exp(-r * 4.2)[..., None] * np.array([120, 70, 40], np.float32))
    # רצפה: מבריקה, מעט סגולה; תקרה: כהה
    floor = yy > CY; ceil = yy < CY
    k = np.abs(yy - CY) / (H / 2)
    bg[floor] *= (0.55 + 0.25 * (1 - k[floor]))[:, None]
    bg[ceil] *= (0.45 + 0.35 * (1 - k[ceil]))[:, None]
    # קיר שמאל/ימין – גוון חם יותר
    side = np.abs(xx - CX) / (np.abs(yy - CY) + 1e-3) > (HW_ / max(CEIL, -FLOOR)) * 1.0
    bg[side] = bg[side] * 0.9 + np.array([30, 16, 22], np.float32) * 0.6
    # פסי אור לאורך התקרה והרצפה (מתכנסים למרכז)
    lines = np.zeros((H, W, 3), np.uint8)
    for x in [-HW_, -1.0, 1.0, HW_]:
        p0 = proj((x, CEIL, 0.6), 0); p1 = proj((x, CEIL, 400), 0)
        cv2.line(lines, tuple(map(int, p0)), tuple(map(int, p1)), (255, 220, 140), 3, cv2.LINE_AA)
    for x in [-HW_, HW_]:
        p0 = proj((x, FLOOR, 0.6), 0); p1 = proj((x, FLOOR, 400), 0)
        cv2.line(lines, tuple(map(int, p0)), tuple(map(int, p1)), (210, 150, 255), 2, cv2.LINE_AA)
    return np.clip(bg, 0, 255).astype(np.uint8), lines
BG, BGL = corridor_bg()

def glowify(layer, k=1.0):
    s = cv2.resize(layer, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    s = cv2.GaussianBlur(s, (0, 0), 6)
    g = cv2.resize(s, (W, H), interpolation=cv2.INTER_LINEAR)
    return cv2.addWeighted(g, 2.2 * k, layer, 0.9 * k, 0)

def warp_into(dst, src, quad, alpha=1.0):
    q = np.float32(quad); x0, y0 = np.floor(q.min(0)).astype(int); x1, y1 = np.ceil(q.max(0)).astype(int)
    x0c, y0c, x1c, y1c = max(x0, 0), max(y0, 0), min(x1, W), min(y1, H)
    if x1c - x0c < 2 or y1c - y0c < 2: return
    h, w = src.shape[:2]
    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), (q - np.float32([x0c, y0c])).astype(np.float32))
    sz = (x1c - x0c, y1c - y0c)
    im = cv2.warpPerspective(src, M, sz, flags=cv2.INTER_LINEAR)
    m = cv2.warpPerspective(np.full((h, w), 255, np.uint8), M, sz, flags=cv2.INTER_LINEAR)
    a = (m.astype(np.float32) / 255 * alpha)[..., None]
    roi = dst[y0c:y1c, x0c:x1c]
    roi[:] = (roi * (1 - a) + im * a).astype(np.uint8)

def over(dst, rgba, cx, cy, alpha=1.0, scale=1.0):
    if alpha <= 0.003: return
    s = rgba if scale == 1 else cv2.resize(rgba, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA if scale < 1 else cv2.INTER_LINEAR)
    h, w = s.shape[:2]; x0, y0 = int(cx - w / 2), int(cy - h / 2)
    xa, ya, xb, yb = max(x0, 0), max(y0, 0), min(x0 + w, W), min(y0 + h, H)
    if xb <= xa or yb <= ya: return
    sub = s[ya - y0:yb - y0, xa - x0:xb - x0]; a = sub[..., 3:4].astype(np.float32) / 255 * alpha
    roi = dst[ya:yb, xa:xb]; roi[:] = (roi * (1 - a) + sub[..., :3] * a).astype(np.uint8)

# ---------- תכולת המוזיאון ----------
FR_W, FR_H, FR_Y = 1.7, 1.275, 0.35
EXH = []  # (צד, z, תמונה, שלט)
for i, (side, z) in enumerate([(-1, 6.0), (1, 8.5), (-1, 11.0), (1, 13.5), (-1, 16.0), (1, 18.5)]):
    EXH.append((side, z, PH[i], PLQ[i]))
def wall_quad(side, zc, w, h, yc):
    x = side * HW_ * 0.999; z0, z1 = zc - w / 2, zc + w / 2
    if side > 0: z0, z1 = z1, z0   # קיר ימין: הקצה הרחוק נראה משמאל במסך
    return [(x, yc + h / 2, z0), (x, yc + h / 2, z1), (x, yc - h / 2, z1), (x, yc - h / 2, z0)]

rng = np.random.default_rng(3)
PART = np.c_[rng.uniform(-HW_, HW_, 500), rng.uniform(FLOOR, CEIL, 500), rng.uniform(0, ZEND, 500)]
PSPD = rng.uniform(.02, .08, 500); PPH = rng.uniform(0, 6.28, 500)
# חלקיקים שמתכנסים לכותרת
ta = TITLE[..., 3]; ys, xs = np.nonzero(ta > 160); sel = rng.choice(len(xs), 1400, replace=False)
TPTS = np.c_[xs[sel] - TITLE.shape[1] / 2 + CX, ys[sel] - TITLE.shape[0] / 2 + CY - 30]
TSTART = np.c_[rng.uniform(-200, W + 200, 1400), rng.uniform(-200, H + 200, 1400)]
TDEL = rng.uniform(0, .45, 1400)

def frame(t):
    cz = cam(t)
    img = BG.copy(); glow = np.zeros_like(BG)
    zn = max(cz + 0.6, 0.6)
    for x, y, c, wd in [(-HW_, CEIL, (255, 220, 140), 3), (-1.0, CEIL, (255, 220, 140), 3), (1.0, CEIL, (255, 220, 140), 3), (HW_, CEIL, (255, 220, 140), 3), (-HW_, FLOOR, (210, 150, 255), 2), (HW_, FLOOR, (210, 150, 255), 2)]:
        a = proj((x, y, zn), cz); b = proj((x, y, ZEND), cz)
        cv2.line(glow, tuple(map(int, a)), tuple(map(int, b)), c, wd, cv2.LINE_AA)
    # קורות אור רוחביות בתקרה ובקירות
    for z in np.arange(1.25, ZEND, 2.5):
        d = z - cz
        if d < 0.9: continue
        fade = clamp(1.6 - d / 14) * clamp((d - .35) / .8)
        c = tuple(int(v * fade) for v in (255, 220, 150))
        a = proj((-HW_, CEIL, z), cz); b = proj((HW_, CEIL, z), cz)
        cv2.line(glow, tuple(map(int, a)), tuple(map(int, b)), c, 3, cv2.LINE_AA)
        for s in (-1, 1):
            a = proj((s * HW_, CEIL, z), cz); b = proj((s * HW_, FLOOR, z), cz)
            cv2.line(glow, tuple(map(int, a)), tuple(map(int, b)), tuple(int(v * .7) for v in c), 2, cv2.LINE_AA)
    # הקיר האחורי
    de = ZEND - cz
    q = [proj(p, cz) for p in [(-HW_, CEIL, ZEND), (HW_, CEIL, ZEND), (HW_, FLOOR, ZEND), (-HW_, FLOOR, ZEND)]]
    cv2.fillConvexPoly(img, np.int32(q), (52, 26, 30), cv2.LINE_AA)
    # המוצג המרכזי
    hw, hh, hy = 3.3, 2.2, 0.45
    hq = [proj(p, cz) for p in [(-hw / 2, hy + hh / 2, ZEND - .01), (hw / 2, hy + hh / 2, ZEND - .01), (hw / 2, hy - hh / 2, ZEND - .01), (-hw / 2, hy - hh / 2, ZEND - .01)]]
    warp_into(img, HERO, hq)
    fq = [proj(p, cz) for p in [(-hw / 2 - .06, hy + hh / 2 + .06, ZEND - .02), (hw / 2 + .06, hy + hh / 2 + .06, ZEND - .02), (hw / 2 + .06, hy - hh / 2 - .06, ZEND - .02), (-hw / 2 - .06, hy - hh / 2 - .06, ZEND - .02)]]
    cv2.polylines(img, [np.int32(fq)], True, (90, 176, 214), max(2, int(3 * 12 / de)), cv2.LINE_AA)
    cv2.polylines(glow, [np.int32(fq)], True, (90, 190, 255), max(2, int(4 * 12 / de)), cv2.LINE_AA)
    pq = [proj(p, cz) for p in [(-1.1, -.95, ZEND - .01), (1.1, -.95, ZEND - .01), (1.1, -1.43, ZEND - .01), (-1.1, -1.43, ZEND - .01)]]
    warp_into(img, PLQH, pq)
    img = cv2.add(img, glowify(glow)); glow = np.zeros_like(BG)
    # מוצגים בקירות (מהרחוק לקרוב)
    for side, z, ph, plq in sorted(EXH, key=lambda e: -e[1]):
        if z - FR_W / 2 - 0.1 - cz < 0.35: continue
        d = z - cz; fade = clamp((d - .3) / 1.2)
        quad = [proj(p, cz) for p in wall_quad(side, z, FR_W, FR_H, FR_Y)]
        warp_into(img, ph, quad, fade)
        fr = [proj(p, cz) for p in wall_quad(side, z, FR_W + .1, FR_H + .1, FR_Y)]
        cv2.polylines(img, [np.int32(fr)], True, (110, 190, 235), 3, cv2.LINE_AA)
        cv2.polylines(glow, [np.int32(fr)], True, tuple(int(v * fade) for v in (120, 200, 255)), 3, cv2.LINE_AA)
        pl = [proj(p, cz) for p in wall_quad(side, z, .62, .17, FR_Y - FR_H / 2 - .22)]
        warp_into(img, plq, pl, fade)
        # זרקור מעל כל מסגרת
        top = proj((side * HW_, FR_Y + FR_H / 2 + .25, z), cz)
        cv2.circle(glow, tuple(map(int, top)), max(2, int(60 / max(d, .5))), tuple(int(v * fade) for v in (180, 230, 255)), -1, cv2.LINE_AA)
    # חלקיקי אבק זוהרים
    P = PART.copy(); P[:, 1] += np.sin(t * .6 + PPH) * .15; P[:, 0] += np.cos(t * .4 + PPH) * .1
    d = P[:, 2] - cz; ok = d > .4
    sx = CX + FL * P[ok, 0] / d[ok]; sy = CY - FL * P[ok, 1] / d[ok]; dd = d[ok]
    for x, y, q_ in zip(sx, sy, dd):
        if 0 <= x < W and 0 <= y < H:
            r = max(1, int(5 / q_ + .5)); b = clamp(1.4 - q_ / 14)
            cv2.circle(glow, (int(x), int(y)), r, (int(255 * b), int(230 * b), int(170 * b)), -1, cv2.LINE_AA)
    g = glowify(glow)
    img = cv2.add(img, g)
    # כניסת המסדרון מהחושך
    vis = ease((t - 2.15) / .9)
    img = (img.astype(np.float32) * vis).astype(np.uint8)
    # כותרת: חלקיקים מתכנסים ואז טקסט
    if t < 3.2:
        tl = np.zeros((H, W, 3), np.uint8)
        pa = 1 - ease((t - 1.6) / .5)
        if pa > 0:
            u = np.array([eio((t - .1 - dl) / 1.3) for dl in TDEL])[:, None]
            pts = TSTART * (1 - u) + TPTS * u
            for (x, y), uu in zip(pts.astype(int), u[:, 0]):
                c = int(200 * pa * (.4 + .6 * uu)); cv2.circle(tl, (x, y), 2, (c, int(c * .95), int(c * .8)), -1, cv2.LINE_AA)
            img = cv2.add(img, glowify(tl, .7))
        ta_ = ease((t - 1.25) / .5) * (1 - ease((t - 2.15) / .5))
        over(img, TITLE, CX, CY - 30 - 60 * ease((t - 2.15) / .5), ta_)
    # HUD: מדריכת ההולוגרמה
    hud = ease((t - 2.3) / .5) * (1 - ease((t - 8.6) / .4))
    if hud > 0:
        hl = np.zeros((H, W, 3), np.uint8); ox, oy = W - 150, H - 150
        talk = max(win(t, 2.7, 4.9), win(t, 5.0, 7.0), win(t, 7.1, 8.8))
        for k in range(3):
            rr = int(38 + k * 9 + 3 * math.sin(t * 3 + k))
            cv2.ellipse(hl, (ox, oy), (rr, int(rr * .38)), (t * 40 + k * 60) % 180, 0, 360, (255, 220, 120), 2, cv2.LINE_AA)
        cv2.circle(hl, (ox, oy), 16, (255, 240, 200), -1, cv2.LINE_AA)
        for i in range(9):
            hgt = 6 + talk * 26 * abs(math.sin(t * 9 + i * 1.7)) * (1 - abs(i - 4) / 6)
            x = ox - 260 + i * 14; cv2.line(hl, (x, int(oy - hgt)), (x, int(oy + hgt)), (255, 220, 120), 4, cv2.LINE_AA)
        img = cv2.add(img, (glowify(hl, .8) * hud).astype(np.uint8))
        over(img, GUIDE, ox - 130, oy - 80, hud)
        if C.get('demo'): over(img, DEMO, W - DEMO.shape[1] / 2 - 40, 110, hud)
    # כתוביות
    over(img, SUB1, CX, H - 125, win(t, 2.7, 4.9, .3))
    over(img, SUB2, CX, H - 140, win(t, 5.0, 7.0, .3))
    over(img, SUB3, CX, H - 140, win(t, 7.1, 8.8, .3))
    # הבזק ומסך סיום
    fl = .55 * win(t, 8.95, 9.4, .22)
    if t > 9.2:
        e = ease((t - 9.2) / .35)
        bgE = (BG.astype(np.float32) * .55).astype(np.uint8)
        img = cv2.addWeighted(img, 1 - e, bgE, e, 0)
        over(img, END, CX, CY - 40, ease((t - 9.3) / .4), 0.96 + 0.04 * ease((t - 9.3) / .7))
    if fl > 0:
        img = cv2.addWeighted(img, 1 - fl, np.full_like(img, 255), fl, 0)
    # פסים שחורים קולנועיים
    img[:46] = 0; img[-46:] = 0
    return img

if __name__ == '__main__':
    mode = sys.argv[1]
    if mode == 'stills':
        for t in map(float, sys.argv[2:]):
            cv2.imwrite(f'{WORK}/s_{t:.1f}.jpg', frame(t), [cv2.IMWRITE_JPEG_QUALITY, 88])
    else:
        a, b = int(sys.argv[2]), int(sys.argv[3])
        p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                              '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', f'{WORK}/part_{a}.mp4'], stdin=subprocess.PIPE)
        for i in range(a, b): p.stdin.write(frame(i / FPS).tobytes())
        p.stdin.close(); p.wait()
