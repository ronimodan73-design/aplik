# יוצר את כל הנכסים הסטטיים: תמונות הדגמה, הציור המרכזי, כתוביות ושלטים
import numpy as np, cv2, os, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import skimage, os.path as P
from common import A, F, C, photos, group_photo
OUT = A.rstrip('/')
def font(n, s): return ImageFont.truetype(F + n, s)
rnd = random.Random(7)

# ---------- תמונות הדגמה למסגרות הצד ----------
d = P.join(P.dirname(skimage.__file__), 'data')
def fit(im, w, h):
    im = im.convert('RGB'); r = max(w / im.width, h / im.height)
    im = im.resize((int(im.width * r + .5), int(im.height * r + .5)), Image.LANCZOS)
    x = (im.width - w) // 2; y = (im.height - h) // 2
    return im.crop((x, y, x + w, y + h))
W0, H0 = 640, 480
fit(Image.open(P.join(d, 'coffee.png')), W0, H0).save(f'{OUT}/p1.png')
fit(Image.open(P.join(d, 'chelsea.png')), W0, H0).save(f'{OUT}/p2.png')
fit(Image.open(P.join(d, 'rocket.jpg')), W0, H0).save(f'{OUT}/p3.png')
fit(Image.open(P.join(d, 'hubble_deep_field.jpg')), W0, H0).save(f'{OUT}/p4.png')

def sky(w, h, top, bot):
    a = np.linspace(0, 1, h)[:, None, None]
    return (np.array(top) * (1 - a) + np.array(bot) * a).repeat(w, 1).astype(np.uint8)

# p5: שקיעה עם בלונים
im = Image.fromarray(sky(W0, H0, (255, 140, 90), (255, 214, 150)))
dr = ImageDraw.Draw(im)
dr.ellipse((380, 250, 520, 390), fill=(255, 236, 190))
dr.polygon([(0, 400), (160, 330), (330, 380), (480, 320), (640, 370), (640, 480), (0, 480)], fill=(120, 70, 90))
for x, y, c in [(120, 140, (230, 70, 90)), (200, 90, (80, 150, 220)), (300, 160, (250, 190, 60)), (90, 230, (140, 90, 200))]:
    dr.line((x, y + 34, x + 10, y + 160), fill=(90, 60, 70), width=2)
    dr.ellipse((x - 26, y - 34, x + 26, y + 34), fill=c)
    dr.ellipse((x - 14, y - 22, x - 4, y - 8), fill=tuple(min(255, v + 60) for v in c))
im.save(f'{OUT}/p5.png')
# p6: קונפטי על רקע סגול
im = Image.fromarray(sky(W0, H0, (60, 30, 110), (150, 60, 160))); dr = ImageDraw.Draw(im)
for i in range(160):
    x, y = rnd.randrange(W0), rnd.randrange(H0); c = rnd.choice([(255, 210, 80), (90, 220, 230), (255, 120, 170), (255, 255, 255)])
    a = rnd.random() * 6.28; L = rnd.randrange(6, 16)
    dr.line((x, y, x + L * math.cos(a), y + L * math.sin(a)), fill=c, width=4)
im.save(f'{OUT}/p6.png')

# ---------- הציור המרכזי: הכיתה מתחת לשמי לילה ----------
HW, HH = 1800, 1200
base = sky(HW, HH, (12, 18, 52), (70, 60, 130)).astype(np.float32)
yy, xx = np.mgrid[0:HH, 0:HW]
glow = np.exp(-(((xx - 900) / 700.) ** 2 + ((yy - 860) / 260.) ** 2))[..., None]
base += glow * np.array([120, 90, 140])
img = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8))
dr = ImageDraw.Draw(img)
for i in range(420):
    x, y = rnd.randrange(HW), rnd.randrange(int(HH * .7)); r = rnd.choice([1, 1, 1, 2, 2, 3])
    b = rnd.randrange(150, 256); dr.ellipse((x - r, y - r, x + r, y + r), fill=(b, b, min(255, b + 20)))
# ירח
dr.ellipse((1380, 150, 1530, 300), fill=(255, 244, 214))
# גבעה
hill = [(0, 1200), (0, 980)] + [(x, 930 - 70 * math.sin((x / 1800) * math.pi) + 12 * math.sin(x / 70.)) for x in range(0, 1801, 20)] + [(1800, 1200)]
dr.polygon(hill, fill=(18, 16, 36))
# 14 צלליות של ילדים מחזיקים ידיים
xs = np.linspace(330, 1470, 14)
def hy(x): return 930 - 70 * math.sin((x / 1800) * math.pi)
for i, x in enumerate(xs):
    h = 150 + rnd.randrange(-14, 18); g = hy(x)
    top = g - h; c = (14, 12, 30)
    dr.ellipse((x - 17, top, x + 17, top + 34), fill=c)          # ראש
    dr.rounded_rectangle((x - 22, top + 36, x + 22, top + 36 + h * .45), 14, fill=c)  # גוף
    dr.rectangle((x - 15, top + 30 + h * .45, x - 4, g), fill=c)   # רגליים
    dr.rectangle((x + 4, top + 30 + h * .45, x + 15, g), fill=c)
    if i < 13:  # ידיים מחוברות
        nx = xs[i + 1]; dr.line((x + 18, top + 70, nx - 18, hy(nx) - h + 70), fill=c, width=9)
