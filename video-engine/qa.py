#!/usr/bin/env python3
"""בקרת איכות לפני מסירה — RONI MATH STUDIO 2.0.  שימוש: python3 qa.py <episode_folder>

בודק בפועל (לא רק "נבנה"):
  1. הסרט: מתפענח מתחילתו ועד סופו בלי שגיאה, 1920×1080, יש שמע, אורך 2–3 דקות.
  2. קריינות: מתמלל עברי מקומי (ivrit-ai) מקשיב לכל קובץ קול ומשווה לטקסט — אחוז מילים שזוהו.
  3. מתמטיקה: כל סצנת מתמטיקה עוברת את בדיקות הנכונות של המנוע (משולש ישר זווית, שברים, נקודות על קווים),
     וכל תשובה בתרגול מחושבת מחדש כשאפשר.
  4. דף פריימים: פריים מכל סצנה (contact sheet) — לבדיקה בעין של עברית, כיוון ביטויים ועקביות דמויות.
  5. GIF: מתפענח ויש בו תנועה.
  6. נגן 2.0: נבדק בדפדפן אמיתי בגודל טלפון ומחשב — רציף → תרגול, טעות → רמז ספציפי, נכון → ממשיך,
     "הסיפור שלך" → בחירה שגויה מנגנת ענף וחוזרת, נכונה ממשיכה, מפת טעויות נרשמת, אין שגיאות JS.
התוצאה: qa_report.json + qa_report.md + qa_contact.jpg בתיקיית הפרק.
"""
import json, re, subprocess, sys, os
from pathlib import Path
import anims, anims2, anims3, voice

HERE = Path(__file__).parent


def sh(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def probe(p):
    return json.loads(sh(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(p)]).stdout)


def check_video(mp4, lo=120, hi=180):
    info = probe(mp4); v = [s for s in info["streams"] if s["codec_type"] == "video"]; a = [s for s in info["streams"] if s["codec_type"] == "audio"]
    dur = float(info["format"]["duration"])
    dec = sh(["ffmpeg", "-v", "error", "-i", str(mp4), "-f", "null", "-"])
    vol = sh(["ffmpeg", "-i", str(mp4), "-af", "volumedetect", "-vn", "-f", "null", "-"]).stderr
    mean = re.search(r"mean_volume: ([\-\d.]+)", vol)
    return dict(ok=bool(v) and bool(a) and not dec.stderr.strip() and lo <= dur <= hi,
                size=f"{v[0]['width']}x{v[0]['height']}" if v else None, audio=bool(a), seconds=round(dur, 1),
                decode_errors=dec.stderr.strip()[:300], mean_volume_db=float(mean.group(1)) if mean else None)


def check_math(ep):
    problems = []
    for s in ep["scenes"] + [b for br in ep.get("branches", {}).values() for b in br["scenes"]]:
        b = anims.BUILDERS.get(s["type"])
        if b:
            try: b({k: v for k, v in s.items() if k != "bg"})
            except Exception as e: problems.append(f"{s.get('id')}: {e}")
    # חישוב מחדש של תשובות פיתגורס בתרגול: "ניצבים x ו־y" / "יתר z וניצב x"
    for q in ep.get("practice", []):
        nums = [float(n) for n in re.findall(r"\[\[(\d+(?:\.\d+)?)\]\]", q["question"])]
        ans = re.sub(r"\D", "", q["options"][q["answer"]])
        if "ניצבים" in q["question"] and "יתר" in q["question"] and len(nums) == 2 and ans:
            if abs((nums[0] ** 2 + nums[1] ** 2) ** 0.5 - float(ans)) > 1e-9: problems.append(f"practice: {q['question']}")
        if q["question"].startswith("יתר") and len(nums) == 2 and ans:
            if abs((nums[0] ** 2 - nums[1] ** 2) ** 0.5 - float(ans)) > 1e-9: problems.append(f"practice: {q['question']}")
        # שאלה עם "calc": מחשבים מחדש את התשובה ומשווים למספר באפשרות הנכונה
        if q.get("calc"):
            if not re.fullmatch(r"[\d.+\-*/() ]+", q["calc"]):
                problems.append(f"practice: calc לא תקין {q['calc']}")
            else:
                got = eval(q["calc"], {"__builtins__": {}})
                m = re.search(r"\d+(?:\.\d+)?", q["options"][q["answer"]])
                if not m or abs(float(m.group()) - got) > 1e-9:
                    problems.append(f"practice: {q['question']} — התשובה צריכה להיות {got:g}")
    return dict(ok=not problems, problems=problems)


