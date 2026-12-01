// =====================================================================
//  "טיסת האור" – מנוע הסרטון
//  כל הסרטון מצויר כאן לפי זמן (t בשניות). render.js מצלם פריים-פריים.
//  טקסטים, ערכים ותמונות מגיעים מ-config.json + תיקיית photos.
// =====================================================================
const W = 1920, H = 1080;
let S = 1;                                   // קנה מידה (לתצוגה מקדימה קטנה)
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
let CFG = null;

// ---------- ציר הזמן (שניות) ----------
const T = {
  pass: 7, ann: 16, take: 24, lift: 29, menorah: 44, shamash: 48,
  st: 54, stLen: 18, eighth: 180, kids: 184, kidGap: 1.0,
  converge: 219, ignite8: 221.8, land: 229, touch: 240, final: 243, end: 268
};
const NEWS = 20;                       // פתיח המהדורה + כותרות
const DURATION = T.end + 16 + NEWS;    // כולל סצנת העלייה למטוס והמהדורה

// ---------- כלי עזר ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const eio = t => (t = clamp(t), t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const eo = t => 1 - Math.pow(1 - clamp(t), 3);
const ei = t => Math.pow(clamp(t), 3);
const win = (t, a, b, fi = 1, fo = 1) => ss(a, a + fi, t) * (1 - ss(b - fo, b, t));
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
const hash = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

function glowSprite(r, g, b, size = 256, core = 1) {
  const c = mk(size, size), x = c.getContext('2d');
  const gr = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gr.addColorStop(0, `rgba(${r},${g},${b},${core})`);
  gr.addColorStop(0.25, `rgba(${r},${g},${b},${core * 0.45})`);
  gr.addColorStop(0.6, `rgba(${r},${g},${b},${core * 0.1})`);
  gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
  x.fillStyle = gr; x.fillRect(0, 0, size, size);
  return c;
}
function sprite(c, img, x, y, r, a = 1) { if (a <= 0.002) return; c.globalAlpha = a; c.drawImage(img, x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; }

function txt(c, s, x, y, o = {}) {
  if ((o.a ?? 1) <= 0.003) return;
  c.save();
  c.direction = 'rtl'; c.textAlign = o.align || 'center'; c.textBaseline = 'middle';
  c.font = `${o.w || 400} ${o.size || 40}px ${o.f === 'serif' ? '"Frank Ruhl Libre"' : 'Rubik'}`;
  c.letterSpacing = (o.ls || 0) + 'px';
  c.globalAlpha = o.a ?? 1;
  if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = o.blur || 30; }
  c.fillStyle = o.color || '#fff';
  c.fillText(s, x, y);
  if (o.glow && o.double) c.fillText(s, x, y);
  c.restore();
}
// טקסט שנחשף ברכות: עולה קצת למעלה והאותיות מתקרבות
function reveal(c, s, x, y, o, t, t0, t1) {
  const a = win(t, t0, t1, 1.0, 0.9);
  if (a <= 0) return;
  const k = eo((t - t0) / 1.6);
  txt(c, s, x, y + (1 - k) * 16, { ...o, a: a * (o.a ?? 1), ls: (o.ls || 0) + (1 - k) * 10 });
}

// =====================================================================
//  נכסים שמוכנים מראש (פעם אחת)
// =====================================================================
const A = {};
function buildAssets() {
  A.glowWarm = glowSprite(255, 170, 70);
  A.glowGold = glowSprite(255, 210, 120);
  A.glowWhite = glowSprite(255, 250, 235);
  A.glowBlue = glowSprite(150, 180, 255);
  A.glowMoon = glowSprite(200, 215, 255, 512, 0.5);

  // --- כוכבים ---
  const r = rng(7);
  A.stars = [];
  for (let i = 0; i < 1400; i++) {
    const m = Math.pow(r(), 3);
    A.stars.push({ x: r() * W, y: r() * H * 0.95, s: 0.5 + m * 2.2, b: 0.25 + m * 0.75, p: r() * 6.28, f: 0.6 + r() * 2.5, warm: r() < 0.15 });
  }
  // --- שביל החלב ---
  A.milky = mk(W, H);
  { const x = A.milky.getContext('2d'); const rr = rng(11);
    x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 260; i++) {
      const u = rr(); const px = lerp(-200, W + 200, u); const py = lerp(H * 0.95, -100, u) + (rr() - .5) * 260;
      const rad = 60 + rr() * 200; const g = x.createRadialGradient(px, py, 0, px, py, rad);
      const hue = rr() < .5 ? '140,150,220' : '190,140,210';
      g.addColorStop(0, `rgba(${hue},0.035)`); g.addColorStop(1, `rgba(${hue},0)`);
      x.fillStyle = g; x.fillRect(px - rad, py - rad, rad * 2, rad * 2);
    }
    for (let i = 0; i < 5000; i++) {
      const u = rr(); const px = lerp(-200, W + 200, u); const py = lerp(H * 0.95, -100, u) + (rr() + rr() + rr() - 1.5) * 200;
      x.fillStyle = `rgba(230,230,255,${0.1 + rr() * 0.35})`; x.fillRect(px, py, 1.2, 1.2);
    }
  }
  // --- שכבות עננים (ניתנות לגלילה אינסופית) ---
  A.clouds = [makeClouds(21, 0.55), makeClouds(33, 0.8), makeClouds(47, 1.0)];
  // --- עיר בלילה ---
  A.city = makeCity();
  // --- ערפל ענן מסך מלא ---
  A.fog = makeClouds(91, 1.2, true);
  // --- גרעין קולנועי + ויניטה ---
  A.grain = [0, 1, 2, 3].map(k => { const c = mk(480, 270), x = c.getContext('2d'); const d = x.createImageData(480, 270); const rr = rng(100 + k);
    for (let i = 0; i < d.data.length; i += 4) { const v = rr() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); return c; });
  A.vignette = mk(W, H);
  { const x = A.vignette.getContext('2d'); const g = x.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.05);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.75)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  // --- בוקה של שדה תעופה ---
  A.bokeh = mk(W, H);
  { const x = A.bokeh.getContext('2d'); const rr = rng(5);
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#05070f'); g.addColorStop(1, '#0d0a14'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 110; i++) {
      const px = rr() * W, py = H * 0.25 + rr() * H * 0.6, rad = 20 + rr() * 90;
      const col = rr() < .6 ? '255,180,90' : (rr() < .5 ? '120,160,255' : '255,240,220');
      const gg = x.createRadialGradient(px, py, rad * 0.6, px, py, rad);
      gg.addColorStop(0, `rgba(${col},${0.05 + rr() * 0.1})`); gg.addColorStop(0.9, `rgba(${col},${0.04 + rr() * 0.08})`); gg.addColorStop(1, `rgba(${col},0)`);
      x.fillStyle = gg; x.beginPath(); x.arc(px, py, rad, 0, 6.29); x.fill();
    }
  }
  A.menorah = makeMenorah();
  A.pass = makeBoardingPass();
  A.cabin = makeCabin();
}

function makeClouds(seed, bright, fog = false) {
  const w = W * 2, h = fog ? H : 640, c = mk(w, h), x = c.getContext('2d'), r = rng(seed);
  const blobs = [];
  const N = fog ? 260 : 420;
  for (let i = 0; i < N; i++) {
    const bx = r() * w;
    const by = fog ? r() * h : h * 0.32 + Math.pow(r(), 0.7) * h * 0.62;
    const rad = (fog ? 120 : 50) + r() * (fog ? 260 : 150) * (fog ? 1 : (0.6 + (by / h)));
    blobs.push([bx, by, rad]);
  }
  const draw = (dx, col, alpha, lift, shrink) => {
    for (const [bx, by, rad] of blobs) for (const off of [-w, 0, w]) {
      const px = bx + off + dx, py = by - lift * rad, rr = rad * shrink;
      if (px + rr < 0 || px - rr > w) continue;
      const g = x.createRadialGradient(0, 0, 0, 0, 0, rr);
      g.addColorStop(0, `rgba(${col},${alpha})`); g.addColorStop(0.55, `rgba(${col},${alpha * 0.55})`); g.addColorStop(1, `rgba(${col},0)`);
      x.save(); x.translate(px, py); x.scale(fog ? 1.4 : 2.1, 1);
      x.fillStyle = g; x.fillRect(-rr, -rr, rr * 2, rr * 2); x.restore();
    }
  };
  const b = bright;
  draw(0, `${Math.round(30 * b)},${Math.round(36 * b)},${Math.round(70 * b)}`, 0.55, 0, 1);       // גוף כהה
  draw(0, `${Math.round(70 * b)},${Math.round(82 * b)},${Math.round(128 * b)}`, 0.28, 0.25, 0.7); // אמצע
  draw(14, `${Math.round(150 * b)},${Math.round(165 * b)},${Math.round(215 * b)}`, 0.22, 0.45, 0.45); // שולי ירח
  draw(22, `${Math.round(205 * b)},${Math.round(215 * b)},${Math.round(245 * b)}`, 0.10, 0.62, 0.28); // ברק עליון
  fadeEdges(c, 0.18, fog ? 0.18 : 0.12);
  return c;
}

function fadeEdges(c, top, bottom) {
  const x = c.getContext('2d'), h = c.height;
  x.save(); x.globalCompositeOperation = 'destination-in';
  const g = x.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(top, 'rgba(0,0,0,1)');
  g.addColorStop(1 - bottom, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, c.width, h); x.restore();
}
function makeCity() {
  const w = W * 2, h = 760, c = mk(w, h), x = c.getContext('2d'), r = rng(3);
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b0d1a'); g.addColorStop(1, '#030308');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  // ערפל אופק חם
  const hz = x.createLinearGradient(0, 0, 0, 120); hz.addColorStop(0, 'rgba(255,150,80,0.22)'); hz.addColorStop(1, 'rgba(255,150,80,0)');
  x.fillStyle = hz; x.fillRect(0, 0, w, 120);
  x.globalCompositeOperation = 'lighter';
  const cols = ['255,190,110', '255,215,150', '255,240,220', '255,160,80', '200,220,255'];
  const put = (X, Z, bright) => {
    const y = 12 + (h - 12) * (1 / Z) * 1.1;
    if (y > h) return;
    const px = ((X / Z) * 2600 + w / 2) % w;
    const s = 2.6 / Math.sqrt(Z) + 0.4;
    const col = cols[Math.floor(r() * cols.length)];
    x.fillStyle = `rgba(${col},${bright})`;
    x.beginPath(); x.arc(px < 0 ? px + w : px, y, s, 0, 6.29); x.fill();
    if (r() < 0.12) { const gr = x.createRadialGradient(px, y, 0, px, y, s * 7); gr.addColorStop(0, `rgba(${col},0.18)`); gr.addColorStop(1, `rgba(${col},0)`); x.fillStyle = gr; x.fillRect(px - s * 7, y - s * 7, s * 14, s * 14); }
  };
  // רחובות (קווי אורות) + שכונות
  for (let k = 0; k < 60; k++) { const X = (r() - .5) * 18; for (let Z = 1; Z < 40; Z += 0.12 + r() * 0.1) put(X + (r() - .5) * 0.02, Z, 0.5 + r() * 0.5); }
  for (let k = 0; k < 35; k++) { const Z = 1 + Math.pow(r(), 1.5) * 38; for (let X = -9; X < 9; X += 0.05 + r() * 0.08) put(X, Z, 0.35 + r() * 0.5); }
  for (let i = 0; i < 9000; i++) put((r() - .5) * 18, 1 + Math.pow(r(), 1.3) * 39, 0.2 + r() * 0.6);
  x.globalCompositeOperation = 'source-over';
  fadeEdges(c, 0.06, 0);
  return c;
}

