# בונה את solo.html: לוגיקה חדשה + הציור מהגרסה הקודמת
t=open('src.html',encoding='utf-8').read()
fonts='@@FONTS@@'
d=t[t.index("const cv=$('sea')"):t.index("requestAnimationFrame(draw);\n}\n</script>")]
def r(a,b,c=1):
    global d
    assert d.count(a)==c,(d.count(a),a); d=d.replace(a,b)
r("const Y=v=>{const h=H-ch;return 16+(M-v)*(h-32)/(2*M)};","const TOP=122,Y=v=>TOP+(M-v)*(H-ch-TOP-20)/(2*M), U=()=>Math.min(34,(H-ch-TOP)/9);")
r("const u=Math.min(26,(H-ch)/11*1.05);","const u=U();"); r("const u=Math.min(26,(H-ch)/11*1.05)/22;","const u=U()/22;")
r("ch=$('card').offsetHeight||104","ch=$('card').offsetHeight||190")
r("Math.sin(i*.035+T*(1+k*.4)+k*2)*2.4","Math.sin(i*.035+T*(1+k*.4)+k*2)*(2.4+6*danger*(1-dawn))")
r("x.lineTo(W,y0+4+k*5);x.lineTo(0,y0+4+k*5)","x.lineTo(W,y0+9+k*5);x.lineTo(0,y0+9+k*5)")
r("if($('start').style.display==='none'){const q=R[r];if(q){","if($('start').style.display==='none'){const q=R[r];if(q){\n  if(q.path&&mode==='move'&&!won){const a=Y(show),b=Y(q.goal),px=W*.5;x.strokeStyle='#ffe08a';x.lineWidth=3;x.setLineDash([3,7]);x.beginPath();x.moveTo(px,a);x.lineTo(px,b);x.stroke();x.setLineDash([]);const s=b>a?1:-1;x.fillStyle='#ffe08a';x.beginPath();x.moveTo(px,b);x.lineTo(px-9,b-12*s);x.lineTo(px+9,b-12*s);x.fill()}\n  if(mark!==null){x.fillStyle='#ffe08a55';x.fillRect(72,Y(mark)-13,W-72,26)}\n")
i=d.index("  if(q&&!q.trick&&!q.hide){const ay"); j=d.index("  if(fog){",i); d=d[:i]+d[j:]
d=d.replace("target(r,","target(q.icon,");assert d.count("dawnTo===1")==2;d=d.replace("dawnTo===1","lit")
r("!q.trick&&q.goal!==null)target","!q.dark&&q.goal!==null)target")
r(" if(q===4){"," if(q===6){x.fillStyle='#bfe3f5';x.beginPath();x.ellipse(0,0,25,12,0,0,7);x.moveTo(20,0);x.quadraticCurveTo(34,-2,40,-13);x.quadraticCurveTo(39,0,42,8);x.quadraticCurveTo(31,7,20,5);x.fill();x.fillStyle='#fff';x.beginPath();x.ellipse(-5,6,17,5,0,0,7);x.fill();x.fillStyle='#0b1f4b';x.beginPath();x.arc(-15,-1,2.4,0,7);x.fill()}\n if(q===5){x.fillStyle='#8d5730';x.beginPath();x.moveTo(-26,0);x.lineTo(26,0);x.lineTo(17,13);x.lineTo(-17,13);x.fill();x.fillStyle='#ffd9a8';x.beginPath();x.arc(0,-13,6,0,7);x.fill();x.fillStyle='#ff5b3a';x.fillRect(-7,-7,14,8);x.strokeStyle='#ff5b3a';x.lineWidth=3;x.beginPath();x.moveTo(5,-5);x.lineTo(14,-17+Math.sin(t*5)*3);x.stroke()}\n if(q===4){")
r("requestAnimationFrame(draw);if(!W)return;","requestAnimationFrame(draw);if(!W)return;if($('start').style.display==='none'&&!won)danger=Math.min(1,danger+.0004);")
svg=t[t.index(' <svg class="phone"',t.index('id="start"')):t.index('</svg>',t.index('id="start"'))+6]
cred='<div class="cred"><img alt="שחקים" src="@@LOGO@@">ערכה: רוני מודן</div>'
html='''<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>בלי חלון</title>
<style>
@@FONTS@@
:root{color-scheme:dark;--sun:#ffb52e}
*{box-sizing:border-box;margin:0;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
html,body{height:100%}
body{background:#060c22;color:#fff;font:700 18px/1.35 Rubik,Arial,sans-serif;overflow:hidden;user-select:none;-webkit-user-select:none}
#bot{position:relative;height:100vh;height:100dvh;max-width:560px;margin:auto;overflow:hidden}
#sea{position:absolute;inset:0;width:100%;height:100%;display:block}
#bub{position:absolute;top:10px;right:12px;left:62px;height:88px;background:#fff;color:#0b1f4b;border-radius:22px 4px 22px 22px;padding:6px 14px;display:grid;place-content:center;text-align:center;font-size:clamp(18px,5.3vw,23px);font-weight:900;line-height:1.22;text-wrap:balance}
#bub .n{color:#c2410c}bdi{white-space:nowrap}
#mute{position:absolute;top:10px;left:10px;width:44px;height:44px;border-radius:50%;background:#ffffff26;padding:0;min-height:0;box-shadow:none;color:#fff}#mute svg{width:24px;height:24px;display:block;margin:auto}
#card{position:absolute;inset:auto 0 0;height:196px;background:#07182e;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;padding:10px 14px}
button{font:900 22px/1 Rubik,Arial,sans-serif;color:#1b120c;background:var(--sun);border:0;border-radius:20px;min-height:58px;padding:0 24px;cursor:pointer;box-shadow:0 5px 0 #a86a00}
button:active{transform:translateY(4px);box-shadow:0 1px 0 #a86a00}
button:focus-visible{outline:3px solid #fff;outline-offset:2px}
.line{display:flex;align-items:center;justify-content:center;gap:16px;width:100%}
.line .yn{flex:1;max-width:112px;padding:0;min-height:66px;font-size:25px}
#mic{width:104px;height:104px;border-radius:50%;padding:0;flex:none;position:relative}
#mic svg{width:52px;height:52px;display:block;margin:auto}
#mic.on{background:#39b8ff;box-shadow:0 0 0 0 #39b8ff99;animation:p 1.1s infinite}
@keyframes p{to{box-shadow:0 0 0 26px #39b8ff00}}
#hint{font-size:19px;font-weight:900;min-height:26px;text-align:center}
#sw{background:none;box-shadow:none;color:#a9cfe6;font-size:15px;min-height:40px;padding:0 14px;text-decoration:underline}
.dial{display:grid;grid-template-columns:68px 1fr 68px;gap:10px;width:100%;max-width:330px}
.dial button{padding:0;height:62px}.dial svg{width:30px;height:30px;display:block;margin:auto}
#read{border-radius:18px;background:#000a;display:grid;place-content:center;text-align:center;font-size:15px;line-height:1.1}#read b{font-size:32px;font-weight:900}
#eq{position:absolute;left:14px;right:14px;top:31%;background:#fff;color:#0b1f4b;border-radius:26px;padding:16px 8px;display:none;direction:ltr;grid-auto-flow:column;justify-content:center;gap:0 14px;text-align:center;font-weight:900;font-size:clamp(34px,11vw,48px);line-height:1.1}
#eq.three{font-size:clamp(23px,7.6vw,34px);gap:0 9px}#eq span{white-space:nowrap;opacity:0;transform:scale(.6);transition:.45s}#eq span.in{opacity:1;transform:none}
#eq small{display:block;font-size:16px;margin-top:4px;color:#33506e;direction:rtl}
.a{color:#006a9e}.b{color:#b45309}.c{color:#0b7a34}
.cover{position:fixed;inset:0;z-index:9;background:linear-gradient(#0b1f4b 0 22%,#ff8b4a 38%,#0a4d74 38.2%,#04182c);display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center;padding:26px 22px 16px;overflow:auto}
.cover h1{font-size:clamp(54px,18vw,80px);line-height:.95;font-weight:900}.big{font-size:23px;line-height:1.35;font-weight:900;text-wrap:balance}
.phone{width:min(72vw,280px)}
.cred{display:flex;gap:10px;align-items:center;background:#fff;color:#1b2f3a;border-radius:99px;padding:5px 16px;font-size:14px}.cred img{height:30px}
a{color:#cfe9f7;font-size:16px;display:inline-block;padding:10px}
#end{display:none;justify-content:flex-start;gap:14px;background:#0a1433;padding-top:30px}#et{font-size:18px;color:#ffd24a;font-weight:900}#clue{font-size:clamp(23px,6.6vw,29px);line-height:1.3;font-weight:900;display:grid;gap:8px;text-wrap:balance}#clue b{color:#ffd24a}#cnt{font-size:18px}#bye{background:none;box-shadow:none;color:#cfe9f7;font-size:19px;min-height:46px}details{width:100%;max-width:380px}summary{padding:10px;font-size:16px;color:#a9cfe6;cursor:pointer}.lamps{display:flex;gap:9px}.lamps i{width:13px;height:13px;border-radius:50%;background:#ffffff2b}.lamps i.on{background:#ffd24a;box-shadow:0 0 12px #ffd24a}
#end h2{font-size:clamp(34px,10vw,46px);line-height:1.08;font-weight:900;text-shadow:0 2px 10px #0b1f4baa}
#sum{background:#fff;border-radius:22px;padding:14px 18px;color:#0b1f4b;font-size:18px;width:100%;max-width:380px;display:grid;gap:5px}#sum div{direction:ltr;font-size:25px;font-weight:900}
@media(max-height:700px){#card{height:172px;gap:5px}#mic{width:86px;height:86px}#bub{height:80px}.cover{padding-top:16px}.big{font-size:20px}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
</style>
</head>
<body>
<div id="bot"><canvas id="sea"></canvas><div id="bub" aria-live="polite"></div>
<button id="mute" aria-label="קול"></button><div id="eq"></div><div id="card"></div></div>
<div id="start" class="cover">
 <h1>בלי חלון</h1>
'''+svg+'''
 <div class="big" id="intro">נבו טס בסערה, והחלון שלו נשבר.<br>רק אתם רואים. דברו אליו!</div>
 <button id="go" style="width:100%;max-width:330px;font-size:26px;min-height:68px">מתחילים</button>
 <div style="font-size:14px;line-height:1.4;color:#cfe9f7">הגבירו את הקול. נבו מקשיב רק כשהעיגול כחול.<br>הדיבור הופך לטקסט בשירות של הדפדפן. אפשר לשחק גם בלי לדבר.</div>
 <div><a href="two.html">משחקים בשניים</a><a id="zero" role="button" tabindex="0" style="display:none;text-decoration:underline">להתחיל מההתחלה</a></div>
 '''+cred+'''
</div>
<div id="end" class="cover"><div id="et"></div><div id="clue"></div><div id="town" style="width:100%"></div><div id="cnt"></div><button id="again" style="width:100%;max-width:330px"></button><button id="bye">די להיום</button><details><summary>החשבון שעשיתם הלילה</summary><div id="sum"></div></details>'''+cred+'''</div>
<script>
{
const $=i=>document.getElementById(i),M=5,wait=ms=>new Promise(f=>setTimeout(f,ms));
const n=v=>v<0?'−'+-v:''+v,B=v=>`<bdi dir="ltr" class="n">${n(v)}</bdi>`;
const NUM=['אֶפֶס','אַחַת','שְׁתַּיִם','שָׁלוֹשׁ','אַרְבַּע','חָמֵשׁ','שֵׁשׁ','שֶׁבַע','שְׁמוֹנֶה','תֵּשַׁע'];
const spoken=v=>(v<0?'מִינוּס ':'')+NUM[Math.abs(v)];
// path: רואים חץ מנבו אל היעד. רק בשתי המשימות הראשונות
const FIRST=[
 {pos:2,goal:0,icon:5,path:1,ask:'אני לא רואה כלום! הסירה מתחתיי.<br>תגידו לי: תרד [2]',hint:'לחצו ואמרו: ״תרד 2״',yes:'שמעתי אתכם! הוא איתי.'},
 {pos:3,goal:-1,icon:0,path:1,ask:'יש צוללן מתחת למים!<br>כמה לרדת?',hint:'ספרו קווים, ואמרו לנבו',yes:'תפסתי אותו! רק בזכותכם.'},
 {pos:-4,goal:2,icon:1,ask:'מישהו תלוי על מצנח, מעליי!<br>כמה לעלות?',hint:'ספרו קווים, ואמרו לנבו',yes:'המצנח אצלי! ממשיכים.'},
 {pos:-2,goal:-5,icon:2,trick:true,dark:1,k:-3,claim:1,ans:-5,ask:'אני בגובה [-2]. ארד [3],<br>ואגיע לגובה [1]. נכון?',hint:'נבו צודק?',yes:'עכשיו הבנתי. תודה שתיקנתם אותי!'},
 {pos:-3,goal:4,icon:3,fog:1,ask:'ערפל! אני בגובה [-3].<br>הכדור הפורח בגובה [4]. כמה לעלות?',hint:'חשבו, ואמרו לנבו',yes:'בתוך הערפל, סמכתי רק עליכם.'},
 {pos:4,goal:null,icon:4,hide:true,ask:'עכשיו אתם תאתגרו אותי!<br>איפה להחביא את המפתח?',hint:'געו בגובה מתחת למים',yes:'המפתח! רצים למגדלור!'}];
// ---------- משמרות, תעלומה והתאמה לרמה ----------
const rn=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[rn(0,a.length-1)];
const YES=['יש! הוא איתי.','מצאתי! בזכותכם.','הגעתי בזמן. תודה!','איך עשיתם את זה?!','יופי, ממשיכים!'];
let save={shift:0,saved:0,skill:0};try{save={...save,...JSON.parse(localStorage.blichalon||'{}')}}catch(e){}
const keep=()=>{try{localStorage.blichalon=JSON.stringify(save)}catch(e){}};
const icon4=g=>g<0?pick([0,2]):g===0?5:pick([1,3]),NAME=['צוללן','תיבה במצנח','תיבה','כדור פורח','מפתח','סירה','גור לווייתנים'];NAME[1]='מישהו על מצנח';NAME[2]='קופסה שחורה';
function gap(){const mx=4+save.skill*1.7,mn=2+save.skill;let a,b;do{a=rn(-5,5);b=rn(-5,5)}while(Math.abs(a-b)<mn||Math.abs(a-b)>mx||(save.skill&&a*b>0));return[a,b]}
const G={
 move(dir){const[a,b]=gap(),i=icon4(b);return{pos:a,goal:b,icon:i,path:save.skill<1,ask:`${pick(['אני שומע מישהו!','קריאת מצוקה!','מהר, יש כאן מישהו!'])} ${NAME[i]}.<br>${dir?(b>a?'כמה לעלות?':'כמה לרדת?'):'לאן לטוס, וכמה?'}`,hint:'ספרו קווים, ואמרו לנבו',yes:pick(YES)}},
 fog(dir){const[a,b]=gap(),i=icon4(b);return{pos:a,goal:b,icon:i,fog:1,ask:`ערפל! אני בגובה [${a}].<br>${NAME[i]} בגובה [${b}]. ${dir?(b>a?'כמה לעלות?':'כמה לרדת?'):'לאן, וכמה?'}`,hint:'חשבו, ואמרו לנבו',yes:'בלי לראות כלום! '+pick(['אתם אלופים.','איזה ראש.'])}},
 bluff(){let a,k,s,c;const ok=Math.random()<.4;do{a=rn(-4,4);k=(a>0||Math.random()<.5?-1:1)*rn(2,6);s=a+k;c=ok?s:a<0&&k<0?a-k:-s}while(!a||Math.abs(s)>5||!s||Math.abs(c)>5||(!ok&&c===s)||(a>0&&s>0));return{pos:a,goal:s,icon:2,trick:true,dark:1,k,claim:c,ans:s,ask:`אני בגובה [${a}]. ${k<0?'ארד':'אעלה'} [${Math.abs(k)}],<br>ואגיע לגובה [${c}]. נכון?`,hint:'נבו צודק?',yes:ok?'ידעתי! אני לומד מכם.':'טוב שעצרתם אותי!'}},
 two(){let a,b,c,m;do{a=rn(-4,3);b=pick([-1,1])*rn(2,5);c=-Math.sign(b)*rn(2,6);m=a+b}while(Math.abs(m)>5||Math.abs(m+c)>5||m+c===a||!m||m*(m+c)>0);return{pos:a,goal:m+c,icon:2,two:1,dark:1,b,c,ans:m+c,ask:`אני בגובה [${a}]. ${b>0?'אעלה':'ארד'} [${Math.abs(b)}],<br>ואז ${c>0?'אעלה':'ארד'} [${Math.abs(c)}]. איפה אהיה?`,hint:'געו בגובה, או אמרו אותו',yes:'בדיוק לשם הגעתי!'}},
 start(){let e,b,a;do{e=rn(-4,4);b=pick([-1,1])*rn(2,6);a=e-b}while(Math.abs(a)>5||!a||!e||a*e>0);return{pos:e,goal:a,icon:2,back:1,dark:1,b,ans:a,ask:`הפנס נפל לי איפה שהתחלתי!<br>${b>0?'עליתי':'ירדתי'} [${Math.abs(b)}] והגעתי לגובה [${e}]. איפה התחלתי?`,hint:'געו בגובה, או אמרו אותו',yes:'הפנס! איך ידעתם?!'}}};
const PLAN=[null,['move1','move1','bluff','move','move'],['two','bluff','fog1','two','two'],['start','fog','start','bluff','two'],['fog','start','bluff','two','calf']];
const CLUE=[
 ['המפתח מסתובב, אבל המגדלור נשאר חשוך.','מישהו כיבה אותו <b>מבפנים</b>.','מי היה שם בלילה?'],
 ['בקופסה השחורה יש הקלטה:','<b>״אל תדליקו את האור. בבקשה.״</b>','הקול הזה מוכר לנבו. של מי הוא?'],
 ['זאת נועה! היא כיבתה את המגדלור.','ומתחת למים נשמעת <b>שירה מוזרה</b>.','על מי נועה מנסה לשמור?'],
 ['גור לווייתנים לכוד במפרץ.','האור סנוור אותו, ולכן נועה <b>כיבתה</b>.','איך מצילים גם אותו וגם את הספינות?'],
 ['הגור חזר לאמא שלו, לים הפתוח.','נועה ונבו הדליקו את האור <b>ביחד</b>.','עכשיו כל לילה מישהו צריך אתכם.']];
const SHIFT=['הלילה הראשון','קריאות מצוקה','ההקלטה','השירה מהמעמקים','הלילה האחרון'];
const calf=()=>({pos:4,goal:-5,icon:6,ask:'הגור! הוא ממש למטה.<br>לאן לטוס, וכמה?',hint:'קודם עד 0, ואז ממשיכים',yes:'הוא שוחה אחריי. הוא חופשי!'});
function build(){if(!save.shift){R=FIRST;return}const p=PLAN[save.shift]||[pick(['move','fog']),'bluff',pick(['two','start']),'fog',pick(['two','start'])];R=p.map(k=>k)}
const mission=k=>typeof k!=='string'?k:k==='calf'?calf():G[k.replace('1','')](k.endsWith('1'));
let R=FIRST,lit=false,miss=0,streak=0;
let r=0,pos=2,show=2,fog=0,won=false,dawn=0,dawnTo=0,fx=[],log=[],T=0,danger=0,mark=null,mode='',d=0,part={},voice=true,talk=false,turn=0,idle=0,def=0;
// ---------- צלילים: רוח, דופק, סונאר ----------
let ac,out,wind,mute=false;
function audio(){try{ac=new(window.AudioContext||webkitAudioContext)();out=ac.createGain();out.gain.value=.8;out.connect(ac.destination);
 const b=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),a=b.getChannelData(0);let l=0;for(let i=0;i<a.length;i++){l=(l+.03*(Math.random()*2-1))/1.03;a[i]=l*3}
 const s=ac.createBufferSource(),f=ac.createBiquadFilter(),o=ac.createOscillator(),og=ac.createGain();s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=420;o.frequency.value=.12;og.gain.value=180;o.connect(og).connect(f.frequency);wind=ac.createGain();wind.gain.value=.16;s.connect(f).connect(wind).connect(out);s.start();o.start();beat()}catch(e){ac=null}}
function tone(f,t,g,type='sine',at=0,to){if(!ac)return;const o=ac.createOscillator(),v=ac.createGain(),s=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,s);if(to)o.frequency.exponentialRampToValueAtTime(to,s+t);v.gain.setValueAtTime(.0001,s);v.gain.exponentialRampToValueAtTime(g,s+.02);v.gain.exponentialRampToValueAtTime(.0001,s+t);o.connect(v).connect(out);o.start(s);o.stop(s+t+.05)}
function beat(){if(ac&&!won&&mode&&dawnTo<1){tone(62,.16,.32,'sine',0,42);tone(56,.18,.22,'sine',.19,38)}if(wind)wind.gain.setTargetAtTime(.05+.16*danger*(1-dawn)+.09*(1-dawn),ac.currentTime,.6);setTimeout(beat,1150-430*danger)}
const vol=v=>{if(out)out.gain.setTargetAtTime(mute?0:v,ac.currentTime,.08)};
const chord=(a)=>a.forEach((f,i)=>tone(f,1.6,.13,'triangle',i*.11));
// ---------- נבו מדבר ----------
let vo;const pickVoice=()=>{try{vo=speechSynthesis.getVoices().find(v=>/^(he|iw)/i.test(v.lang))}catch(e){}};pickVoice();try{speechSynthesis.onvoiceschanged=pickVoice}catch(e){}
function say(t){const id=++turn;clearTimeout(idle);stopMic();
 $('bub').innerHTML='<div>'+t.replace(/\\[(-?\\d)\\]/g,(_,v)=>B(+v))+'</div>';
 const s=t.replace(/<br>/g,' ').replace(/\\[(-?\\d)\\]/g,(_,v)=>spoken(+v)).replace('תרד','תֵּרֵד').replace('ארד','אֵרֵד');
 return new Promise(ok=>{let done=false;const end=()=>{if(done)return;done=true;talk=false;vol(.8);ok(id===turn)};
  const max=setTimeout(end,900+s.length*(vo&&!mute?95:38));
  if(mute||!vo)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(s);u.lang='he-IL';u.voice=vo;u.rate=1;u.pitch=.85;u.onstart=()=>{talk=true;vol(.28)};u.onend=u.onerror=()=>{clearTimeout(max);end()};speechSynthesis.speak(u)}catch(e){}})}
// ---------- נבו מקשיב ----------
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null,worked=false,fails=0;if(!SR)voice=false;
const MIC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="8.500" y="2.500" width="7" height="12" rx="3.500" fill="currentColor"/><path d="M5 11.500a7 7 0 0 0 14 0M12 18.500V22"/></svg>';
function stopMic(){if(rec){const x=rec;rec=null;try{x.abort()}catch(e){}}const m=$('mic');if(m)m.classList.remove('on')}
function hint(t){const h=$('hint');if(h)h.innerHTML=t}
function listen(){if(!SR||rec||!['move','yn','level','hide'].includes(mode))return;try{speechSynthesis.cancel()}catch(e){}
 const x=rec=new SR();x.lang='he-IL';x.interimResults=true;x.maxAlternatives=5;let last=[],used=false;
 const use=a=>{if(used||rec!==x)return;const k=a.find(understand);if(k===undefined)return;used=true;worked=true;fails=0;hint('שמעתי: ״'+k.replace(/[<>&]/g,'')+'״');stopMic();act(understand(k))};
 x.onstart=()=>{if(rec!==x)return;$('mic')&&$('mic').classList.add('on');hint('נבו מקשיב…');vol(.12)};
 x.onresult=e=>{const q=e.results[e.results.length-1];last=[...q].map(z=>z.transcript.trim());if(q.isFinal)use(last)};
 x.onerror=e=>{if(rec!==x)return;if(e.error==='not-allowed'||e.error==='service-not-allowed'||e.error==='audio-capture'){voice=false;stopMic();panel('אין מיקרופון. משחקים עם החצים')}};
 x.onend=()=>{if(rec!==x)return;if(last.length)use(last);if(used)return;stopMic();vol(.8);fails++;
  if(last.length)hint('לא הבנתי. נסו: ״תרד 3״ או ״תעלה 3״');else hint(fails>1?'לחצו על העיגול ודברו':R[r].hint);if(fails>2){voice=false;panel('אפשר גם עם החצים')}};
 try{x.start()}catch(e){stopMic()}}
const W1={אפס:0,אחת:1,אחד:1,שתיים:2,שתים:2,שניים:2,שנים:2,שתי:2,שני:2,שלוש:3,שלושה:3,ארבע:4,ארבעה:4,חמש:5,חמישה:5,שש:6,שישה:6,שבע:7,שבעה:7,שמונה:8,תשע:9,תשעה:9};
function understand(s){s=' '+s.replace(/[.,!?״"׳']/g,' ').replace(/[−–—]/g,'-').replace(/\\s+/g,' ')+' ';
 let v=null,m=s.match(/(\\d+)/);if(m)v=+m[1];else for(const w of s.split(' ')){const k=w.replace(/^[בלהו]/,'');if(w in W1||k in W1){v=w in W1?W1[w]:W1[k];break}}
 const neg=/ [בלה]?מינוס | -\\d/.test(s),dn=/ (ת?רד|תרדי|תרדו|רדי|רדו|לרדת|יורד|יורדים|ירידה|תוריד|להוריד|למטה|מטה|ארד|נרד|טרד) /.test(s),up=/ (ת?עלה|תעלי|תעלו|עלי|עלו|לעלות|עולה|עולים|עלייה|עליה|למעלה|מעלה|אעלה|נעלה|תאלה) /.test(s);
 const no=/ (לא|טועה|טעות|טעית) /.test(s),yes=/ (כן|נכון|צודק|בטח) /.test(s);
 if(mode==='yn')return no?{yn:0}:yes?{yn:1}:undefined;
 if(mode==='level'||mode==='hide')return v===null||v>5?undefined:{level:neg?-v:v,neg};
 if(v===null&&!dn&&!up)return;if(v!==null&&v>9)return;return{v,dir:dn?-1:up?1:0,neg}}
// ---------- לוח תחתון: תמיד דבר אחד גדול ----------
const TRI=u=>`<svg viewBox="0 0 24 24"><path d="${u?'M12 3 22 17H2z':'M12 21 2 7h20z'}" fill="currentColor"/></svg>`;
function panel(h){const yn=mode==='yn',mv=mode==='move',lv=mode==='level'||mode==='hide';let a='';
 const mic=voice?`<button id="mic" data-k="mic" aria-label="לדבר אל נבו">${MIC}</button>`:'';
 if(yn)a=`<div class="line"><button class="yn" data-k="y">כן</button>${mic}<button class="yn" data-k="n">לא</button></div>`;
 else if(mv&&!voice)a=`<div class="dial"><button data-k="up" aria-label="למעלה">${TRI(1)}</button><div id="read"></div><button data-k="dn" aria-label="למטה">${TRI(0)}</button></div><button data-k="fly" style="min-width:220px">זוז, נבו!</button>`;
 else a=mic;
 $('card').innerHTML=`<div id="hint">${h||(!voice&&!r?'לחצו פעמיים על החץ למטה, ואז ״זוז, נבו!״':R[r].hint)}</div>${a}${SR&&mv?`<button id="sw" data-k="sw">${voice?'בלי לדבר':'לדבר אל נבו'}</button>`:''}`;d=0;read()}
function read(){const e=$('read');if(e)e.innerHTML=d?`<b>${Math.abs(d)}</b>${d>0?'למעלה':'למטה'}`:'כמה?'}
const quiet=h=>{$('card').innerHTML=`<div id="hint">${h||''}</div>`};
// נבו שואל, ואז מקשיב
async function ask(t,m,h){mode='wait';quiet();const p=say(t);mode=m;part={};def=/לעלות או/.test(t)?0:/כמה (עוד )?לרדת/.test(t)?-1:/כמה לעלות/.test(t)?1:0;panel(h);if(await p){if(worked&&voice&&mode===m&&!rec)listen();nudge()}}
function nudge(){clearTimeout(idle);idle=setTimeout(async()=>{if(rec||mode!=='move')return;const g=R[r].goal,up=g>pos;const p=say(pos*g<0?`אני מחזיק מעמד. קודם עד [0].<br>ואז עוד כמה?`:`אני עוד מחזיק. ספרו איתי:<br>כמה קווים ${up?'למעלה':'למטה'}?`);await p},22000)}
// ---------- תנועה ----------
const ring=c=>{for(let i=0;i<3;i++)fx.push({t:performance.now()+i*220,v:show,c})};
function slide(to){return new Promise(ok=>{const a=show,g=R[r].goal,D=Math.max(700,Math.abs(to-a)*480),t0=performance.now();let was=show,lev=Math.round(show);
 const f=t=>{const k=Math.min(1,Math.max(0,(t-t0)/D));show=a+(to-a)*k;const l=Math.round(show);
  if(l!==lev){lev=l;const near=g===null?3:Math.abs(l-g);tone(980-near*70,.5,.16)}
  if(was*show<0||(was&&!show&&k<1)){const s=show;show=0;ring('#d9f6ff');show=s;tone(300,.5,.12,'triangle',0,90)}if(show)was=show;
  k<1?requestAnimationFrame(f):(show=pos=to,ok())};requestAnimationFrame(f)})}
async function fly(dd){const q=R[r],a=pos,to=pos+dd;clearTimeout(idle);
 if(!dd)return ask('כמה לזוז?','move');
 if(Math.abs(to)>M){return ask('עצרתי! זה מחוץ למפה.<br>אני בגובה ['+pos+'].','move','ספרו שוב, לאט')}
 mode='fly';fog=0;quiet(dd<0?`יורדים ${-dd}…`:`עולים ${dd}…`);await slide(to);
 if(to===q.goal)return win(a,dd);
 if(++miss>1&&!q.hide)q.path=1;
 const near=Math.abs(to-q.goal)===1;
 ask(near?`קרוב! אני בגובה [${to}].<br>לעלות או לרדת?`:`אין פה אף אחד! אני בגובה [${to}].<br>לעלות או לרדת, וכמה?`,'move','ספרו מנבו עד היעד')}
async function count(a,k){mode='count';quiet('סופרים ביחד');const u=Math.sign(k);await say(`בואו נספור ביחד. ${u<0?'למטה':'למעלה'}.`);for(let i=1;i<=Math.abs(k);i++){mark=a+i*u;tone(520+i*u*45,.5,.2);$('bub').innerHTML='<div>'+i+'</div>';if(vo&&!mute)try{const u=new SpeechSynthesisUtterance(NUM[i]);u.lang='he-IL';u.voice=vo;u.pitch=.85;speechSynthesis.speak(u)}catch(e){}await wait(950)}}
async function act(o){if(!o)return;clearTimeout(idle);const q=R[r];
 const again='געו בגובה, או אמרו אותו';
 if(mode==='yn'){ if(q.trick){const right=q.claim===q.ans;
   if(o.yn&&right){mode='fly';quiet('בודקים…');await say('בודק…');await slide(q.ans);return win(q.pos,q.k)}
   if(!o.yn&&!right)return ask('רגע… אז לאן אגיע?','level',again);
   miss++;await count(q.pos,q.k);mark=null;return ask('איפה עצרנו?','level',again)}
  if(q.hide){if(o.yn){mode='fly';quiet('יורדים '+-q.goal+'…');await slide(4+q.goal);return ask(`אין פה מפתח! אני בגובה [${pos}].<br>כמה עוד לרדת?`,'move','ספרו מנבו עד המפתח')}return ask('צודקים. אז כמה לרדת<br>בסך הכול?','move','קודם עד 0, ואז ממשיכים')}}
 if(mode==='level'){const v=o.level,hit=v===q.ans;
  if(hit){mode='fly';quiet('בודקים…');await say(`גובה [${q.ans}]? בודק…`);
   if(q.two){await slide(q.pos+q.b);await wait(250);await slide(q.ans);return win(q.pos,q.b,q.c)}
   await slide(q.ans);return q.back?win(q.ans,q.b,null,q.pos):win(q.pos,q.k)}
  miss++;
  if(q.two){await count(q.pos,q.b);const m=q.pos+q.b;return ask(`אחרי הצעד הראשון אני בגובה [${m}].<br>עכשיו ${q.c>0?'אעלה':'ארד'} [${Math.abs(q.c)}]. איפה אהיה?`,'level',again)}
  if(q.back){await say(q.b>0?'עליתי, אז חוזרים אחורה: למטה.':'ירדתי, אז חוזרים אחורה: למעלה.');await count(q.pos,-q.b);mark=null;return ask('אז איפה התחלתי?','level',again)}
  await say(v*q.ans<0?'זה בצד השני של פני הים.':'לא שם.');await count(q.pos,q.k);mark=null;return ask('איפה עצרנו?','level',again)}
 if(mode==='hide'){const g=-Math.abs(o.level);if(!g)return ask('מתחת למים! באיזה גובה?','hide');q.goal=g;tone(700,.6,.15);return ask(`המפתח בגובה [${g}]. אני בגובה [4].<br>אז מספיק לרדת [${-g}]. נכון?`,'yn','נבו צודק?')}
 if(mode==='move'){if(o.v!==null&&o.v!==undefined)part.v=o.v;if(o.dir)part.dir=o.dir;
  if(o.neg&&!o.dir){if(-o.v===q.goal){part={};return ask(`[${q.goal}] זה הגובה. ואני בגובה [${pos}].<br>כמה לרדת?`,'move','ספרו קווים')}part.dir=-1}
  if(part.v!==undefined&&!part.dir&&def)part.dir=def;
  if(part.v!==undefined&&part.dir){const dd=part.v*part.dir;part={};return fly(dd)}
  const keep={...part};await ask(part.v!==undefined?`[${part.v}] למעלה או למטה?`:part.dir<0?'לרדת, הבנתי. כמה?':'לעלות, הבנתי. כמה?','move',part.v!==undefined?'למעלה או למטה?':'כמה קווים?').catch(()=>{});if(mode==='move'&&!Object.keys(part).length)part=keep}}
async function win(a,dd,c2=null,end=pos){won=true;mode='won';danger=0;mark=null;const L=R.length,fin=r===L-1,first=!miss;
 streak=first?streak+1:0;save.saved++;save.skill=Math.max(0,Math.min(3,save.skill+(first?.34:-.34)));if(!save.shift)save.skill=Math.min(save.skill,1);keep();
 const P=v=>v<0?`(${n(v)})`:v;log.push(`<span class="a">${n(a)}</span> + <span class="b">${P(dd)}</span>${c2!==null?` + <span class="b">${P(c2)}</span>`:''} = <span class="c">${n(end)}</span>`);
 ring(first?'#ffd24a':'#8df0a6');const up=2**(Math.min(streak,7)/12);chord((fin?[262,330,392,523,659]:[392,494,587]).map(f=>f*up));lit=save.shift>4||(save.shift===4&&fin);dawnTo=lit&&fin?1:(r+1)/L*.7;quiet();
 const E=$('eq');E.innerHTML=`<span class="a">${n(a)}<small>היינו</small></span>${[dd,c2].filter(v=>v!==null).map(v=>`<span class="b">+ ${P(v)}<small>${v<0?'ירדנו':'עלינו'} ${Math.abs(v)}</small></span>`).join('')}<span class="c">= ${n(end)}<small>הגענו</small></span>`;
 const p=say(R[r].yes);await Promise.all([p,wait(700)]);E.className=c2!==null?'three':'';E.style.top=pos<0?'29%':'50%';E.style.display='grid';for(const s of E.children){await wait(60);s.classList.add('in');tone(620,.3,.1);await wait(560)}
 $('card').innerHTML=`<div id="hint">${first?(streak>1?`בול! ${streak} ברצף`:'בול!'):'לא ויתרתם. עוד מישהו ניצל!'}</div><div class="lamps">${R.map((_,i)=>`<i class="${i<=r?'on':''}"></i>`).join('')}</div><button data-k="next" style="width:100%;max-width:330px;min-height:68px;font-size:25px">${fin?(save.shift>4?'חוזרים לנמל':'מה קרה במגדלור?'):'למשימה הבאה'}</button>`}
async function load(first){const q=R[r]=mission(R[r]);miss=0;$('eq').style.display='none';won=false;mark=null;fails=0;if(q.hide)q.goal=null;if(first)pos=show=q.pos;else if(pos!==q.pos){mode='fly';quiet('נבו ממריא…');await slide(q.pos)}
 fog=q.fog?1:0;ask(q.ask,q.trick?'yn':q.hide?'hide':q.two||q.back?'level':'move')}
$('card').onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;
 if(k==='mic')return rec?stopMic():listen();if(k==='y'||k==='n'){stopMic();return act({yn:+(k==='y')})}
 if(k==='up'||k==='dn'){d=Math.max(-9,Math.min(9,d+(k==='up'?1:-1)));tone(k==='up'?560:420,.12,.1);clearTimeout(idle);return read()}
 if(k==='fly'){if(d)fly(d);else hint('בחרו כמה, בחצים');return}
 if(k==='sw'){stopMic();voice=!voice;return panel()}
 if(k==='next'){r++;if(r<R.length)load();else finish()}};
// ---------- הנמל: מה השתנה בזכותי, ורמז אחד בתעלומה ----------
function town(){const N=Math.min(36,save.saved);let h='',k=0;const c=['#e4573d','#f0a53a','#2f8f8b','#5b7fc4','#a765b3','#79a85a'];
 for(let i=0;i<9;i++){const x=8+i*36,H=46+((i*37)%5)*11;h+=`<rect x="${x}" y="${130-H}" width="31" height="${H}" fill="${c[i%6]}"/><path d="M${x-2} ${130-H}h35l-17-14z" fill="#1c2338"/>`;for(let w=0;w<4;w++){const on=[0,5,2,7,4,1,8,3,6].indexOf(i)+w*9<N;h+=`<rect x="${x+5+(w%2)*13}" y="${138-H+(w>1?17:0)}" width="8" height="10" rx="1" fill="${on?'#ffe48a':'#17203a'}"/>`}}
 return `<svg viewBox="0 0 336 150" style="width:100%;max-width:400px" role="img" aria-label="חלונות מוארים בנמל: ${N}">${h}<rect y="130" width="336" height="20" fill="#0c4a6b"/></svg>`}
function finish(){const s=save.shift,c=CLUE[Math.min(s,4)],free=s>4;stopMic();clearTimeout(idle);mode='';
 $('et').textContent=free?'עוד לילה שקט':'רמז '+(s+1)+' מתוך 5';
 $('clue').innerHTML=free?`<p>הלילה הצלתם עוד ${R.length}.</p><p><b>הנמל מאיר בזכותכם.</b></p>`:c.map(x=>`<p>${x}</p>`).join('');
 $('town').innerHTML=town();$('cnt').textContent=`${save.saved} ניצלו. ${save.saved} חלונות נדלקו בנמל.`;if(save.saved>36)$('cnt').textContent=`${save.saved} ניצלו. כל הנמל מאיר!`;
 $('sum').innerHTML=log.map(l=>`<div>${l}</div>`).join('');save.shift=Math.min(5,s+1);keep();
 $('again').textContent=s>=4?'עוד לילה אחד':'ללילה הבא: '+SHIFT[s+1];$('again').style.display=$('bye').style.display='';$('end').style.display='flex';$('end').scrollTop=0;
 say(free?'עוד לילה שקט. תודה.':c.join(' ').replace(/<[^>]+>/g,''))}
function begin(){build();log=[];r=0;streak=0;dawn=dawnTo=danger=0;lit=save.shift>4;$('end').style.display='none';load(true)}

$('sea').onclick=e=>{if(mode!=='level'&&mode!=='hide')return;const y=e.clientY-$('sea').getBoundingClientRect().top;let b=0;for(let v=-M;v<=M;v++)if(Math.abs(Y(v)-y)<Math.abs(Y(b)-y))b=v;if(mode==='hide'&&b>=0)return hint('מתחת למים!');stopMic();act({level:b})};
const icon=()=>{$('mute').innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/>${mute?'<path d="m17 9 5 6m0-6-5 6"/>':'<path d="M17 8.500a5 5 0 0 1 0 7"/>'}</svg>`};icon();
$('mute').onclick=()=>{mute=!mute;icon();vol(.8);if(mute)try{speechSynthesis.cancel()}catch(e){}};
$('go').onclick=()=>{audio();$('start').style.display='none';begin()};
if(save.shift){$('go').textContent=save.shift>4?'יוצאים ללילה חדש':'ממשיכים: '+SHIFT[save.shift];$('intro').innerHTML=`נבו חיכה לכם.<br>${save.saved} כבר ניצלו בזכותכם.`;$('zero').style.display=''}
$('zero').onclick=()=>{save={shift:0,saved:0,skill:0};keep();location.reload()};
$('again').onclick=begin;
$('bye').onclick=()=>{$('et').textContent='לילה טוב';$('clue').innerHTML='<p><b>נבו שומר לכם את המקום.</b></p><p>אפשר לסגור. הכול נשמר.</p>';$('again').style.display=$('bye').style.display='none';say('לילה טוב. אשמור לכם את המקום.')};
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopMic();try{speechSynthesis.cancel()}catch(e){}if(ac)ac.suspend()}else if(ac)ac.resume()});
if(location.hash==='#bdika')window.BL={say,spoken,get s(){return{mode,q:R[r],r,pos,save,miss,streak,lit}},G,skill:v=>save.skill=v,FIRST,CLUE,calf};
// ---------- ציור ----------
'''+d+'''requestAnimationFrame(draw);
}
</script>
</body>
</html>
'''
open('solo.html','w',encoding='utf-8').write(html)
