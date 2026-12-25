# -*- coding: utf-8 -*-
"""מפעל סרטוני ה"למה": רעיון אחד, 15–25 שניות, לוח גיר בכתב יד, בלי קול, אנכי לטלפון.
כל סרטון = סצנה מהמנוע solid3d + רשימת צעדים (מה עשינו / למה?) + שאלה אחת לילד.
שימוש: python3 film.py preview [שמות]   ← גיליון תמונות לבדיקה (/tmp/film/sheet.png)
        python3 film.py [שמות]          ← קובצי MP4 בתיקייה out"""
import sys,os,io,base64,subprocess
from playwright.sync_api import sync_playwright
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(os.path.dirname(HERE));OUT=os.environ.get('OUT','/home/claude/out/films');os.makedirs(OUT,exist_ok=True);os.makedirs('/tmp/film',exist_ok=True)
O,B,R,P,Y,G,K='#ffb43c','#7cc8ff','#ff8080','#d9a6ff','#ffe27a','#8df0b0','#ff8fc4'
m=lambda t:f'<span class="m">{t}</span>';c=lambda k,t:f'<b style="color:{k}">{t}</b>'
RULE=c(O,'צלע')+' · '+c(B,'גובה')+' '+c(R,': 2')
PYTH='''{view:{yaw:0,pitch:0,zoom:27},init:{k:0,n:0,g:0,e:0},draw:(g,P)=>{const A=[-1.2,-1.2],a=3,b=4;/* זווית ישרה ב-A, ניצב a למעלה, ניצב b ימינה */
 const pa=(i,j,s=1)=>[[A[0]-1-i,A[1]+j],[A[0]-i,A[1]+j],[A[0]-i,A[1]+j+1],[A[0]-1-i,A[1]+j+1]],pb=(i,j)=>[[A[0]+i,A[1]-1-j],[A[0]+i+1,A[1]-1-j],[A[0]+i+1,A[1]-j],[A[0]+i,A[1]-j]];
 const Q=[A[0],A[1]+a],u=[.8,-.6],v=[.6,.8],pc=(i,j)=>[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([x,y])=>[Q[0]+u[0]*x+v[0]*y,Q[1]+u[1]*x+v[1]*y]);
 const src=[];for(let j=0;j<3;j++)for(let i=0;i<3;i++)src.push([pa(i,j),'#ff8fc4']);for(let j=0;j<4;j++)for(let i=0;i<4;i++)src.push([pb(i,j),'#8df0b0']);
 if(P.g>.02)P2(g,[pc(0,0)[0],pc(4,0)[1],pc(4,4)[2],pc(0,4)[3]],'#2f5f8a',{al:.35*P.g,b:-1});
 src.forEach(([q,k],i)=>{const shown=cl(P.k*25-i);if(shown<.5)return;const f=cl((P.n-i)/2.2),e=f*f*(3-2*f),t=pc(i%5,Math.floor(i/5)),lift=Math.sin(Math.PI*e)*.6;P2(g,q.map((z,h)=>[lp(z[0],t[h][0],e),lp(z[1],t[h][1],e)+lift]),k,{st:'#17382a',b:e>0&&e<1?3:0});if(e<1&&e>0)return;});
 P2(g,[A,[A[0]+b,A[1]],[A[0],A[1]+a]],'#fff3d6',{b:5});T2(g,A[0]+.45,A[1]+1.3,'3','#ff8fc4',1,22);T2(g,A[0]+1.5,A[1]+.45,'4','#8df0b0',1,22);if(P.e>.5)T2(g,A[0]+2.5,A[1]+1.95,'5','#7cc8ff',1,26);
 if(P.n>.5&&P.e<.5)T2(g,Q[0]+4.2,Q[1]+1.0,Math.min(25,Math.floor(P.n))+'','#ffffff',1,34);}}'''
