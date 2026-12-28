/* 12 הבתים. כל בית: hello, cover, demo (מתנגן לבד), q (רשימת שאלות מוגרלות), end */
const D1=['','אחת','שתיים','שלוש','ארבע','חמש','שש','שבע','שמונה','תשע'],D10=['','','עשרים','שלושים','ארבעים','חמישים','שישים','שבעים','שמונים','תשעים'],
 D100=['','מאה','מאתיים','שלוש מאות','ארבע מאות','חמש מאות','שש מאות','שבע מאות','שמונה מאות','תשע מאות'],D1000=['','אלף','אלפיים','שלושת אלפים','ארבעת אלפים','חמשת אלפים','ששת אלפים','שבעת אלפים','שמונת אלפים','תשעת אלפים'];
const cut=n=>[D1000[Math.floor(n/1000)],words(n).slice(D1000[Math.floor(n/1000)].length+1)];
const words=n=>{const a=[D1000[Math.floor(n/1000)],D100[Math.floor(n/100)%10],D10[Math.floor(n/10)%10],D1[n%10]].filter(Boolean);return a.length>1?a.slice(0,-1).join(' ')+' ו'+a.at(-1):a[0]};
const dg=n=>String(n).split('').map(Number);
const distinct4=()=>{let a;do a=[R(2,8),...shuffle([1,2,3,4,5,6,7,8,9]).slice(0,3)];while(new Set(a).size<4||a[2]==1);return +a.join('')};
const colr=(n,p)=>dg(n).map((d,i,a)=>{const q=a.length-1-i;return(q==3?`<b style="color:${q==p?PL[p].c:'inherit'}">${d}</b>,`:`<b style="color:${q==p?PL[p].c:'inherit'}">${d}</b>`)}).join('');
const uniq=(ok,...w)=>{const s=new Set([ok]);return[{t:m(ok),ok:1},...w.filter(x=>x.v>0&&!s.has(x.v)&&s.add(x.v)).map(x=>({t:m(x.v),why:x.why}))].slice(0,3)};
const oneTo={1:'עשרת',2:'מאה',3:'אלף',4:'רבבה'},pl1=['אחת','עשרת','מאה','אלף'];

/* ---- חיבור וחיסור חדר אחרי חדר ---- */
async function addQ(S,a,b){const k=String(Math.max(a+b,a,b)).length,H=new NumHouse(S,Math.max(3,k),{rows:1});H.num(a,'a');H.num(b,'b');H.sign('+');
  for(let p=0;p<k;p++)H.set(p,Math.floor(a/PL[p].v)%10+Math.floor(b/PL[p].v)%10);let c=0,res='';
  for(let p=0;p<k;p++){const x=Math.floor(a/PL[p].v)%10,y=Math.floor(b/PL[p].v)%10,s=x+y+c;
    if(!x&&!y&&c){H.digit(p,'r',c);res=c+res;c=0;continue}
    S.finger(H.cx(p)+4,246);
    await num({s:`<b style="color:${PL[p].c}">${PL[p].n}</b>: ${m(x+' + '+y+(c?' + '+c:'') + ' = ?')}`,ans:s,diag:v=>c&&v==x+y?`שכחנו את ה־${m(1)} שעבר לחדר הזה.`:'סופרים את העיגולים בחדר הזה.',hint:'סופרים את העיגולים בחדר הזה.',why:'נכון!'});
    c=0;if(s>9){await btnSay(`${m(s)} זה יותר מ־${m(9)}. אורזים!`,`אורזים 10 ${PL[p].n} ל${p==0?'עשרת':p==1?'מאה':'אלף'}`);await H.pack(p);H.digit(p+1,'c',1);c=1}
    H.digit(p,'r',s%10);res=s%10+res}
  S.nofinger();say(`${m(fmt(a)+' + '+fmt(b)+' = '+fmt(a+b))}`);fb('✓ פתרתם תרגיל שלם!','ok');return}
async function btnSay(h,b){say(h);await btn(b)}
async function subQ(S,a,b,easy){const k=String(a).length,H=new NumHouse(S,Math.max(3,k),{rows:1});H.num(a,'a');H.num(b,'b');H.sign(MINUS);H.fill(a);const t=dg(a).reverse();
  for(let p=0;p<k;p++){const y=Math.floor(b/PL[p].v)%10;if(p>=String(b).length&&t[p]>=0){if(p<k-1||t[p])H.digit(p,'r',t[p]);continue}S.finger(H.cx(p)+4,246);if(p==k-1&&t[p]==0&&y==0)break;
    const enough=t[p]>=y,nm=`<b style="color:${PL[p].c}">${PL[p].n}</b>`;
    if(y>0&&!easy)await pick({s:`${nm}: יש ${m(t[p])}. מורידים ${m(y)}. מספיק?`,keep:1,cols:2,opts:[{t:'כן',ok:enough,why:enough?'מספיק!':`${m(t[p])} קטן מ־${m(y)}. אין מספיק.`},{t:'לא',ok:!enough,why:enough?`${m(t[p])} לא קטן מ־${m(y)}. יש מספיק.`:'נכון, אין מספיק.'}]});
    if(!enough){await btnSay('אין מספיק. פורטים מהחדר השכן.',`פורטים ${oneTo[p+1]} ל־10 ${PL[p].n}`);t[p+1]--;H.strike(p+1);H.digit(p+1,'c',t[p+1],{c:COL.red});await H.split(p+1);t[p]+=10;H.strike(p);H.digit(p,'c',t[p],{c:COL.red})}
    await num({s:`${nm}: ${m(t[p]+' '+MINUS+' '+y + ' = ?')}`,ans:t[p]-y,diag:v=>v==t[p]+y?'זה חיסור. מורידים, לא מוסיפים.':enough?'מורידים עיגולים, וסופרים מה נשאר.':`עכשיו יש כאן ${m(t[p])} עיגולים.`,hint:'מורידים עיגולים, וסופרים מה נשאר.',why:'נכון!'});
    H.set(p,t[p]-y);H.digit(p,'r',t[p]-y)}
  S.nofinger();say(m(fmt(a)+' '+MINUS+' '+fmt(b)+' = '+fmt(a-b)));fb('✓ פתרתם תרגיל שלם!','ok')}
const mk=(ds)=>+ds.reverse().join('');           // ds: אחדות, עשרות, מאות, אלפים
function genAdd(car,k){const a=[],b=[];for(let p=0;p<k;p++){const c=car.includes(p),in1=car.includes(p-1)?1:0;let x,y;do{x=R(1,8);y=R(1,8)}while(c?!(x+y>=10&&x+y+in1<=17):x+y+in1>9);a.push(x);b.push(y)}return[mk(a),mk(b)]}
function genSub(bor,k){const a=[],b=[];for(let p=0;p<k;p++){const c=bor.includes(p),lent=bor.includes(p-1)?1:0;let x,y;do{x=R(1,9);y=R(1,8)}while(c?!(x-lent<y&&x-lent>0):x-lent<y+(p==k-1?1:0));a.push(x);b.push(y)}return[mk(a),mk(b)]}

/* a בן 5 ספרות פחות b בן kb ספרות, פריטה רק בחדרים bor */
function genBig(bor,kb){const a=[],b=[];for(let p=0;p<5;p++){const c=bor.includes(p),lent=bor.includes(p-1)?1:0;let x,y;do{x=R(p==4?2:1,9);y=p<kb?R(1,8):0}while(c?!(x-lent<y&&x-lent>0):x-lent<y+(p==4?1:0));a.push(x);p<kb&&b.push(y)}return[mk(a),mk(b)]}
/* מספר במילים עד 99,999 (ספרת הרבבות 2 ומעלה) */
const M1=['','אחד','שניים','שלושה','ארבעה','חמישה','שישה','שבעה','שמונה','תשעה'];
const words5=n=>{if(n<10000)return words(n);const T=Math.floor(n/1000),r=n%1000,w=D10[Math.floor(T/10)]+(T%10?' ו'+M1[T%10]:'')+' אלף';if(!r)return w;const q=words(r);return w+(q.includes(' ו')?' ':' ו')+q};
const dig5=()=>{let d;do{const a=R(2,8);d=[a,...shuffle([1,2,3,4,5,6,7,8,9].filter(x=>x!=a)).slice(0,4)]}while(d[3]==1||d[4]==1||d[2]==1);return d};
/* ---- סדר פעולות ---- */
const calc=(a,o,b)=>o=='+'?a+b:o==MINUS?a-b:o==MUL?a*b:a/b;
const nextOp=e=>{let i=e.findIndex(x=>x==MUL||x==':');return i<0?1:i};
function drawEx(S,e,y,flat){const w=e.map(x=>typeof x=='number'?fmt(x).length*18+16:48);let x=180-w.reduce((a,b)=>a+b)/2;return e.map((v,i)=>{const c=x+w[i]/2;x+=w[i];if(typeof v=='number')return{x:c,w:w[i],g:S.text(c,y+11,fmt(v),{s:31})};const g=E('g',{},S.root),hot=!flat&&(v==MUL||v==':');E('circle',{cx:c,cy:y,r:18,fill:hot?COL.gold:'#fff',stroke:COL.ink,'stroke-width':2},g);S.text(c,y+8,v,{s:24,p:g});return{x:c,w:w[i],g}})}
const box=(S,d,i,y)=>{const a=d[i-1].x-d[i-1].w/2-1,b=d[i+1].x+d[i+1].w/2+1;S.rect(a,y-24,b-a,48,{c:COL.t,w:3})};
async function ordQ(S,e,flat){let y=40;while(e.length>1){const d=drawEx(S,e,y,flat),i=nextOp(e);let k=i;
    if(e.length>3){await tap({s:'על איזה סימן לוחצים קודם?',ansT:m(e[i]),exp:'קודם כפל וחילוק, משמאל לימין.',els:d.map((q,j)=>({e:q.g,ok:j==i,j})).filter(q=>typeof e[q.j]!='number').map(q=>({...q,why:q.ok?`נכון, קודם ${m(e[i])}`:(e[q.j]==MUL||e[q.j]==':')?'גם זה חזק. אבל הולכים משמאל לימין.':'כפל וחילוק חזקים יותר. הם קודם.'}))})}
    const[a,o,b]=e.slice(i-1,i+2),v=calc(a,o,b);box(S,d,i,y);
    await num({s:`${m(fmt(a)+' '+o+' '+fmt(b) + ' = ?')}`,ans:v,hint:o==MUL?`${m(a)} קבוצות של ${m(b)}.`:o==':'?`כמה פעמים ${m(b)} נכנס ב־${m(a)}?`:'מחשבים לאט. אפשר גם על דף.',why:'נכון!'});
    S.line(d[i].x,y+26,d[i].x,y+40,{c:COL.t});e=[...e.slice(0,i-1),v,...e.slice(i+2)];y+=66}
  drawEx(S,e,y);S.rect(140,y-25,80,50,{c:COL.h,w:4});say(`התשובה: ${m(e[0])}`)}

