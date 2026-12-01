# -*- coding: utf-8 -*-
"""בוחן מחצית א׳ · ז׳ · 17.1.2027 · רמת כנות. יוצר בוחן + מחוון (HTML ו־PDF).
הרצה: python3 build_exam_z7mid.py <out_dir>"""
import os, sys, re, asyncio, json
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from build_kit import font_face, LOGO
from diagrams import Fig, render, grid, INK, pt
from grid_clean import cgrid
from kit_content_z7area import fig as _afig
_AREA_A = lambda: _afig([(0, 0), (9, 0), (9, 3), (5, 3), (5, 6), (0, 6)], u=5.2, sides=[(0, '9'), (1, '3'), (2, '?'), (3, '?'), (4, '5'), (5, '6')])
_AREA_B = lambda: _afig([(0, 0), (10, 0), (10, 3), (6, 3), (6, 7), (0, 7)], u=4.6, sides=[(0, '10'), (1, '3'), (2, '?'), (3, '?'), (4, '6'), (5, '7')])

FORM = os.environ.get('FORM', 'A')  # A = טור א, B = טור ב
TL = 'טור א׳' if FORM == 'A' else 'טור ב׳'
TITLE = 'בוחן במתמטיקה – מחצית א׳'
FOOT = f'בוחן מחצית א׳ – כיתה ז׳ – {TL} – 17.1.2027'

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
def x_fig(g=52):
    f = Fig(); O = (0, 0); L = 22
    f.line(pt(O, 0, L), pt(O, 180, L)); f.line(pt(O, g, L), pt(O, 180 + g, L)); f.dot(O)
    f.angle(O, 0, g, f'{g}°', r=6); f.angle(O, g, 180, '∢1', r=10.5); f.angle(O, 180, 180 + g, '∢2', r=6); f.angle(O, 180 + g, 360, '∢3', r=10.5)
    return f.svg(78, 56, pad=4)

def numline_ab(ka=-2, kb=5):
    W = 150; o = 60; u = 9
    s = [f'<svg direction="ltr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} 16" width="{W}mm" height="16mm" font-family="Times New Roman" fill="{INK}">',
         f'<line x1="3" y1="6" x2="{W-3}" y2="6" stroke="{INK}" stroke-width="0.4"/>',
         f'<path d="M{W-2} 6 l-2.4 -1.3 v2.6z M2 6 l2.4 -1.3 v2.6z" fill="{INK}"/>']
    for x, lab, it in ((o + ka * u, 'a', True), (o, '0', False), (o + kb * u, 'b', True)):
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
    def td(c, k, r):  # תא אחרון בשורה חסרה מתפרש על העמודות שנשארו
        sp = cols - len(r) + 1 if k == len(r) - 1 else 1
        return f'<td{f" colspan={sp}" if sp > 1 else ""} style="width:{w * sp:.1f}%;height:{h}mm">{m(c)}</td>'
    return ('<table class="cells">' + ''.join('<tr>' + ''.join(td(c, k, r) for k, c in enumerate(r)) + '</tr>' for r in rows) + '</table>')

# ---------- ערכים לכל טור (אותו מבנה, מספרים אחרים) ----------
VA = dict(q1=['(−12)+(+5)', '(−9)−(−14)', '(−6)·(+7)', '(−48):(−6)', '(−2)·(−5)·(−3)'], q2a='|−9|+|4|', q2b='(−15)',
          q3a='25:(−5)−6·(−1)', q3b=('−21−3·5', '8:(−2)'), q3c='30:(−5)·2−(−7)',
          q4a=('(−2)', '3'), q4b=('3', '2'), q4c='√49−√9·(−2)', q4d=('2·', '(−3)', '2', '4', '2'),
          q5a='−35', q5b=('(−3)', '2', '13'), q5c=('(−3)', '2', '−4', '−22'), nl=(-2, 5),
          pts7='$A(−5,3)$, $B(3,3)$, $C(3,−1)$', g8=52, tri=(47, 68), iso=36, iso2=100,
          quad=[85, 105, 120, 50], q11b=40, area=_AREA_A,
          garden=100, bank=(40, 15, 4), tiles=(6, 4, 25))
VB = dict(q1=['(−15)+(+6)', '(−8)−(−13)', '(−7)·(+6)', '(−56):(−7)', '(−3)·(−4)·(−2)'], q2a='|−7|+|5|', q2b='(−18)',
          q3a='36:(−4)−5·(−2)', q3b=('−18−2·6', '12:(−4)'), q3c='24:(−6)·3−(−5)',
          q4a=('(−3)', '3'), q4b=('4', '2'), q4c='√64−√4·(−3)', q4d=('3·', '(−2)', '2', '3', '2'),
          q5a='−24', q5b=('(−2)', '2', '11'), q5c=('(−2)', '2', '−5', '−17'), nl=(5, -2),
          pts7='$A(4,3)$, $B(−3,3)$, $C(−3,−2)$', g8=64, tri=(54, 71), iso=44, iso2=110,
          quad=[95, 110, 75, 80], q11b=20, area=_AREA_B,
          garden=81, bank=(50, 20, 3), tiles=(7, 3, 16))
V = VA if FORM == 'A' else VB

# ---------- the exam: (n, points, minutes, html) ----------
Q = []
def add(n, P, mins, html): Q.append(dict(n=n, P=P, mins=mins, html=html))
L1 = 'אבגדה'
add(1, 5, 3, '<div class="qt">חשבו. הראו את דרך הפתרון.</div>' + cells([f'{L1[k]}. ${e}=$ {pts(1)}' for k, e in enumerate(V['q1'])], 3, 24))

