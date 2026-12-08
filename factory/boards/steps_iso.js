INTENT_COL=true; X_LEFT=true;
/* ---- משולש שווה שוקיים: הקיפול שמוכיח שזוויות הבסיס שוות ---- */
const LEG="#E8590C", BAS="var(--opt)", ANG="var(--good)";
function mine(t,t0,wrong,why){ t0+=XSH; if(t<t0) return; const o=pop(t,t0); (window.__say=window.__say||[]).push("שימו לב, מוקש. "+wrong+" זו טעות. "+why);
  el("rect",{x:0,y:40,width:650,height:460,fill:"var(--panel)",opacity:.88*o});
  el("rect",{x:40,y:374,width:600,height:96,rx:14,fill:"rgba(217,59,48,.05)",stroke:"var(--bad)","stroke-width":2,"stroke-dasharray":"10 6",opacity:o});
  HR(620,406,"⚠ המוקש:",{"font-size":22,"font-weight":700,fill:"var(--bad)",opacity:o});
  const w=M(330,406,[[wrong,"var(--bad)"]],26,{opacity:o}); if(t>t0+.8){ const b=w.getBBox(); el("line",{x1:b.x,y1:b.y+b.height/2,x2:b.x+b.width*E(t,t0+.8,t0+1.4),y2:b.y+b.height/2,stroke:"var(--bad)","stroke-width":3}); }
  HC(340,450,why,{"font-size":21,opacity:pop(t,t0+1)}); }
const C34={fs:34,dy:60,y0:108};
/* קשת זווית בקודקוד P בין הכיוונים אל Q ואל R */
function angArc(P,Q,R,r,col,o,g){ const a1=Math.atan2(Q[1]-P[1],Q[0]-P[0]), a2=Math.atan2(R[1]-P[1],R[0]-P[0]);
  const p1=[P[0]+r*Math.cos(a1),P[1]+r*Math.sin(a1)], p2=[P[0]+r*Math.cos(a2),P[1]+r*Math.sin(a2)];
  let d=a2-a1; while(d<=-Math.PI) d+=2*Math.PI; while(d>Math.PI) d-=2*Math.PI;
  return el("path",{d:`M${P[0]},${P[1]} L${p1} A${r},${r} 0 0 ${d>0?1:0} ${p2} Z`,fill:col,"fill-opacity":.35,stroke:col,"stroke-width":3,opacity:o},g); }
/* סימון שוויון (קו קטן) באמצע קטע */
function eqMark(P,Q,n,col,o,g){ const mx=(P[0]+Q[0])/2, my=(P[1]+Q[1])/2, dx=Q[0]-P[0], dy=Q[1]-P[1], L=Math.hypot(dx,dy), ux=dx/L, uy=dy/L, nx=-uy, ny=ux;
  for(let k=0;k<n;k++){ const s=(k-(n-1)/2)*9; el("line",{x1:mx+ux*s-nx*11,y1:my+uy*s-ny*11,x2:mx+ux*s+nx*11,y2:my+uy*s+ny*11,stroke:col,"stroke-width":3.5,opacity:o},g); } }
const pt2s=p=>p[0]+","+p[1];

