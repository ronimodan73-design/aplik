import json,os
CF=json.load(open('config.json')); b0,m0=CF['start'],CF['step']; HS=[b0+m0*i for i in range(5)]; LO,HI=CF['wrong_low'],CF['wrong_high']
assert b0>=1 and m0>=2 and HS[4]<=14 and HS[2]<LO<HS[3]<HI<=16,'מספרים לא מתאימים לעיר: עד 14 קומות לנבו, עד 16 לטעות הגבוהה'
X={k:v.format(step=m0,low=LO-HS[2],high=HI-HS[2]) for k,v in CF['texts'].items()}
LB={'+3o':f'+{m0}','+3y':f'+{m0}','+3g':f'+{m0}','+2p':f'+{LO-HS[2]}','+8p':f'+{HI-HS[2]}','3':str(m0)}
import base64
from playwright.sync_api import sync_playwright
b=lambda p:base64.b64encode(open(p,'rb').read()).decode(); F=os.environ.get('APLIK','../../')
css=f"""@font-face{{font-family:H;src:url(data:font/woff2;base64,{b(F+'apps/hollywood-hand.woff2')})}}
@font-face{{font-family:R;src:url(data:font/woff2;base64,{b(F+'effects/fonts/rubik-latin-900-normal.woff2')})}}
*{{margin:0}}body{{width:720px;height:1280px;position:relative;direction:rtl;text-align:center}}
.h{{position:absolute;left:0;right:0;font-family:H;font-size:64px;line-height:1.2;background:linear-gradient(180deg,#fff3c4,#ffd568 45%,#e8a325);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 3px 5px #000) drop-shadow(0 0 16px rgba(0,0,0,.7));padding:0 24px}}
.n{{position:absolute;font-family:R;direction:ltr;text-shadow:0 3px 8px #000,0 0 18px #000;transform:translate(-50%,-50%)}}
bdi{{direction:ltr;unicode-bidi:isolate;white-space:nowrap;font-family:R;font-size:.86em}}"""
t=lambda y,s,fs=64:f'<div class="h" style="top:{y}px;font-size:{fs}px">{s}</div>'
L=b(F+'effects/logo.png')
T={'a':t(1030,X['a']),'n1':t(90,X['n1']),'n2':t(90,X['n2']),
'q':t(80,X['q'],70),'w10':t(80,X['w10']),'w16':'<div class="h" style="top:110px;font-size:60px;padding:0 200px 0 10px">'+X['w16']+'</div>',
'win':t(90,X['win'],80),'r1':t(80,X['r1']),'r2':t(80,X['r2']),
'q2':t(80,X['q2'],70),
'end':f'<div style="position:absolute;left:0;right:0;top:470px"><img src="data:image/png;base64,{L}" style="width:400px;background:#fff;border-radius:28px;padding:22px 34px"></div>'+t(790,'ערכה: רוני מודן',70)}
for s,c,fs in(('+3o','#ff8a3d',56),('+3y','#ffcf4a',56),('+3g','#ff8a3d',56),('+2p','#ff8a3d',56),('+8p','#ff6f91',56),*[(str(v),'#fff',50) for v in sorted({*HS[:4],LO,HI})],('?','#ffd568',64),('3','#ff8a3d',44),('1','#8fe8ff',40)):
    T['L'+s]=f'<div class="n" style="left:360px;top:640px;font-size:{fs}px;color:{c}">{LB.get(s,s)}</div>'
with sync_playwright() as p:
    pg=p.chromium.launch().new_page(viewport={'width':720,'height':1280})
    for k,h in T.items(): pg.set_content(f'<style>{css}</style><body>{h}'); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(120); pg.screenshot(path=f'tx_{k}.png',omit_background=True)
