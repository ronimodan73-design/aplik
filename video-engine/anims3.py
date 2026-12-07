"""RONI MATH STUDIO 2.0 — אנימציות "חלק, שלם ואחוז" (צמצום והרחבה).

רעיון אחד לכל הנושא: טבלה שמכווצים (÷) ומותחים (×). אותה פעולה על שתי השורות שומרת על היחס.
מאותו כלי יוצאים: אחוז מכמות, מציאת השלם, איזה אחוז, יחס ושכיחות יחסית.

סוגי סצנות:
  ptable  — טבלת יחס: שורת אחוזים ושורת כמות. חצים עם ÷ / × בין העמודות, ותא "?" שמתגלה בסוף.
            {"cols": [[60, 18], [10, 3], [100, 30]], "ops": ["÷6", "×10"], "ask": [2, 1], "rows": ["אחוזים", "מקומות"]}
  bar100  — פס של 100% מחולק ל־10 תאים של 10%.  mode: whole (ידוע החלק) / part (ידוע השלם) / percent (ידועים שניהם)
            {"mode": "whole", "pct": 60, "part": 18}   → כל תא 3, השלם 30
  pbars   — השוואה בין קבוצות בגדלים שונים: כל פס = 100% של הקבוצה שלו, ולכן משווים אחוזים ולא מספרים.
            {"bars": [{"label": "שכונת התעלה", "whole": 30, "part": 12}, ...]}
כל פונקציה בודקת את המתמטיקה ועוצרת (MathError) אם הנתונים לא מסתדרים.
"""
import json, math, re
import anims
from anims import head, heb, COMMON_JS, _bg
from anims2 import MathError, _num, _caps, PINK, GREEN, GOLD, BLUE

W, H = 1920, 1080
TEAL = "#2ec4b6"


def _pct(v):
    return f"{_num(v)}%"


def _op(op):
    m = re.fullmatch(r"\s*([÷:/×x*·])\s*(\d+(?:\.\d+)?)\s*", op)
    if not m:
        raise MathError(f"ptable: פעולה לא מוכרת '{op}' (צריך ÷6 או ×10)")
    k = float(m.group(2))
    if k == 0:
        raise MathError("ptable: אי אפשר לחלק או לכפול באפס")
    return (lambda v: v / k) if m.group(1) in "÷:/" else (lambda v: v * k)


