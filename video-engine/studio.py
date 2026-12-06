#!/usr/bin/env python3
"""מנוע הווידאו של רוני — גרסה 3.
סוגי סצנות: image · clip · card · numberline · equation · distribute · think · freeze · ask
תוספות: קול מנוקה, צלילים, קריוקי, מוזיקה שמתרחקת מהקול, שער, גרסה אנכית, נגן אינטראקטיבי.
שימוש:  python3 studio.py <episode_folder>
"""
import json, subprocess, sys, shutil, html, re
from pathlib import Path
import anims, sfx, extras

ROOT = Path(__file__).parent
W, H, FPS = 1920, 1080, 30
PAD, FADE = 0.6, 0.3
VOICE_DELAY = 0.25
VOICE_CLEAN = "highpass=f=80,lowpass=f=11000,afftdn=nf=-25,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5:LRA=9"
ENC = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p"]

def run(cmd, inp=None):
    r = subprocess.run(cmd, capture_output=True, input=inp)
    if r.returncode != 0:
        sys.exit("ffmpeg error:\n" + " ".join(map(str, cmd))[:600] + "\n" + r.stderr.decode()[-1500:])
    return r

def probe(p, what="format=duration"):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", what, "-of", "csv=p=0", str(p)],
                       capture_output=True, text=True)
    return r.stdout.strip()

def duration(p): return float(probe(p))
def has_audio(p):
    return bool(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index",
                                "-of", "csv=p=0", str(p)], capture_output=True, text=True).stdout.strip())

# ---------- צילום עמודי HTML ----------
class Camera:
    def __enter__(self):
        from playwright.sync_api import sync_playwright
        self.pw = sync_playwright().start(); self.b = self.pw.chromium.launch()
        self.pg = self.b.new_page(viewport={"width": W, "height": H}); return self
    def __exit__(self, *a): self.b.close(); self.pw.stop()

    def load(self, html_doc, path):
        path.write_text(html_doc, encoding="utf-8")
        self.pg.goto(f"file://{path}"); self.pg.evaluate("document.fonts.ready"); self.pg.wait_for_timeout(100)

    def still(self, html_doc, path, out, transparent=False):
        self.load(html_doc, path); self.pg.screenshot(path=str(out), omit_background=transparent)

    def animate(self, html_doc, path, out, dur=None):
        """מצלם draw(t) פריים-פריים ל-MP4. מחזיר (אורך טבעי, אירועי צליל)."""
        self.load(html_doc, path)
        nat = self.pg.evaluate("window.NATURAL"); events = self.pg.evaluate("window.EVENTS || []")
        d = max(dur or 0, nat); n = int(round(d * FPS))
        ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-r", str(FPS),
                               "-i", "-", *ENC, str(out)], stdin=subprocess.PIPE)
        for f in range(n):
            self.pg.evaluate(f"draw({f / FPS})")
            ff.stdin.write(self.pg.screenshot(type="jpeg", quality=92))
        ff.stdin.close(); ff.wait()
        return nat, events

