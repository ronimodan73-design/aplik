# הצעה 3: "34 כוכבים, קבוצה אחת" – מפת הכוכבים של ח׳3 (10 שניות)
import numpy as np, cv2, math, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
from common import A, F, C, WORK, photos, group_photo
W, H, FPS = 1920, 1080, 30
CYAN = (90, 235, 255); GOLD = (255, 214, 120); WHITE = (235, 245, 255)
def fnt(n, s): return ImageFont.truetype(F + n, s)
def clamp(x, a=0., b=1.): return max(a, min(b, x))
def ease(x): x = clamp(x); return x * x * (3 - 2 * x)
def eob(x):  # קפיצה קטנה
    x = clamp(x); c1 = 1.70158; c3 = c1 + 1; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2
def win(t, a, b, f=.3): return ease((t - a) / f) * ease((b - t) / f)
rng = np.random.default_rng(11)

# ---------- 34 נקודות לאורך הצורה "ח׳3" (ח מימין, 3 משמאל) ----------
def resample(poly, n):
    p = np.array(poly, float); seg = np.linalg.norm(np.diff(p, axis=0), axis=1); L = np.r_[0, np.cumsum(seg)]
    s = np.linspace(0, L[-1], n); return np.c_[np.interp(s, L, p[:, 0]), np.interp(s, L, p[:, 1])]
het = [(1690, 760), (1690, 330), (1470, 330), (1380, 420), (1380, 760)]       # ח: רגל ימין, גג, רגל שמאל
three = [(560, 360)] + [(720 + 150 * math.cos(a), 470 + 115 * math.sin(a)) for a in np.linspace(-2.3, 1.57, 9)] \
        + [(700, 585)] + [(720 + 165 * math.cos(a), 700 + 125 * math.sin(a)) for a in np.linspace(-1.57, 2.4, 10)]
N = int(C['students']); N1 = (N - 2) // 2; N2 = N - 2 - N1   # ח + 3 + גרש(2) = מספר התלמידים
PTS = np.r_[resample(het, N1), resample(three, N2), [[1312, 318], [1290, 382]]] + np.array([-165, -55])
ORDER = list(range(N))
EDGES = [(i, i + 1) for i in range(N1 - 1)] + [(i, i + 1) for i in range(N1, N1 + N2 - 1)] + [(N - 2, N - 1)]
T0 = 1.6                         # מתי כל כוכב נדלק
DT = 4.3 / max(N - 1, 1)
def tstar(i): return T0 + i * DT

BGS = np.zeros((H, W, 3), np.float32)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
BGS[:] = (30, 10, 8)
BGS += np.exp(-(((xx - 1100) / 900) ** 2 + ((yy - 560) / 420) ** 2))[..., None] * np.array([70, 30, 40], np.float32)
BGS += np.exp(-(((xx - 400) / 500) ** 2 + ((yy - 260) / 300) ** 2))[..., None] * np.array([60, 20, 50], np.float32)
BGS = BGS.astype(np.uint8)
FAR = np.c_[rng.uniform(0, W, 900), rng.uniform(0, H, 900), rng.uniform(.2, 1, 900), rng.uniform(0, 6.3, 900)]
THUMB = [cv2.cvtColor(np.array(Image.open(A + f'p{i}.png').convert('RGB').resize((200, 150), Image.LANCZOS)), cv2.COLOR_RGB2BGR) for i in range(1, 7)]
THUMB.append(cv2.cvtColor(np.array(Image.open(A + 'hero.png').convert('RGB').resize((200, 150), Image.LANCZOS)), cv2.COLOR_RGB2BGR))
_ph = photos()
if _ph:  # תמונה אישית לכל כוכב
    def _fit(f):
        im = Image.open(f).convert('RGB'); r = max(200 / im.width, 150 / im.height)
        im = im.resize((int(im.width * r + .5), int(im.height * r + .5)), Image.LANCZOS)
        x, y = (im.width - 200) // 2, (im.height - 150) // 2
        return cv2.cvtColor(np.array(im.crop((x, y, x + 200, y + 150))), cv2.COLOR_RGB2BGR)
    THUMB = [_fit(f) for f in _ph]

