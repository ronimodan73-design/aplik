# -*- coding: utf-8 -*-
"""דף בית למורות ז׳ (נוח בנייד): כפתורים גדולים + כל שיעור עם מצגת / מערך / דף לתלמיד / מודל / ביצעתי.
הרצה: python3 build_hub_z7.py   (קורא את share/z7/checklist.html ואת מפת המודל, כותב share/z7/teachers.html)"""
import os, re, sys, html
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from build_kit import LOGO
from moodle_hw_z7 import M, B as MB  # מפת "מודל לבית" לכל שיעור
Z = os.path.join(HERE, '..', '..', 'share', 'z7')
S = 'https://ronimodan73-design.github.io/aplik/share/z7/'
DRIVE = 'https://drive.google.com/drive/folders/11Ohamvd0aCKbKE2WwXWpZ2YRN-Ab6fW-'
FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSd2f_fGJkRKiPO89PLpTfmiZcGuRrHmtATpbtaUVdNKsm_qrQ/formResponse'
TEAM = ['לירון קורץ', 'רוני מודן', 'הילי דאובר', 'אבי צוברה', 'ג׳וליה בר', 'דניאלה לוין']

# לב השיעור: התרגיל המרכזי מהספר, שסביבו בנוי כל השיעור
import glob, importlib
LES = os.path.join(HERE, '..', 'lessons'); sys.path.insert(0, LES)
CORE = {}
for f in glob.glob(os.path.join(LES, 'z7_dec_[0-9]*.py')) + glob.glob(os.path.join(LES, 'z7_jan_[0-9]*.py')) + glob.glob(os.path.join(LES, 'z7_extra_*.py')):
    mod = os.path.basename(f)[:-3]
    if 'congruent' in mod and 'extra' in mod: continue
    L = importlib.import_module(mod).L; bk = L.get('book') or {}
    if not bk.get('page'): continue
    if 'extra' in mod: key = 'jan/x_' + mod.split('_')[-1]
    else:
        mo, n = re.search(r'z7_(dec|jan)_(\d\d)_', mod).groups(); key = f'{mo}/L{n}'
    ex = str(bk.get('ex', ''))
    CORE[key] = f"עמ׳ {bk['page']}" + (f" · תרגיל {ex}" if re.match(r'^\d', ex) else (f" · {ex}" if ex else ''))
cl = open(os.path.join(Z, 'checklist.html'), encoding='utf-8').read()
tok = re.finditer(r'<tr class="(wh|hol|exam)[^"]*"><td colspan="5">(.*?)</td></tr>|<tr data-k="((?:dec|jan)/L\d\d|jan/x_\w+)">.*?<td class="t"><a [^>]*>(.*?)</a>.*?<td class="p">(.*?)</td>', cl)
strip = lambda x: re.sub('<[^>]+>', '', x or '').strip()
items, mon, seen_jan = [], 'dec', False
for m in tok:
    if m.group(3):
        k = m.group(3); mon = k[:3]
        items.append(('L', k, strip(m.group(4)), strip(m.group(5))))
    else:
        items.append((m.group(1), None, strip(m.group(2)), None))

def board(path):
    """שורה מוכנה ללוח: מה עושים בכיתה ומה בבית, עם מספרי משימות החובה (מתוך דף העבודה עצמו)."""
    try: t = open(path, encoding='utf-8').read()
    except OSError: return ''
    row = lambda nm: (re.search(r'<tr><th>' + nm + r'</th><td colspan="3">(.*?)</td></tr>', t, re.S) or [None, ''])[1]
    cut = t.find('id="home"')
    must = lambda part: [n for n, mu in re.findall(r'<span class="n">משימה (\d+)</span><span class="lv">[^<]*</span>(<span class="must">)?', part) if mu]
    mc, mh = must(t[:cut]), must(t[cut:])
    c, h = row('בכיתה'), row('בבית')
    if not (c or h): return ''
    j = lambda xs: ', '.join(xs)
    return ('<div class="board"><div class="bh">📋 לכתוב על הלוח</div>'
            f'<div class="bl"><b>בכיתה:</b> {c}' + (f' <b>חובה:</b> {j(mc)}' if mc else '') + '</div>'
            f'<div class="bl"><b>בבית:</b> {h}' + (f' <b>חובה:</b> {j(mh)}' if mh else '') + '</div>'
            '<div class="cps"><button class="cp" type="button" data-w="all">📋 העתקה ללוח</button>'
            '<button class="cp cm" type="button" data-w="home">📋 העתקה למשוב (שיעורי בית)</button></div></div>')

