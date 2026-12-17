import base64
s=open('/home/claude/eqboard/src.html',encoding='utf-8').read()
F='/home/claude/toast/fonts/package/files/'
css=''
for w in ['500','800']:
  for sub,rng in [('hebrew','U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F'),('latin','U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2190-21FF,U+2212,U+2215,U+FEFF,U+FFFD')]:
    b=base64.b64encode(open(F+f'rubik-{sub}-{w}-normal.woff2','rb').read()).decode()
    css+=f'@font-face{{font-family:"R";font-weight:{w};src:url(data:font/woff2;base64,{b}) format("woff2");unicode-range:{rng}}}\n'
s=s.replace('/*FONTS*/',css)
for p in ['/home/claude/eqboard/board.html','/home/claude/eqboard/מה מפריע ל-x - משוואות לחינוך מיוחד.html']:
  open(p,'w',encoding='utf-8').write(s)
