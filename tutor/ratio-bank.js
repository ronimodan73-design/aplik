/* מאגר היחס של צ׳יפ: דלתות, טעויות קלאסיות, שאלות מוגרלות. משותף ל'תלמד את צ׳יפ' ולמשחק הכיתה. ערכה: רוני מודן · שחקים */
/* ===== כלים ===== */
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
const M=t=>`<span class="m">${t}</span>`,FR=(n,d,c='')=>`<span class="fr ${c}"><span>${n}</span><span>${d}</span></span>`;
const groups=(a,b,g)=>`<div class="scene">${Array.from({length:g},(_,i)=>`<div class="grp" style="animation-delay:${i*.15}s">${'<i class="box r"></i>'.repeat(a)}${'<i class="box b"></i>'.repeat(b)}</div>`).join('')}</div>`;
const table=(w,fr,p)=>`<div class="tbl"><div class="hd">השלם</div><div class="hd">החלק היחסי (שבר)</div><div class="hd">החלק המבוקש</div><div class="v">${w}</div><div class="v">${fr}</div><div class="v">${p}</div></div>`;

/* ===== הדלתות: בכל דלת צ׳יפ עושה את הטעות הקלאסית ===== */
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
   story:`בחללית ${Wt} נוסעים. היחס בין <span class="r">רובוטים</span> ל<span class="b">אנשים</span> הוא ${M(a+':'+b)}. כמה רובוטים?`,scene:table(Wt,'?','?'),
   steps:[`יש ${Wt} נוסעים`,`מחלקים ב־${a}: ${M(Wt+':'+a)}`,`יש ${(Wt/a).toFixed(Wt%a?1:0)} רובוטים`],wrong:1,
   why:`קודם מוצאים את השבר של הרובוטים: ${FR(a,s,'r')} (כי כל קבוצה היא ${s}). אחר כך <b>שלם · שבר</b>.`,
   fix:{q:`כמה <span class="r">רובוטים</span> יש?`,show:table(Wt,FR(a,s,'r'),'?'),ans:a*m,hint:`${M(Wt+':'+s+'='+m)} קבוצות, ובכל קבוצה ${a} רובוטים.`},
   more:()=>{const[c,d]=pick(RATIOS),t=c+d,n=R(3,6);return[{q:`ובאותה חללית: כמה <span class="b">אנשים</span>?`,show:table(Wt,FR(b,s,'b'),'?'),ans:b*m,hint:`${M(Wt+'·')}${FR(b,s,'b')}, או: ${m} קבוצות כפול ${b}.`},
     {q:`בכיתה ${t*n} תלמידים. היחס בנים לבנות ${M(c+':'+d)}. כמה <span class="r">בנים</span>?`,show:table(t*n,FR(c,t,'r'),'?'),ans:c*n,hint:`${M(t*n+':'+t+'='+n)} קבוצות, ובכל אחת ${c} בנים.`}]}}}},
 {t:'החלק ידוע: מחלקים',e:'➗',gen(){const[a,b]=pick(RATIOS.filter(x=>x[1]-x[0]>0)),m=R(3,6),P=a*m;return{
   story:`יש ${P} <span class="r">רובוטים</span>. היחס בין רובוטים ל<span class="b">אנשים</span> הוא ${M(a+':'+b)}. כמה אנשים?`,scene:table('?',FR(a,a+b,'r'),P),
   steps:[`יש ${P} רובוטים`,`${b} גדול מ־${a} ב־${b-a}, אז מוסיפים ${b-a}`,`יש ${P+b-a} אנשים`],wrong:1,
   why:`ביחס לא מוסיפים הפרש. ${M(P+':'+a+'='+m)}: יש ${m} קבוצות, ובכל קבוצה ${b} אנשים.`,
   fix:{q:`כמה <span class="b">אנשים</span> יש?`,ans:b*m,hint:`קודם: כמה קבוצות? ${M(P+':'+a)}. אחר כך כפול ${b}.`},
   more:()=>{const s=a+b;return[{q:`וכמה נוסעים יש בסך הכול? (זה השלם)`,show:table('?',FR(a,s,'r'),P),ans:s*m,hint:`${m} קבוצות, ובכל קבוצה ${s} נוסעים. או: ${M(P+':')}${FR(a,s,'r')}.`},
     (()=>{const[c,d]=pick(RATIOS),n=R(3,6);return{q:`יחס מיץ למים ${M(c+':'+d)}. שמו ${d*n} כוסות <span class="b">מים</span>. כמה כוסות <span class="r">מיץ</span>?`,ans:c*n,hint:`${M(d*n+':'+d+'='+n)} קבוצות, ובכל אחת ${c} מיץ.`}})()]}}}}
];
const BOSS={t:'דלת הבוס',e:'👾'};

