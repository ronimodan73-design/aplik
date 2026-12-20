"""תוספות למנוע (גרסה 3):
1. ask      — סצנת שאלה (בסרטון רגיל: כרטיס שאלה; בנגן האינטראקטיבי: עצירה + כפתורים + רמז צבעוני)
2. music    — מוזיקת רקע מקורית (music:"auto") שמתרחקת לבד כשרוני מדברת (ducking)
3. cover    — תמונת שער לכל פרק (לוואטסאפ ולנגן)
4. vertical — גרסה אנכית 9:16 לטלפון מאותו תסריט
5. player   — קובץ HTML אחד, עובד בלי אינטרנט, עם הסרטון בתוכו
"""
import json, html, base64, subprocess, wave
from pathlib import Path
import numpy as np
import anims

LETTERS = ["א", "ב", "ג", "ד"]
OPT_COLORS = ["#cfd8e3"] * 4  # ניטרלי: לצבע בתשובות אין משמעות (כלל קשב: צבע רק עם משמעות)

# ---------- 1. כרטיס שאלה (לגרסת ה-MP4) ----------
def ask_html(s):
    opts = "".join(
        f"<div class='o' style='border-color:{OPT_COLORS[i]}'><b style='background:{OPT_COLORS[i]}'>{LETTERS[i]}</b>"
        f"<span>{anims.heb(o)}</span></div>" for i, o in enumerate(s["options"]))
    css = """.h{position:absolute;top:60px;width:100%;text-align:center;font-size:56px;font-weight:800;color:#ffd166}
.q{position:absolute;top:160px;left:140px;right:140px;text-align:center;font-size:78px;font-weight:800;line-height:1.3}
.os{position:absolute;top:420px;left:200px;right:200px;display:grid;grid-template-columns:1fr 1fr;gap:40px}
.o{display:flex;align-items:center;gap:30px;border:5px solid;border-radius:28px;padding:22px 34px;font-size:64px;font-weight:800;background:rgba(255,255,255,.04)}
.o b{display:inline-flex;width:84px;height:84px;border-radius:50%;align-items:center;justify-content:center;color:#0b0c10;font-size:52px;flex:none}"""
    return anims.head(css) + anims._bg(s, dim=0.45, blur=8) + f"""<div class="h">❓ שאלה לכם — עצרו וענו</div>
<div class="q">{anims.heb(s['question'])}</div><div class="os">{opts}</div></body></html>"""

# ---------- 2. מוזיקה מקורית + התרחקות מהקול ----------
def make_music(out, seconds, bpm=72):
    """פד רך + ארפג'ו פסנתר עדין, אקורדים Am-F-C-G. מסונתז — בלי זכויות יוצרים."""
    sr = 48000; n = int(sr * seconds); t = np.arange(n) / sr
    beat = 60 / bpm; bar = beat * 4
    chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
    f = lambda m: 440 * 2 ** ((m - 69) / 12)
    pad = np.zeros(n); arp = np.zeros(n)
    for k in range(int(seconds / bar) + 1):
        ch = chords[k % 4]; a = int(k * bar * sr); b = min(n, int((k + 1) * bar * sr))
        if a >= n: break
        seg = t[a:b] - t[a]; env = np.minimum(1, seg / 0.8) * np.minimum(1, (bar - seg) / 0.8)
        for m in ch:
            pad[a:b] += env * (np.sin(2 * np.pi * f(m) * seg) + 0.3 * np.sin(2 * np.pi * f(m) * 2.003 * seg))
        for j in range(8):  # שמיניות
            s0 = a + int(j * beat / 2 * sr); s1 = min(n, s0 + int(beat * 1.5 * sr))
            if s0 >= n: break
            m = ch[[0, 1, 2, 1][j % 4]] + 12; u = t[s0:s1] - t[s0]
            arp[s0:s1] += np.exp(-u * 4) * np.sin(2 * np.pi * f(m) * u) * 0.5
    y = 0.18 * pad / 3 + 0.22 * arp
    fade = np.minimum(1, np.minimum(t / 2, (seconds - t) / 3)); y *= fade
    y = np.int16(np.clip(y, -1, 1) * 32767); st = np.stack([y, y], 1)
    with wave.open(str(out), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes(st.tobytes())
    return out

def music_mix_filter(total, vol):
    """[0:a]=קול+צלילים, [1:a]=מוזיקה. המוזיקה יורדת לבד כשמדברים וחוזרת בשקט."""
    return (f"[0:a]asplit=2[key][main];[1:a]volume={vol},afade=out:st={max(total - 3, 0)}:d=3[m];"
            f"[m][key]sidechaincompress=threshold=0.015:ratio=10:attack=15:release=450:makeup=1[md];"
            f"[main][md]amix=inputs=2:duration=first:normalize=0[a]")

# ---------- 3. תמונת שער ----------
def cover_html(bg_png, title, hook="", series="", W=1280, H=720):
    bg = f"background:url('file://{bg_png}') center/cover" if bg_png else "background:#1b2233"
    hk = f"<div class='hk'><span class='m'>{html.escape(hook)}</span></div>" if hook else ""
    return anims.head(f"""html,body{{width:{W}px;height:{H}px}}
.bg{{position:absolute;inset:0;{bg};filter:saturate(1.15)}}
.sh{{position:absolute;inset:0;background:linear-gradient(0deg,rgba(7,9,13,.95) 8%,rgba(7,9,13,.35) 55%,rgba(7,9,13,.1))}}
.se{{position:absolute;top:34px;right:40px;font-size:30px;font-weight:800;background:#ffd166;color:#0b0c10;padding:6px 22px;border-radius:40px}}
.ti{{position:absolute;bottom:{int(H*.2)}px;right:50px;left:50px;font-size:{int(W/14)}px;font-weight:800;line-height:1.15;text-shadow:0 4px 20px #000}}
.hk{{position:absolute;bottom:{int(H*.06)}px;right:50px;font-size:{int(W/22)}px;color:#ffd166;font-weight:800}}
.cr{{position:absolute;bottom:{int(H*.06)}px;left:40px;font-size:24px;opacity:.85}}""") + f"""
<div class="bg"></div><div class="sh"></div><div class="se">{html.escape(series or 'שחקים')}</div>
<div class="ti">{anims.heb(title)}</div>{hk}<div class="cr">ערכה: רוני מודן · שחקים</div></body></html>"""

# ---------- 4. גרסה אנכית ----------
def vertical_overlay_html(title):
    return anims.head("""html,body{width:1080px;height:1920px;background:transparent}
.t{position:absolute;top:150px;left:60px;right:60px;text-align:center;font-size:76px;font-weight:800;line-height:1.2;text-shadow:0 4px 18px #000}
.s{position:absolute;top:70px;width:100%;text-align:center}.s span{font-size:34px;font-weight:800;background:#ffd166;color:#0b0c10;padding:6px 26px;border-radius:40px}
.c{position:absolute;bottom:120px;width:100%;text-align:center;font-size:34px;opacity:.85}""").replace(
        "background:radial-gradient(circle at 50% 35%,#1b2233,#07090d)", "background:transparent") + f"""
<div class="s"><span>שחקים</span></div><div class="t">{anims.heb(title)}</div>
<div class="c">ערכה: רוני מודן · שחקים</div></body></html>"""

def make_vertical(src, overlay_png, out, enc):
    fc = ("[0:v]split[a][b];[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,"
          "boxblur=40:6,eq=brightness=-0.22[bg];[b]scale=1080:-2[fg];[bg][fg]overlay=0:(H-h)/2[x];"
          "[x][1:v]overlay=0:0,format=yuv420p[v]")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(src), "-loop", "1", "-i", str(overlay_png),
                    "-filter_complex", fc, "-map", "[v]", "-map", "0:a", "-shortest", *enc, "-c:a", "copy", str(out)],
                   check=True)
    return out

