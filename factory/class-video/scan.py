# הצעה 2: "המערכת מנתחת את ח׳3" – הדגמה של 10 שניות
import numpy as np, cv2, math, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
from common import A, F, C, WORK, photos, group_photo
W, H, FPS = 1920, 1080, 30
CYAN = (90, 235, 255); GOLD = (255, 214, 120); WHITE = (235, 245, 255); PINK = (255, 120, 190)
_fc = {}
def fnt(n, s):
    k = (n, s)
    if k not in _fc: _fc[k] = ImageFont.truetype(F + n, s)
    return _fc[k]
def clamp(x, a=0., b=1.): return max(a, min(b, x))
def ease(x): x = clamp(x); return x * x * (3 - 2 * x)
def win(t, a, b, f=.3): return ease((t - a) / f) * ease((b - t) / f)

# רקע: רשת דיגיטלית כהה
def make_bg():
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    r = np.sqrt(((xx - W / 2) / W) ** 2 + ((yy - H / 2) / H) ** 2)
    bg = np.zeros((H, W, 3), np.float32); bg[:] = (8, 14, 26)
    bg += np.exp(-r * 3.5)[..., None] * np.array([10, 40, 60], np.float32)
    im = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    for x in range(0, W, 60): d.line((x, 0, x, H), fill=(18, 40, 58), width=1)
    for y in range(0, H, 60): d.line((0, y, W, y), fill=(18, 40, 58), width=1)
    return im
BG = make_bg()
HERO = Image.open(A + 'hero.png').convert('RGB')
import skimage, os.path as P
_m = Image.new('RGB', (640, 480), (20, 16, 50)); _dd = ImageDraw.Draw(_m, 'RGBA')
import random as _r; _g = _r.Random(5)
for _i in range(70):
    _x, _y, _rr = _g.randrange(640), _g.randrange(480), _g.randrange(14, 60); _c = _g.choice([(255, 200, 90), (255, 120, 170), (120, 200, 255), (200, 150, 255)])
    _dd.ellipse((_x - _rr, _y - _rr, _x + _rr, _y + _rr), fill=_c + (70,))
THUMBS = [Image.open(A + f'p{i}.png').convert('RGB') for i in range(1, 7)] + [HERO, _m]
_ph = photos()
if len(_ph) >= 8: THUMBS = [Image.open(f).convert('RGB') for f in _ph[:8]]

def rtl(d, xy, s, f, fill, anchor='ra'): d.text(xy, s, font=f, fill=fill, anchor=anchor, direction='rtl')

def corner_box(d, x0, y0, x1, y1, c, L=26, w=4):
    for (x, y, sx, sy) in [(x0, y0, 1, 1), (x1, y0, -1, 1), (x0, y1, 1, -1), (x1, y1, -1, -1)]:
        d.line((x, y, x + sx * L, y), fill=c, width=w); d.line((x, y, x, y + sy * L), fill=c, width=w)

