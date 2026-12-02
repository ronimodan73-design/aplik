# -*- coding: utf-8 -*-
# "חנוכת הבית" - סרטון חנוכה לשכבה ח' (שחקים). מנוע: PIL -> ffmpeg
import sys, os, math, random, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps, ImageChops
import numpy as np

W, H, FPS = 1920, 1080, 30
BASE = os.path.dirname(os.path.abspath(__file__))
PH = os.path.join(BASE, 'photos')
FD = '/home/claude/hv/fonts'
GOLD = (244, 196, 92)
CREAM = (255, 247, 230)

def font(name, size):
    return ImageFont.truetype(f'{FD}/{name}.ttf', size, layout_engine=ImageFont.Layout.RAQM)

_fc = {}
def F(name, size):
    k = (name, size)
    if k not in _fc: _fc[k] = font(name, size)
    return _fc[k]

def ease(x):
    x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)

def outc(x):
    x = max(0.0, min(1.0, x)); return 1 - (1 - x) ** 3

# ---------------- text ----------------
def text_layer(words_lines, fname, size, color=CREAM, gap=1.25, shadow=True):
    """words_lines: list of lines (strings). returns list of (word_img, x, y) placed centered."""
    f = F(fname, size)
    items = []
    lh = int(size * gap)
    total_h = lh * len(words_lines)
    y0 = (H - total_h) // 2
    for li, line in enumerate(words_lines):
        words = line.split(' ')
        sp = f.getlength(' ', direction='rtl')
        ws = [f.getlength(w, direction='rtl') for w in words]
        lw = sum(ws) + sp * (len(words) - 1)
        x = (W + lw) / 2  # right edge
        for w, wl in zip(words, ws):
            x -= wl
            items.append((w, int(x), y0 + li * lh, f, color))
            x -= sp
    return items

def draw_words(canvas, items, t, start, per=0.22, rise=18, alpha=1.0, glow=False):
    """word-by-word reveal (RTL order = list order)."""
    if alpha <= 0: return
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    ds = ImageDraw.Draw(sh)
    any_ = False
    for i, (w, x, y, f, col) in enumerate(items):
        p = outc((t - start - i * per) / 0.45)
        if p <= 0: continue
        any_ = True
        a = int(255 * p * alpha)
        yy = y + int(rise * (1 - p))
        ds.text((x, yy + 4), w, font=f, fill=(0, 0, 0, int(a * 0.85)), direction='rtl')
        d.text((x, yy), w, font=f, fill=col + (a,), direction='rtl')
    if not any_: return
    sh = sh.filter(ImageFilter.GaussianBlur(10))
    canvas.alpha_composite(sh)
    if glow:
        g = layer.filter(ImageFilter.GaussianBlur(14))
        canvas.alpha_composite(g)
    canvas.alpha_composite(layer)

# ---------------- photos ----------------
_pc = {}
def load(name):
    if name in _pc: return _pc[name]
    im = ImageOps.exif_transpose(Image.open(os.path.join(PH, name + '.jpg'))).convert('RGB')
    # warm, slightly punchy grade
    arr = np.asarray(im).astype(np.float32)
    arr = (arr - 128) * 1.06 + 128
    arr[..., 0] *= 1.03; arr[..., 2] *= 0.96
    im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
    iw, ih = im.size
    ar = iw / ih
    if ar > 1.45:  # wide enough: full-frame cover
        s = max(W * 1.14 / iw, H * 1.14 / ih)
        big = im.resize((int(iw * s), int(ih * s)), Image.LANCZOS)
        res = ('cover', big)
    else:  # framed photo on blurred background
        s = max(W / iw, H / ih) * 1.15
        bg = im.resize((int(iw * s), int(ih * s)), Image.BILINEAR).filter(ImageFilter.GaussianBlur(28))
        bg = Image.blend(bg, Image.new('RGB', bg.size, (10, 8, 6)), 0.45)
        fh = int(H * 0.80); fw = int(fh * ar)
        if fw > W * 0.80: fw = int(W * 0.80); fh = int(fw / ar)
        ph = im.resize((fw, fh), Image.LANCZOS)
        b = 14
        card = Image.new('RGBA', (fw + 2 * b, fh + 2 * b), (255, 252, 245, 255))
        card.paste(ph, (b, b))
        res = ('frame', bg, card)
    _pc[name] = res
    return res

