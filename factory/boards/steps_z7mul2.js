var KEY=["סדר הפעולות","משמאל לימין","קו השבר","קו שבר","המונה","המכנה","כפל","חילוק","חיבור","חיסור","חזקה","שורש","סוגריים"];  /* המילים שמסבירים: מודגשות ובצבע אחר */
/* ---- כפל וחילוק מספרים מכוונים · רמה 2: מיישמים (ז׳) · מורה על הלוח · ערכה: רוני מודן (14.12.2026) ---- */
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
{g:"למה צריך?", nm:"למה צריך? הניקוד של נבו", title:"למה צריך סדר פעולות? הניקוד של נבו", key:"30 + (−5) · 3 = 30 + (−15) = 15 | מחברים קודם? 25 · 3 = 75: טעות", dur:16,
 cap:[[0,"נבו נפסל 3 פעמים, 5 נקודות בכל פעם."],[5.5,"קודם כפל: 30 + (−15) = 15"],[9,"מחברים קודם? יוצא 75, וזה לא ייתכן."]],
 note:"",
 draw(t){ HR(615,80,"נבו משחק במחשב. יש לו 30 נקודות.",{"font-size":26,"font-weight":700,opacity:pop(t,0)});
   if(t>.8) HR(615,116,"בכל פסילה: 5 נקודות פחות. הוא נפסל 3 פעמים.",{"font-size":24,opacity:pop(t,.8)});
   if(t>1.8) HR(615,152,"כמה נקודות יש לו עכשיו?",{"font-size":25,"font-weight":700,fill:OPC,opacity:pop(t,1.8)});
   if(t>3){ const e=M(340,208,[["30 + ",INK],["(−5) · 3",XC]],34), u=seg(t,3,4); wr(e,u); chalk(e,u); }
   if(t>5.5){ const e=M(340,262,[["= 30 + ",INK],["(−15)",XC],[" = ",INK],["15",OK]],34), u=seg(t,5.5,6.6); wr(e,u); chalk(e,u);
     if(t>6.8){ const b=e.getBBox(); el("rect",{x:b.x-14,y:b.y-5,width:b.width+28,height:b.height+10,rx:12,fill:"none",stroke:OK,"stroke-width":4,opacity:pop(t,6.8)}); } }
   mineB(t,9,"25 · 3 = 75","קודם כפל: 3 פסילות הן 15 נקודות פחות");
   talk(t,12.5,"צריך סדר קבוע: קודם כפל");
   card(t,[[0,["קראנו את הסיפור"],["כל פסילה:","5 נקודות פחות"]],[3,["כתבנו תרגיל"],["3 פסילות","של מינוס 5"]],[5.5,["כפלנו קודם:","מינוס 15"],["30 פחות 15:","נשארו 15"]],[9,["מצאנו מוקש"],["מחברים קודם?","יוצא 75, וזה","יותר מ־30!"]]]); }},

{g:"★★ סדר הפעולות", nm:"★★ סדר הפעולות: מי קודם?", title:"★★ סדר הפעולות: מי קודם?", key:"סוגריים | חזקה ושורש | כפל וחילוק משמאל לימין | חיבור וחיסור משמאל לימין", dur:17,
 cap:[[0,"יש סדר קבוע, מלמעלה למטה."],[10,"2 + 3 · 4 = 14, לא 20"]],
 note:"",
 draw(t){ [["1","סוגריים","( )",.3],["2","חזקה ושורש","²  √",1.3],["3","כפל וחילוק, משמאל לימין","·  :",2.3],["4","חיבור וחיסור, משמאל לימין","+  −",3.3]].forEach(([n,w,m,t0],i)=>{ if(t<t0) return; const y=58+i*58, o=pop(t,t0);
     el("rect",{x:60,y,width:560,height:48,rx:12,fill:"#F4F6F9",opacity:o});
     el("circle",{cx:592,cy:y+24,r:17,fill:XC,opacity:o}); M(592,y+33,[[n,"#fff"]],24,{opacity:o});
     HR(562,y+33,w,{"font-size":25,"font-weight":700,opacity:o}); M(120,y+34,[[m,NEG]],30,{opacity:o}); });
   mineB(t,10,"2 + 3 · 4 = 20","קודם כפל, ורק אחר כך חיבור: התשובה 14");
   talk(t,13.5,"כפל וחילוק לפני חיבור וחיסור");
   card(t,[[0,["כתבנו סולם"],["יש סדר קבוע,","כדי שלכולם תצא","אותה תשובה"]],[2.3,["כפל וחילוק:","באותה מדרגה"],["ביניהם הולכים","משמאל לימין"]],[3.3,["חיבור וחיסור:","בסוף"],["גם ביניהם","משמאל לימין"]],[10,["מצאנו מוקש"],["לא לפי סדר","הכתיבה:","לפי הסולם"]]]); }},