/* ---- סיפור חילוק ---- */
function groups(S,n,each,o={}){const w=344/Math.min(n,5),out=[];for(let i=0;i<n;i++){const X=8+(i%5)*w+w/2,Y=(o.y||60)+Math.floor(i/5)*112;S.rect(X-w/2+3,Y,w-6,o.h||100,{f:'#fff',c:COL.t});for(let j=0;j<each;j++){const k=w>90?4:3;out.push([X+((j%k)-(k-1)/2)*18,Y+16+Math.floor(j/k)*19])}}return out}
const kids=[['שקלים','ילדים'],['מדבקות','ילדים'],['כדורים','ילדים']];

/* ---- זוויות ---- */
let bagA=[];const kindNext=()=>{if(!bagA.length)bagA=shuffle([[30,45,60],[90],[115,125,140]]);return bagA.pop()};
const KIND=a=>a<90?'חדה':a==90?'ישרה':'קהה';
const angWhy=a=>a<90?'קטנה מפינה של דף: חדה.':a==90?'בדיוק כמו פינה של דף: ישרה.':'גדולה מפינה של דף: קהה.';
function dots(S){const o=[];S.rect(90,30,180,180,{f:'#fff'});for(let r=0;r<3;r++)for(let c=0;c<3;c++){const g=E('g',{},S.root);E('circle',{cx:120+c*60,cy:60+r*60,r:24,fill:'transparent'},g);E('circle',{cx:120+c*60,cy:60+r*60,r:7,fill:COL.ink},g);o.push({g,c:c-1,r:1-r,x:120+c*60,y:60+r*60})}S.line(180,120,180,60,{w:6,c:COL.t});E('circle',{cx:180,cy:120,r:8,fill:COL.gold,stroke:COL.ink,'stroke-width':2},S.root);return o}

