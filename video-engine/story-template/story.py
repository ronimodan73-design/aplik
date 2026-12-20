#!/usr/bin/env python3
"""מפעל סרטוני הסיפור של רוני (נועה ונבו) — תבנית אחת, מוסיפים רק תוכן.

קובץ תוכן אחד לכל נושא (topics/<שם>.json) → episode.json מוכן למנוע studio.py.
מבנה המתח קבוע ולא משתנה בין נושאים: מטרה → מכשול → רגע שקט → בחירה → תמורה.
הבדיקות לפני שמוציאים קרדיט: כל 5 השלבים קיימים, כתובית עד 9 מילים, כל חשבון בקובץ נכון,
אורך הסצנה בטווח, 3 שאלות ב־3 רמות חשיבה, ולוגו שחקים + "ערכה: רוני מודן" בתוך הסרטון.

שימוש:  python3 story.py topics/pool-card.json  ../episodes/noa-nevo-pool-card
        python3 ../studio.py ../episodes/noa-nevo-pool-card
"""
import json, re, sys, ast, operator
from pathlib import Path

BEATS = [("goal", "מטרה"), ("obstacle", "מכשול"), ("quiet", "רגע שקט"), ("choice", "בחירה"), ("payoff", "תמורה")]
SHOT_MOTION = {"wide": ("drift", None), "medium": ("push_to", 0.12), "detail": ("push_to", 0.22),
               "reaction": ("push_to", 0.08), "end": ("zoom_out", 0.15)}
LEVELS = ["הבנה", "יישום", "חשיבה מסדר גבוה"]
MAX_CAPTION_WORDS = 9

_OPS = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul, ast.Div: operator.truediv,
        ast.USub: operator.neg, ast.Eq: operator.eq, ast.Lt: operator.lt, ast.Gt: operator.gt,
        ast.LtE: operator.le, ast.GtE: operator.ge}

def _calc(node):
    """מחשבון בטוח: רק מספרים ו־+ − · : < > == (בלי קוד)."""
    if isinstance(node, ast.Expression): return _calc(node.body)
    if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)): return node.value
    if isinstance(node, ast.BinOp): return _OPS[type(node.op)](_calc(node.left), _calc(node.right))
    if isinstance(node, ast.UnaryOp): return _OPS[type(node.op)](_calc(node.operand))
    if isinstance(node, ast.Compare) and len(node.ops) == 1:
        return _OPS[type(node.ops[0])](_calc(node.left), _calc(node.comparators[0]))
    raise ValueError("ביטוי לא נתמך")

def check_math(expr):
    e = expr.replace("·", "*").replace("×", "*").replace(":", "/").replace("−", "-").replace("=", "==").replace("<==", "<=").replace(">==", ">=").replace("====", "==")
    return bool(_calc(ast.parse(e, mode="eval")))

def plain_words(t):
    return [w for w in re.sub(r"\[\[|\]\]", "", t).split() if w.strip()]

def shot_to_scene(sh, beat_key, idx):
    sc = {"id": f"{beat_key}{idx + 1}"}
    kind = sh.get("shot", "medium")
    if sh.get("math"):                       # שכבת מתמטיקה של המנוע (equation, pbars, graph...)
        sc.update(sh["math"])
    elif kind == "clip":
        sc.update(type="clip", file=sh["file"], clip_volume=sh.get("clip_volume", 0.25))
    else:
        mv, st = SHOT_MOTION.get(kind, ("push_to", 0.1))
        sc.update(type="image", file=sh["file"], motion=sh.get("motion", mv))
        if st: sc["strength"] = sh.get("strength", st)
        for k in ("crop", "target"):
            if k in sh: sc[k] = sh[k]
    if sh.get("sec"): sc["min_sec"] = sh["sec"]
    if sh.get("caption"): sc["caption"] = sh["caption"]
    if sh.get("say"):
        sc["say"] = sh["say"]; sc["karaoke"] = sh.get("karaoke", False)
        if sh.get("speak"): sc["speak"] = sh["speak"]
    if beat_key == "quiet":                  # הרגע השקט: בלי צלילים, מעבר רך
        sc["sfx_auto"] = False; sc["transition_in"] = "fade"
    return sc

def build(topic_path, out_dir):
    t = json.loads(Path(topic_path).read_text(encoding="utf-8"))
    errors, scenes, total = [], [], 0.0
    for key, name in BEATS:
        shots = t.get("beats", {}).get(key)
        if not shots: errors.append(f"חסר השלב '{name}'"); continue
        for i, sh in enumerate(shots):
            if sh.get("caption") and len(plain_words(sh["caption"])) > MAX_CAPTION_WORDS:
                errors.append(f"{name}, שוט {i + 1}: הכתובית ארוכה מ־{MAX_CAPTION_WORDS} מילים")
            sc = shot_to_scene(sh, key, i)
            if i == 0 and key in ("goal", "payoff"): sc.setdefault("transition_in", "dip_black")
            scenes.append(sc); total += sh.get("sec", 5)
    for expr in t.get("checks", []):
        try:
            if not check_math(expr): errors.append(f"חשבון לא נכון: {expr}")
        except Exception: errors.append(f"לא הצלחתי לבדוק: {expr}")
    lo, hi = t.get("length_sec", [30, 45])
    if not lo <= total <= hi: errors.append(f"אורך {total:.0f} שניות, מחוץ לטווח {lo}–{hi}")
    qs = t.get("questions", [])
    if [q.get("level") for q in qs] != LEVELS: errors.append("צריך 3 שאלות: הבנה, יישום, חשיבה מסדר גבוה")
    if errors:
        print("לא נבנה. יש לתקן:"); [print(" •", e) for e in errors]; sys.exit(1)
    ep = {
        "title": t["title"], "series": t.get("series", "נועה ונבו"), "output": t["output"],
        "topic": t.get("topic", ""), "math_idea": t.get("math_idea", ""), "grade": "cinema",
        "audience": "קשב וריכוז והוראה מתקנת: משפט אחד בכל מסך, פעולה אחת בכל רגע",
        "characters": t.get("characters", {}), "age_look": t.get("age_look", ""),
        "music": "auto", "music_volume": 0.28, "music_bpm": t.get("music_bpm", 72),
        "voice_mode": t.get("voice_mode", "tts"), "brand": True,
        "cover": {"scene": t.get("cover_scene", 0), "title": t["title"], "hook": t.get("hook", "")},
        "vertical_title": t["title"], "outputs": ["cover", "vertical", "gif", "studio"],
        "gif": {"scene": t.get("cover_scene", 0), "width": 720, "fps": 12},
        "practice_after_film": qs, "scenes": scenes}
    out = Path(out_dir); out.mkdir(parents=True, exist_ok=True)
    (out / "episode.json").write_text(json.dumps(ep, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"נבנה: {out / 'episode.json'} · {len(scenes)} שוטים · {total:.0f} שניות · החשבון נבדק ({len(t.get('checks', []))})")

if __name__ == "__main__":
    build(sys.argv[1], sys.argv[2])
