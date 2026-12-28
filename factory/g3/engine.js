/* המנוע: מסך אחד, כפתור אחד. ה"בתים" (הנושאים) כתובים ב־houses.js */
const MUL='×', MINUS='−';               // סימן הכפל לכיתה ג׳. לנקודה: MUL='·'
const $=s=>document.querySelector(s), sleep0=ms=>new Promise(r=>setTimeout(r,ms*(window.__fast?0.02:1)*slow));
let slow=1, T=0, muted=false;
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)), pickOf=a=>a[R(0,a.length-1)];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=R(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',');
const m=x=>`<bdi class="m" dir="ltr">${typeof x=='number'?fmt(x):x}</bdi>`;
async function sleep(ms){const t=T;await sleep0(ms);if(t!==T)throw 'stop'}
const COL={th:'#c2185b',h:'#1e7a45',t:'#0b5fa5',u:'#6a35b0',ink:'#22264a',gold:'#f3c96b',red:'#b3261e',line:'#d9c999',mut:'#4a4f75'};
const PL=[{n:'אחדות',c:COL.u,v:1},{n:'עשרות',c:COL.t,v:10},{n:'מאות',c:COL.h,v:100},{n:'אלפים',c:COL.th,v:1000},{n:'רבבות',c:'#b45309',v:10000}];

