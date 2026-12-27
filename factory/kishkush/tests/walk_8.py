import asyncio,sys,math
from playwright.async_api import async_playwright
async def m(w,h,tag):
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=1.5);pg.on('pageerror',lambda e:print('ERR',str(e)[:300]));pg.set_default_timeout(4000);n=[0]
    T=lambda:pg.inner_text('#t');E=lambda:pg.inner_text('#eq')
    async def shot():
      n[0]+=1;await pg.screenshot(path=f'{tag}{n[0]:02d}.png')
    G=lambda:pg.evaluate('__g().N8')
    async def jump(to):
      B=await pg.locator('#stage').bounding_box();g=await G();x=lambda k:B['x']+g['W']/2+k*g['u'];y=B['y']+g['y'];a=g['pos'];await pg.mouse.move(x(a)+4,y-3);await pg.mouse.down()
      for i in range(1,21):t=i/20;await pg.mouse.move(x(a)+(x(to)-x(a))*t+3*math.sin(i*2),y-70*math.sin(math.pi*t))
      await pg.mouse.up();await pg.wait_for_timeout(800);print(a,'->',to,'|',await T(),'|',await E())
    async def solve():
      for i in range(4):
        await pg.locator('#ui button').nth(i).click();await pg.wait_for_timeout(120)
        if await pg.locator('#ui button.no').count()==0:break
        print('  hint',await T())
      print('  ok',await T())
    go=lambda i=0:pg.locator('#ui button').nth(i).click()
    await pg.goto('file:///home/claude/gz/test.html#line');await pg.wait_for_timeout(700);await shot();await go(1);await pg.wait_for_timeout(600);await shot()
    await jump(5);await shot();await jump(-3);await shot();await jump(-8);await go();await pg.wait_for_timeout(200)
    for k in range(5):
      g=(await G())['goal'];print('task',g,await T(),await E());await shot();s=1 if g['b']>g['a'] else -1
      if k==0:
        await jump(g['b']-s);await shot();await go();await jump(max(-8,g['a']-2));await go()
      await jump(g['b']);
      if g.get('k')=='dist':await shot();await solve()
      await shot();await go();await pg.wait_for_timeout(200)
    await shot();await solve();await go();await solve();await go()
    for _ in range(2):await pg.wait_for_timeout(150);await shot();await solve();await go()
    await go();await pg.wait_for_timeout(300);await pg.screenshot(path=f'{tag}99.png',full_page=True)
    await b.close()
asyncio.run(m(int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]))
