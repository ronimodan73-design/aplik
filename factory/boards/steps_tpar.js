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
/* ---- זוויות בין ישרים מקבילים · מורה על הלוח · ערכה: רוני מודן (19.12.2026) ---- */
/* o: a = הזווית החדה (מעלות), giv=[צומת,מקום,ערך], ask=[צומת,מקום,ערך,תווית], mid=[צומת,מקום,ערך,זמן] (שלב ביניים) */
const PY={U:152,L:258};
function quad(a,q){ return {tr:[0,a],tl:[a,180],bl:[180,180+a],br:[180+a,360]}[q]; }
function aval(a,q){ return (q==="tr"||q==="bl")?a:180-a; }
function parD(t,o,sh){ const a=o.a, k=1/Math.tan(a*Math.PI/180), Lx=300, Ux=Lx+(PY.L-PY.U)*k, P={U:[Ux,PY.U],L:[Lx,PY.L]};
  const o0=pop(t,.6);
  [PY.U,PY.L].forEach(y=>{ el("line",{x1:70,y1:y,x2:610,y2:y,stroke:INK,"stroke-width":3.5,opacity:o0});
    el("path",{d:`M${585},${y-8} L${597},${y} L${585},${y+8}`,fill:"none",stroke:INK,"stroke-width":3,opacity:o0}); });
  const dx=48*k; el("line",{x1:Lx-dx,y1:PY.L+48,x2:Ux+dx,y2:PY.U-48,stroke:INK,"stroke-width":3.5,opacity:o0});
  function arcA(node,q,col,txt,t0,big){ if(t<t0) return; const op=pop(t,t0), [c0,c1]=quad(a,q), [cx,cy]=P[node], r=big?34:28, n=24, pts=[];
    for(let i=0;i<=n;i++){ const d=(c0+(c1-c0)*i/n)*Math.PI/180; pts.push((cx+r*Math.cos(d)).toFixed(1)+","+(cy-r*Math.sin(d)).toFixed(1)); }
    el("path",{d:`M${cx},${cy} L${pts[0]} A${r},${r} 0 0 0 ${pts[n]} Z`,fill:col,"fill-opacity":.18,stroke:col,"stroke-width":3,opacity:op});
    const m=((c0+c1)/2)*Math.PI/180, R=(c1-c0)<60?70:58; M(cx+R*Math.cos(m)+((c1-c0)<60&&big?22:0),cy-R*Math.sin(m)+8,[[txt,col]],25,{opacity:op}); }
  const g=o.giv; arcA(g[0],g[1],"var(--opt)",g[2]+"°",1.2);
  if(o.mid){ const m=o.mid; arcA(m[0],m[1],"var(--det)",m[2]+"°",sh(m[3])); }
  const q=o.ask, done=t>=sh(o.bt); arcA(q[0],q[1],done?OK:XC,done?(q[3]+" = "+q[2]+"°"):q[3],1.8,1); }