const HOUSES=[
{id:'place',t:'בית המספרים',hello:'לכל ספרה יש חדר. החדר קובע כמה היא שווה.',end:'החדר קובע כמה הספרה שווה.',
 cover:S=>{const H=new NumHouse(S,4);H.num(4352,'one');H.fill(4352)},
 demo:async(S,go)=>{const H=new NumHouse(S,4),n=4352;await go(`המספר ${m(n)} נכנס לבית.`);
  for(const p of[3,2,1,0]){const d=dg(n)[3-p];S.finger(H.cx(p)+4,164);H.digit(p,'one',d);H.set(p,d);await go(`<b style="color:${PL[p].c}">${d} ${PL[p].n}</b> ${p==3?'הם':'הן'} ${m(d*PL[p].v)}`,2600)}
  S.nofinger();await go(`${m('4,000 + 300 + 50 + 2')}`,3000);await go('אותה ספרה בחדר אחר: שווה אחרת!')},
 q:[async S=>{const n=distinct4(),p=pickOf([1,2]),d=dg(n)[3-p],H=new NumHouse(S,4);H.num(n,'one');H.fill(n);S.finger(H.cx(p)+4,164);
   await pick({s:`${m(colr(n,p))}<br>כמה שווה הספרה ${m(d)}?`,cols:3,keep:1,opts:[1,10,100].map(v=>({t:m(d*v),ok:v==PL[p].v,why:v==PL[p].v?`נכון! ${cnt(d,p)}.`:`היא בחדר ה${PL[p].n}, לא ב${PL[v==1?0:v==10?1:2].n}.`}))})},
  async S=>{const n=distinct4(),d=dg(n),p=pickOf([1,2]),H=new NumHouse(S,4);H.num(n,'one');H.fill(n);const t=d.map((x,i)=>i==3-p?'?':fmt(x*PL[3-i].v)).join(' + ');
   await num({s:`${m(fmt(n)+' = '+t)}<br>איזה מספר חסר?`,ans:d[3-p]*PL[p].v,diag:v=>v==d[3-p]?`${cnt(d[3-p],p)}. כמה זה שווה?`:`מסתכלים בחדר ה${PL[p].n}.`,exp:`${cnt(d[3-p],p)}: ${m(d[3-p]*PL[p].v)}.`,show:()=>S.finger(H.cx(p)+4,164)})},
  async S=>{const n=distinct4(),a=dg(n),sw=(i,j)=>{const b=[...a];[b[i],b[j]]=[b[j],b[i]];return+b.join('')};S.text(180,90,cut(n)[0],{s:28});S.text(180,140,cut(n)[1],{s:28});
   await pick({s:'איזה מספר כתוב כאן במילים?',opts:uniq(n,{v:sw(2,3),why:'העשרות והאחדות התחלפו.'},{v:sw(1,2),why:'המאות והעשרות התחלפו.'}),exp:words(n)})},
  async S=>{let n;do n=distinct4();while(dg(n)[1]>6);const k=R(2,3),H=new NumHouse(S,4);H.num(n,'one');H.fill(n);
   await pick({s:`${m(n)}<br>איזה מספר גדול ממנו ב־${m(k*100)}?`,opts:uniq(n+k*100,{v:n+k*10,why:`הוספתם ${k} עשרות. צריך ${k} מאות.`},{v:n-k*100,why:'זה קטן יותר. צריך גדול יותר.'}),show:()=>S.finger(H.cx(2)+4,164),exp:`מוסיפים ${k} בחדר המאות.`});H.set(2,dg(n)[1]+k);H.num(n+k*100,'one')},
  async S=>{let n,a,c;do{n=distinct4();a=dg(n);c=[...new Set(perms(a))].map(x=>+x.join(''))}while(!c.some(x=>x<n&&x%2)||!c.some(x=>x<n&&!(x%2))||!c.some(x=>x>n&&x%2));
   const f=g=>pickOf(c.filter(x=>x!=n&&String(x).length==4&&g(x)));S.text(180,60,fmt(n),{s:40});a.forEach((d,i)=>{S.rect(52+i*66,100,56,64,{f:'#fff6df'});S.text(80+i*66,143,String(d),{s:34})});
   await pick({s:'אותן ספרות. איזה מספר <b>קטן יותר</b> וגם <b>אי־זוגי</b>?',opts:[{t:m(f(x=>x<n&&x%2)),ok:1,why:'קטן יותר, ומסתיים בספרה אי־זוגית.'},{t:m(f(x=>x<n&&!(x%2))),why:'הוא קטן יותר, אבל זוגי.'},{t:m(f(x=>x>n&&x%2)),why:'הוא אי־זוגי, אבל גדול יותר.'}],exp:'קודם אלפים, אחר כך מאות. ובסוף ספרה אי־זוגית.'})}]},

{id:'split',t:'פורטים ונשאר אותו מספר',hello:'פורטים מאה ל־10 עשרות. המספר לא משתנה.',end:'פרטנו, והמספר נשאר אותו מספר.',
 cover:S=>{const H=new NumHouse(S,3);H.fill(253);H.num(253,'one')},
 demo:async(S,go)=>{const H=new NumHouse(S,3);H.fill(253);H.num(253,'one');await go(`${m(253)} הוא 2 מאות, 5 עשרות, 3 אחדות.`,3200);S.finger(H.cx(2)+4,150);await go('פורטים מאה אחת.',1600);S.nofinger();await H.split(2);H.digit(2,'one',1);H.digit(1,'one',15);await go('עכשיו: מאה אחת, 15 עשרות, 3 אחדות.',3400);await go(`זה עדיין ${m(253)}!`)},
 q:[async S=>{const n=R(2,5)*100+R(2,8)*10+R(1,8),[h,t,u]=dg(n),H=new NumHouse(S,3);H.fill(n);H.num(n,'one');await btnSay(`${m(n)}. פורטים מאה אחת.`,'פורטים מאה');await H.split(2);H.digit(2,'one',h-1);H.digit(1,'one','?');
   await num({s:'כמה עשרות יש עכשיו?',ans:t+10,diag:v=>v==t?'נוספו עוד 10 עשרות.':v==t+1?'מאה אחת היא 10 עשרות, לא 1.':'סופרים את העיגולים בחדר העשרות.',exp:`היו ${t}, ונוספו 10.`});H.digit(1,'one',t+10);say(`${m(n)} נשאר ${m(n)}!`)},
  async S=>{const n=R(2,6)*100+R(2,8)*10+R(1,8),[h,t,u]=dg(n),H=new NumHouse(S,3);H.fill(n);H.num(n,'one');await btnSay(`${m(n)}. פורטים עשרת אחת.`,'פורטים עשרת');await H.split(1);H.digit(1,'one',t-1);H.digit(0,'one','?');
   await num({s:'כמה אחדות יש עכשיו?',ans:u+10,diag:v=>v==u?'נוספו עוד 10 אחדות.':v==u+1?'עשרת אחת היא 10 אחדות, לא 1.':'סופרים את העיגולים בחדר האחדות.',exp:`היו ${u}, ונוספו 10.`});H.digit(0,'one',u+10)},
  async S=>{const h=R(2,5),t=R(11,17),u=R(1,8),n=h*100+t*10+u,H=new NumHouse(S,3);H.set(2,h);H.set(1,t);H.set(0,u);H.digit(2,'one',h);H.digit(1,'one',t);H.digit(0,'one',u);
   await btnSay('יותר מ־10 עשרות? אורזים אותן למאה.','אורזים 10 עשרות');await H.pack(1);H.digit(2,'one',h+1);H.digit(1,'one',t-10);await num({s:'איזה מספר בבית?',ans:n,diag:v=>'קוראים: מאות, עשרות, אחדות.',exp:`${cnt(h+1,2)}, ${cnt(t-10,1)}, ${cnt(u,0)}.`})},
  async S=>{const n=R(3,6)*100+R(3,8)*10+R(2,8),[h,t,u]=dg(n),H=new NumHouse(S,3);H.fill(n);H.num(n,'one');const f=(a,b,c)=>`${a} מאות, ${b} עשרות, ${c} אחדות`;
   await pick({s:`מה <b>עוד</b> שווה ל־${m(n)}?`,opts:[{t:f(h-1,t+10,u),ok:1,why:'מאה אחת נפרטה ל־10 עשרות.'},{t:f(h-1,t+1,u),why:'מאה אחת היא 10 עשרות, לא 1.'},{t:f(h,t+10,u),why:'הוסיפו עשרות, אבל לא פרטו מאה.'}],exp:'מורידים מאה, ומוסיפים 10 עשרות.'})}]},

{id:'jumps',t:'קפיצות שוות',hello:'בסדרה קופצים כל פעם אותו מספר.',end:'קודם מוצאים את הקפיצה. אחר כך ממשיכים.',
 cover:S=>{const L=new Line(S,14,35);[14,21,28,35].forEach(v=>L.tick(v));L.hop(14,21,'+7');L.hop(21,28,'+7')},
 demo:async(S,go)=>{const L=new Line(S,14,42);[14,21,28].forEach(v=>L.tick(v));await go(`${m('14, 21, 28, ?')}`,2200);L.hop(14,21,'+7');await go(`מ־${m(14)} ל־${m(21)} קופצים ${m(7)}.`);L.hop(21,28,'+7');await go(`שוב ${m(7)}. זו הקפיצה!`);L.hop(28,35,'+7',COL.th);L.tick(35,{c:COL.th});await go(`${m('28 + 7 = 35')}. זה המספר הבא.`)},
 q:[[2,5,1,0],[3,9,1,0],[100,0,0,1],[-1,0,0,2],[10,0,0,3]].map(([a,b,tab,k])=>async S=>{const st=tab?R(a==2?3:6,a==2?5:9):a,s0=k==0?st*R(1,4):k==1?R(11,46)*100+50:k==2?pickOf([2,3,4,5])*1000+R(3,8)*10+R(5,8):R(2,8)*100+70+R(1,9);
   const v=[0,1,2,3].map(i=>s0+i*st),L=new Line(S,Math.min(v[0],v[3]),Math.max(v[0],v[3])),mid=k==3,q=mid?2:3;let lab;v.forEach((x,i)=>{i==q?(L.tick(x,{t:'?',c:COL.th}),lab=S.lab):L.tick(x)});const list=v.map((x,i)=>i==q?'?':fmt(x)).join(' , '),ab=Math.abs(st),dir=st<0?MINUS:'+';
   const op=st<0?[['−1','ok'],['+1'],['−10']]:[['+'+ab,'ok'],['+'+(ab==100||ab==10?ab/10:ab+1)],[MINUS+ab]];
   await pick({s:`${m(list)}<br>כמה בכל קפיצה?`,cols:3,opts:op.map(([t,o])=>({t:m(t),ok:!!o,why:o?'נכון!':(t[0]==MINUS)!=(st<0)?'בודקים: המספרים גדלים או קטנים?':`בודקים: מ־${m(v[0])} ל־${m(v[1])}.`})),show:()=>S.hint||(S.hint=L.hop(v[0],v[1],'?')),exp:`מ־${m(v[0])} ל־${m(v[1])}: ${m(dir+ab)}`});
   (S.hint||[]).forEach(x=>x.remove());for(let i=0;i<q;i++)L.hop(v[i],v[i+1],dir+ab,i==q-1?COL.th:COL.t);
   await num({s:`${m(list)}<br>איזה מספר חסר?`,ans:v[q],diag:x=>x==v[q]-2*st?'קפצתם לכיוון ההפוך.':`${m(fmt(v[q-1])+' '+dir+' '+ab)}`,exp:m(fmt(v[q-1])+' '+dir+' '+ab+' = '+fmt(v[q]))});lab.textContent=fmt(v[q])})},

{id:'line',t:'איפה המספר גר?',hello:'על הישר: ימינה גדלים, שמאלה קטנים.',end:'בין שני קצוות: גדול מזה, וקטן מזה.',
 cover:S=>{const L=new Line(S,3200,3300);S.line(L.x(3200),170,L.x(3300),170,{w:12,c:COL.gold});L.tick(3200);L.tick(3300)},
 demo:async(S,go)=>{const L=new Line(S,3200,3300);L.tick(3200);L.tick(3300);await go(`הישר: מ־${m(3200)} עד ${m(3300)}.`);S.line(L.x(3200),170,L.x(3300),170,{w:12,c:COL.gold});await go('הקטע הצהוב הוא הרחוב שלנו.');L.tick(3280,{c:COL.h,up:1});await go(`${m(3280)} גר כאן. הוא בין שני הקצוות.`);S.text(326,126,'3,400',{c:COL.red,s:18});S.line(338,140,338,158,{c:COL.red,w:4});await go(`${m(3400)} גדול מ־${m(3300)}. הוא בחוץ.`)},
 q:[0,1,2,3].map(k=>async S=>{const a=R(12,85)*100+pickOf([20,30,40,60,70]),b=a+100,L=new Line(S,a,b);S.line(L.x(a),170,L.x(b),170,{w:12,c:COL.gold});L.tick(a);L.tick(b);
   const mark=(v,c)=>v<a?(S.text(24,120,fmt(v),{s:15,c}),S.line(20,130,20,155,{c,w:4})):v>b?(S.text(336,120,fmt(v),{s:15,c}),S.line(340,130,340,155,{c,w:4})):L.tick(v,{c,up:1,s:17});
   const inn=()=>{let v;do v=a+R(12,88);while(v%10==0);return v},w=v=>({t:m(v),why:v<a?`הוא קטן מ־${m(a)}.`:`הוא גדול מ־${m(b)}.`,v});
   if(k==0){const v=inn();await pick({s:'איזה מספר גר בקטע הצהוב?',opts:[{t:m(v),ok:1,v},w(a-pickOf([90,99,60])),w(b+pickOf([90,300,60]))],show:x=>mark(x.v,COL.red),reveal:()=>mark(v,COL.h),exp:'גדול מהקצה השמאלי, וקטן מהימני.'});mark(v,COL.h)}
   if(k==1){let v=0;await num({s:'כתבו מספר <b>משלכם</b> מהקטע הצהוב.',ans:a+37,ok:x=>x>a&&x<b&&(v=x),diag:x=>x==a||x==b?'זה הקצה. מחפשים מספר בפנים.':x<a?`הוא קטן מ־${m(a)}.`:`הוא גדול מ־${m(b)}.`,show:x=>x>99&&mark(x,COL.red),exp:'זו רק דוגמה אחת.'});mark(v||a+37,COL.h)}
   if(k==2){const near=pickOf([0,1]),v=near?b-R(6,24):a+R(6,24);mark(v,COL.h);await pick({s:`לאיזה קצה ${m(v)} קרוב יותר?`,keep:1,cols:2,opts:[a,b].sort((x,y)=>y-x).map(e=>({t:m(e),ok:Math.abs(e-v)<50,why:Math.abs(e-v)<50?'נכון! המרחק קצר יותר.':'מסתכלים: הצד השני קרוב יותר.'}))})}
   if(k==3){const v=pickOf([a-R(11,60),b+R(11,60)]),i1=inn();let i2;do i2=inn();while(i2==i1);await pick({s:'מי <b>לא</b> גר בקטע הצהוב?',opts:[{t:m(v),ok:1,why:v<a?`קטן מ־${m(a)}. הוא בחוץ.`:`גדול מ־${m(b)}. הוא בחוץ.`,v},{t:m(i1),why:'הוא בפנים.',v:i1},{t:m(i2),why:'הוא בפנים.',v:i2}],show:x=>mark(x.v,COL.h)});mark(v,COL.red)}})},

{id:'add',tol:2,t:'חיבור: אורזים 10',hello:'10 בחדר אחד? אורזים ומעבירים לחדר הבא.',end:'10 בחדר אחד הם 1 בחדר הבא.',
 cover:S=>{const H=new NumHouse(S,3,{rows:1});H.num(247,'a');H.num(135,'b');H.sign('+')},
 demo:async(S,go)=>{const H=new NumHouse(S,3,{rows:1});H.num(247,'a');H.num(135,'b');H.sign('+');[12,7,3].forEach((n,p)=>H.set(p,n));await go(`${m('247 + 135')}. מתחילים באחדות.`,2600);S.finger(H.cx(0)+4,246);await go(`${m('7 + 5 = 12')}. יותר מ־9!`);await go('אורזים 10 אחדות לעשרת אחת.',1800);await H.pack(0);H.digit(1,'c',1);H.digit(0,'r',2);await go('נשארו 2. עשרת אחת עברה.');S.finger(H.cx(1)+4,246);H.digit(1,'r',8);await go(`עשרות: ${m('4 + 3 + 1 = 8')}`);S.finger(H.cx(2)+4,246);H.digit(2,'r',3);await go(`מאות: ${m('2 + 1 = 3')}`);S.nofinger();await go(`${m('247 + 135 = 382')}`)},
 q:[S=>addQ(S,...genAdd([],3)),S=>addQ(S,...genAdd([0],3)),S=>addQ(S,...genAdd([1],3)),S=>addQ(S,...genAdd([2],4)),
  async S=>{S.rect(110,40,140,130,{f:'#fff',c:COL.u});for(let i=0;i<14;i++)S.disc(140+(i%5)*20,70+Math.floor(i/5)*24,COL.u);S.text(180,158,'14',{s:24,c:COL.u});await pick({s:'בחדר האחדות יש 14. מה עושים?',opts:[{t:'אורזים 10, ונשארות 4',ok:1,why:'10 אחדות הן עשרת אחת.'},{t:'כותבים 14 בחדר האחדות',why:'בכל חדר יש מקום לספרה אחת.'},{t:'כותבים 4, וזורקים את השאר',why:'אסור לאבד 10 אחדות!'}],exp:'10 אחדות עוברות, בתור עשרת אחת.'})}]},

{id:'sub',tol:2,t:'חיסור: פורטים 10',hello:'אין מספיק? פורטים מהחדר השכן.',end:'אין מספיק? פורטים 1 ל־10.',
 cover:S=>{const H=new NumHouse(S,3,{rows:1});H.num(352,'a');H.num(127,'b');H.sign(MINUS);H.fill(352)},
 demo:async(S,go)=>{const H=new NumHouse(S,3,{rows:1});H.num(352,'a');H.num(127,'b');H.sign(MINUS);H.fill(352);await go(`${m('352 − 127')}. מתחילים באחדות.`);S.finger(H.cx(0)+4,246);await go('יש 2, ומורידים 7. אין מספיק!');await go('פורטים עשרת ל־10 אחדות.',1600);H.strike(1);H.digit(1,'c',4,{c:COL.red});await H.split(1);H.strike(0);H.digit(0,'c',12,{c:COL.red});await go('עכשיו 12 אחדות, ונשארו 4 עשרות.',3000);H.set(0,5);H.digit(0,'r',5);await go(m('12 − 7 = 5'));S.finger(H.cx(1)+4,246);H.set(1,2);H.digit(1,'r',2);await go(`עשרות: ${m('4 − 2 = 2')}`);S.finger(H.cx(2)+4,246);H.set(2,2);H.digit(2,'r',2);await go(`מאות: ${m('3 − 1 = 2')}`);S.nofinger();await go(m('352 − 127 = 225'))},
 q:[S=>subQ(S,...genSub([],3),1),S=>subQ(S,...genSub([0],3)),S=>subQ(S,...genSub([1],3)),S=>subQ(S,...genSub([1],4))]},

{id:'miss',tol:2,t:'המספר שהתחבא',hello:'שלם אחד, ושני חלקים. חלק אחד התחבא.',end:'השלם פחות חלק אחד: זה החלק השני.',
 cover:S=>bar(S,[{w:3,t:'30',c:COL.t},{w:2,t:'?',c:COL.th}],'50'),
 demo:async(S,go)=>{await go(`${m('30 + ? = 50')}`,1800);const y=bar(S,[{w:3,t:'30',c:COL.t},{w:2,t:'?',c:COL.th}],'50');S.finger(180,y-24);await go(`${m(50)} הוא השלם. הכול ביחד.`);S.finger(100,y+42);await go(`${m(30)} הוא חלק אחד.`);S.finger(290,y+42);await go('איזה חלק חסר?',2000);await go(`שלם פחות חלק: ${m('50 − 30 = 20')}`,3200);S.nofinger();fillQ(S,20);S.text(180,230,'30 + 20 = 50',{s:26,c:COL.h});await go('בודקים: יצא השלם!')},
 q:[0,1,2,3].map(k=>async S=>{const sm=k<1||k==2,A=sm?R(2,5)*10:R(2,4)*100+R(2,8)*10+R(2,8),B=sm?R(1,4)*10+R(1,9):R(1,3)*100+R(2,8)*10+R(2,8),W=A+B,ex=k<2?`${fmt(A)} + ? = ${W}`:`${W} ${MINUS} ? = ${A}`;
   S.text(180,40,ex,{s:28});
   await pick({s:'מי <b>השלם</b>, הכול ביחד?',cols:2,opts:[{t:m(W),ok:1,why:k<2?'נכון! זה הסכום.':'נכון! ממנו מורידים.'},{t:m(A),why:'זה רק חלק. מחפשים את הכול.'}]});
   const y=bar(S,[{w:A,t:fmt(A),c:COL.t},{w:B,t:'?',c:COL.th}],fmt(W),{y:140});
   await pick({s:'איך מוצאים את החלק שהתחבא?',cols:1,opts:[{t:m(W+' '+MINUS+' '+A),ok:1,why:'שלם פחות חלק.'},{t:m(W+' + '+A),why:'זה יוצא יותר מהשלם!'}]});
   await num({s:`${m(W+' '+MINUS+' '+A + ' = ?')}`,ans:B,hint:'קופצים מהחלק עד השלם.',show:()=>{if(S.h)return;S.h=1;const r=Math.ceil((A+1)/(sm?10:100))*(sm?10:100);S.hint=[S.text(180,232,r<W?`${A} → ${r} → ${W}`:`${A} → ${W}`,{s:20,c:COL.t})];if(r<W)S.hint.push(S.text(180,262,`+${r-A}   +${W-r}`,{s:20,c:COL.th}))},exp:m(A+' + '+B+' = '+W)});
   (S.hint||[]).forEach(e=>e.remove());fillQ(S,B);S.text(180,232,ex.replace('?',B),{s:26,c:COL.h})})},

{id:'one',t:'כפול 1, ומי גדול יותר?',hello:'כפול 1: נשארים עם אותו מספר.',end:'כפול 1 לא משנה את המספר.',
 cover:S=>rows(S,1,6,60),
 demo:async(S,go)=>{rows(S,1,6,50);await go(`שורה אחת של 6: ${m('1 '+MUL+' 6 = 6')}`);await go(`עוד פעם כפול 1? עדיין ${m(6)}.`);rows(S,3,6,110,COL.h);await go(`3 שורות של 6: זה כבר ${m(18)}.`);await go('הצד הפתוח של הסימן פונה לגדול.',1200);S.text(180,250,'6 < 18',{s:36});await go(m('6 < 18'))},
 q:[async S=>{const n=R(12,60),pic=()=>{if(S.h)return;S.h=1;S.rect(60,90,240,60,{f:COL.t+'22',c:COL.t});S.text(180,130,String(n),{s:32,c:COL.t})};await num({show:pic,reveal:pic,s:`${m(`${n} ${MUL} 1` + ' = ?')}`,ans:n,diag:v=>v==n+1?'זה ועוד 1. כאן זה כפול 1.':`קבוצה אחת של ${m(n)}.`,exp:`קבוצה אחת של ${m(n)}.`})},
  ...[0,1,2,3].map(k=>async S=>{const n=k==2?R(21,48):R(11,19),c=R(2,5),L=k==0?[n,1]:k==1?[n,c]:k==2?[n,1]:[n,1,1],Rr=k==0?[n,c]:k==1?[n,1,1]:k==2?[n,1,1,1]:[n,c,1],p=a=>a.reduce((x,y)=>x*y),v=[p(L),p(Rr)],j=a=>a.join(` ${MUL} `);
   S.rect(16,40,130,70,{f:'#fff'});S.rect(214,40,130,70,{f:'#fff'});S.text(81,83,j(L),{s:22});S.text(279,83,j(Rr),{s:Rr.length>3?18:22});S.rect(155,48,50,54,{f:'#fff6df',c:COL.gold,w:4});
   const show=()=>{if(S.h)return;S.h=1;[L,Rr].forEach((a,i)=>{const g=a.filter(x=>x<9&&x>1)[0]||1;for(let r=0;r<g;r++)S.rect(16+i*198,126+r*28,130,22,{r:5,f:COL.t+'22',c:COL.t}),S.text(81+i*198,142+r*28,String(n),{s:16,c:COL.t})})};
   const ok=v[0]<v[1]?'<':v[0]>v[1]?'>':'=';await pick({s:'איזה סימן מתאים באמצע?',keep:1,cols:3,opts:['<','=','>'].map(o=>({t:`<bdi class="m sig" dir="ltr">${o=='<'?'&lt;':o=='>'?'&gt;':o}</bdi>`,ok:o==ok,why:o==ok?(o=='='?'שווים! כפול 1 לא משנה.':'הצד הפתוח פונה לגדול.'):ok=='='?'כפול 1 לא משנה את המספר.':o=='='?'סופרים כמה קבוצות בכל צד.':'הצד הפתוח צריך לפנות לגדול.'})),show,reveal:show});show();S.text(180,86,ok,{s:34})})]},

{id:'div',t:'חילוק: מחלקים שווה',hello:'כל אחד מקבל אותו מספר.',end:'כופלים חזרה, ומגיעים למה שהיה בהתחלה.',
 cover:S=>groups(S,3,4).forEach(([x,y])=>S.disc(x,y,COL.th)),
 demo:async(S,go)=>{const pos=groups(S,3,4,{y:120}),g=[];for(let i=0;i<12;i++)g.push(S.disc(60+i*22,60,COL.th));await go(`12 קלפים ל־3 ילדים: ${m('12 : 3')}`);await go('מחלקים אחד לכל ילד, ושוב.',900);for(let r=0;r<4;r++)for(let i=0;i<3;i++){S.mv(g[r*3+i],...pos[i*4+r]);await sleep(260)}await sleep(500);await go(`כל ילד קיבל 4: ${m('12 : 3 = 4')}`,3000);await go(`ואחורה: ${m(`3 ${MUL} 4 = 12`)}. חזרנו להתחלה!`,3400)},
 q:[async S=>{const k=R(2,4),e=R(3,6),n=k*e,pos=groups(S,k,e,{y:130}),g=[];for(let i=0;i<n;i++)g.push(S.disc(24+(i%15)*22,30+Math.floor(i/15)*22,COL.th));await btnSay(`${n} קלפים ל־${k} ילדים.`,'מחלקים שווה');ui('');for(let r=0;r<e;r++)for(let i=0;i<k;i++){S.mv(g[r*k+i],...pos[i*e+r]);await sleep(120)}await sleep(400);await num({s:`${m(n+' : '+k + ' = ?')}<br>כמה קיבל כל ילד?`,ans:e,diag:v=>v==k?'זה מספר הילדים. כמה יש לכל ילד?':v==n?'זה הכול ביחד. כמה יש לילד אחד?':'סופרים בתוך ריבוע אחד.',exp:'סופרים בתוך ריבוע אחד.'})},
  ...[0,1].map(k=>async S=>{const b=k?10:R(3,5),e=k?R(3,9):R(2,6),n=b*e;S.text(180,34,`? : ${b} = ${e}`,{s:30});const pos=groups(S,b,0,{y:60,h:k?92:100});for(let i=0;i<b;i++){const w=344/Math.min(b,5);S.text(8+(i%5)*w+w/2,(60+Math.floor(i/5)*112)+58,String(e),{s:28,c:COL.th})}
   await num({s:`חילקו ל־${b} קופסאות. בכל אחת ${e}.<br>כמה היו <b>בהתחלה</b>?`,ans:n,diag:v=>v==b+e?`לא מחברים. יש ${b} קופסאות של ${e}.`:v*e==b||v*b==e||v<e?'בהתחלה היו יותר! מאספים את כל הקופסאות.':`אוספים: ${m(b+' '+MUL+' '+e)}`,exp:m(`${b} ${MUL} ${e} = ${n}`)});fillQ(S,n)}),
  async S=>{const b=R(3,6),e=R(3,8),n=b*e;S.text(180,60,`${n} : ${b}`,{s:44});await pick({s:'איזה סיפור מתאים לתרגיל?',opts:[{t:`${n} מדבקות מתחלקות שווה בין ${b} ילדים. כמה לכל ילד?`,ok:1,why:'נכון! מחלקים שווה.'},{t:`יש ${n} מדבקות, וקיבלו עוד ${b}. כמה עכשיו?`,why:'כאן מוסיפים. זה חיבור.'},{t:`יש ${b} ילדים. לכל ילד ${n} מדבקות. כמה ביחד?`,why:'כאן אוספים. זה כפל.'}],exp:'מילות המפתח: מחלקים שווה.'})},
  async S=>{const b=R(3,6),e=R(3,7),n=b*e;S.text(180,50,`${n} : ${b}`,{s:44});const w=await pick({s:'בונים סיפור! מה מחלקים?',keep:1,cols:3,opts:['שקלים','כדורים','קלפים'].map(t=>({t,ok:1,why:'בחרתם!'}))});S.text(180,110,`${n} ${w.t}`,{s:26,c:COL.th});const w2=await pick({s:'למי מחלקים?',keep:1,cols:3,opts:['ילדים','קבוצות','כלבים'].map(t=>({t,ok:1,why:'בחרתם!'}))});S.text(180,150,`מתחלקים שווה בין ${b} ${w2.t}.`,{s:24,c:COL.t});
   const f=w2.t=='קבוצות',each=f?'כל קבוצה':w2.t=='ילדים'?'כל ילד':'כל כלב',g=f?'מקבלת':'מקבל';await pick({s:'ומה שואלים בסוף?',opts:[{t:`כמה ${w.t} ${g} ${each}?`,ok:1,why:'סיפור חילוק שלם!'},{t:`כמה ${w.t} יש ביחד?`,why:'את זה כבר יודעים: '+m(n)},{t:`כמה ${w2.t} יש?`,why:'את זה כבר יודעים: '+m(b)}]});S.text(180,190,`כמה ${g} ${each}?`,{s:24,c:COL.h})}]},

{id:'order',tol:2,t:'מי קודם?',hello:'כפל וחילוק חזקים. הם קודם.',end:'קודם כפל וחילוק, משמאל לימין. אחר כך חיבור וחיסור.',
 cover:S=>drawEx(S,[20,MINUS,3,MUL,4],120),
 demo:async(S,go)=>{const d=drawEx(S,[20,MINUS,3,MUL,4],50);await go('מחפשים את הסימנים.',1800);S.finger(d[3].x-6,74);await go('כפל חזק יותר. הוא קודם!');box(S,d,3,50);S.nofinger();await go(m(`3 ${MUL} 4 = 12`));drawEx(S,[20,MINUS,12],120);await go('מה שלא חישבנו יורד למטה.');drawEx(S,[8],190);S.rect(140,165,80,50,{c:COL.h,w:4});await go(m('20 − 12 = 8'));await go('למה? מורידים 3 קבוצות שלמות של 4.',3400)},
 q:[S=>ordQ(S,[R(5,20),'+',R(2,5),MUL,R(2,5)]),S=>{const b=R(2,5),c=R(2,6);return ordQ(S,[b*c+R(5,20),MINUS,b,MUL,c])},S=>{const c=R(2,5),q=R(2,6);return ordQ(S,[q+R(5,20),MINUS,q*c,':',c],1)},
  S=>{let a,b,c;do{a=R(2,9);b=R(2,9);c=R(2,6)}while(a*b%c||a*b/c<2||c==b);return ordQ(S,[a*b/c+R(10,30),MINUS,a,MUL,b,':',c],1)}]},

{id:'story',tol:2,t:'סיפורים עם מספרים',hello:'קוראים שורה, ומציירים שורה.',end:'קודם שואלים: מה השלם? מה החלקים?',
 cover:S=>bar(S,[{w:2,t:'20 ₪',c:COL.t},{w:3,t:'?',c:COL.th}],'50 ₪'),
 demo:async(S,go)=>{await go(`נועה רוצה כדור ב־${m(50)} ₪.`,2200);const y=bar(S,[{w:2,t:'20 ₪',c:COL.t},{w:3,t:'?',c:COL.th}],'50 ₪');S.finger(180,y-24);await go(`${m(50)} ₪ הוא השלם.`);S.finger(84,y+42);await go(`בשבוע הראשון היא חסכה ${m(20)} ₪.`,3000);S.finger(250,y+42);await go('כמה בשבוע השני? זה מה שחסר.',3000);S.nofinger();fillQ(S,'30 ₪');S.text(180,230,'50 − 20 = 30',{s:28,c:COL.h});await go(`${m('50 − 20 = 30')}. בודקים: ${m('20 + 30 = 50')}`,3400)},
 q:[async S=>{const a=R(2,5)*10,b=R(2,5)*10,c=R(2,4)*10,W=a+b+c;bar(S,[{w:a,t:String(a),c:COL.t},{w:b,t:String(b),c:COL.u},{w:c,t:'?',c:COL.th}],W+' ₪',{y:120});['שבוע 1','שבוע 2','שבוע 3'].forEach((t,i)=>{const w=[a,b,c],x=20+320*(w.slice(0,i).reduce((p,q)=>p+q,0)+w[i]/2)/W;S.text(x,192,t,{s:15})});
   await num({s:`נבו חוסך לקסדה: ${W} ₪.<br>כמה חסך בשבועיים הראשונים?`,ans:a+b,hint:m(a+' + '+b),exp:m(`${a} + ${b} = ${a+b}`)});await num({s:'כמה חסך בשבוע השלישי?',ans:c,diag:v=>v==a+b?'זה הסכום של שני השבועות הראשונים. כמה חסר?':`השלם ${m(W)}, וכבר יש ${m(a+b)}.`,exp:m(`${W} ${MINUS} ${a+b} = ${c}`)});fillQ(S,c)},
  async S=>{const a=pickOf([110,120,130]),b=R(5,7)*10+5,c=R(4,6)*10+R(1,4),d=R(6,9)*10+R(1,9),W=a+b+c+d,w=[a,b,c,d];bar(S,[{w:w[0],t:String(a),c:COL.t},{w:w[1],t:String(b),c:COL.t},{w:w[2],t:String(c),c:COL.t},{w:w[3],t:'?',c:COL.th}],W+' ₪',{y:120});w.forEach((x,i)=>S.text(20+320*(w.slice(0,i).reduce((p,q)=>p+q,0)+x/2)/W,192,'שבוע '+(i+1),{s:14}));
   await pick({s:`נועה חוסכת לגלגיליות: ${W} ₪.<br>כמה חסכה בשבוע 4? מה עושים קודם?`,opts:[{t:'מחברים את 3 השבועות שיודעים',ok:1,why:'ואז רואים כמה חסר לשלם.'},{t:`מחברים הכול עם ${W}`,why:`${W} הוא השלם. הוא כבר הכול ביחד.`}]});await num({s:`${m(a+' + '+b + ' = ?')}`,ans:a+b,hint:'מתחילים בשני השבועות הראשונים.'});S.text(110,225,String(a+b),{c:COL.t});await num({s:`ועוד השבוע השלישי: ${m((a+b)+' + '+c + ' = ?')}`,ans:a+b+c,hint:'קודם עשרות, אחר כך אחדות.'});S.text(230,225,String(a+b+c),{c:COL.t});
   await num({s:`כמה חסר עד ${m(W)}?`,ans:d,hint:m(`${W} ${MINUS} ${a+b+c}`),exp:m(`${W} ${MINUS} ${a+b+c} = ${d}`)});fillQ(S,d)},
  async S=>{const k=pickOf([3,5]),lo=pickOf([20,25]),hi=pickOf([50,55]);await cards(S,k,lo,hi,0);const f=S.last;S.clear();await cards(S,k,lo,hi,f)}]},

{id:'ang',t:'זוויות: בודקים עם פינה',hello:'פינה של דף היא זווית ישרה. משווים אליה.',end:'קטנה מפינה: חדה. גדולה מפינה: קהה.',
 cover:S=>{angle(S,60,150,0,50,{len:80,c:COL.t});angle(S,270,150,0,125,{len:80,c:COL.th});S.text(100,185,'חדה',{c:COL.t});S.text(270,185,'קהה',{c:COL.th})},
 demo:async(S,go)=>{let g=angle(S,110,210,0,90,{len:120});let c=corner(S,110,210,0);await go('פינה של דף: זווית <b>ישרה</b>.');g.remove();c.remove();g=angle(S,110,210,0,45,{len:120});c=corner(S,110,210,0);await go('קטנה מהפינה: זווית <b>חדה</b>.',3000);g.remove();c.remove();g=angle(S,160,210,0,130,{len:120,c:COL.th});c=corner(S,160,210,0);await go('גדולה מהפינה: זווית <b>קהה</b>.',3000);g.remove();c.remove();angle(S,40,210,0,50,{len:55});angle(S,190,210,0,50,{len:150});await go('קווים ארוכים? הזווית אותה זווית!',3400)},
 q:[...[0,1].map(()=>async S=>{const a=pickOf(kindNext()),b=a==90?0:pickOf([0,20]),x=a>90?190:110,cor=()=>S.h||(S.h=corner(S,x,200,b));angle(S,x,200,b,b+a,{len:120});await pick({s:'איזו זווית זו?',cols:3,keep:1,opts:['חדה','ישרה','קהה'].map(t=>({t,ok:t==KIND(a),why:t==KIND(a)?angWhy(a):'הפינה הצהובה עוזרת. גדולה ממנה, קטנה או בדיוק?'})),show:cor,reveal:cor,exp:angWhy(a)})}),
  async S=>{const want=KIND(kindNext()[0]),els=shuffle([35,90,130]).map((a,i)=>{const g=E('g',{},S.root);S.rect(4+i*119,40,114,150,{f:'#fff',c:COL.line,p:g});g.append(angle(S,4+i*119+(a>90?66:28),150,0,a,{len:a>90?40:70,c:COL.t}));return{e:g,ok:KIND(a)==want,why:angWhy(a)}});await tap({s:`איפה הזווית ה<b>${want}</b>?`,els,ansT:`הזווית ה${want}`,reveal:()=>els.find(x=>x.ok).e.firstChild.setAttribute('stroke',COL.h),exp:angWhy({חדה:35,ישרה:90,קהה:130}[want])})},
  async S=>{const P=[[40,20],[180,20],[285,80],[40,285]],c=pickOf([0,1]);S.root.append(E('path',{d:'M'+P.map(p=>p.join(' ')).join(' L')+' Z',fill:'#fff6df',stroke:COL.ink,'stroke-width':4,'stroke-linejoin':'round'}));
   const els=P.map((p,i)=>{const a=P[(i+3)%4],b=P[(i+1)%4],u=q=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]);return[(q[0]-p[0])/d,(q[1]-p[1])/d]},A=u(a),B=u(b),g=E('g',{},S.root),deg=Math.acos(A[0]*B[0]+A[1]*B[1])*180/Math.PI;E('path',{d:`M${p[0]} ${p[1]} L${p[0]+A[0]*32} ${p[1]+A[1]*32} A32 32 0 0 0 ${p[0]+B[0]*32} ${p[1]+B[1]*32} Z`,fill:COL.t+'44',stroke:COL.t,'stroke-width':3},g);const M=[A[0]+B[0],A[1]+B[1]],l=Math.hypot(...M);S.text(p[0]+M[0]/l*50,p[1]+M[1]/l*50+7,String(i+1),{p:g,s:22});E('circle',{cx:p[0]+M[0]/l*30,cy:p[1]+M[1]/l*30,r:34,fill:'transparent'},g);return{e:g,deg}}),min=Math.min(...els.map(e=>e.deg));
   await tap({s:'איזו זווית היא <b>הקטנה ביותר</b>?',els:els.map(e=>({...e,ok:e.deg==min,why:e.deg==min?'נכון! היא הכי צרה.':'יש זווית צרה יותר.'})),ansT:'זווית '+(els.findIndex(e=>e.deg==min)+1),exp:'היא הכי צרה.'});await sleep(200);await tap({s:'ואיזו זווית <b>קהה</b>?',els:els.map(e=>({...e,ok:e.deg>91,why:e.deg>91?'נכון! גדולה מפינה של דף.':Math.abs(e.deg-90)<1?'זו פינה של דף: ישרה.':'היא קטנה מפינה: חדה.'})),ansT:'זווית '+(els.findIndex(e=>e.deg>91)+1),exp:'רק היא גדולה מפינה של דף.'})},
  async S=>{const a=pickOf([30,35]),b=pickOf([60,70]);angle(S,20,200,0,a,{len:150,t:'1',c:COL.t});angle(S,220,200,0,b,{len:80,t:'2',c:COL.th});await pick({s:'הקווים של 1 ארוכים. איזו זווית <b>גדולה</b> יותר?',keep:1,cols:2,opts:[{t:'זווית 1',why:'הקווים ארוכים, אבל הפתיחה קטנה.'},{t:'זווית 2',ok:1,why:'הפתיחה שלה גדולה יותר.'}],exp:'מסתכלים על הפתיחה, לא על אורך הקווים.'})},
  async S=>{for(const kind of['ישרה','חדה','קהה']){S.clear();const o=dots(S),deg=q=>Math.round(Math.abs(Math.atan2(q.c,q.r))*180/Math.PI);const draw=q=>{S.l&&S.l.remove();S.l=S.line(180,120,q.x,q.y,{w:6,c:COL.th})};
    await tap({s:`נוגעים בנקודה ובונים זווית <b>${kind}</b>.`,ansT:'הקו האדום',exp:angWhy({ישרה:90,חדה:45,קהה:135}[kind]),reveal:()=>draw(o.find(q=>deg(q)=={ישרה:90,חדה:45,קהה:135}[kind])),show:x=>draw(x.q),els:o.filter(q=>(q.c||q.r)&&!(q.c==0&&q.r==1)).map(q=>({e:q.g,q,ok:KIND(deg(q))==kind&&deg(q)<180,why:deg(q)==180?'זה קו ישר אחד.':KIND(deg(q))==kind?angWhy(deg(q)):`יצאה זווית ${KIND(deg(q))}.`}))}).then(r=>r.ok&&draw(r.q));await sleep(1000)}}]},

