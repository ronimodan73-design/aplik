#!/usr/bin/env python3
import subprocess as _sp, sys as _sy, pathlib as _pl
_r=_sp.run([_sy.executable, str(_pl.Path(__file__).resolve().parent.parent/"factory/topic-kit/check_short.py"), str(_pl.Path(__file__).resolve().parent/"lab/lab.js")])
if _r.returncode: raise SystemExit("טקסט ארוך מדי במסך. קצרו ובנו שוב.")
"""בונה את אפליקציית התרגול "אתם האנליסטים": app-src/app.html + app-src/gen.js -> mean2/app.html
קובץ אחד עצמאי: גופנים (apps/factory/fonts.css), תמונות נועה ונבו (base64), תוקף. עובד בלי אינטרנט.
נפרד מ־build.py (שבונה את src/*.html). ערכה: רוני מודן · שחקים"""
import pathlib, base64
H = pathlib.Path(__file__).resolve().parent
R = H.parent
fonts = (R / 'apps/factory/fonts.css').read_text()
gen = (H / 'app-src/gen.js').read_text()
img = lambda n: 'data:image/webp;base64,' + base64.b64encode((R / 'mean/img' / (n + '.webp')).read_bytes()).decode()
EXPIRE = '''<script id="roni-expire">(function(){var E="2027-03-13";try{if(location.hash.indexOf("rm-own-7319")>=0)localStorage.setItem("roniOwner","1");if(localStorage.getItem("roniOwner"))return;}catch(e){}if(new Date()<=new Date(E+"T23:59:59"))return;document.documentElement.style.visibility="hidden";document.addEventListener("DOMContentLoaded",function(){document.body.innerHTML='<div style="font-family:Assistant,Arial,sans-serif;direction:rtl;text-align:center;padding:12vh 6vw;background:#0b0c10;color:#f4e4c1;min-height:100vh;box-sizing:border-box"><div style="font-size:64px">⏳</div><h1 style="font-size:34px">תוקף החומר הסתיים</h1><p style="font-size:20px;opacity:.8">ערכה: רוני מודן · כל הזכויות שמורות</p></div>';document.body.style.margin="0";document.documentElement.style.visibility="visible";});})();</script>'''
s = (H / 'app-src/app.html').read_text()
for ph in ('<!--EXPIRE-->', '<!--FONTS-->', '/*GEN*/', '/*EXPLAIN*/', '/*LAB*/', '__NOA__', '__NEVO__'):
    assert s.count(ph) == 1, ph
s = s.replace('<!--EXPIRE-->', EXPIRE).replace('<!--FONTS-->', '<style>' + fonts + '</style>')
s = s.replace('/*EXPLAIN*/', (H / 'explain/explain.js').read_text().replace('</script', '<\\/script'))
s = s.replace('/*LAB*/', (H / 'lab/lab.js').read_text().replace('</script', '<\\/script'))
s = s.replace('/*GEN*/', gen.replace('</script', '<\\/script')).replace('__NOA__', img('noa')).replace('__NEVO__', img('nevo'))
(H / 'app.html').write_text(s)
print('built app.html', len(s) // 1024, 'KB')
