# מקור אמת אחד: זמנים -> גם התמונה (index.html) וגם המוזיקה (assets/music.wav)
import math, json, numpy as np, wave
from pathlib import Path
D = Path(__file__).parent
U = 60
DUR = 19.0
# ---------- גאומטריה ----------
pink = [(440+30+U*c, 480+30+U*r) for r in range(3) for c in range(3)]
green = [(620+30+U*c, 660+30+U*r) for r in range(4) for c in range(4)]
B = np.array([860, 660]); u = np.array([-0.8, -0.6]); v = np.array([0.6, -0.8])
cells = [tuple(B + (i+.5)*U*u + (j+.5)*U*v) for j in range(5) for i in range(5)]
ROT = 36.87
C = B + 5*U*u; Bp = B + 5*U*v; Cp = C + 5*U*v
# ---------- זמנים ----------
T0, STEP, FLY = 4.6, 0.28, 0.45
land = [T0 + STEP*k for k in range(25)]
BREATH, DROP = land[-1] + 0.35, land[-1] + 0.95
eq = [DROP, DROP+.3, DROP+.6, DROP+.9, DROP+1.2]
NUMS = DROP + 1.9; LINE = DROP + 3.3; CREDIT = DROP + 4.8
sources = [('p', p) for p in pink] + [('g', g) for g in green]

# ---------- HTML ----------
tiles = "".join(f'<div class="tile {k}" id="t{i}"></div>' for i, (k, _) in enumerate(sources))
ghosts = "".join(f'<div class="ghost {k}" style="left:{x-30}px;top:{y-30}px"></div>' for k, (x, y) in sources)
slots = "".join(f'<div class="slot" style="left:{x-30:.1f}px;top:{y-30:.1f}px;transform:rotate({ROT}deg)"></div>' for x, y in cells)
nums = "".join(f'<span class="n" id="n{k}">{k}</span>' for k in range(26))
poly = lambda pts: " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)
js = []
for i, (k, (sx, sy)) in enumerate(sources):
    tx, ty = cells[i]; L = land[i]
    js.append(f'tl.fromTo("#t{i}",{{x:{sx},y:{sy},rotation:0,scale:1}},{{x:{tx:.1f},y:{ty:.1f},rotation:{ROT},duration:{FLY},ease:"power3.inOut"}},{L-FLY:.2f});')
    js.append(f'tl.fromTo("#t{i}",{{scale:1.35}},{{scale:1,duration:.18,ease:"back.out(3)",immediateRender:false}},{L:.2f});')
    js.append(f'tl.set("#n{i}",{{opacity:0}},{L:.2f});tl.set("#n{i+1}",{{opacity:1}},{L:.2f});')
    js.append(f'tl.to("#bar",{{scaleX:{(i+1)/25:.3f},duration:.15}},{L:.2f});')