const cnt=(n,p)=>n==1?['אחת','עשרת אחת','מאה אחת','אלף אחד','רבבה אחת'][p]:`${n} ${PL[p].n}`;
/* ---------- ציור ---------- */
const NS='http://www.w3.org/2000/svg';
function E(t,a={},p){const e=document.createElementNS(NS,t);for(const k in a)k=='text'?e.textContent=a[k]:e.setAttribute(k,a[k]);p&&p.append(e);return e}
class Stage{
  constructor(){this.svg=$('#stage');this.clear()}
  clear(){this.svg.replaceChildren();this.root=E('g',{},this.svg);this.f=this.h=this.l=this.hint=null}
  text(x,y,s,o={}){return E('text',{x,y,text:s,'text-anchor':'middle','font-size':o.s||20,'font-weight':o.w||700,fill:o.c||COL.ink,direction:/[א-ת]/.test(s)?'rtl':'ltr'},o.p||this.root)}
  rect(x,y,w,h,o={}){return E('rect',{x,y,width:w,height:h,rx:o.r??10,fill:o.f||'none',stroke:o.c||COL.ink,'stroke-width':o.w??2},o.p||this.root)}
  line(x1,y1,x2,y2,o={}){return E('line',{x1,y1,x2,y2,stroke:o.c||COL.ink,'stroke-width':o.w||3,'stroke-linecap':'round',...(o.d?{'stroke-dasharray':o.d}:{})},o.p||this.root)}
  disc(x,y,c,r=8.5){const g=E('g',{class:'mv'},this.root);E('circle',{r,fill:c},g);g.style.transform=`translate(${x}px,${y}px)`;return g}
  mv(g,x,y,sc=1){g.style.transform=`translate(${x}px,${y}px) scale(${sc})`}
  finger(x,y){ // האצבע מצביעה: לכאן מסתכלים
    if(!this.f){this.f=E('g',{class:'mv fing'},this.svg);E('path',{d:'M0 0c-3 0-5 2-5 5v17l-4-3c-3-2-7 1-5 5l8 13c2 3 4 4 8 4h6c6 0 9-4 9-9V20c0-5-6-6-7-2 0-4-6-5-7-1V5c0-3-1-5-3-5z',fill:'#fffaf0',stroke:COL.ink,'stroke-width':2.2,'stroke-linejoin':'round'},this.f)}
    this.svg.append(this.f);this.mv(this.f,x,y)}
  nofinger(){this.f&&this.f.remove();this.f=null}
}
/* בית המספרים: לכל ספרה חדר וצבע קבוע */
class NumHouse{
  constructor(S,rooms,o={}){this.S=S;this.k=rooms;this.o=o;this.w=344/rooms;this.d=[[],[],[],[],[]];this.dig={};
    S.root.append(E('path',{d:'M180 2 L352 30 H8 Z',fill:COL.gold,stroke:COL.ink,'stroke-width':2,'stroke-linejoin':'round'}));
    this.y0=o.rows?186:104;
    for(let p=0;p<rooms;p++){const x=this.cx(p)-this.w/2;S.rect(x+2,32,this.w-4,254,{r:6,f:'#fff',c:PL[p].c,w:2});
      S.rect(x+2,32,this.w-4,24,{r:6,f:PL[p].c,c:PL[p].c});S.text(this.cx(p),50,PL[p].n,{s:16,c:'#fff'})}
    if(o.rows){S.line(14,140,346,140,{w:3})}
  }
  cx(p){return 352-this.w*(p+.5)}
  pos(p,i){const k=this.k>3?4:5,pt=this.k==5?15.5:this.k==4?19:20;return[this.cx(p)+((i%k)-(k-1)/2)*pt,this.y0+Math.floor(i/k)*19]}
  digit(p,row,v,o={}){const y={c:78,a:101,b:131,r:168,one:88}[row],id=row+p;this.dig[id]&&this.dig[id].remove();if(v==='')return;
    return this.dig[id]=this.S.text(this.cx(p)+(o.dx||0),y,String(v),{s:row=='c'?19:28,c:o.c||PL[p].c,w:800})}
  num(n,row,o){for(let p=0;p<this.k;p++){const v=Math.floor(n/PL[p].v)%10;if(n>=PL[p].v||p==0)this.digit(p,row,v,o)}}
  strike(p){const x=this.cx(p);this.S.line(x-11,101,x+11,81,{c:COL.red,w:3})}
  sign(s){this.S.text(20,131,s,{s:26})}
  set(p,n){while(this.d[p].length>n)this.d[p].pop().remove();while(this.d[p].length<n){const[x,y]=this.pos(p,this.d[p].length);this.d[p].push(this.S.disc(x,y,PL[p].c,this.k==5?7:8.5))}}
  fill(n){for(let p=0;p<this.k;p++)this.set(p,Math.floor(n/PL[p].v)%10)}
  flow(p){this.d[p].forEach((g,i)=>this.S.mv(g,...this.pos(p,i)))}
  async pack(p){ // 10 בחדר אחד = 1 בחדר הבא
    const ten=this.d[p].splice(-10),[cx,cy]=[this.cx(p),this.y0+40];ten.forEach(g=>this.S.mv(g,cx,cy));await sleep(750);ten.forEach(g=>g.remove());
    const g=this.S.disc(cx,cy,PL[p+1].c);this.S.mv(g,cx,cy,1.8);await sleep(500);this.d[p+1].push(g);this.S.mv(g,...this.pos(p+1,this.d[p+1].length-1));this.flow(p);await sleep(700)}
  async split(p){ // פורטים 1 מחדר p ל־10 בחדר p-1
    const g=this.d[p].pop(),cx=this.cx(p-1),cy=this.y0+50;g.parentNode.append(g);this.S.mv(g,cx,cy,1.8);await sleep(800);g.remove();
    const n=[];for(let i=0;i<10;i++){const q=this.S.disc(cx,cy,PL[p-1].c,this.k==5?7:8.5);n.push(q);this.d[p-1].push(q)}await sleep(60);this.flow(p-1);await sleep(800)}
}
/* מלבן השלם והחלקים */
function bar(S,parts,whole,o={}){const y=o.y||120,X=20,W=320;S.rect(X,y-56,W,44,{f:'#fff6df',c:COL.ink});S.text(180,y-26,whole,{s:24});
  let x=X;const tot=parts.reduce((a,b)=>a+b.w,0);parts.forEach(b=>{const w=W*b.w/tot;S.rect(x+1,y,w-2,50,{f:b.c+'1c',c:b.c,w:3});S.text(x+w/2,y+33,b.t,{s:b.s||22,c:b.c});b.x=x+w/2;x+=w});return y}
