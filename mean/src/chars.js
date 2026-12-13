/* נועה ונבו – דמויות SVG משותפות לדף המונפש ולמשחק (ערכה: רוני מודן)
   נועה: שיער כהה מתולתל עד הכתפיים, מעיל פרקה ירוק־זית, צעיף חרדל, חולצת פסים, קעקוע π על פרק היד.
   נבו: שיער כהה קצר, ז'קט ג'ינס כהה על קפוצ'ון אפור. 'החותם החי': בעולם הקסום בלבד π של אור טורקיז על יד נועה ו־= של אור זהב על יד נבו, ועיני נבו נעשות כחולות. בעולם האמיתי (magic:false) אין חותם ועיניו חומות.
   charSVG(name, {walk:bool, size:px}) מחזיר מחרוזת SVG (גוף מלא, מבט קדמי־צדדי). */
(function(){
function noa(){return `
<g class="ch-body">
 <ellipse cx="50" cy="196" rx="26" ry="5" fill="rgba(0,0,0,.25)"/>
 <g class="leg-l"><rect x="38" y="140" width="10" height="48" rx="5" fill="#2b3550"/><ellipse cx="42" cy="190" rx="9" ry="5" fill="#f2f2f2"/></g>
 <g class="leg-r"><rect x="52" y="140" width="10" height="48" rx="5" fill="#2b3550"/><ellipse cx="58" cy="190" rx="9" ry="5" fill="#f2f2f2"/></g>
 <path d="M28 82 Q50 72 72 82 L76 146 Q50 152 24 146 Z" fill="#5B6236"/>
 <path d="M44 86 L56 86 L55 140 L45 140 Z" fill="#e9e4d8"/>
 <g stroke="#9aa3b5" stroke-width="2"><line x1="45" y1="96" x2="55" y2="96"/><line x1="45" y1="104" x2="55" y2="104"/><line x1="45" y1="112" x2="55" y2="112"/><line x1="45" y1="120" x2="55" y2="120"/><line x1="45" y1="128" x2="55" y2="128"/></g>
 <path d="M34 78 Q50 90 66 78 L64 90 Q50 98 36 90 Z" fill="#A8742A"/><rect x="58" y="86" width="7" height="22" rx="3" fill="#A8742A"/>
 <g class="arm-l"><path d="M28 84 Q18 110 22 132" stroke="#5B6236" stroke-width="11" fill="none" stroke-linecap="round"/><circle cx="22" cy="135" r="5.5" fill="#d9a77e"/><text class="seal" x="17.5" y="138" font-size="7" fill="#3FD8D0" font-weight="800" style="filter:drop-shadow(0 0 2.5px #3FD8D0)">π</text></g>
 <g class="arm-r"><path d="M72 84 Q82 110 78 132" stroke="#5B6236" stroke-width="11" fill="none" stroke-linecap="round"/><circle cx="78" cy="135" r="5.5" fill="#d9a77e"/></g>
 <rect x="45" y="64" width="10" height="12" fill="#d9a77e"/>
 <ellipse cx="50" cy="48" rx="17" ry="20" fill="#d9a77e"/>
 <path d="M31 50 Q28 22 50 22 Q74 22 70 52 Q74 70 68 78 Q66 60 64 46 Q50 36 36 46 Q34 62 32 78 Q26 66 31 50 Z" fill="#2a1d18"/>
 <g fill="#2a1d18"><circle cx="33" cy="30" r="6"/><circle cx="42" cy="24" r="6"/><circle cx="52" cy="22" r="6"/><circle cx="62" cy="25" r="6"/><circle cx="69" cy="33" r="5"/><circle cx="30" cy="66" r="5"/><circle cx="70" cy="66" r="5"/></g>
 <ellipse cx="43" cy="50" rx="2.6" ry="3" fill="#2a1d18"/><ellipse cx="57" cy="50" rx="2.6" ry="3" fill="#2a1d18"/>
 <circle cx="44" cy="49" r=".9" fill="#fff"/><circle cx="58" cy="49" r=".9" fill="#fff"/>
 <path d="M39 44 Q43 42 46 44 M54 44 Q57 42 61 44" stroke="#2a1d18" stroke-width="1.4" fill="none"/>
 <path d="M45 59 Q50 62 55 59" stroke="#9c5a4a" stroke-width="1.8" fill="none" stroke-linecap="round"/>
</g>`}
function nevo(){return `
<g class="ch-body">
 <ellipse cx="50" cy="196" rx="26" ry="5" fill="rgba(0,0,0,.25)"/>
 <g class="leg-l"><rect x="37" y="140" width="11" height="48" rx="5" fill="#3a3f47"/><ellipse cx="42" cy="190" rx="9.5" ry="5" fill="#222"/></g>
 <g class="leg-r"><rect x="52" y="140" width="11" height="48" rx="5" fill="#3a3f47"/><ellipse cx="58" cy="190" rx="9.5" ry="5" fill="#222"/></g>
 <path d="M26 82 Q50 72 74 82 L77 146 Q50 152 23 146 Z" fill="#2E3F5C"/>
 <path d="M42 80 L58 80 L58 146 L42 146 Z" fill="#9A9DA0"/>
 <path d="M36 76 Q50 92 64 76" stroke="#8a8e96" stroke-width="6" fill="none"/>
 <g stroke="#c9d6ea" stroke-width="1.2" opacity=".6"><line x1="30" y1="100" x2="40" y2="100"/><line x1="60" y1="100" x2="70" y2="100"/></g>
 <g class="arm-l"><path d="M26 84 Q16 110 20 132" stroke="#2E3F5C" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="20" cy="135" r="6" fill="#c9926a"/></g>
 <g class="arm-r"><path d="M74 84 Q84 110 80 132" stroke="#2E3F5C" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="80" cy="135" r="6" fill="#c9926a"/><text class="seal" x="77" y="138" font-size="7" fill="#F2C14E" font-weight="800" style="filter:drop-shadow(0 0 2.5px #F2C14E)">=</text></g>
 <rect x="45" y="64" width="10" height="12" fill="#c9926a"/>
 <ellipse cx="50" cy="48" rx="17" ry="20" fill="#c9926a"/>
 <path d="M32 46 Q30 24 50 24 Q72 24 68 46 Q62 34 50 34 Q40 32 32 46 Z" fill="#231a15"/>
 <path d="M34 36 L40 26 L46 32 L52 24 L58 31 L64 27 L67 38 Z" fill="#231a15"/>
 <ellipse cx="43" cy="50" rx="3" ry="3.2" fill="#fff"/><ellipse cx="57" cy="50" rx="3" ry="3.2" fill="#fff"/>
 <circle cx="43.4" cy="50.4" r="2.1" class="iris" fill="#3aa0e8"/><circle cx="57.4" cy="50.4" r="2.1" class="iris" fill="#3aa0e8"/>
 <circle cx="43.4" cy="50.4" r=".9" fill="#10233a"/><circle cx="57.4" cy="50.4" r=".9" fill="#10233a"/>
 <path d="M38 44 L47 45 M53 45 L62 44" stroke="#231a15" stroke-width="1.8"/>
 <path d="M44 60 Q51 63 57 58" stroke="#8a4e3e" stroke-width="1.8" fill="none" stroke-linecap="round"/>
</g>`}
window.charSVG=function(name,o){o=o||{};var s=o.size||120;var inner=name==='noa'?noa():nevo();var real=o.magic===false;
 return `<svg class="char char-${name}${o.walk?' walking':''}${real?' real':''}" viewBox="0 0 100 200" width="${s/2}" height="${s}" role="img" aria-label="${name==='noa'?'נועה':'נבו'}">${inner}</svg>`;};
window.CHAR_CSS=`.char.real .seal{display:none}.char.real .iris{fill:#5a3a22}
.char .leg-l,.char .leg-r,.char .arm-l,.char .arm-r{transform-box:fill-box;transform-origin:50% 0}
.char.walking .leg-l{animation:chw .5s ease-in-out infinite alternate}.char.walking .leg-r{animation:chw .5s ease-in-out infinite alternate-reverse}
.char.walking .arm-l{animation:cha .5s ease-in-out infinite alternate-reverse}.char.walking .arm-r{animation:cha .5s ease-in-out infinite alternate}
.char .ch-body{animation:chb 3s ease-in-out infinite}.char.walking .ch-body{animation:chbw .25s ease-in-out infinite alternate}
@keyframes chw{from{transform:rotate(-14deg)}to{transform:rotate(14deg)}}@keyframes cha{from{transform:rotate(-10deg)}to{transform:rotate(10deg)}}
@keyframes chb{50%{transform:translateY(-1.5px)}}@keyframes chbw{to{transform:translateY(-2px)}}
@media (prefers-reduced-motion:reduce){.char *{animation:none!important}}`;
})();
