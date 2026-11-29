# -*- coding: utf-8 -*-
"""תוכנית ח׳ א2 דצמבר–ינואר: דף אחד לנייד. כל שיעור: תאריך, שעות, נושא, עמודים בספר, וקישור כשהשיעור מוכן.
הרצה: python3 build_plan_h8.py  → share/h8/plan.html"""
import os, html
from build_kit import LOGO, m as _m
import re
import kit_content_h8dec as _K
from board_z7 import board as _board, CSS as _BCSS, JS as _BJS
_BJS = _BJS.replace("var x=b.dataset.w=='home'?txt(bd.querySelector('.ph'),false)", "var x=b.dataset.w=='home'?('נושא השיעור: '+bd.dataset.topic+'\\n\\n'+[].map.call(bd.querySelectorAll('.bp'),function(p){return txt(p,true)}).join('\\n\\n'))")
KID = {f'dec/L{l["n"]:02d}': l for l in _K.LESSONS}
def _clean(t):
    t = re.sub(r'\s*(לב השיעור:|ממשיכים:)\s*', ' ', t)
    return _m(t.replace('; ', ' · ').strip())
Z = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'share', 'h8')
S = 'https://ronimodan73-design.github.io/aplik/share/h8/'
# (תאריך, יום, שעות, תחום, נושא, ספר ועמודים, מפתח שיעור אם מוכן)
A, G, U = 'אלגברה', 'גאומטריה', 'נתונים'
P = [
 ('h', 'דצמבר · שבוע 1'),
 ('1.12', 'שלישי', 2, A, 'מהי פונקציה: ארבעה ייצוגים (מילים, טבלה, גרף וכלל)', 'א׳ 78–86', 'dec/L01'),
 ('2.12', 'רביעי', 2, A, 'קצב שינוי ושיפוע: גובה המדרגה · עולה ויורדת', 'א׳ 88–95', 'dec/L02'),
 ('3.12', 'חמישי', 1, U, 'איסוף וארגון נתונים ושכיחות', 'ב׳ 482–491', 'dec/L03'),
 ('e', 'חופשת חנוכה 6–12.12 · אין לימודים'),
 ('h', 'דצמבר · שבוע 2'),
 ('15.12', 'שלישי', 2, A, 'הפונקציה הקווית y = mx + b', 'א׳ 100–105', 'dec/L04'),
 ('16.12', 'רביעי · שעה 1', 1, A, 'חישוב השיפוע משתי נקודות', 'א׳ 109–114', 'dec/L10'),
 ('16.12', 'רביעי · שעה 2', 1, A, 'ייצוג תופעות: מחיר קבוע ועוד מחיר ליחידה · נקודת מפגש', 'א׳ 137–143', 'dec/L05'),
 ('17.12', 'חמישי', 1, U, 'שכיחות יחסית וטווח נתונים', 'ב׳ 492–499', 'dec/L08'),
 ('h', 'דצמבר · שבוע 3'),
 ('e', '22.12 שלישי · טיול שנתי'),
 ('23.12', 'רביעי', 2, A, 'חזרה 1 למבחן: משוואות, פיתגורס, זוויות, אחוזים ופונקציות', 'א׳ 138–141', 'dec/L06'),
 ('24.12', 'חמישי', 1, U, 'חזרה 2 למבחן: שכיחות, טווח, יחס ומשוואה משאלה מילולית', 'ב׳ 494–499', 'dec/L07'),
 ('x', '29.12 שלישי · מבחן במתמטיקה מצטבר: משוואות, פיתגורס ושטח משולש, זוויות בין מקבילים, יחס ואחוזים, פונקציות, שיפוע, y = mx + b, שכיחות, שכיחות יחסית וטווח'),
 ('30.12', 'רביעי', 2, U, 'שכיחות יחסית באחוזים ודיאגרמת עוגה', 'ב׳ 495–498', 'dec/L09'),
 ('31.12', 'חמישי', 1, U, 'מדדי מרכז: השכיח', 'ב׳ 500–505', 'dec/L11'),
 ('h', 'ינואר · שבוע 1'),
 ('5.1', 'שלישי', 2, A, 'מציאת משוואת ישר לפי שיפוע ונקודה', 'א׳ 116–120', 'dec/L12'),
 ('6.1', 'רביעי', 2, A, 'פונקציות קוויות ושטחים: משולש בין הישר לצירים', 'א׳ 156–160', 'dec/L13'),
 ('7.1', 'חמישי', 1, U, 'מדדי מרכז: הממוצע', 'ב׳ 506–510', 'dec/L14'),
 ('h', 'ינואר · שבוע 2'),
 ('12.1', 'שלישי', 2, A, 'מציאת משוואת ישר לפי שתי נקודות', 'א׳ 124–128', 'dec/L15'),
 ('13.1', 'רביעי', 2, A, 'פונקציות קוויות ושטחים: משולש בין שני ישרים לציר x', 'א׳ 161–162', 'dec/L16'),
 ('14.1', 'חמישי', 1, U, 'מדדי מרכז: תכונות הממוצע', 'ב׳ 510–514', 'dec/L17'),
 ('h', 'ינואר · שבוע 3'),
 ('19.1', 'שלישי', 2, A, 'חיוביות ושליליות של פונקציה', 'א׳ 129–136', 'dec/L18'),
 ('20.1', 'רביעי', 2, A, 'אי־שוויונות: פתרון אלגברי', 'א׳ 146–152', 'dec/L19'),
 ('21.1', 'חמישי', 1, U, 'מדדי מרכז: החציון', 'ב׳ 515–520', 'dec/L20'),
 ('h', 'ינואר · שבוע 4'),
 ('26.1', 'שלישי', 2, A, 'משוואות ושאלות מילוליות', 'א׳ 270–274', 'dec/L21'),
 ('27.1', 'רביעי', 2, A, 'אי־שוויונות: פתרון בעזרת גרפים', 'א׳ 146–152', 'dec/L22'),
 ('28.1', 'חמישי', 1, U, 'שכיח, ממוצע, חציון וטווח: תרגול מסכם', 'ב׳ 490–520', 'dec/L23'),
]
COL = {A: '#1971c2', G: '#2b8a3e', U: '#e8590c'}
def info(k):
    l = KID.get(k)
    if not l: return ''
    return (f'<div class="in"><div class="id"><b>💡 הרעיון המתמטי:</b> {_m(l["rule"])}</div>'
            f'<div class="ic"><b>🏫 בכיתה:</b> {_clean(l["kid"]["cls"])}</div>'
            f'<div class="ih"><b>🏠 בבית:</b> {_clean(l["kid"]["home"])}</div></div>')
