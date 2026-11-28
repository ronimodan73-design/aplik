# -*- coding: utf-8 -*-
"""One simple page per lesson for the grade-7 team: plan, goals, concepts,
class/home, simple deck, printable worksheet (B&W) + answers.
Usage: python3 build_lesson.py <lesson_module_name> <out.html>"""
import sys, os, re, base64, importlib
HERE = os.path.dirname(os.path.abspath(__file__))
SHEETS = os.path.join(HERE, '..', 'sheets')
sys.path.insert(0, SHEETS); sys.path.insert(0, HERE)
from diagrams import grid

FONTS = open(os.path.join(SHEETS, 'fonts.css')).read()
LOGO = 'data:image/png;base64,' + base64.b64encode(open(os.path.join(SHEETS, 'logo_s.png'), 'rb').read()).decode()
STARS = {1: '★ ידע', 2: '★★ יישום', 3: '★★★ הבנה ונימוק', 4: '★★★★ חשיבה'}

def m(t):
    def rep(mm):
        s = re.sub(r'(?<![A-Za-z])([a-zA-Z])(?![A-Za-z(])', r'<i>\1</i>', mm.group(1))
        s = re.sub(r'\^\{([^}]*)\}|\^(<i>\w</i>|\w+)', lambda g: '<sup>' + (g.group(1) or g.group(2)) + '</sup>', s)
        return f'<span class="m">{s}</span>'
    return re.sub(r'\$(.+?)\$', rep, t)

CSS = FONTS + r"""
*{box-sizing:border-box}html,body{margin:0}
body{font-family:'Heebo','Rubik',Arial,sans-serif;direction:rtl;color:#16202c;background:#f3f5f8;text-align:right}
.m{direction:ltr;unicode-bidi:isolate-override;display:inline-block;white-space:nowrap;font-family:'Rubik'}
.m i{font-family:'Times New Roman',serif;font-style:italic;font-size:1.1em}
.wrap{max-width:860px;margin:0 auto;padding:12px}
.top{display:flex;align-items:center;gap:12px;background:#fff;border-radius:14px;padding:12px 14px;box-shadow:0 1px 4px #0001}
.top img{height:46px}.top h1{font-family:'Rubik';font-size:22px;margin:0}.top .s{color:#4a5563;font-size:14px}
.card{background:#fff;border-radius:14px;padding:12px 16px;margin-top:12px;box-shadow:0 1px 4px #0001}
.card h2{font-family:'Rubik';font-size:19px;margin:0 0 6px;border-bottom:2px solid #1f6fd1;padding-bottom:4px}
.card ul,.card ol{margin:4px 0;padding-right:20px}.card li{margin:3px 0;line-height:1.5}
.tbl{width:100%;border-collapse:collapse;font-size:15px}.tbl td,.tbl th{border:1px solid #c9d0d8;padding:6px 8px;vertical-align:top}
.tbl th{background:#eef3fb;font-family:'Rubik';white-space:nowrap}
.cpt{display:flex;flex-wrap:wrap;gap:8px}.cpt div{border:1px solid #c9d0d8;border-radius:10px;padding:6px 10px;font-size:15px}
.err{background:#fff4e5;border-right:4px solid #d9770b;padding:8px 10px;border-radius:8px;margin-top:6px}
.go{display:block;width:100%;font:700 18px 'Rubik';padding:12px;border:0;border-radius:12px;color:#fff;background:#1f6fd1;margin-top:8px;cursor:pointer}
.go.g{background:#0f8a5f}
/* deck */
#deck{position:fixed;inset:0;background:#0f1b2d;display:none;z-index:9;color:#fff}
#deck.on{display:flex;flex-direction:column}
.sl{display:none;flex:1;padding:4vh 6vw;flex-direction:column;justify-content:center;align-items:flex-start;gap:2.5vh;font-size:clamp(20px,3.4vw,40px);line-height:1.45}
.sl.on{display:flex;animation:in .45s ease}
@keyframes in{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
.sl h2{font-family:'Rubik';font-size:1.45em;margin:0;color:#ffd166}
.sl .k{background:#ffffff14;border-radius:14px;padding:.4em .8em}
.sl .step{opacity:0;transition:opacity .5s}.sl .step.v{opacity:1}
.sl svg{max-height:62vh;flex:none;width:auto;background:#fff;border-radius:12px}
.sl .row{display:flex;gap:4vw;align-items:center;width:100%}.sl .row>div{flex:1}
.sl .why{font-size:.75em;color:#bcd3f5}
.dbar{display:flex;justify-content:space-between;align-items:center;padding:10px 16px;font:600 16px 'Rubik'}
.dbar button{font:700 18px 'Rubik';border:0;border-radius:10px;padding:8px 18px;background:#ffffff22;color:#fff;cursor:pointer}
.qd{fill:none}.q1{fill:#ffd16655}.q2{fill:#06d6a055}.q3{fill:#ef476f44}.q4{fill:#118ab255}
/* worksheet */
.ws{display:none}
.page{width:210mm;min-height:297mm;background:#fff;padding:8mm 10mm 7mm;margin:0 auto 6mm;display:flex;flex-direction:column}
.hd{display:flex;align-items:center;gap:5mm;border-bottom:.6mm solid #000;padding-bottom:2mm}
.hd img{height:13mm}.hd h1{font-family:'Rubik';font-size:19pt;margin:0}.hd .u{font-size:10pt}
.nm{font-size:12.5pt;margin:2.5mm 0}.nm u{display:inline-block;width:75mm;border-bottom:.3mm solid #000}
.sec{font:800 13.5pt 'Rubik';border-bottom:.4mm solid #000;margin:2mm 0 1mm;padding-bottom:.5mm}
.q{break-inside:avoid;padding:1mm 0;display:flex;gap:3mm}
.q .t{flex:1;font-size:12.3pt;line-height:1.4}
.q .n{font:800 10.5pt 'Rubik';border:.35mm solid #000;border-radius:50%;width:6.4mm;height:6.4mm;display:flex;align-items:center;justify-content:center;flex:none}
.lv{font:700 9pt 'Rubik';border:.3mm solid #000;border-radius:1.5mm;padding:0 1.3mm;margin-left:1.5mm;white-space:nowrap}
.ln{height:6.8mm;border-bottom:.25mm solid #888}
.q svg{flex:none}
.ft{margin-top:auto;border-top:.25mm solid #888;padding-top:1.2mm;font-size:8.5pt;display:flex;justify-content:space-between}
.ak{columns:2;column-gap:8mm;font-size:11pt}.ak div{break-inside:avoid;margin-bottom:1.6mm}
@media screen{body.p .ws{display:block}}
@media print{@page{size:A4;margin:0}body{background:#fff}.wrap,#deck{display:none!important}.ws{display:block}.page{margin:0;break-after:page;min-height:auto;height:297mm;overflow:hidden}}
"""

