/* המסך: בית, הסבר, מילון, שאלות. מסך אחד בכל רגע, כפתור ראשי אחד */
{
const $=i=>document.getElementById(i), KEY="roni-hagova-1";
let S={},mem;try{S=JSON.parse(localStorage.getItem(KEY)||"{}")}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
CALM=matchMedia("(prefers-reduced-motion: reduce)").matches;
let V={m:"home"},clip=null,t=0,play=false,hold=0,li=-1,last=0,slow=false,talking=false,lc=0,guard=0;
const math=s=>rich(s), btn=(id,s,c="")=>`<button id="${id}" class="${c}">${s}</button>`;
const on=(id,f)=>{const b=$(id);if(b)b.onclick=f};
/* קול: הקול העברי הכי טבעי שיש במכשיר. הדף עובד גם בלי קול */
const SS=window.speechSynthesis;let voice=S.voice!==0,noHe=!SS,vc=null,run=0;
function pickVoice(){if(!SS)return;const L=SS.getVoices(),sc=v=>(/natural|neural|online|enhanced|premium|siri/i.test(v.name)?4:0)+(/google/i.test(v.name)?2:0)+(/carmit|hila|avri|asaf/i.test(v.name)?1:0);vc=L.filter(v=>/^(he|iw)/i.test(v.lang)).sort((a,b)=>sc(b)-sc(a))[0]||null;if(vc)noHe=false;else if(L.length)noHe=true;voUI()}
if(SS){pickVoice();if(SS.addEventListener)SS.addEventListener("voiceschanged",pickVoice);else SS.onvoiceschanged=pickVoice}
function hush(){run++;talking=false;try{SS&&SS.cancel()}catch(e){}}
function noVoice(){noHe=true;hush();voUI();tip("אין במכשיר הזה קול בעברית. הכול עובד גם בלי קול.")}
/* מקריא משפט אחרי משפט. force: לחיצה על הרמקול של שורה אחת */
let keep=[];
function say(s,force){hush();if(!SS||noHe||!(voice||force)){if(force)noVoice();return}
  const my=run,L=SAY.text(s).match(/[^.?!]+[.?!]*/g)||[];if(!L.length)return;talking=true;let heard=false;
  keep=L.map((x,i)=>{const u=new SpeechSynthesisUtterance(x);u.lang="he-IL";if(vc)u.voice=vc;u.rate=slow?.8:.95;u.onstart=()=>{heard=true};u.onend=()=>{if(my===run&&i===L.length-1)talking=false};u.onerror=e=>{if(my!==run)return;talking=false;if(/language-unavailable|voice-unavailable|synthesis-unavailable/.test(e.error||""))noVoice()};return u});
  keep.forEach(u=>SS.speak(u));
  setTimeout(()=>{if(my===run&&!heard)noVoice()},5000);setTimeout(()=>{if(my===run)talking=false},5000+L.join(" ").length*130*(slow?1.3:1))}
function tip(x){const e=$("tip");e.textContent=x;e.className="on";clearTimeout(tip.t);tip.t=setTimeout(()=>{e.className=""},6000)}
const ICON=on=>`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>${on?'<path d="M16 9q3 3 0 6M18.5 6.500q5.500 5.500 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>':'<path d="M16.500 9.500l5 5M21.500 9.500l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'}</svg>`;
const voBtn=()=>btn("vo",ICON(voice&&!noHe)+"<span>קול</span>","q vo"+(voice&&!noHe?" on":""));
function voUI(){const b=document.getElementById("vo");if(!b)return;const on=voice&&!noHe;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on);b.setAttribute("aria-label",on?"קול פועל. לחיצה מכבה":"קול כבוי. לחיצה מפעילה");b.innerHTML=ICON(on)+"<span>"+(b.dataset.long?(on?"קול פועל":"קול כבוי"):"קול")+"</span>"}
/* מה להקריא במסך הזה: line() נקבע בכל מסך */
let line=()=>"";
function voOn(){voUI();on("vo",()=>{if(noHe)return noVoice();voice=!voice;S.voice=voice?1:0;save();voUI();if(voice)say(line());else hush()})}
const draw=s=>{$("svg").innerHTML=s};
/* זמן קריאה: השורה לא מתחלפת לפני שאפשר לקרוא אותה בנחת */
const need=l=>.8+(l[1]+" "+l[2]).replace(/\[\[(.*?)\]\]/g,(m,x)=>x.length>4?"w ".repeat(Math.ceil(x.length/4)):"w").trim().split(/\s+/).length/2.3;
const lineOf=l=>l[1].replace(/([^.?!:])$/,"$1.")+" "+l[2].replace(/([^.?!:])$/,"$1.");
/* נגן אחד: גם להסבר וגם ל"הראה לי למה" */
function start(c){clip=c;lc=0;t=0;hold=0;li=-1;play=true;last=0;paint()}
function paint(){draw(clip.draw(Math.min(t,clip.dur)));let k=0;clip.lines.forEach((l,i)=>{if(t>=l[0])k=i});if(k!==li){li=k;lc=0;const l=clip.lines[k];$("say").innerHTML=math(l[1]);$("why").innerHTML=math(l[2]);if(play)say(lineOf(l))}
  $("bar").style.width=100*Math.min(1,t/clip.dur)+"%"}