out = []
for r in P:
    if r[0] == 'h': out.append(f'<h3>{r[1]}</h3>'); continue
    if r[0] in ('e', 'x'):
        lk = f' <a class="b" style="display:block;margin-top:6px" href="{S}dec/exam_letter.html" target="_blank">✉️ מכתב לתלמידים ולהורים: איפה לחזור</a>' if r[0] == 'x' and os.path.exists(os.path.join(Z, 'dec', 'exam_letter.html')) else ''
        out.append(f'<div class="ev {r[0]}">{html.escape(r[1])}{lk}</div>'); continue
    d, day, hrs, area, t, pg, k = r
    ready = k and os.path.exists(os.path.join(Z, k + '.html'))
    btn = (f'<div class="bt"><a class="b d" href="{S}{k}.html#deck" target="_blank">▶ מצגת</a>'
           f'<a class="b s" href="{S}{k.replace("/L", "/sheet_L")}.html" target="_blank">📄 דף עבודה</a>'
           f'<a class="b p" href="{S}{k}.html" target="_blank">📘 מערך</a></div>') if ready else '<div class="soon">בבנייה</div>'
    bd = _board(os.path.join(Z, k.replace('/L', '/sheet_L') + '.html')) if ready else ''
    if bd:
        bd = bd.replace('<div class="board">', f'<div class="board" data-topic="{html.escape(t)}">', 1).replace('📋 העתקה למשוב (שיעורי בית)', '📋 העתקה למשוב (נושא, בכיתה ובבית)')
        bd = re.sub(r'(<b>ספר:</b> )לב השיעור: (?:ספר )?', r'\1', bd).replace(' מודל (חובה)', ' · מודל (חובה)').replace('. ואחר כך', '.')
    out.append(f'<div class="ls" style="--c:{COL[area]}"><div class="hd"><span class="dt">{day} {d}</span>'
               f'<span class="hr">{"שיעור כפול" if hrs == 2 else "שעה אחת"}</span><span class="ar">{area}</span></div>'
               f'<div class="tt">{html.escape(t)}</div><div class="pg">📖 משבצת ח׳ חלק {html.escape(pg)}</div>{info(k) if ready else ''}{bd}{btn}</div>')