ASR = r'''
import sys, json, subprocess, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel(sys.argv[1], device="cpu", compute_type="int8")
out = {}
for f in json.loads(sys.stdin.read()):
    raw = subprocess.run(["ffmpeg","-v","error","-i",f,"-ac","1","-ar","16000","-f","f32le","-"], capture_output=True).stdout
    segs, _ = m.transcribe(np.frombuffer(raw, np.float32), language="he", beam_size=5)
    out[f] = " ".join(s.text.strip() for s in segs)
print(json.dumps(out, ensure_ascii=False))
'''


_UF = "אפס אחת שתיים שלוש ארבע חמש שש שבע שמונה תשע".split()
_UM = "אפס אחד שניים שלושה ארבעה חמישה שישה שבעה שמונה תשעה".split()
_TENS = {2: "עשרים", 3: "שלושים", 4: "ארבעים", 5: "חמישים", 6: "שישים", 7: "שבעים", 8: "שמונים", 9: "תשעים"}


def _he_int(n):
    """מספר שלם (0–999) במילים, בזכר ובנקבה — כדי שמתמלל שכותב '15' ייחשב כמו 'חמישה עשר'."""
    out = []
    h, r = divmod(n, 100)
    if h:
        out.append({1: "מאה", 2: "מאתיים"}.get(h, f"{_UF[h]} מאות"))
    if r == 0 and n:
        return " ".join(out)
    t, u = divmod(r, 10)
    if t == 0:
        out += [_UF[u], _UM[u], "שתי", "שני", "שתים", "שנים"]
    elif t == 1:
        out += ["עשר", "עשרה"] + ([_UF[u], _UM[u], "שתים", "שנים"] if u else [])
    else:
        out.append(_TENS[t])
        if u:
            out += [_UF[u], _UM[u]]
    return " ".join(out)


def spell_numbers(t):
    t = t.replace("%", " אחוז אחוזים ").replace("x", " איקס ").replace("X", " איקס ")
    def one(m):
        a, _, b = m.group(0).partition(".")
        words = _he_int(int(a)) if int(a) < 1000 else a
        return f" {words} נקודה {_he_int(int(b))} " if b and int(b) < 1000 else f" {words} "
    return re.sub(r"\d+(?:\.\d+)?", one, t)


def norm_words(t):
    t = re.sub(r"[^֐-׿0-9 ]", " ", t)
    return [w.lstrip("והבלמש") if len(w) > 3 else w for w in t.split()]


def check_voice(ep_dir, ep):
    model = voice.CACHE / "whisper-he"
    if not model.exists():
        return dict(ok=None, note="מתמלל עברי לא מותקן — בדיקת קריינות לא בוצעה")
    items = {}
    for s in ep["scenes"]:
        p = None
        for folder in ("voice", "voice_tts"):
            for ext in (".wav", ".m4a", ".mp3"):
                c = ep_dir / folder / f"{s.get('id')}{ext}"
                if c.exists() and not p: p = c
        if p: items[str(p)] = (s["id"], voice.spoken_text(s), "roni" if "/voice/" in str(p) else "tts")
    r = subprocess.run([str(voice.VENV_PY), "-I", "-c", ASR, str(model)], input=json.dumps(list(items)), capture_output=True, text=True)
    if r.returncode: return dict(ok=False, note=r.stderr[-500:])
    heard = json.loads(r.stdout.strip().splitlines()[-1]); rows = []
    for f, (sid, text, src) in items.items():
        want, got = norm_words(text), set(norm_words(spell_numbers(heard.get(f, ""))))
        hit = sum(1 for w in want if w in got) / max(len(want), 1)
        rows.append(dict(scene=sid, source=src, match=round(hit, 2), said=text, heard=heard.get(f, "")))
    avg = sum(r["match"] for r in rows) / max(len(rows), 1)
    return dict(ok=avg >= 0.85 and min(r["match"] for r in rows) >= 0.6, average_match=round(avg, 2), scenes=rows)


