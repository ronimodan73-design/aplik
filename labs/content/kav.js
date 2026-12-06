/*META {"id":"kav","title":"הקו של כל אחד – התחלה + צעד","icon":"📈"} */
const LAB={hide:true,tip:'🖐 כל ילד/ה מקבל/ת קו: <b class="red">התחלה</b> + <b class="blue">צעד</b> בכל שבוע. גררו את העיגול <b class="red">האדום</b> (התחלה) ואת <b class="blue">הכחול</b> (צעד). לחיצה על שם או על קו בוחרת אותו.',refresh:()=>draw()};
const UX=62,OX=80,OY=470,GH=410,XM=10;
const LC=['#0891b2','#ea580c','#9333ea','#16a34a','#a16207','#c026d3','#475569','#65a30d','#0f766e','#b45309'];
const DEF=[{n:'דני',b:20,m:10},{n:'נועה',b:50,m:5},{n:'יוסי',b:0,m:15}];
let S=load(),sel=0,YM=100,lock=false,showEq=false,mode=null,sub={x:7,walk:null},meet={a:0,b:1},mys=null,chal=null,stairN=null,gapW=null,clrArm=false;
function load(){try{const v=JSON.parse(localStorage.getItem('kav_lines'));if(Array.isArray(v)&&v.length)return v;}catch(e){}return DEF.map(o=>({...o}));}
function save(){try{localStorage.setItem('kav_lines',JSON.stringify(S));}catch(e){}}
const lc=i=>LC[i%LC.length],X=x=>OX+x*UX,Y=v=>OY-v/YM*GH,val=(s,x)=>s.b+s.m*x;
const fm=n=>Number.isInteger(n)?''+n:(Math.round(n*10)/10+'');
const sg=n=>n<0?'−'+(-n):''+n;
const xEnd=s=>s.m<0?Math.min(XM,s.b/(-s.m)):XM;
/* ביטוי "התחלה + צעד·x" בצבעים */
const ex=(s,x)=>s.m>=0?`${C(s.b,'red')} + ${C(s.m,'blue')}·${x}`:`${C(s.b,'red')} − ${C(-s.m,'blue')}·${x}`;
const eqT=s=>`y = ${C(sg(s.m),'blue')}·x + ${C(s.b,'red')}`;
function scale(){let mx=20;S.forEach(s=>{mx=Math.max(mx,s.b,val(s,XM));});if(mys)mx=Math.max(mx,mys.ya,mys.yc);
 const st=[5,10,20,25,50,100,200,500].find(t=>mx/t<=10)||1000,need=Math.ceil(mx/st)*st;YM=lock?Math.max(YM,need):need;return st;}
