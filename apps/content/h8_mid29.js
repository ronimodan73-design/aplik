/*META {"id":"h8_mid29","title":"הכנה למבחן · ח׳ א2 · ערכה: רוני מודן","short":"מבחן ח׳","topic":"הכנה למבחן · ח׳ א2","glyph":"a²+b²","color":"#1f7a3f"} */
const APP={key:'h8mid29',topic:'הכנה למבחן · ח׳ א2',sub:'תרגול לכל נושאי המבחן, וגם שאלות חשיבה קשות יותר.',
 rc:{'כמה אחוזים נשארו?':0,'חלק מכמות':0,'חלק מהשאר':0,'אחוז מכמות':0,'מחיר אחרי הנחה':0,'כמה אחוזים?':0,'מוצאים את השלם':0,'הנחה ועוד הנחה':0,'משווים אחוזים':0,
  'משוואה בשני צעדים':1,'כינוס איברים':1,'פילוג':1,'מינוס לפני סוגריים':1,'מי הפתרון?':1,'איפה הטעות?':1,'בונים משוואה':1,'כמה פתרונות?':1,
  'איך קוראים לזוג?':2,'זוויות בין מקבילים':2,'שני שלבים':2,'טענה ונימוק':2,'האם הישרים מקבילים?':2,'זוויות ומשוואה':2,
  'קוראים יחס':3,'יחס וסך הכול':3,'יחס וכמות אחת':3,'יחס והפרש':3,'יחס ושבר':3,'האם זה אפשרי?':3,'יחס אחרי שינוי':3,
  'אורך קטע':4,'משפט פיתגורס':4,'שטח משולש ישר זווית':4,'מוצאים ניצב':4,'משולש במערכת צירים':4,'האם המשולש ישר זווית?':4,'משולש: מהשטח לצלע':4,
  'כמה פעמים?':5,'השכיח':5,'שכיחות יחסית':5,'השכיח מהטבלה':5,'משכיחות יחסית למספר':5,'תא חסר בטבלה':5,
  'חציון (אי־זוגי)':6,'חציון (זוגי)':6,'ממוצע':6,'מה קורה לממוצע?':6,'ממוצע מטבלה':6,'הנתון החסר':6,'חציון או ממוצע?':6,
  'מה על הציר?':7,'מ־x ל־y':7,'מ־y ל־x':7,'כמה ליחידה אחת?':7,'השלמת טבלה':7,'תשלום קבוע':7,
  'רדיוס וקוטר':8,'היקף מעגל':8,'שטח עיגול':8,'מהקוטר להיקף':8,'מהקוטר לשטח':8,'מההיקף לרדיוס':8,'פי כמה?':8}};
APP.total=20;
const INK='#1f2937',MUT='#4b5563';
const N=v=>v<0?'−'+(-v):''+v;
const NP=v=>v<0?'('+N(v)+')':''+v;
const r2=x=>Math.round(x*100)/100;
const D=x=>String(r2(x));
const C=(t,c)=>`<b style="color:${c}">${t}</b>`;
const nz=(lo,hi)=>{let v;do{v=R(lo,hi);}while(v===0);return v;};
const pickNot=(a,bad)=>{let v;do{v=pick(a);}while(bad.includes(v));return v;};
const CH=(opts,ok)=>{const o=shuf(opts);return {choice:o,correct:o.indexOf(ok)};};
const gcd=(a,b)=>b?gcd(b,a%b):a;
const U=u=>({unit:u});
const cx=k=>k===1?'':k===-1?'−':N(k);
const TB=(rows,o={})=>`<table style="border-collapse:collapse;margin:8px auto;font-size:19px;direction:rtl">${rows.map((r,i)=>`<tr>${r.map((c,j)=>`<${i===0||j===0?'th':'td'} style="border:1.5px solid #cfc6b3;padding:6px 10px;background:${i===0||j===0?'#f1eadb':'#fffdf8'};min-width:34px;text-align:center">${c}</${i===0||j===0?'th':'td'}>`).join('')}</tr>`).join('')}</table>`;

/* ===================== 0. אחוזים ===================== */
const PCTX=[{p:'בספרייה',w:'ספרים',a:'ספרי קריאה',b:'ספרי לימוד',m:1},{p:'בגינה',w:'עצים',a:'עצי זית',b:'עצי לימון',m:1},{p:'בחניון',w:'מכוניות',a:'מכוניות לבנות',b:'מכוניות צבעוניות',m:0},{p:'בשקית',w:'סוכריות',a:'סוכריות תות',b:'סוכריות מנטה',m:0},{p:'בחווה',w:'בעלי חיים',a:'כבשים',b:'עיזים',m:1}];
const RP={whole:'חסר החלק: שלם : 100 (אחוז אחד), ואז · האחוז.',disc:'ההנחה היא החלק שחסר. אחר כך מחסירים אותה מהמחיר.',which:'חסר האחוז: חלק : שלם, ומרחיבים למכנה 100.',find:'חסר השלם: חלק : האחוז (אחוז אחד), ואז · 100.'};
const KW=(w,W)=>({t:'מילת המפתח: "'+w+'". מה השלם (100%)?',choice:[W,'החלק'],correct:0,why:'מה שבא אחרי "מ־" או "מתוך" הוא השלם.'});
const KM=(miss)=>({t:'מה חסר בטבלה?',choice:['החלק','השלם','האחוז'],correct:{p:0,w:1,c:2}[miss],why:{p:RP.whole,w:RP.find,c:RP.which}[miss]});
function gPctRest(){const c=pick(PCTX),p=pick([15,25,35,45,55,65,75,85,5,95]),n=pick([80,120,160,200,240,300,400]);
 return {kind:'כמה אחוזים נשארו?',text:`${c.p} יש ${M(n)} ${c.w}. ${M(p+'%')} ${c.m?'מהם':'מהן'} ${c.a}, והשאר ${c.b}. כמה אחוזים מ${DW(c)} הם ${c.b}?`,ans:[{label:'',val:100-p,unit:'%'}],
  work:[{t:'כל '+DW(c)+' ביחד = ?%',ans:[{label:'',val:100,unit:''}],why:'השלם הוא תמיד 100%.'},{t:M('100% − '+p+'% = ?'),ans:[{label:'',val:100-p,unit:''}],why:'השאר = 100% פחות החלק הידוע.'}],
  lines:['השלם = 100%',M('100% − '+p+'% = '+(100-p)+'%')],rule:'כל השלם הוא 100%. מה שנשאר = 100% פחות האחוז הידוע.',trick:'לא צריך את מספר ה'+c.w+'! שואלים על אחוזים.',
  diag:({vals:[x]})=>x===n*p/100?'שאלו כמה <b>אחוזים</b>, לא כמה '+c.w+'.':x===p?'זה האחוז של '+c.a+'. מה נשאר עד 100%?':null};}
function gPctOf(){const c=pick(PCTX),p=pick([5,15,25,35,45,75,12,60]),n=R(1,9)*100;const v=n*p/100,o=n/100;
 return {kind:'אחוז מכמות',pre:PT(n,'?',p+'%'),text:`${c.p} יש ${M(n)} ${c.w}. ${M(p+'%')} מ${DW(c)} ${c.m?'הם':'הן'} ${c.a}. כמה ${c.a} יש?`,ans:[{label:'',val:v,unit:''}],
  work:[{t:'מילת המפתח: "מ'+DW(c)+'". מה השלם (100%)?',choice:['כל '+DW(c)+' ('+n+')',c.a],correct:0,why:'מה שבא אחרי "מ־" הוא השלם.'},KM('p'),{t:'אחוז אחד: '+M(n+' : 100 = ?'),ans:[{label:'',val:o,unit:''}],why:'מחלקים את השלם ל־100.'},{t:p+' אחוזים: '+M(o+' · '+p+' = ?'),ans:[{label:'',val:v,unit:''}],why:'צריך '+p+' אחוזים.'}],
  lines:['"מ'+DW(c)+'" ← השלם = '+M(n)+' (100%). חסר החלק.','אחוז אחד: '+M(n+' : 100 = '+o),p+' אחוזים: '+M(o+' · '+p+' = '+v)],rule:RP.whole,trick:'מוצאים את "מ־": אחריה השלם. חסר החלק? שלם : 100, ואז · האחוז.',
  diag:({vals:[x]})=>x===n-v?'זה מה ש<b>נשאר</b>. שאלו על '+c.a+'.':x===n*p?'שכחתם לחלק ב־100.':null};}
const ITEMS=[['אוזניות','עולות'],['תיק גב','עולה'],['שעון יד','עולה'],['כדור כדורסל','עולה'],['מנורת שולחן','עולה'],['משחק קופסה','עולה']];
function gDisc(){const it=pick(ITEMS),p=pick([15,20,25,30,35]),pr=R(1,9)*100;const d=pr*p/100,o=pr/100;
 return {kind:'מחיר אחרי הנחה',pre:PT(pr+' ₪','? (ההנחה)',p+'%'),text:`${it[0]} ${it[1]} ${M(pr)} ₪. בחנות יש הנחה של ${M(p+'%')} מהמחיר. מה המחיר אחרי ההנחה?`,ans:[{label:'המחיר',val:pr-d,unit:'₪'}],
  work:[{t:'מה השלם (100%)?',choice:['המחיר המקורי ('+pr+' ₪)','ההנחה'],correct:0,why:'ההנחה היא חלק מהמחיר.'},KM('p'),{t:'אחוז אחד: '+M(pr+' : 100 = ?'),ans:[{label:'',val:o,unit:''}],why:'מחלקים את המחיר ל־100.'},{t:'סכום ההנחה: '+M(o+' · '+p+' = ?'),ans:[{label:'',val:d,unit:''}],why:'ההנחה היא '+p+' אחוזים.'},{t:'המחיר אחרי ההנחה: '+M(pr+' − '+d+' = ?'),ans:[{label:'',val:pr-d,unit:''}],why:RP.disc}],
  lines:['אחוז אחד: '+M(pr+' : 100 = '+o),'ההנחה: '+M(o+' · '+p+' = '+d)+' ₪','המחיר: '+M(pr+' − '+d+' = '+(pr-d))+' ₪'],rule:RP.disc,trick:'מצאתם את ההנחה? עוד לא סיימתם! מחסירים אותה.',
  diag:({vals:[x]})=>x===d?'זה סכום ההנחה. עכשיו מחסירים אותו מהמחיר.':x===pr-p?'אי אפשר להחסיר אחוזים משקלים. קודם מחשבים כמה שקלים זה '+p+'%.':null};}
function gPctWhich(){const n=pick([20,25,50]),k0=pick(n===20?[3,7,9,11,13,17]:n===25?[4,6,9,11,14,21]:n===50?[7,13,19,23,31,43]:n===40?[6,10,14,18,22,26]:n===200?[30,50,70,110,130,150]:[12,20,28,36,44,52]),pc=k0*100/n;
 const ctx=pick([`במשחק כדורסל נבו זרק ${M(n)} זריקות, ו־${M(k0)} מהן נכנסו לסל. כמה אחוזים מהזריקות נכנסו לסל?`,`בסקר השתתפו ${M(n)} אנשים, ו־${M(k0)} מהם ענו "כן". כמה אחוזים מהאנשים ענו "כן"?`,`בחנות היו ${M(n)} עציצים, ו־${M(k0)} מהם נמכרו. כמה אחוזים מהעציצים נמכרו?`]);
 return {kind:'כמה אחוזים?',pre:PT(n,k0,'?'),text:ctx,ans:[{label:'',val:pc,unit:'%'}],
  work:[{t:'מה השלם (100%)?',choice:['כל ה־'+n,'ה־'+k0],correct:0,why:'אחרי "מ־" או "מתוך" בא השלם: כל ה־'+n+'.'},KM('c'),{t:'שבר: '+M(k0+'/'+n)+'. מרחיבים פי '+(100/n)+': '+M(k0+'/'+n+' = ?/100'),ans:[{label:'',val:pc,unit:''}],why:'אחוז הוא שבר עם מכנה 100.'}],
  lines:['השלם = '+M(n)+', החלק = '+M(k0)+'. חסר האחוז.',M(k0+'/'+n+' = '+pc+'/100')+' ← '+M(pc+'%')],rule:RP.which,trick:'השלם הוא אחרי "מתוך". חסר האחוז? חלק : שלם, ומרחיבים ל־100.',diag:({vals:[x]})=>x===k0?'זה מספר הפריטים, לא האחוז.':null};}
function gPctWhole(){const p=pick([5,15,20,25,35,45]),W=R(1,9)*100;const k=W*p/100,o=W/100;
 return {kind:'מוצאים את השלם',pre:PT('?',k,p+'%'),text:`${M(k)} ילדים נרשמו לחוג שחמט. הם ${M(p+'%')} מכל הילדים בשכבה. כמה ילדים בשכבה?`,ans:[{label:'',val:W,unit:''}],
  work:[{t:'מילת המפתח: "מכל הילדים". מה השלם?',choice:['כל הילדים בשכבה (לא ידוע)',k+' הילדים בחוג'],correct:0,why:'אחרי "מ־" בא השלם. '+k+' הוא החלק.'},KM('w'),{t:'אחוז אחד: '+M(k+' : '+p+' = ?'),ans:[{label:'',val:o,unit:''}],why:M(k)+' הם '+p+' אחוזים.'},{t:'השלם (100%): '+M(o+' · 100 = ?'),ans:[{label:'',val:W,unit:''}],why:'השלם הוא 100 אחוזים.'}],
  lines:['"מכל הילדים" ← השלם חסר. '+M(k)+' = החלק','אחוז אחד: '+M(k+' : '+p+' = '+o),'השלם: '+M(o+' · 100 = '+W)],rule:RP.find,trick:'כאן '+k+' הוא החלק, לא השלם. חסר השלם? חלק : האחוז, ואז · 100.',
  diag:({vals:[x]})=>x===r2(k*p/100)?'כאן '+M(k)+' הוא החלק ולא השלם.':null};}
function gPctTwice(){const pr=pick([[20,10],[10,20],[20,25],[50,10],[10,50],[25,20],[30,10]]),[a,b]=pr,left=(100-a)*(100-b)/100,tot=100-left;
 const o=CH([M(a+b+'%'),M(tot+'%'),M(Math.abs(a-b)+'%'),M(a*b/10+'%')].filter((x,i,s)=>s.indexOf(x)===i),M(tot+'%'));
 return {kind:'הנחה ועוד הנחה',text:`בחנות נתנו הנחה של ${M(a+'%')} על מחיר מוצר, ואחר כך עוד הנחה של ${M(b+'%')} על המחיר החדש. מה ההנחה הכוללת?`,...o,
  work:[{t:'נניח שהמחיר 100 ₪. אחרי ההנחה הראשונה: '+M('100 − '+a+' = ?'),ans:[{label:'',val:100-a,unit:''}],why:'מחיר 100 עוזר לראות אחוזים.'},{t:'ההנחה השנייה היא '+b+'% מ־'+M(100-a)+'. המחיר עכשיו:',ans:[{label:'',val:left,unit:''}],why:M((100-a)+' − '+(100-a)+' · '+b+' : 100 = '+left)},{t:'ההנחה הכוללת: '+M('100 − '+left+' = ?'),ans:[{label:'',val:tot,unit:''}],why:'כמה ירד מ־100.'}],
  lines:['מתחילים מ־'+M(100)+' ₪',M('100 → '+(100-a)+' → '+left),'ההנחה הכוללת: '+M(tot+'%')+', ולא '+M(a+b+'%')],rule:'ההנחה השנייה מחושבת מהמחיר <b>החדש</b>, שהוא קטן יותר.',trick:'לא מחברים אחוזים של שלמים שונים!',diag:()=>'בודקים עם מחיר של 100 ₪.'};}
