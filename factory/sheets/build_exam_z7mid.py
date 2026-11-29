# -*- coding: utf-8 -*-
"""מבחן מחצית א׳ · ז׳ · 17.1.2027 · רמת כנות. יוצר מבחן + מחוון (HTML ו־PDF).
הרצה: python3 build_exam_z7mid.py <out_dir>"""
import os, sys, re, asyncio, json
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from build_kit import font_face, LOGO
from diagrams import Fig, render, grid, INK, pt
from grid_clean import cgrid
from kit_content_z7area import fig as _afig
_AREA_FIG = _afig([(0, 0), (9, 0), (9, 3), (5, 3), (5, 6), (0, 6)], u=5.2, sides=[(0, '9'), (1, '3'), (2, '?'), (3, '?'), (4, '5'), (5, '6')])

TITLE = 'מבחן במתמטיקה – מחצית א׳'
FOOT = 'מבחן מחצית א׳ – כיתה ז׳ – 17.1.2027'

def m(t):
    def rep(mm):
        s = re.sub(r'(?<![A-Za-z&])([abxy])(?![A-Za-z;])', r'<i>\1</i>', mm.group(1))
        return f'<span class="m">{s}</span>'
    return re.sub(r'\$(.+?)\$', rep, t)

def p(b, e): return f'{b}<sup>{e}</sup>'
def fr(a, b):
    return ('<span class="fr"><span>' + a + '</span><span>' + b + '</span></span>')
BOX = '<span class="bx"></span>'
def pts(n): return f'<span class="pt">({n} נק\')</span>'

# ---------- figures ----------
def x_fig():
    f = Fig(); O = (0, 0); L = 22
    f.line(pt(O, 0, L), pt(O, 180, L)); f.line(pt(O, 52, L), pt(O, 232, L)); f.dot(O)
    f.angle(O, 0, 52, '52°', r=6); f.angle(O, 52, 180, '∢1', r=7.5); f.angle(O, 180, 232, '∢2', r=9); f.angle(O, 232, 360, '∢3', r=10.5)
    return f.svg(78, 56, pad=4)

def numline_ab():
    W = 150; o = 60; u = 9
    s = [f'<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} 16" width="{W}mm" height="16mm" font-family="Times New Roman" fill="{INK}">',
         f'<line x1="3" y1="6" x2="{W-3}" y2="6" stroke="{INK}" stroke-width="0.4"/>',
         f'<path d="M{W-2} 6 l-2.4 -1.3 v2.6z M2 6 l2.4 -1.3 v2.6z" fill="{INK}"/>']
    for x, lab, it in ((o - 2 * u, 'a', True), (o, '0', False), (o + 5 * u, 'b', True)):
        s.append(f'<line x1="{x}" y1="3.5" x2="{x}" y2="8.5" stroke="{INK}" stroke-width="0.45"/>')
        s.append(f'<text x="{x}" y="14" font-size="5" text-anchor="middle"{" font-style=\"italic\"" if it else " font-family=\"Arial\""}>{lab}</text>')
    s.append('</svg>')
    return ''.join(s)

def grid_tri(tri, n=6, u=4.4):
    return cgrid(n=n, u=u, pts=tri, poly=[(x, y) for _, x, y in tri])
def _old_grid_tri(tri, n=6, u=4.4):
    s = grid(n=n, u=u); o = n * u + 6
    P = [(o + x * u, o - y * u) for _, x, y in tri]
    add = '<polygon points="' + ' '.join(f'{a:.2f},{b:.2f}' for a, b in P) + f'" fill="none" stroke="{INK}" stroke-width="0.6"/>'
    for (lab, x, y), (a, b) in zip(tri, P):
        add += f'<circle cx="{a:.2f}" cy="{b:.2f}" r="0.8" fill="{INK}"/><text x="{a+1.1:.2f}" y="{b-1.1:.2f}" font-size="3.4" font-weight="700">{lab}</text>'
    return s.replace('</svg>', add + '</svg>')