# app, scene, שלב, שם, צעדים [(מה, למה, פרמטרים, ms, לינארי)], שאלה, תשובה
V={
'tri1':('h8_tri','RECAP[1].s3',1,'למה מחלקים ב־2?',[('חותכים מלבן באלכסון','יוצאים 2 משולשים',{'d':1},300,None),('מסובבים אחד ומניחים על השני','הם בדיוק אותו גודל!',{'t':1},1700,None),('משולש = חצי מלבן','~'+m('24 : 2 = 12'),{'f':1},500,None),(RULE,'ה־2 בא מהחצי',{},100,None)],'צלע '+m('8')+', גובה '+m('5')+'.<br>מה השטח?',m('8 · 5 : 2 = 20')),
'tri2':('h8_tri','RECAP[2].s3',2,'גם המשולש הזה חצי מלבן?',[('מורידים '+c(B,'גובה'),'ישר אל '+c(O,'הצלע'),{'h':1},700,None),('בונים מלבן מסביב','נשארו 2 חתיכות בחוץ',{'r':1},500,None),('מסובבים אותן פנימה','הן מכסות בדיוק את המשולש!',{'t':1},1900,None),('כן! תמיד חצי מלבן','~'+RULE,{'r':0},300,None)],'צלע '+m('10')+', גובה '+m('3')+'.<br>מה השטח?',m('10 · 3 : 2 = 15')),
'tri3':('h8_tri','RECAP[3].s3',3,'מוקש! מי הגובה?',[('הגובה הוא '+c(Y,'5')+'?','~מה דעתכם?',{'s':1},200,None),(c(R,'לא!')+' 5 הוא אלכסוני','גובה חייב לעמוד ישר',{'x':1},200,None),('הגובה הוא '+c(B,'4'),'הוא יוצר זווית ישרה עם הצלע',{'h':1},800,None),(m('9 · 4 : 2 = 18'),'את 5 לא צריך',{},100,None)],'צלע '+m('7')+', גובה '+m('4')+',<br>צלע אלכסונית '+m('5')+'.<br>מה השטח?',m('7 · 4 : 2 = 14')),
'tri4':('h8_tri','RECAP[5].s3',4,'יודעים שטח. מה הגובה?',[('כופלים ב־2','מחזירים את החצי שחסר',{'t':1},1700,None),(m('12 · 2 = 24'),'יש שוב מלבן שלם',{},100,None),(m('24 : 6 = 4'),'שטח המלבן חלקי '+c(O,'הצלע'),{'q':0},200,None)],'השטח '+m('15')+', הצלע '+m('6')+'.<br>מה הגובה?',m('15 · 2 = 30')+'<br>'+m('30 : 6 = 5')),
'cir1':('h8_cyl','RECAP[1].s3',1,'למה היקף הוא '+m('2πr')+'?',[('עוטפים פחית בדף','הדף עושה סיבוב שלם',{'t':0,'zoom':62,'yaw':.4},1500,None),('פותחים. האורך הוא '+c(O,'r')+'?','~מה דעתכם?',{'t':1,'zoom':35,'yaw':0},1300,None),(c(R,'לא! r קצר מדי'),'הוא רק מהאמצע עד הקצה',{'m':1,'n':1},900,None),('6 פעמים r, ועוד '+c('#ff7ad9','קצת'),'~סופרים עד הקצה',{'n':6.2832},3000,['n']),('זה בדיוק סיבוב שלם','~'+m('2 · π · r'),{'t':0,'pitch':.95,'zoom':62},1600,None)],'רדיוס '+m('4')+' ס״מ.<br>מה ההיקף?',m('2 · 3.14 · 4 = 25.12 ס״מ')),
'cir2':('h8_cyl','RECAP[2].s3',2,'למה שטח עיגול הוא '+m('πr²')+'?',[('חותכים כמו פיצה ומסדרים','יצא כמעט מלבן!',{'u':1,'zoom':60},2200,None),('הגובה: '+c(O,'r'),'זה אורך הפרוסה',{'r':1},500,None),('האורך: '+c(Y,'חצי סיבוב'),'חצי מ־'+m('2πr')+' זה '+m('πr'),{'l':1},1200,None),(m('πr · r = πr²'),'אורך כפול גובה',{},100,None)],'רדיוס '+m('2')+' ס״מ.<br>מה השטח?',m('3.14 · 2 · 2 = 12.56 סמ״ר')),
'pyth':('h8_tri',PYTH,1,'מה אומר פיתגורס?',[('בונים ריבוע על כל ניצב','~'+c(K,'3 · 3 = 9').replace('3 · 3 = 9',m('3 · 3 = 9'))+'  ו־'+c(G,m('4 · 4 = 16')),{'k':1},1300,['k']),('ועכשיו ריבוע על היתר','~כמה משבצות ייכנסו?',{'g':1},500,None),('מעבירים את כל המשבצות','~סופרים יחד',{'n':27.5},5200,['n']),('נכנס בדיוק!','~'+c(K,m('9'))+' + '+c(G,m('16'))+' = '+c(B,m('25')),{},100,None),('היתר הוא '+c(B,'5'),'כי '+m('5 · 5 = 25'),{'e':1},200,None)],'הניצבים '+m('9')+' ו־'+m('12')+'.<br>מה היתר?',m('81 + 144 = 225')+'<br>'+m('√225 = 15')),
}
def L(x,y,t,k,s=30): return f'<text x="{x}" y="{y}" fill="{k}" font-size="{s}" text-anchor="middle" font-family="PH">{t}</text>'
def ln(a,b,x,y,k,d=''): return f'<path d="M{a} {b}L{x} {y}" stroke="{k}" stroke-width="6" stroke-linecap="round" {d}/>'
def TR(ax,px,h,ll,lh,slant=None,w=300):
    x0=(400-w)/2;x1=x0+w;p=x0+w*px;b=200;t=b-h
    sq=f'<path d="M{p+16} {b}V{b-16}H{p}" fill="none" stroke="{B}" stroke-width="3"/>'
    return f'<svg viewBox="0 0 400 240"><path d="M{x0} {b}L{x1} {b}L{p} {t}Z" fill="#ffe08a"/>'+sq+ln(p,b,p,t,B)+ln(x0,b,x1,b,O)+(ln(x0,b,p,t,'#ffffff')+L((x0+p)/2-22,(b+t)/2,slant,'#ffffff') if slant else '')+L((x0+x1)/2,234,ll,O)+L(p+22 if px else p-24,(b+t)/2+22,lh,'#17508a' if px else B)+'</svg>'
