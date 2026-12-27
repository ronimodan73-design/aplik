import asyncio,sys,math
from playwright.async_api import async_playwright
async def m(w,h,tag):
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=1.5);pg.on('pageerror',lambda e:print('ERR',str(e)[:300]));pg.set_default_timeout(4000);n=[0]
    T=lambda:pg.inner_text('#t')
    async def shot():
      n[0]+=1;await pg.screenshot(path=f'{tag}{n[0]:02d}.png')
    async def tri(P):
      B=await pg.locator('#stage').bounding_box();k=min(B['width'],B['height']-90);q=[(B['x']+20+x*k*.9,B['y']+10+y*k*.9) for x,y in P];q.append(q[0]);await pg.mouse.move(*q[0]);await pg.mouse.down()
      for a,z in zip(q,q[1:]):
        for i in range(1,17):t=i/16;await pg.mouse.move(a[0]+(z[0]-a[0])*t+5*math.sin(i*1.4)*(i<16),a[1]+(z[1]-a[1])*t)
      await pg.mouse.up();await pg.wait_for_timeout(1000)
    async def solve():
      while True:
        N=await pg.locator('#ui button').count();done=False
        if N<2:return
        for i in range(N):
          t=await T();await pg.locator('#ui button').nth(i).click();await pg.wait_for_timeout(120)
          if await pg.locator('#ui button.no').count()==0:done=True;print('  ok ->',await T());break
          print('  hint',await T())
        if await pg.locator('#ui button.go').count():return
        await shot()
    await pg.goto('file:///home/claude/gz/test.html#types');await pg.wait_for_timeout(700);await shot()
    f=await pg.evaluate('''()=>{const G=__g();let bad=[];for(let i=0;i<20000;i++){const a=14+Math.floor(Math.random()*150),b=14+Math.floor(Math.random()*(166-a-14+1));const c=180-a-b;if(c<14||b<14)continue;const d=G.snap7([a,b,c]);if(d[0]+d[1]+d[2]!==180||d.some(x=>x<1||x%1)){bad.push([a,b,c,d]);continue}const P=G.build7([{x:10,y:20},{x:210,y:60},{x:90,y:Math.random()<.5?300:-200}],d),z=G.angles(P).map(q=>q.s);if(z.some((q,i)=>Math.abs(q-d[i])>.01))bad.push([d,z])}return bad.slice(0,5)}''');print('fuzz bad:',f)
    for i,P in enumerate([[(.4,.0),(.95,.8),(.1,.75)],[(.1,.05),(.95,.9),(.12,.88)],[(.3,.5),(1,.9),(-.02,.9)],[(.5,.0),(.98,.86),(.02,.83)],[(.5,0),(.75,.9),(.25,.92)],[(.2,.1),(.9,.7),(.05,.8)]]):
      print('draw',i,await T());await tri(P);G=await pg.evaluate('(()=>{const g=__g();return [g.M7.d,g.kinds(g.M7.d),g.M7.got]})()');print(G);await shot();await solve();await shot()
      full=all((await pg.evaluate('__g().M7.got')))
      await pg.locator('#ui button').first.click();await pg.wait_for_timeout(200)
      if full:break
      if i==0:await shot();await pg.locator('#ui button').nth(1).click();await pg.wait_for_timeout(200);await shot()
    print(await T());await shot()
    if full:
      await pg.locator('#ui button').first.click();await shot();await solve()
      for _ in range(2):await pg.locator('#ui button').first.click();await pg.wait_for_timeout(200);await shot();await solve()
      await pg.locator('#ui button').first.click();await pg.wait_for_timeout(200);await pg.locator('#ui button').first.click();await pg.wait_for_timeout(300);await pg.screenshot(path=f'{tag}99.png',full_page=True)
    await b.close()
asyncio.run(m(int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]))
