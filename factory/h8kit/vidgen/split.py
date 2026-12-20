import re, sys, importlib, os, json
from engine import render_video, Screen, Text, Shape
from common import *
VID='/home/claude/aplik/share/h8kids/vid'
TOP={'n-solids':'גליל וחרוט','n-disc':'הנחה והתייקרות','n-pct':'אחוזים: חלק ושלם','n-frac':'חלק מכמות','n-parallel':'זוויות בין ישרים מקבילים','n-circle':'מעגל ועיגול','n-pyth':'מערכת צירים ופיתגורס','n-ratio':'יחס','n-percent':'אחוזים','n-stats':'סטטיסטיקה'}
mod=importlib.import_module(sys.argv[1]); S=mod.build(); body=S[1:-1]; end=S[-1]
CAP=float(os.environ.get('CAP','50'))
ch=[];cur=[];t=0
for s in body:
    d=s.duration()
    if cur and t+d>CAP: ch.append(cur);cur=[];t=0
    cur.append(s);t+=d
if cur: ch.append(cur)
def lab(s):
    h=s.header
    if h.startswith('~'): return 'מוקש'
    m=re.match(r'נסו לבד · שאלה (\d) · (.*)',h)
    if m: return 'שאלה %s (%s)'%(m.group(1),m.group(2))
    return h
def nm(c): return ' · '.join(lab(s) for s in c)
info=[]
for k,c in enumerate(ch):
    ti=Screen(name='title');ti.t=0.3
    ti.add(Text(TOP[mod.NAME],640,280,72,align='c'),dur=0.9,gap=0.1)
    ti.add(Text('חלק %d מתוך %d'%(k+1,len(ch)),640,390,44,DIM,align='c',reveal='fade'),dur=0.6,gap=0.1)
    ti.hold(1.4)
    seq=[ti]+c+([end] if k==len(ch)-1 else [])
    out=os.path.join(VID,'%s-%d.mp4'%(mod.NAME,k+1))
    if '--dry' not in sys.argv and (not os.environ.get('ONLY') or os.environ['ONLY']==str(k+1)): render_video(seq,out)
    info.append({'file':'%s-%d.mp4'%(mod.NAME,k+1),'title':nm(c),'dur':round(sum(s.duration() for s in seq),1),'heads':[s.header for s in c]})
json.dump(info,open('/home/claude/h8kit/split_%s.json'%mod.NAME,'w'),ensure_ascii=False)
print(json.dumps(info,ensure_ascii=False))
