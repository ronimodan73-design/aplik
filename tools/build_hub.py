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


# ---------- encryption: only Roni sees the list ----------
import base64, secrets
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes
PW = os.environ.get("HUB_PASSWORD") or open(os.path.join(ROOT, "tools", ".hub_pass"), encoding="utf-8").read().strip()
salt, iv = secrets.token_bytes(16), secrets.token_bytes(12)
key = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=250000).derive(PW.encode("utf-8"))
payload = json.dumps({"items": items, "types": TYPES_JS}, ensure_ascii=False).encode("utf-8")
ct = AESGCM(key).encrypt(iv, payload, None)
B = lambda b: base64.b64encode(b).decode()
counts = {T["k"]: sum(1 for it in items if it["t"] == T["k"]) for T in TYPES_JS}

page = open(os.path.join(ROOT, "tools", "hub_template.html"), encoding="utf-8").read()
page = (page.replace("__SALT__", B(salt)).replace("__IV__", B(iv)).replace("__CT__", B(ct))
            .replace("__CLASSES__", json.dumps(CLASSES, ensure_ascii=False))
            .replace("__PUBLIC__", json.dumps({"total": len(items), "types": [dict(T, c=counts[T["k"]]) for T in TYPES_JS]}, ensure_ascii=False)))
open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8").write(page)
print(len(items), "items")