function tick(now){const d=last?Math.min(.1,(now-last)/1000):0;last=now;if(clip&&play){const nx=clip.lines[li+1]?.[0]??clip.dur;lc+=d*(slow?.6:1);let n=t+d*(slow?.6:1);if(n>=nx&&t<clip.dur&&(talking||lc<need(clip.lines[li])))n=nx-.001;
    if(n>=clip.dur){t=clip.dur;hold+=d;if(clip.next&&hold>1.6){const f=clip.next;clip.next=null;f();guard=now+800;}else if(!clip.next&&hold<=d+1e-9){paint();clip.done&&clip.done()}}else{t=n;paint()}}
  requestAnimationFrame(tick)}
const dots=(n,i)=>`<i class="dots" aria-hidden="true">${Array.from({length:n},(_,j)=>`<b class="${j<i?"d":j===i?"c":""}"></b>`).join("")}</i>`;
const wipe=()=>{for(const i of["top","panel","foot","svg"])$(i).innerHTML=""};
function shell(kind,top,panel,foot){$("page").innerHTML="";document.body.className=kind;$("top").innerHTML=top;$("panel").innerHTML=panel;$("foot").innerHTML=foot;$("page").scrollTop=0;scrollTo(0,0);on("menu",()=>go({m:"home"}))}
const menu=btn("menu","תפריט","q");
const KEYS=[[["h","גובה"],["pl","מקום על ציר x"],["e","זוגית"],["o","אי־זוגית"]],[["h","גובה"],["pl","מקום"],["e","חוצה"],["t","נוגע"]],[["h","גובה"],["pl","מקום"],["e","פרבולה"],["o","ישר"]],[["e","b"],["o","c"],["an","פתרון"],["n","אסור"]]];
const key=c=>`<p class="key">${(c&&c.keys||KEYS[PT]).map(([k,w])=>`<span class="${k}">${w}</span>`).join("")}</p>`;
function go(v){hush();$("tip").className="";clip=null;V=v;PT=v.b!=null?(DIAG[v.b]||DIAG[0]).pt:typeof v.p==="string"?(v.m==="quiz"?PARTS[v.p].SETS[0][v.i].pt:0):v.p||0;wipe();({home,scene,dict,quiz,end,book,diag,gap,learn})[v.m](v)}
function home(){const dg=S.dg||{},dn=dg.i||0,dgOn=dn<DIAG.length&&!PARTS.some((p,i)=>S["d"+i]),n=PARTS.findIndex((p,i)=>!S["d"+i]),k=n<0?0:n,fresh=false;
  $("page").innerHTML=`<div class="hero"><svg viewBox="0 0 400 206" aria-hidden="true">${(g=>axes(g)+plot(g,x=>x*x,-2.35,2.35)+[1,2].map(x=>bar(g,9,0,x,x*x,EVEN,{no:1})+bar(g,9,0,-x,x*x,EVEN,{no:1})).join(""))(mk({uy:28,oy:168,top:8,bot:184}))}</svg><h1>מה הגובה?</h1><p>${dgOn?"כמה שאלות קצרות, ונדע מאיפה כדאי להתחיל.":"שאלה אחת שעוזרת בגרפים, בפרבולות ובמשוואות."}</p>${btn("go",dgOn?(dn||dg.gap!=null?"ממשיכים בבדיקה":"מתחילים בבדיקה קצרה"):n<0?"לחזור על הכול":"ממשיכים: "+PARTS[k].title,"p big")}<button id="vo" data-long="1" class="q vo"></button></div><ol class="parts">${PARTS.map((p,i)=>`<li><button data-p="${i}"><span>${i+1}</span>${p.title}<em>${S["d"+i]?"סיימנו":""}</em></button></li>`).join("")}</ol>${dgOn?"":btn("dgb","<b>בדיקה קצרה</b> מה כדאי ללמוד קודם","s wide bz")}${btn("bz","<b>מבחן בזק</b> 8 שאלות קצרות, בלי שעון","s wide bz")}${btn("bk","כשכתוב ככה, זה אומר ככה. וגם המוקשים","s wide")}`;
  document.body.className="home";$("page").scrollTop=0;scrollTo(0,0);on("go",()=>go(dgOn?(dg.gap!=null?{m:"gap",b:dg.gap}:{m:"diag",b:dn,q:0}):{m:"scene",p:k,i:0}));on("dgb",()=>{delete S.dg;save();go({m:"diag",b:0,q:0})});on("bk",()=>go({m:"book"}));on("bz",()=>go({m:"quiz",p:"b",s:0,i:0,ok:0,bad:[0,0,0,0]}));line=()=>"מה הגובה? לחצו על הכפתור הכהה, ומתחילים.";voOn();document.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>go({m:"scene",p:+b.dataset.p,i:0}))}
