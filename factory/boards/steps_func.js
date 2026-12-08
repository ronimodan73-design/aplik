INTENT_COL=true; X_LEFT=true;
/* ---- מה זו פונקציה? סיפור המונית: קדימה ואחורה (בסיס למשוואות, נקודה על ישר, חיתוך) ---- */
function mine(t,t0,wrong,why){ t0+=XSH; if(t<t0) return; const o=pop(t,t0); (window.__say=window.__say||[]).push("שימו לב, מוקש. "+wrong+" זו טעות. "+why);
  el("rect",{x:0,y:40,width:650,height:460,fill:"var(--panel)",opacity:.88*o});
  el("rect",{x:40,y:374,width:600,height:96,rx:14,fill:"rgba(217,59,48,.05)",stroke:"var(--bad)","stroke-width":2,"stroke-dasharray":"10 6",opacity:o});
  HR(620,406,"⚠ המוקש:",{"font-size":22,"font-weight":700,fill:"var(--bad)",opacity:o});
  const w=M(330,406,[[wrong,"var(--bad)"]],26,{opacity:o}); if(t>t0+.8){ const b=w.getBBox(); el("line",{x1:b.x,y1:b.y+b.height/2,x2:b.x+b.width*E(t,t0+.8,t0+1.4),y2:b.y+b.height/2,stroke:"var(--bad)","stroke-width":3}); }
  HC(340,450,why,{"font-size":21,opacity:pop(t,t0+1)}); }
function check(t,t0,parts,y){ t0+=XSH; if(t<t0) return; const o=pop(t,t0); y=Math.max(y||344,SOLVE_BOTTOM+48);
  HR(620,y,"בדיקה:",{"font-size":22,"font-weight":700,fill:OK,opacity:o}); M(330,y,parts,30,{opacity:o}); }
/* כרטיס "מה עשינו? / למה?" לשלבים שאינם משוואה. cards=[[t0,[ex...],[why...]],...] */
function card(t,cards){ let c=null; cards.forEach(k=>{ if(t>=k[0]) c=k; });
  el("rect",{x:660,y:50,width:280,height:400,rx:18,fill:"var(--soft)"});
  HC(800,88,"מה עשינו?",{"font-size":25,"font-weight":700,fill:XC});
  el("line",{x1:690,y1:258,x2:910,y2:258,stroke:"var(--grid)","stroke-width":2});
  HC(800,296,"למה?",{"font-size":25,"font-weight":700,fill:OK});
  if(!c) return; (window.__say=window.__say||[]).push(c[1].concat(c[2]).join(". "));
  let tt=c[0]+.3; [...c[1].map((l,k)=>[l,132+k*38,22,k===0?700:400]),...c[2].map((l,k)=>[l,340+k*38,21,400])].forEach(([l,y,fs,fw])=>{ const u=seg(t,tt,tt+.4); tt+=.45; if(u<=0) return;
    const rtl=/[א-ת]/.test(l), e=wr(HC(800,y,l,{"font-size":fs,"font-weight":fw}),u,rtl); chalk(e,u,rtl); }); }
/* המכונה: נכנס -> [מכונה] -> יוצא. dir=1 קדימה, dir=-1 אחורה */
function machine(t,t0,inp,out,rule,dir){ const o=pop(t,t0);
  el("rect",{x:230,y:150,width:220,height:120,rx:22,fill:"rgba(199,122,0,.10)",stroke:XC,"stroke-width":4,opacity:o});
  HC(340,195,"🚕 המונית",{"font-size":24,"font-weight":700,opacity:o}); M(340,240,[[rule,INK]],28,{opacity:o});
  HC(560,130,"נכנס: ק״מ",{"font-size":20,fill:MU,opacity:o}); HC(120,130,"יוצא: ₪",{"font-size":20,fill:MU,opacity:o});
  const a1=E(t,t0+.8,t0+1.6), a2=E(t,t0+2.2,t0+3);
  if(dir>0){ el("line",{x1:620,y1:210,x2:620-(160*a1),y2:210,stroke:XC,"stroke-width":5,"marker-end":""}); if(t>t0+.8) M(580,222,[[inp,XC]],46,{opacity:pop(t,t0+.8)});
             el("line",{x1:225,y1:210,x2:225-(160*a2),y2:210,stroke:OK,"stroke-width":5}); if(t>t0+2.2) M(110,222,[[out,OK]],46,{opacity:pop(t,t0+2.2)}); }
  else { M(110,222,[[out,OK]],46,{opacity:pop(t,t0+.4)}); el("line",{x1:60,y1:258,x2:60+(165*a1),y2:258,stroke:OPC,"stroke-width":4,"stroke-dasharray":"8 6"});
         HC(140,290,"↩ חוזרים אחורה",{"font-size":20,fill:OPC,opacity:pop(t,t0+.8)});
         if(t>t0+2.2) M(580,222,[[inp,XC]],46,{opacity:pop(t,t0+2.2)}); } }
