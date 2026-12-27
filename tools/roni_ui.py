#!/usr/bin/env python3
"""שכבת המראה הנקי של האפליקציות (10 הכללים, 27.12.2026).
מוסיף או מעדכן שכבת עיצוב אחת במעטפת ובכל הדפים שנבנו ממנה, בלי לבנות אותם מחדש.
כך נשמרים התוקף, הצבעים הבהירים והתיקונים שנעשו ישירות בדף.
שימוש:  python3 tools/roni_ui.py            כל הדפים
        python3 tools/roni_ui.py --check    רק בדיקה: מה עוד לא מעודכן
אפשר להריץ שוב ושוב: השכבה מוחלפת ולא נכפלת.
"""
import re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
APPS = ROOT / 'apps'
SHELL = APPS / 'factory' / 'shell.html'
MARK = '.levels button{all:unset'          # סימן שהדף נבנה מהמעטפת
SKIP = {'h8_ratio_src.html'}
LIGHT = {'z7_q1.html', 'z7_mid28.html', 'h8_mid29.html'}   # דפים על רקע בהיר

# ===== מערכת העיצוב של רוני: שמנת, כחול כהה, זהב, וצבע קבוע לכל איבר =====
INK, PAPER = '#22264a', '#fffaf0'
A, B, C, D, E = '#c2185b', '#1e7a45', '#0b5fa5', '#6a35b0', '#c2410c'   # איבר 1..4 ומשתנה חמישי (כתום כהה)
PAL = {
 # רקעים ומסגרות
 '#0f1b2d': PAPER, '#13233a': '#ffffff', '#1c3352': '#fbf1da', '#0b1626': '#ffffff', '#2b4466': '#ecd9a8', '#0f2036': '#ffffff',
 '#22395a': '#efe3c6', '#1d3150': '#eadfc6', '#35506f': '#d9c999', '#2a3b57': '#f7e2ae', '#dfe8f5': INK, '#f3f6fb': INK, '#9fb3cc': '#4a4f75', '#8aa0bd': '#5b6080',
 '#14213a': INK, '#1b1300': INK,
 # איברים
 '#ffb020': E, '#5ec8ff': C, '#4fd18b': B, '#7be08a': B, '#4ade80': B, '#c084fc': D, '#ff7a8a': '#c62828', '#ff6b6b': '#c62828', '#7cc8ff': C, '#ffd27a': '#7a4f08', '#ffe27a': '#a5660a', '#ff7ad9': A,
 '#ffb3bb': '#8c1d18', '#ffd0d5': '#8c1d18', '#ff4d5e': '#c62828',
 '#24364f': '#f3e6c8', '#2c4566': '#d9c999', '#2a4468': '#8fb3d9', '#2dd4bf': '#00766a', '#ff7ab6': A, '#4cc38a': B, '#9fb3c8': '#5b6080', '#8aa0bf': '#5b6080', '#4a6283': '#b9a877', '#0d2216': '#ffffff', '#e8f1ff': C,
 # הדפים הבהירים הישנים
 '#f6f1e7': PAPER, '#fffdf8': '#ffffff', '#ece5d6': '#fbf1da', '#1f2937': INK, '#4b5563': '#4a4f75', '#cfc6b3': '#ecd9a8', '#d8cfbd': '#eadfc6',
 '#2f6fa8': C, '#b42318': '#c62828', '#1f7a3f': B, '#6b3fa0': D, '#b45309': E,
}
RE_HEX = re.compile(r'#([0-9a-fA-F]{6})([0-9a-fA-F]{2})?(?![0-9a-fA-F])')
RE_KEEP = re.compile(r'<script id="roni-expire">.*?</script>|@font-face\s*\{[^}]*\}|data:[a-z]+/[a-z0-9+.-]+;base64,[A-Za-z0-9+/=]+', re.S)
def paint(t):
    def one(m):
        h = '#' + m.group(1).lower(); a = m.group(2) or ''
        if h == '#ffffff' and a: return INK + a          # שכבה לבנה שקופה על כהה
        return PAL[h] + a if h in PAL else m.group(0)
    out, i = [], 0
    for k in RE_KEEP.finditer(t):
        out += [RE_HEX.sub(one, t[i:k.start()]), k.group(0)]; i = k.end()
    return ''.join(out) + RE_HEX.sub(one, t[i:])