# ------------------------------------------------------------------
# טבלת יחס: מכווצים ומותחים
# ------------------------------------------------------------------
def ptable(p):
    cols = [[float(a), float(b)] for a, b in p["cols"]]
    ops = p.get("ops", [])
    if len(cols) < 2 or len(ops) != len(cols) - 1:
        raise MathError("ptable: צריך לפחות 2 עמודות, ופעולה אחת בין כל שתי עמודות")
    r0 = cols[0][1] / cols[0][0]
    for i, (a, b) in enumerate(cols):
        if a <= 0 or b < 0 or not math.isclose(b / a, r0, rel_tol=1e-9):
            raise MathError(f"ptable: עמודה {i + 1} ({_num(a)}, {_num(b)}) לא שומרת על אותו יחס")
    for i, op in enumerate(ops):
        f = _op(op)
        if not (math.isclose(f(cols[i][0]), cols[i + 1][0]) and math.isclose(f(cols[i][1]), cols[i + 1][1])):
            raise MathError(f"ptable: {op} לא מעביר את עמודה {i + 1} לעמודה {i + 2}")
    rows = p.get("rows", ["אחוזים", "כמות"])
    pct_row = p.get("pct_row", True)
    ask = p.get("ask")
    n = len(cols); cw, ch, gap, lw = 250, 150, 130, 330
    tw = lw + n * cw + (n - 1) * gap
    x_right = (W + tw) / 2; y0 = p.get("top", 330)
    cx = [x_right - lw - i * (cw + gap) - cw / 2 for i in range(n)]
    ys = [y0, y0 + ch + 40]
    cells, svg = [], [f"<svg width='{W}' height='{H}' style='position:absolute;left:0;top:0;direction:ltr'>"
                      f"<defs><marker id='ah' markerWidth='12' markerHeight='12' refX='6' refY='6' orient='auto'>"
                      f"<path d='M0,0 L12,6 L0,12 z' fill='#ffd166'/></marker></defs>"]
    for r, lab in enumerate(rows):
        col = BLUE if r == 0 else PINK
        cells.append(f"<div style='position:absolute;left:{x_right - lw + 10}px;top:{ys[r]}px;width:{lw - 40}px;height:{ch}px;"
                     f"display:flex;align-items:center;justify-content:flex-start;font-size:56px;font-weight:800;color:{col};"
                     f"opacity:0' class='rl' id='rl{r}'>{heb(lab)}</div>")
    for i, (a, b) in enumerate(cols):
        for r, v in enumerate((a, b)):
            txt = _pct(v) if (r == 0 and pct_row) else _num(v)
            is_ask = ask and ask[0] == i and ask[1] == r
            col = BLUE if r == 0 else PINK
            cells.append(f"<div class='c' id='c{i}_{r}' style='left:{cx[i] - cw / 2}px;top:{ys[r]}px;border-color:{col}'>"
                         + (f"<span class='m q' id='q{i}'>?</span><span class='m v' id='v{i}' style='opacity:0'>{txt}</span>"
                            if is_ask else f"<span class='m'>{txt}</span>") + "</div>")
    for i, op in enumerate(ops):
        x1, x2 = cx[i] - cw / 2 + 10, cx[i + 1] + cw / 2 - 10
        for r, (yy, bend) in enumerate(((ys[0] - 8, -80), (ys[1] + ch + 8, 80))):
            svg.append(f"<path id='a{i}_{r}' d='M{x1},{yy} Q{(x1 + x2) / 2},{yy + bend} {x2},{yy}' fill='none' stroke='#ffd166' "
                       f"stroke-width='7' pathLength='1' stroke-dasharray='1' stroke-dashoffset='1' marker-end='url(#ah)'/>")
            ty = yy + bend * 0.75 + (-14 if r == 0 else 50)
            svg.append(f"<text id='t{i}_{r}' x='{(x1 + x2) / 2}' y='{ty}' fill='#ffd166' font-size='58' font-weight='800' "
                       f"font-family='A' text-anchor='middle' opacity='0' style='paint-order:stroke;stroke:#000;stroke-width:8'>"
                       f"{op.replace('*', '×').replace('/', '÷')}</text>")
    svg.append("</svg>")
    css = """.c{position:absolute;width:250px;height:150px;border:5px solid;border-radius:26px;background:rgba(8,10,16,.78);
display:flex;align-items:center;justify-content:center;font-size:84px;opacity:0}
.c .q{color:#ffd166}.c .v{position:absolute;color:#ffd166}"""
    capd, capjs = _caps(p, p.get("caps", []))
    A = [1.3 + i * 1.7 for i in range(len(ops))]
    R = (A[-1] + 0.9) if ops else 1.2
    data = dict(n=n, A=A, R=R, ask=ask)
    js = f"""<script>{COMMON_JS}{capjs}const D={json.dumps(data)};window.NATURAL=D.R+1.8;
window.EVENTS=[[0.3,'pop']].concat(D.A.map(a=>[a,'whoosh'])).concat(D.A.map(a=>[a+0.6,'pop'])).concat(D.ask?[[D.R,'ding']]:[]);
window.draw=function(t){{for(let r=0;r<2;r++)document.getElementById('rl'+r).style.opacity=clamp(t/0.4);
 for(let i=0;i<D.n;i++){{const s=i==0?0.3:D.A[i-1]+0.6;for(let r=0;r<2;r++){{const e=document.getElementById('c'+i+'_'+r);
  e.style.opacity=clamp((t-s)/0.3);e.style.transform=`scale(${{t<s?0.7:pop((t-s)/0.4)}})`}}}}
 D.A.forEach((a,i)=>{{for(let r=0;r<2;r++){{document.getElementById('a'+i+'_'+r).style.strokeDashoffset=1-ease((t-a)/0.6);
  document.getElementById('t'+i+'_'+r).setAttribute('opacity',clamp((t-a-0.2)/0.3))}}}});
 if(D.ask){{const i=D.ask[0],u=clamp((t-D.R)/0.35);document.getElementById('q'+i).style.opacity=1-u;
  const v=document.getElementById('v'+i);v.style.opacity=u;v.style.transform=`scale(${{t<D.R?0.6:pop((t-D.R)/0.45)}})`;
  const c=document.getElementById('c'+i+'_'+D.ask[1]);c.style.borderColor=u>0.5?'#ffd166':'';
  c.style.boxShadow=u>0?`0 0 ${{30+20*Math.sin(t*4)}}px #ffd166`:'none'}}
 caps(t)}};</script>"""
    title = f"<div class='title' style='z-index:9'>{heb(p.get('title', ''))}</div>"
    return head(css) + _bg(p, dim=0.32, blur=8) + title + "".join(svg) + "".join(cells) + capd + js + "</body></html>"


