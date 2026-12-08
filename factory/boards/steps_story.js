INTENT_COL=false; X_LEFT=false;
/* ---- סיפור אמיתי שבונה חשיבה: נועה והמונית בלילה. קדימה, אחורה, השוואה, נקודת מפגש — במספרים פשוטים ובהמללה ---- */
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
  HR(615,408,"🗣 אומרים בקול:",{"font-size":19,"font-weight":700,fill:"var(--opt)",opacity:o});
  HC(340,436,txt,{"font-size":27,"font-weight":700,opacity:pop(t,t0+.3)}); }
/* שאלות הפיצוח: מה אני יודעת / מה אני מחפשת / קדימה או אחורה */
function crack(t,t0,know,want,dir){ const rows=[["מה אני יודעת?",know,INK],["מה אני מחפשת?",want,INK],["קדימה או אחורה?",dir,dir.includes("אחורה")?OPC:XC]];
  rows.forEach(([q,a,c],k)=>{ const tk=t0+k*1.2; if(t<tk) return; const o=pop(t,tk), y=72+k*46;
    HR(615,y,q,{"font-size":25,"font-weight":700,fill:MU,opacity:o}); HR(400,y,a,{"font-size":27,"font-weight":700,fill:c,opacity:o}); }); }
/* הכביש: 0 ק״מ (המסיבה) מימין, 12 ק״מ (הבית) משמאל */
const KX=k=>600-k*42, RY=120;
function road(t,o,marks){ el("line",{x1:KX(0),y1:RY,x2:KX(12),y2:RY,stroke:"#9AA6B6","stroke-width":10,"stroke-linecap":"round",opacity:o});
  for(let k=0;k<=12;k++){ el("line",{x1:KX(k),y1:RY-9,x2:KX(k),y2:RY+9,stroke:"#fff","stroke-width":2,opacity:o}); if(k%2===0) tx(KX(k),RY+32,String(k),{"text-anchor":"middle","font-size":17,fill:MU,opacity:o}); }
  HC(KX(0),RY-24,"🎉 המסיבה",{"font-size":18,opacity:o}); HC(KX(12),RY-24,"🏠 הבית",{"font-size":18,opacity:o});
  (marks||[]).forEach(([k,lab,c])=>{ el("circle",{cx:KX(k),cy:RY,r:9,fill:c,opacity:o}); HC(KX(k),RY+56,lab,{"font-size":17,"font-weight":700,fill:c,opacity:o}); }); }
function cab(t,k){ HC(KX(k),RY+7,"🚕",{"font-size":30}); }
/* טבלה: rows=[[ק״מ, חישוב, מחיר, צבע]] */
function table(t,t0,x0,y0,head,rows,dt){ const W=[90,230,90], o=pop(t,t0); let x=x0;
  head.forEach((h,i)=>{ el("rect",{x:x-W[i],y:y0,width:W[i],height:38,fill:"var(--soft)",stroke:"var(--grid)",opacity:o}); HC(x-W[i]/2,y0+27,h,{"font-size":19,"font-weight":700,opacity:o}); x-=W[i]; });
  rows.forEach((r,j)=>{ const tj=t0+.6+j*(dt||1); if(t<tj) return; const oj=pop(t,tj); let x=x0, y=y0+38+j*36;
    r.slice(0,3).forEach((v,i)=>{ el("rect",{x:x-W[i],y,width:W[i],height:36,fill:r[3]&&i===2?"rgba(23,138,76,.10)":"#fff",stroke:"var(--grid)",opacity:oj}); M(x-W[i]/2,y+26,[[v,i===2?(r[3]||INK):INK]],i===1?20:22,{opacity:oj}); x-=W[i]; }); }); }