add(2, 4, 2, '<div class="qt">השלימו.</div><div class="fill">'
    f'<div>א. ${V["q2a"]}=$ ________ {pts(2)}</div>'
    f'<div>ב. המספר הנגדי ל־${V["q2b"]}$ הוא ________ {pts(2)}</div></div>')

add(3, 9, 7, '<div class="qt">חשבו לפי סדר הפעולות. הראו את דרך הפתרון.</div>' + cells([
    f'א. ${V["q3a"]}=$ {pts(3)}', f'ב. ${fr(*V["q3b"])}=$ {pts(3)}',
    f'ג. ${V["q3c"]}=$ {pts(3)}'], 3, 44))

_d = V['q4d']
add(4, 10, 7, '<div class="qt">חשבו. הראו את דרך הפתרון.</div>' + cells([
    f'א. ${p(*V["q4a"])}=$ {pts(2)}', f'ב. $−{p(*V["q4b"])}=$ {pts(2)}',
    f'ג. ${V["q4c"]}=$ {pts(3)}', f'ד. ${_d[0]}{p(_d[1], _d[2])}−{p(_d[3], _d[4])}=$ {pts(3)}'], 2, 38))

_b, _c = V['q5b'], V['q5c']
add(5, 7, 4, f'<div class="qt">השלימו את המספר החסר ב־{BOX} כדי שיתקבל שוויון.</div><div class="fill two">'
    f'<div>א. ${BOX}·{BOX}={V["q5a"]}$ (כל זוג מתאים) {pts(2)}</div><div>ב. ${p(_b[0], _b[1])}−{BOX}={_b[2]}$ {pts(2)}</div>'
    f'<div>ג. ${p(_c[0], _c[1])}·{BOX}{_c[2]}={_c[3]}$ {pts(3)}</div></div>')

add(6, 9, 6, '<div class="qt">על הציר מסומנים המספרים $a$ ו־$b$. השלימו ב־' + BOX + ' את הסימן $&gt;$ או $&lt;$, וכתבו דוגמה מספרית שמתאימה לציר.</div>'
    f'<div class="nlw">{numline_ab(*V["nl"])}</div>'
    '<table class="claims"><tr><th style="width:9%">סעיף</th><th style="width:38%">טענה – הסימן (1 נק׳)</th><th>דוגמה מספרית (2 נק׳)</th></tr>'
    f'<tr><td>א {pts(3)}</td><td>$a·b {BOX} 0$</td><td></td></tr>'
    f'<tr><td>ב {pts(3)}</td><td>$a+b {BOX} 0$</td><td></td></tr>'
    f'<tr><td>ג {pts(3)}</td><td>$b−a {BOX} 0$</td><td></td></tr></table>')

add(7, 12, 7, '<div class="row"><div class="col">'
    f'<div class="qt">נתונות הנקודות {V["pts7"]}.</div>'
    f'<div class="sq">א. סמנו את הנקודות $A$, $B$, $C$ במערכת הצירים. {pts(3)}</div>'
    f'<div class="sq">ב. עבור $C$ השלימו $&gt;$ או $&lt;$: $x ___ 0$ , $y ___ 0$. הרביע: ____ {pts(2)}</div>'
    f'<div class="sq">ג. חשבו את האורכים של $AB$ ושל $BC$. {pts(2)}</div>' + lines(2) +
    f'<div class="sq">ד. מצאו נקודה $D$ כך ש־$ABCD$ יהיה מלבן, וחשבו את שטחו. {pts(3)}</div>' + lines(2) +
    f'<div class="sq">ה. במשולש $ABC$ הזווית $B$ ישרה. חשבו את שטח המשולש. {pts(2)}</div>' + lines(2) +
    f'</div><div class="fig">{cgrid(n=6, u=4.6, tick_fs=2.6)}</div></div>')

add(8, 10, 6, '<div class="row"><div class="col">'
    f'<div class="qt">שני ישרים נחתכים, ואחת הזוויות היא ${V["g8"]}°$. מצאו את $∢1$, $∢2$, $∢3$ ונמקו.</div>'
    '<table class="claims tn"><tr><th style="width:10%">סעיף</th><th style="width:34%">טענה</th><th>נימוק</th></tr>'
    f'<tr><td>א {pts(3)}</td><td>$∢1=$</td><td></td></tr>'
    f'<tr><td>ב {pts(3)}</td><td>$∢2=$</td><td></td></tr>'
    f'<tr><td>ג {pts(4)}</td><td>$∢3=$</td><td></td></tr></table>'
    f'</div><div class="fig">{x_fig(V["g8"])}</div></div>')

_t1, _t2 = V['tri']
add(9, 10, 6,
    f'<div class="row"><div class="col"><div class="sq">א. במשולש שתי זוויות הן ${_t1}°$ ו־${_t2}°$. חשבו את הזווית השלישית. {pts(3)}</div>{lines(2)}</div><div class="fig">{render(("tri", _t1, _t2))}</div></div>'
    f'<div class="row"><div class="col"><div class="sq">ב. במשולש שווה שוקיים זווית הראש היא ${V["iso"]}°$. חשבו את זוויות הבסיס. {pts(3)}</div>{lines(2)}</div><div class="fig">{render(("iso", V["iso"], "apex"))}</div></div>'
    f'<div class="sq">ג. במשולש שווה שוקיים זווית אחת היא ${V["iso2"]}°$. חשבו את שתי האחרות, ונמקו למה זו זווית הראש. {pts(4)}</div>{lines(3)}')

_q = V['quad']
add(10, 8, 5,
    f'<div class="row"><div class="col"><div class="sq">א. במרובע שלוש זוויות הן ${_q[0]}°$, ${_q[1]}°$ ו־${_q[2]}°$. חשבו את הזווית הרביעית. {pts(3)}</div>{lines(2)}</div><div class="fig">{render(("quad", _q, [1, 1, 1, 0]), big=True)}</div></div>'
    f'<div class="sq">ב. במרובע שלוש זוויות שוות זו לזו, והזווית הרביעית גדולה מכל אחת מהן ב־${V["q11b"]}°$. מה גודל כל זווית במרובע? נמקו. {pts(5)}</div>{lines(3)}')