# ------------------------------------------------------------------
# פס 100%: עשרה תאים של 10%
# ------------------------------------------------------------------
def bar100(p):
    mode = p.get("mode", "whole")
    cells = int(p.get("cells", 10)); step = 100 / cells
    pct = float(p["pct"])
    if not 0 < pct <= 100 or not math.isclose(pct / step, round(pct / step)):
        raise MathError(f"bar100: {pct}% חייב להיות כפולה של {_num(step)}%")
    S = int(round(pct / step))
    whole, part = p.get("whole"), p.get("part")
    if whole is None and part is None:
        raise MathError("bar100: צריך לתת את השלם או את החלק")
    if whole is None:
        whole = float(part) * 100 / pct
    if part is None:
        part = float(whole) * pct / 100
    whole, part = float(whole), float(part)
    if not math.isclose(part, whole * pct / 100, rel_tol=1e-9):
        raise MathError(f"bar100: {pct}% מ־{_num(whole)} הם {_num(whole * pct / 100)}, לא {_num(part)}")
    per = whole / cells
    unit = p.get("unit", "")
    x0, x1, y, h = 260, 1660, p.get("top", 430), 150
    cw = (x1 - x0) / cells
    cl = PINK if mode != "percent" else TEAL
    divs = []
    for j in range(cells):
        x = x1 - (j + 1) * cw
        divs.append(f"<div class='cell' id='k{j}' style='left:{x}px;top:{y}px;width:{cw}px;height:{h}px'>"
                    f"<div class='pc m'>{_pct(step)}</div><div class='val m' id='v{j}'>{_num(per)}</div></div>")
    shaded_w = S * cw

    def brace(id_, xa, xb, yy, up, text, col):
        d = (f"M{xa},{yy + (14 if up else -14)} L{xa},{yy} L{xb},{yy} L{xb},{yy + (14 if up else -14)}")
        ty = yy - 26 if up else yy + 76
        return (f"<path id='{id_}' d='{d}' stroke='{col}' stroke-width='7' fill='none' opacity='0'/>",
                f"<div id='{id_}t' class='bt' style='left:{(xa + xb) / 2 - 400}px;top:{ty - 60}px;color:{col}'>{heb(text)}</div>")
    u = f" {unit}" if unit else ""
    if mode == "whole":
        b1 = brace("b1", x1 - shaded_w, x1, y - 24, True, f"[[{_pct(pct)} = {_num(part)}]]{u}", cl)
        b2 = brace("b2", x0, x1, y + h + 24, False, f"[[100% = {_num(whole)}]]{u}", GOLD)
    elif mode == "part":
        b1 = brace("b1", x0, x1, y - 24, True, f"[[100% = {_num(whole)}]]{u}", BLUE)
        b2 = brace("b2", x1 - shaded_w, x1, y + h + 24, False, f"[[{_pct(pct)} = {_num(part)}]]{u}", GOLD)
    elif mode == "percent":
        b1 = brace("b1", x0, x1, y - 24, True, f"[[100% = {_num(whole)}]]{u}", BLUE)
        b2 = brace("b2", x1 - shaded_w, x1, y + h + 24, False, f"[[{_num(part)} = {_pct(pct)}]]", GOLD)
    else:
        raise MathError(f"bar100: mode לא מוכר {mode}")
    svg = (f"<svg width='{W}' height='{H}' style='position:absolute;left:0;top:0;direction:ltr;z-index:4'>{b1[0]}{b2[0]}</svg>")
    css = f""".cell{{position:absolute;border:3px solid rgba(255,255,255,.55);background:rgba(8,10,16,.6);opacity:0;overflow:hidden}}
.cell .sh{{position:absolute;inset:0;background:{cl};opacity:0}}
.pc{{position:absolute;top:8px;width:100%;text-align:center;font-size:30px;color:#b9c3d6;z-index:2}}
.val{{position:absolute;top:52px;width:100%;text-align:center;font-size:70px;color:#fff;opacity:0;z-index:2;text-shadow:0 2px 8px #000}}
.bt{{position:absolute;width:800px;text-align:center;font-size:72px;font-weight:800;opacity:0;z-index:5;text-shadow:0 3px 12px #000}}"""
    # סדר הופעה לפי מצב
    T = dict(bar=0.3, shade=1.2, b1=2.4, vals=3.3, b2=5.4) if mode == "whole" else \
        dict(bar=0.3, b1=1.2, vals=2.0, shade=3.8, b2=5.2)
    first_vals = S if mode == "whole" else cells
    capd, capjs = _caps(p, p.get("caps", []))
    data = dict(C=cells, S=S, T=T, mode=mode, fv=first_vals)
    js = f"""<script>{COMMON_JS}{capjs}const D={json.dumps(data)};window.NATURAL=D.T.b2+1.8;
window.EVENTS=[[D.T.bar,'whoosh'],[D.T.b1,'pop'],[D.T.b2,'ding']].concat([...Array(D.S).keys()].map(j=>[D.T.shade+j*0.12,'tick']));
document.querySelectorAll('.cell').forEach(c=>{{const s=document.createElement('div');s.className='sh';c.prepend(s)}});
window.draw=function(t){{for(let j=0;j<D.C;j++){{const c=document.getElementById('k'+j);c.style.opacity=clamp((t-D.T.bar-j*0.04)/0.3);
  c.firstChild.style.opacity=j<D.S?0.55*clamp((t-D.T.shade-j*0.12)/0.25):0;
  let vs;if(D.mode=='whole')vs=j<D.S?D.T.vals+j*0.18:D.T.vals+D.S*0.18+0.5+(j-D.S)*0.12;else vs=D.T.vals+j*0.12;
  const v=document.getElementById('v'+j);v.style.opacity=clamp((t-vs)/0.25);v.style.transform=`scale(${{t<vs?0.5:pop((t-vs)/0.35)}})`;
  if(D.mode=='whole'&&j>=D.S)v.style.color='#ffd166'}}
 for(const [id,s] of [['b1',D.T.b1],['b2',D.T.b2]]){{document.getElementById(id).setAttribute('opacity',clamp((t-s)/0.3));
  const e=document.getElementById(id+'t');e.style.opacity=clamp((t-s)/0.3);e.style.transform=`scale(${{t<s?0.6:pop((t-s)/0.4)}})`}}
 caps(t)}};</script>"""
    title = f"<div class='title' style='z-index:9'>{heb(p.get('title', ''))}</div>"
    return head(css) + _bg(p, dim=0.32, blur=8) + title + svg + "".join(divs) + b1[1] + b2[1] + capd + js + "</body></html>"