const say2='<p class="l">מה עושים</p><p id="say" aria-live="polite"></p><p class="l">למה</p><p id="why"></p>';
const ctl=()=>btn("sl","לאט",slow?"q on":"q")+btn("pp","עצירה","q");
function ctlOn(){line=()=>clip&&clip.lines[li]?lineOf(clip.lines[li]):"";voOn();on("sl",()=>{slow=!slow;$("sl").classList.toggle("on",slow)});on("pp",toggle)}
function toggle(){if(!clip)return;if(t>=clip.dur&&!clip.next){const c=clip;start(c);$("pp").textContent="עצירה";return}play=!play;if(!play)hush();else say(line());const b=$("pp");if(b)b.textContent=play?"עצירה":"המשך"}
function scene({p,i}){const P=PARTS[p],c=P.SCENES[i],nx=()=>i+1<P.SCENES.length?go({m:"scene",p,i:i+1}):go({m:"dict",p});
  shell("scene",menu+dots(P.SCENES.length+1,i)+voBtn(),key()+`<h2>${math(c.title)}</h2>`+say2,(i?btn("back","הקודם","q"):"")+ctl()+btn("nx","הבא","p"));on("back",()=>go({m:"scene",p,i:i-1}));on("nx",()=>{if(performance.now()>=guard)nx()});ctlOn();start({draw:c.draw,lines:c.lines,dur:c.dur,next:nx})}