{g:"★★ משמאל לימין", nm:"★★ חילוק ואז כפל", title:"★★ 30 : (−5) · 2 − (−7) = ?", key:"30 : (−5) = −6 | (−6) · 2 = −12 | −12 − (−7) = −12 + 7 = −5", dur:20,
 cap:[[0,"חילוק וכפל: משמאל לימין"],[6,"נשאר חיסור של (−7)"],[9,"= −5"]],
 note:"",
 draw(t){ rowsL(t,[{t:.3,p:[["30 : (−5)",XC],[" · 2 − (−7)",INK]]},
                   {t:3,p:[["= ",INK],["(−6) · 2",XC],[" − (−7)",INK]]},
                   {t:6,p:[["= ",INK],["(−12) − (−7)",XC]]},
                   {t:9,p:[["= −12 + 7 = ",INK],["−5",OK]],fin:true}],{y0:84,dy:58});
   mineB(t,12,"30 : (−10)","כפל וחילוק: לפי הסדר, משמאל לימין");
   talk(t,16,"כפל וחילוק: משמאל לימין");
   card(t,[[.3,["חילקנו קודם"],["החילוק נמצא","משמאל לכפל"]],[3,["כפלנו: מינוס 12"],["שלילי כפול","חיובי: שלילי"]],[6,["נשאר חיסור"],["כפל וחילוק","כבר נגמרו"]],[9,["חיסור של מינוס 7","הוא חיבור של 7"],["מינוס 12 ועוד 7:","מינוס 5"]],[12,["מצאנו מוקש"],["לא קופצים","לכפל קודם"]]]); }},

{g:"★★ כפל לפני חיסור", nm:"★★ כפל לפני חיסור", title:"★★ 24 : (−6) − 5 · (−1) = ?", key:"24 : (−6) = −4 | 5 · (−1) = −5 | (−4) − (−5) = −4 + 5 = 1", dur:20,
 cap:[[0,"חילוק וכפל לפני החיסור"],[7,"חיסור של (−5) הוא חיבור של 5"]],
 note:"",
 draw(t){ rowsL(t,[{t:.3,p:[["24 : (−6)",XC],[" − ",INK],["5 · (−1)",XC]]},
                   {t:3.5,p:[["= ",INK],["(−4)",XC],[" − ",INK],["(−5)",XC]]},
                   {t:7,p:[["= −4 + 5",INK]]},
                   {t:9.5,p:[["= ",INK],["1",OK]],fin:true}],{y0:84,dy:58});
   mineB(t,12.5,"(−4) − 5 = −9","קודם כפל, ורק אחר כך חיסור");
   talk(t,16,"קודם כפל וחילוק, אחר כך חיסור");
   card(t,[[.3,["סימנו חילוק וכפל"],["הם לפני","החיסור"]],[3.5,["חישבנו את שניהם"],["בשניהם סימנים","שונים: שלילי"]],[7,["חיסור של מינוס 5","הוא חיבור של 5"],["חיסור של","מספר שלילי:","מוסיפים את הנגדי"]],[9.5,["קיבלנו: 1"],["מינוס 4 ועוד 5","זה 1"]],[12.5,["מצאנו מוקש"],["לא מחסרים","לפני כפל"]]]); }},

{g:"★★ קו שבר", nm:"★★ קו שבר", title:"★★ קו שבר: קודם המונה, אחר כך המכנה", key:"המונה: (−3) · 8 + 6 = −18 | המכנה: 5 − 8 = −3 | (−18) : (−3) = 6", dur:22,
 cap:[[0,"קו השבר הוא כמו סוגריים"],[2,"המונה: −24 + 6 = −18"],[5,"המכנה: 5 − 8 = −3"],[10,"(−18) : (−3) = 6"]],
 note:"",
 draw(t){ seq(t,340,112,[{f:[[["(−3) · 8 + 6",INK]],"5 − 8"],at:.3},{s:"=",at:7},{f:["−18","−3"],c:XC,at:7.3},{s:"=",at:10},{s:"6",c:OK,at:10.3}],34);
   if(t>2){ HR(615,214,"המונה:",{"font-size":24,"font-weight":700,opacity:pop(t,2)}); const e=M(320,214,[["(−3) · 8 + 6 = −24 + 6 = ",INK],["−18",XC]],28), u=seg(t,2.4,3.4); wr(e,u); chalk(e,u); }
   if(t>5){ HR(615,262,"המכנה:",{"font-size":24,"font-weight":700,opacity:pop(t,5)}); const e=M(320,262,[["5 − 8 = ",INK],["−3",XC]],28), u=seg(t,5.4,6.2); wr(e,u); chalk(e,u); }
   mineB(t,13,"(−24) : (−3) + 6 = 14","קו השבר: מחלקים את כל המונה, לא רק חלק");
   talk(t,17.5,"קודם המונה, אחר כך המכנה");
   card(t,[[.3,["כתבנו את השבר"],["קו השבר","הוא כמו סוגריים"]],[2,["חישבנו את המונה"],["קודם כפל,","אחר כך חיבור"]],[5,["חישבנו את המכנה"],["5 פחות 8:","מינוס 3"]],[7,["כתבנו שבר חדש"],["עכשיו נשאר","רק חילוק"]],[10,["חילקנו: 6"],["אותו סימן:","חיובי"]],[13,["מצאנו מוקש"],["מחלקים את","כל המונה"]]]); }},

