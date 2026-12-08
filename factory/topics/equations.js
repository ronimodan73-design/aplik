/* ============================================================================
   קובץ נושא: משוואות  (מפעל "קובץ נושא" – פיילוט, 8.12.2026)
   קובץ אחד לנושא → כל התוצרים. כאן נכתבים פעם אחת: הרעיון הגדול, הסולם המדורג
   (מעט → ביסוס → טיפוס צ'יק צ'אק), שאלה אחורה, ו"איפה עוד פגשנו אותו".
   בקרת ברירת מחדל לדף הדפסה: רמת כנות (ראו TOPIC.print).
   בנייה:  cd factory/boards && python3 build.py topic:equations
   ============================================================================ */
const TOPIC = {
  id: "equations", name: "משוואות", grades: ["ז׳", "ח׳"],
  idea: "שומרים על שוויון: מה שעושים לאגף אחד — עושים גם לשני",
  skills: ["תהליכית", "סימון", "פיצוח"],
  /* הסולם: [מאגר, מספר תרגיל במאגר]. מאגרים = קובצי steps קיימים, בלי לכתוב מחדש */
  ladder: [["eqas",0],["eqas",1],["eq8",0],            // ★ מעט: פעולה אחת, ואז שתיים
           ["eqas",2],["@","pilug"],["eq8",2],["eq8b",3],["eq8b",4], // ★★ ביסוס: x חסר, למה פותחים סוגריים, סוגריים, x בשני אגפים, תשובה שלילית
           ["eqas",4],["like",0],["eq8b",6],["eq8",4]],  // ★★★ טיפוס: b במקום x, למה מכנסים (מהלוח הקיים), כינוס+פילוג, שאלה מילולית
  print: { level: "כנות", note: "דף הדפסה: אותו סולם, ברמת מבחן כנות, מיושר לימין, שורות כתיבה" }
};

/* שבר אמיתי: מונה מעל מכנה (אף פעם לא לוכסן) */
function FR(x,y,n,d,c,o){ M(x,y-14,[[n,c||INK]],32,{opacity:o}); el("line",{x1:x-18,y1:y-4,x2:x+18,y2:y-4,stroke:c||INK,"stroke-width":3,opacity:o}); M(x,y+28,[[d,c||INK]],32,{opacity:o}); }
function SAY(t,t0,s){ if(t<t0) return; (window.__say=window.__say||[]).push(s); }

const T_IDEA = {g:"הרעיון", nm:"הרעיון הגדול", title:"הרעיון הגדול: שומרים על שוויון", key:"מה שעושים לאגף אחד — עושים גם לשני", dur:13, cap:[[0,""]], note:"",
 draw(t){ const o1=pop(t,.2), o2=pop(t,3), o3=pop(t,6.5), o4=pop(t,9.5);
   M(330,120,[["x",XC],[" + 6",OPC],[" = ",INK],["7",INK]],46,{opacity:o1});
   HC(330,175,"שני האגפים שווים זה לזה",{"font-size":24,opacity:o1});
   if(t>=3){ M(330,250,[["x",XC],[" + 6 − 6",OPC],[" = ",INK],["7 − 6",OPC]],42,{opacity:o2}); HC(330,300,"מורידים 6 משני האגפים, ולכן השוויון נשמר",{"font-size":24,opacity:o2}); }
   if(t>=6.5){ M(330,375,[["x",XC],[" = ",INK],["1",OK]],48,{opacity:o3}); }
   if(t>=9.5){ el("rect",{x:40,y:410,width:600,height:72,rx:14,fill:"#F4F6F9",stroke:"var(--grid)","stroke-width":2,opacity:o4});
     HC(340,440,"אומרים בקול: מה מפריע ל־x? מה הפעולה ההפוכה?",{"font-size":24,"font-weight":700,opacity:o4});
     HC(340,470,"ועושים אותה בשני האגפים.",{"font-size":24,opacity:o4}); }
   HR(940,90,"מה הרעיון?",{"font-size":29,"font-weight":700,opacity:o1}); HR(940,135,"משוואה היא שוויון.",{"font-size":25,opacity:o1});
   HR(940,175,"כדי לא לשבור אותו —",{"font-size":25,opacity:o2}); HR(940,215,"כל פעולה נעשית",{"font-size":25,opacity:o2}); HR(940,255,"בשני האגפים.",{"font-size":25,opacity:o2});
   SAY(t,.2,"הרעיון הגדול: משוואה היא שוויון. מה שעושים לאגף אחד, עושים גם לשני.");
 }};