const spk=x=>`<button class="spk" data-say="${x.replace(/"/g,"&quot;").replace(/</g,"&lt;")}" aria-label="הקראת השורה">${ICON(true)}</button>`;
const spkOn=()=>document.querySelectorAll("[data-say]").forEach(b=>b.onclick=()=>say(b.dataset.say,true));
const rows=D=>`<dl>${D.map(([a,b])=>`<div><dt>${spk(`כשכתוב: ${a.replace(/[.?]?$/,".")} זה אומר: ${b}`)}<span>${math(a)}</span></dt><dd>${math(b)}</dd></div>`).join("")}</dl>`;
function dict({p}){const P=PARTS[p];document.body.className="read";$("page").innerHTML=`<header>${menu}${dots(P.SCENES.length+1,P.SCENES.length)}${btn("back","הקודם","q")}</header><h2>כשכתוב ככה, זה אומר ככה</h2>${rows(P.DICT)}<div class="stick">${btn("nx","לשאלות","p big")}</div>`;$("page").scrollTop=0;scrollTo(0,0);on("menu",()=>go({m:"home"}));spkOn();on("back",()=>go({m:"scene",p,i:P.SCENES.length-1}));on("nx",()=>go({m:"quiz",p,s:(S["r"+p]||0)%P.SETS.length,i:0,ok:0}))}
function book(){document.body.className="read";$("page").innerHTML=`<header>${menu}</header><h2>כשכתוב ככה, זה אומר ככה</h2>${PARTS.map((P,i)=>{PT=i;return`<h3>${P.title}</h3>${rows(P.DICT)}`}).join("")}<h2>כל המוקשים</h2><ul class="traps">${TRAPS.map(([g,a,b],i)=>(PT=i<5||i===8||i===9?0:i<8?1:3,`<li><svg viewBox="0 0 400 400" aria-hidden="true">${g}</svg><div><p class="bad">${math(a)}</p><p>${math(b)}</p></div>${spk(`אומרים: ${a}. אבל זו טעות. ${b}`)}</li>`)).join("")}</ul>`;$("page").scrollTop=0;scrollTo(0,0);on("menu",()=>go({m:"home"}));spkOn()}
/* שאלה */
function quiz(v){const P=PARTS[v.p],Q=P.SETS[v.s],q=Q[v.i],n=v.tap||0,sub=q.subs?q.subs[Math.min(n,q.subs.length-1)]:q.sub;v.st=v.st||"ask";
  const nx=()=>v.p==="d"?(mark(q.b,v.miss?"shaky":"learn"),go({m:"diag",b:q.b+1,q:0})):v.i+1<Q.length?go({m:"quiz",p:v.p,s:v.s,i:v.i+1,ok:v.ok,bad:v.bad}):go({m:"end",p:v.p,ok:v.ok,n:Q.length,bad:v.bad});
  const pic=q.opts&&q.opts[0].svg;
  PT=q.pt??v.p;shell("quiz"+(typeof v.p==="string"?" bzk":"")+(pic?" pics":"")+(pic&&q.draw?" pb":"")+(q.tap?" tap":""),menu+`<strong>${typeof v.p==="string"?"":"שאלה "}${P.LABELS[v.i]}</strong>`+(v.p==="d"?dots(DIAG.length,q.b):v.p==="b"?"":dots(Q.length,v.i))+voBtn(),
   `<h2>${math(q.q)}</h2>${sub?`<p class="sub">${math(sub)}</p>`:""}<p id="fb" aria-live="polite" class="${v.st==="ok"||v.half?"good":v.msg?"try":""}">${v.st==="ok"?"<b>נכון.</b> "+math(q.good):v.msg?math(v.msg):""}</p>`+(q.opts?`<div class="opts">${q.opts.map((o,j)=>`<button data-o="${j}" ${v.st==="ok"?"disabled":""} class="${v.st==="ok"&&j===q.ok?"right":v.no&&v.no.includes(j)?"wrong":""}" ${o.svg?`aria-label="גרף ${j+1}"`:""}>${o.svg?`<svg viewBox="0 0 400 400" aria-hidden="true">${o.svg}</svg>`:math(o)}</button>`).join("")}</div>`:""),
   btn("why2","הראה לי למה",v.st==="ok"||v.half?"s":v.msg?"p":"s")+(v.st==="ok"?btn("nx","הבא","p"):""));
  if(q.draw)draw(q.tap?q.draw(n,v.st==="ok"):q.draw());else draw("");
  line=()=>v.st==="ok"?"נכון. "+q.good:v.msg||[q.say||q.q,sub&&sub.replace(/([^.?!:])$/,"$1."),q.opts&&!pic?ops(q):q.tap?"":"בחרו גרף."].filter(Boolean).join(" ");voOn();say(line());
  on("nx",nx);on("why2",()=>show(v,q,nx));
  document.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{const j=+b.dataset.o;if(j===q.ok){if(!v.miss)v.ok++;v.st="ok";v.msg=""}else{if(!v.miss&&v.bad)v.bad[q.pt]++;v.miss=1;(v.no=v.no||[]).push(j);v.msg=q.hints[j]}quiz(v)});
  $("svg").onclick=q.tap&&v.st!=="ok"?e=>{const r=$("svg").createSVGPoint();r.x=e.clientX;r.y=e.clientY;const a=r.matrixTransform($("svg").getScreenCTM().inverse());tapAt(v,q,Math.round((a.x-q.g.ox)/q.g.ux),Math.round((q.g.oy-a.y)/q.g.uy))}:null}
