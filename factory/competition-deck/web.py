#!/usr/bin/env python3
"""הופך מצגת מהמפעל לדף אינטרנט אחד שנפתח לכל אחד, בלי Claude.

שימוש: python3 web.py statistics  (אחרי build.py)
פלט: share/competition/<נושא>.html בשורש aplik, כלומר קישור קבוע ב־GitHub Pages.
בדף: חיצים / הקשה / החלקה לדפדוף, לחיצה חושפת שלב, מסך מלא, הדפסה או שמירה כ־PDF.
"""
from pathlib import Path
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))

PAGE = '''<!doctype html>
<html lang="he" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik:wght@500;700;800;900&family=Heebo:wght@400;500;700&display=swap">
<style>
{css}
html,body{{margin:0;height:100%;background:#14182f;overflow:hidden}}
#stage{{position:fixed;inset:0;display:flex;align-items:center;justify-content:center}}
#deck{{width:1920px;height:1080px;position:relative;transform-origin:center center;flex:none}}
#deck>section{{position:absolute;inset:0;width:1920px;height:1080px;box-sizing:border-box;display:none;overflow:hidden}}
#deck>section.on{{display:block}}
#deck>section aside{{display:none}}
#bar{{position:fixed;bottom:10px;left:10px;display:flex;gap:8px;z-index:9;direction:ltr}}
#bar button{{font:600 16px Heebo,Arial,sans-serif;border:0;border-radius:10px;padding:10px 14px;background:#fffaf0;color:#22264a;cursor:pointer;opacity:.85}}
@media (max-width:600px){{#bar{{left:6px;right:6px;gap:6px;justify-content:center}}#bar button{{font-size:15px;padding:10px 10px;white-space:nowrap}}#pr,#fs,#count{{display:none}}}}
#count{{font:600 16px Heebo,Arial;color:#fffaf0;align-self:center;opacity:.8}}
#deck .foot span:last-child{{visibility:hidden}}
#rot{{display:none}}
@media (orientation:portrait) and (max-width:820px){{#rot{{display:flex;position:fixed;inset:0;z-index:30;background:#14182f;color:#fffaf0;align-items:center;justify-content:center;flex-direction:column;gap:16px;font:800 28px Rubik,Heebo,Arial,sans-serif;text-align:center;direction:rtl;padding:24px}}#rot small{{font-weight:400;font-size:18px;opacity:.85}}}}
@media print{{
 @page{{size:1920px 1080px;margin:0}}
 html,body{{height:auto;overflow:visible;background:none}}
 #stage{{position:static;display:block}} #deck{{transform:none!important;width:auto;height:auto}}
 #deck>section{{display:block!important;position:relative;page-break-after:always}}
 #deck .fragment{{opacity:1!important}} .rise{{animation:none!important}} #bar{{display:none}}
}}
</style></head><body>
<div id="stage"><div id="deck">
{slides}
</div></div>
<div id="rot"><div style="font-size:72px">↻</div>סובבו את הטלפון לרוחב<small>המצגת בנויה למסך רחב, כמו בכיתה</small><button onclick="this.parentNode.remove()" style="font:800 22px Rubik,Heebo,Arial,sans-serif;padding:14px 28px;border-radius:16px;border:0;background:#fbbf24;color:#14182f;margin-top:10px">להמשיך לאורך</button></div>
<div id="bar"><button id="prev" aria-label="הקודם">‹</button><button id="next" aria-label="הבא">›</button>
<button id="fs">מסך מלא</button><button id="pr">הדפסה / PDF</button><span id="count"></span></div>
<script>{lab}</script>
<script>
(function(){{
var s=[].slice.call(document.querySelectorAll('#deck>section')),i=0,st=0,deck=document.getElementById('deck');
function talk(){{if(window.__deckSay)window.__deckSay(s[i].id,st);}}
window.__deckHere=talk;
function fit(){{var k=Math.min(innerWidth/1920,innerHeight/1080);deck.style.transform='scale('+k+')';}}
function fk(f){{return +(f.getAttribute('data-f')||0);}}
function frags(x){{return [].slice.call(s[x].querySelectorAll('.fragment')).sort(function(a,b){{return fk(a)-fk(b);}});}}
function show(n,end){{[].forEach.call(s[i].querySelectorAll('video'),function(v){{try{{v.pause();}}catch(e){{}}}});s[i].classList.remove('on');i=Math.max(0,Math.min(s.length-1,n));var el=s[i];
 el.classList.remove('on');void el.offsetWidth;el.classList.add('on');
 frags(i).forEach(function(f){{f.classList.toggle('visible',!!end);}});
 document.getElementById('count').textContent=(i+1)+' / '+s.length;location.hash=i+1;
 [].forEach.call(el.querySelectorAll('.lab-mount'),function(m){{if(window.LAB)LAB.mount(m,m.getAttribute('data-lab'));}});
 st=0;if(end){{if(window.__deckStop)window.__deckStop();}}else talk();}}
function next(){{var h=frags(i).filter(function(f){{return !f.classList.contains('visible');}});
 if(h.length){{var k=h[0].getAttribute('data-f');h.forEach(function(f,j){{if(j===0||(k!==null&&f.getAttribute('data-f')===k))f.classList.add('visible');}});st++;talk();}}
 else if(i<s.length-1)show(i+1);}}
function prev(){{var v=frags(i).filter(function(f){{return f.classList.contains('visible');}});
 if(v.length){{var l=v[v.length-1],k=l.getAttribute('data-f');v.forEach(function(f){{if(f===l||(k!==null&&f.getAttribute('data-f')===k))f.classList.remove('visible');}});}}
 else if(i>0)show(i-1,true);if(window.__deckStop)window.__deckStop();}}
addEventListener('keydown',function(e){{if(e.target&&e.target.tagName==='VIDEO')return;if(['ArrowLeft','PageDown',' ','Enter'].indexOf(e.key)>-1){{e.preventDefault();next();}}
 if(['ArrowRight','PageUp','Backspace'].indexOf(e.key)>-1){{e.preventDefault();prev();}}}});
document.getElementById('stage').addEventListener('click',function(e){{if(e.target.closest&&e.target.closest('video,a,button,input,select,textarea,.lab-mount'))return;(e.clientX<innerWidth/2?next:prev)();}});
var x0=null;addEventListener('touchstart',function(e){{x0=(e.target.closest&&e.target.closest('video,.lab-mount'))?null:e.touches[0].clientX;}},{{passive:true}});
addEventListener('touchend',function(e){{if(x0===null)return;var d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>40)(d>0?next:prev)();x0=null;}});
document.getElementById('next').onclick=next;document.getElementById('prev').onclick=prev;
document.getElementById('fs').onclick=function(){{var d=document.documentElement;(d.requestFullscreen||d.webkitRequestFullscreen||function(){{}}).call(d);}};
document.getElementById('pr').onclick=function(){{window.print();}};
addEventListener('resize',fit);fit();show((parseInt(location.hash.slice(1))||1)-1);
}})();
</script>
<script>window.__NARR={narr};</script>
<script>{audio}</script>
</body></html>'''