function gPctSwap(){if(Math.random()<.5){const a=pick([8,12,16,24,36,44]),b=pick([25,50,75]);const o=CH([`${M(a+'%')} מ־${M(b)}`,`${M(b+'%')} מ־${M(a)}`,'שניהם שווים'],'שניהם שווים');
 return {kind:'משווים אחוזים',text:`נבו אומר: "${M(a+'%')} מ־${M(b)} גדול יותר". נועה אומרת: "${M(b+'%')} מ־${M(a)} גדול יותר". מה נכון?`,...o,
  work:[{t:M(a+'% · '+b+' = ?'),ans:[{label:'',val:r2(a*b/100),unit:''}],why:M(a+' · '+b+' : 100')},{t:M(b+'% · '+a+' = ?'),ans:[{label:'',val:r2(a*b/100),unit:''}],why:M(b+' · '+a+' : 100')}],
  lines:[M(a+' · '+b+' : 100 = '+D(a*b/100)),M(b+' · '+a+' : 100 = '+D(a*b/100)),'שווים! בכפל הסדר לא משנה.'],rule:'a% מ־b = a · b : 100 = b% מ־a.',trick:'מחשבים את שניהם לפני שמחליטים.',diag:()=>null};}
 let a1,b1,a2,b2;do{a1=pick([10,20,25,30,40,50,75]);b1=pick([40,60,80,120,160,200]);a2=pick([10,20,25,30,40,50,75]);b2=pick([40,60,80,120,160,200]);}while(a1*b1===a2*b2||a1===a2||b1===b2||(a1*b1)%100||(a2*b2)%100);
 const v1=a1*b1/100,v2=a2*b2/100,A=`${M(a1+'%')} מ־${M(b1)}`,B=`${M(a2+'%')} מ־${M(b2)}`;
 return {kind:'משווים אחוזים',text:`מה גדול יותר: ${A} או ${B}?`,...CH([A,B,'שניהם שווים'],v1>v2?A:B),
  work:[{t:M(a1+'% · '+b1+' = ?'),ans:[{label:'',val:v1,unit:''}],why:M(b1+' · '+a1+' : 100')},{t:M(a2+'% · '+b2+' = ?'),ans:[{label:'',val:v2,unit:''}],why:M(b2+' · '+a2+' : 100')}],
  lines:[M(b1+' · '+a1+' : 100 = '+v1),M(b2+' · '+a2+' : 100 = '+v2),(v1>v2?'הראשון':'השני')+' גדול יותר'],rule:'אחוז גדול לא תמיד נותן יותר: זה תלוי גם בשלם.',trick:'מחשבים את שניהם לפני שמחליטים.',diag:()=>null};}

/* ===================== 1. משוואות ===================== */
const sgn=(v,first)=>first?N(v):(v<0?'− '+(-v):'+ '+v);
const tx=(k,first)=>(k===1?(first?'':'+ '):k===-1?(first?'−':'− '):first?N(k):(k<0?'− '+(-k):'+ '+k))+'x';
const RE={move:'מעבירים איבר לצד השני עם הסימן ההפוך.',coll:'קודם מכנסים: x עם x, מספרים עם מספרים.',dist:'פילוג: כופלים את המספר שלפני הסוגריים ב<b>כל</b> איבר בפנים.',div:'בסוף מחלקים את שני האגפים במקדם של x.'};
const EXQ=['5x−3+2x=3x+17','2(x−3)=x+5','5x−4+2x=2x+21','3(x−2)=2x+5'];
const FRP=[[1,2],[1,3],[2,3],[1,4],[3,4],[1,5],[2,5],[4,5],[1,6],[5,6],[3,8],[5,8],[2,7],[3,10],[7,10]];
const FRW=f=>f[0]===1?({2:'חצי',3:'שליש',4:'רבע',5:'חמישית',6:'שישית'}[f[1]]||null):null;
const FM=(n,b,a)=>n+' : '+b+(a>1?' · '+a:'');
const DW=c=>c.w==='בעלי חיים'?'בעלי החיים':'ה'+c.w;
const PT=(W,P,pc)=>TB([['','שלם','חלק'],['כמות',W,P],['אחוז','100%',pc]]);
const RT=(c,a,b,tot,qa,qb,qt,lab)=>TB([['',c.a,c.b,lab||'סך הכול'],['חלקים',a,b,tot],['כמות',qa,qb,qt]]);
const RF={of:'חלק מכמות: מחלקים במכנה (חלק אחד), וכופלים במונה.',whole:'אם החלק ידוע: מחלקים במונה (חלק אחד), וכופלים במכנה.'};
function gFracOf(){const c=pick(PCTX),f=pick(FRP),[a,b]=f,n=b*R(3,12);if(n===40||n===42||n===30)return gFracOf();const one=n/b,v=one*a;
 return {kind:'חלק מכמות',pre:TB([['','שלם','חלק'],['חלקים',b,a],['כמות',n,'?']]),text:`${c.p} יש ${M(n)} ${c.w}. ${M(a+'/'+b)} ${c.m?'מהם':'מהן'} ${c.a}. כמה ${c.a} יש?`,ans:[{label:'',val:v,unit:''}],
  work:[{t:'חלק אחד ('+M('1/'+b)+'): '+M(n+' : '+b+' = ?'),ans:[{label:'',val:one,unit:''}],why:'המכנה '+b+' אומר: מחלקים ל־'+b+' חלקים שווים.'},...(a>1?[{t:M(a+'/'+b)+': '+M(one+' · '+a+' = ?'),ans:[{label:'',val:v,unit:''}],why:'המונה '+a+' אומר: לוקחים '+a+' חלקים.'}]:[])],
  lines:[M('1/'+b)+' מתוך '+M(n)+': '+M(n+' : '+b+' = '+one),...(a>1?[M(a+'/'+b)+': '+M(one+' · '+a+' = '+v)]:[])],rule:RF.of,trick:'מכנה = לכמה חלקים מחלקים. מונה = כמה חלקים לוקחים.',
  diag:({vals:[x]})=>x===n-v?'זה מה ש<b>נשאר</b>. שאלו על '+c.a+'.':x===n*a/1/b*b?'שכחתם לחלק במכנה.':x===one&&a>1?'זה חלק אחד. כמה חלקים לוקחים?':null};}
function gFracWhole(){const f=pick(FRP.filter(x=>x[0]>1||x[1]>2)),[a,b]=f,one=R(2,9),k=one*a,W=one*b;if(W===40||W===42||W===30)return gFracWhole();
 const ctx=pick([[`${M(k)} ילדים בשכבה נרשמו לחוג רובוטיקה. הם ${M(a+'/'+b)} מכל הילדים בשכבה. כמה ילדים בשכבה?`,'ילדים'],[`נבו קרא ${M(k*10)} עמודים. זה ${M(a+'/'+b)} מהספר. כמה עמודים בספר?`,'עמודים'],[`נועה חסכה ${M(k*10)} ₪. זה ${M(a+'/'+b)} מהמחיר של טאבלט. כמה עולה הטאבלט?`,'₪']]);
 const m=ctx[1]==='ילדים'?1:10;
 return {kind:'מוצאים את השלם',pre:TB([['','שלם','חלק'],['חלקים',b,a],['כמות','?',k*m]]),text:ctx[0],ans:[{label:'',val:W*m,unit:ctx[1]==='₪'?'₪':''}],
  work:[...(a>1?[{t:'חלק אחד: '+M(k*m+' : '+a+' = ?'),ans:[{label:'',val:one*m,unit:''}],why:M(k*m)+' הם '+a+' חלקים. מחלקים במונה.'}]:[]),{t:'השלם ('+M(b+'/'+b)+'): '+M(one*m+' · '+b+' = ?'),ans:[{label:'',val:W*m,unit:''}],why:'בשלם יש '+b+' חלקים.'}],
  lines:[a>1?M('1/'+b+' = '+k*m+' : '+a+' = '+one*m):M('1/'+b+' = '+k*m),M(b+'/'+b+' = '+one*m+' · '+b+' = '+W*m)],rule:RF.whole,trick:'כאן '+M(k*m)+' הוא החלק, לא השלם. קודם חלק אחד, ואז כל החלקים.',
  diag:({vals:[x]})=>x===k*m*a/b?'כאן '+M(k*m)+' הוא החלק ולא השלם.':x===one*m?'זה חלק אחד. בשלם יש '+b+' חלקים.':null};}
function gFracRest(){const f1=pick([[1,2],[1,3],[1,4],[2,5],[1,5],[2,3]]),f2=pick([[1,2],[1,3],[1,4],[3,4],[2,3]]),[a,b]=f1,[c2,d]=f2,T=b*d*R(2,6);
 const r1=T-T/b*a,g2=r1/d*c2,left=r1-g2;if(T===40||T===42||T===30)return gFracRest();
 return {kind:'חלק מהשאר',text:`בטיול השנתי היו ${M(T)} תלמידים. ${M(a+'/'+b)} מהם בחרו מסלול מים, ו־${M(c2+'/'+d)} <b>מהשאר</b> בחרו מסלול הליכה. האחרים נשארו במחנה. כמה תלמידים נשארו במחנה?`,ans:[{label:'',val:left,unit:''}],
  work:[{t:'מסלול מים: '+M(FM(T,b,a)+' = ?'),ans:[{label:'',val:T/b*a,unit:''}],why:M(a+'/'+b)+' מכל התלמידים.'},{t:'השאר: '+M(T+' − '+T/b*a+' = ?'),ans:[{label:'',val:r1,unit:''}],why:'"מהשאר" = מהתלמידים שנשארו, לא מכולם.'},{t:'מסלול הליכה: '+M(FM(r1,d,c2)+' = ?'),ans:[{label:'',val:g2,unit:''}],why:M(c2+'/'+d)+' מהשאר.'},{t:'במחנה: '+M(r1+' − '+g2+' = ?'),ans:[{label:'',val:left,unit:''}],why:'מה שנשאר אחרי שתי הקבוצות.'}],
  lines:['מים: '+M(T/b*a)+', השאר: '+M(r1),'הליכה: '+M(FM(r1,d,c2)+' = '+g2),'במחנה: '+M(r1+' − '+g2+' = '+left)],rule:'"מהשאר" מחשבים מהכמות שנשארה, לא מהשלם.',trick:'מסמנים את המילה "מהשאר" ועוצרים לחשב קודם את השאר.',
  diag:({vals:[x]})=>x===T-T/b*a-T/d*c2?'את '+M(c2+'/'+d)+' לוקחים <b>מהשאר</b>, לא מכל התלמידים.':x===g2?'זה מספר המטיילים במסלול ההליכה. מי נשאר במחנה?':null};}
function gEq1(){const a=R(2,9),x=R(1,12),b=nz(-20,20),c=a*x+b;const eq=`${a}x ${sgn(b)} = ${N(c)}`;
 return {kind:'משוואה בשני צעדים',text:`פתרו: ${M(eq)}`,ans:[{label:'x =',val:x,neg:true,unit:''}],
  work:[{t:'מעבירים את '+M(N(b))+': '+M(a+'x = '+N(c)+' '+sgn(-b)),ans:[{label:a+'x =',val:a*x,neg:true,unit:''}],why:RE.move},{t:M('x = '+(a*x)+' : '+a),ans:[{label:'x =',val:x,neg:true,unit:''}],why:RE.div}],
  lines:[M(a+'x = '+(a*x)),M('x = '+x)],rule:RE.move+' '+RE.div,trick:'מעבירים אגף ← הסימן מתהפך.',diag:({vals:[v]})=>v===(c+b)/a?'הסימן של '+M(N(b))+' היה צריך להתהפך.':null};}
function gEqColl(){let a,c,d,b,x,e,s;do{a=R(2,7);c=R(1,5);d=R(1,a+c-1);b=nz(-12,12);x=R(1,10);e=(a+c-d)*x+b;s=`${a}x ${sgn(b)} + ${c}x = ${d===1?'':d}x ${sgn(e)}`;}while(EXQ.includes(s.replace(/\s/g,'')));
 const k=a+c-d,K=cx(k);return {kind:'כינוס איברים',text:`פתרו: ${M(s)}`,ans:[{label:'x =',val:x,neg:true,unit:''}],
  work:[{t:'מכנסים בצד שמאל: '+M(a+'x + '+c+'x = ?x'),ans:[{label:'',val:a+c,unit:''}],why:RE.coll},{t:'מעבירים את x לשמאל ואת המספר לימין: '+M(K+'x = ?'),ans:[{label:'',val:e-b,neg:true,unit:''}],why:RE.move},...(k===1?[]:[{t:M('x = '+N(e-b)+' : '+k),ans:[{label:'x =',val:x,neg:true,unit:''}],why:RE.div}])],
  lines:[M((a+c)+'x '+sgn(b)+' = '+(d===1?'':d)+'x '+sgn(e)),M(K+'x = '+N(e-b)),M('x = '+x)],rule:RE.coll+' '+RE.move,trick:'x עוברים לצד אחד, מספרים לצד השני.',diag:({vals:[v]})=>null};}
function gEqDist(){let k,s,m,x,b,str;do{k=R(2,6);s=nz(-6,6);m=R(1,k-1);x=R(1,12);b=k*x+k*s-m*x;str=`${k}(x ${sgn(s)}) = ${m===1?'':m}x ${sgn(b)}`;}while(EXQ.includes(str.replace(/\s/g,'')));
 return {kind:'פילוג',text:`פתרו: ${M(str)}`,ans:[{label:'x =',val:x,neg:true,unit:''}],
  work:[{t:'פותחים סוגריים: '+M(k+'x '+sgn(k*s))+'. כמה זה '+M(k+' · '+NP(s))+'?',ans:[{label:'',val:k*s,neg:true,unit:''}],why:RE.dist},{t:M(cx(k-m)+'x = ?'),ans:[{label:'',val:b-k*s,neg:true,unit:''}],why:RE.move},...(k-m===1?[]:[{t:M('x = '+N(b-k*s)+' : '+(k-m)),ans:[{label:'x =',val:x,neg:true,unit:''}],why:RE.div}])],
  lines:[M(k+'x '+sgn(k*s)+' = '+(m===1?'':m)+'x '+sgn(b)),M(cx(k-m)+'x = '+N(b-k*s)),M('x = '+x)],rule:RE.dist,trick:'הכפל מגיע לכל מי שבתוך הסוגריים, גם למספר.',
  diag:({vals:[v]})=>v===(b-s)/(k-m)?'פילוג חלקי: גם '+M(N(s))+' מוכפל ב־'+k+'.':null};}
function gEqMinus(){const c=R(3,8),k=R(1,c-1),s=R(1,6),x=R(1,10),r=(c-k)*x+k*s;const str=`${c}x − ${k===1?'':k}(x − ${s}) = ${r}`;
 return {kind:'מינוס לפני סוגריים',text:`פתרו: ${M(str)}`,ans:[{label:'x =',val:x,neg:true,unit:''}],
  work:[{t:'פותחים סוגריים: '+M('−'+(k===1?'':k)+'x − '+k+' · (−'+s+')')+'. כמה זה '+M('−'+k+' · (−'+s+')')+'?',ans:[{label:'',val:k*s,neg:true,unit:''}],why:'מינוס כפול מינוס נותן פלוס.'},{t:M(cx(c-k)+'x + '+(k*s)+' = '+r+' ← '+cx(c-k)+'x = ?'),ans:[{label:'',val:r-k*s,neg:true,unit:''}],why:RE.coll+' '+RE.move},...(c-k===1?[]:[{t:M('x = '+N(r-k*s)+' : '+(c-k)),ans:[{label:'x =',val:x,neg:true,unit:''}],why:RE.div}])],
  lines:[M(c+'x − '+(k===1?'':k)+'x + '+(k*s)+' = '+r),M(cx(c-k)+'x = '+N(r-k*s)),M('x = '+x)],rule:'המינוס שלפני הסוגריים הופך את הסימן של <b>כל</b> איבר בפנים.',trick:'מינוס לפני סוגריים: '+M('−(x − '+s+') = −x + '+s),
  diag:({vals:[v]})=>v===(r+k*s)/(c-k)?'הסימן של '+M(k*s)+' צריך להיות פלוס: מינוס כפול מינוס.':null};}
