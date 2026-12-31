"""python3 factory/y10/build.py – בונה את share/y10/index.html (קובץ אחד, עובד בלי אינטרנט)"""
import base64,sys,io
from pathlib import Path
R=Path(__file__).resolve().parents[2];H=Path(__file__).parent;sys.path.insert(0,str(R/'tools'))
from add_expiry import tag_for
from PIL import Image
b=lambda p:base64.b64encode(Path(p).read_bytes()).decode()
F=R/'factory/boards/fonts';ff=''
for n,f,w,u in(('Assist','assistant-hebrew-400-normal',400,'U+0590-05FF'),('Assist','assistant-latin-400-normal',400,'U+0000-00FF'),('Assist','assistant-hebrew-800-normal',800,'U+0590-05FF'),('Assist','assistant-latin-800-normal',800,'U+0000-00FF'),('Hand','playpen-sans-hebrew-hebrew-600-normal',600,'U+0590-05FF'),('Hand','playpen-sans-hebrew-latin-600-normal',600,'U+0000-00FF')):
    ff+=f"@font-face{{font-family:{n};font-weight:{w};src:url(data:font/woff2;base64,{b(F/(f+'.woff2'))});unicode-range:{u}}}"
im=Image.open(R/'effects/logo.png').convert('RGBA');im.thumbnail((260,120));o=io.BytesIO();im.save(o,'PNG',optimize=True)
out=R/'share/y10/index.html'
t=(H/'template.html').read_text().replace('/*FONTS*/',ff).replace('/*CONTENT*/',(H/'content.js').read_text()).replace('/*LOGO*/','data:image/png;base64,'+base64.b64encode(o.getvalue()).decode())
t=t.replace('<!--EXP-->',tag_for(out));out.write_text(t);print(len(t)//1024,'KB')
lu=R/'share/y10/luach.html';lu.write_text(t.replace('<html ','<html data-luach="1" ',1).replace('<title>','<title>לוח מונפש · ',1))  # לוח להקרנה
