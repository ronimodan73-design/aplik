var KEY=["פרבולה","קודקוד","ציר הסימטריה","ציר סימטריה","נקודות החיתוך","עולה","יורדת","שאלה הפוכה","מקסימום","מינימום","הכלל"];  /* המילים שמסבירים: מודגשות ובצבע אחר */
INTENT_COL=false; X_LEFT=false;
/* ---- פרבולה (ט׳) · הדוכן ביריד · מורה על הלוח · ערכה: רוני מודן ---- */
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
/* תיבת המוקש: y 298–374. wrong = טקסט, או רשימת פריטים לשבר (seq) */
function mineB(t,t0,wrong,why){ if(t<t0) return; const o=pop(t,t0);
  (window.__say=window.__say||[]).push("שימו לב, מוקש. "+why);
  el("rect",{x:40,y:298,width:600,height:76,rx:14,fill:"rgba(217,59,48,.05)",stroke:"var(--bad)","stroke-width":2,"stroke-dasharray":"10 6",opacity:o});
  HR(615,326,"⚠ המוקש:",{"font-size":window.__P?26:22,"font-weight":700,fill:"var(--bad)",opacity:o});
  let x0,x1,ym;
  if(Array.isArray(wrong)){ const r=seq(t,150,330,wrong.map(w=>Object.assign({at:t0,c:"var(--bad)"},w)),22); x0=r.x0; x1=r.x1; ym=330;
    if(t>t0+.8){ const u=E(t,t0+.8,t0+1.4); el("line",{x1:x0-4,y1:ym+22,x2:x0-4+(x1-x0+8)*u,y2:ym+22-44*u,stroke:"var(--bad)","stroke-width":3,"stroke-linecap":"round"}); } }
  else { const w=/[א-ת]/.test(wrong)?HC(300,326,wrong,{"font-size":24,"font-weight":700,fill:"var(--bad)",opacity:o}):M(300,326,[[wrong,"var(--bad)"]],26,{opacity:o});
    if(t>t0+.8&&w&&w.getBBox){ const b=w.getBBox(), u=E(t,t0+.8,t0+1.4); el("line",{x1:b.x,y1:b.y+b.height/2,x2:b.x+b.width*u,y2:b.y+b.height/2,stroke:"var(--bad)","stroke-width":3}); } }
  HR(615,362,why,{"font-size":window.__P?27:22,"font-family":window.__P?"Assistant,Rubik,Arial":null,fill:INK,opacity:pop(t,t0+1)}); }

/* כרטיסי מספרים (משמאל לימין) */
const TW=62, TG=8;
function tx0(n){ return 340-(n*TW+(n-1)*TG)/2; }
function tX(n,i){ return tx0(n)+i*(TW+TG)+TW/2; }
function tile(x,y,v,st,o,col){ const mid=st==="mid", q=st==="q";
  el("rect",{x:x-TW/2,y:y-30,width:TW,height:46,rx:10,fill:mid?"rgba(23,138,76,.15)":"#fff",stroke:mid?OK:q?XC:"var(--grid)","stroke-width":mid||q?3:2,"stroke-dasharray":q?"6 5":null,opacity:o});
  M(x,y+4,[[String(v),col||(mid?OK:q?XC:INK)]],String(v).length>2?24:28,{opacity:o}); }

