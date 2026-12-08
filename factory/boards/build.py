import re, os
from tr import T
s=open('template.html').read(); import sys
MODE=sys.argv[1] if len(sys.argv)>1 else 'eq'
SRC={'ratio':'steps_ratio.js','pyth':'steps_pyth.js','slope':'steps_slope.js','neg':'steps_neg.js','stat':'steps_stat.js','eqas':'steps_eqas.js','eq8':'steps_eq8.js','like':'steps_like.js','eq8b':'steps_eq8b.js','iso':'steps_iso.js','func':'steps_func.js','func0':'steps_func0.js','story':'steps_story.js'}
if MODE.startswith('topic:'):  # קובץ נושא: מאגרי תרגילים קיימים + הרעיון, אחורה, איפה עוד (8.12.2026)
    TOP=MODE.split(':')[1]; tsrc=open('../topics/%s.js'%TOP,encoding='utf-8').read()
    import re as _re; pools=sorted(set(_re.findall(r'\["(\w+)",\d+\]',tsrc)))
    steps=open('common.js').read()+'\nconst POOLS={};\n'+''.join('POOLS["%s"]=(function(){\n%s\nreturn STEPS;})();\n'%(k,open(SRC[k]).read()) for k in pools)+tsrc
elif MODE=='eq': steps=open('steps.js').read()
else: steps=open('common.js').read()+open({'ratio':'steps_ratio.js','pyth':'steps_pyth.js','slope':'steps_slope.js','neg':'steps_neg.js','stat':'steps_stat.js','eqas':'steps_eqas.js','eq8':'steps_eq8.js','like':'steps_like.js','eq8b':'steps_eq8b.js','iso':'steps_iso.js','func':'steps_func.js','func0':'steps_func0.js','story':'steps_story.js'}[MODE]).read()
a=s.index('const STEPS = ['); b=s.index('/* ---------- 参考表')
steps+='\n/* דף לתלמיד: בלי כרטיס יציאה ובלי הערות מורה (אלה במערך השיעור) */\nSTEPS.splice(0,STEPS.length,...STEPS.filter(x=>!/כרטיס יציאה/.test(x.nm)));STEPS.forEach(x=>x.note="");\n'
s=s[:a]+steps+'\n\n'+s[b:]
# remove reference table block
a=s.index('/* ---------- 参考表'); b=s.index('/* ---------- 播放器')
s=s[:a]+s[b:]
s=re.sub(r'\s*<details class="ref">.*?</details>','',s,flags=re.S)
TT={'eq':('איך פותרים משוואה – ערכה: רוני מודן','איך פותרים משוואה? צעד אחר צעד','תרגילים מדורגים מהחוק היחיד שצריך לזכור ועד חוק הפילוג · 3 רמות חשיבה · ערכה: רוני מודן · שחקים','Equations animation.html'),'ratio':('יחס ויחס הפוך – ערכה: רוני מודן','יחס ויחס הפוך: רואים את החלקים','שבר וגורם ההרחבה · מודל הפסים · זוויות במשולש · יחס הפוך · ערכה: רוני מודן · שחקים','Ratio animation.html'),'pyth':('משפט פיתגורס – ערכה: רוני מודן','משפט פיתגורס: למה זה נכון ואיפה המוקשים','הריבועים הזזים · מי היתר · 3 שאלות: קלה, בינונית, קשה · המוקש בכל שאלה · ערכה: רוני מודן · שחקים','Pythagoras animation.html'),'slope':('שיפוע של קו ישר – ערכה: רוני מודן','שיפוע: כמה עולים בכל צעד ימינה','המדרגות · עולה, יורד, שטוח · 3 שאלות: מהגרף, בלי גרף, עם שליליים · המוקש בכל שאלה · ערכה: רוני מודן · שחקים','Slope animation.html'),'neg':('מינוס ועוד מינוס – ערכה: רוני מודן','−7 − 7 − 7: יורדים, לא עולים!','הצוללת · התרגיל עם מה עשינו ולמה · מתי מינוס מינוס באמת פלוס · 3 רמות חשיבה · ערכה: רוני מודן · שחקים','Neg animation.html'),'stat':('דיאגרמת עמודות – ערכה: רוני מודן','דיאגרמת עמודות: קוראים, מחשבים, מנמקים','שאלות 5 ו־14 מהספר · פתרון מלא עם המוקש בכל סעיף · 3 רמות חשיבה · ערכה: רוני מודן · שחקים','Stat animation.html'),'eqas':('משוואות בחיבור וחיסור – ערכה: רוני מודן','משוואות בחיבור וחיסור: מה מפריע ל־x?','5 תרגילים מהדף ברמות ★ עד ★★★ · מה עשינו ולמה · המוקש · בדיקה · ערכה: רוני מודן · שחקים','Eqas animation.html'),'eq8':('משוואות כיתה ח׳ – ערכה: רוני מודן','משוואות – כיתה ח׳','משימות מהדפים · ערכה: רוני מודן · שחקים','Eq8 animation.html'),'eq8b':('עוד משוואות כיתה ח׳ – ערכה: רוני מודן','עוד משוואות – כיתה ח׳','8 תרגילים · ערכה: רוני מודן · שחקים','Eq8b animation.html'),'like':('כינוס איברים דומים – ערכה: רוני מודן','כינוס איברים דומים','x עם x, מספר עם מספר · ערכה: רוני מודן · שחקים','Like animation.html'),'iso':('משולש שווה שוקיים – ערכה: רוני מודן','משולש שווה שוקיים: הקיפול שמגלה את הסוד','הגג · הקיפול · קו אחד ושלושה תפקידים · ★ עד ★★★ · המוקשים · ערכה: רוני מודן · שחקים','Iso animation.html'),'func':('מה זו פונקציה? קדימה ואחורה – ערכה: רוני מודן','מה זו פונקציה? המונית: קדימה ואחורה','מכניסים ק״מ — יוצא מחיר · קדימה ואחורה · נקודה על הישר · נקודת מפגש · ★ עד ★★★ · ערכה: רוני מודן · שחקים','Func animation.html'),'func0':('המכונה: קדימה ואחורה – ערכה: רוני מודן','המכונה: קדימה ואחורה','פעולה אחת בכל פעם · אומרים בקול · בודקים · ערכה: רוני מודן · שחקים','Func0 animation.html'),'topic:equations':('משוואות: שומרים על שוויון – ערכה: רוני מודן','משוואות: שומרים על שוויון','הרעיון הגדול · ★ עד ★★★ מכל הדפים · אחורה: מהפתרון למשוואה · איפה עוד פגשנו · ערכה: רוני מודן · שחקים','Topic-equations animation.html'),'story':('נועה והמונית – ערכה: רוני מודן','נועה והמונית: יספיק לה הכסף?','סיפור אמיתי עם כסף · קדימה ואחורה · השוואה · נקודת מפגש · אומרים בקול · ערכה: רוני מודן · שחקים','Story animation.html')}[MODE]
s=s.replace('__TITLE__',TT[0]).replace('__H1__',TT[1])
s=s.replace('__LEAD__',TT[2])
s=s.replace('<html lang="zh-CN">','<html lang="he" dir="rtl">')
s=re.sub(r'<link rel="preconnect"[^>]*>\s*<link rel="stylesheet"[^>]*>','',s)
s=s.replace('--sans:"Noto Sans SC",system-ui','--sans:"Assistant","Rubik","Segoe UI",Arial,system-ui')
s=s.replace('</style>','details.more{display:none!important}\n.player,.sfoot,#svg{direction:ltr}.player{flex-direction:row-reverse}\n#caption,.shead,header{direction:rtl;text-align:right}\n#svg{background:#FFFFFF;--ink:#1F2A44;--muted:#5B6B82;--soft:#F4F6F9;--grid:#D3DBE6;--ele:#C77A00;--bad:#D93B30;--good:#178A4C;--det:#7B4FD1;--opt:#2563C9;--panel:#FFFFFF}\nheader,#flow,.sfoot,.shead .key,.shead .idx,#caption,.ref,.player>*:not(#prev):not(#next):not(#fs){display:none!important}\n.wrap{max-width:none!important;padding:6px 10px!important;gap:4px!important}\n.stage{border:none!important;box-shadow:none!important;background:#fff!important}\n.shead{padding:8px 16px 0 400px!important}.shead h2{font-size:26px!important;margin:0!important;font-weight:600!important;letter-spacing:0!important;white-space:normal!important;overflow:visible!important;line-height:1.25!important}\nsvg#svg{min-width:0!important;width:100%;height:calc(100vh - 64px - var(--hx,0px));cursor:pointer}\n.scroll{overflow:hidden}\n.player{position:fixed!important;top:6px;left:10px;background:transparent!important;border:none!important;padding:0!important;gap:8px;z-index:5}\n@media (max-width:760px) and (orientation:portrait){html,body{overflow:hidden;height:100%}.wrap{position:absolute!important;top:0;left:100vw;width:100vh!important;height:100vw;transform:rotate(90deg);transform-origin:top left;padding:4px 8px!important}svg#svg{height:calc(100vw - 52px)!important}.shead h2{font-size:18px!important}.player{position:absolute!important;top:2px;bottom:auto;left:6px}}\n.scroll{overflow:hidden}\n</style>',1)
for k in sorted(T,key=len,reverse=True): s=s.replace(k,T[k])
assert '$("key").textContent=s.key;' in s
s=s.replace('<span class="nm">${STEPS[i].nm}</span>','<span class="nm">${wrapMath(STEPS[i].nm)}</span>')
s=s.replace('$("key").textContent=s.key;','$("key").innerHTML=s.keyH||s.key;')
assert '$("title").textContent=s.title;' in s
s=s.replace('$("title").textContent=s.title;','$("title").innerHTML=wrapMath(s.title);')
s=s.replace('</body>','<script>if(typeof XL_PROBE!=="undefined"&&X_LEFT){XL_PROBE=true;STEPS.forEach(st=>{XSH=0;try{st.draw(0)}catch(e){} st.dur+=XSH;});XL_PROBE=false;go(cur);}</script></body>',1)
s=s.replace('</body>','<script>document.getElementById("svg").addEventListener("click",()=>{ if(document.body.classList.contains("editing")) return; if(t<STEPS[cur].dur-1e-3){ t=STEPS[cur].dur; playing=false; render(); } else if(cur<STEPS.length-1) go(cur+1); });</script></body>',1)
s=s.replace('step="0.1" value="2"','step="0.1" value="1.2"').replace('>2.0×</span>','>1.2×</span>')
FONTCSS="@font-face{font-family:'Caveat';font-weight:100 900;src:url(data:font/woff2;base64,%s) format('woff2')}@font-face{font-family:'Gveret Levin';font-weight:100 900;src:url(data:font/woff2;base64,%s) format('woff2')}#svg text{font-family:'Caveat','Gveret Levin','Assistant',sans-serif!important;font-size-adjust:0.56}#svg{border:6px solid #D5DBE3!important;border-radius:14px!important;box-shadow:none!important;background:#FDFEFF!important}#voice{font:inherit;font-size:15px;border:1px solid var(--grid);border-radius:10px;background:#fff;padding:6px 12px;cursor:pointer}#voice.on{background:#E7F6EC;border-color:#178A4C}" % (__import__('base64').b64encode(open('fonts/caveat-latin-700-normal.woff2','rb').read()).decode(),__import__('base64').b64encode(open('fonts/gveret-levin-hebrew-400-normal.woff2','rb').read()).decode())
s=s.replace('</style>',FONTCSS+'</style>',1)
s=s.replace(':not(#prev):not(#next):not(#fs)',':not(#prev):not(#next):not(#fs):not(#voice)')
s=s.replace('</body>',open('voice.js').read()+'</body>',1)
s=s.replace('</body>','<script>(function(){const f=()=>{const h=document.querySelector(".shead");if(!h)return;const x=Math.max(0,h.getBoundingClientRect().height-40);document.documentElement.style.setProperty("--hx",x+"px");};new ResizeObserver(f).observe(document.querySelector(".shead"));f();})();</script></body>',1)
OUT=TT[3]
if os.path.exists(OUT):
    m=re.search(r'<script id="edits" type="application/json">.*?</script>',open(OUT,encoding='utf-8').read(),re.S)
    if m: s=s.replace('<script id="edits" type="application/json">{}</script>',m.group(0),1)
open(OUT,'w').write(s)
# leftover Chinese outside comments
c=re.sub(r'/\*.*?\*/','',s,flags=re.S); c=re.sub(r'//[^\n]*','',c); c=re.sub(r'<!--.*?-->','',c,flags=re.S)
left=sorted(set(re.findall(r'[一-龥]+',c))); print('leftover:',left)
