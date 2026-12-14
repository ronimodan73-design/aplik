/* ---- הסבר מונפש (נוסח ב׳) · "מורה על הלוח" בקטן · ערכה: רוני מודן · שחקים ----
   כפתור "▶ הסבר מונפש" ליד כל שאלה, באפליקציה ובשיעורי הבית. AX.open(key).
   כל הסבר: ציור קטן שזז, ואז צעד אחד בכל לחיצה: מה עשינו (תרגיל שנכתב), ולמה.
   המספר החשוב בכתום, ובאותו כתום גם האנשים/הנתונים שהוא סופר. בסוף: משפט רעיון אחד.
   כיתה חלשה מאוד: מספרים קטנים ועגולים, משפטים קצרים. */
(function(){
var css='\
#ax{position:fixed;inset:0;z-index:9999;background:rgba(20,26,44,.55);display:flex;align-items:flex-end;justify-content:center;direction:rtl;font-family:inherit}\
#ax .bd{background:#FDFEFF;width:100%;max-width:560px;max-height:96vh;border-radius:20px 20px 0 0;border:5px solid #D5DBE3;border-bottom:none;display:flex;flex-direction:column;overflow:hidden;animation:axUp .28s ease-out}\
@media(min-width:700px){#ax{align-items:center}#ax .bd{border-radius:20px;border-bottom:5px solid #D5DBE3}}\
@keyframes axUp{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}\
#ax .hd{display:flex;align-items:center;gap:8px;padding:10px 14px 6px}\
#ax .chip{flex:none;white-space:nowrap;font-weight:800;font-size:13px;color:#fff;background:#1F2A44;border-radius:999px;padding:3px 10px}\
#ax .ttl{flex:1;min-width:0;font-weight:800;font-size:17px;line-height:1.2;color:#1F2A44}\
#ax .x{border:none;background:#EEF1F6;color:#1F2A44;width:36px;height:36px;border-radius:12px;font-size:20px;cursor:pointer}\
#ax .vis{min-height:0;flex:none;margin:2px 14px 6px;background:#F4F6F9;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:10px 6px 12px;position:relative}\
#ax .sc{flex:1;overflow-y:auto;padding:4px 14px 6px}\
#ax .st{border-right:5px solid #2563C9;background:#fff;border-radius:12px;padding:8px 12px;margin:0 0 8px;box-shadow:0 1px 0 #E3E8F0;animation:axIn .45s ease-out}\
#ax .st.old{display:none}\
@keyframes axIn{from{transform:translateX(-24px);opacity:0}to{transform:none;opacity:1}}\
#ax .lb{font-weight:800;font-size:14px;color:#2563C9;margin-bottom:2px}\
#ax .say{font-size:20px;font-weight:700;color:#1F2A44;line-height:1.45}\
#ax .wy{font-size:17px;color:#1F2A44;line-height:1.45;margin-top:4px;opacity:0;animation:axFade .5s .9s forwards}\
#ax .wy b.l{color:#178A4C}\
@keyframes axFade{to{opacity:1}}\
#ax .m{direction:ltr;unicode-bidi:isolate;display:inline-block;white-space:nowrap;font-weight:800;color:#1F2A44}\
#ax .st:not(.old) .say .m{clip-path:inset(0 100% 0 0);animation:axW .8s .15s steps(18) forwards}\
@keyframes axW{to{clip-path:inset(0 0 0 0)}}\
#ax .k{color:#C77A00;background:#FFF1DC;border-radius:8px;padding:0 5px;font-weight:900}\
#ax .st:not(.old) .k{animation:axPulse 1s 1s 2}\
@keyframes axPulse{50%{background:#FFD89A}}\
#ax .ok{color:#178A4C;font-weight:900}\
#ax .idea{border:3px solid #2563C9;background:#EAF4FF;border-radius:14px;padding:8px 12px;margin:2px 0 8px;font-size:19px;font-weight:800;color:#1F2A44;animation:axIn .45s ease-out}\
#ax .idea span{color:#2563C9}\
#ax .mine{border:2px dashed #D93B30;background:rgba(217,59,48,.05);border-radius:12px;padding:6px 12px;margin:0 0 8px;font-size:17px;color:#1F2A44;animation:axIn .45s ease-out}\
#ax .mine b{color:#D93B30}\
#ax .ft{display:flex;gap:8px;padding:8px 14px calc(10px + env(safe-area-inset-bottom));border-top:1px solid #E3E8F0}\
#ax .ft button{font:inherit;font-weight:800;font-size:17px;white-space:nowrap;border-radius:14px;padding:11px 12px;cursor:pointer;border:2px solid #1F2A44;background:#fff;color:#1F2A44}\
#ax .ft .nx{flex:1;background:#1F2A44;color:#fff}\
#ax .ft .nx.dn{background:#178A4C;border-color:#178A4C}\
#ax .cnt{flex:none;white-space:nowrap;font-size:14px;color:#5B6B82;align-self:center}\
#ax .bars{display:flex;align-items:flex-end;justify-content:center;gap:8px;height:118px;width:100%}\
#ax .bar{width:40px;border-radius:8px 8px 3px 3px;background:#9FB3CF;position:relative;transform-origin:bottom;animation:axG .6s ease-out both}\
#ax .bar.eq{background:#2563C9}\
#ax .bar.z{background:transparent;border:3px dashed #D93B30;height:6px!important}\
#ax .bar i{position:absolute;bottom:100%;left:50%;transform:translateX(-50%);font-style:normal;font-weight:800;font-size:15px;color:#1F2A44;white-space:nowrap;margin-bottom:2px}\
#ax .bar.eq i{color:#2563C9}\
#ax .pile{width:64px;display:flex;flex-direction:column-reverse;position:relative}\
#ax .pile u{display:block;border-radius:4px;margin-top:2px;animation:axDrop .5s ease-in both;background:#9FB3CF;border:1px solid #fff}\
#ax .pile i{position:absolute;bottom:100%;left:50%;transform:translateX(-50%);font-style:normal;font-weight:900;font-size:16px;color:#1F2A44;white-space:nowrap;margin-bottom:2px}\
@keyframes axG{from{transform:scaleY(0)}}\
@keyframes axDrop{from{transform:translateY(-60px);opacity:0}}\
#ax .ppl{display:flex;gap:8px;justify-content:center;margin-top:4px;align-items:center}\
#ax .p{width:40px;display:flex;justify-content:center}\
#ax .p svg{width:22px;height:22px}\
#ax .pl{font-weight:900;color:#C77A00;font-size:15px;margin-inline-start:4px}\
#ax .chips{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;direction:ltr;margin:4px 0}\
#ax .c{min-width:46px;padding:6px 8px;border-radius:10px;background:#fff;border:2px solid #D3DBE6;font-weight:800;font-size:18px;color:#1F2A44;text-align:center;position:relative;animation:axPop .4s ease-out both}\
#ax .c.k{border-color:#C77A00;background:#FFF1DC;color:#C77A00}\
#ax .c.g{border-color:#178A4C;background:#E7F6EC;color:#178A4C}\
#ax .c.x{opacity:.35;text-decoration:line-through}\
#ax .c sub{position:absolute;top:100%;left:50%;transform:translateX(-50%);font-size:12px;color:#5B6B82;font-weight:700;margin-top:2px}\
@keyframes axPop{from{transform:scale(.6);opacity:0}}\
#ax .vcap{font-size:15px;font-weight:700;color:#5B6B82;margin-top:14px;text-align:center}\
#ax .vcap .k{font-size:15px}\
#ax .fr{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.05;margin:0 2px}\
#ax .fr span:first-child{border-bottom:2.5px solid currentColor;padding:0 3px}\
';
function M(s){return '<span class="m">'+s+'</span>'}
function K(s){return '<span class="k">'+s+'</span>'}
function FR(a,b){return '<span class="fr"><span>'+a+'</span><span>'+b+'</span></span>'}
var MAN='<svg viewBox="0 0 24 24"><circle cx="12" cy="6" r="4.2" fill="CC"/><path d="M3.5 23c0-5.5 3.8-9 8.5-9s8.5 3.5 8.5 9z" fill="CC"/></svg>';
function man(c){return MAN.replace(/CC/g,c||'#C77A00')}
/* ---- ציורים ---- */
function bars(vals,max,opt){opt=opt||{};var h='<div class="bars">';vals.forEach(function(v,i){var z=v===0;h+='<div class="bar'+(opt.eq?' eq':'')+(z?' z':'')+'" style="height:'+(z?6:Math.max(8,Math.round(100*v/max)))+'px;animation-delay:'+(i*.12)+'s"><i>'+(opt.lab?opt.lab(v):v)+'</i></div>'});h+='</div>';
 if(opt.ppl){h+='<div class="ppl">';vals.forEach(function(){h+='<div class="p">'+man()+'</div>'});h+='</div><div class="vcap">'+K(vals.length+' '+opt.ppl)+'</div>'}
 return h}
function pile(vals,max,sum){var h='<div class="bars"><div class="pile">';vals.forEach(function(v,i){h+='<u style="height:'+Math.round(100*v/max)+'px;animation-delay:'+(i*.25)+'s"></u>'});return h+'<i>'+sum+'</i></div></div><div class="vcap">כל הכסף בקופה אחת</div>'}
function chips(vals,cls,cap,sub){var h='<div class="chips">';vals.forEach(function(v,i){h+='<div class="c '+(cls?cls(i,v):'')+'" style="animation-delay:'+(i*.08)+'s">'+v+(sub?'<sub>'+sub(i)+'</sub>':'')+'</div>'});return h+'</div>'+(cap?'<div class="vcap">'+cap+'</div>':'')}
function people(n,part,cap){var h='<div class="ppl" style="flex-wrap:wrap;max-width:330px;gap:4px;outline:3px solid #C77A00;border-radius:14px;padding:6px">';for(var i=0;i<n;i++)h+='<div class="p" style="width:28px;animation:axPop .3s '+(i*.05)+'s both">'+man(i<part?'#2563C9':'#9FB3CF')+'</div>';return h+'</div>'+(cap?'<div class="vcap">'+cap+'</div>':'')}
/* ---- ההסברים ---- */
var X={};
X.mean={tp:'ממוצע',tt:'איך מחשבים ממוצע?',idea:'אותו סכום מתחלק ביותר אנשים: הממוצע קטן יותר.',st:[
 {v:bars([10,20,30],60,{ppl:'חברים'}),s:'יש '+K('3')+' חברים. דמי הכיס שלהם: '+M('10, 20, 30')+' ₪',w:'שואלים: כמה יקבל כל אחד, אם נחלק שווה בשווה?'},
 {v:pile([10,20,30],60,60),s:'מחברים: '+M('10 + 20 + 30 = 60'),w:'כי קודם צריך לדעת כמה כסף יש לכולם יחד.'},
 {v:bars([20,20,20],60,{eq:1,ppl:'חברים'}),s:'מחלקים ב־'+K('3')+': '+M('60 : '+K('3')+' = 20'),w:'כי יש '+K('3')+' חברים. כל אחד מקבל חלק שווה.'},
 {s:'הממוצע: <span class="ok">20 ₪</span>',w:'בדיקה: '+M('20 · '+K('3')+' = 60')+'. קיבלנו שוב את כל הסכום.'},
 {v:bars([15,15,15,15],60,{eq:1,ppl:'חברים'}),s:'ואם אותם 60 ₪ מתחלקים בין '+K('4')+' חברים? '+M('60 : '+K('4')+' = 15'),w:'מחלקים ב־'+K('4')+' כי יש '+K('4')+' חברים. כל אחד מקבל פחות.'},
 {v:bars([12,12,12,12,12],60,{eq:1,ppl:'חברים'}),s:'ואם בין '+K('5')+' חברים? '+M('60 : '+K('5')+' = 12'),w:'מחלקים ב־'+K('5')+' כי יש '+K('5')+' חברים. הממוצע קטן עוד יותר.'}],
 mine:'לשכוח לחלק, או לחלק במספר לא נכון. סופרים קודם: כמה אנשים יש?'};
X.sum=X.mean;
X.sort={tp:'סידור',tt:'איך מסדרים מהקטן לגדול?',idea:'מסדרים כדי לראות מי בהתחלה, מי בסוף ומי באמצע.',st:[
 {v:chips([50,20,40]),s:'הסכומים: '+M('50, 20, 40'),w:'הם מעורבבים, וקשה לראות מי באמצע.'},
 {v:chips([50,20,40],function(i){return i===1?'k':''}),s:'מי הכי קטן? '+K('20'),w:'כי מסדרים מהקטן לגדול. הקטן ביותר הולך ראשון.'},
 {v:chips([20,50,40],function(i){return i===0?'g':i===2?'k':''}),s:'מי הכי קטן מאלה שנשארו? '+K('40'),w:'כי 40 קטן מ־50. לכן הוא הולך שני.'},
 {v:chips([20,40,50],function(){return 'g'}),s:'הרשימה מסודרת: '+M('20, 40, 50'),w:'בדיקה: כל מספר גדול מהמספר שלפניו.'}]};
X.median={tp:'חציון',tt:'איך מוצאים חציון?',idea:'חציון = המספר שבאמצע הרשימה המסודרת.',st:[
 {v:chips([50,20,90,40,70]),s:'הסכומים: '+M('50, 20, 90, 40, 70'),w:'מחפשים את המספר שבאמצע.'},
 {v:chips([20,40,50,70,90],null,'מהקטן לגדול'),s:'קודם מסדרים: '+M('20, 40, 50, 70, 90'),w:'כי את האמצע מחפשים רק ברשימה מסודרת.'},
 {v:chips([20,40,50,70,90],function(i){return i===2?'g':'x'},'מוחקים '+K('2')+' מכל צד'),s:'יש '+K('5')+' מספרים. מוחקים '+K('2')+' מימין ו־'+K('2')+' משמאל.',w:'כי '+M('2 + 1 + 2 = 5')+'. כך נשאר מספר אחד באמצע.'},
 {s:'החציון: <span class="ok">50</span>',w:'כי לפניו 2 מספרים, ואחריו 2 מספרים.'}],
 mine:'לחפש את האמצע בלי לסדר. כאן היה יוצא 90, וזה לא נכון.'};
X.median2={tp:'חציון',tt:'חציון כשיש מספר זוגי של נתונים',idea:'חציון = המספר שבאמצע הרשימה המסודרת.',st:[
 {v:chips([60,20,90,40]),s:'הסכומים: '+M('60, 20, 90, 40'),w:'מחפשים את המספר שבאמצע.'},
 {v:chips([20,40,60,90],null,'מהקטן לגדול'),s:'קודם מסדרים: '+M('20, 40, 60, 90'),w:'כי את האמצע מחפשים רק ברשימה מסודרת.'},
 {v:chips([20,40,60,90],function(i){return i===1||i===2?'k':'x'},'באמצע '+K('2')+' מספרים'),s:'יש '+K('4')+' מספרים. באמצע יש שניים: '+M('40')+' ו־'+M('60'),w:'כי '+M('1 + 2 + 1 = 4')+'. אין מספר אחד באמצע.'},
 {s:'מחברים ומחלקים ב־'+K('2')+': '+M('(40 + 60) : '+K('2')+' = 100 : '+K('2')+' = 50'),w:'כי יש '+K('2')+' מספרים באמצע. מחפשים את האמצע שביניהם.'},
 {s:'החציון: <span class="ok">50</span>',w:'כי 50 בדיוק באמצע בין 40 ל־60. מותר שהוא לא ברשימה.'}],
 mine:'לבחור רק אחד מהשניים שבאמצע (40 או 60).'};
X.mode={tp:'שכיח',tt:'איך מוצאים שכיח?',idea:'שכיח = הערך שמופיע הכי הרבה פעמים.',st:[
 {v:chips([30,50,30,70]),s:'הסכומים: '+M('30, 50, 30, 70'),w:'מחפשים את הסכום שמופיע הכי הרבה פעמים.'},
 {v:chips([30,50,30,70],function(i,v){return v===30?'k':''},null,function(i){return i===0?'1':i===2?'2':''}),s:'סופרים: '+M('30')+' מופיע '+K('2')+' פעמים. כל השאר פעם אחת.',w:'כי רק כשסופרים, יודעים מה חוזר הכי הרבה.'},
 {s:'השכיח: <span class="ok">30</span>',w:'כי 30 מופיע הכי הרבה פעמים. התשובה היא 30, לא 2.'}],
 mine:'לענות 2 (מספר הפעמים). השכיח הוא 30.'};
X.rel={tp:'שכיחות יחסית',tt:'איך מחשבים שכיחות יחסית?',idea:'שכיחות יחסית = כמה מתוך כולם.',st:[
 {v:people(10,3,'בכיתה '+K('10')+' תלמידים'),s:'בכיתה '+K('10')+' תלמידים. מתוכם '+M('3')+' עובדים בחופש.',w:'שואלים: איזה חלק מהכיתה עובד?'},
 {v:people(10,3,'עובדים: 3 מתוך '+K('10')),s:'כשבר: '+M(FR('3',K('10'))),w:'למעלה: מי שעובד. למטה: '+K('כולם')+'. כי שואלים "מתוך כולם".'},
 {s:'באחוזים: '+M(FR('3 · '+K('10'),'10 · '+K('10'))+' = '+FR('30','100')+' = 30%'),w:'כי אחוז = מתוך 100, ו־'+M('10 · '+K('10')+' = 100')+'.'},
 {s:'השכיחות היחסית: <span class="ok">30%</span>',w:'כלומר: 3 מתוך 10 זה כמו 30 מתוך 100.'}],
 mine:'לשים למטה רק את מי שלא עובד (7). למטה שמים את כולם: 10.'};
X.pct={tp:'שכיחות יחסית',tt:'איך הופכים שבר לאחוזים?',idea:'אחוז = כמה מתוך 100.',st:[
 {s:'השבר: '+M(FR('4','20')),w:'רוצים מכנה 100, כי אחוז = מתוך 100.'},
 {s:'כמה פעמים 20 נכנס ב־100? '+K('5'),w:'כי '+M('20 · '+K('5')+' = 100')+'.'},
 {s:'כופלים למעלה ולמטה ב־'+K('5')+': '+M(FR('4 · '+K('5'),'20 · '+K('5'))+' = '+FR('20','100')),w:'כופלים גם למעלה וגם למטה, ולכן השבר לא משתנה.'},
 {s:'באחוזים: <span class="ok">20%</span>',w:'כי 20 מתוך 100 זה 20%.'}]};
X.which={tp:'ממוצע, חציון, שכיח',tt:'איזה מספר עונה על השאלה?',idea:'כל מספר עונה על שאלה אחרת. בוחרים את המתאים לשאלה.',st:[
 {s:'ממוצע',w:'כמה כל אחד מקבל, אם מחלקים שווה בשווה?'},
 {s:'חציון',w:'כמה מקבל מי שבאמצע הרשימה המסודרת?'},
 {s:'שכיח',w:'איזה ערך חוזר הכי הרבה פעמים?'},
 {s:'שכיחות יחסית',w:'איזה חלק מתוך כולם?'}]};
X.whatif={tp:'ממוצע',tt:'מה קורה לממוצע כשמוסיפים 0?',idea:'אותו סכום מתחלק ביותר אנשים: הממוצע קטן יותר.',st:[
 {v:bars([20,40,60],60,{ppl:'חברים'}),s:'יש '+K('3')+' חברים: '+M('20 + 40 + 60 = 120')+' ₪',w:'הממוצע: '+M('120 : '+K('3')+' = 40')+'. מחלקים ב־'+K('3')+' כי יש '+K('3')+' חברים.'},
 {v:bars([0,20,40,60],60,{ppl:'חברים'}),s:'מצטרף חבר רביעי עם '+M('0')+' ₪',w:'כי הוא מוסיף 0, הסכום לא משתנה: '+M('120 + 0 = 120')+'.'},
 {v:bars([30,30,30,30],60,{eq:1,ppl:'חברים'}),s:'מחלקים ב־'+K('4')+': '+M('120 : '+K('4')+' = 30'),w:'כי עכשיו יש '+K('4')+' חברים. גם מי שיש לו 0 נספר.'},
 {s:'הממוצע ירד: '+M('40 → 30'),w:'כי אותו סכום מתחלק ביותר אנשים. אף אחד לא הפסיד כסף.'}],
 mine:'לשכוח לספור את מי שיש לו 0. גם הוא נספר!'};
X.add0=X.whatif;
X.honest={tp:'ממוצע וחציון',tt:'למה הממוצע מטעה כשיש ערך קיצוני?',idea:'כשיש ערך קיצוני, החציון מתאר טוב יותר את רוב הנתונים.',st:[
 {v:bars([6,6,7,8,33],33,{lab:function(v){return v+''}}),s:'השכר של '+K('5')+' עובדים, באלפי ₪: '+M('6, 6, 7, 8, 33'),w:'שימו לב: 33 רחוק מאוד מכל השאר. זה ערך קיצוני.'},
 {s:'ממוצע: '+M('60 : '+K('5')+' = 12'),w:'מחלקים ב־'+K('5')+' כי יש '+K('5')+' עובדים. הסכום: '+M('6 + 6 + 7 + 8 + 33 = 60')+'.'},
 {v:chips([6,6,7,8,33],function(i){return i===2?'g':''},'באמצע: 7'),s:'חציון: <span class="ok">7</span>',w:'כי הרשימה מסודרת, ו־7 באמצע: 2 לפניו ו־2 אחריו.'},
 {v:bars([6,6,7,8,33],33,{lab:function(v){return v+''}}),s:'שימו לב: '+K('4')+' מתוך 5 עובדים מרוויחים פחות מהממוצע 12!',w:'כי 33 מושך את הממוצע למעלה. את החציון הוא לא מזיז.'}]};
X.reverse={tp:'ממוצע',tt:'שאלה הפוכה: מהממוצע לסכום',idea:'ממוצע · מספר האנשים = הסכום.',st:[
 {v:bars([40,50,0],60,{ppl:'חברים',lab:function(v){return v||'?'}}),s:'יש '+K('3')+' חברים. הממוצע שלהם: '+M('50')+' ₪.',w:'ידוע כמה יש לשניים: '+M('40')+' ו־'+M('50')+'. מחפשים את השלישי.'},
 {s:'כמה כסף יש לכולם יחד? '+M('50 · '+K('3')+' = 150'),w:'כופלים ב־'+K('3')+' כי יש '+K('3')+' חברים. ממוצע · מספר האנשים = הסכום.'},
 {s:'כמה כבר יש? '+M('40 + 50 = 90'),w:'כי מחברים את מה שכבר ידוע.'},
 {v:bars([40,50,60],60,{ppl:'חברים'}),s:'כמה חסר? '+M('150 − 90 = 60'),w:'כי מהסכום של כולם מורידים את מה שכבר יש.'},
 {s:'לחבר השלישי: <span class="ok">60 ₪</span>',w:'בדיקה: '+M('(40 + 50 + 60) : '+K('3')+' = 50')+'.'}],
 mine:'לחשב ממוצע של 40 ו־50. צריך קודם את הסכום של כולם.'};
X.missing=X.reverse;
X.compare={tp:'שכיחות יחסית',tt:'למה משווים באחוזים?',idea:'משווים את החלק מתוך כולם, ולא רק את המספר.',st:[
 {s:'בסניף א׳: '+M('2')+' מצטיינים מתוך '+K('10')+' עובדים.',w:'כשבר: '+M(FR('2',K('10'))+' = 20%')+'. מחלקים ב־'+K('10')+' כי יש '+K('10')+' עובדים בסניף.'},
 {s:'בסניף ב׳: '+M('15')+' מצטיינים מתוך '+K('100')+' עובדים.',w:'כשבר: '+M(FR('15',K('100'))+' = 15%')+'. מחלקים ב־'+K('100')+' כי יש '+K('100')+' עובדים בסניף.'},
 {s:'נכון, '+M('15')+' יותר מ־'+M('2')+'. אבל '+M('20%')+' יותר מ־'+M('15%')+'.',w:'כי בסניף ב׳ יש הרבה יותר עובדים. 15 הם חלק קטן מ־100.'}],
 mine:'להשוות 15 ל־2 בלי לבדוק מתוך כמה.'};
X.raise={tp:'ממוצע',tt:'מה קורה לממוצע כשמוסיפים כסף?',idea:'נוסף כסף, ומספר האנשים לא השתנה: הממוצע עולה.',st:[
 {v:bars([20,40,60],70,{ppl:'חברים'}),s:'יש '+K('3')+' חברים: '+M('20 + 40 + 60 = 120')+' ₪',w:'הממוצע: '+M('120 : '+K('3')+' = 40')+'. מחלקים ב־'+K('3')+' כי יש '+K('3')+' חברים.'},
 {v:bars([30,50,70],70,{ppl:'חברים'}),s:'כל אחד מקבל עוד '+M('10')+' ₪',w:'נוספו '+M('3 · 10 = 30')+' ₪. הסכום עכשיו: '+M('120 + 30 = 150')+'.'},
 {v:bars([50,50,50],70,{eq:1,ppl:'חברים'}),s:'מחלקים שוב ב־'+K('3')+': '+M('150 : '+K('3')+' = 50'),w:'כי עדיין יש '+K('3')+' חברים. רק הכסף גדל.'},
 {s:'הממוצע עלה: '+M('40 → 50'),w:'כי כל אחד קיבל עוד 10. לכן גם הממוצע עלה ב־10.'}],
 mine:'לחשוב שהממוצע עלה ב־30. את ה־30 מחלקים בין 3 חברים.'};
/* ---- המנוע ---- */
var cur=null,box=null;
function el(h){var d=document.createElement('div');d.innerHTML=h;return d.firstElementChild||d.children[0]}
function draw(){var e=cur.e,i=cur.i,sc=box.querySelector('.sc'),vis=box.querySelector('.vis');
 [].forEach.call(sc.querySelectorAll('.st'),function(x){x.classList.add('old')});
 if(i<e.st.length){var s=e.st[i];
  var v=null;for(var j=i;j>=0;j--)if(e.st[j].v){v=e.st[j].v;break}
  if(e.st[i].v||i===0)vis.innerHTML=v||'<div class="vcap">'+e.tt+'</div>';
  sc.appendChild(el('<div class="st"><div class="lb">צעד '+(i+1)+': מה עשינו?</div><div class="say">'+s.s+'</div><div class="wy"><b class="l">למה? </b>'+s.w+'</div></div>'));}
 else{if(e.mine)sc.appendChild(el('<div class="mine"><b>⚠ מוקש: </b>'+e.mine+'</div>'));
  sc.appendChild(el('<div class="idea"><span>הרעיון: </span>'+e.idea+'</div>'))}
 var last=i>=e.st.length,nx=box.querySelector('.nx');
 nx.textContent=last?'הבנתי ✓':(i===e.st.length-1?'לרעיון ▸':'הצעד הבא ▸');nx.classList.toggle('dn',last);
 box.querySelector('.cnt').textContent=last?'':(i+1)+' / '+e.st.length;
 setTimeout(function(){sc.scrollTop=sc.scrollHeight},60)}
function close(){if(box){box.remove();box=null;cur=null;document.removeEventListener&&document.removeEventListener('keydown',key)}}
function key(ev){if(ev.key==='Escape')close();else if(ev.key==='Enter'||ev.key===' '||ev.key==='ArrowLeft'){ev.preventDefault();box.querySelector('.nx').click()}}
function open(k){var e=X[k]||X.mean;close();
 if(!document.querySelector('#axcss')){var st=document.createElement('style');st.id='axcss';st.textContent=css;(document.head||document.body).appendChild(st)}
 box=el('<div id="ax" role="dialog" aria-modal="true" aria-label="הסבר מונפש"><div class="bd"><div class="hd"><span class="chip">נושא: '+e.tp+'</span><span class="ttl">'+e.tt+'</span><button class="x" aria-label="סגירה">✕</button></div><div class="vis"></div><div class="sc"></div><div class="ft"><button class="nx"></button><button class="rs">מהתחלה</button><span class="cnt"></span></div></div></div>');
 document.body.appendChild(box);cur={e:e,i:0};
 box.querySelector('.x').onclick=close;box.onclick=function(ev){if(ev.target===box)close()};
 box.querySelector('.nx').onclick=function(){if(cur.i>=cur.e.st.length)return close();cur.i++;draw()};
 box.querySelector('.rs').onclick=function(){box.querySelector('.sc').innerHTML='';cur.i=0;draw()};
 document.addEventListener('keydown',key);draw()}
window.AX={open:open,close:close,keys:function(){return Object.keys(X)},X:X};
})();
