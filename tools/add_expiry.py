#!/usr/bin/env python3
"""חותמת תוקף לכל דף שמשותף מ-aplik (כלל של רוני: 3 חודשים מהשיתוף).
- דף בלי חותמת מקבל תוקף = היום + 3 חודשים.
- --renew FILE...  מחדש תוקף לדפים מסוימים.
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
    msg = ("<div style=\"font-family:Assistant,Arial,sans-serif;direction:rtl;text-align:center;padding:12vh 6vw;"
           "background:#0b0c10;color:#f4e4c1;min-height:100vh;box-sizing:border-box\"><div style=\"font-size:64px\">⏳</div>"
           "<h1 style=\"font-size:34px\">תוקף החומר הסתיים</h1><p style=\"font-size:20px;opacity:.8\">ערכה: רוני מודן · כל הזכויות שמורות</p></div>")
    return ('<script id="roni-expire">(function(){var E="%s";try{if(location.hash.indexOf("rm-own-7319")>=0)'
            'localStorage.setItem("roniOwner","1");if(localStorage.getItem("roniOwner"))return;}catch(e){}'
            'if(new Date()<=new Date(E+"T23:59:59"))return;document.documentElement.style.visibility="hidden";'
            'document.addEventListener("DOMContentLoaded",function(){document.body.innerHTML=%r;'
            'document.body.style.margin="0";document.documentElement.style.visibility="visible";});})();</script>\n') % (exp, msg)

def stamp(p, exp, force=False):
    t = p.read_text(encoding="utf-8", errors="ignore")
    if TAG.search(t):
        if not force: return False
        t = TAG.sub("", t)
    s = snippet(exp)
    m = re.search(r"<head[^>]*>", t, re.I) or re.search(r"<body[^>]*>", t, re.I) or re.search(r"<html[^>]*>", t, re.I)
    t = t[:m.end()] + "\n" + s + t[m.end():] if m else s + t
    p.write_text(t, encoding="utf-8"); return True

if __name__ == "__main__":
    exp = plus3(datetime.date.today()).isoformat()
    if len(sys.argv) > 1 and sys.argv[1] == "--renew":
        files = [Path(f) for f in sys.argv[2:]]; force = True
    else:
        files = [p for p in ROOT.rglob("*.html") if not (set(p.relative_to(ROOT).parts) & SKIP_DIRS) and p.name not in SKIP_FILES]; force = False
    n = sum(stamp(p, exp, force) for p in files)
    print(f"stamped {n} pages, expires {exp}")
