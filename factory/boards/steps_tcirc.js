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
/* ---- מעגל ועיגול: היקף ושטח · מורה על הלוח · ערכה: רוני מודן (19.12.2026) ---- */
function circ(t,t0,lab,col){ if(t<t0) return; const o=pop(t,t0), cx=100, cy=330;
  el("circle",{cx,cy,r:44,fill:"rgba(37,99,201,.06)",stroke:"var(--opt)","stroke-width":4,opacity:o});
  el("line",{x1:cx,y1:cy,x2:cx+44,y2:cy,stroke:col||XC,"stroke-width":4,opacity:o}); el("circle",{cx,cy,r:4,fill:INK,opacity:o});
  if(lab) M(cx+22,cy-10,[[lab,col||XC]],20,{opacity:o}); }
const C1=["הרדיוס r","ההיקף P","השטח S"];
const STEPS = [
TS({g:"★ היקף",nm:"★ ההיקף",title:"כמה סרט צריך מסביב לעוגה?",key:"היקף = המסגרת: 2 · π · r",cols:C1,
 q:["לעוגה עגולה רדיוס של 5 ס״מ.","כמה ס״מ סרט צריך כדי להקיף אותה?"],
 v:[{a:"5",at:1.2},{a:"?",at:1.8,b:"31.4",bt:8},{a:"",at:2.4}],
 calc:[{t:4,p:[{s:"P = 2 · π · r"}]},{t:6,p:[{s:"= 2 · 3.14 · 5 ="},{s:"31.4",c:OK}]}],
 ex:(t,sh)=>circ(t,1.2,"5"),
 rule:[9,"היקף = המסגרת שמסביב לעיגול"],
 card:[[1.2,["רושמים בטבלה","חסר ההיקף"],["סרט מסביב","זה היקף"]],[4,["כותבים","את הנוסחה"],["P = היקף"]],[6,["מציבים 5","במקום r"],["π = 3.14"]]]}),
TS({g:"★★ שטח",nm:"★★ השטח",title:"כמה בצק מכסה את הפיצה?",key:"שטח = מה שבפנים: π · r²",cols:C1,
 q:["לפיצה עגולה רדיוס של 10 ס״מ.","מה שטח הפיצה?"],
 v:[{a:"10",at:1.2},{a:"",at:1.8},{a:"?",at:2.4,b:"314",bt:8}],
 calc:[{t:4,p:[{s:"S = π · r²"}]},{t:6,p:[{s:"= 3.14 · 10 · 10 ="},{s:"314",c:OK}]}],
 ex:(t,sh)=>circ(t,1.2,"10"),
 rule:[9.5,"המוקש: בריבוע כופלים את r בעצמו, לא ב־2",1],
 card:[[1.2,["רושמים בטבלה","חסר השטח"],["מה שבפנים","זה שטח"]],[4,["כותבים","את הנוסחה"],["S = שטח"]],[6,["r² = 10 · 10"],["בריבוע:","כופלים בעצמו"]]]}),
TS({g:"★★★ קוטר",nm:"★★★ קוטר במקום רדיוס",title:"כמה עובר גלגל בסיבוב אחד?",key:"סיבוב אחד = היקף אחד · רדיוס = קוטר : 2",cols:["הקוטר d","הרדיוס r","ההיקף P"],
 q:["לגלגל של קורקינט קוטר של 40 ס״מ.","כמה ס״מ הוא עובר בסיבוב אחד?"],
 v:[{a:"40",at:1.2},{a:"?",at:1.8,b:"20",bt:5},{a:"?",at:2.4,b:"125.6",bt:8.5}],
 calc:[{t:4,p:[{s:"r = 40 : 2 = 20"}]},{t:6.5,p:[{s:"P = 2 · 3.14 · 20 ="},{s:"125.6",c:OK}]}],
 ex:(t,sh)=>circ(t,1.2,"20"),
 rule:[10,"המוקש: קוטר הוא לא רדיוס. קודם מחלקים ב־2",1],
 card:[[1.2,["סיבוב אחד","= היקף אחד"],["הגלגל מתגלגל","פעם אחת מסביב"]],[4,["הקוטר עובר","את כל העיגול"],["רדיוס","= חצי קוטר"]],[6.5,["מציבים 20"],["בנוסחת","ההיקף"]]]}),
TS({pr:1,g:"✍ נסו לבד",nm:"✍ נסו לבד 1",title:"גדר סביב בריכה",key:"היקף: 2 · π · r",cols:C1,
 q:["לבריכה עגולה רדיוס של 3 מטר.","כמה מטר גדר צריך מסביב?"],
 v:[{a:"3",at:1},{a:"?",at:1.4,b:"18.84",bt:3.5},{a:"",at:1.8}],
 calc:[{t:1,p:[{s:"2 · 3.14 · 3 ="},{s:"18.84",c:OK}]}],rule:[4.5,"גדר מסביב = היקף"],
 card:[[1,["מסביב","= היקף"],["2 · π · r"]]]}),
TS({pr:1,g:"✍ נסו לבד",nm:"✍ נסו לבד 2",title:"שטיח עגול",key:"שטח: π · r²",cols:C1,
 q:["לשטיח עגול רדיוס של 4 מטר.","מה שטח השטיח?"],
 v:[{a:"4",at:1},{a:"",at:1.4},{a:"?",at:1.8,b:"50.24",bt:3.5}],
 calc:[{t:1,p:[{s:"3.14 · 4 · 4 ="},{s:"50.24",c:OK}]}],rule:[4.5,"מכסה את הרצפה = שטח"],
 card:[[1,["4² = 16"],["ולא 8"]]]}),
TS({pr:1,g:"✍ נסו לבד",nm:"✍ נסו לבד 3",title:"גלגל אופניים",key:"קוטר : 2, ואז היקף",cols:["הקוטר d","הרדיוס r","ההיקף P"],
 q:["לגלגל אופניים קוטר של 50 ס״מ.","כמה ס״מ הוא עובר בסיבוב אחד?"],
 v:[{a:"50",at:1},{a:"?",at:1.4,b:"25",bt:2.6},{a:"?",at:1.8,b:"157",bt:3.5}],
 calc:[{t:1,p:[{s:"50 : 2 = 25"}]},{t:2.5,p:[{s:"2 · 3.14 · 25 ="},{s:"157",c:OK}]}],rule:[4.5,"סיבוב אחד = היקף אחד"],
 card:[[1,["קודם רדיוס"],["50 : 2 = 25"]]]}),
SUM({title:"היקף או שטח?",key:"מסביב או בפנים",check:"קוטר = 2 · רדיוס",
 rows:[["מסביב (סרט, גדר, סיבוב)","היקף",[{s:"P = 2 · π · r"}]],["בפנים (שטיח, פיצה)","שטח",[{s:"S = π · r²"}]],["המוקש","קיבלתם קוטר? מחלקים ב־2",[{s:"r = d : 2"}],1]],
 card:[[1,["שואלים:","מסביב או בפנים?"],["ואז בוחרים","נוסחה"]]]}),
];
function wrapMath(h){ return String(h).split(/(<[^>]+>)/).map(p=>p.startsWith("<")?p:p.replace(/[+\-−]?[0-9a-zA-Z²³√□(][0-9a-zA-Z²³√□?\s+\-−·:=(),✓%/.]*[0-9a-zA-Z²³□?)✓%]/g,m=>/[+\-−·:=]|\(.*,/.test(m)?'<bdi dir="ltr">'+m+'</bdi>':m)).join(""); }
STEPS.forEach(s=>{ s.cap=s.cap.map(([a,b])=>[a,wrapMath(b)]); s.keyH=wrapMath(s.key); });
