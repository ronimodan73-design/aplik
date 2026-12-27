import base64
# בונה מ-src.html: index.html (לאתר), test.html (לבדיקות). הרצה מתוך factory/kishkush
A='../../studio/';b=lambda f:base64.b64encode(open(A+f,'rb').read()).decode()
s=open('src.html').read();F=''
for fam,w,rng,fs in [('Fredoka',600,'',['fredoka']),('Assistant',400,'',['assistant']),('Assistant',800,'',['assistant'])]:
  for sub,u in [('hebrew','U+0590-05FF,U+200C-2010,U+20AA,U+FB1D-FB4F'),('latin','U+0000-00FF,U+2000-206F,U+2212')]:
    F+="@font-face{font-family:%s;font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}\n"%(fam,'400 500' if w==400 else '600 800' if fam=='Assistant' else w,b('fonts/%s-%s-%d-normal.woff2'%(fs[0],sub,w)),u)
h=s.replace('FONTS',F).replace('LOGO','data:image/png;base64,'+b('logo.png'))
open('index.html','w').write(h);open('test.html','w').write(h.replace("$('work').onclick=report;","$('work').onclick=report;window.__g=()=>({R,O,T,F:F&&{top:F.top,pts:F.pts,B:F.B,C:F.C,cuts:F.cuts},phase,K:K&&{ox:K.ox,oy:K.oy,c:K.c,b:K.b,T:K.T,reg:K.reg.map(q=>({P:q.P,s:q.s}))}});",1))
print(len(h))
# --- פרסום לאתר: תוקף 3 חודשים, תגיות וואטסאפ, ודף מורים ---
import re,subprocess,sys
E=sys.argv[1] if len(sys.argv)>1 else '2027-03-27'
ex=re.search(r'<script id="roni-expire">.*?</script>',open('../../share/noa/index.html').read(),re.S).group(0)
ex=re.sub(r'var E="[\d-]+"','var E="%s"'%E,ex)
og=lambda t,d:'<meta property="og:title" content="%s"><meta property="og:description" content="%s"><meta property="og:image" content="https://ronimodan73-design.github.io/aplik/studio/logo.png">'%(t,d)
subprocess.run([sys.executable,'teacher_page.py'],check=True)
g=open('index.html').read().replace('<title>','\n'+ex+'\n'+og('קשקוש שגוזר','מקשקשים, גוזרים ומגלים. ערכה: רוני מודן · שחקים')+'<title>',1)
open('../../share/cut/index.html','w').write(g)
m=open('morot.html').read().replace('META',ex+'\n'+og('קשקוש שגוזר – למורים','בוחרים נושא, מעתיקים הודעה ושולחים. ערכה: רוני מודן'),1)
open('../../share/cut/morot.html','w').write(m)
