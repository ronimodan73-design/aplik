# -*- coding: utf-8 -*-
"""משימות לכיתה ולבית בסגנון כנות: 10 בכיתה + 10 בבית, 4 רמות, חובה, תשובות, נספח למורה.
הרצה:  python3 build_kit.py <content_module> <lesson_n> <out_dir>
יוצר: <out_dir>/L<n>.html (דף לתלמיד, נפתח בטלפון), L<n>.pdf, L<n>_teacher.pdf
"""
import re, sys, os, base64, importlib, asyncio, json
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

FONT = '/usr/share/fonts/truetype/google-fonts/ofl/opensans/OpenSans[wdth,wght].ttf'
LOGO = 'data:image/png;base64,' + base64.b64encode(open(os.path.join(HERE, 'logo_s.png'), 'rb').read()).decode()
LV = {1: ('★', 'ידע'), 2: ('★★', 'יישום'), 3: ('★★★', 'הבנה ונימוק'), 4: ('★★★★', 'חשיבה')}
LINES = {1: 1, 2: 2, 3: 3, 4: 3}
HEB = list('אבגדהוזחטי') + ['יא', 'יב', 'יג', 'יד', 'טו', 'טז']

def font_face(embed=True):
    if embed:
        b = base64.b64encode(open(FONT, 'rb').read()).decode()
        src = f"url(data:font/ttf;base64,{b}) format('truetype')"
    else:
        src = f"url(file://{FONT}) format('truetype')"
    return f"@font-face{{font-family:'OS';src:{src};font-weight:300 800;font-stretch:75% 100%}}"

def m(t):
    def rep(mm):
        s = mm.group(1)
        s = re.sub(r'(?<![A-Za-z])([abxyn])(?![A-Za-z])', r'<i>\1</i>', s)
        return f'<span class="m">{s}</span>'
    return re.sub(r'\$(.+?)\$', rep, t)

