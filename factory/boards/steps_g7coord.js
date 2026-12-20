var KEY=["קודם x","אחר כך y","ימינה","למעלה","רביע","על הציר"];
/* ---- כיתה ז׳ · מערכת צירים: קוראים ומסמנים נקודות · מתנגן לבד · ערכה: רוני מודן (20.12.2026) ---- */
const U=32, CX=340, CY=250;
const PX=x=>CX+x*U, PY=y=>CY-y*U;
const NUM=v=>v<0?"−"+(-v):String(v);
function CG(t,t0){ if(t<t0) return; const o=pop(t,t0);
  for(let x=-5;x<=5;x++) el("line",{x1:PX(x),y1:PY(4),x2:PX(x),y2:PY(-4),stroke:"var(--grid)","stroke-width":1.2,opacity:o});
  for(let y=-4;y<=4;y++) el("line",{x1:PX(-5),y1:PY(y),x2:PX(5),y2:PY(y),stroke:"var(--grid)","stroke-width":1.2,opacity:o});
  el("line",{x1:PX(-5)-10,y1:CY,x2:PX(5)+16,y2:CY,stroke:INK,"stroke-width":3,opacity:o});
  el("line",{x1:CX,y1:PY(-4)+10,x2:CX,y2:PY(4)-16,stroke:INK,"stroke-width":3,opacity:o});
  el("path",{d:`M${PX(5)+24},${CY} l-12,-7 v14 z`,fill:INK,opacity:o}); el("path",{d:`M${CX},${PY(4)-24} l-7,12 h14 z`,fill:INK,opacity:o});
  M(PX(5)+20,CY+30,[["x",XC]],24,{opacity:o,"font-weight":800}); M(CX+22,PY(4)-12,[["y",OK]],24,{opacity:o,"font-weight":800});
  for(let x=-5;x<=5;x++) if(x) M(PX(x),CY+22,[[NUM(x),MU]],15,{opacity:o});
  for(let y=-4;y<=4;y++) if(y) M(CX-16,PY(y)+5,[[NUM(y),MU]],15,{opacity:o});
  M(CX-12,CY+20,[["0",INK]],15,{opacity:o}); }
/* הליכה מהראשית: קודם x (ימינה/שמאלה), אחר כך y (למעלה/למטה) */
function WALK(t,t0,x,y,lab,col){ if(t<t0) return; col=col||OPC;
  const u1=E(t,t0,t0+1.2), xa=PX(0), xb=PX(x*u1);
  el("line",{x1:xa,y1:CY,x2:xb,y2:CY,stroke:XC,"stroke-width":7,"stroke-linecap":"round",opacity:.9});
  if(u1>=1&&x) HC((xa+PX(x))/2,CY-14,x>0?"ימינה "+Math.abs(x):"שמאלה "+Math.abs(x),{"font-size":19,"font-weight":800,fill:XC,opacity:pop(t,t0+1.2)});
  if(t<t0+1.6) return; const u2=E(t,t0+1.6,t0+2.8), yb=PY(y*u2);
  el("line",{x1:PX(x),y1:CY,x2:PX(x),y2:yb,stroke:OK,"stroke-width":7,"stroke-linecap":"round",opacity:.9});
  if(u2>=1&&y) HC(PX(x)+(x>=0?52:-52),(CY+PY(y))/2+6,y>0?"למעלה "+Math.abs(y):"למטה "+Math.abs(y),{"font-size":19,"font-weight":800,fill:OK,opacity:pop(t,t0+2.8)});
  if(t<t0+3) return; const o=pop(t,t0+3); el("circle",{cx:PX(x),cy:PY(y),r:9,fill:col,opacity:o});
  if(lab) M(PX(x)+(x>=0?40:-40),PY(y)+(y>=0?-12:26),[[lab,col]],22,{opacity:o,"font-weight":800}); }
function PT(t,t0,x,y,lab,col){ if(t<t0) return; const o=pop(t,t0); el("circle",{cx:PX(x),cy:PY(y),r:9,fill:col||OPC,opacity:o});
  if(lab) M(PX(x)+(x>=0?26:-26),PY(y)-14,[[lab,col||OPC]],22,{opacity:o,"font-weight":800}); }
function QUAD(t,t0){ if(t<t0) return; const o=pop(t,t0);
  [["I",3.8,3.55],["II",-3.8,3.55],["III",-3.8,-3.45],["IV",4.1,-3.45]].forEach(q=>{ HC(PX(q[1]),PY(q[2])+8,"רביע "+q[0],{"font-size":18,"font-weight":700,fill:MU,opacity:o*.9}); }); }

const HOW={g:"★ איך עושים",nm:"★ איך קוראים נקודה? לאט",title:"★ איך מגיעים לנקודה במערכת צירים?",key:"(x, y): קודם x ימינה או שמאלה, אחר כך y למעלה או למטה",dur:20,
 cap:[[0,"כל נקודה כתובה כזוג: (x, y)."],[2,"מתחילים בראשית, בנקודה (0, 0)."],[4,"קודם x: הולכים 3 ימינה."],[6.4,"אחר כך y: עולים 2 למעלה."],[9.5,"הגענו לנקודה A(3, 2)."],[13,"זוכרים: קודם x, אחר כך y."]],note:"",
 draw(t){ BOX(t,0,"קודם ימינה או שמאלה, אחר כך למעלה או למטה"); CG(t,.8); PT(t,2,0,0,"",INK);
   WALK(t,4,3,2,"A(3, 2)",OPC);
   ruleB(t,13,"המספר הראשון: ימינה או שמאלה · השני: למעלה או למטה");
   card(t,[[2,["התחלנו","בראשית"],["משם יוצאים","לכל נקודה"]],[4,["הלכנו 3 ימינה"],["המספר הראשון","הוא x"]],[6.4,["עלינו 2 למעלה"],["המספר השני","הוא y"]],[9.5,["סימנו את","הנקודה A"],["(3, 2)"]]]); }};