function gEqWho(){const a=R(2,5),s=R(1,5),m=R(1,a-1),x=R(2,9),b=a*(x+s)-m*x;const str=`${a}(x + ${s}) = ${m===1?'':m}x ${sgn(b)}`;
 const o=CH([...new Set([x,x+1,x-1,-x,x+s])].slice(0,4).map(v=>M('x = '+N(v))),M('x = '+x));
 return {kind:'מי הפתרון?',text:`בלי לפתור: איזה מספר הוא הפתרון של ${M(str)}? הציבו ובדקו.`,...o,
  work:[{t:'מציבים '+M('x = '+x)+' בצד שמאל: '+M(a+'('+x+' + '+s+') = ?'),ans:[{label:'',val:a*(x+s),neg:true,unit:''}],why:'מחליפים את x במספר.'},{t:'ובצד ימין: '+M((m===1?'':m+' · ')+x+' '+sgn(b)+' = ?'),ans:[{label:'',val:m*x+b,neg:true,unit:''}],why:'אם שני הצדדים שווים, זה הפתרון.'}],
  lines:['מציבים '+M('x = '+x),M(a+'('+x+' + '+s+') = '+a*(x+s)),M((m===1?'':m+' · ')+x+' '+sgn(b)+' = '+(m*x+b)),'שני הצדדים שווים ✓'],rule:'פתרון = מספר שהופך את המשוואה לנכונה. בודקים בהצבה.',trick:'מציבים בשני הצדדים ומשווים.',diag:()=>'הציבו את המספר שבחרתם בשני הצדדים.'};}
function gEqErr(){const k=R(2,4),s=k*R(1,2),x=R(1,8),r=k*(x+s);const bad=r-s;const L=[M(k+'(x + '+s+') = '+r),M(k+'x + '+s+' = '+r),M(k+'x = '+bad),M('x = '+r2(bad/k))];
 const o=CH(['בשורה 2','בשורה 3','בשורה 4','אין טעות'],'בשורה 2');
 return {kind:'איפה הטעות?',text:`נבו פתר כך:<div style="direction:ltr;text-align:center;margin:6px 0">${L.map((l,i)=>`<div>${i+1}) ${l}</div>`).join('')}</div>באיזו שורה נמצאת הטעות הראשונה?`,...o,
  work:[{t:'בשורה 2 פתחו סוגריים. כמה זה '+M(k+' · '+s)+'?',ans:[{label:'',val:k*s,unit:''}],why:RE.dist},{t:'הפתרון הנכון: '+M(k+'x + '+k*s+' = '+r)+'. x = ?',ans:[{label:'x =',val:x,neg:true,unit:''}],why:M(k+'x = '+(r-k*s))}],
  lines:['בשורה 2 נבו כפל רק את x, ולא את '+M(s)+'.','נכון: '+M(k+'x + '+k*s+' = '+r),M('x = '+x)],rule:RE.dist,trick:'פילוג חלקי הוא הטעות הכי נפוצה במבחנים.',diag:()=>'בדקו את פתיחת הסוגריים.'};}
function gEqWord(){const n=R(3,8),pr=R(4,15),b=R(5,20),T=n*pr+b;
 return {kind:'בונים משוואה',text:`נועה קנתה ${M(n)} מחברות במחיר זהה, ועוד מספריים ב־${M(b)} ₪. בסך הכול שילמה ${M(T)} ₪. כמה עולה מחברת אחת?`,ans:[{label:'מחברת',val:pr,unit:'₪'}],
  work:[{t:'איזו משוואה מתאימה? (x = מחיר מחברת)',...CH([M(n+'x + '+b+' = '+T),M('x + '+b+' = '+T),M(n+'(x + '+b+') = '+T),M(b+'x + '+n+' = '+T)],M(n+'x + '+b+' = '+T)),why:n+' מחברות עולות '+M(n+'x')+', ועוד המספריים.'},{t:M(n+'x = '+T+' − '+b+' = ?'),ans:[{label:'',val:n*pr,unit:''}],why:RE.move},{t:M('x = '+(n*pr)+' : '+n),ans:[{label:'x =',val:pr,unit:''}],why:RE.div}],
  lines:[M(n+'x + '+b+' = '+T),M(n+'x = '+(n*pr)),M('x = '+pr)+' ₪'],rule:'מסמנים את מה שלא ידוע ב־x ובונים משוואה מהסיפור.',trick:'בודקים בסוף: '+M(n+' · '+pr+' + '+b+' = '+T),diag:()=>null};}
function gEqHowMany(){const k=R(2,5),s=R(1,6),t=R(0,2);const lhs=`${k}(x + ${s})`;let rhs,ok;
 if(t===0){rhs=`${k}x + ${k*s}`;ok='כל מספר הוא פתרון';}else if(t===1){let e;do{e=k*s+pick([1,2,3,-1,-2]);}while(e===0);rhs=`${k}x ${sgn(e)}`;ok='אין פתרון';}else{rhs=`${k+1}x ${sgn(k*s-1)}`;ok='פתרון אחד';}
 return {kind:'כמה פתרונות?',text:`כמה פתרונות יש למשוואה ${M(lhs+' = '+rhs)}?`,...CH(['פתרון אחד','אין פתרון','כל מספר הוא פתרון'],ok),
  work:[{t:'פותחים סוגריים בצד שמאל: '+M(k+'x + ?'),ans:[{label:'',val:k*s,unit:''}],why:RE.dist},{t:'משווים לצד ימין. מה קורה ל־x?',choice:['x נעלם משני הצדדים','x נשאר'],correct:t===2?1:0,why:'כשמספר ה־x שווה בשני הצדדים, ה־x מתבטל.'}],
  lines:[M(k+'x + '+k*s+' = '+rhs),t===0?'שני הצדדים זהים ← כל מספר הוא פתרון.':t===1?'x נעלם ונשאר שוויון לא נכון ← אין פתרון.':'x נשאר ← פתרון אחד.'],rule:'אם x נעלם: שוויון נכון ← כל מספר פתרון. שוויון לא נכון ← אין פתרון.',trick:'פותחים סוגריים ומשווים את שני הצדדים.',diag:()=>null};}

/* ===================== 2. זוויות בין ישרים מקבילים ===================== */
const PAR_BAD=[55,70,110,125,90];
const QN=['ימין למעלה','שמאל למעלה','שמאל למטה','ימין למטה'];
function parSvg(phi,marks,o={}){const Y=[86,196],dx=110/Math.tan(phi*Math.PI/180),X=[200+dx/2,200-dx/2];
 const P=(i,a,r)=>[X[i]+r*Math.cos(a*Math.PI/180),Y[i]-r*Math.sin(a*Math.PI/180)];
 let s=`<svg viewBox="0 0 400 280" role="img" aria-label="שני ישרים מקבילים וישר חותך">`;
 Y.forEach((y,i)=>{s+=`<line x1="18" y1="${y}" x2="382" y2="${y}" stroke="${INK}" stroke-width="3"/><path d="M${i?40:350} ${y-7} l8 7 l-8 7" fill="none" stroke="${INK}" stroke-width="2.4"/>`;});
 const t0=P(1,phi+180,70),t1=P(0,phi,70);s+=`<line x1="${f(t0[0])}" y1="${f(t0[1])}" x2="${f(t1[0])}" y2="${f(t1[1])}" stroke="${INK}" stroke-width="3"/>`;
 const rng=q=>[[0,phi],[phi,180],[180,180+phi],[180+phi,360]][q];
 marks.forEach(([i,q,lab,col])=>{const [a0,a1]=rng(q),r=a1-a0<60?34:26,p0=P(i,a0,r),p1=P(i,a1,r),m=(a0+a1)/2,L=P(i,m,a1-a0<60?58:46);
  s+=`<path d="M${f(X[i])} ${f(Y[i])} L${f(p0[0])} ${f(p0[1])} A${r} ${r} 0 0 0 ${f(p1[0])} ${f(p1[1])} Z" fill="${col}" fill-opacity=".35" stroke="${col}" stroke-width="2"/>`+
  `<text x="${f(L[0])}" y="${f(L[1]+7)}" text-anchor="middle" font-size="19" font-weight="700" fill="${col}" stroke="#fffdf8" stroke-width="5" paint-order="stroke" direction="ltr" style="font-family:Rubik">${lab}</text>`;});
 if(o.note)s+=`<text x="392" y="274" text-anchor="end" font-size="13" fill="${MUT}" direction="rtl">השרטוט אינו מדויק</text>`;
 return s+`</svg>`;}
const angAt=(phi,q)=>q%2===0?phi:180-phi;
const RELS=[
 {n:'מתאימות',eq:1,pairs:[[[0,0],[1,0]],[[0,1],[1,1]],[[0,2],[1,2]],[[0,3],[1,3]]],why:'זוויות מתאימות בין ישרים מקבילים שוות.'},
 {n:'מתחלפות',eq:1,pairs:[[[0,2],[1,0]],[[0,3],[1,1]]],why:'זוויות מתחלפות בין ישרים מקבילים שוות.'},
 {n:'צמודות',eq:0,pairs:[[[0,0],[0,1]],[[1,1],[1,2]],[[0,2],[0,3]],[[1,3],[1,0]]],why:'זוויות צמודות ביחד 180°.'},
 {n:'קודקודיות',eq:1,pairs:[[[0,0],[0,2]],[[1,1],[1,3]],[[1,0],[1,2]],[[0,1],[0,3]]],why:'זוויות קודקודיות שוות.'}];
const RN=RELS.map(r=>r.n);
function parPick(){const phi=pickNot([35,40,45,50,60,65,75,80],PAR_BAD),rel=pick(RELS),pr=shuf(pick(rel.pairs));return {phi,rel,g:pr[0],a:pr[1]};}
function gParName(){const {phi,rel,g,a}=parPick();
 return {kind:'איך קוראים לזוג?',text:`בשרטוט שני ישרים מקבילים וישר שחותך אותם. איך קוראים לשתי הזוויות הצבועות?`,dia:()=>parSvg(phi,[[g[0],g[1],'',BL],[a[0],a[1],'',OR]]),...CH(RN,rel.n),
  lines:['הן '+rel.n+'.',rel.why],rule:'מתאימות: אותו מקום בשני הצמתים. מתחלפות: בפנים, בצדדים הפוכים. צמודות: ליד, על אותו ישר. קודקודיות: מול באותו צומת.',trick:'קודם בודקים: באותו צומת או בשני צמתים?',diag:()=>null};}
function gParFind(){const {phi,rel,g,a}=parPick(),gv=angAt(phi,g[1]),av=angAt(phi,a[1]);
 return {kind:'זוויות בין מקבילים',text:`שני ישרים מקבילים וישר שחותך אותם. מצאו את ${M('α')}.`,dia:()=>parSvg(phi,[[g[0],g[1],gv+'°',BL],[a[0],a[1],'α',OR]]),ans:[{label:'α =',lt:1,val:av,unit:'°'}],
  work:[{t:'איך קוראים לזוג?',...CH(RN,rel.n),why:rel.why},{t:M('α = ?'),ans:[{label:'',val:av,unit:''}],why:rel.eq?'הן שוות.':M('180° − '+gv+'°')}],
  lines:['הזוויות '+rel.n,M('α = '+(rel.eq?gv:'180° − '+gv+'° = '+av)+'°')],rule:rel.why,trick:'בין ישרים מקבילים: חדה = חדה, קהה = קהה, חדה + קהה = 180°.',
  diag:({vals:[x]})=>x===180-av?'האם '+M('α')+' חדה או קהה? הסתכלו בשרטוט.':null};}
function gParTwo(){const phi=pickNot([35,40,45,50,60,65,75,80],PAR_BAD),g=[0,R(0,3)],q2=(g[1]+pick([1,3]))%4,a=[1,q2],gv=angAt(phi,g[1]),av=angAt(phi,q2);
 return {kind:'שני שלבים',text:`שני ישרים מקבילים וישר שחותך אותם. מצאו את ${M('β')}. (צריך שני שלבים.)`,dia:()=>parSvg(phi,[[g[0],g[1],gv+'°',BL],[a[0],a[1],'β',OR]]),ans:[{label:'β =',lt:1,val:av,unit:'°'}],
  work:[{t:'שלב 1: הזווית המתאימה ל־'+M(gv+'°')+' בצומת התחתון = ?',ans:[{label:'',val:gv,unit:''}],why:'מתאימות שוות.'},{t:'שלב 2: '+M('β')+' צמודה לה. '+M('β = 180° − '+gv+'° = ?'),ans:[{label:'',val:av,unit:''}],why:'צמודות ביחד 180°.'}],
  lines:['מתאימה: '+M(gv+'°'),'צמודה: '+M('β = 180° − '+gv+'° = '+av+'°')],rule:'כשאין קשר ישיר, עוברים דרך זווית עזר.',trick:'מסמנים זווית עזר בשרטוט.',diag:({vals:[x]})=>x===gv?'זו זווית העזר. '+M('β')+' צמודה לה.':null};}
function gParReason(){const {phi,rel,g,a}=parPick(),gv=angAt(phi,g[1]),av=angAt(phi,a[1]);const R2=RELS.map(r=>r.why);
 return {kind:'טענה ונימוק',text:`טענה: ${M('α = '+av+'°')}. בחרו את הנימוק הנכון.`,dia:()=>parSvg(phi,[[g[0],g[1],gv+'°',BL],[a[0],a[1],'α',OR]]),...CH(R2,rel.why),
  lines:['הזוויות '+rel.n+'.',rel.why],rule:'בכל טענה כותבים גם למה: שם הקשר בין הזוויות.',trick:'מחסן מילים: מתאימות · מתחלפות · צמודות · קודקודיות.',diag:()=>null};}
function gParIs(){const phi=pickNot([40,45,50,60,65,75],PAR_BAD),q=R(0,3),v=angAt(phi,q),eq=Math.random()<.4,w=eq?v:v+pick([-6,-4,4,6]);
 return {kind:'האם הישרים מקבילים?',text:`הזווית העליונה ${M(v+'°')} והזווית המתאימה לה בצומת התחתון ${M(w+'°')}. האם שני הישרים מקבילים?`,dia:()=>parSvg(phi,[[0,q,v+'°',BL],[1,q,w+'°',OR]],{note:1}),...CH(['כן','לא'],eq?'כן':'לא'),
  lines:[eq?'הזוויות המתאימות שוות ← הישרים מקבילים.':'הזוויות המתאימות לא שוות ← הישרים לא מקבילים.'],rule:'ישרים מקבילים ⇔ זוויות מתאימות שוות.',trick:'לא סומכים על השרטוט. בודקים את המספרים.',diag:()=>'האם הזוויות המתאימות שוות?'};}
function gParAlg(){let x,a,b,c,v;do{x=R(12,40);a=R(2,4);b=R(5,30);c=a===2?3:a-1;v=a*x+b;}while(v-c*x===0||v>=180||v<=20||PAR_BAD.includes(v)||PAR_BAD.includes(180-v));
 const d=v-c*x;const e1=`${a}x + ${b}`,e2=`${c===1?'':c}x ${sgn(d)}`;
 return {kind:'זוויות ומשוואה',text:`שתי זוויות מתאימות בין ישרים מקבילים: ${M(e1)} ו־${M(e2)} (במעלות). מה גודל כל זווית?`,ans:[{label:'הזווית',val:v,unit:'°'}],
  work:[{t:'מתאימות שוות, אז: '+M(e1+' = '+e2)+'. x = ?',ans:[{label:'x =',val:x,neg:true,unit:''}],why:'בונים משוואה מהשוויון.'},{t:'מציבים: '+M(a+' · '+x+' + '+b+' = ?'),ans:[{label:'',val:v,unit:''}],why:'מציבים את x באחד הביטויים.'}],
  lines:[M(e1+' = '+e2),M('x = '+x),M(a+' · '+x+' + '+b+' = '+v+'°')],rule:'מתאימות שוות ← משוואה. בסוף מציבים כדי למצוא את הזווית.',trick:'מצאתם x? עוד צעד: להציב!',diag:({vals:[t]})=>t===x?'זה x. עכשיו מציבים כדי לקבל את הזווית.':null};}