LTR = lambda x: re.sub(r'(\d[\d.]*–\d[\d.]*)', r'<span dir="ltr" style="unicode-bidi:isolate">\1</span>', html.escape(x))
def card(k, t, pg):
    if '/x_' in k:
        x = k.split('x_')[1]; n = '↻'; L = f'{S}jan/extra_{x}.html'; sh = f'{S}jan/extra_sheet_{x}.html'
    else:
        n = int(k.split('L')[1]); L = f'{S}{k}.html'; sh = f'{S}{k[:3]}/sheet_L{n:02d}.html'
    md = M.get(k)
    mlink = (f'<a class="ml" href="{MB}{md[0][0]}" target="_blank" rel="noopener">💻 משימת מודל לבית: {html.escape(md[0][1])}</a>' if md else '')
    core = CORE.get(k, '')
    return (f'<div class="ls" data-k="{k}"><div class="hd"><span class="n">{n}</span><div><a class="tt" href="{L}" target="_blank" rel="noopener">{html.escape(t)}</a>' + (f'<div class="core">📖 שאלת הליבה מהספר: {html.escape(core)}</div>' if core else '') + '</div></div>'
            f'<div class="bt"><a class="b d" href="{L}#deck" target="_blank" rel="noopener">▶<br>מצגת</a>'
            f'<a class="b c" href="{sh}#class" target="_blank" rel="noopener">✏️<br>בכיתה</a>'
            f'<a class="b h" href="{sh}#home" target="_blank" rel="noopener">🏠<br>בבית</a>'
            f'<button class="done" type="button"></button></div>{board(os.path.join(Z, sh[len(S):]))}{mlink}</div>')

body = {'dec': [], 'jan': []}; cur = 'dec'
for kind, k, t, pg in items:
    if kind == 'L': cur = k[:3]; body[cur].append(card(k, t, pg)); continue
    if kind == 'wh':
        # שבוע 1 של ינואר מתחיל אחרי דצמבר
        if cur == 'dec' and body['dec'] and t.startswith('שבוע 1'): cur = 'jan'
        body[cur].append(f'<h3 class="wk">{LTR(t)}</h3>')
    elif kind == 'hol': body[cur].append(f'<div class="ev hol">{LTR(t)}</div>')
    elif kind == 'exam': body[cur].append(f'<div class="ev ex"><a href="{S}exam.html" target="_blank" rel="noopener">{html.escape(t)} · לכל חומרי המבחן ←</a></div>')

