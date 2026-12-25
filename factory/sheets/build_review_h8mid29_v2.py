# -*- coding: utf-8 -*-
"""דפי חזרה למבחן ח׳ א2 · 29.12.2026 (9 נושאים, 2 שאלות בכל נושא: כמו במבחן + צעד למעלה) ודף תשובות.
אותו מראה כמו דפי החזרה של ז׳ (build_kit: לוגו שחקים, "ערכה: רוני מודן", A4, מימין לשמאל).
הרצה: python3 build_review_h8mid29.py   →  share/h8kids/review.html + review.pdf
ה־PDF נוצר ב־WeasyPrint (כשאין כרום), וגם בודק שכל דף נכנס בעמוד אחד."""
import os, re, sys, io, json, base64
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import build_kit as K
from grid_clean import cgrid as _cgrid
def cgrid(**kw):  # בלי הילה לבנה (לא כל מנוע הדפסה תומך ב־paint-order)
    return _cgrid(**kw).replace(' stroke="#fff" stroke-width="0.9" paint-order="stroke"', '')
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'share', 'h8kids')
SRC = OUT; OUT = '/home/claude/out/review_v2'; os.makedirs(OUT, exist_ok=True)
if not os.path.exists(K.FONT):  # בלי הגופן במחשב: לוקחים את Open Sans מדף החזרה של ז׳
    src = open(os.path.join(ROOT, 'share', 'z7', 'jan', 'sheet_L09.html'), encoding='utf-8').read()
    b = re.search(r"font-family:'OS';src:url\(data:font/ttf;base64,([A-Za-z0-9+/=]+)\)", src).group(1)
    K.FONT = '/tmp/OpenSans_review.ttf'; open(K.FONT, 'wb').write(base64.b64decode(b))

# ---------- כתיבה מתמטית ----------
def _it(s):  # משתנים נטויים, רק בטקסט שמחוץ לתגיות
    return ''.join(seg if seg.startswith('<') else re.sub(r'(?<![A-Za-z])([abcxyrdPS])(?![A-Za-z])', r'<i>\1</i>', seg)
                   for seg in re.split(r'(<[^>]+>)', s))
def m(t):  # $...$ = ביטוי מתמטי משמאל לימין (גם תווי בידוד, כדי שיעבוד בכל מנוע הדפסה)
    return re.sub(r'\$(.+?)\$', lambda mm: f'<span class="m">\u202a\u200e{_it(mm.group(1))}\u200e\u202c</span>', t)
def fr(a, b): return f'<span class="fr"><span>{a}</span><span>{b}</span></span>'
def cx(t): return f'<span class="cx">{t}</span>'  # קו צמצום

# ---------- בדיקת חישובים: כל תשובה מחושבת כאן ----------
CHK = []
def ck(name, got, want):
    CHK.append((name, got, want)); assert abs(got - want) < 1e-9, (name, got, want)
PI = 3.14
# 1 אחוזים
ck('1א', 300 / 100 * 45, 135); ck('1א משלים', 100 - 45, 55); ck('1ב', 160 * (100 - 15) / 100, 136)
ck('2א', 9 / 25 * 100, 36); ck('2ב', 96 / 120 * 100, 80); ck('2ב בדיקה', 80 * 1.20, 96)
# 2 משוואות (פתרון + הצבה)
def solve(a1, b1, a2, b2): return (b2 - b1) / (a1 - a2)   # a1x+b1 = a2x+b2
x = solve(3, 7, 1, 15); ck('דוגמה', x, 4); ck('דוגמה הצבה', 4 * x + 7 - x, x + 15)
x = solve(7, -5, 2, 20); ck('3א', x, 5); ck('3א הצבה', 6 * x - 5 + x, 2 * x + 20)
x = solve(4, -8, 2, 6); ck('3ב', x, 7); ck('3ב הצבה', 4 * (x - 2), 2 * x + 6)
ck('4 נבו לא נכון', 2 * (11 + 5) - (11 + 16), 5)   # 32 ≠ 27
x = solve(2, 10, 1, 16); ck('4', x, 6); ck('4 הצבה', 2 * (x + 5), x + 16)
# 3 זוויות
ck('5 ∢2', 65, 65); ck('5 ∢3', 180 - 65, 115); ck('5 ∢4', 65, 65)
x = solve(3, -10, 1, 50); ck('6 x', x, 30); ck('6 זווית', 3 * x - 10, 80); ck('6 זווית 2', x + 50, 80); ck('6 צמודה', 180 - 80, 100)
# 4 יחס
ck('7 חלק', 35 / (4 + 3), 5); ck('7 ורדים', 4 * 5, 20); ck('7 חמניות', 3 * 5, 15)
ck('8 חלק', 12 / (5 - 2), 4); ck('8 שוקולד', 5 * 4, 20); ck('8 וניל', 2 * 4, 8); ck('8 הכול', 20 + 8, 28)
# 5 צירים
ck('9 AB', 3 - (-2), 5); ck('9 AC', 6 - (-6), 12); ck('9 שטח', 5 * 12 / 2, 30); ck('9 BC', (5 ** 2 + 12 ** 2) ** .5, 13)
ck('10 AB', 2 - (-2), 4); ck('10 AC', 6 * 2 / 4, 3); ck('10 Cy', -1 + 3, 2); ck('10 BC', (4 ** 2 + 3 ** 2) ** .5, 5)
# 6 שכיחות
RAW6 = [1, 0, 2, 1, 3, 0, 1, 2, 4, 1]
FR6 = [RAW6.count(v) for v in range(5)]; assert FR6 == [2, 4, 2, 1, 1]
ck('11 סך', sum(FR6), 10); ck('11 שכיח', FR6.index(max(FR6)), 1); ck('11 יחסית', FR6[2] / 10 * 100, 20)
ck('12א', 40 / 100 * 35, 14); ck('12ב', 40 * 2 / 5, 16); ck('12ב%', 2 / 5 * 100, 40); ck('12ג', 100 - 35 - 40, 25); ck('12ג ילדים', 40 - 14 - 16, 10)
# 7 חציון וממוצע
D7 = sorted([12, 8, 15, 10, 8, 20, 11]); assert D7 == [8, 8, 10, 11, 12, 15, 20]
ck('13 חציון', D7[3], 11); ck('13 ממוצע', sum(D7) / 7, 12)
D7b = sorted(D7 + [14]); ck('13ד', (D7b[3] + D7b[4]) / 2, 11.5)
ck('14', 5 * 9 - (7 + 12 + 6 + 10), 10); ck('14ב', (45 + 9) / 6, 9)
# 8 גרף
ck('15 קצב', 360 / 60, 6); ck('15ב', 6 * 20, 120); ck('15ב2', 6 * 50, 300); ck('15ג', 240 / 6, 40); ck('15ד', 60 / 6, 10); ck('15ד2', 180 / 6, 30)
ck('16א', 800 / 20 * 10, 400); ck('16ב', 40 - 20, 20); ck('16ג', 60 - 400 / (800 / 20), 50)
# 9 מעגל
ck('17 קוטר', 2 * 5, 10); ck('17ד', round(PI * 80, 4), 251.2); ck('17 היקף', round(2 * PI * 5, 4), 31.4); ck('17 שטח', round(PI * 5 * 5, 4), 78.5)
ck('18 היקף', round(2 * PI * 4, 4), 25.12); ck('18 שטח', round(PI * 4 * 4, 4), 50.24)
ck('18ג P3', round(2 * PI * 3, 4), 18.84); ck('18ג P6', round(2 * PI * 6, 4), 37.68)
ck('18ג S3', round(PI * 9, 4), 28.26); ck('18ג S6', round(PI * 36, 4), 113.04)

