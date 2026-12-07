"""Collect every sentence a board speaks (cards + traps) -> boards/audio/<name>/lines.json + lines.txt for Roni's voice (Chatterbox).
   python3 tools/board_lines.py like-terms"""
import sys,json,os,re,hashlib
from playwright.sync_api import sync_playwright
ONES=['אפס','אחת','שתיים','שלוש','ארבע','חמש','שש','שבע','שמונה','תשע']
TEENS=['עשר','אחת עשרה','שתים עשרה','שלוש עשרה','ארבע עשרה','חמש עשרה','שש עשרה','שבע עשרה','שמונה עשרה','תשע עשרה']
TENS=['','','עשרים','שלושים','ארבעים','חמישים','שישים','שבעים','שמונים','תשעים']
def num(n):
  n=int(n)
  if n<10: return ONES[n]
  if n<20: return TEENS[n-10]
  if n<100: t,o=divmod(n,10); return TENS[t]+('' if o==0 else ' ו'+ONES[o])
  if n<1000:
    h,r=divmod(n,100); hs={1:'מאה',2:'מאתיים'}.get(h, ONES[h]+' מאות')
    return hs+('' if r==0 else (' ו'+num(r) if r<20 or r%10==0 else ' '+num(r)))
  return str(n)
def speak(s):
  s=re.sub(r'(\d+)½',lambda m:num(m.group(1))+' וחצי',s); s=re.sub(r'(\d+)¼',lambda m:num(m.group(1))+' ורבע',s)
  s=s.replace('½','חצי').replace('⅔','שני שלישים')
  s=re.sub(r'(\d)\s*:\s*(\d)',r'\1 חלקי \2',s); s=s.replace(':',',')
  s=re.sub(r'(\d+)\s*x',lambda m:num(m.group(1))+' איקס',s)
  s=re.sub(r'(\d+)',lambda m:num(m.group(1)),s)
  for a,b in [('−',' מינוס '),('-',' מינוס '),('+',' פלוס '),('=',' שווה '),('·',' כפול '),('x',' איקס '),('⇐',' ולכן ')]: s=s.replace(a,b)
  s=s.replace('ב־','ב').replace('ל־','ל').replace('ש־','ש').replace('מ־','מ')
  s=re.sub(r'[✓()⚠—]',' ',s); s=re.sub(r'\s+',' ',s).strip(); s=re.sub(r',\s*\.','.',s); return s
name=sys.argv[1]; root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
with sync_playwright() as p:
  b=p.chromium.launch(); pg=b.new_page(viewport={"width":1280,"height":720})
  pg.goto(f"file://{root}/boards/{name}.html"); pg.wait_for_timeout(1200)
  n=pg.evaluate("STEPS.length"); seen=[]
  for i in range(n):
    dur=pg.evaluate(f"STEPS[{i}].dur"); pg.evaluate(f"go({i}); playing=false;")
    k=0.0
    while k<=dur:
      for s in pg.evaluate(f"(function(){{ t={k}; window.__say=[]; var rr=window.__rawRender||render; rr(); return window.__say||[]; }})()"):
        if s not in seen: seen.append(s)
      k+=0.25
  b.close()
out=f"{root}/boards/audio/{name}"; os.makedirs(out,exist_ok=True)
items=[{"id":f"{name}-{j+1:02d}","text":s,"speak":speak(s),"file":f"{name}-{j+1:02d}.mp3"} for j,s in enumerate(seen)]
json.dump(items,open(out+"/lines.json","w",encoding="utf-8"),ensure_ascii=False,indent=1)
open(out+"/lines.txt","w",encoding="utf-8").write("\n".join(f"{it['id']}: {it['speak']}" for it in items))
print(len(items),"lines ->",out)