const T_BACK = {g:"★★★ אחורה", nm:"אחורה: מהפתרון למשוואה", title:"★★★ אחורה: בונים משוואה שהפתרון שלה x = 4", key:"x = 4 ⇐ ·3 ⇐ 3x = 12 ⇐ +2 ⇐ 3x + 2 = 14", dur:20, cap:[[0,""]], note:"",
 draw(t){ const L=[[0,[["x",XC],[" = ",INK],["4",OK]],""],[3,[["3x",XC],[" = ",INK],["12",INK]],"│ ·3"],[6.5,[["3x",XC],[" + 2",OPC],[" = ",INK],["14",INK]],"│ +2"]];
   L.forEach(([t0,p,op],i)=>{ if(t<t0) return; const o=pop(t,t0); M(300,110+i*80,p,44,{opacity:o}); if(op) M(520,110+i*80,[[op,OPC]],34,{opacity:o}); });
   HR(940,90,"מה עשינו?",{"font-size":29,"font-weight":700,opacity:pop(t,.2)});
   if(t>=3) HR(940,135,"כפלנו ב־3 את שני האגפים",{"font-size":25,opacity:pop(t,3)});
   if(t>=6.5) HR(940,180,"הוספנו 2 לשני האגפים",{"font-size":25,opacity:pop(t,6.5)});
   if(t>=9.5){ HR(940,240,"למה?",{"font-size":29,"font-weight":700,opacity:pop(t,9.5)}); HR(940,285,"שמרנו על שוויון,",{"font-size":25,opacity:pop(t,9.5)}); HR(940,325,"אז הפתרון נשאר 4.",{"font-size":25,opacity:pop(t,9.5)});
     HR(940,375,"לפתור = ללכת אחורה:",{"font-size":25,opacity:pop(t,11)}); HR(940,415,"מורידים 2, ואז מחלקים ב־3",{"font-size":25,opacity:pop(t,11)}); }
   if(t>=12.5){ const o=pop(t,12.5); HR(620,375,"בדיקה:",{"font-size":22,"font-weight":700,fill:OK,opacity:o}); M(330,375,[["3·4 + 2 = 14 ✓",OK]],30,{opacity:o}); }
   if(t>=15){ const o=pop(t,15); el("rect",{x:40,y:400,width:600,height:84,rx:14,fill:"#FDF2F1",stroke:"var(--bad)","stroke-width":2,"stroke-dasharray":"10 6",opacity:o});
     HR(620,432,"⚠ המוקש:",{"font-size":22,"font-weight":700,fill:"var(--bad)",opacity:o}); M(330,432,[["3x = 4",OPC]],28,{opacity:o});
     HC(340,468,"כפלו רק אגף אחד — השוויון נשבר",{"font-size":22,opacity:o}); }
   SAY(t,.2,"אחורה: מתחילים מהפתרון x שווה 4, ובונים משוואה. כופלים ב־3 את שני האגפים, ומוסיפים 2 לשני האגפים.");
 }};

const T_TRY = {g:"★★★ אחורה", nm:"תורכם: בנו משוואה", title:"תורכם: בנו משוואה שהפתרון שלה x = −2", key:"למשל 2x + 5 = 1", dur:12, cap:[[0,""]], note:"",
 draw(t){ M(330,130,[["x",XC],[" = ",INK],["−2",OK]],52,{opacity:pop(t,.2)});
   HC(330,200,"בחרו פעולה, עשו אותה בשני האגפים — ועוד אחת.",{"font-size":25,opacity:pop(t,1)});
   HC(330,240,"יש הרבה תשובות נכונות!",{"font-size":25,"font-weight":700,opacity:pop(t,1.5)});
   if(t>=6){ const o=pop(t,6); HC(330,310,"למשל:",{"font-size":24,opacity:o}); M(330,360,[["2x",XC],[" + 5",OPC],[" = ",INK],["1",INK]],42,{opacity:o}); }
   if(t>=8.5){ const o=pop(t,8.5); HR(620,430,"בדיקה:",{"font-size":22,"font-weight":700,fill:OK,opacity:o}); M(330,430,[["2·(−2) + 5 = 1 ✓",OK]],30,{opacity:o}); }
   HR(940,90,"איך בודקים?",{"font-size":29,"font-weight":700,opacity:pop(t,.2)}); HR(940,135,"מציבים מינוס 2 במקום x",{"font-size":25,opacity:pop(t,.2)}); HR(940,175,"ובודקים ששני האגפים",{"font-size":25,opacity:pop(t,.2)}); HR(940,215,"יוצאים שווים.",{"font-size":25,opacity:pop(t,.2)});
   SAY(t,.2,"תורכם: בנו משוואה שהפתרון שלה x שווה מינוס 2. בודקים בהצבה.");
 }};