# ---------- תזמון מילים לקריוקי ----------
def speech_spans(voice):
    r = subprocess.run(["ffmpeg", "-i", str(voice), "-af", "silencedetect=n=-35dB:d=0.25", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    total = duration(voice); spans, cur = [], 0.0
    for m in re.finditer(r"silence_(start|end): ([\d.]+)", r):
        kind, v = m.group(1), float(m.group(2))
        if kind == "start":
            if v - cur > 0.15: spans.append((cur, v))
        else: cur = v
    if total - cur > 0.15: spans.append((cur, total))
    return spans or [(0, total)]

def tokenize(text):
    out = []
    for tok in re.findall(r"\[\[.*?\]\]|\S+", text):
        if tok.startswith("[["): out.append("[[" + html.escape(tok[2:-2]) + "]]")
        else: out.append(html.escape(tok))
    return out

def word_times(words, spans):
    weights = [len(re.sub(r"\[\[|\]\]", "", w)) + 2 for w in words]
    total_w = sum(weights); total_s = sum(b - a for a, b in spans)
    times, acc = [], 0.0
    def at(x):  # מיקום בזמן הדיבור -> זמן אמיתי
        for a, b in spans:
            if x <= b - a: return a + x
            x -= b - a
        return spans[-1][1]
    for w in weights:
        s0 = acc / total_w * total_s; acc += w; s1 = acc / total_w * total_s
        times.append((at(s0), at(s1)))
    return times

def build_karaoke(cam, text, voice_clean, d, work, i):
    words = tokenize(text); times = word_times(words, speech_spans(voice_clean))
    chunks, cur = [], []
    for k, w in enumerate(words):
        cur.append(k)
        if len(cur) >= 6 or re.search(r"[.,?!:]$", re.sub(r"\]\]$", "", w)): chunks.append(cur); cur = []
    if cur: chunks.append(cur)
    states = []  # (png, start)
    blank = work / f"k{i}_blank.png"; cam.still(anims.head().replace(
        "background:radial-gradient(circle at 50% 35%,#1b2233,#07090d)", "background:transparent") + "</body></html>",
        work / "k.html", blank, True)
    states.append((blank, 0.0))
    for c, ch in enumerate(chunks):
        for j, k in enumerate(ch):
            png = work / f"k{i}_{c}_{j}.png"
            cam.still(anims.karaoke_state([words[q] for q in ch], j), work / "k.html", png, True)
            states.append((png, times[k][0] + VOICE_DELAY))
        states.append((blank, times[ch[-1]][1] + VOICE_DELAY + 0.35))
    states.sort(key=lambda s: s[1])
    lst = work / f"k{i}.txt"; lines = []
    for n, (png, st) in enumerate(states):
        nxt = states[n + 1][1] if n + 1 < len(states) else d
        if nxt - st > 0.01: lines.append(f"file '{png.name}'\nduration {nxt - st:.3f}\n")
    lines.append(f"file '{states[-1][0].name}'\n")
    lst.write_text("".join(lines))
    out = work / f"k{i}.mov"
    run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-vf", f"fps={FPS},format=rgba",
         "-c:v", "png", "-t", str(d), str(out)])
    return out

# ---------- תנועת מצלמה על תמונה ----------
def motion_filter(kind, frames):
    z = {"zoom_in": "1+0.12*on/{n}", "zoom_out": "1.12-0.12*on/{n}"}.get(kind, "1.10").format(n=frames)
    x = {"pan_left": "(iw-iw/zoom)*(1-on/{n})", "pan_right": "(iw-iw/zoom)*on/{n}"}.get(
        kind, "iw/2-(iw/zoom/2)").format(n=frames)
    return (f"scale=3840:2160:force_original_aspect_ratio=increase,crop=3840:2160,"
            f"zoompan=z='{z}':x='{x}':y='ih/2-(ih/zoom/2)':d={frames}:s={W}x{H}:fps={FPS}")

CARD_STYLE = {"title": "", "math": "color:#ffd166;", "question": "background:linear-gradient(135deg,#1d3557,#0b0c10);",
              "hero": "background:radial-gradient(circle at 50% 40%,#3d2b1f,#0b0c10);color:#f4e4c1;",
              "missing": "background:#444;color:#ddd;"}

def card_html(text, style, sub="", bg=None):
    t = anims.heb(text)
    if style == "math": t = f'<span class="m">{t}</span>'
    size = 150 if style == "math" else 96
    s = f"<div style='font-size:58px;opacity:.92;margin-top:40px'>{html.escape(sub)}</div>" if sub else ""
    cs = CARD_STYLE[style] if not bg else "color:#ffd166;text-shadow:0 0 30px rgba(255,209,102,.6),0 4px 12px #000;"
    return anims.head() + (anims._bg({"bg": bg}, dim=0.5, blur=5) if bg else "") + (f"<div style='position:absolute;inset:0;{cs}display:flex;flex-direction:column;"
                           f"align-items:center;justify-content:center;text-align:center;padding:120px'>"
                           f"<div style='font-size:{size}px;font-weight:800;line-height:1.25'>{t}</div>{s}</div></body></html>")

def caption_html(text):
    return anims.karaoke_state(tokenize(text), -1)