# ---------- שרטוטים (שחור־לבן, בלי עברית בתוך השרטוט) ----------
import math
INK = '#111'
def par_fig(phi, marks, W=86, H=52):
    """שני ישרים מקבילים a, b וישר חותך בזווית phi. marks: (צומת 0=עליון/1=תחתון, מקום 0..3, תווית)
    מקום: 0 ימין־למעלה, 1 שמאל־למעלה, 2 שמאל־למטה, 3 ימין־למטה"""
    ya, yb = 14.0, 38.0
    dx = (yb - ya) / math.tan(math.radians(phi))
    P = [(W / 2 - 4 + dx / 2, ya), (W / 2 - 4 - dx / 2, yb)]
    ux, uy = math.cos(math.radians(phi)), -math.sin(math.radians(phi))
    ext = 10.5
    s = [f'<svg class="dg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}mm" height="{H}mm" font-family="Arial" fill="{INK}">']
    for y, lab in ((ya, 'a'), (yb, 'b')):
        s.append(f'<line x1="3" y1="{y}" x2="{W-9}" y2="{y}" stroke="{INK}" stroke-width="0.55"/>')
        s.append(f'<path d="M{W/2+14} {y-1.3} l1.6 1.3 l-1.6 1.3" fill="none" stroke="{INK}" stroke-width="0.4"/>')  # סימן מקבילים
        s.append(f'<text x="{W-7.5}" y="{y+1.3}" font-size="4" font-style="italic" font-family="Times New Roman">{lab}</text>')
    x1, y1 = P[0][0] + ux * ext, P[0][1] + uy * ext; x2, y2 = P[1][0] - ux * ext, P[1][1] - uy * ext
    s.append(f'<line x1="{x1:.2f}" y1="{y1:.2f}" x2="{x2:.2f}" y2="{y2:.2f}" stroke="{INK}" stroke-width="0.55"/>')
    for k, pos, lab in marks:
        ox, oy = P[k]
        a0, a1 = [(0, phi), (phi, 180), (180, 180 + phi), (180 + phi, 360)][pos]
        r = 4.0
        p0 = (ox + r * math.cos(math.radians(a0)), oy - r * math.sin(math.radians(a0)))
        p1 = (ox + r * math.cos(math.radians(a1)), oy - r * math.sin(math.radians(a1)))
        s.append(f'<path d="M{p0[0]:.2f} {p0[1]:.2f} A{r} {r} 0 0 0 {p1[0]:.2f} {p1[1]:.2f}" fill="none" stroke="{INK}" stroke-width="0.4"/>')
        mid = math.radians((a0 + a1) / 2); big = len(lab) > 2
        rr = (9.5 if big else 6.6) if (a1 - a0) < 100 else (6.5 if big else 5.6)
        tx, ty = ox + rr * math.cos(mid), oy - rr * math.sin(mid)
        lab = lab.replace('-', '−')
        lab = re.sub(r'x', '<tspan font-style="italic" font-family="Times New Roman" font-size="3.9">x</tspan>', lab)
        s.append(f'<text x="{tx:.2f}" y="{ty+1.2:.2f}" font-size="{3.1 if big else 3.6}" font-weight="700" text-anchor="middle">{lab}</text>')
    s.append('</svg>')
    return ''.join(s)

def data_fig(points, nx, xstep, ymax, ystep, ux=9.0, H=52.0):
    """גרף דרך נקודות נתונות ברביע הראשון: משבצות, מספרים על הצירים (הכותרות בעברית מחוץ לשרטוט)."""
    ny = ymax // ystep; uy = H / ny; L, T = 10.0, 5.0
    W = L + nx * ux + 9; Ht = T + H + 8
    xmax = nx; X = lambda v: L + v * ux; Y = lambda v: T + (ymax - v) / ystep * uy
    s = [f'<svg class="dg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.1f} {Ht:.1f}" width="{W:.1f}mm" height="{Ht:.1f}mm" font-family="Arial" fill="{INK}">']
    for i in range(xmax + 1):
        s.append(f'<line x1="{X(i):.2f}" y1="{Y(0):.2f}" x2="{X(i):.2f}" y2="{Y(ymax):.2f}" stroke="#9a9a9a" stroke-width="0.18"/>')
        s.append(f'<text x="{X(i):.2f}" y="{Y(0)+4:.2f}" font-size="3.2" text-anchor="middle">{i*xstep}</text>')
    for j in range(ny + 1):
        s.append(f'<line x1="{X(0):.2f}" y1="{Y(j*ystep):.2f}" x2="{X(xmax):.2f}" y2="{Y(j*ystep):.2f}" stroke="#9a9a9a" stroke-width="0.18"/>')
        if j: s.append(f'<text x="{X(0)-1.3:.2f}" y="{Y(j*ystep)+1.1:.2f}" font-size="3.2" text-anchor="end">{j*ystep}</text>')
    s.append(f'<line x1="{X(0)}" y1="{Y(0)}" x2="{X(xmax)+5}" y2="{Y(0)}" stroke="{INK}" stroke-width="0.5"/><path d="M{X(xmax)+5} {Y(0)} l-2 -1.1 v2.2z"/>')
    s.append(f'<line x1="{X(0)}" y1="{Y(0)}" x2="{X(0)}" y2="{Y(ymax)-4}" stroke="{INK}" stroke-width="0.5"/><path d="M{X(0)} {Y(ymax)-4} l-1.1 2 h2.2z"/>')
    s.append(f'<text x="{X(xmax)+5.5}" y="{Y(0)+1.3}" font-size="3.6" font-style="italic" font-family="Times New Roman">x</text>')
    s.append(f'<text x="{X(0)+1.5}" y="{Y(ymax)-2.6}" font-size="3.6" font-style="italic" font-family="Times New Roman">y</text>')
    s.append('<polyline fill="none" stroke-linejoin="round" stroke="%s" stroke-width="0.85" points="%s"/>' % (INK, ' '.join(f'{X(px/xstep):.2f},{Y(py):.2f}' for px, py in points)))
    s.append('</svg>')
    return ''.join(s)

def circ_fig(fill, lab_r=True, lab_d=False, R=13.0):
    W = 2 * R + 8
    s = [f'<svg class="dg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {W}" width="{W}mm" height="{W}mm" font-family="Times New Roman" fill="{INK}">']
    c = W / 2
    s.append(f'<circle cx="{c}" cy="{c}" r="{R}" fill="{"#d9d9d9" if fill else "none"}" stroke="{INK}" stroke-width="{0.5 if fill else 1.1}"/>')
    s.append(f'<circle cx="{c}" cy="{c}" r="0.8"/>')
    if lab_r:
        s.append(f'<line x1="{c}" y1="{c}" x2="{c+R}" y2="{c}" stroke="{INK}" stroke-width="0.5"/>')
        s.append(f'<text x="{c+R/2}" y="{c-1.4}" font-size="4.2" font-style="italic" text-anchor="middle">r</text>')
    if lab_d:
        s.append(f'<line x1="{c}" y1="{c-R}" x2="{c}" y2="{c+R}" stroke="{INK}" stroke-width="0.5" stroke-dasharray="1.4 0.9"/>')
        s.append(f'<text x="{c-1.6}" y="{c+R/2+1}" font-size="4.2" font-style="italic" text-anchor="end">d</text>')
    s.append('</svg>')
    return ''.join(s)