function draw(){const st=scale();let s='<defs><clipPath id="cp"><rect x="'+X(0)+'" y="'+Y(YM)+'" width="'+(X(XM)-X(0))+'" height="'+(OY-Y(YM))+'"/></clipPath></defs>';
 for(let x=0;x<=XM;x++)s+=`<line x1="${X(x)}" y1="${OY}" x2="${X(x)}" y2="${Y(YM)}" stroke="${COL.grid}"/><text x="${X(x)}" y="${OY+24}" text-anchor="middle" font-size="17" fill="#64748b">${x}</text>`;
 for(let v=0;v<=YM;v+=st)s+=`<line x1="${X(0)}" y1="${Y(v)}" x2="${X(XM)}" y2="${Y(v)}" stroke="${COL.grid}"/><text x="${X(0)-10}" y="${Y(v)+6}" text-anchor="end" font-size="16" fill="#64748b">${v}</text>`;
 s+=`<line x1="${X(0)}" y1="${OY}" x2="${X(XM)+14}" y2="${OY}" stroke="${COL.ink}" stroke-width="2.5"/><line x1="${X(0)}" y1="${OY}" x2="${X(0)}" y2="${Y(YM)-14}" stroke="${COL.ink}" stroke-width="2.5"/>`;
 s+=`<text class="he" x="${X(XM)}" y="${OY+50}" text-anchor="middle" font-size="18" font-weight="700" fill="${COL.ink}">שבועות (x)</text>`;
 s+=`<text class="he" x="${X(0)+8}" y="${Y(YM)-22}" text-anchor="middle" font-size="18" font-weight="700" fill="${COL.ink}">כסף ₪ (y)</text>`;
 const hot=new Set(mode==='meet'?[meet.a,meet.b]:[sel]),H=hidCls();
 if(!mys||mys.step>=3){
  /* קווי הכיתה */
  S.forEach((o,i)=>{if(hot.has(i))return;s+=line(o,i,3,.3);});
  hot.forEach(i=>{if(S[i])s+=line(S[i],i,6,1);});
  /* שמות בעמודה מימין, בלי התנגשויות */
  const lab=S.map((o,i)=>({i,y:Y(Math.max(0,val(o,xEnd(o))))})).sort((a,b)=>a.y-b.y);
  for(let k=1;k<lab.length;k++)if(lab[k].y-lab[k-1].y<19)lab[k].y=lab[k-1].y+19;
  lab.forEach(l=>s+=`<text class="he" data-s="${l.i}" x="${X(XM)+70}" y="${l.y+6}" text-anchor="middle" font-size="${hot.has(l.i)?19:15}" font-weight="${hot.has(l.i)?800:600}" fill="${lc(l.i)}" style="cursor:pointer" opacity="${hot.has(l.i)?1:.6}">${l.i===sel?'◀ ':''}${S[l.i].n}</text>`);
  /* מדרגות של הקו הנבחר */
  const o=S[sel];
  if(o&&mode!=='meet'){const n=stairN===null?Math.floor(xEnd(o)):stairN;let g='';
   for(let i=0;i<n&&i<XM;i++){const y0=val(o,i),y1=val(o,i+1);if(y1<0)break;
    g+=`<line x1="${X(i)}" y1="${Y(y0)}" x2="${X(i+1)}" y2="${Y(y0)}" stroke="#94a3b8" stroke-width="2.5" stroke-dasharray="5 4"/>`;
    g+=`<line x1="${X(i+1)}" y1="${Y(y0)}" x2="${X(i+1)}" y2="${Y(y1)}" stroke="${COL.blue}" stroke-width="5" stroke-linecap="round"/>`;
    if(i<2||stairN!==null)g+=`<text x="${X(i+1)+8}" y="${(Y(y0)+Y(y1))/2+6}" font-size="17" font-weight="800" fill="${COL.blue}">${o.m>=0?'+':''}${sg(o.m)}</text>`;}
   s+=`<g opacity="${stairN===null?.55:1}">${g}</g>`;}
 }
 /* מצבים */
 if(mode==='sub'&&S[sel])s+=subG();
 if(mode==='meet')s+=meetG();
 if(mode==='axes'&&S[sel])s+=axesG();
 if(mys)s+=mysG();
 /* ידיות גרירה */
 const o=S[sel];
 if(o&&!mys&&mode!=='meet'){s+=`<circle id="hM" cx="${X(1)}" cy="${Y(val(o,1))}" r="13" fill="${COL.blue}" stroke="#fff" stroke-width="3" style="cursor:grab"/>`;
  s+=`<circle id="hB" cx="${X(0)}" cy="${Y(o.b)}" r="15" fill="${COL.red}" stroke="#fff" stroke-width="3" style="cursor:grab"/>`;}
 $('#sv').innerHTML=s;out();}
