"""RONI MATH STUDIO 2.0 — אנימציות מתמטיקה חדשות (מצטרפות למנוע הקיים, לא מחליפות אותו).

כל אנימציה נבנית מקוד ולא ממחולל תמונות: המספרים, הנוסחאות והשרטוטים מדויקים.
כל פונקציה בודקת את הנתונים לפני הציור (validate) ועוצרת עם הודעה ברורה אם הם לא הגיוניים.

סוגי סצנות חדשים:
  triangle   — משולש ישר זווית גדול עם סימון 90°, ניצבים וצבעים קבועים.
               mode: ask (יתר = ?) / detour (עיקוף מול קיצור דרך) / squares (ריבועים על הצלעות) / reveal
  beam_try   — ניסיון להניח קורה באורך L על המשולש: ארוכה מדי נתקעת, קצרה מדי נופלת, מדויקת ננעלת
  guess      — רגע "נחשו בלב" בתוך הסרט, בלי לעצור: אפשרויות זוהרות + טבעת זמן
  graph      — מערכת צירים + קווים ישרים שמצוירים, נקודת מפגש, חיתוך עם הצירים
  fraction   — שבר אנכי אמיתי (מונה מעל קו השבר) + מודל מלבנים, כולל שברים שווים
  solid3d    — גוף תלת־ממדי מסתובב (מנסרה משולשת / תיבה / משולש במרחב) בהטלה פרספקטיבית
"""
import json, html, math
import anims
from anims import head, heb, COMMON_JS, _bg, CAPBOX

# צבעים קבועים: ניצב אופקי ורוד, ניצב אנכי ירוק, יתר זהב/כחול (כמו בשאר המנוע)
PINK, GREEN, GOLD, BLUE, RED = "#ff4d8d", "#2ec27e", "#ffd166", "#4ea3ff", "#e63946"
W, H = 1920, 1080


class MathError(ValueError):
    """נתונים מתמטיים שגויים בתסריט — עוצרים לפני שמצלמים."""


def _num(v):
    v = float(v)
    s = f"{v:g}"
    return s.replace("-", "−")


def _caps(p, default):
    caps = p.get("caps", default)
    divs = "".join(f"<div class='cap' id='cp{i}' style='{CAPBOX};opacity:0;z-index:9'>{heb(t)}</div>"
                   for i, (_, t) in enumerate(caps))
    times = [c[0] for c in caps]
    js = (f"const CAPT={json.dumps(times)};function caps(t){{CAPT.forEach((s,i)=>{{const nx=CAPT[i+1]||1e9;"
          f"document.getElementById('cp'+i).style.opacity=clamp((t-s)/0.35)*(1-clamp((t-nx+0.3)/0.3))}})}}")
    return divs, js


# ------------------------------------------------------------------
# משולש ישר זווית
# ------------------------------------------------------------------
def _tri_geometry(p):
    a, b = float(p.get("a", 0)), float(p.get("b", 0))
    if a <= 0 or b <= 0:
        raise MathError(f"triangle: הניצבים חייבים להיות חיוביים (a={a}, b={b})")
    c = math.hypot(a, b)
    if "c" in p and not math.isclose(float(p["c"]), c, rel_tol=1e-6):
        raise MathError(f"triangle: {a}² + {b}² ≠ {p['c']}² — זה לא משולש ישר זווית")
    return a, b, c


