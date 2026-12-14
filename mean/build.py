#!/usr/bin/env python3
"""בונה את ערכת הממוצע: מכל src/*.html מוציא קובץ עצמאי (גופנים, דמויות, תוקף) אל mean/<name>.html"""
import pathlib,re
H=pathlib.Path(__file__).resolve().parent; R=H.parent
fonts=(R/'apps/factory/fonts.css').read_text()
chars=(H/'src/chars.js').read_text()
import sys as _s, os as _o; _s.path.insert(0, _o.path.join(_o.path.dirname(_o.path.abspath(__file__)), '..', 'tools'))
import add_expiry
EXPIRE=add_expiry.snippet('2027-03-14').rstrip()
for f in sorted((H/'src').glob('*.html')):
    s=f.read_text()
    import re as _re
    s=s.replace('<!--EXPIRE-->','')
    s=_re.sub(r'(<meta charset=[^>]*>)',lambda m:m.group(1)+EXPIRE,s,count=1,flags=_re.I)
    s=s.replace('<!--FONTS-->','<style>'+fonts+'</style>').replace('<!--CHARS-->','<script>'+chars+'</script>')
    (H/f.name).write_text(s); print('built',f.name,len(s)//1024,'KB')
