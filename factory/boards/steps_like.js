INTENT_COL=true; X_LEFT=true;
/* ---- כינוס איברים דומים (דף "משוואות לכיתה", תרגילים 5–7) ---- */
const NUM="var(--opt)";
function mine(t,t0,wrong,why){ t0+=XSH; if(t<t0) return; makeRoom(360); const o=pop(t,t0); (window.__say=window.__say||[]).push("שימו לב, מוקש. "+wrong+" זו טעות. "+why);
  el("rect",{x:0,y:40,width:650,height:460,fill:"var(--panel)",opacity:.45*o}); keepAnswer();
  el("rect",{x:40,y:374,width:600,height:96,rx:14,fill:"rgba(217,59,48,.05)",stroke:"var(--bad)","stroke-width":2,"stroke-dasharray":"10 6",opacity:o});
  HR(620,406,"⚠ המוקש:",{"font-size":22,"font-weight":700,fill:"var(--bad)",opacity:o});
  const w=M(330,406,[[wrong,"var(--bad)"]],26,{opacity:o}); if(t>t0+.8){ const b=w.getBBox(); el("line",{x1:b.x,y1:b.y+b.height/2,x2:b.x+b.width*E(t,t0+.8,t0+1.4),y2:b.y+b.height/2,stroke:"var(--bad)","stroke-width":3}); }
  HC(340,450,why,{"font-size":21,opacity:pop(t,t0+1)}); }
const C34={fs:34,dy:62,y0:112}, C30={fs:30,dy:54,y0:108};
function card2(t,t0,ex,why){ if(t>=t0) (window.__say=window.__say||[]).push(ex.concat(why).join(". ")); el("rect",{x:660,y:50,width:280,height:400,rx:18,fill:"var(--soft)"});
  HC(800,88,"מה עשינו?",{"font-size":25,"font-weight":700,fill:XC}); el("line",{x1:690,y1:258,x2:910,y2:258,stroke:"var(--grid)","stroke-width":2}); HC(800,296,"למה?",{"font-size":25,"font-weight":700,fill:OK});
  [...ex.map((l,k)=>[l,132+k*38,22,k===0?700:400]),...why.map((l,k)=>[l,340+k*38,21,400])].forEach(([l,y,fs,fw],k)=>{ const u=seg(t,t0+k*.45,t0+k*.45+.4); if(u<=0) return; const rtl=/[א-ת]/.test(l); const e=wr(HC(800,y,l,{"font-size":fs,"font-weight":fw}),u,rtl); chalk(e,u,rtl); }); }
function uline(e,k,c,t0,t,dbl){ const sp=e.children[k]; if(!sp||t<t0) return; const b=sp.getBBox(), lead=/^\s/.test(sp.textContent)?10:0, x1=b.x+lead, x2=b.x+b.width, y=b.y+b.height+3, w=E(t,t0,t0+.4);
  el("line",{x1,y1:y,x2:x1+(x2-x1)*w,y2:y,stroke:c,"stroke-width":3.5,"stroke-linecap":"round"}); if(dbl) el("line",{x1,y1:y+6,x2:x1+(x2-x1)*w,y2:y+6,stroke:c,"stroke-width":3.5,"stroke-linecap":"round"}); }