def lines(n): return '<div class="wl">' + '<div></div>' * n + '</div>'
def cells(items, cols, h):
    w = 100 / cols
    rows = [items[i:i + cols] for i in range(0, len(items), cols)]
    return ('<table class="cells">' + ''.join('<tr>' + ''.join(f'<td style="width:{w:.1f}%;height:{h}mm">{m(c)}</td>' for c in r) + '</tr>' for r in rows) + '</table>')

# ---------- the exam: (n, points, minutes, level-note, html) ----------
Q = []
def add(n, P, mins, html): Q.append(dict(n=n, P=P, mins=mins, html=html))

add(1, 8, 5, '<div class="qt">חשבו. הראו את דרך הפתרון.</div>' + cells([
    f'א. $(−12)+(+5)=$ {pts(1)}', f'ב. $(−9)−(−14)=$ {pts(1)}', f'ג. $(−6)·(+7)=$ {pts(1)}',
    f'ד. $(−48):(−6)=$ {pts(1)}', f'ה. $−3+8−10+4=$ {pts(2)}', f'ו. $(−2)·(−5)·(−3)=$ {pts(2)}'], 3, 32))

add(2, 6, 3, '<div class="qt">השלימו.</div><div class="fill">'
    f'<div>א. $|−9|+|4|=$ ________ {pts(2)}</div>'
    f'<div>ב. המספר הנגדי ל־$(−15)$ הוא ________ {pts(2)}</div>'
    f'<div>ג. מספר שלילי שהמרחק שלו מ־$0$ הוא $6$ יחידות: ________ {pts(2)}</div></div>')

add(3, 12, 9, '<div class="qt">חשבו לפי סדר הפעולות. הראו את דרך הפתרון.</div>' + cells([
    f'א. $−20−4·(−3)=$ {pts(3)}', f'ב. $(−18):(3−9)+5=$ {pts(3)}',
    f'ג. ${fr("−4·6+4", "−5")}=$ {pts(3)}', f'ד. $30:(−5)·2−(−7)=$ {pts(3)}'], 2, 48))

add(4, 10, 7, '<div class="qt">חשבו. הראו את דרך הפתרון.</div>' + cells([
    f'א. ${p("(−2)","3")}=$ {pts(2)}', f'ב. $−{p("3","2")}=$ {pts(2)}',
    f'ג. $√49−√9·(−2)=$ {pts(3)}', f'ד. $2·{p("(−3)","2")}−{p("4","2")}=$ {pts(3)}'], 2, 38))

add(5, 9, 5, f'<div class="qt">השלימו את המספר החסר ב־{BOX} כדי שיתקבל שוויון.</div><div class="fill two">'
    f'<div>א. $(−6)·{BOX}=42$ {pts(2)}</div><div>ב. ${BOX}:(−4)=9$ {pts(2)}</div>'
    f'<div>ג. ${p("(−3)","2")}−{BOX}=13$ {pts(2)}</div><div>ד. ${p("(−3)","2")}·{BOX}−4=−22$ {pts(3)}</div></div>')

add(6, 9, 6, '<div class="qt">על הציר מסומנים המספרים $a$ ו־$b$. השלימו ב־' + BOX + ' את הסימן $&gt;$ או $&lt;$, וכתבו דוגמה מספרית שמתאימה לציר.</div>'
    f'<div class="nlw">{numline_ab()}</div>'
    '<table class="claims"><tr><th style="width:9%">סעיף</th><th style="width:38%">טענה – הסימן (1 נק׳)</th><th>דוגמה מספרית (2 נק׳)</th></tr>'
    f'<tr><td>א {pts(3)}</td><td>$a·b {BOX} 0$</td><td></td></tr>'
    f'<tr><td>ב {pts(3)}</td><td>$a+b {BOX} 0$</td><td></td></tr>'
    f'<tr><td>ג {pts(3)}</td><td>$b−a {BOX} 0$</td><td></td></tr></table>')

