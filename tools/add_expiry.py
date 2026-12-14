#!/usr/bin/env python3
"""חותמת תוקף לכל דף שמשותף מ-aplik (כלל של רוני: 3 חודשים מהשיתוף).
- דף בלי חותמת מקבל תוקף = היום + 3 חודשים.
- --renew FILE...  מחדש תוקף לדפים מסוימים.
- --until YYYY-MM-DD FILE...  קובע תאריך סגירה מדויק.
- --upgrade  מחליף בכל הדפים את הנעילה הישנה בבטוחה (התאריכים נשמרים).
- אצל רוני (מכשיר שנפתח פעם אחת עם #rm-own-7319) הדפים לא פגים לעולם.
"""
import re, sys, datetime
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
SKIP_DIRS = {"factory", "server", "video-engine", "tools", ".git"}
SKIP_FILES = {"teachers.html", "math.html", "pythagoras-film.html", "generator.html"}
TAG = re.compile(r'<script id="roni-expire">.*?</script>\n?', re.S)

def plus3(d):
    m = d.month + 3; y = d.year + (m - 1) // 12; m = (m - 1) % 12 + 1
    import calendar
    return d.replace(year=y, month=m, day=min(d.day, calendar.monthrange(y, m)[1]))

def snippet(exp):
    """נעילה אחרי תאריך exp (23:59 שעון ישראל). בטוחה: אם משהו נכשל בדפדפן ישן, הדף נשאר פתוח."""
    msg = ("<div style=\"font-family:Assistant,Arial,sans-serif;direction:rtl;text-align:center;padding:12vh 6vw;"
           "background:#0b0c10;color:#f4e4c1;min-height:100vh;box-sizing:border-box\"><div style=\"font-size:64px\">⏳</div>"
           "<h1 style=\"font-size:34px\">תוקף החומר הסתיים</h1><p style=\"font-size:20px;opacity:.8\">ערכה: רוני מודן · כל הזכויות שמורות</p></div>")
    return ('<script id="roni-expire">(function(){var E="%s";try{var p=E.split("-"),T=Date.UTC(+p[0],p[1]-1,+p[2],21,59,59);'
            'try{if(location.hash.indexOf("rm-own-7319")>=0)localStorage.setItem("roniOwner","1");if(localStorage.getItem("roniOwner"))return;}catch(e){}'
            'if(!(Date.now()>T))return;document.addEventListener("DOMContentLoaded",function(){document.body.innerHTML=%r;'
            'document.body.style.margin="0";});}catch(e){}})();</script>\n') % (exp, msg)

DATE = re.compile(r'<script id="roni-expire">\(function\(\)\{var E="(\d{4}-\d{2}-\d{2})"')

def current(t):
    m = DATE.search(t); return m.group(1) if m else None

def upgrade(p):
    """מחליף נעילה ישנה בנעילה הבטוחה ושומר על התאריך של הדף."""
    t = p.read_text(encoding="utf-8", errors="ignore"); d = current(t)
    if not d: return False
    n = TAG.sub(lambda m: snippet(current(m.group(0)) or d), t)
    if n == t: return False
    p.write_text(n, encoding="utf-8"); return True

def until_for(path):
    """ברירת המחדל של המפעל: אם הדף כבר פורסם, שומרים על תאריך הסגירה שלו (בנייה מחדש לא מאריכה).
    דף חדש: היום + 3 חודשים."""
    p = Path(path)
    if p.is_file():
        d = current(p.read_text(encoding="utf-8", errors="ignore"))
        if d: return d
    return plus3(datetime.date.today()).isoformat()

def tag_for(path):
    return snippet(until_for(path)).rstrip("\n")

def stamp(p, exp, force=False):
    t = p.read_text(encoding="utf-8", errors="ignore")
    if TAG.search(t):
        if not force: return False
        t = TAG.sub("", t)
    s = snippet(exp)
    m = re.search(r"<meta charset=[^>]*>", t[:2000], re.I) or re.search(r"<head[^>]*>", t, re.I) or re.search(r"<body[^>]*>", t, re.I) or re.search(r"<html[^>]*>", t, re.I)
    t = t[:m.end()] + "\n" + s + t[m.end():] if m else s + t
    p.write_text(t, encoding="utf-8"); return True

if __name__ == "__main__":
    exp = plus3(datetime.date.today()).isoformat()
    if len(sys.argv) > 1 and sys.argv[1] == "--upgrade":
        files = [p for p in ROOT.rglob("*.html") if ".git" not in p.parts]
        print("upgraded", sum(upgrade(p) for p in files), "pages"); sys.exit()
    if len(sys.argv) > 1 and sys.argv[1] == "--until":
        exp = sys.argv[2]; files = [Path(f) for f in sys.argv[3:]]
        print("stamped", sum(stamp(p, exp, True) for p in files), "pages, expires", exp); sys.exit()
    if len(sys.argv) > 1 and sys.argv[1] == "--renew":
        files = [Path(f) for f in sys.argv[2:]]; force = True
    else:
        files = [p for p in ROOT.rglob("*.html") if not (set(p.relative_to(ROOT).parts) & SKIP_DIRS) and p.name not in SKIP_FILES]; force = False
    n = sum(stamp(p, exp, force) for p in files)
    print(f"stamped {n} pages, expires {exp}")
