/* מאגר היחס של צ׳יפ: דלתות, טעויות קלאסיות, שאלות מוגרלות. משותף ל'תלמד את צ׳יפ' ולמשחק הכיתה. ערכה: רוני מודן · שחקים */
/* ===== כלים ===== */
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
const M=t=>`<span class="m">${t}</span>`,FR=(n,d,c='')=>`<span class="fr ${c}"><span>${n}</span><span>${d}</span></span>`;
const groups=(a,b,g)=>`<div class="scene">${Array.from({length:g},(_,i)=>`<div class="grp" style="animation-delay:${i*.15}s">${'<i class="box r"></i>'.repeat(a)}${'<i class="box b"></i>'.repeat(b)}</div>`).join('')}</div>`;
const table=(w,fr,p)=>`<div class="tbl"><div class="hd">השלם</div><div class="hd">החלק היחסי (שבר)</div><div class="hd">החלק המבוקש</div><div class="v">${w}</div><div class="v">${fr}</div><div class="v">${p}</div></div>`;

/* ===== הדלתות: בכל דלת צ׳יפ עושה את הטעות הקלאסית ===== */

/* טבלת היחס הקבועה (כמו במבחן כנות): עמודה לכל חלק + השלם; שורת "יחס" ושורת "כמות" */
const RT=(names,ratio,qty,extra,labs)=>{labs=labs||['יחס','כמות'];
 const hasW=ratio.length>names.length+(extra?1:0),W=hasW?ratio[ratio.length-1]:(labs[0]==='אחוזים'?100:null);
 const cols=['',...names.map(n=>labs[0]==='יחס'?`${n}<br><small>(חלק)</small>`:n),...(extra?[extra]:[]),...(hasW?['השלם']:[])];
 // שורת השבר: תמיד רואים מה החלק ומה השלם (החלק היחסי)
 const frRow=W?ratio.map((v,i)=>{const last=i===ratio.length-1&&hasW;return last?FR(W,W,'g'):FR(v,W,'g')}):null;
 const rows=[[labs[0],ratio],...(frRow?[['החלק היחסי<br><small>(שבר)</small>',frRow]]:[]),[labs[1],qty]];
 return`<div class="tbl" style="grid-template-columns:repeat(${cols.length},1fr)">${cols.map(c=>`<div class="hd">${c}</div>`).join('')}${rows.map(([lab,vals])=>`<div class="hd">${lab}</div>`+vals.map(v=>`<div class="v">${v}</div>`).join('')).join('')}</div>`};