# ---------- בניית סצנה ----------
def build_scene(cam, ep_dir, s, i, work, sfx_dir):
    typ = s["type"]
    voice = ep_dir / s["voice"] if s.get("voice") else None
    vclean = None
    if voice and voice.exists():
        vclean = work / f"v{i}.wav"
        run(["ffmpeg", "-y", "-i", str(voice), "-af", VOICE_CLEAN, "-ar", "48000", "-ac", "2", str(vclean)])
    vlen = duration(vclean) + PAD + VOICE_DELAY if vclean else 0
    src = ep_dir / s["file"] if s.get("file") else None
    missing = typ in ("image", "clip") and not (src and src.exists())
    if typ == "freeze" and not (src and src.exists()): missing = True
    base = work / f"base{i}.mp4"; events = list(s.get("sfx_events", []))
    want = max(vlen, s.get("min_sec", 4))

    if missing:
        typ = "card"; s = {**s, "text": f"חסר: {s.get('file', '?')}", "style": "missing", "sub": s.get("note", "")}
    if typ == "clip":
        clen = duration(src); d = max(want, clen)
        run(["ffmpeg", "-y", "-i", str(src), "-vf",
             f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS},"
             f"tpad=stop_mode=clone:stop_duration={d}", "-t", str(d), "-an", *ENC, str(base)])
    elif typ in ("image", "card", "ask"):
        d = want if typ != "ask" else max(want, s.get("min_sec", 6))
        if typ == "ask":
            img = work / f"ask{i}.png"; cam.still(extras.ask_html(s), work / "c.html", img); mv = "none"
        elif typ == "card":
            img = work / f"card{i}.png"; cam.still(card_html(s["text"], s.get("style", "title"), s.get("sub", ""), s.get("bg")),
                                                   work / "c.html", img)
            mv = s.get("motion", "none")
        else:
            img, mv = src, s.get("motion", "zoom_in")
        vf = motion_filter(mv, int(d * FPS)) if mv != "none" else f"scale={W}:{H},fps={FPS}"
        run(["ffmpeg", "-y", "-loop", "1", "-i", str(img), "-vf", vf, "-t", str(d), *ENC, str(base)])
    elif typ in anims.BUILDERS:
        nat, ev = cam.animate(anims.BUILDERS[typ](s), work / "a.html", base, want); d = max(want, nat); events += ev
    elif typ == "freeze":
        frame = work / f"fr{i}.png"
        if src.suffix.lower() in (".mp4", ".mov", ".webm"):
            at = s.get("at", max(0, duration(src) - 0.1))
            run(["ffmpeg", "-y", "-ss", str(at), "-i", str(src), "-frames:v", "1", str(frame)])
        else: shutil.copy(src, frame)
        nat, ev = cam.animate(anims.freeze(s, frame), work / "a.html", base, want); d = max(want, nat); events += ev
    else:
        sys.exit(f"סוג סצנה לא מוכר: {typ}")

    # שכבת כתוביות
    overlay = None
    if s.get("karaoke") and s.get("say") and vclean:
        overlay = build_karaoke(cam, s["say"], vclean, d, work, i)
    elif s.get("caption"):
        overlay = work / f"cap{i}.png"; cam.still(caption_html(s["caption"]), work / "c.html", overlay, True)

    # הרכבת המקטע: וידאו + כתוביות + שמע (קטע, קול, צלילים)
    out = work / f"seg{i:03d}.mp4"
    cmd = ["ffmpeg", "-y", "-i", str(base)]; n = 1; fc = []
    v = "[0:v]"
    if overlay:
        cmd += (["-loop", "1"] if overlay.suffix == ".png" else []) + ["-i", str(overlay)]
        fc.append(f"{v}[{n}:v]overlay=0:0:shortest=0:eof_action=pass[ov]"); v = "[ov]"; n += 1
    fc.append(f"{v}trim=0:{d},setpts=PTS-STARTPTS,fade=in:0:d={FADE},fade=out:st={d - FADE}:d={FADE},format=yuv420p[v]")
    amix = []
    cmd += ["-f", "lavfi", "-t", str(d), "-i", "anullsrc=r=48000:cl=stereo"]; amix.append(f"[{n}:a]"); n += 1
    if typ == "clip" and s.get("keep_clip_audio", True) and has_audio(src):
        cmd += ["-i", str(src)]; fc.append(f"[{n}:a]volume={s.get('clip_volume', 0.35)},aresample=48000[ca]"); amix.append("[ca]"); n += 1
    if vclean:
        ms = int(VOICE_DELAY * 1000)
        cmd += ["-i", str(vclean)]; fc.append(f"[{n}:a]adelay={ms}|{ms}[va]"); amix.append("[va]"); n += 1
    if s.get("sfx_auto", True) or s.get("sfx_events"):
        for k, (t, name) in enumerate(events):
            if t >= d: continue
            ms = int(t * 1000); vol = s.get("sfx_volume", 0.45)
            cmd += ["-i", str(sfx_dir / f"{name}.wav")]
            fc.append(f"[{n}:a]volume={vol},adelay={ms}|{ms}[s{k}]"); amix.append(f"[s{k}]"); n += 1
    fc.append(f"{''.join(amix)}amix=inputs={len(amix)}:duration=first:normalize=0[a]")
    cmd += ["-filter_complex", ";".join(fc), "-map", "[v]", "-map", "[a]", "-t", str(d),
            *ENC, "-c:a", "aac", "-b:a", "192k", "-ar", "48000", str(out)]
    run(cmd)
    return out, d, missing

