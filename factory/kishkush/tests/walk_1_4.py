import asyncio,sys,math,re
from playwright.async_api import async_playwright
async def main(w,h,tag):
  async with async_playwright() as p:
    b=await p.chromium.launch();c=await b.new_context(service_workers='block',viewport={'width':w,'height':h},device_scale_factor=1.5);pg=await c.new_page()
    er=[];pg.on('pageerror',lambda e:(er.append(str(e)),print('ERR',str(e)[:300])));pg.set_default_timeout(4000)
    await pg.goto('file:///home/claude/gz/test.html');await pg.wait_for_timeout(1500)
    n=[0]
    async def shot(s):
      n[0]+=1;await pg.screenshot(path=f'{tag}{n[0]:02d}_{s}.png')
    T=lambda:pg.inner_text('#t')
    async def box():return await pg.locator('#stage').bounding_box()
    async def path(P,wob=8):
      m=pg.mouse;await m.move(*P[0]);await m.down()
      for a,e in zip(P,P[1:]):
        for i in range(1,17):
          k=i/16;await m.move(a[0]+(e[0]-a[0])*k+wob*math.sin(i*1.4)*(i<16),a[1]+(e[1]-a[1])*k)
      await m.up()
    async def geo(room):
      B=await box();W,H=B['width'],B['height']
      if room==1:R=min(W*.44,H*.47);O=(B['x']+W/2,B['y']+H/2+R/2)
      elif room==2:R=min(W*.42,H*.42);O=(B['x']+W/2,B['y']+H/2)
      else:R=0;O=(B['x']+W/2,B['y']+H-14)
      return B,O,R
    pol=lambda O,a,r:(O[0]+math.cos(math.radians(a))*r,O[1]-math.sin(math.radians(a))*r)
    async def click(t):
      await pg.locator('#ui button',has_text=t).first.click();await pg.wait_for_timeout(250)
    async def solve():# click right option by trying
      for i in range(4):
        before=await pg.locator('#ui button').all_inner_texts()
        await pg.locator('#ui button').nth(i).click();await pg.wait_for_timeout(200)
        if await pg.locator('#ui button.no').count()==0:return
        print('  hint:',await T())
        if i==0:await shot('hint')
    async def fin():
      await click('חושבים');await shot('qa');await solve();await click('שאלה');await shot('qa');await solve();await click('סיימתי')
    await shot('start')
    async def cut(a):
      B=await box();G=await pg.evaluate('__g()');R=G['R'];O=(B['x']+G['O']['x'],B['y']+G['O']['y']);await path([O,pol(O,a,R*1.05)]);await pg.wait_for_timeout(1100);print(await T(),await pg.inner_text('#eq'))
    await cut(63);await shot('one');await click('לחבר');await pg.wait_for_timeout(1100);await shot('drag')
    B=await box();G=await pg.evaluate('__g()');R=G['R'];O=(B['x']+G['O']['x'],B['y']+G['O']['y']);v=(O[0]-R*.5,min(B['y']+B['height']-26,O[1]+R*.9));sp=pol(v,40,R*.5)
    await path([sp,(sp[0]+O[0]-v[0],sp[1]+B['y']+R+12-v[1])],0);await pg.wait_for_timeout(1500);print(await T(),await pg.inner_text('#eq'));await shot('join');await click('עוד ניסוי');await click('כן')
    for a in [40,95,140,68,162,20,116]:await cut(a)
    await shot('multi');await click('לחבר');await pg.wait_for_timeout(2500);print(await T(),await pg.inner_text('#eq'));await shot('mdone')
    await click('מה גיליתי');await shot('concl');await pg.locator('#ui button').nth(1).click();print(' ',await T());await solve();print(await T());await shot('card');await click('הבנתי');await shot('ch');await solve();print(await T(),await pg.inner_text('#eq'));await click('מוקש');await shot('trap');await solve();print(await T());await fin();await click('לחקר הבא')
    await pg.wait_for_timeout(700);await shot('b')
    from_=0
    TT=lambda:T()
    async def cutb(off):
      B=await box();W,H=B['width'],B['height'];G=await pg.evaluate('__g()');R=G['R'];O=(B['x']+G['O']['x'],B['y']+G['O']['y'])
      await path([O,pol(O,90+off,R*1.04)]);await pg.wait_for_timeout(1200);print(await T());await shot('bcut')
      if await pg.locator('#ui button').count():await click('בולט' if 0 else 'בדיוק')
      B=await box();H=B['height'];G=await pg.evaluate('__g()');R=G['R'];O=(B['x']+G['O']['x'],B['y']+G['O']['y'])
      m=pg.mouse;await m.move(*pol(O,72,R*.6));await m.down()
      for i in range(12):
        await m.move(*pol(O,72+i*3.5,R*.6))
      await shot('bmid')
      for i in range(12):await m.move(*pol(O,112+i*2,R*.6))
      await m.up();await pg.wait_for_timeout(600);await shot('bfold');print(await T());await pg.wait_for_timeout(1900);print(await T(),await pg.inner_text('#eq'));await shot('bres')
    await cutb(-14);await click('נייר');await shot('bretry');await cutb(2);await click('עוד');await cutb(-1);await click('מה גיליתי');await solve();print(await T());await shot('bcard');await click('הבנתי');await shot('bq');await solve();await click('מוקש');await shot('btrap');await solve();await click('קסם');await shot('live')
    B=await box();W,H=B['width'],B['height'];R=min(W*.37,H*.6);O=(B['x']+W/2,B['y']+H/2+R/2);m=pg.mouse;await m.move(*pol(O,118,R*.8));await m.down()
    for a in range(118,30,-4):await m.move(*pol(O,a,R*.8))
    await m.up();print(await T(),await pg.inner_text('#eq'));await shot('live2');await click('גיליתי');await solve();print(await T());await shot('bend');await fin();await click('לחקר הבא')
    await pg.wait_for_timeout(700);await shot('r2')
    for i,(a,e) in enumerate([(20,75),(150,50)]):
      B,O,R=await geo(2)
      await path([pol(O,a+180,R*1.05),pol(O,a,R*1.05)]);await pg.wait_for_timeout(800)
      await path([pol(O,e,R*1.05),pol(O,e+180,R*1.05)]);await pg.wait_for_timeout(1300);print(await T())
      d=(e-a)%180;m=a+d/2;s=pol(O,m,R*.7)
      if i==0:
        await shot('four');await path([s,pol(O,a+d+(180-d)/2,R*.6)],0);await pg.wait_for_timeout(1300);print(await T());await shot('wrong');await pg.wait_for_timeout(1700)
      await path([s,pol(O,m+180,R*.6)],0);await pg.wait_for_timeout(1200);print(await T());await shot('cover');await pg.wait_for_timeout(2200);print(await T(),await pg.inner_text('#eq'));await shot('res2')
      if i==0:await click('עוד')
    await click('מה גיליתי');await solve();print(await T());await shot('card2');await click('הבנתי');await shot('ch2');await solve();await click('ומה');await shot('ch2b');await solve();print(await T());await fin();await click('לחקר הבא');await pg.locator('#rooms button').nth(4).click();await pg.wait_for_timeout(900);await shot('r3')
    for i,P in enumerate([[(.5,.15),(.85,.7),(.12,.8)],[(.1,.2),(.9,.3),(.3,.85)]]):
      B,O,R=await geo(3);W,H=B['width'],B['height'];q=[(B['x']+x*W,B['y']+y*H) for x,y in P];await path(q+[q[0]],5);await pg.wait_for_timeout(900);print(await T());await shot('tri')
      st=await pg.evaluate("0")
      # corners after fit
      xs=[a for a,_ in q];ys=[a for _,a in q];hh=H*.56;k=min((W-44)/(max(xs)-min(xs)),hh/(max(ys)-min(ys)),1.6)
      V=[(B['x']+(W-(max(xs)-min(xs))*k)/2+(x-min(xs))*k,B['y']+14+(hh-(max(ys)-min(ys))*k)/2+(y-min(ys))*k) for x,y in q]
      c=(sum(x for x,_ in V)/3,sum(y for _,y in V)/3)
      for v in V:
        t=(v[0]+(c[0]-v[0])*.15,v[1]+(c[1]-v[1])*.15);await path([(t[0]-25,t[1]-10),(t[0]+25,t[1]+10)],3);await pg.wait_for_timeout(150)
      print(await T());await shot('snipped')
      if i==0:await click('קו ישר');await pg.wait_for_timeout(200)
      B2,O2,_=await geo(3);sc=B2['height']/H
      for v in V:
        # recompute after possible stage resize
        kk=await pg.evaluate("1");xs=[a for a,_ in V]
        s=(v[0]+(c[0]-v[0])*.18,v[1]+(c[1]-v[1])*.18)
        await path([s,(O2[0],O2[1]-20)],0);await pg.wait_for_timeout(700);print('  ',await T(),await pg.inner_text('#eq'))
      await pg.wait_for_timeout(900);await shot('closed')
      if i==0:await click('משולש')
    await click('מה גיליתי');await solve();print(await T());await click('הבנתי');await shot('ch3');await solve();print(await T(),await pg.inner_text('#eq'));await shot('ch3ok');await fin();await pg.locator('#work').click();await pg.wait_for_timeout(400)
    await pg.screenshot(path=f'{tag}99_report.png',full_page=True);print('overflow',await pg.evaluate('document.documentElement.scrollWidth-innerWidth'))
    await pg.locator('.big').click();await pg.wait_for_timeout(300);print(await pg.inner_text('.big'));print(await pg.evaluate("document.querySelector('textarea')?.value"))
    print('errors',er);await b.close()
asyncio.run(main(int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]))