const S1=TS({g:"★ קוראים נקודה",nm:"★ שאלה 1: מה השיעורים של B?",title:"שאלה 1 ★: מה השיעורים של B?",key:"B(−4, 1)",
 q:["קוראים: כמה ימינה או שמאלה? כמה למעלה או למטה?"],
 ex(t){ CG(t,.2); PT(t,.6,-4,1,"B",OPC); if(t>=1.4) WALK(t,1.4,-4,1,"",OPC); },
 calc:[{t:5,p:[{s:"B(−4, 1)",c:OPC}],x:105,y:150,fs:30}],
 rule:[7.6,"מוקש: להפוך את הסדר. קודם x, אחר כך y",1],
 card:[[1.4,["הלכנו 4 שמאלה"],["שמאלה מהראשית:","x שלילי"]],[3,["עלינו 1 למעלה"],["למעלה:","y חיובי"]],[5,["כתבנו","(−4, 1)"],["קודם ימינה או שמאלה,","אחר כך למעלה"]]]});

const S2=TS({g:"★★ מסמנים ורביע",nm:"★★ שאלה 2: מסמנים את C ומוצאים רביע",title:"שאלה 2 ★★: באיזה רביע הנקודה C?",key:"C(2, −3) ברביע הרביעי",
 q:["מסמנים את הנקודה C, ובודקים באיזה רביע:"],
 ex(t){ CG(t,.2); QUAD(t,.6); WALK(t,1.2,2,-3,"",OPC); if(t>=4.2) M(PX(2)-28,PY(-3)+8,[["C",OPC]],22,{opacity:pop(t,4.2),"font-weight":800}); if(t>=5) wline(t,5,HC(105,150,"רביע IV",{"font-size":26,"font-weight":800,fill:OK}),true); },
 end:6,rule:[7.4,"מוקש: ללכת קודם למעלה. קודם ימינה, אחר כך למטה",1],
 card:[[1.2,["הלכנו 2 ימינה"],["המספר הראשון","חיובי"]],[2.8,["ירדנו 3 למטה"],["המספר השני","שלילי"]],[5,["הנקודה C","ברביע IV"],["ימינה ולמטה:","רביע IV"]]]});

const S3=TS({g:"★★★ נקודה על ציר",nm:"★★★ שאלה 3: איפה נמצאת D?",title:"שאלה 3 ★★★: איפה נמצאת הנקודה D?",key:"המספר הראשון 0, לכן הנקודה על ציר y",
 q:["המספר הראשון 0: לא זזים ימינה ולא שמאלה"],
 ex(t){ CG(t,.2); WALK(t,1,0,-2,"D",OPC); if(t>=4.6) el("line",{x1:CX,y1:PY(4),x2:CX,y2:PY(-4),stroke:OK,"stroke-width":6,opacity:.35*pop(t,4.6)}); if(t>=5) wline(t,5,HC(105,150,"על ציר y",{"font-size":26,"font-weight":800,fill:OK}),true); },
 end:6,rule:[7.6,"מוקש: לזוז הצידה. המספר הראשון אפס: לא זזים!",1],
 card:[[1,["המספר הראשון 0","לא זזנו הצידה"],["נשארנו","על הקו האנכי"]],[2.6,["ירדנו 2 למטה"],["המספר השני","שלילי"]],[5,["הנקודה D","על ציר y"],["לא זזנו הצידה,","נשארנו על ציר y"]]]});

const END=SUM({title:"מערכת צירים: מה זוכרים?",key:"קודם x, אחר כך y",check:"קודם ימינה או שמאלה, אחר כך למעלה או למטה",
 rows:[["קוראים","קודם ימינה או שמאלה",[{s:"B(−4, 1)"}]],["רביע","ימינה ולמטה: רביע IV",[{s:"C(2, −3)"}]],["על ציר","מספר ראשון 0: על ציר y",[{s:"D(0, −2)"}]]],
 card:[[1,["סיכמנו","3 כללים"],["תמיד מתחילים","מהראשית"]]]});

const STEPS=[HOW,S1,S2,S3,END]; G7FIN();
STEPS.splice(0,STEPS.length,HOW,
 withQ(S1,{n:1,st:"★ קוראים נקודה",q:["מה השיעורים של הנקודה B?","(?, ?)"],ask:"שני מספרים: x ואחר כך y",kw:"קודם x",why:"המספר הראשון בזוג הוא תמיד x"}),
 withQ(S2,{n:2,st:"★★ מסמנים ורביע",q:["מסמנים את הנקודה","C(2, −3)","באיזה רביע היא?"],ask:"לסמן את הנקודה ולמצוא את הרביע",kw:"רביע",why:"הסימנים של x ושל y קובעים את הרביע"}),
 withQ(S3,{n:3,st:"★★★ נקודה על ציר",q:["איפה נמצאת הנקודה","D(0, −2)"],ask:"באיזה מקום במערכת הצירים",kw:"על הציר",why:"המספר הראשון 0: לא זזים הצידה"}),
 END);