# ---------- אבני בניין של הדף ----------
def lines(n): return '<div class="wl">' + '<div class="ln"></div>' * n + '</div>'
def one_table(c3='האחוז', h1='השלם', h2='החלק', note=True):
    t = (f'<table class="fill"><tr><th class="w">{h1}</th><th class="p">{h2}</th><th>חלק מכמות (שבר)</th><th class="c">{c3}</th></tr><tr><td></td><td></td><td></td><td></td></tr></table>')
    return t + ('<div class="miss">מה חסר בטבלה? ____________</div>' if note else '')
def claim_table(rows):
    tr = ''.join(f'<tr><td>{m(r)}</td><td></td></tr>' for r in rows)
    return f'<table class="fill tn"><tr><th style="width:34%">טענה</th><th>נימוק</th></tr>{tr}</table>'
def solve_table(n):
    return '<table class="fill sv"><tr><th style="width:30%">מה עשיתי</th><th>התרגיל</th></tr>' + '<tr><td></td><td></td></tr>' * n + '</table>'

LVN = {2: ('★★', 'יישום'), 3: ('★★★', 'הבנה ונימוק'), 4: ('★★★★', 'חשיבה')}
QN = [0]
def Q(lv, text, body='', fig='', tag=None):
    QN[0] += 1
    star, name = LVN[lv]
    tag = tag or ('כמו במבחן' if lv == 2 else 'צעד למעלה')
    head = f'<div class="qh"><span class="n">שאלה {QN[0]}</span><span class="lv">{star} {name}</span><span class="must">{tag}</span></div>'
    main = f'<div class="qt">{m(text)}</div>{body}'
    if fig: main = f'<div class="qf"><div class="qm">{main}</div><div class="qd">{fig}</div></div>'
    return f'<div class="q">{head}{main}<!--F--></div>'
def part(letter, text, after=''):
    return f'<div class="pt"><b>{letter}.</b> {m(text)}</div>{after}'
WHY = {1: 'אחוז הוא חלק מתוך $100$. לכן $45%$ פירושו $45$ מכל $100$.',
 2: 'משוואה היא כמו מאזניים. עושים אותו דבר בשני הצדדים, כדי שיישארו מאוזנים.',
 3: 'הישרים מקבילים, ולכן הישר השלישי חותך את שניהם באותה זווית.',
 4: 'כל החלקים שווים בגודלם. לכן מי שיודע כמה שווה חלק אחד, יודע הכול.',
 5: 'למה $:2$ בשטח? כי משולש ישר זווית הוא חצי מלבן.',
 6: 'השכיחות היחסית אומרת איזה חלק מכולם, ולכן מחלקים בסך הכול.',
 7: 'ממוצע: אוספים הכול ומחלקים שווה בשווה. חציון: הנתון שעומד באמצע, ולכן חייבים לסדר קודם.',
 8: 'כל נקודה על הגרף מספרת שני דברים יחד: כמה ב־$x$ וכמה ב־$y$.',
 9: 'היקף הוא קו, ולכן מודדים בס״מ. שטח הוא משבצות, ולכן מודדים בסמ״ר.'}
_seen = set()
def why(n):
    if n in _seen: return ''
    _seen.add(n); return f'<div class="why"><b>למה?</b> {m(WHY[n])}</div>'
def topic(n, name, rule):
    return f'<h2>נושא {n}: {m(name)}</h2><div class="rule"><b>זוכרים:</b> {m(rule)}</div>' + why(n)

# ---------- הדפים ----------
PAGES = []   # (כותרת לראש העמוד, html)
TOPICS = ['אחוזים וחלק מכמות (גם הנחה והתייקרות)', 'משוואות', 'זוויות בין ישרים מקבילים', 'יחס',
          'מערכת צירים, פיתגורס ושטח משולש', 'שכיחות, שכיח ושכיחות יחסית', 'חציון וממוצע',
          'אוריינות: קריאת גרף מחיי היום־יום', 'מעגל ועיגול: היקף ושטח']

cover = (
 '<h1>דפי חזרה למבחן · מתמטיקה ח׳ א2</h1>'
 '<div class="sub">המבחן ביום שלישי, 29.12.2026 · 9 נושאים · 18 שאלות · בסוף יש דף תשובות</div>'
 '<table class="meta"><tr><th style="width:34%">שם התלמיד/ה</th><th style="width:20%">תאריך</th><th style="width:20%">כמה זמן לקח לי</th><th>הערות</th></tr><tr><td></td><td></td><td></td><td></td></tr></table>'
 '<div class="box how"><h3>איך עובדים</h3>'
 '<div>1. פותרים נושא אחד בכל פעם. בכל נושא יש שתי שאלות.</div>'
 '<div>2. <b>כמו במבחן</b> = שאלה ברמה של המבחן. <b>צעד למעלה</b> = שאלה קצת יותר קשה, לחשיבה.</div>'
 '<div>3. כותבים את כל הדרך. רק אחרי שפתרתם, בודקים בדף התשובות.</div></div>'
 '<div class="box big"><h3>שימו לב: שבר, אחוז ושכיחות יחסית הם אותו דבר!</h3>'
 '<div class="lead">לכל השאלות על <b>חלק</b> יש <b>טבלה אחת</b> ו־<b>3 צעדים</b>. <b>1.</b> מוצאים את השלם: מה שבא אחרי <b>"מ־"</b> או <b>"מתוך"</b>. <b>2.</b> ממלאים את הטבלה. משבצת אחת נשארת ריקה.</div>'
 '<table class="key"><tr><th class="w">השלם (100%)</th><th class="p">החלק</th><th>חלק מכמות (שבר)</th><th class="c">האחוז / השכיחות היחסית</th></tr>'
 f'<tr><td>הכול: מה שבא אחרי "מ־" או "מתוך"</td><td>כמה מתוך השלם</td><td>החלק חלקי השלם</td><td>אותו שבר, עם מכנה 100</td></tr>'
 f'<tr class="ex"><td>{m("$50$")} ילדים</td><td>{m("$10$")} ילדים אוהבים שחמט</td><td>{m("$" + fr("10", "50") + "=" + fr("1", "5") + "$")}</td><td>{m("$" + fr("20", "100") + "=20%$")}</td></tr></table>'
 '<table class="key rec"><tr><th style="width:30%">3. מה חסר בטבלה?</th><th>הפעולה</th></tr>'
 f'<tr><td>חסר <b class="tp">החלק</b></td><td><b>כפל:</b> {m("השלם $·$ האחוז (כמספר עשרוני)")}</td></tr>'
 f'<tr><td>חסר <b class="tw">השלם</b></td><td><b>חילוק:</b> {m("החלק $:$ האחוז (כמספר עשרוני)")}</td></tr>'
 f'<tr><td>חסר <b class="tc">האחוז</b></td><td><b>חילוק:</b> {m("החלק $:$ השלם, וכותבים כאחוז")}</td></tr></table>'
 f'<div class="pm"><div><b>הנחה</b> של {m("$20%$")} ← משלמים {m("$80%$")} ← כופלים ב־{m("$0.80$")}</div>'
 f'<div><b>התייקרות</b> של {m("$20%$")} ← משלמים {m("$120%$")} ← כופלים ב־{m("$1.20$")}</div>'
 f'<div><b>יודעים את המחיר אחרי? חסר השלם</b> ← מחלקים: {m("$240:1.20=200$")}</div></div></div>'
 '<div class="box"><h3>מה יש במבחן? מסמנים ✓ אחרי כל נושא</h3><div class="tl">'
 + ''.join(f'<div><span class="cb"></span> {i+1}. {m(t)}</div>' for i, t in enumerate(TOPICS)) + '</div></div>'
)
PAGES.append(('פתיחה', cover))