# ------------------------------------------------------------------
# השוואת קבוצות בגדלים שונים
# ------------------------------------------------------------------
def pbars(p):
    bars = p["bars"]
    if not 1 <= len(bars) <= 3:
        raise MathError("pbars: 1–3 פסים")
    for b in bars:
        if not (0 <= b["part"] <= b["whole"]) or b["whole"] <= 0 or int(b["whole"]) != b["whole"]:
            raise MathError(f"pbars: {b['label']}: החלק חייב להיות בין 0 לשלם")
        pc = b["part"] * 100 / b["whole"]
        if "pct" in b and not math.isclose(pc, b["pct"]):
            raise MathError(f"pbars: {b['label']}: {b['part']} מתוך {b['whole']} הם {_num(pc)}%, לא {b['pct']}%")
        b["_pct"] = pc
    x0, x1, bh = 300, 1440, 96
    ys = [300 + i * 250 for i in range(len(bars))] if len(bars) > 1 else [420]
    cols = [TEAL, "#f4a261", "#b388ff"]
    out = []
    for i, b in enumerate(bars):
        n = int(b["whole"]); gw = (x1 - x0) / n
        cells = "".join(f"<div class='u' id='u{i}_{j}' style='left:{x1 - (j + 1) * gw + 2}px;width:{gw - 4}px;top:{ys[i]}px;height:{bh}px'></div>"
                        for j in range(n))
        out.append(f"<div class='nm' id='nm{i}' style='left:{x1 + 30}px;top:{ys[i] + 10}px;color:{cols[i]}'>{heb(b['label'])}</div>")
        out.append(cells)
        out.append(f"<div class='cnt' id='ct{i}' style='left:{x0}px;top:{ys[i] + bh + 8}px;width:{x1 - x0}px'>"
                   f"{heb(f'[[{_num(b['part'])}]] מתוך [[{_num(b['whole'])}]]' + (' ' + b.get('unit', '') if b.get('unit') else ''))}</div>")
        out.append(f"<div class='pp m' id='pp{i}' style='left:40px;top:{ys[i] - 8}px;color:{cols[i]}'>{_pct(round(b['_pct'], 1))}</div>")
        # קו גבול: איפה נגמר החלק — כדי לראות שהפסים שווים באורך (100%) ושונים בחלק
        bx = x1 - (x1 - x0) * b["_pct"] / 100
        out.append(f"<div class='edge' id='ed{i}' style='left:{bx - 3}px;top:{ys[i] - 26}px;height:{bh + 52}px;background:{cols[i]}'></div>")
    css = """.u{position:absolute;background:rgba(255,255,255,.16);border-radius:6px;opacity:0}
.nm{position:absolute;font-size:52px;font-weight:800;opacity:0;white-space:nowrap}
.cnt{position:absolute;text-align:center;font-size:46px;font-weight:800;color:#e9edf5;opacity:0}
.pp{position:absolute;width:230px;text-align:center;font-size:92px;opacity:0;text-shadow:0 3px 14px #000}
.edge{position:absolute;width:6px;border-radius:3px;opacity:0;box-shadow:0 0 18px currentColor}"""
    nb = len(bars)
    sh = [1.0 + i * 1.5 for i in range(nb)]
    tp = sh[-1] + 1.6
    best = max(range(nb), key=lambda i: bars[i]["_pct"]) if p.get("winner", True) and nb > 1 else -1
    data = dict(N=[int(b["whole"]) for b in bars], P=[int(b["part"]) for b in bars], C=cols[:nb], sh=sh, tp=tp, best=best,
                show_pct=p.get("show_pct", True))
    capd, capjs = _caps(p, p.get("caps", []))
    js = f"""<script>{COMMON_JS}{capjs}const D={json.dumps(data)};window.NATURAL=D.tp+(D.show_pct?D.N.length*0.6+1.8:1.0);
window.EVENTS=D.sh.map(s=>[s,'whoosh']).concat(D.show_pct?D.N.map((_,i)=>[D.tp+i*0.6,'pop']):[]).concat(D.best>=0&&D.show_pct?[[D.tp+D.N.length*0.6+0.2,'ding']]:[]);
window.draw=function(t){{D.N.forEach((n,i)=>{{document.getElementById('nm'+i).style.opacity=clamp((t-0.2-i*0.3)/0.3);
  for(let j=0;j<n;j++){{const e=document.getElementById('u'+i+'_'+j);e.style.opacity=clamp((t-0.2-i*0.3-j*0.008)/0.3);
   const f=clamp((t-D.sh[i]-j*(1.0/n))/0.15);e.style.background=j<D.P[i]&&f>0?D.C[i]:'rgba(255,255,255,.16)';e.style.opacity=j<D.P[i]&&f>0?1:e.style.opacity}}
  document.getElementById('ct'+i).style.opacity=clamp((t-D.sh[i]-1.0)/0.3);
  if(D.show_pct){{const s=D.tp+i*0.6,e=document.getElementById('pp'+i);e.style.opacity=clamp((t-s)/0.3);
   e.style.transform=`scale(${{t<s?0.5:pop((t-s)/0.4)}})`;document.getElementById('ed'+i).style.opacity=clamp((t-s)/0.3)}}}});
 if(D.best>=0&&D.show_pct){{const s=D.tp+D.N.length*0.6+0.2,e=document.getElementById('pp'+D.best);
  if(t>s)e.style.textShadow=`0 0 ${{24+16*Math.sin(t*4)}}px ${{D.C[D.best]}},0 3px 14px #000`}}
 caps(t)}};</script>"""
    title = f"<div class='title' style='z-index:9'>{heb(p.get('title', ''))}</div>"
    return head(css) + _bg(p, dim=0.3, blur=8) + title + "".join(out) + capd + js + "</body></html>"