def photo_frame(name, u, seed):
    """u in [0,1] progress through the shot -> RGBA full frame"""
    rnd = random.Random(seed)
    data = load(name)
    if data[0] == 'cover':
        big = data[1]
        bw, bh = big.size
        z0, z1 = (1.0, 1.10) if seed % 2 == 0 else (1.10, 1.0)
        z = z0 + (z1 - z0) * ease(u)
        cw, ch = W * 1.14 / z * (bw / (W * 1.14)) if False else (bw / z / 1.0, None)
        # crop window size
        sc = min(bw / W, bh / H) / z
        cw, ch = W * sc, H * sc
        dx = (bw - cw); dy = (bh - ch)
        px = 0.5 + (0.35 if seed % 3 == 0 else -0.35 if seed % 3 == 1 else 0) * (u - 0.5)
        py = 0.5 + 0.15 * (u - 0.5)
        x = dx * px; y = dy * py
        fr = big.resize((W, H), Image.BILINEAR, box=(x, y, x + cw, y + ch))
        return fr.convert('RGBA')
    _, bg, card = data
    bw, bh = bg.size
    z = 1.0 + 0.06 * u
    sc = min(bw / W, bh / H) / z
    cw, ch = W * sc, H * sc
    fr = bg.resize((W, H), Image.BILINEAR, box=((bw - cw) / 2, (bh - ch) / 2, (bw + cw) / 2, (bh + ch) / 2)).convert('RGBA')
    ang = (rnd.random() - 0.5) * 4.0 * (1 - 0.5 * u)
    cz = 0.96 + 0.06 * ease(u)
    c = card.resize((int(card.width * cz), int(card.height * cz)), Image.BILINEAR)
    c = c.rotate(ang, resample=Image.BICUBIC, expand=True)
    shadow = Image.new('RGBA', c.size, (0, 0, 0, 0))
    shadow.putalpha(c.getchannel('A').point(lambda v: int(v * 0.55)))
    shadow = shadow.filter(ImageFilter.GaussianBlur(18))
    ox = (W - c.width) // 2 + int((rnd.random() - 0.5) * 60)
    oy = (H - c.height) // 2 - 10
    fr.alpha_composite(shadow, (ox + 10, oy + 18))
    fr.alpha_composite(c, (ox, oy))
    return fr

# ---------------- overlays ----------------
_vig = None
def vignette():
    global _vig
    if _vig is None:
        y, x = np.ogrid[:H, :W]
        r = np.sqrt(((x - W / 2) / (W / 2)) ** 2 + ((y - H / 2) / (H / 2)) ** 2)
        a = np.clip((r - 0.55) / 0.75, 0, 1) ** 1.6 * 200
        v = np.zeros((H, W, 4), np.uint8); v[..., 3] = a.astype(np.uint8)
        _vig = Image.fromarray(v, 'RGBA')
    return _vig

_grad = None
def bottom_grad():
    global _grad
    if _grad is None:
        a = np.zeros((H, W, 4), np.uint8)
        ys = np.arange(H)
        al = np.clip((ys - H * 0.55) / (H * 0.45), 0, 1) ** 1.5 * 210
        a[..., 3] = al[:, None].astype(np.uint8)
        _grad = Image.fromarray(a, 'RGBA')
    return _grad

BOKEH = [(random.Random(i).random(), random.Random(i * 7 + 1).random(), 6 + random.Random(i * 3).random() * 26,
          random.Random(i * 5).random()) for i in range(28)]
