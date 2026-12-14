/* קול ומוסיקה למצגת (מפעל המצגות · ערכה: רוני מודן · שחקים)
   קול: הקול העברי של המחשב (speechSynthesis), שורה בכל כניסה לשקופית ואחרי כל לחיצה. עובד גם בלי אינטרנט אם במחשב מותקן קול עברי.
   מוסיקה: מנגינת רקע שקטה שנוצרת בדפדפן (Web Audio). אין קובץ ואין זכויות יוצרים, ולכן עובדת גם בעותק בלי אינטרנט.
   כפתורים: "קול" ו"מוסיקה" בסרגל למטה. ההגדרה נשמרת במחשב. */
(function(){
var NARR=window.__NARR||{}, LS=window.localStorage, V={on:true,mu:true,voice:null,ready:false,armed:false};
try{if(LS.getItem('deckVoice')==='0')V.on=false;if(LS.getItem('deckMusic')==='0')V.mu=false}catch(e){}
var bar=document.getElementById('bar');
function mk(id,txt){var b=document.createElement('button');b.id=id;b.textContent=txt;bar.insertBefore(b,bar.children[2]);return b}
var bv=mk('bvoice',''),bm=mk('bmusic','');
function label(){bv.textContent=(V.on?'🔊':'🔇')+' קול';bm.textContent=(V.mu?'🎵':'🔕')+' מוסיקה';bv.style.opacity=V.on?.95:.6;bm.style.opacity=V.mu?.95:.6}
label();
var toast=document.createElement('div');toast.style.cssText='position:fixed;bottom:64px;left:10px;max-width:60vw;font:600 17px Heebo,Arial,sans-serif;background:#fffaf0;color:#22264a;border-radius:12px;padding:10px 14px;z-index:10;direction:rtl;display:none';document.body.appendChild(toast);
function tell(t){toast.textContent=t;toast.style.display='block';clearTimeout(tell.t);tell.t=setTimeout(function(){toast.style.display='none'},6000)}
/* ---- קול ---- */
var SS=window.speechSynthesis;
function pick(){if(!SS)return;var vs=SS.getVoices().filter(function(v){return /^(he|iw)/i.test(v.lang)});if(!vs.length)return;
 var rank=function(v){var n=v.name;return /natural|online|neural/i.test(n)?0:/google/i.test(n)?1:/hila|asaf|avri|carmit/i.test(n)?2:3};
 vs.sort(function(a,b){return rank(a)-rank(b)});V.voice=vs[0];V.ready=true}
if(SS){pick();SS.onvoiceschanged=pick}
var speaking=0;
function say(t){if(!SS)return;SS.cancel();speaking=0;duck(false);if(!V.on||!V.armed||!t)return;
 if(!V.ready){pick();if(!V.ready){tell('בדפדפן הזה אין קול עברי. פתחו את המצגת בדפדפן Edge (אדג׳), שם יש קול עברי טבעי בחינם.');return}}
 var parts=t.replace(/…/g,'.').split(/(?<=[.?!])\s+/).filter(Boolean);
 parts.forEach(function(p){var u=new SpeechSynthesisUtterance(p);u.lang=V.voice.lang;u.voice=V.voice;u.rate=.92;u.pitch=1;
  u.onstart=function(){speaking++;duck(true)};u.onend=u.onerror=function(){speaking=Math.max(0,speaking-1);if(!speaking)duck(false)};SS.speak(u)})}
window.__deckSay=function(sid,step){var a=NARR[sid];say(a&&a[step])};
window.__deckStop=function(){if(SS)SS.cancel();duck(false)};
/* ---- מוסיקה: אקורדים רכים בלולאה (לה מינור, פה, דו, סול) ---- */
var AC=null,master=null,timer=null,hold=false;
var CH=[[57,60,64],[53,57,60],[48,55,64],[55,59,62]],ci=0,LEN=6.4;
function hz(m){return 440*Math.pow(2,(m-69)/12)}
function chord(t){var c=CH[ci++%CH.length];c.concat([c[0]-12]).forEach(function(m,k){[0,4].forEach(function(det){var o=AC.createOscillator(),g=AC.createGain();o.type=k===3?'sine':'triangle';o.frequency.value=hz(m);o.detune.value=det;
  var pk=k===3?.22:.12;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pk,t+1.8);g.gain.setValueAtTime(pk,t+LEN-1.2);g.gain.linearRampToValueAtTime(0,t+LEN+1.4);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+LEN+1.6)})})}
function music(on){try{if(on){if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();var lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;master=AC.createGain();master.gain.value=0;master.connect(lp);lp.connect(AC.destination)}
  AC.resume();if(!timer){var t0=AC.currentTime+.1;chord(t0);timer=setInterval(function(){chord(AC.currentTime+.05)},LEN*1000)}duck(speaking>0)}
 else if(AC){master.gain.cancelScheduledValues(AC.currentTime);master.gain.setTargetAtTime(0,AC.currentTime,.3);clearInterval(timer);timer=null}}catch(e){}}
function duck(d){if(!AC||!master||!timer)return;var g=hold?0:(d?.018:.06);master.gain.cancelScheduledValues(AC.currentTime);master.gain.setTargetAtTime(g,AC.currentTime,.4)}
/* ---- סרטון: מוסיקה וקול עוצרים ---- */
[].forEach.call(document.querySelectorAll('#deck video'),function(v){v.addEventListener('play',function(){if(SS)SS.cancel();hold=true;duck(false)});
 ['pause','ended'].forEach(function(e){v.addEventListener(e,function(){hold=false;duck(false)})})});
/* ---- הפעלה: דפדפנים מאשרים קול רק אחרי לחיצה, ולכן מסך פתיחה אחד ---- */
var gate=document.createElement('button');gate.id='gate';gate.textContent='▶ מתחילים (עם קול ומוסיקה)';
gate.style.cssText='position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:20;font:800 20px Rubik,Heebo,Arial,sans-serif;background:#fffaf0;color:#22264a;border:4px solid #f2b705;border-radius:18px;padding:10px 22px;white-space:nowrap;cursor:pointer;box-shadow:0 10px 40px rgba(0,0,0,.4);direction:rtl';
document.body.appendChild(gate);
function arm(ev){if(V.armed)return;V.armed=true;gate.remove();if(V.mu)music(true);if(window.__deckHere)window.__deckHere();if(ev){ev.preventDefault();ev.stopPropagation()}}
gate.addEventListener('click',arm);
addEventListener('pointerdown',function(e){if(!V.armed&&e.target!==gate){V.armed=true;gate.remove();if(V.mu)music(true);}},true);
addEventListener('keydown',function(e){if(!V.armed&&['ArrowLeft','PageDown',' ','Enter'].indexOf(e.key)>-1){arm();e.preventDefault();e.stopImmediatePropagation()}},true);
bv.onclick=function(e){e.stopPropagation();V.on=!V.on;try{LS.setItem('deckVoice',V.on?'1':'0')}catch(_){}label();if(!V.on&&SS)SS.cancel();else if(window.__deckHere)window.__deckHere()};
bm.onclick=function(e){e.stopPropagation();V.mu=!V.mu;try{LS.setItem('deckMusic',V.mu?'1':'0')}catch(_){}label();if(V.armed)music(V.mu)};
})();