const T_WHERE = {g:"איפה עוד?", nm:"איפה עוד פגשנו את הרעיון?", title:"איפה עוד פגשנו את \"שומרים על שוויון\"?", key:"שברים שקולים · יחס · מערכות משוואות", dur:12, cap:[[0,""]], note:"",
 draw(t){ const o1=pop(t,.3), o2=pop(t,4), o3=pop(t,7.5);
   FR(150,140,"2","3",INK,o1); M(205,140,[["=",INK]],34,{opacity:o1}); FR(260,140,"4","6",INK,o1);
   HR(620,140,"שברים שקולים: כופלים",{"font-size":24,opacity:o1}); HR(620,175,"מונה ומכנה באותו מספר",{"font-size":24,opacity:o1});
   if(t>=4){ M(200,270,[["2 : 3",INK],["  =  ",INK],["6 : 9",INK]],38,{opacity:o2}); HR(620,265,"יחס: מרחיבים את שני",{"font-size":24,opacity:o2}); HR(620,300,"החלקים באותו גורם",{"font-size":24,opacity:o2}); }
   if(t>=7.5){ M(200,390,[["2x + y = 7",INK]],34,{opacity:o3}); HR(620,385,"מערכות משוואות (ח׳):",{"font-size":24,opacity:o3}); HR(620,420,"אותו חוק בכל משוואה",{"font-size":24,opacity:o3}); }
   HR(940,90,"החוט המקשר",{"font-size":29,"font-weight":700,opacity:o1}); HR(940,135,"בכל המקומות האלה",{"font-size":25,opacity:o1}); HR(940,175,"משנים את הצורה —",{"font-size":25,opacity:o2}); HR(940,215,"ולא את הערך.",{"font-size":25,"font-weight":700,opacity:o2});
   SAY(t,.3,"איפה עוד פגשנו את הרעיון? בשברים שקולים, ביחס, ובמערכות משוואות. משנים את הצורה ולא את הערך.");
 }};

/* מושג לפני כלל: מה זה שבר, ולמה צמצום לא משנה את הערך — לא מקצרים בהבנת שברים */
function BAR(x,y,w,n,k,c,o){ const sw=w/n; for(let i=0;i<n;i++) el("rect",{x:x+w-(i+1)*sw,y,width:sw,height:46,fill:i<k?(c||"#FFE3A8"):"#fff",stroke:INK,"stroke-width":2,opacity:o}); }
const T_FRAC = {g:"איפה עוד?", nm:"מה זה שבר?", title:"מה זה שבר? המכנה והמונה — ולמה צמצום לא משנה את הכמות", key:"ארבע שישיות = שני שלישים", dur:22, cap:[[0,""]], note:"",
 draw(t){ const o1=pop(t,.3), o2=pop(t,6), o3=pop(t,11), o4=pop(t,15.5);
   FR(585,105,"4","6",INK,o1); BAR(60,80,460,6,4,null,o1);
   if(t>=6){ FR(585,205,"2","3",OK,o2); BAR(60,180,460,3,2,"#C9EFD6",o2); HC(290,262,"מאחדים כל שני חלקים לחלק אחד — הכמות לא זזה",{"font-size":22,opacity:o2}); }
   if(t>=11){ HC(330,310,"שלוש משמעויות לאותו שבר:",{"font-size":24,"font-weight":700,opacity:o3});
     HR(620,350,"1. חלק משלם: 2 חלקים מתוך 3 חלקים שווים",{"font-size":22,opacity:o3});
     HR(620,390,"2. חלק מכמות: שני שלישים מ־12 ילדים הם 8 ילדים",{"font-size":22,opacity:pop(t,12.5)});
     HR(620,430,"3. מנה (חילוק): 2 פיצות לחלק שווה בין 3 ילדים",{"font-size":22,opacity:pop(t,14)}); }
   if(t>=15.5){ HC(400,475,"וגם יחס — אותו מספר בכל המשמעויות",{"font-size":22,fill:OK,"font-weight":700,opacity:o4}); M(150,475,[["2 : 3",OK]],30,{opacity:o4}); }
   HR(940,90,"מה המכנה אומר?",{"font-size":28,"font-weight":700,opacity:o1}); HR(940,130,"לכמה חלקים שווים",{"font-size":24,opacity:o1}); HR(940,165,"חילקנו את השלם.",{"font-size":24,opacity:o1});
   HR(940,215,"מה המונה אומר?",{"font-size":28,"font-weight":700,opacity:o1}); HR(940,255,"כמה חלקים לקחנו.",{"font-size":24,opacity:o1});
   if(t>=6){ HR(940,315,"צמצום ב־2:",{"font-size":26,"font-weight":700,opacity:o2}); HR(940,355,"כל חלק גדל פי 2",{"font-size":24,opacity:o2}); HR(940,390,"ולכן צריך פי 2",{"font-size":24,opacity:o2}); HR(940,425,"פחות חלקים.",{"font-size":24,opacity:o2}); HR(940,465,"הכמות נשארת.",{"font-size":24,"font-weight":700,fill:OK,opacity:o2}); }
   SAY(t,.3,"מה זה שבר? המכנה אומר לכמה חלקים שווים חילקנו את השלם. המונה אומר כמה חלקים לקחנו.");
   SAY(t,6,"כשמצמצמים ב־2, כל חלק גדל פי 2, ולכן צריך פי 2 פחות חלקים. הכמות הצבועה לא משתנה.");
   SAY(t,11,"לשבר יש כמה משמעויות: חלק משלם, חלק מכמות, ומנה, כלומר תוצאה של חילוק.");
 }};