/* ציר מספרים: from..to → x */
class Line{constructor(S,a,b,y=170){this.S=S;this.a=a;this.b=b;this.y=y;S.line(12,y,348,y,{w:4});E('path',{d:`M340 ${y-8} L354 ${y} L340 ${y+8}`,fill:'none',stroke:COL.ink,'stroke-width':4,'stroke-linecap':'round'},S.root)}
  x(v){return 40+(v-this.a)/(this.b-this.a)*270}
  tick(v,o={}){const x=this.x(v);this.S.line(x,this.y-10,x,this.y+10,{c:o.c,w:4});this.S.lab=this.S.text(x,this.y+(o.up?-20:36),o.t??fmt(v),{s:o.s||20,c:o.c})}
  hop(a,b,t,c=COL.t){const x1=this.x(a),x2=this.x(b),h=Math.min(60,Math.abs(x2-x1)*.6);const p=E('path',{class:'draw',pathLength:1,d:`M${x1} ${this.y-12} Q${(x1+x2)/2} ${this.y-12-h*1.6} ${x2} ${this.y-12}`,fill:'none',stroke:c,'stroke-width':4,'stroke-linecap':'round'},this.S.root);const l=this.S.text((x1+x2)/2,this.y-h-14,t,{s:20,c});return[p,l]}}
/* זווית: a0,a1 במעלות, נגד כיוון השעון */
function angle(S,x,y,a0,a1,o={}){const L=o.len||95,L2=o.len2||L,r=o.r||28,q=(a,l)=>[x+l*Math.cos(a*Math.PI/180),y-l*Math.sin(a*Math.PI/180)],c=o.c||COL.t,g=E('g',{},S.root);
  const[p,p2]=[q(a0,r),q(a1,r)];
  if(a1-a0==90){const c0=q(a0,20),c1=q(a1,20);E('path',{d:`M${c0} L${c0[0]+c1[0]-x} ${c0[1]+c1[1]-y} L${c1}`,fill:'none',stroke:c,'stroke-width':4},g)}
  else E('path',{d:`M${x} ${y} L${p} A${r} ${r} 0 ${a1-a0>180?1:0} 0 ${p2} Z`,fill:c+'33',stroke:c,'stroke-width':3},g);
  S.line(x,y,...q(a0,L),{w:5,p:g});S.line(x,y,...q(a1,L2),{w:5,p:g});E('circle',{cx:x,cy:y,r:5,fill:COL.ink},g);
  if(o.t){const t=q((a0+a1)/2,r+20);S.text(t[0],t[1]+7,o.t,{s:20,c,p:g})}return g}
/* פינת דף: בודקים אם הזווית קטנה או גדולה מזווית ישרה */
function corner(S,x,y,a0){const g=E('g',{class:'fade'},S.root);E('rect',{x:0,y:-62,width:62,height:62,fill:COL.gold+'99',stroke:'#8a5a0c','stroke-width':2.5},g);E('path',{d:'M14 0 V-14 H0',fill:'none',stroke:'#8a5a0c','stroke-width':2.5},g);g.setAttribute('transform',`translate(${x} ${y}) rotate(${-a0})`);return g}

