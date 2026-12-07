# בדולח המשולש · פרק 1 — מקור אמת אחד לתמונה ולמוזיקה
import math, numpy as np, wave
from pathlib import Path
D = Path(__file__).parent; DUR = 48.0
L, R = (300, 820), (1000, 820)
side = 700*math.sin(math.radians(70))/math.sin(math.radians(60))
C = (L[0]+side*math.cos(math.radians(50)), L[1]-side*math.sin(math.radians(50)))
O = (1480, 760); RW = 95
def wedge(a, b, r=RW):
    pa = (r*math.cos(math.radians(a)), -r*math.sin(math.radians(a))); pb = (r*math.cos(math.radians(b)), -r*math.sin(math.radians(b)))
    return f"M0,0 L{pa[0]:.1f},{pa[1]:.1f} A{r},{r} 0 0 0 {pb[0]:.1f},{pb[1]:.1f} Z"
W = [("wl", L, 0, 50, "#ff5fa2", 0), ("wc", C, 230, 290, "#4ea8ff", 180), ("wr", R, 110, 180, "#3ddc84", 0)]
def lab(v, a, b, d=150):
    m = math.radians((a+b)/2); return v[0]+d*math.cos(m), v[1]-d*math.sin(m)
caps = [  # (start, end, text)
 (3.2, 7.4, "עקמקם השאיר שער קסום בצורת משולש. הוא ייסגר רק כשהזוויות נכונות."),
 (7.6, 10.6, "עקמקם כיוון את המנעול: 100°, 50° ו־40°. השער רועד."),
 (10.8, 15.0, "נועם: «נגדיל את השער, ואז יהיו בו יותר מעלות!»"),
 (16.8, 20.4, "תאלס: «מה יקרה אם נקרע את שלוש הפינות?»"),
 (27.2, 31.2, "שלוש הפינות יחד יוצרות קו ישר: 180°."),
 (35.2, 39.2, "המנעול של עקמקם: 100 + 50 + 40 = 190. משולש כזה לא קיים!"),
 (39.4, 42.6, "אלה מכוונת: 50°, 70°, 60°. השער נסגר!"),
]
FLY = [21.0, 22.4, 23.8]
html_caps = "".join(f'<div class="cap" id="cap{i}">{t}</div>' for i, (_, _, t) in enumerate(caps))
wedges = "".join(f'<g id="{i}" opacity="0" transform="translate({v[0]:.1f},{v[1]:.1f}) rotate(0)"><path d="{wedge(a,b)}" fill="{c}" fill-opacity=".85" stroke="#fff" stroke-width="3"/></g>' for i, v, a, b, c, _ in W)
labels = "".join(f'<text id="l{i}" x="{lab(v,a,b)[0]:.0f}" y="{lab(v,a,b)[1]+14:.0f}" fill="{c}" font-size="46" font-weight="800" text-anchor="middle" opacity="0">{b-a}°</text>' for i, v, a, b, c, _ in W)
js = []
for k, (cs, ce, _) in enumerate(caps):
    js.append(f'tl.fromTo("#cap{k}",{{opacity:0,y:20}},{{opacity:1,y:0,duration:.35}},{cs});tl.to("#cap{k}",{{opacity:0,duration:.3}},{ce-0.3});')
for (i, v, a, b, c, rot), t in zip(W, FLY):
    js.append(f'tl.set("#{i}",{{attr:{{opacity:1}}}},{t-0.4:.2f});tl.fromTo("#{i}",{{attr:{{transform:"translate({v[0]:.1f},{v[1]:.1f}) rotate(0)"}}}},{{attr:{{transform:"translate({O[0]},{O[1]}) rotate({rot})"}},duration:1.0,ease:"power3.inOut",immediateRender:false}},{t});')