CSS = r"""
*{box-sizing:border-box}
html,body{margin:0}
body{font-family:'OS','Open Sans',Arial,sans-serif;color:#111;direction:rtl;font-size:12pt;line-height:1.4;background:#e9edf1}
.m{direction:ltr;unicode-bidi:isolate;display:inline-block;white-space:nowrap}
.m i{font-family:'Times New Roman',serif;font-style:italic;font-size:1.08em}
.pg{width:210mm;height:297mm;margin:0 auto 6mm;background:#fff;padding:8mm 12mm 6mm;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 1px 8px rgba(0,0,0,.15)}
.pg .body{flex:1;display:flex;flex-direction:column;min-height:0}
.pg .q{flex:var(--g,0) 0 auto;display:flex;flex-direction:column}
.pg .wl{flex:1 1 auto}
#meas{width:210mm;padding:0 12mm;position:absolute;visibility:hidden}
.rh{display:flex;align-items:center;justify-content:space-between;border-bottom:1.2mm solid #111;padding:5mm 0 1.5mm;font-size:10pt;font-weight:600}
.rh img{height:10mm}
h1{font-size:16.5pt;font-weight:800;text-decoration:underline;text-underline-offset:1.6mm;margin:3mm 0 .5mm;line-height:1.25}
.sub{font-size:11pt;font-weight:600;margin-bottom:2.5mm}
.who{display:flex;gap:3mm;align-items:flex-end;font-size:12.5pt;font-weight:700;margin:2mm 0 2mm}
.who u{flex:0 0 85mm;border-bottom:.35mm solid #111;height:7mm;text-decoration:none}
table.meta{width:100%;border-collapse:collapse;margin-bottom:3mm;font-size:11pt}
table.meta th,table.meta td{border:.35mm solid #111;padding:1.5mm 2mm;text-align:right}
table.meta th{font-weight:700}
table.meta td{height:8mm}
.rule{border:.5mm solid #111;padding:2mm 3.5mm;margin:0 0 1.5mm;font-weight:600}
.rule b{font-weight:800}
.kid{font-size:9.6pt;line-height:1.3}.kid td,.kid th{padding:.35mm 1.6mm}.kid th{white-space:nowrap}
.book{margin:1mm 0 1.5mm}.book table.meta{margin:1mm 0 0}.book b{font-weight:800}
.lvkey{font-size:9.5pt;font-weight:400;margin-top:1mm}
.lvkey span{border:.3mm solid #111;border-radius:1.5mm;padding:0 1.5mm;margin-left:1.5mm;white-space:nowrap}
h2{font-size:14pt;font-weight:800;text-decoration:underline;text-underline-offset:1.4mm;margin:2.5mm 0 1mm}
h2 small{font-weight:600;font-size:10.5pt;text-decoration:none;display:inline-block;margin-right:3mm}
.q{break-inside:avoid;padding:1.1mm 0 .4mm;border-top:.25mm solid #bbb}
.qh{display:flex;align-items:baseline;gap:2mm;flex-wrap:wrap}
.qh .n{font-weight:800;text-decoration:underline}
.qh .lv{font-size:9.5pt;font-weight:700;border:.3mm solid #111;border-radius:1.5mm;padding:0 1.5mm;white-space:nowrap}
.qh .must{font-size:9.5pt;font-weight:800;background:#111;color:#fff;padding:0 2mm;border-radius:1mm;white-space:nowrap;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.qt{margin-top:.8mm}
.parts{display:grid;grid-template-columns:repeat(var(--c,2),1fr);gap:1.5mm 4mm;margin-top:1.2mm}
.parts div{padding:1mm 0;min-height:8.5mm;display:flex;align-items:flex-start;gap:2mm}
.parts div b{flex:none}
.parts.tall div{min-height:17mm;background:repeating-linear-gradient(to bottom,transparent 0,transparent calc(8mm - .3mm),#888 calc(8mm - .3mm),#888 8mm);background-position:0 1mm}
.wl{min-height:calc(var(--n,1)*8mm);background:repeating-linear-gradient(to bottom,transparent 0,transparent calc(8mm - .3mm),#888 calc(8mm - .3mm),#888 8mm)}.wl div{display:none}

.cols .a{font-size:9.2pt;line-height:1.25;padding:.2mm 0;border-bottom:.2mm dotted #999;break-inside:avoid}
.cols .a b{margin-left:1.5mm}
.cols{columns:2;column-gap:8mm}
.cols h3{font-size:12pt;margin:1mm 0 1mm;text-decoration:underline}
.box{border:.6mm solid #111;padding:2mm 4mm;margin-top:2mm;break-inside:avoid}
.box h3{margin:0 0 2mm;font-size:12.5pt}
.anssep{border-top:.8mm solid #111;margin-top:2mm;padding-top:1mm}
.draft{flex:1 1 0;min-height:0;overflow:hidden;display:flex;flex-direction:column;margin-top:3mm;border:.3mm solid #111;padding:1.5mm 3mm}.draft .wl{flex:1}
.pg .body>.draft:only-child{flex:1}
.ft{font-size:9pt;font-weight:600;display:flex;justify-content:space-between;padding-top:1.5mm;border-top:.3mm solid #999;margin-top:2mm}
.bar{position:sticky;top:0;z-index:5;background:#111;color:#fff;padding:8px 10px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-family:Arial}
.bar b{margin-left:auto}
.bar a,.bar button{font:700 15px Arial;background:#ffc928;color:#111;border:0;border-radius:10px;padding:8px 12px;text-decoration:none;cursor:pointer}
@page{size:A4;margin:0}
@media print{body{background:#fff}.bar{display:none}.pg{margin:0;box-shadow:none;break-after:page}}

"""