/* ===================== 3. יחס ===================== */
const RC=[{w:'פרחים',a:'ורדים',b:'חמניות',p:'בזר',na:'מספר הוורדים',nb:'מספר החמניות'},{w:'סוכריות',a:'סוכריות תות',b:'סוכריות מנטה',p:'בשקית',na:'מספר סוכריות התות',nb:'מספר סוכריות המנטה'},{w:'דגים',a:'דגים כתומים',b:'דגים כחולים',p:'באקווריום',na:'מספר הדגים הכתומים',nb:'מספר הדגים הכחולים'},{w:'חולצות',a:'חולצות לבנות',b:'חולצות שחורות',p:'בארון',na:'מספר החולצות הלבנות',nb:'מספר החולצות השחורות'},{w:'עצים',a:'אלונים',b:'אורנים',p:'ביער קטן',na:'מספר האלונים',nb:'מספר האורנים'}];
const RBAD=['3,5','5,3','2,5','5,2'];
function rPick(){let a,b;do{a=R(2,8);b=R(2,8);}while(a===b||gcd(a,b)!==1||RBAD.includes(a+','+b));return {c:pick(RC),a,b};}
const rTxt=({c,a,b})=>`היחס בין ${c.na} ל${c.nb} הוא ${M(a+' : '+b)} (על כל ${M(a)} ${c.a} יש ${M(b)} ${c.b}).`;
function gRatioRead(){const r=rPick(),{c,a,b}=r;const ok=M(b+' : '+a);
 return {kind:'קוראים יחס',text:`${c.p} על כל ${M(a)} ${c.a} יש ${M(b)} ${c.b}. מה היחס בין ${c.nb} ל${c.na}?`,...CH([M(b+' : '+a),M(a+' : '+b),M(b+' : '+(a+b)),M(a+' : '+(a+b))],ok),
  lines:['קודם '+c.b+', אחר כך '+c.a+': '+ok],rule:'ביחס, הסדר של המספרים הוא הסדר של המילים בשאלה.',trick:'מצביעים על המילים לפי הסדר.',diag:()=>'מי מופיע ראשון בשאלה?'};}
function gRatioTotal(){const r=rPick(),{c,a,b}=r,k=R(3,12),T=k*(a+b);if(T===40||T===42)return gRatioTotal();
 return {kind:'יחס וסך הכול',pre:RT(c,a,b,'?','?','?',T),text:`${c.p} יש ${M(T)} ${c.w}. ${rTxt(r)} כמה ${c.a} וכמה ${c.b} יש?`,dia:()=>'',ans:[{label:c.a,val:a*k,unit:''},{label:c.b,val:b*k,unit:''}],
  work:[{t:'מספר החלקים: '+M(a+' + '+b+' = ?'),ans:[{label:'',val:a+b,unit:''}],why:'השלם בנוי מכל החלקים.'},{t:'בכל חלק: '+M(T+' : '+(a+b)+' = ?'),ans:[{label:'',val:k,unit:''}],why:'מחלקים את השלם במספר החלקים.'},{t:c.a+': '+M(a+' · '+k+' = ?'),ans:[{label:'',val:a*k,unit:''}],why:'ל'+c.a+' '+a+' חלקים.'},{t:c.b+': '+M(b+' · '+k+' = ?'),ans:[{label:'',val:b*k,unit:''}],why:'ל'+c.b+' '+b+' חלקים.'}],
  lines:[TB([['',c.a,c.b,'סך הכול'],['חלקים',a,b,a+b],['כמות',a*k,b*k,T]]),'בכל חלק: '+M(T+' : '+(a+b)+' = '+k)],rule:'טבלת חלקים: מחברים את מספרי היחס, מחלקים את השלם, וכופלים.',trick:'מחלקים ב־'+M(a+' + '+b)+', לא ב־'+M(a)+' ולא ב־'+M(b)+'.',
  diag:({vals:[x]})=>x===T/a||x===T/b?'מחלקים במספר <b>כל</b> החלקים: '+M(a+' + '+b)+'.':null};}
function gRatioOne(){const r=rPick(),{c,a,b}=r,k=R(2,12);
 return {kind:'יחס וכמות אחת',pre:RT(c,a,b,a+b,a*k,'?',''),text:`${rTxt(r)} יש ${M(a*k)} ${c.a}. כמה ${c.b} יש?`,ans:[{label:'',val:b*k,unit:''}],
  work:[{t:'בכל חלק: '+M(a*k+' : '+a+' = ?'),ans:[{label:'',val:k,unit:''}],why:'ל'+c.a+' יש '+a+' חלקים.'},{t:c.b+': '+M(b+' · '+k+' = ?'),ans:[{label:'',val:b*k,unit:''}],why:'ל'+c.b+' יש '+b+' חלקים.'}],
  lines:['בכל חלק: '+M(a*k+' : '+a+' = '+k),c.b+': '+M(b+' · '+k+' = '+b*k)],rule:'מוצאים כמה בחלק אחד, ואז כופלים.',trick:'כאן הכמות הידועה היא חלק, לא השלם.',diag:({vals:[x]})=>x===a*k*b?'קודם מחלקים במספר החלקים של '+c.a+'.':null};}
function gRatioDiff(){let r;do{r=rPick();}while(r.a<=r.b);const {c,a,b}=r,k=R(2,10),df=(a-b)*k;
 return {kind:'יחס והפרש',pre:RT(c,a,b,'?','?','?',df,'הפרש'),text:`${rTxt(r)} יש ${M(df)} ${c.a} יותר מ${c.b}. כמה ${c.a} וכמה ${c.b} יש?`,ans:[{label:c.a,val:a*k,unit:''},{label:c.b,val:b*k,unit:''}],
  work:[{t:'ההפרש בחלקים: '+M(a+' − '+b+' = ?'),ans:[{label:'',val:a-b,unit:''}],why:'ההפרש הוא כמה חלקים יש יותר.'},{t:'בכל חלק: '+M(df+' : '+(a-b)+' = ?'),ans:[{label:'',val:k,unit:''}],why:'ההפרש מתחלק לחלקים האלה.'},{t:c.a+': '+M(a+' · '+k),ans:[{label:'',val:a*k,unit:''}],why:''},{t:c.b+': '+M(b+' · '+k),ans:[{label:'',val:b*k,unit:''}],why:''}],
  lines:['הפרש החלקים: '+M(a+' − '+b+' = '+(a-b)),'בחלק: '+M(df+' : '+(a-b)+' = '+k),c.a+' '+M(a*k)+', '+c.b+' '+M(b*k)],rule:'כשנתון ההפרש: מחסירים את מספרי היחס.',trick:'הפרש ← מחסירים. סך הכול ← מחברים.',diag:({vals:[x]})=>x===a*df/(a+b)?'כאן נתון ההפרש, לא סך הכול.':null};}
function gRatioFrac(){const r=rPick(),{c,a,b}=r;const ok=M(a+'/'+(a+b));
 return {kind:'יחס ושבר',pre:TB([['',c.a,c.b,'סך הכול'],['חלקים',a,b,'?']]),text:`${rTxt(r)} איזה חלק מכל ה${c.w} הם ${c.a}?`,...CH([M(a+'/'+(a+b)),M(a+'/'+b),M(b+'/'+(a+b)),M(b+'/'+a)],ok),
  lines:['כל '+DW(c)+' = '+M(a+' + '+b+' = '+(a+b))+' חלקים',c.a+': '+M(a)+' חלקים מתוך '+M(a+b)+' ← '+ok],rule:'חלק מהשלם = החלקים שלו : כל החלקים.',trick:'היחס הוא חלק מול חלק. השבר הוא חלק מתוך השלם.',diag:()=>'מה השלם? כל החלקים ביחד.'};}
function gRatioCan(){const r=rPick(),{c,a,b}=r,s=a+b,yes=Math.random()<.5,T=yes?s*R(4,12):s*R(4,12)+R(1,s-1);
 return {kind:'האם זה אפשרי?',pre:RT(c,a,b,'?','','',T),text:`${rTxt(r)} האם יכולים להיות בדיוק ${M(T)} ${c.w}?`,...CH(['כן','לא'],yes?'כן':'לא'),
  work:[{t:'מספר החלקים: '+M(a+' + '+b+' = ?'),ans:[{label:'',val:s,unit:''}],why:'סך הכול חייב להתחלק לחלקים שווים.'},{t:'האם '+M(T)+' מתחלק ב־'+M(s)+' בלי שארית?',choice:['כן','לא'],correct:yes?0:1,why:M(T+' : '+s+' = '+r2(T/s))}],
  lines:['סך הכול חייב להיות כפולה של '+M(s),M(T+' : '+s+' = '+r2(T/s))+(yes?' ✓ אפשרי':' ✗ לא שלם ← לא אפשרי')],rule:'ביחס a : b, סך הכול הוא תמיד כפולה של a + b.',trick:'בודקים חלוקה ב־'+M(a+' + '+b)+'.',diag:()=>null};}
function gRatioAdd(){const r=rPick(),{c,a,b}=r,k=R(2,6),add=R(2,8),mul=Math.random()<.45;if(mul){const t=R(2,3);return {kind:'יחס אחרי שינוי',text:`${c.p} יש ${M(a*k)} ${c.a} ו־${M(b*k)} ${c.b} (יחס ${M(a+' : '+b)}). הכפילו פי ${M(t)} את המספר של כל סוג. האם היחס נשאר ${M(a+' : '+b)}?`,...CH(['כן, נשאר','לא, משתנה'],'כן, נשאר'),work:[{t:'עכשיו '+c.a+': '+M(a*k+' · '+t+' = ?'),ans:[{label:'',val:a*k*t,unit:''}],why:''},{t:'עכשיו '+c.b+': '+M(b*k+' · '+t+' = ?'),ans:[{label:'',val:b*k*t,unit:''}],why:''}],lines:['עכשיו: '+M(a*k*t+' : '+b*k*t),'מצטמצם ל־'+M(a+' : '+b)+': היחס נשאר.'],rule:'יחס נשמר כשכופלים את שני המספרים באותו מספר.',trick:'בודקים: האם יש מספר שכופלים בו את שניהם?',diag:()=>null};}const A=a*k+add,B=b*k+add;
 return {kind:'יחס אחרי שינוי',text:`${c.p} יש ${M(a*k)} ${c.a} ו־${M(b*k)} ${c.b} (יחס ${M(a+' : '+b)}). הוסיפו ${M(add)} מכל סוג. האם היחס נשאר ${M(a+' : '+b)}?`,...CH(['כן, נשאר','לא, משתנה'],'לא, משתנה'),
  work:[{t:'עכשיו '+c.a+': '+M(a*k+' + '+add+' = ?'),ans:[{label:'',val:A,unit:''}],why:''},{t:'עכשיו '+c.b+': '+M(b*k+' + '+add+' = ?'),ans:[{label:'',val:B,unit:''}],why:''}],
  lines:['עכשיו: '+M(A+' : '+B),M(A+' : '+B)+' מצטמצם ל־'+M((A/gcd(A,B))+' : '+(B/gcd(A,B)))+', לא '+M(a+' : '+b)],rule:'יחס נשמר כשכופלים או מחלקים את שני המספרים באותו מספר. חיבור של אותו מספר לשניהם משנה כאן את היחס.',trick:'בודקים: האם יש מספר שכופלים בו את שניהם?',diag:()=>null};}

/* ===================== 4. מערכת צירים, פיתגורס ושטח ===================== */
const TRIP=[[3,4,5],[4,3,5],[5,12,13],[12,5,13],[9,12,15],[12,9,15],[8,15,17],[15,8,17]];
function gridSvg(pts,segs,o={}){const xs=pts.map(p=>p[1]),ys=pts.map(p=>p[2]),x0=Math.min(0,...xs)-1,x1=Math.max(0,...xs)+1,y0=Math.min(0,...ys)-1,y1=Math.max(0,...ys)+1;
 const u=Math.min(370/(x1-x0),250/(y1-y0)),W=(x1-x0)*u,Hh=(y1-y0)*u,ox=(400-W)/2,oy=(270-Hh)/2,X=x=>ox+(x-x0)*u,Y=y=>oy+(y1-y)*u;
 let s=`<svg viewBox="0 0 400 270" role="img" aria-label="מערכת צירים">`;
 for(let x=x0;x<=x1;x++)s+=`<line x1="${f(X(x))}" y1="${f(Y(y0))}" x2="${f(X(x))}" y2="${f(Y(y1))}" stroke="#d9d0bd" stroke-width="1"/>`;
 for(let y=y0;y<=y1;y++)s+=`<line x1="${f(X(x0))}" y1="${f(Y(y))}" x2="${f(X(x1))}" y2="${f(Y(y))}" stroke="#d9d0bd" stroke-width="1"/>`;
 s+=`<line x1="${f(X(x0))}" y1="${f(Y(0))}" x2="${f(X(x1))}" y2="${f(Y(0))}" stroke="${MUT}" stroke-width="2"/><line x1="${f(X(0))}" y1="${f(Y(y0))}" x2="${f(X(0))}" y2="${f(Y(y1))}" stroke="${MUT}" stroke-width="2"/>`;
 const st=u<16?Math.ceil(16/u):1;for(let x=x0+1;x<x1;x++)if(x&&x%st===0)s+=`<text x="${f(X(x))}" y="${f(Y(0)+14)}" text-anchor="middle" font-size="11" fill="${MUT}" direction="ltr">${N(x)}</text>`;
 for(let y=y0+1;y<y1;y++)if(y&&y%st===0)s+=`<text x="${f(X(0)-4)}" y="${f(Y(y)+4)}" text-anchor="end" font-size="11" fill="${MUT}" direction="ltr">${N(y)}</text>`;
 segs.forEach(([i,j,col])=>{s+=`<line x1="${f(X(pts[i][1]))}" y1="${f(Y(pts[i][2]))}" x2="${f(X(pts[j][1]))}" y2="${f(Y(pts[j][2]))}" stroke="${col||BL}" stroke-width="3.2"/>`;});
 if(o.right!=null){const p=pts[o.right],q=pts[(o.right+1)%3],r=pts[(o.right+2)%3],sx=Math.sign((q[1]-p[1])||(r[1]-p[1])),sy=Math.sign((q[2]-p[2])||(r[2]-p[2])),k=Math.min(12,u*.6);s+=`<path d="M${f(X(p[1])+sx*k)} ${f(Y(p[2]))} L${f(X(p[1])+sx*k)} ${f(Y(p[2])-sy*k)} L${f(X(p[1]))} ${f(Y(p[2])-sy*k)}" fill="none" stroke="${OR}" stroke-width="2"/>`;}
 pts.forEach(([n,x,y])=>{s+=`<circle cx="${f(X(x))}" cy="${f(Y(y))}" r="4.5" fill="${OR}"/><text x="${f(X(x)+7)}" y="${f(Y(y)-7)}" font-size="16" font-weight="700" fill="${INK}" stroke="#fffdf8" stroke-width="4" paint-order="stroke" direction="ltr">${n}</text>`;});
 return s+`</svg>`;}
