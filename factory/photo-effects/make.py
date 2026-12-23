#!/usr/bin/env python3
"""python3 make.py list      רשימת האפקטים
python3 make.py preview   out/preview.jpg: דף תמונות אחד, לאישור לפני הסרטון
python3 make.py video     out/video.mp4
אפשר להוסיף נתיב לקובץ הגדרות אחר: python3 make.py video other.json"""
import sys, os, json, glob, subprocess, cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
import fx
from fx import W, H, FX, Photo, ease, seg, clamp
HERE = os.path.dirname(os.path.abspath(__file__)); FPS = 30
FONT = os.path.join(HERE, '../class-video/fonts/Rubik-700.ttf')
CALM = ['glass', 'wall3d', 'window', 'flight', 'strips', 'fan', 'blinds', 'puzzle', 'frames']


SOFT = ['fade', 'gentle', 'mosaic', 'glow', 'gate', 'window']


def load(path):
    c = json.load(open(path, encoding='utf8')); fx.CALM[0] = bool(c.get('calm')); base = os.path.dirname(os.path.abspath(path)); d = os.path.join(base, c.get('photos_dir', 'photos'))
    ph = c.get('photos') or [{'file': os.path.basename(f)} for f in sorted(glob.glob(d + '/*')) if f.lower().endswith(('.jpg', '.jpeg', '.png', '.webp'))]
    ph = [{'file': x} if isinstance(x, str) else x for x in ph]
    if len(ph) < 2: sys.exit('צריך לפחות 2 תמונות בתיקייה ' + d)
    miss = [x['file'] for x in ph if not os.path.exists(os.path.join(d, x['file']))]
    if miss: sys.exit('חסרות תמונות: ' + ', '.join(miss))
    n = len(ph) - 1; e = c.get('effects', 'auto'); e = [] if e == 'auto' else list(e); bad = [x for x in e if x not in FX]
    if bad: sys.exit('אין אפקט בשם: ' + ', '.join(bad) + '. הרשימה: python3 make.py list')
    if c.get('calm'):  # מצב רגוע: רק מעברים שלא מסחררים. לפני הסוף, קיר של כולם
        e = [x if x in SOFT else 'gentle' for x in e][:n]
        while len(e) < n: e.append('mosaic' if len(e) == n - 1 and n > 5 and 'mosaic' not in e else 'gentle' if len(e) % 3 == 2 else 'fade')
    pool = [x for x in CALM if x not in e]; i = 0
    while len(e) < n:
        if len(e) == n - 1 and n > 2 and 'glow' not in e: e.append('glow'); break   # לפני התמונה האחרונה: אור חם
        q = pool or CALM; x = q[i % len(q)]; i += 1
        e.append(x if x != (e[-1] if e else '') else q[i % len(q)])
    e = e[:n]; beat = 60 / c['bpm'] if c.get('bpm') else 0; R = lambda s: max(1, round(s / beat)) * beat if beat else s
    T = []; t = 0
    def add(kind, dur, **k):
        nonlocal t; T.append(dict(kind=kind, t=t, dur=dur, **k)); t += dur
    for k, x in enumerate(ph):
        sec = x.get('sec') or max(c.get('hold', 1.6), len(x.get('caption', '')) * .11 + 1 if x.get('caption') else 0)
        if k == 0 and c.get('title'): sec = max(sec, 2.6)
        add('hold', R(sec), i=k)
        if k < n: add('fx', R(FX[e[k]][2] * c.get('slow', 1) * (1.6 if c.get('calm') and e[k] in ('gate', 'glow') else 1)), i=k, name=e[k])
    if c.get('end_text') or c.get('credit', True): add('end', R(3.4), i=n)
    return c, ph, d, T, t


