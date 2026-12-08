/* ---- עזרים ליחס ---- */
const BOY="var(--opt)", GIRL="#F7A8C8", PART="var(--ele)";
function frac(x,y,n,d,cn,cd,size,op){ const fs=size||46, g=el("g",{opacity:op??1});
  tx(x,y-12,String(n),{"text-anchor":"middle","font-size":fs,"font-weight":700,fill:cn||INK,direction:"ltr"},g);
  el("line",{x1:x-fs*.75,y1:y,x2:x+fs*.75,y2:y,stroke:INK,"stroke-width":4},g);
  tx(x,y+fs*.95,String(d),{"text-anchor":"middle","font-size":fs,"font-weight":700,fill:cd||INK,direction:"ltr"},g); return g; }
function expand(x1,x2,y,lab,u,fs){ fs=fs||46; if(u<=0) return; const yt=y-fs-4, yb=y+fs*1.15;
  el("path",{d:`M${x1+20},${yt} Q${(x1+x2)/2},${yt-55} ${x2-20},${yt}`,fill:"none",stroke:MUL,"stroke-width":3.5,pathLength:1,"stroke-dasharray":`${u} 1`,"marker-end":u>=1?"url(#ah)":null});
  el("path",{d:`M${x1+20},${yb} Q${(x1+x2)/2},${yb+55} ${x2-20},${yb}`,fill:"none",stroke:MUL,"stroke-width":3.5,pathLength:1,"stroke-dasharray":`${u} 1`});
  if(u>=1){ tx((x1+x2)/2,yt-34,lab,{"text-anchor":"middle","font-size":30,"font-weight":700,fill:MUL,direction:"ltr"}); tx((x1+x2)/2,yb+58,lab,{"text-anchor":"middle","font-size":30,"font-weight":700,fill:MUL,direction:"ltr"}); } }
function cup(x,y,col,op){ const g=el("g",{opacity:op??1});
  el("path",{d:`M${x-18},${y-56} L${x-14},${y} L${x+14},${y} L${x+18},${y-56}`,fill:"none",stroke:INK,"stroke-width":3},g);
  el("path",{d:`M${x-16.5},${y-40} L${x-14},${y} L${x+14},${y} L${x+16.5},${y-40} Z`,fill:col,opacity:.9},g); return g; }
function kid(x,y,col,op){ const g=el("g",{opacity:op??1}); el("circle",{cx:x,cy:y-30,r:8,fill:col},g); el("path",{d:`M${x-10},${y} Q${x-10},${y-20} ${x},${y-20} Q${x+10},${y-20} ${x+10},${y} Z`,fill:col},g); return g; }
function bar(x,y,n,w,col,lab,u,op){ const g=el("g",{opacity:op??1}); const k=Math.ceil(n*(u??1));
  for(let i=0;i<k;i++) el("rect",{x:x+i*w,y,width:w-4,height:40,rx:6,fill:col,"fill-opacity":.35,stroke:col,"stroke-width":2.5},g);
  if(lab) tx(x+n*w+12,y+28,lab,{"text-anchor":"end","font-size":24,"font-weight":700,fill:col,direction:"rtl"},g); return g; }
function boxLab(x,y,n,w,s,col,op){ for(let i=0;i<n;i++) tx(x+i*w+(w-4)/2,y+28,s,{"text-anchor":"middle","font-size":17,"font-weight":700,fill:col||INK,direction:"ltr",opacity:op??1}); }