const pS=(n,x,y)=>`${n}(${N(x)}, ${N(y)})`;
function triPick(){let t,x,y,sx,sy,A,B,Cc;do{t=pick(TRIP);sx=pick([1,-1]);sy=pick([1,-1]);x=R(-3,3);y=R(-3,3);A=[x,y];B=[x,y+sy*t[0]];Cc=[x+sx*t[1],y];}while(Math.abs(B[1])>13||Math.abs(Cc[0])>13||(t[0]===6&&t[1]===8));return {t,A,B,C:Cc};}
function gSeg(){const v=Math.random()<.5,c=nz(-5,5),p1=R(-6,6);let p2;do{p2=R(-6,6);}while(Math.abs(p2-p1)<2);const P=v?[['A',c,p1],['B',c,p2]]:[['A',p1,c],['B',p2,c]],L=Math.abs(p1-p2);
 return {kind:'אורך קטע',text:`מה אורך הקטע ${M('AB')}? ${M(pS('A',P[0][1],P[0][2]))} , ${M(pS('B',P[1][1],P[1][2]))}`,dia:h=>gridSvg(P,[[0,1]]),ans:[{label:'AB =',lt:1,val:L,unit:''}],
  work:[{t:'איזה שיעור משתנה?',choice:['x','y'],correct:v?1:0,why:'משתנה השיעור שאינו שווה בשתי הנקודות.'},{t:M(Math.max(p1,p2)+' − '+NP(Math.min(p1,p2))+' = ?'),ans:[{label:'',val:L,unit:''}],why:'גדול פחות קטן, או סופרים משבצות.'}],
  lines:[M(Math.max(p1,p2)+' − '+NP(Math.min(p1,p2))+' = '+L)],rule:'קטע אופקי או אנכי: מחסירים את השיעורים שמשתנים (או סופרים משבצות).',trick:'מחסרים מספר שלילי = מחברים: '+M('3 − (−2) = 3 + 2 = 5'),diag:({vals:[x]})=>x===Math.abs(Math.abs(p1)-Math.abs(p2))?'שכחתם את הסימן של המספר השלילי.':null};}
function gPyth(){const t=pick(TRIP),[a,b,c]=t;
 return {kind:'משפט פיתגורס',text:`במשולש ישר זווית הניצבים ${M(a)} ו־${M(b)}. מה אורך היתר?`,ans:[{label:'היתר',val:c,unit:''}],
  work:[{t:M(a+'² + '+b+'² = ?'),ans:[{label:'',val:a*a+b*b,unit:''}],why:M('a² + b² = c²')},{t:M('c = √'+(a*a+b*b)+' = ?'),ans:[{label:'',val:c,unit:''}],why:'מוציאים שורש כדי לקבל את c.'}],
  lines:[M(a+'² + '+b+'² = '+a*a+' + '+b*b+' = '+c*c),M('c = √'+c*c+' = '+c)],rule:'משפט פיתגורס: '+M('a² + b² = c²')+'. c הוא היתר, מול הזווית הישרה.',trick:'לא לשכוח את השורש בסוף!',
  diag:({vals:[x]})=>x===c*c?'זה '+M('c²')+'. מוציאים שורש.':x===a+b?'לא מחברים צלעות. מחברים ריבועים.':null};}
function gArea(){const {t,A,B,C}=triPick(),P=[['A',...A],['B',...B],['C',...C]];
 return {kind:'שטח משולש ישר זווית',text:`מה שטח המשולש ${M('ABC')}? ${M(pS('A',...A))} , ${M(pS('B',...B))} , ${M(pS('C',...C))}`,dia:()=>gridSvg(P,[[0,1],[0,2],[1,2,MUT]],{right:0}),ans:[{label:'השטח',val:t[0]*t[1]/2,unit:'יחידות שטח'}],
  work:[{t:M('AB = ?'),ans:[{label:'',val:t[0],unit:''}],why:'סופרים משבצות לאורך ציר y.'},{t:M('AC = ?'),ans:[{label:'',val:t[1],unit:''}],why:'סופרים משבצות לאורך ציר x.'},{t:M(t[0]+' · '+t[1]+' : 2 = ?'),ans:[{label:'',val:t[0]*t[1]/2,unit:''}],why:'במשולש ישר זווית: ניצב · ניצב : 2.'}],
  lines:[M('AB = '+t[0]+' , AC = '+t[1]),M('S = '+t[0]+' · '+t[1]+' : 2 = '+t[0]*t[1]/2)],rule:'שטח משולש = צלע · הגובה לצלע : 2. במשולש ישר זווית הניצבים הם צלע וגובה.',trick:'לא לשכוח לחלק ב־2!',diag:({vals:[x]})=>x===t[0]*t[1]?'שכחתם לחלק ב־2.':null};}
function gLeg(){const [a,b,c]=pick(TRIP);
 return {kind:'מוצאים ניצב',text:`במשולש ישר זווית היתר ${M(c)} וניצב אחד ${M(a)}. מה אורך הניצב השני?`,ans:[{label:'הניצב',val:b,unit:''}],
  work:[{t:M(c+'² − '+a+'² = ?'),ans:[{label:'',val:c*c-a*a,unit:''}],why:M('b² = c² − a²')},{t:M('b = √'+(c*c-a*a)),ans:[{label:'',val:b,unit:''}],why:'מוציאים שורש.'}],
  lines:[M(c+'² − '+a+'² = '+c*c+' − '+a*a+' = '+b*b),M('b = √'+b*b+' = '+b)],rule:'כשהיתר ידוע: מחסירים. '+M('b² = c² − a²'),trick:'מחסירים מריבוע היתר את ריבוע הניצב הידוע.',diag:({vals:[x]})=>x===Math.round(Math.sqrt(c*c+a*a))?'כאן היתר ידוע, אז מחסירים ולא מחברים.':x===b*b?'מוציאים שורש.':null};}
function gGridTri(){const {t,A,B,C}=triPick(),P=[['A',...A],['B',...B],['C',...C]];
 return {kind:'משולש במערכת צירים',text:`${M(pS('A',...A))} , ${M(pS('B',...B))} , ${M(pS('C',...C))}. הזווית ${M('A')} ישרה. מה אורך הצלע ${M('BC')}?`,dia:()=>gridSvg(P,[[0,1],[0,2],[1,2,OR]],{right:0}),ans:[{label:'BC =',lt:1,val:t[2],unit:''}],
  work:[{t:M('AB = ?'),ans:[{label:'',val:t[0],unit:''}],why:'A ו־B על אותו קו אנכי.'},{t:M('AC = ?'),ans:[{label:'',val:t[1],unit:''}],why:'A ו־C על אותו קו אופקי.'},{t:M(t[0]+'² + '+t[1]+'² = ?'),ans:[{label:'',val:t[2]*t[2],unit:''}],why:'פיתגורס.'},{t:M('BC = √'+t[2]*t[2]),ans:[{label:'',val:t[2],unit:''}],why:'שורש.'}],
  lines:[M('AB = '+t[0]+' , AC = '+t[1]),M(t[0]+'² + '+t[1]+'² = '+t[2]*t[2]),M('BC = '+t[2])],rule:'קודם אורכי הניצבים לפי המשבצות, ואז פיתגורס.',trick:'BC הוא היתר: מול הזווית הישרה.',diag:({vals:[x]})=>x===t[2]*t[2]?'שכחתם את השורש.':null};}
const NOTR=[[7,8,11],[5,6,8],[4,6,7],[6,7,9],[8,9,12],[5,7,9],[4,5,7]];
function gIsRight(){const yes=Math.random()<.45,s=yes?pick(TRIP):pick(NOTR),[a,b,c]=[Math.min(s[0],s[1]),Math.max(s[0],s[1]),s[2]];
 return {kind:'האם המשולש ישר זווית?',text:`למשולש צלעות ${M(a)}, ${M(b)}, ${M(c)}. האם הוא ישר זווית?`,...CH(['כן','לא'],yes?'כן':'לא'),
  work:[{t:M(a+'² + '+b+'² = ?'),ans:[{label:'',val:a*a+b*b,unit:''}],why:'שתי הצלעות הקצרות.'},{t:M(c+'² = ?'),ans:[{label:'',val:c*c,unit:''}],why:'הצלע הארוכה.'}],
  lines:[M(a+'² + '+b+'² = '+(a*a+b*b)),M(c+'² = '+c*c),yes?'שווים ← ישר זווית':'לא שווים ← לא ישר זווית'],rule:'אם סכום הריבועים של שתי הקצרות שווה לריבוע הארוכה, המשולש ישר זווית.',trick:'משתמשים בפיתגורס הפוך.',diag:()=>null};}
function gAreaRev(){const a=R(3,10),b=R(2,12),S=a*b/2;if(S%1)return gAreaRev();
 return {kind:'משולש: מהשטח לצלע',text:`שטח משולש ישר זווית הוא ${M(S)} סמ״ר. ניצב אחד ${M(a)} ס״מ. מה אורך הניצב השני?`,ans:[{label:'',val:b,unit:'ס״מ'}],
  work:[{t:'ניצב · ניצב = שטח · 2 = ?',ans:[{label:'',val:2*S,unit:''}],why:'הפוך מ"חלקי 2".'},{t:M(2*S+' : '+a+' = ?'),ans:[{label:'',val:b,unit:''}],why:'מחלקים בניצב הידוע.'}],
  lines:[M(S+' · 2 = '+2*S),M(2*S+' : '+a+' = '+b)+' ס״מ'],rule:'שטח = ניצב · ניצב : 2 ← ניצב = שטח · 2 : ניצב.',trick:'הולכים הפוך: קודם · 2, אחר כך :.',diag:({vals:[x]})=>x===S/a?'שכחתם להכפיל ב־2.':null};}

/* ===================== 5. טבלת שכיחויות, שכיח ושכיחות יחסית ===================== */
const SCX=[{t:'מספר האחים והאחיות של כל ילד',v:[0,1,2,3,4],h:'מספר אחים'},{t:'מספר השערים בכל משחק של הקבוצה',v:[0,1,2,3,4,5],h:'שערים'},{t:'מספר הספרים שכל ילד קרא בחופש',v:[1,2,3,4,5,6],h:'ספרים'},{t:'מספר חיות המחמד בכל משפחה',v:[0,1,2,3],h:'חיות מחמד'}];
function freqData(n){for(let k=0;k<200;k++){const c=pick(SCX),fr=c.v.map(()=>0);for(let i=0;i<n;i++)fr[R(0,c.v.length-1)]++;const mx=Math.max(...fr);if(fr.filter(x=>x===mx).length===1&&fr.every(x=>x>0))return {c,fr,mode:c.v[fr.indexOf(mx)],mx};}return null;}
const ftab=(d,miss)=>TB([[d.c.h,...d.c.v],['מספר הפעמים',...d.fr.map((x,i)=>i===miss?'?':x)]]);
function gCount(){const d=freqData(R(10,14)),list=shuf(d.c.v.flatMap((v,i)=>Array(d.fr[i]).fill(v))),k=R(0,d.c.v.length-1);
 return {kind:'כמה פעמים?',text:`${d.c.t}: ${M(list.join(', '))}. כמה פעמים מופיע הנתון ${M(d.c.v[k])}?`,ans:[{label:'',val:d.fr[k],unit:''}],
  lines:[ftab(d)],rule:'טבלת שכיחויות: לכל נתון סופרים כמה פעמים הוא מופיע.',trick:'מסמנים כל נתון שספרתם, כדי לא לספור פעמיים.',diag:()=>null};}
function gMode(){const d=freqData(R(9,13)),list=shuf(d.c.v.flatMap((v,i)=>Array(d.fr[i]).fill(v)));
 return {kind:'השכיח',text:`${d.c.t}: ${M(list.join(', '))}. מהו השכיח?`,ans:[{label:'השכיח',val:d.mode,unit:''}],
  work:[{t:'כמה פעמים מופיע הנתון הכי נפוץ?',ans:[{label:'',val:d.mx,unit:''}],why:'סופרים כל נתון.'},{t:'ומהו הנתון הזה?',ans:[{label:'',val:d.mode,unit:''}],why:'השכיח הוא הנתון, לא מספר הפעמים.'}],
  lines:[ftab(d),'השכיח: '+M(d.mode)+' (מופיע '+d.mx+' פעמים)'],rule:'השכיח = הנתון שמופיע הכי הרבה פעמים.',trick:'עונים בנתון עצמו, לא במספר הפעמים!',diag:({vals:[x]})=>x===d.mx&&d.mx!==d.mode?'זה מספר הפעמים. השכיח הוא <b>הנתון</b>.':null};}
function gRel(){const n=pick([20,25,50]),d=freqData(n),k=R(0,d.c.v.length-1),p=d.fr[k]*100/n;
 return {kind:'שכיחות יחסית',text:`בטבלה ${d.c.t} (${M(n)} נתונים). מה השכיחות היחסית של הנתון ${M(d.c.v[k])}? כתבו באחוזים.`,dia:()=>'',pre:ftab(d),ans:[{label:'',val:p,unit:'%'}],
  work:[{t:'כמה פעמים מופיע '+M(d.c.v[k])+'?',ans:[{label:'',val:d.fr[k],unit:''}],why:'קוראים מהטבלה.'},{t:M(d.fr[k]+' : '+n+' · 100 = ?'),ans:[{label:'',val:p,unit:''}],why:'שכיחות יחסית = מספר הפעמים : כל הנתונים.'}],
  lines:[M(d.fr[k]+' : '+n+' = '+D(d.fr[k]/n)),M(D(d.fr[k]/n)+' · 100 = '+p)+' ← '+M(p+'%')],rule:'שכיחות יחסית = מספר הפעמים : מספר כל הנתונים (ובאחוזים: · 100).',trick:'מחלקים במספר <b>כל</b> הנתונים, לא במספר העמודות.',
  diag:({vals:[x]})=>x===d.fr[k]?'זה מספר הפעמים. מחלקים בכל הנתונים.':null};}
function gModeT(){const d=freqData(R(14,22));
 return {kind:'השכיח מהטבלה',text:`בטבלה ${d.c.t}. מהו השכיח?`,ans:[{label:'השכיח',val:d.mode,unit:''}],
  lines:['המספר הכי גדול בשורה התחתונה: '+M(d.mx),'השכיח הוא הנתון מעליו: '+M(d.mode)],rule:'בטבלה: מוצאים את מספר הפעמים הכי גדול, ועונים בנתון שמעליו.',trick:'השכיח נמצא בשורה העליונה!',diag:({vals:[x]})=>x===d.mx?'זה מספר הפעמים. השכיח הוא הנתון מעליו.':null,pre:ftab(d)};}
function gRelRev(){const n=pick([20,40,60,80,200]),p=pick([5,10,15,20,25,30,35,40,45]),k=n*p/100;if(k%1||(n===20&&p===30))return gRelRev();
 return {kind:'משכיחות יחסית למספר',text:`בסקר השתתפו ${M(n)} ילדים. השכיחות היחסית של הילדים שבחרו בכדורעף היא ${M(p+'%')}. כמה ילדים בחרו בכדורעף?`,ans:[{label:'',val:k,unit:''}],
  work:[{t:M(n+' · '+p+' : 100 = ?'),ans:[{label:'',val:k,unit:''}],why:'שכיחות יחסית היא אחוז מכל הנתונים.'}],
  lines:[M(n+' · '+p+' : 100 = '+k)],rule:'מספר הפעמים = כל הנתונים · השכיחות היחסית.',trick:'זה כמו "אחוז מכמות".',diag:()=>null};}
function gMissMode(){for(let z=0;z<100;z++){const d=freqData(R(12,18)),k=d.c.v.indexOf(d.mode),others=d.fr.filter((x,i)=>i!==k),mo=Math.max(...others),miss=R(0,d.c.v.length-1);if(miss===k)continue;
  const fr2=d.fr.slice(),mxO=Math.max(...fr2.filter((x,i)=>i!==miss));const tgt=miss;const D2={c:d.c,fr:fr2};
  return {kind:'תא חסר בטבלה',text:`בטבלה ${d.c.t}. מספר אחד חסר. ידוע שהשכיח היחיד הוא ${M(d.c.v[tgt])}. מה המספר הכי קטן שיכול להיות בתא החסר?`,pre:ftab(D2,tgt),ans:[{label:'',val:mxO+1,unit:''}],
   work:[{t:'מה מספר הפעמים הכי גדול בשאר הטבלה?',ans:[{label:'',val:mxO,unit:''}],why:'השכיח חייב להופיע יותר מכולם.'},{t:'הכי קטן שגדול ממנו:',ans:[{label:'',val:mxO+1,unit:''}],why:'אם יהיה שווה, יהיו שני שכיחים.'}],
   lines:['בשאר הטבלה הכי הרבה: '+M(mxO),'השכיח היחיד צריך יותר: '+M(mxO+1)],rule:'שכיח יחיד מופיע יותר מכל נתון אחר.',trick:'שווה זה לא מספיק: צריך יותר.',diag:({vals:[x]})=>x===mxO?'אם הוא שווה, יהיו שני שכיחים.':null};}}

