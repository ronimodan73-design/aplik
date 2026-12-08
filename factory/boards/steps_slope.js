/* ---- שיפוע ---- */
const RUN="var(--ele)", RISE="var(--good)", LINE="var(--opt)";
function axes(ox,oy,s,x0,x1,y0,y1,op){ const g=el("g",{opacity:op??1});
  for(let i=x0;i<=x1;i++) el("line",{x1:ox+i*s,y1:oy-y0*s,x2:ox+i*s,y2:oy-y1*s,stroke:"var(--grid)","stroke-width":1},g);
  for(let j=y0;j<=y1;j++) el("line",{x1:ox+x0*s,y1:oy-j*s,x2:ox+x1*s,y2:oy-j*s,stroke:"var(--grid)","stroke-width":1},g);
  el("line",{x1:ox+x0*s,y1:oy,x2:ox+x1*s+8,y2:oy,stroke:INK,"stroke-width":2.5},g); el("line",{x1:ox,y1:oy-y0*s,x2:ox,y2:oy-y1*s-8,stroke:INK,"stroke-width":2.5},g);
  tx(ox+x1*s+14,oy+6,"x",{"font-size":18,fill:MU,direction:"ltr"},g); tx(ox+6,oy-y1*s-12,"y",{"font-size":18,fill:MU,direction:"ltr"},g);
  for(let i=x0;i<=x1;i++) if(i) tx(ox+i*s,oy+20,String(i),{"text-anchor":"middle","font-size":14,fill:MU,direction:"ltr"},g);
  for(let j=y0;j<=y1;j++) if(j) tx(ox-8,oy-j*s+5,String(j),{"text-anchor":"end","font-size":14,fill:MU,direction:"ltr"},g);
  return (x,y)=>[ox+x*s,oy-y*s]; }
function seg2(p,q,col,w,u){ if(u<=0) return; el("line",{x1:p[0],y1:p[1],x2:lerp(p[0],q[0],u),y2:lerp(p[1],q[1],u),stroke:col,"stroke-width":w||5,"stroke-linecap":"round"}); }
function stair(P,a,b,run,rise,t0,t,lab){ // מדרגה מנקודה a ימינה run ואז למעלה rise
  const A=P(a[0],a[1]), K=P(a[0]+run,a[1]), B=P(a[0]+run,a[1]+rise);
  seg2(A,K,RUN,6,E(t,t0,t0+.8)); seg2(K,B,RISE,6,E(t,t0+.9,t0+1.7));
  if(lab&&t>t0+.8) tx(Math.max((A[0]+K[0])/2,A[0]+44),A[1]+(rise>=0?26:-12),"הולכים "+run,{"text-anchor":"middle","font-size":18,"font-weight":700,fill:RUN,direction:"rtl",opacity:pop(t,t0+.8)});
  if(lab&&t>t0+1.7) tx(K[0]+10,(K[1]+B[1])/2+6,(rise>=0?"עולים ":"יורדים ")+Math.abs(rise),{"text-anchor":"end","font-size":18,"font-weight":700,fill:RISE,direction:"rtl",opacity:pop(t,t0+1.7)}); }
function dot(p,l,o){ el("circle",{cx:p[0],cy:p[1],r:7,fill:INK,opacity:o??1}); if(l) tx(p[0]-10,p[1]-12,l,{"text-anchor":"end","font-size":18,"font-weight":700,fill:INK,direction:"ltr",opacity:o??1}); }
function mine(t,t0,wrong,why){ if(t<t0) return; const o=pop(t,t0);
  el("rect",{x:60,y:372,width:560,height:96,rx:14,fill:"rgba(217,59,48,.05)",stroke:"var(--bad)","stroke-width":2,"stroke-dasharray":"10 6",opacity:o});
  HR(600,404,"⚠ המוקש:",{"font-size":22,"font-weight":700,fill:"var(--bad)",opacity:o});
  const w=M(330,404,[[wrong,"var(--bad)"]],24,{opacity:o}); if(t>t0+.8){ const b=w.getBBox(); el("line",{x1:b.x,y1:b.y+b.height/2,x2:b.x+b.width*E(t,t0+.8,t0+1.4),y2:b.y+b.height/2,stroke:"var(--bad)","stroke-width":3}); }
  HC(340,448,why,{"font-size":21,opacity:pop(t,t0+1)}); }

