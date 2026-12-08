/* ---- מספרים מכוונים: חיסור חוזר ---- */
const NEG="var(--opt)", POS="var(--ele)";
function nline(ox,oy,s,a,b,op,step){ const g=el("g",{opacity:op??1});
  el("line",{x1:ox+a*s-10,y1:oy,x2:ox+b*s+10,y2:oy,stroke:INK,"stroke-width":3},g);
  for(let v=a;v<=b;v++){ const big=v%(step||7)===0; el("line",{x1:ox+v*s,y1:oy-(big?10:5),x2:ox+v*s,y2:oy+(big?10:5),stroke:big?INK:"var(--grid)","stroke-width":big?2.5:1.5},g);
    if(big) tx(ox+v*s,oy+34,v<0?"−"+(-v):String(v),{"text-anchor":"middle","font-size":20,"font-weight":v===0?700:400,fill:v===0?INK:MU,direction:"ltr"},g); }
  return v=>ox+v*s; }
/* קפיצה על הציר: מ־v0 ל־v1, קשת + כדור */
function hop(X,oy,v0,v1,t,t0,col,lab){ const u=E(t,t0,t0+.9); if(u<=0) return; const x0=X(v0), x1=X(v1), h=Math.min(70,Math.abs(x1-x0)*.45);
  el("path",{d:`M${x0},${oy-4} Q${(x0+x1)/2},${oy-4-2*h} ${x1},${oy-4}`,fill:"none",stroke:col,"stroke-width":3.5,pathLength:1,"stroke-dasharray":`${u} 1`,"marker-end":u>=1?"url(#ah)":null});
  if(lab&&u>=1) tx((x0+x1)/2,oy-h-14,lab,{"text-anchor":"middle","font-size":20,"font-weight":700,fill:col,direction:"ltr"}); }
function ball(X,oy,t,path,col){ let v=path[0][1]; for(const [t0,v1] of path.slice(1)){ const u=E(t,t0,t0+.9); if(u>0) v=v+(v1-v)*u; }
  el("circle",{cx:X(v),cy:oy-4,r:11,fill:col||XC,stroke:"var(--panel)","stroke-width":2}); }
function mine(t,t0,wrong,why){ if(t<t0) return; const o=pop(t,t0); (window.__say=window.__say||[]).push("שימו לב, מוקש. "+wrong+" זו טעות. "+why);
  el("rect",{x:40,y:374,width:600,height:96,rx:14,fill:"rgba(217,59,48,.05)",stroke:"var(--bad)","stroke-width":2,"stroke-dasharray":"10 6",opacity:o});
  HR(620,406,"⚠ המוקש:",{"font-size":22,"font-weight":700,fill:"var(--bad)",opacity:o});
  const w=M(330,406,[[wrong,"var(--bad)"]],26,{opacity:o}); if(t>t0+.8){ const b=w.getBBox(); el("line",{x1:b.x,y1:b.y+b.height/2,x2:b.x+b.width*E(t,t0+.8,t0+1.4),y2:b.y+b.height/2,stroke:"var(--bad)","stroke-width":3}); }
  HC(340,450,why,{"font-size":21,opacity:pop(t,t0+1)}); }
function note(t,t0,parts,y){ if(t<t0) return; const o=pop(t,t0);
  el("rect",{x:40,y:(y||250)-40,width:600,height:58,rx:12,fill:"rgba(255,200,97,.10)",stroke:XC,"stroke-width":2,opacity:o});
  HR(620,(y||250)-4,"שימו לב:",{"font-size":20,"font-weight":700,fill:XC,opacity:o}); M(300,(y||250),parts,28,{opacity:o}); }