/* ===================== 6. חציון וממוצע ===================== */
const MCX=[{t:'דקות קריאה ביום',u:'דקות'},{t:'מספר הנקודות במשחק',u:'נקודות'},{t:'גובה שתילים בס״מ',u:'ס״מ'},{t:'מספר הצעדים (באלפים) ביום',u:''}];
function gMedOdd(){const n=pick([5,7,9]),c=pick(MCX),a=Array.from({length:n},()=>R(3,40)),s=a.slice().sort((x,y)=>x-y),m=s[(n-1)/2];
 return {kind:'חציון (אי־זוגי)',text:`${c.t}: ${M(a.join(', '))}. מהו החציון?`,ans:[{label:'החציון',val:m,unit:''}],
  work:[{t:'מסדרים מהקטן לגדול. מה הנתון הקטן ביותר?',ans:[{label:'',val:s[0],unit:''}],why:'חציון רק אחרי סידור!'},{t:'יש '+n+' נתונים. האמצעי הוא במקום:',ans:[{label:'',val:(n+1)/2,unit:''}],why:M('('+n+' + 1) : 2')},{t:'הנתון במקום הזה:',ans:[{label:'',val:m,unit:''}],why:'זה החציון.'}],
  lines:['מסודר: '+M(s.join(', ')),'החציון: '+M(m)],rule:'חציון = הנתון האמצעי אחרי סידור מהקטן לגדול.',trick:'קודם מסדרים! בלי סידור החציון שגוי.',diag:({vals:[x]})=>x===a[(n-1)/2]&&x!==m?'לקחתם את האמצעי בלי לסדר.':null};}
function gMedEven(){const n=pick([4,6,8]),c=pick(MCX);let a,s,m;do{a=Array.from({length:n},()=>R(2,30));s=a.slice().sort((x,y)=>x-y);m=(s[n/2-1]+s[n/2])/2;}while(s[n/2-1]===s[n/2]);
 return {kind:'חציון (זוגי)',text:`${c.t}: ${M(a.join(', '))}. מהו החציון?`,ans:[{label:'החציון',val:m,unit:''}],
  work:[{t:'מסדרים. שני הנתונים באמצע הם '+M(s[n/2-1])+' ו־… ?',ans:[{label:'',val:s[n/2],unit:''}],why:'מספר זוגי של נתונים ← שני אמצעיים.'},{t:M('('+s[n/2-1]+' + '+s[n/2]+') : 2 = ?'),ans:[{label:'',val:m,unit:''}],why:'הממוצע של שני האמצעיים.'}],
  lines:['מסודר: '+M(s.join(', ')),'החציון: '+M('('+s[n/2-1]+' + '+s[n/2]+') : 2 = '+m)],rule:'מספר זוגי של נתונים: החציון = הממוצע של שני הנתונים האמצעיים.',trick:'שני אמצעיים ← מחברים ומחלקים ב־2.',diag:()=>null};}
function meanData(n){for(let k=0;k<300;k++){const a=Array.from({length:n},()=>R(2,40)),s=a.reduce((x,y)=>x+y,0);if(s%n===0)return {a,s,m:s/n};}}
function gMean(){const n=pick([4,5,6]),c=pick(MCX),{a,s,m}=meanData(n);
 return {kind:'ממוצע',text:`${c.t}: ${M(a.join(', '))}. מהו הממוצע?`,ans:[{label:'הממוצע',val:m,unit:''}],
  work:[{t:'סכום הנתונים:',ans:[{label:'',val:s,unit:''}],why:'מחברים את כל הנתונים.'},{t:M(s+' : '+n+' = ?'),ans:[{label:'',val:m,unit:''}],why:'מחלקים במספר הנתונים.'}],
  lines:[M(a.join(' + ')+' = '+s),M(s+' : '+n+' = '+m)],rule:'ממוצע = סכום כל הנתונים : מספר הנתונים.',trick:'מחלקים במספר הנתונים (כמה יש), לא במספר אחר.',diag:({vals:[x]})=>null};}
function gMeanCh(){const n=pick([4,5,6]),{a,m}=meanData(n),t=R(0,2),v=t===0?m+R(3,9):t===1?Math.max(1,m-R(3,9)):m;const ok=['יגדל','יקטן','לא ישתנה'][t];
 return {kind:'מה קורה לממוצע?',text:`הנתונים: ${M(a.join(', '))} (הממוצע ${M(m)}). מוסיפים את הנתון ${M(v)}. מה יקרה לממוצע?`,...CH(['יגדל','יקטן','לא ישתנה'],ok),
  lines:[M(v)+(t===0?' גדול מהממוצע ← הממוצע יגדל':t===1?' קטן מהממוצע ← הממוצע יקטן':' שווה לממוצע ← הממוצע לא ישתנה'),'בדיקה: '+M('('+a.join(' + ')+' + '+v+') : '+(n+1)+' = '+(m*n+v)+' : '+(n+1)+' = '+D((m*n+v)/(n+1)))],rule:'נתון חדש גדול מהממוצע מעלה אותו, קטן מוריד, שווה לא משנה.',trick:'משווים את הנתון החדש לממוצע, לא לנתון הגדול.',diag:()=>'השוו את '+M(v)+' ל־'+M(m)+'.'};}
function gMeanT(){const st=R(0,2),tg=st+R(1,3);for(let z=0;z<3000;z++){const vals=[0,1,2,3,4].map(v=>v+st),fr=vals.map(()=>R(1,6)),n=fr.reduce((a,b)=>a+b,0),s=vals.reduce((a,v,i)=>a+v*fr[i],0);if(s%n||s/n!==tg)continue;const m=s/n;
  return {kind:'ממוצע מטבלה',text:`בטבלה מספר הספרים שכל ילד קרא בחופש. מהו הממוצע?`,pre:TB([['ספרים',...vals],['מספר הילדים',...fr]]),ans:[{label:'הממוצע',val:m,unit:''}],
   work:[{t:'כמה ילדים בסך הכול?',ans:[{label:'',val:n,unit:''}],why:'מחברים את השורה התחתונה.'},{t:'סכום כל הספרים: '+M(vals.map((v,i)=>v+'·'+fr[i]).join(' + ')),ans:[{label:'',val:s,unit:''}],why:'כל נתון כפול מספר הפעמים.'},{t:M(s+' : '+n+' = ?'),ans:[{label:'',val:m,unit:''}],why:'ממוצע.'}],
   lines:['ילדים: '+M(n),'ספרים: '+M(s),M(s+' : '+n+' = '+m)],rule:'ממוצע מטבלה: (נתון · מספר פעמים) לכל עמודה, מחברים, ומחלקים במספר כל הנתונים.',trick:'מחלקים במספר הילדים ('+n+'), לא ב־5 עמודות.',diag:({vals:[x]})=>x===s/5?'מחלקים במספר <b>כל</b> הילדים, לא במספר העמודות.':null};}return gMeanT();}
function gMeanMiss(){const n=pick([4,5]),{a,s,m}=meanData(n),k=a.slice(0,n-1);
 return {kind:'הנתון החסר',text:`הממוצע של ${M(n)} מספרים הוא ${M(m)}. ${n-1} מהם: ${M(k.join(', '))}. מהו המספר החסר?`,ans:[{label:'',val:a[n-1],unit:''}],
  work:[{t:'הסכום של כולם: '+M(m+' · '+n+' = ?'),ans:[{label:'',val:s,unit:''}],why:'ממוצע · מספר הנתונים = הסכום.'},{t:'הסכום של הידועים:',ans:[{label:'',val:s-a[n-1],unit:''}],why:M(k.join(' + '))},{t:M(s+' − '+(s-a[n-1])+' = ?'),ans:[{label:'',val:a[n-1],unit:''}],why:'מה שחסר לסכום.'}],
  lines:[M(m+' · '+n+' = '+s),M(k.join(' + ')+' = '+(s-a[n-1])),M(s+' − '+(s-a[n-1])+' = '+a[n-1])],rule:'סכום = ממוצע · מספר הנתונים.',trick:'הולכים הפוך: מהממוצע לסכום.',diag:()=>null};}
function gMedMean(){let v;do{v=[R(3,8)];for(let i=1;i<5;i++)v.push(v[i-1]+R(3,6));}while(v[4]>40);const cs=R(0,2);let w=v.slice(),ok,what;
 if(cs===0){const d=R(15,30);w[4]+=d;ok='הממוצע';what=`השחקן שקלע הכי הרבה קיבל עוד ${M(d)} נקודות.`;}else if(cs===1){w[0]=Math.max(0,w[0]-R(2,3));ok='הממוצע';what=`לשחקן שקלע הכי מעט הורידו ${M(v[0]-w[0])} נקודות.`;}else{w[2]+=1;ok='שניהם';what=`השחקן שבאמצע (${M(v[2])} נקודות) קיבל עוד נקודה אחת.`;}
 const mu=x=>D(x.reduce((a,b)=>a+b,0)/5);
 return {kind:'חציון או ממוצע?',text:`הנקודות של 5 שחקנים במשחק: ${M(v.join(', '))}. ${what} מה השתנה?`,...CH(['רק הממוצע','רק החציון','שניהם','אף אחד מהם'],ok==='הממוצע'?'רק הממוצע':ok),
  lines:['החציון: '+M(v[2])+' ← '+M(w.slice().sort((a,b)=>a-b)[2]),'הממוצע: '+M(mu(v))+' ← '+M(mu(w))],rule:'כל שינוי בנתון משנה את הסכום, ולכן את הממוצע. החציון משתנה רק אם האמצעי משתנה.',trick:'חציון = מקום באמצע. ממוצע = סכום.',diag:()=>null};}

/* ===================== 7. קריאת גרף ===================== */
const GCX=[{t:'הגרף מתאר כמה מים יש במיכל, לפי הזמן שהברז פתוח.',x:'זמן (דקות)',y:'מים (ליטרים)',xs:'דקות',ys:'ליטרים',r:[4,5,6,8,12],c:'מיכל',qY:x=>`כמה ליטרים יש במיכל אחרי ${M(x)} דקות?`,qX:y=>`אחרי כמה דקות יש במיכל ${M(y)} ליטרים?`,q1:'כמה ליטרים נכנסים למיכל בדקה אחת?'},
 {t:'הגרף מתאר את המרחק שנסעה מכונית, לפי הזמן.',x:'זמן (שעות)',y:'מרחק (ק״מ)',xs:'שעות',ys:'ק״מ',r:[60,70,80,90],c:'מכונית',qY:x=>`כמה ק״מ נסעה המכונית ב־${M(x)} שעות?`,qX:y=>`אחרי כמה שעות המכונית נסעה ${M(y)} ק״מ?`,q1:'כמה ק״מ נוסעת המכונית בשעה אחת?'},
 {t:'הגרף מתאר את המחיר של אגוזים, לפי המשקל.',x:'משקל (ק״ג)',y:'מחיר (₪)',xs:'ק״ג',ys:'₪',r:[30,40,45,60],c:'אגוזים',qY:x=>`כמה עולים ${M(x)} ק״ג אגוזים?`,qX:y=>`כמה ק״ג אגוזים עולים ${M(y)} ₪?`,q1:'כמה עולה ק״ג אחד של אגוזים?'}];
function grSvg(g,r,xm,o={}){const ym=r*xm+(o.f||0),L=50,B=230,Wd=320,Ht=200,X=x=>L+x*Wd/xm,Y=y=>B-y*Ht/ym;let s=`<svg viewBox="0 0 400 270" role="img" aria-label="גרף">`;
 for(let i=0;i<=xm;i++)s+=`<line x1="${f(X(i))}" y1="${B}" x2="${f(X(i))}" y2="${B-Ht}" stroke="#e5ddcb"/><text x="${f(X(i))}" y="${B+18}" text-anchor="middle" font-size="13" fill="${MUT}" direction="ltr">${i}</text>`;
 if(o.f){const lb=ym>150?40:20;for(let v=0;v<=ym;v+=10)s+=`<line x1="${L}" y1="${f(Y(v))}" x2="${L+Wd}" y2="${f(Y(v))}" stroke="#e5ddcb"/>`+(v%lb===0?`<text x="${L-6}" y="${f(Y(v)+4)}" text-anchor="end" font-size="13" fill="${MUT}" direction="ltr">${v}</text>`:'');}
 else for(let j=0;j<=xm;j++)s+=`<line x1="${L}" y1="${f(Y(j*r))}" x2="${L+Wd}" y2="${f(Y(j*r))}" stroke="#e5ddcb"/>`+(xm<=6||j%2===0?`<text x="${L-6}" y="${f(Y(j*r)+4)}" text-anchor="end" font-size="13" fill="${MUT}" direction="ltr">${j*r}</text>`:'');
 s+=`<line x1="${L}" y1="${B}" x2="${L+Wd}" y2="${B}" stroke="${INK}" stroke-width="2"/><line x1="${L}" y1="${B}" x2="${L}" y2="${B-Ht-8}" stroke="${INK}" stroke-width="2"/>`;
 s+=`<line x1="${X(0)}" y1="${f(Y(o.f||0))}" x2="${X(xm)}" y2="${f(Y(ym))}" stroke="${BL}" stroke-width="3.5"/>`;
 s+=`<text x="${L+Wd}" y="${B+36}" text-anchor="end" font-size="13" font-weight="700" fill="${INK}">ציר x: ${g.x}</text><text x="${L+4}" y="18" font-size="13" font-weight="700" fill="${INK}">ציר y: ${g.y}</text>`;
 if(o.pt){const [px,py]=o.pt;s+=`<line x1="${f(X(px))}" y1="${B}" x2="${f(X(px))}" y2="${f(Y(py))}" stroke="${OR}" stroke-dasharray="5 4" stroke-width="2"/><line x1="${L}" y1="${f(Y(py))}" x2="${f(X(px))}" y2="${f(Y(py))}" stroke="${OR}" stroke-dasharray="5 4" stroke-width="2"/><circle cx="${f(X(px))}" cy="${f(Y(py))}" r="5" fill="${OR}"/>`;}
 return s+`</svg>`;}
function gPick(){const g=pick(GCX),r=pick(g.r),xm=pick([5,6,8,10]);return {g,r,xm};}
function gAxisQ(){const {g,r,xm}=gPick(),ax=R(0,1);return {kind:'מה על הציר?',text:`${g.t} מה מייצגים המספרים שעל ציר ה־${M(ax?'y':'x')}?`,dia:()=>grSvg(g,r,xm),...CH([g.x.replace(/ \(.*\)/,'')+' ('+g.xs+')',g.y.replace(/ \(.*\)/,'')+' ('+g.ys+')'],ax?g.y.replace(/ \(.*\)/,'')+' ('+g.ys+')':g.x.replace(/ \(.*\)/,'')+' ('+g.xs+')'),
 lines:['ציר x: '+g.x,'ציר y: '+g.y],rule:'ציר x (אופקי): מה שבוחרים. ציר y (אנכי): הכמות שמתקבלת.',trick:'קוראים את השם שליד הציר.',diag:()=>null};}