def question(i, qq):
    star, name = LV[qq['lv']]
    must = '<span class="must">חובה</span>' if qq['must'] else ''
    parts = ''
    if qq['parts']:
        cols = len(qq['parts']) if len(qq['parts']) >= 5 and all(len(p) < 18 for p in qq['parts']) else 4 if len(qq['parts']) == 4 and all(len(p) < 26 for p in qq['parts']) else (3 if len(qq['parts']) == 3 and all(len(p) < 40 for p in qq['parts']) else (1 if any(len(p) > 60 for p in qq['parts']) else 2))
        qq = dict(qq, parts=[(p[:-1] + ' ___$' if p.endswith('=$') else p) for p in qq['parts']])
        parts = f'<div class="parts" style="--c:{cols}">' + ''.join(f'<div><b>{HEB[k]}.</b><span>{m(p)}</span></div>' for k, p in enumerate(qq['parts'])) + '</div>'
    n = qq['lines'] if qq.get('lines') is not None else (0 if qq['parts'] else LINES[qq['lv']])
    if qq['parts'] and qq['lv'] >= 3 and not qq.get('lines'):
        parts = parts.replace('<div class="parts"', '<div class="parts tall"', 1)
    wl = f'<div class="wl" style="--n:{n}"></div>' if n else ''
    return (f'<div class="q"><div class="qh"><span class="n">משימה {i}</span><span class="lv">{star} {name}</span>{must}</div>'
            + (f'<div style="display:flex;gap:4mm;align-items:flex-start"><div style="flex:1"><div class="qt">{m(qq["t"])}</div>{parts}{wl}</div>{qq["fig"]}</div></div>' if qq.get('fig') else f'<div class="qt">{m(qq["t"])}</div>{parts}{wl}</div>'))

def blocks(L):
    """list of (kind, html). kind: head | h2 | q | ans"""
    head = (f'<h1>{L.get("tag") or "שיעור " + str(L["n"])}: {L["title"]}</h1>'
            f'<div class="sub">משימות לכיתה ולבית · ספר משבצת {L.get("grade","ז׳")}, עמ׳ {m("$"+L["pages"]+"$")} · {L["week"]}</div>'
            + (f'<table class="meta"><tr><th style="width:12%">שם</th><td style="width:30%"></td><th style="width:12%">תאריך הגשה</th><td style="width:12%"></td><th style="width:14%">כמה זמן לקח לי</th><td></td></tr></table>' if L.get('kid') else
               f'<table class="meta"><tr><th style="width:34%">שם התלמיד/ה</th><th style="width:20%">תאריך הגשה</th><th style="width:20%">כמה זמן לקח לי</th><th>הערות</th></tr><tr><td></td><td></td><td></td><td></td></tr></table>')
            + ((f'<table class="meta kid"><tr><th style="width:13%">נושא</th><td>{m(L["kid"]["topic"])}</td><th style="width:10%">עמודים</th><td style="width:16%">{m("$"+L["pages"]+"$")}</td></tr>'
               f'<tr><th>מטרה</th><td colspan="3">{m(L["kid"]["goal"])}</td></tr>'
               f'<tr><th>רעיון מתמטי</th><td colspan="3">{m(L["rule"])}</td></tr>'
               f'<tr><th>בכיתה</th><td colspan="3">{m(L["kid"]["cls"])}</td></tr>'
               f'<tr><th>בבית</th><td colspan="3">{m(L["kid"]["home"])}</td></tr>'
               + (f'<tr><th>איך מנמקים</th><td colspan="3">{m(L["kid"]["reason"])}</td></tr>' if L["kid"].get("reason") else '')
               + (f'<tr><th>שיעור כפול</th><td colspan="3">{m(L["kid"]["double"])}</td></tr>' if L["kid"].get("double") else '') + '</table><div class="lvkey">רמות: ') if L.get('kid') else
               f'<div class="rule"><b>זוכרים:</b> {m(L["rule"])}<div class="lvkey">רמות: ') + ''.join(f'<span>{s} {n}</span>' for s, n in LV.values()) +
            ' · <b>חובה</b> = משימות כמו במודל. עושים אותן קודם.</div>' + ('' if L.get('kid') else '</div>'))
    bk = L.get('book', {})
    def book(part, label):
        rows = bk.get(part)
        if not rows or L.get('kid'): return []
        tr = ''.join(f'<tr><td>{m("$"+str(p)+"$")}</td><td>{m("$"+str(e)+"$")}</td><td>{m(s)}</td></tr>' for p, e, s in rows)
        return [('book', f'<div class="book"><b>{label}</b><table class="meta"><tr><th style="width:16%">עמוד</th><th style="width:16%">תרגיל</th><th>סעיפים</th></tr>{tr}</table></div>')]
    out = [('head', head), ('h2', f'<h2 id="class">בכיתה <small>קודם התרגילים מהספר (בראש הדף), ואחריהם משימות 1–{len(L["cls"])}</small></h2>' if bk.get('cls') else f'<h2 id="class">בכיתה <small>משימות 1–{len(L["cls"])} · מתחילים במשימות החובה</small></h2>')]
    out += book('cls', f'לב השיעור – פותרים בכיתה מתוך ספר משבצת {L.get("grade","ז׳")}:')
    if L.get('core'):
        C = L['core']
        qh = question(0, dict(lv=1, t=C['t'], a='', must=False, parts=C['parts'], lines=C.get('lines'), fig=C.get('fig')))
        if not C.get('fig') or C.get('cols'): qh = re.sub(r'class="parts( tall)?" style="--c:\d+"', 'class="parts" style="--c:%d"' % (C['cols'] if isinstance(C.get('cols'), int) and not isinstance(C.get('cols'), bool) else 4), qh)
        for lt in C.get('letters', []):  # book letters (e.g. א, ה, ז) instead of א, ב, ג
            qh = re.sub(r'<b>[א-ת]{1,2}\.</b>(?=<span)', f'<b>{lt}{"" if lt.endswith(")") else "#"}</b>', qh, count=1)  # "(א)" בלי נקודה
        qh = qh.replace('#</b>', '.</b>')
        qh = re.sub(r'<div class="qh">.*?</div>', f'<div class="qh"><span class="n">לב השיעור</span><span class="lv">ספר משבצת {L.get("grade","ז׳")} · עמ׳ {C["page"]} · {("תרגיל " if str(C["ex"])[:1].isdigit() else "") + str(C["ex"])}</span></div>', qh, count=1, flags=re.S)
        out += [('q', qh)]
    out += [('q', question(i + 1, q)) for i, q in enumerate(L['cls'])]
    if L.get('lit'):  # משימת אוריינות קצרה מהחיים (נוספת על 10 המשימות, לא חובה)
        lq = question(0, dict(lv=1, t=L['lit']['t'], a='', must=False, parts=[], lines=L['lit'].get('lines', 2), fig=L['lit'].get('fig')))
        out += [('q', re.sub(r'<div class="qh">.*?</div>', '<div class="qh"><span class="n">משימת אוריינות</span><span class="lv">📖 קוראים, מתרגמים לתרגיל ופותרים</span></div>', lq, count=1, flags=re.S))]
    H0 = len(L['cls'])
    out += [('h2', f'<h2 id="home">בבית <small>משימות {H0+1}–{H0+len(L["home"])} · מתחילים במשימות החובה</small></h2>')]
    out += book('home', 'מהספר לבית:')
    out += [('q', question(H0 + i + 1, q)) for i, q in enumerate(L['home'])]
    return out

