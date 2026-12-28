#!/usr/bin/env python3
"""בונה את share/g3 (אפליקציה לילד, דף להדפסה, דף מורה). שימוש: python3 factory/g3/build.py"""
import sys, base64
from pathlib import Path
H=Path(__file__).resolve().parent; ROOT=H.parent.parent; OUT=ROOT/'share/g3'; OUT.mkdir(exist_ok=True)
sys.path.insert(0,str(ROOT/'tools')); from add_expiry import tag_for
fonts=(ROOT/'apps/factory/fonts.css').read_text(); logo='data:image/png;base64,'+base64.b64encode((ROOT/'share/z7/logo.png').read_bytes()).decode()
rd=lambda n:(H/n).read_text()
for src,out in (('page.html','index.html'),('daf.html','daf.html'),('mora.html','mora.html'),('luach.html','luach.html')):
    if not (H/src).exists(): continue
    t=rd(src)
    for k,v in (('/*FONTS*/',fonts),('/*ENGINE*/',rd('engine.js')),('/*HOUSES*/',rd('houses.js')),('/*LOGO*/',logo),('<!--EXP-->',tag_for(OUT/out)+'\n')): t=t.replace(k,v)
    (OUT/out).write_text(t); print(out,len(t))