function gRY(){const {g,r,xm}=gPick(),x=xm>6?2*R(1,xm/2-1):R(1,xm-1);return {kind:'מ־x ל־y',text:`${g.t} ${g.qY(x)}`,dia:h=>grSvg(g,r,xm,h?{pt:[x,r*x]}:{}),ans:[{label:'',val:r*x,unit:g.ys==='₪'?'₪':''}],
 work:[{t:'עולים מ־'+M('x = '+x)+' עד הקו, ופונים שמאלה לציר y. כמה?',ans:[{label:'',val:r*x,unit:''}],why:'קדימה: מ־x ל־y.'}],lines:['מ־'+M(x)+' על ציר x ← '+M(r*x)+' על ציר y'],rule:'מ־x ל־y: עולים עד הקו ופונים לציר y.',trick:'מסמנים באצבע: למעלה, ואז הצידה.',diag:({vals:[v]})=>v===x?'זה x. קוראים את y.':null};}
function gRX(){const {g,r,xm}=gPick(),x=xm>6?2*R(1,xm/2-1):R(1,xm-1);return {kind:'מ־y ל־x',text:`${g.t} ${g.qX(r*x)}`,dia:h=>grSvg(g,r,xm,h?{pt:[x,r*x]}:{}),ans:[{label:'',val:x,unit:''}],
 work:[{t:'מ־'+M(r*x)+' על ציר y הולכים ימינה עד הקו, ויורדים לציר x. כמה?',ans:[{label:'',val:x,unit:''}],why:'אחורה: מ־y ל־x.'}],lines:['מ־'+M(r*x)+' על ציר y ← '+M(x)+' על ציר x'],rule:'מ־y ל־x: הולכים מציר y עד הקו, ויורדים לציר x.',trick:'השאלה נותנת y? מתחילים מציר y.',diag:({vals:[v]})=>v===r*x?'זה y. מה ה־x שמתאים לו?':null};}
function gRate(){const {g,r,xm}=gPick(),x=xm>6?2*R(1,xm/2):R(2,xm);return {kind:'כמה ליחידה אחת?',text:`${g.t} לפי הנקודה ${M('('+x+', '+r*x+')')}: ${g.q1}`,dia:()=>grSvg(g,r,xm,{pt:[x,r*x]}),ans:[{label:'',val:r,unit:''}],
 work:[{t:M(r*x+' : '+x+' = ?'),ans:[{label:'',val:r,unit:''}],why:'מחלקים y ב־x.'}],lines:[M(r*x+' : '+x+' = '+r)],rule:'בקו ישר שיוצא מ־0: כמות ליחידה = y : x.',trick:'יחידה אחת = x שווה 1.',diag:()=>null};}
function gTable(){const {g,r,xm}=gPick(),x1=xm>6?2*R(1,xm/2-1):R(1,xm-1),big=xm+R(2,10),k=R(0,1);
 return {kind:'השלמת טבלה',text:`${g.t} ${k?g.qY(big):g.qX(r*big)} (זה מחוץ לגרף, לכן מחשבים.)`,dia:()=>grSvg(g,r,xm),pre:TB([[g.xs,x1,k?big:'?'],[g.ys,r*x1,k?'?':r*big]]),ans:[{label:'',val:k?r*big:big,unit:''}],
 work:[{t:'כמה '+g.ys+' ליחידה אחת? '+M(r*x1+' : '+x1),ans:[{label:'',val:r,unit:''}],why:'מהטבלה או מהגרף.'},{t:k?M(big+' · '+r+' = ?'):M(r*big+' : '+r+' = ?'),ans:[{label:'',val:k?r*big:big,unit:''}],why:k?'קדימה: כופלים.':'אחורה: מחלקים.'}],
 lines:['ליחידה: '+M(r),k?M(big+' · '+r+' = '+r*big):M(r*big+' : '+r+' = '+big)],rule:'כשהגרף קו ישר מ־0: y = (כמות ליחידה) · x.',trick:'x ידוע ← כופלים. y ידוע ← מחלקים.',diag:()=>null};}
function gFee(){const f0=pick([20,30,40,50]),r=pick([10,20,30]),x=R(2,3);const g={t:'',x:'זמן (שעות)',y:'תשלום (₪)',xs:'שעות',ys:'₪'};
 const ok=`לא, כי יש תשלום קבוע של ${f0} ₪`;
 return {kind:'תשלום קבוע',text:`הגרף מתאר תשלום על השכרת סירה לפי מספר השעות. נבו אומר: "על ${M(2*x)} שעות משלמים פי 2 ממה שמשלמים על ${M(x)} שעות". האם הוא צודק?`,dia:()=>grSvg(g,r,6,{f:f0}),...CH(['כן, פי 2 בדיוק',ok,'לא, משלמים יותר מפי 2'],ok),
  work:[{t:'כמה משלמים על 0 שעות?',ans:[{label:'',val:f0,unit:''}],why:'הקו מתחיל מעל 0.'},{t:'על '+M(x)+' שעות:',ans:[{label:'',val:f0+r*x,unit:''}],why:'קוראים מהגרף.'},{t:'על '+M(2*x)+' שעות:',ans:[{label:'',val:f0+2*r*x,unit:''}],why:'קוראים מהגרף.'}],
  lines:[M(x)+' שעות: '+M(f0+r*x)+' ₪',M(2*x)+' שעות: '+M(f0+2*r*x)+' ₪','זה לא פי 2, כי '+M(f0)+' ₪ משלמים פעם אחת בלבד.'],rule:'רק קו ישר שיוצא מ־0 מראה "פי 2 בזמן ← פי 2 בתשלום".',trick:'בודקים איפה הקו פוגש את ציר y.',diag:()=>null};}

/* ===================== 8. מעגל ועיגול ===================== */
const PI=3.14,RB=[10,20],DB=[50,60];
const CC=[{n:'שעון קיר עגול',g:'שלו',u:'ס״מ',s:'סמ״ר',d:[24,30,36]},{n:'פיצה עגולה',g:'שלה',u:'ס״מ',s:'סמ״ר',d:[28,32,36]},{n:'טרמפולינה עגולה',g:'שלה',u:'מטר',s:'מ״ר',d:[2,4]},{n:'בריכה עגולה',g:'שלה',u:'מטר',s:'מ״ר',d:[4,6,8]},{n:'שולחן עגול',g:'שלו',u:'ס״מ',s:'סמ״ר',d:[80,90,120]},{n:'ערוגה עגולה',g:'שלה',u:'מטר',s:'מ״ר',d:[2,4,6]}];
function cSvg(r,o={}){return `<svg viewBox="0 0 400 230" role="img" aria-label="מעגל"><circle cx="200" cy="115" r="90" fill="${o.fill?'#2f6fa833':'none'}" stroke="${BL}" stroke-width="4"/><circle cx="200" cy="115" r="4" fill="${INK}"/>`+
 (o.d?`<line x1="110" y1="115" x2="290" y2="115" stroke="${OR}" stroke-width="3"/><text x="200" y="105" text-anchor="middle" font-size="18" font-weight="700" fill="${OR}" stroke="#fffdf8" stroke-width="4" paint-order="stroke" direction="ltr">${o.d}</text>`:`<line x1="200" y1="115" x2="290" y2="115" stroke="${OR}" stroke-width="3"/><text x="245" y="105" text-anchor="middle" font-size="18" font-weight="700" fill="${OR}" stroke="#fffdf8" stroke-width="4" paint-order="stroke" direction="ltr">${r}</text>`)+`</svg>`;}
const rPk=()=>pickNot([2,3,4,5,6,7,8,9,11,12,15,25,30],RB);
function gRD(){const r=rPk(),k=R(0,1);return k?{kind:'רדיוס וקוטר',text:`הרדיוס של מעגל ${M(r)} ס״מ. מה הקוטר?`,dia:()=>cSvg(r),ans:[{label:'d =',lt:1,val:2*r,unit:'ס״מ'}],lines:[M('d = 2 · '+r+' = '+2*r)],rule:'קוטר = 2 רדיוסים.',trick:'הקוטר עובר דרך המרכז מצד לצד.',diag:({vals:[x]})=>x===r/2?'הקוטר גדול מהרדיוס, לא קטן.':null}
 :{kind:'רדיוס וקוטר',text:`הקוטר של מעגל ${M(2*r)} ס״מ. מה הרדיוס?`,dia:()=>cSvg(r,{d:2*r}),ans:[{label:'r =',lt:1,val:r,unit:'ס״מ'}],lines:[M('r = '+2*r+' : 2 = '+r)],rule:'רדיוס = חצי קוטר.',trick:'מהמרכז לשפה = רדיוס.',diag:({vals:[x]})=>x===4*r?'הרדיוס הוא <b>חצי</b> מהקוטר.':null};}
function gP(){const r=rPk(),P=r2(2*PI*r);return {kind:'היקף מעגל',text:`הרדיוס של מעגל ${M(r)} ס״מ. חשבו את היקף המעגל. (${M('π = 3.14')})`,dia:()=>cSvg(r),ans:[{label:'P =',lt:1,val:P,unit:'ס״מ',dec:1}],
 work:[{t:M('P = 2 · 3.14 · '+r+' = ?'),ans:[{label:'',val:P,unit:'',dec:1}],why:M('P = 2 · π · r')}],lines:[M('P = 2 · 3.14 · '+r+' = '+P)+' ס״מ'],rule:'היקף מעגל: '+M('P = 2 · π · r')+'. ההיקף הוא הגבול, כמו גדר מסביב.',trick:'היקף ← ס״מ. שטח ← סמ״ר.',diag:({vals:[x]})=>x===r2(PI*r*r)?'זה השטח. ההיקף הוא הגבול.':x===r2(PI*r)?'שכחתם לכפול ב־2.':null};}
function gS(){const r=rPk(),S=r2(PI*r*r);return {kind:'שטח עיגול',text:`הרדיוס של עיגול ${M(r)} ס״מ. חשבו את שטח העיגול. (${M('π = 3.14')})`,dia:()=>cSvg(r,{fill:1}),ans:[{label:'S =',lt:1,val:S,unit:'סמ״ר',dec:1}],
 work:[{t:M(r+'² = ?'),ans:[{label:'',val:r*r,unit:''}],why:M(r+' · '+r)},{t:M('S = 3.14 · '+r*r+' = ?'),ans:[{label:'',val:S,unit:'',dec:1}],why:M('S = π · r²')}],
 lines:[M(r+'² = '+r+' · '+r+' = '+r*r),M('S = 3.14 · '+r*r+' = '+S)+' סמ״ר'],rule:'שטח עיגול: '+M('S = π · r²')+'. השטח הוא מה שבפנים.',trick:M('r²')+' זה '+M('r · r')+', לא '+M('r · 2')+'!',diag:({vals:[x]})=>x===r2(PI*r*2)?M('r²')+' זה '+M('r · r')+'.':null};}
function gPD(){const c=pick(CC),d=pick(c.d),P=r2(PI*d);return {kind:'מהקוטר להיקף',text:`ל${c.n} קוטר של ${M(d)} ${c.u}. מה ההיקף ${c.g}? (${M('π = 3.14')})`,dia:()=>cSvg(d/2,{d}),ans:[{label:'',val:P,unit:c.u,dec:1}],
 work:[{t:'הרדיוס: '+M(d+' : 2 = ?'),ans:[{label:'',val:d/2,unit:''}],why:'רדיוס = חצי קוטר.'},{t:M('2 · 3.14 · '+(d/2)+' = ?'),ans:[{label:'',val:P,unit:'',dec:1}],why:'או בקיצור: '+M('3.14 · d')}],
 lines:[M('r = '+d+' : 2 = '+d/2),M('P = 2 · 3.14 · '+d/2+' = '+P)+' '+c.u],rule:'נתון קוטר? קודם רדיוס (או ישר: '+M('P = π · d')+').',trick:'להציב את הקוטר במקום הרדיוס.',diag:({vals:[x]})=>x===r2(2*PI*d)?'הצבתם את הקוטר במקום הרדיוס.':null};}
function gSD(){const c=pick(CC),d=pick(c.d),S=r2(PI*(d/2)**2);return {kind:'מהקוטר לשטח',text:`ל${c.n} קוטר של ${M(d)} ${c.u}. מה השטח ${c.g}? (${M('π = 3.14')})`,dia:()=>cSvg(d/2,{d,fill:1}),ans:[{label:'',val:S,unit:c.s,dec:1}],
 work:[{t:'הרדיוס: '+M(d+' : 2 = ?'),ans:[{label:'',val:d/2,unit:''}],why:'רדיוס = חצי קוטר.'},{t:M('3.14 · '+(d/2)+'² = ?'),ans:[{label:'',val:S,unit:'',dec:1}],why:M('S = π · r²')}],
 lines:[M('r = '+d/2),M('S = 3.14 · '+d/2+'² = 3.14 · '+(d/2)**2+' = '+S)+' '+c.s],rule:'בשטח חייבים רדיוס. נתון קוטר ← קודם מחלקים ב־2.',trick:'הקוטר בריבוע נותן שטח פי 4 גדול מדי!',diag:({vals:[x]})=>x===r2(PI*d*d)?'הצבתם את הקוטר. קודם מחלקים ב־2.':null};}
function gRP(){const r=rPk(),P=r2(2*PI*r);return {kind:'מההיקף לרדיוס',text:`ההיקף של מעגל הוא ${M(P)} ס״מ. מה הרדיוס? (${M('π = 3.14')})`,ans:[{label:'r =',lt:1,val:r,unit:'ס״מ'}],
 work:[{t:M('2 · 3.14 = ?'),ans:[{label:'',val:6.28,unit:'',dec:1}],why:M('P = 6.28 · r')},{t:M('r = '+P+' : 6.28 = ?'),ans:[{label:'',val:r,unit:''}],why:'הולכים הפוך: מחלקים.'}],
 lines:[M(P+' = 6.28 · r'),M('r = '+P+' : 6.28 = '+r)],rule:'מההיקף לרדיוס: מחלקים ב־'+M('2 · π = 6.28')+'.',trick:'הפוך מכפל הוא חילוק.',diag:({vals:[x]})=>x===2*r?'זה הקוטר. הרדיוס חצי ממנו.':null};}
function gDouble(){const k=pick([2,3]),w=R(0,1);const ok=w?'פי '+k*k:'פי '+k;
 return {kind:'פי כמה?',text:`הרדיוס ${w?'של עיגול':'של מעגל'} גדל פי ${M(k)}. פי כמה גדל ${w?'שטח העיגול':'היקף המעגל'}?`,...CH(['פי '+k,'פי '+k*k,'פי '+(k===2?8:2*k),'לא משתנה'],ok),
  work:[{t:'נבדוק: רדיוס 1 ורדיוס '+k+'. '+(w?'השטח (בלי π): '+M('1² = 1')+', '+M(k+'² = ?'):'ההיקף (בלי 2π): 1 ו־?'),ans:[{label:'',val:w?k*k:k,unit:''}],why:'בודקים בדוגמה.'}],
  lines:[w?'שטח: '+M('π · ('+k+'r)² = '+k*k+' · π · r²'):'היקף: '+M('2 · π · ('+k+'r) = '+k+' · 2 · π · r'),ok],rule:'ההיקף גדל כמו הרדיוס. השטח גדל כמו הרדיוס בריבוע.',trick:'בודקים עם מספרים קטנים: רדיוס 1 ורדיוס '+k+'.',diag:()=>null};}