# ---------- 4ב. מיתוג בתוך הסרטון ----------
BRAND_LOGO = Path(__file__).parent / "brand" / "logo.png"

def brand_overlay_html(W=1920, H=1080):
    """לוגו שחקים קטן בפינה השמאלית העליונה + "ערכה: רוני מודן". שקוף, מעל כל הסרטון."""
    logo = f"<img src='file://{BRAND_LOGO}' style='width:{int(W*0.07)}px;display:block;margin:0 auto 4px'>" if BRAND_LOGO.exists() else ""
    return anims.head(f"""html,body{{width:{W}px;height:{H}px;background:transparent}}
.b{{position:absolute;top:{int(H*0.03)}px;left:{int(W*0.02)}px;text-align:center;opacity:.82;
background:rgba(7,9,13,.35);padding:8px 14px 6px;border-radius:14px}}
.b div{{font-size:{int(H*0.022)}px;font-weight:700;color:#fff;text-shadow:0 2px 6px #000}}""").replace(
        "background:radial-gradient(circle at 50% 35%,#1b2233,#07090d)", "background:transparent") + f"""
<div class="b">{logo}<div>ערכה: רוני מודן</div></div></body></html>"""

# ---------- 5. נגן אינטראקטיבי ----------
PLAYER = (Path(__file__).parent / "player.html")

def make_player(video, cover, questions, title, out):
    vb = base64.b64encode(Path(video).read_bytes()).decode()
    cb = base64.b64encode(Path(cover).read_bytes()).decode() if cover else ""
    page = PLAYER.read_text(encoding="utf-8")
    page = (page.replace("__TITLE__", html.escape(title))
                .replace("__QUESTIONS__", json.dumps(questions, ensure_ascii=False))
                .replace("__POSTER__", f"data:image/jpeg;base64,{cb}" if cb else "")
                .replace("__VIDEO_B64__", vb))
    Path(out).write_text(page, encoding="utf-8")
    return out


# ---------- 2.0: GIF מונפש (פלטה מותאמת, בלי פסים) ----------
def make_gif(src, out, width=720, fps=12, start=0, seconds=None):
    """GIF מתוך סצנה מוכנה. palettegen + paletteuse = צבעים נקיים וקובץ קטן."""
    t = ["-t", str(seconds)] if seconds else []
    vf = f"fps={fps},scale={width}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=sierra2_4a"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", str(start), *t, "-i", str(src), "-vf", vf, "-loop", "0", str(out)],
                   check=True)
    return out
