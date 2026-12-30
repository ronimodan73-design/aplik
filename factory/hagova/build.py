# בונה את share/hagova/index.html. הרצה: python3 build.py. תאריך התוקף של הדף נשמר
import base64,os,sys
H=os.path.dirname(os.path.abspath(__file__));os.chdir(H);A=os.path.join(H,'..','..','');sys.path.insert(0,A+'tools');from add_expiry import tag_for
OUT=A+'share/hagova/index.html';F=A+'factory/boards/fonts/';b=lambda p:base64.b64encode(open(p,'rb').read()).decode();r=lambda p:open(p,encoding='utf-8').read()
U={'hebrew':'U+0590-05FF,U+200C-2010,U+20AA,U+25CC','latin':'U+0000-00FF,U+2013-2014,U+2212'}
fonts=''.join("@font-face{font-family:RoniClear;font-weight:%s;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}"%(w,b(F+'assistant-%s-%s-normal.woff2'%(s,f)),U[s]) for w,f in(('100 599','400'),('600 900','800')) for s in U)
mark='<img alt="סמל שחקים" src="data:image/png;base64,%s">'%b(A+'studio/logo.png')
js='\n'.join(r(f) for f in('engine.js','part1.js','part2.js','part3.js','part4.js','voice.js','bazak.js','diag.js','traps.js','app.js'))
PAGE=(f'''<!DOCTYPE html>
<html lang="he" dir="rtl"><head><meta charset="utf-8">
{tag_for(OUT)}
<meta name="robots" content="noindex"><title>מה הגובה? גרפים ומשוואות</title>
<meta name="claude:search" content="הסבר מונפש ושאלות בעברית: פונקציה זוגית ואי־זוגית, מנוסחה לגרף ובחזרה, פרבולה וישר, משוואה ריבועית עם פרמטר. כל שאלה עם הראה לי למה, ודף אחד של ניסוחים ומוקשים.">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>{fonts}{r('style.css')}</style></head><body class="home">
<div id="app"><div id="top"></div><div id="board"><svg id="svg" viewBox="0 0 400 400" role="img" aria-label="הלוח"></svg><div id="track"><div id="bar"></div></div></div><div id="panel"></div><div id="foot"></div></div>
<div id="tip" role="status"></div><main id="page"></main><footer id="sig">{mark}<span>ערכה: רוני מודן · שחקים</span></footer>
<script>
{js}
</script></body></html>''')
os.makedirs(os.path.dirname(OUT),exist_ok=True);open(OUT,'w',encoding='utf-8').write(PAGE)