const T_WHY = {g:"איפה עוד?", nm:"למה זה אותו דבר?", title:"למה זה אותו דבר? צמצום והרחבה = שומרים על שוויון", key:"אותה פעולה על שני הצדדים — הערך לא משתנה", dur:15, cap:[[0,""]], note:"",
 draw(t){ const o1=pop(t,.3), o2=pop(t,4), o3=pop(t,7.5), o4=pop(t,11);
   FR(330,120,"4","6",INK,o1); HC(220,100,"מחלקים ב־2",{"font-size":20,fill:OPC,opacity:o1}); M(220,135,[["⟵",OPC]],34,{opacity:o1}); FR(110,120,"2","3",OK,o1);
   HR(620,110,"שבר: מחלקים מונה ומכנה",{"font-size":24,opacity:o1}); HR(620,145,"באותו מספר — צמצום",{"font-size":24,opacity:o1});
   if(t>=4){ M(330,260,[["6 : 9",INK]],36,{opacity:o2}); HC(220,240,"מחלקים ב־3",{"font-size":20,fill:OPC,opacity:o2}); M(220,272,[["⟵",OPC]],34,{opacity:o2}); M(110,260,[["2 : 3",OK]],36,{opacity:o2});
     HR(620,250,"יחס: מחלקים את שני",{"font-size":24,opacity:o2}); HR(620,285,"החלקים באותו מספר",{"font-size":24,opacity:o2}); }
   if(t>=7.5){ M(318,385,[["3x = 12",INK]],32,{opacity:o3}); HC(205,365,"מחלקים ב־3",{"font-size":20,fill:OPC,opacity:o3}); M(205,397,[["⟵",OPC]],34,{opacity:o3}); M(90,385,[["x = 4",OK]],36,{opacity:o3});
     HR(620,375,"משוואה: מחלקים את שני",{"font-size":24,opacity:o3}); HR(620,410,"האגפים באותו מספר",{"font-size":24,opacity:o3}); }
   HR(940,90,"למה זה אותו דבר?",{"font-size":29,"font-weight":700,opacity:o1}); HR(940,135,"בשלושתם עושים",{"font-size":25,opacity:o1}); HR(940,175,"אותה פעולה",{"font-size":25,"font-weight":700,opacity:o1}); HR(940,215,"על שני הצדדים.",{"font-size":25,opacity:o1});
   if(t>=11){ HR(940,280,"לכן הצורה משתנה —",{"font-size":25,opacity:o4}); HR(940,320,"והערך נשאר אותו ערך.",{"font-size":25,"font-weight":700,opacity:o4}); HR(940,375,"צמצום והרחבה",{"font-size":25,opacity:o4}); HR(940,415,"= שומרים על שוויון",{"font-size":25,"font-weight":700,fill:OK,opacity:o4}); }
   SAY(t,.3,"למה זה אותו דבר? בשבר, ביחס ובמשוואה עושים אותה פעולה על שני הצדדים. לכן הצורה משתנה, והערך נשאר. צמצום והרחבה, זה בדיוק לשמור על שוויון.");
 }};

