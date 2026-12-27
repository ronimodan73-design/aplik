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
@media (max-width:560px){:root{--t:24px;--q:20px;--b:17px;--s:15px}
 .top{flex-wrap:wrap}.top>b{flex:1 1 100%}.top>b .cr{display:inline!important;margin-inline-start:8px}
 .top>#sc{margin-inline-end:auto}}
</style>
'''
JS = '''<script id="roni-ui-js">
(()=>{const s=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
 const I={'go-recap':s('<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>'),'go-test':s('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/>'),'go-quick':s('<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>'),'go-tq':s('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>')};
 const v=document.getElementById('view');if(!v)return;
 const go=()=>{for(const k in I){const e=v.querySelector('#'+k+' .ic');if(e&&!e.firstElementChild)e.innerHTML=I[k];}
  v.querySelectorAll('.badge,.chaps .t').forEach(e=>{const n=e.firstChild;if(n&&n.nodeType===3&&/^(👈|✅)\\s*/u.test(n.data))n.data=n.data.replace(/^(👈|✅)\\s*/u,'');});};
 let last=null;
 const see=()=>{const f=v.querySelector('.fb.ok,.fb.no,.fb.saved');if(!f){last=null;return;}const k=f.textContent;if(k===last)return;last=k;
  const r=f.getBoundingClientRect();if(r.bottom>innerHeight-8)f.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});};
 new MutationObserver(()=>{go();see();}).observe(v,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});go();})();
</script>
'''
RE_CSS = re.compile(r'<style id="roni-ui">.*?</style>\n?', re.S)
RE_JS = re.compile(r'<script id="roni-ui-js">.*?</script>\n?', re.S)
WORDS = [('type="button">מתחילים</button>', 'type="button">להתחלת המבחן</button>'),
         ("'הבנתי, הלאה ←'", "'לשלב הבא ←'"), ("textContent='הבנתי, הלאה'", "textContent='לשלב הבא'"),
         # משוואה נכתבת כולה משמאל לימין: y = 0 ולא 0 = y
         ('(a.label?a.label+\' \':\'\')+`<span class="m">${N0(a.val)}</span>`',
          '(a.label&&!/[א-ת]/.test(a.label)?`<span class="m">${a.label} ${N0(a.val)}</span>`:(a.label?a.label+\' \':\'\')+`<span class="m">${N0(a.val)}</span>`)'),
         ('⬅', '←'), ('➡', '→')]

def apply(t, name=''):
    t = RE_JS.sub('', RE_CSS.sub('', t))
    for a, b in WORDS:
        if b not in t or a not in b: t = t.replace(a, b)   # לא עוטפים פעמיים
    if name in LIGHT: t = t.replace('#dfe8f5', '#1f2937').replace('#1d3150', '#d8cfbd')
    i = t.index('</head>'); t = t[:i] + CSS + t[i:]
    i = t.rindex('</body>'); return t[:i] + JS + t[i:]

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
