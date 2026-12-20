/* הקראה בקול: כבויה עד שהילד לוחץ על הרמקול. בוחר את הקול העברי הטבעי ביותר במכשיר. ערכה: רוני מודן */
(function(){
var SS=window.speechSynthesis,best=null;
function score(v){if(!/^he|^iw/i.test(v.lang))return -1;var n=v.name||'',s=100;
 if(/Natural|Neural|Online|Enhanced|Premium/i.test(n))s+=40;if(/Google/i.test(n))s+=25;if(/Carmit|Asaf|Hila|Avri/i.test(n))s+=15;if(v.localService===false)s+=5;return s;}
function pick(){if(!SS)return;var b=-1;best=null;SS.getVoices().forEach(function(v){var c=score(v);if(c>b){b=c;best=v;}});}
if(SS){pick();if(SS.addEventListener)SS.addEventListener('voiceschanged',pick);else SS.onvoiceschanged=pick;}
function clean(t){return String(t).replace(/[\u200e\u200f\u2066-\u2069]/g,'').replace(/∢/g,'זווית ').replace(/°/g,' מעלות')
 .replace(/(^|[\s(=:])[−-](\d)/g,'$1מינוס $2').replace(/\s[−-]\s/g,' פחות ').replace(/[·×]/g,' כפול ').replace(/\|/g,' ').replace(/[★✅📱🏁🔊👀⬇←]/g,' ').replace(/\s+/g,' ').trim();}
window.roniVoice=function(){if(!best)pick();return best;};
window.roniSay=function(text,btn){if(!SS)return false;if(SS.speaking){SS.cancel();if(btn)btn.classList.remove('on');return true;}
 var u=new SpeechSynthesisUtterance(clean(text));u.lang='he-IL';var v=window.roniVoice();if(v)u.voice=v;u.rate=0.95;u.pitch=1;
 if(btn){btn.classList.add('on');u.onend=u.onerror=function(){btn.classList.remove('on');};}SS.speak(u);return true;};
window.roniSpk=function(getText,label){var b=document.createElement('button');b.type='button';b.className='spk';b.setAttribute('aria-label',label||'הקראה בקול');b.textContent='🔊';
 b.onclick=function(e){e.preventDefault();e.stopPropagation();window.roniSay(typeof getText==='function'?getText():getText,b);};return b;};
var st=document.createElement('style');st.textContent='.spk{all:unset;cursor:pointer;display:inline-grid;place-items:center;width:38px;height:38px;border-radius:50%;background:#fffdf8;border:1.5px solid #cfc6b3;font-size:18px;margin-inline-start:8px;vertical-align:middle;flex:0 0 auto}.spk.on{border-color:#2f6fa8;background:#e8eef5}';
document.head.appendChild(st);
})();
