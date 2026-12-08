# -*- coding: utf-8 -*-
"""בונה את index.html: אתר המתמטיקה של רוני.
סורק את כל התיקיות במאגר ומסדר את החומרים לפי סוג ולפי כיתה.
להרצה אחרי כל הוספת חומר:  python3 tools/build_hub.py"""
import glob, html, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

TYPES = [  # (מפתח, שם בעברית, סמל, תבניות קבצים)
    ("video", "סרטונים", "🎬", ["share/video/magic_*.mp4", "share/video/*.mp4", "share/video/*.html", "videos/out/*.mp4", "videos/out/*.html", "videos/library/*.mp4", "videos/triangles/*.html", "pythagoras-film.html"]),
    ("app", "אפליקציות תרגול", "📱", ["apps/*.html", "tutor/ratio.html", "share/kids/*.html"]),
    ("lab", "מעבדות ללוח", "🧪", ["labs/*.html"]),
    ("escape", "חדרי בריחה ללוח", "🗝️", ["escape/*.html"]),
    ("board", "מורה על הלוח", "🧑‍🏫", ["boards/*.html"]),
    ("deck", "מצגות", "🖥️", ["decks/*.html", "pptx/index.html", "share/*/deck*.html"]),
    ("lesson", "מערכי שיעור ודפי עבודה", "📄", ["lessons/*.html", "share/h8/ws_*.html", "share/z7/*.html", "share/t9/*.html"]),
    ("tool", "מחוללים וכלים למורה", "🛠️", ["exams/generator.html", "teachers.html", "animations.html", "math.html", "tutor/teacher.html"]),
]
SKIP = re.compile(r"videos/out/mean-zyufi\.html$|boards/equations-(add-sub|h8|h8-more)\.html$|(_src|template|index|record|play|live|chip)\.html$|/(factory|lib|content|bank|audio|dec|jan|nov|print)/")

def klass(path):
    p = path.lower()
    if re.search(r"(^|[/_])h8|/h8/", p): return "ח׳"
    if re.search(r"(^|[/_])t9|/t9/", p): return "ט׳"
    if re.search(r"(^|[/_])z7|/z7", p): return "ז׳"
    if re.search(r"(^|[/_])y10", p): return "י׳"
    return "כל הכיתות"

NAMES = {  # שמות יפים לקבצים בלי כותרת
    "pythagoras_rescue": "פיתגורס: משימת הצלה (סרטון)", "pythagoras_squares": "פיתגורס: הריבועים (סרטון)", "triangles_ep1": "בדולח המשולש · פרק 1 (סרטון)",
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

# ---------- סידור (רוני, 7.12.2026): כיתה נכונה, שם נקי, חומרי מורה ומקצועות אחרים בנפרד ----------
TYPES += [("teacher", "למורה: מערכים, מפתחות ותוכניות", "🗂️", []), ("other", "מקצועות אחרים", "📚", [])]
OTHER = re.compile(r"apps/(prep_kimia|prep_particles|prep_dfus|lit_shirim)\.html$")
TEACHER = re.compile(r"מפתח|למורה|מדריך|נספח|רשימת שיעורים|צוות מתמטיקה|מערך|תוכנית לימודים|מאגר שאלות")
KL = [("ח׳", r"ח׳ ?א2|ח' ?א2"), ("ט׳", r"ט׳ ?א2|ט' ?א2"), ("ז׳", r"(^|[\s·])ז׳(?=[\s·]|$)|כיתה ז׳"), ("י׳", r"(^|[\s·])י׳(?=[\s·]|$)")]
for it in items:
    if it["k"] == "כל הכיתות":
        for k, rx in KL:
            if re.search(rx, it["n"]): it["k"] = k; break
    n = it["n"]
    n = re.sub(r"^(ח׳ א2|ט׳ א2|ז׳)\s*·\s*", "", n)
    n = re.sub(r"\s*·\s*(ח׳ א2|ט׳ א2|כיתה ז׳|ז׳|ט׳)\s*$", "", n)
    n = re.sub(r"\s*·\s*שחקים", "", n)
    n = re.sub(r"\s*·?\s*([חט]׳) ?א2", lambda m: "" if n.startswith(m.group(0).strip()) else " · "+m.group(1), n).strip(" ·")
    it["n"] = n.replace(" | ", " · ")
    if OTHER.search(it["u"]): it["t"], it["k"] = "other", "כל הכיתות"
    elif it["t"] == "lesson" and TEACHER.search(n): it["t"] = "teacher"
    elif it["u"] == "apps/studio.html": it["t"] = "tool"
    for k, rx in (("ח׳", r"apps/prep_(percent|ratio|angles|circle)\.html$"), ("ז׳", r"apps/prep_(signed|pilug)\.html$")):
        if re.search(rx, it["u"]): it["k"] = k
items = [it for it in items if it["t"] != "other"]  # בלי מקצועות אחרים באתר (רוני, 7.12.2026)
order = {k: i for i, (k, *_r) in enumerate(TYPES)}
items.sort(key=lambda it: (order[it["t"]], ["ז׳", "ח׳", "ט׳", "י׳", "כל הכיתות"].index(it["k"]), it["n"]))

# ---------- תוכן עניינים: כיתה → נושא (לפי תוכנית הלימודים) ----------
import sys; sys.path.insert(0, os.path.join(ROOT, "tools"))
from curriculum import CURRICULUM, MONTHS
for it in items:
    it["c"] = []
    if it["t"] in ("tool", "other"): continue
    hay = it["n"] + " " + it["u"]
    for cls, topics in CURRICULUM.items():
        if it["k"] not in (cls, "כל הכיתות"): continue
        for i, (tn, rx, _m) in enumerate(topics):
            if re.search(rx, hay): it["c"].append([cls, i]); break
        else:
            if it["k"] == cls: it["c"].append([cls, -1])
from curriculum import IDEAS  # הרעיון הגדול של כל נושא (רוני, 8.12.2026)
CURR = {cls: [tn + (" · 💡 " + IDEAS[tn] if tn in IDEAS else "") for tn, _r, _m in topics] for cls, topics in CURRICULUM.items()}
CMON = {cls: [m for _t, _r, m in topics] for cls, topics in CURRICULUM.items()}

TYPES_JS = [{"k": k, "n": n, "i": i} for k, n, i, _ in TYPES]
CLASSES = ["הכול", "ז׳", "ח׳", "ט׳", "כל הכיתות"]


# ---------- האתר פתוח לכולם, בלי סיסמה (החלטת רוני, 7.12.2026) ----------
payload_obj = {"items": items, "types": TYPES_JS, "curr": CURR, "cmon": CMON, "months": MONTHS}
counts = {T["k"]: sum(1 for it in items if it["t"] == T["k"]) for T in TYPES_JS}

page = open(os.path.join(ROOT, "tools", "hub_template.html"), encoding="utf-8").read()
page = (page.replace("__SALT__", "").replace("__IV__", "").replace("__CT__", "").replace("__PLAIN__", json.dumps(payload_obj, ensure_ascii=False))
            .replace("__CLASSES__", json.dumps(CLASSES, ensure_ascii=False))
            .replace("__PUBLIC__", json.dumps({"total": len(items), "types": [dict(T, c=counts[T["k"]]) for T in TYPES_JS]}, ensure_ascii=False)))
open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8").write(page)
print(len(items), "items")
