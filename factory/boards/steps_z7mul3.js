var KEY=["הפעולה ההפוכה","סימנים שונים","אחורה","המרחק","תלוי","חוב","חיובי","שלילי","מכפלה","המכפלה"];  /* המילים שמסבירים: מודגשות ובצבע אחר */
/* ---- כפל וחילוק מספרים מכוונים · רמה 3: מבינים ומסבירים (ז׳) · מורה על הלוח · ערכה: רוני מודן (14.12.2026) ---- */
INTENT_COL=false; X_LEFT=false;
/* ---- עזרים מקומיים (כמו בלוח הפרבולה) ---- */
const NEG="var(--opt)", POS="var(--ele)";
function card(t,cards){ let c=null; cards.forEach(k=>{ if(t>=k[0]) c=k; });
  el("rect",{x:660,y:50,width:280,height:400,rx:18,fill:"var(--soft)"});
  HC(800,88,"מה עשינו?",{"font-size":29,"font-weight":700,fill:XC});
  el("line",{x1:690,y1:258,x2:910,y2:258,stroke:"var(--grid)","stroke-width":2});
  HC(800,296,"למה?",{"font-size":29,"font-weight":700,fill:OK});
  if(!c) return; (window.__say=window.__say||[]).push(c[1].concat(c[2]).join(". "));
  let tt=c[0]+.3; [...c[1].map((l,k)=>[l,134+k*40,26,k===0?700:400]),...c[2].map((l,k)=>[l,342+k*40,25,400])].forEach(([l,y,fs,fw])=>{ const u=seg(t,tt,tt+.4); tt+=.45; if(u<=0) return;
    const rtl=/[א-ת]/.test(l), e=wr(HC(800,y,l,{"font-size":fs,"font-weight":fw}),u,rtl); chalk(e,u,rtl); }); }
function talk(t,t0,txt){ if(t<t0) return; const o=pop(t,t0); (window.__say=window.__say||[]).push(txt);
  el("rect",{x:40,y:382,width:600,height:66,rx:20,fill:"#EAF4FF",stroke:"var(--opt)","stroke-width":3,opacity:o});
  HR(615,408,"🗣 אומרים בקול:",{"font-size":window.__P?24:19,"font-family":window.__P?"Assistant,Rubik,Arial":null,"font-weight":700,fill:"var(--opt)",opacity:o});
  HC(340,438,txt,{"font-size":window.__P?31:27,"font-weight":700,opacity:pop(t,t0+.3)}); }
/* תיבת המוקש: y 298–374 */
function mineB(t,t0,wrong,why){ if(t<t0) return; const o=pop(t,t0);
  (window.__say=window.__say||[]).push("שימו לב, מוקש. "+why);
  el("rect",{x:40,y:298,width:600,height:76,rx:14,fill:"rgba(217,59,48,.05)",stroke:"var(--bad)","stroke-width":2,"stroke-dasharray":"10 6",opacity:o});
  HR(615,326,"⚠ המוקש:",{"font-size":window.__P?26:22,"font-weight":700,fill:"var(--bad)",opacity:o});
  const w=/[א-ת]/.test(wrong)?HC(300,326,wrong,{"font-size":24,"font-weight":700,fill:"var(--bad)",opacity:o}):M(300,326,[[wrong,"var(--bad)"]],26,{opacity:o});
  if(t>t0+.8&&w&&w.getBBox){ const b=w.getBBox(), u=E(t,t0+.8,t0+1.4); el("line",{x1:b.x,y1:b.y+b.height/2,x2:b.x+b.width*u,y2:b.y+b.height/2,stroke:"var(--bad)","stroke-width":3}); }
  HR(615,362,why,{"font-size":window.__P?27:22,"font-family":window.__P?"Assistant,Rubik,Arial":null,fill:INK,opacity:pop(t,t0+1)}); }
