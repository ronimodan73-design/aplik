import asyncio,sys,random
from playwright.async_api import async_playwright
async def m(w,h,tag):
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=1.5);pg.on('pageerror',lambda e:print('ERR',str(e)[:300]));pg.set_default_timeout(4000);n=[0]
    async def shot():
      n[0]+=1;await pg.screenshot(path=f'{tag}{n[0]:02d}.png')
    T=lambda:pg.inner_text('#t');B=None
    async def dr(P):
      B=await pg.locator('#stage').bounding_box();P=[(B['x']+x,B['y']+y) for x,y in P];await pg.mouse.move(*P[0]);await pg.mouse.down()
      for a,c in zip(P,P[1:]):
        for i in range(1,13):t=i/12;await pg.mouse.move(a[0]+(c[0]-a[0])*t+random.uniform(-3,3),a[1]+(c[1]-a[1])*t+random.uniform(-3,3))
      await pg.mouse.up();await pg.wait_for_timeout(650)
    px=lambda q:pg.evaluate("q=>{const r=__g().A0().px(...q);return[r.x,r.y]}",q)
    async def solve():
      for i in range(3):
        await pg.locator('#ui button').nth(i).click();await pg.wait_for_timeout(120)
        if await pg.locator('#ui button.no').count()==0:break
        print('   hint',await T())
      print('  ok',await T(),await pg.inner_text('#eq'))
    await pg.goto('file:///home/claude/gz/test.html#points');await pg.wait_for_timeout(1300);await shot()
    for k in range(5):
      t=await pg.evaluate("(()=>{const P=__g().P0;return P.L[P.i]})()");m=t['m'];print(t['k'],t['K'],m,await T())
      A,Z=await px(t['K'][0]),await px(t['K'][-1])
      if k in(0,2,3):
        bad=[m[0]-2 if m[0]>0 else m[0]+2,m[1]-1 if m[1]>0 else m[1]+1];await dr([A,await px(bad),Z]);print('  bad:',await T());await shot();await pg.locator('#ui button').first.click()
      M=await px(m)
      await dr([A,M,Z] if k%2==0 else [Z,M]);print('  good:',await T());await shot();await solve();await pg.locator('#ui button').first.click();await pg.wait_for_timeout(150);await shot();await solve();await shot();await pg.locator('#ui button').first.click();await pg.wait_for_timeout(150)
      if t['k'] in('rect','sq'):await solve();await shot();await pg.locator('#ui button').first.click();await pg.wait_for_timeout(150)
    print(await T(),await pg.locator('#ui button').count());await shot()
    pg2=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=1.5);pg2.on('pageerror',lambda e:print('ERR',str(e)[:300]));pg=pg2;pg.set_default_timeout(4000)
    await pg.goto('file:///home/claude/gz/test.html#free');await pg.wait_for_timeout(700);R=pg.locator('#ui button.go');await R.click();print(await T());await shot()
    B=await pg.locator('#stage').bounding_box();q=lambda x,y:(x*B['width'],y*B['height'])
    await dr([q(.5,.1),q(.85,.8),q(.15,.8),q(.5,.11)]);await R.click();await shot();await solve();await shot();await pg.locator('#ui button').nth(1).click()
    await dr([q(.5,.1),q(.45,.95)]);
    for _ in range(8):
      await R.click();await pg.wait_for_timeout(100);print(await pg.inner_text('#eq'));await solve()
      if _==4:await shot()
    await b.close()
asyncio.run(m(int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]))
