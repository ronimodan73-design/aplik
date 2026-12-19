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
/* ---- מערכת צירים: אורך צלע, פיתגורס ושטח · מורה על הלוח · ערכה: רוני מודן (19.12.2026) ---- */
const CU=25, OX=185, OY=240, CXp=v=>OX+v*CU, CYp=v=>OY-v*CU, PK="#D6338A", BL="var(--opt)";
function axes(t){ const o=pop(t,.4);
  for(let k=-5;k<=5;k++){ el("line",{x1:CXp(k),y1:CYp(-5),x2:CXp(k),y2:CYp(5),stroke:"var(--grid)","stroke-width":1.2,opacity:o}); el("line",{x1:CXp(-5),y1:CYp(k),x2:CXp(5),y2:CYp(k),stroke:"var(--grid)","stroke-width":1.2,opacity:o}); }
  el("line",{x1:CXp(-5)-6,y1:OY,x2:CXp(5)+12,y2:OY,stroke:INK,"stroke-width":2.5,opacity:o}); el("line",{x1:OX,y1:CYp(-5)+6,x2:OX,y2:CYp(5)-12,stroke:INK,"stroke-width":2.5,opacity:o});
  for(let k=-5;k<=5;k++){ if(!k) continue; const s=(k<0?"−":"")+Math.abs(k); M(CXp(k),OY+17,[[s,MU]],14,{opacity:o,"font-weight":400}); M(OX-14,CYp(k)+5,[[s,MU]],14,{opacity:o,"font-weight":400}); }
  M(CXp(5)+14,OY-6,[["x",MU]],16,{opacity:o}); M(OX+10,CYp(5)-6,[["y",MU]],16,{opacity:o}); }
function pts(t,P,t0){ if(t<t0) return; const o=pop(t,t0), k=Object.keys(P);
  el("polygon",{points:k.map(n=>CXp(P[n][0])+","+CYp(P[n][1])).join(" "),fill:"none",stroke:INK,"stroke-width":3.5,opacity:o});
  k.forEach(n=>{ const [x,y]=P[n]; el("circle",{cx:CXp(x),cy:CYp(y),r:5,fill:INK,opacity:o});
    M(CXp(x)+(x<=P[k[0]][0]?-16:16),CYp(y)+(y>P[k[0]][1]?-6:20),[[n]],19,{opacity:o}); }); }
function seg2(t,t0,a,b,col,lab){ if(t<t0) return; const u=E(t,t0,t0+1);
  el("line",{x1:CXp(a[0]),y1:CYp(a[1]),x2:CXp(a[0])+(CXp(b[0])-CXp(a[0]))*u,y2:CYp(a[1])+(CYp(b[1])-CYp(a[1]))*u,stroke:col,"stroke-width":7,"stroke-linecap":"round",opacity:.85});
  if(lab&&u>=1){ const mx=(CXp(a[0])+CXp(b[0]))/2+(a[0]===b[0]?(a[0]>0?22:-22):0), my=(CYp(a[1])+CYp(b[1]))/2+(a[1]===b[1]?24:6); M(mx,my,[[lab,col]],22); } }
function ticks(t,t0,a,b){ const n=Math.abs(b[0]-a[0])+Math.abs(b[1]-a[1]), dx=Math.sign(b[0]-a[0]), dy=Math.sign(b[1]-a[1]);
  for(let i=1;i<=n;i++){ const ti=t0+i*.5; if(t<ti) continue; const x=a[0]+dx*(i-.5), y=a[1]+dy*(i-.5);
    M(CXp(x)+(dx?0:16),CYp(y)+(dy?5:-6),[[String(i),XC]],15,{opacity:pop(t,ti)}); } }