function tapAt(v,q,x,y){const n=v.tap||0,[a,b]=q.tap[n],w=q.odd?-b:b;v.half=0;
  if(x===-a&&y===w){v.tap=n+1;v.msg="";if(v.tap===q.tap.length){v.st="ok";if(!v.miss)v.ok++}else{v.msg="נכון. ועכשיו התאומה של הנקודה הבאה.";v.half=1}}
  else{v.miss=1;v.msg=x===a&&y===b?"זו הנקודה עצמה. התאומה שלה בצד השני של [[0]].":x===a?"המרחק נכון, אבל התאומה בצד השני של [[0]].":x===-a&&y===-w?(q.odd?"המקום נכון, אבל באי־זוגית הגובה מתהפך.":"המקום נכון, אבל בזוגית הגובה נשאר."):x===-a?`המקום נכון. מה הגובה צריך להיות? בנקודה הסגולה הגובה [[${num(b)}]].`:"ספרו צעדים מ־[[0]]: אותו מספר צעדים, לצד השני."}
  quiz(v)}
function show(v,q,nx){if(v.st!=="ok"){if(!v.miss&&v.bad)v.bad[q.pt]++;v.miss=1}$("svg").onclick=null;const P=PARTS[v.p];shell("scene",menu+`<strong>הראה לי למה</strong>`+(typeof v.p==="string"?"":dots(P.SETS[v.s].length,v.i))+voBtn(),key(q.show)+`<h2>${math(v.p==="d"?"דוגמה דומה: "+q.show.title:q.q)}</h2>`+say2,ctl()+(v.st==="ok"?btn("nx","הבא","p"):btn("bq","עכשיו אני עונה","p")));ctlOn();on("nx",nx);on("bq",()=>{hush();clip=null;v.msg="";v.half=0;quiz(v)});start({draw:q.show.draw,lines:q.show.lines,dur:q.show.dur,done:()=>{const b=$("pp");if(b)b.textContent="שוב"}})}
/* ---- אבחון: בודקים, אומרים, מראים, ומנסים שוב ---- */
const ops=q=>"התשובות לבחירה: "+q.opts.map(o=>o.replace(/[.]?$/,".")).join(" ");
/* know = ענו נכון מיד. learn = היה פער, והשאלה שאחרי ההסבר נענתה נכון מיד. shaky = הצליחו רק בניסיון שני */
function mark(b,k){const D=S.dg=S.dg||{i:0};for(const x of["know","learn","shaky"])D[x]=(D[x]||[]).filter(i=>i!==b);D[k].push(b);save()}
function diag(v){if(v.b>=DIAG.length)return dgEnd();const B=DIAG[v.b],q=B.qs[v.q],D=S.dg=S.dg||{i:0},nd=()=>go({m:"diag",b:v.b+1,q:0}),two=B.both?"ועכשיו הסוג השני.":"עוד שאלה אחת על אותו רעיון.";D.i=v.b;delete D.gap;save();
  shell("quiz bzk dg",menu+`<strong>בדיקה</strong>`+dots(DIAG.length,v.b)+voBtn(),`<h2>${math(q.q)}</h2><p class="sub">${v.q?two:""}</p><div class="opts">${q.opts.map((o,j)=>`<button data-o="${j}">${math(o)}</button>`).join("")}</div>`,btn("dk","עוד לא יודעים","s"));
  draw(q.draw());line=()=>[v.q?two:"",q.say||q.q,ops(q)].filter(Boolean).join(" ");voOn();say(line());
  const ans=j=>{if(j===q.ok){if(B.both&&!v.q)return go({m:"diag",b:v.b,q:1,r1:1});mark(v.b,v.q&&!v.r1?"shaky":"know");return nd()}
    const k=j<0?null:q.miss[j];if(!v.q)return go({m:"diag",b:v.b,q:1,k1:k,j1:j});
    if(v.r1){mark(v.b,"shaky");return nd()}
    D.gap=v.b;D.k=k&&(k===v.k1||!v.k1)?k:v.k1&&!k?v.k1:null;save();go({m:"gap",b:v.b})};
  document.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>ans(+b.dataset.o));on("dk",()=>ans(-1))}