def CI(n): return f'<svg viewBox="0 0 400 240"><circle cx="200" cy="120" r="105" fill="#d9a6ff" stroke="#fdfbf2" stroke-width="5"/>'+ln(200,120,305,120,O)+'<circle cx="200" cy="120" r="6" fill="#17382a"/>'+L(252,108,n,'#17382a')+'</svg>'
QP={'tri1':TR(0,0,162,8,5,None,260),'tri2':TR(0,.35,90,10,3,None,300),'tri3':TR(0,3/7,160,7,4,5,280),'tri4':TR(0,0,167,6,'?',None,200).replace('</svg>',L(160,170,15,'#17382a',34)+'</svg>'),'cir1':CI(4),'cir2':CI(2),
 'pyth':f'<svg viewBox="0 0 400 240"><path d="M80 200H300L80 35Z" fill="#fff3d6"/><path d="M80 184H96V200" fill="none" stroke="#17382a" stroke-width="3"/>'+ln(80,200,80,35,K)+ln(80,200,300,200,G)+ln(80,35,300,200,B)+L(56,128,9,K)+L(190,234,12,G)+L(212,104,'?',B,36)+'</svg>'}
f64=lambda n:base64.b64encode(open(os.path.join(ROOT,'factory/boards/fonts',n),'rb').read()).decode()
FONT="@font-face{font-family:PH;src:url(data:font/woff2;base64,%s);unicode-range:U+0590-05FF,U+200C-200F,U+20AA}@font-face{font-family:PH;src:url(data:font/woff2;base64,%s);unicode-range:U+0000-024F,U+0370-03FF,U+2000-200B,U+2010-20A9,U+2190-22FF}"%(f64('playpen-sans-hebrew-hebrew-600-normal.woff2'),f64('playpen-sans-hebrew-latin-600-normal.woff2'))
CSS=FONT+'''*{animation:none!important;transition:none!important;box-sizing:border-box}html,body{margin:0;height:960px;overflow:hidden;font-family:PH;color:#fdfbf2}
.F{position:absolute;inset:0;direction:rtl;text-align:center;background:radial-gradient(circle at 30% 20%,#2d6146,#1f4a35 60%,#183b2a)}.F:before{content:"";position:absolute;inset:9px;border:2px solid #0d2419;border-radius:6px}
.lg{position:absolute;top:20px;right:20px;background:#fff;border-radius:10px;padding:5px 9px;height:46px}.lv{position:absolute;top:22px;left:22px;border:2.5px solid #fdfbf2;border-radius:99px;padding:3px 18px;font-size:24px;color:#ffe27a;direction:ltr}
.tt{position:absolute;top:84px;left:16px;right:16px;font-size:37px;line-height:1.3}.cvb{position:absolute;top:150px;left:6px;width:528px;height:505px;overflow:hidden}canvas{position:absolute;left:0;top:0;width:330px;height:315px!important;transform:scale(1.6);transform-origin:0 0;background:none!important}
.box{position:absolute;left:24px;right:24px;top:668px;height:206px;border:2.5px dashed #cfe8d8;border-radius:18px;background:#17382acc;padding:14px 18px;display:flex;flex-direction:column;justify-content:center;gap:10px}.box div{font-size:35px;line-height:1.3}.box .y{font-size:30px;color:#e9f6ee}.box .y i{font-style:normal;color:#ffe27a}
.m{direction:ltr;unicode-bidi:isolate;white-space:nowrap;font:inherit!important}.cr{position:absolute;bottom:26px;left:0;right:0;font-size:19px;color:#b9d6c6}.bar{position:absolute;bottom:62px;left:80px;right:80px;height:6px;border-radius:9px;background:#17382a}.bar i{position:absolute;top:0;right:0;bottom:0;border-radius:9px;background:#ffe27a}
.q{position:absolute;left:24px;right:24px;top:150px;bottom:92px;display:none;flex-direction:column;align-items:center;justify-content:center;gap:16px;font-size:42px;line-height:1.45}.q svg{width:400px;height:240px;direction:ltr}.q .go{color:#ffe27a;font-size:42px}.q .n{font-size:84px;line-height:1.1;color:#ffb43c}.q .an{font-size:36px;white-space:nowrap;color:#8df0b0;border:4px solid #8df0b0;border-radius:20px;padding:10px 26px}'''
SETUP='''([sc,cnt,lv,title,css])=>{const X=eval('('+sc+')');window.XS=X;document.head.insertAdjacentHTML('beforeend','<style>'+css+'</style>');
 document.body.innerHTML=`<div class="F"><img class="lg" src="${LOGO}"><div class="lv">${'★'.repeat(lv)}</div><div class="tt">${title}</div><div class="cvb"><canvas></canvas></div><div class="box" id="box"></div><div class="q" id="q"></div><div class="bar"><i id="bar"></i></div><div class="cr">ערכה: רוני מודן · שחקים</div></div>`;window.eng=solid3d(document.querySelector('canvas'),X);window.ST8=Object.assign({},X.view,X.init);}'''
