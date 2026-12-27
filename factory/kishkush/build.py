import base64
# בונה מ-src.html קובץ אחד עצמאי (גופנים ולוגו בפנים). אחרי הבנייה מוסיפים את roni-expire ותגיות og כמו ב-share/cut
A='../../studio/';b=lambda f:base64.b64encode(open(A+f,'rb').read()).decode()
s=open('src.html').read();F=''
for fam,w,rng,fs in [('Fredoka',600,'',['fredoka']),('Assistant',400,'',['assistant']),('Assistant',800,'',['assistant'])]:
  for sub,u in [('hebrew','U+0590-05FF,U+200C-2010,U+20AA,U+FB1D-FB4F'),('latin','U+0000-00FF,U+2000-206F,U+2212')]:
    F+="@font-face{font-family:%s;font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}\n"%(fam,'400 500' if w==400 else '600 800' if fam=='Assistant' else w,b('fonts/%s-%s-%d-normal.woff2'%(fs[0],sub,w)),u)
h=s.replace('FONTS',F).replace('LOGO','data:image/png;base64,'+b('logo.png'))
open('index.html','w').write(h);open('test.html','w').write(h.replace("$('work').onclick=report;","$('work').onclick=report;window.__g=()=>({R,O,T});",1))
print(len(h))