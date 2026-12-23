"""מנוע אפקטים לתמונות. כל אפקט הוא מעבר מתמונה A לתמונה B:
f(p, A, B, pool) מחזיר פריים, כש-p רץ מ-0 (רואים רק את A) עד 1 (רואים רק את B).
לכן אפשר לחבר אפקטים בכל סדר בלי קפיצה."""
import cv2, numpy as np, math
W, H = 1080, 1920
cv2.setNumThreads(1)
clamp = lambda x, a=0., b=1.: max(a, min(b, x))
seg = lambda p, a, b: clamp((p - a) / (b - a))
ease = lambda x: x * x * x * (x * (6 * x - 15) + 10)
out3 = lambda x: 1 - (1 - x) ** 3
lerp = lambda a, b, x: a + (b - a) * x


class Card:
    """תמונה עם מסכה וכמה גדלים (כדי שהקטנה תישאר חלקה)."""
    def __init__(s, img, r=0, mask=None):
        h, w = img.shape[:2]; s.w, s.h = w, h
        if mask is None:
            mask = np.zeros((h, w), np.uint8)
            if r:
                cv2.rectangle(mask, (r, 2), (w - r - 1, h - 3), 255, -1); cv2.rectangle(mask, (2, r), (w - 3, h - r - 1), 255, -1)
                for x in (r, w - r - 1):
                    for y in (r, h - r - 1): cv2.circle(mask, (x, y), r - 2, 255, -1, cv2.LINE_AA)
            else: mask[1:-1, 1:-1] = 255
        s.lv = [(img, mask)]
        while min(s.lv[-1][0].shape[:2]) > 90:
            i, m = s.lv[-1]; sz = (i.shape[1] // 2, i.shape[0] // 2)
            s.lv.append((cv2.resize(i, sz, interpolation=cv2.INTER_AREA), cv2.resize(m, sz, interpolation=cv2.INTER_AREA)))


def put(d, c, M, a=1.):
    """מצייר כרטיס על הפריים לפי מטריצה 3x3 (מפיקסל בכרטיס לפיקסל במסך)."""
    if a <= .004: return
    q = M @ np.array([[0, c.w, c.w, 0], [0, 0, c.h, c.h], [1, 1, 1, 1.]])
    if q[2].min() <= .02: return
    x, y = q[0] / q[2], q[1] / q[2]
    x0, y0 = max(0, int(x.min()) - 1), max(0, int(y.min()) - 1)
    x1, y1 = min(d.shape[1], int(x.max()) + 2), min(d.shape[0], int(y.max()) + 2)
    if x1 - x0 < 2 or y1 - y0 < 2: return
    sc = max(math.hypot(x[1] - x[0], y[1] - y[0]) / c.w, math.hypot(x[3] - x[0], y[3] - y[0]) / c.h)
    im, mk = c.lv[int(clamp(math.floor(-math.log2(max(sc, 1e-4)) + .15), 0, len(c.lv) - 1))]
    N = np.array([[1, 0, -x0], [0, 1, -y0], [0, 0, 1.]]) @ M @ np.diag([c.w / im.shape[1], c.h / im.shape[0], 1])
    sz = (x1 - x0, y1 - y0)
    s = cv2.warpPerspective(im, N, sz, flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    m = cv2.warpPerspective(mk, N, sz, flags=cv2.INTER_LINEAR).astype(np.float32) * (a / 255)
    r = d[y0:y1, x0:x1]; r[:] = cv2.blendLinear(s, r, m, 1 - m)


def at(c, cx, cy, s=1., rot=0.):
    """מטריצה: מרכז הכרטיס בנקודה (cx,cy), גודל s, סיבוב במעלות."""
    k, z = math.cos(math.radians(rot)) * s, math.sin(math.radians(rot)) * s
    return np.array([[k, -z, cx - k * c.w / 2 + z * c.h / 2], [z, k, cy - z * c.w / 2 - k * c.h / 2], [0, 0, 1.]])


def turn(c, th, s, depth=0., f=2600.):
    """מטריצה: כרטיס שמסתובב סביב ציר אנכי באמצע המסך, במבט תלת־ממדי."""
    a = math.radians(th); C, S = math.cos(a), math.sin(a)
    P = np.array([[f * s, 0, W / 2], [0, f * s, H / 2], [0, 0, 1.]])
    # שורה שלישית = עומק
    R = np.array([[C, 0, depth * S], [0, 1, 0], [S / 1., 0, f - depth * C]])
    R[2, 0] = -S
    M = P @ R; return M @ np.array([[1, 0, -c.w / 2], [0, 1, -c.h / 2], [0, 0, 1.]])


def soft(img, k):
    """טשטוש חזק וזול: ברבע גודל."""
    if k < 1: return img
    s = cv2.resize(img, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
    return cv2.resize(cv2.GaussianBlur(s, (0, 0), k / 4 + .01), (W, H), interpolation=cv2.INTER_LINEAR)


dim = lambda img, k: cv2.convertScaleAbs(img, alpha=max(0, k))
mix = lambda a, b, x: cv2.addWeighted(a, 1 - x, b, x, 0)


class Photo:
    """כל הגרסאות של תמונה אחת, מוכנות פעם אחת."""
    def __init__(s, path, focus=(.5, .5), zoom=1., hole=None):
        im = cv2.imdecode(np.fromfile(path, np.uint8), cv2.IMREAD_COLOR)
        if im is None: raise SystemExit('לא הצלחתי לפתוח את התמונה: ' + path)
        h, w = im.shape[:2]; big = max(W / w, H / h); fit = min(W / w, H / h)
        res = lambda k: cv2.resize(im, (max(1, round(w * k)), max(1, round(h * k))), interpolation=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC)
        b = res(big); x = round((b.shape[1] - W) * focus[0]); y = round((b.shape[0] - H) * focus[1]); full = b[y:y + H, x:x + W].copy(); k = big
        T = lambda k, x, y: None if not hole else np.array(hole, float) * k * [w, h] - [x, y]  # פתח בתמונה (שער, חלון) שהמצלמה נכנסת דרכו
        s.hole = T(big, x, y)
        s.pic = full  # התמונה עצמה, בלי הרקע המטושטש
        if fit / big < .84:  # תמונה שוכבת: רואים את כולה, על רקע מטושטש שלה. אף אחד לא נחתך
            c = res(min(fit * max(1, zoom), big)); x = round((c.shape[1] - W) * focus[0]); c = c[:H, x:x + W]  # zoom: כמה להתקרב, focus: לאן
            bg = dim(soft(full, 60), .62); y = (H - c.shape[0]) // 2; bg[y:y + c.shape[0]] = c; full = bg; s.hole = T(min(fit * max(1, zoom), big), x, -y); s.pic = c.copy()
        s.wide = s.pic.shape[0] < H * .8; s.thumb = Card(s.pic); s.tround = Card(s.pic, 46); s.tgray = Card(cv2.cvtColor(cv2.cvtColor(s.pic, cv2.COLOR_BGR2GRAY), cv2.COLOR_GRAY2BGR)); s.k = 1.35 if s.wide else 1
        s.full = full; s.card = Card(full); s.round = Card(full, 46)
        s.blur = soft(full, 34); s.gray = cv2.cvtColor(cv2.cvtColor(full, cv2.COLOR_BGR2GRAY), cv2.COLOR_GRAY2BGR); s.gcard = Card(s.gray)
        s.blurcard = Card(dim(cv2.GaussianBlur(cv2.resize(full, (W // 4, H // 4), interpolation=cv2.INTER_AREA), (0, 0), 5), .42), 11)
        s.warm = None


others = lambda A, B, pool: [x for x in pool if x is not A and x is not B] or [A, B]
CALM = [False]
_c = {}
def once(key, fn):
    if key not in _c:
        if len(_c) > 6: _c.pop(next(iter(_c)))
        _c[key] = fn()
    return _c[key]
black = lambda: np.zeros((H, W, 3), np.uint8)
SH = None
def shadow(d, c, M, a=.55):
    global SH
    if SH is None:
        m = np.zeros((H // 4 + 80, W // 4 + 80), np.uint8); m[40:-40, 40:-40] = 255
        SH = Card(np.zeros(m.shape + (3,), np.uint8), mask=cv2.GaussianBlur(m, (0, 0), 13))
    put(d, SH, M @ np.diag([c.w / W, c.h / H, 1.]) @ np.array([[4, 0, -160], [0, 4, -130], [0, 0, 1.]]), a)


def grow(d, c, cx, cy, s, rot, k, a=1., sh=0.):
    """תמונה בלי שוליים, שהרקע שלה מופיע (k) רק כשהיא ממלאת את המסך."""
    M = at(c.thumb, cx, cy, s, rot)
    if sh > 0: shadow(d, c.thumb, M, sh)
    put(d, c.thumb, M, a); put(d, c.card, at(c.card, cx, cy, s, rot), min(a, k))


# ───────── האפקטים ─────────
def nested(p, A, B, pool):
    o = others(A, B, pool); L = [A, o[0], o[-1], B]; s = ease(p) * 3; d = black()
    for k, c in enumerate(L):
        z = 3.2 ** (s - k) * (1 if k == 0 else out3(seg(p, .04 * k, .3 + .04 * k)))
        if k == 0 or z > .03:
            if k + 1 < 4 and s - k > (1.9 if L[k + 1].wide else 1.35): continue
            grow(d, c, W / 2, H / 2, z * (1 + .004 * math.sin(math.pi * p)), 34 * (k - s), 1 if k == 0 else seg(z, .55, 1) if k == 3 else 0, clamp((z - .03) / .06))
    return d


def strips(p, A, B, pool):
    d = np.empty((H, W, 3), np.uint8); n = 4
    for i in range(n):
        x0, x1 = W * i // n, W * (i + 1) // n; q = seg(p, i * .1, .7 + i * .1); e = ease(q); y = round(e * H); v = 30 * (q * (1 - q)) ** 2 * H / 30
        a, b = A.full[:, x0:x1], B.full[:, x0:x1]
        c = np.concatenate([b[H - y:], a[:H - y]] if i % 2 else [a[y:], b[:y]])
        k = int(v * .55) | 1; d[:, x0:x1] = cv2.blur(c, (1, k)) if k > 2 else c
    return d


def wall3d(p, A, B, pool):
    o = others(A, B, pool); g = 26; tw, th = W // 2, H // 2; S = (tw * 3 + g * 2, th * 3 + g * 2)
    def build(mid):
        w = np.full((S[1], S[0], 3), 14, np.uint8); j = 0
        for i in range(9):
            x, y = (i % 3) * (tw + g), (i // 3) * (th + g)
            if i == 4: w[y:y + th, x:x + tw] = mid.card.lv[1][0]; continue
            c = o[j % len(o)]; j += 1; n = 2 if c.wide else 1; h = (th - g * (n - 1)) // n
            for q in range(n):  # תמונות שוכבות: שתיים בתא
                if q: 
                    k = next((k for k in range(j, j + len(o)) if o[k % len(o)].wide), j); c = o[k % len(o)]; j = k + 1
                m = c.pic; z = max(tw / m.shape[1], h / m.shape[0]); m = cv2.resize(m, (math.ceil(m.shape[1] * z), math.ceil(m.shape[0] * z)), interpolation=cv2.INTER_AREA)
                a, b = (m.shape[1] - tw) // 2, (m.shape[0] - h) // 2; w[y + q * (h + g):y + q * (h + g) + h, x:x + tw] = m[b:b + h, a:a + tw]
        return Card(w, 30)
    first = p < .5; mid = A if first else B; wl = once(('w', id(mid), id(o[0])), lambda: build(mid))
    z = lerp(2, .5, ease(seg(p, 0, .3))) if first else lerp(.5, 2, ease(seg(p, .7, 1)))
    t = 180 * ease(seg(p, .14, .86)); ang = t if t < 90 else t - 180
    d = black(); near = 1 - seg(z, .5, .8)
    if near > 0:
        for j in range(5, 0, -1): put(d, wl, turn(wl, ang, z, -j * 70 * near), .16 * near)
    M = turn(wl, ang, z); put(d, wl, M)
    if z > .7: put(d, mid.card, M @ np.array([[.5, 0, tw + g], [0, .5, th + g], [0, 0, 1.]]), clamp((z - .7) / .3))
    return d


def flight(p, A, B, pool):
    o = others(A, B, pool); e = ease(p); cx, cy = lerp(0, 2500, e), lerp(0, 3900, e) + 260 * math.sin(math.pi * e); u = math.sin(math.pi * clamp(p)) ** .8
    z = 1.0 - .38 * u; r = -(14 * e) + 5 * math.sin(math.pi * e)
    V = np.array([[1, 0, W / 2], [0, 1, H / 2], [0, 0, 1.]]) @ np.array([[math.cos(math.radians(r)), -math.sin(math.radians(r)), 0], [math.sin(math.radians(r)), math.cos(math.radians(r)), 0], [0, 0, 1]]) @ np.diag([z, z, 1])
    q = np.zeros((H // 4, W // 4, 3), np.uint8); Q = np.diag([.25, .25, 1.])
    for i in range(12):  # שכבה רחוקה, חשוכה ומטושטשת
        c = o[i % len(o)].blurcard; x, y = -500 + (i % 3) * 1500, -900 + (i // 3) * 1750 + (i % 3) * 500
        put(q, c, Q @ V @ np.array([[1, 0, -cx * .55], [0, 1, -cy * .55], [0, 0, 1.]]) @ at(c, x, y, 3.4, 8 - 5 * (i % 4)), clamp(u * 1.6))
    d = cv2.resize(q, (W, H), interpolation=cv2.INTER_LINEAR); T = V @ np.array([[1, 0, -cx], [0, 1, -cy], [0, 0, 1.]])
    P = [(o[0], 1350, 700, .92, -7), (o[1 % len(o)], -60, 2130, .9, 9), (o[2 % len(o)], 1230, 2750, .95, 4), (o[3 % len(o)], 2560, 1750, .9, 16), (o[4 % len(o)], 1100, 4850, .9, 6)]
    for c, x, y, s, a in P: put(d, c.tround, T @ at(c.tround, x, y, s * (1.1 if c.wide else 1), a), clamp(u * 2))
    for c, x, y, a in ((A, 0, 0, 0), (B, 2500, 3900, 14)):
        edge = clamp(u * 6); put(d, c.tround, T @ at(c.tround, x, y, 1, a)); put(d, c.card, T @ at(c.card, x, y, 1, a), 1 - edge)
    return d


def fan(p, A, B, pool):
    o = others(A, B, pool); k = ease(seg(p, 0, .28)); q = ease(seg(p, .72, 1)); d = mix(A.full, dim(soft(A.gray, 16), .55), k)
    cs = [(A, 330, 560, .5, -4), (o[0], 790, 800, .44, 5), (o[1 % len(o)], 470, 1420, .48, 3)]
    sw = math.sin(math.pi * seg(p, .2, .8)); 
    for i, (c, x, y, s, r) in enumerate(cs):
        e = k if i == 0 else out3(seg(p, .08 + .06 * i, .34 + .06 * i)); X, Y, Sz, R = (lerp(W / 2, x, e), lerp(H / 2, y, e), lerp(1, s * c.k, e), r * e) if i == 0 else (x + (1 - e) * (900 if i == 1 else -900), y, s * c.k, r)
        M = at(c.thumb, X, Y, Sz, R)
        if e > .05: shadow(d, c.thumb, M, .5 * e)
        put(d, c.thumb, M); put(d, c.tgray, M, k)
        for j in range(5):  # מניפה צבעונית
            t = (j - 2) / 2; a = out3(seg(p, .26 + .03 * j, .42 + .03 * j)); f = [B, A, o[0], o[1 % len(o)], o[2 % len(o)]][(j + i * 2) % 5]
            put(d, f.thumb, at(f.thumb, X + t * 150 * s * 2 * sw, Y + 40 + abs(t) * 40 * sw, s * .56 * f.k * max(.01, a), t * 24 * sw + R), clamp(a * 5))
    if q > 0: grow(d, B, lerp(330, W / 2, q), lerp(600, H / 2, q), lerp(.25, 1, q), -4 * (1 - q), seg(q, .7, 1), clamp(q * 8), .6 * (1 - q))
    return d


def blinds(p, A, B, pool):
    a = ease(seg(p, 0, .42)); d = dim(mix(A.full, A.blur, clamp(a * 2)), 1 - .9 * a); n = 7; w = W / n; b = B.full
    k = int(150 * (1 - ease(seg(p, .3, .85)))) 
    if k > 2: b = cv2.blur(b, (k, 1))
    for i in range(n):
        e = ease(seg(p, .2 + .035 * i, .76 + .035 * i)); hw = w * e / 2 + e * .6; c = (i + .5) * w; x0, x1 = c - hw, c + hw
        i0, i1 = max(0, math.ceil(x0)), min(W, math.floor(x1))
        if i1 > i0: d[:, i0:i1] = b[:, i0:i1]
        for x, f in ((i0 - 1, i0 - x0), (i1, x1 - i1)):
            if 0 <= x < W and 0 < f < 1 and e > 0: d[:, x:x + 1] = cv2.addWeighted(d[:, x:x + 1], 1 - f, b[:, x:x + 1], f, 0)
    return d


def frames(p, A, B, pool):
    o = others(A, B, pool); d = mix(A.full, dim(A.full, .7), ease(seg(p, 0, .4))); L = [o[0], A, o[1 % len(o)], o[-1], B]
    for i, c in enumerate(L):
        e = ease(seg(p, .02 + i * .09, .62 + i * .095)); last = i == 4
        grow(d, c, W / 2, H / 2, max(.001, e), 0, seg(e, .6, 1) if last else 0, clamp(e * 12), .7 * min(1, e * 4) * (1 - seg(e, .95, 1)) if e > .02 else 0)
    return d


def swing(p, A, B, pool):
    f = lambda q: 75 * ease(q) if q < .5 else -75 * (1 - ease(q)); v = math.sin(math.pi * p) ** 4; n = 1 if v < .02 else 15; acc = None
    for j in range(n):
        q = clamp(p + (j / max(1, n - 1) - .5) * .11 * (n > 1)); im = A if q < .5 else B; r = f(q); a = math.radians(r); z = 1 + .25 * abs(math.sin(a))
        C, S = math.cos(a) * z, math.sin(a) * z; px, py = W * .5, H * 1.05; M = np.array([[C, -S, px - C * px + S * py], [S, C, py - S * px - C * py]])
        g = cv2.warpAffine(im.full, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101); acc = g.astype(np.uint16) if acc is None else cv2.add(acc, g.astype(np.uint16))
    return acc.astype(np.uint8) if n == 1 else cv2.convertScaleAbs(acc, alpha=1 / n)


def window(p, A, B, pool):
    d = mix(A.full, dim(A.full, .28), ease(seg(p, 0, .25))); e = out3(seg(p, .12, .42)); g = ease(seg(p, .66, .96)); c = ease(seg(p, .56, .84))
    w, h = lerp(W * .78 * e, W, g), lerp(min(H * .5, B.pic.shape[0] * .94) * min(1, e * 1.3), H, g); x0, x1 = round((W - w) / 2), round((W + w) / 2); y0, y1 = round((H - h) / 2), round((H + h) / 2)
    if w > 4 and h > 4:
        z = 1 + .1 * (1 - ease(seg(p, .12, .96))); src = B.gray if c == 0 else B.full if c == 1 else mix(B.gray, B.full, c)
        s = cv2.warpAffine(src, np.array([[z, 0, W / 2 * (1 - z)], [0, z, H / 2 * (1 - z)]]), (W, H), borderMode=cv2.BORDER_REPLICATE); t = round(7 * (1 - g))
        if t: cv2.rectangle(d, (x0 - t, y0 - t), (x1 + t - 1, y1 + t - 1), (245, 245, 245), -1)
        d[y0:y1, x0:x1] = s[y0:y1, x0:x1]
    return d


_g = {}
def kaleido(p, A, B, pool):
    if not _g:
        y, x = np.mgrid[0:H // 2, 0:W // 2].astype(np.float32); _g['x'], _g['y'] = x, y; X, Y = x - W / 4, y - H / 4; _g['r'], _g['t'] = cv2.cartToPolar(X, Y)
    k = ease(seg(p, 0, .26)) * (1 - ease(seg(p, .74, 1))); s = mix(A.full, B.full, ease(seg(p, .38, .62)))
    if k < .001: return s
    n = math.pi / 6; t = np.abs(np.mod(_g['t'] + p * 1.2, 2 * n) - n) - math.pi / 2 + .9 * (p - .5); r = _g['r'] * .8  # מראות, בלי למתוח פנים
    half = cv2.resize(s, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
    z = cv2.remap(half, np.cos(t) * r + W / 4, np.sin(t) * r + H / 4 + 60, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)
    return sparkle(mix(s, cv2.resize(z, (W, H), interpolation=cv2.INTER_LINEAR), k), p, k)


def sparkle(d, p, k, n=70, seed=3):
    """נקודות אור רכות שעולות לאט. בלי הבזק."""
    rng = np.random.RandomState(seed); L = np.zeros((H // 2, W // 2, 3), np.uint8)
    for i in range(n):
        x, y, z, f, r = rng.rand(5); a = k * (.5 + .5 * math.sin(6.28 * (f + p * 1.5))); yy = (y - p * (.15 + .3 * z)) % 1
        cv2.circle(L, (int(x * W * 8), int(yy * H * 8)), int((1.2 + 3.5 * z * r) * 16), (150 * a, 215 * a, 255 * a), -1, cv2.LINE_AA, 4)
    g = cv2.resize(cv2.GaussianBlur(cv2.resize(L, (W // 4, H // 4)), (0, 0), 5), (W // 2, H // 2)); return cv2.add(d, cv2.resize(cv2.add(L, g), (W, H)))


def glass(p, A, B, pool):
    d = mix(A.full, A.blur, ease(seg(p, .3, .75))); e = out3(seg(p, .02, .5)); g = ease(seg(p, .55, 1)); s = lerp(.66, 1, g)
    grow(d, B, lerp(W * 1.75, W / 2 - 40 * (1 - g), e), H / 2 - 30 * (1 - g) + 40 * (1 - e), s * lerp(1.25 if B.wide else 1, 1, g), (1 - e) * 9, seg(g, .5, 1), 1, .85 * (1 - g)); return d


def _stars():
    r = np.random.RandomState(5); y = np.linspace(0, 1, H)[:, None, None]; d = np.broadcast_to((1 - y) * np.array([38, 14, 10]) + y * np.array([92, 42, 40]), (H, W, 3)).astype(np.uint8).copy()
    for _ in range(260): v = int(90 + 165 * r.rand()); cv2.circle(d, (r.randint(W), r.randint(H)), 1 if r.rand() < .8 else 3, (v, v, v), -1, cv2.LINE_AA)
    return d


def puzzle(p, A, B, pool):
    nx, ny = 4, 7; w, h = W / nx, H / ny; bg = once('stars', _stars)
    def bits(P):
        o = []
        for j in range(ny):
            for i in range(nx): o.append(Card(np.ascontiguousarray(P.full[round(j * h):round((j + 1) * h), round(i * w):round((i + 1) * w)]), mask=np.full((round((j + 1) * h) - round(j * h), round((i + 1) * w) - round(i * w)), 255, np.uint8)))
        return o
    d = bg.copy(); r = np.random.RandomState(9); R = r.rand(28, 4)
    if p <= 0: return A.full.copy()
    if p >= 1: return B.full.copy()
    for P, on in ((A, p < .56), (B, p > .3)):
        if not on: continue
        for n, c in enumerate(once(('b', id(P)), lambda: bits(P))):
            i, j = n % nx, n // nx; q = seg(p, R[n, 0] * .14, .4 + R[n, 0] * .14) if P is A else 1 - seg(p, .34 + R[n, 1] * .2, .8 + R[n, 1] * .2)
            e = q ** 3 if P is A else 1 - out3(1 - q); X = (i + .5) * w + (1 if i > 1 else -1) * e * (900 + 700 * R[n, 2]); Y = (j + .5) * h + (R[n, 3] - .5) * 1900 * e
            if e < .002 : 
                x0, y0 = round(i * w), round(j * h); d[y0:y0 + c.h, x0:x0 + c.w] = c.lv[0][0]
            else: put(d, c, at(c, X, Y, 1.004 - .25 * e, (R[n, 2] - .5) * 70 * e))
    return d


def glow(p, A, B, pool):
    """אור חם שעובר לאט. הבהירות מוגבלת, ולכן אין הבזק."""
    k = math.sin(math.pi * clamp(p)) ** 1.5; s = mix(A.full, B.full, ease(seg(p, .32, .68))); d = mix(s, mix(A.blur, B.blur, ease(seg(p, .32, .68))), clamp(k * 1.4))
    y, x = np.mgrid[0:H // 8, 0:W // 8].astype(np.float32) * 8; cx, cy = lerp(-200, W + 200, ease(p)), H * .38; g = np.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * 520 ** 2)) * k
    L = cv2.resize((g[..., None] * np.array([60, 135, 215], np.float32)).astype(np.uint8), (W, H)); d = cv2.add(dim(d, 1 - .28 * k), L); q = np.zeros((H // 2, W // 2, 3), np.uint8)
    for j, (t, r, c) in enumerate([(-.5, 30, (90, 170, 255)), (.35, 16, (120, 220, 160)), (.75, 46, (110, 120, 240)), (1.25, 24, (200, 170, 120))]):
        cv2.circle(q, (int((cx + (W / 2 - cx) * t * 1.6) / 2), int((cy + (H / 2 - cy) * t * 1.6) / 2)), r, tuple(v * k * .35 for v in c), -1, cv2.LINE_AA)
    return cv2.add(d, cv2.resize(q, (W, H)))


def gate(p, A, B, pool):
    """המצלמה נכנסת דרך שער או חלון שבתמונה A, ובצד השני מחכה B."""
    h = A.hole if A.hole is not None else np.array([[W * .3, H * .35], [W * .7, H * .35], [W * .7, H * .65], [W * .3, H * .65]])
    if getattr(A, 'gcut', None) is None:
        m = np.zeros((H, W), np.uint8); cv2.fillPoly(m, [np.int32(h * 16)], 255, cv2.LINE_AA, 4); A.gcut = cv2.GaussianBlur(m, (0, 0), 5)
    c = (h.min(0) + h.max(0)) / 2; z = (3 if CALM[0] else 14) ** ease(p); q = ease(seg(p, .12, .5)); d = h.max(0) - h.min(0)
    f = lambda z: (lambda x: (1 + x ** -6) ** (-1 / 6))(max(d[0] / W, d[1] / H) * z * 1.25); s, s0 = f(z), f(1); k = clamp((s - s0) / (1 - s0)); cx, cy = lerp(c[0], W / 2, k), lerp(c[1], H / 2, k)
    a = cv2.warpAffine(A.full, np.array([[z, 0, cx - z * c[0]], [0, z, cy - z * c[1]]]), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    m = cv2.warpAffine(A.gcut, np.array([[z, 0, cx - z * c[0]], [0, z, cy - z * c[1]]]), (W, H), flags=cv2.INTER_LINEAR).astype(np.float32) / 255 * q; m = np.maximum(m, ease(seg(p, .6, .85)))
    b = cv2.warpAffine(B.full, np.array([[s, 0, cx - s * W / 2], [0, s, cy - s * H / 2]]), (W, H), flags=cv2.INTER_AREA if s < .6 else cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)
    return cv2.blendLinear(b, a, m, 1 - m)


# ── מעברים רגועים: בלי סיבוב, בלי תנועה מהירה ──
def fade(p, A, B, pool):
    return mix(A.full, B.full, ease(p))


def gentle(p, A, B, pool):
    """התמונה החדשה מופיעה במקום, קטנה במעט, וגדלה לאט."""
    d = mix(A.full, A.blur, ease(seg(p, 0, .5))); e = ease(seg(p, .1, .5)); g = ease(seg(p, .4, 1)); grow(d, B, W / 2, H / 2, lerp(.9, 1, g), 0, seg(g, .3, 1), e, .6 * e * (1 - g)); return d


def mosaic(p, A, B, pool):
    """קיר עומד של כל התמונות. שום דבר לא זז, רק מופיע ונעלם."""
    def build():
        n = len(pool); c = 3 if n <= 21 else 4; g = 14; rows = math.ceil(n / c); w = (W - g * (c + 1)) / c; h = min(w * .8, (H - 260 - g * (rows + 1)) / rows); d = np.full((H, W, 3), (34, 20, 18), np.uint8); y0 = (H - rows * (h + g) + g) / 2
        for i, x in enumerate(pool):
            m = x.pic; z = max(w / m.shape[1], h / m.shape[0]); m = cv2.resize(m, (math.ceil(m.shape[1] * z), math.ceil(m.shape[0] * z)), interpolation=cv2.INTER_AREA); a, b = int((m.shape[1] - w) / 2), int((m.shape[0] - h) * (.5 if x.wide else .42))
            row = i // c; k = c if row < rows - 1 else n - c * (rows - 1); X = int((W - k * (w + g) + g) / 2 + (k - 1 - i % c) * (w + g)); Y = int(y0 + row * (h + g)); d[Y:Y + int(h), X:X + int(w)] = m[b:b + int(h), a:a + int(w)]
        return d
    w = once(('mosaic', len(pool)), build); return mix(A.full, w, ease(seg(p, 0, .22))) if p < .7 else mix(w, B.full, ease(seg(p, .78, 1)))


# שם: (פונקציה, שם בעברית, משך בשניות, מסחרר?)
FX = {
    'fade': (fade, 'התחלפות רכה', 1.3, 0), 'gentle': (gentle, 'הופעה עדינה', 1.7, 0), 'mosaic': (mosaic, 'קיר של כולם, עומד', 6.0, 0),
    'glass': (glass, 'מסגרת מרחפת', 1.9, 0), 'nested': (nested, 'תמונה בתוך תמונה', 2.4, 1), 'strips': (strips, 'רצועות', 1.5, 0),
    'wall3d': (wall3d, 'קיר תמונות מסתובב', 3.8, 0), 'flight': (flight, 'מעוף בין תמונות', 3.2, 0), 'fan': (fan, 'מניפה צבעונית', 3.8, 0),
    'blinds': (blinds, 'תריס נפתח', 2.2, 0), 'frames': (frames, 'מסגרת בתוך מסגרת', 2.4, 0), 'swing': (swing, 'סיבוב מהיר', 1.2, 1),
    'window': (window, 'חלון בשחור־לבן', 2.8, 0), 'kaleido': (kaleido, 'קליידוסקופ ונצנוצים', 3.2, 1), 'puzzle': (puzzle, 'פאזל שמתחבר', 3.0, 0), 'gate': (gate, 'נכנסים דרך השער', 2.6, 0), 'glow': (glow, 'אור חם', 2.4, 0)}


def frame(name, p, A, B, pool):
    return A.full.copy() if p <= 0 else B.full.copy() if p >= 1 else FX[name][0](p, A, B, pool)