/* חילוק תמיד כשבר מאונך. פריט: {f:[מונה, מכנה], c, cd, at} או {s:"= 6", c, at}. מחזיר מרכזים וקצוות */
function _p(s,c){ return Array.isArray(s)?s:[[String(s),c||INK]]; }
function seq(t,cx,yc,items,fs){ fs=fs||34; const W=items.map(it=>{ if(it.f){ const a=M(-3000,0,_p(it.f[0],it.c),fs), b=M(-3000,0,[[String(it.f[1]),it.cd||it.c||INK]],fs);
      const w=Math.max(a.getBBox().width,b.getBBox().width)+14; a.remove(); b.remove(); return w; }
    const a=M(-3000,0,_p(it.s,it.c),fs), w=a.getBBox().width; a.remove(); return w; });
  const gap=fs*0.32, tot=W.reduce((a,b)=>a+b,0)+gap*(W.length-1); let x=cx-tot/2; const P=[], x0=x;
  items.forEach((it,i)=>{ const xc=x+W[i]/2; P.push(xc); x+=W[i]+gap; if(t<it.at) return; const o=pop(t,it.at);
    if(it.f){ M(xc,yc-fs*0.2,_p(it.f[0],it.c),fs,{opacity:o}); M(xc,yc+fs*0.92,[[String(it.f[1]),it.cd||it.c||INK]],fs,{opacity:o});
      el("line",{x1:xc-W[i]/2,y1:yc,x2:xc+W[i]/2,y2:yc,stroke:it.c||INK,"stroke-width":3,"stroke-linecap":"round",opacity:o}); }
    else { const e=M(xc,yc+fs*0.32,_p(it.s,it.c),fs), u=seg(t,it.at,it.at+.5); wr(e,u); chalk(e,u); } });
  return {P,x0,x1:x0+tot}; }
function lab(x,y,s,c,o,fs){ HC(x,y,s,{"font-size":fs||20,"font-weight":700,fill:c||MU,opacity:o}); }

/* ---- הגרף: מחיר x (0–10 ₪), כסף בקופה y = x · (20 − 2x) ---- */
const f=x=>x*(20-2*x), GX=x=>100+x*46, GY=y=>270-y*3.6;
function axes(t,t0){ if(t<t0) return; const o=pop(t,t0);
  el("line",{x1:GX(0),y1:GY(0),x2:GX(10)+26,y2:GY(0),stroke:INK,"stroke-width":3,"stroke-linecap":"round",opacity:o});
  el("line",{x1:GX(0),y1:GY(0),x2:GX(0),y2:GY(50)-26,stroke:INK,"stroke-width":3,"stroke-linecap":"round",opacity:o});
  for(let v=0;v<=10;v++){ el("line",{x1:GX(v),y1:GY(0)-5,x2:GX(v),y2:GY(0)+5,stroke:INK,"stroke-width":2,opacity:o}); M(GX(v),GY(0)+26,[[String(v),MU]],18,{opacity:o}); }
  for(let v=10;v<=50;v+=10){ el("line",{x1:GX(0)-5,y1:GY(v),x2:GX(10),y2:GY(v),stroke:"var(--grid)","stroke-width":1,opacity:o}); M(GX(0)-22,GY(v)+6,[[String(v),MU]],17,{opacity:o}); }
  HC(GX(10)+56,GY(0)+26,"מחיר (₪)",{"font-size":19,"font-weight":700,fill:MU,opacity:o});
  HC(GX(0)+4,GY(50)-34,"כסף בקופה (₪)",{"font-size":19,"font-weight":700,fill:MU,opacity:o}); }
function curve(t,t0,t1,col,a,b,w){ if(t<t0) return; a=a==null?0:a; b=b==null?10:b; const u=E(t,t0,t1), e=a+(b-a)*u; let d="";
  for(let x=a;x<=e+1e-9;x+=.1) d+=(d?"L":"M")+GX(x).toFixed(1)+","+GY(f(x)).toFixed(1);
  if(d) el("path",{d,fill:"none",stroke:col||"var(--opt)","stroke-width":w||4,"stroke-linecap":"round","stroke-linejoin":"round"}); }
function pt(t,t0,x,col,r){ if(t<t0) return; el("circle",{cx:GX(x),cy:GY(f(x)),r:r||7,fill:col||"var(--opt)",stroke:"#fff","stroke-width":2,opacity:pop(t,t0)}); }
function dash(t,t0,x1,y1,x2,y2,col){ if(t<t0) return; const u=E(t,t0,t0+.6); el("line",{x1,y1,x2:x1+(x2-x1)*u,y2:y1+(y2-y1)*u,stroke:col||MU,"stroke-width":2.5,"stroke-dasharray":"8 6"}); }