CLOCK="window.__t=0;window.__q=[];performance.now=()=>window.__t;window.requestAnimationFrame=f=>{__q.push(f);return __q.length};window.tick=d=>{__t+=d;const q=__q;__q=[];q.forEach(f=>f(__t));};"
FPS=30
def page(app):
    h=open(f'{ROOT}/apps/{app}.html',encoding='utf-8').read().replace('Math.min(2,devicePixelRatio||1)','3.4')
    h=h.replace("700 ${s}px Rubik","600 ${s}px PH").replace("ctx.strokeStyle='#13233a'","ctx.strokeStyle='#17382a'")
    i=h.index('const T3=[') if app=='h8_cyl' else h.index('const V0=')
    a,b=h[:i],h[i:]
    if app=='h8_cyl': b=b.replace("'#4fd18b'","'#fff3d6'").replace("i%2?'#ffe27a':RC","i%2?'#ffffff':RC").replace("'#13233a'","'#17382a'")
    else: b=b.replace("'#4fd18b'","'#ffe08a'").replace("'#2f7f57'","'#ffe08a'").replace("P.x>.5?RD:YC","P.x>.5?'#ff5a5a':'#ffffff'").replace("RD,6)","'#ff5a5a',6)")
    p=f'/tmp/film/{app}.html';open(p,'w',encoding='utf-8').write(a+b);return p