# נושא 1 (שני עמודים: בכל שאלה שתי טבלאות)
PAGES.append(('נושא 1', topic(1, TOPICS[0], 'מוצאים את <b>"מ־"</b> או <b>"מתוך"</b>: אחריה בא <b>השלם</b>. ממלאים את הטבלה ושואלים: <b>מה חסר?</b>') +
 Q(2, 'ממלאים את הטבלה ופותרים.',
   part('א', 'בחניון יש $300$ מכוניות. $45%$ מהמכוניות לבנות. כמה מכוניות לבנות יש בחניון?', one_table() + lines(2)) +
   '<div class="pt">' + m('כמה אחוזים מהמכוניות <b>אינן</b> לבנות?') + ' ____________</div>' +
   part('ב', 'אוזניות עולות $160$ ₪. בחנות יש הנחה של $15%$. כמה משלמים אחרי ההנחה?',
        '<div class="hint">' + m('רמז: בהנחה של $15%$ משלמים $100%−15%=$ ____ %') + '</div>' + one_table('האחוז שמשלמים', 'השלם (המחיר)', 'החלק (משלמים)') + lines(3)))))
PAGES.append(('נושא 1', topic(1, TOPICS[0], 'חסר <b>האחוז</b>? חילוק: החלק $:$ השלם, וכותבים כאחוז. חסר <b>השלם</b>? חילוק: החלק $:$ האחוז (כמספר עשרוני).') +
 Q(3, 'ממלאים את הטבלה ופותרים.',
   part('א', 'בשקית יש $25$ סוכריות. $9$ מהסוכריות בטעם תות. כמה אחוזים מהסוכריות הן בטעם תות?', one_table() + lines(3)) +
   part('ב', 'מחיר של מנוי התייקר ב־$20%$. עכשיו המנוי עולה $96$ ₪. כמה עלה המנוי לפני ההתייקרות?',
        f'<div class="hint">רמז: המחיר החדש הוא {m("$120%$")} מהמחיר הקודם. מה חסר בטבלה?</div>' + one_table('האחוז', 'השלם (המחיר הקודם)', 'החלק (המחיר החדש)') + lines(4)))))

# נושא 2
we = ('<div class="we"><h3>דוגמה פתורה: פותרים ומצהירים מה עושים</h3>'
      '<table class="wt"><tr><th>מה עשינו (הצהרת כוונות)</th><th>התרגיל</th></tr>'
      f'<tr><td>המשוואה</td><td>{m("$4x+7−x=x+15$")}</td></tr>'
      f'<tr><td>כינוס איברים: {m("$4x−x=3x$")}</td><td>{m("$3x+7=x+15$")}</td></tr>'
      f'<tr><td>{m("$−x$")} משני האגפים</td><td>{m("$2x+7=15$")}</td></tr>'
      f'<tr><td>{m("$−7$")} משני האגפים</td><td>{m("$2x=8$")}</td></tr>'
      f'<tr><td>{m("$:2$")} משני האגפים (קו שבר וצמצום)</td><td>{m("$" + fr(cx("2") + "x", cx("2")) + "=" + fr("8", "2") + "$")}</td></tr>'
      f'<tr><td>הפתרון</td><td><b>{m("$x=4$")}</b></td></tr></table>'
      f'<div class="chk">בדיקה: מציבים {m("$x=4$")}: אגף שמאל {m("$4·4+7−4=19$")} , אגף ימין {m("$4+15=19$")} ✓</div></div>')
PAGES.append(('נושא 2', topic(2, TOPICS[1], 'מה שעושים לאגף אחד, עושים גם לאגף השני. ליד כל שורה כותבים מה עשינו. בסוף בודקים בהצבה.') + we +
 Q(2, 'פתרו. ליד כל שורה כתבו מה עשיתם.',
   '<div class="two">' + '<div>' + part('א', '$6x−5+x=2x+20$', solve_table(6)) + '</div><div>' + part('ב', '$4(x−2)=2x+6$', solve_table(6)) + '</div></div>')))
PAGES.append(('נושא 2', topic(2, TOPICS[1], 'פילוג: $3(x+2)=3x+6$. כופלים את המספר שלפני הסוגריים <b>בכל</b> איבר שבתוכם.') +
 Q(3, 'נבו פתר כך:',
   '<div class="nabo">' + m('$2(x+5)=x+16$') + '<br>' + m('$2x+5=x+16$') + '<br>' + m('$x=11$') + '</div>' +
   part('א', 'בדקו בהצבה: האם $x=11$ הוא פתרון של המשוואה $2(x+5)=x+16$?', lines(3)) +
   part('ב', 'באיזו שורה נבו טעה? מה הטעות?', lines(3)) +
   part('ג', 'פתרו נכון, עם הצהרת כוונות, ובדקו בהצבה.', solve_table(5) + lines(2)))))

# נושא 3
pair_rule = ('בין ישרים מקבילים: זוויות <b>מתאימות</b> שוות · זוויות <b>מתחלפות</b> שוות. בכל מקום: <b>קודקודיות</b> שוות · <b>צמודות</b> ביחד $180°$. '
             'בנימוק כותבים את שם הזוג ואת המילה "מקבילים".')
PAGES.append(('נושא 3', topic(3, TOPICS[2], pair_rule) +
 Q(2, 'בשרטוט $a∥b$, ו־$∢1=65°$. מצאו את $∢2$, $∢3$ ו־$∢4$. כתבו טענה ונימוק.',
   claim_table(['$∢2=$ ______', '$∢3=$ ______', '$∢4=$ ______']),
   fig=par_fig(65, [(0, 0, '1'), (1, 0, '2'), (1, 1, '3'), (0, 2, '4')])) +
 Q(4, 'בשרטוט $a∥b$. שתי הזוויות המסומנות הן זוויות מתאימות. הגדלים במעלות.',
   part('א', 'כתבו משוואה ומצאו את $x$.', lines(4)) +
   part('ב', 'מה גודל כל אחת מהזוויות המסומנות? נמקו.', lines(2)) +
   part('ג', 'מה גודל זווית שצמודה לאחת מהן? נמקו.', lines(2)),
   fig=par_fig(80, [(0, 0, '3x-10'), (1, 0, 'x+50')]))))

# נושא 4
def parts_table(cols, extra=None, frac=True):
    hd = ''.join(f'<th>{c}</th>' for c in cols)
    n = len(cols)
    return (f'<table class="fill pt4"><tr><th></th>{hd}</tr><tr><th>חלקים</th>{"<td></td>" * n}</tr><tr><th>כמות</th>{"<td></td>" * n}</tr>'+(f'<tr><th>חלק מכמות (שבר)</th>{"<td></td>" * n}</tr>' if frac else '')+'</table>'
            '<div class="miss">כמה שווה חלק אחד? ____________</div>')
