# קיצוץ במאי מגרסה 9: שומר רק את הרגעים החזקים
import json, re, subprocess, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
SRC = "ערוץ-ח3-גרסה9-מלאה.mp4"
eng = open('../engine.js').read()
COMPL = float(re.search(r'const COMPL = ([0-9.]+)', eng).group(1)); BR = 3.2
NEWS = 40 + COMPL + 4 * BR
def T(tg):            # זמן-סיפור -> זמן בסרטון
    if tg < 32: return NEWS + tg
    if tg < 178: return NEWS + 7 + tg
    return NEWS + 19 + tg
S = []
k = lambda a, b: S.append((round(a, 2), round(b, 2)))
k(0, 9.7)                                   # פתיח + כותרת אחת
k(20, 33.2)                                 # חזרה לאולפן + מונטאז'
k(33.2, 44.4)                               # חזרה לאולפן + לוח המראות
k(46.4, 49.6 + 2.4)                         # חזרה לאולפן + כותרת "מספרי הסיפורים"
items = json.load(open('../config.json'))['stories']['items']
drop = ['חברים!!!', 'לא ידעתי שיש מבחן', 'לא שמעתי']
b = 2.4
for q in items:
    d = q.get('dur', 3.8); txt = (q.get('kid') or '') + (q.get('teacher') or '')
    if not any(x in txt for x in drop): k(49.6 + b, 49.6 + b + d)
    b += d
k(49.6 + b, 49.6 + COMPL)                   # המסר בסוף הצ'אט
k(109.1, 112.3 + 6.5)                       # חזרה לאולפן + בדיקת דלק
k(T(7.8), T(11.8))                          # כרטיס טיסה
k(T(19), T(31.9))                           # עלייה למטוס
k(NEWS + 32.3, NEWS + 38.2)                 # תקריב חלונות
k(T(32.6), T(40))                           # תא הנוסעים + "אשיר למרות שלא התבקשתי"
k(T(41.5), T(45.5)); k(T(50.5), T(55)); k(T(60.8), T(68))    # המראה, עננים, חנוכייה
photos = {0: [(5.6, 9.0)], 1: [(9.4, 12.6)], 2: [(5.4, 8.4)], 3: [(13.4, 16.8)], 4: [(5.4, 9.0)], 5: [(9.4, 13.0), (13.4, 16.6)]}
for st in range(6):
    t0 = 70 + 18 * st
    k(T(t0 + 1.4), T(t0 + 4.4))
    for a, c in photos[st]: k(T(t0 + a), T(t0 + c))
k(NEWS + 7 + 178 + 0.4, NEWS + 7 + 178 + 4.4); k(NEWS + 7 + 178 + 7.6, NEWS + 7 + 178 + 12)   # נחיתת חירום
k(T(179.4), T(181.8)); k(T(183.6), T(195.4))                  # ירושלים
k(T(196.5), T(200)); k(T(202), T(205)); k(T(229.5), T(245.2))   # הנר השמיני
k(T(245.2), T(248.5)); k(T(255.8), T(259))                    # החנוכייה מתרחקת + נחיתה
k(T(259.5), T(299.4))                                         # החנוכייה מוסברת + הסיום
os.makedirs('cut9', exist_ok=True); lst = []
for i, (a, c) in enumerate(S):
    o = f"cut9/s{i:02d}.mp4"; d = c - a
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", str(a), "-i", SRC, "-t", f"{d:.2f}",
        "-af", f"afade=t=in:d=0.08,afade=t=out:st={max(0, d - 0.12):.2f}:d=0.12", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
        "-pix_fmt", "yuv420p", "-r", "30", "-c:a", "aac", "-b:a", "192k", "-ar", "44100", o], check=True)
    lst.append(f"file '{os.path.basename(o)}'")
open("cut9/list.txt", "w").write("\n".join(lst))
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", "cut9/list.txt", "-c", "copy", "-movflags", "+faststart", "ערוץ-ח3-קצר-מלאה.mp4"], check=True)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "ערוץ-ח3-קצר-מלאה.mp4", "-vf", "scale=1280:-2", "-c:v", "libx264", "-preset", "medium", "-crf", "23", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", "ערוץ-ח3-קצר.mp4"], check=True)
print("short total", round(sum(c - a for a, c in S), 1), "sec,", len(S), "cuts")
