import asyncio,sys,math
from playwright.async_api import async_playwright
async def m(w,h,tag):
  async with async_playwright() as p:
    b=await p.chromium.launch();c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=1.5);pg=await c.new_page();pg.on('pageerror',lambda e:print('ERR',str(e)[:300]));pg.set_default_timeout(4000);n=[0]
    T=lambda:pg.inner_text('#t');E=lambda:pg.inner_text('#eq')
    async def shot():
      n[0]+=1;await pg.screenshot(path=f'{tag}{n[0]:02d}.png')
    async def box():return await pg.locator('#stage').bounding_box()
    async def G():return await pg.evaluate('__g()')
    async def pts():
      B=await box();F=(await G())['F'];f=lambda q:(B['x']+q['x'],B['y']+q['y']);return f(F['top']),[f(q) for q in F['pts']],F
    async def st(P,wob=6,wait=950):
      await pg.mouse.move(*P[0]);await pg.mouse.down()
      for a,z in zip(P,P[1:]):
        for i in range(1,17):k=i/16;await pg.mouse.move(a[0]+(z[0]-a[0])*k+wob*math.sin(i*1.4)*(i<16),a[1]+(z[1]-a[1])*k)
      await pg.mouse.up();await pg.wait_for_timeout(wait)
    async def solve1(s=True):
      for i in range(4):
        before=await T();await pg.locator('#ui button').nth(i).click();await pg.wait_for_timeout(120)
        if await pg.locator('#ui button.no').count()==0:break
        print('   hint',await T())
      print('ok:',await T(),'|',await E())
    async def go(i=0):await pg.locator('#ui button').nth(i).click();await pg.wait_for_timeout(250)
    async def tri(P):
      B=await box();q=[(B['x']+x*B['width'],B['y']+y*B['height']) for x,y in P];await st(q+[q[0]],5,1100)
    async def fin():
      await go();await shot();await solve1();await go();await shot();await solve1();await go();print(await T())
    await pg.goto('file:///home/claude/gz/test.html#inside');await pg.wait_for_timeout(700);await shot()
    await tri([(.45,.2),(.9,.75),(.1,.7)]);print(await T());await shot();t,q,F=await pts();print(F)
    async def steps(k):
      for j in range(k):
        await pg.wait_for_timeout(700);await shot();await solve1();await go()
    await st([t,(q[0][0]+(q[1][0]-q[0][0])*.45,q[0][1]+8)]);print(await T());await go();await steps(3);print(await T());await go()
    await tri([(.2,.2),(.9,.5),(.15,.85)]);t,q,F=await pts();print(F);await st([q[-1],(w-8,q[-1][1]+12)]);print(await T());await shot();await go();await steps(2);await go()
    await tri([(.5,.1),(.92,.8),(.08,.8)]);t,q,F=await pts();await st([t,(q[0][0]+(q[1][0]-q[0][0])*.33,q[0][1]+8)]);await st([t,(q[0][0]+(q[1][0]-q[0][0])*.68,q[0][1]+8)]);print(await T());await shot();await go();await steps(4);await shot();await go(0);await go(1);await fin()
    await pg.goto('about:blank');await pg.goto('file:///home/claude/gz/test.html#axes');await pg.wait_for_timeout(700);await shot()
    async def xy(L):
      B=await box();K=(await G())['K'];return [(B['x']+K['ox']+x*K['c'],B['y']+K['oy']-y*K['c']) for x,y in L]
    await st(await xy([(-3.2,2.9),(2.1,3.2),(1.9,-2.1),(-2.9,-1.8),(-3.1,2.8)]),5,1200);print(await T());await shot();await solve1();await shot();await go()
    await shot();k=(await G())['K']['b'];await st(await xy([(k['x0'],k['y0']),(k['x1'],k['y1'])]),7,1300);await shot();print(await T());await pg.wait_for_timeout(2600);await shot();await solve1();await shot();await go()
    for rep in range(2):
      await st(await xy([(-4.2,-2.8),(3.8,-.7),(-1.2,3.7),(-4.1,-2.7)] if rep==0 else [(1.3,3.2),(4,-3),(-3,1),(1.2,3.1)]),5,1200);print(await T());await shot()
      if rep==0:await go(1)
      B=(await G())['K']['b'];await st(await xy([(B['x0']-.3,B['y1']+.3),(B['x1']+.3,B['y1']+.3),(B['x1']+.3,B['y0']-.3),(B['x0']-.3,B['y0']-.3),(B['x0']-.3,B['y1']+.2)]),5,1100);print(await T(),await E());await shot()
      for q in (await G())['K']['reg']:
        cx=sum(p['x'] for p in q['P'])/3;cy=sum(p['y'] for p in q['P'])/3;await st(await xy([(cx-.4,cy),(cx+.4,cy)]),3,350)
      await shot();await pg.wait_for_timeout(2500);print(await T(),await E());await shot();await solve1();await shot()
      if rep==0:await go(1)
    await go(0);await solve1();await fin();await go();await pg.wait_for_timeout(300);await pg.screenshot(path=f'{tag}99.png',full_page=True);await pg.reload();await pg.wait_for_timeout(700);print('reload report:',await pg.locator('#rep h2').first.inner_text())
    await b.close()
asyncio.run(m(int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]))