{id:'under',t:'אחדות מתחת לאחדות',hello:'כותבים כל ספרה מתחת לחברה שלה.',end:'אחדות מתחת לאחדות, עשרות מתחת לעשרות.',
 cover:S=>{const H=new NumHouse(S,3,{rows:1});H.num(352,'a');H.num(46,'b');H.sign('+')},
 demo:async(S,go)=>{const H=new NumHouse(S,3,{rows:1});H.num(352,'a');H.sign('+');await go(`${m('352 + 46')}. איפה כותבים ${m(46)}?`,2800);S.finger(H.cx(0)+4,146);await go('מתחילים מימין, באחדות.');H.digit(0,'b',6);await go(`<b style="color:${COL.u}">6 אחדות</b> מתחת לאחדות.`,3000);S.finger(H.cx(1)+4,146);H.digit(1,'b',4);await go(`<b style="color:${COL.t}">4 עשרות</b> מתחת לעשרות.`,3000);S.finger(H.cx(2)+4,146);await go('אין מאות? משאירים ריק.');S.nofinger();[8,9,3].forEach((d,q)=>H.digit(q,'r',d));await go(m('352 + 46 = 398'))},
 q:[[3,2],[4,2],[4,3]].map(([ka,kb],i)=>async S=>{const r=k=>+Array.from({length:k},(_,j)=>R(1,j?4:4)).join(''),a=r(ka),b=r(kb),H=new NumHouse(S,ka,{rows:1});H.num(a,'a');H.sign('+');const hit=[];for(let q=0;q<ka;q++){const g=E('g',{},S.root);S.rect(H.cx(q)-H.w/2+6,106,H.w-12,32,{r:7,f:COL.gold+'55',c:COL.gold,p:g});E('rect',{x:H.cx(q)-H.w/2,y:58,width:H.w,height:200,fill:'transparent'},g);hit.push({e:g,q})}
   const dd=dg(b).reverse();for(let q=0;q<kb;q++){await tap({s:`${m(fmt(a)+' + '+colr(b,q))}<br>לאיזה חדר נכנסת הספרה ${m(`<span style="color:${PL[q].c}">${dd[q]}</span>`)}?`,ansT:'חדר ה'+NM[q],exp:`${dd[q]} ${NM[q]}: מתחת ל${NM[q]}.`,els:hit.filter(x=>x.q>=q).map(x=>({...x,ok:x.q==q,why:x.q==q?`${NM[q]} מתחת ל${NM[q]}.`:q==0?'הספרה הימנית היא אחדות.':'סופרים מימין: אחדות, עשרות, מאות.'}))});H.digit(q,'b',dd[q]);hit[q].e.remove()}
   hit.slice(kb).forEach(x=>x.e.remove());say('הכול עומד במקום!');fb('✓ עכשיו אפשר לחבר.','ok')})},

