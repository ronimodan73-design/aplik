var KEY=["השלם","החלק","השבר","האחוז","שכיחות יחסית","סך הכול","ממוצע","סכום"];
/* ---- טבלה אחת: שלם, חלק, שבר · מורה על הלוח · ערכה: רוני מודן (15.12.2026) ---- */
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
const COLS=null;
const STEPS = [
TS({g:"★ סופרים ומוצאים",nm:"★ השכיח מתוך נתונים",title:"מידות נעליים",key:"השכיח: הנתון שמופיע הכי הרבה",
 q:["מידות הנעליים של 9 תלמידים:","מה השכיח?"],
 ex(t,sh){ lineup(t,145,[38,40,38,39,38,40,41,38,39],.8,{w:50}); ftab(t,196,[[38,4],[39,2],[40,2],[41,1]],sh(2.6),{hi:[0],hit:sh(6)}); },
 calc:[{t:6.6,p:[{s:"השכיח ="},{s:"38",c:OK}]}],y0:362,
 rule:[8.6,"מוקש: השכיח הוא 38, לא 4",1],
 card:[[.8,["כותבים","את הנתונים"],["9 תלמידים"]],[2.6,["סופרים כל","מידה בטבלה"],["כך רואים","מה חוזר"]],[6,["38 מופיע","4 פעמים"],["הכי הרבה"]],[8.6,["השכיח = 38"],["4 הוא מספר","הפעמים, לא הנתון"]]]}),
TS({g:"★★ מתוך טבלה",nm:"★★ השכיח מתוך טבלה",title:"כמה ילדים במשפחה",key:"השכיח הוא הנתון, לא המספר בעמודת הפעמים",
 q:["בסקר שאלו 20 משפחות כמה ילדים יש להן.","מה השכיח?"],
 ex(t,sh){ ftab(t,160,[[1,5],[2,9],[3,4],[4,2]],1,{h1:"מספר ילדים",h2:"כמה משפחות",hi:[1],hit:sh(4.4)}); },
 calc:[{t:5.4,p:[{s:"השכיח ="},{s:"2",c:OK}]}],y0:345,
 rule:[7.6,"מוקש: השכיח הוא 2 ילדים, לא 9",1],
 card:[[1,["קוראים","את הטבלה"],["מישהו כבר","ספר בשבילנו"]],[4.4,["הכי הרבה","משפחות: 9"],["הן בשורה","של 2 ילדים"]],[5.4,["השכיח = 2"],["כי הכי הרבה","משפחות","עם 2 ילדים"]]]}),
TS({g:"★★★ שני שכיחים",nm:"★★★ שני שכיחים",title:"ציונים במבחן",key:"יכולים להיות שני שכיחים",
 q:["ציונים: 7, 8, 8, 9, 9, 10. מה השכיח?","ומה אם מוסיפים עוד ציון 9?"],
 ex(t,sh){ lineup(t,160,[7,8,8,9,9,10],.8,{hi:[1,2,3,4],hit:sh(3)}); lineup(t,262,[7,8,8,9,9,9,10],sh(6),{lab:"מוסיפים 9:",hi:[3,4,5],hit:sh(7.6)}); },
 calc:[{t:3.6,p:[{s:"שני שכיחים: 8 ו־9"}],fs:26},{t:8.2,p:[{s:"השכיח ="},{s:"9",c:OK}]}],y0:212,dy:118,
 rule:[10,"שניים חוזרים הכי הרבה, באותה כמות? שני שכיחים"],
 card:[[.8,["סופרים"],["8 פעמיים","9 פעמיים"]],[3.6,["אין מנצח","אחד"],["יש שני","שכיחים"]],[6,["מוסיפים 9"],["עכשיו 9","שלוש פעמים"]],[8.2,["השכיח = 9"],["הוא חוזר","הכי הרבה"]]]}),
TS({pr:1,g:"✍ נסו לבד",nm:"✍ נסו לבד 1",title:"השכיח של 6 נתונים",key:"סופרים כל נתון",
 q:["נסו לבד. מה השכיח?"],qm:"5, 2, 5, 6, 2, 5",
 ex(t,sh){ ftab(t,210,[[2,2],[5,3],[6,1]],sh(.4),{hi:[1],hit:sh(2.2)}); },
 calc:[{t:2.6,p:[{s:"השכיח ="},{s:"5",c:OK}]}],y0:362,rule:[4,"השכיח 5, והוא מופיע 3 פעמים"],
 card:[[.4,["סופרים"],["5 מופיע הכי","הרבה"]]]}),
TS({pr:1,g:"✍ נסו לבד",nm:"✍ נסו לבד 2",title:"איך מגיעים לבית הספר",key:"השכיח יכול להיות מילה",
 q:["נסו לבד. מה השכיח של דרך ההגעה?"],
 ex(t,sh){ ftab(t,140,[["אוטובוס",12],["ברגל",15],["אופניים",8]],.8,{h1:"איך מגיעים",h2:"כמה תלמידים",hi:[1],hit:sh(2.2)}); },
 calc:[{t:2.6,p:[{s:"השכיח: ברגל",c:OK}]}],y0:330,rule:[4,"השכיח הוא ברגל, לא 15",1],
 card:[[.8,["15 הכי הרבה"],["השכיח: ברגל"]]]}),
TS({pr:1,g:"✍ נסו לבד",nm:"✍ נסו לבד 3",title:"שני שכיחים",key:"יכולים להיות שני שכיחים",
 q:["נסו לבד. מה השכיח?"],qm:"4, 6, 6, 4, 7",
 ex(t,sh){ ftab(t,210,[[4,2],[6,2],[7,1]],sh(.4),{hi:[0,1],hit:sh(2.2)}); },
 calc:[{t:2.6,p:[{s:"שני שכיחים: 4 ו־6",c:OK}],fs:26}],y0:362,rule:[4,"4 ו־6 מופיעים פעמיים: שני שכיחים"],
 card:[[.4,["סופרים"],["שניהם","פעמיים"]]]}),
SUM({title:"איך מוצאים שכיח?",key:"סופרים, והנתון שחוזר הכי הרבה",check:"השכיח הוא הנתון, לא מספר הפעמים",sx:150,sf:23,
 rows:[["סופרים","כמה פעמים כל נתון",[{s:"38: 4 פעמים"}]],["השכיח","הנתון שחוזר הכי הרבה",[{s:"38"}]],["מוקש!","לא לכתוב את מספר הפעמים",[{s:"לא 4"}],1]],
 card:[[1,["סופרים","בטבלה"],["השכיח יכול להיות","מילה, ואפשר","גם שני שכיחים"]]]}),
];

function wrapMath(h){ return String(h).split(/(<[^>]+>)/).map(p=>p.startsWith("<")?p:p.replace(/[+\-−]?[0-9a-zA-Z²³√□(][0-9a-zA-Z²³√□?\s+\-−·:=(),✓%/.]*[0-9a-zA-Z²³□?)✓%]/g,m=>/[+\-−·:=]|\(.*,/.test(m)?'<bdi dir="ltr">'+m+'</bdi>':m)).join(""); }
STEPS.forEach(s=>{ s.cap=s.cap.map(([a,b])=>[a,wrapMath(b)]); s.keyH=wrapMath(s.key); });