CSS = """
*{box-sizing:border-box}body{margin:0;font-family:'Rubik','Heebo',Arial,sans-serif;background:#f3f5f8;color:#16202c;direction:rtl}
.top{background:#fff;padding:14px 14px 10px;border-bottom:4px solid #0f8a5f;display:flex;align-items:center;justify-content:space-between;gap:10px}
.top h1{font-size:21px;margin:0}.top .s{font-size:13px;color:#4a5563}.top img{height:44px}
.wrap{max-width:760px;margin:0 auto;padding:12px}
.big{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:6px 0 14px}
.big a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:86px;border-radius:16px;color:#fff;text-decoration:none;font-weight:700;font-size:17px;text-align:center;padding:10px;box-shadow:0 2px 6px #0002}
.big a span{font-size:28px}.big .a1{background:#1f6fd1}.big .a2{background:#0f8a5f}.big .a3{background:#c0392b}.big .a4{background:#4a5563}
.tabs{display:flex;gap:8px;position:sticky;top:0;background:#f3f5f8;padding:8px 0;z-index:5}
.tabs button{flex:1;font:700 17px 'Rubik',sans-serif;padding:12px;border-radius:12px;border:2px solid #1f6fd1;background:#fff;color:#1f6fd1}
.tabs button.on{background:#1f6fd1;color:#fff}
.mon{display:none}.mon.on{display:block}
.wk{font-size:16px;margin:14px 2px 6px;color:#1f4e8c}
.ev{border-radius:12px;padding:10px 12px;margin:8px 0;font-weight:700}.hol{background:#fff4e5}.ex{background:#fdecea}.ex a{color:#c0392b}
.ls{background:#fff;border-radius:14px;padding:12px;margin:8px 0;box-shadow:0 1px 4px #0001;border-right:6px solid #0f8a5f}
.ls.okk{border-right-color:#9aa5b1;opacity:.85}
.hd{display:flex;gap:10px;align-items:flex-start}.n{flex:none;width:34px;height:34px;border-radius:50%;background:#16202c;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700}
.tt{font-weight:700;font-size:17px;line-height:1.3;color:#16202c;text-decoration:none;align-self:center}.core{font-size:13px;color:#4a5563;margin-top:2px}.ml{display:block;font-size:13px;color:#1f6fd1;margin-top:6px}
.bt{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0 2px}
.b{display:flex;align-items:center;justify-content:center;text-align:center;min-height:58px;border-radius:12px;font-weight:700;font-size:15px;line-height:1.25;text-decoration:none;color:#16202c;background:#eef3fb;border:1px solid #c9d0d8;padding:4px}
.b.d{background:#16202c;color:#fff;border:0}.b.dis{color:#9aa5b1;background:#f3f5f8;font-weight:400}
.done{width:100%;min-height:58px;font-size:15px!important;font:700 16px 'Rubik',sans-serif;border:2px solid #0f8a5f;color:#0f8a5f;background:#fff;border-radius:12px;cursor:pointer;touch-action:manipulation}
.done.ok{background:#0f8a5f;color:#fff}.done small{font-weight:400;font-size:12px}
#meline{font-size:14px;color:#4a5563;margin:4px 2px}#meline a{color:#1f6fd1;cursor:pointer;text-decoration:underline}
#who{display:none;position:fixed;inset:0;background:#0008;z-index:20;align-items:center;justify-content:center}#who.on{display:flex}
#who .bx{background:#fff;border-radius:16px;padding:16px;width:min(92vw,380px)}#who h3{margin:0 0 6px}
#tl{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:10px 0}.t{font:700 15px 'Rubik',sans-serif;padding:12px 6px;border-radius:10px;border:1px solid #c9d0d8;background:#fff}
#cls{width:100%;font-size:16px;padding:10px;border:1px solid #c9d0d8;border-radius:10px;margin:4px 0 8px}
.help{background:#fff;border-radius:12px;padding:10px 12px;font-size:14.5px;line-height:1.6;margin:6px 0}.more{display:grid;gap:8px;margin:16px 0}.more a{display:block;text-align:center;background:#fff;border:2px solid #1f6fd1;color:#1f6fd1;border-radius:12px;padding:12px;font-weight:700;text-decoration:none}.b.c{background:#e8f5ee;border-color:#0f8a5f}.b.h{background:#fff4e5;border-color:#d9770b}.board{background:#f7f9fc;border:1px dashed #9aa5b1;border-radius:12px;padding:8px 10px;margin:8px 0 2px;font-size:14px;line-height:1.55}.bh{font-weight:700;color:#1f4e8c;margin-bottom:2px}.bl .m{direction:ltr;unicode-bidi:isolate}.cps{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px}.cp{min-height:50px;font:700 15px 'Rubik',sans-serif;border:2px solid #1f6fd1;color:#1f6fd1;background:#fff;border-radius:12px;padding:6px 8px;cursor:pointer;touch-action:manipulation}.cp.cm{border-color:#7b2cbf;color:#7b2cbf}.cp.okc{background:#0f8a5f;border-color:#0f8a5f;color:#fff}.ft{text-align:center;font-size:12px;color:#4a5563;margin:18px 0}

"""