{id:'comma',t:'מתי שמים פסיק?',hello:'סופרים 3 ספרות מימין. נשארה עוד ספרה? שמים פסיק.',end:'3 ספרות מימין, ואם נשארה עוד ספרה: פסיק.',
 cover:S=>S.text(180,150,'4,732',{s:76}),
 demo:async(S,go)=>{const d=[4,7,3,2],x=i=>75+i*70,g=d.map((n,i)=>S.text(x(i),130,String(n),{s:64,c:PL[3-i].c}));await go('כתבנו מספר גדול. איפה הפסיק?');for(const[i,t]of[[3,'אחת'],[2,'שתיים'],[1,'שלוש']]){S.finger(x(i)+4,150);S.text(x(i),64,String(4-i),{s:26,c:COL.mut});await go(`סופרים מימין: ${t}.`,1500)}S.finger(x(0)+40,158);S.text(x(0)+35,136,',',{s:70,c:COL.red});await go('נשארה עוד ספרה? עכשיו פסיק!',3000);S.nofinger();await go('קוראים: 4 אלפים, פסיק, 732.',3000);S.text(180,236,'732',{s:50});await go(`ב־${m(732)} יש רק 3 ספרות. אין פסיק.`,3400)},
 q:[...[0,1].map(()=>async S=>{const n=distinct4(),d=dg(n),x=i=>75+i*70;d.forEach((c,i)=>S.text(x(i),140,String(c),{s:64}));const els=[0,1,2].map(i=>{const g=E('g',{},S.root),X=x(i)+35;S.rect(X-12,150,24,34,{r:7,f:COL.gold+'66',c:COL.gold,p:g});E('rect',{x:X-32,y:80,width:64,height:130,fill:'transparent'},g);return{e:g,i}});const cnt3=()=>S.h||(S.h=[3,2,1].map(i=>S.text(x(i),70,String(4-i),{s:26,c:COL.t})));
    await tap({s:'נוגעים במקום של הפסיק.',ansT:m(n),exp:'סופרים 3 ספרות מימין.',show:cnt3,reveal:cnt3,els:els.map(z=>({...z,ok:z.i==0,why:z.i==0?`${m(n)} נכון!`:'סופרים 3 ספרות מימין.'}))});els.forEach(z=>z.e.remove());S.text(x(0)+35,146,',',{s:70,c:COL.red})}),
  async S=>{const big=R(0,1),n=big?distinct4():R(123,987);S.text(180,140,String(n),{s:70});await pick({s:'צריך כאן פסיק?',keep:1,cols:2,opts:[{t:'כן',ok:!!big,why:big?`4 ספרות: ${m(n)}`:'יש רק 3 ספרות. אין פסיק.'},{t:'לא',ok:!big,why:big?'יש 4 ספרות. צריך פסיק.':'3 ספרות, בלי פסיק.'}]})}]},