const RATIOS=[[2,3],[3,4],[2,5],[3,5],[4,5]];
const ROOMS=[
 {t:'מה זה יחס?',e:'📦',gen(){const[a,b]=pick(RATIOS),g=R(3,4);return{
   story:`בחללית יש קופסאות אנרגיה. על כל ${a} <span class="r">אדומות</span> יש ${b} <span class="b">כחולות</span>. היחס הוא ${M(a+':'+b)}.`,scene:groups(a,b,g),
   steps:[`היחס הוא ${M(a+':'+b)}`,`לכן יש בחללית בדיוק ${a} קופסאות אדומות`],wrong:1,
   why:`היחס אומר כמה יש <b>בכל קבוצה</b>, לא כמה יש בסך הכול. יש ${g} קבוצות!`,
   fix:{q:`כמה קופסאות <span class="r">אדומות</span> יש באמת? ספרו בציור.`,ans:a*g,hint:`ספרו את הקבוצות: יש ${g} קבוצות, ובכל אחת ${a} אדומות.`,show:groups(a,b,g)},
   more:()=>{const[c,d]=pick(RATIOS),h=R(2,5);return[{q:`על כל ${c} <span class="r">אדומות</span> יש ${d} <span class="b">כחולות</span>. כמה קבוצות יש בציור?`,show:groups(c,d,h),ans:h,hint:'כל קבוצה מסומנת במסגרת. ספרו מסגרות.'},
     {q:`ובאותו ציור: כמה קופסאות <span class="b">כחולות</span> יש?`,show:groups(c,d,h),ans:d*h,hint:`בכל קבוצה ${d} כחולות, ויש ${h} קבוצות: ${M(h+'·'+d)}.`}]}}}},
 {t:'השלם והשבר',e:'🧩',gen(){const[a,b]=pick(RATIOS);const s=a+b;return{
   story:`בקבוצה אחת יש ${a} <span class="r">אדומות</span> ו־${b} <span class="b">כחולות</span>. איזה חלק מהקבוצה <span class="r">אדום</span>?`,scene:groups(a,b,1),
   steps:[`היחס הוא ${M(a+':'+b)}`,`אז החלק האדום הוא ${FR(a,b)}`],wrong:1,
   why:`במכנה כותבים את <b>כל הקבוצה</b>: ${M(a+'+'+b+'='+s)}. השלם הוא כל הקופסאות, לא רק הכחולות.`,
   fix:{q:`איזה חלק מהקבוצה <span class="r">אדום</span>?`,choices:[[FR(a,s,'r'),1],[FR(a,b),0],[FR(b,s,'b'),0],[FR(s,a),0]],hint:'במכנה: כמה קופסאות יש בקבוצה כולה? ספרו את כולן.',show:groups(a,b,1)},
   more:()=>{const[c,d]=pick(RATIOS);const t=c+d;return[{q:`יחס ${M(c+':'+d)}. כמה קופסאות יש בקבוצה שלמה?`,show:groups(c,d,1),ans:t,hint:`מחברים: ${M(c+'+'+d)}.`},
     {q:`ואיזה חלק מהקבוצה <span class="b">כחול</span>?`,choices:[[FR(d,t,'b'),1],[FR(d,c),0],[FR(c,t,'r'),0],[FR(t,d),0]],show:groups(c,d,1),hint:'במונה הכחולות, במכנה כל הקבוצה.'}]}}}},
 {t:'גורם ההרחבה',e:'🔁',gen(){const[a,b]=pick(RATIOS),k=R(3,5);return{
   story:`היחס הוא ${M(a+':'+b)}. מגדילים את המשלוח <span class="g">פי ${k}</span>: הקבוצה חוזרת ${k} פעמים.`,scene:groups(a,b,k),
   steps:[`היחס הוא ${M(a+':'+b)}`,`מוסיפים ${k} לכל צד`,`יוצא ${M((a+k)+':'+(b+k))}`],wrong:1,
   why:`ביחס <b>כופלים</b>, לא מוסיפים. הקבוצה חוזרת ${k} פעמים, אז כל צד כפול ${k}. זה גורם ההרחבה.`,
   fix:{q:`כמה <span class="r">אדומות</span> יהיו אחרי ההגדלה פי ${k}?`,ans:a*k,hint:`${M(a+'·'+k)}: כל צד של היחס כפול גורם ההרחבה.`,show:groups(a,b,k)},
   more:()=>{const[c,d]=pick(RATIOS),m=R(3,6);return[{q:`יחס ${M(c+':'+d)}. יש ${c*m} <span class="r">אדומות</span>. מה גורם ההרחבה?`,ans:m,hint:`בכמה כפלנו את ${c} כדי לקבל ${c*m}? ${M(c*m+':'+c)}.`},
     {q:`אז כמה <span class="b">כחולות</span> יש?`,ans:d*m,hint:`גם הכחולות כפול ${m}: ${M(d+'·'+m)}.`}]}}}},
 {t:'השלם ידוע: כופלים',e:'✖️',gen(){const[a,b]=pick(RATIOS.filter(x=>x[0]>1)),s=a+b,m=R(3,6),Wt=s*m;return{
   story:`בחללית ${Wt} נוסעים. היחס בין <span class="r">רובוטים</span> ל<span class="b">אנשים</span> הוא ${M(a+':'+b)}. כמה רובוטים?`,scene:RT(['רובוטים','אנשים'],[a,b,s],['?','?',Wt]),
   steps:[`יש ${Wt} נוסעים`,`מחלקים ב־${a}: ${M(Wt+':'+a)}`,`יש ${(Wt/a).toFixed(Wt%a?1:0)} רובוטים`],wrong:1,
   why:`קודם מוצאים את השבר של הרובוטים: ${FR(a,s,'r')} (כי כל קבוצה היא ${s}). אחר כך <b>שלם · שבר</b>.`,
   fix:{q:`כמה <span class="r">רובוטים</span> יש?`,show:RT(['רובוטים','אנשים'],[a,b,s],['?','?',Wt]),ans:a*m,hint:`${M(Wt+':'+s+'='+m)} קבוצות, ובכל קבוצה ${a} רובוטים.`},
   more:()=>{const[c,d]=pick(RATIOS),t=c+d,n=R(3,6);return[{q:`ובאותה חללית: כמה <span class="b">אנשים</span>?`,show:RT(['רובוטים','אנשים'],[a,b,s],[a*m,'?',Wt]),ans:b*m,hint:`גורם ההרחבה: ${M(Wt+':'+s+'='+m)}. לאנשים ${b} חלקים: ${M(b+'·'+m)}.`},
     {q:`בכיתה ${t*n} תלמידים. היחס בנים לבנות ${M(c+':'+d)}. כמה <span class="r">בנים</span>?`,show:RT(['בנים','בנות'],[c,d,t],['?','?',t*n]),ans:c*n,hint:`${M(t*n+':'+t+'='+n)} קבוצות, ובכל אחת ${c} בנים.`}]}}}},
 {t:'החלק ידוע: מחלקים',e:'➗',gen(){const[a,b]=pick(RATIOS.filter(x=>x[1]-x[0]>0)),m=R(3,6),P=a*m;return{
   story:`יש ${P} <span class="r">רובוטים</span>. היחס בין רובוטים ל<span class="b">אנשים</span> הוא ${M(a+':'+b)}. כמה אנשים?`,scene:RT(['רובוטים','אנשים'],[a,b,a+b],[P,'?','?']),
   steps:[`יש ${P} רובוטים`,`${b} גדול מ־${a} ב־${b-a}, אז מוסיפים ${b-a}`,`יש ${P+b-a} אנשים`],wrong:1,
   why:`ביחס לא מוסיפים הפרש. ${M(P+':'+a+'='+m)}: יש ${m} קבוצות, ובכל קבוצה ${b} אנשים.`,
   fix:{q:`כמה <span class="b">אנשים</span> יש?`,show:RT(['רובוטים','אנשים'],[a,b,a+b],[P,'?','?']),ans:b*m,hint:`קודם: כמה קבוצות? ${M(P+':'+a)}. אחר כך כפול ${b}.`},
   more:()=>{const s=a+b;return[{q:`וכמה נוסעים יש בסך הכול? (זה השלם)`,show:RT(['רובוטים','אנשים'],[a,b,s],[P,b*m,'?']),ans:s*m,hint:`${m} קבוצות, ובכל קבוצה ${s} נוסעים. או: ${M(P+':')}${FR(a,s,'r')}.`},
     (()=>{const[c,d]=pick(RATIOS),n=R(3,6);return{q:`יחס מיץ למים ${M(c+':'+d)}. שמו ${d*n} כוסות <span class="b">מים</span>. כמה כוסות <span class="r">מיץ</span>?`,show:RT(['מיץ','מים'],[c,d,c+d],['?',d*n,'?']),ans:c*n,hint:`${M(d*n+':'+d+'='+n)} קבוצות, ובכל אחת ${c} מיץ.`}})()]}}}}
];
const BOSS={t:'דלת הבוס',e:'👾'};