html = f'''<!doctype html><html lang="he"><head><meta charset="UTF-8"><meta name="viewport" content="width=1920, height=1080">
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
@font-face{{font-family:"Assistant";src:url("assets/fonts/assistant-hebrew-800-normal.woff2") format("woff2");font-weight:800;unicode-range:U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F}}
@font-face{{font-family:"Assistant";src:url("assets/fonts/assistant-latin-800-normal.woff2") format("woff2");font-weight:800}}
@font-face{{font-family:"Assistant";src:url("assets/fonts/assistant-hebrew-400-normal.woff2") format("woff2");font-weight:400;unicode-range:U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F}}
@font-face{{font-family:"Assistant";src:url("assets/fonts/assistant-latin-400-normal.woff2") format("woff2");font-weight:400}}
*{{margin:0;padding:0;box-sizing:border-box}} html,body{{width:1920px;height:1080px;overflow:hidden;background:#0d0a1f}}
#root{{position:relative;width:100%;height:100%;font-family:"Assistant";color:#f6efe0}}
#bg{{position:absolute;inset:0;background:radial-gradient(circle at 30% 70%,#3a2366 0%,#140d2e 55%,#0d0a1f 100%)}}
.star{{position:absolute;width:4px;height:4px;border-radius:50%;background:#ffe9a8}}
#castle{{position:absolute;left:0;right:0;bottom:0;height:260px;opacity:.35}}
svg#g{{position:absolute;left:0;top:0}}
.cap{{position:absolute;left:220px;right:220px;bottom:70px;text-align:center;direction:rtl;font-size:52px;font-weight:800;background:#0d0a1fcc;border:2px solid #ffd16655;border-radius:22px;padding:18px 30px;opacity:0}}
#title{{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;direction:rtl}}
#t1{{font-size:120px;font-weight:800;color:#ffd166;text-shadow:0 0 40px #ffd16688}} #t2{{font-size:64px;font-weight:800;margin-top:10px}}
#lock{{position:absolute;right:160px;top:150px;direction:rtl;text-align:right;opacity:0}}
#lockh{{font-size:44px;font-weight:800;color:#c8b6ff}}
#dials{{direction:ltr;display:flex;gap:18px;justify-content:flex-end;margin-top:14px}}
.dial{{font-size:64px;font-weight:800;padding:6px 22px;border:4px solid #ff6b6b;color:#ff6b6b;border-radius:18px;background:#ff6b6b18}}
#same{{position:absolute;left:280px;top:110px;font-size:50px;font-weight:800;color:#ffd166;direction:rtl;opacity:0}}
#deg{{position:absolute;left:{O[0]-80}px;top:{O[1]-200}px;width:160px;text-align:center;font-size:72px;font-weight:800;color:#ffd166;opacity:0}}
#eq{{position:absolute;right:160px;top:170px;direction:ltr;display:flex;gap:14px;align-items:center;opacity:0}}
.bx{{font-size:64px;font-weight:800;padding:4px 20px;border-radius:16px;border:4px solid}}
.op{{font-size:62px;font-weight:800}}
#flash{{position:absolute;inset:0;background:#fff;opacity:0}}
#hook{{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;direction:rtl;background:#0d0a1fee;opacity:0}}
#h1{{font-size:56px;font-weight:800;color:#c8b6ff}} #h2{{font-size:78px;font-weight:800;color:#ffd166;margin-top:20px;text-align:center;max-width:1500px}}
#credit{{margin-top:60px;font-size:32px;font-weight:400;opacity:.8}}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{DUR}" data-width="1920" data-height="1080">
<div id="bg"></div>
{"".join(f'<div class="star" style="left:{(i*397)%1900}px;top:{(i*233)%700}px;opacity:{0.3+0.6*((i*7)%10)/10:.2f}"></div>' for i in range(60))}
<svg id="castle" viewBox="0 0 1920 260" preserveAspectRatio="none"><path d="M0,260 L0,150 L80,150 L80,90 L120,90 L120,150 L300,150 L300,60 L330,20 L360,60 L360,150 L700,150 L700,110 L760,110 L760,150 L1500,150 L1500,40 L1540,0 L1580,40 L1580,150 L1920,150 L1920,260Z" fill="#2a1a52"/></svg>
<svg id="g" width="1920" height="1080">
 <g id="tri"><polygon id="gate" points="{L[0]},{L[1]} {R[0]},{R[1]} {C[0]:.1f},{C[1]:.1f}" fill="#ffd16614" stroke="#ffd166" stroke-width="8" stroke-linejoin="round" stroke-dasharray="2200" stroke-dashoffset="2200"/>
 {labels}</g>
 <line id="base" x1="{O[0]-210}" y1="{O[1]}" x2="{O[0]+210}" y2="{O[1]}" stroke="#f6efe0" stroke-width="5" opacity="0"/>
 <path id="halo" d="M{O[0]-RW},{O[1]} A{RW},{RW} 0 0 1 {O[0]+RW},{O[1]}" fill="none" stroke="#ffd166" stroke-width="10" opacity="0"/>
 {wedges}
</svg>
<div id="same">הזוויות לא השתנו!</div>
<div id="lock"><div id="lockh">המנעול של עקמקם:</div><div id="dials"><span class="dial">100°</span><span class="dial">50°</span><span class="dial">40°</span></div></div>
<div id="deg">180°</div>
<div id="eq"><span class="bx" style="color:#ff5fa2;border-color:#ff5fa2">50°</span><span class="op">+</span><span class="bx" style="color:#3ddc84;border-color:#3ddc84">70°</span><span class="op">+</span><span class="bx" style="color:#4ea8ff;border-color:#4ea8ff">60°</span><span class="op">=</span><span class="bx" style="color:#ffd166;border-color:#ffd166">180°</span></div>
<div id="title"><div id="t1">בדולח המשולש</div><div id="t2">פרק 1: השער שלא נסגר</div></div>
{html_caps}
<div id="flash"></div>
<div id="hook"><div id="h1">חידה לשיעור:</div><div id="h2">האם למשולש יכולות להיות שתי זוויות ישרות?</div><div id="credit">ערכה: רוני מודן · שחקים</div></div>
<audio id="music" class="clip" src="assets/music.wav" data-start="0" data-duration="{DUR}" data-volume="1" data-track-index="5"></audio>
</div>
<script>
const tl=gsap.timeline({{paused:true}});
tl.fromTo("#title",{{opacity:0,scale:.9}},{{opacity:1,scale:1,duration:.8,ease:"power3.out"}},.2);
tl.to("#title",{{opacity:0,duration:.5}},2.7);
tl.fromTo("#tri",{{opacity:0}},{{opacity:1,duration:.3}},3.3);tl.fromTo("#gate",{{attr:{{"stroke-dashoffset":2200}}}},{{attr:{{"stroke-dashoffset":0}},duration:1.6,ease:"power2.inOut"}},3.3);
tl.fromTo("#lwl,#lwr,#lwc",{{opacity:0}},{{opacity:1,duration:.4,stagger:.3}},5.0);
tl.fromTo("#lock",{{opacity:0,y:-20}},{{opacity:1,y:0,duration:.5}},7.6);
tl.fromTo("#tri",{{x:0,y:0}},{{keyframes:[{{x:5,duration:.06}},{{x:-5,duration:.06}},{{x:4,duration:.06}},{{x:0,duration:.06}}]}},8.6);
tl.fromTo("#tri",{{scale:1}},{{scale:1.18,duration:1.6,ease:"power2.inOut",svgOrigin:"650 820",immediateRender:false}},12.0);
tl.fromTo("#same",{{opacity:0}},{{opacity:1,duration:.4}},13.8);
tl.fromTo("#tri",{{x:0}},{{keyframes:[{{x:12,duration:.05}},{{x:-12,duration:.05}},{{x:9,duration:.05}},{{x:-6,duration:.05}},{{x:0,duration:.05}}],immediateRender:false}},14.4);
tl.to("#same,#lock",{{opacity:0,duration:.4}},15.2);
tl.to("#tri",{{scale:1,duration:.6,svgOrigin:"650 820"}},15.6);
tl.to("#bg",{{opacity:.5,duration:.4}},15.4); tl.to("#bg",{{opacity:1,duration:.6}},16.6);
tl.fromTo("#base",{{opacity:0}},{{opacity:1,duration:.4}},20.4);
tl.to("#lwl,#lwr,#lwc",{{opacity:.25,duration:.4}},20.6);
{"".join(js)}
tl.fromTo("#halo",{{opacity:0}},{{opacity:1,duration:.4}},25.2);
tl.fromTo("#deg",{{opacity:0,scale:1.8}},{{opacity:1,scale:1,duration:.4,ease:"back.out(2)"}},25.3);
tl.fromTo("#eq",{{opacity:0,y:20}},{{opacity:1,y:0,duration:.5}},31.4);
tl.to("#eq",{{opacity:0,duration:.4}},34.8);
tl.fromTo("#lock",{{opacity:0}},{{opacity:1,duration:.4,immediateRender:false}},35.2);
tl.to(".dial",{{textDecoration:"line-through",duration:.01}},36.4);
tl.to("#lock",{{opacity:0,duration:.4}},39.0);
tl.fromTo("#flash",{{opacity:.8}},{{opacity:0,duration:.8,immediateRender:false}},40.2);
tl.to("#gate",{{attr:{{fill:"#ffd16688"}},duration:.6}},40.2);
tl.fromTo("#hook",{{opacity:0}},{{opacity:1,duration:.6}},42.8);
tl.set({{}},{{}},{DUR});
window.__timelines=window.__timelines||{{}};window.__timelines["main"]=tl;
</script></body></html>'''
(D / "index.html").write_text(html, encoding="utf-8")

