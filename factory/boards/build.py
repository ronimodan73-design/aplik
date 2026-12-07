import re, os
from tr import T
s=open('template.html').read(); import sys
MODE=sys.argv[1] if len(sys.argv)>1 else 'eq'
steps=open('steps.js').read() if MODE=='eq' else open('common.js').read()+open({'ratio':'steps_ratio.js','pyth':'steps_pyth.js','slope':'steps_slope.js','neg':'steps_neg.js','stat':'steps_stat.js','eqas':'steps_eqas.js'}[MODE]).read()
a=s.index('const STEPS = ['); b=s.index('/* ---------- 参考表')
s=s[:a]+steps+'\n\n'+s[b:]
# remove reference table block
a=s.index('/* ---------- 参考表'); b=s.index('/* ---------- 播放器')
s=s[:a]+s[b:]
s=re.sub(r'\s*<details class="ref">.*?</details>','',s,flags=re.S)
TT={'eq':('איך פותרים משוואה – ערכה: רוני מודן','איך פותרים משוואה? צעד אחר צעד','תרגילים מדורגים מהחוק היחיד שצריך לזכור ועד חוק הפילוג · 3 רמות חשיבה · ערכה: רוני מודן · שחקים','Equations animation.html'),'ratio':('יחס ויחס הפוך – ערכה: רוני מודן','יחס ויחס הפוך: רואים את החלקים','שבר וגורם ההרחבה · מודל הפסים · זוויות במשולש · יחס הפוך · ערכה: רוני מודן · שחקים','Ratio animation.html'),'pyth':('משפט פיתגורס – ערכה: רוני מודן','משפט פיתגורס: למה זה נכון ואיפה המוקשים','הריבועים הזזים · מי היתר · 3 שאלות: קלה, בינונית, קשה · המוקש בכל שאלה · ערכה: רוני מודן · שחקים','Pythagoras animation.html'),'slope':('שיפוע של קו ישר – ערכה: רוני מודן','שיפוע: כמה עולים בכל צעד ימינה','המדרגות · עולה, יורד, שטוח · 3 שאלות: מהגרף, בלי גרף, עם שליליים · המוקש בכל שאלה · ערכה: רוני מודן · שחקים','Slope animation.html'),'neg':('מינוס ועוד מינוס – ערכה: רוני מודן','−7 − 7 − 7: יורדים, לא עולים!','הצוללת · התרגיל עם מה עשינו ולמה · מתי מינוס מינוס באמת פלוס · 3 רמות חשיבה · ערכה: רוני מודן · שחקים','Neg animation.html'),'stat':('דיאגרמת עמודות – ערכה: רוני מודן','דיאגרמת עמודות: קוראים, מחשבים, מנמקים','שאלות 5 ו־14 מהספר · פתרון מלא עם המוקש בכל סעיף · 3 רמות חשיבה · ערכה: רוני מודן · שחקים','Stat animation.html'),'eqas':('משוואות בחיבור וחיסור – ערכה: רוני מודן','משוואות בחיבור וחיסור: מה מפריע ל־x?','המאזניים · 5 תרגילים מהדף ברמות ★ עד ★★★ · מה עשינו ולמה · המוקש · בדיקה · ערכה: רוני מודן · שחקים','Eqas animation.html')}[MODE]
s=s.replace('__TITLE__',TT[0]).replace('__H1__',TT[1])
s=s.replace('__LEAD__',TT[2])
s=s.replace('<html lang="zh-CN">','<html lang="he" dir="rtl">')
s=re.sub(r'<link rel="preconnect"[^>]*>\s*<link rel="stylesheet"[^>]*>','',s)
s=s.replace('--sans:"Noto Sans SC",system-ui','--sans:"Assistant","Rubik","Segoe UI",Arial,system-ui')
s=s.replace('</style>','.player,.sfoot,#svg{direction:ltr}.player{flex-direction:row-reverse}\n#caption,.shead,header{direction:rtl;text-align:right}\n#svg{background:radial-gradient(ellipse at 50% 40%,#2B4D39,#1B3426);border:14px solid #8A5A33;border-radius:12px;box-shadow:inset 0 0 50px rgba(0,0,0,.45);--ink:#F5F2EA;--muted:#B5C7BA;--soft:rgba(255,255,255,.07);--grid:rgba(255,255,255,.25);--ele:#FFC861;--bad:#FF8C82;--good:#A6EBA9;--det:#D7BBFF;--opt:#93C9FF;--panel:#24432F}\n</style>',1)
for k in sorted(T,key=len,reverse=True): s=s.replace(k,T[k])
assert '$("key").textContent=s.key;' in s
s=s.replace('$("key").textContent=s.key;','$("key").innerHTML=s.keyH||s.key;')
assert '$("title").textContent=s.title;' in s
s=s.replace('$("title").textContent=s.title;','$("title").innerHTML=wrapMath(s.title);')
OUT=TT[3]
if os.path.exists(OUT):
    m=re.search(r'<script id="edits" type="application/json">.*?</script>',open(OUT,encoding='utf-8').read(),re.S)
    if m: s=s.replace('<script id="edits" type="application/json">{}</script>',m.group(0),1)
open(OUT,'w').write(s)
# leftover Chinese outside comments
c=re.sub(r'/\*.*?\*/','',s,flags=re.S); c=re.sub(r'//[^\n]*','',c); c=re.sub(r'<!--.*?-->','',c,flags=re.S)
left=sorted(set(re.findall(r'[一-龥]+',c))); print('leftover:',left)
