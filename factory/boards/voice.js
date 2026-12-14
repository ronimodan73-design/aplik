<script>
/* 🔊 הקראה בעברית (חינם, קול של המכשיר) — מסונכרן לכרטיס "מה עשינו / למה" ולמוקש */
(function(){
  var ON=false,last="",wait=false,was=false,heVoice=null;
  function pick(){ var v=speechSynthesis.getVoices().filter(function(x){return /^he|^iw/i.test(x.lang);}); heVoice=v[0]||null; }
  if(window.speechSynthesis){ pick(); speechSynthesis.onvoiceschanged=pick; }
  function heb(s){ return s.replace(/(\d)\s*:\s*(\d)/g,"$1 חלקי $2").replace(/:/g,",").replace(/[−-]/g," מינוס ").replace(/\+/g," פלוס ")
     .replace(/=/g," שווה ").replace(/·/g," כפול ").replace(/\|/g,",").replace(/½/g," וחצי").replace(/¼/g," ורבע").replace(/⅔/g," שני שלישים")
     .replace(/√/g," שורש ").replace(/³/g," בשלישית ").replace(/□/g," משבצת ").replace(/(^|[^a-z])a(?![a-z])/g,"$1 איי ").replace(/x²/g," איקס בריבוע ").replace(/x/g," איקס ").replace(/y/g," וואי ").replace(/²/g," בריבוע ").replace(/b(?![a-z])/g," בי ").replace(/[✓⇐()⚠—]/g," ").replace(/\s+/g," "); }
  var btn=document.createElement("button"); btn.id="voice"; btn.type="button"; btn.textContent="🔊 הקראה";
  var pl=document.querySelector(".player"); pl.insertBefore(btn,pl.firstChild); btn.style.display="none";
  var ava=document.getElementById("ava"), sub=document.getElementById("sub");
  function showSub(t){ if(!sub) return; t=String(t).replace(/:\s*\./g,":").replace(/&/g,"&amp;").replace(/</g,"&lt;");
    sub.innerHTML="<span>"+t.replace(/[−\-(]?[A-Za-z0-9(][A-Za-z0-9+\-−=×÷·:()., \/⇐⇒→✓½¼¾]*[A-Za-z0-9)✓½¼¾]|[A-Za-z0-9]/g,function(m){ m=m.replace(/⇐/g,"⇒"); return '<bdi dir="ltr">'+m.replace(/[½¼¾]/g,function(c){var F={"½":[1,2],"¼":[1,4],"¾":[3,4]}[c];return '<span class="hfr"><span>'+F[0]+"</span><span>"+F[1]+"</span></span>";})+"</bdi>"; })+"</span>"; }
  function talk(on){ if(ava) ava.classList.toggle("talking",!!on); }
  btn.onclick=function(){ if(!window.speechSynthesis && !Object.keys(MY).length){ btn.textContent="אין הקראה במכשיר"; return; }
    ON=!ON; btn.classList.toggle("on",ON); document.body.classList.toggle("subs",ON); if(sub) sub.textContent=""; btn.textContent=ON?"🔊 הקראה פועלת":"🔊 הקראה"; last=""; if(!ON){ speechSynthesis.cancel(); if(wait){wait=false; if(was) playing=true;} } else { var u=new SpeechSynthesisUtterance(" "); speechSynthesis.speak(u); } };
  function say(txt){ showSub(SUBS[txt]||txt); if(MY[txt]){ if(window.__au) window.__au.pause(); var au=new Audio(MY[txt]); window.__au=au; au.onplay=function(){talk(1)}; au.onended=function(){ talk(0); if(wait){ wait=false; if(was) playing=true; } }; au.play().catch(function(){}); setTimeout(function(){ if(ON && !au.ended && playing){ was=true; wait=true; playing=false; } },2600); return; }
    speechSynthesis.cancel(); var u=new SpeechSynthesisUtterance(heb(txt)); u.lang="he-IL"; if(heVoice) u.voice=heVoice; u.rate=0.95;
    u.onstart=function(){talk(1)}; u.onend=function(){ talk(0); if(wait){ wait=false; if(was) playing=true; } };
    speechSynthesis.speak(u);
    setTimeout(function(){ if(ON && speechSynthesis.speaking && playing){ was=true; wait=true; playing=false; } },2600); }
  var SUBS={}, MY={}, NAME=(location.pathname.split("/").pop()||"").replace(/\.html$/,"");
  try{ fetch("audio/"+NAME+"/voice.json").then(function(r){return r.ok?r.json():[]}).then(function(a){ (a||[]).forEach(function(it){ MY[it.text]="audio/"+NAME+"/"+it.file; if(it.say) SUBS[it.text]=it.say; }); if(Object.keys(MY).length){ btn.textContent="🔊 בקול של רוני"; btn.style.display=""; } }).catch(function(){}); }catch(e){}
  var _r=render; window.__rawRender=_r; render=function(){ window.__say=[]; _r(); if(!ON) return; var a=window.__say, k=a.join("|"); if(a.length && k!==last){ var nw=a[a.length-1]; last=k; say(nw); } };
  var _g=go; go=function(i){ if(window.speechSynthesis) speechSynthesis.cancel(); wait=false; last=""; _g(i); };
})();
</script>
