"""שער הכניסה לכל אפקט חדש: python check.py. בודק שכל אפקט מצייר, בלי שגיאות, בלי הבזק ובלי רעידה."""
import json, pathlib, sys
from playwright.sync_api import sync_playwright
HERE = pathlib.Path(__file__).resolve().parent
with sync_playwright() as p:
    b = p.chromium.launch(args=['--allow-file-access-from-files', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']); pg = b.new_page(viewport={'width': 1080, 'height': 1920}); err = []
    pg.on('pageerror', lambda e: err.append(str(e))); pg.goto((HERE / 'render.html').as_uri()); pg.wait_for_timeout(400)
    pg.evaluate("()=>{window.GLASS_W=270;return glassLoad(GLASS_SAMPLE)}")
    res = pg.evaluate("""()=>{const S=[],small=document.createElement('canvas');small.width=18;small.height=32;const g=small.getContext('2d',{willReadFrequently:true}),D=7;
      const test=(name,sc)=>{try{const T=setScenes(sc);let P=[],bad='',mv=0;for(let t=0;t<T;t+=1/10){draw(t);g.drawImage(cv,0,0,18,32);const d=g.getImageData(0,0,18,32).data,m=[];for(let i=0;i<d.length;i+=4)m.push(d[i]*.3+d[i+1]*.59+d[i+2]*.11);P.push(m)}
        const avg=P.map(m=>m.reduce((a,b)=>a+b)/m.length);for(let i=2;i<P.length;i++){const a=avg[i-1]-avg[i-2];for(let j=i;j<Math.min(P.length,i+6);j++){const c=avg[j]-avg[j-1];if(a*c<0&&Math.abs(a)>8&&Math.abs(c)>8)bad='הבזק בשנייה '+(i/10).toFixed(1)}let flip=0;if(i>3)for(let k=0;k<P[0].length;k++){const x=P[i-2][k]-P[i-3][k],y=P[i-1][k]-P[i-2][k],z=P[i][k]-P[i-1][k];if(x*y<0&&y*z<0&&Math.min(Math.abs(x),Math.abs(y),Math.abs(z))>22)flip++}if(flip>60)bad='רעידה או ריצוד בשנייה '+(i/10).toFixed(1);mv=Math.max(mv,P[i].reduce((q,v,k)=>q+Math.abs(v-P[i-1][k]),0))}
        if(mv<1)bad='לא רואים תנועה';return bad}catch(e){return 'שגיאה: '+e.message}};
      const out={};for(const id in LAYERS)out['אפקט '+id]=test(id,[{style:'event',duration:D,fx:[id],params:{bg:LIGHT_ONLY.has(id)?'night':'paper'}}]);
      out['סגנון זכוכית וגלקסיה']=test('glass',[{style:'glass',duration:17,params:{title:'בדיקה'}}]);
      for(const ev in LOOKS)LOOKS[ev].forEach(l=>out['מראה '+ev+' / '+l[0]]=test(ev,[lookScene(l)]));return out}""")
    bad = {k: v for k, v in res.items() if v}
    for f in sorted((HERE / 'examples').glob('*.json')):
        try: pg.evaluate("s=>setScenes(s)", json.loads(f.read_text(encoding='utf-8')))
        except Exception as e: bad[f.name] = str(e)
    b.close()
print(f'נבדקו {len(res)}.', 'הכול תקין.' if not bad and not err else ''); [print('✗', k, '-', v) for k, v in bad.items()]; [print('✗ שגיאת קוד:', e) for e in err]
sys.exit(bool(bad or err))
