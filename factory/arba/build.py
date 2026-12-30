"""ארבע על אחד: מרכיב את share/arba/index.html עם הגופן בפנים ועם תוקף (3 חודשים; תוקף קיים נשמר).
הרצה: node factory/arba/test.js && python3 factory/arba/build.py"""
import sys, datetime
from pathlib import Path
R=Path(__file__).resolve().parents[2]; sys.path.insert(0,str(R/'tools'))
import add_expiry as X
out=R/'share/arba/index.html'
exp=(X.current(out.read_text()) if out.exists() else None) or str(X.plus3(datetime.date.today()))
f='\n'.join(l for l in (R/'apps/factory/fonts.css').read_text().splitlines() if "'Rubik'" in l)
t=(R/'factory/arba/src.html').read_text().replace('/*FONTS*/',f)
out.write_text(t.replace('<style>',X.snippet(exp)+'<style>',1)); print('נבנה, תוקף',exp)
