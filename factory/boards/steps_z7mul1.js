var KEY=["חיבור חוזר","סימנים שונים","אותו סימן","פעולה הפוכה","אי־זוגי","זוגי","כפל","חילוק","חיובי","שלילי","חזקה","סוגריים","מינוסים"];  /* המילים שמסבירים: מודגשות ובצבע אחר */
/* ---- כפל וחילוק מספרים מכוונים · רמה 1: זוכרים (ז׳) · מורה על הלוח · ערכה: רוני מודן (14.12.2026) ---- */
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
{g:"למה צריך?", nm:"למה צריך? המשחק של נבו", title:"למה צריך? נבו נפסל במשחק 3 פעמים", key:"3 פסילות של 5 נקודות: 3 · (−5) = −15", dur:16,
 cap:[[0,"בכל פסילה: 5 נקודות פחות."],[7,"חיבור חוזר הוא כפל: 3 · (−5) = −15"]],
 note:"",
 draw(t){ HR(615,80,"נבו משחק במחשב. הניקוד שלו: 0.",{"font-size":26,"font-weight":700,opacity:pop(t,0)});
   if(t>.8) HR(615,116,"בכל פסילה: 5 נקודות פחות. הוא נפסל 3 פעמים.",{"font-size":24,opacity:pop(t,.8)});
   if(t>1.8) HR(615,152,"מה הניקוד שלו עכשיו?",{"font-size":25,"font-weight":700,fill:OPC,opacity:pop(t,1.8)});
   const X=nl(t,1.8,590,240,33,-16,1,{every:5});
   [[0,-5,2.6],[-5,-10,3.8],[-10,-15,5]].forEach(([a,b,t0])=>hop(t,t0,X,240,a,b,NEG,"−5",34));
   if(t>1.8) ball(t,X,240,[[0,0],[2.6,-5],[3.8,-10],[5,-15]],NEG);
   if(t>7){ const e=M(340,318,[["(−5)",NEG],[" + ",INK],["(−5)",NEG],[" + ",INK],["(−5)",NEG],[" = ",INK],["−15",OK]],32), u=seg(t,7,8); wr(e,u); chalk(e,u); }
   if(t>10){ const e=M(340,362,[["3",MUL],[" · ",INK],["(−5)",NEG],[" = ",INK],["−15",OK]],34), u=seg(t,10,10.8); wr(e,u); chalk(e,u); }
   talk(t,12.5,"כפל הוא חיבור חוזר");
   card(t,[[0,["קראנו את הסיפור"],["כל פסילה:","5 נקודות פחות"]],[2.6,["קפצנו 3 פעמים","שמאלה על הישר"],["כל קפיצה היא","ירידה של 5"]],[7,["חיברנו 3 פעמים","את אותו מספר"],["הניקוד ירד","ל־15 מתחת ל־0"]],[10,["כתבנו תרגיל כפל"],["חיבור חוזר","הוא כפל"]]]); }},

{g:"★ חיובי כפול שלילי", nm:"★ חיובי כפול שלילי", title:"★ למה חיובי כפול שלילי נותן שלילי?", key:"(+4) · (−3) = (−3) + (−3) + (−3) + (−3) = −12 | סימנים שונים: שלילי", dur:18,
 cap:[[0,"(+4) · (−3): ארבע פעמים (−3)"],[8,"גם (−3) · (+4) = −12"]],
 note:"",
 draw(t){ rowsL(t,[{t:.3,p:[["(+4)",POS],[" · ",INK],["(−3)",NEG]]},
                   {t:2.5,p:[["= ",INK],["(−3) + (−3) + (−3) + (−3)",NEG]]},
                   {t:5.5,p:[["= ",INK],["−12",OK]],fin:true}],{y0:88,dy:56});
   if(t>8){ HR(615,262,"ובסדר הפוך:",{"font-size":24,"font-weight":700,opacity:pop(t,8)}); M(280,262,[["(−3)",NEG],[" · ",INK],["(+4)",POS],[" = ",INK],["−12",OK]],32,{opacity:pop(t,8.4)}); }
   mineB(t,11,"(+4) · (−3) = 12","סימנים שונים: התשובה שלילית");
   talk(t,14.5,"חיובי כפול שלילי: שלילי");
   card(t,[[.3,["כתבנו את התרגיל"],["לוקחים 4 פעמים","את מינוס 3"]],[2.5,["פרקנו לחיבור חוזר"],["כפל הוא","חיבור חוזר"]],[5.5,["חיברנו: מינוס 12"],["ארבע ירידות","של 3"]],[8,["החלפנו את הסדר"],["בכפל הסדר","לא משנה"]],[11,["מצאנו מוקש"],["סימנים שונים:","התשובה שלילית"]]]); }},

