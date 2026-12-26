"""בונה את דף נועה: app.html + פריימים + גופן + לוגו → קובץ אחד. הרצה: python3 build.py <תיקיית פריימים> <aplik> <פלט>"""
import sys,base64,json,re,cv2
from pathlib import Path
fr,ap,out=map(Path,sys.argv[1:4]);h=(Path(__file__).parent/'app.html').read_text()
b=lambda d,m:f'data:{m};base64,'+base64.b64encode(d).decode()
F={}
for k in [f'{i:03d}' for i in range(55,110)]+['b1','b2']:
    im=cv2.imread(str(fr/f'{k}.png'));F[str(int(k)) if k.isdigit() else k]=b(cv2.imencode('.webp',im,[cv2.IMWRITE_WEBP_QUALITY,74])[1].tobytes(),'image/webp')
rude=r'\s[ובהלשכ]*(זונה|זונות|שרמוט\S*|מניאק\S*|מניוק\S*|זין|חרא|קקי|שיט|כוסית|כוס|קוס|כוסאמק|כוסעמק|מפגר\S*|מטומטמ?\S*|סתומה?|אידיוט\S*|טיפשה?|דביל\S*|תזדיינ\S*|תזדיין|מזדיינ\S*|זדיין|מגעיל\S*|מכוער\S*|תמותי|שתקי|תשתקי|fuck\S*|shit|bitch)\s|בן זונה|לך תז|לכי תז|כוס א|קוס א'
h=h.replace('/*FONTS*/',"".join(x for x in re.findall(r'@font-face\{[^}]*\}',(ap/'apps/factory/fonts.css').read_text()) if 'Rubik' in x)).replace('/*LOGO*/',b((ap/'share/z7/logo.png').read_bytes(),'image/png')).replace('/*FRAMES*/',json.dumps(F)).replace('/*RUDE*/',base64.b64encode(json.dumps(rude).encode()).decode())
out.parent.mkdir(parents=True,exist_ok=True);out.write_text(h);print(out,len(h)//1024,'KB')
