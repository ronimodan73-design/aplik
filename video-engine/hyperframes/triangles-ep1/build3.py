# בדולח המשולש · פרק 1 (גרסה 3) — עלילה+רגש+הוכחה "משולש = חצי מלבן". מקור אמת אחד: תמונה + מוזיקה.
import math, numpy as np, wave
from pathlib import Path
import json
D = Path(__file__).parent
QS = json.load(open(D/'qs.json'))
Q0, QL = 67.0, 16.0
DUR = Q0 + QL*len(QS) + 1.0
def P(pts): return " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)
def apex(a, b, L=(250, 820), base=720):
    s = base*math.sin(math.radians(b))/math.sin(math.radians(180-a-b))
    return (L[0]+s*math.cos(math.radians(a)), L[1]-s*math.sin(math.radians(a)))
GL, GR = (250, 820), (970, 820)
# ---------- כתוביות: (start, end, speaker, text) ----------
SP = {"עקמקם": "#c58bff", "נועם": "#ff7a7a", "אלה": "#4cd38a", "תאלס": "#ffd166", "": "#f6efe0"}
caps = [
 (0.6, 5.6, "", "לילה במצודת המשולשים. האור של הבדולח הולך וכבה."),
 (5.8, 10.6, "עקמקם", "השער ייסגר רק למי שיודע כמה מעלות יש בכל משולש. כשהחול ייגמר, הבדולח יכבה!"),
 (10.8, 14.6, "נועם", "קל! משולש קטן = מעט מעלות, משולש ענק = הרבה מעלות!"),
 (14.8, 18.4, "", "נועם הקטין והגדיל את השער באותה צורה בדיוק… ומוני הזוויות לא זזו!"),
 (19.8, 23.6, "אלה", "נועם, זה בסדר לטעות. ככה מגלים דברים."),
 (23.8, 27.8, "תאלס", "באיזו צורה אתם כבר יודעים בדיוק כמה מעלות יש בכל פינה?"),
 (28.0, 31.4, "אלה", "במלבן! ארבע פינות ישרות: [[90 + 90 + 90 + 90 = 360]]"),
 (31.6, 37.6, "תאלס", "נחתוך באלכסון ונסובב חצי מהמלבן חצי סיבוב… הוא נופל בדיוק על החצי השני."),
 (37.8, 41.0, "אלה", "שני משולשים זהים! לכל אחד: [[360 : 2 = 180]]"),
 (41.2, 45.6, "עקמקם", "חה! זה רק במשולש ישר זווית. נסו את המשולש העקום שלי!"),
 (45.8, 50.0, "תאלס", "נוריד גובה מהזווית הגדולה אל הצלע הארוכה. נוצרו שני משולשים ישרי זווית."),
 (50.2, 54.4, "אלה", "כל אחד מהם הוא חצי מלבן: [[180 + 180 = 360]]"),
 (54.6, 59.2, "תאלס", "אבל שתי הזוויות הישרות ליד הגובה אינן של המשולש: [[360 − 90 − 90 = 180]]"),
 (59.4, 62.6, "עקמקם", "אז אמשוך את הקודקוד! …למה הסכום לא זז?!"),
 (63.0, 66.4, "נועם", "המנעול: [[50 + 70 = 120]]. חסרים עוד [[60]] עד [[180]]. גיליתי בעצמי!"),
]
CROSS = [(5.8, 10.6, "akam"), (10.8, 18.4, "noam"), (19.8, 23.6, "ella"), (23.8, 27.8, "thales"), (28.0, 31.4, "ella"),
         (31.6, 37.6, "thales"), (37.8, 41.0, "ella"), (41.2, 45.6, "akam"), (45.8, 50.0, "thales"), (50.2, 54.4, "ella"),
         (54.6, 59.2, "thales"), (59.4, 62.6, "akam"), (63.0, 66.4, "noam")]