{g:"★★ חזקה לפני כפל", nm:"★★ חזקה לפני כפל", title:"★★ 2 · (−3)² − 4² = ?", key:"(−3)² = 9 | 4² = 16 | 2 · 9 − 16 = 18 − 16 = 2", dur:20,
 cap:[[0,"קודם החזקות"],[3.5,"(−3)² = 9 | 4² = 16"],[9.5,"= 2"]],
 note:"",
 draw(t){ rowsL(t,[{t:.3,p:[["2 · ",INK],["(−3)²",XC],[" − ",INK],["4²",XC]]},
                   {t:3.5,p:[["= 2 · ",INK],["9",XC],[" − ",INK],["16",XC]]},
                   {t:7,p:[["= ",INK],["18",XC],[" − 16",INK]]},
                   {t:9.5,p:[["= ",INK],["2",OK]],fin:true}],{y0:84,dy:58});
   mineB(t,12.5,"2 · (−3)² = (−6)²","קודם חזקה, ורק אחר כך כפל");
   talk(t,16.5,"קודם חזקה, אחר כך כפל");
   card(t,[[.3,["סימנו שתי חזקות"],["חזקה באה","לפני כפל"]],[3.5,["חישבנו חזקות"],["מינוס 3 בריבוע: 9,","ו־4 בריבוע: 16"]],[7,["כפלנו: 18"],["כפל לפני","חיסור"]],[9.5,["חיסרנו: 2"],["18 פחות 16"]],[12.5,["מצאנו מוקש"],["הריבוע רק על","מה שבסוגריים"]]]); }},

{g:"★★★ שורשים", nm:"★★★ שורש, כפל, חיסור", title:"★★★ √49 − √9 · (−2) = ?", key:"√49 = 7 | √9 = 3 | 7 − 3 · (−2) = 7 − (−6) = 7 + 6 = 13", dur:20,
 cap:[[0,"קודם השורשים"],[3.5,"אחר כך הכפל: 3 · (−2) = −6"],[9,"= 13"]],
 note:"",
 draw(t){ rowsL(t,[{t:.3,p:[["√49",XC],[" − ",INK],["√9",XC],[" · (−2)",INK]]},
                   {t:3.5,p:[["= 7 − ",INK],["3 · (−2)",XC]]},
                   {t:6.5,p:[["= 7 − (−6)",INK]]},
                   {t:9,p:[["= 7 + 6 = ",INK],["13",OK]],fin:true}],{y0:84,dy:58});
   mineB(t,12,"(7 − 3) · (−2) = −8","הכפל שייך רק ל־3, לא ל־7");
   talk(t,16,"שורש כמו חזקה: לפני כפל");
   card(t,[[.3,["התחלנו בשורשים"],["שורש וחזקה:","באותה מדרגה"]],[3.5,["שורש 49 הוא 7,","שורש 9 הוא 3"],["7 בריבוע: 49,","3 בריבוע: 9"]],[6.5,["כפלנו: מינוס 6"],["חיובי כפול","שלילי: שלילי"]],[9,["חיסור של מינוס 6","הוא חיבור של 6"],["7 ועוד 6","זה 13"]],[12,["מצאנו מוקש"],["הכפל שייך","רק ל־3"]]]); }}
];
function wrapMath(h){ return String(h).split(/(<[^>]+>)/).map(p=>p.startsWith("<")?p:p.replace(/[+\-−]?[0-9a-zA-Z²³√□(][0-9a-zA-Z²³√□?\s+\-−·:=(),✓/.]*[0-9a-zA-Z²³□?)✓]/g,m=>/[+\-−·:=]|\(.*,/.test(m)?'<bdi dir="ltr">'+m+'</bdi>':m)).join(""); }
STEPS.forEach(s=>{ s.cap=s.cap.map(([a,b])=>[a,wrapMath(b)]); s.keyH=wrapMath(s.key); });
