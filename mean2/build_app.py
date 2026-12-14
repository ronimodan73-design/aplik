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
import sys as _s, os as _o; _s.path.insert(0, _o.path.join(_o.path.dirname(_o.path.abspath(__file__)), '..', 'tools'))
import add_expiry  # נעילה אחרי 3 חודשים: שומרת על התאריך של הדף שכבר פורסם (כלל של רוני)
s = (H / 'app-src/app.html').read_text()
for ph in ('<!--EXPIRE-->', '<!--FONTS-->', '/*GEN*/', '/*EXPLAIN*/', '/*LAB*/', '__NOA__', '__NEVO__'):
    assert s.count(ph) == 1, ph
s = s.replace('<!--EXPIRE-->', add_expiry.tag_for(H / 'app.html')).replace('<!--FONTS-->', '<style>' + fonts + '</style>')
s = s.replace('/*EXPLAIN*/', (H / 'explain/explain.js').read_text().replace('</script', '<\\/script'))
s = s.replace('/*LAB*/', (H / 'lab/lab.js').read_text().replace('</script', '<\\/script'))
s = s.replace('/*GEN*/', gen.replace('</script', '<\\/script')).replace('__NOA__', img('noa')).replace('__NEVO__', img('nevo'))
(H / 'app.html').write_text(s)
print('built app.html', len(s) // 1024, 'KB')
