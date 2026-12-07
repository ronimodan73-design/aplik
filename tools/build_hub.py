# -*- coding: utf-8 -*-
"""בונה את index.html: אתר המתמטיקה של רוני.
סורק את כל התיקיות במאגר ומסדר את החומרים לפי סוג ולפי כיתה.
להרצה אחרי כל הוספת חומר:  python3 tools/build_hub.py"""
import glob, html, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

TYPES = [  # (מפתח, שם בעברית, סמל, תבניות קבצים)
    ("video", "סרטונים", "🎬", ["share/video/magic_*.mp4", "share/video/*.mp4", "share/video/*.html", "videos/out/*.mp4"]),
    ("app", "אפליקציות תרגול", "📱", ["apps/*.html", "tutor/ratio.html", "share/kids/*.html"]),
    ("lab", "מעבדות ללוח", "🧪", ["labs/*.html"]),
    ("escape", "חדרי בריחה ללוח", "🗝️", ["escape/*.html"]),
    ("board", "מורה על הלוח", "🧑‍🏫", ["boards/*.html"]),
    ("deck", "מצגות", "🖥️", ["decks/*.html", "pptx/index.html", "share/*/deck*.html"]),
    ("lesson", "מערכי שיעור ודפי עבודה", "📄", ["lessons/*.html", "share/h8/ws_*.html", "share/z7/*.html", "share/t9/*.html"]),
    ("tool", "מחוללים וכלים למורה", "🛠️", ["exams/generator.html", "teachers.html", "animations.html", "math.html", "tutor/teacher.html"]),
]
SKIP = re.compile(r"(_src|template|index|record|play|live|chip)\.html$|/(factory|lib|content|bank|audio|dec|jan|nov|print)/")

def klass(path):
    p = path.lower()
    if re.search(r"(^|[/_])h8|/h8/", p): return "ח׳ א2"
    if re.search(r"(^|[/_])t9|/t9/", p): return "ט׳ א2"
    if re.search(r"(^|[/_])z7|/z7", p): return "ז׳"
    if re.search(r"(^|[/_])y10", p): return "י׳"
    return "כל הכיתות"

NAMES = {  # שמות יפים לקבצים בלי כותרת
    "yachas_3_doors": "יחס: שלוש הדלתות", "function_plans": "תוכניות ופונקציות", "function_plans_vertical": "תוכניות ופונקציות (לטלפון)",
    "magic_ep1_negative_mult": "הסדרה הקסומה · פרק 1: כפל במספר שלילי", "magic_ep2_parallel_axes": "הסדרה הקסומה · פרק 2: ישר המקביל לציר",
}
def clean(t):
    t = re.sub(r"\s*[·|\-–]\s*(ערכה:\s*)?רוני מודן.*$", "", t)
    t = re.sub(r"\s*\|\s*שחקים\s*$", "", t)
    return t.strip() or t

def title_of(path):
    full = os.path.join(ROOT, path)
    if path.endswith(".mp4"):
        name = os.path.splitext(os.path.basename(path))[0]
        return NAMES.get(name.replace("-", "_").lower(), name.replace("_", " ").replace("-", " "))
    try:
        txt = open(full, encoding="utf-8", errors="ignore").read(20000)
        m = re.search(r"<title>(.*?)</title>", txt, re.S)
        if m and m.group(1).strip():
            return clean(html.unescape(re.sub(r"\s+", " ", m.group(1)).strip()))
    except OSError:
        pass
    return os.path.splitext(os.path.basename(path))[0]

items, seen = [], set()
for key, name, icon, pats in TYPES:
    for pat in pats:
        for f in sorted(glob.glob(os.path.join(ROOT, pat))):
            rel = os.path.relpath(f, ROOT).replace(os.sep, "/")
            if rel in seen or SKIP.search(rel):
                continue
            seen.add(rel)
            items.append({"t": key, "k": klass(rel), "n": title_of(rel), "u": rel})

TYPES_JS = [{"k": k, "n": n, "i": i} for k, n, i, _ in TYPES]
CLASSES = ["הכול", "ז׳", "ח׳ א2", "ט׳ א2", "י׳", "כל הכיתות"]

