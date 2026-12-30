/* מנוע משותף לכל החלקים · ערכה: רוני מודן · שחקים
   כל ציור הוא פונקציה של הזמן שמחזירה SVG, ולכן אפשר לבדוק כל רגע בנפרד.
   חלק חדש = קובץ part חדש עם SCENES (הסבר) ו־SETS (שאלות). */
const INK="#1F2A44",MU="#64748B",GR="#DCE3EC",EVEN="#2563C9",ODD="#C2610C",NON="#D0342C",BAR="#7B4FD1",PLC="#0E7490",ANS="#15803D",TCH="#B5277F";
/* הצבעים: BAR גובה · PLC מקום על ציר x · EVEN/ODD זוג המושגים של החלק · TCH נוגע · ANS תשובה · NON אסור או לא מתאים */
let CALM=false;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), seg=(t,a,b)=>cl((t-a)/(b-a)), E=(t,a,b)=>{const u=seg(t,a,b);return CALM?(t>=a?1:0):u*u*(3-2*u)}, pop=(t,a)=>seg(t,a,a+.5);
const n1=v=>(+v).toFixed(1), num=v=>(v<0?"−":"")+Math.abs(+(+v).toFixed(2));
const L=(x1,y1,x2,y2,c,w,o=1,x="")=>`<line x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(x2)}" y2="${n1(y2)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o.toFixed(2)}" ${x}/>`;
const C=(X,y,r,c,o=1,x="")=>`<circle cx="${n1(X)}" cy="${n1(y)}" r="${n1(r)}" fill="${c}" opacity="${o.toFixed(2)}" ${x}/>`;
const T=(X,y,s,z,c,o=1,x="")=>`<text x="${n1(X)}" y="${n1(y)}" font-size="${z}" fill="${c}" opacity="${o.toFixed(2)}" text-anchor="middle" font-weight="800" direction="ltr" stroke="#fff" stroke-width="6" stroke-linejoin="round" paint-order="stroke" ${x}>${s}</text>`;
/* מערכת צירים: {x0,x1,ux,uy,ox,oy,top,bot,grid} */
function mk(o){o=Object.assign({x0:-3,x1:3,ux:58,uy:36,ox:200,oy:200,top:14,bot:386},o);o.X=x=>o.ox+x*o.ux;o.Y=y=>o.oy-y*o.uy;return o}
function axes(g){let s="";for(let i=g.x0;i<=g.x1;i++)s+=L(g.X(i),g.top,g.X(i),g.bot,GR,1.2);
  if(g.grid)for(let j=Math.ceil((g.oy-g.bot)/g.uy);g.Y(j)>=g.top;j++)s+=L(g.X(g.x0),g.Y(j),g.X(g.x1),g.Y(j),GR,1.2);
  return s+L(g.X(g.x0)-12,g.Y(0),g.X(g.x1)+12,g.Y(0),MU,3)+L(g.X(0),g.bot,g.X(0),g.top,MU,3)+T(Math.min(388,g.X(g.x1)+13),g.Y(0)+24,"x",20,MU)+T(g.X(0)+(g.yl||16),g.top+14,"y",20,MU)}
/* גרף של f בין a ל־b, נמתח מ־a אל b לפי u */
function plot(g,f,a,b,u=1,c=INK,w=5,x=""){if(u<=0)return"";let d="";const N=160,e=a+(b-a)*u;for(let i=0;i<=N;i++){const v=a+(b-a)*i/N;if((b-v)*(b-a)<(b-e)*(b-a)-1e-9)break;d+=(d?"L":"M")+n1(g.X(v))+","+n1(g.Y(f(v)))}return`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`}
function param(g,fx,fy,a,b,c=INK){let d="";for(let i=0;i<=200;i++){const p=a+(b-a)*i/200;d+=(d?"L":"M")+n1(g.X(fx(p)))+","+n1(g.Y(fy(p)))}return`<path d="${d}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`}
/* צעדים על ציר x מ־0 */
function hops(g,t,t0,k,dir=-1){let s="";const m=Math.sign(k);for(let i=0;i<Math.abs(k);i++){const a=t0+i*.6;if(t<a)break;const u=E(t,a,a+.5),x1=g.X(m*i),x2=g.X(m*(i+1)),y=g.Y(0);
  s+=`<path d="M${n1(x1)},${n1(y)} Q${n1((x1+x2)/2)},${n1(y+dir*38)} ${n1(x2)},${n1(y)}" fill="none" stroke="${PLC}" stroke-width="4" stroke-linecap="round" pathLength="1" stroke-dasharray="${u.toFixed(2)} 1.3"/>`;if(u>=1)s+=C(x2,y,6,PLC)}return s}