html = f'''<!doctype html>
<html lang="he"><head><meta charset="UTF-8"><meta name="viewport" content="width=1920, height=1080">
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
@font-face{{font-family:"Assistant";src:url("assets/fonts/assistant-hebrew-800-normal.woff2") format("woff2");font-weight:800;unicode-range:U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F}}
@font-face{{font-family:"Assistant";src:url("assets/fonts/assistant-latin-800-normal.woff2") format("woff2");font-weight:800}}
@font-face{{font-family:"Assistant";src:url("assets/fonts/assistant-hebrew-400-normal.woff2") format("woff2");font-weight:400;unicode-range:U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F}}
@font-face{{font-family:"Assistant";src:url("assets/fonts/assistant-latin-400-normal.woff2") format("woff2");font-weight:400}}
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:1920px;height:1080px;overflow:hidden;background:#0b1020}}
#root{{position:relative;width:100%;height:100%;font-family:"Assistant";color:#f4efe2}}
#bg{{position:absolute;inset:0;background:radial-gradient(circle at 38% 50%,#1b2550 0%,#0b1020 62%)}}
#grid{{position:absolute;inset:0;opacity:.13;background-image:linear-gradient(#5a6aa8 1px,transparent 1px),linear-gradient(90deg,#5a6aa8 1px,transparent 1px);background-size:60px 60px;background-position:20px 0}}
svg{{position:absolute;left:0;top:0}}
.tile,.ghost,.slot{{position:absolute;width:60px;height:60px;border-radius:7px}}
.tile{{left:-30px;top:-30px;border:3px solid rgba(255,255,255,.55);z-index:5}}
.tile.p{{background:#ff5fa2;box-shadow:0 0 18px #ff5fa288}} .tile.g{{background:#3ddc84;box-shadow:0 0 18px #3ddc8488}}
.ghost{{border:2px dashed rgba(255,255,255,.22)}} .ghost.p{{border-color:#ff5fa266}} .ghost.g{{border-color:#3ddc8466}}
.slot{{border:2px solid #4ea8ff55;background:#4ea8ff12}}
#panel{{position:absolute;right:150px;top:150px;width:640px;direction:rtl;text-align:right}}
.he{{font-weight:800}}
.ltr{{direction:ltr;unicode-bidi:isolate;display:inline-block}}
#q1{{font-size:96px;line-height:1.1}}
#q2{{font-size:84px;margin-top:10px}}
#cnt{{position:absolute;right:150px;top:470px;width:640px;direction:rtl;text-align:right}}
#cntlbl{{font-size:54px;font-weight:800;color:#bcd3ff}}
#cntnum{{position:relative;height:130px;font-size:120px;font-weight:800;direction:ltr;text-align:right}}
.n{{position:absolute;right:250px;top:0;opacity:0}}
#of{{position:absolute;right:0;top:0;color:#4ea8ff}}
#barbox{{margin-top:12px;height:20px;border-radius:10px;background:#ffffff18;overflow:hidden;direction:ltr}}
#bar{{height:100%;width:100%;background:linear-gradient(90deg,#ff5fa2,#3ddc84 36%,#4ea8ff);transform-origin:left center;transform:scaleX(0)}}
#eqs{{position:absolute;right:150px;top:470px;width:700px;direction:ltr;display:flex;gap:18px;justify-content:flex-end;align-items:center}}
#eqs2{{position:absolute;right:150px;top:640px;width:700px;direction:ltr;display:flex;gap:18px;justify-content:flex-end;align-items:center}}
.bx{{font-size:84px;font-weight:800;padding:6px 26px;border-radius:18px;border:4px solid}}
.bp{{color:#ff5fa2;border-color:#ff5fa2;background:#ff5fa21c}} .bg{{color:#3ddc84;border-color:#3ddc84;background:#3ddc841c}} .bb{{color:#4ea8ff;border-color:#4ea8ff;background:#4ea8ff1c}}
.op{{font-size:80px;font-weight:800}}
#line{{position:absolute;right:150px;top:820px;font-size:66px;font-weight:800;direction:rtl;color:#ffd166}}
#credit{{position:absolute;left:0;right:0;bottom:46px;text-align:center;font-size:32px;font-weight:400;opacity:.85;direction:rtl}}
#flash{{position:absolute;inset:0;background:#fff;opacity:0;z-index:20}}
#glow{{position:absolute;left:0;top:0;opacity:0}}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{DUR}" data-width="1920" data-height="1080">
<div id="bg"></div><div id="grid"></div>
<svg width="1920" height="1080" id="geo">
 <polygon id="hyp" points="{poly([B, C, Cp, Bp])}" fill="#4ea8ff10" fill-opacity="0" stroke="#4ea8ff" stroke-width="5" stroke-dasharray="1300" stroke-dashoffset="1300"/>
 <polygon id="tri" points="620,660 860,660 620,480" fill="#ffffff08" stroke="#f4efe2" stroke-width="7" stroke-linejoin="round" stroke-dasharray="760" stroke-dashoffset="760"/>
 <path id="ra" d="M620,630 L650,630 L650,660" fill="none" stroke="#f4efe2" stroke-width="4" opacity="0"/>
 <polygon id="glowp" points="{poly([B, C, Cp, Bp])}" fill="#4ea8ff" opacity="0"/>
</svg>
<div id="ghosts" style="opacity:0">{ghosts}</div><div id="slots" style="opacity:0">{slots}</div>{tiles}
<div id="panel"><div id="q1" class="he">למה זה נכון?</div><div id="q2"><span class="ltr">3² + 4² = 5²</span></div></div>
<div id="cnt"><div id="cntlbl">כיסינו משבצות:</div><div id="cntnum">{nums}<span id="of">/ 25</span></div><div id="barbox"><div id="bar"></div></div></div>
<div id="eqs"><span class="bx bp" id="e1">3²</span><span class="op" id="e2">+</span><span class="bx bg" id="e3">4²</span><span class="op" id="e4">=</span><span class="bx bb" id="e5">5²</span></div>
<div id="eqs2"><span class="bx bp" id="f1">9</span><span class="op" id="f2">+</span><span class="bx bg" id="f3">16</span><span class="op" id="f4">=</span><span class="bx bb" id="f5">25</span></div>
<div id="line">המשבצות לא משקרות.</div>
<div id="credit">ערכה: רוני מודן · שחקים</div>
<div id="flash"></div>
<audio id="music" class="clip" src="assets/music.wav" data-start="0" data-duration="{DUR}" data-volume="1" data-track-index="5"></audio>
</div>
<script>
const tl=gsap.timeline({{paused:true}});
gsap.set(".tile",{{xPercent:0,yPercent:0}});
tl.fromTo("#q1",{{opacity:0,y:40}},{{opacity:1,y:0,duration:.6,ease:"power3.out"}},.3);
tl.fromTo("#q2",{{opacity:0,y:40}},{{opacity:1,y:0,duration:.6,ease:"power3.out"}},.8);
tl.fromTo("#tri",{{attr:{{"stroke-dashoffset":760}}}},{{attr:{{"stroke-dashoffset":0}},duration:1.4,ease:"power2.inOut"}},.9);
tl.fromTo("#ra",{{opacity:0}},{{opacity:1,duration:.3}},2.2);
tl.fromTo(".tile.p",{{opacity:0,scale:0}},{{opacity:1,scale:1,duration:.35,stagger:.04,ease:"back.out(2.5)"}},2.6);
tl.fromTo(".tile.g",{{opacity:0,scale:0}},{{opacity:1,scale:1,duration:.35,stagger:.03,ease:"back.out(2.5)"}},3.0);
tl.fromTo("#hyp",{{attr:{{"stroke-dashoffset":1300}}}},{{attr:{{"stroke-dashoffset":0}},duration:.8,ease:"power2.inOut"}},3.4);
tl.fromTo("#slots",{{opacity:0}},{{opacity:1,duration:.5}},3.7);tl.fromTo("#hyp",{{attr:{{"fill-opacity":0}}}},{{attr:{{"fill-opacity":1}},duration:.5}},3.7);tl.fromTo("#ghosts",{{opacity:0}},{{opacity:1,duration:.3}},3.2);
tl.to("#panel",{{opacity:0,y:-30,duration:.4}},{T0-0.9});
tl.fromTo("#cnt",{{opacity:0}},{{opacity:1,duration:.4}},{T0-0.6});
tl.set("#n0",{{opacity:1}},{T0-0.6});
{"".join(js)}
tl.to(["#cnt","#ghosts"],{{opacity:0,duration:.3}},{BREATH:.2});
tl.to("#geo,#slots,.tile",{{opacity:.75,duration:.3}},{BREATH:.2});
tl.fromTo("#flash",{{opacity:.7}},{{opacity:0,duration:.6,ease:"power2.out",immediateRender:false}},{DROP:.2});
tl.to("#geo,#slots,.tile",{{opacity:1,duration:.1}},{DROP+0.05:.2});
tl.fromTo("#glowp",{{attr:{{opacity:.55}}}},{{attr:{{opacity:0}},duration:1.2,immediateRender:false}},{DROP:.2});
''' + "".join(f'tl.fromTo("#e{i+1}",{{opacity:0,scale:2.2}},{{opacity:1,scale:1,duration:.25,ease:"back.out(2)"}},{t:.2});' for i, t in enumerate(eq)) + \
"".join(f'tl.fromTo("#f{i+1}",{{opacity:0,y:30}},{{opacity:1,y:0,duration:.3,ease:"power3.out"}},{NUMS+0.12*i:.2f});' for i in range(5)) + f'''
tl.fromTo("#line",{{opacity:0,x:60}},{{opacity:1,x:0,duration:.6,ease:"power3.out"}},{LINE:.2f});
tl.fromTo("#credit",{{opacity:0}},{{opacity:.85,duration:.8}},{CREDIT:.2f});
tl.set({{}},{{}},{DUR});
window.__timelines=window.__timelines||{{}};window.__timelines["main"]=tl;
</script></body></html>'''
html = html.replace("<span class=\"bx bp\" id=\"e1\">", "<span class=\"bx bp\" id=\"e1\">")
(D / "index.html").write_text(html, encoding="utf-8")