PAGES.append(('נושא 4', topic(4, TOPICS[3], 'יחס $4:3$ ← $4$ חלקים ועוד $3$ חלקים, ביחד $7$ חלקים. מוצאים כמה שווה <b>חלק אחד</b>, ואז כופלים.') +
 Q(2, 'בגינה יש ורדים וחמניות, ובסך הכול $35$ פרחים. היחס בין מספר הוורדים למספר החמניות הוא $4:3$.',
   parts_table(['ורדים', 'חמניות', 'סך הכול']) +
   part('א', 'כמה ורדים וכמה חמניות יש בגינה?', lines(1)) +
   part('ב', 'איזה חלק מכל הפרחים הם ורדים? כתבו כשבר.', lines(1))) +
 Q(4, 'בצנצנת יש עוגיות שוקולד ועוגיות וניל. היחס בין מספר עוגיות השוקולד למספר עוגיות הווניל הוא $5:2$. יש $12$ עוגיות שוקולד יותר מעוגיות וניל.',
   parts_table(['שוקולד', 'וניל', 'ההפרש'], frac=False) +
   part('א', 'כמה עוגיות שוקולד וכמה עוגיות וניל יש?', lines(1)) +
   part('ב', 'כמה עוגיות יש בצנצנת בסך הכול?', lines(1)))))

# נושא 5
T5 = 'אורך קטע: מחסירים בין השיעורים שמשתנים. משפט פיתגורס: $a²+b²=c²$ . היתר $c$ נמצא מול הזווית הישרה. שטח משולש ישר זווית: ניצב $·$ ניצב $:2$'
PAGES.append(('נושא 5', topic(5, TOPICS[4], T5) +
 Q(2, 'במשולש $ABC$ הזווית $A$ ישרה.<br>$A(−6,−2)$ , $B(−6,3)$ , $C(6,−2)$',
   part('א', 'מה אורך $AB$? מה אורך $AC$?', lines(2)) +
   part('ב', 'מה שטח המשולש?', lines(2)) +
   part('ג', 'מה אורך $BC$? (פיתגורס)', lines(3)),
   fig=cgrid(n=6, u=5.3, pts=[('A', -6, -2), ('B', -6, 3), ('C', 6, -2)], poly=[(-6, -2), (-6, 3), (6, -2)], label_fs=4.6, tick_fs=2.5))))
PAGES.append(('נושא 5', topic(5, TOPICS[4], T5) +
 Q(4, '$A(−2,−1)$ , $B(2,−1)$<br>הנקודה $C$ נמצאת מעל $A$, והזווית $A$ ישרה. שטח המשולש $ABC$ הוא $6$.',
   part('א', 'מה אורך $AB$? מה אורך $AC$?', lines(3)) +
   part('ב', 'מה שיעורי הנקודה $C$? סמנו אותה בשרטוט.', lines(1)) +
   part('ג', 'מה אורך $BC$?', lines(3)),
   fig=cgrid(n=6, u=5.3, pts=[('A', -2, -1), ('B', 2, -1)], label_fs=4.6, tick_fs=2.5))))

# נושא 6
ft6 = ('<table class="fill ftab"><tr><th>מספר חיות המחמד בבית</th>' + ''.join(f'<td>{m("$%d$" % v)}</td>' for v in range(5)) +
       '</tr><tr><th>מספר הילדים (שכיחות)</th>' + '<td></td>' * 5 + '</tr></table>')
T6 = '<b>שכיחות</b> = כמה פעמים. <b>השכיח</b> = הנתון שמופיע הכי הרבה פעמים: הוא נתון, לא מספר הפעמים. <b>שכיחות יחסית</b> = השכיחות $:$ סך הכול. זו אותה טבלה של שלם וחלק!'
PAGES.append(('נושא 6', topic(6, TOPICS[5], T6) +
 Q(2, 'שאלו $10$ ילדים כמה חיות מחמד יש להם בבית. אלה התשובות: $1 , 0 , 2 , 1 , 3 , 0 , 1 , 2 , 4 , 1$',
   part('א', 'רשמו את הנתונים בטבלת השכיחויות. בדיקה: סכום השכיחויות הוא $10$.', ft6) +
   part('ב', 'מהו השכיח? (שימו לב: התשובה היא מספר חיות המחמד.)', lines(1)) +
   part('ג', 'מה השכיחות היחסית של "$2$ חיות מחמד"? כתבו כשבר וכאחוז.', one_table('השכיחות היחסית', 'השלם (סך הכול)', 'החלק (השכיחות)') + lines(2)))))
PAGES.append(('נושא 6', topic(6, TOPICS[5], T6) +
 Q(3, 'בסקר על ספורט אהוב השתתפו $40$ ילדים.',
   part('א', 'השכיחות היחסית של כדורסל היא $35%$. כמה ילדים בחרו כדורסל?', one_table('השכיחות היחסית', 'השלם (סך הכול)', 'החלק (השכיחות)') + lines(2)) +
   part('ב', f'{fr("2", "5")} מהילדים בחרו כדורגל. כמה ילדים זה? כמה אחוזים זה?', lines(2)) +
   part('ג', 'כל השאר בחרו שחייה. כמה אחוזים מהילדים בחרו שחייה?', lines(2)))))

# נושא 7
PAGES.append(('נושא 7', topic(7, TOPICS[6], '<b>חציון</b>: מסדרים מהקטן לגדול ולוקחים את האמצעי. כשיש מספר זוגי של נתונים: הממוצע של שני האמצעיים. <b>ממוצע</b>: מחברים את כל הנתונים ומחלקים במספר הנתונים.') +
 Q(2, 'הנקודות שנבו קלע ב־$7$ משחקי כדורסל: $12 , 8 , 15 , 10 , 8 , 20 , 11$',
   part('א', 'סדרו את הנתונים מהקטן לגדול.', lines(1)) +
   part('ב', 'מהו החציון?', lines(1)) +
   part('ג', 'מהו הממוצע?', lines(2)) +
   part('ד', 'נבו שיחק עוד משחק וקלע $14$ נקודות. מהו החציון עכשיו?', lines(2))) +
 Q(4, 'הממוצע של $5$ מספרים הוא $9$. ארבעה מהם הם $7 , 12 , 6 , 10$.',
   part('א', 'מהו המספר החמישי?', '<div class="hint">רמז: מה הסכום של כל $5$ המספרים?</div>'.replace('$5$', m('$5$')) + lines(2)) +
   part('ב', 'מוסיפים לחמשת המספרים עוד מספר: $9$. האם הממוצע משתנה? הסבירו.', lines(2)))))

# נושא 8
def graph_block(svg, xcap, ycap):
    return f'<div class="gr"><div class="yc">ציר {m("$y$")}: {ycap}</div>{svg}<div class="xc">ציר {m("$x$")}: {xcap}</div></div>'