def answers(L):
    def akey(lst, nm, off=0):
        pre = (f'<div class="a"><b>לב השיעור&nbsp;&nbsp;</b><span>{m(L["core"]["a"] if "$" in L["core"]["a"] else "$" + L["core"]["a"] + "$")}</span></div>' if nm == 'בכיתה' and L.get('core') else '')
        lit = (f'<div class="a"><b>משימת אוריינות&nbsp;&nbsp;</b><span>{m(L["lit"]["a"])}</span></div>' if nm == 'בכיתה' and L.get('lit') else '')
        return f'<h3>{nm}</h3>' + pre + lit + ''.join(f'<div class="a"><b>משימה {off+i+1}&nbsp;&nbsp;</b><span>{m(q["a"] if ("$" in q["a"] or re.search("[א-ת]", q["a"])) else "$" + q["a"] + "$")}</span></div>' for i, q in enumerate(lst))
    return (f'<h1>תשובות לבדיקה עצמית</h1><div class="sub">פותרים קודם לבד, ורק אחר כך בודקים. במשימות "רשמו" יש עוד תשובות נכונות.</div>'
            f'<div class="cols">{akey(L["cls"], "בכיתה")}{akey(L["home"], "בבית", len(L["cls"]))}</div>'
            f'<div class="box"><h3>רגע לפני הגשה</h3>כמה למדתי והתאמנתי (1–10): ____ &nbsp;&nbsp; כמה אני מרגיש/ה שהבנתי (1–10): ____<br>חשוב לי לומר למורה: ________________________________________________</div>')