/* רשת קטנה לגרף: 0..5 */
const GX=90, GY=440, GS=62;
function grid(t,o){ for(let i=0;i<=5;i++){ el("line",{x1:GX+i*GS,y1:GY,x2:GX+i*GS,y2:GY-5*GS,stroke:"var(--grid)","stroke-width":1.5,opacity:o}); el("line",{x1:GX,y1:GY-i*GS,x2:GX+5*GS,y2:GY-i*GS,stroke:"var(--grid)","stroke-width":1.5,opacity:o});
    tx(GX+i*GS,GY+24,String(i),{"text-anchor":"middle","font-size":18,fill:"#2E8B57",opacity:o}); if(i) tx(GX-14,GY-i*GS+6,String(i),{"text-anchor":"end","font-size":18,fill:"#D9822B",opacity:o}); }
  el("line",{x1:GX,y1:GY,x2:GX+5*GS+20,y2:GY,stroke:"#2E8B57","stroke-width":3,opacity:o}); el("line",{x1:GX,y1:GY,x2:GX,y2:GY-5*GS-20,stroke:"#D9822B","stroke-width":3,opacity:o});
  tx(GX+5*GS+30,GY+6,"x",{"font-size":20,fill:"#2E8B57",opacity:o}); tx(GX,GY-5*GS-28,"y",{"text-anchor":"middle","font-size":20,fill:"#D9822B",opacity:o}); }
function P(x,y){ return [GX+x*GS,GY-y*GS]; }