/* שורות חישוב משמאל לימין, מיושרות לשמאל (כמו על הלוח). שורה: {t, p:[חלקים], fin, side:"הערה", y} */
function rowsL(t,lines,o){ o=o||{}; const fs=o.fs||34, y0=o.y0||86, dy=o.dy||58, cx=o.cx||340;
  let w=0; lines.forEach(ln=>{ const m=M(-3000,0,ln.p,fs); w=Math.max(w,m.getBBox().width); m.remove(); }); const x0=cx-w/2;
  lines.forEach((ln,i)=>{ if(t<ln.t) return; const y=ln.y||y0+i*dy, c=o.center;
    const e=M(c?cx:x0,y,ln.p,fs,c?{}:{"text-anchor":"start"}), u=seg(t,ln.t,ln.t+1); wr(e,u); chalk(e,u);
    if(ln.fin&&t>ln.t+1.1){ const b=e.getBBox(); el("rect",{x:b.x-14,y:b.y-5,width:b.width+28,height:b.height+10,rx:12,fill:"none",stroke:OK,"stroke-width":4,opacity:pop(t,ln.t+1.1)}); }
    if(ln.side&&t>ln.t+.6) HR(615,y-4,ln.side,{"font-size":20,"font-weight":700,fill:MU,opacity:pop(t,ln.t+.6)}); }); }
/* ישר המספרים */
function nl(t,t0,ox,oy,s,a,b,o){ const X=v=>ox+v*s; if(t<t0) return X; const op=pop(t,t0); o=o||{};
  el("line",{x1:X(a)-12,y1:oy,x2:X(b)+12,y2:oy,stroke:INK,"stroke-width":3,"stroke-linecap":"round",opacity:op});
  for(let v=a;v<=b;v++){ const big=v%(o.every||1)===0; el("line",{x1:X(v),y1:oy-(big?9:5),x2:X(v),y2:oy+(big?9:5),stroke:big?INK:"var(--grid)","stroke-width":big?2.5:1.5,opacity:op});
    if(big) M(X(v),oy+(o.dl||30),[[v<0?"−"+(-v):String(v),v===0?INK:MU]],o.fs||20,{opacity:op,"font-weight":v===0?700:400}); }
  return X; }
function hop(t,t0,X,oy,v0,v1,col,lab,h){ const u=E(t,t0,t0+.9); if(u<=0) return; h=h||34; const x0=X(v0), x1=X(v1);
  el("path",{d:`M${x0},${oy-4} Q${(x0+x1)/2},${oy-4-2*h} ${x1},${oy-4}`,fill:"none",stroke:col,"stroke-width":3.5,pathLength:1,"stroke-dasharray":`${u} 1`,"marker-end":u>=1?"url(#ah)":null});
  if(lab&&u>=1) M((x0+x1)/2,oy-h-12,[[lab,col]],20); }
function dot(t,t0,X,oy,v,col,lab,dy){ if(t<t0) return; const o=pop(t,t0);
  el("circle",{cx:X(v),cy:oy,r:9,fill:col,stroke:"#fff","stroke-width":2,opacity:o});
  if(lab) M(X(v),oy+(dy||56),[[lab,col]],24,{opacity:o}); }
function ball(t,X,oy,path,col){ let v=path[0][1]; for(const [t0,v1] of path.slice(1)){ const u=E(t,t0,t0+.9); if(u>0) v=v+(v1-v)*u; }
  el("circle",{cx:X(v),cy:oy-4,r:11,fill:col||XC,stroke:"#fff","stroke-width":2}); }
/* חילוק כשבר מאונך (מהפרבולה) */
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

