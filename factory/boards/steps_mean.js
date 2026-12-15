var KEY=["ממוצע","סכום","חלוקה שווה","מספר הנתונים","ערך קיצוני","מחלקים","מחברים"];  /* המילים שמסבירים: מודגשות ובצבע אחר (רוני 14.12.2026) */
INTENT_COL=false; X_LEFT=false;
/* ---- ממוצע (ז׳–ח׳) · מורה על הלוח: מה עושים ואיך, בלי סיפור · ערכה: רוני מודן ---- */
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

const STEPS = [
{g:"למה צריך?", nm:"למה צריך ממוצע?", title:"למה צריך? השכר בישראל", key:"ממוצע 15,098 ₪ · באמצע 10,586 ₪", dur:10,
 cap:[[0,"השכר הממוצע והשכר שבאמצע."],[5,"איך זה יכול להיות?"]],
 note:"",
 draw(t){ HR(615,96,"השכר הממוצע לשכיר:",{"font-size":27,"font-weight":700,opacity:pop(t,0)}); M(140,96,[["15,098 ₪",INK]],36,{opacity:pop(t,.6)});
   if(t>1.6){ HR(615,156,"השכר באמצע (החציון):",{"font-size":27,"font-weight":700,opacity:pop(t,1.6)}); M(140,156,[["10,586 ₪",INK]],36,{opacity:pop(t,2.2)}); }
   if(t>2.8) HR(615,196,"ביטוח לאומי, ינואר עד יוני 2025",{"font-size":18,fill:MU,opacity:pop(t,2.8)});
   if(t>4) HC(340,256,"רוב השכירים מרוויחים פחות מהממוצע.",{"font-size":25,"font-weight":700,fill:XC,opacity:pop(t,4)});
   if(t>5.5) HC(340,312,"איך זה יכול להיות?",{"font-size":36,"font-weight":700,fill:OPC,opacity:pop(t,5.5)});
   if(t>7) HC(340,356,"בסוף הלוח נדע לענות",{"font-size":21,fill:MU,opacity:pop(t,7)});
   card(t,[[0,["קראנו שני מספרים","על אותו שכר"],["ממוצע ואמצע","הם לא אותו דבר"]],[4,["שמנו לב: רובם","מרוויחים פחות"],["זה מוזר.","נבין בסוף הלוח"]]]); }},

{g:"★ הרעיון", nm:"★ ממוצע הוא חלוקה שווה", title:"★ הרעיון: ממוצע הוא חלוקה שווה", key:"4, 6, 8 ⇐ מעבירים 2 מהגבוה לנמוך ⇐ 6, 6, 6", dur:13,
 cap:[[0,"שלוש עמודות: 4, 6, 8."],[3,"מעבירים 2 מהגבוהה לנמוכה."],[6.5,"לכולן 6. זה הממוצע."]],
 note:"",
 draw(t){ const X=[190,340,490], H=[4,6,8], B=268, P=25, W=64;
   const u=E(t,4,6.2), moved=t>=6.2;
   X.forEach((x,i)=>{ const n=H[i]; for(let k=0;k<n;k++){ const ta=.3+i*.5+k*.06; if(t<ta) continue;
       const mv=i===2&&k>=6&&t>=3; let bx=x, by=B-(k+1)*P;
       if(mv&&t>=4){ const dk=k-6, tx2=X[0], ty=B-(4+dk+1)*P; bx=x+(tx2-x)*u; by=by+(ty-by)*u-Math.sin(u*Math.PI)*60; }
       el("rect",{x:bx-W/2,y:by+2,width:W,height:P-4,rx:5,fill:mv?"rgba(217,59,48,.12)":"rgba(37,99,201,.14)",stroke:mv?OPC:"var(--opt)","stroke-width":mv?3:2,opacity:pop(t,ta)}); } });
   X.forEach((x,i)=>{ if(t<.6+i*.5) return; const v=moved?6:H[i]; M(x,302,[[String(v),moved?OK:INK]],34,{opacity:pop(t,.6+i*.5)}); });
   if(t>3&&t<4.6) lab(X[2]-70,B-7*P,"2",OPC,pop(t,3),26);
   if(t>7){ const y=B-6*P, o=pop(t,7); el("line",{x1:130,y1:y,x2:560,y2:y,stroke:OK,"stroke-width":3,"stroke-dasharray":"10 7",opacity:o}); M(105,y+10,[["6",OK]],32,{opacity:o}); }
   talk(t,9,"ממוצע: כמה יקבל כל אחד בחלוקה שווה");
   card(t,[[0,["ציירנו שלוש","עמודות"],["כל עמודה","היא כמות"]],[3,["העברנו 2","מהגבוה לנמוך"],["כך רואים כמה","יקבל כל אחד","אם מחלקים שווה"]],[6.5,["עכשיו לכולן 6"],["6 הוא","הממוצע"]]]); }},

{g:"★ איך מחשבים", nm:"★ מחברים ומחלקים", title:"★ איך מחשבים? הממוצע של 4, 6, 8", key:"(4 + 6 + 8) : 3 = 18 : 3 = 6", dur:20,
 cap:[[0,"מחברים הכול ומחלקים בכמה מספרים יש."],[7.5,"יוצא 6, כמו בעמודות."]],
 note:"",
 draw(t){ const o0=pop(t,0);
   el("rect",{x:40,y:46,width:600,height:46,rx:12,fill:"#F4F6F9",stroke:"rgba(31,42,68,.12)","stroke-width":1.5,opacity:o0});
   HC(340,77,"מחברים הכול, ומחלקים בכמה מספרים יש",{"font-size":25,"font-weight":700,opacity:o0});
   const r=seq(t,340,176,[{f:["4 + 6 + 8",3],cd:XC,at:1.5},{s:"=",at:4.5},{f:[18,3],cd:XC,at:4.8},{s:"=",at:7.5},{s:"6",c:OK,at:7.8}],38);
   if(t>2.4){ lab(r.P[0],132,"הסכום",MU,pop(t,2.4)); lab(r.P[0],242,"כמה מספרים",XC,pop(t,2.8)); }
   if(t>10.5){ HR(615,284,"בדיקה:",{"font-size":24,"font-weight":700,fill:OK,opacity:pop(t,10.5)}); M(330,284,[["6 + 6 + 6 = 18 ✓",OK]],28,{opacity:pop(t,10.5)}); }
   mineB(t,13.5,[{f:[18,2]},{s:"="},{s:"9"}],"יש 3 מספרים, לכן מחלקים ב־3");
   talk(t,17,"מחברים הכול, מחלקים בכמה מספרים יש");
   card(t,[[0,["כתבנו את הכלל"],["הוא עובד","בכל ממוצע"]],[1.5,["חיברנו את כל","המספרים: 18"],["את זה","מחלקים"]],[4.5,["חילקנו ב־3"],["יש 3 מספרים,","אז 3 חלקים שווים"]],[7.5,["יצא 6"],["בדיוק כמו","בעמודות"]],[10.5,["בדקנו: 6 + 6 + 6","יוצא 18 ✓"],["כל אחד מקבל 6,","וביחד חוזרים ל־18"]],[13.5,["מצאנו מוקש"],["מחלקים ב־2","רק כשיש 2 מספרים"]]]); }},

{g:"★ עם 0", nm:"★ גם 0 נספר", title:"★ מה הממוצע של 6, 0, 9?", key:"(6 + 0 + 9) : 3 = 15 : 3 = 5 · גם 0 נספר", dur:19,
 cap:[[0,"סופרים: 3 מספרים. גם 0 נספר."],[9,"הממוצע 5."]],
 note:"",
 draw(t){ [6,0,9].forEach((v,i)=>{ if(t<.2+i*.3) return; tile(tX(3,i),88,v,"on",pop(t,.2+i*.3));
     if(t>1.5+i*.7) lab(tX(3,i),136,String(i+1),XC,pop(t,1.5+i*.7),24); });
   if(t>1.5) HR(615,92,"סופרים:",{"font-size":24,"font-weight":700,fill:XC,opacity:pop(t,1.5)});
   seq(t,340,206,[{f:["6 + 0 + 9",3],cd:XC,at:4},{s:"=",at:6.5},{f:[15,3],cd:XC,at:6.8},{s:"=",at:9},{s:"5",c:OK,at:9.3}],36);
   if(t>10.5){ HR(615,284,"בדיקה:",{"font-size":24,"font-weight":700,fill:OK,opacity:pop(t,10.5)}); M(330,284,[["5 + 5 + 5 = 15 ✓",OK]],28,{opacity:pop(t,10.5)}); }
   mineB(t,13,[{f:[15,2]},{s:"="},{s:"7.5"}],"0 הוא מספר ברשימה, גם הוא נספר");
   talk(t,16.5,"גם 0 נספר!");
   card(t,[[0,["ספרנו: 3 מספרים"],["גם 0 הוא","מספר ברשימה"]],[4,["חיברנו: 15"],["0 לא מוסיף","לסכום"]],[6.5,["חילקנו ב־3"],["3 מספרים,","3 חלקים שווים"]],[9,["יצא 5"],["5 בין 0 ל־9,","הגיוני"]],[10.5,["בדקנו"],["5 שלוש פעמים","נותן 15 ✓"]],[13,["מצאנו מוקש"],["מי ששכח את 0","חילק ב־2"]]]); }},

{g:"★★ בין הקטן לגדול", nm:"★★ איפה הממוצע יושב?", title:"★★ הממוצע של 3, 4, 8: האם הוא אחד המספרים?", key:"(3 + 4 + 8) : 3 = 5 · 5 לא ברשימה · תמיד בין הקטן לגדול", dur:19,
 cap:[[0,"מחשבים: הממוצע 5."],[7,"5 לא ברשימה, אבל הוא בין 3 ל־8."]],
 note:"",
 draw(t){ seq(t,340,104,[{f:["3 + 4 + 8",3],cd:XC,at:.5},{s:"=",at:2},{f:[15,3],cd:XC,at:2.3},{s:"=",at:3.5},{s:"5",c:OK,at:3.8}],34);
   const AX=100, U=48, Y=214, px=v=>AX+v*U;
   if(t>5){ const o=pop(t,5); el("line",{x1:AX-14,y1:Y,x2:px(10)+14,y2:Y,stroke:INK,"stroke-width":3,"stroke-linecap":"round",opacity:o});
     for(let v=0;v<=10;v++){ el("line",{x1:px(v),y1:Y-7,x2:px(v),y2:Y+7,stroke:INK,"stroke-width":2,opacity:o}); M(px(v),Y+32,[[String(v),[3,4,8].includes(v)?INK:MU]],20,{opacity:o}); }
     [3,4,8].forEach((v,i)=>{ if(t>5.4+i*.4) el("circle",{cx:px(v),cy:Y,r:10,fill:"var(--opt)",opacity:pop(t,5.4+i*.4)}); }); }
   if(t>7){ const o=pop(t,7); el("path",{d:`M${px(5)},${Y-14} l-11,-18 l22,0 Z`,fill:OK,opacity:o}); lab(px(5),Y-42,"הממוצע",OK,o,22); }
   if(t>9){ const o=pop(t,9); el("path",{d:`M${px(3)},${Y+40} L${px(3)},${Y+48} L${px(8)},${Y+48} L${px(8)},${Y+40}`,fill:"none",stroke:"var(--opt)","stroke-width":3,opacity:o});
     lab((px(3)+px(8))/2,Y+68,"בין הקטן לגדול","var(--opt)",o,21); }
   mineB(t,12,"15","15 גדול מ־8? אי אפשר. שכחו לחלק");
   talk(t,15.5,"הממוצע תמיד בין הנתון הקטן לגדול");
   card(t,[[.5,["חישבנו ממוצע:","יצא 5"],["מחברים ומחלקים","ב־3"]],[5,["סימנו את","המספרים על ציר"],["כך רואים","איפה הממוצע"]],[7,["5 לא ברשימה"],["ממוצע לא חייב","להיות אחד מהם"]],[9,["5 נמצא בין","3 ל־8"],["הממוצע תמיד בין","הקטן לגדול"]],[12,["מצאנו מוקש"],["ממוצע מחוץ לטווח","הוא סימן לטעות"]]]); }},

{g:"★★ אחורה", nm:"★★ אחורה: הציון החסר", title:"★★ אחורה: ממוצע 5 ציונים הוא 80. מה הציון החסר?", key:"80 · 5 = 400 · 70 + 75 + 80 + 85 = 310 · 400 − 310 = 90", dur:22,
 cap:[[0,"הולכים אחורה: מהממוצע לסכום."],[10,"הציון החסר: 90."]],
 note:"",
 draw(t){ const V=[70,75,80,85,null];
   V.forEach((v,i)=>{ if(t<.2+i*.25) return; const o=pop(t,.2+i*.25); if(v===null) tile(tX(5,i),84,t>=10.6?90:"?",t>=10.6?"mid":"q",o); else tile(tX(5,i),84,v,"on",o); });
   const row=(t0,y,h,parts)=>{ if(t<t0) return; HR(615,y,h,{"font-size":24,"font-weight":700,opacity:pop(t,t0)}); const e=M(265,y,parts,28), u=seg(t,t0+.3,t0+1); wr(e,u); chalk(e,u); };
   row(3,148,"כל הציונים יחד:",[["80 · ",INK],["5",XC],[" = 400",INK]]);
   row(6.5,190,"מה שכבר יש:",[["70 + 75 + 80 + 85 = 310",INK]]);
   row(10,232,"מה שחסר:",[["400 − 310 = ",INK],["90",OK]]);
   if(t>12.5) HR(615,282,"בדיקה:",{"font-size":24,"font-weight":700,fill:OK,opacity:pop(t,12.5)});
   seq(t,290,270,[{f:["310 + 90",5],cd:XC,at:12.5},{s:"=",at:13.3},{f:[400,5],cd:XC,at:13.5},{s:"=",at:14.2},{s:"80 ✓",c:OK,at:14.4}],24);
   mineB(t,16,"80 · 4 = 320","יש 5 ציונים, לכן כופלים ב־5");
   talk(t,19,"אחורה? כופלים את הממוצע בכמה מספרים יש");
   card(t,[[0,["קראנו: ציון","אחד חסר"],["זו שאלה אחורה:","מהממוצע לציון"]],[3,["כפלנו 80 ב־5","יצא 400"],["אם לכל ציון 80,","ביחד יש 400"]],[6.5,["חיברנו את 4","הציונים: 310"],["זה מה שכבר","יש לנו"]],[10,["חיסרנו","400 − 310 = 90"],["מה שחסר","כדי להגיע ל־400"]],[12.5,["בדקנו: הממוצע","יוצא 80 ✓"],["90 משלים","את הסכום ל־400"]],[16,["מצאנו מוקש"],["סופרים את כל","הציונים, גם החסר"]]]); }},

{g:"★★★ מה יקרה אם?", nm:"★★★ מוסיפים מספר", title:"★★★ מה יקרה לממוצע אם נוסיף מספר?", key:"4, 6, 8 (ממוצע 6) · מוסיפים 2 ⇐ 5 · מוסיפים 6 ⇐ 6 · מוסיפים 10 ⇐ 7", dur:22,
 cap:[[0,"הממוצע 6, הסכום 18."],[2,"קטן מהממוצע: יורד."],[6,"שווה לממוצע: נשאר."],[10,"גדול מהממוצע: עולה."]],
 note:"",
 draw(t){ [4,6,8].forEach((v,i)=>{ if(t<.2+i*.2) return; tile(tX(3,i)-40,80,v,"on",pop(t,.2+i*.2)); });
   if(t>.8){ HR(615,72,"ממוצע 6",{"font-size":24,"font-weight":700,fill:OK,opacity:pop(t,.8)}); HR(615,104,"סכום 18",{"font-size":22,"font-weight":700,fill:MU,opacity:pop(t,1)}); }
   [[2,2,20,5,"יורד ↓","var(--opt)"],[6,6,24,6,"נשאר","var(--muted)"],[10,10,28,7,"עולה ↑","var(--opt)"]].forEach(([t0,a,s,m,vd,vc],i)=>{ if(t<t0) return; const yc=142+i*58;
     HR(615,yc+9,"מוסיפים "+a+":",{"font-size":24,"font-weight":700,opacity:pop(t,t0)});
     seq(t,320,yc,[{f:["18 + "+a,4],cd:XC,at:t0},{s:"=",at:t0+1},{f:[s,4],cd:XC,at:t0+1.3},{s:"=",at:t0+2.2},{s:String(m),c:OK,at:t0+2.5}],26);
     if(t>t0+3.1) HC(95,yc+9,vd,{"font-size":25,"font-weight":700,fill:vc,opacity:pop(t,t0+3.1)}); });
   mineB(t,15,"מוסיפים מספר ⇐ הממוצע עולה","משווים לממוצע: קטן מוריד, גדול מעלה");
   talk(t,18.5,"קטן מהממוצע מוריד, גדול מעלה");
   card(t,[[0,["הממוצע עכשיו 6","הסכום 18"],["נשווה כל מספר","חדש ל־6"]],[2,["הוספנו 2","הממוצע ירד ל־5"],["2 קטן מ־6,","הוא מושך למטה"]],[6,["הוספנו 6","הממוצע נשאר 6"],["6 שווה לממוצע,","לא מושך לשום צד"]],[10,["הוספנו 10","הממוצע עלה ל־7"],["10 גדול מ־6,","הוא מושך למעלה"]],[15,["מצאנו מוקש"],["לא כל מספר מעלה,","משווים לממוצע"]]]); }},

{g:"★★★ אתגר", nm:"★★★ המשכורת של המנהל", title:"★★★ אתגר: המנהל מרוויח הרבה. מה קורה לממוצע?", key:"7, 8, 8, 9, 10, 11, 12, 12, 13 · ממוצע 10, באמצע 10 · 13 ⇐ 103: ממוצע 20, באמצע 10", dur:26,
 cap:[[0,"9 משכורות מסודרות מהקטן לגדול, באלפי ₪."],[9.5,"נניח שהמנהל מרוויח 103 ולא 13."],[16,"8 מתוך 9 מרוויחים פחות מהממוצע."]],
 note:"",
 draw(t){ HR(615,72,"9 משכורות, באלפי ₪:",{"font-size":23,"font-weight":700,fill:MU,opacity:pop(t,0)});
   const S=[7,8,8,9,10,11,12,12,13], big=t>=9.5;
   S.forEach((v,i)=>{ if(t<.3+i*.1) return; const last=i===8&&big; tile(tX(9,i),118,last?103:v,t>=4.5&&i===4?"mid":"on",pop(t,.3+i*.1),last?OPC:null); });
   if(big&&t<11) el("circle",{cx:tX(9,8),cy:110,r:40,fill:"none",stroke:OPC,"stroke-width":3,opacity:pop(t,9.5)});
   if(t>16){ const o=pop(t,16), a=tX(9,0)-TW/2, b=tX(9,7)+TW/2; el("path",{d:`M${a},${138} L${a},${146} L${b},${146} L${b},${138}`,fill:"none",stroke:"var(--opt)","stroke-width":3,opacity:o}); }
   if(t>2){ lab(400,166,"ממוצע",XC,pop(t,2),22); lab(150,166,"באמצע",OK,pop(t,2),22); }
   if(t>2) HR(615,209,"לפני:",{"font-size":24,"font-weight":700,opacity:pop(t,2)});
   seq(t,400,200,[{f:[90,9],cd:XC,at:2},{s:"=",at:3.2},{s:"10",at:3.5}],28);
   if(t>4.5) M(150,209,[["10",OK]],30,{opacity:pop(t,4.5)});
   if(t>11.5) HR(615,267,"אחרי:",{"font-size":24,"font-weight":700,opacity:pop(t,11.5)});
   seq(t,400,258,[{f:[180,9],cd:XC,at:11.5},{s:"=",at:12.6},{s:"20",c:OPC,at:12.9}],28);
   if(t>13.8) M(150,267,[["10",OK]],30,{opacity:pop(t,13.8)});
   mineB(t,19,"רובם מרוויחים בערך 20","8 מתוך 9 מרוויחים פחות. המנהל משך למעלה");
   talk(t,22.5,"ערך קיצוני מושך את הממוצע");
   card(t,[[0,["קראנו 9 משכורות"],["נחשב ממוצע","ונמצא את האמצע"]],[2,["חישבנו ממוצע:","90 חלקי 9 זה 10"],["90 אלף לחלק","ל־9 עובדים"]],[4.5,["מצאנו את","האמצע: 10"],["מסודרים מהקטן לגדול:","החמישי מתוך 9 באמצע"]],[9.5,["המנהל: 103","במקום 13"],["הסכום עלה","מ־90 ל־180"]],[11.5,["חילקנו שוב ב־9","הממוצע: 20"],["הממוצע קפץ","פי 2!"]],[13.8,["האמצע נשאר 10"],["המנהל בקצה,","האמצע לא זז"]],[16,["ספרנו: 8 מתוך 9","מתחת ל־20"],["הממוצע כבר לא","מתאר את רובם"]],[19,["מצאנו מוקש"],["ממוצע לא אומר","כמה מרוויחים רובם"]]]); }},

{g:"חוזרים לשאלה", nm:"חוזרים לשכר בישראל", title:"חוזרים לשאלה: איך זה יכול להיות?", key:"ממוצע 15,098 ₪ · באמצע 10,586 ₪ · משכורות גבוהות מאוד מושכות את הממוצע", dur:14,
 cap:[[0,"הממוצע גבוה מהאמצע."],[4,"מעט משכורות גבוהות מאוד מושכות את הממוצע."],[8,"לכן בודקים גם את האמצע: החציון."]],
 note:"",
 draw(t){ const R=520, K=0.022;
   [["ממוצע",15098,"15,098 ₪",XC,96,0],["באמצע",10586,"10,586 ₪",OK,160,.8]].forEach(([h,v,s,c,y,t0])=>{ if(t<t0) return; const o=pop(t,t0), w=v*K*E(t,t0,t0+1);
     HR(615,y+9,h,{"font-size":26,"font-weight":700,fill:c,opacity:o}); el("rect",{x:R-w,y:y-16,width:w,height:32,rx:6,fill:c,opacity:.85*o});
     if(t>t0+1) M(R-v*K-12,y+10,[[s,INK]],28,{"text-anchor":"end",opacity:pop(t,t0+1)}); });
   if(t>4){ HC(340,232,"מעט אנשים מרוויחים הרבה מאוד,",{"font-size":25,"font-weight":700,opacity:pop(t,4)}); HC(340,268,"והם מושכים את הממוצע למעלה.",{"font-size":25,"font-weight":700,fill:XC,opacity:pop(t,4.6)}); }
   if(t>8){ HC(340,318,"לכן בודקים גם את האמצע: החציון.",{"font-size":25,"font-weight":700,fill:OK,opacity:pop(t,8)}); HC(340,352,"(בשיעור הבא)",{"font-size":20,fill:MU,opacity:pop(t,8.6)}); }
   talk(t,11,"ממוצע לבד לא מספר הכול");
   card(t,[[0,["השווינו את","שני המספרים"],["הממוצע גבוה","מהאמצע"]],[4,["מצאנו את הסיבה"],["משכורות ענק","מושכות את הממוצע,","כמו המנהל"]],[8,["למדנו מה עוד","בודקים"],["גם את האמצע:","החציון"]]]); }},

{g:"סיכום", nm:"3 שאלות מפתח", title:"3 שאלות מפתח, ובוחן קצר", key:"מחברים ומחלקים · אחורה: כופלים · ערך קיצוני מושך", dur:11,
 cap:[[0,"שלוש שאלות, שלוש תשובות."],[8,"רוצים בוחן קצר?"]],
 note:"",
 draw(t){ [["★ איך מחשבים ממוצע?","מחברים הכול, ומחלקים בכמה מספרים יש (גם 0)"],["★★ חסר מספר. מה עושים?","כופלים את הממוצע בכמה מספרים יש, ומחסרים את סכום הידועים"],["★★★ מה מושך את הממוצע?","ערך קיצוני. לכן בודקים גם את האמצע"]].forEach(([q,a],i)=>{ const t0=i*2.4, y=78+i*80; if(t<t0) return;
     HR(615,y,q,{"font-size":25,"font-weight":700,fill:XC,opacity:pop(t,t0)}); if(t>t0+1.1) HR(615,y+36,a,{"font-size":22,opacity:pop(t,t0+1.1)}); });
   if(t>8){ const o=pop(t,8), A=el("a",{href:"https://ronimodan73-design.github.io/aplik/mean/homework.html?m=quiz",style:"cursor:pointer"});
     el("rect",{x:170,y:318,width:340,height:62,rx:20,fill:"#14213D",opacity:o},A); const tt=HC(340,359,"רוצים בוחן קצר? ⬅",{"font-size":28,"font-weight":700,fill:"#fff",opacity:o}); A.appendChild(tt); }
   card(t,[[0,["אספנו את","שלושת הכללים"],["שאלה ותשובה","לכל רמה"]],[8,["סיימנו!"],["עכשיו בוחן קצר,","לבדוק את עצמנו"]]]); }}
];
function ERRC(){ return "var(--bad)"; }
function wrapMath(h){ return String(h).split(/(<[^>]+>)/).map(p=>p.startsWith("<")?p:p.replace(/[+\-−]?[0-9xyma-zA-Z²³½¼(][0-9xyma-zA-Z²³½¼\s+\-−·:=(),✓/.%]*[0-9xyma-zA-Z²³½¼)✓%]/g,m=>/[+\-−·:=%]|\(.*,/.test(m)?'<bdi dir="ltr">'+m+'</bdi>':m)).join(""); }
STEPS.forEach(s=>{ s.cap=s.cap.map(([a,b])=>[a,wrapMath(b)]); s.keyH=wrapMath(s.key); });
/* רוני 15.12.2026: דרגות – ★ איך מחשבים (לאט, נכתב ביד) ⇐ הרעיון ⇐ 3 שאלות (אחורה, רעיון, ערך קיצוני), הפתרון באותו מסך */
(function(){ const by=n=>STEPS.find(s=>s.nm===n);
const HOW={g:"★ איך מחשבים", nm:"★ איך מחשבים ממוצע? לאט", title:"★ איך מחשבים ממוצע? 3 צעדים", key:"מחברים: 4 + 6 + 8 = 18 · סופרים: 3 מספרים · מחלקים: 18 : 3 = 6", dur:32,
 cap:[[0,"ממוצע: מחברים הכול, ומחלקים בכמה מספרים יש."],[5,"צעד 1: מחברים."],[12,"צעד 2: סופרים כמה מספרים יש."],[18,"צעד 3: מחלקים."],[25,"בודקים."]],
 note:"",
 draw(t){ const o0=pop(t,0);
   el("rect",{x:40,y:46,width:600,height:46,rx:12,fill:"#F4F6F9",stroke:"rgba(31,42,68,.12)","stroke-width":1.5,opacity:o0});
   wline(t,0,HC(340,77,"ממוצע = הסכום : כמה מספרים יש",{"font-size":26,"font-weight":700}),true);
   [4,6,8].forEach((v,i)=>{ if(t<2.6+i*.5) return; tile(tX(3,i),136,v,"on",pop(t,2.6+i*.5)); if(t>=13+i*1.2) lab(tX(3,i),186,String(i+1),XC,pop(t,13+i*1.2),26); });
   const lbl=(t0,y,h,c)=>{ if(t>=t0) HR(615,y,h,{"font-size":25,"font-weight":700,fill:c||MU,opacity:pop(t,t0)}); };
   const row=(t0,y,parts,d)=>{ if(t<t0) return; const e=M(290,y,parts,34), u=seg(t,t0,t0+d); wr(e,u); chalk(e,u); };
   lbl(5,240,"1. מחברים:"); row(5.6,240,[["4 + 6 + 8 = ",INK],["18",XC]],5);
   lbl(12,296,"2. סופרים:"); if(t>=16.4) wline(t,16.4,HC(290,296,"3 מספרים",{"font-size":32,"font-weight":700,fill:XC}),true);
   lbl(18,352,"3. מחלקים:"); row(18.6,352,[["18 : ",INK],["3",XC],[" = ",INK],["6",OK]],4);
   lbl(25,410,"בדיקה:",OK); row(25.6,410,[["6 + 6 + 6 = 18 ✓",OK]],3);
   card(t,[[0,["כתבנו את הכלל"],["הוא עובד","בכל ממוצע"]],[5,["צעד 1: חיברנו","את כל המספרים"],["הסכום הוא","כל מה שיש ביחד"]],[12,["צעד 2: ספרנו","יש 3 מספרים"],["מחלקים לכמה","שיש מספרים"]],[18,["צעד 3: חילקנו","18 : 3 = 6"],["כך כל מספר","מקבל חלק שווה"]],[25,["בדקנו","6 + 6 + 6 = 18 ✓"],["חזרנו לסכום,","אז 6 נכון"]]]); }};
HOW.cap=HOW.cap.map(([a,b])=>[a,wrapMath(b)]); HOW.keyH=wrapMath(HOW.key);
const L=[HOW, by("★ ממוצע הוא חלוקה שווה"),
 withQ(by("★★ אחורה: הציון החסר"),{n:1,st:"★★ אחורה",q:["הממוצע של 5 ציונים הוא 80.","ארבעה ציונים: 70, 75, 80, 85.","מה הציון החמישי?"],ask:"איזה ציון חסר, כדי שהממוצע יהיה 80",kw:"ממוצע של 5 ציונים",why:"כופלים 80 · 5 ומקבלים את הסכום"}),
 withQ(by("★★★ מוסיפים מספר"),{n:2,st:"★★★ רעיון",q:["הממוצע של 4, 6, 8 הוא 6.","מוסיפים עוד מספר אחד.","מתי הממוצע עולה, יורד או נשאר?"],ask:"מה קובע אם הממוצע עולה או יורד",kw:"הממוצע עולה או יורד",why:"משווים את המספר החדש לממוצע"}),
 withQ(by("★★★ המשכורת של המנהל"),{n:3,st:"★★★ אתגר",q:["9 משכורות, באלפי ₪:","7, 8, 8, 9, 10, 11, 12, 12, 13","המנהל מרוויח 103 במקום 13.","מה יקרה לממוצע ולאמצע?"],ask:"מי משתנה: הממוצע או המספר שבאמצע",kw:"ערך קיצוני",why:"מספר גדול מאוד מושך את הממוצע"}),
 by("3 שאלות מפתח")];
if(L.some(x=>!x)) throw new Error("mean: step missing"); STEPS.splice(0,STEPS.length,...L); })();