page = """<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>אתר המתמטיקה של רוני · שחקים</title>
<style>
:root{--ink:#14183a;--gold:#e8a33a;--paper:#fbf7ee;--card:#fff;--mute:#6a6f8a}
*{box-sizing:border-box}body{margin:0;font-family:"Open Sans","Rubik","Assistant",Arial,sans-serif;background:var(--paper);color:var(--ink)}
header{background:linear-gradient(135deg,#14183a,#2b2f6b);color:#fff;padding:22px 18px 18px}
h1{margin:0;font-size:30px}header p{margin:6px 0 0;opacity:.85;font-size:17px}
.bar{position:sticky;top:0;background:var(--paper);padding:12px 14px;border-bottom:1px solid #e6dcc6;z-index:2}
input{width:100%;font-size:20px;padding:12px 14px;border-radius:12px;border:2px solid #d9cba9;font-family:inherit}
.chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.chip{border:2px solid var(--ink);background:#fff;border-radius:999px;padding:7px 15px;font-size:17px;font-weight:700;cursor:pointer;font-family:inherit}
.chip.on{background:var(--ink);color:#fff}
main{padding:10px 14px 40px;max-width:1200px;margin:auto}
h2{font-size:24px;margin:26px 0 10px;display:flex;align-items:center;gap:8px}
h2 small{font-size:15px;color:var(--mute);font-weight:400}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}
a.card{display:block;background:var(--card);border-radius:14px;padding:14px 16px;text-decoration:none;color:var(--ink);box-shadow:0 2px 6px rgba(20,24,58,.08);border-right:6px solid var(--gold)}
a.card:hover{transform:translateY(-2px)}
.card b{display:block;font-size:18px;line-height:1.35}
.tag{display:inline-block;margin-top:8px;font-size:14px;background:#efe6d2;border-radius:999px;padding:2px 10px}
.empty{color:var(--mute);font-size:18px;padding:30px 0}
footer{text-align:center;color:var(--mute);padding:20px;font-size:15px}
</style></head><body>
<header><h1>אתר המתמטיקה של רוני</h1><p>כל החומרים במקום אחד: סרטונים, אפליקציות, מעבדות, מצגות ודפים. בחרי כיתה או חפשי נושא.</p></header>
<div class="bar"><input id="q" placeholder="חיפוש נושא, למשל: יחס, פיתגורס, צירים..." autocomplete="off">
<div class="chips" id="chips"></div></div>
<main id="main"></main>
<footer>ערכה: רוני מודן · שחקים · <span id="cnt"></span></footer>
<script>
const ITEMS=__ITEMS__, TYPES=__TYPES__, CLASSES=__CLASSES__;
let cls="הכול";
const chips=document.getElementById("chips");
CLASSES.forEach(c=>{const b=document.createElement("button");b.className="chip"+(c===cls?" on":"");b.textContent=c;b.onclick=()=>{cls=c;[...chips.children].forEach(x=>x.classList.toggle("on",x===b));draw()};chips.appendChild(b)});
const q=document.getElementById("q");q.oninput=draw;
function esc(s){return s.replace(/[&<>"]/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;","\\"":"&quot;"}[ch]))}
function draw(){const s=q.value.trim();const m=document.getElementById("main");let html="",n=0;
  TYPES.forEach(T=>{const list=ITEMS.filter(it=>it.t===T.k&&(cls==="הכול"||it.k===cls||it.k==="כל הכיתות")&&(!s||it.n.includes(s)||it.u.includes(s)));
    if(!list.length)return;n+=list.length;
    html+=`<h2>${T.i} ${T.n} <small>(${list.length})</small></h2><div class="grid">`+list.map(it=>`<a class="card" href="${esc(it.u)}" target="_blank" rel="noopener"><b>${esc(it.n)}</b><span class="tag">${esc(it.k)}</span></a>`).join("")+"</div>"});
  m.innerHTML=html||'<div class="empty">לא נמצא. נסי מילה אחרת.</div>';document.getElementById("cnt").textContent=n+" חומרים"}
draw();
</script></body></html>"""
page = (page.replace("__ITEMS__", json.dumps(items, ensure_ascii=False))
            .replace("__TYPES__", json.dumps(TYPES_JS, ensure_ascii=False))
            .replace("__CLASSES__", json.dumps(CLASSES, ensure_ascii=False)))
open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8").write(page)
print(len(items), "items")