add(11, 6, 5, '<div class="row"><div class="col">'
    '<div class="qt">הצורה שבסרטוט בנויה ממלבנים. אורכי הצלעות נתונים בס״מ.</div>'
    f'<div class="sq">א. מצאו את הצלעות החסרות (?) וחשבו את היקף הצורה. {pts(3)}</div>' + lines(2) +
    f'<div class="sq">ב. חשבו את שטח הצורה. הראו את דרך החישוב. {pts(3)}</div>' + lines(2) +
    f'</div><div class="fig">{V["area"]()}</div></div>')

# סדר סופי: שטחים (במקור 11) לפני המשולשים (9) והמרובע (10)
MAP = {9: 10, 10: 11, 11: 9}
Q = Q[:8] + [Q[10], Q[8], Q[9]]
# שאלה 12 · אוריינות (בנוסח שאלות האוריינות במודל, במספרים אחרים)
_k, _m, _h = V['bank']; _x, _y, _z = V['tiles']
add(12, 10, 6, '<div class="qt">קראו כל סעיף. כתבו תרגיל שמתאים לו, ופתרו.</div>'
    f'<div class="sq">א. גינה בצורת ריבוע, ושטחה ${V["garden"]}$ מ״ר. כמה מטרים של גדר צריך מסביב לגינה? {pts(3)}</div>' + lines(3) +
    f'<div class="sq">ב. בחשבון הבנק של נועה יש זכות של ${_k}$ ₪. בכל חודש יורדים מהחשבון ${_m}$ ₪ על מנוי. מה מצב החשבון אחרי ${_h}$ חודשים? האם זה חוב או זכות? {pts(3)}</div>' + lines(3) +
    f'<div class="sq">ג. מרצפים מרפסת בצורת מלבן, באורך ${_x}$ מטר וברוחב ${_y}$ מטר. לכל מ״ר צריך ${_z}$ מרצפות. כמה מרצפות צריך לכל המרפסת? {pts(4)}</div>' + lines(3))
for i, q in enumerate(Q): q['n'] = i + 1
assert sum(q['P'] for q in Q) == 100, sum(q['P'] for q in Q)
MINS = sum(q['mins'] for q in Q)