NEW = dict(ptable=ptable, bar100=bar100, pbars=pbars)
anims.BUILDERS.update(NEW)


# ------------------------------------------------------------------
# טבלת פיצוח: השלם | איזה חלק | חלק מכמות  — הבסיס של כל הנושא
# ------------------------------------------------------------------
def _frv(n, d, cls=""):
    """שבר אנכי אמיתי (מונה מעל קו שבר)."""
    t = lambda v: heb(v) if isinstance(v, str) else _num(v)
    return (f"<span class='vf {cls}'><span class='vn'>{t(n)}</span><span class='vb'></span>"
            f"<span class='vd'>{t(d)}</span></span>")


def _part_html(r):
    if "pct" in r:
        return f"<span class='m'>{_pct(r['pct'])}</span>"
    n, d = r["frac"]
    return _frv(n, d)


def _calc_part(r):
    return f"<span class='m'>{_num(r['pct'] / 100)}</span>" if "pct" in r else _part_html(r)


def _crack_row(r):
    """בודק שורה ומחזיר: ערך השבר, מה חסר, ואת שורת החישוב (HTML)."""
    if "pct" in r:
        v = float(r["pct"]) / 100
    elif "frac" in r:
        n, d = r["frac"]
        if d <= 0 or n < 0:
            raise MathError(f"crack: שבר לא תקין {n}/{d}")
        v = n / d
    else:
        v = None
    whole, part, miss = r.get("whole"), r.get("part"), r["missing"]
    if miss == "frac":
        if whole in (None, 0) or part is None:
            raise MathError("crack: כדי למצוא 'איזה חלק' צריך שלם וחלק מכמות")
        if v is not None and not math.isclose(part / whole, v):
            raise MathError(f"crack: {_num(part)} מתוך {_num(whole)} הם {part / whole:g}, לא {v:g}")
        g = math.gcd(int(part), int(whole)) if float(part).is_integer() and float(whole).is_integer() else 1
        calc = _frv(part, whole, "pk")
        if g > 1:
            calc += f"<span class='m op eqr'><small>÷{g}</small>=</span>" + _frv(int(part) // g, int(whole) // g, "gd")
        if "pct" in r:
            calc += f"<span class='m op'>=</span><span class='m gd'>{_pct(r['pct'])}</span>"
        rule = "איזה חלק? ← שבר: חלק מכמות חלקי השלם"
    elif miss == "part":
        if whole is None or v is None:
            raise MathError("crack: כדי למצוא חלק מכמות צריך שלם ושבר")
        want = whole * v
        if part is not None and not math.isclose(part, want):
            raise MathError(f"crack: {v:g} מ־{_num(whole)} הם {want:g}, לא {_num(part)}")
        part = want
        calc = f"<span class='m'>{_num(whole)}</span><span class='m op'>·</span>{_calc_part(r)}<span class='m op'>=</span><span class='m gd'>{_num(part)}</span>"
        rule = "חסר חלק מכמות ← כופלים ×"
    elif miss == "whole":
        if part is None or not v:
            raise MathError("crack: כדי למצוא את השלם צריך חלק מכמות ושבר")
        want = part / v
        if whole is not None and not math.isclose(whole, want):
            raise MathError(f"crack: {_num(part)} : {v:g} = {want:g}, לא {_num(whole)}")
        whole = want
        calc = f"<span class='m'>{_num(part)}</span><span class='m op'>:</span>{_calc_part(r)}<span class='m op'>=</span><span class='m gd'>{_num(whole)}</span>"
        rule = "חסר השלם ← מחלקים ÷"
    else:
        raise MathError(f"crack: missing לא מוכר {miss}")
    return dict(whole=whole, part=part, calc=calc, rule=rule)


def crack(p):
    rows = p["rows"] if "rows" in p else [p]
    solved = [_crack_row(r) for r in rows]
    single = len(rows) == 1
    unit = p.get("unit", "")
    head_cells = ["השלם", "איזה חלק?", "חלק מכמות", "איזו פעולה?"]
    hcol = [BLUE, GOLD, PINK, "#b9c3d6"]
    cw = 380 if single else 330
    tw = cw * len(head_cells)
    x0 = (W - tw) / 2
    top = p.get("top", 150 if single else 200)
    rh = 170 if single else 150
    cells = []
    for c, txt in enumerate(head_cells):
        x = x0 + tw - (c + 1) * cw
        sub = {0: "המכנה", 2: "המונה"}.get(c, "השבר" if c == 1 else "")
        cells.append(f"<div class='hd' id='h{c}' style='left:{x}px;top:{top}px;width:{cw - 12}px;color:{hcol[c]};border-color:{hcol[c]}'>"
                     f"{heb(txt)}<small>{heb(sub)}</small></div>")
    for i, (r, s) in enumerate(zip(rows, solved)):
        y = top + 112 + i * (rh + 14)
        vals = [f"<span class='m'>{_num(s['whole'])}</span>", _part_html(r) if r["missing"] != "frac" else
                (_frv(int(s['part']) // math.gcd(int(s['part']), int(s['whole'])), int(s['whole']) // math.gcd(int(s['part']), int(s['whole'])))
                 if "frac" in r or "pct" not in r else f"<span class='m'>{_pct(r['pct'])}</span>"),
                f"<span class='m'>{_num(s['part'])}</span>"]
        miss_col = {"whole": 0, "frac": 1, "part": 2}[r["missing"]]
        for c in range(3):
            x = x0 + tw - (c + 1) * cw
            inner = (f"<span class='qq' id='q{i}'>?</span><span class='ans' id='a{i}'>{vals[c]}</span>" if c == miss_col else vals[c])
            cells.append(f"<div class='cl{' miss' if c == miss_col else ''}' id='c{i}_{c}' style='left:{x}px;top:{y}px;width:{cw - 12}px;height:{rh}px;"
                         f"border-color:{hcol[c]}'>{inner}</div>")
        x = x0 + tw - 4 * cw
        op = {"whole": "÷ מחלקים", "part": "× כופלים", "frac": "כותבים שבר"}[r["missing"]]
        cells.append(f"<div class='cl op4' id='c{i}_3' style='left:{x}px;top:{y}px;width:{cw - 12}px;height:{rh}px'>"
                     f"<span class='qq' id='oq{i}'>?</span><span class='ans' id='oa{i}' style='position:absolute;opacity:0'>{heb(op)}</span></div>")
    extra = ""
    if single:
        s = solved[0]
        extra = (f"<div class='guide' id='guide'>{_frv('חלק מכמות', 'השלם', 'wd')}<span class='m op'>=</span>"
                 f"<span class='gw'>{heb('איזה חלק')}</span></div>"
                 f"<div class='rule' id='rule'>{heb(s['rule'])}</div><div class='calc' id='calc'>{s['calc']}</div>")
    css = f""".hd{{position:absolute;height:100px;border-bottom:6px solid;text-align:center;font-size:52px;font-weight:800;opacity:0;
 display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.05}}
.hd small{{font-size:30px;color:#b9c3d6;font-weight:400}}
.cl{{position:absolute;border:4px solid;border-radius:24px;background:rgba(8,10,16,.8);display:flex;align-items:center;justify-content:center;
 font-size:{90 if single else 72}px;opacity:0}}
.cl.miss .ans{{position:absolute;opacity:0;color:#ffd166}}.qq{{color:#ffd166;font-weight:800}}
.op4{{border-color:rgba(255,255,255,.4)!important;font-size:52px;font-weight:800;color:#ffd166}}
.vf{{display:inline-flex;flex-direction:column;align-items:center;line-height:1;vertical-align:middle;margin:0 10px;direction:ltr}}
.vf .vb{{display:block;width:100%;min-width:1.1em;height:.09em;background:currentColor;border-radius:4px;margin:.08em 0}}
.vf .vn,.vf .vd{{font-weight:800;padding:0 .12em}}
.guide{{position:absolute;top:{top + 300}px;width:100%;text-align:center;font-size:52px;opacity:0;direction:rtl}}
.guide .vf .vn{{color:{PINK}}}.guide .vf .vd{{color:{BLUE}}}.gw{{color:{GOLD};font-weight:800}}
.rule{{position:absolute;top:{top + 450}px;width:100%;text-align:center;font-size:58px;font-weight:800;color:#ffd166;opacity:0}}
.calc{{position:absolute;top:{top + 525}px;width:100%;display:flex;justify-content:center;align-items:center;font-size:84px;opacity:0;direction:ltr}}
.cl .vf{{font-size:.6em}}
.calc .op{{margin:0 22px}}.calc .gd,.calc .vf.gd{{color:#ffd166}}.calc .red{{font-size:50px;color:#b388ff;margin-right:26px}}
.guide .op{{margin:0 18px}}
.eqr{{display:inline-flex;flex-direction:column;align-items:center;line-height:1}}.eqr small{{font-size:44px;color:#b388ff}}"""
    data = dict(n=len(rows), single=single, miss=[{"whole": 0, "frac": 1, "part": 2}[r["missing"]] for r in rows])
    capd, capjs = _caps(p, p.get("caps", []))
    js = f"""<script>{COMMON_JS}{capjs}const D={json.dumps(data)};
const TR=D.single?0.9:0.9, TG=1.7, TRU=2.6, TC=3.4, TA=D.single?4.6:2.0;
window.NATURAL=D.single?TA+2.0:0.9+D.n*1.5+2.2;
window.EVENTS=D.single?[[0.3,'pop'],[TR,'pop'],[TRU,'whoosh'],[TA,'ding']]:[[0.3,'pop']].concat([...Array(D.n).keys()].map(i=>[0.9+i*1.5,'pop'])).concat([...Array(D.n).keys()].map(i=>[0.9+i*1.5+0.8,'ding']));
window.draw=function(t){{document.querySelectorAll('.hd').forEach((e,c)=>e.style.opacity=clamp((t-0.2-c*0.12)/0.3));
 for(let i=0;i<D.n;i++){{const s=D.single?TR:0.9+i*1.5;for(let c=0;c<4;c++){{const e=document.getElementById('c'+i+'_'+c);
   e.style.opacity=clamp((t-s-c*0.1)/0.3);e.style.transform=`scale(${{t<s?0.7:pop((t-s-c*0.1)/0.4)}})`}}
  const o=D.single?TRU:s+0.5,uo=clamp((t-o)/0.3);document.getElementById('oq'+i).style.opacity=(1-uo)*(0.6+0.4*Math.sin(t*6));
  const oa=document.getElementById('oa'+i);oa.style.opacity=uo;oa.style.transform=`scale(${{t<o?0.6:pop((t-o)/0.4)}})`;
  const a=D.single?TA:s+1.0,u=clamp((t-a)/0.35),m=document.getElementById('c'+i+'_'+D.miss[i]);
  document.getElementById('q'+i).style.opacity=(1-u)*(0.6+0.4*Math.sin(t*6));const an=document.getElementById('a'+i);an.style.opacity=u;
  an.style.transform=`scale(${{t<a?0.6:pop((t-a)/0.45)}})`;m.style.boxShadow=u>0?`0 0 ${{26+16*Math.sin(t*4)}}px #ffd166`:'none';if(u>0.5)m.style.borderColor='#ffd166'}}
 if(D.single){{document.getElementById('guide').style.opacity=clamp((t-TG)/0.4);
  const r=document.getElementById('rule');r.style.opacity=clamp((t-TRU)/0.3);r.style.transform=`scale(${{t<TRU?0.7:pop((t-TRU)/0.4)}})`;
  document.getElementById('calc').style.opacity=clamp((t-TC)/0.4)}}
 caps(t)}};</script>"""
    title = f"<div class='title' style='z-index:9;top:60px'>{heb(p.get('title', ''))}</div>"
    return head(css) + _bg(p, dim=0.3, blur=9) + title + "".join(cells) + extra + capd + js + "</body></html>"


anims.BUILDERS["crack"] = crack