CSS = """.in{font-size:14px;line-height:1.55;margin:6px 0 8px;display:grid;gap:5px}.in>div{background:#f6f8fb;border-radius:9px;padding:6px 9px}.in .id{background:#fff8e6}.in a{color:#1971c2}.m{direction:ltr;unicode-bidi:isolate;display:inline-block;font-family:Arial}
*{box-sizing:border-box}body{margin:0;font-family:'Rubik','Heebo',Arial,sans-serif;background:#f3f5f8;color:#16202c;direction:rtl}
.top{background:#fff;padding:14px;border-bottom:4px solid #1971c2;display:flex;justify-content:space-between;align-items:center}.top h1{font-size:20px;margin:0}.top .s{font-size:13px;color:#4a5563}.top img{height:42px}
.wrap{max-width:760px;margin:0 auto;padding:12px}h3{font-size:16px;color:#1f4e8c;margin:16px 2px 6px}
.ls{background:#fff;border-radius:14px;padding:11px 12px;margin:8px 0;border-right:7px solid var(--c);box-shadow:0 1px 4px #0001}
.hd{display:flex;gap:8px;align-items:center;font-size:13px;color:#4a5563}.dt{font-weight:700;color:#16202c;font-size:14px}.ar{margin-right:auto;color:var(--c);font-weight:700}
.tt{font-weight:700;font-size:17px;margin:4px 0}.pg{font-size:13px;color:#4a5563}
.bt{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}.b{text-align:center;padding:10px 4px;border-radius:10px;text-decoration:none;font-weight:700;font-size:14px;color:#16202c;background:#eef3fb;border:1px solid #c9d0d8}.b.d{background:#16202c;color:#fff;border:0}
.soon{margin-top:6px;font-size:13px;color:#9aa5b1}.ev{border-radius:12px;padding:10px 12px;margin:8px 0;font-weight:700;background:#fff4e5}.ev.x{background:#fdecea;color:#c0392b}
.key{font-size:13px;margin:6px 2px}.key span{font-weight:700}.ft{text-align:center;font-size:12px;color:#4a5563;margin:18px 0}"""
page = f'''<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ח׳ א2 · תוכנית דצמבר–ינואר</title><style>{CSS}{_BCSS}</style></head><body>
<div class="top"><div><h1>מתמטיקה ח׳ א2 · דצמבר–ינואר</h1><div class="s">5 שעות בשבוע: שלישי (כפול) · רביעי (כפול) · חמישי (שעה)</div></div><img src="{LOGO}" alt="שחקים"></div>
<div class="wrap"><div class="key"><span style="color:{COL[A]}">■ אלגברה</span> · <span style="color:{COL[G]}">■ גאומטריה</span> · <span style="color:{COL[U]}">■ נתונים</span> · כל שיעור לפי ספר משבצת ח׳, בהוראה מתקנת</div>
{"".join(out)}<div class="ft">ערכה: רוני מודן · שחקים</div></div><script>{_BJS}</script></body></html>'''
open(os.path.join(Z, 'plan.html'), 'w', encoding='utf-8').write(page); print('ok', sum(1 for r in P if r[0] not in ('h', 'e', 'x')))
