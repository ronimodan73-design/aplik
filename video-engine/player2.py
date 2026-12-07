"""נגן 2.0 — קובץ HTML אחד שעובד בלי אינטרנט (טלפון, מחשב, לוח).

שלושה מצבים באותו קובץ:
  1. סרט רציף (ברירת מחדל): לא עוצר באמצע. אחריו תרגול: זיהוי → יישום → נימוק → חשיבה הפוכה/העברה.
     שאלה אחת בכל מסך, כפתור 🔊 שמקריא את השאלה, משוב לפי הטעות עצמה (hints), לא "לא נכון".
  2. "הסיפור שלך": בנקודות החלטה (decisions) הסרט מחכה לבחירה. בחירה שגויה מנגנת סצנה אחרת —
     מה היה קורה בגלל הטעות (branches) — ואז רמז וחזרה לבחירה. בחירה נכונה ממשיכה את הסיפור.
  3. מפת טעויות למורה: כל תשובה נשמרת רק במכשיר (localStorage), מסוכמת לפי סוג הטעות, ואפשר להוריד CSV.

episode.json:
  "decisions": [{"id","after":"<scene id>","question","options":[..],"correct":i,"hints":[..],"tags":[..],
                 "branches":[null | "<branch id>", ...]}]
  "branches":  {"<branch id>": {"scenes":[ ...סצנות רגילות... ]}}
  "practice":  [{"level":"identify|apply|reason|inverse_transfer","question","options","answer","hints","tags","why","speak"?}]
  "tag_names": {"<tag>": "שם הטעות בעברית"}
"""
import base64, json, subprocess, shutil
from pathlib import Path
import voice

ENC_SMALL = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "27", "-pix_fmt", "yuv420p", "-vf", "scale=1280:-2",
             "-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart"]


def _run(cmd):
    r = subprocess.run(cmd, capture_output=True)
    if r.returncode:
        raise RuntimeError(r.stderr.decode()[-1200:])


def _b64(path, mime):
    return f"data:{mime};base64," + base64.b64encode(Path(path).read_bytes()).decode()


def _small(src, out):
    _run(["ffmpeg", "-y", "-v", "error", "-i", str(src), *ENC_SMALL, str(out)])
    return out


def validate(ep):
    ids = [s.get("id") for s in ep["scenes"]]
    for d in ep.get("decisions", []):
        assert d["after"] in ids, f"decision {d['id']}: אין סצנה {d['after']}"
        n = len(d["options"])
        assert 0 <= d["correct"] < n, f"decision {d['id']}: correct מחוץ לטווח"
        assert len(d.get("hints", [None] * n)) == n, f"decision {d['id']}: מספר הרמזים לא תואם"
        for b in d.get("branches", []):
            assert b is None or b in ep.get("branches", {}), f"decision {d['id']}: אין ענף {b}"
    levels = [q["level"] for q in ep.get("practice", [])]
    for q in ep.get("practice", []):
        assert 0 <= q["answer"] < len(q["options"]), f"practice: answer מחוץ לטווח ב-{q['question']}"
        assert q["hints"][q["answer"]] is None, f"practice: לתשובה הנכונה לא אמור להיות רמז ({q['question']})"
        assert all(h for i, h in enumerate(q["hints"]) if i != q["answer"]), f"practice: חסר רמז לטעות ({q['question']})"
    return levels


def build(ep_dir, ep, final, cover, starts, segs, work, cam_factory, build_scene, sfx_dir):
    ep_dir = Path(ep_dir); name = ep.get("output", "episode")
    validate(ep)
    bdir = work / "branches"; bdir.mkdir(exist_ok=True)
    ids = [s.get("id") for s in ep["scenes"]]
    # 1. ענפים: כל ענף נבנה מאותו מנוע ובאותה שפה קולנועית
    branch_files = {}
    with cam_factory() as cam:
        for k, (bid, br) in enumerate(ep.get("branches", {}).items()):
            parts = []
            for j, s in enumerate(br["scenes"]):
                out, d, miss = build_scene(cam, ep_dir, s, 1000 + k * 50 + j, work, sfx_dir, ep.get("grade", "cinema"))
                parts.append(out)
            lst = bdir / f"{bid}.txt"; lst.write_text("".join(f"file '{p}'\n" for p in parts))
            joined = bdir / f"{bid}.mp4"
            _run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(joined)])
            branch_files[bid] = _small(joined, bdir / f"{bid}_s.mp4")
            print(f"  branch {bid}: {len(parts)} scenes")
    # 2. נקודות החלטה: בסוף הסצנה שנבחרה
    total = starts[-1] + float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                                 str(segs[-1])], capture_output=True, text=True).stdout)
    decisions = []
    for d in ep.get("decisions", []):
        i = ids.index(d["after"])
        t = starts[i + 1] if i + 1 < len(starts) else total
        decisions.append(dict(id=d["id"], t=round(t - 0.12, 2), question=d["question"], options=d["options"], correct=d["correct"],
                              hints=d.get("hints", []), tags=d.get("tags", []),
                              branch_videos=[_b64(branch_files[b], "video/mp4") if b else None for b in d.get("branches", [])] or
                                            [None] * len(d["options"])))
    # 3. הקראת שאלות התרגול (קול מקומי) — עוזר לתלמידים עם קשיי קריאה
    practice = [dict(q) for q in ep.get("practice", [])]
    adir = work / "qaudio"; adir.mkdir(exist_ok=True)
    jobs = [(q.get("speak") or voice.spoken_text({"say": q["question"].replace("{{", "").replace("}}", "")}), adir / f"q{n}.wav")
            for n, q in enumerate(practice)]
    if ep.get("practice_audio", True) and voice.available():
        voice.synthesize(jobs, ep.get("tts_voice", voice.DEFAULT_VOICE))
    for n, q in enumerate(practice):
        wav = adir / f"q{n}.wav"
        if wav.exists():
            mp3 = adir / f"q{n}.mp3"; _run(["ffmpeg", "-y", "-v", "error", "-i", str(wav), "-b:a", "64k", str(mp3)])
            q["audio"] = _b64(mp3, "audio/mpeg")
    small = _small(final, work / "main_s.mp4")
    data = dict(id=name, video=_b64(small, "video/mp4"), poster=_b64(cover, "image/jpeg") if cover else "",
                decisions=decisions, practice=practice, tag_names=ep.get("tag_names", {}), story_end=ep.get("story_end", ""))
    page = (Path(__file__).parent / "player2.html").read_text(encoding="utf-8")
    page = page.replace("__TITLE__", ep.get("title", name)).replace("__DATA__", json.dumps(data, ensure_ascii=False))
    out = ep_dir / f"{name}_studio.html"; out.write_text(page, encoding="utf-8")
    for bid, f in branch_files.items():
        shutil.copy(f, ep_dir / f"{name}_branch_{bid}.mp4")
    print(f"  studio player: {out.name} ({out.stat().st_size / 1e6:.1f} MB)")
    return out
