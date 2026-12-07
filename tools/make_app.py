#!/usr/bin/env python3
"""הופך כל דף באפליקציות של רוני ל"אפליקציה אמיתית" בטלפון:
אייקון במסך הבית, מסך מלא בלי שורת כתובת, עובד בלי אינטרנט,
ופס התקנה ידידותי לילד (אנדרואיד: כפתור אחד; אייפון: הוראה עם חץ).
שימוש: python3 tools/make_app.py            (כל apps/)
       python3 tools/make_app.py apps/x.html (דף מסוים)"""
import re, sys, json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
ROOT = Path(__file__).resolve().parent.parent; APPS = ROOT / "apps"
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
SYMBOL = {"balance": "a=b", "bridge": "△", "eq_vault": "x?", "lit_shirim": "שיר",
          "malben50": "▭", "studio": "★", "y10_sys2_solved": "6"}
TAG = re.compile(r'<script id="roni-install">.*?</script>\n?', re.S)

BAR = r'''<script id="roni-install">(function(){
if(!/^https?:/.test(location.protocol))return;
var sa=matchMedia('(display-mode: standalone)').matches||navigator.standalone;if(sa)return;
var ios=/iPhone|iPad|iPod/.test(navigator.userAgent),and=/Android/.test(navigator.userAgent);if(!ios&&!and)return;
try{if(localStorage.getItem('roniInstNo'))return;}catch(e){}
var dp=null;addEventListener('beforeinstallprompt',function(e){e.preventDefault();dp=e;var b=document.getElementById('riGo');if(b)b.style.display='inline-block';});
function show(){var d=document.createElement('div');d.id='roniInst';
d.style.cssText='position:fixed;left:8px;right:8px;bottom:8px;z-index:99999;background:#14233b;color:#fff;border:2px solid #ffd166;border-radius:16px;padding:12px 14px;font:600 16px/1.45 Assistant,Arial,sans-serif;direction:rtl;box-shadow:0 8px 30px rgba(0,0,0,.45)';
var t=ios?'📲 <b>הפכו אותי לאפליקציה!</b><br>לחצו על <b>שיתוף</b> <span style="font-size:20px">⬆️</span> בתחתית המסך ← <b>"הוספה למסך הבית"</b>':'📲 <b>הפכו אותי לאפליקציה!</b><br>אייקון במסך הבית, מסך מלא, עובד גם בלי אינטרנט.';
d.innerHTML=t+'<div style="margin-top:8px;display:flex;gap:8px;justify-content:flex-start"><button id="riGo" style="display:none;background:#ffd166;color:#14233b;border:0;border-radius:10px;padding:8px 16px;font:800 16px Assistant,Arial">התקנה</button><button id="riNo" style="background:transparent;color:#cfd8e3;border:1px solid #5b6b82;border-radius:10px;padding:8px 14px;font:600 15px Assistant,Arial">אחר כך</button></div>';
document.body.appendChild(d);if(dp)document.getElementById('riGo').style.display='inline-block';
document.getElementById('riGo').onclick=function(){if(!dp)return;dp.prompt();dp.userChoice.then(function(){d.remove();});};
document.getElementById('riNo').onclick=function(){d.remove();try{localStorage.setItem('roniInstNo','1');}catch(e){}};}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',function(){setTimeout(show,2500)});else setTimeout(show,2500);
if('serviceWorker' in navigator)navigator.serviceWorker.register('../sw.js',{scope:'../'}).catch(function(){});
})();</script>
'''

def icon(id_, sym):
    for s in (180, 192, 512):
        im = Image.new("RGB", (s, s), "#0f1b2d"); d = ImageDraw.Draw(im)
        f = ImageFont.truetype(FONT, int(s * (0.42 if len(sym) <= 2 else 0.3)))
        w, h = d.textbbox((0, 0), sym, font=f)[2:]
        d.text(((s - w) / 2, s * 0.42 - h / 2), sym, font=f, fill="#5ec8ff")
        d.rounded_rectangle([s * .24, s * .76, s * .76, s * .79], radius=s * .02, fill="#4cd38a")
        im.save(APPS / f"icon-{id_}-{s}.png")

def ensure_manifest(p):
    t = p.read_text(encoding="utf-8"); id_ = p.stem
    if 'rel="manifest"' in t: return t
    title = re.search(r"<title>([^<|·–]*)", t); name = (title.group(1) if title else id_).strip()
    (APPS / f"{id_}.webmanifest").write_text(json.dumps({"name": name, "short_name": name[:12], "lang": "he", "dir": "rtl",
        "start_url": f"{id_}.html", "scope": "./", "display": "standalone", "background_color": "#0f1b2d",
        "theme_color": "#0f1b2d", "icons": [{"src": f"icon-{id_}-192.png", "sizes": "192x192", "type": "image/png"},
        {"src": f"icon-{id_}-512.png", "sizes": "512x512", "type": "image/png"}]}, ensure_ascii=False), encoding="utf-8")
    if not (APPS / f"icon-{id_}-192.png").exists(): icon(id_, SYMBOL.get(id_, "∑"))
    links = (f'<link rel="manifest" href="{id_}.webmanifest"><link rel="apple-touch-icon" href="icon-{id_}-180.png">'
             '<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">')
    return re.sub(r"(<head[^>]*>)", r"\1\n" + links.replace("\\", "\\\\"), t, count=1, flags=re.I)

def process(p):
    t = ensure_manifest(p); t = TAG.sub("", t)
    t = re.sub(r"(</body>)", BAR.replace("\\", "\\\\") + r"\1", t, count=1, flags=re.I) if re.search("</body>", t, re.I) else t + BAR
    p.write_text(t, encoding="utf-8")

if __name__ == "__main__":
    files = [Path(a) for a in sys.argv[1:]] or [p for p in APPS.glob("*.html") if not p.stem.endswith("_src")]
    for p in files: process(p)
    print(f"{len(files)} apps ready")