const STEPS = [
{g:"למה צריך?", nm:"למה צריך? הדוכן ביריד", title:"למה צריך? דוכן העוגיות ביריד", key:"מחיר גבוה: יותר כסף על כל עוגייה, אבל פחות קונים", dur:13,
 cap:[[0,"נועה ונבו מוכרים עוגיות ביריד."],[7,"באיזה מחיר נכנס הכי הרבה כסף?"]],
 note:"",
 draw(t){ HR(615,90,"נועה ונבו אפו עוגיות בבית,",{"font-size":27,"font-weight":700,opacity:pop(t,0)}); HR(615,128,"ומוכרים אותן ביריד של בית הספר.",{"font-size":27,"font-weight":700,opacity:pop(t,.5)});
   if(t>2) HR(615,184,"בחינם: עשרים ילדים לוקחים עוגייה.",{"font-size":26,opacity:pop(t,2)});
   if(t>3.8) HR(615,226,"כל שקל שמוסיפים למחיר: שני ילדים פחות קונים.",{"font-size":26,opacity:pop(t,3.8)});
   if(t>7) HC(340,300,"באיזה מחיר נכנס הכי הרבה כסף?",{"font-size":34,"font-weight":700,fill:OPC,opacity:pop(t,7)});
   if(t>9) HC(340,346,"נחשו! בסוף הלוח נדע בדיוק",{"font-size":22,fill:MU,opacity:pop(t,9)});
   card(t,[[0,["קראנו את הסיפור"],["העוגיות מהבית,","כל שקל הוא רווח"]],[3.8,["שמנו לב: מחיר","גבוה = פחות קונים"],["יותר כסף לעוגייה,","אבל פחות עוגיות"]],[7,["שאלנו שאלה"],["נמצא את המחיר","הכי טוב"]]]); }},

{g:"★ מחשבים", nm:"★ מחשבים: מחיר 4 ₪", title:"★ כמה כסף נכנס במחיר 4 ₪?", key:"קונים: 20 − 2 · 4 = 12 | בקופה: 4 · 12 = 48 ₪", dur:19,
 cap:[[0,"קודם: כמה ילדים קונים."],[4,"אחר כך: מחיר כפול קונים."]],
 note:"",
 draw(t){ const row=(t0,y,h,parts)=>{ if(t<t0) return; HR(615,y,h,{"font-size":25,"font-weight":700,opacity:pop(t,t0)}); const e=M(250,y,parts,30), u=seg(t,t0+.3,t0+1.1); wr(e,u); chalk(e,u); };
   row(0,80,"כמה ילדים קונים?",[["20 − 2 · ",INK],["4",XC],[" = 12",INK]]);
   row(4,140,"כמה כסף בקופה?",[["4",XC],[" · 12 = ",INK],["48 ₪",OK]]);
   if(t>8){ el("rect",{x:40,y:176,width:600,height:104,rx:14,fill:"#F4F6F9",opacity:pop(t,8)});
     HR(615,214,"הכלל לכל מחיר:",{"font-size":25,"font-weight":700,opacity:pop(t,8)}); M(270,214,[["y = ",INK],["x",XC],[" · (20 − 2",INK],["x",XC],[")",INK]],32,{opacity:pop(t,8.4)});
     HR(615,258,"המחיר הוא x, והכסף בקופה הוא y",{"font-size":22,fill:MU,opacity:pop(t,9.2)}); }
   mineB(t,12,"4 · 20 = 80","במחיר 4 רק 12 ילדים קונים, לא 20");
   talk(t,16,"כסף = מחיר כפול מספר הקונים");
   card(t,[[0,["חישבנו כמה","ילדים קונים: 12"],["כל שקל מוריד 2,","ו־4 שקלים מורידים 8"]],[4,["כפלנו מחיר","בקונים: 48 ₪"],["כל אחד מ־12","הילדים משלם 4"]],[8,["כתבנו כלל"],["כך מחשבים","לכל מחיר"]],[12,["מצאנו מוקש"],["כופלים במספר","הקונים באמת"]]]); }},

{g:"★ הגרף", nm:"★ הגרף: עולה ואז יורד", title:"★ שמים את כל המחירים בגרף", key:"0, 18, 32, 42, 48, 50, 48, 42, 32, 18, 0 | הקו נקרא פרבולה", dur:17,
 cap:[[0,"נקודה לכל מחיר."],[8,"מחברים: קשת. קוראים לה פרבולה."]],
 note:"",
 draw(t){ axes(t,0); for(let x=0;x<=10;x++) pt(t,1+x*.5,x);
   curve(t,8,10.5,"var(--opt)",0,10,4);
   if(t>11) HC(GX(5),GY(50)-16,"פרבולה",{"font-size":28,"font-weight":700,fill:"var(--opt)",opacity:pop(t,11)});
   talk(t,13.5,"הנקודות עולות, ואז יורדות");
   card(t,[[0,["סימנו נקודה","לכל מחיר"],["המחיר למטה,","הכסף למעלה"]],[6.5,["ראינו: עולה,","ואז יורדת"],["בהתחלה כל שקל","מוסיף כסף"]],[8,["חיברנו לקשת"],["הקשת הזאת","נקראת פרבולה"]]]); }},

{g:"★ הקודקוד", nm:"★ הקודקוד: הכי הרבה כסף", title:"★ הקודקוד: איפה הכי הרבה כסף?", key:"הקודקוד (5, 50): במחיר 5 ₪ נכנסים 50 ₪", dur:18,
 cap:[[0,"עד 5 הגרף עולה."],[3,"אחרי 5 הוא יורד."],[6,"הנקודה הכי גבוהה: הקודקוד."]],
 note:"",
 draw(t){ axes(t,0); curve(t,0,0,"var(--opt)",0,10,4);
   curve(t,.8,2.4,OK,0,5,7); if(t>2.4) HC(GX(1.6),GY(f(2.2))-24,"עולה",{"font-size":24,"font-weight":700,fill:OK,opacity:pop(t,2.4)});
   curve(t,3,4.6,OPC,5,10,7); if(t>4.6) HC(GX(8.6),GY(f(7.8))-24,"יורדת",{"font-size":24,"font-weight":700,fill:OPC,opacity:pop(t,4.6)});
   if(t>6){ dash(t,6,GX(5),GY(50),GX(5),GY(0)); dash(t,6.3,GX(5),GY(50),GX(0),GY(50)); pt(t,6,5,XC,11); M(GX(5)+70,GY(50)+6,[["(5, 50)",XC]],26,{opacity:pop(t,6.6)}); }
   mineB(t,10,"הכי יקר = הכי הרבה כסף","במחיר 10 אף אחד לא קונה: 0 ₪");
   talk(t,14,"הקודקוד: הנקודה הכי גבוהה");
   card(t,[[0,["צבענו את","החלק העולה"],["עד 5 ₪ כל","שקל מוסיף כסף"]],[3,["צבענו את","החלק היורד"],["אחרי 5 ₪ כל","שקל מוריד כסף"]],[6,["מצאנו את","הקודקוד: (5, 50)"],["במחיר 5 ₪","נכנסים 50 ₪"]],[10,["מצאנו מוקש"],["הכי יקר זה לא","הכי הרבה כסף"]]]); }},

{g:"★★ ציר הסימטריה", nm:"★★ ציר הסימטריה", title:"★★ ציר הסימטריה: אותו כסף משני הצדדים", key:"4 ו־6 נותנים 48 | 2 ו־8 נותנים 32 | באמצע: x = 5", dur:20,
 cap:[[0,"במחיר 4 וגם במחיר 6: אותו כסף."],[9,"באמצע ביניהם: הציר."]],
 note:"",
 draw(t){ axes(t,0); curve(t,0,0,"var(--opt)",0,10,4);
   pt(t,1,4,XC,9); pt(t,1.4,6,XC,9); dash(t,2,GX(4),GY(48),GX(6),GY(48),XC); if(t>2.6){ M(GX(4)-30,GY(48)+30,[["48",XC]],22,{opacity:pop(t,2.6)}); M(GX(6)+30,GY(48)+30,[["48",XC]],22,{opacity:pop(t,2.6)}); }
   pt(t,4.5,2,"var(--det)",9); pt(t,4.9,8,"var(--det)",9); dash(t,5.5,GX(2),GY(32),GX(8),GY(32),"var(--det)"); if(t>6.1){ M(GX(2)-30,GY(32)+8,[["32",MUL]],22,{opacity:pop(t,6.1)}); M(GX(8)+30,GY(32)+8,[["32",MUL]],22,{opacity:pop(t,6.1)}); }
   if(t>9){ const u=E(t,9,10); el("line",{x1:GX(5),y1:GY(0)+8,x2:GX(5),y2:GY(0)+8-(GY(0)-GY(50)+30)*u,stroke:OK,"stroke-width":3.5,"stroke-dasharray":"12 7"}); M(GX(5)+44,GY(0)-14,[["x = 5",OK]],24,{opacity:pop(t,10)}); }
   if(t>11) HR(615,330,"באמצע בין 4 ל־6:",{"font-size":24,"font-weight":700,opacity:pop(t,11)});
   seq(t,240,318,[{f:["4 + 6",2],cd:XC,at:11.4},{s:"=",at:12.4},{s:"5",c:OK,at:12.7}],28);
   talk(t,15.5,"זוג עם אותו כסף? הציר באמצע ביניהם");
   card(t,[[1,["סימנו 4 ו־6"],["בשניהם נכנסים","48 ₪ בדיוק"]],[4.5,["סימנו 2 ו־8"],["גם הם זוג:","32 ₪ בשניהם"]],[9,["ציירנו את הציר","באמצע: x = 5"],["הוא קו אנכי,","והפרבולה כמו מראה"]],[11,["חישבנו את","האמצע: 5"],["אמצע של שני","מספרים: מחברים ומחלקים ב־2"]]]); }},

{g:"★★ חיתוך עם ציר x", nm:"★★ מתי 0 ₪ בקופה?", title:"★★ נקודות החיתוך עם ציר x: מתי אין כסף בכלל?", key:"(0, 0) בחינם | (10, 0) אף אחד לא קונה | (0 + 10) : 2 = 5", dur:18,
 cap:[[0,"בחינם: אין כסף."],[3.5,"ב־10 ₪: אף אחד לא קונה."],[8,"הקודקוד בדיוק באמצע."]],
 note:"",
 draw(t){ axes(t,0); curve(t,0,0,"var(--opt)",0,10,4);
   if(t>.8){ pt(t,.8,0,OPC,11); HC(GX(0)+52,GY(0)-22,"בחינם",{"font-size":22,"font-weight":700,fill:OPC,opacity:pop(t,1.2)}); }
   if(t>3.5){ pt(t,3.5,10,OPC,11); HC(GX(10)-30,GY(0)-48,"אף אחד",{"font-size":22,"font-weight":700,fill:OPC,opacity:pop(t,3.9)}); HC(GX(10)-30,GY(0)-22,"לא קונה",{"font-size":22,"font-weight":700,fill:OPC,opacity:pop(t,3.9)}); }
   if(t>8){ HR(615,330,"הקודקוד באמצע:",{"font-size":24,"font-weight":700,opacity:pop(t,8)}); dash(t,8,GX(5),GY(0),GX(5),GY(50),OK); pt(t,9.5,5,OK,9); }
   seq(t,240,318,[{f:["0 + 10",2],cd:XC,at:8.4},{s:"=",at:9.4},{s:"5",c:OK,at:9.7}],28);
   talk(t,13.5,"שתי נקודות חיתוך, והקודקוד באמצע");
   card(t,[[.8,["סימנו את (0, 0)"],["במחיר 0","לא נכנס כסף"]],[3.5,["סימנו את (10, 0)"],["20 − 2 · 10 = 0,","אין קונים"]],[8,["חישבנו את","האמצע: 5"],["הקודקוד תמיד","באמצע ביניהן"]]]); }},

{g:"★★ למה בריבוע?", nm:"★★ למה בריבוע?", title:"★★ למה הקו מתעקם? בגלל x בריבוע", key:"y = x · (20 − 2x) = 20x − 2x² | מספר שלילי לפני x²: פונה למטה", dur:20,
 cap:[[0,"x מופיע פעמיים."],[5,"x כפול x הוא x²."],[10,"מינוס לפני x²: הפרבולה פונה למטה."]],
 note:"",
 draw(t){ const FP=[["y = ",INK],["x",XC],[" · (20 − 2",INK],["x",XC],[")",INK]], e1=M(340,84,FP,32,{opacity:pop(t,0)});
   if(t>1.5){ const w=p=>{ const m=M(-3000,0,p,32), v=m.getBBox().width; m.remove(); return v; }, L=340-w(FP)/2;  /* "המחיר" מתחת ל־x הראשון, "הקונים" מתחת לסוגריים */
     HC(L+w(FP.slice(0,2))-w([FP[1]])/2,124,"המחיר",{"font-size":21,"font-weight":700,fill:XC,opacity:pop(t,1.5)});
     HC(L+w(FP)-w([["(20 − 2",INK],["x",XC],[")",INK]])/2,124,"הקונים",{"font-size":21,"font-weight":700,fill:XC,opacity:pop(t,2.2)}); }
   if(t>5){ const e=M(340,172,[["y = 20",INK],["x",XC],[" − 2",INK],["x²",OPC]],32), u=seg(t,5,6); wr(e,u); chalk(e,u); }
   if(t>6.5) HC(340,214,"x כפול x: לכן זה לא קו ישר",{"font-size":23,"font-weight":700,fill:OPC,opacity:pop(t,6.5)});
   const mini=(cx,up,t0,txt1,txt2,col)=>{ if(t<t0) return; const o=pop(t,t0); let d="";
     for(let k=-1;k<=1.0001;k+=.1){ const X=cx+k*70, Y=up?(292-62*k*k):(230+62*k*k); d+=(d?"L":"M")+X.toFixed(1)+","+Y.toFixed(1); }
     el("path",{d,fill:"none",stroke:col,"stroke-width":5,"stroke-linecap":"round",opacity:o});
     HC(cx,324,txt1,{"font-size":21,"font-weight":700,fill:col,opacity:o}); HC(cx,350,txt2,{"font-size":20,fill:INK,opacity:o}); };
   mini(200,false,10,"לפני x² מספר שלילי","פונה למטה: מקסימום",OPC);
   mini(480,true,13,"לפני x² מספר חיובי","פונה למעלה: מינימום",OK);
   talk(t,16.5,"שלילי לפני x²: פונה למטה");
   card(t,[[0,["כתבנו את הכלל"],["x מופיע","פעמיים"]],[1.5,["סימנו: פעם במחיר,","פעם בקונים"],["כשהמחיר עולה,","הקונים יורדים"]],[5,["פתחנו סוגריים"],["x כפול x","הוא x²"]],[10,["הסתכלנו על","המספר לפני x²"],["אצלנו −2: שלילי,","לכן יש מקסימום"]],[13,["השווינו לחיובי"],["חיובי: פונה","למעלה, יש מינימום"]]]); }},

{g:"★★★ שאלה הפוכה", nm:"★★★ שאלה הפוכה: מהכסף למחיר", title:"★★★ שאלה הפוכה: באיזה מחיר נכנסו 42 ₪?", key:"3 · 14 = 42 ✓ | 7 · 6 = 42 ✓ | שתי תשובות", dur:23,
 cap:[[0,"הולכים מהכסף אל המחיר."],[4,"הקו פוגש את הפרבולה פעמיים."],[9,"שתי תשובות: 3 ₪ או 7 ₪."]],
 note:"",
 draw(t){ axes(t,0); curve(t,0,0,"var(--opt)",0,10,4);
   if(t>1){ const u=E(t,1,2.5); el("line",{x1:GX(0),y1:GY(42),x2:GX(0)+(GX(10)-GX(0))*u,y2:GY(42),stroke:XC,"stroke-width":3,"stroke-dasharray":"10 6"}); }
   pt(t,4,3,XC,10); pt(t,4.6,7,XC,10); dash(t,5,GX(3),GY(42),GX(3),GY(0),XC); dash(t,5.4,GX(7),GY(42),GX(7),GY(0),XC);
   if(t>6.2){ el("circle",{cx:GX(3),cy:GY(0),r:15,fill:"none",stroke:OK,"stroke-width":3.5,opacity:pop(t,6.2)}); el("circle",{cx:GX(7),cy:GY(0),r:15,fill:"none",stroke:OK,"stroke-width":3.5,opacity:pop(t,6.5)}); }
   if(t>9&&t<13){ HR(615,330,"בדיקה:",{"font-size":24,"font-weight":700,fill:OK,opacity:pop(t,9)}); M(400,330,[["3 · 14 = 42 ✓",OK]],26,{opacity:pop(t,9.3)}); M(170,330,[["7 · 6 = 42 ✓",OK]],26,{opacity:pop(t,10)}); }
   mineB(t,13,"רק 3 ₪","יש עוד תשובה: גם 7 ₪");
   talk(t,16.5,"שאלה הפוכה? בודקים את שני הצדדים");
   card(t,[[0,["קראנו: הכסף","ידוע, המחיר לא"],["זו שאלה הפוכה"]],[1,["ציירנו קו","בגובה 42"],["מחפשים איפה","הוא פוגש את הקשת"]],[4,["מצאנו שתי","נקודות"],["הפרבולה סימטרית,","אז יש זוג"]],[9,["בדקנו את","שתי התשובות ✓"],["במחיר 3: 14 קונים,","במחיר 7: 6 קונים"]],[13,["מצאנו מוקש"],["לא עוצרים אחרי","תשובה אחת: מחפשים","גם את הזוג"]]]); }},

{g:"סיכום", nm:"סיכום: ארבע מילים", title:"סיכום: מה למדנו על הפרבולה?", key:"פרבולה | קודקוד (5, 50) | ציר סימטריה x = 5 | נקודות חיתוך (0, 0), (10, 0)", dur:12,
 cap:[[0,"ארבע מילים לזכור."],[8,"במחיר 5 ₪ נכנסים 50 ₪."]],
 note:"",
 draw(t){ [["פרבולה","הקשת: עולה ואז יורדת","var(--opt)"],["קודקוד","הנקודה הכי גבוהה",XC],["ציר סימטריה","הקו האנכי באמצע",OK],["נקודות חיתוך","איפה הקשת פוגשת את ציר x",OPC]].forEach(([w,d,c],i)=>{ const t0=.4+i*1.6; if(t<t0) return; const y=86+i*62, o=pop(t,t0);
     el("rect",{x:60,y:y-34,width:560,height:52,rx:12,fill:"#F4F6F9",opacity:o}); HR(600,y,w,{"font-size":27,"font-weight":700,fill:c,opacity:o}); HR(400,y,d,{"font-size":23,opacity:pop(t,t0+.4)}); });
   if(t>8) HC(340,350,"התשובה ליריד: מוכרים ב־5 ₪, ומקבלים 50 ₪",{"font-size":26,"font-weight":700,fill:OK,opacity:pop(t,8)});
   card(t,[[0,["אספנו ארבע","מילים"],["כל אחת עם","דוגמה מהדוכן"]],[8,["ענינו על","השאלה מההתחלה"],["עכשיו תרגול:","6 שאלות קצרות"]]]); }}
];
function ERRC(){ return "var(--bad)"; }
function wrapMath(h){ return String(h).split(/(<[^>]+>)/).map(p=>p.startsWith("<")?p:p.replace(/[+\-−]?[0-9xyma-zA-Z²³½¼(][0-9xyma-zA-Z²³½¼\s+\-−·:=(),✓/.%]*[0-9xyma-zA-Z²³½¼)✓%]/g,m=>/[+\-−·:=%]|\(.*,/.test(m)?'<bdi dir="ltr">'+m+'</bdi>':m)).join(""); }
STEPS.forEach(s=>{ s.cap=s.cap.map(([a,b])=>[a,wrapMath(b)]); s.keyH=wrapMath(s.key); });