PAGES.append(('נושא 8', topic(8, TOPICS[7], '<b>מ־$x$ ל־$y$</b>: מתחילים בציר $x$ (למטה), עולים עד הקו, ומשם הולכים שמאלה לציר $y$. '
                                  '<b>מ־$y$ ל־$x$</b>: מתחילים בציר $y$, הולכים ימינה עד הקו, ומשם יורדים לציר $x$.') +
 Q(2, 'ממלאים מים בבריכת ילדים. הגרף מתאר את כמות המים בבריכה לפי הזמן שעבר.',
   part('א', 'מה מייצגים המספרים שעל ציר $x$? ומה מייצגים המספרים שעל ציר $y$?', lines(1)) +
   part('ב', 'כמה ליטרים יש בבריכה אחרי $20$ דקות? ואחרי $50$ דקות?', lines(1)) +
   part('ג', 'אחרי כמה דקות יש בבריכה $240$ ליטר?', lines(1)),
   fig=graph_block(data_fig([(0, 0), (60, 360)], 6, 10, 360, 60, H=42), 'זמן (דקות)', 'מים (ליטר)')).replace('<!--F-->', '') +
 '<div class="pt"><b>ד.</b> השלימו את הטבלה לפי הגרף.</div><table class="fill tb8"><tr><th style="width:30%">זמן (דקות)</th>' + f'<td>{m("$0$")}</td><td></td><td>{m("$60$")}</td><td></td></tr><tr><th>מים (ליטר)</th><td></td><td>{m("$60$")}</td><td></td><td>{m("$180$")}</td></tr></table>'))
PAGES.append(('נושא 8', topic(8, TOPICS[7], 'קו עולה: הכמות גדלה. קו אופקי: הכמות לא משתנה. קו יורד: הכמות קטנה.') +
 Q(4, 'נועה יצאה מהבית לספרייה וחזרה הביתה. הגרף מתאר את המרחק שלה מהבית לפי הזמן.',
   part('א', 'באיזה מרחק מהבית הייתה נועה אחרי $10$ דקות?', lines(1)) +
   part('ב', 'כמה דקות שהתה נועה בספרייה? איך רואים את זה בגרף?', lines(1)) +
   part('ג', 'מתי הייתה נועה במרחק $400$ מטר מהבית? מצאו את כל הפעמים.', lines(1)) +
   part('ד', 'נבו אומר: "בין דקה $20$ לדקה $40$ נועה המשיכה ללכת". האם הוא צודק? נמקו.', lines(1)),
   fig=graph_block(data_fig([(0, 0), (20, 800), (40, 800), (60, 0)], 6, 10, 1000, 200, H=42), 'זמן (דקות)', 'מרחק מהבית (מטר)'))))

# נושא 9
circ_rule = ('<div class="cc"><div class="c1">' + circ_fig(False, True, True) + f'<div><b>מעגל</b> = הקו שמסביב (כמו טבעת).<br><b>היקף</b> המעגל: {m("$P=2·π·r$")}<br>יחידות אורך: ס״מ, מטר</div></div>'
             '<div class="c1">' + circ_fig(True, True, False) + f'<div><b>עיגול</b> = כל השטח שבפנים (כמו פיצה).<br><b>שטח</b> העיגול: {m("$S=π·r·r$")}<br>יחידות שטח: סמ״ר, מ״ר</div></div></div>'
             f'<div><b>רדיוס</b> {m("$r$")}: מהמרכז אל הקו. <b>קוטר</b> {m("$d=2·r$")}: מצד לצד דרך המרכז. {m("$π≈3.14$")}: ההיקף ארוך בערך פי {m("$3.14$")} מהקוטר.</div>')
PAGES.append(('נושא 9', f'<h2>נושא 9: {TOPICS[8]}</h2><div class="rule"><b>זוכרים: לא להתבלבל בין מעגל לעיגול!</b>{circ_rule}</div>' + why(9) +
 Q(2, 'הרדיוס הוא $5$ ס״מ. ($π=3.14$)',
   part('א', 'מה הקוטר?', lines(1)) +
   part('ב', 'מה היקף המעגל?', lines(2)) +
   part('ג', 'מה שטח העיגול?', lines(2)) +
   part('ד', 'חישוק שהקוטר שלו $80$ ס״מ מתגלגל על הרצפה סיבוב שלם אחד. כמה ס״מ הוא עובר?', '<div class="hint">רמז: בסיבוב אחד החישוק עובר בדיוק את ההיקף שלו. שימו לב: נתון קוטר.</div>' + lines(2)))))
PAGES.append(('נושא 9', topic(9, TOPICS[8], 'מעגל: <b>היקף</b> = הקו שמסביב (גדר, מסגרת, חבל). עיגול: <b>שטח</b> = כל מה שבפנים (כיסוי, צביעה, דשא). $P=2·π·r$ , $S=π·r·r$ , $π=3.14$') +
 Q(4, 'לבריכה עגולה יש קוטר של $8$ מטר. ($π=3.14$)',
   part('א', 'מה צריך לחשב: היקף או שטח? (1) גדר מסביב לבריכה. (2) כיסוי לכל הבריכה.', lines(1)) +
   part('ב', 'כמה מטרים של גדר צריך? כמה מ״ר של כיסוי צריך?', lines(3)) +
   part('ג', 'הרדיוס של עיגול גדל פי $2$. פי כמה גדל ההיקף? פי כמה גדל השטח? בדקו עם רדיוס $3$ ועם רדיוס $6$.', lines(3)))))

