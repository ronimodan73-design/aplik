#!/usr/bin/env python3
"""בדיקה קשיחה: אין טקסט ארוך במסך (הכלל של רוני: מילה אחת או משפט קצר).
בודק כל קריאה ל־say(...) ב־lab.js: משפט עד 40 תווים, "למה" עד 60. מספר משתנה נספר כ־6 תווים.
נכשל (exit 1) אם יש חריגה. רץ אוטומטית מתוך build_app.py ו־build.py.
שימוש: python3 factory/topic-kit/check_short.py mean2/lab/lab.js"""
import re, sys
LIM = [40, 60]

def args(src, i):
    depth, cur, out, q = 0, '', [], None
    while i < len(src):
        c = src[i]
        if q:
            cur += c
            if c == '\\': cur += src[i + 1]; i += 1
            elif c == q: q = None
        elif c in '\'"': q = c; cur += c
        elif c in '([{': depth += 1; cur += c
        elif c in ')]}':
            if depth == 0: out.append(cur); return out
            depth -= 1; cur += c
        elif c == ',' and depth == 0: out.append(cur); cur = ''
        else: cur += c
        i += 1
    return out

def visible(expr):
    parts = re.findall(r"'((?:\\.|[^'])*)'|(\w[\w.\[\]()]*)", expr)
    txt = ''
    for s, v in parts:
        if s: txt += s
        elif v and not v in ('M', 'K', 'f'): txt += 'XXXXXX'
    return re.sub(r'<[^>]*>', '', txt)

bad = 0
for path in sys.argv[1:] or ['mean2/lab/lab.js']:
    src = open(path, encoding='utf-8').read()
    for m in re.finditer(r'\bsay\(b,', src):
        a = args(src, m.end())
        for k, e in enumerate(a[:2]):
            v = visible(e)
            if len(v) > LIM[k]:
                bad += 1
                print('ארוך מדי (%d>%d): %s' % (len(v), LIM[k], v))
print('בדיקת טקסט קצר: ' + ('נכשל, %d משפטים' % bad if bad else 'עבר'))
sys.exit(1 if bad else 0)