/* מושג לפני כלל: למה פותחים סוגריים (חוק הפילוג) — ממשי → ציורי → מופשט */
const T_PILUG = {g:"★★ למה?", nm:"למה פותחים סוגריים?", title:"למה פותחים סוגריים? כי אי אפשר לחבר x ועוד 2", key:"3(x + 2) = 3x + 6", dur:18, cap:[[0,""]], note:"",
 draw(t){ const o1=pop(t,.3), o2=pop(t,4), o3=pop(t,8), o4=pop(t,12.5);
   M(330,85,[["3(",INK],["x",XC],[" + 2",NUM2],[")",INK]],40,{opacity:o1}); HC(330,125,"3 שקיות, ובכל שקית: x ועוד 2",{"font-size":23,opacity:o1});
   [110,330,550].forEach((cx,k)=>{ const o=pop(t,1+k*.7); el("rect",{x:cx-85,y:145,width:170,height:70,rx:16,fill:"#F4F6F9",stroke:"var(--grid)","stroke-width":2,opacity:o});
     el("rect",{x:cx-70,y:157,width:62,height:46,rx:8,fill:"#FFF4E0",stroke:XC,"stroke-width":2,opacity:o}); M(cx-39,190,[["x",XC]],32,{opacity:o}); M(cx+38,190,[["+ 2",NUM2]],32,{opacity:o}); });
   if(t>=4){ M(330,270,[["x",XC],[" + x + x",XC],["  +  ",INK],["2 + 2 + 2",NUM2]],34,{opacity:o2}); HC(330,305,"x עם x, מספר עם מספר",{"font-size":23,opacity:o2}); }
   if(t>=8){ M(330,355,[["3(x + 2) = ",INK],["3x",XC],[" + 6",NUM2]],40,{opacity:o3}); }
   if(t>=12.5){ el("rect",{x:40,y:395,width:600,height:90,rx:14,fill:"#FDF2F1",stroke:"var(--bad)","stroke-width":2,"stroke-dasharray":"10 6",opacity:o4});
     HR(620,428,"⚠ המוקש:",{"font-size":22,"font-weight":700,fill:"var(--bad)",opacity:o4}); M(330,428,[["3(x + 2) = 3x + 2",OPC]],28,{opacity:o4});
     HC(340,465,"שכחו לכפול גם את 2 — בכל שקית יש 2",{"font-size":22,opacity:o4}); }
   HR(940,90,"למה?",{"font-size":29,"font-weight":700,opacity:o1}); HR(940,135,"x ו־2 הם לא איברים",{"font-size":25,opacity:o1}); HR(940,175,"דומים — אי אפשר",{"font-size":25,opacity:o1}); HR(940,215,"לחבר אותם ל־2x.",{"font-size":25,opacity:o1});
   if(t>=8){ HR(940,270,"לכן כל אחד מהם",{"font-size":25,opacity:o3}); HR(940,310,"נכפל ב־3:",{"font-size":25,opacity:o3}); HR(940,350,"זה חוק הפילוג.",{"font-size":25,"font-weight":700,opacity:o3}); }
   if(t>=10){ const o=pop(t,10); HR(940,405,"דרך נוספת: מחלקים",{"font-size":23,fill:OK,opacity:o}); HR(940,440,"את שני האגפים ב־3",{"font-size":23,fill:OK,opacity:o}); HR(940,475,"גם זה: שומרים על שוויון",{"font-size":23,fill:OK,opacity:o}); }
   SAY(t,.3,"למה פותחים סוגריים? כי אי אפשר לחבר x ועוד 2. הם לא איברים דומים. יש 3 שקיות, ובכל שקית x ועוד 2. ביחד: 3x ועוד 6.");
 }};
const NUM2="var(--opt)";
const CONCEPT = {pilug: T_PILUG};

const STEPS = [T_IDEA].concat(TOPIC.ladder.map(([p,i])=>p==='@'?CONCEPT[i]:POOLS[p][i])).concat([T_BACK,T_TRY,T_WHERE,T_FRAC,T_WHY]);
function wrapMath(h){ return String(h).split(/(<[^>]+>)/).map(p=>p.startsWith("<")?p:p.replace(/[+\-−]?[0-9xyma-zA-Z²³½¼(][0-9xyma-zA-Z²³½¼\s+\-−·:=(),✓/.]*[0-9xyma-zA-Z²³½¼)✓]/g,m=>/[+\-−·:=]|\(.*,/.test(m)?'<bdi dir="ltr">'+m+'</bdi>':m)).join(""); }