def qhtml(i, q):
    lines = ''.join('<div class="ln"></div>' for _ in range(q.get('lines', 2)))
    fig = grid(n=5, u=4.0) if q.get('grid') else ''
    return (f'<div class="q"><div class="n">{i}</div><div class="t"><span class="lv">{STARS[q["lv"]]}</span>'
            f'{m(q["t"])}{lines}</div>{fig}</div>')

def wpage(L, title, qs, pn, total):
    body = ''.join(qhtml(i + 1, q) for i, q in enumerate(qs))
    return (f'<div class="page"><div class="hd"><img src="{LOGO}"><div><div class="u">{L["unit"]} · כיתה ז׳</div>'
            f'<h1>{L["title"]}</h1></div></div><div class="nm">שם התלמיד/ה: <u>&nbsp;</u></div>'
            f'<div class="sec">{title}</div>{body}<div class="ft"><span>שחקים · מתמטיקה ז׳</span>'
            f'<span>ערכה: רוני מודן · עמוד {pn} מתוך {total}</span></div></div>')

def build(mod, out):
    L = importlib.import_module(mod).L
    if L.get('book') and L.get('slides'):
        B = L['book']
        src = f'ספר משבצת ז׳ · עמ׳ {B["page"]} · תרגיל {B["ex"]}'
        sq = dict(h='⭐ השאלה הכי חשובה היום', p=f'<div style="font-size:.8em;color:#d9480f;font-weight:700">{src}</div>',
                  steps=[B['q'], 'חשבו לבד דקה אחת: מה הרעיון שיעזור לנו כאן?'])
        ss = dict(h='⭐ פותרים יחד, צעד אחר צעד', p=f'<div style="font-size:.8em;color:#d9480f;font-weight:700">{src}</div>',
                  steps=[(f'<b>{m(a)}</b> ← {m(b)}' if b else m(a)) for a, b in B['solve']] if B.get('solve') else [],
                  why='')
        ss2 = dict(h='⭐ מה למדנו מהשאלה?', steps=[L.get('idea', ''), 'עכשיו תורכם: ממשיכים בספר ובדף העבודה.'])
        rest = [x for x in L['slides'] if not str(x.get('h', '')).startswith('מהספר')]
        k = min(3, len(rest))
        L['slides'] = rest[:k] + [sq, ss, ss2] + rest[k:]
    li = lambda xs: ''.join(f'<li>{m(x)}</li>' for x in xs)
    plan = ''.join(f'<tr><th>{t}</th><td>{m(d)}</td></tr>' for t, d in L['plan'])
    slides = ''
    for s in L['slides']:
        steps = ''.join(f'<div class="step k">{m(x)}</div>' for x in s.get('steps', []))
        why = f'<div class="step why">מה עשינו? {m(s["why"])}</div>' if s.get('why') else ''
        fig = s.get('svg', '')
        inner = f'<div class="row"><div>{steps}{why}</div>{fig}</div>' if fig else steps + why
        slides += f'<div class="sl"><h2>{m(s["h"])}</h2>{m(s.get("p",""))}{inner}</div>'
    noslide = ''
    for i, s_ in enumerate(L['slides'][1:], 1):
        st = ' '.join(m(x) for x in s_.get('steps', []))
        wy = f' <i>מה עשינו? {m(s_["why"])}</i>' if s_.get('why') else ''
        noslide += f'<tr><th>שקף <span class="m">{i+1}</span></th><td><b>{m(s_["h"])}</b><br>{st}{wy}</td></tr>'
    noslide = f'<div class="card"><h2>🗣️ השאלות והדוגמאות מהמצגת · למי שמלמד/ת בלי מצגת</h2><div>אותו רצף כמו במצגת: אפשר לכתוב על הלוח ולשאול את הכיתה.</div><table class="tbl" style="margin-top:6px">{noslide}</table></div>'
    total = 3
    if L.get('sheet_url'): L.setdefault('cls', []); L.setdefault('home', [])
    ak = lambda qs, pre: ''.join(f'<div><b>{pre}{i+1}.</b> {m(q["a"])}</div>' for i, q in enumerate(qs))
    ws = (wpage(L, 'בכיתה', L['cls'], 1, total) + wpage(L, 'בבית', L['home'], 2, total) +
          f'<div class="page"><div class="hd"><img src="{LOGO}"><div><div class="u">{L["unit"]}</div><h1>תשובות לבדיקה עצמית</h1></div></div>'
          f'<div class="sec">בכיתה</div><div class="ak">{ak(L["cls"],"")}</div><div class="sec">בבית</div><div class="ak">{ak(L["home"],"")}</div>'
          f'<div class="ft"><span>שחקים · מתמטיקה ז׳</span><span>ערכה: רוני מודן · עמוד 3 מתוך 3</span></div></div>')
    if L.get('sheet_url'): ws = ''
    idea = f'<div class="card" style="border:2px solid #d9770b"><h2>💡 הרעיון המתמטי של השיעור</h2><div style="font-size:17px;line-height:1.6">{m(L["idea"])}</div></div>' if L.get('idea') else ''
    book = ''
    if L.get('book'):
        B = L['book']
        sol = ''.join(f'<tr><td>{m(a)}</td><td>{m(b)}</td></tr>' for a, b in B['solve'])
        book = (f'<div class="card"><h2>📖 לב השיעור מהספר · עמ׳ <span class="m">{B["page"]}</span> תרגיל <span class="m">{B["ex"]}</span></h2>' +
                (f'<div style="font-size:17px;margin:4px 0"><b>השאלה בספר:</b> {m(B["q"])}</div>' if B.get('q') else '') + f'<div>{m(B["intro"])}</div><table class="tbl" style="margin-top:6px"><tr><th>התרגיל</th><th>פתרון ומה בודקים</th></tr>{sol}</table>'
                f'<div class="err" style="background:#eef6ee;border-color:#0f8a5f"><b>למה דווקא התרגיל הזה:</b> {m(B["why"])}</div></div>')
    if L.get('sheet_url'):
        wscard = (f'<div class="card"><h2>📝 דף עבודה</h2><div>משימות לכיתה ולבית בסגנון כנות: התרגיל מהספר, <span class="m">10</span> משימות בכיתה, <span class="m">10</span> בבית ותשובות לבדיקה עצמית. שחור־לבן, עד <span class="m">4</span> עמודים.</div>'
                  f'<a class="go g" style="text-align:center;text-decoration:none" href="{L["sheet_url"]}" target="_blank" rel="noopener">🖨️ פתיחה והדפסה של דף העבודה</a></div>')
    else:
        wscard = ('<div class="card"><h2>📝 דף עבודה</h2><div>דף אחד לשיעור הזה: <span class="m">10</span> משימות בכיתה, <span class="m">10</span> בבית, ודף תשובות לבדיקה עצמית. מודפס בשחור־לבן.</div>'
                  '<button class="go g" onclick="window.print()">🖨️ הדפסת דף העבודה</button>'
                  '<button class="go" style="background:#4a5563" onclick="document.body.classList.toggle(\'p\')">👁️ הצגת דף העבודה במסך</button></div>')
    html = f'''<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>{L["title"]} – כיתה ז׳</title><style>{CSS}</style></head><body>
<div class="wrap">
<div class="top"><img src="{LOGO}"><div><h1>{L["title"]}</h1><div class="s">{L["unit"]} · 📖 משבצת ז׳ עמ׳ <span class="m">{L["pages"]}</span> · {L["week"]}</div></div></div>
{idea}<div class="card"><h2>🎯 מטרות השיעור</h2><ul>{li(L["goals"])}</ul></div>
<div class="card"><h2>📚 מושגים</h2><div class="cpt">{''.join(f'<div><b>{a}</b> – {m(b)}</div>' for a,b in L["concepts"])}</div></div>
<div class="card"><h2>🏫 בכיתה · 🏠 בבית</h2><table class="tbl"><tr><th>בכיתה</th><td>{m(L["in_class"])}</td></tr><tr><th>בבית</th><td>{m(L["at_home"])}</td></tr>{('<tr><th>שיעור כפול</th><td>' + m(L["double"]) + '</td></tr>') if L.get("double") else ''}{('<tr><th>איך מנמקים</th><td>' + m(L["reason"]) + '</td></tr>') if L.get("reason") else ''}</table></div>
{book}<div class="card"><h2>📘 מערך שיעור (45 דקות)</h2><table class="tbl">{plan}</table>
<div class="err"><b>⚠️ טעות נפוצה:</b> {m(L["error"])}</div></div>
{noslide}<div class="card"><h2>🎞️ מצגת</h2><button class="go" onclick="openDeck()">▶ פתיחת המצגת על הלוח</button></div>
{wscard}
<div style="text-align:center;color:#4a5563;font-size:13px;margin:14px">ערכה: רוני מודן · שחקים</div>
</div>
<div id="deck">{slides}<div class="dbar"><button onclick="nx(-1)">→ הקודם</button><span id="pg"></span><button onclick="nx(1)">הבא ←</button><button onclick="closeDeck()">✕</button></div></div>
<div class="ws">{ws}</div>
<script>
let S=[...document.querySelectorAll('.sl')],c=0;
function show(){{S.forEach((s,i)=>s.classList.toggle('on',i==c));document.getElementById('pg').textContent=(c+1)+' / '+S.length}}
function nx(d){{const st=[...S[c].querySelectorAll('.step:not(.v)')];if(d>0&&st.length){{st[0].classList.add('v');return}}
 c=Math.max(0,Math.min(S.length-1,c+d));show()}}
function openDeck(){{document.getElementById('deck').classList.add('on');c=0;show();try{{document.documentElement.requestFullscreen()}}catch(e){{}}}}
function closeDeck(){{document.getElementById('deck').classList.remove('on');try{{document.exitFullscreen()}}catch(e){{}}}}
document.addEventListener('keydown',e=>{{if(!document.getElementById('deck').classList.contains('on'))return;
 if(e.key=='ArrowLeft'||e.key==' ')nx(1);if(e.key=='ArrowRight')nx(-1);if(e.key=='Escape')closeDeck()}});
let tx=0;document.getElementById('deck').addEventListener('touchstart',e=>tx=e.touches[0].clientX);
document.getElementById('deck').addEventListener('touchend',e=>{{if(e.target.closest('button'))return;const d=e.changedTouches[0].clientX-tx;if(Math.abs(d)>40)nx(d>0?1:-1);else nx(1)}});
</script></body></html>'''
    open(out, 'w').write(html)

if __name__ == '__main__':
    build(sys.argv[1], sys.argv[2])