const STEPS = [
{g:"למה צריך?", nm:"שתי רמפות", title:"איזו רמפה תלולה יותר?", key:"שיפוע = כמה עולים בכל צעד ימינה.", dur:12,
 cap:[[0,"לכיסא גלגלים בונים <b>רמפה</b>. שתי רמפות: איזו קשה יותר לעלות?"],[4,"בשתיהן הולכים <b>אותו מרחק</b> ימינה: 4 צעדים."],[7,"בכחולה עולים 2, באדומה עולים 4. <b>האדומה תלולה יותר</b>."],[9.5,"כמה עולים בכל צעד ימינה? זה <b>השיפוע</b>."]],
 note:"",
 draw(t){ const P=axes(120,420,50,0,8,0,6,pop(t,.1));
   seg2(P(0,0),P(4,2),LINE,7,E(t,.5,1.8)); seg2(P(4,0),P(8,4),"var(--bad)",7,E(t,1.2,2.5));
   if(t>4){ stair(P,[0,0],0,4,0,4,t); stair(P,[4,0],0,4,0,4.4,t); }
   if(t>7){ stair(P,[0,0],0,4,2,6.2,t); seg2(P(8,0),P(8,4),RISE,6,E(t,7,7.8)); }
   if(t>=9.5){ M(720,180,[["2 : 4 = ",INK],["½",LINE]],40,{opacity:pop(t,9.5)}); M(720,260,[["4 : 4 = ",INK],["1",ERRC()]],40,{opacity:pop(t,10)}); HC(720,330,"עולים : הולכים",{"font-size":24,"font-weight":700,opacity:pop(t,10.5)}); } }},

{g:"מה זה שיפוע?", nm:"המדרגות", title:"השיפוע הוא מדרגה שחוזרת על עצמה", key:"y = 2x + 1: בכל צעד ימינה עולים 2. השיפוע 2.", dur:15,
 cap:[[0,"הקו <b>y = 2x + 1</b>. נטייל עליו בצעדים."],[3,"צעד אחד ימינה (<b>הולכים 1</b>)..."],[4.5,"...ועולים חזרה לקו: <b>עולים 2</b>."],[7,"וככה בכל מקום על הקו: <b>אותה מדרגה בדיוק</b>."],[11,"שיפוע = עולים : הולכים = 2 : 1 = <b>2</b>. זה המספר שליד x!"]],
 note:"קו ישר = מדרגות שוות לכל אורכו. לכן יש לו שיפוע אחד.",
 draw(t){ const P=axes(110,440,46,0,5,0,8,pop(t,.1)); seg2(P(0,1),P(3.5,8),LINE,5,E(t,.4,1.8));
   stair(P,[0,1],0,1,2,3,t,true); stair(P,[1,3],0,1,2,7,t); stair(P,[2,5],0,1,2,8.2,t);
   M(700,110,[["y = ",INK],["2",RISE],["x + 1",INK]],46,{opacity:pop(t,.3)});
   if(t>=11){ M(700,230,[["m = ",INK],["2",RISE],[" : ",INK],["1",RUN],[" = 2",OK]],44,{opacity:pop(t,11)});
     el("ellipse",{cx:676,cy:96,rx:22,ry:28,fill:"none",stroke:OK,"stroke-width":3,opacity:pop(t,12)}); HC(700,320,"השיפוע הוא המספר שליד x",{"font-size":24,"font-weight":700,fill:OK,opacity:pop(t,12.5)}); } }},

{g:"מה זה שיפוע?", nm:"עולה, יורד, שטוח", title:"מה המספר מספר על הקו?", key:"גדול = תלול · חיובי = עולה · שלילי = יורד · אפס = שטוח", dur:14,
 cap:[[0,"שיפוע <b>3</b>: תלול מאוד."],[2.5,"שיפוע <b>1</b>: עולה באלכסון."],[5,"שיפוע <b>½</b>: עולה לאט."],[7.5,"שיפוע <b>0</b>: שטוח, לא עולה ולא יורד."],[10,"שיפוע <b>−1</b>: <em>יורד</em>! משמאל לימין הקו הולך למטה."]],
 note:"תמיד קוראים את הקו משמאל לימין, כמו מתמטיקה.",
 draw(t){ const P=axes(380,270,40,-5,5,-5,5,pop(t,.1));
   const L=[[3,"var(--bad)",0],[1,LINE,2.5],[.5,RISE,5],[0,RUN,7.5],[-1,MUL,10]];
   L.forEach(([m,c,t0],i)=>{ if(t<t0) return; const xa=m===0?-5:Math.max(-5,-5/Math.abs(m)), xb=-xa; seg2(P(xa,m*xa),P(xb,m*xb),c,4,E(t,t0,t0+.8));
     M(800,80+i*72,[["m = "+(m===.5?"½":m===-1?"−1":m),c]],32,{opacity:pop(t,t0)}); }); }},

{g:"שאלות", nm:"★ מהגרף", title:"★ קלה: מה השיפוע של הקו דרך A(1, 2) ו־B(3, 6)?", key:"הולכים 2, עולים 4. השיפוע: 4 : 2 = 2.", dur:16,
 cap:[[0,"על הגרף שתי נקודות: <b>A(1, 2)</b> ו־<b>B(3, 6)</b>."],[3,"מ־A הולכים ימינה עד מתחת ל־B: <b>2 צעדים</b>."],[5,"ועולים עד B: <b>4 צעדים</b>."],[7.5,"שיפוע = עולים : הולכים = 4 : 2 = <b>2</b>."],[11,"<em>המוקש:</em> להפוך: הולכים : עולים = 2 : 4 = ½. <b>עולים תמיד קודם</b>!"]],
 note:"משפט לזכור: \"קודם עולים במעלית, ואז הולכים\" — העולים בחלק העליון של השבר.",
 draw(t){ const P=axes(110,350,40,0,7,0,7,pop(t,.1)); seg2(P(0,0),P(3.5,7),LINE,4,E(t,.3,1.2));
   dot(P(1,2),"A(1, 2)",pop(t,.5)); dot(P(3,6),"B(3, 6)",pop(t,.7)); stair(P,[1,2],0,2,4,3,t,true);
   if(t>=7.5){ M(560,140,[["m = ",INK],["4",RISE],[" : ",INK],["2",RUN],[" = ",INK],["2",OK]],44,{opacity:pop(t,7.5)}); }
   if(t>=11){ el("rect",{x:420,y:200,width:500,height:110,rx:14,fill:"rgba(217,59,48,.05)",stroke:"var(--bad)","stroke-width":2,"stroke-dasharray":"10 6",opacity:pop(t,11)});
     HC(670,236,"⚠ המוקש: להפוך את השבר",{"font-size":22,"font-weight":700,fill:"var(--bad)",opacity:pop(t,11)});
     const w=M(670,284,[["2 : 4 = ½",ERRC()]],30,{opacity:pop(t,11.3)}); if(t>12){ const b=w.getBBox(); el("line",{x1:b.x,y1:b.y+b.height/2,x2:b.x+b.width*E(t,12,12.6),y2:b.y+b.height/2,stroke:"var(--bad)","stroke-width":3}); }
     HC(670,360,"עולים תמיד קודם: עולים : הולכים",{"font-size":24,"font-weight":700,fill:OK,opacity:pop(t,13)}); } }},

{g:"שאלות", nm:"★★ בלי גרף", title:"★★ בינונית: השיפוע בין A(1, 3) ל־B(5, 11), בלי גרף", key:"m = (11 − 3) : (5 − 1) = 8 : 4 = 2", dur:17,
 cap:[[0,"אין גרף? <b>מחשבים</b> את המדרגה מהמספרים."],[2.5,"עולים = הפרש ה־y: 11 − 3. הולכים = הפרש ה־x: 5 − 1."],[6.5,"עולים 8, הולכים 4."],[9.5,"<b>m = 2</b>. בדיקה: מ־A, 4 צעדים ימינה ו־8 למעלה מגיעים ל־B ✓"],[12.5,"<em>המוקש:</em> לחסר בסדר שונה למעלה ולמטה. <b>אותה נקודה ראשונה, בשני החיסורים</b>!"]],
 note:"הנוסחה: m = (y₂ − y₁) : (x₂ − x₁). הסדר חייב להיות זהה למעלה ולמטה.",
 draw(t){ solve(t,[{L:[["m",LINE]],R:[["(11 − 3)",RISE],[" : ",INK],["(5 − 1)",RUN]],t:2.5,ex:["עולים = הפרש y","הולכים = הפרש x"],why:["כך מוצאים את","המדרגה בלי גרף."]},
                   {L:[["m",LINE]],R:[["8",RISE],[" : ",INK],["4",RUN]],t:6,ex:["11 − 3 = 8","5 − 1 = 4"],why:["עולים 8,","הולכים 4."]},
                   {L:[["m",LINE]],R:[["2",OK]],t:8.5,fin:true,ex:["8 : 4 = 2"],why:["בכל צעד ימינה","עולים 2."]}],{fs:32,dy:64});
   mine(t,12.5,"(11 − 3) : (1 − 5) = −2","אותו סדר למעלה ולמטה!"); }},

{g:"שאלות", nm:"★★★ יורד", title:"★★★ קשה: השיפוע בין A(−2, 5) ל־B(2, −3)", key:"m = (−3 − 5) : (2 − (−2)) = −8 : 4 = −2", dur:19,
 cap:[[0,"נקודות עם <b>מספרים שליליים</b>. זהירות עם הסימנים!"],[2.5,"עולים: −3 − 5 = <b>−8</b>. מינוס = הקו <em>יורד</em> 8."],[6.5,"הולכים: 2 − (−2) = 2 + 2 = <b>4</b>."],[10,"m = −8 : 4 = <b>−2</b>. שיפוע שלילי = קו יורד ✓"],[13.5,"<em>המוקש:</em> 2 − (−2) = 0. <b>מינוס של מינוס הוא פלוס</b>: 2 + 2 = 4!"]],
 note:"בדיקת שפיות: B נמוכה מ־A והיא מימין לה, אז הקו יורד והשיפוע חייב לצאת שלילי.",
 draw(t){ solve(t,[{L:[["−3 − 5",RISE]],R:[["−8",RISE]],t:2.5,ex:["עולים: הפרש y","y של B פחות y של A"],why:["מינוס = הקו","יורד 8."]},
                   {L:[["2 − (−2)",RUN]],R:[["4",RUN]],t:6.5,ex:["הולכים: הפרש x","2 − (−2) = 2 + 2"],why:["מינוס של מינוס","הוא פלוס."]},
                   {L:[["m",LINE]],R:[["−8",RISE],[" : ",INK],["4",RUN]],t:8.8,ex:["עולים : הולכים"],why:["אותו סדר","למעלה ולמטה."]},
                   {L:[["m",LINE]],R:[["−2",OK]],t:10,fin:true,ex:["−8 : 4 = −2"],why:["שלילי = הקו יורד.","מתאים ל־A ול־B ✓"]}]);
   mine(t,13.5,"2 − (−2) = 0","מינוס של מינוס = פלוס: 2 + 2 = 4"); }},

{g:"סיכום", nm:"3 המוקשים", title:"סיכום: שלושת המוקשים של שיפוע", key:"עולים קודם · אותו סדר בחיסור · מינוס של מינוס = פלוס", dur:14,
 cap:[[0,"מוקש 1: להפוך — הולכים : עולים. <b>עולים תמיד קודם</b>."],[4,"מוקש 2: לחסר בסדר שונה למעלה ולמטה."],[8,"מוקש 3: <b>מינוס של מינוס</b> — שוכחים שזה פלוס."],[11,"ובדיקת שפיות: קו <b>יורד</b> ⇐ שיפוע <b>שלילי</b>."]],
 note:"אפשר להשתמש בצעד הזה ככרטיס יציאה: לכל מוקש התלמידים כותבים דוגמה משלהם.",
 draw(t){ const L=[["1","להפוך את השבר","2 : 4 ✗",0],["2","סדר שונה בחיסור","(11 − 3) : (1 − 5) ✗",4],["3","מינוס של מינוס","2 − (−2) = 0 ✗",8]];
   L.forEach(([n,h,m,t0],i)=>{ if(t<t0) return; const y=110+i*110, o=pop(t,t0);
     el("rect",{x:60,y:y-50,width:840,height:90,rx:16,fill:"rgba(217,59,48,.05)",stroke:"var(--bad)","stroke-width":2,opacity:o});
     HR(880,y+4,"⚠ מוקש "+n+": "+h,{"font-size":26,"font-weight":700,opacity:o}); M(240,y+4,[[m,ERRC()]],24,{opacity:o}); });
   if(t>=11){ el("rect",{x:160,y:400,width:640,height:64,rx:14,fill:"none",stroke:OK,"stroke-width":3,opacity:pop(t,11)}); HC(480,442,"✓ בדיקה: קו יורד ⇐ שיפוע שלילי",{"font-size":24,"font-weight":700,fill:OK,opacity:pop(t,11)}); } }},

{g:"סיכום", nm:"כרטיס יציאה", title:"כרטיס יציאה: השיפוע בין A(0, 4) ל־B(3, 10)", key:"m = (10 − 4) : (3 − 0) = 6 : 3 = 2", dur:15,
 cap:[[0,"פתרו במחברת: השיפוע בין <b>A(0, 4)</b> ל־<b>B(3, 10)</b>. יש לכם 30 שניות."],[6,"עולים: 10 − 4 = 6. הולכים: 3 − 0 = 3."],[9,"m = 6 : 3 = <b>2</b>."],[12,"בונוס: A על ציר y, אז הקו הוא <b>y = 2x + 4</b>!"]],
 note:"עצרו את הדף (רווח) בזמן שהתלמידים פותרים.",
 draw(t){ if(t<6){ M(480,140,[["A(0, 4) , B(3, 10)",INK]],56,{opacity:pop(t,.2)});
     el("circle",{cx:480,cy:300,r:52,fill:"none",stroke:"var(--grid)","stroke-width":8});
     el("circle",{cx:480,cy:300,r:52,fill:"none",stroke:XC,"stroke-width":8,pathLength:1,"stroke-dasharray":`${seg(t,.5,6)} 1`,transform:"rotate(-90 480 300)"});
     HC(480,308,"חושבים...",{"font-size":20,fill:MU}); return; }
   solve(t,[{L:[["m",LINE]],R:[["(10 − 4)",RISE],[" : ",INK],["(3 − 0)",RUN]],t:0,ex:["עולים: הפרש y","הולכים: הפרש x"],why:["אותו סדר","למעלה ולמטה."]},
            {L:[["m",LINE]],R:[["6",RISE],[" : ",INK],["3",RUN]],t:6.5,ex:["10 − 4 = 6","3 − 0 = 3"],why:["עולים 6,","הולכים 3."]},
            {L:[["m",LINE]],R:[["2",OK]],t:9,fin:true,ex:["6 : 3 = 2","בונוס: y = 2x + 4"],why:["A על ציר y:","זו נקודת החיתוך."]}]); }}
];
function ERRC(){ return "var(--bad)"; }
function wrapMath(h){ return String(h).split(/(<[^>]+>)/).map(p=>p.startsWith("<")?p:p.replace(/[+\-−]?[0-9xyma-zA-Z²₁₂½(][0-9xyma-zA-Z²₁₂½\s+\-−·:=(),✓/.]*[0-9xyma-zA-Z²₁₂½)✓]/g,m=>/[+\-−·:=]|\(.*,/.test(m)?'<bdi dir="ltr">'+m+'</bdi>':m)).join(""); }
STEPS.forEach(s=>{ s.cap=s.cap.map(([a,b])=>[a,wrapMath(b)]); s.keyH=wrapMath(s.key); });
