"""ארבע על אחד: מרכיב את share/arba/index.html עם הגופן בפנים ועם תוקף (3 חודשים; תוקף קיים נשמר).
הרצה: node factory/arba/test.js && python3 factory/arba/build.py"""
import sys, datetime
from pathlib import Path
R=Path(__file__).resolve().parents[2]; sys.path.insert(0,str(R/'tools'))
import add_expiry as X
H=R/'factory/arba'; f='\n'.join(l for l in (R/'apps/factory/fonts.css').read_text().splitlines() if "'Rubik'" in l)
TOPICS={ # קובץ: (קובץ נושא, החלפות טקסט בשער)
 'index.html':(None,[]),
 'eq.html':('eq.js',[('<title>ארבע על אחד · משחק מספרים מול נבו','<title>ארבע על אחד · משחק משוואות מול נבו'),('−20 + 8</span>','x + 7 = 3</span>'),('3 · (−4)</span>','3x = −12</span>'),('font-size:27px">−12<','font-size:27px">x = −4<'),('מספר אחד. ארבע משימות. מי ינצח, נבו או אתם?','פתרון אחד. ארבע משוואות. מי ינצח, נבו או אתם?')])}
for name,(js,rep) in TOPICS.items():
    out=R/'share/arba'/name
    exp=(X.current(out.read_text()) if out.exists() else None) or str(X.plus3(datetime.date.today()))
    t=(H/'src.html').read_text().replace('/*FONTS*/',f)
    for a,b in rep:
        assert t.count(a)==1,a
        t=t.replace(a,b)
    t=t.replace('/*TOPIC*/',(H/js).read_text() if js else '')
    out.write_text(t.replace('<style>',X.snippet(exp)+'<style>',1)); print('נבנה',name,'תוקף',exp)