def teacher(L):
    rows = ''
    for part, lst, off in (('בכיתה', L['cls'], 0), ('בבית', L['home'], len(L['cls']))):
        for i, q in enumerate(lst):
            star, name = LV[q['lv']]
            ans = q["a"] if "$" in q["a"] else "$" + q["a"] + "$"
            rows += f'<tr><td>{part} {off+i+1}</td><td>{star} {name}</td><td>{"חובה" if q["must"] else "רשות"}</td><td>{m(ans)}</td></tr>'
        if part == 'בכיתה' and L.get('lit'):
            rows += f'<tr><td>בכיתה · אוריינות</td><td>📖 אוריינות</td><td>רשות</td><td>{m(L["lit"]["a"])}</td></tr>'
    why = ''.join(f'<li><b>{a}:</b> {m(b)}</li>' for a, b in L['why'])
    ex = ''.join(f'<li>{LV[k+1][0]} {LV[k+1][1]}: {m(e)}</li>' for k, e in enumerate(L['examples']))
    return (f'<h1>נספח למורה · {L.get("tag") or "שיעור " + str(L["n"])}: {L["title"]}</h1>'
            f'<div class="sub">מטרה: {m(L["goal"])}</div>'
            f'<h2>למה נבחרו המשימות</h2><ul>{why}</ul>'
            f'<h2>4 דוגמאות פתורות למצגת</h2><ul>{ex}</ul>'
            f'<h2>טבלת המשימות</h2><table class="meta" style="font-size:9.5pt"><tr><th style="width:13%">משימה</th><th style="width:20%">רמה</th><th style="width:10%">חובה</th><th>תשובה</th></tr>{rows}</table>')

def doc(inner, title, bar=''):
    return (f'<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>{title}</title><style>{font_face()}{CSS}</style></head><body>{bar}{inner}{FIT}</body></html>')

FIT = """<script>(function(){function f(){var z=Math.min(1,(innerWidth-8)/(210*96/25.4));document.querySelectorAll('.pg').forEach(function(e){e.style.zoom=z})}
addEventListener('load',f);addEventListener('resize',f);addEventListener('beforeprint',function(){document.querySelectorAll('.pg').forEach(function(e){e.style.zoom=1})});addEventListener('afterprint',f)})();</script>"""

def rh(L, label):
    return f'<div class="rh"><span>מתמטיקה {L.get("grade","ז׳")} · {L["month"]} · {L.get("tag") or "שיעור " + str(L["n"])}{label}</span><img src="{LOGO}" alt="שחקים"></div>'

def ft(pn, tot):
    return f'<div class="ft"><span>ערכה: רוני מודן · שחקים</span><span>עמוד {pn} מתוך {tot}</span></div>'

def page_html(L, items, pn, tot, label=''):
    return f'<section class="pg">{rh(L, label)}<div class="body">{"".join(items)}</div>{ft(pn, tot)}</section>'

async def to_pdf(html_path, pdf_path):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page()
        await pg.goto('file://' + html_path); await pg.wait_for_timeout(600)
        await pg.pdf(path=pdf_path, prefer_css_page_size=True, print_background=True)
        await b.close()

async def measure(html_blocks):
    from playwright.async_api import async_playwright
    probe = doc('<div id="meas">' + ''.join(f'<div class="blk">{h}</div>' for h in html_blocks) + '</div>', 'm')
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(); await pg.set_content(probe); await pg.wait_for_timeout(400)
        hs = await pg.evaluate("[...document.querySelectorAll('.blk')].map(e=>e.getBoundingClientRect().height)")
        await b.close()
    return hs