const STEPS = [
{g:"הרעיון", nm:"x עם x, מספר עם מספר", title:"הרעיון: מכנסים רק איברים דומים", key:"3x + 5 + 2x + 1 = 5x + 6", dur:15,
 cap:[[0,""]], note:"",
 draw(t){ const r1=wr(M(330,130,[["3x",XC],[" + 5",NUM],[" + 2x",XC],[" + 1",NUM]],40),seg(t,.2,1.2)); 
   uline(r1,0,XC,1.6,t); uline(r1,2,XC,1.9,t); uline(r1,1,NUM,2.4,t,1); uline(r1,3,NUM,2.7,t,1);
   if(t>4.5){ const r2=wr(M(330,240,[["3x",XC],[" + 2x",XC],[" + 5",NUM],[" + 1",NUM]],40),seg(t,4.5,5.5)); uline(r2,0,XC,5.6,t); uline(r2,1,XC,5.8,t); uline(r2,2,NUM,6,t,1); uline(r2,3,NUM,6.2,t,1); }
   if(t>8.5){ wr(M(330,350,[["5x",XC],[" + 6",NUM]],46),seg(t,8.5,9.3)); if(t>9.6) el("rect",{x:240,y:310,width:180,height:58,rx:12,fill:"none",stroke:OK,"stroke-width":4,opacity:pop(t,9.6)}); }
   card2(t,.8,["מסמנים איברים דומים:","x — קו אחד","מספר — שני קווים"],["האיבר עובר עם הסימן","3x + 2x = 5x","5 + 1 = 6"]);
   if(t>=12) mine(t,12,"3x + 5 = 8x","x ומספר הם לא איברים דומים — לא מחברים"); }},

{g:"★ קלה", nm:"★ 3x + x = 20", title:"★ קלה (5א): פתרו 3x + x = 20", key:"3x + x = 4x ⇐ 4x = 20 ⇐ x = 5", dur:19,
 cap:[[0,""]], note:"",
 draw(t){ goal(t); solve(t,[
   {L:[["3x",XC],[" + x",XC]],R:[["20",INK]],t:0,marks:[["L",0,"x"],["L",1,"x"]],ex:["כינוס איברים דומים","3x + x = 4x"],why:["x לבד זה 1x:","3 איקסים ועוד איקס","= 4 איקסים"]},
   {L:[["4",OPC],["x",XC]],R:[["20",INK]],t:4.5,ring:["L",0],op:":4",opt:6,ex:["מחלקים ב־4","את שני האגפים"],why:["הפעולה ההפוכה","לכפל היא חילוק"]},
   {div:{num:[["4",OPC],["x",XC]],den:"4",rn:"20",cut:0},t:8,ex:["חילוק = שבר","מצמצמים","4 : 4 = 1"],why:["מספר חלקי עצמו = 1,","לכן נשאר רק x"]},
   {L:[["x",XC]],R:[["5",OK]],t:12,fin:true,ex:["20 : 4 = 5"],why:["בדיקה:","3 · 5 + 5 = 20 ✓"]}],C34);
   mine(t,15,"3x + x = 3x","x לבד זה 1x, לכן 3x + 1x = 4x"); }},

{g:"★ קלה", nm:"★ 8x − 3x = 25", title:"★ קלה (5ב): פתרו 8x − 3x = 25", key:"8x − 3x = 5x ⇐ 5x = 25 ⇐ x = 5", dur:19,
 cap:[[0,""]], note:"",
 draw(t){ goal(t); solve(t,[
   {L:[["8x",XC],[" − 3x",XC]],R:[["25",INK]],t:0,marks:[["L",0,"x"],["L",1,"x"]],ex:["כינוס איברים דומים","8x − 3x = 5x"],why:["8 איקסים פחות","3 איקסים","= 5 איקסים"]},
   {L:[["5",OPC],["x",XC]],R:[["25",INK]],t:4.5,ring:["L",0],op:":5",opt:6,ex:["מחלקים ב־5","את שני האגפים"],why:["הפעולה ההפוכה","לכפל היא חילוק"]},
   {div:{num:[["5",OPC],["x",XC]],den:"5",rn:"25",cut:0},t:8,ex:["חילוק = שבר","מצמצמים","5 : 5 = 1"],why:["מספר חלקי עצמו = 1,","לכן נשאר רק x"]},
   {L:[["x",XC]],R:[["5",OK]],t:12,fin:true,ex:["25 : 5 = 5"],why:["בדיקה:","8 · 5 − 3 · 5 = 25 ✓"]}],C34);
   mine(t,15,"8x − 3x = 5","מורידים איקסים — נשארים איקסים: 5x"); }},

{g:"★★ בינונית", nm:"★★ 4x + 5 = 3x − 7", title:"★★ בינונית (6ג): פתרו 4x + 5 = 3x − 7", key:"4x + 5 = 3x − 7 / −3x −5 ⇐ x = −12", dur:17,
 cap:[[0,""]], note:"",
 draw(t){ goal(t); solve(t,[
   {L:[["4x",XC],[" + 5",NUM]],R:[["3x",XC],[" − 7",NUM]],t:0,marks:[["L",0,"x"],["L",1,"n"],["R",0,"x"],["R",1,"n"]],ex0:["מסמנים: x עם x,","מספר עם מספר"],why0:["כל איבר עובר","עם הסימן שלפניו"],
    under:true,op:"−3x −5",opt:4.5,ex:["מחסרים 3x ומחסרים 5","בשני האגפים"],why:["x לאגף אחד,","מספרים לאגף השני"]},
   {L:[["x",XC]],R:[["−12",OK]],t:9,fin:true,ex:["4x − 3x = x","−7 − 5 = −12"],why:["בדיקה: שני האגפים","יוצאים −43 ✓"]}],C34);
   mine(t,13,"x = −7 + 5 = −2","את +5 מבטלים בחיסור של 5 גם מימין"); }},

{g:"★★ בינונית", nm:"★★ 5x + 7 = 8x − 2", title:"★★ בינונית (6ב): פתרו 5x + 7 = 8x − 2", key:"9 = 3x ⇐ x = 3", dur:23,
 cap:[[0,""]], note:"",
 draw(t){ goal(t); solve(t,[
   {L:[["5x",XC],[" + 7",NUM]],R:[["8x",XC],[" − 2",NUM]],t:0,marks:[["L",0,"x"],["L",1,"n"],["R",0,"x"],["R",1,"n"]],ex0:["מסמנים: x עם x,","מספר עם מספר"],why0:["כל איבר עובר","עם הסימן שלפניו"],
    under:true,op:"−5x +2",opt:4.5,ex:["מחסרים 5x ומוסיפים 2","בשני האגפים"],why:["x לאגף אחד,","מספרים לאגף השני"]},
   {L:[["9",INK]],R:[["3",OPC],["x",XC]],t:8.5,ring:["R",0],op:":3",opt:10,ex:["7 + 2 = 9","8x − 5x = 3x"],why:["כינוס איברים","דומים בכל אגף"]},
   {div:{num:[["9",INK]],den:"3",rn:[["3",OPC],["x",XC]],cut:0,cutSide:"R"},t:12,ex:["חילוק = שבר","מצמצמים","3 : 3 = 1"],why:["מספר חלקי עצמו = 1,","לכן נשאר רק x"]},
   {L:[["3",OK]],R:[["x",XC]],t:16,fin:true,ex:["9 : 3 = 3"],why:["בדיקה: שני האגפים","יוצאים 22 ✓"]}],C34);
   mine(t,19,"5x + 7 = 8x − 2 ⇐ 13x = 5","מכנסים רק בתוך אותו אגף, לא דרך ה־="); }},

{g:"★★★ קשה", nm:"★★★ 11 + 4x − 3x = 2x − 13 + 5x", title:"★★★ קשה (7א): פתרו 11 + 4x − 3x = 2x − 13 + 5x", key:"11 + x = 7x − 13 ⇐ 24 = 6x ⇐ x = 4", dur:25,
 cap:[[0,""]], note:"",
 draw(t){ goal(t); solve(t,[
   {L:[["11",NUM],[" + 4x",XC],[" − 3x",XC]],R:[["2x",XC],[" − 13",NUM],[" + 5x",XC]],t:0,marks:[["L",0,"n"],["L",1,"x"],["L",2,"x"],["R",0,"x"],["R",1,"n"],["R",2,"x"]],ex:["כינוס איברים דומים","בכל אגף בנפרד"],why:["4x − 3x = x","2x + 5x = 7x"]},
   {L:[["11",NUM],[" + x",XC]],R:[["7x",XC],[" − 13",NUM]],t:5,under:true,op:"−x +13",opt:6.5,ex:["מחסרים x ומוסיפים 13","בשני האגפים"],why:["x לאגף אחד,","מספרים לאגף השני"]},
   {L:[["24",INK]],R:[["6",OPC],["x",XC]],t:10.5,ring:["R",0],op:":6",opt:12,ex:["11 + 13 = 24","7x − x = 6x"],why:["כינוס איברים","דומים בכל אגף"]},
   {div:{num:[["24",INK]],den:"6",rn:[["6",OPC],["x",XC]],cut:0,cutSide:"R"},t:14,ex:["חילוק = שבר","מצמצמים","6 : 6 = 1"],why:["מספר חלקי עצמו = 1,","לכן נשאר רק x"]},
   {L:[["4",OK]],R:[["x",XC]],t:18,fin:true,ex:["24 : 6 = 4"],why:["בדיקה: שני האגפים","יוצאים 15 ✓"]}],C30);
   mine(t,21,"11 + 4x − 3x = 12x","מחברים רק דומים: מספר עם מספר, x עם x"); }}
];
function ERRC(){ return "var(--bad)"; }
function wrapMath(h){ return String(h).split(/(<[^>]+>)/).map(p=>p.startsWith("<")?p:p.replace(/[+\-−]?[0-9xyma-zA-Z²₁₂½¼(][0-9xyma-zA-Z²₁₂½¼\s+\-−·:=(),✓/.]*[0-9xyma-zA-Z²₁₂½¼)✓]/g,m=>/[+\-−·:=]|\(.*,/.test(m)?'<bdi dir="ltr">'+m+'</bdi>':m)).join(""); }
STEPS.forEach(s=>{ s.cap=s.cap.map(([a,b])=>[a,wrapMath(b)]); s.keyH=wrapMath(s.key); });