def build(ep_dir):
    ep_dir = Path(ep_dir).resolve(); ep = json.loads((ep_dir / "episode.json").read_text(encoding="utf-8"))
    work = ep_dir / "_build"; shutil.rmtree(work, ignore_errors=True); work.mkdir()
    sfx_dir = sfx.write_all(work / "sfx")
    segs, total, starts = [], 0.0, []
    with Camera() as cam:
        for i, s in enumerate(ep["scenes"]):
            out, d, miss = build_scene(cam, ep_dir, s, i, work, sfx_dir)
            starts.append(total); segs.append(out); total += duration(out)
            print(f"  scene {i + 1}/{len(ep['scenes'])} ({s.get('id', '')}, {s['type']}): {d:.1f}s" + ("  MISSING" if miss else ""))
        lst = work / "list.txt"; lst.write_text("".join(f"file '{p.name}'\n" for p in segs))
        joined = work / "joined.mp4"
        run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(joined)])
        name = ep.get("output", "episode"); final = ep_dir / (name + ".mp4")
        music = None
        if ep.get("music") == "auto":
            music = extras.make_music(work / "music.wav", total + 1, ep.get("music_bpm", 72))
        elif ep.get("music"):
            music = ep_dir / ep["music"]
        if music and music.exists():
            run(["ffmpeg", "-y", "-i", str(joined), "-stream_loop", "-1", "-i", str(music), "-filter_complex",
                 extras.music_mix_filter(total, ep.get("music_volume", 0.35)),
                 "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", str(final)])
        else:
            shutil.copy(joined, final)
        outs = ep.get("outputs", ["cover", "vertical", "interactive"]); title = ep.get("title", name)
        # תמונת שער: פריים מסצנה שנבחרה + כותרת + שאלת פיתיון
        cv = ep.get("cover", {}); cover = None
        if "cover" in outs or "interactive" in outs:
            k = cv.get("scene", 0); fr = work / "cover_bg.png"
            run(["ffmpeg", "-y", "-ss", str(min(1.5, duration(segs[k]) / 2)), "-i", str(work / f"base{k}.mp4"),
                 "-frames:v", "1", str(fr)])
            cpng = work / "cover.png"
            cam.pg.set_viewport_size({"width": 1280, "height": 720})
            cam.still(extras.cover_html(fr, cv.get("title", title), cv.get("hook", ""), ep.get("series", "")),
                      work / "cv.html", cpng)
            cam.pg.set_viewport_size({"width": W, "height": H})
            cover = ep_dir / (name + "_cover.jpg")
            run(["ffmpeg", "-y", "-i", str(cpng), "-q:v", "3", str(cover)])
        if "vertical" in outs:
            ov = work / "vert.png"
            cam.pg.set_viewport_size({"width": 1080, "height": 1920})
            cam.still(extras.vertical_overlay_html(ep.get("vertical_title", title)), work / "vo.html", ov, True)
            cam.pg.set_viewport_size({"width": W, "height": H})
            extras.make_vertical(final, ov, ep_dir / (name + "_vertical.mp4"), ENC)
    if "interactive" in outs:
        qs = [dict(t=round(starts[i] + 0.8, 2), question=s["question"], options=s["options"], answer=s["answer"],
                   hints=s.get("hints", []), why=s.get("why", ""))
              for i, s in enumerate(ep["scenes"]) if s["type"] == "ask"]
        extras.make_player(final, cover, qs, title, ep_dir / (name + "_interactive.html"))
    print(f"DONE: {final.name} ({total / 60:.1f} min) + {', '.join(outs)}")
    return final

if __name__ == "__main__":
    build(sys.argv[1] if len(sys.argv) > 1 else ".")