_tx = {}
def text(s, size, width=940, pill=False):
    k = (s, size, pill)
    if k not in _tx:
        f = ImageFont.truetype(FONT, size)
        while f.getlength(s, direction='rtl') > width: size -= 2; f = ImageFont.truetype(FONT, size)
        w, h = int(f.getlength(s, direction='rtl')) + 120, int(size * 2.1); im = Image.new('RGBA', (w, h)); g = ImageDraw.Draw(im)
        if pill: g.rounded_rectangle((0, 0, w - 1, h - 1), h // 2, fill=(12, 14, 34, 205))
        else:
            sh = Image.new('L', (w, h)); ImageDraw.Draw(sh).text((w / 2, h / 2 + 3), s, font=f, fill=255, anchor='mm', direction='rtl')
            a = cv2.GaussianBlur(np.array(sh), (0, 0), 9); a = np.clip(a.astype(int) * 2, 0, 215).astype(np.uint8); im = Image.merge('RGBA', [Image.new('L', (w, h))] * 3 + [Image.fromarray(a)]); g = ImageDraw.Draw(im)
        g.text((w / 2, h / 2), s, font=f, fill=(255, 255, 255, 255), anchor='mm', direction='rtl'); _tx[k] = np.array(im)
    return _tx[k]


def paste(d, im, cx, cy, a):
    if a <= 0: return
    h, w = im.shape[:2]; x, y = int(cx - w / 2), int(cy - h / 2); x0 = max(0, x); x1 = min(W, x + w); im = im[:, x0 - x:x1 - x]; r = d[y:y + h, x0:x1]
    m = im[..., 3].astype(np.float32) * (a / 255); r[:] = cv2.blendLinear(np.ascontiguousarray(im[..., 2::-1]), r.copy(), m, 1 - m)


class Film:
    def __init__(s, path):
        s.c, s.ph, d, s.T, s.end = load(path); s.P = [Photo(os.path.join(d, x['file']), x.get('focus', (.5, .5)), x.get('zoom', 1), x.get('hole')) for x in s.ph]
        s.logo = cv2.cvtColor(cv2.imread(os.path.join(HERE, 'logo.png'), -1), cv2.COLOR_BGRA2RGBA)

    def at(s, t):
        q = [x for x in s.T if x['t'] <= t + 1e-6][-1]; u = t - q['t']; D = q['dur']; p = clamp(u / D); i = q['i']; P = s.P
        if q['kind'] == 'fx':
            d = fx.frame(q['name'], p, P[i], P[i + 1], P)
            if s.c.get('labels'): paste(d, text(f"{i + 1}. {FX[q['name']][1]}", 58, pill=True), W / 2, 1720, min(seg(u, 0, .2), seg(D - u, 0, .2)))
            return d
        d = P[i].full
        if q['kind'] == 'hold':
            z = 1 + (0 if s.c.get('calm') else .025) * np.sin(np.pi * p) ** 2; d = cv2.warpAffine(d, np.array([[z, 0, W / 2 * (1 - z)], [0, z, H / 2 * (1 - z)]]), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
            a = min(seg(u, .05, .35), seg(D - u, 0, .25))
            if i == 0 and s.c.get('title'):
                paste(d, text(s.c['title'], 118), W / 2, 300, a)
                if s.c.get('subtitle'): paste(d, text(s.c['subtitle'], 62), W / 2, 440, a)
            if s.ph[i].get('caption'): paste(d, text(s.ph[i]['caption'], 64, pill=True), W / 2, 1640, a)
            return d
        k = ease(seg(u, 0, .9)); d = fx.mix(d, fx.dim(P[i].blur, .42), k); b = seg(u, .7, 1.2)
        if s.c.get('end_text'): paste(d, text(s.c['end_text'], 92), W / 2, 820, seg(u, .4, .9))
        L = s.logo; w = 230; L = cv2.resize(L, (w, L.shape[0] * w // L.shape[1]), interpolation=cv2.INTER_AREA)
        h = L.shape[0] + 50; card = np.zeros((h, w + 50, 4), np.uint8); m = Image.new('L', (w + 50, h)); ImageDraw.Draw(m).rounded_rectangle((0, 0, w + 49, h - 1), 28, fill=255)
        card[..., :3] = 255; card[..., 3] = np.array(m); a = L[..., 3:] / 255.; card[25:-25, 25:-25, :3] = L[..., :3] * a + 255 * (1 - a)
        paste(d, card, W / 2, 1180, b); paste(d, text('ערכה: רוני מודן', 54), W / 2, 1180 + h / 2 + 70, b)
        return d


def part(path, k, n):
    f = Film(path); N = round(f.end * FPS); p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22',
        '-maxrate', '4M', '-bufsize', '8M', '-pix_fmt', 'yuv420p', '-threads', '1', f'{HERE}/out/p{k}.mp4'], stdin=subprocess.PIPE)
    for i in range(N * k // n, N * (k + 1) // n): p.stdin.write(f.at(i / FPS).tobytes())
    p.stdin.close(); sys.exit(p.wait())


def video(path, n=os.cpu_count() or 2):
    c, *_, end = load(path); ps = [subprocess.Popen([sys.executable, __file__, 'part', path, str(k), str(n)]) for k in range(n)]
    if any([p.wait() for p in ps]): sys.exit('הפקת הסרטון נכשלה')
    open(f'{HERE}/out/l.txt', 'w').write(''.join(f"file 'p{k}.mp4'\n" for k in range(n))); o = f'{HERE}/out/video.mp4'; cmd = ['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-i', f'{HERE}/out/l.txt']
    if c.get('music') == 'canon':  # מוזיקת רקע רגועה וחופשית, באורך הסרטון
        subprocess.run([sys.executable, f'{HERE}/canon.py', f'{end:.2f}', f'{HERE}/out/canon.wav'] + ([c['soundfont']] if c.get('soundfont') else []), check=True); c['music'] = f'{HERE}/out/canon.wav'
    if c.get('music'): cmd += ['-stream_loop', '-1', '-i', os.path.join(os.path.dirname(os.path.abspath(path)), c['music']), '-map', '0:v', '-map', '1:a', '-t', f'{end:.3f}', '-af', f'loudnorm=I=-17:TP=-1.5:LRA=11,afade=t=out:st={end - 2:.2f}:d=2', '-ar', '48000', '-c:a', 'aac', '-b:a', '160k']
    subprocess.run(cmd + ['-c:v', 'copy', '-movflags', '+faststart', o], check=True); [os.remove(x) for x in glob.glob(f'{HERE}/out/p*.mp4') + [f'{HERE}/out/l.txt']]
    print(f'מוכן: {o} ({end:.0f} שניות)')


def preview(path):
    f = Film(path); S = [cv2.resize(f.at(q['t'] + q['dur'] * (.46 if q['kind'] == 'fx' else .6)), (216, 384), interpolation=cv2.INTER_AREA) for q in f.T]; n = 8
    while len(S) % n: S.append(np.full((384, 216, 3), 255, np.uint8))
    cv2.imwrite(f'{HERE}/out/preview.jpg', np.vstack([np.hstack(S[i:i + n][::-1]) for i in range(0, len(S), n)]), [1, 88]); print(f'דף התמונות מוכן, מימין לשמאל. אורך הסרטון: {f.end:.0f} שניות')


if __name__ == '__main__':
    os.makedirs(HERE + '/out', exist_ok=True); a = sys.argv[1] if len(sys.argv) > 1 else 'preview'; path = sys.argv[2] if len(sys.argv) > 2 else HERE + '/config.json'
    if a == 'part': part(path, int(sys.argv[3]), int(sys.argv[4]))
    elif a == 'list': [print(f'{k:9} {v[1]} · {v[2]} שניות' + (' · תנועה חזקה' if v[3] else '')) for k, v in FX.items()]
    elif a == 'video': video(path)
    else: preview(path)