const andList=L=>L.length<2?L.join(""):L.slice(0,-1).join(", ")+" ו"+L[L.length-1];
function gap({b}){const B=DIAG[b],D=S.dg,kn=(D.know||[]).filter(i=>i<b).map(i=>DIAG[i].name),m=D.k&&B.mis[D.k];document.body.className="read";
  $("page").innerHTML=`<header>${menu}${dots(DIAG.length,b)}${voBtn()}</header><div class="hero gap"><h2>מצאנו מה ללמוד עכשיו</h2>${kn.length?`<p class="yes"><b>כבר הצלחנו:</b> ${andList(kn)}.</p>`:""}<div class="card"><p class="l">הדבר הבא</p><p class="big1">${B.name}</p>${m?`<p>${math(m)}</p>`:""}</div>${btn("nx","הראה לי","p big")}</div>`;
  $("page").scrollTop=0;scrollTo(0,0);line=()=>(kn.length?`כבר הצלחנו: ${andList(kn)}. `:"")+`הדבר הבא: ${B.name}. ${m||""} לחצו על: הראה לי.`;voOn();say(line());on("menu",()=>go({m:"home"}));on("nx",()=>go({m:"learn",b,n:0}))}
function learn({b,n}){const B=DIAG[b],C=B.clip(S.dg&&S.dg.k),c=C[n],more=n+1<C.length,nx=()=>{if(more)return go({m:"learn",b,n:n+1});go({m:"quiz",p:"d",s:0,i:b,ok:0})};
  shell("scene",menu+`<strong>הראה לי</strong>`+voBtn(),key(c)+`<h2>${math(c.title)}</h2>`+say2,ctl()+btn("nx",more?"הבא":"עכשיו אני עונה","p"));ctlOn();on("nx",()=>{if(performance.now()>=guard)nx()});start({draw:c.draw,lines:c.lines,dur:c.dur,next:more?nx:null,done:more?null:()=>{const p=$("pp");if(p)p.textContent="שוב"}})}
function dgEnd(){const D=S.dg;D.i=DIAG.length;save();const l=D.learn||[],s=(D.shaky||[]).slice().sort(),W=[...s,...l],L=l.map(i=>DIAG[i].name),K=s.map(i=>DIAG[i].name);document.body.className="read";
  $("page").innerHTML=`<header>${menu}${voBtn()}</header><div class="hero gap"><h2>${W.length?"הבדיקה הסתיימה. כל הכבוד.":"הכול נכון בבדיקה"}</h2><ul class="ideas">${DIAG.map((B,i)=>`<li class="${s.includes(i)?"no":"yes"}"><span>${B.name}</span><em>${s.includes(i)?"כדאי לחזק":l.includes(i)?"למדנו עכשיו":"ענינו נכון"}</em></li>`).join("")}</ul>${btn("nx",W.length?"ללמוד: "+PARTS[DIAG[W[0]].pt].title:"למבחן הבזק","p big")}${btn("ag",W.length?"למבחן הבזק":"ללמוד מההתחלה","s wide")}</div>`;
  $("page").scrollTop=0;scrollTo(0,0);const bz={m:"quiz",p:"b",s:0,i:0,ok:0,bad:[0,0,0,0]};line=()=>W.length?`הבדיקה הסתיימה. ${L.length?`למדנו עכשיו: ${andList(L)}. `:""}${K.length?`כדאי לחזק: ${andList(K)}.`:""}`:"הכול נכון בבדיקה. אפשר לעבור למבחן הבזק.";voOn();say(line());on("menu",()=>go({m:"home"}));on("nx",()=>go(W.length?{m:"scene",p:DIAG[W[0]].pt,i:0}:bz));on("ag",()=>go(W.length?bz:{m:"scene",p:0,i:0}))}
