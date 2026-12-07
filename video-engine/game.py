#!/usr/bin/env python3
"""מפעל המשחקים — "שערי העיר הטבועה" (עולם מים בהשראת ונציה).  שימוש: python3 game.py <game.json>

משחק אישי: כל ילד מתקדם בקצב שלו עד הרמה הגבוהה ביותר שלו. אין תחרות בין ילדים.
  • מפה של תעלות וגשרים. כל שער = שלב בסולם הקושי (זיהוי → יישום → נימוק → חשיבה הפוכה → כתר).
  • שער נפתח אחרי 2 הצלחות ברצף בניסיון ראשון. מקבלים מפתח 🗝️, והגונדולה של נועה ונבו שטה לשער הבא.
  • טעות → רמז שמתאר בדיוק מה קרה (לפי סוג הטעות), ושאלה חדשה באותו שלב. שתי טעויות ברצף → דוגמה פתורה.
  • השאלות נוצרות בקוד (generator), לכן הן לא נגמרות והמספרים תמיד נכונים. המסיחים = טעויות אמיתיות.
  • כל ילד נכנס בשם; ההתקדמות, המפתחות והשיא נשמרים במכשיר בלבד. מסך מורה: שיא לכל ילד + טעויות נפוצות + CSV.
game.json: {"id","title","topic":"pythagoras|directed_mult","world":"venice","portrait":"<תמונה>","gates":[{"name","level","kind"}...]}
"""
import base64, json, sys, subprocess
from pathlib import Path

HERE = Path(__file__).parent


def _img(path, width=420):
    if not path or not Path(path).exists():
        return ""
    out = Path("/tmp") / ("_g_" + Path(path).stem + ".jpg")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(path), "-vf", f"scale={width}:-2", "-q:v", "5", str(out)], check=True)
    return "data:image/jpeg;base64," + base64.b64encode(out.read_bytes()).decode()


def build(cfg_path):
    cfg_path = Path(cfg_path).resolve(); cfg = json.loads(cfg_path.read_text(encoding="utf-8"))
    base = cfg_path.parent
    cfg["portrait_data"] = _img(base / cfg["portrait"]) if cfg.get("portrait") else ""
    page = (HERE / "game_template.html").read_text(encoding="utf-8")
    page = page.replace("__TITLE__", cfg["title"]).replace("__CFG__", json.dumps(cfg, ensure_ascii=False))
    out = base / f"{cfg['id']}_game.html"; out.write_text(page, encoding="utf-8")
    print(f"game: {out.name} ({out.stat().st_size / 1e6:.2f} MB)")
    return out


if __name__ == "__main__":
    build(sys.argv[1])