const zero=g=>C(g.X(0),g.Y(0),7,INK);
/* עמודת גובה מהציר אל הנקודה, עם המספר. v = הגובה */
function bar(g,t,t0,x,v,c,o={}){if(t<t0)return"";const u=E(t,t0,t0+.9),y=g.Y(v*u);let s=L(g.X(x),g.Y(0),g.X(x),y,c,o.w||11,.9,'style="stroke-linecap:butt"');
  if(u>=1){s+=C(g.X(x),g.Y(v),9,c,1,'stroke="#fff" stroke-width="2.5"');if(!o.no)s+=T(g.X(x)+(o.dx||0),g.Y(v)+(o.dy!=null?o.dy:v<0?36:-16),num(v),o.z||30,c,pop(t,t0+.9))}return s}
/* המספר על ציר x, בצד שפנוי מהעמודה */
const tick=(g,t,t0,x,v,o={})=>t<t0?"":T(g.X(x)+(o.dx||0),g.Y(0)+(v>=0?26:-12),num(x),22,PLC,pop(t,t0));
/* כל הזוגות, מ־0 החוצה */
function every(g,t,t0,f,max,c,sec=3,st=.25){let s="";const n=Math.round(max/st);for(let i=1;i<=n;i++){const a=t0+i*sec/n;if(t<a)break;for(const m of[1,-1])s+=L(g.X(m*i*st),g.Y(0),g.X(m*i*st),g.Y(f(m*i*st)),c,4,.55*pop(t,a))}return s}
/* מספרים על הצירים, כדי שאפשר יהיה לקרוא גבהים */
const nums=(g,xs=[-2,-1,1,2],ys=[-2,2])=>xs.map(v=>T(g.X(v),g.Y(0)+20,num(v),16,MU)).join("")+ys.map(v=>T(g.X(0)-15,g.Y(v)+5,num(v),16,MU)).join("");
/* טקסט: [[ביטוי]] נשאר משמאל לימין. המושגים נצבעים לבד */
/* צבע תומך: המספר שאחרי "הגובה" סגול, והמספר שאחרי "ב־" הוא מקום. מילות המפתח של החלק נצבעות כמו בציור */
let PT=0;
const HUES=[[],[["[בהלומ]{0,2}חוצ(?:ה|ים)","e"],["[בהלומ]{0,2}(?:נוגע(?:ת|ים)?|נגיעה)","t"]],[["[בהלומו]{0,2}פרבולה","e"],["[בהלומו]{0,2}ישר","o"]],[]];
const paint=(k,s)=>`<i class="${k}">${s}</i>`;
function mth(x,before){const m=x.match(/^([hpn]):/);if(m)x=x.slice(2);const esc=v=>v.replace(/</g,"&lt;").replace(/\{(.*?)\|(.*?)\}/g,'<span class="fr"><span>$1</span><span>$2</span></span>');let r;
  if(m)return m[1]==="n"?esc(x):paint(m[1]==="h"?"h":"pl",esc(x));
  if(r=x.match(/^f\((−?[\d.]+)\) = (−?[\d.]+)$/))return`f(${paint("pl",r[1])}) = ${paint("h",r[2])}`;
  if(r=x.match(/^([A-C]?)\((−?[\d.]+), (−?[\d.]+)\)$/))return`${r[1]}(${paint("pl",r[2])}, ${paint("h",r[3])})`;
  if(PT===3){if(/^−?b( = |$)/.test(x))return paint("e",esc(x));if(/^c( = |$)/.test(x))return paint("o",esc(x))}
  if(/^−?[\d.]+$/.test(x)){if(PT===2&&(r=before.match(/גובה ה(פרבולה|ישר)(?: שם| גם)? $/)))return paint(r[1]==="ישר"?"o":"e",x);if(/(?:גובה|גבהים)(?: הוא| שלו| שם)?:? $/.test(before)||/גובה(?: שם)? ב־#(?: הוא)?:? $/.test(before))return paint("h",x);
    if(/(?:^|[\s(])ו?ב־$/.test(before)&&!/(?:חלק|מחלקים|כפל|מצמצמים|כופלים) ב־$/.test(before))return paint("pl",x);
    if(/(?:מציבים|הציבו) $/.test(before)||/האפס(?: היא|:) $/.test(before))return paint("pl",x)}
  return esc(x)}
function rich(s){let bf="";const W=[["(?:מעלה|חזקה) (?:אי־)?זוגית",""],["לא זו ולא זו","n"],["אי־זוגית","o"],["זוגית","e"],["[בהלומ]{0,2}גובה|[בהלומ]{0,2}גבהים","h"],...(HUES[PT]||[])],R=new RegExp("(^|[^א-ת])(?:"+W.map(w=>`([שו]?(?:${w[0]})(?![א-ת]))`).join("|")+")","g");
  return s.split(/(\[\[.*?\]\])/).map(p=>{if(p.startsWith("[[")){const o=`<bdi dir="ltr">${mth(p.slice(2,-2),bf)}</bdi>`;bf+="#";return o}bf+=p;return p.replace(R,(m,q,...a)=>{const i=a.findIndex((v,j)=>j<W.length&&v),k=W[i][1];return k?`${q}<b class="${k}">${a[i]}</b>`:m})}).join("").replace(/(^|[\s(>])([א-ת]{1,3}־<bdi dir="ltr">.*?<\/bdi>[.,?:!]*)/g,'$1<span class="nb">$2</span>')}
const PARTS=[];
/* רוחב תווים של הגופן, כדי לסדר שברים ושורשים בציור */
const WD={"0": 0.54, "1": 0.492, "2": 0.54, "3": 0.54, "4": 0.54, "5": 0.54, "6": 0.54, "7": 0.54, "8": 0.54, "9": 0.54, "a": 0.536, "b": 0.58, "c": 0.472, "d": 0.58, "e": 0.526, "f": 0.36, "g": 0.546, "h": 0.582, "i": 0.288, "j": 0.29, "k": 0.568, "l": 0.298, "m": 0.868, "n": 0.582, "o": 0.56, "p": 0.58, "q": 0.58, "r": 0.418, "s": 0.452, "t": 0.4, "u": 0.578, "v": 0.544, "w": 0.798, "x": 0.54, "y": 0.542, "z": 0.474, "A": 0.584, "B": 0.612, "C": 0.586, "D": 0.642, "E": 0.556, "F": 0.536, "G": 0.646, "H": 0.682, "I": 0.316, "J": 0.52, "K": 0.628, "L": 0.53, "M": 0.776, "N": 0.672, "O": 0.692, "P": 0.608, "Q": 0.692, "R": 0.63, "S": 0.564, "T": 0.564, "U": 0.672, "V": 0.572, "W": 0.824, "X": 0.588, "Y": 0.544, "Z": 0.542, " ": 0.2, "+": 0.54, "-": 0.34, "−": 0.54, "=": 0.54, "(": 0.36, ")": 0.36, "·": 0.32, ",": 0.32, ".": 0.32, ":": 0.32, "<": 0.54, ">": 0.54, "|": 0.278, "²": 0.4, "³": 0.379, "±": 0.54};
const wOf=(p,z)=>typeof p==="string"?[...p].reduce((a,c)=>a+(WD[c]??.6)*z,0):Array.isArray(p)?p.reduce((a,q)=>a+wOf(q,z),0):p.f?Math.max(wOf(p.f[0],z*.86),wOf(p.f[1],z*.86))+10:p.r?wOf(p.r,z)+z*.62:wOf(p.s,z);
/* ביטוי: מחרוזת, {s,c} בצבע, {f:[מונה,מכנה]}, {r:שורש}. מתחיל ב־x */
function put(x,y,z,p,c,o){if(typeof p==="string")return`<text x="${n1(x)}" y="${n1(y)}" font-size="${z}" fill="${c}" opacity="${o.toFixed(2)}" font-weight="800" direction="ltr" ${p.trim().length>1?`textLength="${n1(wOf(p,z))}" lengthAdjust="spacingAndGlyphs"`:""} stroke="#fff" stroke-width="6" stroke-linejoin="round" paint-order="stroke" xml:space="preserve" style="white-space:pre">${p.replace(/</g,"&lt;")}</text>`;
  if(Array.isArray(p)){let s="";for(const q of p){s+=put(x,y,z,q,c,o);x+=wOf(q,z)}return s}
  if(p.f){const w=wOf(p,z),k=z*.86,m=y-z*.32;return put(x+(w-wOf(p.f[0],k))/2,m-z*.28,k,p.f[0],c,o)+L(x+1,m,x+w-1,m,c,2.6,o)+put(x+(w-wOf(p.f[1],k))/2,m+z*.88,k,p.f[1],c,o)}
  if(p.r){const w=wOf(p.r,z),q=z*.62;return`<path d="M${n1(x+2)},${n1(y-z*.3)} l${n1(q*.22)},${n1(-z*.06)} l${n1(q*.26)},${n1(z*.42)} l${n1(q*.36)},${n1(-z*1.0)} h${n1(w+2)}" fill="none" stroke="${c}" stroke-width="2.6" stroke-linejoin="round" opacity="${o.toFixed(2)}"/>`+put(x+q,y,z,p.r,c,o)}
  return put(x,y,z,p.s,p.c||c,o)}
/* שורה באמצע הלוח, מתכווצת לבד אם היא ארוכה */
function mid(t,t0,y,p,z=30,c=INK,cx=200){if(t<t0)return"";const w=wOf(p,z);if(w>384)z*=384/w;return put(cx-wOf(p,z)/2,y,z,p,c,pop(t,t0))}
const mini=(f,a,b,o)=>{const g=mk(Object.assign({ux:58,uy:36},o));return axes(Object.assign({},g,{x0:g.x0,x1:g.x1}))+plot(g,f,a,b,1,o.c||INK,8)};
/* פתרונות של f(x)=k, כולל נקודות נגיעה */
function roots(f,k,a,b){const r=[],N=4000,h=(b-a)/N,v=i=>f(a+i*h)-k;for(let i=0;i<N;i++){const p=v(i),q=v(i+1);let z=null;if(p===0)z=a+i*h;else if(p*q<0){let l=a+i*h,u=l+h;for(let j=0;j<50;j++){const m=(l+u)/2;if((f(l)-k)*(f(m)-k)<=0)u=m;else l=m}z=(l+u)/2}else if(i&&Math.abs(p)<=Math.abs(v(i-1))&&Math.abs(p)<=Math.abs(q)&&Math.abs(p)<1e-4)z=Math.round((a+i*h)*100)/100;
  if(z!==null&&(!r.length||z-r[r.length-1]>.05))r.push(z)}return r}
const HL=(g,k,c=BAR,o=1)=>L(g.X(g.x0),g.Y(k),g.X(g.x1),g.Y(k),c,3.5,o,'stroke-dasharray="10 7"');
const dots=(g,f,k,a,b,o=1)=>roots(f,k,a,b).map(x=>C(g.X(x),g.Y(k),10,ANS,o,'stroke="#fff" stroke-width="2.5"')).join("");
const VX=(g,x,o=1)=>L(g.X(x),g.top,g.X(x),g.bot,PLC,3,o,'stroke-dasharray="9 8"');
const yt=(g,v,o=1)=>L(g.X(0)-6,g.Y(v),g.X(0)+6,g.Y(v),INK,3,o)+T(g.X(0)+(v<0?24:-20),g.Y(v)+(v<0?20:-8),num(v),20,INK,o);