const STEPS = [
{g:"הסיפור", nm:"הסיפור: נועה והמונית", title:"נועה במסיבה, 11 בלילה. יש לה 49 ₪. הבית במרחק 12 ק״מ. יספיק לה?", key:"מונית: 9 ₪ פתיחה + 4 ₪ לכל ק״מ", dur:15,
 cap:[[0,"נועה צריכה לחזור הביתה. האוטובוסים כבר לא נוסעים."],[3,"במונית: <b>9 ₪ פתיחה</b>, ועוד <b>4 ₪ על כל ק״מ</b>."],[7,"יש לה <b>49 ₪</b>. הבית במרחק <b>12 ק״מ</b>."],[10,"לפני שמחשבים — <b>מה דעתך? יספיק לה?</b>"]],
 note:"",
 draw(t){ road(t,pop(t,0)); cab(t,0);
   if(t>3){ el("rect",{x:150,y:190,width:380,height:90,rx:16,fill:"rgba(199,122,0,.10)",stroke:XC,"stroke-width":3,opacity:pop(t,3)});
     HC(340,226,"🚕 מחיר המונית:",{"font-size":22,"font-weight":700,opacity:pop(t,3)}); HC(340,264,"9 ₪ פתיחה + 4 ₪ לכל ק״מ",{"font-size":24,"font-weight":700,fill:XC,opacity:pop(t,3.5)}); }
   if(t>7) HC(340,325,"📱 בארנק של נועה: 49 ₪",{"font-size":24,"font-weight":700,fill:OK,opacity:pop(t,7)});
   talk(t,10,"אני חושבת ש... (קודם מנחשים)");
   card(t,[[0,["קראנו את הסיפור"],["קודם מבינים","מה קורה בסיפור"]],[3,["מצאנו את הכלל","של המחיר"],["9 ₪ משלמים פעם אחת,","4 ₪ — על כל ק״מ"]],[10,["ניחשנו"],["ניחוש עוזר לבדוק","אם התשובה הגיונית"]]]); }},

{g:"הרעיון", nm:"מה קבוע? מה x?", title:"מה קבוע? מה משתנה? מה הרעיון?", key:"קבוע: 9 ₪ ו־4 ₪ · משתנה: מספר הק״מ = x · מחיר = 9 + 4 · x", dur:20,
 cap:[[0,"<b>קבוע</b> = לא משתנה בשום נסיעה."],[5,"<b>משתנה</b> = משתנה מנסיעה לנסיעה. קוראים לו <b>x</b>."],[10,"<b>הרעיון:</b> המחיר <b>תלוי</b> בק״מ. משנים את x ⇐ משתנה המחיר."]],
 note:"",
 draw(t){ const row=(y,t0,a,b,c)=>{ if(t<t0) return; const o=pop(t,t0); el("rect",{x:40,y:y-38,width:600,height:72,rx:16,fill:"var(--soft)",stroke:c,"stroke-width":3,opacity:o});
     HR(615,y+10,a,{"font-size":28,"font-weight":700,fill:c,opacity:o}); HR(330,y+10,b,{"font-size":26,"font-weight":700,opacity:o}); };
   row(90,0,"קבוע 🔒","9 ₪ פתיחה",INK); row(170,2.5,"קבוע 🔒","4 ₪ לכל ק״מ",INK); row(250,5,"משתנה 🔄","מספר הק״מ = x",XC);
   if(t>10){ HR(610,352,"המחיר:",{"font-size":34,"font-weight":700,opacity:pop(t,10)}); M(330,352,[["9 + 4 · ",INK],["x",XC]],48,{opacity:pop(t,10)}); }
   talk(t,13,"הקבועים לא זזים. הק״מ משתנים");
   card(t,[[0,["9 ₪ ו־4 ₪","תמיד אותו דבר"],["לכן הם","קבועים"]],[5,["מספר הק״מ","משתנה ⇐ x"],["כל נסיעה","באורך אחר"]],[10,["כתבנו את הכלל","9 + 4 · x"],["המחיר תלוי בק״מ —","זו פונקציה"]]]); }},

{g:"הרעיון", nm:"למה זו פונקציה?", title:"למה זו פונקציה? לכל מספר ק״מ — מחיר אחד בלבד", key:"פונקציה: כל x ⇐ תשובה אחת בדיוק · x בלתי תלוי, המחיר תלוי", dur:26,
 cap:[[0,"לכל מספר ק״מ יש <b>מחיר אחד</b>. 1 ק״מ ⇐ 13 ₪. תמיד."],[6,"מה אם נהג <b>מחליט לפי מצב רוח</b>? 3 ק״מ ⇐ פעם 21 ₪, פעם 30 ₪."],[10,"אז אי אפשר לדעת כמה נשלם. <b>זו לא פונקציה!</b>"],[14,"<b>פונקציה</b> = חוק שנותן לכל מספר שנכנס <b>תשובה אחת בדיוק</b>."],[18,"את הק״מ <b>אנחנו בוחרים</b> — <b>משתנה בלתי תלוי</b>. המחיר <b>נקבע לפי הק״מ</b> — <b>משתנה תלוי</b>."]],
 note:"",
 draw(t){ const o=pop(t,0), L=560, R=380;
   HC(L,74,"ק״מ (x)",{"font-size":24,"font-weight":700,fill:XC,opacity:o}); HC(R,74,"מחיר",{"font-size":24,"font-weight":700,fill:OK,opacity:o});
   [[1,13],[2,17],[3,21]].forEach(([k,p],j)=>{ const tj=.6+j*1.4, y=125+j*62; if(t<tj) return; const oj=pop(t,tj);
     M(L,y+12,[[String(k),XC]],36,{opacity:oj}); M(R,y+12,[[String(p),OK]],36,{opacity:oj});
     const u=E(t,tj+.3,tj+1); el("line",{x1:L-30,y1:y,x2:L-30-(L-R-60)*u,y2:y,stroke:INK,"stroke-width":3,opacity:oj}); });
   if(t>4.8&&t<14){ el("rect",{x:300,y:88,width:330,height:210,rx:16,fill:"none",stroke:OK,"stroke-width":3,opacity:pop(t,4.8)}); HR(290,200,"✓ חץ אחד",{"font-size":24,"font-weight":700,fill:OK,opacity:pop(t,4.8)}); HR(290,232,"לכל ק״מ",{"font-size":24,"font-weight":700,fill:OK,opacity:pop(t,4.8)}); }
   if(t>6){ const o2=pop(t,6), y=320; HC(160,y-30,"😠 נהג לפי מצב רוח",{"font-size":22,"font-weight":700,fill:OPC,opacity:o2});
     M(160,y+20,[["3",XC]],36,{opacity:o2}); M(60,y-5,[["21",OPC]],30,{opacity:o2}); M(60,y+50,[["30",OPC]],30,{opacity:o2});
     el("line",{x1:140,y1:y+8,x2:85,y2:y-12,stroke:OPC,"stroke-width":3,opacity:o2}); el("line",{x1:140,y1:y+12,x2:85,y2:y+40,stroke:OPC,"stroke-width":3,opacity:o2});
     if(t>10) HC(160,y+88,"✗ לא פונקציה",{"font-size":24,"font-weight":700,fill:OPC,opacity:pop(t,10)}); }
   if(t>14){ el("rect",{x:300,y:330,width:330,height:80,rx:16,fill:"rgba(23,138,76,.10)",stroke:OK,"stroke-width":3,opacity:pop(t,14)}); HC(465,362,"פונקציה =",{"font-size":24,"font-weight":700,opacity:pop(t,14)}); HC(465,396,"כל x ⇐ תשובה אחת",{"font-size":26,"font-weight":700,fill:OK,opacity:pop(t,14.5)}); }
   if(t>18){ HC(L,44,"בוחרים ⇐ בלתי תלוי",{"font-size":19,"font-weight":700,fill:XC,opacity:pop(t,18)}); HC(R,44,"נקבע לפי x ⇐ תלוי",{"font-size":19,"font-weight":700,fill:OK,opacity:pop(t,19)}); }
   card(t,[[0,["חיברנו ק״מ למחיר","בחץ"],["מכל ק״מ יוצא","חץ אחד בלבד"]],[6,["נהג לפי מצב רוח:","3 ק״מ ⇐ 21 או 30"],["שני חצים —","אי אפשר לדעת"]],[14,["הגדרנו פונקציה"],["לכל x","תשובה אחת בדיוק"]],[18,["ק״מ = בלתי תלוי","מחיר = תלוי"],["המחיר תלוי בק״מ,","הק״מ לא תלוי במחיר"]]]); }},

{g:"★ קדימה", nm:"★ כמה עולה הנסיעה?", title:"★ קדימה: כמה תעלה נסיעה של 12 ק״מ?", key:"9 + 4 · 12 = 57 ₪ — לא מספיק!", dur:20,
 cap:[[0,"<b>מה אני יודעת?</b> כמה ק״מ. <b>מה אני מחפשת?</b> כמה ₪. זה <b>קדימה</b>."],[4,"בונים טבלה. 1 ק״מ: 9 + 4 = 13. 2 ק״מ: 9 + 4 + 4 = 17."],[9,"רואים חוק: <b>9 + 4 · (מספר הק״מ)</b>."],[12,"12 ק״מ: 9 + 4 · 12 = 9 + 48 = <b>57 ₪</b>."],[15,"57 גדול מ־49. <b>לא מספיק! חסרים לה 8 ₪.</b>"]],
 note:"",
 draw(t){ crack(t,0,"12 ק״מ","כמה שקלים?","קדימה");
   table(t,4,600,200,["ק״מ (x)","9 + 4 · x","מחיר"],[["1","9 + 4 · 1","13"],["2","9 + 4 · 2","17"],["3","9 + 4 · 3","21"]],1.4);
   if(t>12){ table(t,12,600,200+3*36,[],[["12","9 + 4 · 12","57","var(--bad)"]],0); }
   talk(t,15,"12 ק״מ = 57 ₪. יש לה 49. חסרים 8 ₪");
   card(t,[[0,["פיצחנו את השאלה"],["יודעים ק״מ, מחפשים ₪","⇐ הולכים קדימה"]],[4,["בנינו טבלה"],["בטבלה רואים","את החוק חוזר"]],[9,["מצאנו חוק:","9 + 4 · ק״מ"],["9 פעם אחת,","4 על כל ק״מ"]],[12,["הצבנו 12","9 + 48 = 57"],["57 > 49","⇐ לא מספיק"]]]); }},

{g:"★ אחורה", nm:"★ עד איפה מגיעים ב־49 ₪?", title:"★ אחורה: עם 49 ₪ — כמה ק״מ אפשר לנסוע?", key:"49 − 9 = 40 ⇐ 40 : 4 = 10 ק״מ", dur:22,
 cap:[[0,"<b>מה אני יודעת?</b> כמה ₪: 49. <b>מה אני מחפשת?</b> כמה ק״מ. זה <b>אחורה</b>!"],[4,"קודם יורדת הפתיחה: 49 − 9 = <b>40 ₪</b> נשארים לק״מ."],[8,"כל ק״מ עולה 4 ₪. כמה פעמים 4 נכנס ב־40? 40 : 4 = <b>10 ק״מ</b>."],[12,"<b>בודקים קדימה:</b> 9 + 4 · 10 = 49 ✓"],[15,"בדיוק במרחק 10 ק״מ גרה החברה שלה, מאיה! <b>נועה יכולה לישון אצלה.</b>"]],
 note:"",
 draw(t){ crack(t,0,"49 ₪","כמה ק״מ?","אחורה");
   if(t>4){ M(340,240,[["49 − 9 = ",INK],["40",XC]],36,{opacity:pop(t,4)}); HC(340,272,"(קודם מורידים את הפתיחה)",{"font-size":18,fill:MU,opacity:pop(t,4.5)}); }
   if(t>8){ M(340,318,[["40 : 4 = ",INK],["10",OK]],36,{opacity:pop(t,8)}); HC(150,318,"ק״מ",{"font-size":22,"font-weight":700,fill:OK,opacity:pop(t,8)}); }
   if(t>12){ el("rect",{x:40,y:200,width:600,height:150,fill:"var(--panel)",opacity:.0}); HR(615,360,"בדיקה:",{"font-size":22,"font-weight":700,fill:OK,opacity:pop(t,12)}); M(330,360,[["9 + 4 · 10 = 49 ✓",OK]],26,{opacity:pop(t,12)}); }
   if(t>15) talk(t,15,"עם 49 ₪ מגיעים 10 ק״מ — עד מאיה");
   card(t,[[0,["יודעים ₪, מחפשים ק״מ"],["זה הפוך מקודם","⇐ הולכים אחורה"]],[4,["49 − 9 = 40"],["את הפתיחה","משלמים קודם — מורידים"]],[8,["40 : 4 = 10"],["כל ק״מ 4 ₪,","אז מחלקים ב־4"]],[12,["בדקנו קדימה","יצא 49 ✓"],["כך יודעים","שהתשובה נכונה"]]]); }},

{g:"★★ השוואה", nm:"★★ חברת מוניות אחרת", title:"★★ חברה ב׳: בלי פתיחה, 5 ₪ לכל ק״מ. איזו זולה יותר ל־12 ק״מ?", key:"א׳: 57 ₪ · ב׳: 5 · 12 = 60 ₪ ⇐ א׳ זולה", dur:18,
 cap:[[0,"חברה ב׳: <b>אין פתיחה</b>, אבל <b>5 ₪ לכל ק״מ</b>."],[3,"נשמע זול יותר... <b>בודקים, לא מנחשים!</b>"],[6,"חברה ב׳, 12 ק״מ: 5 · 12 = <b>60 ₪</b>."],[10,"חברה א׳: <b>57 ₪</b>. כאן <b>א׳ זולה יותר</b> — למרות הפתיחה!"]],
 note:"",
 draw(t){ const o=pop(t,0);
   el("rect",{x:350,y:70,width:270,height:120,rx:16,fill:"rgba(199,122,0,.10)",stroke:XC,"stroke-width":3,opacity:o}); HC(485,105,"🚕 חברה א׳",{"font-size":22,"font-weight":700,opacity:o}); HC(485,145,"9 פתיחה + 4 לק״מ",{"font-size":20,opacity:o});
   el("rect",{x:60,y:70,width:270,height:120,rx:16,fill:"rgba(37,99,201,.08)",stroke:"var(--opt)","stroke-width":3,opacity:pop(t,.5)}); HC(195,105,"🚖 חברה ב׳",{"font-size":22,"font-weight":700,opacity:pop(t,.5)}); HC(195,145,"0 פתיחה + 5 לק״מ",{"font-size":20,opacity:pop(t,.5)});
   if(t>10) M(485,240,[["57 ₪",OK]],42,{opacity:pop(t,10)}); if(t>6) M(195,240,[["5 · 12 = 60 ₪",OPC]],34,{opacity:pop(t,6)});
   if(t>10){ el("rect",{x:350,y:205,width:270,height:55,rx:12,fill:"none",stroke:OK,"stroke-width":4,opacity:pop(t,10.5)}); }
   talk(t,12,"בלי פתיחה זה לא אומר זול. בודקים!");
   card(t,[[0,["שתי חברות,","שני כללים"],["לכל חברה","חוק משלה"]],[6,["חישבנו את ב׳:","5 · 12 = 60"],["אין פתיחה,","רק 5 על כל ק״מ"]],[10,["השווינו:","57 < 60"],["ניחוש \"נשמע זול\"","לא מספיק — בודקים"]]]); }},

{g:"★★★ חשיבה", nm:"★★★ מתי הן עולות אותו דבר?", title:"★★★ באיזה מרחק שתי החברות עולות אותו מחיר? ומתי כדאי כל אחת?", key:"9 ק״מ: 9 + 4 · 9 = 45 = 5 · 9 ⇐ עד 9 ק״מ ב׳ זולה, אחרי 9 ק״מ א׳ זולה", dur:24,
 cap:[[0,"בונים <b>טבלה אחת לשתי החברות</b>, ומשווים שורה־שורה."],[6,"8 ק״מ: א׳ 41, ב׳ 40 — <b>ב׳ זולה</b>."],[8,"9 ק״מ: א׳ 45, ב׳ 45 — <b>אותו מחיר!</b> זו נקודת המפגש."],[10,"10 ק״מ: א׳ 49, ב׳ 50 — <b>א׳ זולה</b>."],[14,"<b>מסקנה:</b> נסיעה קצרה (עד 9 ק״מ) — חברה ב׳. נסיעה ארוכה — חברה א׳."]],
 note:"",
 draw(t){ const o=pop(t,0), W=[110,170,170], x0=600, y0=70;
   [["ק״מ",INK],["חברה א׳",XC],["חברה ב׳","var(--opt)"]].forEach(([h,c],i)=>{ const x=x0-W.slice(0,i).reduce((a,b)=>a+b,0); el("rect",{x:x-W[i],y:y0,width:W[i],height:40,fill:"var(--soft)",stroke:"var(--grid)",opacity:o}); HC(x-W[i]/2,y0+27,h,{"font-size":22,"font-weight":700,fill:c,opacity:o}); });
   [[8,41,40,6],[9,45,45,8],[10,49,50,10]].forEach(([k,a,b,tk],j)=>{ if(t<tk) return; const oj=pop(t,tk), y=y0+40+j*44, eq=a===b;
     [[String(k),INK],[String(a),a<b?OK:INK],[String(b),b<a?OK:INK]].forEach(([v,c],i)=>{ const x=x0-W.slice(0,i).reduce((p,q)=>p+q,0); el("rect",{x:x-W[i],y,width:W[i],height:44,fill:eq?"rgba(23,138,76,.14)":"#fff",stroke:eq?OK:"var(--grid)","stroke-width":eq?3:1,opacity:oj}); M(x-W[i]/2,y+31,[[v,c]],26,{opacity:oj}); }); });
   if(t>8) HR(140,y0+40+44+30,"⬅ אותו מחיר!",{"font-size":20,"font-weight":700,fill:OK,opacity:pop(t,8.5)});
   if(t>14){ HR(600,300,"פחות מ־9 ק״מ ⇐ חברה ב׳ זולה",{"font-size":22,"font-weight":700,fill:"var(--opt)",opacity:pop(t,14)}); HR(600,338,"יותר מ־9 ק״מ ⇐ חברה א׳ זולה",{"font-size":22,"font-weight":700,fill:XC,opacity:pop(t,15)}); }
   talk(t,18,"פחות מ־9 ק״מ: ב׳. ב־9: אותו מחיר. יותר: א׳");
   card(t,[[0,["טבלה אחת","לשתי החברות"],["כך רואים את שתיהן","באותה שורה"]],[8,["ב־9 ק״מ:","45 = 45"],["זו נקודת המפגש:","אותו ק״מ, אותו מחיר"]],[14,["הסקנו מסקנה"],["המתמטיקה עוזרת","להחליט מה כדאי"]]]); }},

{g:"סיכום", nm:"מה למדנו", title:"מה עשינו בראש? 4 שאלות לכל בעיה", key:"מה אני יודעת? · מה אני מחפשת? · קדימה או אחורה? · בודקת", dur:12,
 cap:[[0,"אלה <b>4 השאלות</b> שעוזרות בכל בעיה — גם במבחן."]],
 note:"",
 draw(t){ [["1. מה אני יודעת?","(כמה ק״מ? כמה ₪?)",XC],["2. מה אני מחפשת?","(מה השאלה רוצה?)",XC],["3. קדימה או אחורה?","(יודעים ק״מ ⇐ קדימה · יודעים ₪ ⇐ אחורה)",OPC],["4. בודקת","(מציבים את התשובה — יוצא נכון?)",OK]].forEach(([a,b,c],k)=>{ const tk=k*1.5; if(t<tk) return; const o=pop(t,tk), y=95+k*78;
     el("rect",{x:50,y:y-40,width:580,height:68,rx:14,fill:"var(--soft)",stroke:c,"stroke-width":3,opacity:o}); HR(605,y-8,a,{"font-size":24,"font-weight":700,fill:c,opacity:o}); HR(605,y+18,b,{"font-size":18,fill:MU,opacity:o}); });
   card(t,[[0,["4 שאלות קבועות"],["כשיודעים מה לשאול,","יודעים מה לעשות"]]]); }}
];
function ERRC(){ return "var(--bad)"; }
function wrapMath(h){ return String(h).split(/(<[^>]+>)/).map(p=>p.startsWith("<")?p:p.replace(/[+\-−]?[0-9xyma-zA-Z²³½¼(][0-9xyma-zA-Z²³½¼\s+\-−·:=(),✓/.]*[0-9xyma-zA-Z²³½¼)✓]/g,m=>/[+\-−·:=]|\(.*,/.test(m)?'<bdi dir="ltr">'+m+'</bdi>':m)).join(""); }
STEPS.forEach(s=>{ s.cap=s.cap.map(([a,b])=>[a,wrapMath(b)]); s.keyH=wrapMath(s.key); });