const STEPS = [
{g:"למה צריך?", nm:"הצוללת", title:"צוללת יורדת 7 מטר, ועוד 7, ועוד 7", key:"יורדים 7 שלוש פעמים: מגיעים ל־21− (21 מטר מתחת לפני הים)", dur:13,
 cap:[[0,"צוללת על פני הים: <b>גובה 0</b>"],[2,"היא יורדת <b>7 מטר</b>: עכשיו היא ב־<b>−7</b>"],[4.2,"יורדת עוד 7: <b>−14</b>. עוד 7: <b>−21</b>"],[7.5,"כך כותבים את זה בחשבון: <b>−7 − 7 − 7 = −21</b>"],[10,"כל ירידה מזיזה <b>שמאלה</b> על הציר. אף פעם לא ימינה!"]],
 note:"שאלת פתיחה לכיתה: האם אפשר לרדת שלוש פעמים ולהגיע למעלה? (לא!) כך מכינים את המוקש",
 draw(t){ const X=nline(780,300,30,-24,4,pop(t,.1));
   el("rect",{x:60,y:120,width:880,height:6,fill:NEG,opacity:.35*pop(t,.2)}); HR(930,110,"פני הים",{"font-size":18,fill:NEG,opacity:pop(t,.2)});
   hop(X,300,0,-7,t,2,NEG,"− 7"); hop(X,300,-7,-14,t,4.2,NEG,"− 7"); hop(X,300,-14,-21,t,5.6,NEG,"− 7");
   ball(X,300,t,[[0,0],[2,-7],[4.2,-14],[5.6,-21]]);
   if(t>=7.5) M(480,420,[["−7",NEG],[" − 7",NEG],[" − 7",NEG],[" = ",INK],["−21",OK]],50,{opacity:pop(t,7.5)});
   if(t>=10){ el("path",{d:"M520,190 L360,190",stroke:XC,"stroke-width":5,"marker-end":"url(#ah)",opacity:pop(t,10)}); HC(660,197,"יורדים = שמאלה",{"font-size":24,"font-weight":700,fill:XC,opacity:pop(t,10)}); } }},

{g:"התרגיל", nm:"★ −7 − 7 − 7", title:"★ קלה: −7 − 7 − 7 = ?", key:"−7 − 7 − 7 = (−7) + (−7) + (−7) = −21", dur:20,
 cap:[[0,"התרגיל: <b>−7 − 7 − 7</b>. מתחילים ב־−7 על הציר"],[2,"<b>−7 − 7</b>: עוד ירידה של 7 שמאלה. מגיעים ל־<b>−14</b>"],[5.5,"<b>−14 − 7</b>: עוד 7 שמאלה. מגיעים ל־<b>−21</b>"],[9,"<b>שימו לב:</b> כל מינוס שייך ל־7 שאחריו. זה חיבור של שלושה חובות: (−7) + (−7) + (−7)"],[13,"<em>המוקש:</em> \"מינוס מינוס זה פלוס\" ⇐ 14. <b>אין כאן שני מינוסים צמודים!</b>"]],
 note:"בקשו מהתלמידים לומר בקול: \"חוב של 7, ועוד חוב של 7, ועוד חוב של 7\" — ואז לשאול: האם יכול לצאת פלוס?",
 draw(t){ solve(t,[{L:[["−7 − 7",NEG],[" − 7",INK]],R:[["−14",NEG],[" − 7",INK]],t:2,ex:["−7 − 7 = −14","עוד 7 שמאלה"],why:["חוב 7 ועוד חוב 7","הם חוב 14"]},
                   {L:[["",INK]],R:[["−21",OK]],t:5.5,fin:true,ex:["−14 − 7 = −21","עוד 7 שמאלה"],why:["שלוש ירידות של 7","בסך הכול 21 למטה"]}]);
   note(t,9,[["(−7)",NEG],[" + ",INK],["(−7)",NEG],[" + ",INK],["(−7)",NEG]],262);
   const X=nline(600,320,25,-23,1,pop(t,.2));
   hop(X,320,-7,-14,t,2.2,NEG); hop(X,320,-14,-21,t,5.7,NEG); ball(X,320,t,[[0,-7],[2.2,-14],[5.7,-21]]);
   if(t>=13){ el("rect",{x:0,y:220,width:650,height:140,fill:"var(--panel)",opacity:.9*pop(t,13)}); mine(t,13,"−7 − 7 = +14","אין כאן מינוס של מינוס. יורדים, לא עולים!"); } }},

{g:"המוקש", nm:"מינוס מינוס?", title:"מתי \"מינוס מינוס\" באמת נהיה פלוס?", key:"רק כשמחסרים מספר שלילי: 7 − (−7) = 14. ב־−7 − 7 אין מינוס של מינוס", dur:17,
 cap:[[0,"למעלה: <b>−7 − 7</b>. שני מספרים, ולכל אחד המינוס שלו. יורדים פעמיים ⇐ <b>−14</b>"],[5,"למטה: <b>7 − (−7)</b>. כאן מחסרים <b>מספר שלילי</b>: מורידים חוב"],[9,"להוריד חוב = <b>להרוויח</b>. עולים ימינה ⇐ <b>14</b>"],[13,"הכלל \"מינוס מינוס = פלוס\" עובד <b>רק כשהמינוסים צמודים</b>: −(−7)"]],
 note:"מבחן מהיר: כסו את המספרים והשאירו רק סימנים. יש שני מינוסים צמודים (−(−)? רק אז מתהפכים",
 draw(t){ const X=nline(560,150,22,-16,16,pop(t,.1));
   M(150,100,[["−7",NEG],[" − 7",NEG]],34,{opacity:pop(t,.2)}); hop(X,150,0,-7,t,1,NEG); hop(X,150,-7,-14,t,2.5,NEG); ball(X,150,t,[[0,0],[1,-7],[2.5,-14]],NEG);
   if(t>=3.6) M(150,195,[["= −14",OK]],32,{opacity:pop(t,3.6)});
   if(t>=5){ const Y=nline(560,350,22,-16,16,pop(t,5)); M(150,300,[["7",POS],[" − (−7)",XC]],34,{opacity:pop(t,5)});
     hop(Y,350,0,7,t,5.6,POS); hop(Y,350,7,14,t,9,XC,"+7"); ball(Y,350,t,[[5.6,0],[5.6,0],[6.5,7],[9,14]],POS);
     if(t>=10) M(150,395,[["= 14",OK]],32,{opacity:pop(t,10)}); }
   if(t>=13){ el("rect",{x:200,y:430,width:560,height:56,rx:14,fill:"none",stroke:XC,"stroke-width":3,opacity:pop(t,13)});
     HC(480,466,"מינוס צמוד למינוס −(−7) ⇐ פלוס",{"font-size":24,"font-weight":700,fill:XC,opacity:pop(t,13)}); } }},

{g:"התרגיל", nm:"★★ חיבור חוזר", title:"★★ בינונית: −5 − 5 − 5 − 5 = ?", key:"ארבע ירידות של 5: 4 · (−5) = −20", dur:16,
 cap:[[0,"ארבע ירידות של 5. במקום לקפוץ 4 פעמים — <b>כפל</b>!"],[3,"ארבע פעמים חוב של 5: <b>4 · (−5)</b>"],[6.5,"4 · 5 = 20, והחוב נשאר חוב: <b>−20</b>"],[10,"<em>המוקש:</em> לשכוח את הסימן ולכתוב 20. <b>ירדנו — אז התשובה שלילית!</b>"]],
 note:"הרעיון המתמטי: חיבור חוזר הוא כפל — גם במספרים שליליים. זה מכין את חוקי הכפל של מספרים מכוונים",
 draw(t){ solve(t,[{L:[["−5 − 5 − 5 − 5",NEG]],R:[["4",MUL],[" · ",INK],["(−5)",NEG]],t:3,ex:["4 ירידות של 5","= 4 · (−5)"],why:["חיבור חוזר","הוא כפל"]},
                   {L:[["",INK]],R:[["−20",OK]],t:6.5,fin:true,ex:["4 · 5 = 20","הסימן: מינוס"],why:["ירדנו 4 פעמים,","אז נשארנו בחוב"]}]);
   const X=nline(600,300,25,-22,1,pop(t,.2),5); [0,1,2,3].forEach(k=>hop(X,300,-5*k,-5*k-5,t,.6+k*.5,NEG));
   ball(X,300,t,[[0,0],[.6,-5],[1.1,-10],[1.6,-15],[2.1,-20]]);
   mine(t,10,"−5 − 5 − 5 − 5 = 20","ירדנו 4 פעמים, לכן התשובה שלילית"); }},

{g:"התרגיל", nm:"★★★ מלכודת", title:"★★★ קשה: −7 − (−7) − 7 = ?", key:"−7 − (−7) − 7 = −7 + 7 − 7 = −7", dur:20,
 cap:[[0,"כאן <b>יש</b> מינוס צמוד למינוס: <b>−(−7)</b>. רק הוא מתהפך!"],[2,"−(−7) הופך ל־<b>+7</b>. שאר המינוסים נשארים"],[6,"−7 + 7 = <b>0</b> (חוב ומקבילו מתבטלים)"],[9.5,"0 − 7 = <b>−7</b>"],[13,"<em>המוקש:</em> להפוך <b>כל</b> מינוס לפלוס. רק המינוס שלפני הסוגריים מתהפך!"]],
 note:"אסטרטגיה: לפני שפותרים — מקיפים בעיגול רק את \"−(−\". כל השאר לא משתנה",
 draw(t){ solve(t,[{L:[["−7",NEG],[" − (−7)",XC],[" − 7",NEG]],R:[["−7",NEG],[" + 7",XC],[" − 7",NEG]],t:2,ex:["−(−7) = +7","רק שם מתהפכים"],why:["להוריד חוב","= להרוויח"]},
                   {L:[["",INK]],R:[["0",INK],[" − 7",NEG]],t:6,ex:["−7 + 7 = 0"],why:["חוב 7 ורווח 7","מתבטלים"]},
                   {L:[["",INK]],R:[["−7",OK]],t:9.5,fin:true,ex:["0 − 7 = −7"],why:["מאפס יורדים","עוד 7 שמאלה"]}]);
   if(t>=1&&t<13){ el("ellipse",{cx:250,cy:82,rx:62,ry:30,fill:"none",stroke:XC,"stroke-width":3,opacity:pop(t,1)}); }
   mine(t,13,"−7 + 7 + 7 = 7","רק המינוס שלפני הסוגריים מתהפך"); }},

{g:"סיכום", nm:"כרטיס יציאה", title:"כרטיס יציאה: −8 − 8 − 8 = ?   ·   −8 − (−8) = ?", key:"−8 − 8 − 8 = −24 · −8 − (−8) = 0", dur:16,
 cap:[[0,"פתרו במחברת את שני התרגילים. יש לכם 30 שניות. בדקו: איפה יש מינוס צמוד למינוס?"],[7,"<b>−8 − 8 − 8</b>: שלוש ירידות של 8 ⇐ <b>−24</b>. אין מינוס צמוד"],[11,"<b>−8 − (−8)</b>: כאן יש! −8 + 8 = <b>0</b>"]],
 note:"עצרו את הדף (רווח) בזמן שהתלמידים פותרים. תלמיד שכתב +24 — חזרו איתו לצוללת",
 draw(t){ if(t<7){ M(300,140,[["−8 − 8 − 8 = ?",NEG]],48,{opacity:pop(t,.2)}); M(660,140,[["−8 − (−8) = ?",XC]],48,{opacity:pop(t,.4)});
     el("circle",{cx:480,cy:300,r:52,fill:"none",stroke:"var(--grid)","stroke-width":8});
     el("circle",{cx:480,cy:300,r:52,fill:"none",stroke:XC,"stroke-width":8,pathLength:1,"stroke-dasharray":`${seg(t,.5,7)} 1`,transform:"rotate(-90 480 300)"});
     HC(480,308,"חושבים..",{"font-size":20,fill:MU}); return; }
   M(480,130,[["−8 − 8 − 8 = ",NEG],["−24",OK]],46,{opacity:pop(t,7)}); HC(480,185,"שלוש ירידות של 8 · אין מינוס צמוד",{"font-size":22,fill:MU,opacity:pop(t,7.5)});
   if(t>=11){ M(480,290,[["−8 − (−8) = ",XC],["0",OK]],46,{opacity:pop(t,11)}); HC(480,345,"−(−8) = +8 · חוב ורווח מתבטלים",{"font-size":22,fill:MU,opacity:pop(t,11.5)});
     el("rect",{x:200,y:400,width:560,height:60,rx:14,fill:"none",stroke:OK,"stroke-width":3,opacity:pop(t,13)}); HC(480,438,"✓ מינוס מתהפך רק כשהוא צמוד למינוס",{"font-size":24,"font-weight":700,fill:OK,opacity:pop(t,13)}); } }}
];
function ERRC(){ return "var(--bad)"; }
function wrapMath(h){ return String(h).split(/(<[^>]+>)/).map(p=>p.startsWith("<")?p:p.replace(/[+\-−]?[0-9xyma-zA-Z²₁₂½(][0-9xyma-zA-Z²₁₂½\s+\-−·:=(),✓/.?]*[0-9xyma-zA-Z²₁₂½)✓?]/g,m=>/[+\-−·:=]|\(.*,/.test(m)?'<bdi dir="ltr">'+m+'</bdi>':m)).join(""); }
STEPS.forEach(s=>{ s.cap=s.cap.map(([a,b])=>[a,wrapMath(b)]); s.keyH=wrapMath(s.key); });
