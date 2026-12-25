"""דף תלמיד לסרטוני ה"למה": סרטון אחד על המסך, כפתור אחד גדול, ובסוף תרגול. python3 factory/why-clips/page.py"""
import json,subprocess
from PIL import Image,ImageDraw
OUT='s/h8-films.html';URL='https://ronimodan73-design.github.io/aplik/';APP='../apps/h8_mid29.html'
V=[('why-1','שטח משולש'),('why-2','שטח משולש'),('why-3','שטח משולש'),('why-4','שטח משולש'),('why-5','פיתגורס'),('why-6','עיגול'),('why-7','עיגול')]
S=[[f'../share/h8kids/vid/{f}',t] for f,t in V]
h='''<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>רואים ומבינים · ח׳</title><meta property="og:type" content="website"><meta property="og:title" content="רואים ומבינים · מתמטיקה ח׳"><meta property="og:description" content="7 סרטונים קצרים. רק לוחצים ורואים."><meta property="og:image" content="__URL__share/h8kids/vid/why-og.jpg"><meta property="og:url" content="__URL__s/h8-films.html">
<style>*{box-sizing:border-box}html,body{height:100%}body{margin:0;background:#17382a;color:#fdfbf2;font-family:Assistant,Rubik,Arial,sans-serif;text-align:center}
.w{height:100vh;height:100dvh;max-width:560px;margin:0 auto;padding:10px 12px 8px;display:flex;flex-direction:column;gap:8px}
.top{font-size:20px;font-weight:700}.dots{display:flex;gap:6px;justify-content:center}.dots i{width:26px;height:8px;border-radius:9px;background:#3f6b56}.dots i.on{background:#ffe27a}
.v{position:relative;flex:1;min-height:0}video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
#pl{position:absolute;inset:0;margin:auto;width:104px;height:104px;border-radius:50%;border:0;background:#ffb43c;padding:0;cursor:pointer}#pl:after{content:"";position:absolute;top:28px;left:38px;border-style:solid;border-width:24px 0 24px 40px;border-color:transparent transparent transparent #17382a}
.go{display:block;width:100%;min-height:62px;padding:14px;font-family:inherit;font-weight:700;font-size:25px;line-height:1.3;border:0;border-radius:16px;background:#3f6b56;color:#fdfbf2;text-decoration:none;cursor:pointer}.go.lit{background:#8df0b0;color:#123324}
.b{display:flex;justify-content:space-between;align-items:center;font-size:13px;color:#b9d6c6;min-height:32px}.b button{background:none;border:0;color:#d5e8dc;font:inherit;font-size:16px;text-decoration:underline;padding:6px;cursor:pointer}
@media(orientation:landscape) and (max-height:500px){.w{max-width:none;display:grid;grid-template-columns:auto 1fr;grid-template-rows:auto auto 1fr auto;column-gap:16px}.v{grid-column:1;grid-row:1/5;width:52vw}.top,.dots,.go,.b{grid-column:2}.go{align-self:center}}</style></head><body><div class="w">
<div class="top" id="t"></div><div class="dots" id="d"></div><div class="v"><video id="v" playsinline preload="auto"></video><button id="pl" aria-label="הפעלת הסרטון"></button></div>
<button class="go" id="go">לסרטון הבא</button><div class="b"><button id="bk">חזרה</button><span>ערכה: רוני מודן · שחקים</span></div></div>
<script>var V=__V__,i=0,$=function(x){return document.getElementById(x)},v=$('v');
function show(play){v.poster=V[i][0]+'.jpg';v.src=V[i][0]+'.mp4';$('t').textContent=V[i][1];$('d').innerHTML=V.map(function(_,k){return '<i class="'+(k<=i?'on':'')+'"></i>'}).join('');
$('go').textContent=i<V.length-1?'לסרטון הבא':'עכשיו מתרגלים';$('go').className='go';$('pl').style.display='block';if(play)start()}
function start(){var p=v.play();if(p&&p.catch)p.catch(function(){$('pl').style.display='block'})}
v.onplaying=function(){$('pl').style.display='none'};v.onpause=function(){$('pl').style.display='block'};v.onended=function(){$('go').className='go lit';$('pl').style.display='block'};v.onclick=function(){v.pause()};$('pl').onclick=start;
$('go').onclick=function(){if(i<V.length-1){i++;show(1)}else location.href='__APP__'};$('bk').onclick=function(){if(i){i--;show(1)}else location.href='h8.html'};show()</script></body></html>'''
open(OUT,'w',encoding='utf8').write(h.replace('__URL__',URL).replace('__APP__',APP).replace('__V__',json.dumps(S,ensure_ascii=False)))
subprocess.run(['python3','tools/add_expiry.py','--until','2027-03-31',OUT],check=True)