const score=(k,n)=>k===n?"הכול נכון בפעם הראשונה":!k?"סיימנו את כל השאלות":k===1?"תשובה אחת נכונה בפעם הראשונה":`${k} מתוך ${n} נכונות בפעם הראשונה`;
function endB({ok,n,bad}){const P=PARTS.b,learned=((S.dg&&S.dg.learn)||[]).filter(i=>[2,4,5,6].includes(i)).map(i=>DIAG[i].pt),f=bad.findIndex(x=>x);document.body.className="read";
  $("page").innerHTML=`<header>${menu}${voBtn()}</header><div class="hero"><h2>${score(ok,n)}</h2><p>${f<0?"כל הרעיונות ברורים.":"עכשיו יודעים לאן כדאי לחזור."}</p><ul class="ideas">${P.IDEAS.map((x,i)=>`<li class="${bad[i]?"no":"yes"}"><span>${x}</span><em>${bad[i]?"כדאי לחזור":learned.includes(i)?"הפער נסגר":"ברור"}</em></li>`).join("")}</ul>${btn("nx",f<0?"לדף המוקשים":"לחזור אל: "+PARTS[f].title,"p big")}${btn("ag","עוד פעם על מבחן הבזק","s wide")}</div>`;
  $("page").scrollTop=0;scrollTo(0,0);line=()=>(ok>1&&ok<n?`${ok} תשובות היו נכונות בפעם הראשונה. `:score(ok,n)+". ")+(f<0?"כל הרעיונות ברורים.":"כדאי לחזור אל: "+bad.map((x,i)=>x?P.IDEAS[i]:"").filter(Boolean).join(". "));voOn();say(line());
  on("menu",()=>go({m:"home"}));on("nx",()=>go(f<0?{m:"book"}:{m:"scene",p:f,i:0}));on("ag",()=>go({m:"quiz",p:"b",s:0,i:0,ok:0,bad:[0,0,0,0]}))}
function end(v){if(v.p==="b")return endB(v);const{p,ok,n}=v;const P=PARTS[p];S["d"+p]=1;S["r"+p]=(S["r"+p]||0)+1;save();const more=p+1<PARTS.length;
  document.body.className="read";$("page").innerHTML=`<header>${menu}</header><div class="hero"><h2>${score(ok,n)}</h2><p>${ok===n?"הרעיון ברור.":"כדאי לענות שוב. הפעם זה יילך מהר יותר."}</p>${P.END?`<p class="note"><b>שימו לב:</b> ${math(P.END)}</p>`:""}${btn("nx",more?"לחלק הבא: "+PARTS[p+1].title:"למבחן הבזק","p big")}${btn("ag",P.SETS.length>1?"עוד פעם, עם גרפים אחרים":"עוד פעם על השאלות","s wide")}</div>`;
  $("page").scrollTop=0;scrollTo(0,0);on("menu",()=>go({m:"home"}));on("nx",()=>go(more?{m:"scene",p:p+1,i:0}:{m:"quiz",p:"b",s:0,i:0,ok:0,bad:[0,0,0,0]}));on("ag",()=>go({m:"quiz",p,s:S["r"+p]%P.SETS.length,i:0,ok:0}))}
document.addEventListener("visibilitychange",()=>{if(document.hidden)hush();last=0});
window.APP={go,get V(){return V},tapAt,quiz,get clip(){return clip},seek:x=>{t=x;play=false;paint()}};
go({m:"home"});requestAnimationFrame(tick);
}