add(7, 12, 7, '<div class="row"><div class="col">'
    '<div class="qt">נתונות הנקודות $A(−5,3)$, $B(3,3)$, $C(3,−1)$.</div>'
    f'<div class="sq">א. סמנו את הנקודות $A$, $B$, $C$ במערכת הצירים. {pts(3)}</div>'
    f'<div class="sq">ב. עבור $C$ השלימו $&gt;$ או $&lt;$: $x ___ 0$ , $y ___ 0$. הרביע: ____ {pts(2)}</div>'
    f'<div class="sq">ג. חשבו את האורכים של $AB$ ושל $BC$. {pts(2)}</div>' + lines(2) +
    f'<div class="sq">ד. מצאו נקודה $D$ כך ש־$ABCD$ יהיה מלבן, וחשבו את שטחו. {pts(3)}</div>' + lines(2) +
    f'<div class="sq">ה. במשולש $ABC$ הזווית $B$ ישרה. חשבו את שטח המשולש. {pts(2)}</div>' + lines(2) +
    f'</div><div class="fig">{cgrid(n=6, u=4.4)}</div></div>')

add(8, 10, 6, '<div class="row"><div class="col">'
    '<div class="qt">שני ישרים נחתכים, ואחת הזוויות היא $52°$. מצאו את $∢1$, $∢2$, $∢3$ ונמקו.</div>'
    '<table class="claims tn"><tr><th style="width:10%">סעיף</th><th style="width:34%">טענה</th><th>נימוק</th></tr>'
    f'<tr><td>א {pts(3)}</td><td>$∢1=$</td><td></td></tr>'
    f'<tr><td>ב {pts(3)}</td><td>$∢2=$</td><td></td></tr>'
    f'<tr><td>ג {pts(4)}</td><td>$∢3=$</td><td></td></tr></table>'
    f'</div><div class="fig">{x_fig()}</div></div>')

add(9, 10, 6,
    f'<div class="row"><div class="col"><div class="sq">א. במשולש שתי זוויות הן $47°$ ו־$68°$. חשבו את הזווית השלישית. {pts(3)}</div>{lines(2)}</div><div class="fig">{render(("tri", 47, 68))}</div></div>'
    f'<div class="row"><div class="col"><div class="sq">ב. במשולש שווה שוקיים זווית הראש היא $36°$. חשבו את זוויות הבסיס. {pts(3)}</div>{lines(2)}</div><div class="fig">{render(("iso", 36, "apex"))}</div></div>'
    f'<div class="sq">ג. הסבירו למה לא ייתכן משולש שווה שוקיים שזווית הבסיס שלו היא $95°$. {pts(4)}</div>{lines(3)}')

add(10, 8, 5,
    f'<div class="row"><div class="col"><div class="sq">א. במרובע שלוש זוויות הן $85°$, $105°$ ו־$120°$. חשבו את הזווית הרביעית. {pts(3)}</div>{lines(2)}</div><div class="fig">{render(("quad", [85, 105, 120, 50], [1, 1, 1, 0]), big=True)}</div></div>'
    f'<div class="sq">ב. במרובע שלוש זוויות שוות זו לזו, והזווית הרביעית היא $60°$. מה גודל כל אחת מהזוויות השוות? האם ייתכן ששלוש הזוויות השוות יהיו כל אחת $130°$? נמקו. {pts(5)}</div>{lines(3)}')

add(11, 6, 5, '<div class="row"><div class="col">'
    '<div class="qt">הצורה שבסרטוט בנויה ממלבנים. אורכי הצלעות נתונים בס״מ.</div>'
    f'<div class="sq">א. מצאו את הצלעות החסרות (?) וחשבו את היקף הצורה. {pts(3)}</div>' + lines(2) +
    f'<div class="sq">ב. חשבו את שטח הצורה. הראו את דרך החישוב. {pts(3)}</div>' + lines(2) +
    f'</div><div class="fig">{_AREA_FIG}</div></div>')