# ---------- דף התשובות ----------
ANS = [
 ('נושא 1: אחוזים', [
   ('1א', 'השלם $300$, חסר החלק ← כפל: $45%=0.45$ , $300·0.45=135$ מכוניות לבנות. לא לבנות: $100%−45%=55%$.'),
   ('1ב', 'משלמים $100%−15%=85%$: $160·0.85=136$ ₪.'),
   ('2א', 'השלם $25$, החלק $9$, חסר האחוז ← חילוק: $9:25=0.36=36%$'),
   ('2ב', 'המחיר החדש $96$ ₪ הוא $120%$ מהמחיר הקודם. חסר השלם ← חילוק: $96:1.20=80$ ₪. בדיקה: $80·1.20=96$ ✓')]),
 ('נושא 2: משוואות', [
   ('3א', '$6x−5+x=2x+20$<br>$7x−5=2x+20 | −2x$<br>$5x−5=20 | +5$<br>$5x=25 | :5$<br>$x=5$<br>בדיקה: $6·5−5+5=30$ , $2·5+20=30$ ✓'),
   ('3ב', '$4(x−2)=2x+6$<br>$4x−8=2x+6 | −2x$<br>$2x−8=6 | +8$<br>$2x=14 | :2$<br>$x=7$<br>בדיקה: $4·(7−2)=20$ , $2·7+6=20$ ✓'),
   ('4א', 'לא: אגף שמאל $2·16=32$ , אגף ימין $11+16=27$.'),
   ('4ב', 'בשורה $2$: נבו כפל ב־$2$ רק את $x$, ולא את $5$. צריך: $2x+10$.'),
   ('4ג', '$2x+10=x+16 | −x$<br>$x+10=16 | −10$<br>$x=6$<br>בדיקה: $2·(6+5)=22$ , $6+16=22$ ✓')]),
 ('נושא 3: זוויות', [
   ('5', '$∢2=65°$: זוויות מתאימות בין ישרים מקבילים שוות. $∢3=115°$: צמודה ל־$∢2$, וזוויות צמודות ביחד $180°$. $∢4=65°$: קודקודית ל־$∢1$ (או: מתחלפת ל־$∢2$ בין מקבילים).'),
   ('6', 'א. מתאימות בין מקבילים שוות: $3x−10=x+50$ ← $2x=60$ ← $x=30$. ב. $3·30−10=80°$ , $30+50=80°$. ג. $180°−80°=100°$: זוויות צמודות.')]),
 ('נושא 4: יחס', [
   ('7', 'א. $4+3=7$ חלקים, חלק אחד $35:7=5$. ורדים $4·5=20$ , חמניות $3·5=15$. ב. ' + fr('4', '7') + ' מהפרחים.'),
   ('8', 'א. ההפרש $5−2=3$ חלקים $=12$ עוגיות, חלק אחד $12:3=4$. שוקולד $5·4=20$ , וניל $2·4=8$. ב. $20+8=28$ עוגיות.')]),
 ('נושא 5: צירים, פיתגורס ושטח', [
   ('9', 'א. $AB=3−(−2)=5$ , $AC=6−(−6)=12$. ב. $5·12:2=30$ יחידות שטח. ג. $5²+12²=25+144=169$ , $BC=√169=13$.'),
   ('10', 'א. $AB=2−(−2)=4$. השטח $4·AC:2=6$ , לכן $AC=3$. ב. $C(−2,2)$. ג. $4²+3²=16+9=25$ , $BC=√25=5$.')]),
 ('נושא 6: שכיחות', [
   ('11', 'א. השכיחויות לפי הסדר: $2 , 4 , 2 , 1 , 1$. בדיקה: $2+4+2+1+1=10$ ✓ ב. השכיח: $1$ חיית מחמד (מופיע $4$ פעמים). ג. חסר האחוז ← חילוק: $2:10=0.2=20%$'),
   ('12', 'א. חסר החלק ← כפל: $40·0.35=14$ ילדים. ב. $40:5·2=16$ ילדים, $16:40=0.4=40%$. ג. $100%−35%−40%=25%$ ($10$ ילדים).')]),
 ('נושא 7: חציון וממוצע', [
   ('13', 'א. $8 , 8 , 10 , 11 , 12 , 15 , 20$. ב. החציון $11$. ג. $84:7=12$. ד. $8 , 8 , 10 , 11 , 12 , 14 , 15 , 20$: החציון $(11+12):2=11.5$.'),
   ('14', 'א. הסכום $5·9=45$. $7+12+6+10=35$ , המספר החמישי $45−35=10$. ב. לא משתנה: $54:6=9$ , כי המספר שהוספנו שווה לממוצע.')]),
 ('נושא 8: קריאת גרף', [
   ('15', 'א. ציר $x$: זמן בדקות. ציר $y$: כמות המים בליטרים. ב. $120$ ליטר , $300$ ליטר. ג. $40$ דקות. ד. $0$ דקות: $0$ ליטר · $10$ דקות: $60$ ליטר · $60$ דקות: $360$ ליטר · $30$ דקות: $180$ ליטר.'),
   ('16', 'א. $400$ מטר. ב. $20$ דקות: הקו אופקי מדקה $20$ עד דקה $40$. ג. אחרי $10$ דקות (בדרך הלוך) ואחרי $50$ דקות (בדרך חזור). ד. לא. המרחק מהבית נשאר $800$ מטר, כי היא הייתה בספרייה.')]),
 ('נושא 9: מעגל ועיגול', [
   ('17', 'א. $d=2·5=10$ ס״מ. ב. $P=2·3.14·5=31.4$ ס״מ. ג. $S=3.14·5·5=78.5$ סמ״ר. ד. סיבוב אחד = היקף: $r=80:2=40$ , $2·3.14·40=251.2$ ס״מ.'),
   ('18', 'א. (1) גדר: היקף. (2) כיסוי: שטח. ב. $r=8:2=4$. גדר: $2·3.14·4=25.12$ מטר. כיסוי: $3.14·4·4=50.24$ מ״ר. ג. ההיקף גדל פי $2$ ($18.84$ ← $37.68$), השטח גדל פי $4$ ($28.26$ ← $113.04$).')]),
]
ak = ('<h1>תשובות לבדיקה עצמית</h1><div class="sub">פותרים קודם לבד, ורק אחר כך בודקים. אם טעיתם, חוזרים לשאלה ומנסים שוב.</div><div class="ak">'
      + ''.join(f'<section><h3>{t}</h3>' + ''.join(f'<div class="a"><b>שאלה {n}</b><span>{m(x)}</span></div>' for n, x in rows) + '</section>' for t, rows in ANS)
      + '</div>')
PAGES.append(('תשובות', ak))
assert QN[0] == 18, QN[0]

# ---------- עיצוב: CSS של build_kit + תוספות ----------
EXTRA = r"""
.pg{position:relative;padding:8mm 13mm 13mm;display:block}
.pg .body{display:block}
.pg .ft{position:absolute;left:13mm;right:13mm;bottom:5mm;margin:0}
h2{font-size:15pt;margin:2mm 0 1.5mm}
.rule{font-size:11.5pt;line-height:1.5;margin-bottom:2mm}
.q{border-top:.35mm solid #111;padding:2mm 0 1mm;margin-top:2mm}
.qh{font-size:12pt}.qh .must{font-size:10pt}
.qt{font-size:13pt;line-height:1.5;margin:1.2mm 0 .8mm;font-weight:600}
.pt{font-size:12.5pt;line-height:1.5;margin:2.2mm 0 .6mm}.pt b{font-weight:800;margin-left:1mm}
.wl{min-height:0;background:none;margin:0 0 1mm}
.wl .ln{display:block;height:8.4mm;border-bottom:.3mm solid #888}
.hint{font-size:11pt;margin:.5mm 0 1mm;font-style:normal}
table.fill{width:100%;border-collapse:collapse;margin:1.5mm 0 1mm;font-size:11pt;table-layout:fixed}
table.fill th,table.fill td{border:.4mm solid #111;padding:1.2mm 2mm;text-align:center}
table.fill th{font-weight:800;background:#eee;-webkit-print-color-adjust:exact;print-color-adjust:exact}
table.fill td{height:11mm}
table.tn td{height:12mm;text-align:right;font-size:12pt}
table.sv td{height:9.5mm}
*{-webkit-print-color-adjust:exact;print-color-adjust:exact}
table th.w{background:#cfe3fb!important;color:#0b3d78}table th.p{background:#ffdfb8!important;color:#7a3d00}table th.c{background:#cdeed6!important;color:#0d5a2a}
.tw{color:#0b56ad}.tp{color:#b35900}.tc{color:#137a3a}
.rule{background:#fff8e1;border-color:#c98a00!important}.why{background:#e9f7ee;border:.5mm solid #1d8a4a;border-radius:1mm;padding:1mm 3mm;font-size:11.5pt;line-height:1.45;margin:0 0 1.5mm}.why b{color:#137a3a}
h2{color:#0b3d78}.we{border-color:#0b56ad!important}
table.tb8 td{height:9mm;font-size:12pt}
table.ftab td{height:11mm;font-size:12.5pt}
table.pt4 td{height:7mm}
.miss{font-size:11pt;margin-bottom:1mm}
.qf{display:flex;gap:5mm;align-items:flex-start}.qm{flex:1;min-width:0}.qd{flex:none}
.two{display:flex;gap:5mm}.two>div{flex:1;min-width:0}
.fr{display:inline-block;vertical-align:middle;text-align:center;line-height:1.1;margin:0 .6mm}
.fr>span{display:block;padding:0 .8mm}.fr>span:first-child{border-bottom:.3mm solid #111}
.cx{text-decoration:line-through;text-decoration-thickness:.35mm}
.we{border:.6mm solid #111;padding:2mm 3.5mm;margin:1mm 0 2mm}
.we h3{margin:0 0 1.5mm;font-size:12.5pt}
table.wt{border-collapse:collapse;width:100%;font-size:12pt}
table.wt th,table.wt td{padding:1mm 2.5mm;text-align:right;border-bottom:.25mm solid #999}
table.wt td:first-child,table.wt th:first-child{border-left:.6mm solid #111;width:46%}
table.wt td:last-child{text-align:left;direction:ltr}
.chk{font-size:11.5pt;margin-top:1.5mm}
.nabo{border:.35mm dashed #111;padding:1.5mm 4mm;margin:1mm 0 1mm;display:inline-block;direction:ltr;text-align:left;font-size:13pt;line-height:1.6}
.gr{text-align:center;font-size:10.5pt}.gr .yc{text-align:left;direction:rtl}.gr .xc{margin-top:-1mm}
.cc{display:flex;gap:6mm;margin:1.5mm 0}.c1{flex:1;display:flex;gap:3mm;align-items:center;border:.3mm solid #111;padding:1.5mm 2mm}
.box{border:.5mm solid #111;padding:2mm 4mm;margin-top:2.5mm}.box h3{margin:0 0 2mm;font-size:13pt}
.how div{font-size:12pt;line-height:1.6}
.big{border-width:.9mm}.big .lead{font-size:12pt;line-height:1.4;margin-bottom:1.5mm}
table.key{width:100%;border-collapse:collapse;font-size:11.5pt;margin:1.5mm 0 2.5mm}
table.key th,table.key td{border:.4mm solid #111;padding:1.6mm 2mm;text-align:center}
table.key th{background:#eee;font-weight:800;-webkit-print-color-adjust:exact;print-color-adjust:exact}
table.key.rec td{text-align:right}
table.key tr.ex td{font-size:12pt}
.pm{font-size:12pt;line-height:1.45}
.tl{columns:2;column-gap:8mm;font-size:11.5pt;line-height:1.45}
.cb{display:inline-block;width:4mm;height:4mm;border:.35mm solid #111;vertical-align:-.6mm;margin-left:1mm}
.ak{columns:2;column-gap:7mm}
.ak section{break-inside:avoid;border:.3mm solid #999;padding:1.2mm 2.3mm;margin:0 0 2mm}
.ak h3{font-size:11.5pt;margin:0 0 1mm;text-decoration:underline}
.ak .a{font-size:9.3pt;line-height:1.33;margin-bottom:.7mm}.ak .a b{margin-left:1.5mm;white-space:nowrap}
.ak .m{white-space:normal}
.m{white-space:nowrap}
svg.dg{display:block}
@media screen{.pg{min-height:297mm}}
@media print{.pg{height:297mm;overflow:hidden}}
"""
PDF_CSS = '.bar{display:none}body{background:#fff}.pg{margin:0;box-shadow:none;break-after:page;page-break-after:always}'

