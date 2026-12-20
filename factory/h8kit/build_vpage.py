import json,re,os
P='/home/claude/aplik/share/h8kids/videos.html';s=open(P).read()
J=lambda n:json.load(open('/home/claude/h8kit/split_%s.json'%n))
def parts(n):
    out=[]
    for k,i in enumerate(J(n)):
        f=i['file'][:-4];out.append(('vid/%s.mp4'%f,'img/%s.jpg'%f,'חלק %d: %s'%(k+1,i['title'])))
    return out
def old(f,t,poster):return (f,poster,t)
B=lambda f,t:('BOARD','../../boards/%s.html'%f,t)
T=[('אחוזים וחלק מכמות',[B('table-pct','לוח מונפש: אחוזים (שלם, חלק ואחוז)')]+parts('n-pct')+[B('table-part','לוח מונפש: חלק מכמות')]+parts('n-frac')),
 ('משוואות',[B('table-eq','לוח מונפש: משוואות'),old('vid/eq-basis.mp4','משוואה בצעד ובשני צעדים','img/eq-basis.jpg'),old('vid/eq-a2.mp4','פילוג ומינוס לפני סוגריים','img/eq-a2.jpg'),old('vid/eq-a1.mp4','x בשני הצדדים, ומשוואה עם שברים','img/eq-a1.jpg')]),
 ('זוויות בין ישרים מקבילים',parts('n-parallel')),('יחס',parts('n-ratio')),
 ('מערכת צירים, פיתגורס ושטח',[B('table-coord','לוח מונפש: אורך צלע, פיתגורס ושטח')]+parts('n-pyth')+[old('vid/tzirim-pitagoras.mp4','מערכת צירים ופיתגורס','img/vid_tzirim-pitagoras.jpg'),old('../h8/vid/meshulash-pitagoras.mp4','משולש ישר זווית ופיתגורס','IMGMESH')]),
 ('סטטיסטיקה: שכיח, שכיחות יחסית, חציון וממוצע',[B('table-rel','לוח מונפש: שכיחות יחסית')]+parts('n-stats')),
 ('קריאת גרף',[old('vid/graph-1.mp4','חלק 1: מ־y ל־x בגרף','img/graph-1.jpg'),old('vid/graph-2.mp4','חלק 2: מ־x ל־y בגרף','img/graph-2.jpg')]),
 ('מעגל ועיגול',parts('n-circle'))]
m=re.search(r'<img class="vthumb[^>]*>|poster="(img/[^"]*mesh[^"]*)"',s);mesh=m.group(1) if m and m.group(1) else None
for z in re.findall(r'poster="([^"]+)" src="\.\./h8/vid/meshulash-pitagoras\.mp4"',s): mesh=z
def cnt(L):
    n=sum(1 for x in L if x[0]!='BOARD');b=len(L)-n
    r='סרטון אחד' if n==1 else '%d סרטונים'%n
    return r+(' ולוח מונפש' if b==1 else (' ו־%d לוחות מונפשים'%b if b else ''))
out=''
for i,(h,L) in enumerate(T):
    out+='<details id="t%d"><summary>%d. %s <small>· %s</small></summary>'%(i,i+1,h,cnt(L))
    for f,pst,t in L:
        if f=='BOARD':
            out+='<div class="card"><div class="t">%s</div><a class="board" href="%s">▶ פותחים את הלוח · יש כפתור הקראה 🔊</a></div>'%(t,pst);continue
        pst=mesh if pst=='IMGMESH' else pst
        out+='<div class="card"><div class="t">%s</div><video controls playsinline preload="none" poster="%s" src="%s"></video><a class="dl" href="%s" download>⬇ להורדה</a></div>'%(t,pst,f,f)
    out+='</details>'
a=s.index('<details');b=s.rindex('</details>')+len('</details>')
s=s[:a]+out+s[b:]
if 'a.board' not in s: s=s.replace('</style>','a.board{display:block;margin:8px 0;padding:14px;border-radius:14px;background:#e8f0fb;color:#1f3b63;text-decoration:none;font-weight:700;text-align:center;font-size:18px}</style>',1)
open(P,'w').write(s)
for f in re.findall(r'(?:src|poster|href)="([^"]+)"',out):
    if not os.path.exists(os.path.join(os.path.dirname(P),f)):print('MISSING',f)
print('ok',len(T),out.count('<video'))