// ---------- גאומטריית החנוכייה (יחידות מקומיות) ----------
const RAD = [130, 225, 320, 415];          // רדיוסי הקשתות (פנימית -> חיצונית)
const SHAMASH_Y = -90;
// מיקום כל נר: הנר הראשון בקצה הימני, ממשיכים שמאלה (כמו בהדלקה אמיתית)
const CANDLE_X = [415, 320, 225, 130, -130, -225, -320, -415];

function goldGrad(x, y0, y1) {
  const g = x.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, '#fff2c0'); g.addColorStop(0.18, '#e8b956'); g.addColorStop(0.45, '#9c6a1c');
  g.addColorStop(0.7, '#e9c46c'); g.addColorStop(1, '#7a4e12');
  return g;
}
function makeMenorah() {
  const PW = 1000, PH = 760, OX = 500, OY = 250;   // ראשית מקומית בתוך הקנבס
  const arcs = RAD.map(R => {
    const c = mk(PW, PH), x = c.getContext('2d');
    x.translate(OX, OY);
    x.lineCap = 'round';
    x.shadowColor = 'rgba(255,190,90,0.35)'; x.shadowBlur = 18;
    x.strokeStyle = goldGrad(x, 0, R); x.lineWidth = 15;
    x.beginPath(); x.arc(0, 0, R, 0, Math.PI); x.stroke();
    x.shadowBlur = 0;
    x.strokeStyle = 'rgba(255,245,210,0.5)'; x.lineWidth = 3;
    x.beginPath(); x.arc(0, -3, R, 0.05, Math.PI - 0.05); x.stroke();
    // גביעים
    for (const sx of [R, -R]) cup(x, sx, 0);
    return c;
  });
  const stem = mk(PW, PH);
  { const x = stem.getContext('2d'); x.translate(OX, OY);
    x.shadowColor = 'rgba(255,190,90,0.35)'; x.shadowBlur = 18;
    x.fillStyle = goldGrad(x, SHAMASH_Y, 520);
    x.fillRect(-12, SHAMASH_Y, 24, 470 - SHAMASH_Y);
    // כפתורי עיטור על הגבעול
    for (const yy of [60, 150, 250, 350]) { x.beginPath(); x.ellipse(0, yy, 20, 9, 0, 0, 6.29); x.fill(); }
    // בסיס
    x.beginPath(); x.moveTo(-40, 470); x.lineTo(40, 470); x.lineTo(150, 515); x.quadraticCurveTo(160, 528, 140, 530); x.lineTo(-140, 530); x.quadraticCurveTo(-160, 528, -150, 515); x.closePath(); x.fill();
    x.fillRect(-170, 528, 340, 14);
    cup(x, 0, SHAMASH_Y);
  }
  return { arcs, stem, PW, PH, OX, OY };
}
function cup(x, cx, cy) {
  x.save(); x.fillStyle = goldGrad(x, cy - 10, cy + 20);
  x.beginPath(); x.moveTo(cx - 28, cy - 6); x.lineTo(cx + 28, cy - 6); x.quadraticCurveTo(cx + 24, cy + 16, cx, cy + 18); x.quadraticCurveTo(cx - 24, cy + 16, cx - 28, cy - 6); x.fill();
  x.fillStyle = '#fff0bb'; x.fillRect(cx - 30, cy - 9, 60, 5); x.restore();
}

function planeIcon(x, cx, cy, s, col) {
  x.save(); x.translate(cx, cy); x.scale(s, s); x.fillStyle = col;
  x.beginPath(); x.ellipse(0, 0, 46, 7, 0, 0, 6.29); x.fill();               // גוף (פונה שמאלה)
  x.beginPath(); x.moveTo(-6, 0); x.lineTo(14, -38); x.lineTo(24, -38); x.lineTo(14, 0); x.lineTo(24, 38); x.lineTo(14, 38); x.closePath(); x.fill(); // כנפיים
  x.beginPath(); x.moveTo(30, 0); x.lineTo(44, -16); x.lineTo(50, -16); x.lineTo(44, 0); x.lineTo(50, 16); x.lineTo(44, 16); x.closePath(); x.fill(); // זנב
  x.restore();
}
function makeBoardingPass() {
  const w = 1400, h = 560, c = mk(w, h), x = c.getContext('2d');
  const stubW = 400, mainX = stubW;               // ספח בצד שמאל, החלק הראשי מימין
  const shape = () => { x.beginPath(); x.roundRect(0, 0, w, h, 34); };
  shape(); x.save(); x.clip();
  const bg = x.createLinearGradient(0, 0, w, h); bg.addColorStop(0, '#fbf7ee'); bg.addColorStop(1, '#efe6d2'); x.fillStyle = bg; x.fillRect(0, 0, w, h);
  // רצועה עליונה
  const band = x.createLinearGradient(0, 0, w, 0); band.addColorStop(0, '#0d1738'); band.addColorStop(1, '#1b2a5c'); x.fillStyle = band; x.fillRect(0, 0, w, 110);
  // דוגמת כוכבים עדינה ברקע
  const r = rng(9); x.fillStyle = 'rgba(180,140,60,0.10)';
  for (let i = 0; i < 60; i++) star6(x, mainX + 60 + r() * (w - mainX - 120), 150 + r() * (h - 190), 6 + r() * 10);
  x.restore();
  const gold = '#c08a2a', navy = '#13204a', grey = '#7d7563';
  const T2 = (s, px, py, o) => txt(x, s, px, py, o);
  T2('כרטיס עלייה למטוס', w - 50, 56, { align: 'right', size: 44, w: 500, color: '#f3d58a', ls: 2 });
  T2('BOARDING PASS', mainX + 50, 56, { align: 'left', size: 26, w: 300, color: '#c9b98f', ls: 8 });
  // מסלול: חושך -> אור
  T2('מ־', w - 60, 170, { align: 'right', size: 26, color: grey });
  T2(CFG.passFrom || 'חושך', w - 60, 235, { align: 'right', size: 84, f: 'serif', w: 700, color: navy });
  T2('אל', mainX + 300, 170, { align: 'right', size: 26, color: grey });
  T2(CFG.passTo || 'אור', mainX + 300, 235, { align: 'right', size: 76, f: 'serif', w: 700, color: gold });
  // קו מקווקו + מטוס
  x.save(); x.strokeStyle = 'rgba(19,32,74,0.35)'; x.setLineDash([10, 10]); x.lineWidth = 3; x.beginPath(); x.moveTo(mainX + 340, 232); x.lineTo(w - 330, 232); x.stroke(); x.restore();
  planeIcon(x, (mainX + 340 + w - 330) / 2, 232, 1.1, navy);
  // שדות
  const fields = [['טיסה', CFG.className], ['שער', '8'], ['תאריך', CFG.hebrewDate], ['נוסעים', String(CFG.studentCount)], ['דלק', 'פך אחד'], ['מחלקה', 'ראשונה']];
  fields.forEach(([k, v], i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const px = w - 60 - [0, 240, 480][col], py = 340 + row * 105;
    T2(k, px, py, { align: 'right', size: 24, color: grey });
    T2(v, px, py + 44, { align: 'right', size: 40, w: 500, color: navy });
  });
  // ניקוב
  x.save(); x.strokeStyle = 'rgba(19,32,74,0.3)'; x.setLineDash([3, 12]); x.lineWidth = 4; x.lineCap = 'round';
  x.beginPath(); x.moveTo(stubW, 130); x.lineTo(stubW, h - 30); x.stroke(); x.restore();
  x.save(); x.globalCompositeOperation = 'destination-out';
  for (const yy of [0, h]) { x.beginPath(); x.arc(stubW, yy, 26, 0, 6.29); x.fill(); }
  x.restore();
  // ספח
  T2(CFG.className, stubW / 2, 200, { size: 92, f: 'serif', w: 700, color: navy });
  T2(`${CFG.passFrom || 'חושך'} ← ${CFG.passTo || 'אור'}`, stubW / 2, 285, { size: 34, w: 500, color: gold });
  // ברקוד
  const rb = rng(4); let bx = 60;
  x.fillStyle = navy;
  while (bx < stubW - 60) { const bw = 2 + Math.floor(rb() * 5); if (rb() > 0.35) x.fillRect(bx, 350, bw, 120); bx += bw + 2; }
  T2('SHK · JRS · OIL ×1', stubW / 2, 500, { size: 20, color: grey, ls: 4 });
  return c;
}
function star6(x, cx, cy, r) {
  x.beginPath();
  for (const rot of [0, Math.PI]) { x.moveTo(cx + r * Math.sin(rot), cy - r * Math.cos(rot));
    for (let k = 1; k <= 3; k++) { const a = rot + k * 2 * Math.PI / 3; x.lineTo(cx + r * Math.sin(a), cy - r * Math.cos(a)); } x.closePath(); }
  x.fill();
}

// ---------- דופן המטוס עם חלון ----------
const WIN = { w: 520, h: 700, r: 240 };
function windowPath(x, cx, cy, sc = 1) { x.roundRect(cx - WIN.w / 2 * sc, cy - WIN.h / 2 * sc, WIN.w * sc, WIN.h * sc, WIN.r * sc); }
function makeCabin() {
  const w = W, h = H, c = mk(w, h), x = c.getContext('2d');
  const cx = W / 2, cy = H / 2 - 10;
  // קיר
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3a3530'); g.addColorStop(0.5, '#4a443d'); g.addColorStop(1, '#221f1c');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  // תאורת תא חמה
  const l = x.createRadialGradient(cx, -200, 50, cx, -200, 1300); l.addColorStop(0, 'rgba(255,200,140,0.35)'); l.addColorStop(1, 'rgba(255,200,140,0)');
  x.fillStyle = l; x.fillRect(0, 0, w, h);
  // תפרי לוחות
  x.strokeStyle = 'rgba(0,0,0,0.25)'; x.lineWidth = 3;
  for (const px of [cx - 520, cx + 520]) { x.beginPath(); x.moveTo(px, 0); x.lineTo(px, h); x.stroke(); }
  x.strokeStyle = 'rgba(255,255,255,0.05)'; x.lineWidth = 2;
  for (const px of [cx - 517, cx + 523]) { x.beginPath(); x.moveTo(px, 0); x.lineTo(px, h); x.stroke(); }
  // חלונות שכנים (חלקית)
  for (const px of [cx - 1040, cx + 1040]) { drawWindowFrame(x, px, cy, 1); x.save(); x.beginPath(); windowPath(x, px, cy, 1); x.clip(); x.fillStyle = '#0a0d1c'; x.fillRect(px - 300, 0, 600, h); x.restore(); }
  drawWindowFrame(x, cx, cy, 1);
  // חור לחלון המרכזי
  x.globalCompositeOperation = 'destination-out';
  x.fillStyle = '#000'; x.beginPath(); windowPath(x, cx, cy, 1); x.fill();
  x.globalCompositeOperation = 'source-over';
  // ויניטה פנימית בתא
  const v = x.createRadialGradient(cx, cy, 400, cx, cy, 1200); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.6)');
  x.fillStyle = v; x.beginPath(); x.rect(0, 0, w, h); windowPath(x, cx, cy, 1); x.fill('evenodd');
  return c;
}
function drawWindowFrame(x, cx, cy, sc) {
  // מסגרת פלסטיק עבה
  x.save();
  x.shadowColor = 'rgba(0,0,0,0.6)'; x.shadowBlur = 40;
  const g = x.createLinearGradient(cx - 400, cy - 500, cx + 400, cy + 500); g.addColorStop(0, '#d9d2c6'); g.addColorStop(1, '#8f877b');
  x.fillStyle = g; x.beginPath(); windowPath(x, cx, cy, 1.32); x.fill();
  x.shadowBlur = 0;
  const g2 = x.createLinearGradient(cx, cy - 450, cx, cy + 450); g2.addColorStop(0, '#6d665c'); g2.addColorStop(1, '#2d2924');
  x.fillStyle = g2; x.beginPath(); windowPath(x, cx, cy, 1.12); x.fill();
  // תריס מורם
  x.fillStyle = '#c9c2b5'; x.beginPath(); x.save(); windowPath(x, cx, cy, 1.04); x.clip(); x.fillRect(cx - 400, cy - 420, 800, 60); x.restore();
  x.restore();
}