import base64
LOGO = 'data:image/png;base64,' + base64.b64encode((ROOT/'share/z7/logo.png').read_bytes()).decode()
COVER_OLD = '<div class="card"><h1>${APP.topic}</h1>'
COVER_NEW = ('<div class="card menu"><div class="cover"><img class="clogo" alt="שחקים"><span class="cgl" aria-hidden="true">/*GLYPH*/</span><h1>${APP.topic}</h1>'
 '<svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 44C60 4 110 4 170 30S300 58 400 14" opacity=".35"/><path d="M0 54C60 14 110 14 170 40S300 68 400 24"/></svg></div>')

CSS = '''<style id="roni-ui">
:root{--t:30px;--q:22px;--b:19px;--s:16px}
html{scrollbar-width:thin;scrollbar-color:var(--line) transparent}
/* 4 גדלים בלבד: כותרת, שאלה, טקסט, הערה */
h1,h2,.qtext,.card.one .qtext{line-height:1.35}
h1,h2{font-size:var(--t)}.qtext,.card.one .qtext{font-size:var(--q)}
p,.say,.what,.hello,.hint,.card.one .hint,.fb,.card.one .fb,.rule,.asknote,.stepdone,.trick,.demo .sline,.fadebox,.lad,.wks,.wkh,.wkc button,.miss,.choices button,.card.one .choices button,.btns .btn,.demo .btn.main,.hero b,.levels .t,.chaps .t,.top b,.tinfo,.lvrow,.scap,.inp,.askbox .ah,.chm,.chr .chn,.chr .chw,.wstep .wq,.wstep .wa,.wfin,.aibox,.verdict{font-size:var(--b)}
.top,.meta,.kind,.badge,.badge.ok,.hero small,.levels .d,.levels .best,.chaps .d,.tinfo small,.last,.inst,.stephead,.btn.mini,.foot,.stap,.tscore,.choices .lab,.chips span,.legend,.wstep .ww,.top button{font-size:var(--s)}
/* בלי תווית מעל השאלה: מספר השאלה כבר כתוב למעלה, והנקודות מראות את ההתקדמות */
.card.one:not(.demo)>.kind,.card:has(>.dots)>.kind{display:none}
.kind{background:none;padding:0;border-radius:0;color:var(--muted)}
/* בלי פס בצד ובלי זוהר. הצבע של הרקע נשאר, כי הוא מסביר */
.hint,.hint.red,.asknote,.what,.fadebox,.lad,.why,.wks.ok,.chr .chw,.wstep,.wstep .ww,.rule{border-right:0!important}
.levels button.rec{box-shadow:none}.sp{box-shadow:none}
/* כפתור אחד בולט בתפריט: מתחילים כאן */
.hero button,#go-test{border-color:var(--line)!important}#go-recap{border-color:var(--acc)!important}
.hero .ic{flex:none;width:32px;height:32px;display:grid;place-items:center;color:var(--ink)}.hero .ic svg{width:30px;height:30px}#go-recap .ic{color:var(--acc)}
.hero>#go-recap{order:-1}
.prog{margin-bottom:10px}.fb{scroll-margin:12px}
/* ===== הצבעים של רוני ===== */
:root{--bg:#fffaf0;--card:#fff;--chip:#fbf1da;--ink:#22264a;--muted:#4a4f75;--line:#ecd9a8;--acc:#8a5a0c;--gold:#f3c96b;--gold2:#c9881a;--blue:#0b5fa5;--red:#b3261e;--ok:#1e7a45;--pu:#6a35b0;--lv3:#c2410c}
.btn.main,.rule,.stephead{background:var(--gold)!important;color:var(--ink)!important}
.btn.sec,.top button{background:#fff;color:var(--ink);border:2px solid var(--line)}
.card{border:2px solid var(--line)}.choices button,.wkc button{background:#fff}.choices button.sel,.wkc button.sel{border-color:var(--ink);background:var(--chip)}
.hint.red,.trick{color:#8c1d18;background:#b3261e14}.fb.no,.wks.here{color:var(--ink);background:#b3261e10}.tin.bad,.choices button.bad{background:#b3261e14!important}.hello{background:#fff6df;border-color:var(--gold)}.done{background:#fff6df}
.scn .lbl{color:#fff}
/* השער: כחול כהה, גל הזהב, לוגו שחקים והסמל של הנושא */
.card.menu{padding:0;overflow:hidden}.card.menu>*:not(.cover){margin-inline:16px}.card.menu>*:last-child{margin-bottom:18px}.card.menu>.hello{margin-top:14px}
.cover{position:relative;background:#22264a;color:#fffaf0;padding:62px 18px 60px;min-height:158px;display:flex;flex-direction:column;justify-content:flex-end}
.cover h1{color:#fffaf0;margin:0;font-weight:800;line-height:1.2}
.cover svg{position:absolute;inset:auto 0 0 0;width:100%;height:52px;fill:none;stroke:#f3c96b;stroke-width:5;stroke-linecap:round}
.clogo{position:absolute;top:12px;right:16px;height:34px;background:#fffaf0;border-radius:8px;padding:3px 8px}
.cgl{position:absolute;left:18px;top:8px;direction:ltr;font:800 34px Rubik;color:#f3c96b;max-width:46%;white-space:nowrap}
/* לכל רמה צבע קבוע, כמו בדוח */
.levels button:nth-child(1) .st{color:var(--ok)}.levels button:nth-child(2) .st{color:var(--blue)}.levels button:nth-child(3) .st{color:var(--lv3)}.levels button:nth-child(4) .st{color:var(--pu)}
.levels button.rec,.hero #go-recap{border-color:var(--gold2)!important;background:#fff6df}
.big1{background:var(--gold)!important;color:var(--ink)!important}
@media (max-width:560px){.qtext table{width:100%!important;font-size:15px!important}.qtext td,.qtext th{padding:5px 4px!important}.qtext td .m{white-space:normal}}
/* גל הזהב נדלק עם כל הצלחה */
.prog,.fit1 .prog{height:18px;border-radius:0;background:var(--line);-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 18'%3E%3Cpath d='M-24 9C-16 17 -8 17 0 9S16 1 24 9 40 17 48 9 64 1 72 9' fill='none' stroke='%23000' stroke-width='5'/%3E%3C/svg%3E") 0 0/48px 18px repeat-x;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 18'%3E%3Cpath d='M-24 9C-16 17 -8 17 0 9S16 1 24 9 40 17 48 9 64 1 72 9' fill='none' stroke='%23000' stroke-width='5'/%3E%3C/svg%3E") 0 0/48px 18px repeat-x}
.prog i{background:var(--gold2)}
/* שאלה במסך אחד: רק הצעד הנוכחי פתוח. מה שכבר עשינו נפתח בלחיצה */
.done{background:var(--chip);border-radius:10px;margin:6px 0;font-size:var(--s);color:var(--muted)}
.done summary{cursor:pointer;padding:8px 12px;min-height:40px;display:flex;align-items:center;gap:8px;list-style:none;line-height:1.35}.done summary::-webkit-details-marker{display:none}
.done summary b{color:var(--ok)}.done summary::after{content:"";margin-inline-start:auto;flex:none;width:8px;height:8px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg)}.done[open] summary::after{transform:rotate(-135deg)}
.done>div{padding:0 12px 6px;color:var(--ink)}.done .stepdone{padding:3px 0;margin:0;background:none}
.fadebox .fnow{margin:0}
/* מתאימים את המסך רק כשצריך: קודם רווחים, אחר כך שרטוט, ובסוף כפתורים צמודים למטה */
.fit1{gap:8px}.fit1 .top>b{flex:1 1 0;font-size:0}.fit1 .top>b .cr{display:block!important;margin:0!important;line-height:1.3}.fit1 .top>#sc{display:none}.fit1 .top{flex-wrap:nowrap;gap:6px}
.fit1 .prog{margin-bottom:6px}.fit1 .card.one{padding:8px 14px 10px}.fit1 .card.one .dia{margin:0}.fit1 .card.one .dia svg{max-height:max(24vh,175px)}
.fit1 .inputs{margin-top:6px}.fit1 .card.one .btns{margin-top:8px}.fit1 .card.one .hint,.fit1 .fadebox,.fit1 .asknote,.fit1 .done{margin:4px 0;padding-block:6px}.fit1 .done{padding-block:0}
.fit2 .card.one .dia svg{max-height:max(21vh,165px)}.fit2 .card.one .qtext{font-size:18px;line-height:1.35}.fit2 .card.one .choices{gap:6px;margin-top:6px}.fit2 .card.one .choices button{padding:6px 10px;font-size:16px}.fit2 .inp{flex-direction:row;align-items:center;gap:8px}.fit2 .btn.mini{margin-top:4px}
.fit2 .vz-r{display:flex;flex-direction:column;gap:4px}.fit2 .vz-g{display:flex;flex-direction:row;align-items:center;justify-content:flex-start;gap:8px;width:100%;margin:0}.fit2 .vz-n{min-width:52px}.fit2 .vz-b{gap:4px;justify-content:flex-start}.fit2 .bxo{width:auto;min-width:22px;height:24px;border-width:2px;border-radius:6px;font-size:13px;padding:0 2px}
.fit3 .asknote{display:none}
.tray{position:sticky;bottom:0;z-index:5;background:var(--card);border-top:2px solid var(--line);padding:8px 0;margin-top:8px}.tray .inputs{margin-top:0;gap:6px 14px}.tray .inp input{width:84px;padding:5px}.tray .btns{margin-top:8px!important}
.btns #hb{margin-top:0;min-height:44px}
@media (max-width:560px){:root{--t:24px;--q:20px;--b:17px;--s:15px}
 .top{flex-wrap:wrap}.top>b{flex:1 1 100%}.top>b .cr{display:inline!important;margin-inline-start:8px}
 .top>#sc{margin-inline-end:auto}}
</style>
'''
JS = '''<script id="roni-ui-js">
(()=>{const LOGO='/*LOGO*/',s=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
 const I={'go-recap':s('<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>'),'go-test':s('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>'),'go-quick':s('<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>'),'go-tq':s('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>')};
 const v=document.getElementById('view');if(!v)return;
 const go=()=>{for(const k in I){const e=v.querySelector('#'+k+' .ic');if(e&&!e.firstElementChild)e.innerHTML=I[k];}
  v.querySelectorAll('.badge,.chaps .t').forEach(e=>{const n=e.firstChild;if(n&&n.nodeType===3&&/^(👈|✅)\\s*/u.test(n.data))n.data=n.data.replace(/^(👈|✅)\\s*/u,'');});};
 /* כיוון כתיבה: "∢1" ו"x =" משמאל לימין; מספר עם יחידה בעברית: 64 סמ״ר ולא סמ״ר 64 */
 const dir=()=>{v.querySelectorAll('.inp>span,.vz-n,.lab b').forEach(e=>{const s=e.textContent;if(!e.dataset.dr&&!/[א-ת]/.test(s)&&/[∢=]/.test(s)){e.dataset.dr=1;e.style.direction='ltr';e.style.unicodeBidi='isolate';}});
  v.querySelectorAll('.m').forEach(e=>{if(!e.dataset.dr&&/^\\s*[\\d.,]+π?\\s+[א-ת][א-ת״׳"]*\\s*$/.test(e.textContent)){e.dataset.dr=1;e.style.direction='rtl';}});};
 const lg=()=>{const c=v.querySelector('.clogo');if(c&&!c.src)c.src=LOGO;};
 const wave=()=>{const f=v.querySelector('.fb.ok'),p=v.querySelector('.prog i');if(f&&p&&!p.dataset.lit&&typeof S!=='undefined'&&S.done&&S.n){p.dataset.lit=1;p.style.width=(S.i+1)/S.n*100+'%';}};
 let last=null;
 const see=()=>{const f=v.querySelector('.fb.ok,.fb.no,.fb.saved');if(!f){last=null;return;}const k=f.textContent;if(k===last)return;last=k;
  const r=f.getBoundingClientRect();if(r.bottom>innerHeight-8)f.scrollIntoView({block:'nearest'});};
 /* התאמה למסך אחד: בודקים פעם אחת לכל שאלה, ומהדקים רק אם הכפתור מחוץ למסך */
 const app=document.querySelector('.app'),F=['fit1','fit2','fit3','fit4'];let H=innerHeight,W0=innerWidth,card=null;
 const fit=()=>{const c=v.querySelector('.card.one:not(.demo)'),b=c&&c.querySelector('.btns');if(c===card)return;card=c;app.classList.remove(...F);if(!b)return;
  if(innerWidth!==W0){W0=innerWidth;H=innerHeight;}H=Math.max(H,innerHeight);
  const over=()=>b.getBoundingClientRect().height+b.offsetTop+(b.offsetParent?b.offsetParent.getBoundingClientRect().top+scrollY:0)>H-6;
  const hb=c.querySelector('#hb');if(hb)b.append(hb);
  for(const f of F){if(!over())break;app.classList.add(f);}
  /* עדיין ארוך: מקום התשובה והכפתורים נצמדים יחד לתחתית, והשאלה נגללת מעליהם */
  if(app.classList.contains('fit4')){const y=document.createElement('div');y.className='tray';b.before(y);const parts=[...c.children].filter(e=>e.matches('.inputs,.choices'));y.append(...parts,b);if(y.offsetHeight>H*.45){parts.filter(e=>e.matches('.choices')).forEach(e=>y.before(e));}}};
 addEventListener('resize',()=>{if(innerWidth!==W0){card=null;fit();}});
 new MutationObserver(()=>{lg();go();dir();fit();wave();see();}).observe(v,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});lg();go();dir();fit();})();
</script>
'''
RE_CSS = re.compile(r'<style id="roni-ui">.*?</style>\n?', re.S)
RE_JS = re.compile(r'<script id="roni-ui-js">.*?</script>\n?', re.S)
# רק הצעד הנוכחי פתוח
STEPS = [('<div class="fadebox"><div class="fh">🧩 התחלנו בשבילכם · ${left===1?\'השלימו את הצעד האחרון\':\'השלימו את \'+left+\' הצעדים האחרונים\'}</div>${W.slice(0,k).map(wLine).join(\'\')}<div class="fnow">',
          '<details class="done"><summary><span><b>✓</b> ${k===1?\'צעד אחד כבר פתור\':k+\' צעדים כבר פתורים\'} · יצא ${wRes({...W[k-1],...(W[k-1].ans?{ans:W[k-1].ans.map(a=>({...a,label:/[א-ת]/.test(a.label||\'\')?\'\':a.label}))}:{})})+(W[k-1].ans&&/לפני π/.test(W[k-1].ans[0].label||\'\')?\'π\':\'\')}</span></summary><div>${W.slice(0,k).map(wLine).join(\'\')}</div></details><div class="fadebox"><div class="fnow">'),
         ('${ST?ST.slice(0,S.si).map((st,k)=>`<div class="stepdone"><b>✓ צעד ${k+1}:</b> ${st.short||st.text} ← ${ansText(st)}</div>`).join(\'\')+`',
          '${ST?(S.si?`<details class="done"><summary><span><b>✓</b> ${S.si===1?\'צעד אחד פתרתם\':S.si+\' צעדים פתרתם\'} · יצא ${ansText(ST[S.si-1])}</span></summary><div>${ST.slice(0,S.si).map((st,k)=>`<div class="stepdone"><b>✓ צעד ${k+1}:</b> ${st.short||st.text} ← ${ansText(st)}</div>`).join(\'\')}</div></details>`:\'\')+`')]