# סדר סופי: שטחים (במקור 11) לפני המשולשים (9) והמרובע (10)
MAP = {9: 10, 10: 11, 11: 9}
Q = Q[:8] + [Q[10], Q[8], Q[9]]
for i, q in enumerate(Q): q['n'] = i + 1
assert sum(q['P'] for q in Q) == 100, sum(q['P'] for q in Q)
MINS = sum(q['mins'] for q in Q)

PAGES = [[1, 2, 3], [4, 5, 6], [7, 8, 9], [10, 11, 'end']]

CSS = r"""
*{box-sizing:border-box}html,body{margin:0}
body{font-family:'OS','Open Sans',Arial,sans-serif;color:#111;direction:rtl;font-size:12pt;line-height:1.45;background:#e9edf1}
.m{direction:ltr;unicode-bidi:isolate;display:inline-block;white-space:nowrap}
.m i{font-family:'Times New Roman',serif;font-style:italic;font-size:1.08em}
.fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;line-height:1.2}
.fr>span:first-child{border-bottom:.3mm solid #111;padding:0 1mm}
.bx{display:inline-block;width:9mm;height:7mm;border:.35mm solid #111;vertical-align:middle;margin:0 1mm}
.pt{font-size:9.5pt;color:#111;white-space:nowrap;margin-right:1.5mm}
.pg{width:210mm;height:297mm;margin:0 auto 6mm;background:#fff;padding:7mm 13mm 6mm;display:flex;flex-direction:column;overflow:hidden;position:relative;box-shadow:0 1px 8px rgba(0,0,0,.15)}
.rh{display:flex;justify-content:flex-start;border-bottom:1.1mm solid #111;padding:1mm 0 1.5mm;margin-bottom:3mm}.rh img{height:9mm}
.body{flex:1;min-height:0}
.ft{border-top:.3mm solid #111;padding-top:1.2mm;font-size:8.5pt;text-align:center}
.q{break-inside:avoid;margin-bottom:4mm}
.qh{font-weight:800;font-size:13pt;text-decoration:underline;text-underline-offset:1.3mm;margin-bottom:1.2mm}
.qt{margin-bottom:2mm}.sq{margin:1.5mm 0 1mm}
table.cells{width:100%;border-collapse:collapse}table.cells td{border:.35mm solid #111;vertical-align:top;padding:1.5mm 2mm}
.fill>div{margin:3mm 0}.fill.two{display:grid;grid-template-columns:1fr 1fr;gap:1mm 6mm}.fill.two>div{margin:3mm 0}
.wl div{border-bottom:.3mm solid #555;height:8.5mm}
table.claims{width:100%;border-collapse:collapse;margin-top:2mm}table.claims th,table.claims td{border:.35mm solid #111;padding:1.5mm 2mm;text-align:right;height:18mm}
table.claims th{height:auto;font-weight:700}
.nlw{margin:1mm 0 2mm;text-align:right}
.row{display:flex;gap:5mm;align-items:flex-start}.row .col{flex:1}.row .fig{flex:0 0 auto}
.cov{text-align:center}
.who{display:flex;justify-content:space-between;font-weight:700;font-size:12.5pt;margin:2mm 0 8mm}
.who span u{display:inline-block;width:62mm;border-bottom:.35mm solid #111}
.who span.d u{width:36mm}
.cov h1{font-size:17pt;font-weight:800;text-decoration:underline;text-underline-offset:1.6mm;margin:2mm 0}
.cov h2{font-size:15pt;font-weight:800;text-decoration:underline;text-underline-offset:1.4mm;margin:2mm 0 8mm}
.ins{font-weight:800;font-size:12.5pt;line-height:1.7;margin-bottom:7mm}
.topics{border:.4mm solid #111;padding:2.5mm 4mm;text-align:right;font-size:11pt;margin-bottom:7mm}
.fb{text-align:right}.fb h3{font-size:12.5pt;font-weight:700;text-decoration:underline;margin:0 0 2mm}
.fb ol{margin:0;padding-right:6mm}.fb li{margin:2.2mm 0}.fb .wl div{height:8mm}
.good{font-size:26pt;margin-top:8mm}
.end{border:.5mm solid #111;padding:3mm 4mm;margin-top:4mm;break-inside:avoid}
.end b{text-decoration:underline}
.end div{margin:2.5mm 0}
.end u{display:inline-block;border-bottom:.3mm solid #111;width:22mm}
.end u.w{width:120mm}
@media print{@page{size:A4;margin:0}body{background:#fff}.pg{margin:0;box-shadow:none;break-after:page}}
/* rubric */
table.rb{width:100%;border-collapse:collapse;font-size:9.4pt;line-height:1.3}table.rb th,table.rb td{border:.3mm solid #111;padding:.5mm 1.6mm;text-align:right;vertical-align:top}
table.rb th{background:#eee;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.rbx{font-size:9.6pt;line-height:1.35}.rbx h1{font-size:13.5pt;margin:0 0 1.5mm}.rbx h2{font-size:11pt;margin:2.5mm 0 1mm}.rbx .two{display:grid;grid-template-columns:1fr 1fr;gap:5mm}
.rbx ul{margin:0;padding-right:5mm}
"""

