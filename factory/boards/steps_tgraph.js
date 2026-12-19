var KEY=["היקף","שטח","רדיוס","קוטר","מתאימות","צמודות","מתחלפות","קודקודיות","קדימה","אחורה","פיתגורס","יתר","ניצב","משבצות"];
INTENT_COL=false; X_LEFT=false;
function card(t,cards){ let c=null; cards.forEach(k=>{ if(t>=k[0]) c=k; });
  el("rect",{x:660,y:50,width:280,height:400,rx:18,fill:"var(--soft)"});
  HC(800,88,"מה עשינו?",{"font-size":29,"font-weight":700,fill:XC});
  el("line",{x1:690,y1:258,x2:910,y2:258,stroke:"var(--grid)","stroke-width":2});
  HC(800,296,"למה?",{"font-size":29,"font-weight":700,fill:OK});
  if(!c) return; (window.__say=window.__say||[]).push(c[1].concat(c[2]).join(". "));
  let tt=c[0]+.3; [...c[1].map((l,k)=>[l,134+k*40,26,k===0?700:400]),...c[2].map((l,k)=>[l,342+k*40,25,400])].forEach(([l,y,fs,fw])=>{ const u=seg(t,tt,tt+.4); tt+=.45; if(u<=0) return;
    const rtl=/[א-ת]/.test(l), e=wr(HC(800,y,l,{"font-size":fs,"font-weight":fw}),u,rtl); chalk(e,u,rtl); }); }
function _p(s,c){ return Array.isArray(s)?s:[[String(s),c||INK]]; }
function seq(t,cx,yc,items,fs){ fs=fs||34; const W=items.map(it=>{ if(it.f){ const a=M(-3000,0,_p(it.f[0],it.c),fs), b=M(-3000,0,_p(it.f[1],it.cd||it.c),fs);
      const w=Math.max(a.getBBox().width,b.getBBox().width)+14; a.remove(); b.remove(); return w; }
    const a=M(-3000,0,_p(it.s,it.c),fs), w=a.getBBox().width; a.remove(); return w; });
  const gap=fs*0.32, tot=W.reduce((a,b)=>a+b,0)+gap*(W.length-1); let x=cx-tot/2; const P=[], x0=x;
  items.forEach((it,i)=>{ const xc=x+W[i]/2; P.push(xc); x+=W[i]+gap; if(t<it.at) return; const o=pop(t,it.at);
    if(it.f){ M(xc,yc-fs*0.2,_p(it.f[0],it.c),fs,{opacity:o}); M(xc,yc+fs*0.92,_p(it.f[1],it.cd||it.c),fs,{opacity:o});
      el("line",{x1:xc-W[i]/2,y1:yc,x2:xc+W[i]/2,y2:yc,stroke:INK,"stroke-width":3,"stroke-linecap":"round",opacity:o}); }
    else { const e=M(xc,yc+fs*0.32,_p(it.s,it.c),fs), u=seg(t,it.at,it.at+.5); wr(e,u); chalk(e,u); } });
  return {P,x0,x1:x0+tot}; }

const CX=[545,345,145];
function cellV(xc,v,col,o){ if(Array.isArray(v)){ M(xc,192,[[v[0],col]],30,{opacity:o}); el("line",{x1:xc-26,y1:202,x2:xc+26,y2:202,stroke:col,"stroke-width":3,opacity:o}); M(xc,232,[[v[1],col]],30,{opacity:o}); }
  else M(xc,215,[[v,col]],v.length>5?28:36,{opacity:o}); }
function tbl(t,cols,V){ cols.forEach((c,i)=>{ const xc=CX[i], o=pop(t,.2);
   HC(xc,142,c,{"font-size":22,"font-weight":700,fill:MU,opacity:o});
   const v=V[i], done=v.b!=null&&t>=v.bt;
   el("rect",{x:xc-92,y:154,width:184,height:88,rx:14,fill:done?"rgba(23,138,76,.08)":"none",stroke:done?OK:(v.a==="?"&&t>=v.at?OPC:"var(--grid)"),"stroke-width":done?4:2.5,"stroke-dasharray":(v.a==="?"&&!done)?"9 6":null,opacity:o});
   if(t<v.at) return;
   if(done) cellV(xc,v.b,OK,pop(t,v.bt));
   else if(v.a==="?") M(xc,215,[["?",OPC]],44,{opacity:.55+.45*Math.cos(t*4)});
   else cellV(xc,v.a,INK,pop(t,v.at)); }); }