def paginate(L):
    bl = blocks(L)
    hs = asyncio.run(measure([h for _, h in bl] + [answers(L)]))
    ah = hs.pop()
    MM = 96 / 25.4
    avail = (297 - 8 - 6) * MM - 16 * MM - 9 * MM - (2.5 + L.get('pad', 0)) * MM   # page minus padding, running header, footer, and a 2.5mm safety margin (block margins are not measured)
    pages, cur, used = [], [], 0
    for (k, h), hh in zip(bl, hs):
        need = hh
        if k == 'h2':  # keep heading with next question
            nxt = hs[bl.index((k, h)) + 1]
            need = hh + nxt
        if cur and used + need > avail:
            pages.append(cur); cur, used = [], 0
        cur.append((k, h)); used += hh
    pages.append(cur)
    last = sum(hs[bl.index(b)] for b in pages[-1])
    merge = last + ah + 6 * MM <= avail
    global FREE; FREE = avail - last - ah
    return pages, merge

def build(mod, n, out):
    C = importlib.import_module(mod)
    L = [x for x in C.LESSONS if x['n'] == n][0]
    errs = []
    for part in ('cls', 'home'):
        lst = L[part]
        lv = [q['lv'] for q in lst]
        if len(lst) != 10: errs.append(f'{part}: {len(lst)} משימות')
        if [lv.count(k) for k in (1, 2, 3, 4)] != [3, 3, 2, 2]: errs.append(f'{part}: חלוקת רמות {lv}')
        mu = [q['lv'] for q in lst if q['must']]
        if [mu.count(k) for k in (1, 2, 3, 4)] != [2, 2, 1, 1]: errs.append(f'{part}: חובה {mu}')
        if lv != sorted(lv): errs.append(f'{part}: לא מהקל לקשה')
    os.makedirs(out, exist_ok=True)
    pages, merge = paginate(L)
    tot = len(pages) + (0 if merge else 1)
    html = ''
    for i, pgb in enumerate(pages):
        items = []
        for k, h in pgb:
            if k == 'q' and not (merge and i == len(pages) - 1):  # let writing lines grow to fill the page
                h = h.replace('<div class="q">', '<div class="q" style="--g:1">', 1)
            items.append(h)
        if merge and i == len(pages) - 1:
            items.append('<div class="anssep">' + answers(L) + '</div>' + ('<div class="draft"><b>טיוטה</b><div class="wl"></div></div>' if FREE > 45 * 96 / 25.4 else ''))
        html += page_html(L, items, i + 1, tot)
    if not merge:
        html += page_html(L, [answers(L) + '<div class="draft"><b>טיוטה</b><div class="wl"></div></div>'], tot, tot, ' · תשובות')
    name = f'משימות לכיתה ולבית · {L.get("tag") or "שיעור " + str(n)}: {L["title"]} · ' + L.get('grade','ז׳')
    bar = (f'<div class="bar"><b>{name}</b><button onclick="print()">🖨️ הדפסה</button>'
           f'<a href="L{n}.pdf" download>⬇️ קובץ PDF</a></div>')
    sp = os.path.join(out, f'L{n}.html'); tp = os.path.join(out, f'L{n}_teacher.html')
    open(sp, 'w').write(doc(html, name, bar))
    open(tp, 'w').write(doc(f'<section class="pg">{rh(L, " · נספח למורה")}<div class="body" style="font-size:10.5pt">{teacher(L)}</div><div class="ft"><span>ערכה: רוני מודן · שחקים</span><span>לא עולה למודל</span></div></section>', 'נספח למורה · ' + name))
    asyncio.run(to_pdf(sp, os.path.join(out, f'L{n}.pdf')))
    asyncio.run(to_pdf(tp, os.path.join(out, f'L{n}_teacher.pdf')))
    txt = open(sp).read() + open(tp).read()
    for bad in ('לא אומת', 'בר אילן', '×'):
        if bad in re.sub(r'<style>.*?</style>', '', txt, flags=re.S): errs.append(f'נמצא "{bad}"')
    print(json.dumps({'errs': errs, 'pages': tot, 'per_page': [len(p) for p in pages]}, ensure_ascii=False))

if __name__ == '__main__':
    build(sys.argv[1], int(sys.argv[2]), sys.argv[3])
