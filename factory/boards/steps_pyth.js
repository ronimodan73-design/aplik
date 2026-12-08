/* ---- פיתגורס ---- */
const PA="#F7A8C8", PB="var(--good)", PC="var(--opt)";
function tri(o,lab){ // משולש ישר זווית קטן לשאלה. o={x,y,w,h}
  const C=[o.x,o.y], A=[o.x,o.y-o.h], B=[o.x+o.w,o.y];
  el("line",{x1:C[0],y1:C[1],x2:A[0],y2:A[1],stroke:PB,"stroke-width":5}); el("line",{x1:C[0],y1:C[1],x2:B[0],y2:B[1],stroke:PA,"stroke-width":5});
  el("line",{x1:A[0],y1:A[1],x2:B[0],y2:B[1],stroke:PC,"stroke-width":5}); el("rect",{x:C[0],y:C[1]-16,width:16,height:16,fill:"none",stroke:INK,"stroke-width":2});
  tx(C[0]-12,(C[1]+A[1])/2+8,lab[0],{"text-anchor":"end","font-size":24,"font-weight":700,fill:PB,direction:"ltr"});
  tx((C[0]+B[0])/2,C[1]+30,lab[1],{"text-anchor":"middle","font-size":24,"font-weight":700,fill:PA,direction:"ltr"});
  tx((A[0]+B[0])/2+18,(A[1]+B[1])/2-8,lab[2],{"text-anchor":"start","font-size":24,"font-weight":700,fill:PC,direction:"ltr"}); }
function mine(t,t0,wrong,why){ if(t<t0) return; const o=pop(t,t0);
  el("rect",{x:60,y:372,width:560,height:96,rx:14,fill:"rgba(217,59,48,.05)",stroke:"var(--bad)","stroke-width":2,"stroke-dasharray":"10 6",opacity:o});
  HR(600,404,"⚠ המוקש:",{"font-size":22,"font-weight":700,fill:"var(--bad)",opacity:o});
  const w=M(330,404,[[wrong,"var(--bad)"]],24,{opacity:o}); if(t>t0+.8){ const b=w.getBBox(); el("line",{x1:b.x,y1:b.y+b.height/2,x2:b.x+b.width*E(t,t0+.8,t0+1.4),y2:b.y+b.height/2,stroke:"var(--bad)","stroke-width":3}); }
  HC(340,448,why,{"font-size":21,opacity:pop(t,t0+1)}); }