function ruleB(t,t0,txt,bad){ if(t<t0) return; const o=pop(t,t0), C=bad?OPC:XC; (window.__say=window.__say||[]).push(txt);
  el("rect",{x:40,y:388,width:600,height:60,rx:16,fill:bad?"rgba(217,59,48,.06)":"#EAF4FF",stroke:C,"stroke-width":3,opacity:o});
  HC(340,428,txt,{"font-size":25,"font-weight":700,fill:bad?OPC:INK,opacity:o}); }
function rows(t,R,y0,dy){ y0=y0||282; dy=dy||56; (R||[]).forEach((r,i)=>{ if(t<r.t) return; const it=r.p.map((x,k)=>Object.assign({at:r.t+k*.45},x)); seq(t,340,y0+i*dy,it,r.fs||30); }); }
function think(t,a,b){ if(t<a||t>=b) return; const o=pop(t,a);
  el("rect",{x:150,y:262,width:380,height:110,rx:18,fill:"rgba(242,169,0,.10)",stroke:"var(--det)","stroke-width":3,opacity:o});
  HC(340,304,"⏳ פתרו לבד במחברת",{"font-size":30,"font-weight":700,opacity:o});
  HC(340,352,"הפתרון מופיע עוד "+Math.max(1,Math.ceil(b-t))+" שניות",{"font-size":24,fill:MU,opacity:o}); }
const PR=7, PD=8;
function TS(o){ const D=o.pr?PD:0, sh=x=>x+D;
  const v=(o.v||[]).map(c=>Object.assign({},c,{bt:c.b!=null?sh(c.bt):null}));
  const calc=(o.calc||[]).map(r=>Object.assign({},r,{t:sh(r.t)}));
  const cd=(o.pr?[[1.5,["נסו לבד","במחברת"],["אחר כך","בודקים כאן"]]]:[]).concat((o.card||[]).map(c=>[sh(c[0]),c[1],c[2]]));
  const last=Math.max(0,...calc.map(r=>r.t+r.p.length*.45),...v.map(c=>c.bt||0),o.rule?sh(o.rule[0]):0);
  const cap=[[0,o.q.join(" ")]].concat(cd.map(c=>[c[0],c[1].join(" ")+" · "+c[2].join(" ")]));
  return {g:o.g,nm:o.nm,title:o.title,key:o.key,dur:o.dur||Math.ceil(last+3),cap,note:"",
  draw(t){ HR(615,72,o.q[0],{"font-size":o.fq||23,"font-weight":700,opacity:pop(t,0)});
    if(o.qm) M(340,120,[[o.qm,XC]],30,{opacity:pop(t,.4)});
    if(o.q[1]) HR(615,106,o.q[1],{"font-size":23,"font-weight":700,fill:OPC,opacity:pop(t,.6)});
    if(o.cols) tbl(t,o.cols,v); if(o.pr) think(t,2.4,PD); rows(t,calc,o.y0,o.dy);
    if(o.ex) o.ex(t,sh);
    if(o.rule) ruleB(t,sh(o.rule[0]),o.rule[1],o.rule[2]); card(t,cd); }}; }
function SUM(o){ return {g:"📋 סיכום",nm:"📋 סיכום: מה חסר?",title:o.title,key:o.key,dur:12,cap:[[0,o.title]],note:"",
  draw(t){ o.rows.forEach((r,i)=>{ const y=50+i*108, t0=.4+i*2.2, op=pop(t,t0); if(t<t0) return;
      el("rect",{x:40,y,width:600,height:94,rx:16,fill:"var(--soft)",stroke:"var(--grid)","stroke-width":2,opacity:op});
      HR(615,y+38,r[0],{"font-size":26,"font-weight":700,fill:r[3]?OPC:XC,opacity:op});
      HR(615,y+76,r[1],{"font-size":23,"font-weight":700,opacity:pop(t,t0+.4)});
      seq(t,o.sx||140,y+40,r[2].map(x=>Object.assign({at:t0+.8},x)),o.sf||26); });
    ruleB(t,7.2,o.check); card(t,o.card||[]); }}; }