// =====================================================================
//  תמונות (אמיתיות או מקום שמור)
// =====================================================================
const PH = { station: [], students: [] };
function placeholder(w, h, title, sub, hue) {
  const c = mk(w, h), x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, `hsl(${hue},38%,22%)`); g.addColorStop(1, `hsl(${hue + 30},45%,12%)`);
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  const lg = x.createRadialGradient(w * 0.7, h * 0.3, 10, w * 0.7, h * 0.3, w * 0.8); lg.addColorStop(0, 'rgba(255,200,120,0.25)'); lg.addColorStop(1, 'rgba(255,200,120,0)');
  x.fillStyle = lg; x.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(255,230,180,0.35)'; x.setLineDash([18, 14]); x.lineWidth = 4; x.strokeRect(24, 24, w - 48, h - 48); x.setLineDash([]);
  return { c, x };
}
function stationPlaceholder(k, i) {
  const { c, x } = placeholder(1200, 800, '', '', 20 + k * 38);
  // אייקון מצלמה
  x.save(); x.translate(600, 300); x.strokeStyle = 'rgba(255,235,200,0.75)'; x.lineWidth = 10;
  x.beginPath(); x.roundRect(-110, -70, 220, 150, 22); x.stroke(); x.beginPath(); x.arc(0, 5, 45, 0, 6.29); x.stroke();
  x.beginPath(); x.roundRect(-45, -100, 90, 30, 8); x.stroke(); x.restore();
  txt(x, 'כאן תיכנס תמונה', 600, 500, { size: 64, w: 500, color: '#fbe8c8' });
  txt(x, `${CFG.stations[k].value} · תמונה ${i + 1}`, 600, 590, { size: 42, w: 300, color: 'rgba(251,232,200,0.75)' });
  return c;
}
function studentPlaceholder(i) {
  const { c, x } = placeholder(500, 500, '', '', (i * 47) % 360);
  x.fillStyle = 'rgba(255,235,200,0.55)';
  x.beginPath(); x.arc(250, 195, 75, 0, 6.29); x.fill();
  x.beginPath(); x.ellipse(250, 400, 140, 110, 0, Math.PI, 0); x.fill();
  txt(x, `תלמיד/ה ${i + 1}`, 250, 440, { size: 46, w: 500, color: '#2a1d10' });
  return c;
}
function loadImage(src) { return new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; }); }
async function loadPhotos() {
  const sp = CFG.stationPhotos || [];
  for (let k = 0; k < 7; k++) {
    const list = sp[k] || [];
    const n = list.length || CFG.photosPerStation;
    PH.station[k] = [];
    for (let i = 0; i < n; i++) {
      const it = list[i];
      if (it && it.frames) {   // קטע וידאו
        const frames = await Promise.all(it.frames.map(loadImage));
        PH.station[k][i] = { clip: true, frames: frames.filter(Boolean), fps: it.fps, width: frames[0].width, height: frames[0].height };
      } else PH.station[k][i] = (it && await loadImage(it)) || stationPlaceholder(k, i);
    }
  }
  const st = CFG.studentPhotos || [];
  for (let i = 0; i < CFG.studentCount; i++) PH.students[i] = (st[i] && await loadImage(st[i])) || studentPlaceholder(i);
}
// ציור תמונה במילוי (cover) עם זום עדין
function coverDraw(c, img, x, y, w, h, zoom = 1, px = 0.5, py = 0.5) {
  const iw = img.width, ih = img.height; const s = Math.max(w / iw, h / ih) * zoom;
  const dw = iw * s, dh = ih * s;
  c.drawImage(img, x + (w - dw) * px, y + (h - dh) * py, dw, dh);
}
function photoCard(c, img, cx, cy, w, h, rot, zoom, alpha, panX = 0.5) {
  if (alpha <= 0.003) return;
  c.save(); c.globalAlpha = alpha; c.translate(cx, cy); c.rotate(rot);
  c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 50; c.shadowOffsetY = 20;
  c.fillStyle = '#f4ede0'; c.beginPath(); c.roundRect(-w / 2 - 16, -h / 2 - 16, w + 32, h + 32, 10); c.fill();
  c.shadowColor = 'transparent';
  c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 4); c.clip();
  coverDraw(c, img, -w / 2, -h / 2, w, h, zoom, panX, 0.5);
  // אור חם רך על התמונה
  const g = c.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g.addColorStop(0, 'rgba(255,190,110,0.16)'); g.addColorStop(0.5, 'rgba(255,190,110,0)'); g.addColorStop(1, 'rgba(20,10,40,0.18)');
  c.fillStyle = g; c.fillRect(-w / 2, -h / 2, w, h);
  c.restore();
}

// =====================================================================
//  מצלמה / עולם
// =====================================================================
function camC(t) {                       // 0 = בקרקע, 1 = מעל העננים
  if (t < T.lift) return 0;
  if (t < 42) return eio((t - T.lift) / (42 - T.lift));
  if (t < T.land) return 1;
  if (t < T.touch) return 1 - eio((t - T.land) / (T.touch - T.land));
  if (t < T.final) return 0;
  return 1;
}
function winScale(t) {                   // גודל חלון המטוס (גדול = עברנו דרכו)
  if (t < 33) return 1;
  if (t < 37.5) return 1 + ei((t - 33) / 4.5) * 7;
  if (t < 231) return 99;
  if (t < 236) return 1 + (1 - eo((t - 231) / 5)) * 7;
  if (t < T.final) return 1;
  return 99;
}
function runwayPos(t) {                  // מיקום אורות המסלול (פיקסלים)
  if (t < T.take) return (t - T.ann) * 40;
  if (t < 34) { const d = t - T.take; return (T.take - T.ann) * 40 + 0.5 * 900 * d * d; }
  if (t < 236) return 0;
  const d = Math.min(t, T.final + 1) - 236; const v0 = 3600, dec = v0 / 7;
  return v0 * d - 0.5 * dec * d * d;
}
function shake(t) {
  let a = 0;
  if (t > T.take && t < T.lift + 1) a = 2 + 5 * ss(T.take, T.lift, t);
  const c = camC(t); const fogNear = clamp(1 - Math.abs(deckY(c) - 540) / 230);
  a += fogNear * 6;
  if (t > T.touch - 0.2 && t < T.touch + 1.5) a += 10 * Math.exp(-(t - T.touch) * 3);
  return [Math.sin(t * 37) * a + Math.sin(t * 23) * a * 0.5, Math.cos(t * 31) * a * 0.7];
}
const deckY = c => lerp(-480, 830, ss(0.12, 0.95, c));

function drawWorld(c, t, cam, warm) {
  // שמיים
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#02030a');
  g.addColorStop(0.55, `rgb(${lerp(9, 24, warm)},${lerp(14, 16, warm)},${lerp(40, 42, warm)})`);
  g.addColorStop(1, `rgb(${lerp(26, 70, warm)},${lerp(32, 36, warm)},${lerp(78, 60, warm)})`);
  c.fillStyle = g; c.fillRect(-60, -60, W + 120, H + 120);
  const sy = (1 - cam) * 140;
  // שביל החלב וכוכבים
  sprite(c, A.milky, 0, 0, 0, 0); // no-op (שומר API)
  c.globalAlpha = 0.25 + 0.6 * ss(0.4, 1, cam); c.drawImage(A.milky, 0, sy * 0.6); c.globalAlpha = 1;
  const sa = 0.3 + 0.7 * ss(0.3, 1, cam);
  for (const s of A.stars) {
    const tw = 0.65 + 0.35 * Math.sin(t * s.f + s.p);
    const a = s.b * tw * sa; const y = s.y + sy;
    c.fillStyle = s.warm ? `rgba(255,225,190,${a})` : `rgba(225,232,255,${a})`;
    c.fillRect(s.x, y, s.s, s.s);
    if (s.s > 2.1) { c.globalCompositeOperation = 'lighter'; sprite(c, A.glowBlue, s.x, y, s.s * 5, a * 0.45); c.globalCompositeOperation = 'source-over'; }
  }
  // ירח
  const my = lerp(300, 160, cam) + sy * 0.3;
  c.globalCompositeOperation = 'lighter'; sprite(c, A.glowMoon, 1560, my, 420, 0.8); c.globalCompositeOperation = 'source-over';
  const mg = c.createRadialGradient(1550, my - 8, 4, 1560, my, 44); mg.addColorStop(0, '#fbfbff'); mg.addColorStop(0.8, '#dfe4f2'); mg.addColorStop(1, '#b9c0d6');
  c.fillStyle = mg; c.beginPath(); c.arc(1560, my, 44, 0, 6.29); c.fill();
  c.fillStyle = 'rgba(150,160,190,0.25)'; for (const [dx, dy, r] of [[-12, -10, 9], [14, 8, 7], [-4, 16, 5], [16, -14, 4]]) { c.beginPath(); c.arc(1560 + dx, my + dy, r, 0, 6.29); c.fill(); }

  // עיר ואורות מסלול
  const cityTop = lerp(610, 1550, ss(0, 0.7, cam));
  if (cityTop < H + 50) {
    const off = (t * 22 + runwayPos(t) * 0.04) % A.city.width;
    for (const k of [0, 1]) c.drawImage(A.city, -off + k * A.city.width, cityTop);
    // אורות מסלול
    const ry = cityTop + 330; const p = runwayPos(t);
    c.globalCompositeOperation = 'lighter';
    for (let row = 0; row < 2; row++) {
      const yy = ry + row * 90, gap = 160 + row * 60, sz = 5 + row * 3;
      for (let i = -2; i < W / gap + 3; i++) {
        const xx = ((i * gap - p * (0.7 + row * 0.5)) % (W + gap * 2) + (W + gap * 2)) % (W + gap * 2) - gap;
        const col = row === 0 ? A.glowWhite : A.glowWarm;
        sprite(c, col, xx, yy, sz * 6, 0.9);
        c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(xx, yy, sz * 0.6, 0, 6.29); c.fill();
      }
    }
    c.globalCompositeOperation = 'source-over';
  }
  // ים עננים
  const dy = deckY(cam);
  const sp = [12, 26, 48];
  A.clouds.forEach((cl, i) => {
    const off = (t * sp[i] + i * 500) % cl.width;
    const y = dy - 260 + i * 70 + (i - 1) * (1 - cam) * 100;
    const under = clamp((540 - dy) / 600);
    c.globalAlpha = 1 - under * 0.15;
    for (const k of [0, 1]) c.drawImage(cl, -off + k * cl.width, y);
    c.globalAlpha = 1;
  });
  // מעבר בתוך העננים
  const fog = clamp(1 - Math.abs(dy - 540) / 230);
  if (fog > 0.01) {
    c.fillStyle = `rgba(110,120,160,${fog * 0.85})`; c.fillRect(-60, -60, W + 120, H + 120);
    const off = (t * 900) % A.fog.width;
    c.globalAlpha = fog; for (const k of [0, 1]) c.drawImage(A.fog, -off + k * A.fog.width, 0); c.globalAlpha = 1;
  }
}