function line(o,i,w,op){const x1=xEnd(o);return `<line x1="${X(0)}" y1="${Y(o.b)}" x2="${X(x1)}" y2="${Y(val(o,x1))}" stroke="${lc(i)}" stroke-width="${w}" opacity="${op}" stroke-linecap="round" clip-path="url(#cp)"/><line data-s="${i}" x1="${X(0)}" y1="${Y(o.b)}" x2="${X(x1)}" y2="${Y(val(o,x1))}" stroke="transparent" stroke-width="18" style="cursor:pointer"/>`;}
function dot(x,y,c,lab,dy=-14){return `<line x1="${X(x)}" y1="${Y(y)}" x2="${X(x)}" y2="${OY}" stroke="${c}" stroke-dasharray="4 4" stroke-width="2"/><line x1="${X(x)}" y1="${Y(y)}" x2="${X(0)}" y2="${Y(y)}" stroke="${c}" stroke-dasharray="4 4" stroke-width="2"/><circle cx="${X(x)}" cy="${Y(y)}" r="9" fill="${c}" stroke="#fff" stroke-width="3"/>`+(lab?`<text x="${X(x)}" y="${Y(y)+dy}" text-anchor="middle" font-size="18" font-weight="800" fill="${c}" class="${hidCls()}">${lab}</text>`:'');}
/* ---------- כרטיסים בצד ---------- */
function out(){const o=S[sel],H=hidCls();
 if(o){let t=`<div class="big" style="font-size:24px"><span style="color:${lc(sel)}">●</span> הקו של ${o.n}</div>
  <div class="ctl"><b class="red">התחלה</b><button class="lt" data-k="b,-1">−</button><span class="big red">${o.b}</span><button class="lt" data-k="b,1">+</button> ₪</div>
  <div class="ctl"><b class="blue">צעד</b><button class="lt" data-k="m,-1">−</button><span class="big blue">${M(sg(o.m))}</span><button class="lt" data-k="m,1">+</button> ₪ בכל שבוע</div>
  <div class="tip">במילים: מתחילים עם <b class="red">${o.b} ₪</b>, ובכל שבוע ${o.m>=0?`<b class="blue">מוסיפים ${o.m} ₪</b>`:`<b class="blue">מוציאים ${-o.m} ₪</b>`}.</div>`;
  t+=`<table style="border-collapse:collapse;margin-top:8px;font-size:19px;text-align:center"><tr><th style="padding:3px 8px">שבוע</th>${[0,1,2,3,4].map(x=>`<td style="border:1px solid #cbd5e1;padding:3px 10px">${x}</td>`).join('')}</tr>
   <tr><th style="padding:3px 8px">כסף</th>${[0,1,2,3,4].map(x=>`<td style="border:1px solid #cbd5e1;padding:3px 10px;font-weight:800" class="${x?H:''} ${x?'':'red'}">${val(o,x)}</td>`).join('')}</tr>
   <tr><th style="padding:3px 8px;font-size:15px">שינוי</th>${[0,1,2,3,4].map(x=>`<td class="blue" style="font-weight:800;font-size:16px">${x?M((o.m>=0?'+':'')+sg(o.m)):''}</td>`).join('')}</tr></table>`;
  if(showEq)t+=`<div class="big" style="margin-top:8px">${M(eqT(o))}</div><div class="tip"><b class="blue">שיפוע</b> = הצעד בכל שבוע · <b class="red">חיתוך עם ציר y</b> = ההתחלה</div>`;
  card('sel',t);
  $$('[data-k]').forEach(b=>b.onclick=()=>{if(ST.busy||mys)return;const [k,d]=b.dataset.k.split(',');o[k]+= +d;if(k==='b')o.b=Math.max(0,o.b);ST.revealed=false;save();draw();});}
 else card('sel','<div class="big" style="font-size:22px">הוסיפו ילד/ה ברשימה למטה 👇</div>');
 const r=card('res',resHTML());r.style.display=mode||mys?'':'none';resBind();
 if(!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#cls')))cls();}
function cls(){let t=`<div class="big" style="font-size:22px">👥 הקווים של הכיתה</div><div style="max-height:260px;overflow:auto">`;
 S.forEach((o,i)=>t+=`<div class="ctl" style="margin:3px 0;gap:6px"><span style="color:${lc(i)};font-size:22px">●</span><button class="lt" data-p="${i}" style="${i===sel?'border-color:'+COL.ink+';font-weight:800':''}">${o.n}</button><span class="red" style="font-weight:800">${o.b}</span><span class="blue" style="font-weight:800">${M((o.m>=0?'+':'')+sg(o.m))}</span><button class="lt noprint" data-x="${i}" title="הסרה" style="padding:2px 8px">✖</button></div>`);
 t+=`</div><div class="ctl noprint" style="margin-top:8px;gap:6px"><input id="aN" placeholder="שם" style="width:90px;font-size:18px;padding:4px;border:2px solid #cbd5e1;border-radius:8px">
  <b class="red" style="min-width:0">התחלה</b><input type="number" id="aB" dir="ltr" value="10" style="width:64px;font-size:18px;padding:4px;border:2px solid ${COL.red};border-radius:8px;text-align:center">
  <b class="blue" style="min-width:0">צעד</b><input type="number" id="aM" dir="ltr" value="5" style="width:64px;font-size:18px;padding:4px;border:2px solid ${COL.blue};border-radius:8px;text-align:center">
  <button id="aAdd">➕ הוספה</button></div><div id="aMsg" class="tip"></div>
  <button class="lt noprint" id="aClr" style="margin-top:6px">${clrArm?'בטוח? לחצו שוב למחיקת כל הקווים':'🗑️ כיתה חדשה'}</button>`;
 card('cls',t);
 $$('[data-p]').forEach(b=>b.onclick=()=>pickS(+b.dataset.p));
 $$('[data-x]').forEach(b=>b.onclick=()=>{if(ST.busy)return;S.splice(+b.dataset.x,1);sel=Math.min(sel,S.length-1);fixIdx();save();draw();});
 const add=()=>{const n=$('#aN').value.trim(),b=parseInt($('#aB').value,10),m=parseInt($('#aM').value,10);
  if(!n){$('#aMsg').innerHTML='❗ כתבו שם.';return;}if(isNaN(b)||isNaN(m)||b<0){$('#aMsg').innerHTML='❗ התחלה היא מספר שלם 0 ומעלה, והצעד מספר שלם (אפשר גם שלילי = הוצאה).';return;}
  if(S.length>=35){$('#aMsg').innerHTML='❗ עד 35 קווים.';return;}
  S.push({n,b,m});sel=S.length-1;$('#aN').value='';save();document.activeElement.blur();draw();$('#aN').focus();};
 $('#aAdd').onclick=add;['aN','aB','aM'].forEach(id=>$('#'+id).onkeydown=e=>{if(e.key==='Enter')add();});
 $('#aClr').onclick=()=>{if(!clrArm){clrArm=true;cls();setTimeout(()=>{clrArm=false;if($('#aClr'))cls();},4000);return;}clrArm=false;S=[];sel=0;mode=null;mys=null;chal=null;save();draw();};}
function fixIdx(){if(meet.a>=S.length)meet.a=0;if(meet.b>=S.length||meet.b===meet.a)meet.b=S.length>1?(meet.a+1)%S.length:0;if(S.length<2&&mode==='meet')mode=null;}
function pickS(i){if(ST.busy)return;if(mys&&mys.step<3){mys.guess=i;draw();return;}sel=i;if(mode==='meet'){meet.a=i;if(meet.b===i)meet.b=(i+1)%S.length;}stairN=null;draw();}
/* ---------- הצבה ---------- */
function subG(){const o=S[sel],x=sub.x;let g='';
 if(sub.walk!==null){const k=sub.walk;g+=`<circle cx="${X(k)}" cy="${Y(val(o,k))}" r="16" fill="#fff" stroke="${COL.teal}" stroke-width="3"/><text x="${X(k)}" y="${Y(val(o,k))+8}" text-anchor="middle" font-size="20">👣</text>`;return g;}
 if(x<=XM&&val(o,x)>=0)g+=dot(x,val(o,x),COL.teal,`(${x}, ${val(o,x)})`);return g;}
/* ---------- מי ישיג את מי ---------- */
function solve(A,B){const d=A.m-B.m,gap=B.b-A.b;if(d===0)return gap===0?{same:1}:{par:1};return {x:gap/d};}
function meetG(){const A=S[meet.a],B=S[meet.b];if(!A||!B)return'';let g='';const r=solve(A,B);
 if(gapW!==null){const k=gapW,ya=val(A,k),yb=val(B,k),mid=(Y(ya)+Y(yb))/2;
  g+=`<line x1="${X(k)}" y1="${Y(ya)}" x2="${X(k)}" y2="${Y(yb)}" stroke="${COL.red}" stroke-width="5"/><rect x="${X(k)+8}" y="${mid-16}" width="64" height="30" rx="8" fill="#fff" stroke="${COL.red}" stroke-width="2"/><text x="${X(k)+40}" y="${mid+6}" text-anchor="middle" font-size="18" font-weight="800" fill="${COL.red}">${Math.abs(ya-yb)}</text>`;}
 if(r.x!==undefined&&r.x>=0&&r.x<=XM&&val(A,r.x)>=0)g+=`<g class="${hidCls()}">`+dot(r.x,val(A,r.x),COL.gold,`(${fm(r.x)}, ${fm(val(A,r.x))}) ⭐`,-16)+'</g>';
 return g;}
function meetTxt(){const A=S[meet.a],B=S[meet.b],H=hidCls();if(!A||!B)return'';const r=solve(A,B);
 let t=`<div class="tip" style="font-size:19px">`;
 if(r.same)return t+`ל־${A.n} ול־${B.n} אותה התחלה ואותו צעד: <b>הקווים מתלכדים</b> – הם תמיד יחד.</div>`;
 const ah=A.b>=B.b?A:B,be=ah===A?B:A,gap=ah.b-be.b,cl=be.m-ah.m;
 if(gap===0)t+=`שניהם מתחילים עם ${A.b} ₪ – הם נפגשים כבר בשבוע 0. אחר כך ${A.m>B.m?A.n:B.n} מתרחק/ת, כי הצעד שלו/ה גדול יותר.`;
 else if(cl===0)t+=`בהתחלה ל־${ah.n} יש <b class="red">${gap} ₪</b> יותר. הצעד שלהם <b class="blue">שווה</b>, ולכן הפער נשאר ${gap} ₪ בכל שבוע.<div class="big" style="font-size:22px">לעולם לא ייפגשו – <b>הקווים מקבילים</b>.</div>`;
 else if(cl<0)t+=`${ah.n} גם מתחיל/ה עם יותר וגם <b class="blue">מוסיף/ה יותר בכל שבוע</b> – הפער רק גדל.<div class="big" style="font-size:22px">${be.n} לעולם לא ישיג/תשיג את ${ah.n}.</div><span style="font-size:15px">(הקווים נחתכים רק "לפני שבוע 0" – ואין לזה משמעות בסיפור.)</span>`;
 else{const w=gap/cl,y=val(A,w);
  t+=`בהתחלה ל־${ah.n} יש <b class="red">${gap} ₪</b> יותר.<br>בכל שבוע ${be.n} <b class="blue">סוגר/ת ${cl} ₪</b> מהפער.<br>כמה שבועות עד שהפער נסגר? <span class="${H}">${M(`${C(gap,'red')} : ${C(cl,'blue')} = ${fm(w)}`)}</span>`;
  t+=Number.isInteger(w)?`<div class="big ${H}" style="font-size:22px">⭐ בשבוע ${w} יהיה לשניהם ${y} ₪</div>`:`<div class="big ${H}" style="font-size:20px">⭐ הם נפגשים בין שבוע ${Math.floor(w)} לשבוע ${Math.ceil(w)}</div>`;
  if(w>XM)t+=`<div class="${H}" style="font-size:15px">(זה אחרי שבוע ${XM} – מחוץ לגרף.)</div>`;}
 if(showEq&&!r.par&&r.x!==undefined)t+=`<div style="margin-top:6px">במשוואה: משווים את שני הכללים <span>${M(`${sg(A.m)}·x + ${A.b} = ${sg(B.m)}·x + ${B.b}`)}</span> <span class="${H}">${M('x = '+fm(r.x))}</span></div>`;
 return t+'</div>';}
/* ---------- חיתוך עם הצירים ---------- */
function axesG(){const o=S[sel];let g=`<circle cx="${X(0)}" cy="${Y(o.b)}" r="22" fill="none" stroke="${COL.red}" stroke-width="3"/>`;
 if(o.m<0&&o.b>0){const w=o.b/(-o.m);if(w<=XM)g+=`<g class="${hidCls()}"><circle cx="${X(w)}" cy="${OY}" r="11" fill="${COL.gold}" stroke="${COL.ink}" stroke-width="2"/><text x="${X(w)}" y="${OY-18}" text-anchor="middle" font-size="18" font-weight="800" fill="#92400e">(${fm(w)}, 0)</text></g>`;}
 return g;}
function axesTxt(){const o=S[sel],H=hidCls();let t=`<div class="tip" style="font-size:19px"><b class="red">חיתוך עם ציר y</b> (שבוע 0, ההתחלה): ${M(`(0, ${C(o.b,'red')})`)}<br>`;
 if(o.b===0)t+=`<b>חיתוך עם ציר x</b>: ${M('(0, 0)')} – מתחילים מאפס.`;
 else if(o.m<0){const w=o.b/(-o.m);t+=`<b>חיתוך עם ציר x</b> = מתי ייגמר הכסף? (${M('y = 0')})<br>יש ${C(o.b+' ₪','red')}, ובכל שבוע יורדים ${C(-o.m+' ₪','blue')}: <span class="${H}">${M(`${C(o.b,'red')} : ${C(-o.m,'blue')} = ${fm(w)}`)} → ${M(`(${fm(w)}, 0)`)}</span>`;}
 else t+=`<b>חיתוך עם ציר x</b>: הצעד ${o.m>0?'חיובי':'הוא 0'} – הכסף לא יורד, אז הקו לא מגיע לציר x.<br>💡 נסו <b class="blue">צעד שלילי</b> (הוצאה בכל שבוע).`;
 return t+'</div>';}
/* ---------- של מי הקו? ---------- */
function newMys(){for(let t=0;t<60;t++){const i=R(0,S.length-1),o=S[i],a=R(1,4),c=a+R(2,5);if(c>XM||val(o,a)<0||val(o,c)<0)continue;if(o.m===0&&t<40)continue;return {i,a,c,ya:val(o,a),yc:val(o,c),step:0,guess:null};}
 const o=S[0];return {i:0,a:1,c:3,ya:val(o,1),yc:val(o,3),step:0,guess:null};}
function mysG(){const P=[[mys.a,mys.ya],[mys.c,mys.yc]];let g='';P.forEach(([x,y])=>g+=dot(x,y,COL.ink,`(${x}, ${y})`));
 if(mys.step>=1)g+=`<line x1="${X(mys.a)}" y1="${Y(mys.ya)}" x2="${X(mys.c)}" y2="${Y(mys.ya)}" stroke="#94a3b8" stroke-width="3" stroke-dasharray="6 4"/><line x1="${X(mys.c)}" y1="${Y(mys.ya)}" x2="${X(mys.c)}" y2="${Y(mys.yc)}" stroke="${COL.blue}" stroke-width="5"/>`;
 if(mys.step>=2)g+=`<circle cx="${X(0)}" cy="${Y(S[mys.i].b)}" r="12" fill="${COL.red}" stroke="#fff" stroke-width="3"/>`;return g;}
function mysTxt(){const o=S[mys.i],d=mys.yc-mys.ya,w=mys.c-mys.a;
 let t=`<div class="big" style="font-size:21px">🕵️ הקו של מישהו בכיתה עובר דרך ${M(`(${mys.a}, ${mys.ya})`)} ו־${M(`(${mys.c}, ${mys.yc})`)}. של מי הקו?</div>`;
 if(mys.step>=1)t+=`<div class="tip" style="font-size:18px">1️⃣ <b class="blue">הצעד</b>: בכמה השתנה הכסף, חלקי כמה שבועות עברו<br>${M(`(${mys.yc} − ${mys.ya}) : (${mys.c} − ${mys.a}) = ${d} : ${w} = ${C(sg(o.m),'blue')}`)}</div>`;
 if(mys.step>=2)t+=`<div class="tip" style="font-size:18px">2️⃣ <b class="red">ההתחלה</b>: חוזרים ${mys.a} צעדים אחורה מ־${mys.ya}<br>${M(o.m>=0?`${mys.ya} − ${o.m}·${mys.a} = ${C(o.b,'red')}`:`${mys.ya} + ${-o.m}·${mys.a} = ${C(o.b,'red')}`)}</div>`;
 const who=S.map((s,i)=>i).filter(i=>S[i].b===o.b&&S[i].m===o.m);
 if(mys.step>=3)t+=`<div class="okbox">3️⃣ זה הקו של <b>${who.map(i=>S[i].n).join(' / ')}</b> ${M(eqT(o))}</div>`;
 else if(mys.guess!==null)t+=who.includes(mys.guess)?`<div class="okbox">✅ <b>נכון!</b> זה הקו של ${S[mys.guess].n}. איך ידעתם?</div>`:(()=>{const g=S[mys.guess],a=val(g,mys.a)!==mys.ya?[mys.a,mys.ya]:[mys.c,mys.yc];return `<div class="badbox">❌ לא ${g.n}. בדיקה בהצבה: בשבוע ${a[0]} יש ל־${g.n} ${M(`${ex(g,a[0])} = ${val(g,a[0])}`)}, ולא ${a[1]}.</div>`;})();
 else t+=`<div class="tip">ניחוש: לחצו על שם ברשימה למטה.</div>`;
 t+=`<div class="ctl noprint" style="gap:6px">${mys.step<3?`<button class="lt" id="mNext">${['1️⃣ הצעד','2️⃣ ההתחלה','3️⃣ של מי?'][mys.step]}</button>`:''}<button class="lt" id="mNew">🔄 קו אחר</button><button class="lt" id="mEnd">✖ סיום</button></div>`;return t;}
/* ---------- אתגרים ---------- */
function other(i){const o=S.map((s,k)=>k).filter(k=>k!==i);return pick(o);}
const CH=[()=>{const A=sel,B=other(A);return {t:`שנו את הקו של ${S[A].n} כך שלעולם לא ייפגש עם הקו של ${S[B].n}.`,ok:()=>S[A].m===S[B].m&&S[A].b!==S[B].b,all:()=>`צעד של ${S[A].n} = ${sg(S[B].m)} (כמו ${S[B].n}), וההתחלה כל מספר חוץ מ־${S[B].b}. אותו צעד = <b>קווים מקבילים</b>.`}},
 ()=>{const A=sel,B=other(A),k=pick([2,3,4,5]);return {t:`שנו את הקו של ${S[A].n} כך שיפגוש את ${S[B].n} בדיוק בשבוע ${k}.`,ok:()=>val(S[A],k)===val(S[B],k)&&!(S[A].m===S[B].m),all:()=>`כל קו שבשבוע ${k} מגיע ל־${val(S[B],k)} ₪ (כמו ${S[B].n}), אבל עם צעד אחר. כלומר: ${M(`התחלה + צעד·${k} = ${val(S[B],k)}`)}. לדוגמה: התחלה ${val(S[B],k)-k*(S[B].m+1)>=0?val(S[B],k)-k*(S[B].m+1):val(S[B],k)-k*(S[B].m-1)} וצעד ${val(S[B],k)-k*(S[B].m+1)>=0?sg(S[B].m+1):sg(S[B].m-1)}.`}},
 ()=>{const A=sel,k=pick([4,5]);return {t:`שנו את הקו של ${S[A].n} כך שהכסף ייגמר בדיוק בשבוע ${k} (הקו פוגש את ציר x).`,ok:()=>S[A].m<0&&val(S[A],k)===0,all:()=>`צעד שלילי, וההתחלה = ${k}·(כמה מוציאים בשבוע). לדוגמה: ${[5,10,20].map(m=>`התחלה ${k*m} וצעד −${m}`).join(' · ')}.`}},
 ()=>{const A=sel;return {t:`שנו את הקו של ${S[A].n} כך שיהיה <b>הכי תלול</b> בכיתה (עולה הכי מהר).`,ok:()=>S.every((s,k)=>k===A||S[A].m>s.m),all:()=>`צעד גדול מ־${sg(Math.max(...S.filter((s,k)=>k!==A).map(s=>s.m)))}. ההתחלה לא משנה את התלילות!`}}];
/* ---------- כרטיס תוצאה ---------- */
function resHTML(){if(mys)return mysTxt();const o=S[sel],H=hidCls();
 if(mode==='sub'&&o){const x=sub.x,y=val(o,x);let t=`<div class="big" style="font-size:21px">👣 כמה יהיה ל־${o.n} אחרי <input type="number" id="sX" dir="ltr" value="${x}" min="0" max="60" style="width:62px;font-size:20px;font-weight:700;text-align:center;border:2px solid ${COL.teal};border-radius:8px;padding:3px"> שבועות?</div>`;
  t+=`<div class="tip">הצבה = הולכים ${C(x,'teal')} צעדים מנקודת ההתחלה: <b class="red">התחלה</b> + <b class="teal">מספר השבועות</b> · <b class="blue">צעד</b></div>`;
  t+=`<div class="big ${H}" id="sOut">${M(`${ex(o,C(x,'teal'))} = ${y}`)} ₪</div>`;
  if(showEq)t+=`<div class="${H}">${M(`y = ${sg(o.m)}·${x} + ${o.b} = ${y}`)}</div>`;
  if(y<0)t+=`<div class="badbox">❗ יצא מספר שלילי – הכסף נגמר עוד לפני שבוע ${x}.</div>`;
  if(x>XM)t+=`<div class="tip">(שבוע ${x} מחוץ לגרף – אבל החישוב עובד גם כאן!)</div>`;
  return t+`<button class="noprint" id="sGo" style="margin-top:6px">👣 צעדו על הגרף</button>`;}
 if(mode==='meet'&&S.length>1){const op=v=>S.map((s,i)=>`<option value="${i}" ${i===v?'selected':''}>${s.n}</option>`).join('');
  return `<div class="big" style="font-size:21px">🤝 מתי <select id="mA" style="font-size:19px">${op(meet.a)}</select> ישיג/תשיג את <select id="mB" style="font-size:19px">${op(meet.b)}</select>?</div>${meetTxt()}<button class="noprint" id="gGo" style="margin-top:6px">▶ הפער נסגר? צפו שבוע אחרי שבוע</button>`;}
 if(mode==='axes'&&o)return `<div class="big" style="font-size:21px">📍 איפה הקו של ${o.n} פוגש את הצירים?</div>${axesTxt()}`;
 if(mode==='chal'&&chal)return `<div class="big" style="font-size:22px">🎯 ${chal.t}</div><div id="chs">${chal.ok()?'<div class="okbox">✅ <b>מצוין!</b> המשימה מתקיימת. יש עוד דרך?</div>':'<div class="tip">גררו את העיגולים או השתמשו ב־+/− עד שהמשימה מתקיימת.</div>'}</div><button class="lt noprint" id="cAll" style="margin-top:6px">כל האפשרויות</button><div id="cx" class="tip"></div>`;
 return '';}
function resBind(){const b=(id,f)=>{const e=$('#'+id);if(e)e.onclick=f;};
 const sx=$('#sX');if(sx)sx.oninput=()=>{const v=parseInt(sx.value,10);if(isNaN(v)||v<0||v>60)return;sub.x=v;ST.revealed=false;const p=sx.selectionStart;draw();const n=$('#sX');n.focus();try{n.setSelectionRange(p,p);}catch(e){}};
 b('sGo',walk);b('gGo',gapRun);
 ['mA','mB'].forEach(id=>{const e=$('#'+id);if(e)e.onchange=()=>{meet.a=+$('#mA').value;meet.b=+$('#mB').value;if(meet.a===meet.b)meet.b=(meet.a+1)%S.length;sel=meet.a;ST.revealed=false;draw();};});
 b('mNext',()=>{mys.step++;draw();});b('mNew',()=>{mys=newMys();draw();});b('mEnd',()=>{mys=null;draw();});
 b('cAll',()=>{$('#cx').innerHTML=chal.all();});}
/* ---------- אנימציות ---------- */
function walk(){if(ST.busy)return;const o=S[sel],n=Math.min(sub.x,Math.floor(xEnd(o)));ST.revealed=true;sub.walk=0;stairN=0;draw();
 seq(n,Math.min(3200,n*420+1),i=>{sub.walk=i+1;stairN=i+1;draw();$('#sOut').innerHTML=`שבוע ${i+1}: ${M(`${ex(o,C(i+1,'teal'))} = ${val(o,i+1)}`)} ₪`;},
  ()=>setTimeout(()=>{sub.walk=null;stairN=null;draw();},500));}
function stairRun(){if(ST.busy||!S[sel])return;if(mode==='meet'||mys){mode=null;mys=null;}const o=S[sel],n=Math.floor(xEnd(o));stairN=0;draw();
 seq(n,3000,i=>{stairN=i+1;draw();},()=>setTimeout(()=>{stairN=null;draw();},600));}
function gapRun(){if(ST.busy)return;ST.revealed=true;gapW=0;draw();seq(XM,3200,i=>{gapW=i+1;draw();},()=>setTimeout(()=>{gapW=null;draw();},700));}
function setMode(m){if(ST.busy)return;mys=null;stairN=null;mode=mode===m?null:m;ST.revealed=false;draw();}
function start(){svgSize(800,540);
 tool('bStair','🪜 מדרגות: הצעד',stairRun,{lt:1});
 tool('bSub','👣 הצבה',()=>setMode('sub'),{lt:1});
 tool('bMeet','🤝 מי ישיג את מי?',()=>{if(S.length<2)return;fixIdx();meet.a=sel;if(meet.b===sel)meet.b=(sel+1)%S.length;setMode('meet');},{lt:1});
 tool('bAxes','📍 חיתוך עם הצירים',()=>setMode('axes'),{lt:1});
 tool('bMys','🕵️ של מי הקו?',()=>{if(ST.busy||!S.length)return;mode=null;stairN=null;mys=newMys();draw();},{lt:1});
 tool('bChal','🎯 אתגר',()=>{if(S.length<2||ST.busy)return;mys=null;chal=pick(CH)();mode='chal';draw();},{lt:1});
 tool('bEq','🔤 משוואה',b=>{showEq=!showEq;b.classList.toggle('on',showEq);draw();});
 $('#sv').addEventListener('click',e=>{const t=e.target.closest('[data-s]');if(t)pickS(+t.dataset.s);});
 window.addEventListener('pointerup',()=>{if(lock){lock=false;save();draw();}});
 draggable(['hB','hM'],(id,p)=>{const o=S[sel];if(!o)return;lock=true;const v=(OY-p.y)/GH*YM;
  if(id==='hB'){const nb=Math.max(0,Math.round(v));if(nb!==o.b){o.b=nb;ST.revealed=false;draw();}}
  else{const nm=Math.max(-100,Math.min(200,Math.round(v-o.b)));if(nm!==o.m){o.m=nm;ST.revealed=false;draw();}}});
 card('sel','');card('res','');draw();}