/* חציון ושכיח: שורת נתונים וטבלת שכיחויות */
function lineup(t,y,arr,at,o){ o=o||{}; const w=o.w||54,g=8,n=arr.length,x0=340-(n*w+(n-1)*g)/2;
  arr.forEach((v,i)=>{ const a=at+i*.12; if(t<a) return; const op=pop(t,a), hi=o.hi&&o.hi.includes(i)&&t>=o.hit;
    el("rect",{x:x0+i*(w+g),y:y-24,width:w,height:46,rx:10,fill:hi?"rgba(23,138,76,.14)":"#fff",stroke:hi?OK:"var(--grid)","stroke-width":hi?4:2,opacity:op});
    M(x0+i*(w+g)+w/2,y+9,[[String(v),hi?OK:(o.c||INK)]],26,{opacity:op}); });
  if(o.lab&&t>=at) HR(615,y-34,o.lab,{"font-size":19,fill:MU,"font-weight":700,opacity:pop(t,at)}); }
function ftab(t,y,rows,at,o){ o=o||{}; if(t<at) return; const op=pop(t,at), X1=455,X2=225,rh=34;
  el("rect",{x:110,y:y-26,width:460,height:rh*(rows.length+1)+8,rx:12,fill:"#fff",stroke:"var(--grid)","stroke-width":2,opacity:op});
  HC(X1,y,o.h1||"הנתון",{"font-size":21,"font-weight":700,fill:MU,opacity:op}); HC(X2,y,o.h2||"כמה פעמים",{"font-size":21,"font-weight":700,fill:MU,opacity:op});
  rows.forEach((r,i)=>{ const yy=y+rh*(i+1), ra=at+.4+i*(o.dt||.6); if(t<ra) return; const hi=o.hi&&o.hi.includes(i)&&t>=o.hit, c=hi?OK:INK;
    if(hi) el("rect",{x:116,y:yy-25,width:448,height:rh-2,rx:8,fill:"rgba(23,138,76,.14)"});
    const isH=/[א-ת]/.test(r[0]); if(isH) HC(X1,yy,r[0],{"font-size":23,"font-weight":hi?800:400,fill:c}); else M(X1,yy,[[String(r[0]),c]],24);
    M(X2,yy,[[String(r[1]),c]],24); }); }
/* ---- קוראים גרף: קדימה ואחורה · מורה על הלוח · ערכה: רוני מודן (19.12.2026) ---- */
const GX=v=>110+v*48, GY=v=>340-v*(200/120);
function grph(t){ const o=pop(t,.5);
  for(let i=0;i<=8;i++) el("line",{x1:GX(i),y1:GY(0),x2:GX(i),y2:GY(120),stroke:"var(--grid)","stroke-width":1.4,opacity:o});
  for(let j=0;j<=120;j+=15) el("line",{x1:GX(0),y1:GY(j),x2:GX(8),y2:GY(j),stroke:"var(--grid)","stroke-width":1.4,opacity:o});
  el("line",{x1:GX(0),y1:GY(0),x2:GX(8)+22,y2:GY(0),stroke:INK,"stroke-width":3,opacity:o});
  el("line",{x1:GX(0),y1:GY(0),x2:GX(0),y2:GY(120)-18,stroke:INK,"stroke-width":3,opacity:o});
  for(let i=1;i<=8;i++) M(GX(i),GY(0)+24,[[String(i)]],19,{opacity:o,"font-weight":400});
  for(let j=15;j<=120;j+=15) M(GX(0)-22,GY(j)+6,[[String(j)]],17,{opacity:o,"font-weight":400});
  M(GX(0)-8,GY(0)+24,[["0"]],19,{opacity:o,"font-weight":400});
  HC(GX(8)+66,GY(0)+7,"שעות (x)",{"font-size":19,"font-weight":700,fill:MU,opacity:o});
  HC(GX(0)+60,GY(120)-14,"תשלום ב־₪ (y)",{"font-size":19,"font-weight":700,fill:MU,opacity:o});
  el("line",{x1:GX(0),y1:GY(0),x2:GX(8),y2:GY(120),stroke:"var(--opt)","stroke-width":5,"stroke-linecap":"round",opacity:pop(t,.9)}); }