const STEPS = [
{g:"★★★ מה חסר?", nm:"★★★ □ · □ = −35", title:"★★★ מה חסר? □ · □ = −35", key:"5 · (−7) = −35 | (−5) · 7 = −35 | 1 · (−35) = −35 | תמיד גורם אחד שלילי", dur:20,
 cap:[[0,"מחפשים שני מספרים שהמכפלה שלהם −35"],[8,"תמיד גורם אחד שלילי, והשני חיובי"]],
 note:"",
 draw(t){ M(340,86,[["□",XC],[" · ",INK],["□",XC],[" = ",INK],["−35",NEG]],40,{opacity:pop(t,0)});
   [[190,150,[["5",POS],[" · ",INK],["(−7)",NEG]],2.5],[190,204,[["(−5)",NEG],[" · ",INK],["7",POS]],3.2],[480,150,[["1",POS],[" · ",INK],["(−35)",NEG]],4.5],[480,204,[["(−1)",NEG],[" · ",INK],["35",POS]],5.2]].forEach(([x,y,p,t0])=>{ if(t<t0) return;
     const e=M(x,y,p.concat([[" = −35 ✓",OK]]),28), u=seg(t,t0,t0+.7); wr(e,u); chalk(e,u); });
   if(t>8) HR(615,262,"תמיד גורם אחד שלילי, והשני חיובי",{"font-size":25,"font-weight":700,opacity:pop(t,8)});
   mineB(t,11,"(−5) · (−7) = −35","שלילי כפול שלילי נותן חיובי");
   talk(t,15.5,"תשובה שלילית? סימנים שונים");
   card(t,[[.3,["קראנו: המכפלה","שלילית"],["מחפשים שני","מספרים"]],[2.5,["מצאנו שני זוגות"],["5 כפול 7","זה 35"]],[4.5,["מצאנו עוד זוגות"],["יש יותר","מתשובה אחת"]],[8,["ראינו חוק"],["סימנים שונים:","שלילי"]],[11,["מצאנו מוקש"],["שני מינוסים","נותנים פלוס"]]]); }},

{g:"★★★ מה חסר?", nm:"★★★ (−4)² − □ = 7", title:"★★★ מה חסר? (−4)² − □ = 7", key:"(−4)² = 16 | 16 − □ = 7 | □ = 16 − 7 = 9 | בדיקה: 16 − 9 = 7", dur:19,
 cap:[[0,"קודם החזקה: (−4)² = 16"],[6,"16 פחות כמה נותן 7?"],[8.5,"□ = 9"]],
 note:"",
 draw(t){ rowsL(t,[{t:.3,p:[["(−4)²",XC],[" − ",INK],["□",XC],[" = 7",INK]]},
                   {t:3,p:[["16",XC],[" − ",INK],["□",XC],[" = 7",INK]]},
                   {t:6,p:[["□",XC],[" = 16 − 7",INK]]},
                   {t:8.5,p:[["□",XC],[" = ",INK],["9",OK]],fin:true}],{center:true,y0:84,dy:58});
   mineB(t,11.5,"(−4)² = −16","מינוס כפול מינוס: 16 חיובי");
   talk(t,15,"מה מורידים מ־16 כדי לקבל 7?");
   card(t,[[.3,["התחלנו בחזקה"],["חזקה לפני","חיסור"]],[3,["חישבנו: 16"],["מינוס 4 כפול","מינוס 4: חיובי"]],[6,["שאלנו: 16 פחות","כמה נותן 7?"],["המספר החסר:","16 פחות 7"]],[8.5,["מצאנו: 9"],["בדיקה:","16 − 9 = 7 ✓"]],[11.5,["מצאנו מוקש"],["הסוגריים: גם","המינוס בריבוע"]]]); }},

{g:"★★★ הולכים אחורה", nm:"★★★ (−2)² · □ − 4 = −24", title:"★★★ הולכים אחורה: (−2)² · □ − 4 = −24", key:"4 · □ − 4 = −24 | 4 · □ = −20 | □ = −5 | בדיקה: 4 · (−5) − 4 = −24", dur:21,
 cap:[[0,"קודם החזקה: (−2)² = 4"],[6,"אחורה: מוסיפים 4"],[9.5,"אחורה: מחלקים ב־4"]],
 note:"",
 draw(t){ rowsL(t,[{t:.3,p:[["(−2)²",XC],[" · ",INK],["□",XC],[" − 4 = ",INK],["−24",NEG]]},
                   {t:3,p:[["4",XC],[" · ",INK],["□",XC],[" − 4 = −24",INK]]},
                   {t:6,p:[["4 · ",INK],["□",XC],[" = −20",INK]],side:"מוסיפים 4"},
                   {t:9.5,p:[["□",XC],[" = ",INK],["−5",OK]],fin:true,side:"מחלקים ב־4"}],{center:true,y0:84,dy:56});
   mineB(t,13,"□ = 5","4 כפול המספר נתן מינוס 20: המספר שלילי");
   talk(t,17,"הולכים אחורה עם הפעולה ההפוכה");
   card(t,[[.3,["קראנו את התרגיל"],["מחפשים את","המספר החסר"]],[3,["חישבנו חזקה: 4"],["מינוס 2 בריבוע:","4 חיובי"]],[6,["הלכנו אחורה:","מוסיפים 4"],["הפעולה ההפוכה","לחיסור: חיבור"]],[9.5,["חילקנו ב־4"],["הפעולה ההפוכה","לכפל: חילוק"]],[11,["בדקנו"],["4 · (−5) − 4","= −24 ✓"]],[13,["מצאנו מוקש"],["כפול 4 נתן מינוס:","המספר שלילי"]]]); }},

{g:"★★★ על הישר", nm:"★★★ a · b: חיובי או שלילי?", title:"★★★ a שלילי, b חיובי: מה הסימן של a · b?", key:"שלילי כפול חיובי: a · b שלילי | בדיקה: (−3) · 4 = −12", dur:19,
 cap:[[0,"a משמאל ל־0, b מימין ל־0"],[3,"שלילי כפול חיובי: שלילי"],[6.5,"בדיקה: (−3) · 4 = −12"]],
 note:"",
 draw(t){ const X=nl(t,0,340,112,52,-5,5); dot(t,.8,X,112,-3,NEG,"a",-30); dot(t,1.4,X,112,4,POS,"b",-30);
   if(t>3){ HR(615,196,"שלילי כפול חיובי:",{"font-size":25,"font-weight":700,opacity:pop(t,3)}); M(250,196,[["a · b < 0",OK]],32,{opacity:pop(t,3.4)}); }
   if(t>6.5){ HR(615,256,"בדיקה עם מספרים:",{"font-size":24,"font-weight":700,fill:OK,opacity:pop(t,6.5)}); M(250,256,[["(−3) · 4 = −12 < 0 ✓",INK]],28,{opacity:pop(t,6.9)}); }
   mineB(t,11,"a · b > 0","סימנים שונים: המכפלה תמיד שלילית");
   talk(t,15,"שלילי כפול חיובי: שלילי");
   card(t,[[.3,["סימנו את a ו־b"],["a משמאל ל־0,","b מימין ל־0"]],[3,["חשבנו על הסימן"],["סימנים שונים:","המכפלה שלילית"]],[6.5,["בדקנו עם מספרים"],["(−3) · 4 = −12 ✓"]],[11,["מצאנו מוקש"],["לא משנה המספרים:","תמיד שלילי"]]]); }},

{g:"★★★ על הישר", nm:"★★★ b − a: חיובי?", title:"★★★ האם b − a חיובי?", key:"b − a = 4 − (−3) = 4 + 3 = 7 | זה המרחק מ־a עד b", dur:20,
 cap:[[0,"b מימין ל־a"],[2.5,"המרחק מ־a עד b: 7"],[5.5,"4 − (−3) = 4 + 3 = 7"]],
 note:"",
 draw(t){ const X=nl(t,0,340,112,52,-5,5); dot(t,.5,X,112,-3,NEG,"a",-30); dot(t,.9,X,112,4,POS,"b",-30);
   if(t>2.5){ const u=E(t,2.5,3.5), x0=X(-3), x1=x0+(X(4)-x0)*u; el("line",{x1:x0,y1:166,x2:x1,y2:166,stroke:MUL,"stroke-width":3.5,"marker-end":u>=1?"url(#ah)":null,"marker-start":u>=1?"url(#ah2)":null});
     if(u>=1) HC((X(-3)+X(4))/2,194,"7 צעדים",{"font-size":22,"font-weight":700,fill:MUL}); }
   if(t>5.5){ const e=M(340,252,[["b − a = 4 − (−3) = 4 + 3 = ",INK],["7",OK]],30), u=seg(t,5.5,6.8); wr(e,u); chalk(e,u); }
   mineB(t,12.5,"4 − (−3) = 1","חיסור של מינוס 3: מוסיפים 3");
   talk(t,16.5,"הגדול פחות הקטן: חיובי");
   card(t,[[.3,["סימנו את a ו־b"],["b מימין ל־a:","b גדול יותר"]],[2.5,["מדדנו את המרחק"],["מ־a עד b:","7 צעדים"]],[5.5,["חישבנו b − a"],["חיסור של מינוס:","מוסיפים 3"]],[9,["קיבלנו: 7, חיובי"],["b − a הוא המרחק","מ־a עד b"]],[12.5,["מצאנו מוקש"],["חיסור של","מספר שלילי:","מוסיפים את הנגדי"]]]); }},

{g:"★★★ על הישר", nm:"★★★ a + b: תלוי!", title:"★★★ האם a + b חיובי? תלוי!", key:"(−3) + 4 = 1 חיובי | (−5) + 2 = −3 שלילי | תלוי מי רחוק יותר מ־0", dur:21,
 cap:[[0,"דוגמה 1: a = −3, b = 4"],[6,"דוגמה 2: a = −5, b = 2"],[11,"תלוי מי רחוק יותר מ־0"]],
 note:"",
 draw(t){ const X1=nl(t,0,220,110,26,-6,6,{fs:17,dl:26}); dot(t,.5,X1,110,-3,NEG,"a",50); dot(t,.9,X1,110,4,POS,"b",50);
   hop(t,1.6,X1,110,-3,1,MUL,"+4",30); dot(t,2.6,X1,110,1,OK);
   if(t>2.5){ M(510,116,[["(−3) + 4 = ",INK],["1",OK]],28,{opacity:pop(t,2.5)}); HC(510,152,"חיובי",{"font-size":24,"font-weight":700,fill:OK,opacity:pop(t,2.9)}); }
   if(t>6){ const X2=nl(t,6,220,226,26,-6,6,{fs:17,dl:26}); dot(t,6.4,X2,226,-5,NEG,"a",50); dot(t,6.8,X2,226,2,POS,"b",50);
     hop(t,7.4,X2,226,-5,-3,MUL,"+2",30); dot(t,8.4,X2,226,-3,OPC);
     if(t>8.5){ M(510,232,[["(−5) + 2 = ",INK],["−3",OPC]],28,{opacity:pop(t,8.5)}); HC(510,268,"שלילי",{"font-size":24,"font-weight":700,fill:OPC,opacity:pop(t,8.9)}); } }
   mineB(t,13,"a + b > 0","דוגמה אחת לא מספיקה: יש גם שלילי");
   talk(t,17,"a + b? תלוי מי רחוק יותר מ־0");
   card(t,[[.3,["דוגמה ראשונה"],["a = −3, b = 4"]],[2.5,["חיברנו: 1, חיובי"],["b רחוק יותר","מ־0"]],[6,["דוגמה שנייה"],["a = −5, b = 2"]],[8.5,["חיברנו: מינוס 3"],["הפעם a רחוק","יותר מ־0"]],[13,["מצאנו מוקש"],["אי אפשר לדעת:","תלוי במספרים"]]]); }},

{g:"★★★ אוריינות", nm:"★★★ החשבון בבנק", title:"★★★ החשבון בבנק של נועה", key:"30 + 3 · (−12) = 30 + (−36) = −6 | יתרה של −6 ₪: חוב של 6 ₪ לבנק", dur:21,
 cap:[[0,"בחשבון 30 ₪. בכל חודש: −12 ₪"],[4.5,"30 + 3 · (−12)"],[7.5,"= −6: חוב של 6 ₪ לבנק"]],
 note:"",
 draw(t){ HR(615,84,"בחשבון הבנק של נועה יש 30 ₪.",{"font-size":26,"font-weight":700,opacity:pop(t,0)});
   if(t>1.3) HR(615,122,"בכל חודש יורד תשלום של 12 ₪ על מנוי.",{"font-size":25,opacity:pop(t,1.3)});
   if(t>2.5) HR(615,160,"כמה כסף יש בחשבון אחרי 3 חודשים?",{"font-size":25,"font-weight":700,fill:OPC,opacity:pop(t,2.5)});
   if(t>4.5){ const e=M(340,214,[["30 + 3 · ",INK],["(−12)",NEG]],32), u=seg(t,4.5,5.4); wr(e,u); chalk(e,u); }
   if(t>7.5){ const e=M(340,264,[["= 30 + ",INK],["(−36)",NEG],[" = ",INK],["−6 ₪",OK]],32), u=seg(t,7.5,8.6); wr(e,u); chalk(e,u); }
   mineB(t,11,"(30 + 3) · (−12)","קודם כפל, ורק אחר כך חיבור");
   talk(t,16.5,"יתרה שלילית פירושה חוב");
   card(t,[[.3,["קראנו את הסיפור"],["תשלום שיורד","הוא מספר שלילי"]],[4.5,["כתבנו תרגיל"],["3 חודשים, ובכל","חודש מינוס 12"]],[7.5,["חישבנו: מינוס 6"],["קודם כפל:","מינוס 36"]],[11,["מצאנו מוקש"],["כפל לפני","חיבור"]],[14,["הבנו את התשובה"],["נועה בחוב:","חוב של 6 ₪ לבנק"]]]); }}
];
function wrapMath(h){ return String(h).split(/(<[^>]+>)/).map(p=>p.startsWith("<")?p:p.replace(/[+\-−]?[0-9a-zA-Z²³√□(][0-9a-zA-Z²³√□?\s+\-−·:=(),✓/.]*[0-9a-zA-Z²³□?)✓]/g,m=>/[+\-−·:=]|\(.*,/.test(m)?'<bdi dir="ltr">'+m+'</bdi>':m)).join(""); }
STEPS.forEach(s=>{ s.cap=s.cap.map(([a,b])=>[a,wrapMath(b)]); s.keyH=wrapMath(s.key); });