def triangle(p):
    a, b, c = _tri_geometry(p)
    mode = p.get("mode", "ask")
    la, lb, lc = p.get("labels", [_num(a), _num(b), "?"])
    unit = p.get("unit", "")
    # נקודות במודל: R = זווית ישרה (ימין למטה), F = קצה הניצב האופקי (שמאל), T = קצה הניצב האנכי (למעלה)
    R, F, T = (0.0, 0.0), (-a, 0.0), (0.0, b)
    polys = [[R, F, T]]
    sqA = [F, R, (0, -a), (-a, -a)]
    sqB = [R, T, (b, b), (b, 0)]
    # ריבוע על היתר: כלפי חוץ (שמאלה-למעלה)
    ux, uy = (T[0] - F[0]) / c, (T[1] - F[1]) / c
    nx, ny = -uy, ux
    sqC = [F, T, (T[0] + nx * c, T[1] + ny * c), (F[0] + nx * c, F[1] + ny * c)]
    if mode == "squares":
        polys += [sqA, sqB, sqC]
    xs = [x for P in polys for x, _ in P]; ys = [y for P in polys for _, y in P]
    top_room, bottom_room = 200, 250
    sx = (W - 360) / (max(xs) - min(xs)); sy = (H - top_room - bottom_room) / (max(ys) - min(ys))
    k = min(sx, sy, p.get("max_scale", 95))
    cx = (max(xs) + min(xs)) / 2; cy = (max(ys) + min(ys)) / 2
    ox, oy = p.get("center", [W / 2, top_room + (H - top_room - bottom_room) / 2])

    def S(P):
        return (ox + (P[0] - cx) * k, oy - (P[1] - cy) * k)

    def pts(P):
        return " ".join(f"{x:.1f},{y:.1f}" for x, y in map(S, P))

    Rs, Fs, Ts = S(R), S(F), S(T)
    m = 34  # סימון 90°
    svg = [f"<svg width='{W}' height='{H}' style='position:absolute;left:0;top:0;z-index:3;direction:ltr'>"]
    glow = "filter:drop-shadow(0 0 10px {})"
    if mode == "squares":
        for idx, (P, col, val) in enumerate([(sqA, PINK, a * a), (sqB, GREEN, b * b), (sqC, BLUE, c * c)]):
            svg.append(f"<polygon id='sq{idx}' points='{pts(P)}' fill='{col}' fill-opacity='.28' stroke='{col}' "
                       f"stroke-width='6' opacity='0'/>")
    svg.append(f"<polygon points='{pts([R, F, T])}' fill='rgba(255,209,102,.10)' stroke='none' id='fill' opacity='0'/>")
    for idx, (P0, P1, col) in enumerate([(R, F, PINK), (R, T, GREEN), (F, T, GOLD)]):
        A, B = S(P0), S(P1)
        svg.append(f"<line id='e{idx}' x1='{A[0]:.1f}' y1='{A[1]:.1f}' x2='{B[0]:.1f}' y2='{B[1]:.1f}' stroke='{col}' "
                   f"stroke-width='12' stroke-linecap='round' pathLength='1' stroke-dasharray='1' stroke-dashoffset='1' "
                   f"style='{glow.format(col)}'/>")
    svg.append(f"<polyline id='ra' points='{Rs[0]-m},{Rs[1]} {Rs[0]-m},{Rs[1]-m} {Rs[0]},{Rs[1]-m}' fill='none' "
               f"stroke='#fff' stroke-width='6' opacity='0'/>")
    svg.append(f"<text id='ra90' x='{Rs[0]-m-14}' y='{Rs[1]-m-16}' fill='#fff' font-size='40' font-weight='800' "
               f"font-family='A' text-anchor='end' opacity='0'>90°</text>")
    # נקודה שהולכת בעיקוף / בקיצור הדרך
    svg.append(f"<circle id='dot' r='18' fill='#fff' stroke='{GOLD}' stroke-width='6' cx='{Fs[0]}' cy='{Fs[1]}' opacity='0'/>")
    svg.append("</svg>")

    def lab(id_, P, col, text, dx=0, dy=0, size=64):
        x, y = S(P)
        return (f"<div id='{id_}' class='m' dir='rtl' style='direction:rtl;unicode-bidi:isolate;position:absolute;left:{x+dx-260:.0f}px;top:{y+dy-45:.0f}px;width:520px;"
                f"text-align:center;font-size:{size}px;color:{col};opacity:0;z-index:6;text-shadow:0 3px 10px #000,0 0 18px #000'>"
                f"{html.escape(str(text))}</div>")
    u = f" {unit}" if unit else ""
    mid = lambda P, Q: ((P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2)
    labels = [lab("la", mid(R, F), PINK, f"{la}{u}", dy=58), lab("lb", mid(R, T), GREEN, f"{lb}{u}", dx=95 + 14 * len(str(lb))),
              lab("lc", mid(F, T), GOLD, f"{lc}", dx=-70, dy=-55, size=78)]
    extra = ""
    if mode == "squares":
        def ctr(P): return (sum(x for x, _ in P) / 4, sum(y for _, y in P) / 4)
        extra += lab("va", ctr(sqA), PINK, f"{_num(a)}·{_num(a)} = {_num(a*a)}", size=52)
        extra += lab("vb", ctr(sqB), GREEN, f"{_num(b)}·{_num(b)} = {_num(b*b)}", size=52)
        extra += lab("vc", ctr(sqC), BLUE, f"{_num(a*a)} + {_num(b*b)} = {_num(c*c)}", size=56)
    if mode == "detour":
        extra += (f"<div id='cnt' class='m' style='position:absolute;right:120px;top:190px;font-size:86px;color:#fff;"
                  f"z-index:7;opacity:0;text-shadow:0 3px 12px #000'></div>")
    title = f"<div class='title' style='z-index:9;text-shadow:0 0 18px rgba(0,0,0,.9)'>{heb(p.get('title',''))}</div>"
    default_caps = {
        "ask": [[0.4, "הקורה עולה באלכסון. כמה היא ארוכה?"]],
        "detour": [[0.4, f"בעיקוף: [[{_num(a)} + {_num(b)} = {_num(a+b)}]]"], [5.6, "קיצור הדרך קצר יותר!"]],
        "squares": [[0.4, "בונים ריבוע על כל צלע."], [7.4, f"איזה מספר כפול עצמו נותן [[{_num(c*c)}]]?"]],
        "reveal": [[0.4, f"[[{_num(a)}² + {_num(b)}² = {_num(c)}²]]"]],
    }[mode]
    capd, capjs = _caps(p, default_caps)
    data = dict(mode=mode, F=Fs, R=Rs, T=Ts, a=a, b=b, c=c, cval=_num(c) + u)
    js = f"""<script>{COMMON_JS}{capjs}
const D={json.dumps(data)};const MODE=D.mode;
const NAT={{ask:5.5,detour:9.5,squares:11.5,reveal:5.5}}[MODE];window.NATURAL=NAT;
window.EVENTS={{ask:[[0.3,'whoosh'],[2.4,'pop']],detour:[[2.2,'tick'],[3.6,'tick'],[5.8,'whoosh'],[7.4,'ding']],
 squares:[[0.3,'whoosh'],[2.6,'pop'],[3.9,'pop'],[5.2,'pop'],[6.6,'riser'],[9.0,'ding']],reveal:[[0.3,'whoosh'],[3.0,'ding']]}}[MODE];
const $=id=>document.getElementById(id);const op=(id,v)=>{{const e=$(id);if(!e)return;if(e.tagName=='DIV')e.style.opacity=v;else e.setAttribute('opacity',v)}};
function lerp(P,Q,u){{return [P[0]+(Q[0]-P[0])*u,P[1]+(Q[1]-P[1])*u]}}
window.draw=function(t){{
 $('e0').setAttribute('stroke-dashoffset',1-ease(t/0.8));$('e1').setAttribute('stroke-dashoffset',1-ease((t-0.5)/0.8));
 $('e2').setAttribute('stroke-dashoffset',MODE=='detour'?1-ease((t-5.6)/1.4):1-ease((t-1.0)/0.9));
 op('fill',clamp((t-1.2)/0.6));op('ra',clamp((t-1.3)/0.4));op('ra90',clamp((t-1.5)/0.4));
 op('la',clamp((t-1.6)/0.4));op('lb',clamp((t-1.9)/0.4));
 const showC=MODE=='detour'?clamp((t-7.2)/0.4):clamp((t-2.3)/0.4);op('lc',showC);
 if(MODE=='ask'){{const e=$('lc');e.style.transform=`scale(${{1+0.12*Math.sin(t*5)}})`}}
 if(MODE=='reveal'&&t>3.0){{$('lc').textContent=D.cval;$('lc').style.transform=`scale(${{pop((t-3.0)/0.5)}})`}}
 if(MODE=='squares'){{op('sq0',clamp((t-2.5)/0.5));op('va',clamp((t-2.8)/0.4));op('sq1',clamp((t-3.8)/0.5));op('vb',clamp((t-4.1)/0.4));
  op('sq2',clamp((t-5.1)/0.5));op('vc',clamp((t-6.6)/0.5));if(t>9.0){{$('lc').textContent=D.cval;$('lc').style.transform=`scale(${{pop((t-9.0)/0.5)}})`}}}}
 if(MODE=='detour'){{const d=$('dot');op('dot',clamp((t-1.8)/0.3));let P=D.F,txt='';
  if(t<5.6){{const u1=ease((t-2.0)/1.3),u2=ease((t-3.5)/1.4);P=t<3.5?lerp(D.F,D.R,u1):lerp(D.R,D.T,u2);
   const v=t<3.5?D.a*u1:D.a+D.b*u2;txt=''+Math.round(v)}}
  else{{const u=ease((t-5.6)/1.4);P=lerp(D.F,D.T,u);txt='?'}}
  d.setAttribute('cx',P[0]);d.setAttribute('cy',P[1]);const cn=$('cnt');cn.style.opacity=clamp((t-2.0)/0.3);
  cn.textContent=t<5.6?txt:(t<7.2?'?':'< '+(D.a+D.b));cn.style.color=t<5.6?'#fff':'{GOLD}'}}
 caps(t);}};</script>"""
    return head("") + _bg(p, dim=0.42, blur=5) + title + "".join(svg) + "".join(labels) + extra + capd + js + "</body></html>"


# ------------------------------------------------------------------
# ניסיון להניח קורה באורך L
# ------------------------------------------------------------------
def beam_try(p):
    a, b, c = _tri_geometry(p)
    L = float(p["length"])
    if L <= 0:
        raise MathError("beam_try: אורך הקורה חייב להיות חיובי")
    verdict = "fit" if math.isclose(L, c, rel_tol=1e-6) else ("long" if L > c else "short")
    k = min((W - 500) / a, (H - 380) / b, 90)
    Rx, Ry = W / 2 + a * k / 2, 880
    F = (Rx - a * k, Ry); T = (Rx, Ry - b * k)
    ang = math.atan2(-(b * k), a * k)
    end = (F[0] + L * k * math.cos(ang), F[1] + L * k * math.sin(ang))
    col = {"fit": GREEN, "long": RED, "short": "#f4a261"}[verdict]
    msg = p.get("text") or {"fit": f"[[{_num(L)}]] — הקורה ננעלת בדיוק!",
                            "long": f"[[{_num(L)}]] ארוכה מדי: היא נתקעת בקיר.",
                            "short": f"[[{_num(L)}]] קצרה מדי: היא לא מגיעה לסף."}[verdict]
    svg = (f"<svg width='{W}' height='{H}' style='position:absolute;left:0;top:0;direction:ltr'>"
           f"<line x1='{F[0]-160}' y1='{Ry}' x2='{Rx}' y2='{Ry}' stroke='{PINK}' stroke-width='10'/>"
           f"<line x1='{Rx}' y1='{Ry}' x2='{Rx}' y2='{T[1]-90}' stroke='{GREEN}' stroke-width='10'/>"
           f"<rect x='{T[0]-6}' y='{T[1]-14}' width='70' height='28' rx='6' fill='{GOLD}' opacity='.85'/>"
           f"<polyline points='{Rx-34},{Ry} {Rx-34},{Ry-34} {Rx},{Ry-34}' fill='none' stroke='#fff' stroke-width='5'/>"
           f"<g id='beam'><line x1='0' y1='0' x2='{L*k:.1f}' y2='0' stroke='{col}' stroke-width='24' stroke-linecap='round' "
           f"style='filter:drop-shadow(0 0 12px {col})'/></g>"
           f"<circle id='hit' cx='{T[0]}' cy='{T[1]}' r='10' fill='none' stroke='{col}' stroke-width='8' opacity='0'/></svg>")
    lab = (f"<div class='m' style='position:absolute;left:{(F[0]+Rx)/2-150}px;top:{Ry+20}px;width:300px;text-align:center;"
           f"font-size:52px;color:{PINK};text-shadow:0 2px 8px #000'>{_num(a)}</div>"
           f"<div class='m' style='position:absolute;left:{Rx+30}px;top:{(Ry+T[1])/2-30}px;font-size:52px;color:{GREEN};"
           f"text-shadow:0 2px 8px #000'>{_num(b)}</div>"
           f"<div id='msg' style='{CAPBOX};opacity:0;z-index:9;border-color:{col}'>{heb(msg)}</div>")
    data = dict(F=F, ang=math.degrees(ang), v=verdict, Ry=Ry)
    js = f"""<script>{COMMON_JS}const D={json.dumps(data)};window.NATURAL=6.0;
window.EVENTS=[[0.4,'whoosh'],[2.0,D.v=='fit'?'ding':'freeze'],[2.1,D.v=='fit'?'riser':'heartbeat']];
window.draw=function(t){{const g=document.getElementById('beam');
 const u=ease((t-0.4)/1.6);let a=-90+(D.ang+90)*u,x=D.F[0],y=D.F[1];
 if(D.v=='short'&&t>2.0){{const f=clamp((t-2.0)/1.2);a=D.ang+(0-D.ang)*ease(f);y=D.F[1]+f*f*120}}
 if(D.v=='long'&&t>2.0){{const s=Math.sin((t-2.0)*40)*Math.exp(-(t-2.0)*4)*3;a=D.ang+s}}
 g.setAttribute('transform',`translate(${{x}},${{y}}) rotate(${{a}})`);
 const h=document.getElementById('hit');h.setAttribute('opacity',clamp((t-2.0)/0.1)*(1-clamp((t-3.0)/0.6)));h.setAttribute('r',10+70*clamp((t-2.0)/0.9));
 document.getElementById('msg').style.opacity=clamp((t-2.3)/0.4)}};</script>"""
    return head("") + _bg(p, dim=0.45, blur=4) + f"<div class='title' style='z-index:9'>{heb(p.get('title',''))}</div>" + svg + lab + js + "</body></html>"


# ------------------------------------------------------------------
# נחשו בלב — בלי לעצור את הסרט
# ------------------------------------------------------------------
def guess(p):
    opts = p["options"]
    if not 2 <= len(opts) <= 4:
        raise MathError("guess: צריך 2–4 אפשרויות")
    secs = float(p.get("seconds", 5))
    cols = ["#4cc9f0", "#f4a261", "#b388ff", "#2ec4b6"]
    cards = "".join(f"<div class='g' id='g{i}' style='border-color:{cols[i]};color:{cols[i]}'>{heb(o)}</div>"
                    for i, o in enumerate(opts))
    css = """.q{position:absolute;top:110px;left:120px;right:120px;text-align:center;font-size:74px;font-weight:800;text-shadow:0 3px 14px #000}
.row{position:absolute;top:380px;left:0;right:0;display:flex;justify-content:center;gap:60px}
.g{min-width:300px;padding:40px 30px;border:6px solid;border-radius:30px;text-align:center;font-size:96px;font-weight:800;
 background:rgba(8,10,16,.72);opacity:0}
.h{position:absolute;bottom:70px;width:100%;text-align:center;font-size:60px;font-weight:800;color:#ffd166}"""
    js = f"""<script>{COMMON_JS}const N={len(opts)},S={secs};window.NATURAL=1.6+S+0.6;
window.EVENTS=[...Array(N).keys()].map(i=>[0.5+i*0.35,'pop']).concat([...Array(Math.floor(S)).keys()].map(i=>[1.6+i,'tick']));
window.draw=function(t){{document.querySelector('.q').style.opacity=clamp(t/0.4);
 for(let i=0;i<N;i++){{const e=document.getElementById('g'+i),u=(t-0.5-i*0.35)/0.4;e.style.opacity=clamp(u);
  e.style.transform=`scale(${{t<0.5+i*0.35?0.6:pop(u)}}) translateY(${{6*Math.sin(t*2.2+i)}}px)`;
  e.style.boxShadow=`0 0 ${{20+18*Math.sin(t*3+i)}}px currentColor`}}
 const left=Math.max(0,Math.ceil(S-(t-1.6)));const h=document.querySelector('.h');h.style.opacity=clamp((t-1.4)/0.4);
 h.textContent=left>0?'נחשו בלב · '+left:'נראה מה הם בוחרים…'}};</script>"""
    return head(css) + _bg(p, dim=0.4, blur=7) + f"<div class='q'>{heb(p.get('question',''))}</div><div class='row'>{cards}</div><div class='h'></div>" + js + "</body></html>"


# ------------------------------------------------------------------
# גרף: קווים ישרים y = m·x + b
# ------------------------------------------------------------------
def graph(p):
    lines = p.get("lines", [])
    if not lines:
        raise MathError("graph: צריך לפחות קו אחד")
    x0, x1 = p.get("x", [0, 6]); y0, y1 = p.get("y", [0, 20])
    if not (x1 > x0 and y1 > y0):
        raise MathError("graph: טווח הצירים לא תקין")
    xstep = p.get("xstep", 1); ystep = p.get("ystep") or next(s for s in [1, 2, 5, 10, 20, 25, 50, 100, 200] if (y1 - y0) / s <= 10)
    L, R, T, B = 300, 1700, 190, 900
    X = lambda v: L + (v - x0) / (x1 - x0) * (R - L)
    Y = lambda v: B - (v - y0) / (y1 - y0) * (B - T)
    g = [f"<svg width='{W}' height='{H}' style='position:absolute;left:0;top:0;direction:ltr'>"]
    v = x0
    while v <= x1 + 1e-9:
        g.append(f"<line class='gr' x1='{X(v)}' y1='{T}' x2='{X(v)}' y2='{B}' stroke='#2b3a52' stroke-width='2'/>"
                 f"<text class='gr' x='{X(v)}' y='{B+52}' fill='#b9c3d6' font-size='38' font-weight='800' font-family='A' text-anchor='middle'>{_num(v)}</text>")
        v += xstep
    v = y0
    while v <= y1 + 1e-9:
        g.append(f"<line class='gr' x1='{L}' y1='{Y(v)}' x2='{R}' y2='{Y(v)}' stroke='#2b3a52' stroke-width='2'/>"
                 f"<text class='gr' x='{L-24}' y='{Y(v)+13}' fill='#b9c3d6' font-size='36' font-weight='800' font-family='A' text-anchor='end'>{_num(v)}</text>")
        v += ystep
    g.append(f"<line x1='{L}' y1='{B}' x2='{R+40}' y2='{B}' stroke='#fff' stroke-width='5'/><line x1='{L}' y1='{B}' x2='{L}' y2='{T-40}' stroke='#fff' stroke-width='5'/>"
             f"<text x='{R+60}' y='{B+12}' fill='#fff' font-size='44' font-family='A' font-weight='800'>x</text>"
             f"<text x='{L}' y='{T-56}' fill='#fff' font-size='44' font-family='A' font-weight='800' text-anchor='middle'>y</text>")
    data = []
    for i, ln in enumerate(lines):
        m, b = float(ln["m"]), float(ln["b"])
        col = ln.get("color", [BLUE, GOLD, GREEN, PINK][i % 4])
        g.append(f"<line id='L{i}' x1='{X(x0)}' y1='{Y(m*x0+b)}' x2='{X(x1)}' y2='{Y(m*x1+b)}' stroke='{col}' stroke-width='10' "
                 f"stroke-linecap='round' pathLength='1' stroke-dasharray='1' stroke-dashoffset='1' style='filter:drop-shadow(0 0 8px {col})'/>")
        data.append(dict(m=m, b=b, col=col))
    marks = []
    for k, pt in enumerate(p.get("points", [])):
        px, py = float(pt["x"]), float(pt["y"])
        # בדיקה: נקודה שמסומנת על קו חייבת באמת להיות עליו
        for li in pt.get("on", []):
            m, b = data[li]["m"], data[li]["b"]
            if not math.isclose(m * px + b, py, abs_tol=1e-6):
                raise MathError(f"graph: הנקודה ({px},{py}) לא נמצאת על הקו y = {m}x + {b}")
        g.append(f"<circle id='P{k}' cx='{X(px)}' cy='{Y(py)}' r='16' fill='#fff' stroke='{GOLD}' stroke-width='6' opacity='0'/>"
                 f"<line id='Pd{k}' x1='{X(px)}' y1='{Y(py)}' x2='{X(px)}' y2='{B}' stroke='#fff' stroke-width='3' stroke-dasharray='10 8' opacity='0'/>")
        marks.append(f"<div id='Pl{k}' class='m' style='position:absolute;left:{X(px)-200}px;top:{Y(py)-100}px;width:400px;text-align:center;"
                     f"font-size:48px;color:#fff;opacity:0;text-shadow:0 2px 10px #000'>{html.escape(pt.get('label', f'({_num(px)}, {_num(py)})'))}</div>")
    g.append("</svg>")
    legend = "".join(f"<div id='lg{i}' style='opacity:0;color:{d['col']};margin:6px 0'>{heb(ln.get('label',''))}</div>"
                     for i, (d, ln) in enumerate(zip(data, lines)))
    legend = f"<div style='position:absolute;right:120px;top:200px;font-size:46px;font-weight:800;text-align:right;text-shadow:0 2px 8px #000'>{legend}</div>"
    capd, capjs = _caps(p, p.get("caps", []))
    n, npts = len(lines), len(p.get("points", []))
    js = f"""<script>{COMMON_JS}{capjs}const N={n},NP={npts},LT=1.6,P0=1.0+N*LT;window.NATURAL=P0+NP*1.4+1.8;
window.EVENTS=[[0.2,'whoosh']].concat([...Array(N).keys()].map(i=>[1.0+i*LT,'whoosh'])).concat([...Array(NP).keys()].map(k=>[P0+k*1.4,'ding']));
window.draw=function(t){{document.querySelectorAll('.gr').forEach(e=>e.setAttribute('opacity',clamp(t/0.8)));
 for(let i=0;i<N;i++){{document.getElementById('L'+i).setAttribute('stroke-dashoffset',1-ease((t-1.0-i*LT)/1.2));
  document.getElementById('lg'+i).style.opacity=clamp((t-1.4-i*LT)/0.4)}}
 for(let k=0;k<NP;k++){{const u=(t-P0-k*1.4)/0.4;const c=document.getElementById('P'+k);c.setAttribute('opacity',clamp(u));
  c.setAttribute('r',16*(t<P0+k*1.4?0:pop(u)));document.getElementById('Pd'+k).setAttribute('opacity',clamp(u));
  document.getElementById('Pl'+k).style.opacity=clamp(u)}}caps(t)}};</script>"""
    return head("") + _bg(p, dim=0.3, blur=10) + f"<div class='title'>{heb(p.get('title',''))}</div>" + "".join(g) + "".join(marks) + legend + capd + js + "</body></html>"


# ------------------------------------------------------------------
# שבר אנכי + מודל מלבנים
# ------------------------------------------------------------------
def fraction(p):
    fr = p.get("fractions") or [[p["numerator"], p["denominator"]]]
    for n, d in fr:
        if not (isinstance(n, int) and isinstance(d, int) and d > 0 and 0 <= n <= d * 3):
            raise MathError(f"fraction: שבר לא תקין {n}/{d}")
    if p.get("equal") and len({round(n / d, 9) for n, d in fr}) != 1:
        raise MathError("fraction: סומן 'שווים' אבל השברים לא שווים")
    cols = [BLUE, GOLD, GREEN, PINK]
    blocks = []
    for i, (n, d) in enumerate(fr):
        cells = "".join(f"<div class='c' data-k='{j}' style='background:{cols[i%4] if j < n else 'rgba(255,255,255,.08)'}'></div>"
                        for j in range(d))
        blocks.append(f"<div class='blk' id='b{i}'><div class='fr m'><span class='nu'>{n}</span><span class='bar'></span>"
                      f"<span class='de'>{d}</span></div><div class='bm' style='grid-template-columns:repeat({d},1fr)'>{cells}</div></div>")
    sep = "<div class='eqs m'>=</div>" if p.get("equal") else ""
    css = """.wrap{position:absolute;top:220px;left:0;right:0;display:flex;justify-content:center;align-items:center;gap:70px;direction:ltr}
.blk{display:flex;flex-direction:column;align-items:center;gap:40px;opacity:0}
.fr{display:inline-flex;flex-direction:column;align-items:center;font-size:150px;line-height:1.02}
.bar{display:block;width:150px;height:12px;background:#f5f1e8;border-radius:6px;margin:8px 0}
.bm{display:grid;width:520px;height:110px;gap:6px}.c{border-radius:10px;border:3px solid rgba(255,255,255,.35)}
.eqs{font-size:150px;opacity:0}"""
    body = sep.join(blocks)
    css = css.replace("width:520px", f"width:{p.get('bar_w', 520 if len(fr) < 3 else 400)}px")
    capd, capjs = _caps(p, p.get("caps", []))
    js = f"""<script>{COMMON_JS}{capjs}const N={len(fr)};window.NATURAL=1.0+N*1.6+2.0;
window.EVENTS=[...Array(N).keys()].map(i=>[0.6+i*1.6,'pop']).concat([[0.6+N*1.6,'ding']]);
window.draw=function(t){{for(let i=0;i<N;i++){{const e=document.getElementById('b'+i),u=(t-0.6-i*1.6)/0.5;
  e.style.opacity=clamp(u);e.style.transform=`translateY(${{40*(1-ease(clamp(u)))}}px)`;
  e.querySelectorAll('.c').forEach((c,j)=>c.style.opacity=clamp((t-0.9-i*1.6-j*0.06)/0.2))}}
 document.querySelectorAll('.eqs').forEach(e=>e.style.opacity=clamp((t-0.6-N*1.6)/0.4));caps(t)}};</script>"""
    return head(css) + _bg(p, dim=0.3, blur=10) + f"<div class='title'>{heb(p.get('title',''))}</div><div class='wrap'>{body}</div>" + capd + js + "</body></html>"


# ------------------------------------------------------------------
# גוף תלת־ממדי מסתובב
# ------------------------------------------------------------------
def solid3d(p):
    kind = p.get("shape", "prism")
    if kind == "prism":            # מנסרה משולשת ישרה: בסיס משולש ישר זווית a×b, גובה h
        a, b, h = (float(p[k]) for k in ("a", "b", "h"))
        base = [(0, 0), (a, 0), (0, b)]
        V = [(x, y, 0) for x, y in base] + [(x, y, h) for x, y in base]
        E = [(0, 1), (1, 2), (2, 0), (3, 4), (4, 5), (5, 3), (0, 3), (1, 4), (2, 5)]
        hyp = [(1, 2), (4, 5)]
    elif kind == "box":
        a, b, h = (float(p[k]) for k in ("a", "b", "h"))
        V = [(x, y, z) for z in (0, h) for y in (0, b) for x in (0, a)]
        E = [(0, 1), (1, 3), (3, 2), (2, 0), (4, 5), (5, 7), (7, 6), (6, 4), (0, 4), (1, 5), (2, 6), (3, 7)]
        hyp = []
    elif kind == "triangle":       # משולש ישר זווית עומד במרחב (רציף + קיר + קורה)
        a, b = float(p["a"]), float(p["b"])
        V = [(0, 0, 0), (a, 0, 0), (0, 0, b)]
        E = [(0, 1), (0, 2), (1, 2)]
        hyp = [(1, 2)]
    else:
        raise MathError(f"solid3d: צורה לא מוכרת {kind}")
    if any(float(p[k]) <= 0 for k in ("a", "b", "h") if k in p):
        raise MathError("solid3d: מידות חייבות להיות חיוביות")
    cols = {}
    for e in E:
        cols[e] = GOLD if e in hyp else (PINK if e in [(0, 1), (3, 4)] else (GREEN if e in [(2, 0), (5, 3), (0, 2)] else BLUE))
    data = dict(V=V, E=E, C=[cols[e] for e in E], labels=p.get("edge_labels", {}))
    capd, capjs = _caps(p, p.get("caps", []))
    js = f"""<script>{COMMON_JS}{capjs}const D={json.dumps(data)};const S=document.getElementById('s');const NS='http://www.w3.org/2000/svg';
const N=D.E.length;const lines=D.E.map((e,i)=>{{const l=document.createElementNS(NS,'line');l.setAttribute('stroke',D.C[i]);
 l.setAttribute('stroke-width',D.C[i]=='{GOLD}'?14:9);l.setAttribute('stroke-linecap','round');S.appendChild(l);return l}});
const lab={{}};for(const k in D.labels){{const t=document.createElementNS(NS,'text');t.setAttribute('fill','#fff');t.setAttribute('font-size',54);
 t.setAttribute('font-weight',800);t.setAttribute('font-family','A');t.setAttribute('text-anchor','middle');t.setAttribute('paint-order','stroke');
 t.setAttribute('stroke','#000');t.setAttribute('stroke-width',8);t.textContent=D.labels[k];S.appendChild(t);lab[k]=t}}
let mx=[0,0,0];D.V.forEach(v=>{{for(let j=0;j<3;j++)mx[j]=Math.max(mx[j],v[j])}});const ctr=mx.map(m=>m/2);const R=Math.max(...mx);
window.NATURAL={float(p.get('seconds', 8))};window.EVENTS=[[0.3,'whoosh'],[window.NATURAL-1.5,'ding']];
function proj(v,ang){{let x=v[0]-ctr[0],y=v[1]-ctr[1],z=v[2]-ctr[2];const c=Math.cos(ang),s=Math.sin(ang);
 const X=x*c-y*s,Yd=x*s+y*c;const tilt=0.42,ct=Math.cos(tilt),st=Math.sin(tilt);const Y2=Yd*ct-z*st,Z2=Yd*st+z*ct;
 const f=3.2*R/(3.2*R+Y2);const k={p.get("zoom",1.0)}*470/R;return [960+X*k*f,600-Z2*k*f]}}
window.draw=function(t){{const ang=-0.9+t*{float(p.get('speed', 0.55))};const P=D.V.map(v=>proj(v,ang));
 D.E.forEach((e,i)=>{{const u=ease((t-0.2-i*0.12)/0.5);const A=P[e[0]],B=P[e[1]];
  lines[i].setAttribute('x1',A[0]);lines[i].setAttribute('y1',A[1]);lines[i].setAttribute('x2',A[0]+(B[0]-A[0])*u);lines[i].setAttribute('y2',A[1]+(B[1]-A[1])*u)}});
 for(const k in lab){{const [i,j]=k.split('-').map(Number);const A=P[i],B=P[j];lab[k].setAttribute('x',(A[0]+B[0])/2);lab[k].setAttribute('y',(A[1]+B[1])/2-18);
  lab[k].setAttribute('opacity',clamp((t-1.5)/0.5))}}caps(t)}};</script>"""
    return head("") + _bg(p, dim=0.35, blur=8) + f"<div class='title'>{heb(p.get('title',''))}</div><svg id='s' width='{W}' height='{H}' style='position:absolute;left:0;top:0;direction:ltr'></svg>" + capd + js + "</body></html>"


NEW = dict(triangle=triangle, beam_try=beam_try, guess=guess, graph=graph, fraction=fraction, solid3d=solid3d)
anims.BUILDERS.update(NEW)