{id:'big',t:'ערך המקום עד הרבבות',hello:'חדר חדש: רבבות. רבבה אחת היא 10,000.',end:'המקום קובע כמה הספרה שווה.',
 cover:S=>{const H=new NumHouse(S,5);H.num(46285,'one');H.fill(46285)},
 demo:async(S,go)=>{const H=new NumHouse(S,5),n=46285;await go(`המספר ${m(n)} נכנס לבית.`);for(let q=4;q>=0;q--){const d=dg(n)[4-q];S.finger(H.cx(q)+4,170);H.digit(q,'one',d);H.set(q,d);await go(`<b style="color:${PL[q].c}">${d} ${NM[q]}</b> הן ${m(d*PL[q].v)}`.replace(/(אלפים<\/b>) הן/,'$1 הם'),2700)}S.nofinger();await go(m('40,000 + 6,000 + 200 + 80 + 5'),3200)},
 q:[async S=>{const d=dig5(),n=+d.join(''),H=new NumHouse(S,5),w=pickOf([4,3]);H.num(n,'one');const els=[0,1,2,3,4].map(q=>{const g=E('g',{},S.root);E('rect',{x:H.cx(q)-H.w/2+3,y:58,width:H.w-6,height:44,rx:7,fill:COL.gold+'44',stroke:COL.gold,'stroke-width':2},g);return{e:g,q}});await tap({s:`${m(n)}<br>נוגעים בספרת ה<b>${NM[w]}</b>.`,ansT:m(d[4-w]),exp:`היא בחדר ה${NM[w]}.`,reveal:()=>H.set(w,d[4-w]),els:els.map(x=>({...x,ok:x.q==w,why:x.q==w?`${m(d[4-w])} בחדר ה${NM[w]}.`:`זה חדר ה${NM[x.q]}.`}))})},
  async S=>{const d=dig5(),n=+d.join(''),w=pickOf([4,3,2]),x=i=>46+i*62+(i>1?14:0),c5=()=>S.h||(S.h=[0,1,2,3,4].map(i=>S.text(x(i),190,NM[4-i],{s:15,c:PL[4-i].c})));S.text(x(1)+38,140,',',{s:58});const els=d.map((c,i)=>{const g=E('g',{},S.root);S.text(x(i),138,String(c),{s:56,p:g});E('rect',{x:x(i)-29,y:80,width:58,height:80,fill:'transparent'},g);return{e:g,q:4-i}});await tap({s:`בלי הבית! איפה ספרת ה<b>${NM[w]}</b>?`,ansT:m(d[4-w]),exp:'סופרים חדרים מימין.',show:c5,reveal:c5,els:els.map(z=>({...z,ok:z.q==w,why:z.q==w?`נכון! ${NM[w]}.`:`זו ספרת ה${NM[z.q]}.`}))});c5()},
  async S=>{const d=dig5(),n=+d.join(''),w=pickOf([4,3]),H=new NumHouse(S,5),c=d[4-w];H.num(n,'one');S.finger(H.cx(w)+4,110);await pick({s:`${m(n)}<br>כמה שווה הספרה ${m(c)}?`,cols:3,keep:1,opts:[100,1000,10000].map(z=>({t:m(c*z),ok:z==PL[w].v,why:z==PL[w].v?`נכון! ${cnt(c,w)}.`:`מסתכלים: היא בחדר ה${NM[w]}.`})),exp:`היא בחדר ה${NM[w]}.`})}]},