const STEPS = [
{g:"למה צריך?", nm:"הסולם", title:"מאיפה זה בא? סולם על קיר", key:"הקיר, הרצפה והסולם יוצרים משולש ישר זווית.", dur:11,
 cap:[[0,"מכבי האש צריכים להגיע לחלון בגובה מסוים. <b>כמה ארוך צריך להיות הסולם?</b>"],[4,"הקיר עומד ישר על הרצפה: <b>זווית ישרה</b>."],[7.5,"הקיר, הרצפה והסולם הם <b>משולש ישר זווית</b>. פיתגורס יודע לחשב את הסולם."]],
 note:"",
 draw(t){ const o=pop(t,.2); el("rect",{x:520,y:70,width:60,height:380,fill:"var(--soft)",stroke:INK,"stroke-width":3,opacity:o});
   el("rect",{x:532,y:120,width:36,height:46,fill:"#FFD86B",opacity:o}); el("line",{x1:150,y1:450,x2:820,y2:450,stroke:INK,"stroke-width":4,opacity:o});
   const u=E(t,1.5,3.5); el("line",{x1:300,y1:450,x2:lerp(300,520,u),y2:lerp(450,150,u),stroke:PC,"stroke-width":10,"stroke-linecap":"round"});
   if(t>4){ el("rect",{x:496,y:426,width:24,height:24,fill:"none",stroke:"var(--bad)","stroke-width":3,opacity:pop(t,4)}); }
   if(t>7.5){ el("polygon",{points:"300,450 520,450 520,150",fill:PC,"fill-opacity":.18,opacity:pop(t,7.5)}); HC(790,250,"משולש ישר זווית!",{"font-size":32,"font-weight":700,fill:PC,opacity:pop(t,7.5)}); } }},

{g:"החוק", nm:"הריבועים זזים", title:"משפט פיתגורס: הריבועים הקטנים ממלאים את הגדול", key:"3² + 4² = 5²   כלומר  9 + 16 = 25", dur:18,
 cap:[[0,"משולש עם ניצבים <b>3</b> ו־<b>4</b>. על כל צלע בונים ריבוע."],[4,"עכשיו מעבירים כל משבצת מהריבוע <b>הוורוד</b> ומה<b>ירוק</b> לריבוע <b>הכחול</b>..."],[12.5,"<b>25 משבצות בדיוק!</b> 9 + 16 = 25, כלומר <b>a² + b² = c²</b>."]],
 note:"זו הסיבה שהמשפט נכון: השטחים של שני הריבועים הקטנים ביחד שווים לשטח הריבוע על היתר.",
 draw(t){ const u=34, C=[250,330], A=[250,330-4*u], B=[250+3*u,330], e1=[.6,.8], e2=[.8,-.6];
   const sq=(pts,col,n)=>{ el("polygon",{points:pts.map(p=>p.join(",")).join(" "),fill:"none",stroke:col,"stroke-width":3}); };
   sq([C,B,[B[0],B[1]+3*u],[C[0],C[1]+3*u]],PA); sq([C,A,[A[0]-4*u,A[1]],[C[0]-4*u,C[1]]],PB);
   sq([A,B,[B[0]+e2[0]*5*u,B[1]+e2[1]*5*u],[A[0]+e2[0]*5*u,A[1]+e2[1]*5*u]],PC);
   el("polygon",{points:`${C} ${A} ${B}`,fill:"none",stroke:INK,"stroke-width":5});
   const src=[]; for(let r=0;r<3;r++) for(let c=0;c<3;c++) src.push([C[0]+(c+.5)*u,C[1]+(r+.5)*u,PA]);
   for(let r=0;r<4;r++) for(let c=0;c<4;c++) src.push([C[0]-4*u+(c+.5)*u,A[1]+(r+.5)*u,PB]);
   let done=0; src.forEach(([x,y,col],n)=>{ const i=n%5, j=Math.floor(n/5), tx_=A[0]+e1[0]*(i+.5)*u+e2[0]*(j+.5)*u, ty_=A[1]+e1[1]*(i+.5)*u+e2[1]*(j+.5)*u;
     const st=4+n*.3, f=E(t,st,st+.5); if(f>=1) done++;
     const X=lerp(x,tx_,f), Y=lerp(y,ty_,f)-Math.sin(Math.PI*f)*50;
     el("rect",{x:X-u/2+3,y:Y-u/2+3,width:u-6,height:u-6,rx:4,fill:col,opacity:pop(t,.5),transform:`rotate(${53.13*f} ${X} ${Y})`}); });
   el("rect",{x:590,y:90,width:330,height:34,rx:17,fill:"var(--soft)"}); el("rect",{x:590,y:90,width:330*done/25,height:34,rx:17,fill:PC});
   M(755,116,[[`${done} / 25`,INK]],24);
   HC(755,180,"כוסה מתוך הריבוע הכחול",{"font-size":20,fill:MU});
   M(755,260,[["3²",PA],[" + ",INK],["4²",PB],[" = ",INK],["5²",PC]],46,{opacity:pop(t,1)});
   if(t>=12.5){ M(755,330,[["9",PA],[" + ",INK],["16",PB],[" = ",INK],["25",PC]],46,{opacity:pop(t,12.5)});
     el("rect",{x:600,y:370,width:310,height:70,rx:14,fill:"none",stroke:OK,"stroke-width":3,opacity:pop(t,13.5)}); M(755,418,[["a² + b² = c²",OK]],40,{opacity:pop(t,13.5)}); } }},

{g:"החוק", nm:"מי היתר?", title:"לפני כל חישוב: מוצאים את היתר", key:"היתר = הצלע מול הזווית הישרה. הוא תמיד הצלע הארוכה ביותר.", dur:12,
 cap:[[0,"<b>היתר</b> הוא הצלע שמול הזווית הישרה."],[3.5,"הוא תמיד <b>הצלע הארוכה ביותר</b> במשולש."],[7,"<em>זהירות:</em> המשולש יכול להיות מסובב. מחפשים את הזווית הישרה, לא את הצלע ש\"למטה\"."]],
 note:"זה המוקש הכי נפוץ בפיתגורס: להציב את היתר במקום ניצב.",
 draw(t){ tri({x:160,y:400,w:220,h:260},["a","b","c = יתר"]);
   if(t>=7){ const g=el("g",{opacity:pop(t,7),transform:"rotate(-35 700 300)"});
     const C=[620,380],A=[620,200],B=[820,380];
     el("line",{x1:C[0],y1:C[1],x2:A[0],y2:A[1],stroke:PB,"stroke-width":5},g); el("line",{x1:C[0],y1:C[1],x2:B[0],y2:B[1],stroke:PA,"stroke-width":5},g);
     el("line",{x1:A[0],y1:A[1],x2:B[0],y2:B[1],stroke:PC,"stroke-width":7},g); el("rect",{x:C[0],y:C[1]-16,width:16,height:16,fill:"none",stroke:"var(--bad)","stroke-width":3},g);
     HC(700,460,"גם כאן: היתר מול הזווית הישרה",{"font-size":22,"font-weight":700,fill:PC}); } }},

{g:"שאלות", nm:"★ קלה", title:"★ קלה: הניצבים 6 ו־8. מה אורך היתר?", key:"c² = 6² + 8² = 100  ←  c = 10", dur:17,
 cap:[[0,"ידועים <b>שני הניצבים</b>: 6 ו־8. מחפשים את <b>היתר</b>."],[2.5,"מציבים: <b>c² = 6² + 8²</b>."],[5.5,"36 + 64 = <b>100</b>."],[8.5,"איזה מספר בריבוע נותן 100? <b>c = 10</b>."],[11.5,"<em>המוקש:</em> לחבר את הצלעות בלי ריבוע: 6 + 8 = 14. פיתגורס מחבר <b>ריבועים</b>!"]],
 note:"בדיקת שפיות: היתר (10) ארוך מכל ניצב, אבל קצר מסכום הניצבים (14).",
 draw(t){ solve(t,[{L:[["c²",PC]],R:[["6²",PB],[" + ",INK],["8²",PA]],t:2.5,ex:["מציבים בנוסחה:","c² = a² + b²"],why:["מחפשים יתר:","מחברים ריבועים."]},
                   {L:[["c²",PC]],R:[["36 + 64",INK]],t:5,ex:["מחשבים ריבועים:","6 · 6 = 36","8 · 8 = 64"],why:["חזקה = כפל","המספר בעצמו."]},
                   {L:[["c²",PC]],R:[["100",INK]],t:6.8,ex:["מחברים:","36 + 64 = 100"],why:["עוד לא סיימנו:","זה c², לא c."]},
                   {L:[["c",PC]],R:[["10",OK]],t:8.5,fin:true,ex:["מוציאים שורש:","√100 = 10"],why:["10 · 10 = 100.","זה אורך היתר."]}]);
   mine(t,11.5,"6 + 8 = 14","מחברים ריבועים, לא צלעות!"); }},

{g:"שאלות", nm:"★★ בינונית", title:"★★ בינונית: היתר 13, ניצב אחד 5. מה הניצב השני?", key:"b² = 13² − 5² = 144  ←  b = 12", dur:18,
 cap:[[0,"הפעם ידוע <b>היתר: 13</b> וניצב אחד: 5. מחפשים <b>ניצב</b>."],[2.5,"בנוסחה היתר לבד בצד: <b>5² + b² = 13²</b>."],[5.5,"מורידים 25 משני הצדדים: b² = 169 − 25 = <b>144</b>."],[9.5,"√144 = <b>12</b>."],[12,"<em>המוקש:</em> לחבר 169 + 25 כרגיל. כשמחפשים <b>ניצב</b> — <b>מחסירים</b>!"]],
 note:"בדיקה: 5² + 12² = 25 + 144 = 169 = 13² ✓",
 draw(t){ solve(t,[{L:[["5²",PA],[" + ",INK],["b²",PB]],R:[["13²",PC]],t:2.5,ex:["מציבים:","היתר 13 לבד בצד"],why:["13 מול הזווית","הישרה: הוא היתר."]},
                   {L:[["25 + ",INK],["b²",PB]],R:[["169",INK]],t:4.5,op:"−25",opt:5.5,ex:["מורידים 25","משני הצדדים"],why:["כדי ש־b² יישאר לבד."]},
                   {L:[["b²",PB]],R:[["144",INK]],t:7.5,ex:["169 − 25 = 144"],why:["עדיין b², לא b."]},
                   {L:[["b",PB]],R:[["12",OK]],t:9.5,fin:true,ex:["מוציאים שורש:","√144 = 12"],why:["12 · 12 = 144."]}]);
   mine(t,12,"169 + 25 = 194","מחפשים ניצב? מחסירים מהיתר!"); }},

{g:"שאלות", nm:"★★★ קשה", title:"★★★ קשה: המרחק בין A(1, 2) ל־B(4, 6) במערכת צירים", key:"הפרשים 3 ו־4 הם ניצבים  ←  AB² = 25  ←  AB = 5", dur:20,
 cap:[[0,"שתי נקודות במערכת צירים. איפה פה משולש?"],[3,"משרטטים קו ישר ימינה וקו ישר למעלה: <b>זווית ישרה</b>!"],[6,"ניצב אופקי: 4 − 1 = <b>3</b>. ניצב אנכי: 6 − 2 = <b>4</b>."],[10,"AB² = 9 + 16 = 25, ולכן <b>AB = 5</b>."],[14,"<em>המוקש:</em> לעצור ב־25. זה AB², לא AB — <b>חייבים להוציא שורש</b>!"]],
 note:"אותו משולש 3-4-5 מצעד 2, רק מוסתר בתוך מערכת צירים.",
 draw(t){ const ox=440, oy=340, s=40, P=(x,y)=>[ox+x*s,oy-y*s];
   for(let i=0;i<=6;i++){ el("line",{x1:ox+i*s,y1:oy,x2:ox+i*s,y2:oy-7*s,stroke:"var(--grid)","stroke-width":1}); }
   for(let j=0;j<=7;j++){ el("line",{x1:ox,y1:oy-j*s,x2:ox+6*s,y2:oy-j*s,stroke:"var(--grid)","stroke-width":1}); }
   el("line",{x1:ox,y1:oy,x2:ox+6*s+10,y2:oy,stroke:INK,"stroke-width":2.5}); el("line",{x1:ox,y1:oy,x2:ox,y2:oy-7*s-10,stroke:INK,"stroke-width":2.5});
   const A=P(1,2), B=P(4,6), K=P(4,2);
   [[A,"A(1, 2)"],[B,"B(4, 6)"]].forEach(([p,l])=>{ el("circle",{cx:p[0],cy:p[1],r:6,fill:INK}); tx(p[0]-8,p[1]-10,l,{"text-anchor":"end","font-size":20,"font-weight":700,fill:INK,direction:"ltr"}); });
   if(t>=3){ el("line",{x1:A[0],y1:A[1],x2:K[0],y2:K[1],stroke:PA,"stroke-width":5,opacity:pop(t,3)}); el("line",{x1:K[0],y1:K[1],x2:B[0],y2:B[1],stroke:PB,"stroke-width":5,opacity:pop(t,3.5)}); el("rect",{x:K[0]-16,y:K[1]-16,width:16,height:16,fill:"none",stroke:"var(--bad)","stroke-width":2.5,opacity:pop(t,4)}); }
   if(t>=6){ tx((A[0]+K[0])/2,A[1]+28,"3",{"text-anchor":"middle","font-size":24,"font-weight":700,fill:PA,opacity:pop(t,6)}); tx(K[0]+16,(K[1]+B[1])/2+8,"4",{"font-size":24,"font-weight":700,fill:PB,opacity:pop(t,6.5)}); }
   const u=E(t,1,2.5); el("line",{x1:A[0],y1:A[1],x2:lerp(A[0],B[0],u),y2:lerp(A[1],B[1],u),stroke:PC,"stroke-width":5});
   if(t>=6) M(220,100,[["4 − 1 = ",INK],["3",PA]],30,{opacity:pop(t,6)}); if(t>=6.5) M(220,150,[["6 − 2 = ",INK],["4",PB]],30,{opacity:pop(t,6.5)});
   if(t>=10){ M(220,220,[["AB² = ",PC],["3²",PA],[" + ",INK],["4²",PB],[" = 25",INK]],28,{opacity:pop(t,10)}); M(220,280,[["AB = √25 = ",PC],["5",OK]],32,{opacity:pop(t,11.5)}); }
   if(t>=14){ el("rect",{x:40,y:330,width:380,height:120,rx:14,fill:"rgba(217,59,48,.05)",stroke:"var(--bad)","stroke-width":2,"stroke-dasharray":"10 6",opacity:pop(t,14)});
     HC(230,368,"⚠ המוקש:",{"font-size":22,"font-weight":700,fill:"var(--bad)",opacity:pop(t,14)}); M(230,404,[["AB = 25 ✗",ERRC()]],26,{opacity:pop(t,14.3)}); HC(230,438,"שכחו להוציא שורש!",{"font-size":21,opacity:pop(t,14.8)}); } }},

{g:"סיכום", nm:"3 המוקשים", title:"סיכום: שלושת המוקשים של פיתגורס", key:"מחברים ריבועים · מחסירים כשמחפשים ניצב · תמיד שורש בסוף", dur:14,
 cap:[[0,"מוקש 1: לחבר <b>צלעות</b> במקום <b>ריבועים</b>."],[4,"מוקש 2: כשמחפשים <b>ניצב</b> — <b>מחסירים</b> מהיתר, לא מחברים."],[8,"מוקש 3: לשכוח את <b>השורש</b> בסוף."],[11,"וטיפ בדיקה: היתר תמיד <b>הארוך ביותר</b>. אם יצא קצר מניצב — יש טעות!"]],
 note:"אפשר להשתמש בצעד הזה ככרטיס יציאה: לכל מוקש התלמידים כותבים דוגמה משלהם.",
 draw(t){ const L=[["1","לחבר צלעות במקום ריבועים","6 + 8 = 14 ✗",0],["2","לחבר כשמחפשים ניצב","169 + 25 ✗",4],["3","לשכוח להוציא שורש","AB = 25 ✗",8]];
   L.forEach(([n,h,m,t0],i)=>{ if(t<t0) return; const y=110+i*110, o=pop(t,t0);
     el("rect",{x:60,y:y-50,width:840,height:90,rx:16,fill:"rgba(217,59,48,.05)",stroke:"var(--bad)","stroke-width":2,opacity:o});
     HR(880,y+4,"⚠ מוקש "+n+": "+h,{"font-size":26,"font-weight":700,opacity:o}); M(200,y+4,[[m,ERRC()]],26,{opacity:o}); });
   if(t>=11){ el("rect",{x:160,y:400,width:640,height:64,rx:14,fill:"none",stroke:OK,"stroke-width":3,opacity:pop(t,11)}); HC(480,442,"✓ בדיקה: היתר הוא תמיד הצלע הארוכה ביותר",{"font-size":24,"font-weight":700,fill:OK,opacity:pop(t,11)}); } }}
];
function ERRC(){ return "var(--bad)"; }
function wrapMath(h){ return String(h).split(/(<[^>]+>)/).map(p=>p.startsWith("<")?p:p.replace(/[+\-−]?[0-9xa-zA-Z²√(][0-9xa-zA-Z²√\s+\-−·:=(),✓/.°]*[0-9xa-zA-Z²)✓°]/g,m=>/[+\-−·:=²√]|\(.*,/.test(m)?'<bdi dir="ltr">'+m+'</bdi>':m)).join(""); }
STEPS.forEach(s=>{ s.cap=s.cap.map(([a,b])=>[a,wrapMath(b)]); s.keyH=wrapMath(s.key); });