def page(inner, k, total, cover=False):
    hd = '' if cover else f'<div class="rh"><img src="{LOGO}" alt="שחקים"></div>'
    return (f'<div class="pg">{hd}<div class="body">{inner}</div>'
            f'<div class="ft">{FOOT} | עמוד {k} מתוך {total} | ערכה: רוני מודן · שחקים</div></div>')

def cover():
    fb = ['האם למדת למבחן? &nbsp; כן / לא', 'כמה זמן למדת למבחן? באילו ימים?', 'האם במהלך השיעורים את/ה מבין/ה את החומר הנלמד?',
          'האם את/ה מרגיש/ה מוכן/ה למבחן?', 'מה לדעתך את/ה צריך/ה לעשות אחרת או בנוסף כדי להצליח במבחן?', 'דברים נוספים שחשוב לי לשתף את המורה:']
    nl = [0, 1, 1, 1, 2, 2]
    li = ''.join(f'<li>{t}{lines(n) if n else ""}</li>' for t, n in zip(fb, nl))
    return (f'<div class="rh"><img src="{LOGO}" alt="שחקים"></div><div class="cov">'
            '<div class="who"><span>שם התלמיד/ה: <u></u></span><span class="d">תאריך: <u></u></span></div>'
            f'<h1>{TITLE}</h1><h2>כיתה ז׳</h2>'
            f'<div class="ins">יש לענות על כל השאלות.<br>הקפידו על תשובה ברורה, דרך והסבר לפתרון.<br>משך המבחן: 70 דקות</div>'
            '<div class="topics"><b><u>נושאי המבחן:</u></b> ארבע פעולות החשבון במספרים מכוונים · כתיבה מקוצרת · ערך מוחלט ומספרים נגדיים · '
            'סדר פעולות חשבון וקו שבר · חזקות (גם עם בסיס שלילי) ושורש ריבועי · מערכת צירים בארבעת הרביעים, אורכים ושטחים · '
            'זוויות צמודות וקודקודיות · סכום הזוויות במשולש ומשולש שווה שוקיים · סכום הזוויות במרובע · היקפים ושטחים של מלבנים וצורות מורכבות · שטח משולש ישר־זווית</div>'
            f'<div class="fb"><h3>משוב מקדם למידה</h3><div>לפני שאת/ה עונה על המבחן, ענה/י על השאלות הבאות:</div><ol>{li}</ol></div>'
            '<div class="good">בהצלחה ♥</div></div>')