{id:'write',t:'כותבים ומזהים מספר',hello:'שומעים מספר, וכותבים כל ספרה בחדר שלה.',end:'חדר ריק באמצע? כותבים 0.',
 cover:S=>{const H=new NumHouse(S,5);H.num(30405,'one')},
 demo:async(S,go)=>{const H=new NumHouse(S,5);await go(`כותבים: ${words5(30405)}.`,3800);S.finger(H.cx(4)+4,110);H.digit(4,'one',3);H.digit(3,'one',0);await go('שלושים אלף: 3 רבבות, 0 אלפים.',3400);S.finger(H.cx(2)+4,110);H.digit(2,'one',4);await go('ארבע מאות: 4 בחדר המאות.');S.finger(H.cx(1)+4,110);H.digit(1,'one',0);await go('אין עשרות? כותבים 0!',3000);S.finger(H.cx(0)+4,110);H.digit(0,'one',5);await go('חמש: 5 בחדר האחדות.');S.nofinger();await go(`קוראים: ${m(30405)}`)},
 q:[async S=>{const n=distinct4(),H=new NumHouse(S,4);await num({s:`כותבים במספרים:<br>${words(n)}`,ans:n,diag:x=>x<1000?'יש כאן אלפים. צריך 4 ספרות.':'בודקים חדר אחר חדר.',exp:'כל ספרה בחדר שלה.',show:()=>H.digit(3,'one',dg(n)[0]),reveal:()=>H.num(n,'one')});H.num(n,'one')},
  async S=>{const d=dig5();d[R(1,3)]=0;const n=+d.join(''),H=new NumHouse(S,5);await num({s:`כותבים במספרים:<br>${words5(n)}`,ans:n,diag:x=>String(x).length<5?'חסרה ספרה. חדר ריק? כותבים 0.':'בודקים חדר אחר חדר.',exp:'חדר ריק? כותבים 0.',show:()=>{H.digit(4,'one',d[0]);d.forEach((c,i)=>c||H.digit(4-i,'one',0))},reveal:()=>H.num(n,'one')});H.num(n,'one')},
  async S=>{const d=dig5(),n=+d.join(''),sw=(i,j)=>{const b=[...d];[b[i],b[j]]=[b[j],b[i]];return+b.join('')};S.text(180,150,fmt(n),{s:66});await pick({s:'איך קוראים את המספר?',opts:[{t:words5(n),ok:1},{t:words5(sw(3,4)),why:'העשרות והאחדות התחלפו.'},{t:words5(sw(2,3)),why:'המאות והעשרות התחלפו.'}],exp:'קוראים משמאל: קודם האלפים.'})}]},