function drawCabinOverlay(c, sc) {
  if (sc > 9) return;
  c.save(); c.translate(W / 2, H / 2 - 10); c.scale(sc, sc); c.translate(-W / 2, -(H / 2 - 10));
  c.drawImage(A.cabin, 0, 0);
  // השלמת קיר מחוץ לגבולות כשמגדילים
  c.fillStyle = '#2a2622';
  c.fillRect(-W * 2, -H * 2, W * 2, H * 5); c.fillRect(W, -H * 2, W * 2, H * 5);
  c.fillRect(0, -H * 2, W, H * 2); c.fillRect(0, H, W, H * 2);
  // השתקפות בזכוכית
  c.save(); c.beginPath(); windowPath(c, W / 2, H / 2 - 10, 1); c.clip();
  const rg = c.createLinearGradient(W / 2 - 260, 190, W / 2 + 260, 890);
  rg.addColorStop(0, 'rgba(255,255,255,0)'); rg.addColorStop(0.42, 'rgba(255,240,220,0.0)'); rg.addColorStop(0.47, 'rgba(255,240,220,0.07)'); rg.addColorStop(0.55, 'rgba(255,240,220,0)');
  c.fillStyle = rg; c.fillRect(0, 0, W, H);
  c.restore();
  c.restore();
}

// =====================================================================
//  להבה, נרות, ניצוצות
// =====================================================================
function flame(c, x, y, size, t, seed, inten) {
  if (inten <= 0.01) return;
  const fl = Math.sin(t * 9 + seed) * 0.5 + Math.sin(t * 13.7 + seed * 2) * 0.3 + Math.sin(t * 23.3 + seed * 3) * 0.2;
  const h = size * (1 + 0.09 * fl) * inten, w = size * 0.36 * Math.min(inten, 1.15);
  const sway = (Math.sin(t * 3.1 + seed) * 0.6 + Math.sin(t * 7.3 + seed * 1.7) * 0.4) * size * 0.07;
  c.save();
  c.globalCompositeOperation = 'lighter';
  sprite(c, A.glowWarm, x, y - h * 0.45, size * 3.4 * inten, 0.55);
  sprite(c, A.glowGold, x, y - h * 0.4, size * 1.2 * inten, 0.6);
  c.globalCompositeOperation = 'source-over';
  const path = (k, sw) => { const hh = h * k, ww = w * k; c.beginPath(); c.moveTo(x, y);
    c.bezierCurveTo(x - ww, y - hh * 0.12, x - ww * 0.75 + sw, y - hh * 0.68, x + sw * 1.6, y - hh);
    c.bezierCurveTo(x + ww * 0.75 + sw, y - hh * 0.68, x + ww, y - hh * 0.12, x, y); };
  let g = c.createRadialGradient(x, y - h * 0.25, 0, x, y - h * 0.35, h * 0.9);
  g.addColorStop(0, 'rgba(255,255,235,1)'); g.addColorStop(0.35, 'rgba(255,215,110,0.95)'); g.addColorStop(0.75, 'rgba(255,130,35,0.65)'); g.addColorStop(1, 'rgba(255,70,10,0)');
  path(1, sway); c.fillStyle = g; c.fill();
  g = c.createRadialGradient(x, y - h * 0.2, 0, x, y - h * 0.25, h * 0.45);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,240,190,0)');
  path(0.55, sway * 0.6); c.fillStyle = g; c.fill();
  c.fillStyle = 'rgba(90,140,255,0.45)'; c.beginPath(); c.ellipse(x, y - h * 0.05, w * 0.3, h * 0.08, 0, 0, 6.29); c.fill();
  c.restore();
}
function igniteI(t, t0) {
  if (t < t0) return 0;
  const d = t - t0;
  if (d < 0.25) return (d / 0.25) * 1.35;
  return 1 + 0.35 * Math.exp(-(d - 0.25) * 4);
}
function candle(c, x, y, lit, t, seed, sc) {
  const ch = 88, cw = 22;
  const g = c.createLinearGradient(x - cw / 2, 0, x + cw / 2, 0);
  g.addColorStop(0, '#d9d4e6'); g.addColorStop(0.45, '#fbf8ff'); g.addColorStop(1, '#b8b2cc');
  c.fillStyle = g; c.fillRect(x - cw / 2, y - ch, cw, ch);
  if (lit > 0) { const gl = c.createLinearGradient(0, y - ch, 0, y - ch + 40); gl.addColorStop(0, `rgba(255,200,120,${0.6 * Math.min(lit, 1)})`); gl.addColorStop(1, 'rgba(255,200,120,0)'); c.fillStyle = gl; c.fillRect(x - cw / 2, y - ch, cw, 40); }
  c.strokeStyle = '#2a2018'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, y - ch); c.lineTo(x + 1, y - ch - 12); c.stroke();
  flame(c, x, y - ch - 6, 46, t, seed, lit);
}

// מצב החנוכייה בכל רגע
function litState(t) {
  const L = [];
  for (let k = 0; k < 7; k++) L[k] = igniteI(t, T.st + T.stLen * k + 2.0);
  L[7] = igniteI(t, T.ignite8);
  return { shamash: igniteI(t, T.shamash), L, count: L.filter(v => v > 0).length };
}
function menorahPose(t) {
  // ברירת מחדל: מרכז, קנה מידה 0.8
  let cx = W / 2, cy = 560, sc = 0.8, a = 1;
  if (t < T.st) a = ss(T.menorah, T.menorah + 3.5, t);
  else if (t < T.eighth) {
    const u = (t - T.st) % T.stLen;
    a = lerp(1, 0.06, ss(4.9, 5.9, u)); a = lerp(a, 1, ss(16.8, 18, u));
  } else if (t < T.land) {
    const k = eio((t - 182.5) / 2.5);
    sc = lerp(0.8, 1.0, k); cy = lerp(560, 470, k);
    a = 1 - ss(T.land - 0.5, T.land + 1.5, t);
  } else if (t < T.final) a = 0;
  else { sc = 0.85; cy = 400; a = ss(T.final, T.final + 2.5, t); }
  return { cx, cy, sc, a };
}
// משבצות הפסיפס: 34 תמונות על 4 הקשתות
const SLOT_COUNTS = [5, 7, 10, 12];
const SLOTS = [];
SLOT_COUNTS.forEach((n, ai) => { for (let k = 0; k < n; k++) { const th = Math.PI * (k + 0.5) / n; SLOTS.push({ x: RAD[ai] * Math.cos(th), y: RAD[ai] * Math.sin(th), arc: ai }); } });
const TILE = 82;
const kidStart = i => T.kids + i * T.kidGap;
const kidLand = i => kidStart(i) + 1.65;

function drawMenorah(c, t, pose) {
  if (pose.a <= 0.003) return;
  const M = A.menorah, st = litState(t);
  c.save(); c.globalAlpha = pose.a;
  c.translate(pose.cx, pose.cy); c.scale(pose.sc, pose.sc);
  // הילה חמה מאחור – מתחזקת עם כל נר
  c.globalCompositeOperation = 'lighter';
  sprite(c, A.glowWarm, 0, 40, 900, 0.06 + 0.05 * st.count);
  c.globalCompositeOperation = 'source-over';
  // קשתות זהב (נעלמות בהדרגה כשהתמונות מתיישבות)
  c.drawImage(M.stem, -M.OX, -M.OY);
  M.arcs.forEach((img, ai) => {
    let landed = 0, tot = 0; SLOTS.forEach((s, i) => { if (s.arc === ai) { tot++; if (t > kidLand(i)) landed++; } });
    const fade = t >= T.final ? 1 : landed / tot;
    c.globalAlpha = pose.a * (1 - 0.8 * fade);
    c.drawImage(img, -M.OX, -M.OY);
  });
  c.globalAlpha = pose.a;
  // אריחי תמונות שכבר נחתו
  for (let i = 0; i < SLOTS.length; i++) if (t >= kidLand(i) || t >= T.final) tile(c, i, SLOTS[i].x, SLOTS[i].y, TILE, t);
  // נרות
  candle(c, 0, SHAMASH_Y - 6, st.shamash, t, 0.3, pose.sc);
  CANDLE_X.forEach((x, k) => candle(c, x, -6, st.L[k], t, k * 1.7 + 1, pose.sc));
  // הבזק הדלקה
  c.globalCompositeOperation = 'lighter';
  const flashes = [[0, SHAMASH_Y, T.shamash], ...CANDLE_X.map((x, k) => [x, 0, k < 7 ? T.st + T.stLen * k + 2.0 : T.ignite8])];
  for (const [x, y, t0] of flashes) { const d = t - t0; if (d > 0 && d < 1.5) sprite(c, A.glowWhite, x, y - 130, 260 * (1 + d), 0.8 * Math.exp(-d * 3.2)); }
  c.globalCompositeOperation = 'source-over';
  c.restore();
}
function tile(c, i, x, y, s, t) {
  const img = PH.students[i];
  const d = t - kidLand(i);
  const pop = d >= 0 && d < 0.6 ? 1 + 0.18 * Math.sin(d / 0.6 * Math.PI) : 1;
  const ss2 = s * pop;
  c.save(); c.translate(x, y);
  c.fillStyle = '#e8c06a'; c.beginPath(); c.roundRect(-ss2 / 2 - 4, -ss2 / 2 - 4, ss2 + 8, ss2 + 8, 14); c.fill();
  c.beginPath(); c.roundRect(-ss2 / 2, -ss2 / 2, ss2, ss2, 11); c.clip();
  coverDraw(c, img, -ss2 / 2, -ss2 / 2, ss2, ss2, 1);
  c.restore();
  if (d >= 0 && d < 0.8) { c.globalCompositeOperation = 'lighter'; sprite(c, A.glowGold, x, y, 140, 0.7 * (1 - d / 0.8)); c.globalCompositeOperation = 'source-over'; }
}
// ניצוץ שעף מהשמש אל הנר
function sparkPath(c, x0, y0, x1, y1, p, lift = 220) {
  const pt = q => { const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - lift; const a = (1 - q) * (1 - q), b = 2 * (1 - q) * q, d = q * q; return [a * x0 + b * mx + d * x1, a * y0 + b * my + d * y1]; };
  c.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 14; k++) { const q = p - k * 0.018; if (q < 0) break; const [x, y] = pt(q); sprite(c, A.glowGold, x, y, 40 - k * 2.2, 0.9 - k * 0.06); }
  const [x, y] = pt(p); sprite(c, A.glowWhite, x, y, 26, 1);
  c.globalCompositeOperation = 'source-over';
}
function toScreen(pose, lx, ly) { return [pose.cx + lx * pose.sc, pose.cy + ly * pose.sc]; }