if __name__ == '__main__':
    name = sys.argv[1]
    src = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, 'out', name, 'project')
    deck = json.load(open(os.path.join(src, 'deck.json'), encoding='utf-8'))
    css = open(os.path.join(src, 'deck.css'), encoding='utf-8').read()
    slides = '\n'.join(open(os.path.join(src, 'slides', sid + '.html'), encoding='utf-8').read() for sid in deck['order'])
    dest = os.path.join(ROOT, 'share', 'competition')
    os.makedirs(dest, exist_ok=True)
    path = os.path.join(dest, name + '.html')
    np = os.path.join(HERE, 'topics', name, 'narration.json')
    narr = open(np, encoding='utf-8').read() if os.path.isfile(np) else '{}'
    json.loads(narr)
    audio = open(os.path.join(HERE, 'voice_music.js'), encoding='utf-8').read()
    sys.path.insert(0, os.path.join(ROOT, 'tools'))
    import add_expiry  # נעילה אחרי 3 חודשים (כלל של רוני). בנייה מחדש שומרת על התאריך הקיים
    _until = add_expiry.until_for(path)
    open(path, 'w', encoding='utf-8').write(PAGE.format(title=deck['title'], css=css, slides=slides, narr=narr.replace('</', '<\\/'), audio=audio.replace('</', '<\\/'), lab=open(os.path.join(ROOT, 'mean2', 'lab', 'lab.js'), encoding='utf-8').read().replace('</', '<\\/')))
    add_expiry.stamp(Path(path), _until, True)
    print('https://ronimodan73-design.github.io/aplik/share/competition/' + name + '.html')