SR = 44100; N = int(DUR*SR); mix = np.zeros((N, 2))
def add(s, t, g=1, pan=0):
    i = int(t*SR); s = s[:max(0, N-i)]; mix[i:i+len(s), 0] += s*g*(1-pan); mix[i:i+len(s), 1] += s*g*(1+pan)
hz = lambda m: 440*2**((m-69)/12)
def pluck(m, d=1.0, r=.35):
    n = int(d*SR); t = np.arange(n)/SR; f = hz(m); return (np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.1*np.sin(8*np.pi*f*t))*np.minimum(1, t/.003)*np.exp(-t/r)
def pad(ms, d, g=.04):
    n = int(d*SR); t = np.arange(n)/SR; e = np.minimum(1, t/1.5)*np.clip(np.minimum(1, (d-t)/1.2), 0, 1)
    return sum(np.sin(2*np.pi*hz(m)*t)+.5*np.sin(2*np.pi*hz(m)*1.004*t) for m in ms)*e*g
# mysterious minor (D minor) until the twist, bright D major after the reveal
add(pad([50, 53, 57], 15.4), 0, .05); add(pad([50, 53, 57, 62], 8.6), 16.6, .04)
add(pad([50, 54, 57, 62, 66], DUR-25.2), 25.2, .05)
for t, m in [(.3, 62), (.7, 65), (1.1, 69), (5.0, 74), (5.3, 77), (5.6, 81)]: add(pluck(m), t, .22)
for k in range(12):  # tension pulse while the gate trembles
    n = int(.22*SR); tt = np.arange(n)/SR; add(np.sin(2*np.pi*55*tt)*np.exp(-tt/.07), 7.6+k*.6, .4)
for t, m in zip([22.0, 23.4, 24.8], [74, 78, 81]): add(pluck(m, 1.2, .45), t, .3)
n = int(1.4*SR); tt = np.arange(n)/SR; add(np.sin(2*np.pi*(50+50*np.exp(-tt*7))*tt)*np.exp(-tt/.5), 25.2, .8)
for m in [62, 66, 69, 74]: add(pluck(m, 2.5, 1.0), 25.2, .14)
for i, m in enumerate([74, 78, 81, 86]): add(pluck(m, .8, .3), 31.4+.15*i, .2)
for m in [50, 57, 62, 66, 69, 74]: add(pluck(m, 3, 1.4), 40.2, .15)
add(pluck(81, 2, .8), 42.8, .2)
d = int(.1*SR); wet = np.zeros_like(mix)
for k, g in enumerate([.35, .24, .15, .09]): wet[d*(k+1):] += mix[:-d*(k+1)]*g
mix += wet*.6; mix[int(15.4*SR):int(16.6*SR)] = 0
fo = int(1.5*SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None]; mix = mix/np.max(np.abs(mix))*.88
with wave.open(str(D/"assets/music.wav"), "w") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype("<i2").tobytes())
print("ok", C)