# ---------- WOW3: עצירות עם זוויות שלמות ----------
STOPS = [(50, 70), (35, 80), (65, 40), (45, 45), (55, 55)]
T3 = [59.6, 60.4, 61.2, 62.0, 62.8]
import re
LTR = re.compile(r'\[\[(.*?)\]\]')
def bidi(t): return LTR.sub(lambda m: f'<span style="unicode-bidi:isolate;direction:ltr;display:inline-block">{m.group(1)}</span>', t)
# ---------- HTML ----------
css = '''@font-face{font-family:"A";src:url("assets/fonts/assistant-hebrew-800-normal.woff2") format("woff2");font-weight:800;unicode-range:U+0590-05FF,U+200C-2010,U+FB1D-FB4F}
@font-face{font-family:"A";src:url("assets/fonts/assistant-latin-800-normal.woff2") format("woff2");font-weight:800}
@font-face{font-family:"A";src:url("assets/fonts/assistant-latin-400-normal.woff2") format("woff2");font-weight:400}
@font-face{font-family:"A";src:url("assets/fonts/assistant-hebrew-400-normal.woff2") format("woff2");font-weight:400;unicode-range:U+0590-05FF}
*{margin:0;padding:0;box-sizing:border-box}html,body{width:1920px;height:1080px;overflow:hidden;background:#120a26}
#root{position:relative;width:100%;height:100%;font-family:"A";color:#f6efe0}
#bg{position:absolute;inset:0;background:radial-gradient(circle at 35% 60%,#3a2368 0%,#170d33 55%,#0d0820 100%)}
.star{position:absolute;width:4px;height:4px;border-radius:50%;background:#ffe9a8}
#castle{position:absolute;left:0;right:0;bottom:0;height:240px;opacity:.4}
svg#g{position:absolute;left:0;top:0}
.ch{position:absolute;right:40px;bottom:150px;height:700px;opacity:0;filter:drop-shadow(0 0 30px #00000088)}
.cap{position:absolute;left:120px;right:520px;bottom:40px;direction:rtl;text-align:right;font-size:44px;font-weight:800;background:#0d0820dd;border:2px solid #ffffff22;border-radius:22px;padding:16px 28px;opacity:0;line-height:1.3}
.cap b{margin-left:12px}
.cap.sp{left:auto;right:470px;top:140px;bottom:auto;max-width:600px;background:#fff8e7;color:#1d1433;border:5px solid;border-radius:30px;font-size:42px;box-shadow:0 10px 40px #0008}
.cap.sp b{font-size:34px;margin:0}
.cap.sp i{position:absolute;right:-34px;top:70px;width:0;height:0;border-top:18px solid transparent;border-bottom:18px solid transparent;border-left:34px solid}
#crystal{position:absolute;left:880px;top:30px;width:120px;height:120px}
#hour{position:absolute;left:60px;top:40px;direction:rtl;font-size:34px;font-weight:800;color:#c8b6ff}
#sand{position:absolute;left:60px;top:90px;width:260px;height:16px;border-radius:8px;background:#ffffff22;overflow:hidden}
#sandf{width:100%;height:100%;background:linear-gradient(90deg,#ffd166,#ff7a7a);transform-origin:left;}
.bx{font-size:56px;font-weight:800;padding:4px 18px;border-radius:14px;border:4px solid;display:inline-block}
.row{position:absolute;direction:ltr;display:flex;gap:12px;align-items:center;opacity:0}
.op{font-size:54px;font-weight:800}
#sum{position:absolute;left:1020px;top:180px;direction:ltr;opacity:0}
#flash{position:absolute;inset:0;background:#fff;opacity:0}
#title{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;direction:rtl}
#hook,.qc{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;direction:rtl;background:#0d0820f2;opacity:0}
.tm{width:700px;height:16px;border-radius:8px;background:#ffffff22;margin-top:34px;overflow:hidden;direction:ltr}.tmf{width:100%;height:100%;background:linear-gradient(90deg,#4cd38a,#ffd166,#ff7a7a);transform-origin:left}.tml{font-size:34px;margin-top:10px;color:#c8b6ff;font-weight:800}.ans{margin-top:26px;opacity:0;background:#4cd38a22;border:4px solid #4cd38a;border-radius:22px;padding:14px 30px;max-width:1500px;text-align:center}.anv{font-size:54px;font-weight:800;color:#4cd38a}.anw{font-size:38px;font-weight:800;margin-top:8px}
.ql{font-size:44px;font-weight:800;color:#c8b6ff}.qq{font-size:62px;font-weight:800;color:#ffd166;margin-top:24px;max-width:1500px;text-align:center;line-height:1.35}
'''
stars = "".join(f'<div class="star" style="left:{(i*397)%1900}px;top:{(i*233)%640}px;opacity:{0.3+0.6*((i*7)%10)/10:.2f}"></div>' for i in range(70))
chars = "".join(f'<img class="ch" id="c_{n}" src="assets/cast/{n}.png">' for n in ["thales", "ella", "noam", "akam"])
capsh = "".join((f'<div class="cap sp" id="cap{i}" style="border-color:{SP[s]}"><b style="color:{SP[s]}">{s}</b><br>{bidi(t)}<i style="border-left-color:{SP[s]}"></i></div>' if s else f'<div class="cap" id="cap{i}">{bidi(t)}</div>') for i, (_, _, s, t) in enumerate(caps))
A0 = apex(50, 70)
# gate labels
LABPOS = {}
def labs(a, b, pre):
    A = apex(a, b); c = 180-a-b
    def at(v, ang, d=95): return v[0]+d*math.cos(math.radians(ang)), v[1]-d*math.sin(math.radians(ang))
    L1 = at(GL, a/2); R1 = at(GR, 180-b/2); vl = math.degrees(math.atan2(-(GL[1]-A[1]), GL[0]-A[0])); vr = math.degrees(math.atan2(-(GR[1]-A[1]), GR[0]-A[0]))
    C1 = at(A, (vl+vr)/2 if abs(vl-vr) < 180 else (vl+vr)/2+180, 90)
    LABPOS[pre] = [L1, R1, C1]
    return (f'<g id="{pre}" opacity="0"><text id="{pre}a" x="{L1[0]:.0f}" y="{L1[1]+16:.0f}" fill="#ff5fa2" font-size="44" font-weight="800" text-anchor="middle">{a}°</text>'
            f'<text id="{pre}b" x="{R1[0]:.0f}" y="{R1[1]+16:.0f}" fill="#3ddc84" font-size="44" font-weight="800" text-anchor="middle">{b}°</text>'
            f'<text id="{pre}c" x="{C1[0]:.0f}" y="{C1[1]+16:.0f}" fill="#4ea8ff" font-size="44" font-weight="800" text-anchor="middle">{c}°</text></g>')
