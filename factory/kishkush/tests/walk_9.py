import asyncio,sys,math,random
from playwright.async_api import async_playwright
async def m(w,h,tag):
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=1.5);pg.on('pageerror',lambda e:print('ERR',str(e)[:300]));n=[0]
    async def shot():
      n[0]+=1;await pg.screenshot(path=f'{tag}{n[0]:02d}.png')
    await pg.goto('file:///home/claude/gz/test.html#free');await pg.wait_for_timeout(1200);await shot()
    B=await pg.locator('#stage').bounding_box();W,H=B['width'],B['height']
    async def dr(P,wob=3,say=1):
      P=[(B['x']+x*W,B['y']+y*H) for x,y in P];await pg.mouse.move(*P[0]);await pg.mouse.down()
      for a,c in zip(P,P[1:]):
        for i in range(1,15):
          t=i/14;await pg.mouse.move(a[0]+(c[0]-a[0])*t+random.uniform(-wob,wob),a[1]+(c[1]-a[1])*t+random.uniform(-wob,wob))
      await pg.mouse.up();await pg.wait_for_timeout(650)
      if say:print(await pg.inner_text('#t'),'|',await pg.inner_text('#eq'))
    async def tap(x,y):
      await pg.mouse.click(B['x']+x*W,B['y']+y*H);await pg.wait_for_timeout(100);print(' tap',await pg.inner_text('#t'),'|',await pg.inner_text('#eq'))
    await dr([(.5,.12),(.85,.75),(.15,.75),(.5,.13)]);await shot()
    await dr([(.5,.12),(.42,.76)]);await shot()
    await dr([(.84,.75),(.97,.75)]);await shot();await tap(.85,.75);await shot()
    await dr([(.15,.75),(.7,.45)]);await shot();await tap(.44,.6);await tap(.3,.72);await tap(.6,.65);await shot()
    await dr([(.1,.3),(.9,.35)]);await shot()
    U=pg.locator('#ui button');await U.nth(0).click();await dr([(.1,.1),(.3,.2),(.2,.05),(.35,.12)],6);await U.nth(0).click();await shot()
    for _ in range(3):await U.nth(1).click()
    await U.nth(2).click();print(await pg.inner_text('#t'))
    await dr([(.1,.2),(.9,.7)]);await shot();await dr([(.2,.8),(.8,.1)]);await shot()
    await U.nth(2).click();await dr([(.2,.2),(.8,.21),(.81,.7),(.2,.7),(.2,.22)]);await shot();await dr([(.2,.2),(.8,.7)]);await shot()
    await U.nth(2).click();await dr([(.5+.3*math.cos(i/12*6.283),.5+.25*math.sin(i/12*6.283)) for i in range(13)],1);await shot()
    async with pg.expect_download() as d: await U.nth(3).click()
    await (await d.value).save_as(tag+'share.png')
    # fuzz: sums of every closed piece must be exact
    for k in range(int(sys.argv[4])):
      await U.nth(2).click()
      for _ in range(9):
        P=[(random.uniform(.05,.95),random.uniform(.06,.94)) for _ in range(random.choice([2,2,3]))]
        if len(P)==3:P.append(P[0])
        await dr(P,2,0)
      r=await pg.evaluate("""()=>{const G=__g(),N=G.N9,z=N.net.faces.map(f=>[f.C.reduce((a,c)=>a+c.s,0)-(f.C.length-2)*180,f.C.length,Math.round(f.A)]);return[N.S.length,z.length,z.filter(q=>q[0]),G.tris9(),document.getElementById('t').textContent]}""");print('fuzz',r)
    await shot();print('overflow',await pg.evaluate("document.documentElement.scrollWidth-innerWidth+','+(document.documentElement.scrollHeight-innerHeight)"))
    await b.close()
asyncio.run(m(int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]))
