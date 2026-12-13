/* ---- המעבדה החיה (נוסח ב׳) · ערכה: רוני מודן · שחקים ----
   מסך אחד קבוע לכל מדד. כל לחיצה משנה את הגרף, הצבע והמשפט באותו מסך. בלי מעבר מסכים, בלי גלילה.
   LAB.mount(el,'mean'|'mode'|'rel'|'median'). הגודל לפי font-size של el (טלפון 16px, מצגת 34px).
   משפט: עד 40 תווים. למה: עד 60 תווים. משפט ארוך יותר נכשל בבדיקה (LAB.long). */
(function(){
var LIM={say:40,why:60},LONG=[];
var css='\
.lb{direction:rtl;height:100%;display:flex;flex-direction:column;gap:.35em;color:#1F2A44;box-sizing:border-box;padding:.45em .55em;background:#FDFEFF;border-radius:.8em;overflow:hidden;position:relative;font-family:inherit}\
.lb *{box-sizing:border-box}\
.lb-hd{display:flex;align-items:center;gap:.5em;flex:none}\
.lb-chip{font-weight:900;font-size:.85em;color:#fff;border-radius:999px;padding:.12em .8em}\
.lb-rule{font-weight:800;font-size:.9em}\
.lb-plot{position:relative;flex:1;min-height:5em;margin:1.4em .1em 1.6em;border-bottom:.15em solid #1F2A44}\
.lb-bar{position:absolute;bottom:0;border-radius:.3em .3em 0 0;background:#9FB3CF;transition:height .9s ease,background .3s}\
.lb-bar.new{background:#E8A23A}\
.lb-v{position:absolute;background:#FDFEFF;z-index:4;padding:0 .15em;border-radius:.2em;transform:translate(-50%,-112%);font-weight:900;font-size:.9em;white-space:nowrap;direction:ltr;transition:bottom .9s ease}\
.lb-n{position:absolute;bottom:-1.5em;transform:translateX(-50%);font-size:.75em;font-weight:700;color:#5B6B82;white-space:nowrap}\
.lb-line{position:absolute;left:0;right:0;border-top:.2em dashed #2563C9;transition:bottom .9s ease;z-index:3}\
.lb-line b{position:absolute;left:0;width:17%;top:-.7em;font-size:.75em;line-height:1.1;color:#2563C9;background:#FDFEFF;text-align:center;white-space:normal}\
.lb-old{position:absolute;left:0;right:0;border-top:.14em dashed #9AA6B8;z-index:2}\
.lb-pc{position:absolute;border-radius:.2em;transition:left 1s ease,bottom 1s ease;z-index:4}\
.lb-pc.up{background:#E8A23A;border:.12em solid #B86E00}\
.lb-pc.dn{background:#0b5fa5;border:.12em solid #073E6E}\
.lb-gap{position:absolute;border:.12em dashed #0b5fa5;border-bottom:none;z-index:1}\
.lb-cd{position:absolute;border-radius:.35em;background:#fff;border:.12em solid #9FB3CF;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.05;transition:left .8s ease,bottom .8s ease,background .3s,border-color .3s;font-weight:900;font-size:.85em;overflow:hidden}\
.lb-cd small{font-size:.85em;font-weight:700;color:#5B6B82}\
.lb-cd.cov small{color:transparent;background:#5B6B82;border-radius:.2em;width:70%;height:.5em;overflow:hidden}\
.lb-cd.md{background:#D93B30;border-color:#9E2018;color:#fff}\
.lb-cd.fq{background:#2563C9;border-color:#163E86;color:#fff}\
.lb-cd.al{border-color:#C77A00;box-shadow:0 0 0 .1em #C77A00}\
.lb-cd.flip{animation:lbFlip .6s}\
@keyframes lbFlip{50%{transform:rotateX(90deg)}}\
.lb-cnt{position:absolute;transform:translate(-50%,-110%);font-weight:900;font-size:1.2em;animation:lbFlip .6s}\
.lb-tag{position:absolute;transform:translate(-50%,-330%);color:#fff;font-weight:900;font-size:.8em;border-radius:999px;padding:.05em .6em;white-space:nowrap;z-index:6}\
.lb-col{position:absolute;bottom:-1.45em;transform:translateX(-50%);font-weight:800;font-size:.9em;white-space:nowrap;direction:ltr}\
.lb-pm{position:absolute;bottom:-3.5em;transform:translateX(-50%);display:flex;gap:.2em;z-index:5}\
.lb-pm button{font:inherit;font-weight:900;font-size:1em;line-height:1.2;min-width:1.7em;min-height:1.7em;padding:0;border-radius:.45em;border:.1em solid #1F2A44;background:#fff;color:#1F2A44;cursor:pointer}\
.lb-ban{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);font-weight:900;font-size:2.2em;white-space:nowrap;z-index:9;pointer-events:none;text-align:center;line-height:1.05;animation:lbBan 2.2s forwards}\
.lb-ban i{display:block;font-style:normal;font-size:.45em}\
@keyframes lbBan{0%{transform:translate(-50%,-50%) rotateY(90deg) scale(.4);opacity:0}25%{transform:translate(-50%,-50%) rotateY(0) scale(1.1);opacity:1}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-50%) scale(1)}}\
.lb-fr{flex:none;text-align:center;font-weight:900;font-size:1.5em;direction:ltr;min-height:1.3em}\
.lb-fr .f{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1}\
.lb-fr .f span:first-child{border-bottom:.08em solid #1F2A44;padding:0 .2em}\
.lb-txt{flex:none;min-height:2.9em}\
.lb-say{font-size:1.15em;font-weight:900;line-height:1.3}\
.lb-why{font-size:.9em;line-height:1.3}\
.lb-why b{color:#178A4C}\
.lb .m{direction:ltr;unicode-bidi:isolate;display:inline-block;white-space:nowrap}\
.lb .k{color:#C77A00;font-weight:900}\
.lb .ok{color:#178A4C}.lb .no{color:#D93B30}.lb .bl{color:#2563C9}.lb .rd{color:#D93B30}\
.lb-ctl{flex:none;display:flex;flex-wrap:wrap;gap:.35em;justify-content:center}\
.lb-ctl button{font:inherit;font-weight:800;font-size:.95em;border-radius:.6em;padding:.35em .7em;min-height:2.4em;cursor:pointer;border:.1em solid #1F2A44;background:#fff;color:#1F2A44}\
.lb-ctl button.v{direction:ltr}\
.lb-ctl button.on{background:#1F2A44;color:#fff}\
.lb-ctl button.mk{border-style:dashed}\
.lb-fr:empty{display:none}\
@media(max-width:520px){.lb-row{flex-direction:column;gap:.15em}.lb-c{display:flex;gap:.6em;justify-content:center;align-items:baseline;width:62%;padding:.1em}.lb-c small{display:inline}.lb-c.mid{transform:scale(1.06)}}\
.lb-row{flex:1;display:flex;align-items:center;justify-content:center;gap:.3em;direction:ltr}\
.lb-c{min-width:2.8em;padding:.35em .15em;text-align:center;border-radius:.5em;border:.12em solid #D3DBE6;background:#fff;font-weight:900;transition:all .5s;line-height:1.1}\
.lb-c small{display:block;font-size:.7em;font-weight:700;color:#5B6B82}\
.lb-c.mid{border-color:#178A4C;background:#E7F6EC;color:#178A4C;transform:scale(1.15)}\
.lb-c.fade{opacity:.35}\
';
function f(n){return Math.round(n).toLocaleString('en-US')}
function M(s){return '<span class="m">'+s+'</span>'}
function K(s){return '<span class="k">'+s+'</span>'}
function E(h){var d=document.createElement('div');d.innerHTML=h;return d.firstElementChild}
function plain(h){return String(h||'').replace(/<[^>]*>/g,'')}
var T=[];function later(fn,ms){T.push(setTimeout(fn,ms))}function stop(){T.forEach(clearTimeout);T=[]}
function frame(root,chip,col,rule){root.innerHTML='';var b=E('<div class="lb"><div class="lb-hd"><span class="lb-chip" style="background:'+col+'">'+chip+'</span><span class="lb-rule">'+rule+'</span></div><div class="lb-body" style="flex:1;display:flex;flex-direction:column;min-height:0"></div><div class="lb-txt"><div class="lb-say"></div><div class="lb-why"></div></div><div class="lb-ctl"></div></div>');root.appendChild(b);return b}
function say(b,s,w){var a=plain(s),c=plain(w);if(a.length>LIM.say||c.length>LIM.why)LONG.push(a+' | '+c);b.querySelector('.lb-say').innerHTML=s||'';b.querySelector('.lb-why').innerHTML=w?'<b>למה? </b>'+w:''}
function ctl(b,list){var c=b.querySelector('.lb-ctl');c.innerHTML='';var out=[];list.forEach(function(x){var t=document.createElement('button');t.type='button';t.innerHTML=x[0];if(x[2])t.className=x[2];t.onclick=function(){stop();x[1](t)};c.appendChild(t);out.push(t)});return out}
function ban(plot,txt,col){var o=plot.querySelector('.lb-ban');if(o)o.remove();plot.appendChild(E('<div class="lb-ban" style="color:'+col+'"><i>שימו לב!</i>'+txt+'</div>'))}

/* ===== ממוצע: מסך אחד. מוסיפים עובד, והעודף נשפך על כולם ===== */
function mean(root){
 var MAXV=44000,MU=15000,REAL=[10000,12000,18000,20000],NM=['דנה','יוסי','מאיה','עומר','חדש'];
 var b=frame(root,'ממוצע','#0b5fa5','ממוצע = מחלקים שווה בין כולם');
 var plot=E('<div class="lb-plot"></div>');b.querySelector('.lb-body').appendChild(plot);
 var W=12.5,X0=20,ST=16;function L(i){return (X0+i*ST)+'%'}function C(i){return (X0+i*ST+W/2)+'%'}function P(v){return (100*v/MAXV)+'%'}
 var bar=[],val=[],nm=[],ex=[];
 for(var i=0;i<5;i++){bar.push(plot.appendChild(E('<div class="lb-bar" style="left:'+L(i)+';width:'+W+'%;height:0"></div>')));
  val.push(plot.appendChild(E('<div class="lb-v" style="left:'+C(i)+';bottom:0"></div>')));
  nm.push(plot.appendChild(E('<div class="lb-n" style="left:'+C(i)+'">'+NM[i]+'</div>')))}
 var line=plot.appendChild(E('<div class="lb-line"><b></b></div>'));
 function wipe(){ex.forEach(function(x){x.remove()});ex=[]}
 function add(h){var e=plot.appendChild(E(h));ex.push(e);return e}
 function setB(i,v,cls){bar[i].style.height=P(v);val[i].style.bottom=P(v);val[i].textContent=v?f(v):'';if(cls!=null)bar[i].className='lb-bar'+cls}
 function setL(v){line.style.bottom=P(v);line.firstChild.textContent='ממוצע '+f(v)}
 function base(eq){wipe();for(var i=0;i<4;i++)setB(i,eq?MU:REAL[i],'');setB(4,0,'');nm[4].style.visibility='hidden';setL(MU)}
 var bt;
 function sel(k){bt.forEach(function(x,j){x.classList.toggle('on',j===k)})}
 function real(){base(false);sel(0);say(b,'השכר של 4 עובדים. הממוצע: '+K('15,000'),'כל הכסף: '+M('60,000')+'. מחלקים ל־'+K('4')+': '+M('15,000')+'.')}
 function share(){base(true);sel(1);say(b,'מחלקים שווה: כל אחד '+K('15,000'),'כי זה הממוצע: אותו סכום, מחולק שווה.')}
 function hire(x,k){base(true);sel(k);nm[4].style.visibility='visible';setB(4,x,' new');
  var d=Math.abs(x-MU),p=d/5,nw=(4*MU+x)/5;
  if(x===MU){say(b,'נוסף עובד עם 15,000. <span class="ok">הממוצע לא זז.</span>','כי הוא מקבל בדיוק את הממוצע.');return}
  if(x>MU){say(b,'נוסף עובד. יש לו יותר: '+K(f(d)),'כי '+M(f(x)+' − 15,000 = '+f(d))+'.');
   later(function(){setB(4,MU);var pc=[];for(var i=0;i<5;i++)pc.push(add('<div class="lb-pc up" style="left:'+L(4)+';width:'+W+'%;bottom:'+P(MU+i*p)+';height:'+P(p)+'"></div>'));
    later(function(){pc.forEach(function(e,i){e.style.left=L(i);e.style.bottom=P(MU)})},60);
    say(b,'נשפך על כולם: '+M(f(d)+' : '+K('5')+' = '+f(p)),'כי עכשיו יש '+K('5')+' עובדים. כל אחד מקבל עוד '+f(p)+'.')},2200)}
  else{add('<div class="lb-gap" style="left:'+L(4)+';width:'+W+'%;bottom:'+P(x)+';height:'+P(d)+'"></div>');
   say(b,'נוסף עובד. חסר לו: '+K(f(d)),'כי '+M('15,000 − '+f(x)+' = '+f(d))+'.');
   later(function(){var pc=[];for(var i=0;i<4;i++){setB(i,MU-p);pc.push(add('<div class="lb-pc dn" style="left:'+L(i)+';width:'+W+'%;bottom:'+P(MU-p)+';height:'+P(p)+'"></div>'))}
    later(function(){pc.forEach(function(e,i){e.style.left=L(4);e.style.bottom=P(x+i*p)})},60);
    say(b,'כל אחד נותן '+K(f(p)),'כי '+M(f(d)+' : '+K('5')+' = '+f(p))+'. החדש עולה ל־'+f(nw)+'.')},2200)}
  later(function(){wipe();for(var i=0;i<5;i++)setB(i,nw,i===4?' new':'');add('<div class="lb-old" style="bottom:'+P(MU)+'"></div>');setL(nw);
   say(b,'הממוצע '+(x>MU?'<span class="ok">עלה</span>':'<span class="no">ירד</span>')+' ל־'+K(f(nw)),'בדיקה: '+M(f(4*MU+x)+' : '+K('5')+' = '+f(nw))+'.')},4400)}
 bt=ctl(b,[['השכר',real],['חלקו שווה',share],['+ 15,000',function(){hire(15000,2)},'v'],['+ 40,000',function(){hire(40000,3)},'v'],['+ 5,000',function(){hire(5000,4)},'v']]);
 real()}

/* ===== ערימות: שכיח ושכיחות יחסית (עובד = כרטיס, שכר = עמודה) ===== */
var PEOPLE=[['דנה',7000],['יוסי',9000],['מאיה',7000],['עומר',10000],['נועה',8000],['איתי',7000],['שירה',6000],['רון',8000],['טל',9000],['גיל',10000]];
var SAL=[6000,7000,8000,9000,10000],MX=6;
function stacks(root,chip,col,rule){
 var b=frame(root,chip,col,rule),body=b.querySelector('.lb-body');
 var fr=body.appendChild(E('<div class="lb-fr"></div>'));
 var plot=body.appendChild(E('<div class="lb-plot" style="margin-bottom:4.2em;border-bottom-color:transparent"></div>'));
 var W=16,X0=2,ST=19.5,H=100/7.6;function L(i){return (X0+i*ST)+'%'}function C(i){return (X0+i*ST+W/2)+'%'}
 var S={plot:plot,fr:fr,b:b,cards:[],stacked:false,cov:false,mark:null};
 S.reset=function(){plot.innerHTML='';fr.innerHTML='';S.cards=[];S.stacked=false;S.cov=false;
  PEOPLE.forEach(function(p){S.addCard(p[0],p[1])});S.layout()};
 S.addCard=function(n,s){var c=plot.appendChild(E('<div class="lb-cd'+(S.cov?' cov':'')+'"><small>'+n+'</small>'+f(s)+'</div>'));c.style.width=W+'%';c.style.height=(H*0.92)+'%';c.style.left='40%';c.style.bottom='0';S.cards.push({el:c,s:s,n:n});return c};
 S.count=function(){return SAL.map(function(s){return S.cards.filter(function(c){return c.s===s}).length})};
 S.layout=function(){var k={};S.cards.forEach(function(c,i){var e=c.el;
   if(S.stacked){var j=SAL.indexOf(c.s);k[j]=(k[j]||0);e.style.left=L(j);e.style.bottom=(k[j]*H)+'%';k[j]++}
   else{var r=Math.floor(i/5),q=i%5;e.style.left=L(q);e.style.bottom=((3.6-r*1.4)*H)+'%'}});
  [].forEach.call(plot.querySelectorAll('.lb-cnt,.lb-col,.lb-pm,.lb-tag'),function(x){x.remove()});
  if(!S.stacked)return;var cn=S.count();
  SAL.forEach(function(s,j){plot.appendChild(E('<div class="lb-col" style="left:'+C(j)+'">'+f(s)+'</div>'));
   plot.appendChild(E('<div class="lb-cnt" style="left:'+C(j)+';bottom:'+(cn[j]*H)+'%">'+cn[j]+'</div>'));
   var pm=plot.appendChild(E('<div class="lb-pm" style="left:'+C(j)+'"><button type="button" aria-label="פחות עובד">−</button><button type="button" aria-label="עוד עובד">+</button></div>'));
   pm.children[0].onclick=function(){var i=-1;for(var x=S.cards.length-1;x>=0;x--)if(S.cards[x].s===s){i=x;break}if(i<0||S.cards.length<2)return;S.cards[i].el.remove();S.cards.splice(i,1);S.layout();S.after&&S.after(j,-1)};
   pm.children[1].onclick=function(){if(cn[j]>=MX)return;S.addCard('חדש',s);S.layout();S.after&&S.after(j,1)}})};
 S.cover=function(){S.cov=true;S.cards.forEach(function(c){c.el.classList.add('cov')})};
 S.stack=function(){S.cover();S.stacked=true;S.layout();S.cards.forEach(function(c){c.el.classList.remove('flip');void c.el.offsetWidth;c.el.classList.add('flip')})};
 S.tag=function(j,txt,col){var cn=S.count();plot.appendChild(E('<div class="lb-tag" style="left:'+C(j)+';bottom:'+(cn[j]*H)+'%;background:'+col+'">'+txt+'</div>'))};
 return S}

function mode(root){
 var S=stacks(root,'שכיח','#D93B30','שכיח = השכר שחוזר הכי הרבה פעמים'),b=S.b,on=false,bt;
 function sel(k){bt.forEach(function(x,j){x.classList.toggle('on',j===k)})}
 function mark(){S.cards.forEach(function(c){c.el.classList.remove('md')});[].forEach.call(S.plot.querySelectorAll('.lb-tag'),function(x){x.remove()});
  var cn=S.count(),top=Math.max.apply(null,cn),ts=[];cn.forEach(function(c,j){if(c===top)ts.push(j)});
  var ne=cn.filter(function(c){return c>0}).length;if(ts.length===ne){say(b,'אין שכיח.','כי כל שכר חוזר אותו מספר פעמים.');return}
  ts.forEach(function(j){S.cards.forEach(function(c){if(c.s===SAL[j])c.el.classList.add('md')});S.tag(j,'השכיח','#D93B30')});
  if(ts.length>1)say(b,'<span class="rd">יש '+ts.length+' שכיחים.</span>','כי לכל אחד מהם '+K(top)+' עובדים, הכי הרבה.');
  else say(b,'<span class="rd">השכיח: '+f(SAL[ts[0]])+' ₪</span>','כי '+K(top)+' עובדים מקבלים '+f(SAL[ts[0]])+'. זה הכי הרבה.')}
 S.after=function(){S.layout();if(on)mark();else say(b,'השתנה מספר העובדים.','גובה העמודה = כמה עובדים מקבלים את השכר.')};
 function s0(){on=false;S.reset();sel(-1);say(b,'10 עובדים. מה השכיח?','מתחילים בשלב 1.')}
 function s1(){on=false;S.reset();S.cover();sel(0);say(b,'מכסים את השמות.','כי השכיח הוא שכר, לא בן אדם.')}
 function s2(){on=false;if(!S.cov)S.reset();S.cards.forEach(function(c){c.el.classList.remove('md')});S.stack();sel(1);say(b,'סופרים: כמה פעמים כל שכר?','כל עמודה = שכר אחד. הגובה = כמה עובדים.')}
 function s3(){if(!S.stacked)S.stack();on=true;sel(2);ban(S.plot,'שכיח','#D93B30');later(mark,500)}
 function trap(){if(!S.stacked)S.stack();on=true;mark();sel(3);var cn=S.count(),j=cn.indexOf(Math.max.apply(null,cn));if(cn.filter(function(c){return c===cn[j]}).length===cn.filter(function(c){return c>0}).length)return;
  say(b,'השכיח הוא דנה? <span class="no">לא!</span>','השכיח הוא שכר: '+M(f(SAL[j])+' ₪')+'. לא בן אדם.')}
 bt=ctl(b,[['1 מכסים שמות',s1],['2 סופרים',s2],['3 בוחרים',s3],['מוקש',trap,'mk'],['מהתחלה',s0]]);
 s0()}

function rel(root){
 var S=stacks(root,'שכיחות יחסית','#C77A00','כמה פעמים? ומתוך כמה?'),b=S.b,st=0,tg=1,bt;
 function sel(k){bt.forEach(function(x,j){x.classList.toggle('on',j===k)})}
 function show(){S.cards.forEach(function(c){c.el.classList.toggle('fq',st>0&&c.s===SAL[tg]);c.el.classList.toggle('al',st>1)});
  [].forEach.call(S.plot.querySelectorAll('.lb-tag'),function(x){x.remove()});if(st)S.tag(tg,'שכיחות','#2563C9');
  var cn=S.count(),a=cn[tg],n=S.cards.length,pc=100*a/n,ex=Math.abs(pc-Math.round(pc))<1e-9;
  if(st===1){S.fr.innerHTML='';say(b,'השכיחות של '+f(SAL[tg])+': <span class="bl">'+a+' עובדים</span>','כי '+a+' עובדים מקבלים '+f(SAL[tg])+'. סופרים.')}
  if(st===2){S.fr.innerHTML='<span class="f"><span class="bl">'+a+'</span><span class="k">'+n+'</span></span> = '+(ex?'':'≈ ')+Math.round(pc)+'%';
   say(b,'<span class="bl">'+a+'</span> מתוך <span class="k">'+n+'</span> עובדים','מחלקים ב־'+K(n)+', כי שואלים: מתוך כל העובדים.')}}
 S.after=function(){S.layout();if(st)show();else say(b,'השתנה מספר העובדים.','')};
 function s0(){st=0;tg=1;S.reset();sel(-1);say(b,'10 עובדים. כמה מקבלים 7,000?','מתחילים בשלב 1.')}
 function s1(){if(!S.stacked)S.stack();st=1;sel(0);ban(S.plot,'שכיחות','#2563C9');later(show,500)}
 function s2(){if(!S.stacked)S.stack();st=2;sel(1);ban(S.plot,'שכיחות יחסית','#C77A00');later(show,500)}
 function trap(){if(!S.stacked)S.stack();st=2;show();sel(2);var cn=S.count();say(b,cn[tg]+' חלקי '+f(SAL[tg])+'? <span class="no">לא!</span>','מחלקים במספר העובדים: '+cn[tg]+' מתוך '+S.cards.length+'.')}
 bt=ctl(b,[['1 שכיחות',s1],['2 שכיחות יחסית',s2],['מוקש',trap,'mk'],['מהתחלה',s0]]);
 S.plot.addEventListener('click',function(e){var c=e.target.closest&&e.target.closest('.lb-col');if(!c||!st)return;tg=SAL.indexOf(+c.textContent.replace(/,/g,''));show()});
 s0()}

/* ===== חציון: מסדרים, מוצאים אמצע ===== */
function median(root){
 var P0=[['דנה',9000],['יוסי',6000],['עומר',40000],['נועה',7000],['מאיה',8000]],P=P0.slice(),sorted=false,mid=false,bt;
 var b=frame(root,'חציון','#178A4C','חציון = השכר שבאמצע, אחרי שמסדרים');
 var row=b.querySelector('.lb-body').appendChild(E('<div class="lb-row"></div>'));
 function sel(k){bt.forEach(function(x,j){x.classList.toggle('on',j===k)})}
 function idx(){var n=P.length;return n%2?[(n-1)/2,(n-1)/2]:[n/2-1,n/2]}
 function draw(){if(sorted)P.sort(function(a,c){return a[1]-c[1]});var m=idx();row.innerHTML='';
  P.forEach(function(p,i){var on=mid&&sorted&&(i===m[0]||i===m[1]);row.appendChild(E('<div class="lb-c'+(on?' mid':(mid&&sorted?' fade':''))+'">'+f(p[1])+'<small>'+p[0]+'</small></div>'))})}
 function val(){var m=idx();return (P[m[0]][1]+P[m[1]][1])/2}
 function tell(){var m=idx(),n=P.length;
  if(n%2)say(b,'<span class="ok">החציון: '+f(val())+' ₪</span>','לפניו '+K((n-1)/2)+' ואחריו '+K((n-1)/2)+'.');
  else say(b,'<span class="ok">החציון: '+f(val())+' ₪</span>',M('('+f(P[m[0]][1])+' + '+f(P[m[1]][1])+') : '+K('2'))+', כי יש '+K('2')+' באמצע.')}
 function s0(){P=P0.slice();sorted=false;mid=false;draw();sel(-1);say(b,'5 עובדים. מה החציון?','מתחילים בשלב 1.')}
 function s1(){sorted=true;mid=false;draw();sel(0);say(b,'מסדרים מהקטן לגדול.','כי בלי סדר אין אמצע.')}
 function s2(){sorted=true;mid=true;draw();sel(1);tell()}
 function addv(v,k){P=P0.slice();P.push(['חדש',v]);sorted=true;mid=true;draw();sel(k);say(b,'<span class="ok">החציון: '+f(val())+' ₪</span>','היה 8,000. זז רק קצת, כי האמצע זז במקום אחד.')}
 function trap(){sorted=true;mid=true;draw();sel(4);var m=idx();say(b,'החציון הוא '+P[m[0]][0]+'? <span class="no">לא!</span>','החציון הוא השכר: '+M(f(val())+' ₪')+'. לא בן אדם.')}
 bt=ctl(b,[['1 מסדרים',s1],['2 האמצע',s2],['+ 40,000',function(){addv(40000,2)},'v'],['+ 5,000',function(){addv(5000,3)},'v'],['מוקש',trap,'mk'],['מהתחלה',s0]]);
 s0()}

var LABS={mean:mean,mode:mode,rel:rel,median:median};
function mount(root,k){if(!document.getElementById('lbcss')){var s=document.createElement('style');s.id='lbcss';s.textContent=css;(document.head||document.body).appendChild(s)}stop();(LABS[k]||mean)(root)}
window.LAB={mount:mount,keys:['mean','mode','rel','median'],names:{mean:'ממוצע',mode:'שכיח',rel:'שכיחות יחסית',median:'חציון'},long:LONG,LIM:LIM};
})();