gatelabs = labs(50, 70, "gl0") + "".join(labs(a, b, f"gs{k}") for k, (a, b) in enumerate(STOPS))
# rectangle (WOW1)
RX, RY, RW_, RH = 260, 300, 640, 420; CX, CY = RX+RW_/2, RY+RH/2
TA = [(RX, RY), (RX, RY+RH), (RX+RW_, RY+RH)]; TB = [(RX, RY), (RX+RW_, RY), (RX+RW_, RY+RH)]
corners = [(RX, RY, 1, 1), (RX+RW_, RY, -1, 1), (RX+RW_, RY+RH, -1, -1), (RX, RY+RH, 1, -1)]
sq = "".join(f'<path d="M{x+30*sx},{y} L{x+30*sx},{y+30*sy} L{x},{y+30*sy}" fill="none" stroke="#ffd166" stroke-width="4"/><text x="{x+70*sx}" y="{y+72*sy+(14 if sy>0 else 0)}" fill="#ffd166" font-size="36" font-weight="800" text-anchor="middle">90°</text>' for x, y, sx, sy in corners)
# obtuse triangle (WOW2)
OL, OR, OA = (220, 820), (1000, 820), (380, 540); F = (380, 820)
w2 = f'''<g id="w2" opacity="0">
 <rect id="r1" x="{OL[0]}" y="{OA[1]}" width="{F[0]-OL[0]}" height="{F[1]-OA[1]}" fill="#ff5fa222" stroke="#ff5fa2" stroke-width="4" stroke-dasharray="14 10" opacity="0"/>
 <rect id="r2" x="{F[0]}" y="{OA[1]}" width="{OR[0]-F[0]}" height="{F[1]-OA[1]}" fill="#3ddc8422" stroke="#3ddc84" stroke-width="4" stroke-dasharray="14 10" opacity="0"/>
 <polygon points="{P([OL,OR,OA])}" fill="#c58bff22" stroke="#c58bff" stroke-width="7" stroke-linejoin="round"/>
 <line id="alt" x1="{OA[0]}" y1="{OA[1]}" x2="{F[0]}" y2="{F[1]}" stroke="#ffd166" stroke-width="6" stroke-dasharray="300" stroke-dashoffset="300"/>
 <g id="ra" opacity="0"><rect x="{F[0]-36}" y="{F[1]-36}" width="36" height="36" fill="#ff6b6b88"/><rect x="{F[0]}" y="{F[1]-36}" width="36" height="36" fill="#ff6b6b88"/>
 <text x="{F[0]}" y="{F[1]+50}" fill="#ff6b6b" font-size="38" font-weight="800" text-anchor="middle">90° + 90°</text></g>
 <text id="h1t" x="{(OL[0]+F[0])/2}" y="{OA[1]-20}" fill="#ff5fa2" font-size="36" font-weight="800" text-anchor="middle" opacity="0">180°</text>
 <text id="h2t" x="{(F[0]+OR[0])/2}" y="{OA[1]-20}" fill="#3ddc84" font-size="36" font-weight="800" text-anchor="middle" opacity="0">180°</text>
</g>'''
svg = f'''<svg id="g" width="1920" height="1080">
<g id="gate" opacity="0"><polygon id="gp" points="{P([GL,GR,A0])}" fill="#ffd16612" stroke="#ffd166" stroke-width="8" stroke-linejoin="round"/>{gatelabs}</g>
<g id="w1" opacity="0">
 <polygon id="ta" points="{P(TA)}" fill="#4ea8ff55" stroke="#4ea8ff" stroke-width="5"/>
 <polygon id="tb" points="{P(TB)}" fill="#ff5fa255" stroke="#ff5fa2" stroke-width="5"/>
 <g id="sq" opacity="0">{sq}</g>
 <line id="diag" x1="{RX}" y1="{RY}" x2="{RX+RW_}" y2="{RY+RH}" stroke="#fff" stroke-width="6" stroke-dasharray="800" stroke-dashoffset="800"/>
</g>{w2}</svg>'''
rows = f'''<div class="row" id="eq1" style="left:1000px;top:500px"><span class="bx" style="color:#ffd166;border-color:#ffd166">360°</span><span class="op">:</span><span class="op">2</span><span class="op">=</span><span class="bx" style="color:#4ea8ff;border-color:#4ea8ff">180°</span></div>
<div class="row" id="eq2" style="left:1020px;top:500px"><span class="bx" style="color:#ffd166;border-color:#ffd166">360°</span><span class="op">−</span><span class="bx" style="color:#ff6b6b;border-color:#ff6b6b">180°</span><span class="op">=</span><span class="bx" style="color:#c58bff;border-color:#c58bff">180°</span></div>
<div class="row" id="sum" style="left:1010px;top:500px"><span class="op" style="font-size:44px;direction:rtl">סכום:</span><span class="bx" style="color:#ffd166;border-color:#ffd166">180°</span></div>
<div class="row" id="lock" style="left:990px;top:500px"><span class="bx" style="color:#ff6b6b;border-color:#ff6b6b" id="lk">100° + 50° + 40° = 190° ✗</span></div>
<div class="row" id="lock2" style="left:990px;top:600px"><span class="bx" style="color:#3ddc84;border-color:#3ddc84">50° + 70° + 60° = 180° ✓</span></div>'''
js = []
for k, (cs, ce, _, _) in enumerate(caps):
    js.append(f'tl.fromTo("#cap{k}",{{opacity:0,y:16}},{{opacity:1,y:0,duration:.3}},{cs});tl.to("#cap{k}",{{opacity:0,duration:.25}},{ce-0.25});')