def contact_sheet(ep_dir, ep, mp4, out):
    log = ep_dir / "_build"
    frames = []
    for i, s in enumerate(ep["scenes"]):
        seg = log / f"seg{i:03d}.mp4"
        if not seg.exists(): continue
        d = float(probe(seg)["format"]["duration"]); f = log / f"qa{i:03d}.jpg"
        sh(["ffmpeg", "-y", "-v", "error", "-ss", str(max(0.1, d * 0.72)), "-i", str(seg), "-frames:v", "1", "-vf", "scale=480:-2", str(f)])
        frames.append(str(f))
    sh(["ffmpeg", "-y", "-v", "error", *sum([["-i", f] for f in frames], []), "-filter_complex",
        f"{''.join(f'[{k}:v]' for k in range(len(frames)))}xstack=inputs={len(frames)}:layout=" +
        "|".join(f"{(k % 4) * 480}_{(k // 4) * 270}" for k in range(len(frames))) + ":fill=black", str(out)])
    return out


def check_gif(gif):
    if not gif.exists(): return dict(ok=None, note="אין GIF")
    info = probe(gif); n = sh(["ffprobe", "-v", "error", "-count_frames", "-select_streams", "v:0", "-show_entries",
                                "stream=nb_read_frames", "-of", "csv=p=0", str(gif)]).stdout.strip()
    return dict(ok=int(n or 0) > 10, frames=int(n or 0), size_mb=round(gif.stat().st_size / 1e6, 2))


PLAYER_TEST = r'''
const {chromium}=require('playwright');
(async()=>{const file=process.argv[2];const res={};let b;
 try{b=await chromium.launch()}catch(e){b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'})}
 for(const [name,vp] of [['phone',{width:390,height:844}],['desktop',{width:1280,height:800}]]){
  const r={errors:[]};const pg=await b.newPage({viewport:vp});pg.on('pageerror',e=>r.errors.push(String(e)));
  await pg.goto('file://'+file);await pg.waitForTimeout(500);
  r.rtl=await pg.evaluate(()=>getComputedStyle(document.body).direction);
  r.canPlay=await pg.evaluate(()=>document.createElement('video').canPlayType('video/mp4; codecs="avc1.42E01E"'));
  await pg.fill('#name','בדיקה');
  // 1. סרט רציף: לא עוצר באמצע, בסוף מגיע תרגול
  await pg.click('#goFilm');await pg.waitForTimeout(1200);
  r.film_playing=await pg.evaluate(()=>!document.getElementById('vid').paused);
  const dec=await pg.evaluate(()=>D.decisions.map(d=>d.t));
  await pg.evaluate(t=>{const v=document.getElementById('vid');v.currentTime=t+0.5},dec[0]||5);await pg.waitForTimeout(1200);
  r.film_no_stop_at_decision=await pg.evaluate(()=>!document.getElementById('vid').paused&&!document.getElementById('choice').classList.contains('on'));
  await pg.evaluate(()=>{const v=document.getElementById('vid');v.currentTime=v.duration-0.4});await pg.waitForTimeout(2500);
  r.practice_after_film=await pg.evaluate(()=>document.getElementById('sPractice').classList.contains('on'));
  // 2. תרגול: טעות → רמז ספציפי, נכון → ממשיך
  const P=await pg.evaluate(()=>D.practice.map(q=>({a:q.answer,h:q.hints})));r.practice=[];
  for(let i=0;i<P.length;i++){const wrong=P[i].a==0?1:0;
   await pg.click(`#popts .opt:nth-child(${wrong+1})`);const fb=await pg.textContent('#pfb');
   const expect=P[i].h[wrong].replace(/\{\{|\}\}|\[\[|\]\]/g,'').slice(0,12);
   await pg.click(`#popts .opt:nth-child(${P[i].a+1})`);const ok=await pg.isVisible('#pnext');
   r.practice.push({wrong_hint_specific:fb.includes(expect),next_after_correct:ok});await pg.click('#pnext')}
  r.end_score=await pg.textContent('#endTxt');
  // 3. הסיפור שלך: עוצר בהחלטה, טעות מנגנת ענף וחוזרת, נכון ממשיך
  await pg.click('#again');await pg.click('#goStory');await pg.waitForTimeout(800);
  await pg.evaluate(t=>{document.getElementById('vid').currentTime=t-1.0},dec[0]);await pg.waitForTimeout(2600);
  r.story_paused_at_choice=await pg.evaluate(()=>document.getElementById('vid').paused&&document.getElementById('choice').classList.contains('on'));
  const d0=await pg.evaluate(()=>({c:D.decisions[0].correct,n:D.decisions[0].options.length}));const w=d0.c==0?d0.n-1:0;
  await pg.click(`#copts .copt:nth-child(${w+1})`);await pg.waitForTimeout(900);
  r.branch_playing=await pg.evaluate(()=>{const b=document.getElementById('bvid');return b.style.display=='block'&&!b.paused});
  await pg.evaluate(()=>{const b=document.getElementById('bvid');b.currentTime=b.duration-0.2});await pg.waitForTimeout(1500);
  r.back_to_choice_with_hint=await pg.evaluate(()=>document.getElementById('choice').classList.contains('on')&&document.getElementById('cfb').textContent.length>5);
  await pg.click(`#copts .copt:nth-child(${d0.c+1})`);await pg.waitForTimeout(1200);
  r.story_resumed=await pg.evaluate(()=>!document.getElementById('vid').paused);
  // 4. מפת טעויות
  r.log_rows=await pg.evaluate(()=>JSON.parse(localStorage.getItem('rms_log_'+D.id)||'[]').length);
  await pg.evaluate(()=>{document.getElementById('vid').pause()});await pg.evaluate(()=>show('sHome'));await pg.click('#goTeacher');
  r.teacher_table=await pg.evaluate(()=>document.querySelectorAll('#tsum tr').length);
  await pg.screenshot({path:file.replace(/\.html$/,'')+'_qa_'+name+'.png'});
  res[name]=r;await pg.close()}
 await b.close();console.log(JSON.stringify(res))})();
'''