/* ---------- מסך, קול, משוב ---------- */
let S,Q={},spoken='';
const plain=h=>{const d=document.createElement('div');d.innerHTML=h;d.querySelectorAll('.m').forEach(e=>{e.textContent=' '+e.textContent.replace(/,(?=\d{3})/g,'').replace(/×/g,' כפול ').replace(/·/g,' כפול ').replace(/:/g,' לחלק ל־').replace(/−/g,' פחות ').replace(/\+/g,' ועוד ').replace(/=/g,' שווה ').replace(/\?/g,' כמה ').replace(/</g,' קטן מ־').replace(/>/g,' גדול מ־')+' '});return d.textContent.replace(/₪/g,'שקלים')};
function say(h){$('#say').innerHTML='<p>'+h+'</p>';spoken=plain(h);$('#fb').innerHTML='';$('#fb').className=''}
function fb(h,k){const f=$('#fb');f.className=k||'';f.innerHTML='<p>'+h+'</p>';}
function speak(){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(spoken+' '+plain($('#fb').innerHTML));u.lang='he-IL';u.rate=.85;const v=speechSynthesis.getVoices().find(v=>/^he|^iw/.test(v.lang));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}}
let tn=0;const setT=o=>{o.n=++tn;window.__t=o};   // לבדיקה האוטומטית בלבד
const ui=h=>{setT({k:'wait'});const u=$('#ui');u.innerHTML=h;return u};
const btn=(t,cls='big')=>new Promise((ok,no)=>{const k=T,u=ui(`<button class="${cls}" id="go">${t}</button>`);setT({k:'btn'});u.firstChild.onclick=()=>(setT({k:'wait'}),k===T?ok():no('stop'))});
const yes=()=>pickOf(['נכון!','יפה, הצלחתם!','בדיוק!']);
async function right(why){setT({k:'wait'});fb('✓ '+(why||yes()),'ok');await sleep(why?1500:900)}
async function fail(ansT,why,show){setT({k:'wait'});Q.help++;say($('#say').firstChild.innerHTML);show&&show();fb(`התשובה: <b>${ansT}</b>${why?'<br>'+why:''}`,'help');await btn('הבנתי, ממשיכים')}
const shake=e=>{e.classList.remove('bad');void e.offsetWidth;e.classList.add('bad')};
/* מקלידים מספר. ans מספר, או ok פונקציה. diag(v) מסביר מה כנראה קרה */
async function num(o){say(o.s);const k=T;let v='',miss=0;
  const u=ui(`<div class="inp"><span dir="ltr" id="box"></span></div><div class="keys" dir="ltr">${'12345'.split('').map(d=>`<button data-d="${d}">${d}</button>`).join('')}<button data-d="x" aria-label="מחיקה">⌫</button>${'67890'.split('').map(d=>`<button data-d="${d}">${d}</button>`).join('')}<button data-d="v" class="go" aria-label="בדיקה">✓</button></div>`);
  const box=$('#box'),paint=()=>{box.textContent=v?fmt(+v):'?'};paint();const good=o.ok||(x=>x===o.ans);setT({k:'num',a:String(o.ans)});
  const res=await new Promise((ok,no)=>{u.onclick=e=>{const b=e.target.closest('[data-d]');if(!b)return;if(k!==T)return no('stop');const d=b.dataset.d;
    if(d=='x'){v=v.slice(0,-1);box.classList.remove('bad')}else if(d!='v'){if(box.classList.contains('bad')){box.classList.remove('bad');v=''}if(v.length<5)v=v==='0'?d:v+d}
    else{if(!v||box.classList.contains('bad'))return;const x=+v;if(good(x)){u.onclick=null;return ok(true)}miss++;shake(box);
      if(miss>=2){u.onclick=null;return ok(false)}fb((o.diag&&o.diag(x))||o.hint||'כמעט. נסו שוב.','no');o.show&&o.show(x);return}
    paint()}});
  if(res){box.classList.add('good');await right(o.why)}else await fail(m(o.ans),o.exp||o.hint,o.reveal)
  return +v}
/* בוחרים תשובה */
async function pick(o){say(o.s);const k=T;let miss=0;const op=o.keep?o.opts:shuffle(o.opts);if(op.some(x=>/[א-ת]/.test(x.t)))spoken+='. '+op.map(x=>plain(x.t)).join('. או: ');const u=ui(`<div class="opts c${o.cols||1}">${op.map((x,i)=>`<button data-i="${i}">${x.t}</button>`).join('')}</div>`);setT({k:'pick',a:op.findIndex(x=>x.ok)});
  const r=await new Promise((ok,no)=>{u.onclick=e=>{const b=e.target.closest('[data-i]');if(!b||b.disabled)return;if(k!==T)return no('stop');const x=op[b.dataset.i];
    if(x.ok){b.classList.add('good');u.onclick=null;return ok(x)}miss++;shake(b);b.disabled=true;
    if(miss>=2||op.length==2){u.onclick=null;return ok(x)}fb(x.why||o.hint||'לא זה. נסו שוב.','no');o.show&&o.show(x)}});
  if(r.ok)await right(r.why||o.why);else {const g=op.find(x=>x.ok);await fail(g.t,o.exp||(g.why||'').replace(/^נכון[!,]? ?/,'')||o.hint,o.reveal)};return r}
/* נוגעים בציור. els:[{e,ok,why}] */
async function tap(o){say(o.s);ui(`<p class="tapnote">נוגעים בציור</p>`);const k=T;let miss=0;setT({k:'tap'});
  const r=await new Promise((ok,no)=>o.els.forEach(x=>{x.e.classList.add('tap');if(x.ok&&!document.querySelector('[data-ok]'))x.e.setAttribute('data-ok',1);x.e.onclick=()=>{if(k!==T)return no('stop');if(x.ok)return ok(x);miss++;shake(x.e);if(miss>=2)return ok(x);fb(x.why||o.hint,'no');o.show&&o.show(x)}}));
  o.els.forEach(x=>{x.e.onclick=null;x.e.classList.remove('tap');x.e.removeAttribute('data-ok')});if(r.ok)await right(r.why||o.why);else await fail(o.ansT,o.exp,o.reveal);return r}