for cs, ce, n in CROSS:
    js.append(f'tl.fromTo("#c_{n}",{{opacity:0,x:60}},{{opacity:1,x:0,duration:.35,immediateRender:false}},{cs-0.1});tl.to("#c_{n}",{{y:-8,duration:.5,yoyo:true,repeat:{max(1,int((ce-cs)/0.5)-1)},ease:"sine.inOut"}},{cs+0.3});tl.to("#c_{n}",{{opacity:0,duration:.25}},{ce-0.2});')
prev = A0
for k, ((a, b), t) in enumerate(zip(STOPS, T3)):
    A = apex(a, b)
    js.append(f'tl.to("#gl0,#gs{k-1 if k else 0}",{{opacity:0,duration:.1}},{t-0.5:.2f});' if k else f'tl.to("#gl0",{{opacity:0,duration:.1}},{t-0.5:.2f});')
    js.append(f'tl.to("#gp",{{attr:{{points:"{P([GL,GR,A])}"}},duration:.4,ease:"power2.inOut"}},{t-0.45:.2f});tl.to("#gs{k}",{{opacity:1,duration:.1}},{t:.2f});tl.to("#gs{k}",{{opacity:0,duration:.1}},{t+0.68:.2f});')
qcards = "".join(f'<div class="qc" id="q{k}"><div class="ql">משימה {k+1} · {q["lvl"]}</div><div class="qq">{bidi(q["q"])}</div><div class="tm"><div class="tmf" id="tm{k}"></div></div><div class="tml" id="tml{k}">⏳ חשבו… 10 שניות</div><div class="ans" id="an{k}"><div class="anv">התשובה: {bidi(q["o"][q["a"]])}</div><div class="anw">{bidi(q["why"])}</div></div></div>' for k,q in enumerate(QS))
G = ((GL[0]+GR[0]+A0[0])/3, (GL[1]+GR[1]+A0[1])/3)
def sc(pt, k): return (G[0]+k*(pt[0]-G[0]), G[1]+k*(pt[1]-G[1]))
SC = [(12.4, 0.8, 0.38), (13.9, 1.2, 1.3), (15.6, 0.7, 1.0)]
SCALEJS = ''
for t0, d, k in SC:
    SCALEJS += f'tl.to("#gp",{{{{attr:{{{{points:"{P([sc(GL,k),sc(GR,k),sc(A0,k)])}"}}}},duration:{d},ease:"power2.inOut"}}}},{t0});'
    for j, sfx in enumerate("abc"):
        if k < 1:
            V = [GL, GR, A0][j]; vx, vy = sc(V, k); dx, dy = vx-G[0], vy-G[1]; n = (dx*dx+dy*dy)**.5
            x, y = vx+62*dx/n, vy+62*dy/n
        else:
            x, y = sc(LABPOS["gl0"][j], k)
        SCALEJS += f'tl.to("#gl0{sfx}",{{{{attr:{{{{x:{x:.0f},y:{y+16:.0f}}}}},duration:{d},ease:"power2.inOut"}}}},{t0});'
