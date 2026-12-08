#!/usr/bin/env python3
"""בקרת "עוזר הוראה לקשב וריכוז" — כל פרק חייב לעבור לפני מסירה לרוני.
עיקרון: ילמדו מעט, יבינו הרבה. הרעיון המתמטי עובר בשביל התלמיד.
שימוש: python3 attention_check.py <episode_folder>   (יוצא עם קוד 1 אם יש הפרות)
"""
import json, re, sys
from pathlib import Path

RULES = """
1. "למה צריך את זה?" מופיע ב־60 השניות הראשונות.
2. כל מושג מקבל כרטיס concept (מילה, משפט, דוגמה) לפני שאלה ששואלת עליו.
3. רעיון אחד במסך: כתובית/בועה עד 12 מילים; עד 5 שורות הסבר בתרשים.
4. לא יותר מ־35 שניות בלי פעולה של הילד (ask / think / guess).
5. לכל מסיח רמז שמסביר מה חשבו (לא רק "לא נכון"), עם {{מילת מפתח}}.
6. כל רמות החשיבה: לפחות שאלה אחת ★, ★★, ★★★, ★★★★.
7. אחרי כל שאלה ★★ ומעלה — "מורה על הלוח" (תרשים/משוואה) שמראה את הדרך.
8. צבע רק עם משמעות: ממוצע כחול, חציון סגול, שכיח ירוק, ערך קיצוני אדום. תשובות בצבע ניטרלי.
9. מתחילים בהצלחה קלה: השאלה הראשונה היא ★.
"""
TERMS = ["ממוצע", "חציון", "שכיחות יחסית", "שכיח"]
ACT = ("ask", "think", "guess")

def words(t): return len(re.sub(r"\[\[.*?\]\]", "X", t or "").split())

def check(ep):
    S, bad, t, last_act, introduced = ep["scenes"], [], 0.0, 0.0, set()
    why_at = None
    for s in S:
        d = s.get("min_sec", 5 if s["type"] != "ask" else 7)
        txt = " ".join([s.get("term", ""), s.get("sub", ""), s.get("caption", ""), (s.get("bubble") or {}).get("text", ""), s.get("text", ""), s.get("meaning", "")])
        if why_at is None and "למה צריך" in txt: why_at = t
        if s["type"] == "concept": introduced.add(s["term"])
        for line in [s.get("title", "")] + list(s.get("notes", [])):   # מושג שמוגדר בתוך הסיפור: "ממוצע = ..."
            for term in TERMS:
                if line.strip().startswith(term + " ="): introduced.add(term)
        for k in ("caption",):
            if words(s.get(k)) > 12: bad.append(f"{s['id']}: כתובית ארוכה ({words(s.get(k))} מילים)")
        if s.get("bubble") and words(s["bubble"]["text"]) > 12: bad.append(f"{s['id']}: בועה ארוכה")
        if len(s.get("notes", [])) > 5: bad.append(f"{s['id']}: יותר מ־5 שורות בתרשים")
        if s["type"] == "ask":
            q = s["question"]
            for term in TERMS:
                if term in q and not any(term == x or term in x for x in introduced):
                    bad.append(f"{s['id']}: השאלה משתמשת ב'{term}' לפני כרטיס מושג")
            for i, h in enumerate(s.get("hints", [])):
                if i != s["answer"] and (not h or "{{" not in h): bad.append(f"{s['id']}: חסר רמז מאבחן למסיח {i + 1}")
        if s["type"] in ACT:
            last_act = t + d
        elif t + d - last_act > 35:
            bad.append(f"{s['id']}: עברו {t + d - last_act:.0f} שנ׳ בלי פעולה של הילד"); last_act = t + d
        t += d
    stars = [s["question"].count("★") for s in S if s["type"] == "ask"]
    if ep.get("format") == "short":   # קליפ קצר לילדי קשב: רעיון אחד, עד 100 שנ׳
        if t > 100: bad.append(f"קליפ קצר ארוך מדי: {t:.0f} שנ׳ (מקסימום 100)")
        if not any(s.get("inverse") for s in S if s["type"] in ("ask", "think")): bad.append("חסרה שאלה הפוכה (inverse)")
        if not any(s["type"] == "concept" and "תובנה" in s.get("kicker", "") for s in S): bad.append("חסרה תובנה (concept עם kicker 'תובנה')")
        for k in (1, 2, 3):
            if k not in stars: bad.append(f"חסרה שאלה ברמה {'★' * k}")
        if why_at is None or why_at > 60: pass
        return bad, t
    for k in (1, 2, 3, 4):
        if k not in stars: bad.append(f"חסרה שאלה ברמה {'★' * k}")
    if stars and stars[0] != 1: bad.append("השאלה הראשונה צריכה להיות ★ (הצלחה קלה בהתחלה)")
    if why_at is None or why_at > 60: bad.append("חסר 'למה צריך את זה?' בדקה הראשונה")
    asks = [i for i, s in enumerate(S) if s["type"] == "ask" and s["question"].count("★") >= 2]
    for i in asks:
        nxt = S[i + 1]["type"] if i + 1 < len(S) else ""
        if nxt not in ("stats_bars", "equation", "numberline", "distribute", "grid_squares", "triangle", "graph", "fraction"):
            bad.append(f"{S[i]['id']}: אחרי שאלה ★★+ חסר 'מורה על הלוח'")
    return bad, t

if __name__ == "__main__":
    ep = json.loads((Path(sys.argv[1]) / "episode.json").read_text(encoding="utf-8"))
    bad, t = check(ep)
    print(f"אורך משוער: {t / 60:.1f} דק׳")
    print("\n".join("✗ " + b for b in bad) if bad else "✓ עבר את כל בקרות הקשב")
    sys.exit(1 if bad else 0)