function dash(t,a,b,x1,y1,x2,y2,c){ if(t<a) return; const u=E(t,a,b);
  el("line",{x1,y1,x2:x1+(x2-x1)*u,y2:y1+(y2-y1)*u,stroke:c,"stroke-width":4,"stroke-dasharray":"9 6"}); }
function fw(t,x,y,t0,done){ const c=done?OK:XC; if(t<t0) return;
  el("circle",{cx:GX(x),cy:GY(0),r:9,fill:XC,opacity:pop(t,t0)});
  dash(t,t0+.6,t0+1.8,GX(x),GY(0),GX(x),GY(y),XC); dash(t,t0+1.9,t0+3.1,GX(x),GY(y),GX(0),GY(y),c);
  if(t>=t0+1.8) el("circle",{cx:GX(x),cy:GY(y),r:7,fill:"var(--opt)"});
  if(t>=t0+3.1) el("circle",{cx:GX(0),cy:GY(y),r:9,fill:OK,opacity:pop(t,t0+3.1)}); }
function bw(t,x,y,t0){ if(t<t0) return;
  el("circle",{cx:GX(0),cy:GY(y),r:9,fill:XC,opacity:pop(t,t0)});
  dash(t,t0+.6,t0+1.8,GX(0),GY(y),GX(x),GY(y),XC); dash(t,t0+1.9,t0+3.1,GX(x),GY(y),GX(x),GY(0),OK);
  if(t>=t0+1.8) el("circle",{cx:GX(x),cy:GY(y),r:7,fill:"var(--opt)"});
  if(t>=t0+3.1) el("circle",{cx:GX(x),cy:GY(0),r:9,fill:OK,opacity:pop(t,t0+3.1)}); }
function ansChip(t,t0,lines){ if(t<t0) return; const o=pop(t,t0);
  el("rect",{x:540,y:150,width:100,height:40+lines.length*38,rx:14,fill:"rgba(23,138,76,.08)",stroke:OK,"stroke-width":3,opacity:o});
  lines.forEach((l,i)=>{ if(/[א-ת]/.test(l)) HC(590,190+i*38,l,{"font-size":24,"font-weight":700,fill:OK,opacity:o}); else M(590,190+i*38,[[l,OK]],28,{opacity:o}); }); }