WORDS = STEPS + [('המספר הצהוב', 'המספר המסומן'), ('עט לבן', 'עט כחול כהה'), ('המשבצות <b>הלבנות</b>', 'המשבצות <b>הריקות</b>'),
         ('type="button">מתחילים</button>', 'type="button">להתחלת המבחן</button>'),
         ("'הבנתי, הלאה ←'", "'לשלב הבא ←'"), ("textContent='הבנתי, הלאה'", "textContent='לשלב הבא'"),
         # משוואה נכתבת כולה משמאל לימין: y = 0 ולא 0 = y
         ('(a.label?a.label+\' \':\'\')+`<span class="m">${N0(a.val)}</span>`',
          '(a.label&&!/[א-ת]/.test(a.label)?`<span class="m">${a.label} ${N0(a.val)}</span>`:(a.label?a.label+\' \':\'\')+`<span class="m">${N0(a.val)}</span>`)'),
         ('⬅', '←'), ('➡', '→')]

def apply(t, name=''):
    t = RE_JS.sub('', RE_CSS.sub('', t))
    for a, b in WORDS:
        if b not in t or a not in b: t = t.replace(a, b)   # לא עוטפים פעמיים
    t = t.replace(COVER_OLD, COVER_NEW)
    if name in LIGHT: t = re.sub(r'data-pc="#[0-9a-fA-F]{6}" aria-label="עט כתום"><span class="dot" style="background:#[0-9a-fA-F]{6}"', 'data-pc="#b45309" aria-label="עט כתום"><span class="dot" style="background:#b45309"', re.sub(r"const OR='#[0-9a-fA-F]{6}'", "const OR='#b45309'", t))
    t = paint(t)
    g = re.search(r'"glyph": *"([^"]*)"', t)
    if g: t = t.replace('/*GLYPH*/', g.group(1))
    i = t.index('</head>'); t = t[:i] + CSS + t[i:]
    i = t.rindex('</body>'); return t[:i] + JS.replace('/*LOGO*/', LOGO) + t[i:]

def pages():
    yield SHELL
    for p in sorted(APPS.glob('*.html')):
        if p.name not in SKIP and MARK in p.read_text(encoding='utf-8', errors='ignore'): yield p

if __name__ == '__main__':
    check = '--check' in sys.argv; n = 0
    for p in pages():
        t = p.read_text(encoding='utf-8'); new = apply(t, p.name)
        if new != t:
            n += 1; print(('לא מעודכן: ' if check else 'עודכן: ') + p.name)
            if not check: p.write_text(new, encoding='utf-8')
    print('סך הכול', n); sys.exit(1 if check and n else 0)
