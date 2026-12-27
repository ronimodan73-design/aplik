import re,sys,time
from playwright.sync_api import sync_playwright
from PIL import Image
src=open('ts.py').read(); MOCK=re.search(r'MOCK="""(.*?)"""',src,re.S)[1]
W={0:'אפס',1:'אחת',2:'שתיים',3:'שלוש',4:'ארבע',5:'חמש',6:'שש',7:'שבע',8:'שמונה',9:'תשע'}
FAST="const _st=window.setTimeout;window.setTimeout=(f,m,...a)=>_st(f,(m||0)/6,...a);const _pn=performance.now.bind(performance);performance.now=()=>_pn()*6;const _raf=window.requestAnimationFrame;window.requestAnimationFrame=f=>_raf(t=>f(performance.now()));"
with sync_playwright() as p:
  b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
  for w,h in((390,844),(360,640)):
    g=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1.5).new_page();e=[];g.on('pageerror',lambda x:e.append(str(x)))
    g.add_init_script(MOCK+FAST);g.goto('file:///home/claude/blichalon/out/index.html#bdika');S=[]
    def s():
      f=f'/tmp/n{w}_{len(S)}.png';g.screenshot(path=f);S.append(Image.open(f).convert('RGB'))
    def bad(tag):
      q=g.evaluate("""()=>[...document.querySelectorAll('#card>*,#bub>*,#eq>*')].filter(e=>{const p=e.parentElement,r=e.getBoundingClientRect(),q=p.getBoundingClientRect();return r.width&&getComputedStyle(p).display!='none'&&(r.top<q.top-1||r.bottom>q.bottom+1||r.left<q.left-1||r.right>q.right+1)}).map(e=>e.textContent)""")
      if q:print('גלישה',w,tag,q)
    def hear(t):
      if not g.evaluate("!!document.getElementById('mic')&&document.getElementById('mic').classList.contains('on')"):
        if g.locator('#mic').count():g.click('#mic');g.wait_for_timeout(15)
      g.evaluate("t=>window.REC&&HEAR(t)",t)
    num=lambda v:('מינוס ' if v<0 else '')+W[abs(v)]
    g.click('#go');seen=set();wrong=set();nights=0;t0=time.time()
    while nights<7 and time.time()-t0<200:
      st=g.evaluate("()=>{const s=BL.s;return{mode:s.mode,q:s.q,r:s.r,pos:s.pos,shift:s.save.shift}}");m,q=st['mode'],st['q'];key=(st['shift'],st['r'])
      if g.evaluate("getComputedStyle(document.getElementById('end')).display")=='flex':
        g.wait_for_timeout(150);s();nights+=1
        if nights==1:g.reload();g.wait_for_timeout(200);s();g.click('#go')
        elif nights<7:g.click('#again')
        g.wait_for_timeout(100);continue
      if g.locator('[data-k=next]').count():
        bad(('eq',key));
        if w==390 and (key[0]>1 and key[1] in(0,4) ) or key==(0,1):s()
        g.click('[data-k=next]');g.wait_for_timeout(60);continue
      if m in('move','yn','level','hide'):
        g.wait_for_timeout(60)
        if g.evaluate("BL.s.mode")!=m:continue
        bad((m,key))
        if key not in seen and (key[0]>0) and key[1]in(0,2,4):seen.add(key);s()
        flip=(key not in wrong) and (hash(key)+w)%3==0
        if flip:wrong.add(key)
        if m=='move':
          d=q['goal']-st['pos'];
          if flip:d=(d+1) if d+1 else d-1
          hear(('תעלה ' if d>0 else 'תרד ')+W[min(9,abs(d))])
        elif m=='yn':
          a=(q.get('claim')==q.get('ans')) if q.get('trick') else False
          hear('כן' if a!=flip else 'לא')
        elif m=='level':hear(num(-q['ans'] if flip else q['ans']))
        else:hear('מינוס שלוש')
      g.wait_for_timeout(50)
    print(w,'לילות',nights,'שגיאות',e,g.evaluate("JSON.stringify(BL.s.save)"),round(time.time()-t0),'ש')
    if w==390:
      bb=g.evaluate("""()=>{const bad=[];for(const k in BL.G)for(let sk=0;sk<4;sk++){BL.skill(sk);for(let i=0;i<4000;i++){const q=BL.G[k](i%2);const inr=v=>Math.abs(v)<=5;let ok=inr(q.pos)&&inr(q.goal);if(k==='move'||k==='fog')ok=ok&&q.pos!==q.goal&&Math.abs(q.goal-q.pos)<=9&&(q.icon===5?q.goal===0:[0,2,4].includes(q.icon)?q.goal<0:q.goal>0);if(k==='bluff')ok=ok&&q.pos+q.k===q.ans&&inr(q.claim);if(k==='two')ok=ok&&q.pos+q.b+q.c===q.ans&&inr(q.pos+q.b);if(k==='start')ok=ok&&q.ans+q.b===q.pos;if(!ok)bad.push([k,q])}}return bad.slice(0,5)}""");print('מחולל',bb)
    c=7;WW=S[0].width//2;HH=S[0].height//2;o=Image.new('RGB',(WW*c,HH*((len(S)+c-1)//c)))
    for i,m in enumerate(S):o.paste(m.resize((WW,HH)),(i%c*WW,i//c*HH))
    o.save(f'/tmp/ns{w}.png')
  b.close()