def run(vid,prev=False):
    app,sc,lv,title,steps,q,a=V[vid];shots=[];T=[0.0]
    hold1=lambda w,y:1.7+.16*len((w+y).replace('<',' <').split(' '))*0+.9
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':540,'height':960},device_scale_factor=.5 if prev else 2);err=[];g.on('pageerror',lambda e:err.append(str(e)))
        g.add_init_script(CLOCK);g.goto('file://'+page(app));g.evaluate(SETUP,[sc,0,lv,title,CSS]);g.evaluate("Promise.all([document.fonts.load('600 30px PH','אבג'),document.fonts.load('600 30px PH','123π')])");[g.evaluate('tick(33)') for _ in range(4)]
        tot=1.3+sum(s[3]/1000+2.5 for s in steps)+5+2.8
        ff=None if prev else subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-f','lavfi','-i','anullsrc=r=44100:cl=mono','-shortest','-c:v','libx264','-preset','medium','-crf','21','-pix_fmt','yuv420p','-c:a','aac','-b:a','32k','-movflags','+faststart',f'{OUT}/{vid}.mp4'],stdin=subprocess.PIPE)
        def snap():
            g.evaluate('p=>document.getElementById("bar").style.width=p+"%"',min(100,T[0]/tot*100));return g.screenshot(type='jpeg',quality=92)
        def hold(sec):
            T[0]+=sec;s=snap()
            if prev: shots.append(s)
            else: [ff.stdin.write(s) for _ in range(round(sec*FPS))]
        g.evaluate('()=>{document.getElementById("box").style.visibility="hidden"}');hold(1.3)
        for w,y,pr,ms,lin in steps:
            g.evaluate('''([w,y,p,ms,lin])=>{const b=document.getElementById('box');b.style.visibility='visible';b.innerHTML=`<div>${w}</div><div class="y">${y[0]=='~'?y.slice(1):'<i>למה?</i> '+y}</div>`;Object.assign(ST8,p);eng.go({...ST8},ms,lin||undefined)}''',[w,y,pr,ms,lin])
            if prev:
                g.evaluate(f'tick({ms*.5})')
                if ms>1200: shots.append(snap())
                g.evaluate(f'tick({ms*.6})');g.evaluate('tick(33)')
            else:
                for _ in range(round(ms/1000*FPS)+2): g.evaluate(f'tick({1000/FPS})');T[0]+=1/FPS;ff.stdin.write(snap())
            hold(2.4)
        g.evaluate('()=>{for(const s of [".cvb","#box",".tt"])document.querySelector(s).style.display="none";document.getElementById("q").style.display="flex"}')
        for n in (5,4,3,2,1): g.evaluate('h=>document.getElementById("q").innerHTML=h',f'<div class="go">עכשיו אתם!</div>{QP[vid]}<div>{q}</div><div class="n">{n}</div>');hold(1)
        g.evaluate('h=>document.getElementById("q").innerHTML=h',f'{QP[vid]}<div>{q}</div><div class="an">{a}</div>');hold(2.8);b.close()
    if ff: ff.stdin.close();ff.wait()
    print(vid,round(T[0],1),'s',err,flush=True);return shots
if __name__=='__main__':
    ids=[x for x in sys.argv[1:] if x in V] or list(V)
    if 'preview' in sys.argv:
        rows=[[Image.open(io.BytesIO(x)) for x in run(i,True)] for i in ids];w,h=rows[0][0].size;W=max(map(len,rows));im=Image.new('RGB',((w+4)*W,(h+4)*len(rows)))
        for j,r in enumerate(rows):
            for i,x in enumerate(r): im.paste(x,((w+4)*i,(h+4)*j))
        im.resize((im.width*3//4,im.height*3//4)).save('/tmp/film/sheet.png')
    else: [run(i) for i in ids]