const STEPS = [
{g:"מה זה יחס?", nm:"מיץ פטל", title:"יחס מהמטבח: סירופ ומים", key:"1 כוס סירופ על כל 4 כוסות מים. היחס 1 : 4.", dur:12,
 cap:[[0,"מכינים מיץ: <b>1</b> כוס סירופ על <b>4</b> כוסות מים."],[4,"היחס בין סירופ למים: <b>1 : 4</b>."],[7.5,"רוצים קנקן גדול: <b>3</b> כוסות סירופ. כמה מים? פי 3: <b>12</b>."]],
 note:"היחס נשמר כשמגדילים את שני החלקים באותו גורם.",
 draw(t){ cup(180,200,"#E0475F",pop(t,.2)); for(let i=0;i<4;i++) cup(280+i*55,200,"#7EC8F0",pop(t,.6+i*.3));
   if(t>=4) M(330,290,[["1",ERRC()],[" : ",INK],["4",BOY]],48,{opacity:pop(t,4)});
   if(t>=7.5){ for(let k=0;k<3;k++){ const o=pop(t,7.5+k*.6); cup(600+k*40,200,"#E0475F",o); }
     for(let i=0;i<12;i++) cup(600+(i%6)*40,300+Math.floor(i/6)*75,"#7EC8F0",pop(t,8.4+i*.12));
     M(700,470,[["3",ERRC()],[" : ",INK],["12",BOY]],44,{opacity:pop(t,9.5)}); } }},

{g:"מה זה יחס?", nm:"שבר והרחבה", title:"היחס כשבר, וגורם ההרחבה", key:"1/4 → 3/12: כופלים מונה ומכנה באותו גורם (· 3).", dur:12,
 cap:[[0,"כותבים את היחס <b>כשבר</b>: 1 למעלה, 4 למטה."],[3,"שואלים: <b>פי כמה</b> גדל הסירופ? מ־1 ל־3, כלומר פי 3."],[6,"זה <b>גורם ההרחבה</b>. כופלים בו גם את המונה וגם את המכנה."],[9,"<b>3/12</b>. אותו יחס, קנקן גדול יותר."]],
 note:"כך הרחבת שברים ויחס הם אותו רעיון בדיוק.",
 draw(t){ frac(330,250,1,4,ERRC(),BOY,60,pop(t,.2));
   if(t>=3) frac(630,250,3,"?",ERRC(),MU,60,t<9?pop(t,3):0);
   expand(360,600,250,"· 3",E(t,6,7.5),60);
   if(t>=9) frac(630,250,3,12,ERRC(),BOY,60,pop(t,9)); }},

{g:"יחס וסכום", nm:"בנים ובנות", title:"30 תלמידים, בנים : בנות = 2 : 3", key:"קבוצה = 5 תלמידים. 30 : 5 = 6 קבוצות. בנים 12, בנות 18.", dur:18,
 cap:[[0,"בכיתה 30 תלמידים. בכל <b>2</b> בנים יש <b>3</b> בנות."],[3,"קבוצה אחת: 2 + 3 = <b>5 תלמידים</b>."],[6.5,"כמה קבוצות ב־30? <b>30 : 5 = 6</b>. זה גורם ההרחבה."],[11,"בנים: 2 · 6 = <b>12</b>. בנות: 3 · 6 = <b>18</b>."],[15,"בדיקה: 12 + 18 = 30 ✓"]],
 note:"המכנה בשבר הוא גודל הקבוצה (2 + 3 = 5), לא 3!",
 draw(t){ solve(t,[{L:[["2",BOY],[" + ",INK],["3",GIRL]],R:[["5",INK]],t:3,ex:["קבוצה אחת:","2 בנים + 3 בנות","= 5 תלמידים"],why:["היחס מספר כמה","יש בכל קבוצה."]},
                   {L:[["30 : 5",INK]],R:[["6",MUL]],t:6.5,ex:["30 תלמידים","בקבוצות של 5","= 6 קבוצות"],why:["זה גורם ההרחבה:","פי כמה הכיתה גדולה."]},
                   {L:[["2 · 6",BOY]],R:[["12",BOY]],t:11,ex:["בנים: 2 בכל קבוצה","כפול 6 קבוצות"],why:["כופלים בגורם","ההרחבה."]},
                   {L:[["3 · 6",GIRL]],R:[["18",GIRL]],t:12.5,fin:true,ex:["בנות: 3 בכל קבוצה","כפול 6 קבוצות","12 + 18 = 30 ✓"],why:["בודקים שהסכום","הוא 30."]}]);
   const ng=t<6.5?1:Math.min(6,1+Math.floor((t-6.5)/.6));
   for(let g=0;g<ng;g++){ const gx=95+g*92, gy=470; el("rect",{x:gx-8,y:gy-50,width:84,height:58,rx:10,fill:"none",stroke:"var(--grid)","stroke-width":2,opacity:pop(t,g?6.5+g*.6:.3)});
     for(let i=0;i<5;i++) kid(gx+8+i*15,gy,i<2?BOY:GIRL,pop(t,g?6.5+g*.6:.3)); } }},

{g:"יחס וסכום", nm:"מודל הפסים", title:"מודל הפסים: דנה ויוסי מתחלקים בכסף 3 : 5", key:"יוסי קיבל ₪250. חלק אחד = ₪50. דנה ₪150, ביחד ₪400.", dur:17,
 cap:[[0,"דנה ויוסי מתחלקים בכסף ביחס <b>3 : 5</b>. יוסי קיבל <b>₪250</b>."],[3,"מציירים: לדנה 3 חלקים, ליוסי 5 חלקים, כולם שווים."],[7,"5 חלקים = 250, לכן חלק אחד: <b>250 : 5 = 50</b>."],[11,"דנה: 3 · 50 = <b>150</b>. ביחד: 150 + 250 = <b>400</b>."]],
 note:"הפעם החסר הוא דווקא השלם. מודל הפסים (שיטת סינגפור) מראה מה ידוע ומה חסר.",
 draw(t){ HC(470,80,"דנה : יוסי = \u202A3 : 5\u202C",{"font-size":30,"font-weight":700,opacity:pop(t,.2)});
   bar(260,150,3,70,ERRC(),"דנה",E(t,3,4.2)); bar(260,230,5,70,BOY,"יוסי",E(t,3.8,5.5));
   if(t>=5.5){ el("path",{d:"M260,282 Q435,322 606,282",fill:"none",stroke:BOY,"stroke-width":3,opacity:pop(t,5.5)}); M(433,335,[["₪250",BOY]],30,{opacity:pop(t,5.5)}); }
   if(t>=7){ boxLab(260,230,5,70,"50",INK,pop(t,7.5)); M(470,400,[["250 : 5 = ",INK],["50",MUL]],34,{opacity:pop(t,7)}); }
   if(t>=11){ boxLab(260,150,3,70,"50",INK,pop(t,11)); M(300,455,[["3 · 50 = ",INK],["150",ERRC()]],30,{opacity:pop(t,11.5)}); M(640,455,[["150 + 250 = ",INK],["400",OK]],30,{opacity:pop(t,12.2)}); } }},

{g:"יחס בזוויות", nm:"זוויות במשולש", title:"זוויות המשולש ביחס 2 : 3 : 4", key:"סכום הזוויות 180°. 9 חלקים, כל חלק 20°: 40°, 60°, 80°.", dur:17,
 cap:[[0,"זוויות משולש ביחס <b>2 : 3 : 4</b>. מה גודל כל זווית?"],[3,"מה ידוע על כל משולש? <b>סכום הזוויות 180°</b>. זה השלם."],[6.5,"חלקים: 2 + 3 + 4 = <b>9</b>. חלק אחד: 180 : 9 = <b>20°</b>."],[11,"2 · 20 = <b>40°</b>, 3 · 20 = <b>60°</b>, 4 · 20 = <b>80°</b>."],[14.5,"בדיקה: 40 + 60 + 80 = 180 ✓"]],
 note:"אותו מתכון כמו בבנים ובנות. השלם כאן הוא 180°, שלא כתוב בשאלה: צריך לדעת אותו.",
 draw(t){ const A=[90,430],B=[560,430],C=[400,150], o=pop(t,.2);
   el("polygon",{points:`${A} ${B} ${C}`,fill:"none",stroke:INK,"stroke-width":4,opacity:o});
   const ang=[[A,"2",ERRC(),"40°"],[B,"4",BOY,"80°"],[C,"3",OK,"60°"]];
   ang.forEach(([P,k,c,deg],i)=>{ const cx=(A[0]+B[0]+C[0])/3, cy=(A[1]+B[1]+C[1])/3, dx=cx-P[0], dy=cy-P[1], L=Math.hypot(dx,dy), lx=P[0]+dx/L*62, ly=P[1]+dy/L*62;
     el("circle",{cx:P[0],cy:P[1],r:34,fill:c,"fill-opacity":.25,stroke:c,"stroke-width":3,opacity:o});
     tx(lx,ly+10,t<11?k+"k":deg,{"text-anchor":"middle","font-size":26,"font-weight":700,fill:c,direction:"ltr",opacity:pop(t,t<11?.8:11+i*.4)}); });
   if(t>=3) bar(640,120,9,32,PART,null,E(t,6.5,8)); if(t>=3) HC(780,100,"9 חלקים הם 180°",{"font-size":22,"font-weight":700,fill:PART,opacity:pop(t,3)});
   if(t>=6.5) M(780,230,[["180 : 9 = ",INK],["20°",MUL]],32,{opacity:pop(t,7.5)});
   if(t>=11){ M(780,300,[["2 · 20 = ",INK],["40°",ERRC()]],28,{opacity:pop(t,11)}); M(780,345,[["3 · 20 = ",INK],["60°",OK]],28,{opacity:pop(t,11.4)}); M(780,390,[["4 · 20 = ",INK],["80°",BOY]],28,{opacity:pop(t,11.8)}); }
   if(t>=14.5) M(780,450,[["40 + 60 + 80 = 180 ✓",OK]],26,{opacity:pop(t,14.5)}); }},

{g:"יחס הפוך", nm:"פועלים וימים", title:"יחס הפוך: יותר פועלים, פחות ימים", key:"4 פועלים · 6 ימים = 24 ימי עבודה = 3 פועלים · 8 ימים", dur:18,
 cap:[[0,"<b>4</b> פועלים בונים קיר ב־<b>6</b> ימים. כל ריבוע = יום עבודה של פועל אחד."],[4,"סך הכול: 4 · 6 = <b>24 ימי עבודה</b>. זה לא משתנה!"],[7.5,"פועל אחד חולה. נשארו <b>3</b>. את העבודה שלו מחלקים לאחרים..."],[13,"3 שורות של 8: <b>8 ימים</b>. פחות פועלים ⇐ יותר ימים."]],
 note:"ביחס הפוך המכפלה קבועה: 4 · 6 = 3 · 8 = 24.",
 draw(t){ const u=36, x0=90, y0=110, m=E(t,8,12.5);
   for(let i=0;i<24;i++){ const r=Math.floor(i/6), c=i%6; let nr=r, nc=c;
     if(r===3){ const j=c; nr=j%3; nc=6+Math.floor(j/3); }
     const x=lerp(x0+c*u,x0+nc*u,r===3?m:0), y=lerp(y0+r*u,y0+nr*u,r===3?m:0);
     el("rect",{x,y,width:u-4,height:u-4,rx:5,fill:r===3?PART:BOY,"fill-opacity":.7,opacity:pop(t,.2+i*.03)}); }
   for(let r=0;r<(t<8?4:3);r++) kid(x0-30,y0+r*u+28,INK,pop(t,.3));
   HC(x0+3*u,y0-22,t<12.5?"6 ימים":"",{"font-size":22,"font-weight":700,fill:BOY}); if(t>=12.5) HC(x0+4*u,y0-22,"8 ימים",{"font-size":22,"font-weight":700,fill:PART,opacity:pop(t,12.5)});
   if(t>=4){ M(720,170,[["4 · 6 = ",INK],["24",MUL]],40,{opacity:pop(t,4)}); }
   if(t>=13){ M(720,260,[["3 · ",INK],["8",PART],[" = ",INK],["24",MUL]],40,{opacity:pop(t,13)}); M(720,350,[["24 : 3 = ",INK],["8",PART]],40,{opacity:pop(t,14)}); } }},

{g:"יחס הפוך", nm:"ישר או הפוך?", title:"איך יודעים אם היחס ישר או הפוך?", key:"גדל וגדל: ישר (כופלים). גדל וקטן: הפוך (המכפלה קבועה).", dur:14,
 cap:[[0,"שאלה אחת מכריעה: כשדבר אחד <b>גדל</b>, מה קורה לשני?"],[3.5,"עוגיות ומחיר: יותר עוגיות ⇐ <b>יותר</b> כסף. יחס <b>ישר</b>."],[7.5,"מהירות וזמן: נוסעים <b>מהר</b> יותר ⇐ מגיעים <b>בפחות</b> זמן. יחס <b>הפוך</b>."],[11,"60 קמ\"ש · 3 שעות = 180. ב־90 קמ\"ש: 180 : 90 = <b>2 שעות</b>."]],
 note:"תמיד לשאול לפני שמחשבים: האם התשובה צריכה לגדול או לקטון?",
 draw(t){ el("rect",{x:500,y:70,width:400,height:150,rx:16,fill:"var(--soft)",opacity:pop(t,3.5)});
   HC(700,110,"יחס ישר ↑↑",{"font-size":28,"font-weight":700,fill:BOY,opacity:pop(t,3.5)}); HC(700,160,"עוגיות ומחיר",{"font-size":22,opacity:pop(t,3.5)}); M(700,200,[["2 → ₪10,  4 → ₪20",INK]],24,{opacity:pop(t,4.5)});
   el("rect",{x:60,y:70,width:400,height:150,rx:16,fill:"var(--soft)",opacity:pop(t,7.5)});
   HC(260,110,"יחס הפוך ↑↓",{"font-size":28,"font-weight":700,fill:PART,opacity:pop(t,7.5)}); HC(260,160,"מהירות וזמן",{"font-size":22,opacity:pop(t,7.5)});
   if(t>=11){ M(480,300,[["60 · 3 = ",INK],["180",MUL]],40,{opacity:pop(t,11)}); M(480,380,[["180 : 90 = ",INK],["2",PART],[" שעות",INK]],40,{opacity:pop(t,12)}); } }},

{g:"תרגול", nm:"3 רמות", title:"תורכם: שלוש שאלות, שלוש רמות", key:"תמיד: שבר ← גודל הקבוצה ← גורם ההרחבה (או מכפלה קבועה ביחס הפוך).", dur:21,
 cap:[[0,"★ היחס 2 : 5, ובחלק הקטן יש 8. כמה בחלק הגדול?"],[4,"8 : 2 = 4 (גורם ההרחבה), ו־5 · 4 = <b>20</b>."],[7,"★★ שתי זוויות צמודות ביחס 1 : 2. מה הן?"],[11,"צמודות = 180°. 3 חלקים, כל חלק 60°: <b>60° ו־120°</b>."],[14,"★★★ 6 משאבות ממלאות בריכה ב־10 שעות. כמה זמן ייקח ל־4 משאבות?"],[18,"יחס הפוך: 6 · 10 = 60. 60 : 4 = <b>15 שעות</b>."]],
 note:"עצרו (רווח) אחרי כל שאלה ותנו לכיתה לנסות.",
 draw(t){ const R=[["★","2 : 5 , 8 → ?","8 : 2 = 4 → 5 · 4 = 20",0,4],["★★","1 : 2 , 180°","180 : 3 = 60 → 60°, 120°",7,11],["★★★","6 → 10 , 4 → ?","6 · 10 = 60 → 60 : 4 = 15",14,18]];
   R.forEach(([lv,q,a,t0,t1],i)=>{ const y=125+i*130; if(t<t0) return;
     el("rect",{x:50,y:y-62,width:860,height:104,rx:16,fill:"var(--soft)",opacity:pop(t,t0)});
     tx(890,y+2,lv,{"text-anchor":"end","font-size":28,fill:XC,opacity:pop(t,t0)});
     M(660,y+4,[[q,INK]],32,{opacity:pop(t,t0)}); if(t>=t1) M(280,y+4,[[a,OK]],27,{opacity:pop(t,t1)}); }); }},

{g:"תרגול", nm:"מלכודת", title:"מלכודת: לכפול ביחס הפוך", key:"3 פועלים ב־4.5 ימים? ✗  יותר ימים, לא פחות: 8 ✓", dur:12,
 cap:[[0,"תלמיד חישב: 4 פועלים ב־6 ימים, אז 3 פועלים ב־<em>4.5 ימים</em>. מה דעתכם?"],[4.5,"<em>פחות פועלים סיימו מהר יותר?</em> זה לא הגיוני!"],[8,"זה יחס <b>הפוך</b>: המכפלה קבועה. 24 : 3 = <b>8 ימים</b> ✓"]],
 note:"בדיקת שפיות: לפני שמחשבים, להחליט אם התשובה צריכה לגדול או לקטון.",
 draw(t){ M(480,120,[["4 ",INK],["→",MU],[" 6",INK]],54,{opacity:pop(t,.2)});
   const w=t<8; M(480,230,[["3 ",INK],["→",MU],[w?" 4.5 ✗":" 8 ✓",w?ERRC():OK]],54,{opacity:pop(t,w?1:8)});
   if(t>=4.5&&w) HC(480,330,"פחות פועלים, פחות ימים? לא הגיוני!",{"font-size":28,"font-weight":700,fill:ERRC(),opacity:pop(t,4.5)});
   if(t>=8){ HC(480,330,"יחס הפוך: המכפלה קבועה",{"font-size":28,"font-weight":700,fill:OK,opacity:pop(t,8)}); M(480,400,[["4 · 6 = 24 → 24 : 3 = 8",OK]],34,{opacity:pop(t,8.4)}); } }}
];
function ERRC(){ return "var(--bad)"; }
/* מתמטיקה בתוך עברית: עוטפים בכיוון שמאל־לימין */
function wrapMath(h){ return String(h).split(/(<[^>]+>)/).map(p=>p.startsWith("<")?p:p.replace(/[+\-−]?[0-9xa-z²(₪][0-9xa-z²\s+\-−·:=()✓/.°₪]*[0-9xa-z²)✓°]/g,m=>/[+\-−·:=]|\(.*,/.test(m)?'<bdi dir="ltr">'+m+'</bdi>':m)).join(""); }
STEPS.forEach(s=>{ s.cap=s.cap.map(([a,b])=>[a,wrapMath(b)]); s.keyH=wrapMath(s.key); });
