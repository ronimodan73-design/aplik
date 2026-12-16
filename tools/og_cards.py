#!/usr/bin/env python3
"""כרטיס וואטסאפ לכל נושא: תמונה צבעונית + דף קצר שמפנה לקישור התלמיד.
הרצה מתיקיית הריפו: python3 tools/og_cards.py
מוסיפים נושא חדש = שורה אחת ב-CARDS."""
import os, html
from PIL import Image, ImageDraw, ImageFont

SITE = "https://ronimodan73-design.github.io/aplik"
B = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"
R = "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"

# slug, go key, צבע, צל, תווית, כותרת, תת-כותרת, שורת מתמטיקה, תיאור לוואטסאפ
CARDS = [
 ("order-7", "grad7", "#D9480F", "#A33A0B", "מתמטיקה · כיתה ז׳", "סדר פעולות חשבון",
  "כתיבה מדורגת, צעד אחרי צעד", "7 − 5 · (−4) = 27",
  "צופים במורה על הלוח, ואז בוחנים את עצמכם עד 100"),
]
W, H = 1200, 630

def rgb(h): h = h.lstrip("#"); return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))

def text(d, xy, s, size, fill, font=B, rtl=True, anchor="mm"):
    f = ImageFont.truetype(font, size)
    d.text(xy, s, font=f, fill=fill, anchor=anchor,
           direction="rtl" if rtl else "ltr", language="he" if rtl else None)

def card(c, out):
    slug, key, col, sh, tag, title, sub, math, desc = c
    c1, c2 = rgb(col), rgb(sh)
    im = Image.new("RGB", (W, H))
    px = im.load()
    for y in range(H):          # מעבר צבע אלכסוני
        for x in range(0, W):
            t = (x * 0.35 + y) / (W * 0.35 + H)
            px[x, y] = tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3))
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); o = ImageDraw.Draw(ov)
    sym = ImageFont.truetype(B, 120)
    for (x, y, s) in [(70, 80, "+"), (1120, 110, "−"), (110, 470, "÷"), (1110, 500, "="),
                      (1030, 300, "×")]:
        o.text((x, y), s, font=sym, fill=(255, 255, 255, 38), anchor="mm")
    # תווית
    o.rounded_rectangle((W/2-190, 30, W/2+190, 84), 27, fill=(0, 0, 0, 70))
    im = Image.alpha_composite(im.convert("RGBA"), ov)
    d = ImageDraw.Draw(im)
    text(d, (W/2, 58), tag, 30, (255, 255, 255))
    text(d, (W/2, 150), title, 96, (255, 255, 255))
    text(d, (W/2, 240), sub, 44, (255, 255, 255, 235), font=R)
    # לוח גיר
    d.rounded_rectangle((W/2-380, 290, W/2+380, 400), 22, fill=(31, 58, 46), outline=(255, 255, 255), width=4)
    text(d, (W/2, 347), math, 58, (255, 255, 255), rtl=False)
    # כפתור
    d.rounded_rectangle((W/2-260, 438+8, W/2+260, 530+8), 46, fill=c2)
    d.rounded_rectangle((W/2-260, 438, W/2+260, 530), 46, fill=(255, 255, 255))
    text(d, (W/2+20, 484), "לוחצים ומתחילים", 46, c1)
    d.polygon([(W/2-205, 484), (W/2-180, 468), (W/2-180, 500)], fill=c1)
    text(d, (W/2, 590), "ערכה: רוני מודן · שחקים", 26, (255, 255, 255, 220), font=R)
    im.convert("RGB").save(out, "JPEG", quality=86, optimize=True)

PAGE = """<!doctype html>
<html lang="he" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title>
<meta property="og:type" content="website">
<meta property="og:site_name" content="מתמטיקה · ערכה: רוני מודן">
<meta property="og:locale" content="he_IL">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{img}">
<meta property="og:image:secure_url" content="{img}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{title}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="{col}">
<style>html,body{{margin:0;height:100%;background:{col};font-family:Assistant,Rubik,Heebo,Arial,sans-serif}}
a{{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font:900 34px Assistant,Arial,sans-serif;text-decoration:none}}</style>
<script>location.replace("{go}"+location.hash)</script>
</head><body><a href="{go}">{title} ◀</a></body></html>
"""

def page(c, out):
    slug, key, col, sh, tag, title, sub, math, desc = c
    with open(out, "w", encoding="utf-8") as f:
        f.write(PAGE.format(title=html.escape(title), desc=html.escape(desc), col=col,
            url=f"{SITE}/s/{slug}.html", img=f"{SITE}/assets/og/{slug}.jpg", go=f"../go.html?t={key}"))

if __name__ == "__main__":
    os.makedirs("assets/og", exist_ok=True); os.makedirs("s", exist_ok=True)
    for c in CARDS:
        card(c, f"assets/og/{c[0]}.jpg"); page(c, f"s/{c[0]}.html")
    print("ok", [c[0] for c in CARDS])