/* ===================== שלבים לפי רמות החשיבה ===================== */
const LEVELS=[
 {n:1,t:'ידע וזיהוי',d:'אחוזים, צמד זוויות, יחס, אורך קטע, שכיח, ציר, רדיוס',ladder:[{g:gPctRest,n:2,h:2},{g:gFracOf,n:2,h:2},{g:gEq1,n:2,h:2},{g:gParName,n:3,h:2},{g:gRatioRead,n:2,h:2},{g:gSeg,n:2,h:2},{g:gCount,n:2,h:2},{g:gMode,n:2,h:2},{g:gMedOdd,n:1,h:2},{g:gAxisQ,n:2,h:2},{g:gRD,n:2,h:2}]},
 {n:2,t:'חשיבה אלגוריתמית',d:'חישובים כמו במבחן',ladder:[{g:gPctOf,n:2,h:1},{g:gDisc,n:2,h:1},{g:gEqColl,n:2,h:1},{g:gEqDist,n:2,h:1},{g:gParFind,n:2,h:1},{g:gRatioTotal,n:2,h:1},{g:gRatioOne,n:1,h:1},{g:gPyth,n:1,h:1},{g:gArea,n:1,h:1},{g:gRel,n:1,h:1},{g:gModeT,n:1,h:1},{g:gMedEven,n:1,h:1},{g:gMean,n:1,h:1},{g:gRY,n:1,h:1},{g:gRX,n:1,h:1},{g:gP,n:1,h:1},{g:gS,n:1,h:1}]},
 {n:3,t:'חשיבה תהליכית ותובנה',d:'שני שלבים, הפוך, הסבר',ladder:[{g:gPctWhich,n:1,h:1},{g:gFracWhole,n:1,h:1},{g:gPctWhole,n:2,h:1},{g:gEqMinus,n:2,h:1},{g:gEqWho,n:1,h:1},{g:gEqErr,n:1,h:1},{g:gParTwo,n:2,h:1},{g:gParReason,n:1,h:1},{g:gRatioDiff,n:1,h:1},{g:gRatioFrac,n:1,h:1},{g:gLeg,n:1,h:1},{g:gGridTri,n:1,h:1},{g:gRelRev,n:1,h:1},{g:gMeanCh,n:1,h:1},{g:gMeanT,n:1,h:1},{g:gRate,n:1,h:1},{g:gTable,n:1,h:1},{g:gPD,n:1,h:1},{g:gSD,n:1,h:1},{g:gAreaRev,n:1,h:1}]},
 {n:4,t:'חשיבה מעמיקה',d:'שאלות קשות יותר מהמבחן: "נכון תמיד?", הפוך, הנמקה',ladder:[{g:gPctTwice,n:2,h:1},{g:gPctSwap,n:1,h:1},{g:gFracRest,n:1,h:1},{g:gEqWord,n:2,h:1},{g:gEqHowMany,n:2,h:1},{g:gParIs,n:2,h:1},{g:gParAlg,n:1,h:1},{g:gRatioCan,n:1,h:1},{g:gRatioAdd,n:1,h:1},{g:gIsRight,n:3,h:1},{g:gMissMode,n:1,h:1},{g:gMeanMiss,n:1,h:1},{g:gMedMean,n:1,h:1},{g:gFee,n:1,h:1},{g:gRP,n:1,h:1},{g:gDouble,n:1,h:1}]}];
const TEST=[[gPctRest,gFracOf,gParName,gRatioRead,gSeg,gMode,gAxisQ,gRD],[gDisc,gEqColl,gEqDist,gParFind,gRatioTotal,gPyth,gArea,gRel,gMean,gMedEven,gRY,gP,gS],[gPctWhole,gFracWhole,gEqMinus,gParTwo,gRatioDiff,gLeg,gGridTri,gMeanCh,gRX,gTable,gPD],[gPctTwice,gFracRest,gEqHowMany,gParIs,gParAlg,gRatioCan,gIsRight,gMissMode,gMeanMiss,gFee,gRP,gDouble]];
const WARM=[gPctRest,gEq1,gParName,gRatioRead,gSeg,gMode,gAxisQ,gRD];

/* ===================== כרטיסי הסבר ===================== */
function pctSvg(){let s=`<svg viewBox="0 0 400 230" role="img" aria-label="100 משבצות">`;for(let i=0;i<10;i++)for(let j=0;j<10;j++)s+=`<rect class="rv" style="--d:${(.1+(i*10+j)*.012).toFixed(2)}s" x="${100+j*20}" y="${15+i*20}" width="18" height="18" rx="3" fill="${i*10+j<25?OR:'#e5ddcb'}"/>`;return s+`<text x="200" y="228" text-anchor="middle" font-size="16" font-weight="700" fill="${OR}" direction="ltr">25 / 100 = 25%</text></svg>`;}
function eqSvg(){return `<svg viewBox="0 0 400 200" role="img" aria-label="מאזניים"><line x1="200" y1="40" x2="200" y2="180" stroke="${INK}" stroke-width="4"/><line x1="60" y1="70" x2="340" y2="70" stroke="${INK}" stroke-width="4"/><path d="M60 70 L30 130 L90 130 Z M340 70 L310 130 L370 130 Z" fill="none" stroke="${MUT}" stroke-width="2"/><text x="60" y="160" text-anchor="middle" font-size="22" font-weight="700" fill="${BL}" direction="ltr">3x + 4</text><text x="340" y="160" text-anchor="middle" font-size="22" font-weight="700" fill="${GR}" direction="ltr">19</text><text x="200" y="28" text-anchor="middle" font-size="16" fill="${OR}" direction="rtl">אותה פעולה בשני הצדדים</text></svg>`;}
function ratioSvg(){let s=`<svg viewBox="0 0 400 200" role="img" aria-label="מודל חלקים">`;for(let i=0;i<4;i++)s+=`<rect class="rv" style="--d:${.2+i*.3}s" x="${70+i*50}" y="50" width="46" height="40" rx="6" fill="${BL}" fill-opacity=".75"/>`;for(let i=0;i<3;i++)s+=`<rect class="rv" style="--d:${1.4+i*.3}s" x="${70+i*50}" y="110" width="46" height="40" rx="6" fill="${OR}" fill-opacity=".75"/>`;
 return s+`<text x="300" y="78" font-size="18" fill="${BL}" font-weight="700">4 חלקים</text><text x="250" y="138" font-size="18" fill="${OR}" font-weight="700">3 חלקים</text><text x="200" y="185" text-anchor="middle" font-size="17" fill="${INK}" direction="rtl">ביחד 7 חלקים שווים</text></svg>`;}
function circSvg(){return `<svg viewBox="0 0 400 220" role="img" aria-label="מעגל ועיגול"><circle cx="200" cy="110" r="85" fill="${BL}" fill-opacity=".18" stroke="${OR}" stroke-width="6"/><line x1="200" y1="110" x2="285" y2="110" stroke="${INK}" stroke-width="3"/><text x="242" y="100" font-size="18" font-weight="700" fill="${INK}">r</text><text x="200" y="140" text-anchor="middle" font-size="16" font-weight="700" fill="${BL}">שטח: בפנים</text><text x="200" y="215" text-anchor="middle" font-size="16" font-weight="700" fill="${OR}">היקף: הגבול</text></svg>`;}
function rcSvg(n){if(n===0)return pctSvg();if(n===1)return eqSvg();if(n===2)return parSvg(60,[[0,0,'60°',BL],[1,0,'60°',BL],[1,1,'120°',OR]]);if(n===3)return ratioSvg();
 if(n===4)return gridSvg([['A',1,1],['B',1,4],['C',5,1]],[[0,1],[0,2],[1,2,OR]],{right:0});if(n===5)return `<div>${TB([['שערים',0,1,2,3],['מספר הפעמים',2,5,1,2]])}</div>`;
 if(n===6)return `<div style="font-size:22px;text-align:center;direction:ltr">${M('3, 5, <b style="color:'+OR+'">7</b>, 8, 12')}</div>`;if(n===7)return grSvg(GCX[0],5,6,{pt:[4,20]});return circSvg();}
const TITLES=['אחוזים וחלק מכמות','משוואות','זוויות בין ישרים מקבילים','יחס','מערכת צירים, פיתגורס ושטח','טבלת שכיחויות, שכיח ושכיחות יחסית','חציון וממוצע','קריאת גרף','מעגל ועיגול'];
const SAYS=[[`מילת המפתח <b>"מ־"</b> או <b>"מתוך"</b>: אחריה בא <b style="color:${OR}">השלם</b> (100%).`,'ממלאים טבלה ושואלים: <b>מה חסר?</b> חסר החלק: שלם : 100, ואז · האחוז. חסר השלם: חלק : האחוז, ואז · 100.'],[`אותה פעולה <b>בשני הצדדים</b>.`,'פילוג: כופלים כל איבר בסוגריים.'],[`מתאימות, מתחלפות, קודקודיות: <b>שוות</b>.`,`צמודות: ביחד <b style="color:${OR}">180°</b>.`],[`מחברים את מספרי היחס = כל החלקים.`,'השלם : כל החלקים = חלק אחד.'],[`ניצבים: סופרים משבצות.`,M('a² + b² = c²')+' · שטח: ניצב · ניצב : 2'],[`השכיח = <b>הנתון</b> הכי נפוץ.`,'שכיחות יחסית = מספר הפעמים : כל הנתונים.'],[`חציון: קודם <b>מסדרים</b>, לוקחים את האמצעי (בזוגי: ממוצע של שני האמצעיים).`,'ממוצע: הסכום : מספר הנתונים.'],[`ציר x: מה שבוחרים. ציר y: מה שיוצא.`,'קדימה מ־x ל־y, אחורה מ־y ל־x.'],[`היקף: ${M('2 · π · r')} (הגבול).`,`שטח: ${M('π · r²')} (בפנים).`]];
const WHATS=['קודם מוצאים את השלם (אחרי "מ־"), ואז שואלים: מה חסר בטבלה?','מה שעושים בצד אחד, עושים גם בשני.','בין ישרים מקבילים: חדה = חדה, קהה = קהה, חדה + קהה = 180°.','מחלקים בסכום מספרי היחס.','לא לשכוח שורש, ולא לשכוח : 2.','השכיח הוא הנתון, לא מספר הפעמים.','חציון רק אחרי סידור.','מוצאים את הנקודה על הקו.','נתון קוטר? קודם מחלקים ב־2.'];
const RECAP=TITLES.map((h,n)=>({h,svg:()=>rcSvg(n),says:SAYS[n],what:WHATS[n],d:2.4}));
RECAP[0].chk=[gPctOf,gFracOf,gDisc];RECAP[1].chk=[gEq1,gEqDist];RECAP[2].chk=[gParFind];RECAP[3].chk=[gRatioTotal];RECAP[4].chk=[gPyth,gSeg];RECAP[5].chk=[gMode,gRel];RECAP[6].chk=[gMean,gMedOdd];RECAP[7].chk=[gRY,gRX];RECAP[8].chk=[gP,gS];

const QUICK=[
['מחיר '+M(200)+' ₪, הנחה של '+M('25%')+'. מה המחיר?',M('200 : 100 · 25 = 50')+' ← '+M('200 − 50 = 150')+' ₪',0],[M('30')+' הם '+M('15%')+'. מה השלם?',M('30 : 15 = 2')+' ← '+M('2 · 100 = 200'),0],
['פתרו: '+M('4(x − 2) = 2x + 6'),M('4x − 8 = 2x + 6 → x = 7'),1],['מה הטעות? '+M('3(x + 4) = 3x + 4'),'צריך '+M('3x + 12')+': פילוג לכל איבר',1],
['שני ישרים מקבילים וישר חותך. זווית '+M('65°')+'. הזווית המתאימה לה?',M('65°')+': מתאימות שוות',2],['זווית '+M('65°')+'. הזווית הצמודה לה?',M('180° − 65° = 115°'),2],
['יחס '+M('2 : 7')+', ביחד '+M(54)+'. כמה מכל סוג?',M('54 : 9 = 6')+' ← 12 ו־42',3],['יחס '+M('4 : 3')+'. אפשר שיהיו בדיוק 50?','לא: 50 לא מתחלק ב־7',3],
['ניצבים '+M('9')+' ו־'+M('12')+'. היתר?',M('81 + 144 = 225 → 15'),4],['ניצבים '+M(5)+' ו־'+M(12)+'. השטח?',M('5 · 12 : 2 = 30'),4],
['הנתון 3 מופיע 7 פעמים, והנתון 5 מופיע 4 פעמים. מה השכיח?',M('3')+' (ולא 7!)',5],['הנתון מופיע 6 פעמים מתוך 24. השכיחות היחסית?',M('6 : 24 = 0.25 = 25%'),5],
['חציון של '+M('9, 2, 7, 4, 6')+'?','מסדרים: '+M('2, 4, 6, 7, 9')+' ← '+M(6),6],['הממוצע 12. מוסיפים נתון 5. מה קורה לממוצע?','קטן: 5 קטן מ־12',6],
['גרף ישר מ־0: אחרי 3 שעות 210 ק״מ. ואחרי 5 שעות?',M('70 · 5 = 350')+' ק״מ',7],
['רדיוס '+M(7)+'. היקף?',M('2 · 3.14 · 7 = 43.96'),8],['קוטר '+M(8)+'. שטח?',M('r = 4 → 3.14 · 16 = 50.24'),8],['הרדיוס גדל פי 2. השטח?','גדל פי 4',8]];

const TOPICS=[
 {t:'אחוזים וחלק מכמות',d:'אחוז מכמות · שבר מכמות · הנחה · מוצאים את השלם',rc:0,g:[[gPctRest,2,0],[gFracOf,3,0],[gPctOf,4,1],[gDisc,3,1],[gPctWhich,2,2],[gPctWhole,2,2],[gFracWhole,3,2],[gPctTwice,2,3],[gFracRest,2,3],[gPctSwap,1,3]]},
 {t:'משוואות',d:'כינוס · פילוג · מינוס לפני סוגריים',rc:1,g:[[gEq1,3,0],[gEqColl,4,1],[gEqDist,4,1],[gEqMinus,3,2],[gEqErr,2,2],[gEqWord,2,3],[gEqHowMany,2,3]]},
 {t:'זוויות בין ישרים מקבילים',d:'טענה ונימוק · שני שלבים',rc:2,g:[[gParName,4,0],[gParFind,6,1],[gParTwo,3,2],[gParReason,3,2],[gParIs,2,3],[gParAlg,2,3]]},
 {t:'יחס',d:'סך הכול · הפרש · אפשרי או לא',rc:3,g:[[gRatioRead,3,0],[gRatioTotal,5,1],[gRatioOne,3,1],[gRatioDiff,3,2],[gRatioFrac,2,2],[gRatioCan,2,3],[gRatioAdd,2,3]]},
 {t:'מערכת צירים, פיתגורס ושטח',d:'אורך צלע · יתר · ניצב · שטח',rc:4,g:[[gSeg,3,0],[gPyth,4,1],[gArea,3,1],[gLeg,3,2],[gGridTri,3,2],[gIsRight,2,3],[gAreaRev,2,3]]},
 {t:'סטטיסטיקה',d:'שכיח · שכיחות יחסית · חציון · ממוצע',rc:5,g:[[gMode,3,0],[gRel,3,1],[gMedOdd,2,1],[gMedEven,2,1],[gMean,3,1],[gMeanCh,2,2],[gMeanT,2,2],[gMeanMiss,2,3],[gMissMode,1,3]]},
 {t:'קריאת גרף',d:'קדימה ואחורה · טבלה · תשלום קבוע',rc:7,g:[[gAxisQ,2,0],[gRY,5,1],[gRX,5,1],[gRate,2,2],[gTable,3,2],[gFee,2,3]]},
 {t:'מעגל ועיגול',d:'היקף · שטח · מהקוטר',rc:8,g:[[gRD,3,0],[gP,4,1],[gS,4,1],[gPD,3,2],[gSD,2,2],[gRP,2,3],[gDouble,2,3]]}];

/* טבלאות בתוך השאלה: מצרפים את q.pre לטקסט */
const WR=new Map();const wrapG=g=>{if(!WR.has(g))WR.set(g,()=>{const q=g();if(q&&q.pre){q.text+=q.pre;delete q.pre;}return q;});return WR.get(g);};
LEVELS.forEach(l=>l.ladder.forEach(e=>e.g=wrapG(e.g)));TEST.forEach((a,i)=>TEST[i]=a.map(wrapG));WARM.forEach((g,i)=>WARM[i]=wrapG(g));TOPICS.forEach(t=>t.g.forEach(e=>e[0]=wrapG(e[0])));RECAP.forEach(c=>{if(c.chk)c.chk=c.chk.map(wrapG);});