# דף הבית לתלמיד: כפתורים גדולים ומרווחים, לפי מה עושים
C=[('רואים',[('h8-films.html','▶','סרטונים קצרים','משולש · פיתגורס · עיגול','y'),('../share/h8kids/videos.html','▶','עוד סרטונים','לכל נושא במבחן','')]),
 ('מתרגלים',[('../apps/h8_tri.html','△','שטח משולש','אפליקציה','o'),('../apps/h8_mid29.html','✓','מתאמנים למבחן','אפליקציה · כל הנושאים','b'),('../apps/h8_cyl.html','⌭','גליל: נפח ושטח','אפליקציה · הקבצה א1','p')]),
 ('מדפיסים',[('../share/h8kids/review.html','≡','דף חזרה','עם תשובות בסוף','')])]
CY='<svg width="28" height="32" viewBox="0 0 28 32" fill="none" stroke="currentColor" stroke-width="2.6"><ellipse cx="14" cy="6" rx="11" ry="4"/><path d="M3 6v20c0 2.2 4.9 4 11 4s11-1.8 11-4V6"/></svg>'
b=''.join('<h2>%s</h2>'%t+''.join(f'<a class="c {k}" href="{u}"><i>{ic if ic!=chr(0x232D) else CY}</i><span><b>{n}</b><small>{d}</small></span></a>' for u,ic,n,d,k in L) for t,L in C)
H=f'''<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>מוכנים למבחן · ח׳</title><meta property="og:type" content="website"><meta property="og:title" content="מוכנים למבחן · מתמטיקה ח׳"><meta property="og:description" content="סרטונים קצרים, אפליקציות ודף חזרה"><meta property="og:image" content="{URL}share/h8kids/vid/why-og.jpg"><meta property="og:url" content="{URL}s/h8.html">
<style>*{{box-sizing:border-box}}body{{margin:0;background:#17382a;color:#fdfbf2;font-family:Assistant,Rubik,Arial,sans-serif}}.w{{max-width:520px;margin:0 auto;padding:22px 20px 34px}}
header{{display:flex;justify-content:space-between;align-items:center;gap:12px}}header img{{height:44px;background:#fff;border-radius:10px;padding:5px 8px}}h1{{font-size:29px;line-height:1.25;margin:0}}.s{{font-size:19px;color:#ffe27a;margin:12px 0 0}}
h2{{font-size:20px;font-weight:600;color:#b9d6c6;margin:32px 0 12px}}.c{{display:flex;align-items:center;gap:18px;min-height:92px;padding:16px 20px;margin:0 0 16px;border-radius:20px;background:#28543f;color:inherit;text-decoration:none}}
.c i{{flex:none;width:54px;height:54px;border-radius:50%;background:#17382a;display:grid;place-items:center;font-style:normal;font-size:25px;font-weight:700}}.c b{{display:block;font-size:24px;line-height:1.25}}.c small{{font-size:17px;color:#d5e8dc}}
.y{{background:#ffe27a;color:#17382a}}.y i{{color:#ffe27a}}.y small{{color:#33513f}}.o i{{color:#ffb43c}}.b i{{color:#7cc8ff}}.p i{{color:#d9a6ff}}footer{{text-align:center;font-size:14px;color:#b9d6c6;margin-top:34px}}</style></head><body><div class="w">
<header><h1>מוכנים למבחן</h1><img src="../share/h8kids/logo.png" alt="שחקים"></header><p class="s">מתחילים בכפתור הצהוב</p>{b}<footer>ערכה: רוני מודן · שחקים</footer></div></body></html>'''
open('s/h8.html','w',encoding='utf8').write(H)
subprocess.run(['python3','tools/add_expiry.py','--until','2027-03-31','s/h8.html'],check=True)