img = img.filter(ImageFilter.GaussianBlur(0.6))
img.save(f'{OUT}/hero.png')

# ---------- טקסטים ----------
def text_img(lines, path, pad=40, shadow=True):
    # lines: [(text, fontfile, size, rgb)]
    fs = [(t, font(f, s), c) for t, f, s, c in lines]
    ws = [ImageDraw.Draw(Image.new('L', (1, 1))).textbbox((0, 0), t, font=fo, direction='rtl') for t, fo, c in fs]
    W = max(b[2] - b[0] for b in ws) + pad * 2; Hs = [int(fo.size * 1.35) for t, fo, c in fs]; H = sum(Hs) + pad * 2
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dr = ImageDraw.Draw(im); y = pad
    for (t, fo, c), h in zip(fs, Hs):
        dr.text((W / 2, y + h / 2), t, font=fo, fill=c + (255,), anchor='mm', direction='rtl'); y += h
    if shadow:
        a = np.array(im)[..., 3]; sh = cv2.GaussianBlur(a, (0, 0), 6)
        out = np.zeros((H, W, 4), np.uint8); out[..., 3] = (sh * .85).astype(np.uint8)
        im = Image.alpha_composite(Image.fromarray(out), im)
    im.save(path); return im

text_img([('מוזיאון הרגעים', 'Suez.ttf', 150, (255, 232, 170)), (f"{C['class']} · {C['period']}", 'Rubik-500.ttf', 64, (170, 235, 255))], f'{OUT}/title.png', shadow=False)
text_img([(f"ברוכים הבאים למוזיאון הרגעים של {C['class']}", 'Rubik-500.ttf', 56, (255, 255, 255))], f'{OUT}/sub1.png')
text_img([('כאן כל תמונה שלכם הופכת לרגע', 'Rubik-500.ttf', 56, (255, 255, 255)), ('שאפשר להיכנס לתוכו', 'Rubik-500.ttf', 56, (255, 255, 255))], f'{OUT}/sub2.png')
text_img([('האולם נפתח בקרוב', 'Suez.ttf', 120, (255, 232, 170)), (f"עם התמונות של {C['class']}", 'Rubik-500.ttf', 60, (170, 235, 255))], f'{OUT}/end.png')
text_img([(C['museum_joke'][0], 'Rubik-700.ttf', 60, (255, 232, 170)), (C['museum_joke'][1], 'Rubik-500.ttf', 48, (255, 255, 255))], f'{OUT}/sub3.png')
_d = text_img([('הדגמה · כאן ייכנסו התמונות שלכם', 'Rubik-500.ttf', 36, (235, 240, 255))], f'{OUT}/demo.png', pad=18, shadow=False)
_a = np.array(_d); bgp = np.zeros_like(_a); bgp[..., :3] = (20, 16, 40); bgp[..., 3] = 200
_m = Image.new('L', _d.size, 0); ImageDraw.Draw(_m).rounded_rectangle((0, 0, _d.size[0] - 1, _d.size[1] - 1), 24, fill=200); bgp[..., 3] = np.array(_m)
Image.alpha_composite(Image.fromarray(bgp), _d).save(f'{OUT}/demo.png')
text_img([('אורה · מדריכת המוזיאון', 'Rubik-500.ttf', 30, (170, 235, 255))], f'{OUT}/guide.png', pad=10)

# שלטים במוזיאון (רקע כהה, מסגרת זהב)
def plaque(lines, path, w, h):
    im = Image.new('RGB', (w, h), (22, 20, 40)); dr = ImageDraw.Draw(im)
    dr.rectangle((4, 4, w - 5, h - 5), outline=(214, 176, 90), width=4)
    y = h / 2 - (len(lines) - 1) * lines[0][2] * .65
    for t, f, s, c in lines:
        dr.text((w / 2, y), t, font=font(f, s), fill=c, anchor='mm', direction='rtl'); y += s * 1.3
    im.save(path)
plaque([(C['museum_joke'][0], 'Rubik-700.ttf', 64, (255, 232, 170)), (C['museum_joke'][1], 'Rubik-500.ttf', 52, (220, 220, 235))], f'{OUT}/plq_hero.png', 1200, 260)
for i in range(1, 7):
    plaque([(f'רגע מס׳ {i}', 'Rubik-500.ttf', 44, (255, 232, 170))], f'{OUT}/plq{i}.png', 360, 100)
# תמונות אמיתיות (אם הוגדרו) מחליפות את תמונות הדמה
_ph = photos()
for _i, _f in enumerate(_ph[:6]): fit(Image.open(_f), W0, H0).save(f'{OUT}/p{_i + 1}.png')
if group_photo(): fit(Image.open(group_photo()), HW, HH).save(f'{OUT}/hero.png')
print('assets ok')