/* ===== רמת כיתה ח׳ (כמו מבחן כנות): יחס משולש, הפרש, אחוזים, יחס הפוך ===== */
const kTable=(cols,rows)=>`<div class="tbl" style="grid-template-columns:repeat(${cols.length},1fr)">${cols.map(c=>`<div class="hd">${c}</div>`).join('')}${rows.map(r=>r.map(v=>`<div class="v">${v}</div>`).join('')).join('')}</div>`;
const divs=n=>Array.from({length:n},(_,i)=>i+1).filter(d=>n%d===0);
const r1=x=>Number.isInteger(x)?x:+x.toFixed(1);
ROOMS.push(
 {t:'יחס משולש',e:'💰',h8:1,gen(){const[a,b,c]=pick([[1,2,3],[2,3,5],[1,3,4],[2,3,4],[3,4,5]]),s=a+b+c,m=pick([10,20,30,40]),T=s*m;return{
   story:`שלושה חברים חילקו פרס של ${T} ₪ ביחס ${M(a+':'+b+':'+c)}. כמה קיבל כל אחד?`,scene:RT(['חבר א','חבר ב','חבר ג'],[a,b,c,s],['?','?','?',T]),
   steps:[`יש 3 חברים`,`מחלקים שווה: ${M(T+':3')}`,`כל אחד מקבל ${r1(T/3)} ₪`],wrong:1,
   why:`לא מחלקים שווה! מחברים את החלקים: ${M(a+'+'+b+'+'+c+'='+s)}. חלק אחד שווה ${M(T+':'+s+'='+m)} ₪.`,
   fix:{q:`כמה ₪ קיבל <span class="r">החבר הראשון</span>?`,show:RT(['חבר א','חבר ב','חבר ג'],[a,b,c,s],['?','?','?',T]),ans:a*m,hint:`חלק אחד: ${M(T+':'+s+'='+m)}. לראשון ${a} חלקים: ${M(a+'·'+m)}.`},
   more:()=>[{q:`וכמה קיבל <span class="b">החבר השלישי</span>?`,ans:c*m,hint:`לשלישי ${c} חלקים, וכל חלק ${m} ₪: ${M(c+'·'+m)}.`},
     {q:`בכמה ₪ קיבל השלישי יותר מהראשון?`,ans:(c-a)*m,hint:`ההפרש הוא ${c-a} חלקים: ${M((c-a)+'·'+m)}.`}]}}},
 {t:'מההפרש לשלם',e:'⚖️',h8:1,gen(){const[a,b]=pick([[2,5],[3,5],[3,7],[4,7],[5,8]]),m=R(3,8),d=(b-a)*m,s=a+b;return{
   story:`בחוג היחס בין <span class="r">בנים</span> ל<span class="b">בנות</span> הוא ${M(a+':'+b)}. יש ${d} בנות יותר מבנים. כמה ילדים בחוג?`,scene:RT(['בנים','בנות'],[a,b,b-a,s],['?','?',d,'?'],'ההפרש'),
   steps:[`ההפרש הוא ${d} ילדים`,`אז ${d} זה גודל של חלק אחד`,`בחוג ${M(d+'·'+s+'='+d*s)} ילדים`],wrong:1,
   why:`ההפרש ביחס הוא ${M(b+'−'+a+'='+(b-a))} חלקים, לא חלק אחד. אז ${b-a} חלקים = ${d}, וחלק אחד = ${M(d+':'+(b-a)+'='+m)}.`,
   fix:{q:`כמה ילדים יש בחוג?`,show:RT(['בנים','בנות'],[a,b,b-a,s],['?','?',d,'?'],'ההפרש'),ans:s*m,hint:`חלק אחד = ${M(d+':'+(b-a)+'='+m)}. השלם הוא ${s} חלקים: ${M(s+'·'+m)}.`},
   more:()=>[{q:`כמה <span class="r">בנים</span> בחוג?`,ans:a*m,hint:`${a} חלקים, וכל חלק ${m}: ${M(a+'·'+m)}.`},
     {q:`כמה <span class="b">בנות</span> בחוג?`,ans:b*m,hint:`${b} חלקים, וכל חלק ${m}: ${M(b+'·'+m)}.`}]}}},
 {t:'אחוזים באותה טבלה',e:'٪',h8:1,gen(){const P=pick([10,20,25,50]),k=100/P,W=pick([40,60,80,120,200].filter(w=>w%k===0)),part=W/k;
   const T=(x,y)=>RT(['החלק','השלם'],[P,100],[x,y],null,['אחוזים','כמות']);return{
   story:`חיסכון של ${part} ₪ הוא ${P}% מהמחיר. מה המחיר המלא?`,scene:T(part,'?'),
   steps:[`${part} ₪ הם ${P}%`,`מחשבים ${P}% מ־${part}: ${M(part+'·'+P+':100')}`,`המחיר הוא ${r1(part*P/100)} ₪`],wrong:1,
   why:`${part} הוא <b>החלק</b>, לא השלם! זו אותה טבלה של היחס: למעלה האחוזים, למטה הכמות. מ־${P} ל־100 כופלים פי ${k}.`,
   fix:{q:`מה המחיר המלא?`,show:T(part,'?'),ans:W,hint:`בשורת האחוזים: מ־${P} ל־100 זה פי ${k}. אז גם בשורת הכמות: ${M(part+'·'+k)}.`},
   more:()=>{const P2=pick([10,20,25,50]),k2=100/P2,W2=pick([40,80,120,200].filter(w=>w%k2===0)),P3=pick([10,20,25,50,75]),W3=pick([20,50]),k3=100/W3;return[
     {q:`כמה זה ${P2}% מ־${W2}?`,show:RT(['החלק','השלם'],[P2,100],['?',W2],null,['אחוזים','כמות']),ans:W2/k2,hint:`בשורת האחוזים: מ־100 ל־${P2} מחלקים ב־${k2}. אז גם בכמות: ${M(W2+':'+k2)}.`},
     {q:`${W3*P3/100} מתוך ${W3} זה כמה אחוזים?`,show:RT(['החלק','השלם'],['?',100],[W3*P3/100,W3],null,['אחוזים','כמות']),ans:P3,hint:`בעמודת השלם: מ־${W3} ל־100 זה פי ${k3}. אז גם החלק: ${M(W3*P3/100+'·'+k3)}.`}]}}}},
 {t:'דמיון: משולש גדל',e:'📐',h8:1,gen(){const a=pick([2,3,4,5]),b=pick([3,4,6,7].filter(x=>x!==a)),k=pick([2,3,4]);
   const T=(x,y)=>RT(['צלע א','צלע ב'],[a,b],[x,y],null,['משולש קטן','משולש גדול']);return{
   story:`צ׳יפ מגדיל תמונה של משולש. במשולש הקטן הצלעות ${a} ו־${b} ס״מ. במשולש הגדול צלע א היא ${a*k} ס״מ. מה צלע ב?`,scene:T(a*k,'?'),
   steps:[`צלע א גדלה מ־${a} ל־${a*k}`,`היא גדלה ב־${a*k-a}, אז מוסיפים ${a*k-a} גם לצלע ב`,`צלע ב היא ${b+a*k-a} ס״מ`],wrong:1,
   why:`בהגדלה <b>כופלים</b>, לא מוסיפים: זו שוב אותה טבלה! מ־${a} ל־${a*k} זה פי ${k}, אז כל הצלעות פי ${k}. אחרת התמונה מתעוותת.`,
   fix:{q:`מה אורך צלע ב במשולש הגדול?`,show:T(a*k,'?'),ans:b*k,hint:`בעמודה המלאה: מ־${a} ל־${a*k} זה פי ${k} (גורם ההרחבה). אז ${M(b+'·'+k)}.`},
   more:()=>{const c=pick([2,3,4,5]),d=pick([6,8,10].filter(x=>x!==c)),m=pick([2,3,5]);return[
     {q:`במשולש הקטן צלעות ${c} ו־${d}. במשולש הגדול צלע ב היא ${d*m}. מה צלע א?`,show:RT(['צלע א','צלע ב'],[c,d],['?',d*m],null,['משולש קטן','משולש גדול']),ans:c*m,hint:`מ־${d} ל־${d*m} זה פי ${m}. אז ${M(c+'·'+m)}.`},
     {q:`ובמשולש הזה: מה גורם ההרחבה (פי כמה גדל)?`,ans:m,hint:`${M(d*m+':'+d)}.`}]}}}}
);