def bokeh(canvas, t, strength=1.0):
    if strength <= 0: return
    layer = Image.new('RGBA', (W // 4, H // 4), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for (bx, by, r, ph) in BOKEH:
        x = (bx * W + math.sin(t * 0.3 + ph * 6) * 60) / 4
        y = ((by * H - t * (14 + ph * 20)) % (H + 100) - 50) / 4
        a = int((0.35 + 0.65 * (0.5 + 0.5 * math.sin(t * 1.3 + ph * 9))) * 70 * strength)
        rr = r / 4
        d.ellipse([x - rr, y - rr, x + rr, y + rr], fill=GOLD + (a,))
    layer = layer.filter(ImageFilter.GaussianBlur(2)).resize((W, H), Image.BILINEAR)
    canvas.alpha_composite(layer)

def letterbox(canvas, h=70):
    d = ImageDraw.Draw(canvas)
    d.rectangle([0, 0, W, h], fill=(0, 0, 0, 255)); d.rectangle([0, H - h, W, H], fill=(0, 0, 0, 255))

def flash(canvas, a):
    if a <= 0: return
    canvas.alpha_composite(Image.new('RGBA', (W, H), (255, 250, 240, int(255 * min(1, a)))))

# ---------------- timeline ----------------
# photo shots: (start, dur, photo, caption, kind)  kind: 'cap' lower caption, 'big' center big
SHOTS = []
CHAPTERS = []  # (time, kicker, title)
def shot(s, d, ph, cap=None, kind='cap'):
    SHOTS.append((s, d, ph, cap, kind))

CHAPTERS += [(12.0, 'פרק א׳', 'חנוכת הבית'), (40.5, 'פרק ב׳', 'היום הראשון'),
             (71.0, 'פרק ג׳', 'לומדים ביחד'), (97.5, 'פרק ד׳', 'יוצאים לאור')]
shot(12.0, 6.0, 'p02', 'פעם היה פה רק חול.')
shot(18.0, 5.0, 'p16', 'ואז, לאט לאט, קם בית.')
shot(23.0, 5.0, 'p15', 'קירות. חלונות. מדרגות.')
shot(28.0, 5.0, 'p04', 'גזירת סרט. ריח של צבע חדש.')
shot(33.0, 4.3, 'p03', 'רק דבר אחד עוד היה חסר...')
shot(40.5, 4.5, 'p11', 'ברוכים הבאים.')
shot(45.0, 4.0, 'p05', 'ספטמבר. בלונים. פרפרים בבטן.')
shot(49.0, 4.0, 'p07', 'חיבוק של "התגעגעתי".')
shot(53.0, 4.0, 'p06', 'חיוכים של התחלה.')
shot(57.0, 4.0, 'p08', 'כיתה ריקה מתמלאת.')
shot(61.0, 4.0, 'p10', 'הלוח הראשון של שכבה ח׳.')
shot(65.0, 6.0, 'p14', 'ואז כולם. ביחד. על המדרגות.')
shot(71.0, 4.5, 'p09', 'לומדים.')
shot(75.5, 3.5, 'v175', 'חושבים.')
shot(79.0, 3.5, 'p12', 'מקשיבים.')
shot(82.5, 3.5, 'v229', 'מתחרים.')
shot(86.0, 3.5, 'p19', 'מתווכחים.')
shot(89.5, 3.5, 'v183', 'מתפלאים.')
shot(93.0, 4.5, 'p13', 'ובעיקר: ביחד.')
shot(97.5, 4.5, 'p28', 'יוצאים החוצה.')
mont = [('p22', 'שמש.'), ('p23', 'צל.'), ('p20', 'פיקניק.'), ('p21', 'חברות.'), ('p25', 'יצירה.'),
        ('p30', 'רעיונות.'), ('p01', 'שטויות.'), ('p29', 'סלפי.'), ('v266', 'טבע.'), ('v283', 'שבילים.')]
for i, (p, c) in enumerate(mont):
    shot(102.0 + i * 2.6, 2.6, p, c, 'word')
shot(128.0, 5.0, 'v247', 'ירושלים.')
shot(133.0, 5.5, 'v251', 'העיר שבה הודלקה המנורה הראשונה.')
shot(138.5, 4.0, 'v235', 'ומחיאות כפיים.')
shot(142.5, 4.0, 'p17', 'שכבה אחת.')
shot(146.5, 4.0, 'p18', 'המון לב.')

FLASHES = [12.0, 37.0, 40.5, 71.0, 97.5, 128.0]
MENORAH = ['p14', 'p05', 'p07', 'p20', 'p23', 'v251', 'p17', 'v266', 'p29']  # [0]=shamash
TOTAL = 180.0

def chapter_card(canvas, t):
    for (ct, kick, title) in CHAPTERS:
        lt = t - ct
        if -0.1 < lt < 3.2:
            a = ease(lt / 0.4) * (1 - ease((lt - 2.5) / 0.6))
            if a <= 0: continue
            k = text_layer([kick], 'rubik-500', 40, GOLD)
            k = [(w, x, y - 70, f, c) for (w, x, y, f, c) in k]
            tt = text_layer([title], 'frank-ruhl-libre-700', 128, CREAM)
            tt = [(w, x, y + 10, f, c) for (w, x, y, f, c) in tt]
            dim = Image.new('RGBA', (W, H), (0, 0, 0, int(110 * a)))
            canvas.alpha_composite(dim)
            draw_words(canvas, k, lt, 0.05, per=0.1, alpha=a)
            draw_words(canvas, tt, lt, 0.25, per=0.18, alpha=a, glow=True)
            # thin gold line
            d = ImageDraw.Draw(canvas)
            lw = int(360 * outc((lt - 0.2) / 0.8))
            if lw > 0:
                d.rectangle([W // 2 - lw // 2, H // 2 + 120, W // 2 + lw // 2, H // 2 + 123], fill=GOLD + (int(255 * a),))
            return True
    return False

def caption(canvas, t, s, d, cap, kind):
    lt = t - s
    if kind == 'word':
        a = ease(lt / 0.25) * (1 - ease((lt - d + 0.35) / 0.3))
        items = text_layer([cap], 'frank-ruhl-libre-700', 150, CREAM)
        items = [(w, x, y + 300, f, c) for (w, x, y, f, c) in items]
        draw_words(canvas, items, lt, 0.05, per=0.1, rise=30, alpha=a, glow=True)
        return
    a = ease((lt - 0.6) / 0.4) * (1 - ease((lt - d + 0.5) / 0.4))
    if a <= 0: return
    size = 76 if len(cap) < 22 else 62
    items = text_layer([cap], 'rubik-700', size, CREAM)
    items = [(w, x, H - 210 - (y - (H - size) // 2) * 0, f, c) for (w, x, y, f, c) in items]
    draw_words(canvas, items, lt, 0.7, per=0.16, alpha=a)

def black_text(canvas, t):
    # intro
    if t < 12.0:
        bokeh(canvas, t, ease((t - 6.5) / 1.5) * (1 - ease((t - 11.3) / 0.7)))
        if t < 7.0:
            a = 1 - ease((t - 6.3) / 0.6)
            draw_words(canvas, text_layer(['חנוכה.'], 'frank-ruhl-libre-700', 190, CREAM)
                       , t, 0.6, alpha=a, glow=True)
            it = text_layer(['מילה אחת. שתי משמעויות.'], 'rubik-300', 60, GOLD)
            draw_words(canvas, [(w, x, y + 170, f, c) for (w, x, y, f, c) in it], t, 2.4, per=0.35, alpha=a)
        else:
            a = 1 - ease((t - 11.2) / 0.6)
            l1 = text_layer(['להדליק אור.'], 'frank-ruhl-libre-700', 130, GOLD)
            l2 = text_layer(['לחנוך בית.'], 'frank-ruhl-libre-700', 130, CREAM)
            draw_words(canvas, [(w, x, y - 90, f, c) for (w, x, y, f, c) in l1], t, 7.3, per=0.3, alpha=a, glow=True)
            draw_words(canvas, [(w, x, y + 90, f, c) for (w, x, y, f, c) in l2], t, 9.0, per=0.3, alpha=a, glow=True)
        return True
    if 37.3 <= t < 40.5:
        a = 1 - ease((t - 40.0) / 0.4)
        draw_words(canvas, text_layer(['אתם.'], 'frank-ruhl-libre-700', 240, GOLD), t, 37.45, alpha=a, glow=True)
        return True
    if 150.5 <= t < 158.0:
        bokeh(canvas, t, 0.6)
        a = 1 - ease((t - 157.2) / 0.7)
        l1 = text_layer(['בניין בונים מבטון.'], 'frank-ruhl-libre-500', 96, CREAM)
        l2 = text_layer(['בית בונים מאנשים.'], 'frank-ruhl-libre-700', 118, GOLD)
        draw_words(canvas, [(w, x, y - 80, f, c) for (w, x, y, f, c) in l1], t, 151.0, per=0.35, alpha=a)
        draw_words(canvas, [(w, x, y + 80, f, c) for (w, x, y, f, c) in l2], t, 153.6, per=0.45, alpha=a, glow=True)
        return True
    return False

# ---- menorah finale ----
_circ = {}
def circle_photo(name, r):
    k = (name, r)
    if k in _circ: return _circ[k]
    im = ImageOps.exif_transpose(Image.open(os.path.join(PH, name + '.jpg'))).convert('RGB')
    im = ImageOps.fit(im, (2 * r, 2 * r), Image.LANCZOS)
    m = Image.new('L', (2 * r, 2 * r), 0); ImageDraw.Draw(m).ellipse([0, 0, 2 * r - 1, 2 * r - 1], fill=255)
    out = Image.new('RGBA', (2 * r + 12, 2 * r + 12), (0, 0, 0, 0))
    ImageDraw.Draw(out).ellipse([0, 0, 2 * r + 11, 2 * r + 11], fill=GOLD + (255,))
    im = im.convert('RGBA'); im.putalpha(m)
    out.alpha_composite(im, (6, 6))
    _circ[k] = out
    return out

def menorah(canvas, t):
    T0 = 158.0
    lt = t - T0
    if lt < 0: return False
    bokeh(canvas, t, 0.8)
    a_all = ease(lt / 0.8)
    d = ImageDraw.Draw(canvas)
    cx, base_y = W // 2, 880
    xs = [cx + (i - 4) * 150 for i in range(9)]  # index 4 = shamash (center, taller)
    col = GOLD + (int(255 * a_all),)
    # stem & base
    d.rectangle([cx - 10, 640, cx + 10, base_y], fill=col)
    d.rounded_rectangle([cx - 170, base_y, cx + 170, base_y + 22], 10, fill=col)
    # arms (semi-circles)
    for k in range(1, 5):
        rr = k * 150; ry = k * 52
        d.arc([cx - rr, 640 - ry, cx + rr, 640 + ry], 0, 180, fill=col, width=14)
    # cups
    tops = []
    for i, x in enumerate(xs):
        top = 560 if i == 4 else 620
        d.rectangle([x - 10, top, x + 10, 640], fill=col)
        d.rounded_rectangle([x - 26, top - 14, x + 26, top + 4], 6, fill=col)
        tops.append((x, top - 14))
    # lighting order: shamash first, then candles right-to-left (Hebrew order: newest on left; lit left->right)
    order = [4, 3, 2, 1, 0, 5, 6, 7, 8]  # visually from center outward right then left
    order = [4, 8, 7, 6, 5, 3, 2, 1, 0]
    for n, idx in enumerate(order):
        st = 1.0 + n * 0.95
        p = outc((lt - st) / 0.6)
        if p <= 0: continue
        x, ty = tops[idx]
        # flame
        fl = 1 + 0.08 * math.sin(t * 13 + idx)
        fh = 46 * p * fl
        glow = Image.new('RGBA', (240, 240), (0, 0, 0, 0))
        ImageDraw.Draw(glow).ellipse([60, 60, 180, 180], fill=(255, 190, 80, int(150 * p)))
        glow = glow.filter(ImageFilter.GaussianBlur(26))
        canvas.alpha_composite(glow, (x - 120, int(ty - 30 - 120)))
        d.ellipse([x - 11, ty - fh, x + 11, ty + 2], fill=(255, 214, 120, int(255 * p)))
        d.ellipse([x - 5, ty - fh * 0.55, x + 5, ty], fill=(255, 250, 230, int(255 * p)))
        # photo bubble above
        r = 74 if idx == 4 else 64
        cp = circle_photo(MENORAH[n], r)
        s = 0.6 + 0.4 * outc((lt - st - 0.15) / 0.6)
        c2 = cp.resize((max(2, int(cp.width * s)), max(2, int(cp.height * s))), Image.BILINEAR)
        if p < 1:
            al = c2.getchannel('A').point(lambda v: int(v * p)); c2.putalpha(al)
        yy = int(ty - 70 - r * 2 - (40 if idx == 4 else 0) - 14 * math.sin(t * 1.5 + idx))
        canvas.alpha_composite(c2, (x - c2.width // 2, yy + (cp.height - c2.height) // 2))
    # final title
    if lt > 10.0:
        a = 1 - ease((t - 177.0) / 1.2)
        tt = text_layer(['חנוכה שמח, שכבה ח׳'], 'frank-ruhl-libre-700', 92, CREAM)
        draw_words(canvas, [(w, x, y - 440, f, c) for (w, x, y, f, c) in tt], lt, 10.2, per=0.25, alpha=a, glow=True)
    if lt > 13.5:
        a = 1 - ease((t - 177.0) / 1.2)
        tt = text_layer(['רבעון ב׳: בקרוב.'], 'rubik-500', 50, GOLD)
        draw_words(canvas, [(w, x, y + 430, f, c) for (w, x, y, f, c) in tt], lt, 13.6, per=0.3, alpha=a)
    if lt > 15.5:
        a = ease((lt - 15.5) / 0.8) * (1 - ease((t - 177.0) / 1.2))
        tt = text_layer(['עריכה: רוני מודן · שחקים'], 'rubik-300', 30, CREAM)
        draw_words(canvas, [(w, x, y + 495, f, c) for (w, x, y, f, c) in tt], lt, 15.5, per=0.05, alpha=a * 0.8)
    return True

def frame(t):
    canvas = Image.new('RGBA', (W, H), (8, 6, 5, 255))
    # photos with crossfade
    active = [s for s in SHOTS if s[0] - 0.5 <= t < s[0] + s[1] + 0.5]
    for (s, d, ph, cap, kind) in active:
        fade = 0.45 if kind != 'word' else 0.25
        a = ease((t - s + fade) / fade) if t < s else (1 - ease((t - s - d) / fade) if t > s + d else 1)
        if a <= 0: continue
        u = (t - s + 0.5) / (d + 1.0)
        fr = photo_frame(ph, u, hash(ph) % 97)
        if a < 1:
            fr.putalpha(int(255 * a))
        canvas.alpha_composite(fr)
    in_photo = any(s[0] <= t < s[0] + s[1] for s in SHOTS)
    if active:
        canvas.alpha_composite(vignette())
        canvas.alpha_composite(bottom_grad())
        bokeh(canvas, t, 0.35)
        for (s, d, ph, cap, kind) in active:
            if cap and s <= t < s + d: caption(canvas, t, s, d, cap, kind)
        chapter_card(canvas, t)
        letterbox(canvas, 64)
    black_text(canvas, t)
    menorah(canvas, t)
    for ft in FLASHES:
        if ft - 0.05 <= t < ft + 0.4:
            flash(canvas, 1 - ease((t - ft) / 0.4) if t >= ft else 1)
    # global fade out
    if t > 178.6:
        canvas.alpha_composite(Image.new('RGBA', (W, H), (0, 0, 0, int(255 * ease((t - 178.6) / 1.2)))))
    return canvas.convert('RGB')

if __name__ == '__main__':
    mode = sys.argv[1]
    if mode == 'stills':
        os.makedirs(os.path.join(BASE, 'out'), exist_ok=True)
        ts = [float(x) for x in sys.argv[2].split(',')]
        for tt in ts:
            frame(tt).save(os.path.join(BASE, 'out', f's_{tt:06.1f}.jpg'), quality=85)
    elif mode == 'chunk':
        a, b, outp = float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
        n0, n1 = int(round(a * FPS)), int(round(b * FPS))
        p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}',
                              '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19',
                              '-pix_fmt', 'yuv420p', outp], stdin=subprocess.PIPE)
        for n in range(n0, n1):
            p.stdin.write(frame(n / FPS).tobytes())
        p.stdin.close(); p.wait()
