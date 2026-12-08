"""אנימציות מתמטיקה דטרמיניסטיות: כל עמוד מגדיר draw(t) ומחזיר NATURAL (אורך טבעי בשניות).
המנוע מצלם פריים-פריים, כך שהתוצאה חלקה ומדויקת בכל מחשב."""
import json, html
from pathlib import Path

FONTS = Path(__file__).parent / "fonts"

def head(extra_css=""):
    ff = "".join(f"@font-face{{font-family:A;src:url('file://{FONTS}/assistant-{a}-{w}-normal.woff2');font-weight:{w}}}"
                 for a in ("hebrew", "latin") for w in (400, 800))
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>{ff}
*{{margin:0;box-sizing:border-box}}
html,body{{width:1920px;height:1080px;overflow:hidden}}
body{{font-family:A,sans-serif;direction:rtl;background:radial-gradient(circle at 50% 35%,#1b2233,#07090d);color:#f5f1e8}}
.m{{direction:ltr;unicode-bidi:isolate;display:inline-block;font-weight:800}}
.fr{{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;font-size:.8em;line-height:1.05;margin:0 .12em}}
.fr .nu{{padding:0 .15em .04em;border-bottom:.08em solid currentColor}}
.fr .de{{padding:.04em .15em 0}}
.title{{position:absolute;top:70px;width:100%;text-align:center;font-size:64px;font-weight:800}}
{extra_css}</style></head><body>"""

import re as _re
_FR = _re.compile(r"(?<![\d.])(\d+(?:\.\d+)?)/(\d+(?:\.\d+)?)(?![\d.])")

def math_span(m):
    """תוכן [[ ]]: שבר a/b נכתב תמיד כשבר אמיתי – מונה מעל קו השבר, מכנה מתחתיו."""
    m = _FR.sub(r'<span class="fr"><span class="nu">\1</span><span class="de">\2</span></span>', m)
    return '<span class="m">' + m + '</span>'

def heb(text):
    """טקסט עברי; ביטויים בין [[ ]] נכתבים משמאל לימין, ושברים a/b נכתבים כשבר אמיתי."""
    t = html.escape(text or "").replace("\n", "<br>")
    return _re.sub(r"\[\[(.*?)\]\]", lambda x: math_span(x.group(1)), t, flags=_re.S)

COMMON_JS = """
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const ease=x=>{x=clamp(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
const pop=x=>{x=clamp(x);const c=1.70158;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const fmt=v=>(v<0?'\\u2212'+Math.abs(v):''+v);
const sgn=v=>(v<0?'\\u2212'+Math.abs(v):'+'+v);
"""

# ---------- ציר מספרים: כדור שקופץ ----------
def numberline(p):
    start, steps = p["start"], p.get("steps", [])
    unit = p.get("unit", "")
    pos = [start]
    for s in steps: pos.append(pos[-1] + s)
    lo, hi = min(pos + [0]), max(pos + [0])
    span = max(hi - lo, 1)
    step = next(s for s in [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000] if span / s <= 12)
    a = (lo // step) * step - step; b = -((-hi) // step) * step + step
    expr = p.get("expr") or (" ".join([("−" + str(abs(start)) if start < 0 else str(start))] +
                             [("+ " + str(s)) if s >= 0 else ("− " + str(abs(s))) for s in steps]) +
                             " = " + ("−" + str(abs(pos[-1])) if pos[-1] < 0 else str(pos[-1])))
    data = dict(a=a, b=b, step=step, pos=pos, steps=steps, unit=unit, expr=expr)
    return head() + f"""<div class="title">{heb(p.get('title',''))}</div>
<svg id="s" width="1920" height="1080" style="position:absolute;left:0;top:0;direction:ltr"></svg>
<div id="res" class="m" style="position:absolute;bottom:110px;width:100%;text-align:center;font-size:130px;color:#ffd166;opacity:0">{html.escape(expr)}</div>
<script>{COMMON_JS}
const D={json.dumps(data)};const Y=600,X0=150,X1=1770;
const x=v=>X0+(v-D.a)/(D.b-D.a)*(X1-X0);
const S=document.getElementById('s');const NS='http://www.w3.org/2000/svg';
function el(n,a,p=S){{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);p.appendChild(e);return e}}
// רקע שלילי/חיובי
el('rect',{{x:X0,y:Y-6,width:x(0)-X0,height:12,fill:'#e63946',opacity:.35,id:'neg'}});
el('rect',{{x:x(0),y:Y-6,width:X1-x(0),height:12,fill:'#2a9d8f',opacity:.35,id:'posr'}});
const axis=el('line',{{x1:X0-40,y1:Y,x2:X1+40,y2:Y,stroke:'#f5f1e8','stroke-width':6,'stroke-linecap':'round'}});
const L=X1-X0+80;axis.setAttribute('stroke-dasharray',L);
const ticks=[];for(let v=D.a;v<=D.b+1e-9;v+=D.step){{const g=el('g',{{opacity:0}});
 el('line',{{x1:x(v),y1:Y-(v==0?34:20),x2:x(v),y2:Y+(v==0?34:20),stroke:v==0?'#ffd166':'#f5f1e8','stroke-width':v==0?7:4}},g);
 const t=el('text',{{x:x(v),y:Y+85,'text-anchor':'middle','font-size':v==0?64:54,'font-weight':800,fill:v<0?'#ff8a8a':(v>0?'#8fe3d6':'#ffd166'),'font-family':'A'}},g);t.textContent=fmt(v);ticks.push(g)}}
const trails=[],labels=[];
D.steps.forEach((s,k)=>{{const x0=x(D.pos[k]),x1=x(D.pos[k+1]),h=Math.min(330,Math.max(120,Math.abs(x1-x0)*.45));
 const d=`M ${{x0}} ${{Y-30}} Q ${{(x0+x1)/2}} ${{Y-30-2*h}} ${{x1}} ${{Y-30}}`;
 const tr=el('path',{{d,fill:'none',stroke:s>=0?'#2a9d8f':'#e63946','stroke-width':8,'stroke-dasharray':'2000','stroke-dashoffset':2000,'stroke-linecap':'round'}});
 tr.setAttribute('pathLength',2000);trails.push({{tr,x0,x1,h}});
 const lb=el('text',{{x:(x0+x1)/2,y:Y-50-h,'text-anchor':'middle','font-size':88,'font-weight':800,fill:s>=0?'#8fe3d6':'#ff8a8a',opacity:0,'font-family':'A'}});lb.textContent=sgn(s)+(D.unit?' '+D.unit:'');labels.push(lb)}});
const ball=el('circle',{{cx:x(D.pos[0]),cy:Y-30,r:0,fill:'#ffd166',stroke:'#fff','stroke-width':5}});
const bl=el('text',{{x:x(D.pos[0]),y:Y-110,'text-anchor':'middle','font-size':78,'font-weight':800,fill:'#ffd166',opacity:0,'font-family':'A'}});bl.textContent=fmt(D.pos[0]);
const T0=2.0,STEP=1.9,NAT=T0+D.steps.length*STEP+2.4;
window.NATURAL=NAT;window.EVENTS=[[1.3,'pop']].concat(D.steps.map((s,k)=>[T0+k*STEP+1.15,'pop'])).concat([[NAT-2.2,'ding']]);
window.draw=function(t){{
 axis.setAttribute('stroke-dashoffset',L*(1-ease(t/0.9)));
 ticks.forEach((g,i)=>g.setAttribute('opacity',clamp((t-0.7-i*0.04)/0.3)));
 ball.setAttribute('r',22*pop((t-1.3)/0.4));
 let cx=x(D.pos[0]),cy=Y-30;
 D.steps.forEach((s,k)=>{{const t0=T0+k*STEP,u=ease((t-t0)/1.15),P=trails[k];
  P.tr.setAttribute('stroke-dashoffset',2000*(1-u));labels[k].setAttribute('opacity',clamp((t-t0+0.2)/0.4));
  if(t>=t0){{const xx=P.x0+(P.x1-P.x0)*u;const yy=(Y-30)-4*P.h*u*(1-u);cx=xx;cy=yy}}}});
 ball.setAttribute('cx',cx);ball.setAttribute('cy',cy);
 const k=D.steps.filter((s,i)=>t>=T0+i*STEP+1.15).length;
 bl.textContent=fmt(D.pos[k]);bl.setAttribute('x',cx);bl.setAttribute('y',cy-80);bl.setAttribute('opacity',clamp((t-1.5)/0.3));
 document.getElementById('res').style.opacity=clamp((t-(NAT-2.2))/0.5);
 document.getElementById('res').style.transform=`scale(${{0.8+0.2*pop((t-(NAT-2.2))/0.5)}})`;
}};</script></body></html>"""

# ---------- תרגיל שנכתב שורה אחר שורה + "מה עשינו?" ----------
def equation(p):
    rows = "".join(
        f"<div class='row' id='r{i}'><div class='note'>{heb(l.get('note',''))}</div>"
        f"<div class='mw'><div class='m eq' id='e{i}'>{html.escape(l['m'])}</div></div></div>"
        for i, l in enumerate(p["lines"]))
    css = """.wrap{position:absolute;top:240px;left:50%;transform:translateX(-50%);width:1500px}
.row{display:flex;align-items:center;gap:50px;height:170px}
.note{width:560px;font-size:54px;color:#b9c3d6;opacity:0;text-align:right}
.mw{flex:1;text-align:left;direction:ltr}.eq{font-size:120px;clip-path:inset(0 100% 0 0);padding:0 24px;border-radius:24px}"""
    n = len(p["lines"])
    return head(css) + _bg(p) + f"""<div class="title">{heb(p.get('title',''))}</div><div class="wrap">{rows}</div>
<script>{COMMON_JS}
document.querySelectorAll('.eq').forEach(e=>{{let f=120;e.style.whiteSpace='nowrap';while(e.scrollWidth>e.parentElement.clientWidth&&f>56){{f-=4;e.style.fontSize=f+'px'}}}});const N={n},T=1.7;window.NATURAL=0.6+N*T+1.6;
window.EVENTS=[...Array(N).keys()].map(i=>[0.6+i*T,'pop']).concat([[0.6+N*T,'ding']]);
window.draw=function(t){{for(let i=0;i<N;i++){{const t0=0.6+i*T,e=document.getElementById('e'+i);
 e.style.clipPath=`inset(0 ${{100*(1-ease((t-t0)/0.8))}}% 0 0)`;
 document.querySelector('#r'+i+' .note').style.opacity=clamp((t-t0-0.5)/0.4);
 const last=i==N-1,g=clamp((t-(0.6+N*T))/0.4);
 if(last){{e.style.color=`rgb(${{245+10*g}},${{241-32*g}},${{232-130*g}})`;e.style.boxShadow=`0 0 ${{60*g}}px rgba(255,209,102,${{.55*g}})`;
  e.style.border=`4px solid rgba(255,209,102,${{g}})`}}
 else e.style.opacity=t>0.6+N*T?0.55:1;}}}};</script></body></html>"""

# ---------- פתיחת סוגריים: כופל בצבע + קשתות לכל איבר ----------
def distribute(p):
    mult, terms = p["mult"], p["terms"]
    import re as _re
    def term(i, t):
        m = _re.match(r"^\s*([+\-−]\s*)?(.*)$", t)
        sign = f"<span class='op'>{html.escape(m.group(1).strip())}</span>" if m.group(1) else ""
        return sign + f"<span class='t' id='t{i}'>{html.escape(m.group(2))}</span>"
    inner = "".join(term(i, t) for i, t in enumerate(terms))
    steps = "".join(f"<div class='m st' id='s{i}'>{html.escape(s)}</div>" for i, s in enumerate(p.get("steps", [])))
    css = """.top{position:absolute;top:360px;width:100%;text-align:center;direction:ltr;font-size:150px;font-weight:800}
.mul{color:#ff9f1c}.t{margin:0 14px;display:inline-block}.op{margin:0 6px}
.steps{position:absolute;top:640px;width:100%;text-align:center}.st{font-size:100px;display:block;opacity:0;margin:10px auto}"""
    return head(css) + f"""<div class="title">{heb(p.get('title',''))}</div>
<div class="top m" id="top"><span class="mul" id="mul">{html.escape(mult)}</span>({inner})</div>
<div class="steps">{steps}</div>
<svg id="s" width="1920" height="1080" style="position:absolute;left:0;top:0"></svg>
<script>{COMMON_JS}
const n={len(terms)},ns={len(p.get('steps', []))};const S=document.getElementById('s');
const r=e=>e.getBoundingClientRect();const M=r(document.getElementById('mul'));
const arcs=[];for(let i=0;i<n;i++){{const T=r(document.getElementById('t'+i));
 const x0=M.left+M.width/2,x1=T.left+T.width/2,y=M.top+10,h=90+i*45;
 const p=document.createElementNS('http://www.w3.org/2000/svg','path');
 p.setAttribute('d',`M ${{x0}} ${{y}} C ${{x0}} ${{y-h}}, ${{x1}} ${{y-h}}, ${{x1}} ${{y}}`);
 p.setAttribute('fill','none');p.setAttribute('stroke','#ff9f1c');p.setAttribute('stroke-width',8);
 p.setAttribute('pathLength',1000);p.setAttribute('stroke-dasharray',1000);p.setAttribute('stroke-linecap','round');S.appendChild(p);arcs.push(p)}}
const A0=1.0,AS=1.3,S0=A0+n*AS+0.4,SS=1.5;window.NATURAL=S0+ns*SS+1.4;
window.EVENTS=[...Array(n).keys()].map(i=>[A0+i*AS+0.8,'pop']).concat([...Array(ns).keys()].map(i=>[S0+i*SS,ns-1==i?'ding':'pop']));
window.draw=function(t){{document.getElementById('top').style.opacity=clamp(t/0.5);
 arcs.forEach((p,i)=>{{const u=ease((t-A0-i*AS)/0.8);p.setAttribute('stroke-dashoffset',1000*(1-u));
  document.getElementById('t'+i).style.color=u>=1?'#ff9f1c':'#f5f1e8'}});
 for(let i=0;i<ns;i++){{const e=document.getElementById('s'+i),u=clamp((t-S0-i*SS)/0.5);e.style.opacity=u;
  e.style.transform=`translateY(${{30*(1-ease(u))}}px)`;if(i==ns-1)e.style.color=u>=1?'#ffd166':'#f5f1e8'}}}};</script></body></html>"""

# ---------- עצרו וחשבו: שעון ספירה לאחור ----------
def think(p):
    secs = int(p.get("seconds", 10))
    css = """.q{position:absolute;top:150px;left:140px;right:140px;text-align:center;font-size:76px;font-weight:800;line-height:1.3}
.h{position:absolute;top:50px;width:100%;text-align:center;font-size:58px;font-weight:800;color:#ffd166;letter-spacing:2px}
.num{position:absolute;top:560px;left:660px;right:660px;text-align:center;font-size:170px;font-weight:800;direction:ltr}"""
    return head(css) + _bg(p) + f"""<div class="h">✋ עצרו! מה אתם חושבים?</div><div class="q">{heb(p.get('question',''))}</div>
<svg width="1920" height="1080" style="position:absolute;left:0;top:0">
<circle cx="960" cy="680" r="190" fill="none" stroke="#2b3245" stroke-width="26"/>
<circle id="ring" cx="960" cy="680" r="190" fill="none" stroke="#2a9d8f" stroke-width="26" stroke-linecap="round"
 transform="rotate(-90 960 680)" pathLength="1000" stroke-dasharray="1000"/></svg>
<div class="num" id="num"></div>
<script>{COMMON_JS}const N={secs};window.NATURAL=N+1.2;
window.EVENTS=[...Array(N).keys()].map(i=>[0.5+i,'tick']).concat([[N+0.5,'ding']]);
window.draw=function(t){{const left=clamp(N-(t-0.5),0,N);
 document.getElementById('ring').setAttribute('stroke-dashoffset',1000*(1-left/N));
 document.getElementById('ring').setAttribute('stroke',left>3?'#2a9d8f':(left>0?'#f4a261':'#e63946'));
 const nm=document.getElementById('num');nm.textContent=left>0?Math.ceil(left):'?';
 nm.style.transform=`scale(${{left>0?1+0.12*(1-((t-0.5)%1)):1+0.1*Math.sin(t*6)}})`;
 document.querySelector('.q').style.opacity=clamp(t/0.5)}};</script></body></html>"""

# ---------- עצירת זמן: הקפאה, שחור-לבן, עיגול אדום ----------
def freeze(p, frame_png):
    cx, cy, r = p.get("circle", [50, 50, 14])
    css = f"""body{{background:#000}}#img{{position:absolute;inset:0;width:1920px;height:1080px;object-fit:cover}}
#fl{{position:absolute;inset:0;background:#fff;opacity:0}}
.tx{{position:absolute;top:70px;right:110px;font-size:96px;font-weight:800;background:#e63946;color:#fff;padding:10px 46px;border-radius:20px;transform-origin:right center}}"""
    return head(css) + f"""<img id="img" src="file://{frame_png}"><div id="fl"></div>
<svg width="1920" height="1080" style="position:absolute;left:0;top:0">
<ellipse id="c" cx="{cx*19.2}" cy="{cy*10.8}" rx="{r*19.2}" ry="{r*19.2*0.8}" fill="none" stroke="#e63946" stroke-width="12"
 pathLength="1000" stroke-dasharray="1000" stroke-dashoffset="1000" transform="rotate(-8 {cx*19.2} {cy*10.8})" stroke-linecap="round"/></svg>
<div class="tx" id="tx">{heb(p.get('text','רגע...'))}</div>
<script>{COMMON_JS}window.NATURAL=3.2;window.EVENTS=[[0,'freeze'],[1.4,'pop']];
window.draw=function(t){{const g=clamp(t/0.5);
 document.getElementById('img').style.filter=`grayscale(${{g}}) contrast(${{1+0.15*g}}) brightness(${{1-0.15*g}})`;
 document.getElementById('img').style.transform=`scale(${{1+0.05*ease(t/3)}})`;
 document.getElementById('fl').style.opacity=0.7*clamp(1-t/0.25);
 document.getElementById('c').setAttribute('stroke-dashoffset',1000*(1-ease((t-0.6)/0.7)));
 const u=(t-1.4)/0.35;document.getElementById('tx').style.transform=`scale(${{t<1.4?0:pop(u)}})`}};</script></body></html>"""

# ---------- כתוביות קריוקי (שקופות) ----------
def karaoke_state(words, active):
    spans = "".join(f"<span style='color:{'#ffd166' if i == active else '#fff'}'>{w}</span> "
                    for i, w in enumerate(words))
    spans = _re.sub(r"\[\[(.*?)\]\]", lambda x: math_span(x.group(1)), spans, flags=_re.S)
    return head().replace("background:radial-gradient(circle at 50% 35%,#1b2233,#07090d)", "background:transparent") + \
        f"""<div style="position:absolute;bottom:60px;width:100%;text-align:center">
<span style="display:inline-block;font-size:58px;font-weight:800;background:rgba(8,10,16,.72);border:2px solid rgba(255,209,102,.55);box-shadow:0 0 30px rgba(255,209,102,.25);padding:14px 46px;border-radius:22px;max-width:1700px">{spans}</span></div></body></html>"""

BUILDERS = dict(numberline=numberline, equation=equation, distribute=distribute, think=think)

# ---------- ריבועים על רשת: פיתגורס (a² ורוד, b² ירוק, c² כחול) ----------
def grid_squares(p):
    a, b = p.get("a", 5), p.get("b", 12)
    c2 = a*a + b*b; c = round(c2 ** 0.5)
    S = p.get("cell", 24)
    ax, ay = 140, 900 - a*S          # ריבוע ורוד
    bx, by = 330, 900 - b*S          # ריבוע ירוק
    cx, cy = 1180, 900 - c*S         # ריבוע כחול (יעד)
    tx, ty = 820, 140                # משולש בקנה מידה
    css = """.cell{position:absolute;border-radius:3px}
.lab{position:absolute;font-size:46px;font-weight:800;text-align:center;width:420px;direction:ltr}
#cnt{position:absolute;top:170px;left:1180px;width:%dpx;text-align:center;font-size:44px;font-weight:800;direction:rtl}
#eq{position:absolute;top:955px;width:100%%;text-align:center;font-size:64px;font-weight:800;direction:ltr}
.bx{display:inline-block;padding:2px 22px;border-radius:14px;margin:0 8px}""" % (c*S)
    cells = []
    for k in range(a*a):
        cells.append(dict(x0=ax + (k % a)*S, y0=ay + (k//a)*S, col="#ff4d8d"))
    for k in range(b*b):
        cells.append(dict(x0=bx + (k % b)*S, y0=by + (k//b)*S, col="#2ec27e"))
    for i, d in enumerate(cells):
        d["x1"] = cx + (i % c)*S; d["y1"] = cy + (i//c)*S
    grid = "".join(f"<div style='position:absolute;left:{cx+(i%c)*S}px;top:{cy+(i//c)*S}px;width:{S-2}px;height:{S-2}px;border:1px solid #2f6fd6;opacity:.55;border-radius:3px'></div>" for i in range(c*c))
    divs = "".join(f"<div class='cell' id='c{i}' style='width:{S-2}px;height:{S-2}px;background:{d['col']}'></div>" for i, d in enumerate(cells))
    tri = (f"<svg width='1920' height='1080' style='position:absolute;left:0;top:0' id='tri'>"
           f"<line x1='{tx}' y1='{ty}' x2='{tx}' y2='{ty+b*S}' stroke='#2ec27e' stroke-width='10'/>"
           f"<line x1='{tx}' y1='{ty+b*S}' x2='{tx+a*S}' y2='{ty+b*S}' stroke='#ff4d8d' stroke-width='10'/>"
           f"<line x1='{tx+a*S}' y1='{ty+b*S}' x2='{tx}' y2='{ty}' stroke='#4ea3ff' stroke-width='10'/>"
           f"<rect x='{tx}' y='{ty+b*S-26}' width='26' height='26' fill='none' stroke='#fff' stroke-width='4'/>"
           f"<text x='{tx-60}' y='{ty+b*S/2+16}' fill='#2ec27e' font-size='48' font-weight='800' font-family='A'>{b}</text>"
           f"<text x='{tx+a*S/2-16}' y='{ty+b*S+56}' fill='#ff4d8d' font-size='48' font-weight='800' font-family='A'>{a}</text>"
           f"<text id='hyp' x='{tx+a*S+30}' y='{ty+b*S/2}' fill='#4ea3ff' font-size='56' font-weight='800' font-family='A'>?</text></svg>")
    labs = (f"<div class='lab' style='left:{ax+a*S/2-210}px;top:{ay-70}px;color:#ff4d8d'>{a}² = {a*a}</div>"
            f"<div class='lab' style='left:{bx+b*S/2-210}px;top:{by-70}px;color:#2ec27e'>{b}² = {b*b}</div>")
    title = f"<div class='title'>{heb(p.get('title', 'הסוד של המשולש ישר־הזווית'))}</div>"
    data = json.dumps(cells)
    na = a*a
    js = f"""<script>{COMMON_JS}const C={data},NA={na},NB={b*b},A={a},B={b},CC={c},CT={c2};
const P0=4.0,PD=0.07,G0=P0+NA*PD+0.6,GR=0.33,END=G0+B*GR+0.8;window.NATURAL=END+5.8;
window.EVENTS=[[1.6,'pop'],[2.6,'pop'],[P0,'whoosh'],[G0,'whoosh'],[END,'ding'],[END+1.2,'pop'],[END+2.6,'pop'],[END+4.0,'riser']];
function st(i){{if(i<NA)return P0+i*PD;const m=i-NA;return G0+Math.floor(m/B)*GR+(m%B)*0.018}}
window.draw=function(t){{let cov=0;
 document.getElementById('tri').style.opacity=clamp(t/0.8);
 document.querySelectorAll('.lab').forEach((e,k)=>e.style.opacity=clamp((t-1.4-k)/0.5));
 for(let i=0;i<C.length;i++){{const d=C[i],e=document.getElementById('c'+i);const appear=i<NA?1.5:2.5;
  const u=ease((t-st(i))/0.55);if(t>=st(i)+0.55)cov++;
  e.style.opacity=clamp((t-appear)/0.5);
  e.style.left=(d.x0+(d.x1-d.x0)*u)+'px';e.style.top=(d.y0+(d.y1-d.y0)*u-120*Math.sin(Math.PI*u))+'px';
  e.style.boxShadow=t>END?`0 0 ${{14+10*Math.sin(t*5)}}px #4ea3ff`:'none'}}
 const cn=document.getElementById('cnt');cn.style.opacity=clamp((t-P0+0.3)/0.4);
 cn.innerHTML='כוסה <span class="m" style="color:#4ea3ff">'+cov+' / '+CT+'</span>'+(cov==CT?' ✨':'');
 const eq=document.getElementById('eq');let h='';
 if(t>END+1.2)h='<span class="bx" style="background:#ff4d8d">'+(A*A)+'</span>+<span class="bx" style="background:#2ec27e">'+(B*B)+'</span>=<span class="bx" style="background:#2f6fd6">'+CT+'</span>';
 if(t>END+2.6)h+=' &nbsp;→&nbsp; <span class="bx" style="background:#2f6fd6">'+CC+' · '+CC+' = '+CT+'</span>';
 eq.innerHTML=h;eq.style.opacity=clamp((t-END-1.2)/0.4);
 const hy=document.getElementById('hyp');if(t>END+4.0){{hy.textContent=CC;hy.setAttribute('fill','#ffd166');
  hy.setAttribute('font-size',56+30*pop((t-END-4.0)/0.5))}}}};</script>"""
    return head(css) + title + tri + grid + divs + labs + "<div id='cnt'></div><div id='eq'></div>" + js + "</body></html>"

BUILDERS["grid_squares"] = grid_squares

# ---------- הוכחה בהזזה: למה זה נכון לכל משולש ישר-זווית ----------
def proof_rearrange(p):
    a, b = p.get("a", 5), p.get("b", 12); s = a + b; U = p.get("unit", 30)
    X0, Y0 = 150, 230
    def P(x, y): return [X0 + x*U, Y0 + y*U]
    A = [[P(0,0),P(a,0),P(0,b)], [P(s,0),P(s,a),P(a,0)], [P(s,s),P(b,s),P(s,a)], [P(0,s),P(0,b),P(b,s)]]
    B = [[P(a,a),P(a,0),P(s,a)], [P(s,0),P(s,a),P(a,0)], [P(a,a),P(0,a),P(a,s)], [P(0,s),P(a,s),P(0,a)]]
    hole_c = [P(a,0),P(s,a),P(b,s),P(0,b)]
    css = """.st{position:absolute;right:90px;width:930px;font-size:48px;font-weight:800;line-height:1.35;opacity:0;text-align:right}
.pk{color:#ff4d8d}.gr{color:#2ec27e}.bl{color:#4ea3ff}.go{color:#ffd166}"""
    steps = p.get("steps", [
        "בונים ריבוע גדול, ומכניסים לתוכו 4 משולשים זהים לשלנו.",
        "מה שנשאר באמצע: <span class='bl'>הריבוע של הצלע הארוכה</span>.",
        "עכשיו מזיזים את אותם 4 משולשים... רק מסדרים אחרת.",
        "מה שנשאר עכשיו: <span class='pk'>ריבוע ורוד</span> + <span class='gr'>ריבוע ירוק</span>.",
        "אותו ריבוע גדול, אותם 4 משולשים, אז גם השטח שנשאר שווה!",
        "<span class='go'>ככה זה בכל משולש ישר־זווית, לא רק 5, 12, 13.</span>"])
    sts = "".join(f"<div class='st' id='t{i}' style='top:{180+i*135}px'>{t}</div>" for i, t in enumerate(steps))
    title = f"<div class='title'>{heb(p.get('title', 'אבל למה זה תמיד נכון?'))}</div>"
    svg = (f"<svg width='1920' height='1080' style='position:absolute;left:0;top:0'>"
           f"<rect x='{X0}' y='{Y0}' width='{s*U}' height='{s*U}' fill='none' stroke='#f5f1e8' stroke-width='6'/>"
           f"<polygon id='hc' points='{' '.join(f'{x},{y}' for x,y in hole_c)}' fill='#2f6fd6' opacity='0'/>"
           f"<rect id='ha' x='{X0}' y='{Y0}' width='{a*U}' height='{a*U}' fill='#ff4d8d' opacity='0'/>"
           f"<rect id='hb' x='{X0+a*U}' y='{Y0+a*U}' width='{b*U}' height='{b*U}' fill='#2ec27e' opacity='0'/>"
           + "".join(f"<polygon id='tr{i}' fill='#e9c46a' stroke='#3d2b1f' stroke-width='4' opacity='0'/>" for i in range(4))
           + f"<text id='lc' x='{X0+s*U/2}' y='{Y0+s*U/2+20}' text-anchor='middle' font-size='64' font-weight='800' fill='#fff' font-family='A' opacity='0'>סולם²</text>"
           f"<text id='la' x='{X0+a*U/2}' y='{Y0+a*U/2+18}' text-anchor='middle' font-size='30' font-weight='800' fill='#fff' font-family='A' opacity='0'>קרקע²</text>"
           f"<text id='lb' x='{X0+a*U+b*U/2}' y='{Y0+a*U+b*U/2+22}' text-anchor='middle' font-size='70' font-weight='800' fill='#fff' font-family='A' opacity='0'>קיר²</text>"
           "</svg>")
    eq = "<div id='eq' style='position:absolute;bottom:60px;left:0;width:810px;text-align:center;font-size:80px;font-weight:800;direction:rtl;opacity:0'><span class='gr'>קיר²</span> + <span class='pk'>קרקע²</span> = <span class='bl'>סולם²</span></div>"
    js = f"""<script>{COMMON_JS}const A={json.dumps(A)},B={json.dumps(B)};
const T={json.dumps(p.get('times',[0.6,3.0,5.6,8.2,10.6,13.2]))};window.NATURAL={p.get('natural',17.0)};
window.EVENTS=[[0.8,'pop'],[2.0,'pop'],[3.2,'ding'],[5.8,'whoosh'],[8.4,'ding'],[10.8,'pop'],[13.4,'riser']];
const pts=v=>v.map(q=>q[0]+','+q[1]).join(' ');
window.draw=function(t){{
 for(let i=0;i<4;i++){{const e=document.getElementById('tr'+i);e.style.opacity=clamp((t-0.8-i*0.3)/0.4);
  const u=ease((t-6.0-i*0.35)/1.3);e.setAttribute('points',pts(A[i].map((q,k)=>[q[0]+(B[i][k][0]-q[0])*u,q[1]+(B[i][k][1]-q[1])*u])));}}
 const c=clamp((t-3.0)/0.5)*(1-clamp((t-5.8)/0.4));document.getElementById('hc').setAttribute('opacity',c);document.getElementById('lc').setAttribute('opacity',c);
 const d=clamp((t-8.2)/0.5);['ha','hb','la','lb'].forEach(k=>document.getElementById(k).setAttribute('opacity',d));
 T.forEach((s,i)=>{{const e=document.getElementById('t'+i);if(!e)return;e.style.opacity=clamp((t-s)/0.5);e.style.transform=`translateY(${{20*(1-ease((t-s)/0.5))}}px)`}});
 const q=document.getElementById('eq');q.style.opacity=clamp((t-11.2)/0.5);q.style.transform=`scale(${{t>11.2?pop((t-11.2)/0.6):0}})`;}};</script>"""
    return head(css) + _bg(p) + title + svg + sts + eq + js + "</body></html>"

BUILDERS["proof_rearrange"] = proof_rearrange

# ---------- v2: ריבועים על צלעות המשולש, על רקע העולם הקפוא ----------
def _bg(p, dim=0.55, blur=6):
    f = p.get("bg")
    if not f: return ""
    return (f"<img src='file://{f}' style='position:absolute;left:0;top:0;width:1920px;height:1080px;object-fit:cover;"
            f"filter:blur({blur}px) brightness({dim}) saturate(.7)'>"
            "<div style='position:absolute;inset:0;background:radial-gradient(circle at 60% 45%,rgba(255,209,102,.10),rgba(0,0,0,.35))'></div>")

CAPBOX = ("position:absolute;bottom:56px;left:50%;transform:translateX(-50%);max-width:1700px;text-align:center;"
          "font-size:58px;font-weight:800;background:rgba(8,10,16,.72);border:2px solid rgba(255,209,102,.55);"
          "box-shadow:0 0 30px rgba(255,209,102,.25);padding:14px 46px;border-radius:22px;white-space:nowrap")

def grid_tri(p):
    import math
    a, b = 5, 12; c = 13; U = p.get("unit", 33)
    OX, OY = p.get("origin", [1043, 735])
    def S(x, y): return [OX + x*U, OY + y*U]
    A, B, R = (-a, 0), (0, -b), (0, 0)
    u = (a/c, -b/c); v = (-b/c, -a/c); th = math.degrees(math.atan2(-b, a))
    cells = []
    for k in range(a*a):
        cells.append(dict(s=S(-a + k % a, k // a), col="#ff4d8d"))
    for k in range(b*b):
        cells.append(dict(s=S(k % b, -b + k // b), col="#2ec27e"))
    for n, d in enumerate(cells):
        q, r = n % c, n // c
        cx = A[0] + q*u[0] + (r+1)*v[0]; cy = A[1] + q*u[1] + (r+1)*v[1]
        d["d"] = S(cx, cy)
    blue = [S(*A), S(*B), S(B[0]+c*v[0], B[1]+c*v[1]), S(A[0]+c*v[0], A[1]+c*v[1])]
    poly = lambda P: " ".join(f"{x},{y}" for x, y in P)
    # תוויות
    labels = [
        (S(-a-4, 0)[0], S(0, 2.5)[1], "#ff4d8d", "קרקע: 5 מ׳"),
        (S(b+4.5, 0)[0], S(0, -b/2)[1], "#2ec27e", "קיר: 12 מ׳"),
    ]
    lab = "".join(f"<div style='position:absolute;left:{x-200}px;top:{y-30}px;width:400px;text-align:center;font-size:40px;font-weight:800;color:{col}'>{t}</div>" for x, y, col, t in labels)
    inner = (f"<div class='lb' style='position:absolute;left:{S(-a,0)[0]}px;top:{S(0,0)[1]}px;width:{a*U}px;height:{a*U}px;display:flex;align-items:center;justify-content:center;font-size:34px;font-weight:800;direction:ltr;z-index:5'>5·5=25</div>"
             f"<div class='lb' style='position:absolute;left:{S(0,0)[0]}px;top:{S(0,-b)[1]}px;width:{b*U}px;height:{b*U}px;display:flex;align-items:center;justify-content:center;font-size:54px;font-weight:800;direction:ltr;z-index:5'>12·12=144</div>")
    divs = "".join(f"<div class='cell' id='c{i}' style='position:absolute;width:{U-3}px;height:{U-3}px;border-radius:4px;background:{d['col']};transform-origin:0 0'></div>" for i, d in enumerate(cells))
    ticks = "".join(f"<div class='tk' id='k{i}' style='position:absolute;left:{S(A[0]+(i+0.5)*u[0]-0.75*v[0], 0)[0]-17}px;top:{S(0, A[1]+(i+0.5)*u[1]-0.75*v[1])[1]-17}px;width:34px;height:34px;border-radius:50%;background:#ffd166;color:#111;font-size:20px;font-weight:800;display:flex;align-items:center;justify-content:center;opacity:0'>{i+1}</div>" for i in range(c))
    svg = (f"<svg width='1920' height='1080' style='position:absolute;left:0;top:0;z-index:2'>"
           f"<polygon points='{poly(blue)}' fill='rgba(47,111,214,.18)' stroke='#4ea3ff' stroke-width='5' stroke-dasharray='14 8'/>"
           f"<polygon points='{poly([S(*A),S(*R),S(*B)])}' fill='rgba(255,209,102,.12)' stroke='#ffd166' stroke-width='8' style='filter:drop-shadow(0 0 10px #ffd166)'/>"
           f"<rect x='{S(*R)[0]-26}' y='{S(*R)[1]-26}' width='26' height='26' fill='none' stroke='#fff' stroke-width='4'/>"
           f"</svg><svg width='1920' height='1080' style='position:absolute;left:0;top:0;z-index:8'><text id='hyp' x='{S(-1.3,-3.2)[0]}' y='{S(-1.3,-3.2)[1]}' fill='#ffd166' font-size='60' font-weight='800' font-family='A' text-anchor='middle' style='paint-order:stroke;stroke:#111;stroke-width:6px'>?</text></svg>")
    caps = p.get("caps", [
        [0.3, "הקוסמת בונה ריבוע על כל צלע."],
        [4.2, "ימלאו בדיוק את הריבוע של הסולם?"],
        [None, "169 משבצות. איזה מספר כפול עצמו נותן 169?"],
        [None, "[[13 · 13 = 169]] הסולם: 13 מטר, לא 17!"]])
    capdivs = "".join(f"<div class='cap' id='cp{i}' style='{CAPBOX};opacity:0;z-index:9'>{heb(t)}</div>" for i, (_, t) in enumerate(caps))
    cnt = f"<div id='cnt' style='position:absolute;left:1380px;top:170px;width:520px;text-align:center;font-size:48px;font-weight:800;z-index:6'></div>"
    title = f"<div class='title' style='z-index:9;text-shadow:0 0 18px rgba(255,209,102,.6)'>{heb(p.get('title',''))}</div>"
    data = json.dumps([[d["s"], d["d"], d["col"]] for d in cells])
    js = f"""<script>{COMMON_JS}const C={data},NA={a*a},NB={b*b},CT={c*c},TH={th},CC={c};
const P0=5.2,PD=0.13,G0=P0+NA*PD+0.5,GR=0.42,END=G0+{b}*GR+0.9,K0=END+0.6,KD=0.28,E1=K0+CC*KD+0.3;
window.NATURAL=E1+4.6;
window.EVENTS=[[0.4,'whoosh'],[4.3,'pop']].concat([...Array(NA).keys()].map(i=>[P0+i*PD+0.4,'tick'])).concat([...Array({b}).keys()].map(r=>[G0+r*GR+0.4,'pop'])).concat([[END,'ding']]).concat([...Array(CC).keys()].map(i=>[K0+i*KD,'tick'])).concat([[E1,'riser'],[E1+2.2,'ding']]);
function st(i){{if(i<NA)return P0+i*PD;const m=i-NA;return G0+Math.floor(m/{b})*GR+(m%{b})*0.012}}
window.draw=function(t){{let cov=0;
 for(let i=0;i<C.length;i++){{const [s,d,col]=C[i],e=document.getElementById('c'+i);
  const u=ease((t-st(i))/0.6);if(t>=st(i)+0.6)cov++;
  e.style.opacity=clamp((t-(i<NA?1.0:2.2))/0.5);
  e.style.left=(s[0]+(d[0]-s[0])*u)+'px';e.style.top=(s[1]+(d[1]-s[1])*u-90*Math.sin(Math.PI*u))+'px';
  e.style.transform='rotate('+(TH*u)+'deg)';
  e.style.boxShadow=(u>0&&u<1)?'0 0 16px #ffd166':(t>END&&t<K0+1?'0 0 12px #4ea3ff':'none');}}
 document.querySelectorAll('.lb').forEach(e=>e.style.opacity=clamp((t-1.6)/0.5)*(1-clamp((t-P0)/0.6)));
 const cn=document.getElementById('cnt');cn.style.opacity=clamp((t-P0+0.4)/0.4);
 cn.innerHTML='כוסה <span class="m" style="color:#4ea3ff">'+cov+' / '+CT+'</span>'+(cov==CT?' ✨':'');
 for(let i=0;i<CC;i++){{document.getElementById('k'+i).style.opacity=clamp((t-K0-i*KD)/0.2)}}
 const caps=[0.3,4.2,K0-0.2,E1];caps.forEach((s,i)=>{{const nx=caps[i+1]||99;const e=document.getElementById('cp'+i);e.style.opacity=clamp((t-s)/0.35)*(1-clamp((t-nx+0.3)/0.3))}});
 const hy=document.getElementById('hyp');if(t>E1+2.2){{hy.textContent='13';hy.setAttribute('font-size',60+30*pop((t-E1-2.2)/0.5))}}}};</script>"""
    return head("") + _bg(p) + title + svg + inner + divs + ticks + lab + cnt + capdivs + js + "</body></html>"

BUILDERS["grid_tri"] = grid_tri

# ---------- v2: מידות על התמונה (measure) וסולם 17 שנתקע (ladder17) ----------
def _diag(p, mode):
    U = 40; WX, GY = 760, 870          # קיר בצד ימין של התרשים, קרקע למטה
    wall_h = 12; base = 5
    def P(x, y): return (WX - x*U, GY - y*U)   # x = מרחק מהקיר שמאלה, y = גובה
    win = P(0, wall_h); foot = P(base, 0); corner = P(0, 0)
    top17 = P(0, (17**2 - base**2) ** 0.5)
    caps = {"measure": [[0.3, "אי אפשר להתקרב: ההריסות בוערות."], [3.6, "הסולם יעמוד 5 מטר מהקיר. כמה הוא ארוך?"]],
            "ladder17": [[0.3, "סולם של 17 מטר? הוא עובר את החלון!"], [4.6, "הסולם הולך באלכסון: קיצור דרך."]]}[mode]
    capd = "".join(f"<div id='cp{i}' style='{CAPBOX};opacity:0;z-index:9'>{heb(t)}</div>" for i, (_, t) in enumerate(caps))
    g = "filter:drop-shadow(0 0 10px #ffd166)"
    svg = (f"<svg width='1920' height='1080' style='position:absolute;left:0;top:0'>"
           f"<line id='wl' x1='{corner[0]}' y1='{corner[1]}' x2='{win[0]}' y2='{win[1]}' stroke='#2ec27e' stroke-width='10' pathLength='1' stroke-dasharray='1' stroke-dashoffset='1' style='{g}'/>"
           f"<line id='gl' x1='{corner[0]}' y1='{corner[1]}' x2='{foot[0]}' y2='{foot[1]}' stroke='#ff4d8d' stroke-width='10' pathLength='1' stroke-dasharray='1' stroke-dashoffset='1' style='{g}'/>"
           f"<rect x='{corner[0]-28}' y='{corner[1]-28}' width='28' height='28' fill='none' stroke='#fff' stroke-width='4' id='ra' opacity='0'/>"
           f"<rect x='{win[0]-14}' y='{win[1]-40}' width='60' height='70' rx='6' fill='rgba(255,140,40,.55)' stroke='#ffd166' stroke-width='3' id='wn' opacity='0'/>"
           f"<line id='lad' x1='{foot[0]}' y1='{foot[1]}' x2='{win[0]}' y2='{win[1]}' stroke='#ffd166' stroke-width='9' stroke-dasharray='18 12' opacity='0' style='{g}'/>"
           + (f"<line id='l17' x1='{foot[0]}' y1='{foot[1]}' x2='{top17[0]}' y2='{top17[1]}' stroke='#e63946' stroke-width='12' pathLength='1' stroke-dasharray='1' stroke-dashoffset='1' style='filter:drop-shadow(0 0 12px #e63946)'/>"
              f"<circle id='bang' cx='{top17[0]}' cy='{top17[1]}' r='10' fill='none' stroke='#ff9f1c' stroke-width='8' opacity='0'/>" if mode == "ladder17" else "")
           + "</svg>")
    lab = (f"<div id='lw' style='position:absolute;left:{win[0]+30}px;top:{(win[1]+corner[1])/2-30}px;font-size:46px;font-weight:800;color:#2ec27e;opacity:0;text-shadow:0 2px 8px #000'>קיר: 12 מ׳</div>"
           f"<div id='lg' style='position:absolute;left:{foot[0]-10}px;top:{corner[1]-62}px;width:{base*U+20}px;text-align:center;font-size:42px;font-weight:800;color:#ff4d8d;opacity:0;text-shadow:0 2px 8px #000'>5 מ׳</div>"
           f"<div id='lq' style='position:absolute;left:{(foot[0]+win[0])/2-75}px;top:{(foot[1]+win[1])/2-40}px;font-size:52px;font-weight:800;color:#ffd166;opacity:0;text-shadow:0 2px 8px #000'>?</div>"
           + (f"<div id='l7' style='position:absolute;left:{top17[0]+40}px;top:{top17[1]-10}px;font-size:46px;font-weight:800;color:#e63946;opacity:0;text-shadow:0 2px 8px #000'>17 מ׳ ✗</div>" if mode == "ladder17" else ""))
    js = f"""<script>{COMMON_JS}const MODE='{mode}';window.NATURAL=MODE=='measure'?7.2:8.4;
window.EVENTS=MODE=='measure'?[[0.6,'whoosh'],[1.6,'tick'],[2.6,'tick'],[3.8,'pop']]:[[0.8,'whoosh'],[2.3,'freeze'],[4.8,'ding']];
const caps={json.dumps([c[0] for c in caps])};
const O=(id,v)=>{{const e=document.getElementById(id);if(e){{if(e.tagName=='DIV')e.style.opacity=v;else e.setAttribute('opacity',v)}}}};
window.draw=function(t){{
 const pre=MODE=='measure'?0:0;
 document.getElementById('wl').setAttribute('stroke-dashoffset',1-ease((t-0.6)/1.0));
 document.getElementById('gl').setAttribute('stroke-dashoffset',1-ease((t-1.8)/0.8));
 O('lw',clamp((t-1.4)/0.4));O('lg',clamp((t-2.5)/0.4));O('wn',clamp((t-0.8)/0.4));O('ra',clamp((t-2.6)/0.4));
 if(MODE=='measure'){{O('lad',clamp((t-3.7)/0.5)*(0.6+0.4*Math.sin(t*5)));O('lq',clamp((t-3.9)/0.4));}}
 else{{document.getElementById('l17').setAttribute('stroke-dashoffset',1-ease((t-0.9)/1.3));
   O('l7',clamp((t-2.3)/0.3));const bg=document.getElementById('bang');bg.setAttribute('opacity',clamp((t-2.2)/0.1)*(1-clamp((t-3.2)/0.5)));bg.setAttribute('r',10+60*clamp((t-2.2)/0.9));
   O('lad',clamp((t-4.8)/0.5));O('lq',clamp((t-5.0)/0.4));}}
 caps.forEach((s,i)=>{{const nx=caps[i+1]||99;document.getElementById('cp'+i).style.opacity=clamp((t-s)/0.35)*(1-clamp((t-nx+0.3)/0.3))}});}};</script>"""
    return head("") + _bg(p, dim=0.6, blur=2) + svg + lab + capd + js + "</body></html>"

def measure(p): return _diag(p, "measure")
def ladder17(p): return _diag(p, "ladder17")
BUILDERS["measure"] = measure; BUILDERS["ladder17"] = ladder17

# ---------- סטטיסטיקה: עמודות, מיון, שכיח, חציון, ממוצע, הסרת ערך קיצוני (נוסף 7.12.2026) ----------
def stats_bars(p):
    """values: רשימת ערכים. phases: רשימת שלבים לפי הסדר מתוך
    level (חלוקה שווה: כל העמודות מתיישרות לממוצע) / sort / mode / median / mean / remove (מסיר את הערך הגדול) / note.
    notes: שורת הסבר לכל שלב (עברית, ביטוי בין [[ ]]). unit: יחידה מתחת לעמודה."""
    vals = p["values"]; phases = p.get("phases", ["mean"]); notes = p.get("notes", [])
    data = dict(vals=vals, phases=phases, unit=p.get("unit", ""))
    css = """.panel{position:absolute;top:150px;right:50px;width:840px;display:flex;flex-direction:column;gap:18px}
.nt{font-size:46px;font-weight:800;white-space:nowrap;background:rgba(8,10,16,.72);border:4px solid;border-radius:20px;padding:10px 28px;opacity:0}"""
    def _col(n):
        for k in ("ממוצע", "חציון", "שכיחות", "שכיח", "קיצוני"):
            if k == "קיצוני" and "אין ערך קיצוני" in n: return "rgba(255,255,255,.35)"
            if k in n: return {"ממוצע": "#4cc9f0", "חציון": "#b388ff", "שכיחות": "#2ec4b6", "שכיח": "#2ec4b6", "קיצוני": "#ff6b6b"}[k]
        return "rgba(255,255,255,.35)"
    nts = "".join(f"<div class='nt' id='n{i}' style='border-color:{_col(n)}'>{heb(n)}</div>" for i, n in enumerate(notes))
    return head(css) + _bg(p) + f"""<div class="title">{heb(p.get('title',''))}</div><div class="panel">{nts}</div>
<svg id="s" width="1920" height="1080" style="position:absolute;left:0;top:0;direction:ltr"></svg>
<script>{COMMON_JS}
const D={json.dumps(data, ensure_ascii=False)};const S=document.getElementById('s'),NS='http://www.w3.org/2000/svg';
function el(n,a,p=S){{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);p.appendChild(e);return e}}
const V=D.vals,N=V.length,MX=Math.max(...V),X0=110,X1=920,BY=900,TOP=330,BW=Math.min(120,(X1-X0)/N*0.62);
const sx=i=>X0+(i+0.5)*(X1-X0)/N, h=v=>(BY-TOP)*v/MX;
const order=V.map((v,i)=>i).sort((a,b)=>V[a]-V[b]);const rank=[];order.forEach((o,r)=>rank[o]=r);
const cnt={{}};V.forEach(v=>cnt[v]=(cnt[v]||0)+1);const MODE=+Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0];
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const med=a=>{{const s=[...a].sort((x,y)=>x-y),m=s.length;return m%2?s[(m-1)/2]:(s[m/2-1]+s[m/2])/2}};
const big=V.indexOf(MX),rest=V.filter((v,i)=>i!=big);const OUT=MX>2*med(V)+5;  // אדום רק לערך קיצוני אמיתי
el('line',{{x1:X0-30,y1:BY,x2:X1+30,y2:BY,stroke:'#f5f1e8','stroke-width':5}});
const mline=el('line',{{x1:X0-30,x2:X1+30,stroke:'#4cc9f0','stroke-width':7,'stroke-dasharray':'22 14',opacity:0}});
const mtxt=el('text',{{x:X1+40,'font-size':52,'font-weight':800,fill:'#4cc9f0',opacity:0,'font-family':'A'}});
const dline=el('line',{{y1:TOP-40,y2:BY+10,stroke:'#b388ff','stroke-width':7,opacity:0}});
const ghosts=V.map((v,i)=>el('rect',{{x:sx(i)-BW/2,y:BY-h(v),width:BW,height:h(v),rx:10,fill:'none',stroke:(i==V.indexOf(MX)&&MX>2*med(V)+5)?'#ff6b6b':'#d9dee8','stroke-width':4,'stroke-dasharray':'12 10',opacity:0}}));
const bars=V.map((v,i)=>{{const g=el('g',{{}});
 const r=el('rect',{{x:-BW/2,y:0,width:BW,height:0,rx:10,fill:'#d9dee8',stroke:'#fff','stroke-width':3}},g);
 const t=el('text',{{x:0,y:0,'text-anchor':'middle','font-size':54,'font-weight':800,fill:'#fff','font-family':'A',stroke:'#0b0c10','stroke-width':16,'stroke-linejoin':'round','paint-order':'stroke'}},g);t.textContent=v;
 const c=el('circle',{{cx:0,cy:BY+52,r:30,fill:'#2b3245'}},g);
 const u=el('text',{{x:0,y:BY+68,'text-anchor':'middle','font-size':40,'font-weight':800,fill:'#b9c3d6','font-family':'A'}},g);u.textContent=i+1;
 return {{g,r,t,c,u}}}});
const T0=1.6,PH=3.0,NAT=T0+D.phases.length*PH+1.2;window.NATURAL=NAT;
window.EVENTS=[[0.3,'whoosh']].concat(D.phases.map((p,k)=>[T0+k*PH,p=='remove'?'whoosh':(p=='note'?'pop':'ding')]));
const at=name=>{{const k=D.phases.indexOf(name);return k<0?1e9:T0+k*PH}};
window.draw=function(t){{
 const us=ease((t-at('sort'))/1.2),ur=ease((t-at('remove'))/1.2),grow=ease(t/1.2),ul=ease((t-at('level'))/1.6),MV=mean(V);
 bars.forEach((b,i)=>{{const v=V[i],x=sx(i)+(sx(rank[i])-sx(i))*us,vv=v+(MV-v)*ul,hh=h(vv)*grow;
  b.g.setAttribute('transform',`translate(${{x}},0)`);b.r.setAttribute('y',BY-hh);b.r.setAttribute('height',hh);
  b.t.setAttribute('y',BY-hh-18);b.t.textContent=Math.round(vv);b.u.textContent=us>.5?rank[i]+1:i+1;
  const isMode=v==MODE&&t>=at('mode');b.r.setAttribute('fill',isMode?'#2ec4b6':(OUT&&i==big&&t>=at('mean')?'#ff6b6b':'#d9dee8'));
  const gone=i==big?ur:0;b.g.setAttribute('opacity',1-0.85*gone)}});
 const mv=mean(V)+(mean(rest)-mean(V))*ur,my=BY-h(mv);
 mline.setAttribute('y1',my);mline.setAttribute('y2',my);mline.setAttribute('opacity',clamp((t-at('mean'))/0.5));
 mtxt.setAttribute('y',my+16);mtxt.textContent=(Math.round(mv*10)/10);mtxt.setAttribute('opacity',clamp((t-at('mean'))/0.5));
 ghosts.forEach(r=>r.setAttribute('opacity',0.8*clamp((t-at('level')-1.0)/0.6)));
 const m=N%2?sx((N-1)/2):(sx(N/2-1)+sx(N/2))/2;
 const n2=N-1,m2=n2%2?sx((n2-1)/2):(sx(n2/2-1)+sx(n2/2))/2,mm=m+(m2-m)*ur;
 dline.setAttribute('x1',mm);dline.setAttribute('x2',mm);dline.setAttribute('opacity',clamp((t-at('median'))/0.5));
 D.phases.forEach((p,k)=>{{const e=document.getElementById('n'+k);if(e){{const u=clamp((t-T0-k*PH)/0.4);e.style.opacity=u;
  e.style.transform=`translateY(${{20*(1-ease(u))}}px)`}}}});
}};</script></body></html>"""

BUILDERS["stats_bars"] = stats_bars

# ---------- כרטיס מושג (המשגה): מילה אחת, משפט אחד, דוגמה אחת, בצבע הקבוע של המושג (נוסף 7.12.2026) ----------
CONCEPT_COLORS = {"ממוצע": "#4cc9f0", "חציון": "#b388ff", "שכיח": "#2ec4b6", "שכיחות": "#2ec4b6",
                  "שכיחות יחסית": "#2ec4b6", "ערך קיצוני": "#ff6b6b"}

def concept(p):
    """term: המושג. meaning: משפט אחד פשוט. example: דוגמה (ביטוי בין [[ ]]). icon: אימוג'י. color: אופציונלי (ברירת מחדל לפי המושג)."""
    col = p.get("color") or CONCEPT_COLORS.get(p["term"], "#ffd166")
    css = f""".k{{position:absolute;top:120px;width:100%;text-align:center;font-size:44px;font-weight:800;color:#b9c3d6;letter-spacing:2px}}
.ic{{position:absolute;top:190px;left:300px;right:300px;text-align:center;font-size:130px}}
.t{{position:absolute;top:350px;left:200px;right:200px;text-align:center;font-size:150px;font-weight:800;color:{col}}}
.u{{position:absolute;top:540px;left:50%;height:12px;border-radius:8px;background:{col};transform:translateX(-50%)}}
.mn{{position:absolute;top:600px;left:200px;right:200px;text-align:center;font-size:72px;font-weight:800;line-height:1.25}}
.ex{{position:absolute;top:800px;left:120px;right:120px;text-align:center;font-size:76px;font-weight:800;color:{col}}}"""
    return head(css) + _bg(p, dim=0.35, blur=10) + f"""<div class="k" id="k">{heb(p.get("kicker", "מושג חדש"))}</div><div class="ic" id="ic">{html.escape(p.get('icon',''))}</div>
<div class="t" id="t">{heb(p['term'])}</div><div class="u" id="u"></div><div class="mn" id="mn">{heb(p.get('meaning',''))}</div>
<div class="ex" id="ex">{heb(p.get('example',''))}</div>
<script>{COMMON_JS}window.NATURAL={p.get('seconds', 5.5)};window.EVENTS=[[0.3,'pop'],[1.3,'ding']];
window.draw=function(t){{const $=i=>document.getElementById(i);
 $('k').style.opacity=clamp(t/0.3);$('ic').style.transform=`scale(${{pop((t-0.1)/0.5)}})`;
 $('t').style.transform=`scale(${{pop((t-0.3)/0.5)}})`;$('u').style.width=(520*ease((t-0.7)/0.6))+'px';
 $('mn').style.opacity=clamp((t-1.3)/0.4);$('ex').style.opacity=clamp((t-2.4)/0.4)}};</script></body></html>"""

BUILDERS["concept"] = concept