{g:"★ שלילי כפול שלילי", nm:"★ שלילי כפול שלילי", title:"★ למה שלילי כפול שלילי נותן חיובי?", key:"3 · (−2) = −6, 2 · (−2) = −4, 1 · (−2) = −2, 0 · (−2) = 0, (−1) · (−2) = +2: כל שורה עולה ב־2", dur:20,
 cap:[[0,"כופלים ב־(−2), שורה אחרי שורה."],[4,"בכל שורה התשובה גדלה ב־2."],[8,"(−1) · (−2) = +2"]],
 note:"",
 draw(t){ const R=[["3",-6,.3],["2",-4,1.1],["1",-2,1.9],["0",0,2.7],["(−1)",2,6],["(−2)",4,10.5]], Y=i=>78+i*38;
   R.forEach(([a,r,t0],i)=>{ if(t<t0) return; const o=pop(t,t0), y=Y(i), neg=a[0]==="(";
     M(288,y,[[a,neg?XC:MUL],[" · ",INK],["(−2)",NEG]],28,{"text-anchor":"end",opacity:o}); M(312,y,[["=",INK]],28,{opacity:o});
     const q=(i===4&&t<8); M(334,y,[[q?"?":r>0?"+"+r:r<0?"−"+(-r):"0",q?XC:r>0?OK:r<0?NEG:INK]],28,{"text-anchor":"start",opacity:o}); });
   const arc=(i,t0)=>{ if(t<t0) return; const u=E(t,t0,t0+.6), y1=Y(i)-9, y2=Y(i+1)-9;
     el("path",{d:`M400,${y1} Q428,${(y1+y2)/2} 400,${y2}`,fill:"none",stroke:MUL,"stroke-width":3,pathLength:1,"stroke-dasharray":`${u} 1`});
     if(u>=1) M(450,(y1+y2)/2+7,[["+2",MUL]],20); };
   [0,1,2].forEach(i=>arc(i,4+i*.5)); arc(3,8); arc(4,11.1);
   mineB(t,13,"(−1) · (−2) = −2","הדפוס עולה ב־2: אחרי 0 בא 2");
   talk(t,16.5,"שלילי כפול שלילי: חיובי");
   card(t,[[.3,["כתבנו טבלה:","כופלים במינוס 2"],["הגורם הראשון","קטן ב־1 כל פעם"]],[4,["ראינו דפוס"],["בכל שורה","התשובה גדלה ב־2"]],[6,["המשכנו מתחת ל־0"],["הדפוס","לא נעצר"]],[8,["מצאנו: פלוס 2"],["אחרי 0","בא 2"]],[13,["מצאנו מוקש"],["שלילי כפול שלילי:","חיובי"]]]); }},