SCALEJS += 'tl.fromTo("#big",{{opacity:0,scale:1.4}},{{opacity:1,scale:1,duration:.4}},13.3);tl.to("#big",{{opacity:0,duration:.3}},16.4);'
SCALEJS = SCALEJS.replace('{{','{').replace('}}','}')
html = f'''<!doctype html><html lang="he"><head><meta charset="UTF-8"><meta name="viewport" content="width=1920, height=1080">
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script><style>{css}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{DUR}" data-width="1920" data-height="1080">
<div id="bg"></div>{stars}
<svg id="castle" viewBox="0 0 1920 240" preserveAspectRatio="none"><path d="M0,240 L0,140 L80,140 L80,80 L120,80 L120,140 L300,140 L300,50 L330,10 L360,50 L360,140 L700,140 L700,100 L760,100 L760,140 L1500,140 L1500,30 L1540,0 L1580,30 L1580,140 L1920,140 L1920,240Z" fill="#2a1a52"/></svg>
<svg id="crystal" viewBox="0 0 120 120"><defs><radialGradient id="cg"><stop offset="0" stop-color="#fff6c8"/><stop offset="1" stop-color="#ffd16600"/></radialGradient></defs><circle id="cglow" cx="60" cy="62" r="58" fill="url(#cg)"/><polygon points="60,14 104,98 16,98" fill="#ffd166" stroke="#fff" stroke-width="3"/></svg>
<div id="hour">⏳ החול אוזל</div><div id="sand"><div id="sandf"></div></div>
{svg}{rows}{chars}{capsh}
<div id="title"><div style="font-size:118px;font-weight:800;color:#ffd166;text-shadow:0 0 40px #ffd16688">בדולח המשולש</div><div style="font-size:60px;font-weight:800">פרק 1: השער שלא נסגר</div></div>
<div id="big" style="position:absolute;left:1000px;top:520px;direction:rtl;font-size:64px;font-weight:800;color:#ffd166;text-shadow:0 0 30px #ffd16688;opacity:0">הזוויות לא השתנו!</div>
<div id="flash"></div>
<div id="hook"><div style="font-size:58px;font-weight:800;color:#c8b6ff">תורכם! הבדולח צריך 7 משימות</div><div style="font-size:34px;margin-top:14px;opacity:.85">מרמה 1 עד רמה 4 · ערכה: רוני מודן · שחקים</div></div>
{qcards}
<audio id="music" class="clip" src="assets/music3.wav" data-start="0" data-duration="{DUR}" data-volume="1" data-track-index="5"></audio>
</div><script>
const tl=gsap.timeline({{paused:true}});
tl.fromTo("#title",{{opacity:1}},{{opacity:0,duration:.6}},.1);
tl.fromTo("#sandf",{{scaleX:1}},{{scaleX:.08,duration:62,ease:"none"}},.5);
tl.fromTo("#cglow",{{opacity:1}},{{opacity:.15,duration:18,ease:"none"}},.5);
tl.fromTo("#gate",{{opacity:0}},{{opacity:1,duration:.6}},5.6);tl.to("#gl0",{{opacity:1,duration:.4}},6.6);
{SCALEJS}
tl.fromTo("#gate",{{x:0}},{{keyframes:[{{x:12,duration:.05}},{{x:-12,duration:.05}},{{x:8,duration:.05}},{{x:0,duration:.05}}],immediateRender:false}},16.4);
tl.to("#gate",{{opacity:0,duration:.5}},18.6);
tl.to("#bg",{{opacity:.45,duration:.4}},18.4);tl.to("#bg",{{opacity:1,duration:.6}},19.8);
tl.fromTo("#w1",{{opacity:0}},{{opacity:1,duration:.5}},28.0);tl.fromTo("#sq",{{opacity:0}},{{opacity:1,duration:.4}},28.6);
tl.fromTo("#diag",{{attr:{{"stroke-dashoffset":800}}}},{{attr:{{"stroke-dashoffset":0}},duration:.9}},31.8);
tl.to("#sq",{{opacity:0,duration:.3}},32.6);
tl.fromTo("#tb",{{x:0,y:0}},{{x:40,y:-40,duration:.5,immediateRender:false}},33.2);
tl.to("#tb",{{rotation:180,svgOrigin:"{CX+40} {CY-40}",duration:1.6,ease:"power2.inOut"}},33.9);
tl.to("#tb",{{x:0,y:0,duration:.6}},35.6);
tl.fromTo("#flash",{{opacity:.5}},{{opacity:0,duration:.5,immediateRender:false}},36.2);
tl.fromTo("#eq1",{{opacity:0,scale:1.4}},{{opacity:1,scale:1,duration:.4}},38.0);
tl.to("#w1,#eq1",{{opacity:0,duration:.4}},41.0);
tl.fromTo("#w2",{{opacity:0}},{{opacity:1,duration:.5}},41.4);
tl.fromTo("#alt",{{attr:{{"stroke-dashoffset":300}}}},{{attr:{{"stroke-dashoffset":0}},duration:.8}},47.0);
tl.fromTo("#r1",{{opacity:0}},{{opacity:1,duration:.6}},50.4);tl.fromTo("#h1t",{{opacity:0}},{{opacity:1,duration:.3}},51.0);
tl.fromTo("#r2",{{opacity:0}},{{opacity:1,duration:.6}},51.6);tl.fromTo("#h2t",{{opacity:0}},{{opacity:1,duration:.3}},52.2);
tl.fromTo("#ra",{{opacity:0}},{{opacity:1,duration:.4}},55.0);
tl.to("#ra",{{opacity:.15,duration:.6}},57.0);
tl.fromTo("#eq2",{{opacity:0,scale:1.4}},{{opacity:1,scale:1,duration:.4}},57.2);
tl.to("#w2,#eq2",{{opacity:0,duration:.4}},59.0);
tl.to("#gate",{{opacity:1,duration:.4}},59.2);
tl.fromTo("#sum",{{opacity:0}},{{opacity:1,duration:.3}},59.4);
{"".join(js)}
tl.to("#sum",{{opacity:0,duration:.2}},63.0);
tl.fromTo("#lock",{{opacity:0}},{{opacity:1,duration:.3}},63.0);
tl.fromTo("#lock2",{{opacity:0,y:20}},{{opacity:1,y:0,duration:.4}},64.6);
tl.to("#gp",{{attr:{{points:"{P([GL,GR,A0])}",fill:"#ffd16699"}},duration:.5}},64.6);
tl.fromTo("#flash",{{opacity:.8}},{{opacity:0,duration:.8,immediateRender:false}},65.2);
tl.to("#cglow",{{opacity:1,duration:.6}},65.2);tl.to("#sandf",{{opacity:0,duration:.3}},65.2);
tl.fromTo("#hook",{{opacity:0}},{{opacity:1,duration:.5}},66.4);tl.to("#gate,#lock,#lock2",{{opacity:0,duration:.4}},66.6);tl.to("#hook",{{opacity:0,duration:.3}},{Q0-0.3});
{''.join(f'tl.fromTo("#q{k}",{{opacity:0,scale:.95}},{{opacity:1,scale:1,duration:.35}},{Q0+QL*k:.2f});tl.to("#q{k}",{{opacity:0,duration:.25}},{Q0+QL*(k+1)-0.25:.2f});tl.fromTo("#tm{k}",{{scaleX:1}},{{scaleX:0,duration:10,ease:"none"}},{Q0+QL*k+0.4:.2f});tl.to("#tml{k}",{{opacity:0,duration:.2}},{Q0+QL*k+10.4:.2f});tl.fromTo("#an{k}",{{opacity:0,y:20}},{{opacity:1,y:0,duration:.4}},{Q0+QL*k+10.6:.2f});' for k in range(len(QS)))}
tl.to("#q{len(QS)-1}",{{opacity:1,duration:.01}},{Q0+QL*len(QS)+0.05:.2f});
tl.set({{}},{{}},{DUR});
window.__timelines=window.__timelines||{{}};window.__timelines["main"]=tl;
</script></body></html>'''
(D/"index.html").write_text(html, encoding="utf-8")
# ---------- מוזיקה רגשית מאותם זמנים ----------
SR=44100; N=int(DUR*SR); mix=np.zeros((N,2))
def add(s,t,g=1,pan=0):
    i=int(t*SR); s=s[:max(0,N-i)]; mix[i:i+len(s),0]+=s*g*(1-pan); mix[i:i+len(s),1]+=s*g*(1+pan)
