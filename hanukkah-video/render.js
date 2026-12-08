// שימוש:
//   node render.js stills 5,12,40      -> תמונות מצב לבדיקה (out/still-*.jpg)
//   node render.js video [fps] [scale] -> הסרטון המלא (out/video-noaudio.mp4)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const ROOT = __dirname;
const IMG = /\.(jpe?g|png|webp)$/i;
const list = d => {
  const p = path.join(ROOT, 'photos', d); if (!fs.existsSync(p)) return [];
  return fs.readdirSync(p).sort((a, b) => a.localeCompare(b, 'he', { numeric: true })).map(f => {
    const fp = path.join(p, f);
    if (fs.statSync(fp).isDirectory())   // קטע וידאו: תיקיית פריימים
      return { frames: fs.readdirSync(fp).filter(x => IMG.test(x)).sort().map(x => `photos/${d}/${f}/${x}`), fps: 30 };
    return IMG.test(f) ? `photos/${d}/${f}` : null;
  }).filter(Boolean);
};

function config() {
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'config.json'), 'utf8'));
  cfg.stationPhotos = [1, 2, 3, 4, 5, 6, 7].map(k => list(`station-${k}`));
  cfg.studentPhotos = list('students');
  cfg.shamashPhotos = list('shamash');
  cfg.anchorPhotos = list('anchors');   // 1 = רוני, 2 = לביא
  cfg.cut = process.env.CUT || 'v7';
  return cfg;
}
async function page(scale) {
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const pg = await browser.newPage({ viewport: { width: Math.round(1920 * scale), height: Math.round(1080 * scale) } });
  pg.on('console', m => { if (m.type() === 'error') console.error('PAGE:', m.text()); });
  pg.on('pageerror', e => console.error('PAGEERR:', e.message));
  await pg.goto('file://' + path.join(ROOT, 'index.html'));
  const dur = await pg.evaluate(([c, s]) => window.init(c, s), [config(), scale]);
  return { browser, pg, dur };
}
async function frameJpeg(pg, t, q = 0.93) {
  const b64 = await pg.evaluate(([t, q]) => { window.renderFrame(t); return document.getElementById('c').toDataURL('image/jpeg', q).split(',')[1]; }, [t, q]);
  return Buffer.from(b64, 'base64');
}

async function stills(times, scale = 0.5) {
  const { browser, pg } = await page(scale);
  for (const t of times) fs.writeFileSync(path.join(ROOT, 'out', `still-${String(t).padStart(6, '0')}.jpg`), await frameJpeg(pg, t));
  await browser.close();
}

async function worker(id, f0, f1, fps, scale) {
  const { browser, pg } = await page(scale);
  const out = path.join(ROOT, 'frames', `seg-${id}.mp4`);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = f0; f < f1; f++) {
    const buf = await frameJpeg(pg, f / fps, 0.95);
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if ((f - f0) % 300 === 0) console.log(`worker ${id}: ${f - f0}/${f1 - f0}`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
  await browser.close();
  return out;
}
async function video(fps = 30, scale = 1, workers = 4) {
  const { browser, dur } = await page(0.1); await browser.close();
  const total = Math.round(dur * fps), per = Math.ceil(total / workers);
  const segs = await Promise.all([...Array(workers)].map((_, i) => worker(i, i * per, Math.min(total, (i + 1) * per), fps, scale)));
  fs.writeFileSync(path.join(ROOT, 'frames', 'list.txt'), segs.map(s => `file '${s}'`).join('\n'));
  await new Promise(r => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(ROOT, 'frames', 'list.txt'), '-c', 'copy', path.join(ROOT, 'out', 'video-noaudio.mp4')], { stdio: 'inherit' }).on('close', r));
  console.log('done');
}

const [mode, a, b] = process.argv.slice(2);
if (mode === 'patch') {   // בנייה מחדש של קטע זמן בלבד: node render.js patch 32 40
  const fps = 30, f0 = Math.round(Number(a) * fps), f1 = Math.round(Number(b) * fps);
  worker('patch-' + a, f0, f1, fps, 1).then(o => console.log('patch done', o));
} else if (mode === 'stills') stills(a.split(',').map(Number), b ? Number(b) : 0.5);
else video(a ? Number(a) : 30, b ? Number(b) : 1, Number(process.env.WORKERS || 4));
