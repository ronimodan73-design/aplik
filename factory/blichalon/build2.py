import base64
F='/home/claude/fx/effects/'
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
css=''.join("@font-face{font-family:Rubik;font-weight:%s;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}\n"%(w,b(F+f'fonts/rubik-{s}-{w}-normal.woff2'),u) for w in('700','900') for s,u in(('hebrew','U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F'),('latin','U+0000-00FF,U+2000-200B,U+2011-206F,U+2212')))
import os
os.makedirs('out',exist_ok=True)
for a,b_ in (('solo.html','index.html'),('src_v2.html','two.html')):
    t=open(a,encoding='utf-8').read().replace('@@FONTS@@',css).replace('@@LOGO@@','data:image/png;base64,'+b(F+'logo.png'))
    if b_=='two.html':t=t.replace('<meta name="claude:search"','<meta name="robots" content="noindex">\n<meta name="claude:search"')
    open('out/'+b_,'w',encoding='utf-8').write(t);print(b_,len(t))