def text_rgba(s, f, c):
    d0 = ImageDraw.Draw(Image.new('L', (1, 1))); b = d0.textbbox((0, 0), s, font=f, direction='rtl')
    im = Image.new('RGBA', (b[2] - b[0] + 40, b[3] - b[1] + 40), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((im.width / 2, im.height / 2), s, font=f, fill=c + (255,), anchor='mm', direction='rtl')
    a = np.array(im); return cv2.cvtColor(a, cv2.COLOR_RGBA2BGRA)
T_STEP = text_rgba('מחברים את הכוכבים של ' + C['class'], fnt('Rubik-500.ttf', 52), CYAN)
T_A = text_rgba(f'{N} כוכבים.', fnt('Suez.ttf', 96), GOLD)
T_B = text_rgba('קבוצה אחת.', fnt('Suez.ttf', 96), WHITE)
T_DEMO = text_rgba('הדגמה · כל כוכב יהיה תלמיד מהכיתה', fnt('Rubik-500.ttf', 40), WHITE)
_a = T_DEMO[..., 3].copy(); T_DEMO[..., :3][_a < 10] = (40, 16, 20); T_DEMO[..., 3] = np.maximum(_a, 190)

def over(dst, rgba, cx, cy, alpha=1.0, scale=1.0):
    if alpha <= .003: return
    s = rgba if scale == 1 else cv2.resize(rgba, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
    h, w = s.shape[:2]; x0, y0 = int(cx - w / 2), int(cy - h / 2)
    xa, ya, xb, yb = max(x0, 0), max(y0, 0), min(x0 + w, W), min(y0 + h, H)
    if xb <= xa or yb <= ya: return
    sub = s[ya - y0:yb - y0, xa - x0:xb - x0]; a = sub[..., 3:4].astype(np.float32) / 255 * alpha
    roi = dst[ya:yb, xa:xb]; roi[:] = (roi * (1 - a) + sub[..., :3] * a).astype(np.uint8)

def glowify(layer, k=1.):
    s = cv2.GaussianBlur(cv2.resize(layer, (W // 4, H // 4), interpolation=cv2.INTER_AREA), (0, 0), 5)
    return cv2.addWeighted(cv2.resize(s, (W, H)), 2.4 * k, layer, 1.0 * k, 0)

def frame(t):
    # תנועת מצלמה עדינה: התקרבות קלה ואז התרחקות שמראה את כל הצורה
    z = 1.06 - .06 * ease((t - 6.2) / 1.6)
    img = BGS.copy(); gl = np.zeros_like(img)
    for x, y, b, ph in FAR:
        tw = b * (.6 + .4 * math.sin(t * 2 + ph)); c = int(140 * tw)
        cv2.circle(gl, (int(x), int(y)), 1, (c, c, int(c * .9)), -1)
    def P(i):
        x, y = PTS[i]; return (W / 2 + (x - W / 2) * z, H / 2 + (y - H / 2) * z)
    # קווים בין הכוכבים
    for a, b in EDGES:
        p = ease((t - tstar(b) + .05) / .25)
        if p <= 0: continue
        pa, pb = np.array(P(a)), np.array(P(b)); pe = pa + (pb - pa) * p
        cv2.line(gl, tuple(pa.astype(int)), tuple(pe.astype(int)), (255, 210, 120), 2, cv2.LINE_AA)
    # הכוכבים
    for i in range(N):
        st = tstar(i)
        if t < st: continue
        x, y = P(i); tw = .85 + .15 * math.sin(t * 3 + i)
        r = 5 + 3 * ease((t - st) / .3)
        cv2.circle(gl, (int(x), int(y)), int(r * 1.7), (int(170 * tw), int(220 * tw), 255), -1, cv2.LINE_AA)
        cv2.circle(gl, (int(x), int(y)), int(r), (255, 255, 255), -1, cv2.LINE_AA)
    # סיום: הצורה כולה זוהרת חזק יותר
    boost = 1 + .3 * ease((t - 6.3) / .8)
    img = cv2.add(img, glowify(gl, boost))
    # תמונה קופצת מכל כוכב ונבלעת בו
    for i in range(N):
        st = tstar(i); u = (t - st) / .36
        if not (0 <= u <= 1): continue
        s = eob(min(1, u / .45)) * (1 - ease((u - .55) / .45))
        if s <= .02: continue
        th = THUMB[i % len(THUMB)]; tw_, th_ = int(200 * s * .7), int(150 * s * .7)
        if tw_ < 4: continue
        sm = cv2.resize(th, (tw_, th_), interpolation=cv2.INTER_AREA)
        x, y = P(i); side = 1 if x > W / 2 + 150 else -1; x0, y0 = int(x + side * 28 - (0 if side > 0 else tw_)), int(y - th_ - 14 * s)
        if x0 < 0 or y0 < 0 or x0 + tw_ > W or y0 + th_ > H: continue
        cv2.rectangle(img, (x0 - 4, y0 - 4), (x0 + tw_ + 3, y0 + th_ + 3), (255, 255, 255), -1)
        img[y0:y0 + th_, x0:x0 + tw_] = sm
    # כיתובים
    over(img, T_STEP, W / 2, 130, win(t, .2, 5.6, .4))
    if C.get('demo'):
        over(img, T_DEMO, W / 2, 60, win(t, 5.6, 10.6, .4) * .9, .8)
        over(img, T_DEMO, W / 2, H - 70, win(t, 1.4, 7.2, .4) * .9)
    gap = -10; tot = T_A.shape[1] + T_B.shape[1] + gap; xr = W / 2 + tot / 2
    over(img, T_A, xr - T_A.shape[1] / 2, 975, ease((t - 7.4) / .4))
    over(img, T_B, xr - T_A.shape[1] - gap - T_B.shape[1] / 2, 975, ease((t - 8.0) / .4))
    return img

if __name__ == '__main__':
    if sys.argv[1] == 'stills':
        for t in map(float, sys.argv[2:]): cv2.imwrite(f'{WORK}/k_{t:.1f}.jpg', frame(t), [cv2.IMWRITE_JPEG_QUALITY, 88])
    else:
        a, b = int(sys.argv[2]), int(sys.argv[3])
        p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                              '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', f'{WORK}/star_{a}.mp4'], stdin=subprocess.PIPE)
        for i in range(a, b): p.stdin.write(frame(i / FPS).tobytes())
        p.stdin.close(); p.wait()