function RW(t,y,t0,items,fs){ if(t<t0) return; seq(t,490,y,items.map((x,k)=>Object.assign({at:t0+k*.4},x)),fs||28); }
function CS(o){ return TS(Object.assign({},o,{ex:(t,sh)=>{ axes(t); pts(t,o.P,.8); o.dr(t,sh); }})); }
const T1={A:[-2,-1],B:[-2,3],C:[1,-1]};
const STEPS = [
CS({g:"★ צלע ישרה",nm:"★ אורך צלע ישרה",title:"מה אורך AB?",key:"צלע ישרה: סופרים משבצות",P:T1,
 q:["במערכת הצירים משולש ABC. מה אורך הצלע AB?"],
 dr:(t,sh)=>{ seg2(t,2,T1.A,T1.B,XC); ticks(t,3,T1.A,T1.B); RW(t,180,5.5,[{s:"AB ="},{s:"4",c:OK}]);
   RW(t,240,7,[{s:"3 − (−1) = 4"}],24); },
 rule:[9,"המוקש: סופרים את כל המשבצות, גם מתחת לציר x",1],dur:14,
 card:[[2,["AB עומדת","ישר למעלה"],["צלע ישרה","= סופרים"]],[3,["סופרים משבצות","מ־A עד B"],["כל משבצת","= 1"]],[7,["אפשר גם לחסר:","3 פחות מינוס 1"],["מחסרים את","ה־y"]]]}),
CS({g:"★★ צלע אלכסונית",nm:"★★ פיתגורס",title:"מה אורך BC?",key:"צלע אלכסונית: פיתגורס",P:T1,
 q:["מה אורך הצלע BC?"],
 dr:(t,sh)=>{ seg2(t,1.5,T1.A,T1.C,PK,"3"); seg2(t,2.5,T1.A,T1.B,OK,"4"); seg2(t,4,T1.B,T1.C,BL,"?");
   RW(t,170,5,[{s:"3²",c:PK},{s:"+"},{s:"4²",c:OK},{s:"="},{s:"BC²",c:BL}]); RW(t,225,7,[{s:"9 + 16 = 25"}]); RW(t,280,8.5,[{s:"BC = √25 ="},{s:"5",c:OK}]); },
 rule:[10.5,"המוקש: לא לשכוח את השורש בסוף",1],dur:15,
 card:[[1.5,["AC = 3","AB = 4"],["סופרים","משבצות"]],[4,["BC באלכסון","אי אפשר לספור"],["משולש","ישר זווית"]],[5,["ניצב² + ניצב²","= יתר²"],["פיתגורס"]],[8.5,["שורש של 25"],["5 · 5 = 25"]]]}),
CS({g:"★★★ שטח",nm:"★★★ שטח המשולש",title:"מה שטח המשולש?",key:"שטח משולש = (צלע · גובה) : 2",P:T1,
 q:["מה שטח המשולש ABC?"],
 dr:(t,sh)=>{ if(t>=2){ const o=pop(t,2); el("rect",{x:CXp(-2),y:CYp(3),width:3*CU,height:4*CU,fill:"rgba(37,99,201,.10)",stroke:BL,"stroke-width":2,"stroke-dasharray":"6 5",opacity:o}); }
   if(t>=3.5) el("polygon",{points:[T1.A,T1.B,T1.C].map(p=>CXp(p[0])+","+CYp(p[1])).join(" "),fill:"rgba(23,138,76,.25)",opacity:pop(t,3.5)});
   RW(t,180,5,[{s:"S = (3 · 4) : 2"}]); RW(t,240,7,[{s:"= 12 : 2 ="},{s:"6",c:OK}]); },
 rule:[9,"המוקש: שוכחים לחלק ב־2",1],dur:13,
 card:[[2,["משלימים","למלבן 3 על 4"],["מלבן = 12","משבצות"]],[3.5,["המשולש","חצי מהמלבן"],["לכן","מחלקים ב־2"]],[5,["צלע · גובה","ואז : 2"],["AC צלע","AB גובה"]]]}),
CS({pr:1,g:"✍ נסו לבד",nm:"✍ נסו לבד 1",title:"מה אורך GH?",key:"סופרים משבצות",P:{G:[2,-4],H:[2,1]},q:["מה אורך הצלע GH?"],
 dr:(t,sh)=>{ seg2(t,sh(0),[2,-4],[2,1],XC); ticks(t,sh(.5),[2,-4],[2,1]); RW(t,200,sh(3.2),[{s:"GH ="},{s:"5",c:OK}]); },rule:[4.5,"1 − (−4) = 5"],
 card:[[1,["סופרים מ־G","עד H"],["צלע ישרה","סופרים"]]]}),
CS({pr:1,g:"✍ נסו לבד",nm:"✍ נסו לבד 2",title:"מה אורך QR?",key:"פיתגורס",P:{P:[1,-2],Q:[1,2],R:[4,-2]},q:["במשולש PQR הזווית P ישרה. מה אורך QR?"],
 dr:(t,sh)=>{ seg2(t,sh(0),[1,-2],[4,-2],PK,"3"); seg2(t,sh(.5),[1,-2],[1,2],OK,"4"); RW(t,180,sh(1.5),[{s:"9 + 16 = 25"}]); RW(t,240,sh(2.5),[{s:"QR ="},{s:"5",c:OK}]); },rule:[4.5,"ניצב² + ניצב² = יתר²"],
 card:[[1,["PR = 3","PQ = 4"],["ניצבים","3 ו־4"]]]}),
CS({pr:1,g:"✍ נסו לבד",nm:"✍ נסו לבד 3",title:"מה השטח?",key:"(צלע · גובה) : 2",P:{J:[-4,-4],K:[-4,0],L:[1,-4]},q:["מה שטח המשולש JKL?"],
 dr:(t,sh)=>{ seg2(t,sh(0),[-4,-4],[1,-4],PK,"5"); seg2(t,sh(.5),[-4,-4],[-4,0],OK,"4"); RW(t,180,sh(1.5),[{s:"(5 · 4) : 2"}]); RW(t,240,sh(2.5),[{s:"S ="},{s:"10",c:OK}]); },rule:[4.5,"חצי מלבן: מחלקים ב־2"],
 card:[[1,["JL = 5","JK = 4"],["חצי","מלבן"]]]}),
SUM({title:"מה מחפשים?",key:"ישרה, אלכסונית או שטח",check:"משולש = חצי מלבן",sx:150,
 rows:[["צלע ישרה","סופרים משבצות",[{s:"3 − (−1) = 4"}]],["צלע אלכסונית","פיתגורס, ובסוף שורש",[{s:"a² + b² = c²"}]],["שטח","צלע · גובה, ואז : 2",[{s:"(3 · 4) : 2"}]]],
 card:[[1,["שואלים:","איזו צלע?"],["ישרה או","באלכסון"]]]}),
];
function wrapMath(h){ return String(h).split(/(<[^>]+>)/).map(p=>p.startsWith("<")?p:p.replace(/[+\-−]?[0-9a-zA-Z²³√□(][0-9a-zA-Z²³√□?\s+\-−·:=(),✓%/.]*[0-9a-zA-Z²³□?)✓%]/g,m=>/[+\-−·:=]|\(.*,/.test(m)?'<bdi dir="ltr">'+m+'</bdi>':m)).join(""); }
STEPS.forEach(s=>{ s.cap=s.cap.map(([a,b])=>[a,wrapMath(b)]); s.keyH=wrapMath(s.key); });