// =====================================================================
//  סצנות
// =====================================================================
function sceneOpening(c, t) {
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'lighter';
  sprite(c, A.glowWarm, W / 2, H / 2, 700, 0.12 * win(t, 0.5, 7, 2, 1.5));
  c.globalCompositeOperation = 'source-over';
  const L = CFG.openingLines || [CFG.openingLine];
  const slots = [[0.8, 6.7], [2.9, 6.7], [4.9, 6.7]];
  const fa = win(t, 0.4, 6.8, 0.6, 0.6);
  c.save(); c.globalAlpha = fa; c.strokeStyle = 'rgba(255,176,60,0.35)'; c.lineWidth = 2;
  c.beginPath(); c.roundRect(W / 2 - 560, H / 2 - 190, 1120, 380, 18); c.stroke();
  c.fillStyle = 'rgba(255,176,60,0.05)'; c.fill(); c.restore();
  txt(c, 'FUEL CHECK · ח3', W / 2, H / 2 - 150, { size: 24, w: 400, color: '#ffb03c', ls: 6, a: fa * 0.7 });
  L.forEach((ln, i) => { if (!slots[i]) return; const last = i === L.length - 1;
    reveal(c, ln, W / 2, H / 2 - 70 + i * 90, { size: last ? 62 : 54, w: last ? 500 : 400, f: last ? 'serif' : '', color: last ? '#fff1d6' : '#ffc061', glow: 'rgba(255,150,40,0.6)', blur: 18 }, t, slots[i][0], slots[i][1]);
  });
}
function scenePass(c, t) {
  const u = t - T.pass;
  c.save(); c.translate(-u * 6, 0); c.drawImage(A.bokeh, -60, 0, W + 120, H); c.restore();
  const k = eo((u - 0.3) / 1.6);
  const cx = W / 2, cy = lerp(H + 400, H / 2 - 20, k), rot = lerp(-0.12, -0.025, k) + Math.sin(u * 0.7) * 0.006;
  const sc = lerp(0.85, 1.0, k) + u * 0.006;
  c.save(); c.translate(cx, cy); c.rotate(rot); c.scale(sc, sc);
  c.shadowColor = 'rgba(0,0,0,0.7)'; c.shadowBlur = 80; c.shadowOffsetY = 40;
  c.drawImage(A.pass, -700, -280);
  c.shadowColor = 'transparent';
  // ברק הולוגרפי שעובר על הכרטיס
  const gx = lerp(-1100, 1100, clamp((u - 3) / 1.6));
  c.save(); c.beginPath(); c.roundRect(-700, -280, 1400, 560, 34); c.clip();
  const g = c.createLinearGradient(gx - 200, -280, gx + 200, 280); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,245,215,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g; c.fillRect(-700, -280, 1400, 560); c.restore();
  c.restore();
}
function sceneSky(c, t) {
  const cam = camC(t), st = litState(t);
  const warm = clamp(st.count / 8 + st.shamash * 0.05) * (t > T.land && t < T.final ? 0.3 : 1);
  const [sx, sy] = shake(t);
  let tilt = 0;
  if (t > T.lift && t < 41) tilt = -0.07 * Math.sin(Math.PI * clamp((t - T.lift) / 12));
  if (t > 232 && t < T.touch + 1) tilt = 0.035 * Math.sin(Math.PI * clamp((t - 232) / 9));
  c.save(); c.translate(W / 2 + sx, H / 2 + sy); c.rotate(tilt); c.scale(1.08, 1.08); c.translate(-W / 2, -H / 2);
  drawWorld(c, t, cam, warm);
  c.restore();

  const pose = menorahPose(t);
  // פסיפס בסוף: פריסה אחרת
  drawMenorah(c, t, pose);

  // ניצוץ מהשמש לנר בכל תחנה
  if (t >= T.st && t < T.eighth) {
    const k = Math.floor((t - T.st) / T.stLen), u = (t - T.st) - k * T.stLen;
    if (u > 0.8 && u < 2.0) {
      const [x0, y0] = toScreen(pose, 0, SHAMASH_Y - 6 - 88 - 40), [x1, y1] = toScreen(pose, CANDLE_X[k], -6 - 88 - 10);
      sparkPath(c, x0, y0, x1, y1, eio((u - 0.8) / 1.2), 160);
    }
    stationOverlay(c, t, k, u, pose);
  }
  if (t >= T.eighth && t < T.land) eighthOverlay(c, t, pose);
  // טקסט החנוכייה
  reveal(c, CFG.menorahLine, W / 2, 1010, { size: 54, f: 'serif', color: '#f6e2b5', glow: 'rgba(255,180,80,0.6)', blur: 24 }, t, 49.5, 53.6);
  // נחיתה
  reveal(c, CFG.landingLine, W / 2, H - 120, { size: 64, f: 'serif', color: '#fff4dc', glow: 'rgba(255,190,100,0.6)', blur: 26 }, t, 240.8, 243.2);
  // תא הנוסעים
  drawCabinOverlay(c, winScale(t));
  // הכרזת הקברניט
  if (t > T.ann && t < T.take + 0.5) {
    reveal(c, CFG.pilotLine1, W / 2, 980, { size: 48, w: 400, color: '#fbf1dc', glow: 'rgba(0,0,0,0.9)', blur: 12 }, t, 16.8, 20.2);
    reveal(c, CFG.pilotLine2, W / 2, 980, { size: 48, w: 500, color: '#fbf1dc', glow: 'rgba(0,0,0,0.9)', blur: 12 }, t, 20.4, 24.0);
  }
  if (t >= T.final) finalOverlay(c, t);
}
function stationOverlay(c, t, k, u, pose) {
  const s = CFG.stations[k];
  // כותרות
  reveal(c, s.ordinal, W / 2, 110, { size: 38, w: 300, color: '#e9c97e', ls: 10 }, u, 2.2, 5.6);
  reveal(c, s.value, W / 2, 215, { size: 124, f: 'serif', w: 700, color: '#fff7e6', glow: 'rgba(255,180,80,0.75)', blur: 40, double: true }, u, 2.5, 5.6);
  reveal(c, s.line, W / 2, 1010, { size: 50, f: 'serif', color: '#f6e2b5', glow: 'rgba(0,0,0,0.8)', blur: 14 }, u, 3.0, 5.6);
  // תמונות
  const imgs = PH.station[k], n = imgs.length, d = 12 / n;
  // משך לכל תמונה: שווה, או לפי משקלים מהגדרות (durations)
  const wts = (s.durations && s.durations.length === n) ? s.durations : Array(n).fill(1);
  const wsum = wts.reduce((x, y) => x + y, 0);
  const slot = i => { let st = 5.2; for (let j = 0; j < i; j++) st += 12 * wts[j] / wsum; return [st, 12 * wts[i] / wsum]; };
  c.fillStyle = `rgba(4,5,14,${0.45 * win(u, 4.8, 17.6, 1, 0.8)})`; c.fillRect(0, 0, W, H);
  for (let i = 0; i < n; i++) {
    const [a0, di] = slot(i), a1 = a0 + di + 0.4;
    const a = win(u, a0, a1, 0.8, 0.8); if (a <= 0) continue;
    const p = clamp((u - a0) / (a1 - a0));
    const dir = i % 2 ? 1 : -1;
    const it = imgs[i];
    const img = it.clip ? it.frames[clamp(Math.floor((u - a0) * it.fps), 0, it.frames.length - 1)] : it;
    const ar = img.width / img.height;
    let h = ar < 1 ? 720 : 640, w = h * ar; if (w > 1200) { w = 1200; h = w / ar; }
    photoCard(c, img, W / 2 + dir * lerp(30, -30, p), H / 2 - 40 + lerp(10, -10, p), w, h, dir * lerp(0.03, 0.012, p), lerp(1.0, 1.09, p), a, lerp(0.45, 0.55, p));
  }
  // כיתוב מצחיק לכל תמונה
  const caps = s.captions || [];
  for (let i = 0; i < n; i++) {
    if (!caps[i]) continue;
    const [a0, di] = slot(i);
    reveal(c, caps[i], W / 2, 925, { size: 46, f: 'serif', w: 700, color: '#fff4dc', glow: 'rgba(0,0,0,0.95)', blur: 16, double: true }, u, a0 + 0.4, a0 + di + 0.2);
  }
  // שם הערך + מונה נרות קטן
  const ha = win(u, 5.6, 17.4, 0.8, 0.8);
  fuelGauge(c, (k + 1) / 8, ha, u);
  txt(c, `${s.value}`, W / 2, 978, { size: 40, f: 'serif', w: 700, color: '#f3d58a', a: ha, glow: 'rgba(0,0,0,0.9)', blur: 12 });
  for (let j = 0; j < 8; j++) {
    const x = W / 2 + (3.5 - j) * 26, y = 1004, on = j <= k;
    c.globalAlpha = ha; c.fillStyle = on ? '#ffc861' : 'rgba(255,255,255,0.25)'; c.beginPath(); c.arc(x, y, on ? 6 : 4, 0, 6.29); c.fill();
    if (on) { c.globalCompositeOperation = 'lighter'; sprite(c, A.glowWarm, x, y, 30, 0.5 * ha); c.globalCompositeOperation = 'source-over'; }
    c.globalAlpha = 1;
  }
}
// מד דלק שבמקום לרדת – עולה
function fuelGauge(c, level, a, u) {
  if (a <= 0.01) return;
  const x = 1640, y = 968, w = 220, h = 18;
  const shown = lerp(level - 1 / 8, level, eo((u - 2.0) / 1.5));
  c.save(); c.globalAlpha = a;
  txt(c, 'דלק', x + w + 12, y + h / 2, { size: 26, w: 500, color: '#ffc061', align: 'right' });
  c.fillStyle = 'rgba(255,255,255,0.12)'; c.beginPath(); c.roundRect(x, y, w, h, 9); c.fill();
  const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#ff8a2a'); g.addColorStop(1, '#ffd27a');
  c.fillStyle = g; c.beginPath(); c.roundRect(x + w * (1 - shown), y, w * shown, h, 9); c.fill();
  c.restore();
}
// כפתור הקריאה לדיילת: בועת הודעה של תלמיד
function callBubble(c, tg) {
  for (const m of CFG.callButton || []) {
    const d = tg - m.t; if (d < 0 || d > 3.4) continue;
    const a = win(d, 0, 3.4, 0.25, 0.4), pop = 1 + 0.12 * Math.exp(-d * 9) * Math.sin(d * 30);
    c.save(); c.globalAlpha = a;
    c.font = '500 40px Rubik'; c.direction = 'rtl';
    const tw = c.measureText(m.text).width, bw = tw + 120, bh = 84;
    const x = W - 90 - bw, y = 120;
    c.translate(x + bw, y + bh / 2); c.scale(pop, pop); c.translate(-(x + bw), -(y + bh / 2));
    c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 30; c.shadowOffsetY = 10;
    c.fillStyle = '#f4f1ea'; c.beginPath(); c.roundRect(x, y, bw, bh, 26); c.fill();
    c.beginPath(); c.moveTo(x + bw - 30, y + bh - 2); c.lineTo(x + bw + 6, y + bh + 22); c.lineTo(x + bw - 60, y + bh - 2); c.fill();
    c.shadowColor = 'transparent';
    c.fillStyle = '#d9a53c'; c.beginPath(); c.arc(x + bw - 42, y + bh / 2, 24, 0, 6.29); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x + bw - 54, y + bh / 2 + 9); c.quadraticCurveTo(x + bw - 54, y + bh / 2 - 14, x + bw - 42, y + bh / 2 - 14);
    c.quadraticCurveTo(x + bw - 30, y + bh / 2 - 14, x + bw - 30, y + bh / 2 + 9); c.closePath(); c.fill();
    c.beginPath(); c.arc(x + bw - 42, y + bh / 2 + 12, 4, 0, 6.29); c.fill();
    txt(c, m.text, x + bw - 80, y + bh / 2 + 2, { size: 40, w: 500, color: '#1b2238', align: 'right' });
    c.restore();
  }
}
function eighthOverlay(c, t, pose) {
  const E = CFG.eighth, u = t - T.eighth;
  reveal(c, E.ordinal, W / 2, 110, { size: 38, w: 300, color: '#e9c97e', ls: 10 }, u, 0.3, 3.6);
  reveal(c, E.value, W / 2, 215, { size: 116, f: 'serif', w: 700, color: '#fff7e6', glow: 'rgba(255,180,80,0.75)', blur: 40, double: true }, u, 0.6, 3.6);
  // הילדים עפים אחד-אחד אל מקומם בחנוכייה
  for (let i = SLOTS.length - 1; i >= 0; i--) {
    const s0 = kidStart(i), d = t - s0;
    if (d < 0 || d > 1.65) continue;
    const img = PH.students[i];
    const [tx, ty] = toScreen(pose, SLOTS[i].x, SLOTS[i].y);
    const big = 430;
    let x, y, sz, a = 1;
    if (d < 0.75) { const k = eo(d / 0.35); x = W / 2; y = H / 2 - 20; sz = big * lerp(0.85, 1, k); a = clamp(d / 0.3); }
    else { const k = eio((d - 0.75) / 0.9); x = lerp(W / 2, tx, k); y = lerp(H / 2 - 20, ty, k) - Math.sin(k * Math.PI) * 60; sz = lerp(big, TILE * pose.sc, k);
      c.globalCompositeOperation = 'lighter'; sprite(c, A.glowGold, x, y, sz * 0.9, 0.35 * k); c.globalCompositeOperation = 'source-over'; }
    c.save(); c.globalAlpha = a; c.translate(x, y);
    c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 40 * (sz / big);
    c.fillStyle = '#f2d389'; c.beginPath(); c.roundRect(-sz / 2 - 8, -sz / 2 - 8, sz + 16, sz + 16, 18 * sz / big + 6); c.fill();
    c.shadowColor = 'transparent';
    c.beginPath(); c.roundRect(-sz / 2, -sz / 2, sz, sz, 14 * sz / big + 4); c.clip();
    coverDraw(c, img, -sz / 2, -sz / 2, sz, sz, 1);
    c.restore();
    const nm = (CFG.studentNames || [])[i];
    if (CFG.showNames && nm) txt(c, nm, W / 2, H / 2 + 270, { size: 52, f: 'serif', w: 700, color: '#fff4dc', glow: 'rgba(0,0,0,0.9)', blur: 14, a: win(d, 0, 0.9, 0.2, 0.25) });
  }
  // כל התמונות שולחות ניצוץ אל הנר השמיני
  const [cx8, cy8] = toScreen(pose, CANDLE_X[7], -6 - 88 - 10);
  for (let i = 0; i < SLOTS.length; i++) {
    const s0 = T.converge + (i / SLOTS.length) * 1.6, d = t - s0;
    if (d < 0 || d > 1.0) continue;
    const [x0, y0] = toScreen(pose, SLOTS[i].x, SLOTS[i].y);
    sparkPath(c, x0, y0, cx8, cy8, eio(d / 1.0), 120 + (i % 5) * 30);
  }
  // הבזק גדול + הארה
  const fl = t - T.ignite8;
  if (fl > 0 && fl < 3) { c.globalCompositeOperation = 'lighter'; sprite(c, A.glowWarm, W / 2, H / 2, 1400, 0.55 * Math.exp(-fl * 1.4)); c.globalCompositeOperation = 'source-over'; }
  reveal(c, E.line, W / 2, 1025, { size: 58, f: 'serif', color: '#fff2d6', glow: 'rgba(255,170,70,0.8)', blur: 26 }, t, 223.6, 228.8);
}
function finalOverlay(c, t) {
  reveal(c, CFG.finalLine1, W / 2, 925, { size: 58, f: 'serif', color: '#fff2d6', glow: 'rgba(0,0,0,0.8)', blur: 16 }, t, 246, 256);
  reveal(c, CFG.finalLine2, W / 2, 1010, { size: 92, f: 'serif', w: 700, color: '#ffd27a', glow: 'rgba(255,160,60,0.8)', blur: 36, double: true }, t, 249.2, 256);
  reveal(c, CFG.signature, W / 2, 945, { size: 60, f: 'serif', color: '#fff2d6', glow: 'rgba(255,170,70,0.6)', blur: 22 }, t, 256.8, 266);
  reveal(c, `${CFG.className} · חג אורים שמח · ${CFG.year}`, W / 2, 1025, { size: 34, w: 300, color: '#e9c97e', ls: 6 }, t, 257.6, 266);
}