PH_BOX = (160, 190, 1160, 857)   # המקום של התמונה הנסרקת (משמאל)
PANEL_X = 1780                    # הקצה הימני של לוח הנתונים
def frame(t):
    im = BG.copy(); d = ImageDraw.Draw(im, 'RGBA')
    # 0–1.6: אתחול המערכת
    if t < 1.9:
        a = int(255 * (1 - ease((t - 1.55) / .35)))
        s = 'מערכת ניתוח רגעים · ' + C['class']; n = int(len(s) * clamp(t / .9))
        rtl(d, (W / 2, H / 2 - 70), s[:n], fnt('Rubik-700.ttf', 78), CYAN + (a,), 'mm')
        p = clamp((t - .5) / 1.0)
        d.rounded_rectangle((W / 2 - 360, H / 2 + 30, W / 2 + 360, H / 2 + 52), 11, outline=CYAN + (a,), width=2)
        if p > 0: d.rounded_rectangle((W / 2 + 360 - 720 * p, H / 2 + 33, W / 2 + 357, H / 2 + 49), 8, fill=CYAN + (a,))
        rtl(d, (W / 2, H / 2 + 100), f'טוענת זיכרונות… {int(p * 100)}%', fnt('Rubik-500.ttf', 36), WHITE + (a,), 'mm')
    # 1.6–6.6: סריקת תמונה + נתונים
    sa = win(t, 1.7, 5.75, .35)
    if sa > 0:
        x0, y0, x1, y1 = PH_BOX; w, h = x1 - x0, y1 - y0
        ph = HERO.resize((w, h), Image.LANCZOS)
        z = 1 + .04 * clamp((t - 1.7) / 5)
        ph = ph.crop((int(w * (z - 1) / 2), int(h * (z - 1) / 2), int(w - w * (z - 1) / 2), int(h - h * (z - 1) / 2))).resize((w, h), Image.LANCZOS)
        im.paste(ph, (x0, y0), Image.new('L', (w, h), int(255 * sa)))
        d = ImageDraw.Draw(im, 'RGBA')
        corner_box(d, x0 - 14, y0 - 14, x1 + 14, y1 + 14, CYAN + (int(255 * sa),), 40, 5)
        # קו סריקה
        sp = (t - 1.9) / 1.4
        if 0 < sp < 2:
            yy = y0 + h * (sp % 1)
            for k in range(1, 50):
                if yy - k * 2 > y0: d.line((x0, yy - k * 2, x1, yy - k * 2), fill=CYAN + (int(55 * (1 - k / 50) ** 2 * sa),), width=2)
            d.line((x0, yy, x1, yy), fill=(220, 250, 255, int(240 * sa)), width=3)
        # תיבות זיהוי על הצלליות (לא על פנים אמיתיות)
        tags = [(0.24, 'מצב רוח: מעולה'), (0.50, 'חיוך: 100%'), (0.76, 'שייכות: מלאה')]
        for i, (fx, lab) in enumerate(tags):
            ta = win(t, 2.7 + i * .35, 5.65, .25) * sa
            if ta <= 0: continue
            cx = x0 + w * fx; cy = y0 + h * .655
            bw, bh = 170, 118; ly = 70 if i == 1 else 0
            corner_box(d, cx - bw / 2, cy - bh / 2, cx + bw / 2, cy + bh / 2, GOLD + (int(255 * ta),), 18, 4)
            tw = d.textlength(lab, font=fnt('Rubik-500.ttf', 34), direction='rtl')
            d.rounded_rectangle((cx - tw / 2 - 14, cy - bh / 2 - 60 - ly, cx + tw / 2 + 14, cy - bh / 2 - 10 - ly), 10, fill=(10, 20, 36, int(220 * ta)), outline=GOLD + (int(255 * ta),), width=2)
            rtl(d, (cx, cy - bh / 2 - 35 - ly), lab, fnt('Rubik-500.ttf', 34), GOLD + (int(255 * ta),), 'mm')
        # לוח נתונים מימין
        rows = [(r[0], r[1], '{:,}') for r in C['scan_rows']]
        rtl(d, (PANEL_X, 200), 'ניתוח ' + C['period'], fnt('Rubik-700.ttf', 52), CYAN + (int(255 * sa),))
        d.line((1250, 275, PANEL_X, 275), fill=CYAN + (int(160 * sa),), width=2)
        for i, (lab, val, fm) in enumerate(rows):
            ra = win(t, 2.1 + i * .35, 5.75, .3) * sa
            if ra <= 0: continue
            y = 320 + i * 120
            rtl(d, (PANEL_X, y), lab, fnt('Rubik-500.ttf', 42), WHITE + (int(235 * ra),))
            v = int(val * ease((t - 2.1 - i * .35) / 1.4))
            d.text((1300, y - 4), fm.format(v), font=fnt('Rubik-700.ttf', 50), fill=GOLD + (int(255 * ra),), anchor='la')
        # מד הגיבוש שעובר את הסקאלה
        ga = win(t, 3.4, 5.75, .3) * sa
        if ga > 0:
            y = 700
            rtl(d, (PANEL_X, y), 'רמת גיבוש', fnt('Rubik-500.ttf', 38), WHITE + (int(235 * ga),))
            bx0, bx1, by = 1250, PANEL_X, y + 70
            d.rounded_rectangle((bx0, by, bx1, by + 26), 13, outline=CYAN + (int(255 * ga),), width=2)
            p = ease((t - 3.5) / 1.3) * 1.18
            fillw = (bx1 - bx0) * min(p, 1.0)
            if fillw > 6: d.rounded_rectangle((bx1 - fillw, by + 3, bx1 - 3, by + 23), 10, fill=(PINK if p > 1 else CYAN) + (int(255 * ga),))
            if p > 1:  # חורג מהסקאלה
                over = min(55, (bx1 - bx0) * (p - 1))
                d.rounded_rectangle((bx0 - over, by + 3, bx0 + 6, by + 23), 10, fill=PINK + (int(255 * ga),))
                pa = ga * ease((t - 4.6) / .3) * (.75 + .25 * math.sin(t * 12))
                rtl(d, (bx1, by + 50), 'שברה את הסקאלה!', fnt('Rubik-700.ttf', 40), PINK + (int(255 * pa),))
    # 6.6–8.6: פסיפס של כל התמונות + "הניתוח הושלם"
    ma = win(t, 5.7, 7.55, .3)
    if ma > 0:
        tw, th = 420, 315; gap = 28; cols = 4
        cells = [(i % cols, i // cols) for i in range(8)]
        ox = (W - (cols * tw + (cols - 1) * gap)) / 2; oy = 210
        for k, (c, r) in enumerate(cells):
            ap = ease((t - 5.7 - k * .08) / .3) * ma
            if ap <= 0: continue
            src = THUMBS[k].resize((tw, th), Image.LANCZOS) if k < 7 else THUMBS[k].resize((tw, th), Image.LANCZOS)
            x = int(ox + (cols - 1 - c) * (tw + gap)); y = int(oy + r * (th + gap) + 30 * (1 - ap))
            im.paste(src, (x, y), Image.new('L', (tw, th), int(255 * ap)))
            d = ImageDraw.Draw(im, 'RGBA')
            d.rectangle((x - 3, y - 3, x + tw + 2, y + th + 2), outline=CYAN + (int(200 * ap),), width=3)
            if t > 6.2 + k * .09:
                d.ellipse((x + tw - 52, y + 10, x + tw - 12, y + 50), fill=(40, 200, 140, int(230 * ma)))
                d.line((x + tw - 42, y + 31, x + tw - 34, y + 40, x + tw - 20, y + 20), fill=(255, 255, 255, int(255 * ma)), width=5)
        nd = sum(1 for k in range(8) if t > 6.2 + k * .09)
        if nd: rtl(d, (W / 2, 950), ('הניתוח הושלם · ' if nd == 8 else 'מנתחת… ') + f'{nd} מתוך 8 רגעים', fnt('Rubik-500.ttf', 44), CYAN + (int(255 * ma),), 'mm')
    # 8.6–10: מסקנת המערכת
    ca = ease((t - 7.55) / .35)
    if ca > 0:
        a2 = int(255 * ca)
        rtl(d, (W / 2, H / 2 - 90), 'מסקנת המערכת:', fnt('Rubik-500.ttf', 54), CYAN + (a2,), 'mm')
        s = C['scan_conclusion']; n = int(len(s) * clamp((t - 7.8) / .5))
        if n: rtl(d, (W / 2, H / 2 + 20), s[:n], fnt('Suez.ttf', 120), GOLD + (a2,), 'mm')
    # סימון הדגמה + פסי קולנוע
    if C.get('demo') and 1.7 < t < 7.5:
        s = 'הדגמה · כאן ייכנסו התמונות שלכם'; f = fnt('Rubik-500.ttf', 30); tw2 = d.textlength(s, font=f, direction='rtl')
        d.rounded_rectangle((W - tw2 - 70, 70, W - 40, 118), 20, fill=(20, 16, 40, 200)); rtl(d, (W - 55, 94), s, f, WHITE + (230,), 'rm')
    arr = cv2.cvtColor(np.array(im), cv2.COLOR_RGB2BGR)
    # זוהר עדין
    g = cv2.GaussianBlur(cv2.resize(arr, (W // 4, H // 4), interpolation=cv2.INTER_AREA), (0, 0), 5)
    arr = cv2.addWeighted(arr, 1, cv2.resize(g, (W, H)), .35, 0)
    return arr

if __name__ == '__main__':
    if sys.argv[1] == 'stills':
        for t in map(float, sys.argv[2:]): cv2.imwrite(f'{WORK}/q_{t:.1f}.jpg', frame(t), [cv2.IMWRITE_JPEG_QUALITY, 88])
    else:
        a, b = int(sys.argv[2]), int(sys.argv[3])
        p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                              '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', f'{WORK}/scan_{a}.mp4'], stdin=subprocess.PIPE)
        for i in range(a, b): p.stdin.write(frame(i / FPS).tobytes())
        p.stdin.close(); p.wait()