function GS(o){ return TS(Object.assign({},o,{ex:(t,sh)=>{ grph(t); o.dr(t,sh); }})); }
const STEPS = [
GS({g:"★ מה אומר כל ציר?",nm:"★ קוראים את הצירים",title:"השכרת אופניים",key:"x = מה שבוחרים · y = מה שיוצא",
 q:["הגרף: כמה משלמים על השכרת אופניים.","מה אומר כל ציר?"],
 dr:(t,sh)=>{ if(t>=2.5&&t<5.5) el("rect",{x:GX(0),y:GY(0)+6,width:GX(8)-GX(0)+40,height:52,rx:10,fill:"none",stroke:XC,"stroke-width":3});
   if(t>=5.5&&t<8.5) el("rect",{x:GX(0)-46,y:GY(120)-36,width:46+150,height:GY(0)-GY(120)+46,rx:10,fill:"none",stroke:XC,"stroke-width":3});
   fw(t,1,15,8.5,t>=12); ansChip(t,12,["1 שעה","15 ₪"]); },
 rule:[13,"בכל שעה מוסיפים 15 ₪ (הקצב)"],dur:17,
 card:[[2.5,["ציר x","מספר השעות"],["את זה","בוחרים"]],[5.5,["ציר y","התשלום"],["זה תלוי","בשעות"]],[8.5,["שעה אחת:","עולים לקו"],["ושמאלה","לציר y"]]]}),
GS({g:"★★ קדימה",nm:"★★ מ־x ל־y",title:"כמה משלמים על 4 שעות?",key:"קדימה: מ־x עולים לקו, ואז שמאלה ל־y",
 q:["כמה משלמים על 4 שעות?"],dr:(t,sh)=>{ fw(t,4,60,2,t>=6); ansChip(t,6,["60 ₪"]); },
 rule:[7.5,"קדימה: מ־x עולים לקו, ואז שמאלה ל־y"],dur:12,
 card:[[2,["מוצאים 4","על ציר x"],["4 זה","מספר השעות"]],[3,["עולים","עד הקו"],["הקו אומר","כמה משלמים"]],[4,["הולכים שמאלה","לציר y"],["שם","התשלום"]]]}),
GS({g:"★★★ אחורה",nm:"★★★ מ־y ל־x",title:"שילמו 105 ₪. כמה שעות?",key:"אחורה: מ־y הולכים ימינה לקו, ואז למטה ל־x",
 q:["דני שילם 105 ₪. כמה שעות הוא רכב?"],dr:(t,sh)=>{ bw(t,7,105,2); ansChip(t,6,["7 שעות"]); },
 rule:[7.5,"המוקש: 105 זה תשלום, לכן מתחילים בציר y",1],dur:13,
 card:[[2,["105 זה כסף","מתחילים בציר y"],["כי y","הוא התשלום"]],[3,["ימינה","עד הקו"],["נתון y","הולכים אחורה"]],[4,["למטה","לציר x"],["שם","מספר השעות"]],[6.5,["בדיקה:","7 · 15 = 105"],["כופלים","בחזרה"]]]}),
GS({pr:1,g:"✍ נסו לבד",nm:"✍ נסו לבד 1",title:"6 שעות",key:"קדימה",q:["כמה משלמים על 6 שעות?"],
 dr:(t,sh)=>{ fw(t,6,90,sh(0),t>=sh(3.1)); ansChip(t,sh(3.2),["90 ₪"]); },rule:[4.5,"קדימה: x ← קו ← y"],
 card:[[1,["מ־6 על ציר x"],["עולים ושמאלה"]]]}),
GS({pr:1,g:"✍ נסו לבד",nm:"✍ נסו לבד 2",title:"שילמה 45 ₪",key:"אחורה",q:["נועה שילמה 45 ₪. כמה שעות היא רכבה?"],
 dr:(t,sh)=>{ bw(t,3,45,sh(0)); ansChip(t,sh(3.2),["3 שעות"]); },rule:[4.5,"אחורה: y ← קו ← x"],
 card:[[1,["מ־45 על ציר y"],["ימינה ולמטה"]]]}),
GS({pr:1,g:"✍ נסו לבד",nm:"✍ נסו לבד 3",title:"שילם 120 ₪",key:"אחורה",q:["נבו שילם 120 ₪. כמה שעות הוא רכב?"],
 dr:(t,sh)=>{ bw(t,8,120,sh(0)); ansChip(t,sh(3.2),["8 שעות"]); },rule:[4.5,"בדיקה: 8 · 15 = 120"],
 card:[[1,["120 זה כסף"],["מתחילים בציר y"]]]}),
SUM({title:"קדימה או אחורה?",key:"מה נתון: x או y?",check:"בודקים: שעות · 15 = תשלום",sx:150,
 rows:[["נתונות שעות (x)","קדימה: למעלה לקו, שמאלה",[{s:"x → y"}]],["נתון תשלום (y)","אחורה: ימינה לקו, למטה",[{s:"y → x"}]],["המוקש","לבלבל בין הצירים",[{s:"105 ≠ x"}],1]],
 card:[[1,["שואלים:","מה נתון?"],["שעות או כסף"]]]}),
];
function wrapMath(h){ return String(h).split(/(<[^>]+>)/).map(p=>p.startsWith("<")?p:p.replace(/[+\-−]?[0-9a-zA-Z²³√□(][0-9a-zA-Z²³√□?\s+\-−·:=(),✓%/.]*[0-9a-zA-Z²³□?)✓%]/g,m=>/[+\-−·:=]|\(.*,/.test(m)?'<bdi dir="ltr">'+m+'</bdi>':m)).join(""); }
STEPS.forEach(s=>{ s.cap=s.cap.map(([a,b])=>[a,wrapMath(b)]); s.keyH=wrapMath(s.key); });