{g:"★ חילוק", nm:"★ חילוק: הכפל ההפוך", title:"★ חילוק: הפעולה ההפוכה לכפל", key:"(−48) : (−6) = ? כי ? · (−6) = −48 | 8 · (−6) = −48, לכן (−48) : (−6) = 8", dur:19,
 cap:[[0,"(−48) : (−6) = ?"],[3,"שואלים בכפל: ? · (−6) = −48"],[9.5,"(−48) : (−6) = 8"]],
 note:"",
 draw(t){ rowsL(t,[{t:.3,p:[["(−48)",NEG],[" : ",INK],["(−6)",NEG],[" = ",INK],["?",XC]]},
                   {t:3,p:[["?",XC],[" · ",INK],["(−6)",NEG],[" = ",INK],["−48",NEG]],side:"שואלים בכפל"},
                   {t:6.5,p:[["8",OK],[" · ",INK],["(−6)",NEG],[" = −48 ✓",INK]],side:"מוצאים"},
                   {t:9.5,p:[["(−48)",NEG],[" : ",INK],["(−6)",NEG],[" = ",INK],["8",OK]],fin:true}],{center:true,y0:84,dy:58});
   if(t>10.1) M(560,258,[["48 : 6 = 8",MU]],22,{opacity:pop(t,10.1)});  /* בצד: אותו חילוק בלי הסימנים */
   mineB(t,12.5,"(−48) : (−6) = −8","אותו סימן: התשובה חיובית");
   talk(t,15.5,"חילוק? בודקים בכפל");
   card(t,[[.3,["כתבנו חילוק"],["מחפשים את","המספר החסר"]],[3,["הפכנו לשאלת כפל"],["חילוק הוא","הפעולה ההפוכה לכפל"]],[6.5,["מצאנו: 8"],["חיובי כפול","שלילי: שלילי ✓"]],[9.5,["כתבנו את התשובה"],["אותו סימן:","התשובה חיובית"]],[12.5,["מצאנו מוקש"],["בחילוק אותם","חוקים כמו בכפל"]]]); }},

{g:"★★ שלושה גורמים", nm:"★★ שלושה גורמים", title:"★★ שלושה גורמים: סופרים מינוסים", key:"(−2) · (−5) · (−3) = (+10) · (−3) = −30 | 3 מינוסים: אי־זוגי, שלילי", dur:19,
 cap:[[0,"כופלים לפי הסדר, משמאל לימין."],[8.5,"3 מינוסים: מספר אי־זוגי, התשובה שלילית"]],
 note:"",
 draw(t){ rowsL(t,[{t:.3,p:[["(−2) · (−5)",XC],[" · (−3)",INK]]},
                   {t:3,p:[["= ",INK],["(+10) · (−3)",XC]]},
                   {t:6,p:[["= ",INK],["−30",OK]],fin:true}],{fs:36,y0:88,dy:62});
   if(t>8.5) HR(615,266,"3 מינוסים, מספר אי־זוגי: התשובה שלילית",{"font-size":24,"font-weight":700,opacity:pop(t,8.5)});
   mineB(t,11,"(−2) · (−5) · (−3) = 30","זוג מינוסים מתבטל, אבל השלישי נשאר");
   talk(t,15,"זוג מינוסים מתבטל, אחד נשאר");
   card(t,[[.3,["כפלנו לפי הסדר:","קודם שני הראשונים"],["שלילי כפול","שלילי: חיובי"]],[3,["כפלנו את 10","במינוס 3"],["חיובי כפול","שלילי: שלילי"]],[6,["קיבלנו: מינוס 30"],["10 כפול 3","זה 30"]],[8.5,["ספרנו מינוסים: 3"],["מספר אי־זוגי","של מינוסים: שלילי"]],[11,["מצאנו מוקש"],["רק זוג","מתבטל"]]]); }},