function PS(o){ return TS(Object.assign({y0:352,ex:(t,sh)=>parD(t,o,sh)},o)); }
const STEPS = [
PS({g:"★ מתאימות",nm:"★ זוויות מתאימות",title:"זוויות מתאימות",key:"מתאימות = אותו מקום בצומת השני, ולכן שוות",
 q:["שני ישרים מקבילים, וישר שלישי חותך אותם.","מצאו את α ונמקו."],a:70,giv:["U","tl",110],ask:["L","tl",110,"α"],bt:7,
 calc:[{t:6,p:[{s:"α = 110°",c:OK}]}],rule:[8,"זוויות מתאימות בין מקבילים שוות"],
 card:[[1.2,["איפה הזווית","הכחולה?"],["למעלה משמאל","בצומת העליון"]],[3.5,["α באותו מקום","בצומת התחתון"],["מקבילים = אותה","נטייה בשני הצמתים"]],[6,["α = 110°"],["מתאימות","שוות"]]]}),
PS({g:"★★ צמודות",nm:"★★ זוויות צמודות",title:"זוויות צמודות",key:"צמודות = ביחד קו ישר, ולכן 180°",
 q:["שני ישרים מקבילים, וישר שלישי חותך אותם.","מצאו את β ונמקו."],a:70,giv:["L","tl",110],ask:["L","tr",70,"β"],bt:7,
 calc:[{t:5,p:[{s:"β = 180° − 110° ="},{s:"70°",c:OK}]}],rule:[8,"זוויות צמודות: ביחד 180°"],
 card:[[1.2,["שתי הזוויות","באותו צומת"],["ביחד הן","קו ישר"]],[5,["180 פחות 110"],["קו ישר","= 180°"]]]}),
PS({g:"★★★ שני שלבים",nm:"★★★ מתאימות ואז צמודות",title:"שני שלבים",key:"קודם מתאימה, אחר כך צמודה",
 q:["שני ישרים מקבילים, וישר שלישי חותך אותם.","מצאו את γ ונמקו."],a:65,giv:["U","tr",65],mid:["L","tr",65,4],ask:["L","tl",115,"γ"],bt:8,
 calc:[{t:6.5,p:[{s:"γ = 180° − 65° ="},{s:"115°",c:OK}]}],
 rule:[9,"המוקש: חדה וקהה לא שוות. ביחד הן 180°",1],
 card:[[1.2,["אין קשר ישיר","בין 65° ל־γ"],["מחפשים","זווית ביניים"]],[4,["שלב 1: 65°","בצומת התחתון"],["מתאימות","שוות"]],[6.5,["שלב 2: צמודה","ל־γ"],["ביחד 180°"]]]}),
PS({pr:1,g:"✍ נסו לבד",nm:"✍ נסו לבד 1",title:"קודקודיות",key:"קודקודיות = מול מול, ולכן שוות",
 q:["מצאו את α ונמקו."],a:50,giv:["L","tr",50],ask:["L","bl",50,"α"],bt:3.5,
 calc:[{t:2.5,p:[{s:"α = 50°",c:OK}]}],rule:[4.5,"זוויות קודקודיות שוות"],card:[[1,["α מול","הזווית הכחולה"],["קודקודיות"]]]}),
PS({pr:1,g:"✍ נסו לבד",nm:"✍ נסו לבד 2",title:"מתחלפות",key:"מתחלפות = בצדדים שונים של החותך, בין המקבילים",
 q:["מצאו את β ונמקו."],a:60,giv:["U","br",120],ask:["L","tl",120,"β"],bt:3.5,
 calc:[{t:2.5,p:[{s:"β = 120°",c:OK}]}],rule:[4.5,"זוויות מתחלפות בין מקבילים שוות"],card:[[1,["בין המקבילים,","בצדדים שונים"],["מתחלפות"]]]}),
PS({pr:1,g:"✍ נסו לבד",nm:"✍ נסו לבד 3",title:"צמודות",key:"ביחד 180°",
 q:["מצאו את γ ונמקו."],a:45,giv:["U","tl",135],ask:["U","tr",45,"γ"],bt:3.5,
 calc:[{t:2.5,p:[{s:"γ = 180° − 135° ="},{s:"45°",c:OK}]}],rule:[4.5,"זוויות צמודות: ביחד 180°"],card:[[1,["באותו צומת,","על קו ישר"],["צמודות"]]]}),
SUM({title:"איזה קשר?",key:"שוות או ביחד 180°",check:"חדה + קהה = 180°",sx:150,
 rows:[["מתאימות · מתחלפות · קודקודיות","שוות",[{s:"α = β"}]],["צמודות","ביחד 180°",[{s:"α + β = 180°"}]],["המוקש","זווית חדה וזווית קהה לא שוות",[{s:"70° ≠ 110°"}],1]],
 card:[[1,["שואלים:","אותה נטייה?"],["חדה וחדה = שוות","חדה וקהה = 180°"]]]}),
];
function wrapMath(h){ return String(h).split(/(<[^>]+>)/).map(p=>p.startsWith("<")?p:p.replace(/[+\-−]?[0-9a-zA-Z²³√□(][0-9a-zA-Z²³√□?\s+\-−·:=(),✓%/.]*[0-9a-zA-Z²³□?)✓%]/g,m=>/[+\-−·:=]|\(.*,/.test(m)?'<bdi dir="ltr">'+m+'</bdi>':m)).join(""); }
STEPS.forEach(s=>{ s.cap=s.cap.map(([a,b])=>[a,wrapMath(b)]); s.keyH=wrapMath(s.key); });