// =====================================================================
//  סצנת העלייה למטוס (16 שניות, נכנסת אחרי כרטיס הטיסה)
// =====================================================================
const BOARD0 = 16, BLEN = 16;
const PLANE = { nose: 175, tail: 1820, top: 420, bot: 620, doorX: 410, groundY: 762 };
const WINX = i => 500 + i * (1140 / 33);
const boardStart = i => -2.5 + i * 0.3;          // מתי כל תלמיד מתחיל ללכת
const WALK = 4.5, CLIMB = 1.4;
const boardTime = i => boardStart(i) + WALK + CLIMB; // מתי נכנס בדלת ומדליק חלון
const STAIR_TOP = [455, 590], STAIR_BOT = [700, 762];

function fuselagePath(c) {
  const P = PLANE;
  c.beginPath();
  c.moveTo(330, P.top);
  c.lineTo(1580, P.top);
  c.bezierCurveTo(1690, P.top + 4, 1780, 440, 1830, 468);
  c.lineTo(1828, 500);
  c.bezierCurveTo(1760, 540, 1640, 612, 1500, P.bot);
  c.lineTo(330, P.bot);
  c.bezierCurveTo(240, P.bot, 178, 590, P.nose, 540);
  c.bezierCurveTo(180, 480, 250, P.top, 330, P.top);
  c.closePath();
}
function drawPlane(c, u) {
  const P = PLANE;
  // צל על המסלול
  const sh = c.createRadialGradient(1000, P.groundY + 6, 50, 1000, P.groundY + 6, 900);
  sh.addColorStop(0, 'rgba(0,0,0,0.55)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
  c.save(); c.scale(1, 0.08); c.fillStyle = sh; c.beginPath(); c.arc(1000, (P.groundY + 6) / 0.08, 900, 0, 6.29); c.fill(); c.restore();
  // הגה כיוון (זנב)
  let g = c.createLinearGradient(0, 200, 0, 470); g.addColorStop(0, '#1b2a5c'); g.addColorStop(1, '#2d3f7a');
  c.fillStyle = g; c.beginPath(); c.moveTo(1590, P.top + 2); c.lineTo(1735, 205); c.lineTo(1815, 205); c.lineTo(1800, 455); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(200,215,255,0.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(1735, 205); c.lineTo(1815, 205); c.stroke();
  flameLogo(c, 1752, 300, 0.9);
  // גוף
  fuselagePath(c);
  g = c.createLinearGradient(0, P.top, 0, P.bot);
  g.addColorStop(0, '#eef1f8'); g.addColorStop(0.35, '#cdd3e0'); g.addColorStop(0.75, '#8b92a6'); g.addColorStop(1, '#3f4556');
  c.fillStyle = g; c.fill();
  c.save(); fuselagePath(c); c.clip();
  c.fillStyle = '#1b2a5c'; c.fillRect(150, 556, 1700, 16);
  c.fillStyle = '#d9a53c'; c.fillRect(150, 575, 1700, 4);
  // אור חם מהדלת הפתוחה על הגוף
  c.globalCompositeOperation = 'lighter'; sprite(c, A.glowWarm, P.doorX, 520, 260, 0.25 * (1 - ss(14.6, 15.3, u))); c.globalCompositeOperation = 'source-over';
  c.restore();
  c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(330, P.top + 1.5); c.lineTo(1580, P.top + 1.5); c.stroke();
  txt(c, CFG.planeName || 'טיסת האור', 1150, 455, { size: 38, f: 'serif', w: 700, color: '#1b2a5c' });
  txt(c, CFG.className, 1490, 455, { size: 30, w: 500, color: '#b8892f' });
  // חלונות קוקפיט
  c.fillStyle = '#141a2e';
  c.beginPath(); c.moveTo(212, 486); c.lineTo(236, 468); c.lineTo(262, 468); c.lineTo(258, 488); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(268, 468); c.lineTo(300, 466); c.lineTo(300, 488); c.lineTo(264, 488); c.closePath(); c.fill();
  // חלונות נוסעים: כל חלון נדלק עם תמונת התלמיד שעלה
  for (let i = 0; i < 34; i++) {
    const x = WINX(i), y = 490, w = 20, h = 30;
    const lit = ss(boardTime(i), boardTime(i) + 0.45, u);
    c.save(); c.beginPath(); c.roundRect(x - w / 2, y, w, h, 9); c.clip();
    c.fillStyle = '#1a2238'; c.fillRect(x - w / 2, y, w, h);
    if (lit > 0) {
      c.globalAlpha = lit; coverDraw(c, PH.students[i], x - w / 2, y, w, h, 1);
      c.fillStyle = 'rgba(255,190,110,0.28)'; c.fillRect(x - w / 2, y, w, h);
    }
    c.globalAlpha = 1; c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(x - w / 2, y, w * 0.35, h);
    c.restore();
    if (lit > 0) { c.globalCompositeOperation = 'lighter'; sprite(c, A.glowWarm, x, y + h / 2, 34, 0.55 * lit); sprite(c, A.glowWhite, x, y + h / 2, 60, 0.5 * Math.exp(-(u - boardTime(i)) * 4) * (u > boardTime(i))); c.globalCompositeOperation = 'source-over'; }
  }
  // דלת
  const dx = P.doorX - 30, dy = 455, dw = 60, dh = 135;
  const close = ss(14.6, 15.3, u);
  c.fillStyle = '#2b1d10'; c.beginPath(); c.roundRect(dx, dy, dw, dh, 12); c.fill();
  const dg = c.createLinearGradient(0, dy, 0, dy + dh); dg.addColorStop(0, '#ffd99a'); dg.addColorStop(1, '#c07a2e');
  c.fillStyle = dg; c.globalAlpha = 0.9 * (1 - close); c.beginPath(); c.roundRect(dx + 5, dy + 5, dw - 10, dh - 10, 9); c.fill(); c.globalAlpha = 1;
  if (close > 0) { c.fillStyle = '#c3c9d6'; c.beginPath(); c.roundRect(dx + lerp(-50, 0, close), dy, dw, dh, 12); c.save(); c.clip(); c.fillRect(dx - 60, dy, dw + 60, dh); c.restore(); }
  c.strokeStyle = 'rgba(40,45,60,0.6)'; c.lineWidth = 2; c.beginPath(); c.roundRect(dx, dy, dw, dh, 12); c.stroke();
  // כנף ומנוע
  g = c.createLinearGradient(0, 595, 0, 700); g.addColorStop(0, '#b9c0cf'); g.addColorStop(1, '#5d6476');
  c.fillStyle = g; c.beginPath(); c.moveTo(820, 598); c.lineTo(1230, 606); c.lineTo(1010, 688); c.lineTo(930, 690); c.closePath(); c.fill();
  g = c.createLinearGradient(0, 630, 0, 712); g.addColorStop(0, '#d5dae4'); g.addColorStop(0.5, '#9aa1b2'); g.addColorStop(1, '#4b5162');
  c.fillStyle = g; c.beginPath(); c.roundRect(880, 632, 190, 78, 36); c.fill();
  c.fillStyle = '#10131c'; c.beginPath(); c.ellipse(892, 671, 14, 36, 0, 0, 6.29); c.fill();
  c.fillStyle = '#1b2a5c'; c.fillRect(980, 632, 8, 78);
  // גלגלים
  c.strokeStyle = '#3a3f4d'; c.lineWidth = 9;
  for (const [gx, gy] of [[300, P.bot - 6], [1060, P.bot + 60]]) { c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx, P.groundY - 22); c.stroke(); }
  for (const wx of [292, 1042, 1080]) { c.fillStyle = '#0b0c10'; c.beginPath(); c.arc(wx, P.groundY - 22, 22, 0, 6.29); c.fill(); c.fillStyle = '#5b606c'; c.beginPath(); c.arc(wx, P.groundY - 22, 8, 0, 6.29); c.fill(); }
  // אורות ניווט מהבהבים
  c.globalCompositeOperation = 'lighter';
  const bl = (Math.sin(u * 6) > 0.6) ? 1 : 0.15;
  sprite(c, glowRed(), 1000, P.top - 4, 40, bl); sprite(c, A.glowWhite, 1820, 470, 36, (u % 1.3) < 0.12 ? 1 : 0.1);
  c.globalCompositeOperation = 'source-over';
}
let _gr = null; function glowRed() { return _gr || (_gr = glowSprite(255, 60, 50)); }
function flameLogo(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const g = c.createLinearGradient(0, -40, 0, 30); g.addColorStop(0, '#fff1c0'); g.addColorStop(1, '#d9a53c');
  c.fillStyle = g; c.beginPath(); c.moveTo(0, -42); c.bezierCurveTo(-26, -6, -22, 22, 0, 30); c.bezierCurveTo(22, 22, 26, -6, 0, -42); c.fill();
  c.fillStyle = '#1b2a5c'; c.beginPath(); c.moveTo(0, -6); c.bezierCurveTo(-9, 8, -8, 20, 0, 24); c.bezierCurveTo(8, 20, 9, 8, 0, -6); c.fill();
  c.restore();
}
function drawStairs(c) {
  const [x1, y1] = STAIR_TOP, [x0, y0] = STAIR_BOT;
  c.save();
  // רכב מדרגות
  c.fillStyle = '#2a2e3a'; c.beginPath(); c.moveTo(x1 + 10, y1 + 6); c.lineTo(x0 + 60, y0 - 34); c.lineTo(x0 + 60, y0 - 10); c.lineTo(x1 + 40, y1 + 60); c.closePath(); c.fill();
  c.fillStyle = '#d9a53c'; c.fillRect(x0 - 10, y0 - 40, 120, 26);
  c.fillStyle = '#0b0c10'; for (const wx of [x0 + 10, x0 + 90]) { c.beginPath(); c.arc(wx, y0 - 10, 12, 0, 6.29); c.fill(); }
  // מדרגות
  c.strokeStyle = '#8f96a8'; c.lineWidth = 3;
  for (let k = 0; k <= 12; k++) { const q = k / 12; const x = lerp(x0, x1, q), y = lerp(y0 - 14, y1, q); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 34, y); c.stroke(); }
  // מעקה
  c.strokeStyle = '#c9ceda'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(x0 + 30, y0 - 64); c.lineTo(x1 + 30, y1 - 52); c.stroke();
  for (let k = 0; k <= 6; k++) { const q = k / 6; const x = lerp(x0 + 30, x1 + 30, q), y = lerp(y0 - 64, y1 - 52, q); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 50); c.stroke(); }
  c.restore();
}
// דמות-צללית של תלמיד/ה הולכים
function walker(c, x, y, ph, i, sc = 1) {
  const r = rng(500 + i); const hgt = (70 + r() * 14) * sc, pack = r() < 0.6, hair = r() < 0.45;
  const sw = Math.sin(ph) * 0.45, bob = Math.abs(Math.sin(ph)) * 2.5;
  c.save(); c.translate(x, y - bob);
  const draw = (col) => {
    c.strokeStyle = col; c.fillStyle = col; c.lineCap = 'round';
    c.lineWidth = 7 * sc;
    const hip = -hgt * 0.45, sh = -hgt * 0.8;
    c.beginPath(); c.moveTo(0, hip); c.lineTo(Math.sin(sw) * hgt * 0.28, 0); c.moveTo(0, hip); c.lineTo(-Math.sin(sw) * hgt * 0.28, 0); c.stroke();
    c.lineWidth = 15 * sc; c.beginPath(); c.moveTo(0, hip); c.lineTo(0, sh); c.stroke();
    c.lineWidth = 5.5 * sc; c.beginPath(); c.moveTo(0, sh + 4); c.lineTo(-Math.sin(sw) * hgt * 0.22, sh + hgt * 0.3); c.moveTo(0, sh + 4); c.lineTo(Math.sin(sw) * hgt * 0.22, sh + hgt * 0.3); c.stroke();
    c.beginPath(); c.arc(0, sh - hgt * 0.11, hgt * 0.1, 0, 6.29); c.fill();
    if (hair) { c.beginPath(); c.ellipse(hgt * 0.06, sh - hgt * 0.06, hgt * 0.05, hgt * 0.12, 0.3, 0, 6.29); c.fill(); }
    if (pack) { c.beginPath(); c.roundRect(4 * sc, sh + 2, hgt * 0.16, hgt * 0.26, 5); c.fill(); }
  };
  c.translate(1.6, -1); draw('rgba(255,190,120,0.55)');   // קו אור חם מאחור
  c.translate(-1.6, 1); draw('#0a0c14');
  c.restore();
}
function sceneBoard(c, u) {
  // רקע: שמי לילה ואורות העיר
  drawWorld(c, 4 + u, 0, 0);
  // מצלמה: תזוזה עדינה ואז התקרבות לחלונות
  const k = eio((u - 11.2) / 4.3);
  const z = 1.14 + 0.04 * clamp(u / 11.2) + 1.0 * k;
  const fx = lerp(1010, 1070, k), fy = lerp(585, 505, k);
  c.save(); c.translate(960, 540); c.scale(z, z); c.translate(-fx, -fy);
  // פנסי רחבה וקרני אור
  c.globalCompositeOperation = 'lighter';
  for (const [lx, ly] of [[1560, 150], [150, 170]]) {
    const g = c.createLinearGradient(lx, ly, lx, PLANE.groundY);
    g.addColorStop(0, 'rgba(255,210,150,0.10)'); g.addColorStop(1, 'rgba(255,210,150,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(lx - 10, ly); c.lineTo(lx + 10, ly); c.lineTo(lx + 420, PLANE.groundY + 40); c.lineTo(lx - 420, PLANE.groundY + 40); c.closePath(); c.fill();
    sprite(c, A.glowWarm, lx, ly, 160, 0.7); sprite(c, A.glowWhite, lx, ly, 30, 1);
  }
  c.globalCompositeOperation = 'source-over';
  // רחבת המטוסים
  const tg = c.createLinearGradient(0, 690, 0, H + 200); tg.addColorStop(0, '#0d1019'); tg.addColorStop(1, '#040406');
  c.fillStyle = tg; c.fillRect(-200, 690, W + 400, H);
  c.fillStyle = 'rgba(217,165,60,0.55)'; c.fillRect(-200, 812, W + 400, 5);
  c.globalCompositeOperation = 'lighter';
  sprite(c, A.glowWarm, 1560, 800, 520, 0.12); sprite(c, A.glowWarm, 150, 800, 480, 0.1);
  c.globalCompositeOperation = 'source-over';
  drawPlane(c, u);
  // תלמידים בתור, על הקרקע ועל המדרגות
  const climbers = [];
  for (let i = 33; i >= 0; i--) {
    const d = u - boardStart(i);
    if (d < 0 || d > WALK + CLIMB + 0.2) continue;
    let x, y, ph = d * 9 + i;
    if (d < WALK) { x = lerp(1990, STAIR_BOT[0] + 20, d / WALK); y = PLANE.groundY + 30; walker(c, x, y, ph, i); }
    else { const q = clamp((d - WALK) / CLIMB); climbers.push([lerp(STAIR_BOT[0] + 20, STAIR_TOP[0] + 15, q), lerp(STAIR_BOT[1] - 14, STAIR_TOP[1], q), ph, i, d]); }
  }
  drawStairs(c);
  for (const [x, y, ph, i, d] of climbers) { c.globalAlpha = 1 - ss(WALK + CLIMB - 0.05, WALK + CLIMB + 0.2, d); walker(c, x, y, ph, i, 0.95); c.globalAlpha = 1; }
  c.restore();
  // כיתובים
  reveal(c, CFG.boardingTop || '', W / 2, 110, { size: 40, w: 400, color: '#f3d58a', ls: 4, glow: 'rgba(0,0,0,0.9)', blur: 14 }, u, 0.6, 5.5);
  reveal(c, CFG.boardingLine || '', W / 2, 975, { size: 60, f: 'serif', w: 700, color: '#fff4dc', glow: 'rgba(255,170,70,0.6)', blur: 26 }, u, 12.4, 15.9);
}

// =====================================================================
//  הרכבת פריים
// =====================================================================
let buf = null;
function renderStory(tg) {
  ctx.setTransform(S, 0, 0, S, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  // סצנת העלייה למטוס נכנסת בין הכרטיס לתא הנוסעים; כל השאר זז ב-16 שניות
  if (tg >= BOARD0 - 0.4 && tg < BOARD0 + BLEN + 0.4) {
    const a = ss(BOARD0, BOARD0 + 0.9, tg) * (1 - ss(BOARD0 + BLEN - 0.9, BOARD0 + BLEN, tg));
    drawLayer(a, c => sceneBoard(c, tg - BOARD0));
  }
  const t = tg < BOARD0 ? tg : tg >= BOARD0 + BLEN ? tg - BLEN : -1;
  if (t < 0) { post(tg); return; }
  if (t < T.pass + 0.6) sceneOpening(ctx, t);
  if (t >= T.pass - 0.6 && t < T.ann) {
    const a = ss(T.pass - 0.6, T.pass + 0.6, t) * (1 - ss(T.ann - 1.0, T.ann, t));
    drawLayer(a, c => scenePass(c, t));
  }
  if (t >= T.ann && tg >= BOARD0 + BLEN) {
    let a = ss(T.ann, T.ann + 1.0, t);
    if (t > T.final - 1.5 && t < T.final + 1.5) a *= t < T.final ? 1 - ss(T.final - 1.5, T.final, t) : ss(T.final, T.final + 1.5, t);
    a *= 1 - ss(T.end - 3, T.end, t);
    drawLayer(a, c => sceneSky(c, t));
  }
  callBubble(ctx, tg);
  post(tg);
}
function post(tg) {   // גרעין קולנועי + ויניטה
  ctx.globalAlpha = 1; ctx.drawImage(A.vignette, 0, 0);
  ctx.globalAlpha = 0.045; ctx.drawImage(A.grain[Math.floor(tg * 24) % 4], 0, 0, W, H); ctx.globalAlpha = 1;
}
function drawLayer(a, fn) {
  if (a <= 0.003) return;
  if (a >= 0.997) { fn(ctx); return; }
  const bc = buf.getContext('2d'); bc.setTransform(S, 0, 0, S, 0, 0); bc.globalAlpha = 1; bc.globalCompositeOperation = 'source-over';
  bc.fillStyle = '#000'; bc.fillRect(0, 0, W, H); fn(bc);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.drawImage(buf, 0, 0); ctx.restore();
}

async function init(cfg, scale = 1) {
  CFG = cfg; S = scale;
  canvas.width = Math.round(W * S); canvas.height = Math.round(H * S);
  buf = mk(canvas.width, canvas.height);
  await document.fonts.load('700 40px "Frank Ruhl Libre"', 'אבג');
  await document.fonts.load('400 40px "Frank Ruhl Libre"', 'אבג');
  for (const w of [300, 400, 500]) await document.fonts.load(`${w} 40px Rubik`, 'אבג 123');
  await document.fonts.ready;
  buildAssets();
  await loadPhotos();
  return DURATION;
}

// =====================================================================
//  "חדשות ח׳3" – מסגרת מהדורת חדשות
// =====================================================================
const RED = '#d7263d', NAVY = '#0b1a3a';
function newsBg(c, u) {
  const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#071330'); g.addColorStop(0.6, '#0d2457'); g.addColorStop(1, '#2a0a1e');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // קרני אור נעות
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) {
    const x = ((u * 260 + i * 420) % (W + 800)) - 400;
    const lg = c.createLinearGradient(x - 120, 0, x + 120, 0);
    lg.addColorStop(0, 'rgba(120,170,255,0)'); lg.addColorStop(0.5, `rgba(120,170,255,${0.05 + 0.03 * (i % 2)})`); lg.addColorStop(1, 'rgba(120,170,255,0)');
    c.fillStyle = lg; c.save(); c.translate(x, H / 2); c.rotate(-0.35); c.fillRect(-160, -H, 320, H * 2); c.restore();
  }
  c.restore();
  // רשת קיר לד
  c.strokeStyle = 'rgba(140,180,255,0.06)'; c.lineWidth = 1;
  for (let x = 0; x < W; x += 60) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
  for (let y = 0; y < H; y += 60) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
}
function newsLogo(c, cx, cy, sc, u, a = 1) {
  c.save(); c.globalAlpha = a; c.translate(cx, cy); c.scale(sc, sc);
  // טבעות מסתובבות
  c.lineWidth = 6;
  for (let i = 0; i < 3; i++) {
    c.save(); c.rotate(u * (0.6 + i * 0.25) + i); c.scale(1, 0.32 + i * 0.12);
    c.strokeStyle = i === 1 ? 'rgba(215,38,61,0.85)' : 'rgba(170,200,255,0.55)';
    c.beginPath(); c.arc(0, 0, 230 + i * 28, 0, Math.PI * 1.6); c.stroke(); c.restore();
  }
  c.fillStyle = RED; c.beginPath(); c.roundRect(-300, -70, 600, 140, 18); c.fill();
  txt(c, 'חדשות ח׳3', 0, 4, { size: 96, f: 'serif', w: 700, color: '#fff' });
  c.restore();
}
function headline(c, u, d, label, text, img) {
  const a = win(u, 0, d, 0.35, 0.35); if (a <= 0) return;
  const k = eo(u / 0.6);
  c.save(); c.globalAlpha = a;
  // תמונה ממוסגרת בצד שמאל
  if (img) {
    const im = img.clip ? img.frames[Math.min(img.frames.length - 1, Math.floor(u * img.fps))] : img;
    c.save(); c.translate(lerp(-300, 0, k), 0);
    c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 40;
    c.fillStyle = '#fff'; c.fillRect(130, 250, 740, 560); c.shadowColor = 'transparent';
    c.beginPath(); c.rect(142, 262, 716, 536); c.clip(); coverDraw(c, im, 142, 262, 716, 536, 1 + u * 0.03); c.restore();
  }
  // תווית אדומה + כותרת
  c.fillStyle = RED; c.beginPath(); c.roundRect(lerp(W + 50, 1460, k), 340, 340, 70, 8); c.fill();
  txt(c, label, lerp(W + 220, 1630, k), 376, { size: 40, w: 700, color: '#fff' });
  const words = text.split(' '); let lines = [], cur = '';
  c.font = '700 66px "Frank Ruhl Libre"';
  for (const w of words) { const t2 = cur ? cur + ' ' + w : w; if (c.measureText(t2).width > 900 && cur) { lines.push(cur); cur = w; } else cur = t2; }
  lines.push(cur);
  lines.forEach((ln, i) => reveal(c, ln, 1800, 500 + i * 86, { size: 66, f: 'serif', w: 700, color: '#fff', align: 'right', glow: 'rgba(0,0,0,0.6)', blur: 12 }, u, 0.25 + i * 0.15, d + 1));
  c.restore();
}
function sceneNews(c, u) {
  newsBg(c, u);
  // 0–4.5: פתיח לוגו
  if (u < 5) {
    const pop = u < 1.2 ? eo(u / 1.2) : 1;
    newsLogo(c, W / 2, H / 2 - 30, lerp(0.4, 1.15, pop), u, win(u, 0, 5, 0.3, 0.5));
    reveal(c, `מהדורת חנוכה · רבעון ראשון · ${CFG.year}`, W / 2, H / 2 + 150, { size: 40, w: 400, color: '#cfe0ff', ls: 4 }, u, 1.6, 5);
    if (u > 1.15 && u < 1.6) { c.fillStyle = `rgba(255,255,255,${0.8 * (1 - (u - 1.15) / 0.45)})`; c.fillRect(0, 0, W, H); }
  }
  // 5–19: שלוש כותרות
  const H3 = CFG.newsHeadlines || [];
  H3.forEach((h, i) => {
    const t0 = 5 + i * 4.7;
    let img = null;
    if (h.photo) { const [k, j] = h.photo; img = (PH.station[k] || [])[j]; }
    headline(c, u - t0, 4.7, h.label, h.text, img);
  });
  // לוגו קטן בפינה
  if (u >= 5) newsLogo(c, 190, 90, 0.28, u, win(u, 5, 20, 0.4, 0.6));
  lowerTicker(c, u, win(u, 5, 20, 0.5, 0.6));
}
// פס חדשות רץ בתחתית
function lowerTicker(c, t, a) {
  if (a <= 0.01) return;
  const items = CFG.ticker || [];
  const str = items.join('   ✦   ') + '   ✦   ';
  c.save(); c.globalAlpha = a;
  c.fillStyle = 'rgba(7,19,48,0.92)'; c.fillRect(0, H - 64, W, 64);
  c.fillStyle = RED; c.fillRect(W - 230, H - 64, 230, 64);
  txt(c, 'מבזקים', W - 115, H - 32, { size: 34, w: 700, color: '#fff' });
  c.beginPath(); c.rect(0, H - 64, W - 230, 64); c.clip();
  c.font = '500 34px Rubik'; c.direction = 'rtl';
  const wdt = c.measureText(str).width;
  const off = (t * 140) % wdt;
  for (const k of [0, 1, 2]) txt(c, str, (W - 260) + off - k * wdt + 0, H - 32, { size: 34, w: 500, color: '#fff', align: 'right' });
  c.restore();
}
// כתובית תחתונה ("שם · תפקיד") בזמני הסיפור
function lowerThirds(c, ts) {
  for (const L of CFG.lowerThirds || []) {
    const d = ts - L.t; if (d < 0 || d > L.d) continue;
    const a = win(d, 0, L.d, 0.4, 0.4), k = eo(d / 0.6);
    c.save(); c.globalAlpha = a;
    const x = lerp(W + 40, W - 80, k);
    c.fillStyle = RED; c.beginPath(); c.roundRect(x - 640, 700, 640, 70, 6); c.fill();
    c.fillStyle = 'rgba(7,19,48,0.92)'; c.beginPath(); c.roundRect(x - 640, 770, 640, 52, 6); c.fill();
    txt(c, L.title, x - 30, 736, { size: 42, w: 700, color: '#fff', align: 'right' });
    txt(c, L.sub, x - 30, 797, { size: 30, w: 400, color: '#cfe0ff', align: 'right' });
    c.restore();
  }
}
function renderFrame(T0) {
  if (T0 < NEWS) {
    ctx.setTransform(S, 0, 0, S, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    sceneNews(ctx, T0);
    if (T0 > NEWS - 0.8) { ctx.fillStyle = `rgba(0,0,0,${ss(NEWS - 0.8, NEWS, T0)})`; ctx.fillRect(0, 0, W, H); }
    post(T0); return;
  }
  const ts = T0 - NEWS;
  renderStory(ts);
  ctx.setTransform(S, 0, 0, S, 0, 0); ctx.globalAlpha = 1;
  lowerThirds(ctx, ts);
  const tk = CFG.tickerFrom || [];
  for (const [a, b] of tk) { const al = win(ts, a, b, 0.6, 0.6); if (al > 0) lowerTicker(ctx, ts, al); }
}
window.init = init; window.renderFrame = renderFrame; window.DURATION = DURATION;
