#!/usr/bin/env python3
"""ילד מדומה: פותר את כל 12 הבתים, פעם נכון ופעם עם טעויות. עוצר על כל תקלה, ומצלם."""
import sys, asyncio
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=Path(__file__).resolve().parents[2]; SH=Path(sys.argv[1]); SH.mkdir(exist_ok=True); only=[int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else range(1,18); RUNS=int(sys.argv[3]) if len(sys.argv)>3 else 2
OVER='''()=>{const o=[];const de=document.documentElement;if(de.scrollHeight>innerHeight+1||de.scrollWidth>innerWidth+1)o.push('page scroll');
for(const s of ['#say','#ui','#fb']){const e=document.querySelector(s),r=e.getBoundingClientRect();if(e.scrollWidth>e.clientWidth+1)o.push(s+' wide');if(e.scrollHeight>e.clientHeight+2)o.push(s+' tall '+e.scrollHeight+'/'+e.clientHeight);if(r.bottom>innerHeight+1)o.push(s+' below')}
const v=document.querySelector('#stage'),b=v.getBoundingClientRect();if(b.height<150)o.push('stage '+Math.round(b.height));const R=v.querySelector('g');
for(const t of v.querySelectorAll('text')){const r=t.getBoundingClientRect();if(r.width&&(r.left<-1||r.right>innerWidth+1))o.push('text cut '+t.textContent)}
document.querySelectorAll('#ui button').forEach(e=>{if(e.scrollWidth>e.clientWidth+2)o.push('btn '+e.textContent)});
if(/undefined|NaN|\\[object/.test(document.body.innerText+v.textContent))o.push('bad text');return o}'''
async def house(b,i,run,size):
    c=await b.new_context(viewport={'width':size[0],'height':size[1]},device_scale_factor=1.5,has_touch=True); p=await c.new_page(); err=[]; p.on('pageerror',lambda e:err.append(str(e))); seen=set()
    await p.add_init_script('window.__fast=1'); await p.goto(f'file://{ROOT}/share/g3/index.html#{i}'); await p.wait_for_timeout(150)
    async def shot(n):
        if run<2: await p.screenshot(path=SH/f'{i:02d}-{run}-{n}.png')
    await shot('00'); again=False; n=0; idle=0; last=''; wrong=0
    for st in range(900):
        if err: break
        t=await p.evaluate('()=>{const t=window.__t;window.__t0=t;return t&&{...t}}'); say=await p.inner_text('#say')
        key=str(t['n'])
        ov=await p.evaluate(OVER); 
        for o in ov:
            if o not in seen: seen.add(o); print('OVER',i,size,o,'|',say.replace('\n',' ')); await shot('over%d'%len(seen))
        if t['k']=='end':
            await shot('99')
            if run==0 and not again: again=True; await p.click('#re'); await p.wait_for_timeout(30); continue
            break
        if (key==last or t['k']=='wait') and idle<400: idle+=1; await p.wait_for_timeout(15); continue
        if idle>=400: err.append('stuck: '+key); break
        idle=0; n+=1
        bad=run==1 and n%3==0
        if n%1==0 and n<60: await shot(f'{n:02d}')
        k=t['k']
        if k=='demo':
            await p.wait_for_timeout(700); await shot('demo'); await p.click('#mine')
        elif k=='btn': await p.click('#go')
        elif k=='num':
            async def typ(s):
                for d in s: await p.click(f'[data-d="{d}"]')
                await p.click('[data-d="v"]')
            if bad:
                w=str(int(t['a'])+100) if int(t['a'])>50 and i==4 else str(int(t['a'])+1)
                await typ(w); await p.wait_for_timeout(30); await shot(f'{n:02d}bad'); ov2=await p.evaluate(OVER); [print('OVER fb',i,size,o,say) for o in ov2 if not (o in seen or seen.add(o))]
                if wrong%2: await p.click('[data-d="x"]') if False else None; await typ(w)
                else: await typ(t['a'])
                wrong+=1
            else: await typ(t['a'])
        elif k=='pick':
            if bad:
                B=await p.query_selector_all('.opts button'); j=(t['a']+1)%len(B); await B[j].click(); await p.wait_for_timeout(30); await shot(f'{n:02d}bad'); ov2=await p.evaluate(OVER); [print('OVER fb',i,size,o,say) for o in ov2 if not (o in seen or seen.add(o))]
                if len(B)>2 and (await p.evaluate('()=>window.__t.n'))==t['n']: await B[t['a']].click()
            else: await p.click(f'[data-i="{t["a"]}"]')
        elif k=='tap': 
            bx=await p.evaluate('()=>{const e=document.querySelector("[data-ok]");const c=[...e.children].reverse().find(x=>x.tagName=="circle"||x.tagName=="rect")||e;const r=c.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}')
            await p.mouse.click(*bx)
        elif k=='step':
            f=await p.inner_text('#say')
            for _ in range(12 if 'עוד אפשרות' not in f else 13): 
                cur=await p.evaluate("()=>[...document.querySelectorAll('#stage text')].at(-1).textContent"); tot=int(cur.split('=')[1])
                import re
                if '__lim' not in dir(house): pass
                if 'עוד אפשרות' in f:
                    nt=int(re.search(r'לא\D*(\d+)',f).group(1)); cn=int(cur.split('=')[0].split('×')[-1])
                    if cn>nt: break
                elif tot>25: break
                await p.click('[data-s="1"]')
            await shot(f'{n:02d}s'); await p.click('[data-s="0"]')
        last=key; await p.wait_for_timeout(12)
    else: err.append('no end')
    print('OK ' if not err else 'ERR',i,'run',run,size,'steps',n,err); await c.close(); return not err
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch(); ok=True
        for i in only:
            for run in range(RUNS): ok&=await house(b,i,run,(375,667) if run==1 else (390,760))
        await b.close(); print('ALL OK' if ok else 'FAILED')
asyncio.run(main())
