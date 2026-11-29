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
.title{{position:absolute;top:70px;width:100%;text-align:center;font-size:64px;font-weight:800}}
{extra_css}</style></head><body>"""

def heb(text):
    """טקסט עברי; ביטויים בין [[ ]] נכתבים משמאל לימין."""
    t = html.escape(text or "").replace("\n", "<br>")
    return t.replace("[[", '<span class="m">').replace("]]", "</span>")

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
    return head(css) + f"""<div class="title">{heb(p.get('title',''))}</div><div class="wrap">{rows}</div>
<script>{COMMON_JS}
const N={n},T=1.7;window.NATURAL=0.6+N*T+1.6;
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
.num{position:absolute;top:560px;left:760px;width:400px;text-align:center;font-size:170px;font-weight:800;direction:ltr}"""
    return head(css) + f"""<div class="h">✋ עצרו וחשבו</div><div class="q">{heb(p.get('question',''))}</div>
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
    spans = spans.replace("[[", '<span class="m">').replace("]]", "</span>")
    return head().replace("background:radial-gradient(circle at 50% 35%,#1b2233,#07090d)", "background:transparent") + \
        f"""<div style="position:absolute;bottom:60px;width:100%;text-align:center">
<span style="display:inline-block;font-size:60px;font-weight:800;background:rgba(0,0,0,.6);padding:14px 44px;border-radius:20px;max-width:1700px">{spans}</span></div></body></html>"""

BUILDERS = dict(numberline=numberline, equation=equation, distribute=distribute, think=think)

# ---------- חבילות: שני כרטיסים מונפשים ----------
def plans(p):
    cards = "".join(
        f"<div class='pc' id='p{i}' style='border-color:{c['color']}'><div class='pn' style='color:{c['color']}'>{heb(c['name'])}</div>"
        f"<div class='pp'>{heb(c['price'])}</div><div class='pd'>{heb(c['desc'])}</div>"
        f"<div class='ck' id='k{i}'>✓</div></div>" for i, c in enumerate(p["cards"]))
    pick = p.get("pick", -1)
    css = """.row{position:absolute;top:220px;left:0;right:0;display:flex;justify-content:center;gap:120px}
.pc{position:relative;width:640px;height:560px;border:8px solid;border-radius:48px;background:rgba(255,255,255,.05);
 display:flex;flex-direction:column;align-items:center;justify-content:center;gap:30px;opacity:0}
.pn{font-size:80px;font-weight:800}.pp{font-size:120px;font-weight:800}.pd{font-size:54px;color:#d9dfeb;text-align:center;padding:0 30px}
.ck{position:absolute;top:-60px;left:-60px;width:150px;height:150px;border-radius:50%;background:#2ec4b6;color:#0b0c10;
 font-size:110px;font-weight:800;display:flex;align-items:center;justify-content:center;transform:scale(0)}"""
    return head(css) + f"""<div class="title">{heb(p.get('title',''))}</div><div class="row">{cards}</div>
<script>{COMMON_JS}const N={len(p['cards'])},PICK={pick};
window.NATURAL=PICK>=0?3.2:2.4;window.EVENTS=[[0.3,'pop'],[0.9,'pop']].concat(PICK>=0?[[2.0,'ding']]:[]);
window.draw=function(t){{for(let i=0;i<N;i++){{const e=document.getElementById('p'+i),u=clamp((t-0.3-0.6*i)/0.5);
 e.style.opacity=u;e.style.transform=`translateY(${{60*(1-ease(u))}}px) scale(${{PICK>=0&&i==PICK?1+0.05*ease((t-2)/0.4):1}})`;
 if(PICK>=0&&i!=PICK)e.style.opacity=u*(1-0.5*clamp((t-2)/0.4));}}
 if(PICK>=0)document.getElementById('k'+PICK).style.transform=`scale(${{pop((t-2)/0.4)}})`}};</script></body></html>"""