END = ('<div class="end"><div><b>רגע לפני הגשה – בדקו היטב שעניתם על כל הסעיפים.</b></div>'
       '<div>מ־1 עד 10, כמה למדת ותרגלת לקראת המבחן? <u></u></div>'
       '<div>מה הציון שאת/ה מעריך/ה שתקבל/י? <u></u></div>'
       '<div>חשוב לי לומר למורה: <u class="w"></u></div><div><u class="w" style="width:100%"></u></div></div>')

def exam_html():
    total = 1 + len(PAGES)
    out = [f'<div class="pg">{cover()}<div class="ft">{FOOT} | עמוד 1 מתוך {total} | ערכה: רוני מודן · שחקים</div></div>']
    for k, ids in enumerate(PAGES, 2):
        inner = ''
        for i in ids:
            if i == 'end': inner += END; continue
            q = Q[i - 1]
            inner += f'<div class="q"><div class="qh">שאלה {q["n"]} ({q["P"]} נקודות)</div>{m(q["html"])}</div>'
        out.append(page(inner, k, total))
    return (f'<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>{TITLE} – ז׳ – 17.1.2027</title><style>{font_face()}{CSS}</style></head><body>{"".join(out)}</body></html>')

# ---------- rubric ----------
R = [  # (q, sub, answer, pts, guide)
 (1, 'א', '$−7$', 1, ''), (1, 'ב', '$−9+14=5$', 1, ''), (1, 'ג', '$−42$', 1, ''), (1, 'ד', '$8$', 1, ''),
 (1, 'ה', '$5−10+4=−1$', 2, 'כתיבה מדורגת: 1 נק׳ על דרך נכונה'), (1, 'ו', '$10·(−3)=−30$', 2, 'סימן שגוי בגלל טעות מושגית: 0'),
 (2, 'א', '$9+4=13$', 2, ''), (2, 'ב', '$15$', 2, ''), (2, 'ג', '$−6$', 2, ''),
 (3, 'א', '$−20+12=−8$', 3, 'כפל לפני חיסור. חישוב משמאל לימין: 0'), (3, 'ב', '$(−18):(−6)+5=3+5=8$', 3, ''),
 (3, 'ג', '$(−24+4):(−5)=(−20):(−5)=4$', 3, 'מונה נכון: 1.5 נק׳'), (3, 'ד', '$(−6)·2+7=−12+7=−5$', 3, 'חילוק וכפל משמאל לימין'),
 (4, 'א', '$−8$', 2, ''), (4, 'ב', '$−9$', 2, '$9$: טעות מושגית, 0'), (4, 'ג', '$7−3·(−2)=7+6=13$', 3, ''), (4, 'ד', '$2·9−16=18−16=2$', 3, ''),
 (5, 'א', '$−7$', 2, ''), (5, 'ב', '$−36$', 2, ''), (5, 'ג', '$9−(−4)=13$, כלומר $−4$', 2, ''), (5, 'ד', '$9·□−4=−22$, $9·□=−18$, כלומר $−2$', 3, 'מציאת $9·□=−18$ בלבד: 1.5 נק׳'),
 (6, 'א', '$a·b&lt;0$ (למשל $a=−2$, $b=5$: $−10$)', 3, '1 נק׳ לסימן, 2 נק׳ לדוגמה מספרית שמתאימה לציר ($a$ שלילי, $b$ חיובי ורחוק יותר מ־$0$)'),
 (6, 'ב', '$a+b&gt;0$ ($−2+5=3$)', 3, 'כנ״ל. $b$ רחוק יותר מ־$0$ מאשר $a$'), (6, 'ג', '$b−a&gt;0$ ($5−(−2)=7$)', 3, 'כנ״ל'),
 (7, 'א', 'שלוש נקודות במקומן', 3, '1 נק׳ לכל נקודה'), (7, 'ב', '$x&gt;0$, $y&lt;0$, רביע IV', 2, '1 נק׳ לסימנים, 1 לרביע'),
 (7, 'ג', '$AB=3−(−5)=8$, $BC=3−(−1)=4$', 2, '1 נק׳ לכל אורך'), (7, 'ד', '$D(−5,−1)$, שטח $8·4=32$', 3, '1.5 נק׳ ל־$D$, 1.5 לשטח'),
 (7, 'ה', '$8·4:2=16$ יח״ר (חצי מהמלבן $ABCD$)', 2, '1 נק׳ לדרך (ניצב · ניצב $:2$), 1 לתוצאה. בלי חילוק ב־$2$ ($32$): טעות מושגית, $0$. אורכים שגויים מ־ג בדרך נכונה: טעות עקבית, ניקוד מלא'),
 (8, 'א', '$∢1=128°$: זווית צמודה ל־$52°$, $180°−52°$', 3, '1.5 לגודל, 1.5 לנימוק'), (8, 'ב', '$∢2=52°$: קודקודית לזווית של $52°$', 3, '1.5 לגודל, 1.5 לנימוק'),
 (8, 'ג', '$∢3=128°$: קודקודית ל־$∢1$ (או צמודה ל־$52°$)', 4, '2 לגודל, 2 לנימוק'),
 (9, 'א', '$180°−47°−68°=65°$', 3, ''), (9, 'ב', '$(180°−36°):2=72°$, שתי זוויות של $72°$', 3, ''),
 (9, 'ג', 'שתי זוויות הבסיס שוות, ו־$95°+95°=190°&gt;180°$, יותר מסכום הזוויות במשולש', 4, 'הסבר חלקי (רק "הזווית גדולה מדי"): 2'),
 (10, 'א', '$360°−85°−105°−120°=50°$', 3, ''), (10, 'ב', '$(360°−60°):3=100°$. לא: $3·130°=390°&gt;360°$, יותר מסכום הזוויות במרובע', 5, '2 ל־$100°$, 3 להסבר עם $360°$'),
 (11, 'א', 'הצלעות החסרות $4$ ו־$3$. היקף $9+3+4+3+5+6=30$ ס״מ', 3, '1 נק׳ לכל צלע חסרה, 1 נק׳ להיקף'), (11, 'ב', '$9·3+5·3=27+15=42$ סמ״ר (או בהשלמה: $9·6−4·3=54−12=42$)', 3, '2 נק׳ לפירוק או להשלמה נכונים, 1 לתוצאה. טעות חישוב בדרך נכונה: 2'),
]
R = [(MAP.get(r[0], r[0]),) + tuple(r[1:]) for r in R]
R.sort(key=lambda r: r[0])
assert sum(r[3] for r in R) == 100, sum(r[3] for r in R)
for qn in range(1, 12):
    assert sum(r[3] for r in R if r[0] == qn) == Q[qn - 1]['P'], qn

