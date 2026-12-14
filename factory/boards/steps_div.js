var KEY=["פעולה הפוכה","קו המספרים","חילוק","כפל","סימן","חיובי","שלילי","מנה"];  /* המילים שמסבירים: מודגשות ובצבע אחר (רוני 14.12.2026) */
/* ---- מספרים מכוונים: חילוק (14.12.2026) ---- */
const NEG="var(--opt)", POS="var(--ele)";
function nline(ox,oy,s,a,b,op,step){ const g=el("g",{opacity:op??1});
  el("line",{x1:ox+a*s-10,y1:oy,x2:ox+b*s+10,y2:oy,stroke:INK,"stroke-width":3},g);
  for(let v=a;v<=b;v++){ const big=v%(step||4)===0; el("line",{x1:ox+v*s,y1:oy-(big?10:5),x2:ox+v*s,y2:oy+(big?10:5),stroke:big?INK:"var(--grid)","stroke-width":big?2.5:1.5},g);
    if(big) tx(ox+v*s,oy+34,v<0?"−"+(-v):String(v),{"text-anchor":"middle","font-size":22,"font-weight":v===0?700:400,fill:v===0?INK:MU,direction:"ltr"},g); }
  return v=>ox+v*s; }
function hop(X,oy,v0,v1,t,t0,col,lab){ const u=E(t,t0,t0+.9); if(u<=0) return; const x0=X(v0), x1=X(v1), h=Math.min(70,Math.abs(x1-x0)*.45);
  el("path",{d:`M${x0},${oy-4} Q${(x0+x1)/2},${oy-4-2*h} ${x1},${oy-4}`,fill:"none",stroke:col,"stroke-width":3.5,pathLength:1,"stroke-dasharray":`${u} 1`,"marker-end":u>=1?"url(#ah)":null});
  if(lab&&u>=1) tx((x0+x1)/2,oy-h-14,lab,{"text-anchor":"middle","font-size":22,"font-weight":700,fill:col,direction:"ltr"}); }
function ball(X,oy,t,path,col){ let v=path[0][1]; for(const [t0,v1] of path.slice(1)){ const u=E(t,t0,t0+.9); if(u>0) v=v+(v1-v)*u; }
  el("circle",{cx:X(v),cy:oy-4,r:11,fill:col||XC,stroke:"var(--panel)","stroke-width":2}); }
function mine(t,t0,wrong,why){ if(t<t0) return; makeRoom(360); const o=pop(t,t0); (window.__say=window.__say||[]).push("שימו לב, מוקש. "+why);
  el("rect",{x:40,y:374,width:600,height:96,rx:14,fill:"rgba(217,59,48,.05)",stroke:"var(--bad)","stroke-width":2,"stroke-dasharray":"10 6",opacity:o});
  HR(620,406,"⚠ המוקש:",{"font-size":22,"font-weight":700,fill:"var(--bad)",opacity:o});
  const w=M(330,406,[[wrong,"var(--bad)"]],26,{opacity:o}); if(t>t0+.8){ const b=w.getBBox(); el("line",{x1:b.x,y1:b.y+b.height/2,x2:b.x+b.width*E(t,t0+.8,t0+1.4),y2:b.y+b.height/2,stroke:"var(--bad)","stroke-width":3}); }
  HC(340,450,why,{"font-size":21,opacity:pop(t,t0+1)}); keepAnswer(); }
function check(t,t0,parts,y){ if(t<t0) return; const o=pop(t,t0); y=Math.max(y||330,SOLVE_BOTTOM+48);
  HR(620,y,"בדיקה:",{"font-size":22,"font-weight":700,fill:OK,opacity:o}); M(330,y,parts,30,{opacity:o}); }

function rows(t,lines){ let card=null;
  lines.forEach((ln,i)=>{ if(t<ln.t) return; const y=110+i*85, u=seg(t,ln.t,ln.t+1); const e=wr(M(330,y,ln.p,44),u); chalk(e,u);
    if(ln.fin&&t>ln.t+1.2){ const b=e.getBBox(); el("rect",{x:b.x-16,y:b.y-6,width:b.width+32,height:b.height+12,rx:12,fill:"none",stroke:OK,"stroke-width":4,opacity:pop(t,ln.t+1.2)}); }
    if(ln.ex) card=[ln.ex,ln.t+.6,ln.why]; });
  SOLVE_BOTTOM=110+(lines.length-1)*85+20;
  el("rect",{x:660,y:50,width:280,height:400,rx:18,fill:"var(--soft)"});
  HC(800,88,"מה עשינו?",{"font-size":25,"font-weight":700,fill:XC}); el("line",{x1:690,y1:258,x2:910,y2:258,stroke:"var(--grid)","stroke-width":2});
  HC(800,296,"למה?",{"font-size":25,"font-weight":700,fill:OK});
  if(card){ (window.__say=window.__say||[]).push(card[0].concat(card[2]||[]).join(". ")); let tt=card[1];
    [...card[0].map((l,k)=>[l,132+k*38,22,k===0?700:400]),...(card[2]||[]).map((l,k)=>[l,340+k*38,21,400])].forEach(([l,y,fs,fw])=>{ const u=seg(t,tt,tt+.4); tt+=.45; if(u<=0) return; const rtl=/[א-ת]/.test(l); const e=wr(HC(800,y,l,{"font-size":fs,"font-weight":fw}),u,rtl); chalk(e,u,rtl); }); } }