PAGES = [[1, 2, 3, 4], [5, 6, 7], [8, 9, 10], [11, 12, 'end']]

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
.who{display:flex;flex-direction:column;align-items:flex-end;gap:2mm;text-align:left;font-weight:700;font-size:12.5pt;margin:1mm 0 4mm}
.dur{font-size:15pt;font-weight:800;border:.5mm solid #111;border-radius:2mm;display:inline-block;padding:1mm 5mm;margin:0 0 6mm}
.who span u{display:inline-block;width:62mm;border-bottom:.35mm solid #111}
.who span.d u{width:62mm}
.cov h1{font-size:17pt;font-weight:800;text-decoration:underline;text-underline-offset:1.6mm;margin:2mm 0}
.cov h2{font-size:15pt;font-weight:800;text-decoration:underline;text-underline-offset:1.4mm;margin:2mm 0 8mm}
.ins{font-weight:800;font-size:12.5pt;line-height:1.7;margin-bottom:3mm}
.topics{border:.4mm solid #111;padding:2.5mm 4mm;text-align:right;font-size:11pt;margin-bottom:7mm}
.fb{text-align:right}.fb h3{font-size:12.5pt;font-weight:700;text-decoration:underline;margin:0 0 2mm}
.fb ol{margin:0;padding-right:6mm}.fb li{margin:2.2mm 0}.fb .wl div{height:8mm}
.good{font-size:26pt;margin-top:8mm}
.end{border:.5mm solid #111;padding:2mm 4mm;margin-top:1mm;break-inside:avoid}
.end b{text-decoration:underline}
.last .wl div{height:8mm}.last .q{margin-bottom:2.5mm}
.end div{margin:2.2mm 0}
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
    fb = ['האם למדת לבוחן? &nbsp; כן / לא', 'כמה זמן למדת לבוחן? באילו ימים?', 'האם במהלך השיעורים את/ה מבין/ה את החומר הנלמד?',
          'האם את/ה מרגיש/ה מוכן/ה לבוחן?', 'מה לדעתך את/ה צריך/ה לעשות אחרת או בנוסף כדי להצליח בבוחן?', 'דברים נוספים שחשוב לי לשתף את המורה:']
    nl = [0, 1, 1, 1, 2, 2]
    li = ''.join(f'<li>{t}{lines(n) if n else ""}</li>' for t, n in zip(fb, nl))
    return (f'<div class="rh"><img src="{LOGO}" alt="שחקים"></div><div class="cov">'
            '<div class="who"><span>שם התלמיד/ה: <u></u></span><span class="d">תאריך: <u></u></span></div>'
            f'<h1>{TITLE}</h1><h2>כיתה ז׳ · {TL}</h2>'
            f'<div class="ins">יש לענות על כל השאלות.<br>הקפידו על תשובה ברורה, דרך והסבר לפתרון.</div><div class="dur">⏱ משך הבוחן: 70 דקות</div>'
            '<div class="topics"><b><u>נושאי הבוחן:</u></b> ארבע פעולות החשבון במספרים מכוונים · כתיבה מקוצרת · ערך מוחלט ומספרים נגדיים · '
            'סדר פעולות חשבון וקו שבר · חזקות (גם עם בסיס שלילי) ושורש ריבועי · מערכת צירים בארבעת הרביעים, אורכים ושטחים · '
            'זוויות צמודות וקודקודיות · סכום הזוויות במשולש ומשולש שווה שוקיים · סכום הזוויות במרובע · היקפים ושטחים של מלבנים וצורות מורכבות · שטח משולש ישר־זווית · שאלות קצרות מהחיים</div>'
            f'<div class="fb"><h3>משוב מקדם למידה</h3><div>לפני שאת/ה עונה על הבוחן, ענה/י על השאלות הבאות:</div><ol>{li}</ol></div>'
            '<div class="good">בהצלחה ♥</div></div>')

END = ('<div class="end"><div><b>רגע לפני הגשה – בדקו היטב שעניתם על כל הסעיפים.</b></div>'
       '<div>מ־1 עד 10, כמה למדת ותרגלת לקראת הבוחן? <u></u> &nbsp;&nbsp; מה הציון שאת/ה מעריך/ה שתקבל/י? <u></u></div>'
       '<div style="display:flex;gap:2mm;align-items:flex-end">חשוב לי לומר למורה: <u class="w" style="flex:1"></u></div></div>')

def exam_html():
    total = 1 + len(PAGES)
    out = [f'<div class="pg">{cover()}<div class="ft">{FOOT} | עמוד 1 מתוך {total} | ערכה: רוני מודן · שחקים</div></div>']
    for k, ids in enumerate(PAGES, 2):
        inner = ''
        for i in ids:
            if i == 'end': inner += END; continue
            q = Q[i - 1]
            inner += f'<div class="q"><div class="qh">שאלה {q["n"]} ({q["P"]} נקודות)</div>{m(q["html"])}</div>'
        if 'end' in ids: inner = f'<div class="last">{inner}</div>'
        out.append(page(inner, k, total))
    return (f'<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>{TITLE} – ז׳ – 17.1.2027</title><style>{font_face()}{CSS}</style></head><body>{"".join(out)}</body></html>')

# ---------- rubric ----------
R = [  # (q, sub, answer, pts, guide)
 (1, 'א', '$−7$', 1, ''), (1, 'ב', '$−9+14=5$', 1, ''), (1, 'ג', '$−42$', 1, ''), (1, 'ד', '$8$', 1, ''),
 (1, 'ה', '$10·(−3)=−30$', 1, 'סימן שגוי בגלל טעות מושגית: 0'),
 (2, 'א', '$9+4=13$', 2, ''), (2, 'ב', '$15$', 2, ''),
 (3, 'א', '$(−5)−(−6)=−5+6=1$', 3, 'חילוק וכפל לפני החיסור. סימן שגוי בכפל או בחילוק: טעות מושגית, 0 על אותו שלב'),
 (3, 'ב', 'מונה: $−21−15=−36$. מכנה: $8:(−2)=−4$. $(−36):(−4)=9$', 3, 'מונה נכון: 1 נק׳, מכנה נכון: 1 נק׳, תוצאה: 1 נק׳'), (3, 'ג', '$(−6)·2+7=−12+7=−5$', 3, 'חילוק וכפל משמאל לימין'),
 (4, 'א', '$−8$', 2, ''), (4, 'ב', '$−9$', 2, '$9$: טעות מושגית, 0'), (4, 'ג', '$7−3·(−2)=7+6=13$', 3, ''), (4, 'ד', '$2·9−16=18−16=2$', 3, ''),
 (5, 'א', 'כל זוג נכון, למשל $5·(−7)$, $(−5)·7$, $1·(−35)$', 2, 'זוג עם שני מספרים שליליים או שניהם חיוביים: טעות מושגית, 0'), (5, 'ב', '$9−(−4)=13$, כלומר $−4$', 2, ''), (5, 'ג', '$9·□−4=−22$, $9·□=−18$, כלומר $−2$', 3, 'מציאת $9·□=−18$ בלבד: 1.5 נק׳'),
 (6, 'א', '$a·b&lt;0$ (למשל $a=−2$, $b=5$: $−10$)', 3, '1 נק׳ לסימן, 2 נק׳ לדוגמה מספרית שמתאימה לציר ($a$ שלילי, $b$ חיובי ורחוק יותר מ־$0$)'),
 (6, 'ב', '$a+b&gt;0$ ($−2+5=3$)', 3, 'כנ״ל. $b$ רחוק יותר מ־$0$ מאשר $a$'), (6, 'ג', '$b−a&gt;0$ ($5−(−2)=7$)', 3, 'כנ״ל'),
 (7, 'א', 'שלוש נקודות במקומן', 3, '1 נק׳ לכל נקודה'), (7, 'ב', '$x&gt;0$, $y&lt;0$, רביע IV', 2, '1 נק׳ לסימנים, 1 לרביע'),
 (7, 'ג', '$AB=3−(−5)=8$, $BC=3−(−1)=4$', 2, '1 נק׳ לכל אורך'), (7, 'ד', '$D(−5,−1)$, שטח $8·4=32$', 3, '1.5 נק׳ ל־$D$, 1.5 לשטח'),
 (7, 'ה', '$8·4:2=16$ יח״ר (חצי מהמלבן $ABCD$)', 2, '1 נק׳ לדרך (ניצב · ניצב $:2$), 1 לתוצאה. בלי חילוק ב־$2$ ($32$): טעות מושגית, $0$. אורכים שגויים מ־ג בדרך נכונה: טעות עקבית, ניקוד מלא'),
 (8, 'א', '$∢1=128°$: זווית צמודה ל־$52°$, $180°−52°$', 3, '1.5 לגודל, 1.5 לנימוק'), (8, 'ב', '$∢2=52°$: קודקודית לזווית של $52°$', 3, '1.5 לגודל, 1.5 לנימוק'),
 (8, 'ג', '$∢3=128°$: קודקודית ל־$∢1$ (או צמודה ל־$52°$)', 4, '2 לגודל, 2 לנימוק'),
 (9, 'א', '$180°−47°−68°=65°$', 3, ''), (9, 'ב', '$(180°−36°):2=72°$, שתי זוויות של $72°$', 3, ''),
 (9, 'ג', '$(180°−100°):2=40°$, שתי זוויות של $40°$. נימוק: זוויות הבסיס שוות. אם $100°$ הייתה זווית בסיס, היו שתי זוויות של $100°$, ו־$200°&gt;180°$', 4, '2 לחישוב $40°$, 2 לנימוק. חישוב $180°−100°−100°$: טעות מושגית, 0 על החישוב'),
 (10, 'א', '$360°−85°−105°−120°=50°$', 3, ''), (10, 'ב', 'מורידים את התוספת: $360°−40°=320°$, ומחלקים ל־$4$ חלקים שווים: $320°:4=80°$. שלוש זוויות של $80°$, והרביעית $80°+40°=120°$', 5, '2 להורדת התוספת וחלוקה ב־$4$, 1 ל־$80°$, 1 ל־$120°$, 1 לנימוק עם $360°$. $360°:4=90°$: טעות מושגית, 0 על החישוב'),
 (12, 'א', 'צלע: $√100=10$ מטר. גדר: $4·10=40$ מטר', 3, '1.5 לצלע (שורש), 1.5 להיקף. $100:4=25$ (חילוק השטח ב־$4$): טעות מושגית, 0'),
 (12, 'ב', '$40+4·(−15)=40−60=−20$ (או $40−4·15$). חוב של $20$&nbsp;₪', 3, '1 לתרגיל בסדר פעולות נכון, 1 לתוצאה, 1 ל"חוב". $(40−15)·4$: טעות מושגית בסדר הפעולות, 0 על התרגיל והתוצאה'),
 (12, 'ג', 'שטח: $6·4=24$ מ״ר. מרצפות: $24·25=600$', 4, '2 לשטח, 2 למספר המרצפות. חישוב היקף ($20$) במקום שטח: טעות מושגית, 0 על השטח. כפל נכון ב־$25$ של שטח שגוי: טעות עקבית, 2'),
 (11, 'א', 'הצלעות החסרות $4$ ו־$3$. היקף $9+3+4+3+5+6=30$ ס״מ', 3, '1 נק׳ לכל צלע חסרה, 1 נק׳ להיקף'), (11, 'ב', '$9·3+5·3=27+15=42$ סמ״ר (או בהשלמה: $9·6−4·3=54−12=42$)', 3, '2 נק׳ לפירוק או להשלמה נכונים, 1 לתוצאה. טעות חישוב בדרך נכונה: 2'),
]
R_B = [
 (1, 'א', '$−9$', 1, ''), (1, 'ב', '$−8+13=5$', 1, ''), (1, 'ג', '$−42$', 1, ''), (1, 'ד', '$8$', 1, ''),
 (1, 'ה', '$12·(−2)=−24$', 1, 'סימן שגוי בגלל טעות מושגית: 0'),
 (2, 'א', '$7+5=12$', 2, ''), (2, 'ב', '$18$', 2, ''),
 (3, 'א', '$(−9)−(−10)=−9+10=1$', 3, 'חילוק וכפל לפני החיסור. סימן שגוי בכפל או בחילוק: טעות מושגית, 0 על אותו שלב'),
 (3, 'ב', 'מונה: $−18−12=−30$. מכנה: $12:(−4)=−3$. $(−30):(−3)=10$', 3, 'מונה נכון: 1 נק׳, מכנה נכון: 1 נק׳, תוצאה: 1 נק׳'),
 (3, 'ג', '$(−4)·3+5=−12+5=−7$', 3, 'חילוק וכפל משמאל לימין'),
 (4, 'א', '$−27$', 2, ''), (4, 'ב', '$−16$', 2, '$16$: טעות מושגית, 0'), (4, 'ג', '$8−2·(−3)=8+6=14$', 3, ''), (4, 'ד', '$3·4−9=12−9=3$', 3, ''),
 (5, 'א', 'כל זוג נכון, למשל $4·(−6)$, $(−3)·8$, $1·(−24)$', 2, 'זוג עם שני מספרים שליליים או שניהם חיוביים: טעות מושגית, 0'),
 (5, 'ב', '$4−(−7)=11$, כלומר $−7$', 2, ''), (5, 'ג', '$4·□−5=−17$, $4·□=−12$, כלומר $−3$', 3, 'מציאת $4·□=−12$ בלבד: 1.5 נק׳'),
 (6, 'א', '$a·b&lt;0$ (למשל $a=5$, $b=−2$: $−10$)', 3, '1 נק׳ לסימן, 2 נק׳ לדוגמה מספרית שמתאימה לציר ($a$ חיובי, $b$ שלילי וקרוב יותר ל־$0$)'),
 (6, 'ב', '$a+b&gt;0$ ($5+(−2)=3$)', 3, 'כנ״ל. $a$ רחוק יותר מ־$0$ מאשר $b$'), (6, 'ג', '$b−a&lt;0$ ($−2−5=−7$)', 3, 'כנ״ל'),
 (7, 'א', 'שלוש נקודות במקומן', 3, '1 נק׳ לכל נקודה'), (7, 'ב', '$x&lt;0$, $y&lt;0$, רביע III', 2, '1 נק׳ לסימנים, 1 לרביע'),
 (7, 'ג', '$AB=4−(−3)=7$, $BC=3−(−2)=5$', 2, '1 נק׳ לכל אורך'), (7, 'ד', '$D(4,−2)$, שטח $7·5=35$', 3, '1.5 נק׳ ל־$D$, 1.5 לשטח'),
 (7, 'ה', '$7·5:2=17.5$ יח״ר (חצי מהמלבן $ABCD$)', 2, '1 נק׳ לדרך (ניצב · ניצב $:2$), 1 לתוצאה. בלי חילוק ב־$2$ ($35$): טעות מושגית, $0$. אורכים שגויים מ־ג בדרך נכונה: טעות עקבית, ניקוד מלא'),
 (8, 'א', '$∢1=116°$: זווית צמודה ל־$64°$, $180°−64°$', 3, '1.5 לגודל, 1.5 לנימוק'), (8, 'ב', '$∢2=64°$: קודקודית לזווית של $64°$', 3, '1.5 לגודל, 1.5 לנימוק'),
 (8, 'ג', '$∢3=116°$: קודקודית ל־$∢1$ (או צמודה ל־$64°$)', 4, '2 לגודל, 2 לנימוק'),
 (9, 'א', '$180°−54°−71°=55°$', 3, ''), (9, 'ב', '$(180°−44°):2=68°$, שתי זוויות של $68°$', 3, ''),
 (9, 'ג', '$(180°−110°):2=35°$, שתי זוויות של $35°$. נימוק: זוויות הבסיס שוות. אם $110°$ הייתה זווית בסיס, היו שתי זוויות של $110°$, ו־$220°&gt;180°$', 4, '2 לחישוב $35°$, 2 לנימוק. חישוב $180°−110°−110°$: טעות מושגית, 0 על החישוב'),
 (10, 'א', '$360°−95°−110°−75°=80°$', 3, ''), (10, 'ב', 'מורידים את התוספת: $360°−20°=340°$, ומחלקים ל־$4$ חלקים שווים: $340°:4=85°$. שלוש זוויות של $85°$, והרביעית $85°+20°=105°$', 5, '2 להורדת התוספת וחלוקה ב־$4$, 1 ל־$85°$, 1 ל־$105°$, 1 לנימוק עם $360°$. $360°:4=90°$: טעות מושגית, 0 על החישוב'),
 (12, 'א', 'צלע: $√81=9$ מטר. גדר: $4·9=36$ מטר', 3, '1.5 לצלע (שורש), 1.5 להיקף. $81:4$ (חילוק השטח ב־$4$): טעות מושגית, 0'),
 (12, 'ב', '$50+3·(−20)=50−60=−10$ (או $50−3·20$). חוב של $10$&nbsp;₪', 3, '1 לתרגיל בסדר פעולות נכון, 1 לתוצאה, 1 ל"חוב". $(50−20)·3$: טעות מושגית בסדר הפעולות, 0 על התרגיל והתוצאה'),
 (12, 'ג', 'שטח: $7·3=21$ מ״ר. מרצפות: $21·16=336$', 4, '2 לשטח, 2 למספר המרצפות. חישוב היקף ($20$) במקום שטח: טעות מושגית, 0 על השטח. כפל נכון ב־$16$ של שטח שגוי: טעות עקבית, 2'),
 (11, 'א', 'הצלעות החסרות $4$ ו־$4$. היקף $10+3+4+4+6+7=34$ ס״מ', 3, '1 נק׳ לכל צלע חסרה, 1 נק׳ להיקף'), (11, 'ב', '$10·3+6·4=30+24=54$ סמ״ר (או בהשלמה: $10·7−4·4=70−16=54$)', 3, '2 נק׳ לפירוק או להשלמה נכונים, 1 לתוצאה. טעות חישוב בדרך נכונה: 2'),
]
if FORM == 'B': R = R_B
R = [(MAP.get(r[0], r[0]),) + tuple(r[1:]) for r in R]  # 12 לא זז
R.sort(key=lambda r: r[0])
assert sum(r[3] for r in R) == 100, sum(r[3] for r in R)
for qn in range(1, len(Q) + 1):
    assert sum(r[3] for r in R if r[0] == qn) == Q[qn - 1]['P'], qn

LEVELS = [('ידע ★', '1, 2, 4א–ב, 7א', 5 + 4 + 4 + 3), ('יישום ★★', '3, 4ג–ד, 5ב, 7ב–ה, 9, 10א–ב, 11א', 9 + 6 + 2 + 9 + 6 + 6 + 3),
          ('הבנה ונימוק ★★★', '5א, 6א, 6ג, 8, 10ג', 2 + 6 + 10 + 4), ('חשיבה ★★★★', '5ג, 6ב, 11ב', 3 + 3 + 5), ('אוריינות 📖', '12', 10)]
assert sum(l[2] for l in LEVELS) == 100, sum(l[2] for l in LEVELS)
assert MINS <= 64, MINS


# מקור כל שאלה ומראי מקום: איפה זה נלמד (שיעור · עמ׳ בספר משבצת ז׳), תרגול במודל ודף חזרה
SRC = [
 ('1', 'טבלת חישובים במבנה הבוחן של המנהלת', 'נובמבר (חיבור וחיסור) עמ׳ 66–74 · דצמבר 7 (120–125), 8 (126–130), 11 (131–134)', 'כפל וחילוק מספרים מכוונים · סימן התוצאה בכפל וחילוק', '1'),
 ('2', 'מבנה הבוחן של המנהלת', 'נובמבר: ערך מוחלט ומספר נגדי, עמ׳ 54–57', 'ערך מוחלט ומספר נגדי', '1'),
 ('3', 'מודל: ☑ סדר פעולות חשבון עם מספרים מכוונים (3א = שאלה 6, 3ב = שאלה 8)', 'דצמבר 12 (135–136), 16 (144–148), 17 (149–153)', 'סדר פעולות עם מספרים מכוונים – בסיסי, מתקדם, שליטה', '1'),
 ('4', 'משבצת ז׳ · מודל: חזקות ושורשים', 'דצמבר 18 (154–160) · ינואר 1–3 (165–176), 6 (182–186)', 'סדר פעולות עם חזקות · בסיס ומעריך · שורש ריבועי', '1'),
 ('5', 'מבנה המנהלת (מספר חסר) · 5א מהמודל: ☑ פעולות במספרים מכוונים, שאלה 7', 'דצמבר 11 (131–134) · ינואר 2 (169–171)', 'השלמת מספרים – כפל וחילוק', '1'),
 ('6', 'טבלת טענות על ציר המספרים, מבנה המנהלת', 'דצמבר 7 (120–125), 13 (139–143)', 'סימנים ב־4 פעולות החשבון – פרמטרים', '1'),
 ('7', 'משבצת ז׳ · מודל: ☑ סימון וקריאה של נקודות, ☑ חישובי אורכים ושטחים במערכת צירים', 'דצמבר 2 (101–105), 3 (106–109), 6 (110–117) · ינואר 5 (358–365)', 'סימון נקודות · מציאת מרחק בין נקודות · מלבן במערכת הצירים', '2'),
 ('8', 'משבצת ז׳ · טבלת טענה ונימוק', 'דצמבר 4 (274–281), 5 (282–285), 9 (285–291)', 'זוויות צמודות וקודקודיות', '2'),
 ('9', 'משבצת ז׳', 'ינואר 4 (350–357)', 'מחשבים שטח והיקף · שטח והיקף של מלבן וריבוע', '2'),
 ('10', 'משבצת ז׳ · מודל: חישוב זוויות במשולש שווה שוקיים', 'דצמבר 10 (302–305), 14 (305–306), 15 (292–298), 19 (297–301)', 'חישוב זוויות במשולש · זוויות במשולש שווה שוקיים', '2'),
 ('11', 'משבצת ז׳', 'דצמבר 20 (315–321)', 'אין בחן במודל: תרגול בדף החזרה', '2'),
 ('12א', 'מאגר המודל: אוריינות בחזקות ושורשים (ריבוע ששטחו נתון)', 'ינואר 6 (182–186) · היקף: ינואר 4 (350–357)', 'חזקות ושורשים · שורש ריבועי', '1'),
 ('12ב', 'אוריינות במספרים מכוונים (חוב וזכות)', 'דצמבר 13 (139–143), 16 (144–148)', 'תרגילי חשבון – 4 פעולות', '1 (משימת אוריינות)'),
 ('12ג', 'מודל: "ריצוף מרפסת" (מספרים אחרים)', 'ינואר 4 (350–357), 5 (358–365)', 'ריצוף מרפסת', '2 (משימת אוריינות)'),
]

# מה הבוחן מנבא לכיתה ח׳: איזו שליטה כאן היא הבסיס לאיזה נושא בשנה הבאה
PRED = [
 ('מספרים מכוונים, 4 פעולות (1, 2, 5, 6)', 'פתרון משוואות ואי־שוויונים, כינוס איברים, הצבה בפונקציה. ילד שמתבלבל בסימנים יטעה בכל משוואה בכיתה ח׳.'),
 ('סדר פעולות וקו שבר (3, 12ב)', 'פישוט ביטויים אלגבריים, חוק הפילוג, משוואות עם שברים ומכנים.'),
 ('חזקות ושורש (4, 12א)', 'משפט פיתגורס (ריבוע ושורש), חוקי חזקות, שטח ריבוע ואורך צלע.'),
 ('מערכת צירים, אורכים ושטחים (7)', 'פונקציה קווית: שיפוע, נקודות חיתוך וגרף; פיתגורס במערכת צירים.'),
 ('זוויות, משולשים ומרובע עם נימוק (8, 10, 11)', 'זוויות בין ישרים מקבילים, חפיפת משולשים והוכחה בטבלת טענה ונימוק.'),
 ('שטחים וצורות מורכבות (9, 12ג)', 'פיתגורס בצורות מורכבות, שטחי מרובעים, דמיון ויחס שטחים.'),
 ('אוריינות: מסיפור לתרגיל (12)', 'יחס, אחוזים ושאלות מילוליות, שהם רוב מבחני כיתה ח׳ ומבחן המיצ״ב.'),
]

def rubric_html():
    rows = ''.join(f'<tr><td>{q} {s}</td><td>{m(a)}</td><td>{pp}</td><td>{m(g)}</td></tr>' for q, s, a, pp, g in R)
    tq = ''.join(f'<tr><td>{q["n"]}</td><td>{q["P"]}</td><td>{q["mins"]}</td></tr>' for q in Q)
    lv = ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>' for a, b, c in LEVELS)
    body = (f'<div class="rbx"><h1>מחוון למורה · {TITLE} · כיתה ז׳ · {TL} · 17.1.2027</h1>'
            '<h2>הנחיות בדיקה</h2><ul><li>כל דרך נכונה מתקבלת.</li><li>טעות עקבית לא מורידה נקודות פעמיים.</li>'
            '<li>טעות מושגית (למשל כלל סימנים שגוי, $−3<sup>2</sup>=9$, חישוב משמאל לימין בלי סדר פעולות): $0$ על הסעיף.</li>'
            '<li>טעות חישוב בדרך נכונה: מורידים חצי מניקוד הסעיף, ולא יותר מ־$2$ נקודות.</li>'
            '<li>תשובה שנכתבה על השרטוט ולא על השורה מתקבלת במלואה, עם הערה.</li>'
            '<li>ליד כל סעיף שהורדו בו נקודות כותבים "מינוס X מתוך Y כי …".</li></ul>'
            f'<h2>תשובות וניקוד</h2><table class="rb"><tr><th style="width:8%">סעיף</th><th style="width:40%">תשובה</th><th style="width:7%">ניקוד</th><th>הנחיות ניקוד</th></tr>{rows}</table>'
            '<h2>טעויות נפוצות</h2><ul><li>$30:(−5)·2$: חישוב $(−5)·2$ קודם במקום משמאל לימין.</li><li>$25:(−5)−6·(−1)$: חישוב $(−5)−6$ לפני הכפל.</li><li>$−3<sup>2</sup>=9$ במקום $−9$.</li>'
            '<li>בקו שבר: חילוק של חלק מהמונה בלבד.</li><li>בלבול בין זוויות צמודות לקודקודיות.</li>'
            '<li>אורך קטע: חיסור של השיעורים בלי לשים לב לסימן ($3−5$ במקום $3−(−5)$).</li>'
            '<li>שטח משולש ישר־זווית: כפל הניצבים בלי חילוק ב־$2$.</li>'
            '<li>בשאלת האוריינות: חילוק השטח ב־$4$ במקום הוצאת שורש ($100:4$), חישוב בלי סדר פעולות ($(40−15)·4$), חישוב היקף במקום שטח במרפסת, ותשובה בלי הסבר מה המספר אומר (חוב או זכות).</li></ul>'
            f'<div class="two"><div><h2>חלוקת הזמן ({MINS} דקות לשאלות, והשאר לעמוד הפתיחה ולבדיקה)</h2><table class="rb"><tr><th>שאלה</th><th>נקודות</th><th>דקות משוערות</th></tr>{tq}</table></div>'
            f'<div><h2>חלוקת הניקוד לפי רמות חשיבה</h2><table class="rb"><tr><th>רמה</th><th>שאלות</th><th>נקודות</th></tr>{lv}</table></div></div></div>')
    sr = ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td><td>{e}</td></tr>' for a, b, c, d, e in SRC)
    body = body[:-6] + ('<h2 style="break-before:page">למה הבוחן תקין</h2><ul>'
        '<li><b>תואם את התוכנית:</b> כל הנושאים נלמדו בדצמבר–ינואר, עד שיעור 8 בינואר, לפי ספר משבצת ז׳ (פירוט בטבלה למטה). אין בבוחן חומר שעוד לא נלמד.</li>'
        '<li><b>כל רמות החשיבה:</b> ידע 16, יישום 41, הבנה ונימוק 22, חשיבה 11, אוריינות 10. סך הכול 100 נקודות.</li>'
        f'<li><b>זמן:</b> {MINS} דקות לשאלות לפי הערכה לכל שאלה, והשאר לעמוד הפתיחה ולבדיקה. סך הכול 70 דקות.</li>'
        '<li><b>מבנה המנהלת:</b> חישובים בטבלת משבצות עם מקום לדרך, מספר חסר במשבצת, ערך מוחלט ונגדי, וטבלת טענות על ציר המספרים. אין שאלת סיפור ארוכה, ואין שאלת "מצאו את הטעות" או "האם הטענה נכונה".</li>'
        '<li><b>מבנה כנות:</b> עמוד פתיחה עם משוב מקדם למידה, "שאלה N (X נקודות)", ניקוד ליד כל סעיף ושורות כתיבה. אין שאלה שנחתכת בין עמודים.</li>'
        '<li><b>קשור למודל:</b> סעיפים 3א, 3ב ו־5א בנוסח של הבחנים המסכמים במודל, ושאלת האוריינות בנויה כמו שאלות האוריינות במודל, עם מספרים אחרים.</li>'
        '<li><b>הילד לא מופתע:</b> כל סוג שאלה תורגל בשיעור, במשימת המודל לבית ובדף החזרה. דפי החזרה מתרגלים את אותן מיומנויות בהקשרים ובמספרים אחרים, ולא מעתיקים את שאלות הבוחן.</li>'
        '<li><b>מחוון הוגן:</b> כל דרך נכונה מתקבלת. טעות עקבית לא נספרת פעמיים. טעות חישוב בדרך נכונה עולה לכל היותר 2 נקודות. טעות מושגית מקבלת 0 על הסעיף.</li></ul>'
        '<h2>מה הבוחן מנבא לכיתה ח׳</h2><div>תלמיד שהצליח בשאלות האלה מוכן לנושאים האלה בכיתה ח׳. תלמיד שנכשל בהן צריך חיזוק לפני שמגיעים אליהם.</div>'
        '<table class="rb"><tr><th style="width:34%">בבוחן (שאלות)</th><th>הבסיס בכיתה ח׳ ל…</th></tr>' + ''.join(f'<tr><td>{a}</td><td>{b}</td></tr>' for a, b in PRED) + '</table>'
        '<h2 style="break-before:page">מקור השאלות ומראי מקום: איפה זה נלמד ותורגל</h2>'
        '<div>כל שאלה בבוחן נלמדה בשיעורים ותורגלה במודל ובדף החזרה. מספרי השיעורים לפי התוכנית, והעמודים לפי ספר משבצת ז׳.</div>'
        f'<table class="rb"><tr><th style="width:6%">שאלה</th><th style="width:28%">מקור השאלה</th><th style="width:30%">נלמד בשיעור (עמ׳ בספר)</th><th style="width:24%">משימת מודל לבית</th><th>דף חזרה</th></tr>{sr}</table>') + '</div>'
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
    sfx = '' if FORM == 'A' else '_b'
    e = os.path.join(out, f'exam{sfx}.html'); r = os.path.join(out, f'rubric{sfx}.html')
    open(e, 'w').write(exam_html()); open(r, 'w').write(rubric_html())
    ov = asyncio.run(to_pdf(e, os.path.join(out, f'exam{sfx}.pdf')))
    asyncio.run(to_pdf(r, os.path.join(out, f'rubric{sfx}.pdf'), check=False))
    print(json.dumps({'overflow_mm_px': ov, 'minutes': MINS}))