# ---------- פונקציה: טבלה -> נקודות -> קו -> כלל ----------
def fgraph(p):
    xmax, ymax, ystep = p.get("xmax", 8), p.get("ymax", 70), p.get("ystep", 10)
    lines = p["lines"]; act = next((i for i, l in enumerate(lines) if not l.get("instant")), None)
    trs = ""
    if act is not None:
        L = lines[act]; m, b = L["f"]
        trs = "".join(f"<tr id='tr{k}'><td class='cx' id='tx{k}'>{x}</td><td class='cy' id='ty{k}'>{m*x+b}</td></tr>"
                      for k, x in enumerate(L["table"]))
        tbl = (f"<table id='tb'><tr><th class='cx'>ג׳יגה <span class='m'>x</span></th>"
               f"<th class='cy'>מחיר ₪ <span class='m'>y</span></th></tr>{trs}</table>"
               f"<div id='tname' style='color:{L['color']}'>{heb(L['name'])}</div>")
    else: tbl = ""
    css = """#tb{position:absolute;top:230px;right:110px;border-collapse:collapse;font-size:58px;font-weight:800}
#tb td,#tb th{border:3px solid #3a4256;padding:6px 40px;text-align:center}#tb th{font-size:44px;background:#141a26}
.cx{color:#4cc9f0}.cy{color:#ffd166}#tb tr{opacity:0}#tb tr:first-child{opacity:1}
#tname{position:absolute;top:150px;right:110px;font-size:60px;font-weight:800}
.rule{position:absolute;z-index:5;font-size:72px;font-weight:800;direction:ltr;opacity:0;background:rgba(7,9,13,.8);padding:4px 24px;border-radius:18px;border:4px solid}
#ix{position:absolute;z-index:5;font-size:62px;font-weight:800;color:#fff;direction:ltr;opacity:0;background:#e63946;padding:4px 22px;border-radius:16px}"""
    rules = "".join(f"<div class='rule' id='rl{i}' style='border-color:{l['color']}'>{l['rule_html']}</div>" for i, l in enumerate(lines))
    data = dict(xmax=xmax, ymax=ymax, ystep=ystep, act=act, inter=p.get("intersect"),
                lines=[dict(f=l["f"], color=l["color"], table=l.get("table", []), instant=bool(l.get("instant")),
                            lab=l.get("rule_at", [xmax - 1, None])) for l in lines])
    return head(css) + f"""<div class="title">{heb(p.get('title',''))}</div>{tbl}{rules}<div id="ix"></div>
<svg id="s" width="1920" height="1080" style="position:absolute;left:0;top:0;direction:ltr"></svg>
<script>{COMMON_JS}
const D={json.dumps(data)};const S=document.getElementById('s'),NS='http://www.w3.org/2000/svg';
const GX=170,GY=850,GW=(D.act===null?1560:940),GH=590;
const X=x=>GX+x/D.xmax*GW,Y=y=>GY-y/D.ymax*GH;
function el(n,a){{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);S.appendChild(e);return e}}
for(let x=0;x<=D.xmax;x++){{el('line',{{x1:X(x),y1:GY,x2:X(x),y2:Y(D.ymax),stroke:'#232a3a','stroke-width':2}});
 const t=el('text',{{x:X(x),y:GY+50,'text-anchor':'middle','font-size':40,'font-weight':800,fill:'#4cc9f0','font-family':'A'}});t.textContent=x}}
for(let y=0;y<=D.ymax;y+=D.ystep){{el('line',{{x1:GX,y1:Y(y),x2:X(D.xmax),y2:Y(y),stroke:'#232a3a','stroke-width':2}});
 const t=el('text',{{x:GX-20,y:Y(y)+14,'text-anchor':'end','font-size':40,'font-weight':800,fill:'#ffd166','font-family':'A'}});t.textContent=y}}
el('line',{{x1:GX,y1:GY,x2:X(D.xmax)+30,y2:GY,stroke:'#f5f1e8','stroke-width':5}});
el('line',{{x1:GX,y1:GY,x2:GX,y2:Y(D.ymax)-30,stroke:'#f5f1e8','stroke-width':5}});
const ax=el('text',{{x:X(D.xmax)+40,y:GY+14,'font-size':48,'font-weight':800,fill:'#4cc9f0','font-family':'A'}});ax.textContent='x';
const ay=el('text',{{x:GX-14,y:Y(D.ymax)-44,'text-anchor':'middle','font-size':48,'font-weight':800,fill:'#ffd166','font-family':'A'}});ay.textContent='y';
const F=(L,x)=>L.f[0]*x+L.f[1];
const LS=D.lines.map((L,i)=>{{const p=el('line',{{x1:X(0),y1:Y(F(L,0)),x2:X(D.xmax),y2:Y(F(L,D.xmax)),stroke:L.color,'stroke-width':9,
 'stroke-linecap':'round',pathLength:1000,'stroke-dasharray':1000,'stroke-dashoffset':L.instant?0:1000}});return p}});
const TS=1.0,ROW=1.0;let pts=[];
if(D.act!==null){{const L=D.lines[D.act];pts=L.table.map((x,k)=>el('circle',{{cx:0,cy:0,r:0,fill:L.color,stroke:'#fff','stroke-width':4}}))}}
const nrow=D.act===null?0:D.lines[D.act].table.length;
const TL=TS+nrow*ROW, TR=TL+1.2, TI=TR+1.0, NAT=TI+(D.inter?3.2:1.5);
window.NATURAL=NAT;window.EVENTS=[...Array(nrow).keys()].map(k=>[TS+k*ROW+0.75,'pop']).concat([[TL,'whoosh'],[TR,'ding']]).concat(D.inter?[[TI+0.3,'pop']]:[]);
function placeRule(i,u){{const L=D.lines[i],e=document.getElementById('rl'+i);const lx=L.lab[0],ly=L.lab[1]??F(L,lx);
 e.style.left=(X(lx)-e.offsetWidth/2)+'px';e.style.top=(Y(ly)-e.offsetHeight-(L.f[0]==0?18:30))+'px';e.style.opacity=u}}
window.draw=function(t){{
 D.lines.forEach((L,i)=>{{if(L.instant)placeRule(i,1)}});
 if(D.act!==null){{const L=D.lines[D.act];
  L.table.forEach((x,k)=>{{const t0=TS+k*ROW;document.getElementById('tr'+k).style.opacity=clamp((t-t0)/0.3);
   const c=document.getElementById('ty'+k).getBoundingClientRect(),u=ease((t-t0-0.3)/0.45);
   const sx=c.left+c.width/2,sy=c.top+c.height/2,ex=X(x),ey=Y(F(L,x));
   pts[k].setAttribute('cx',sx+(ex-sx)*u);pts[k].setAttribute('cy',sy+(ey-sy)*u-120*u*(1-u));
   pts[k].setAttribute('r',t<t0+0.3?0:(u<1?14:12+2*pop(clamp((t-t0-0.75)/0.3))));}});
  LS[D.act].setAttribute('stroke-dashoffset',1000*(1-ease((t-TL)/1.0)));placeRule(D.act,clamp((t-TR)/0.5));
  document.getElementById('rl'+D.act).style.transform=`scale(${{0.7+0.3*pop((t-TR)/0.5)}})`;}}
 if(D.inter){{const [ix,iy]=D.inter,u=clamp((t-TI)/0.5);let c=document.getElementById('ic');
  if(!c){{el('line',{{id:'g1',x1:X(ix),y1:Y(iy),x2:X(ix),y2:GY,stroke:'#e63946','stroke-width':4,'stroke-dasharray':'14 10'}});
   el('line',{{id:'g2',x1:X(ix),y1:Y(iy),x2:GX,y2:Y(iy),stroke:'#e63946','stroke-width':4,'stroke-dasharray':'14 10'}});
   c=el('circle',{{id:'ic',cx:X(ix),cy:Y(iy),r:0,fill:'none',stroke:'#e63946','stroke-width':8}})}}
  c.setAttribute('r',26*pop(u)+6*Math.sin(t*5)*u);['g1','g2'].forEach(g=>document.getElementById(g).setAttribute('opacity',u));
  const e=document.getElementById('ix');e.textContent=`(${{ix}}, ${{iy}})`;e.style.left=(X(ix)+30)+'px';e.style.top=(Y(iy)+30)+'px';e.style.opacity=u;}}
}};</script></body></html>"""

BUILDERS.update(plans=plans, fgraph=fgraph)