JS = """
(function(){
var F='%s';var T=%s;
function g(k){try{return localStorage.getItem(k)}catch(e){return null}}function s(k,v){try{localStorage.setItem(k,v)}catch(e){}}function r(k){try{localStorage.removeItem(k)}catch(e){}}
var pick=null,pending=null,w=document.getElementById('who'),tl=document.getElementById('tl');
T.forEach(function(n){var b=document.createElement('button');b.className='t';b.textContent=n;b.onclick=function(){pick=n;[].forEach.call(tl.children,function(x){x.style.outline=''});b.style.outline='3px solid #0f8a5f'};tl.appendChild(b)});
document.getElementById('whook').onclick=function(){if(!pick&&!g('z7who'))return;if(pick)s('z7who',pick);s('z7cls',document.getElementById('cls').value.trim());w.classList.remove('on');line();if(pending){var p=pending;pending=null;send(p)}};
function ask(){pick=null;document.getElementById('cls').value=g('z7cls')||'';w.classList.add('on')}
function on(c){var b=c.querySelector('.done');b.classList.add('ok');b.innerHTML='✓<br>בוצע';c.classList.add('okk')}
function off(c){var b=c.querySelector('.done');b.classList.remove('ok');b.innerHTML='☐<br>ביצעתי';c.classList.remove('okk')}
function send(o){var fd=new URLSearchParams();fd.append('entry.1931552248',g('z7who'));fd.append('entry.1605628541',g('z7cls')||'');fd.append('entry.1957524474',o.u?o.k+'#בוטל':o.k);
 fetch(F,{method:'POST',mode:'no-cors',body:fd}).then(function(){if(o.u){r('z7d_'+o.k);off(o.c)}else{s('z7d_'+o.k,'1');on(o.c)}}).catch(function(){alert('אין חיבור לאינטרנט. נסו שוב בעוד רגע.')})}
function line(){var m=document.getElementById('meline');m.innerHTML=g('z7who')?('שלום <b>'+g('z7who')+'</b>'+(g('z7cls')?' · '+g('z7cls'):'')+' · <a id="chg">החלפה</a>'):'';var c=document.getElementById('chg');if(c)c.onclick=ask}
document.querySelectorAll('.ls').forEach(function(c){var k=c.dataset.k,b=c.querySelector('.done');if(g('z7d_'+k))on(c);else off(c);
 b.onclick=function(){var u=b.classList.contains('ok');if(u&&!confirm('לבטל את הסימון "בוצע"?'))return;if(!g('z7who')){pending={k:k,c:c,u:u};ask();return}send({k:k,c:c,u:u})}});
function cpy(x,b,lab){var ok=function(){b.textContent='✓ הועתק! אפשר להדביק';b.classList.add('okc');setTimeout(function(){b.textContent=lab;b.classList.remove('okc')},1800)};
 var ta=document.createElement('textarea');ta.value=x;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(ta);
 ta.focus();ta.select();ta.setSelectionRange(0,x.length);var done=false;try{done=document.execCommand('copy')}catch(e){}document.body.removeChild(ta);
 if(done){ok();return}if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(x).then(ok,function(){prompt('העתיקו את הטקסט:',x)})}else prompt('העתיקו את הטקסט:',x)}
document.querySelectorAll('.board .cp').forEach(function(b){var lab=b.textContent;b.onclick=function(){var ls=b.closest('.board').querySelectorAll('.bl');
 var x=b.dataset.w=='home'?ls[1].innerText.replace(/^בבית:\\s*/,''):[].map.call(ls,function(e){return e.innerText}).join('\\n');cpy(x,b,lab)}});
var tb=document.querySelectorAll('.tabs button');function tab(i){tb.forEach(function(x,j){x.classList.toggle('on',i==j)});document.querySelectorAll('.mon').forEach(function(x,j){x.classList.toggle('on',i==j)})}
tb.forEach(function(x,i){x.onclick=function(){tab(i)}});
var d=new Date();tab((d.getMonth()==0||(d.getMonth()==11&&false))?1:0);
// קפיצה לשיעור הראשון שעוד לא סומן
var first=[].find.call(document.querySelectorAll('.mon.on .ls'),function(c){return !c.classList.contains('okk')});
line();})();
""" % (FORM, '[' + ','.join(f"'{t}'" for t in TEAM) + ']')

page = f'''<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>צוות מתמטיקה ז׳ · דצמבר–ינואר</title><style>{CSS}</style></head><body>
<div class="top"><div><h1>צוות מתמטיקה ז׳</h1><div class="s">דצמבר–ינואר · כל מה שצריך לשיעור, בלחיצה אחת</div></div><img src="{LOGO}" alt="שחקים"></div>
<div class="wrap">
<div id="meline"></div>
<div class="help">📖 <b>כל שיעור בנוי סביב שאלת ליבה אחת מספר משבצת:</b> המצגת פותרת אותה, והמשימות בכיתה ובבית מתרגלות את אותו רעיון.<br>לכל שיעור: <b>▶ מצגת</b> · <b>✏️ בכיתה</b> · <b>🏠 בבית</b> · ובסוף השיעור לוחצים <b>ביצעתי</b>.<br>בכל דף: <b>בכיתה משימות 1–10, בבית משימות 11–20.</b> מתחת לכל שיעור יש שורה מוכנה להעתקה ללוח.<br>לחיצה על שם השיעור פותחת את מערך השיעור.</div>
<div class="tabs"><button class="on">דצמבר</button><button>ינואר</button></div>
<div class="mon on">{"".join(body["dec"])}</div>
<div class="mon">{"".join(body["jan"])}</div>
<div class="more"><a href="{S}exam.html" target="_blank" rel="noopener">📝 מבחן מחצית 17.1</a><a href="{S}plan.html" target="_blank" rel="noopener">📅 התוכנית המלאה</a><a href="{DRIVE}" target="_blank" rel="noopener">🖨️ להדפסת הכול (דרייב)</a></div><div class="ft">משימות המודל: בקורס שלך מחפשים את אותו שם בדיוק · ערכה: רוני מודן · שחקים</div>
</div>
<div id="who"><div class="bx"><h3>מי את/ה? 👋</h3><div style="font-size:14px;color:#4a5563">בוחרים פעם אחת, והטלפון יזכור.</div>
<div id="tl"></div><input id="cls" placeholder="כיתה (למשל ז2)"><button class="t" style="width:100%;background:#0f8a5f;color:#fff;border:0" id="whook">שמירה</button></div></div>
<script>{JS}</script></body></html>'''
open(os.path.join(Z, 'teachers.html'), 'w', encoding='utf-8').write(page)
print('ok', sum(1 for i in items if i[0] == 'L'))