def rh(label):
    return f'<div class="rh"><span>מתמטיקה ח׳ א2 · דפי חזרה למבחן 29.12.2026 · {label}</span><img src="{K.LOGO}" alt="שחקים"></div>'

EXPIRE = re.search(r'<script id="roni-expire">.*?</script>', open(os.path.join(SRC, 'apps.html'), encoding='utf-8').read(), re.S).group(0)

def build(fill=None):
    tot = len(PAGES)
    html = ''
    for i, (lab, inner) in enumerate(PAGES):
        if fill:
            k = inner.count('<!--F-->')
            if k:
                n = fill[i]; per = [n // k + (1 if j < n % k else 0) for j in range(k)]
                parts = inner.split('<!--F-->')
                inner = ''.join(pp + (lines(per[j]) if j < k and per[j] else '') for j, pp in enumerate(parts))
        html += f'<section class="pg">{rh(lab)}<div class="body">{inner}</div>{K.ft(i + 1, tot)}</section>'
    title = 'דפי חזרה למבחן · ח׳ א2 · 29.12.2026'
    bar = (f'<div class="bar"><b>{title}</b><button onclick="print()">🖨️ הדפסה</button>'
           f'<a href="review.pdf" download>⬇️ קובץ PDF</a><a href="apps.html">⬅ לאפליקציות</a></div>')
    return (f'<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>{title}</title>{EXPIRE}<style>{K.font_face()}{K.CSS + EXTRA}</style></head><body>{bar}{html}{K.FIT}</body></html>')

def heights(doc):
    """גובה התוכן של כל דף (מ״מ), בעמוד ארוך בלי גובה קבוע."""
    from weasyprint import HTML, CSS
    d = HTML(string=doc.replace('@page{size:A4;margin:0}', '@page{size:210mm 6000mm;margin:0}'), base_url=OUT).render(stylesheets=[CSS(string=PDF_CSS + '@page{size:210mm 6000mm;margin:0}.pg{height:auto!important;min-height:0!important;overflow:visible!important;break-after:auto!important;page-break-after:auto!important}.pg .ft{display:none}')])
    out = []
    def walk(b):
        if getattr(b, 'element_tag', None) == 'section': out.append(b.margin_height() * 25.4 / 96); return
        for c in getattr(b, 'children', None) or []: walk(c)
    for pg in d.pages: walk(pg._page_box)
    return [round(h, 1) for h in out]

LIM = 297 - 7   # מקום ל־7 מ״מ ביטחון (הדפסה מכרום שונה מעט)
if __name__ == '__main__':
    from weasyprint import HTML, CSS
    os.makedirs(OUT, exist_ok=True)
    h0 = heights(build())
    fill = [max(0, int((LIM - h) // 9.3)) for h in h0]
    doc = build(fill)
    h1 = heights(doc)
    hp = os.path.join(OUT, 'review.html'); open(hp, 'w', encoding='utf-8').write(doc)
    final = HTML(string=doc, base_url=OUT).render(stylesheets=[CSS(string=PDF_CSS + '@page{size:A4;margin:0}')])
    final.write_pdf(os.path.join(OUT, 'review.pdf'))
    txt = re.sub(r'<style>.*?</style>|<script.*?</script>', '', doc, flags=re.S)
    plain = re.sub(r'<[^>]+>', ' ', txt)
    bad = [b for b in ('×', '÷', '*', 'לא אומת', 'בר אילן', '$') if b in plain]
    hy = re.findall(r'\d-\d|\s-\d', plain)
    EXB = ['200 דקות', '800 דקות', '1000 דקות', 'חשבון', 'שיפוע', 'משוואת', 'עפרונות', 'כדורים', '3x+17', '2x+21', '125°', '110°', '55°', '70°', '3:5', '2:5', '180 ₪', '250 ₪', 'נעליים', 'מעיל', 'עפרונות', 'טלפון', 'אופניים', 'גלגל', 'בוחן', '(−4,−3)', '(−4,3)', '(4,−3)', '5x−3+2x', '2(x−3)=x+5', '5x−4+2x', '3(x−2)=2x+5', 'רדיוס 10', 'רדיוס 20', 'קוטר של 60', 'קוטר של 50', '30 תלמידים', '20 תלמידים']
    flat = re.sub(r'[\s\u200e\u202a\u202c]', '', plain)
    copies = [b for b in EXB if b.replace(' ', '') in flat]
    print(json.dumps({'exam_copies': copies, 'sections': len(PAGES), 'pdf_pages': len(final.pages), 'h_before': h0, 'fill_lines': fill, 'h_after': h1,
                      'over': [i + 1 for i, h in enumerate(h1) if h > 297], 'questions': QN[0], 'checks': len(CHK), 'bad': bad, 'hyphen_minus': hy[:5]}, ensure_ascii=False))
