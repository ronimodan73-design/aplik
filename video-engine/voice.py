"""קריינות — RONI MATH STUDIO 2.0

סדר העדיפויות לכל סצנה (לא משתנה):
  1. הקלטה של רוני:  <פרק>/voice/<id>.wav|m4a|mp3   ← תמיד מנצחת
  2. קריינות אוטומטית: <פרק>/voice_tts/<id>.wav        ← נוצרת כאן רק כשאין הקלטה

הקריינות האוטומטית רצה **מקומית** במנוע BlueTTS (קוד פתוח, קול נשי ישראלי). שום טקסט ושום קול
לא נשלחים לשירות חיצוני. אין כאן שיבוט של הקול של רוני: זה דורש אישור מפורש שלה, ובכל מקרה
מתחילים בדוגמת משפט אחד (sample) ומאמתים אותה לפני פרק שלם.

הטקסט הנקרא: השדה `speak` (מילים, כמו שאומרים בקול: "שש בריבוע"), ואם אין — `say` בלי סימני [[ ]].
התקנה (Claude מבצע): ראו /.claude/skills/roni-math-studio/SKILL.md → סעיף 0.
"""
import hashlib, json, os, re, subprocess, sys
from pathlib import Path

CACHE = Path(os.environ.get("STUDIO_CACHE", "/home/user/studio-cache"))
VENV_PY = CACHE / "venv" / "bin" / "python"
MODEL = CACHE / "bluev3"
WORKER = Path(__file__).parent / "tts_worker.py"
DEFAULT_VOICE = "shira"

SPOKEN = [("−", " מינוס "), ("·", " כפול "), ("=", " שווה "), ("+", " ועוד "), ("²", " בריבוע ")]


def spoken_text(s):
    if s.get("speak"):
        return s["speak"]
    t = re.sub(r"\[\[|\]\]", "", s.get("say", ""))
    for a, b in SPOKEN:
        t = t.replace(a, b)
    return re.sub(r"\s+", " ", t).strip()


def has_recording(ep_dir, sid):
    return any((ep_dir / "voice" / f"{sid}{e}").exists() for e in (".wav", ".m4a", ".mp3", ".ogg", ".aac", ".webm", ".mp4"))


def available():
    return VENV_PY.exists() and (MODEL / "onnx" / "vocoder.onnx").exists()


def synthesize(jobs, voice=DEFAULT_VOICE, speed=1.0):
    """jobs = [(text, out_wav_path)]. רץ בתהליך נפרד (סביבת הקול)."""
    if not jobs:
        return
    if not available():
        print("  ⚠ קריינות אוטומטית לא מותקנת בסביבה — הסצנות ייבנו בלי קול (ראו SKILL.md, סעיף 0)")
        return
    spec = json.dumps(dict(model=str(MODEL), voice=voice, speed=speed, jobs=[[t, str(p)] for t, p in jobs]))
    r = subprocess.run([str(VENV_PY), "-I", str(WORKER)], input=spec.encode(), capture_output=True)
    if r.returncode != 0:
        sys.exit("TTS error:\n" + r.stderr.decode()[-1500:])


def synthesize_missing(ep_dir, ep):
    """יוצר קריינות רק לסצנות עם טקסט ובלי הקלטה. שומר מטמון לפי הטקסט, כדי לא לייצר שוב בכל בנייה."""
    ep_dir = Path(ep_dir)
    out_dir = ep_dir / "voice_tts"; out_dir.mkdir(exist_ok=True)
    voice = ep.get("tts_voice", DEFAULT_VOICE); speed = ep.get("tts_speed", 1.0)
    jobs = []
    scenes = list(ep.get("scenes", [])) + [b for br in ep.get("branches", {}).values() for b in br.get("scenes", [])]
    for s in scenes:
        sid = s.get("id")
        if not sid or not (s.get("say") or s.get("speak")) or s.get("voice") or has_recording(ep_dir, sid):
            continue
        text = spoken_text(s)
        key = hashlib.sha1(f"{voice}|{speed}|{text}".encode()).hexdigest()[:12]
        wav, tag = out_dir / f"{sid}.wav", out_dir / f"{sid}.key"
        if wav.exists() and tag.exists() and tag.read_text() == key:
            continue
        jobs.append((text, wav)); tag.write_text(key)
    if jobs:
        print(f"  קריינות אוטומטית ({voice}): {len(jobs)} סצנות")
    synthesize(jobs, voice, speed)


def sample(text, out, voice=DEFAULT_VOICE):
    """דוגמת משפט אחד — הצעד הראשון לפני כל קול חדש."""
    synthesize([(text, Path(out))], voice)
    return out


if __name__ == "__main__":
    # python3 voice.py "משפט" out.wav [voice]
    sample(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else DEFAULT_VOICE)