const STEPS = [
{g:"למה צריך?", nm:"הגג", title:"למה רוב הגגות נראים כך?", key:"שתי צלעות הגג שוות — זה משולש שווה שוקיים.", dur:11,
 cap:[[0,""]], note:"",
 draw(t){ const o=pop(t,.2), A=[720,95], B=[540,250], C=[900,250];
   el("rect",{x:570,y:250,width:300,height:200,fill:"var(--soft)",stroke:INK,"stroke-width":3,opacity:o});
   el("rect",{x:690,y:350,width:60,height:100,fill:"#C9A27A",opacity:o}); el("rect",{x:600,y:290,width:60,height:50,fill:"#BFE3FF",opacity:o}); el("rect",{x:780,y:290,width:60,height:50,fill:"#BFE3FF",opacity:o});
   el("line",{x1:480,y1:450,x2:940,y2:450,stroke:INK,"stroke-width":4,opacity:o});
   const u=E(t,1,2.6); el("line",{x1:B[0],y1:B[1],x2:lerp(B[0],A[0],u),y2:lerp(B[1],A[1],u),stroke:LEG,"stroke-width":8,"stroke-linecap":"round"});
   el("line",{x1:C[0],y1:C[1],x2:lerp(C[0],A[0],u),y2:lerp(C[1],A[1],u),stroke:LEG,"stroke-width":8,"stroke-linecap":"round"});
   if(t>3){ el("line",{x1:B[0],y1:B[1],x2:C[0],y2:C[1],stroke:BAS,"stroke-width":5,"stroke-dasharray":"12 8",opacity:pop(t,3)}); eqMark(B,A,1,INK,pop(t,3.5)); eqMark(C,A,1,INK,pop(t,3.5)); }
   HC(250,120,"גג רעפים, דגל משולש, שלט תן זכות קדימה...",{"font-size":22,fill:MU,opacity:pop(t,.4)});
   if(t>3.5) HC(250,190,"שתי צלעות הגג שוות באורכן",{"font-size":28,"font-weight":700,fill:LEG,opacity:pop(t,3.5)});
   if(t>5.5) HC(250,250,"כך המשקל מתחלק שווה בין שני הקירות",{"font-size":23,opacity:pop(t,5.5)});
   if(t>7.5){ el("rect",{x:60,y:300,width:380,height:80,rx:16,fill:"none",stroke:LEG,"stroke-width":3,opacity:pop(t,7.5)});
     HC(250,352,"זה משולש שווה שוקיים!",{"font-size":32,"font-weight":700,fill:LEG,opacity:pop(t,7.5)}); }
   if(t>9) HC(250,430,"ומה מיוחד בו? בואו נקפל אותו...",{"font-size":22,fill:MU,opacity:pop(t,9)}); }},

{g:"החוק", nm:"הקיפול", title:"מקפלים את המשולש: מה קורה לזוויות הבסיס?", key:"מקפלים לאורך הקו מהקודקוד לאמצע הבסיס — זווית C נוחתת בדיוק על זווית B.", dur:18,
 cap:[[0,""]], note:"",
 draw(t){ const A=[300,80], B=[130,420], C=[470,420], D=[300,420];
   const f=E(t,5.5,8.3)-E(t,12.5,14), sx=Math.cos(Math.PI*f);
   /* חצי שמאל קבוע */
   el("polygon",{points:[A,B,D].map(pt2s).join(" "),fill:"#FFE8D9",stroke:"none"});
   el("line",{x1:A[0],y1:A[1],x2:B[0],y2:B[1],stroke:LEG,"stroke-width":6,"stroke-linecap":"round"});
   el("line",{x1:B[0],y1:B[1],x2:D[0],y2:D[1],stroke:BAS,"stroke-width":6});
   angArc(B,A,C,46,ANG,pop(t,2.5)); eqMark(A,B,1,INK,pop(t,1));
   tx(B[0]-14,B[1]+30,"B",{"text-anchor":"middle","font-size":28,"font-weight":700,fill:INK,direction:"ltr"});
   tx(A[0],A[1]-14,"A",{"text-anchor":"middle","font-size":28,"font-weight":700,fill:INK,direction:"ltr"});
   /* חצי ימין מתקפל סביב קו הקיפול x=300 */
   const g=el("g",{transform:`translate(300 0) scale(${sx} 1) translate(-300 0)`});
   el("polygon",{points:[A,C,D].map(pt2s).join(" "),fill:sx<0?"#FFD3B8":"#FFE8D9","fill-opacity":sx<0?.85:1,stroke:"none"},g);
   el("line",{x1:A[0],y1:A[1],x2:C[0],y2:C[1],stroke:LEG,"stroke-width":6,"stroke-linecap":"round"},g);
   el("line",{x1:D[0],y1:D[1],x2:C[0],y2:C[1],stroke:BAS,"stroke-width":6},g);
   angArc(C,A,B,46,ANG,pop(t,2.5),g); eqMark(A,C,1,INK,pop(t,1),g);
   if(Math.abs(sx)>.25){ const cx=300+(C[0]+14-300)*sx; tx(cx,C[1]+30,"C",{"text-anchor":"middle","font-size":28,"font-weight":700,fill:INK,direction:"ltr"}); }
   if(t>4){ const u=E(t,4,5); el("line",{x1:A[0],y1:A[1],x2:A[0],y2:lerp(A[1],D[1],u),stroke:INK,"stroke-width":3,"stroke-dasharray":"10 8"}); }
   if(t>8.3 && t<12.5){ const p=.5+.5*Math.sin((t-8.3)*6); el("circle",{cx:B[0]+22,cy:B[1]-14,r:44+6*p,fill:"none",stroke:ANG,"stroke-width":4,opacity:pop(t,8.3)}); }
   /* כיתובים */
   HC(720,110,"שתי השוקיים שוות: AB = AC",{"font-size":26,"font-weight":700,fill:LEG,opacity:pop(t,1)});
   if(t>2.5) HC(720,165,"הצלע השלישית היא הבסיס, ולידה זוויות הבסיס",{"font-size":21,opacity:pop(t,2.5)});
   if(t>4) HC(720,220,"מקפלים בקו מ־A לאמצע הבסיס...",{"font-size":23,fill:MU,opacity:pop(t,4)});
   if(t>8.3) HC(720,280,"השוק AC נחתה בדיוק על AB,",{"font-size":24,"font-weight":700,opacity:pop(t,8.3)});
   if(t>9.3) HC(720,320,"וזווית C נחתה בדיוק על זווית B!",{"font-size":24,"font-weight":700,fill:ANG,opacity:pop(t,9.3)});
   if(t>14.2){ el("rect",{x:530,y:360,width:380,height:110,rx:16,fill:"rgba(23,138,76,.08)",stroke:ANG,"stroke-width":3,opacity:pop(t,14.2)});
     HC(720,402,"החוק: זוויות הבסיס שוות",{"font-size":27,"font-weight":700,fill:ANG,opacity:pop(t,14.2)});
     M(720,448,[["∠B",ANG],[" = ",INK],["∠C",ANG]],34,{opacity:pop(t,14.8)}); } }},

{g:"החוק", nm:"קו אחד, 3 תפקידים", title:"קו הקיפול עושה שלושה דברים בבת אחת", key:"במשולש שווה שוקיים, הקו מהקודקוד לבסיס הוא גובה, תיכון וחוצה זווית.", dur:14,
 cap:[[0,""]], note:"",
 draw(t){ const A=[300,80], B=[130,420], C=[470,420], D=[300,420];
   el("polygon",{points:[A,B,C].map(pt2s).join(" "),fill:"#FFF3EA",stroke:"none"});
   el("line",{x1:A[0],y1:A[1],x2:B[0],y2:B[1],stroke:LEG,"stroke-width":6}); el("line",{x1:A[0],y1:A[1],x2:C[0],y2:C[1],stroke:LEG,"stroke-width":6});
   el("line",{x1:B[0],y1:B[1],x2:C[0],y2:C[1],stroke:BAS,"stroke-width":6});
   el("line",{x1:A[0],y1:A[1],x2:D[0],y2:D[1],stroke:INK,"stroke-width":3,"stroke-dasharray":"10 8"});
   [[A,"A",0,-14],[B,"B",-14,30],[C,"C",14,30],[D,"D",0,32]].forEach(([p,l,dx,dy])=>tx(p[0]+dx,p[1]+dy,l,{"text-anchor":"middle","font-size":28,"font-weight":700,fill:INK,direction:"ltr"}));
   const rows=[[1,"1. גובה","הקו מאונך לבסיס (זווית ישרה)","var(--bad)"],[4.5,"2. תיכון","הוא חוצה את הבסיס: BD = DC",BAS],[8,"3. חוצה זווית","הוא חוצה את זווית הראש A",MUL]];
   if(t>1){ const o=pop(t,1); el("rect",{x:300,y:396,width:24,height:24,fill:"none",stroke:"var(--bad)","stroke-width":3.5,opacity:o}); }
   if(t>4.5){ eqMark(B,D,2,BAS,pop(t,4.5)); eqMark(D,C,2,BAS,pop(t,4.5)); }
   if(t>8){ angArc(A,B,D,60,MUL,pop(t,8)); angArc(A,D,C,60,MUL,pop(t,8.3)); }
   rows.forEach(([t0,h,d,c],i)=>{ if(t<t0) return; const y=120+i*95, o=pop(t,t0);
     HR(900,y,h,{"font-size":28,"font-weight":700,fill:c,opacity:o}); HR(900,y+36,d,{"font-size":22,opacity:o}); });
   if(t>11){ el("rect",{x:540,y:395,width:380,height:64,rx:14,fill:"none",stroke:OK,"stroke-width":3,opacity:pop(t,11)});
     HC(730,436,"קו אחד = שלושה תפקידים!",{"font-size":27,"font-weight":700,fill:OK,opacity:pop(t,11)}); } }},

{g:"★ קלה", nm:"★ זווית הראש 40 מעלות", title:"★ קלה: במשולש שווה שוקיים זווית הראש 40 מעלות. מה גודל כל זווית בסיס?", key:"x + x + 40 = 180 ⇐ 2x = 140 ⇐ x = 70°", dur:22,
 cap:[[0,""]], note:"",
 draw(t){ goal(t); solve(t,[
   {L:[["x",XC],[" + ",INK],["x",XC],[" + 40",INK]],R:[["180",INK]],t:0,ex:["זוויות הבסיס שוות,","לכן כל אחת היא x"],why:["סכום הזוויות","במשולש הוא 180 מעלות"]},
   {L:[["2x",XC],[" + 40",OPC]],R:[["180",INK]],t:3,ring:["L",1],under:true,op:"−40",opt:5,ex:["x + x = 2x","מחסרים 40 משני האגפים"],why:["הפעולה ההפוכה","לחיבור היא חיסור"]},
   {L:[["2",OPC],["x",XC]],R:[["140",INK]],t:8,ring:["L",0],op:":2",opt:9.5,ex:["מחלקים ב־2","את שני האגפים"],why:["הפעולה ההפוכה","לכפל היא חילוק"]},
   {div:{num:[["2",OPC],["x",XC]],den:"2",rn:"140",cut:0},t:11.5,ex:["חילוק = שבר","מצמצמים","2 : 2 = 1"],why:["מספר חלקי עצמו = 1,","לכן נשאר רק x"]},
   {L:[["x",XC]],R:[["70°",OK]],t:15,fin:true,ex:["140 : 2 = 70","כל זווית בסיס 70 מעלות"],why:["בדיקה:","70 + 70 + 40 = 180 ✓"]}],C34);
   mine(t,18.5,"x = 140","שכחו לחלק ב־2: יש שתי זוויות בסיס!"); }},

{g:"★★ בינונית", nm:"★★ זווית בסיס 65 מעלות", title:"★★ בינונית: במשולש שווה שוקיים זווית בסיס 65 מעלות. מה גודל זווית הראש?", key:"x + 65 + 65 = 180 ⇐ x = 50°", dur:17,
 cap:[[0,""]], note:"",
 draw(t){ goal(t); solve(t,[
   {L:[["x",XC],[" + 65 + 65",INK]],R:[["180",INK]],t:0,ex:["זווית בסיס אחת 65 מעלות,","לכן גם השנייה 65 מעלות"],why:["במשולש שווה שוקיים","זוויות הבסיס שוות"]},
   {L:[["x",XC],[" + 130",OPC]],R:[["180",INK]],t:3,ring:["L",1],under:true,op:"−130",opt:5,ex:["65 + 65 = 130","מחסרים 130 משני האגפים"],why:["הפעולה ההפוכה","לחיבור היא חיסור"]},
   {L:[["x",XC]],R:[["50°",OK]],t:8.5,fin:true,ex:["180 − 130 = 50","זווית הראש 50 מעלות"],why:["בדיקה:","50 + 65 + 65 = 180 ✓"]}],C34);
   mine(t,12.5,"(180 − 65) : 2","65 היא זווית בסיס, לא זווית הראש!"); }},

{g:"★★★ אתגר", nm:"★★★ זווית של 100 מעלות", title:"★★★ אתגר: במשולש שווה שוקיים זווית של 100 מעלות. מה שתי האחרות?", key:"100 מעלות חייבת להיות זווית הראש ⇐ 2x + 100 = 180 ⇐ x = 40 מעלות", dur:20,
 cap:[[0,""]], note:"",
 draw(t){ goal(t); solve(t,[
   {L:[["x",XC],[" + ",INK],["x",XC],[" + 100",INK]],R:[["180",INK]],t:0,ex:["100 מעלות היא זווית הראש,","זוויות הבסיס x ו־x"],why:["אם 100 מעלות הייתה זווית בסיס,","היו שתיים: יותר מ־180 מעלות"]},
   {L:[["2x",XC],[" + 100",OPC]],R:[["180",INK]],t:3.5,ring:["L",1],under:true,op:"−100",opt:5.5,ex:["מחסרים 100","משני האגפים"],why:["הפעולה ההפוכה","לחיבור היא חיסור"]},
   {L:[["2",OPC],["x",XC]],R:[["80",INK]],t:8.5,ring:["L",0],op:":2",opt:10,ex:["מחלקים ב־2","את שני האגפים"],why:["הפעולה ההפוכה","לכפל היא חילוק"]},
   {L:[["x",XC]],R:[["40°",OK]],t:12,fin:true,ex:["80 : 2 = 40","כל זווית בסיס 40 מעלות"],why:["בדיקה:","40 + 40 + 100 = 180 ✓"]}],C34);
   mine(t,16,"100 + 100 + x = 180","זווית קהה יכולה להיות רק זווית הראש!"); }},

{g:"סיכום", nm:"3 המוקשים", title:"סיכום: שלושת המוקשים של משולש שווה שוקיים", key:"שתי זוויות בסיס · לבדוק מי זווית הראש · זווית קהה = רק זווית הראש", dur:14,
 cap:[[0,""]], note:"",
 draw(t){ const L=[["1","לשכוח שיש שתי זוויות בסיס","x = 140 ✗",0],["2","לבלבל בין זווית בסיס לזווית הראש","(180 − 65) : 2 ✗",4],["3","לשים זווית קהה בבסיס","100 + 100 ✗",8]];
   L.forEach(([n,h,m,t0],i)=>{ if(t<t0) return; const y=110+i*110, o=pop(t,t0);
     el("rect",{x:60,y:y-50,width:840,height:90,rx:16,fill:"rgba(217,59,48,.05)",stroke:"var(--bad)","stroke-width":2,opacity:o});
     HR(880,y+4,"⚠ מוקש "+n+": "+h,{"font-size":25,"font-weight":700,opacity:o}); M(200,y+4,[[m,"var(--bad)"]],26,{opacity:o}); });
   if(t>=11){ el("rect",{x:160,y:400,width:640,height:64,rx:14,fill:"none",stroke:OK,"stroke-width":3,opacity:pop(t,11)}); HC(480,442,"✓ בדיקה: סכום שלוש הזוויות תמיד 180 מעלות",{"font-size":24,"font-weight":700,fill:OK,opacity:pop(t,11)}); } }}
];
function wrapMath(h){ return String(h).split(/(<[^>]+>)/).map(p=>p.startsWith("<")?p:p.replace(/[+\-−]?[0-9xa-zA-Z²√(∠][0-9xa-zA-Z²√\s+\-−·:=(),✓/.°∠]*[0-9xa-zA-Z²)✓°]/g,m=>/[+\-−·:=²√°]|\(.*,/.test(m)?'<bdi dir="ltr">'+m+'</bdi>':m)).join(""); }
STEPS.forEach(s=>{ s.cap=s.cap.map(([a,b])=>[a,wrapMath(b)]); s.keyH=wrapMath(s.key); });