{g:"★★ חזקות", nm:"★★ חזקה וסוגריים", title:"★★ חזקה: (−3)² ו־−3² הם לא אותו דבר", key:"(−2)³ = −8 | (−3)² = 9 | −3² = −(3 · 3) = −9", dur:22,
 cap:[[0,"(−2)³: שלושה גורמים שליליים"],[5.5,"(−3)²: הסוגריים בריבוע"],[9.5,"−3²: רק 3 בריבוע"]],
 note:"",
 draw(t){ const L=(t0,y,parts,sub)=>{ if(t<t0) return; const e=M(340,y,parts,32), u=seg(t,t0,t0+1); wr(e,u); chalk(e,u); if(t>t0+1.2) HC(340,y+34,sub,{"font-size":20,"font-weight":700,fill:MU,opacity:pop(t,t0+1.2)}); };
   L(.3,92,[["(−2)³",XC],[" = (−2) · (−2) · (−2) = ",INK],["−8",OK]],"3 מינוסים: שלילי");
   L(5.5,168,[["(−3)²",XC],[" = (−3) · (−3) = ",INK],["9",OK]],"הבסיס בסוגריים: כל המספר בריבוע");
   L(9.5,244,[["−3²",OPC],[" = −(3 · 3) = ",INK],["−9",OK]],"בלי סוגריים: רק 3 בריבוע");
   mineB(t,13.5,"−3² = 9","בלי סוגריים: רק 3 בריבוע, והמינוס נשאר");
   talk(t,17.5,"בלי סוגריים: המינוס לא בריבוע");
   card(t,[[.3,["פתחנו חזקה:","3 פעמים מינוס 2"],["3 מינוסים:","אי־זוגי, שלילי"]],[5.5,["פתחנו ריבוע","של מינוס 3"],["2 מינוסים:","זוגי, חיובי"]],[9.5,["ראינו: אין סוגריים"],["החזקה רק על 3,","המינוס בחוץ"]],[13.5,["מצאנו מוקש"],["סוגריים משנים","את התשובה"]]]); }},

{g:"סיכום", nm:"סיכום: חוקי הסימנים", title:"סיכום: חוקי הסימנים בכפל ובחילוק", key:"אותו סימן: חיובי | סימנים שונים: שלילי | בחילוק אותם חוקים", dur:14,
 cap:[[0,"אותו סימן: התשובה חיובית"],[4,"סימנים שונים: התשובה שלילית"],[8,"בחילוק: אותם חוקים"]],
 note:"",
 draw(t){ [["(+)","(+)","(+)",OK,.3,92],["(−)","(−)","(+)",OK,1,148],["(+)","(−)","(−)",NEG,4,222],["(−)","(+)","(−)",NEG,4.7,278]].forEach(([a,b,c,col,t0,y])=>{ if(t<t0) return;
     M(190,y,[[a,INK],[" · ",INK],[b,INK],[" = ",INK],[c,col]],34,{opacity:pop(t,t0)}); });
   if(t>1.8){ const o=pop(t,1.8); el("rect",{x:360,y:60,width:270,height:110,rx:16,fill:"rgba(23,138,76,.06)",stroke:OK,"stroke-width":3,opacity:o});
     HC(495,104,"אותו סימן",{"font-size":28,"font-weight":700,opacity:o}); HC(495,148,"התשובה חיובית",{"font-size":28,"font-weight":700,fill:OK,opacity:pop(t,2.2)}); }
   if(t>5.5){ const o=pop(t,5.5); el("rect",{x:360,y:190,width:270,height:110,rx:16,fill:"rgba(37,99,201,.06)",stroke:NEG,"stroke-width":3,opacity:o});
     HC(495,234,"סימנים שונים",{"font-size":28,"font-weight":700,opacity:o}); HC(495,278,"התשובה שלילית",{"font-size":28,"font-weight":700,fill:NEG,opacity:pop(t,5.9)}); }
   if(t>8) HC(340,346,"בחילוק: בדיוק אותם חוקים",{"font-size":28,"font-weight":700,fill:XC,opacity:pop(t,8)});
   talk(t,10,"קודם הסימן, אחר כך המספר");
   card(t,[[0,["אספנו את החוקים"],["כפל וחילוק:","אותם חוקים"]],[8,["זכרנו גם","לספור מינוסים"],["זוגי: חיובי,","אי־זוגי: שלילי"]]]); }}
];
function wrapMath(h){ return String(h).split(/(<[^>]+>)/).map(p=>p.startsWith("<")?p:p.replace(/[+\-−]?[0-9a-zA-Z²³√□(][0-9a-zA-Z²³√□?\s+\-−·:=(),✓/.]*[0-9a-zA-Z²³□?)✓]/g,m=>/[+\-−·:=]|\(.*,/.test(m)?'<bdi dir="ltr">'+m+'</bdi>':m)).join(""); }
STEPS.forEach(s=>{ s.cap=s.cap.map(([a,b])=>[a,wrapMath(b)]); s.keyH=wrapMath(s.key); });