{id:'subbig',tol:2,t:'חיסור עד הרבבות',hello:'אחדות מתחת לאחדות. מתחילים מימין.',end:'מתחילים מימין. אין מספיק? פורטים.',
 cover:S=>{const H=new NumHouse(S,5,{rows:1});H.num(45638,'a');H.num(2173,'b');H.sign(MINUS)},
 demo:async(S,go)=>{const H=new NumHouse(S,5,{rows:1});H.num(45638,'a');H.sign(MINUS);H.fill(45638);await go(m('45,638 − 2,173'),2400);H.num(2173,'b');await go('אחדות מתחת לאחדות. כל ספרה במקום שלה.',3200);S.finger(H.cx(0)+4,246);H.set(0,5);H.digit(0,'r',5);await go(`אחדות: ${m('8 − 3 = 5')}`);S.finger(H.cx(1)+4,246);await go('עשרות: 3 פחות 7. אין מספיק!');await go('פורטים מאה ל־10 עשרות.',1500);H.strike(2);H.digit(2,'c',5,{c:COL.red});await H.split(2);H.strike(1);H.digit(1,'c',13,{c:COL.red});await sleep(900);H.set(1,6);H.digit(1,'r',6);await go(`עכשיו: ${m('13 − 7 = 6')}`);S.finger(H.cx(2)+4,246);H.set(2,4);H.digit(2,'r',4);await go(`מאות: ${m('5 − 1 = 4')}`);S.finger(H.cx(3)+4,246);H.set(3,3);H.digit(3,'r',3);await go(`אלפים: ${m('5 − 2 = 3')}`);S.finger(H.cx(4)+4,246);H.digit(4,'r',4);await go('רבבות: אין מה להוריד. נשאר 4.');S.nofinger();await go(m('45,638 − 2,173 = 43,465'),3000)},
 q:[S=>subQ(S,...genBig([],2),1),S=>subQ(S,...genBig([1],3)),S=>subQ(S,...genBig([3],4))]}
];
const NM=['אחדות','עשרות','מאות','אלפים','רבבות'];
/* מסלול קצר: 3 שאלות. השאר מחכות ב"עוד קצת" */
const SHORT={place:[0,1,3],split:[0,1,3],jumps:[0,2,3],line:[0,1,3],add:[0,1,2],sub:[0,1,2],miss:[0,1,3],one:[1,2,3],div:[0,2,3],order:[0,1,3],story:[0,1],ang:[0,2,3]};
const ORDER=['under','comma','big','write','subbig','place','split','jumps','line','add','sub','miss','one','div','order','story','ang'];
const nextI=()=>{const id=ORDER.find(i=>!store[i])||ORDER[0];return HOUSES.findIndex(H=>H.id==id)};
function fillQ(S,v){S.root.querySelectorAll('text').forEach(e=>{if(/^\?/.test(e.textContent))e.textContent=e.textContent.replace('?',v)})}
function perms(a){return a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]))}
function rows(S,r,c,y,col=COL.t){for(let i=0;i<r;i++)for(let j=0;j<c;j++)S.disc(180+(j-(c-1)/2)*30,y+i*30,col,11)}
/* אותה כמות לכל ילד, והסכום בין שני מספרים */
async function cards(S,k,lo,hi,not){let n=1;const g=E('g',{},S.root);const draw=()=>{g.replaceChildren();const w=344/k;for(let i=0;i<k;i++){S.rect(8+i*w+3,20,w-6,74,{f:'#fff',c:COL.t,p:g});S.text(8+i*w+w/2,50,'ילד '+(i+1),{s:14,p:g});S.text(8+i*w+w/2,82,String(n),{s:26,c:COL.t,p:g})}
   const x=v=>20+Math.min(v,80)*4;S.rect(20,150,320,30,{f:'#fff',p:g});S.rect(x(lo),150,x(hi)-x(lo),30,{r:0,f:COL.gold,c:COL.gold,p:g});S.text(x(lo),206,String(lo),{s:20,p:g});S.text(x(hi),206,String(hi),{s:20,p:g});const X=x(k*n);S.line(X,140,X,190,{c:COL.th,w:6,p:g});S.text(Math.min(326,X),132,String(k*n),{s:22,c:COL.th,p:g});S.text(180,244,`${k} ${MUL} ${n} = ${k*n}`,{s:26,p:g})};draw();
  say(not?`מצאו עוד אפשרות, לא ${m(not)} לכל ילד.<br>ביחד: יותר מ־${m(lo)}, פחות מ־${m(hi)}.`:`${k} ילדים, לכל אחד אותו מספר קלפים. ביחד: יותר מ־${m(lo)}, פחות מ־${m(hi)}.`);const u=ui('<div class="step"><button data-s="1" aria-label="עוד קלף לכל ילד">+</button><span>קלפים לכל ילד</span><button data-s="-1" aria-label="פחות קלף לכל ילד">−</button></div><button class="big" data-s="0">בדיקה</button>');const T0=T;let miss=0;setT({k:'step'});
  await new Promise((ok,no)=>u.onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;if(T0!==T)return no('stop');const s=+b.dataset.s;if(s){n=Math.max(1,Math.min(20,n+s));fb('');return draw()}const t=k*n;if(t>lo&&t<hi&&n!=not){u.onclick=null;return ok()}miss++;fb(n==not?'את זה כבר מצאתם. נסו מספר אחר.':t<=lo?`${m(t)} לא גדול מ־${m(lo)}. מוסיפים.`:`${m(t)} לא קטן מ־${m(hi)}. מורידים.`,'no')});
  S.last=n;await right(`${m(k+' '+MUL+' '+n+' = '+k*n)}. מתאים!`)}
