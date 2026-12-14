#!/usr/bin/env python3
import subprocess as _sp, sys as _sy, pathlib as _pl
_r=_sp.run([_sy.executable, str(_pl.Path(__file__).resolve().parent.parent/"factory/topic-kit/check_short.py"), str(_pl.Path(__file__).resolve().parent/"lab/lab.js")])
if _r.returncode: raise SystemExit("טקסט ארוך מדי במסך. קצרו ובנו שוב.")
"""בונה את נוסח ב׳ של שיעורי הבית: mean2/src/homework.html -> mean2/homework.html
מכניס לקובץ: גופן Open Sans (כמו בבחנים המודפסים), סמל שחקים, ותוקף (כמו ב־mean/build.py).
לא נוגע בנוסח א׳ (mean/)."""
import base64, glob, pathlib, re
H = pathlib.Path(__file__).resolve().parent
R = H.parent
import sys as _s, os as _o; _s.path.insert(0, _o.path.join(_o.path.dirname(_o.path.abspath(__file__)), '..', 'tools'))
import add_expiry  # נעילה אחרי 3 חודשים: שומרת על התאריך של הדף שכבר פורסם (כלל של רוני)


def open_sans_b64():
    """Open Sans: מהמערכת (כמו factory/sheets/build_kit.py), ואם אין – מדף מודפס קיים בריפו."""
    sys_font = pathlib.Path('/usr/share/fonts/truetype/google-fonts/ofl/opensans/OpenSans[wdth,wght].ttf')
    if sys_font.exists():
        return base64.b64encode(sys_font.read_bytes()).decode()
    for p in sorted(glob.glob(str(R / 'share/h8/dec/sheet_L*.html'))):
        m = re.search(r"font-family:'OS';src:url\(data:font/ttf;base64,([A-Za-z0-9+/=]+)\)", pathlib.Path(p).read_text())
        if m:
            return m.group(1)
    raise SystemExit('לא נמצא גופן Open Sans')


font = "@font-face{font-family:'OS';src:url(data:font/ttf;base64,%s) format('truetype');font-weight:300 800;font-stretch:75%% 100%%;font-display:swap}" % open_sans_b64()
logo = 'data:image/png;base64,' + base64.b64encode((R / 'exams/factory/logo_s.png').read_bytes()).decode()
for f in sorted((H / 'src').glob('*.html')):
    s = f.read_text()
    s = s.replace('<!--EXPIRE-->', '')
    s = re.sub(r'(<meta charset=[^>]*>)', lambda m: m.group(1) + add_expiry.tag_for(H / f.name), s, count=1, flags=re.I)
    s = s.replace('/*EXPLAIN*/', (H / 'explain/explain.js').read_text().replace('</script', '<\\/script'))
    s = s.replace('/*LAB*/', (H / 'lab/lab.js').read_text().replace('</script', '<\\/script'))
    s = s.replace('<!--FONTS-->', '<style>' + font + '</style>').replace('/*LOGO*/', logo)
    (H / f.name).write_text(s)
    print('built', f.name, len(s) // 1024, 'KB')