const STEPS = [
{g:"למה צריך?", nm:"הטמפרטורה", title:"הטמפרטורה ירדה 12 מעלות ב־3 שעות. כמה בכל שעה?", key:"ירידה של 12 ב־3 שעות שוות: (−12) : 3 = −4. בכל שעה ירידה של 4 מעלות", dur:13,
 cap:[[0,"בהתחלה: <b>0 מעלות</b>"],[2,"בכל שעה הטמפרטורה יורדת באותה מידה"],[5.5,"אחרי <b>3</b> שעות: <b>−12</b>"],[7,"בחשבון: <b>(−12) : 3 = −4</b>"],[10,"כל שעה: <b>ירידה</b> של 4. לכן התשובה שלילית"]],
 note:"",
 draw(t){ const X=nline(780,290,40,-14,2,pop(t,.1));
   [[0,-4,2],[-4,-8,3.4],[-8,-12,4.8]].forEach(([a,b,t0],k)=>{ hop(X,290,a,b,t,t0,NEG,"− 4"); if(t>=t0+.9) HC((X(a)+X(b))/2,170,"שעה "+(k+1),{"font-size":22,"font-weight":700,fill:MUL,opacity:pop(t,t0+.9)}); });
   ball(X,290,t,[[0,0],[2,-4],[3.4,-8],[4.8,-12]],NEG);
   HR(935,298,"מעלות",{"font-size":22,fill:MU,opacity:pop(t,.2)});
   if(t>=7) M(480,410,[["(−12)",NEG],[" : ",INK],["3",MUL],[" = ",INK],["−4",OK]],52,{opacity:pop(t,7)});
   if(t>=10) HC(480,465,"3 שעות שוות · בכל שעה ירידה של 4",{"font-size":24,"font-weight":700,fill:MU,opacity:pop(t,10)}); }},

{g:"הרעיון", nm:"חילוק וכפל", title:"הרעיון: חילוק הוא הפעולה ההפוכה לכפל", key:"3 · (−4) = −12 ולכן (−12) : 3 = −4", dur:12,
 cap:[[0,"כפל: <b>3 · (−4) = −12</b>"],[3.5,"חילוק הולך אחורה: <b>(−12) : 3 = −4</b>"],[7.5,"לכן הסימן בחילוק <b>בדיוק כמו בכפל</b>"]],
 note:"",
 draw(t){ HR(900,110,"כפל:",{"font-size":26,"font-weight":700,fill:INK,opacity:pop(t,.2)});
   M(470,115,[["3",MUL],[" · ",INK],["(−4)",OK],[" = ",INK],["−12",NEG]],50,{opacity:pop(t,.3)});
   if(t>=3.5){ HR(900,265,"חילוק:",{"font-size":26,"font-weight":700,fill:INK,opacity:pop(t,3.5)});
     M(470,270,[["(−12)",NEG],[" : ",INK],["3",MUL],[" = ",INK],["−4",OK]],50,{opacity:pop(t,3.6)});
     const u=E(t,4.2,5.2); el("path",{d:"M300,140 Q190,190 300,238",fill:"none",stroke:XC,"stroke-width":4,pathLength:1,"stroke-dasharray":`${u} 1`,"marker-end":u>=1?"url(#ah)":null});
     if(u>=1) HC(165,195,"אחורה",{"font-size":22,"font-weight":700,fill:XC}); }
   if(t>=7.5){ el("rect",{x:200,y:360,width:560,height:70,rx:14,fill:"none",stroke:OK,"stroke-width":3,opacity:pop(t,7.5)});
     HC(480,405,"הסימן בחילוק בדיוק כמו בכפל",{"font-size":28,"font-weight":700,fill:OK,opacity:pop(t,7.5)}); } }},

{g:"על קו המספרים", nm:"רואים את החילוק", title:"רואים את החילוק על קו המספרים", key:"(−20) : 4 = −5: ארבע קפיצות שוות של 5 אחורה · (−18) : (−6) = 3: שלוש קפיצות של 6 אחורה", dur:16,
 cap:[[0,"<b>(−20) : 4</b>: מחלקים את הדרך ל־<b>4</b> קפיצות שוות"],[5,"כל קפיצה: <b>5 אחורה</b>. לכן <b>(−20) : 4 = −5</b>"],[8,"<b>(−18) : (−6)</b>: כמה קפיצות של <b>6 אחורה</b>?"],[12.5,"<b>3</b> קפיצות. לכן <b>(−18) : (−6) = 3</b>, חיובי"]],
 note:"",
 draw(t){ const X1=nline(810,200,36,-21,1,pop(t,.1),5);
   M(480,62,[["(−20)",NEG],[" : ",INK],["4",MUL],[" = ",INK],t>=5?["−5",OK]:["?",XC]],40,{opacity:pop(t,.2)});
   [[0,-5,1],[-5,-10,1.9],[-10,-15,2.8],[-15,-20,3.7]].forEach(([a,b,t0],k)=>{ hop(X1,200,a,b,t,t0,NEG,"− 5"); if(t>=t0+.9) HC((X1(a)+X1(b))/2,172,""+(k+1),{"font-size":24,"font-weight":700,fill:MUL,opacity:pop(t,t0+.9)}); });
   ball(X1,200,t,[[0,0],[1,-5],[1.9,-10],[2.8,-15],[3.7,-20]],NEG);
   if(t>=8){ const X2=nline(810,420,36,-21,1,pop(t,8),6);
     M(480,300,[["(−18)",NEG],[" : ",INK],["(−6)",NEG],[" = ",INK],t>=12.5?["3",OK]:["?",XC]],40,{opacity:pop(t,8)});
     [[0,-6,9],[-6,-12,10],[-12,-18,11]].forEach(([a,b,t0],k)=>{ hop(X2,420,a,b,t,t0,MUL,"− 6"); if(t>=t0+.9) HC((X2(a)+X2(b))/2,488,"קפיצה "+(k+1),{"font-size":22,"font-weight":700,fill:MUL,opacity:pop(t,t0+.9)}); });
     ball(X2,420,t,[[9,0],[10,-6],[11,-12],[12,-18]],MUL); } }},

{g:"החוק", nm:"חוק הסימנים", title:"חוק הסימנים בחילוק", key:"אותו סימן: התשובה חיובית · סימנים שונים: התשובה שלילית", dur:12,
 cap:[[0,"שני סימנים <b>זהים</b>: התשובה <b>חיובית</b>"],[5,"שני סימנים <b>שונים</b>: התשובה <b>שלילית</b>"]],
 note:"",
 draw(t){ const R=[["(+)","(+)","(+)",OK,.5],["(−)","(−)","(+)",OK,1.5],["(+)","(−)","(−)",OPC,5],["(−)","(+)","(−)",OPC,6]];
   R.forEach(([a,b,c,col,t0],k)=>{ if(t<t0) return; const y=100+k*80+(k>1?30:0);
     M(330,y,[[a,INK],[" : ",INK],[b,INK],[" = ",INK],[c,col]],46,{opacity:pop(t,t0)}); });
   if(t>=2.6){ el("rect",{x:520,y:55,width:400,height:150,rx:16,fill:"rgba(23,138,76,.06)",stroke:OK,"stroke-width":3,opacity:pop(t,2.6)});
     HC(720,120,"אותו סימן",{"font-size":30,"font-weight":700,fill:INK,opacity:pop(t,2.6)}); HC(720,170,"התשובה חיובית",{"font-size":30,"font-weight":700,fill:OK,opacity:pop(t,3)}); }
   if(t>=7.2){ el("rect",{x:520,y:245,width:400,height:150,rx:16,fill:"rgba(217,59,48,.05)",stroke:OPC,"stroke-width":3,opacity:pop(t,7.2)});
     HC(720,310,"סימנים שונים",{"font-size":30,"font-weight":700,fill:INK,opacity:pop(t,7.2)}); HC(720,360,"התשובה שלילית",{"font-size":30,"font-weight":700,fill:OPC,opacity:pop(t,7.6)}); }
   if(t>=9.5) HC(480,455,"קודם מחליטים על הסימן, ורק אחר כך מחלקים",{"font-size":24,"font-weight":700,fill:XC,opacity:pop(t,9.5)}); }},

{g:"התרגיל", nm:"★ (−20) : 4", title:"★ קלה: (−20) : 4 = ?", key:"(−20) : 4 = −5. בדיקה: 4 · (−5) = −20", dur:15,
 cap:[[0,"קודם הסימן: <b>שלילי</b> חלקי <b>חיובי</b>"],[1.5,"סימנים שונים: התשובה <b>שלילית</b>"],[5,"עכשיו המספר: <b>20 : 4 = 5</b>, ולכן <b>−5</b>"],[8,"בודקים בכפל: <b>4 · (−5) = −20</b> ✓"],[11,"<em>המוקש:</em> לשכוח את הסימן"]],
 note:"",
 draw(t){ rows(t,[{p:[["(−20)",NEG],[" : ",INK],["4",MUL]],t:.2},
                  {p:[["= ",INK],["−",XC],["(20 : 4)",INK]],t:1.5,ex:["סימנים שונים,","לכן התשובה שלילית"],why:["שלילי חלקי חיובי","נותן שלילי"]},
                  {p:[["= ",INK],["−5",OK]],t:5,fin:true,ex:["20 : 4 = 5","ומוסיפים מינוס"],why:["קודם הסימן,","אחר כך המספר"]}]);
   check(t,8,[["4",MUL],[" · ",INK],["(−5)",OK],[" = −20 ✓",INK]]);
   mine(t,11,"(−20) : 4 = 5","שכחנו את הסימן. סימנים שונים נותנים שלילי"); }},

{g:"התרגיל", nm:"★★ (−18) : (−6)", title:"★★ בינונית: (−18) : (−6) = ?", key:"(−18) : (−6) = 3. בדיקה: (−6) · 3 = −18", dur:15,
 cap:[[0,"קודם הסימן: <b>שלילי</b> חלקי <b>שלילי</b>"],[1.5,"אותו סימן: התשובה <b>חיובית</b>"],[5,"עכשיו המספר: <b>18 : 6 = 3</b>"],[8,"בודקים בכפל: <b>(−6) · 3 = −18</b> ✓"],[11,"<em>המוקש:</em> לחשוב שמינוס חלקי מינוס נותן מינוס"]],
 note:"",
 draw(t){ rows(t,[{p:[["(−18)",NEG],[" : ",INK],["(−6)",NEG]],t:.2},
                  {p:[["= ",INK],["+",XC],["(18 : 6)",INK]],t:1.5,ex:["אותו סימן,","לכן התשובה חיובית"],why:["שלילי חלקי שלילי","נותן חיובי"]},
                  {p:[["= ",INK],["3",OK]],t:5,fin:true,ex:["18 : 6 = 3"],why:["כמה פעמים 6","נכנס ב־18?"]}]);
   check(t,8,[["(−6)",NEG],[" · ",INK],["3",OK],[" = −18 ✓",INK]]);
   mine(t,11,"(−18) : (−6) = −3","אותו סימן נותן תשובה חיובית"); }},

{g:"מה יקרה אם?", nm:"★★ ואם יש 0?", title:"★★ מה יקרה אם יש 0 בתרגיל?", key:"0 : (−7) = 0 · אבל (−7) : 0 אין תשובה. אסור לחלק ב־0", dur:15,
 cap:[[0,"<b>0 : (−7) = 0</b>. בדיקה: <b>(−7) · 0 = 0</b> ✓"],[4.5,"ועכשיו הפוך: <b>(−7) : 0 = ?</b>"],[7,"צריך מספר שכפול 0 נותן <b>−7</b>. אין כזה!"],[11,"<em>המוקש:</em> לכתוב 0. <b>אסור לחלק באפס</b>"]],
 note:"",
 draw(t){ M(330,100,[["0",XC],[" : ",INK],["(−7)",NEG],[" = ",INK],["0",OK]],46,{opacity:pop(t,.3)});
   if(t>=2) HC(330,150,"אפס מחולק לכל מספר: אפס",{"font-size":24,fill:MU,opacity:pop(t,2)});
   if(t>=4.5) M(330,240,[["(−7)",NEG],[" : ",INK],["0",XC],[" = ",INK],["?",OPC]],46,{opacity:pop(t,4.5)});
   if(t>=7){ M(330,300,[["? · 0 = −7",INK]],32,{opacity:pop(t,7)}); HC(330,345,"כל מספר כפול אפס נותן אפס. אין תשובה",{"font-size":23,"font-weight":700,fill:OPC,opacity:pop(t,7.6)}); }
   el("rect",{x:660,y:50,width:280,height:400,rx:18,fill:"var(--soft)",opacity:pop(t,.2)});
   HC(800,120,"מחלקים את אפס",{"font-size":24,"font-weight":700,fill:OK,opacity:pop(t,.4)}); HC(800,160,"התשובה: 0",{"font-size":24,fill:INK,opacity:pop(t,.4)});
   if(t>=7.6){ HC(800,290,"מחלקים באפס",{"font-size":24,"font-weight":700,fill:OPC,opacity:pop(t,7.6)}); HC(800,330,"אין תשובה",{"font-size":24,fill:INK,opacity:pop(t,7.6)}); }
   mine(t,11,"(−7) : 0 = 0","אסור לחלק באפס. לתרגיל אין תשובה"); }},

{g:"שאלה הפוכה", nm:"★★★ מהתשובה אחורה", title:"★★★ שאלה הפוכה: ? : (−5) = 4", key:"? = 4 · (−5) = −20. בדיקה: (−20) : (−5) = 4", dur:18,
 cap:[[0,"מחפשים את המספר שהתחלנו ממנו"],[3.5,"הולכים אחורה: הפעולה ההפוכה לחילוק היא <b>כפל</b>"],[7.5,"<b>4 · (−5) = −20</b>. סימנים שונים: שלילי"],[11,"בודקים: <b>(−20) : (−5) = 4</b> ✓"],[14,"<em>המוקש:</em> לחלק שוב במקום לכפול"]],
 note:"",
 draw(t){ rows(t,[{p:[["?",XC],[" : ",INK],["(−5)",NEG],[" = 4",INK]],t:.5,ex:["מחפשים את המספר","שהתחלנו ממנו"],why:["חילקנו אותו","וקיבלנו 4"]},
                  {p:[["?",XC],[" = ",INK],["4",INK],[" · ",INK],["(−5)",NEG]],t:3.5,ex:["הולכים אחורה:","כפל במקום חילוק"],why:["כפל הוא הפעולה","ההפוכה לחילוק"]},
                  {p:[["?",XC],[" = ",INK],["−20",OK]],t:7.5,fin:true,ex:["4 · 5 = 20","סימנים שונים: שלילי"],why:["חיובי כפול שלילי","נותן שלילי"]}]);
   check(t,11,[["(−20)",OK],[" : ",INK],["(−5)",NEG],[" = 4 ✓",INK]]);
   mine(t,14,"? = 4 : (−5)","הולכים אחורה בכפל, לא מחלקים שוב"); }},

{g:"אתגר", nm:"★★★ שלושה מינוסים", title:"★★★ אתגר: (−36) : (−4) : (−3) = ?", key:"מחלקים לפי הסדר: (−36) : (−4) = 9, ואז 9 : (−3) = −3", dur:17,
 cap:[[0,"שני חילוקים: מחלקים <b>לפי הסדר</b>, משמאל לימין"],[1.5,"<b>(−36) : (−4) = 9</b>. אותו סימן: חיובי"],[5.5,"<b>9 : (−3) = −3</b>. סימנים שונים: שלילי"],[9,"בודקים: <b>(−3) · (−3) · (−4) = −36</b> ✓"],[12,"<em>המוקש:</em> שני מינוסים מתבטלים, אבל השלישי נשאר"]],
 note:"",
 draw(t){ rows(t,[{p:[["(−36) : (−4)",XC],[" : (−3)",INK]],t:.2},
                  {p:[["= ",INK],["9",XC],[" : (−3)",INK]],t:1.5,ex:["מחלקים לפי הסדר:","קודם החילוק הראשון"],why:["אותו סימן,","לכן 9 חיובי"]},
                  {p:[["= ",INK],["−3",OK]],t:5.5,fin:true,ex:["9 : (−3) = −3"],why:["סימנים שונים,","לכן שלילי"]}]);
   check(t,9,[["(−3) · (−3) · (−4) = −36 ✓",INK]]);
   mine(t,12,"(−36) : (−4) : (−3) = 3","זוג מינוסים מתבטל, אבל השלישי נשאר"); }}
];
function wrapMath(h){ return String(h).split(/(<[^>]+>)/).map(p=>p.startsWith("<")?p:p.replace(/[+\-−]?[0-9xyma-zA-Z²₁₂½(?][0-9xyma-zA-Z²₁₂½\s+\-−·:=(),✓/.?]*[0-9xyma-zA-Z²₁₂½)✓?]/g,m=>/[+\-−·:=]|\(.*,/.test(m)?'<bdi dir="ltr">'+m+'</bdi>':m)).join(""); }
STEPS.forEach(s=>{ s.cap=s.cap.map(([a,b])=>[a,wrapMath(b)]); s.keyH=wrapMath(s.key); });