# ---------- מוזיקה מאותם זמנים ----------
SR = 44100; N = int(DUR * SR); mix = np.zeros((N, 2))
def add(sig, t, g=1.0, pan=0.0):
    i = int(t * SR); s = sig[: max(0, N - i)]
    mix[i:i+len(s), 0] += s * g * (1 - pan) ; mix[i:i+len(s), 1] += s * g * (1 + pan)
def env(n, a=.005, r=.4):
    t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-t / r)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(m, dur=1.2, r=.35, bright=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; f = hz(m)
    s = np.sin(2*np.pi*f*t) + .35*bright*np.sin(2*np.pi*2*f*t) + .12*bright*np.sin(2*np.pi*4*f*t)
    return s * env(n, .003, r)
def pad(ms, dur, g=.05):
    n = int(dur * SR); t = np.arange(n) / SR
    s = sum(np.sin(2*np.pi*hz(m)*t + .3*np.sin(2*np.pi*.2*t)) + .5*np.sin(2*np.pi*hz(m)*1.003*t) for m in ms)
    e = np.minimum(1, t / 1.2) * np.minimum(1, (dur - t) / 1.0).clip(0)
    return s * e * g
# pad: Am - F - C - G under the build, silence at breath, C major bloom after drop
add(pad([57, 60, 64], BREATH - 0.2), 0.2, .045)
add(pad([48, 55, 60, 64, 67, 72], DUR - DROP), DROP, .05)
# heartbeat-ish pulse during the fill
for k in range(int((BREATH - T0) / 0.56)):
    t = T0 - 0.3 + k * 0.56; n = int(.25*SR); tt = np.arange(n)/SR
    add(np.sin(2*np.pi*55*tt*(1-tt)) * np.exp(-tt/.08), t, .35)
# title/shape pops
for t, m in [(.3, 69), (.8, 72), (2.6, 76), (3.0, 79), (3.4, 81)]: add(pluck(m, 1.0, .5), t, .22)
# each tile landing = one note (pink lower, green higher), ascending
scale = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88, 91]
for k, L in enumerate(land):
    m = scale[min(k // 2 + (0 if k < 9 else 1), len(scale) - 1)] + (0 if k < 9 else 0)
    add(pluck(m, .9, .28), L, .30, -.4 if k < 9 else .4)
# drop: sub boom + bright chord, equation stamps
n = int(1.6*SR); tt = np.arange(n)/SR
add(np.sin(2*np.pi*(45+60*np.exp(-tt*8))*tt) * np.exp(-tt/.5), DROP, .9)
for m in [60, 64, 67, 72, 76]: add(pluck(m, 2.5, 1.2), DROP, .16)
for t, m in zip(eq, [72, 79, 76, 79, 84]): add(pluck(m, .8, .25), t, .25)
for i, m in enumerate([72, 76, 79, 84, 88]): add(pluck(m, .8, .3), NUMS + .12*i, .18)
add(pluck(84, 3, 1.5), LINE, .2); add(pluck(91, 3, 1.5), LINE, .1)
# simple reverb
d = int(.09*SR); wet = np.zeros_like(mix)
for k, g in enumerate([.35, .25, .17, .11, .07]): wet[d*(k+1):] += mix[:-d*(k+1)] * g
mix += wet * .6
mix[int(BREATH*SR):int(DROP*SR)] *= 0.0  # true silence before the drop
fo = int(1.5*SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
mix = mix / np.max(np.abs(mix)) * .89
with wave.open(str(D / "assets/music.wav"), "w") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype("<i2").tobytes())
print("ok", round(BREATH,2), round(DROP,2), DUR)