def check_player(html_path):
    if not html_path.exists(): return dict(ok=None, note="אין נגן 2.0")
    js = HERE / "_qa_player.cjs"; js.write_text(PLAYER_TEST)
    env = dict(os.environ, NODE_PATH=sh(["npm", "root", "-g"]).stdout.strip())
    r = subprocess.run(["node", str(js), str(html_path.resolve())], capture_output=True, text=True, env=env, timeout=600)
    js.unlink()
    if r.returncode: return dict(ok=False, note=r.stderr[-800:])
    res = json.loads(r.stdout.strip().splitlines()[-1]); ok = True
    for name, x in res.items():
        flags = [x["rtl"] == "rtl", x["film_playing"], x["film_no_stop_at_decision"], x["practice_after_film"],
                 all(p["wrong_hint_specific"] and p["next_after_correct"] for p in x["practice"]), x["story_paused_at_choice"],
                 x["branch_playing"], x["back_to_choice_with_hint"], x["story_resumed"], x["log_rows"] > 0,
                 x["teacher_table"] > 1, not x["errors"]]
        x["passed"] = all(flags); ok &= x["passed"]
    return dict(ok=ok, **res)


def main(ep_dir):
    ep_dir = Path(ep_dir).resolve(); ep = json.loads((ep_dir / "episode.json").read_text(encoding="utf-8"))
    name = ep.get("output", "episode"); mp4 = ep_dir / f"{name}.mp4"
    rep = dict(video=check_video(mp4), math=check_math(ep), gif=check_gif(ep_dir / f"{name}.gif"),
               vertical=check_video(ep_dir / f"{name}_vertical.mp4") if (ep_dir / f"{name}_vertical.mp4").exists() else None,
               voice=check_voice(ep_dir, ep), player=check_player(ep_dir / f"{name}_studio.html"))
    contact_sheet(ep_dir, ep, mp4, ep_dir / "qa_contact.jpg")
    (ep_dir / "qa_report.json").write_text(json.dumps(rep, ensure_ascii=False, indent=1), encoding="utf-8")
    mark = lambda v: "✅" if v is True else ("❌" if v is False else "—")
    lines = [f"# בדיקת איכות: {ep.get('title', name)}", "",
             f"- סרט MP4: {mark(rep['video']['ok'])} {rep['video']['size']}, {rep['video']['seconds']} שניות, שמע: {rep['video']['audio']}",
             f"- מתמטיקה: {mark(rep['math']['ok'])} {'; '.join(rep['math']['problems'])}",
             f"- קריינות (תמלול): {mark(rep['voice'].get('ok'))} התאמה ממוצעת {rep['voice'].get('average_match')}",
             f"- GIF: {mark(rep['gif'].get('ok'))} {rep['gif'].get('frames')} פריימים",
             f"- נגן 2.0 (טלפון + מחשב): {mark(rep['player'].get('ok'))}",
             f"- גרסה אנכית: {mark(rep['vertical']['ok'] if rep['vertical'] else None)}",
             "- דף פריימים לבדיקה בעין: qa_contact.jpg"]
    (ep_dir / "qa_report.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("\n".join(lines))
    return rep


if __name__ == "__main__":
    main(sys.argv[1])