LEVELS = [('ידע ★', '1, 2, 4א–ב, 7א', 8 + 6 + 4 + 3), ('יישום ★★', '3, 4ג–ד, 5א–ג, 7ב–ה, 9, 10א–ב, 11א', 12 + 6 + 6 + 9 + 6 + 6 + 3),
          ('הבנה ונימוק ★★★', '6א, 6ג, 8, 10ג', 6 + 10 + 4), ('חשיבה ★★★★', '5ד, 6ב, 11ב', 3 + 3 + 5)]
assert sum(l[2] for l in LEVELS) == 100, sum(l[2] for l in LEVELS)

def rubric_html():
    rows = ''.join(f'<tr><td>{q} {s}</td><td>{m(a)}</td><td>{pp}</td><td>{m(g)}</td></tr>' for q, s, a, pp, g in R)
    tq = ''.join(f'<tr><td>{q["n"]}</td><td>{q["P"]}</td><td>{q["mins"]}</td></tr>' for q in Q)
    lv = ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>' for a, b, c in LEVELS)
    body = (f'<div class="rbx"><h1>מחוון למורה · {TITLE} · כיתה ז׳ · 17.1.2027</h1>'
            '<h2>הנחיות בדיקה</h2><ul><li>כל דרך נכונה מתקבלת.</li><li>טעות עקבית לא מורידה נקודות פעמיים.</li>'
            '<li>טעות מושגית (למשל כלל סימנים שגוי, $−3<sup>2</sup>=9$, חישוב משמאל לימין בלי סדר פעולות): $0$ על הסעיף.</li>'
            '<li>טעות חישוב בדרך נכונה: מורידים חצי מניקוד הסעיף, ולא יותר מ־$2$ נקודות.</li>'
            '<li>תשובה שנכתבה על השרטוט ולא על השורה מתקבלת במלואה, עם הערה.</li>'
            '<li>ליד כל סעיף שהורדו בו נקודות כותבים "מינוס X מתוך Y כי …".</li></ul>'
            f'<h2>תשובות וניקוד</h2><table class="rb"><tr><th style="width:8%">סעיף</th><th style="width:40%">תשובה</th><th style="width:7%">ניקוד</th><th>הנחיות ניקוד</th></tr>{rows}</table>'
            '<h2>טעויות נפוצות</h2><ul><li>$−20−4·(−3)$: חישוב $(−24)·(−3)$ במקום כפל קודם.</li><li>$−3<sup>2</sup>=9$ במקום $−9$.</li>'
            '<li>בקו שבר: חילוק של חלק מהמונה בלבד.</li><li>בלבול בין זוויות צמודות לקודקודיות.</li>'
            '<li>אורך קטע: חיסור של השיעורים בלי לשים לב לסימן ($3−5$ במקום $3−(−5)$).</li>'
            '<li>שטח משולש ישר־זווית: כפל הניצבים בלי חילוק ב־$2$.</li></ul>'
            f'<div class="two"><div><h2>חלוקת הזמן ({MINS} דקות לשאלות, והשאר לעמוד הפתיחה ולבדיקה)</h2><table class="rb"><tr><th>שאלה</th><th>נקודות</th><th>דקות משוערות</th></tr>{tq}</table></div>'
            f'<div><h2>חלוקת הניקוד לפי רמות חשיבה</h2><table class="rb"><tr><th>רמה</th><th>שאלות</th><th>נקודות</th></tr>{lv}</table></div></div></div>')
    body = m(body)
    pgs = f'<div class="pg" style="height:auto;min-height:297mm"><div class="body">{body}</div><div class="ft">מחוון · {FOOT} · למורים בלבד | ערכה: רוני מודן · שחקים</div></div>'
    return (f'<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>מחוון – {TITLE} – ז׳</title>'
            f'<style>{font_face()}{CSS}.pg{{overflow:visible}}</style></head><body>{pgs}</body></html>')

async def to_pdf(src, dst, check=True):
    from playwright.async_api import async_playwright
    async with async_playwright() as pw:
        b = await pw.chromium.launch(); pg = await b.new_page()
        await pg.goto('file://' + src); await pg.wait_for_timeout(600)
        info = None
        if check:
            info = await pg.evaluate('''()=>[...document.querySelectorAll('.pg')].map(p=>{const b=p.querySelector('.body')||p;return Math.round(b.scrollHeight-b.clientHeight)})''')
        await pg.pdf(path=dst, format='A4', print_background=True, prefer_css_page_size=True)
        await b.close()
        return info

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    e = os.path.join(out, 'exam.html'); r = os.path.join(out, 'rubric.html')
    open(e, 'w').write(exam_html()); open(r, 'w').write(rubric_html())
    ov = asyncio.run(to_pdf(e, os.path.join(out, 'exam.pdf')))
    asyncio.run(to_pdf(r, os.path.join(out, 'rubric.pdf'), check=False))
    print(json.dumps({'overflow_mm_px': ov, 'minutes': MINS}))