/* ---------- מהלך: הבית נדלק חלון אחרי חלון ---------- */
let cur=0,store={};try{store=JSON.parse(localStorage.getItem('g3')||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem('g3',JSON.stringify(store))}catch(e){}};
function windows(n,lit){let s='<path d="M4 26 L60 3 L116 26 Z" fill="#8a5a0c"/><rect x="10" y="26" width="100" height="42" rx="3" fill="#39406e"/>';
  const w=Math.min(15,88/n-4);for(let i=0;i<n;i++){const x=106-(i+1)*(94/n)+(94/n-w)/2;s+=`<rect class="win${i<lit?' on':''}" x="${x}" y="36" width="${w}" height="20" rx="2"/>`}$('#house').innerHTML=s;$('#house').setAttribute('aria-label',`דלקו ${lit} חלונות מתוך ${n}`)}
function start(i){T++;cur=(i+HOUSES.length)%HOUSES.length;const H=HOUSES[cur];slow=1;S=new Stage();$('#ttl').textContent=H.t;windows((SHORT[H.id]||H.q).length,0);document.body.className='';
  say(H.hello);H.cover(S);const k=T;btn('מתחילים').then(()=>demo(),()=>{});}
async function demo(){const H=HOUSES[cur];T++;const k=T;S.clear();fb('');
  const u=ui(`<div class="two"><button class="sm" id="again">שוב</button><button class="sm" id="slow" aria-pressed="${slow>1}">${slow>1?'רגיל':'לאט'}</button></div><button class="big" id="mine">עכשיו אני</button>`);setT({k:'demo'});
  $('#again').onclick=demo;$('#slow').onclick=()=>{slow=slow>1?1:1.7;demo()};$('#mine').onclick=()=>play();
  document.body.classList.add('demo');try{await H.demo(S,async(h,ms)=>{say(h);await sleep(ms||2600)});$('#mine').classList.add('pulse')}catch(e){if(e!=='stop')throw e}}
async function play(rest){const H=HOUSES[cur],sh=SHORT[H.id],Qs=H.q.filter((f,i)=>!sh||sh.includes(i)!=!!rest);T++;slow=1;document.body.classList.remove('demo');const list=Qs.map((f,i)=>({f,r:0}));let lit=0;windows(Qs.length,0);
  try{while(list.length){const it=list.shift();Q={help:0};S.clear();await it.f(S);S.nofinger();
      if(Q.help>=(H.tol||1)&&!it.r){list.push({f:it.f,r:1});say('עוד תרגיל כזה יחכה לכם בסוף.');ui('');await btn('לשאלה הבאה');continue}
      lit++;windows(Qs.length,lit);if(list.length)await btn('הלאה')}
    store[H.id]=1;save();finish(rest)}catch(e){if(e!=='stop')throw e}}
function finish(rest){const H=HOUSES[cur];T++;S.clear();S.svg.innerHTML=bigHouse(H.t);say('<b>הבית מואר!</b> '+H.end);
  const u=ui(`<button class="big" id="bye">סיימתי להיום</button><div class="two"><button class="sm" id="re">עוד קצת</button><button class="sm" id="next">בית אחר</button></div>`);setT({k:'end'});
  $('#bye').onclick=()=>{say('<b>כל הכבוד!</b> נפגשים מחר.');ui('')};$('#re').onclick=()=>play(SHORT[H.id]?!rest:false);$('#next').onclick=()=>start(nextI())}
function bigHouse(t){let s='<circle cx="312" cy="42" r="20" fill="#f3c96b"/><path d="M60 118 L180 40 L300 118 Z" fill="#8a5a0c"/><rect x="78" y="118" width="204" height="160" rx="6" fill="#39406e"/>';
  for(let r=0;r<2;r++)for(let c=0;c<3;c++)s+=`<rect class="win on up" style="animation-delay:${(r*3+c)*.18}s" x="${98+c*60}" y="${136+r*58}" width="44" height="42" rx="4"/>`;return s+'<path d="M0 280 H360" stroke="#22264a" stroke-width="5"/><rect x="164" y="248" width="32" height="32" fill="#f3c96b"/>'}