hz=lambda m:440*2**((m-69)/12)
def pluck(m,d=1.0,r=.35):
    n=int(d*SR);t=np.arange(n)/SR;f=hz(m);return (np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.1*np.sin(8*np.pi*f*t))*np.minimum(1,t/.003)*np.exp(-t/r)
def pad(ms,d,g=.04,att=1.5):
    n=int(d*SR);t=np.arange(n)/SR;e=np.minimum(1,t/att)*np.clip(np.minimum(1,(d-t)/1.2),0,1)
    return sum(np.sin(2*np.pi*hz(m)*t)+.5*np.sin(2*np.pi*hz(m)*1.004*t) for m in ms)*e*g
def tick(t,g=.25):
    n=int(.05*SR);tt=np.arange(n)/SR;add(np.random.default_rng(int(t*100)).standard_normal(n)*np.exp(-tt/.008),t,g)
add(pad([50,53,57],10.6),0,.05)                    # mystery (D minor)
for k in range(28): tick(.6+k*.5,.12)              # sand clock ticks
add(pad([50,53,57,60],8),10.6,.045)                # tension
add(pad([45,48,52],1.4,.0),18.4)                   # silence slot
add(pad([46,50,53],4.2,.05,.8),19.8)               # tender (Bb) - Ella comforts
for i,m in enumerate([65,62,58,62]): add(pluck(m,1.6,.7),20+.9*i,.18)
add(pad([48,52,55],13,.045),23.8)                  # discovery (C)
for i,m in enumerate([60,64,67,72,76,79]): add(pluck(m,1.2,.5),28.2+.25*i,.16)
n=int(1.2*SR);tt=np.arange(n)/SR;add(np.sin(2*np.pi*(55+45*np.exp(-tt*6))*tt)*np.exp(-tt/.4),36.2,.7)
for m in [60,64,67,72]: add(pluck(m,2,.9),36.2,.13)
add(pad([45,48,52,55],18,.045),41.2)               # puzzle (Am)
for t,m in [(47.0,69),(50.4,72),(51.6,76),(55.0,64),(57.2,81)]: add(pluck(m,1.3,.5),t,.2)
for t in T3: add(pluck(79,.5,.18),t,.16)
add(pad([50,54,57,62,66],DUR-64.6,.05),64.6)       # triumph (D major)
for m in [50,57,62,66,69,74,78]: add(pluck(m,3,1.4),65.2,.14)
d=int(.1*SR);wet=np.zeros_like(mix)
for k,g in enumerate([.35,.24,.15,.09]): wet[d*(k+1):]+=mix[:-d*(k+1)]*g
mix+=wet*.6; mix[int(18.4*SR):int(19.8*SR)]=0
fo=int(1.5*SR); mix[-fo:]*=np.linspace(1,0,fo)[:,None]; mix=mix/np.max(np.abs(mix))*.88
with wave.open(str(D/"assets/music3.wav"),"w") as w:
    w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype("<i2").tobytes())
print("ok")
