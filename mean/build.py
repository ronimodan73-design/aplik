#!/usr/bin/env python3
"""בונה את ערכת הממוצע: מכל src/*.html מוציא קובץ עצמאי (גופנים, דמויות, תוקף) אל mean/<name>.html"""
import pathlib,re
H=pathlib.Path(__file__).resolve().parent; R=H.parent
fonts=(R/'apps/factory/fonts.css').read_text()
chars=(H/'src/chars.js').read_text()
EXPIRE='''<script id="roni-expire">(function(){var E="2027-03-13";try{if(location.hash.indexOf("rm-own-7319")>=0)localStorage.setItem("roniOwner","1");if(localStorage.getItem("roniOwner"))return;}catch(e){}if(new Date()<=new Date(E+"T23:59:59"))return;document.documentElement.style.visibility="hidden";document.addEventListener("DOMContentLoaded",function(){document.body.innerHTML='<div style="font-family:Assistant,Arial,sans-serif;direction:rtl;text-align:center;padding:12vh 6vw;background:#0b0c10;color:#f4e4c1;min-height:100vh;box-sizing:border-box"><div style="font-size:64px">⏳</div><h1 style="font-size:34px">תוקף החומר הסתיים</h1><p style="font-size:20px;opacity:.8">ערכה: רוני מודן · כל הזכויות שמורות</p></div>';document.body.style.margin="0";document.documentElement.style.visibility="visible";});})();</script>'''
for f in sorted((H/'src').glob('*.html')):
    s=f.read_text()
    import re as _re
    s=s.replace('<!--EXPIRE-->','')
    s=_re.sub(r'(<meta charset=[^>]*>)',lambda m:m.group(1)+EXPIRE,s,count=1,flags=_re.I)
    s=s.replace('<!--FONTS-->','<style>'+fonts+'</style>').replace('<!--CHARS-->','<script>'+chars+'</script>')
    (H/f.name).write_text(s); print('built',f.name,len(s)//1024,'KB')