const STEPS = [
{g:"הרעיון", nm:"מה זו פונקציה?", title:"מה זו פונקציה? מכונה: מכניסים מספר — יוצא מספר", key:"נסיעה של x ק״מ עולה 2x + 1 שקלים", dur:14,
 cap:[[0,"מונית: <b>שקל אחד</b> על הכניסה, ועוד <b>2 ₪ לכל ק״מ</b>."],[3,"<b>נכנס</b> מספר הק״מ (x). <b>יוצא</b> המחיר."],[7,"זו פונקציה: לכל מספר שנכנס יוצא מספר אחד. כותבים <b>f(x) = 2x + 1</b>."]],
 note:"",
 draw(t){ machine(t,0,"x","f(x)","2x + 1",1);
   if(t>7){ M(340,350,[["f(x) = 2x + 1",INK]],40,{opacity:pop(t,7)}); HC(340,400,"x = מה שנכנס   ·   f(x) = מה שיוצא",{"font-size":22,opacity:pop(t,8)}); }
   card(t,[[0,["מונית: 1 ₪ כניסה","ועוד 2 ₪ לכל ק״מ"],["כל נסיעה","מקבלת מחיר אחד"]],[7,["כתבנו את הכלל","f(x) = 2x + 1"],["x — מה שנכנס","f(x) — מה שיוצא"]]]); }},

{g:"★ קלה", nm:"★ קדימה: f(3)", title:"★ קדימה: נסענו 3 ק״מ. כמה שילמנו? — מצאו את f(3)", key:"f(3) = 2 · 3 + 1 = 7", dur:13,
 cap:[[0,"<b>מה נתון?</b> מה שנכנס: 3 ק״מ. <b>מה רוצים?</b> מה שיוצא."],[2.5,"מציבים 3 במקום x: 2 · 3 + 1 = <b>7</b>."],[6,"<b>f(3) = 7</b> פירושו: נסיעה של 3 ק״מ עולה 7 ₪."],[9,"<em>המוקש:</em> לכתוב אחר כך f(7). <b>7 הוא המחיר — לא נסיעה חדשה!</b>"]],
 note:"",
 draw(t){ machine(t,0,"3","7","2x + 1",1);
   if(t>2.5) M(340,340,[["f(3) = 2 · 3 + 1 = ",INK],["7",OK]],38,{opacity:pop(t,2.5)});
   card(t,[[0,["נתון מה שנכנס: 3","מחפשים מה שיוצא"],["זה כיוון קדימה:","מכניסים ומחשבים"]],[2.5,["הצבנו 3 במקום x","2 · 3 + 1 = 7"],["f(3) = 7:","3 ק״מ עולים 7 ₪"]]]);
   mine(t,9,"f(3) = 7  ⇐  f(7)","7 הוא מה שיצא. לא מכניסים אותו שוב"); }},

{g:"★ קלה", nm:"★ אחורה: f(x) = 9", title:"★ אחורה: שילמנו 9 ₪. כמה ק״מ נסענו? — פתרו f(x) = 9", key:"2x + 1 = 9 ⇐ x = 4", dur:22,
 cap:[[0,"<b>מה נתון?</b> מה שיצא: 9 ₪. <b>מה רוצים?</b> מה שנכנס. זה <b>אחורה</b>!"],[4,"כותבים: 2x + 1 = 9. כלומר: <b>איזה x נותן 9?</b>"],[6,"הפעולה האחרונה של המונית הייתה <b>+1</b>. חוזרים: מורידים 1."],[10,"אחר כך הייתה <b>כפל ב־2</b>. חוזרים: מחלקים ב־2. <b>x = 4</b>."],[16,"<b>בדיקה:</b> מכניסים 4 למונית: 2 · 4 + 1 = 9 ✓"],[18.5,"<em>המוקש:</em> להכניס את 9 למונית ⇐ 2 · 9 + 1 = 19 ✗"]],
 note:"",
 draw(t){ if(t<4){ machine(t,0,"?","9","2x + 1",-1); card(t,[[0,["נתון מה שיצא: 9 ₪","מחפשים מה שנכנס"],["זה כיוון אחורה:","מהתוצאה להתחלה"]]]); return; }
   goal(t-4,"x"); solve(t,[{L:[["2x",XC],[" + 1",OPC]],R:[["9",INK]],t:4,ring:["L",1],under:true,op:"−1",opt:6,ex:["מורידים 1","משני האגפים"],why:["הפעולה האחרונה הייתה +1","חוזרים בהפוך: −1"]},
                   {L:[["2",OPC],["x",XC]],R:[["8",INK]],t:8.6,op:":2",opt:9.3,ex:["מחלקים ב־2","את שני האגפים"],why:["לפני זה היה כפל ב־2","חוזרים בהפוך: חילוק"]},
                   {div:{num:[["2",OPC],["x",XC]],den:"2",rn:"8",cut:0},t:10.4,ex:["מחלקים ב־2","מצמצמים"],why:["לפני זה היה כפל ב־2","חוזרים בהפוך: חילוק"]},
                   {L:[["x",XC]],R:[["4",OK]],t:13.5,fin:true,ex:["x = 4"],why:["נסענו 4 ק״מ"]}],{fs:34,dy:62,y0:112});
   check(t,16,[["2 · 4 + 1 = 9 ✓",OK]]); mine(t,18.5,"2 · 9 + 1 = 19","9 הוא מה שיצא — הולכים אחורה, לא קדימה"); }},

{g:"★★ בינונית", nm:"★★ נקודה על הישר?", title:"★★ האם הנקודות (2,5) ו־(3,6) נמצאות על הגרף של y = 2x + 1?", key:"(2,5): 2·2+1 = 5 ✓ · (3,6): 2·3+1 = 7 ≠ 6", dur:18,
 cap:[[0,"נקודה היא <b>זוג</b>: (מה שנכנס, מה שיצא). (2,5) אומרת: 2 ק״מ עולים 5 ₪."],[3,"בודקים: מכניסים 2 למונית — יוצא 2 · 2 + 1 = 5 ✓. <b>על הגרף</b>."],[8,"(3,6): מכניסים 3 — יוצא 7, לא 6. <b>לא על הגרף</b>."],[13,"<em>המוקש:</em> להציב רק את x ולשכוח לבדוק את y."]],
 note:"",
 draw(t){ grid(t,pop(t,0)); const [x0,y0]=P(0,1),[x1,y1]=P(2,5); el("line",{x1:x0,y1:y0,x2:x0+(x1-x0)*E(t,.5,2),y2:y0+(y1-y0)*E(t,.5,2),stroke:XC,"stroke-width":4});
   if(t>3){ const [a,b]=P(2,5); el("circle",{cx:a,cy:b,r:9,fill:OK,opacity:pop(t,3)}); tx(a+14,b+6,"(2,5)",{"font-size":22,"font-weight":700,fill:OK,direction:"ltr",opacity:pop(t,3)}); M(530,150,[["2 · 2 + 1 = 5 ✓",OK]],30,{opacity:pop(t,3.5)}); }
   if(t>8){ const [c,d]=P(3,5); el("circle",{cx:c,cy:d-GS,r:9,fill:OPC,opacity:pop(t,8)}); tx(c+14,d-GS+6,"(3,6)",{"font-size":22,"font-weight":700,fill:OPC,direction:"ltr",opacity:pop(t,8)}); M(530,230,[["2 · 3 + 1 = 7 ≠ 6",OPC]],30,{opacity:pop(t,8.5)}); }
   card(t,[[0,["נקודה = זוג","(נכנס, יצא)"],["(2,5): 2 ק״מ","עולים 5 ₪"]],[3,["הצבנו x = 2","יצא 5 — כמו y"],["מה שיצא שווה ל־y,","לכן הנקודה על הגרף"]],[8,["הצבנו x = 3","יצא 7, לא 6"],["7 ≠ 6,","לכן הנקודה לא על הגרף"]]]);
   mine(t,13,"הצבתי x = 3 ⇐ סיימתי","בודקים תמיד: האם מה שיצא שווה ל־y?"); }},

{g:"★★ בינונית", nm:"★★ מתי המחיר שווה?", title:"★★ מונית א׳: y = x. מונית ב׳: מחיר קבוע y = 2. מתי הן עולות אותו דבר?", key:"x = 2 ⇐ נקודת המפגש (2,2)", dur:18,
 cap:[[0,"מונית א׳: <b>1 ₪ לכל ק״מ</b> (y = x). מונית ב׳: <b>2 ₪ תמיד</b> (y = 2)."],[3,"נקודת מפגש = <b>אותו x ואותו y</b> בשתי המוניות."],[6,"שואלים: מתי x = 2? <b>ב־2 ק״מ</b>. המחיר: 2 ₪. הנקודה <b>(2,2)</b>."],[11,"<b>בדיקה:</b> מונית א׳: y = 2 ✓. מונית ב׳: y = 2 ✓."],[14,"<em>המוקש:</em> לחשב נקודת אמצע. <b>מפגש ≠ אמצע!</b>"]],
 note:"",
 draw(t){ grid(t,pop(t,0)); const A=P(0,0),B=P(5,5),C=P(0,2),D=P(5,2);
   el("line",{x1:A[0],y1:A[1],x2:A[0]+(B[0]-A[0])*E(t,.5,2),y2:A[1]+(B[1]-A[1])*E(t,.5,2),stroke:XC,"stroke-width":4}); if(t>1.5) tx(B[0]-30,B[1]-10,"y = x",{"font-size":22,"font-weight":700,fill:XC,direction:"ltr"});
   el("line",{x1:C[0],y1:C[1],x2:C[0]+(D[0]-C[0])*E(t,1.5,3),y2:C[1],stroke:"var(--opt)","stroke-width":4}); if(t>3) tx(D[0]-50,D[1]-12,"y = 2",{"font-size":22,"font-weight":700,fill:"var(--opt)",direction:"ltr"});
   if(t>6){ const [a,b]=P(2,2); el("circle",{cx:a,cy:b,r:11,fill:OK,opacity:pop(t,6)}); tx(a+14,b+28,"(2,2)",{"font-size":24,"font-weight":700,fill:OK,direction:"ltr",opacity:pop(t,6)}); }
   if(t>11){ M(540,160,[["y = x  ⇐  2 = 2 ✓",OK]],28,{opacity:pop(t,11)}); M(540,215,[["y = 2  ⇐  2 = 2 ✓",OK]],28,{opacity:pop(t,11.5)}); }
   card(t,[[0,["שתי מוניות,","שני כללים"],["כל ישר הוא","כלל של מונית אחרת"]],[3,["מחפשים נקודה","ששייכת לשני הישרים"],["מפגש = אותו x","ואותו y בשניהם"]],[6,["x = 2 ⇐ y = 2","הנקודה (2,2)"],["ב־2 ק״מ שתי","המוניות עולות 2 ₪"]],[11,["הצבנו בשני הכללים"],["נכונה בשניהם,","לכן זו נקודת המפגש"]]]);
   mine(t,14,"מפגש = נקודת אמצע","מפגש: הנקודה שנמצאת על שני הישרים"); }},

{g:"★★★ קשה", nm:"★★★ אחורה עם חזקה", title:"★★★ f(x) = −2x³. עבור איזה x מתקיים f(x) = 2?", key:"−2x³ = 2 ⇐ x³ = −1 ⇐ x = −1", dur:22,
 cap:[[0,"אותו רעיון בלי מונית: נתון <b>מה שיצא (2)</b>. מחפשים <b>מה שנכנס</b>. זה <b>אחורה</b>."],[2,"הפעולה האחרונה: <b>כפל ב־(−2)</b>. חוזרים: מחלקים ב־(−2)."],[7,"x³ = −1. שואלים: <b>איזה מספר, כפול עצמו 3 פעמים, נותן −1?</b>"],[10,"(−1) · (−1) · (−1) = −1. לכן <b>x = −1</b>."],[14,"<b>בדיקה:</b> −2 · (−1)³ = −2 · (−1) = 2 ✓"],[17,"<em>המוקש:</em> \"אין שורש למספר שלילי\". <b>בחזקה 3 — יש!</b>"]],
 note:"",
 draw(t){ goal(t,"x"); solve(t,[{L:[["−2",OPC],["x³",XC]],R:[["2",INK]],t:.6,op:":(−2)",opt:1.8,ex:["מחלקים ב־(−2)","את שני האגפים"],why:["הפעולה האחרונה","הייתה כפל ב־(−2)"]},
                   {div:{num:[["−2",OPC],["x³",XC]],den:"−2",rn:"2",cut:0},t:3.4,ex:["מחלקים ב־(−2)","מצמצמים"],why:["הפעולה האחרונה","הייתה כפל ב־(−2)"]},
                   {L:[["x³",XC]],R:[["−1",INK]],t:7,ex:["איזה מספר בחזקה 3","נותן −1?"],why:["(−1)·(−1)·(−1) = −1","מינוס כפול מינוס כפול מינוס = מינוס"]},
                   {L:[["x",XC]],R:[["−1",OK]],t:10.5,fin:true,ex:["x = −1"],why:["חזרנו אחורה","עד מה שנכנס"]}],{fs:32,dy:60,y0:105});
   check(t,14,[["−2 · (−1)³ = 2 ✓",OK]]); mine(t,17,"x³ = −1 ⇐ אין פתרון","בחזקה אי־זוגית יש שורש גם למספר שלילי"); }}
];
function ERRC(){ return "var(--bad)"; }
function wrapMath(h){ return String(h).split(/(<[^>]+>)/).map(p=>p.startsWith("<")?p:p.replace(/[+\-−]?[0-9xyma-zA-Z²³₁₂½¼(][0-9xyma-zA-Z²³₁₂½¼\s+\-−·:=(),✓≠/.]*[0-9xyma-zA-Z²³₁₂½¼)✓]/g,m=>/[+\-−·:=]|\(.*,/.test(m)?'<bdi dir="ltr">'+m+'</bdi>':m)).join(""); }
STEPS.forEach(s=>{ s.cap=s.cap.map(([a,b])=>[a,wrapMath(b)]); s.keyH=wrapMath(s.key); });
