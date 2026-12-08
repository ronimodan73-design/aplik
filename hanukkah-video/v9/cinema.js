// cinema.js – סצנות "קולנוע + קסם של אור" (השראה: אולפן חשוך, הולוגרמה כחולה, שובל זהוב)
// כל פונקציה מקבלת (c, u): c = קנבס 1920x1080, u = זמן בשניות מתחילת הסצנה.
// בלי תמונות של ילדים מכלים חיצוניים – הכול מצויר בקוד.
(function () {
const W = 1920, H = 1080;
const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
function R(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- כלים משותפים ----------
function glow(c, x, y, r, col, a = 1) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.35, `rgba(${col},${a * 0.35})`); g.addColorStop(1, `rgba(${col},0)`);
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
}
function letterbox(c, k = 1) { const h = 118 * k; c.fillStyle = '#000'; c.fillRect(0, 0, W, h); c.fillRect(0, H - h, W, h); }
function grade(c) {   // ויניטה + גרעין
  const v = c.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 1.05);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.75)');
  c.fillStyle = v; c.fillRect(0, 0, W, H);
}
function title(c, s, y, size, col = '#fff', a = 1, font = 'Frank Ruhl Libre') {
  c.save(); c.globalAlpha = a; c.direction = 'rtl'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `700 ${size}px "${font}"`; c.shadowColor = 'rgba(0,0,0,0.8)'; c.shadowBlur = 18; c.fillStyle = col; c.fillText(s, W / 2, y); c.restore();
}

// ---------- מטוס של אור (הולוגרמה) ----------
// מטוס במבט צד-אלכסוני, אף ימינה. s = גודל, kidsLit = כמה חלונות זהובים דולקים
function lightPlane(c, x, y, s, ang, t, kidsLit = 34) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  const body = () => {
    c.beginPath();
    c.moveTo(300, 0); c.bezierCurveTo(290, -34, 230, -46, 160, -46);
    c.lineTo(-230, -40); c.quadraticCurveTo(-300, -38, -330, -12); c.lineTo(-330, 10);
    c.quadraticCurveTo(-290, 40, -220, 42); c.lineTo(160, 44); c.bezierCurveTo(240, 44, 292, 30, 300, 0); c.closePath();
  };
  const wingFar = () => { c.beginPath(); c.moveTo(40, -40); c.lineTo(-60, -190); c.lineTo(-110, -190); c.lineTo(-60, -40); c.closePath(); };
  const wingNear = () => { c.beginPath(); c.moveTo(70, 20); c.lineTo(-90, 250); c.lineTo(-150, 250); c.lineTo(-50, 26); c.closePath(); };
  const fin = () => { c.beginPath(); c.moveTo(-210, -38); c.lineTo(-300, -170); c.lineTo(-340, -170); c.lineTo(-318, -20); c.closePath(); };
  const stab = () => { c.beginPath(); c.moveTo(-250, 18); c.lineTo(-320, 92); c.lineTo(-350, 92); c.lineTo(-322, 12); c.closePath(); };
  const shape = (fn, fillA) => {
    fn(); const g = c.createLinearGradient(0, -60, 0, 60);
    g.addColorStop(0, `rgba(150,215,255,${fillA})`); g.addColorStop(1, `rgba(40,110,230,${fillA * 0.7})`);
    c.fillStyle = g; c.fill();
    c.shadowColor = 'rgba(90,190,255,1)'; c.shadowBlur = 30; c.lineWidth = 3.2; c.strokeStyle = 'rgba(190,235,255,0.95)'; c.stroke();
    c.shadowBlur = 0;
  };
  c.globalCompositeOperation = 'lighter';
  shape(wingFar, 0.18); shape(fin, 0.22); shape(body, 0.28); shape(stab, 0.22);
  // קווי פאנלים פנימיים (מראה הולוגרמה)
  c.strokeStyle = 'rgba(160,225,255,0.35)'; c.lineWidth = 1.4;
  for (let k = -200; k <= 220; k += 60) { c.beginPath(); c.moveTo(k, -42); c.quadraticCurveTo(k + 8, 0, k, 42); c.stroke(); }
  c.beginPath(); c.moveTo(-300, 0); c.lineTo(290, 0); c.stroke();
  // חלונות – 34 אורות זהובים (הילדים)
  for (let i = 0; i < 34; i++) {
    const wx = 210 - i * 13.2, wy = -16;
    const on = i < kidsLit;
    const fl = 0.75 + 0.25 * Math.sin(t * 3 + i * 1.7);
    if (on) { glow(c, wx, wy, 16, '255,200,90', 0.55 * fl); c.fillStyle = `rgba(255,236,170,${0.95 * fl})`; }
    else c.fillStyle = 'rgba(120,180,255,0.25)';
    c.beginPath(); c.roundRect(wx - 4, wy - 6, 8, 12, 3); c.fill();
  }
  // תא טייס
  c.fillStyle = 'rgba(210,245,255,0.7)'; c.beginPath(); c.moveTo(262, -24); c.quadraticCurveTo(250, -36, 228, -38); c.lineTo(226, -22); c.closePath(); c.fill();
  shape(wingNear, 0.24);
  // מנועים
  for (const [ex, ey] of [[-20, 118], [-60, -110]]) {
    c.beginPath(); c.ellipse(ex, ey, 46, 18, 0, 0, Math.PI * 2);
    c.fillStyle = 'rgba(120,200,255,0.25)'; c.fill(); c.strokeStyle = 'rgba(200,240,255,0.9)'; c.lineWidth = 2.5; c.stroke();
    glow(c, ex - 48, ey, 40, '120,200,255', 0.6);
  }
  // נקודות אור בקצות הכנפיים
  glow(c, -120, 250, 30, '255,120,120', 0.8 * (0.5 + 0.5 * Math.sin(t * 6)));
  glow(c, -85, -190, 26, '120,255,170', 0.7 * (0.5 + 0.5 * Math.sin(t * 6 + 1)));
  c.restore();
}
// שובל זהוב: נקודות לאורך מסלול
function goldTrail(c, pts, t, seed = 7, w = 1) {
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let layer = 0; layer < 3; layer++) {
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.strokeStyle = ['rgba(255,170,50,0.10)', 'rgba(255,200,90,0.22)', 'rgba(255,240,190,0.75)'][layer];
    c.lineWidth = [60, 22, 4][layer] * w; c.lineCap = 'round'; c.lineJoin = 'round';
    c.shadowColor = 'rgba(255,180,60,1)'; c.shadowBlur = layer === 2 ? 20 : 0; c.stroke();
  }
  const r = R(seed);
  for (let i = 0; i < 260; i++) {
    const k = Math.floor(r() * (pts.length - 1)), f = r();
    const x = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f + (r() - 0.5) * 70 * w;
    const y = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f + (r() - 0.5) * 70 * w + Math.sin(t * 2 + i) * 4;
    const a = (0.3 + 0.7 * r()) * (k / pts.length);
    glow(c, x, y, 3 + r() * 9, '255,215,120', a);
  }
  c.restore();
}

// ================= סצנה 1: אולפן קולנוע חשוך – מטוס אור עולה ממחברת =================
function sceneCineStudio(c, u) {
  const push = 1 + 0.06 * ease(u / 8);                // נסיעת מצלמה איטית קדימה
  c.save(); c.translate(W / 2, H * 0.55); c.scale(push, push); c.translate(-W / 2, -H * 0.55);
  // קיר אחורי + רקע לבן מעוגל (סייקלורמה)
  c.fillStyle = '#05070c'; c.fillRect(0, 0, W, H);
  const cyc = c.createLinearGradient(0, 180, 0, 700);
  cyc.addColorStop(0, '#0e131b'); cyc.addColorStop(0.7, '#3a4350'); cyc.addColorStop(1, '#58616e');
  c.fillStyle = cyc; c.beginPath(); c.moveTo(430, 190); c.lineTo(1490, 190); c.lineTo(1490, 600); c.quadraticCurveTo(1490, 690, 1600, 700); c.lineTo(320, 700); c.quadraticCurveTo(430, 690, 430, 600); c.closePath(); c.fill();
  // שער מואר באמצע
  glow(c, 960, 520, 300, '200,220,255', 0.22);
  c.fillStyle = 'rgba(205,220,240,0.55)'; c.fillRect(905, 470, 110, 190);
  // רצפה מבריקה
  const fl = c.createLinearGradient(0, 640, 0, H);
  fl.addColorStop(0, '#30363f'); fl.addColorStop(1, '#0b0d11');
  c.fillStyle = fl; c.fillRect(0, 660, W, H - 660);
  c.save(); c.globalAlpha = 0.25; c.translate(0, 1320); c.scale(1, -1);   // השתקפות השער
  c.fillStyle = 'rgba(205,220,240,0.55)'; c.fillRect(905, 470, 110, 190); c.restore();
  // מסגרת תאורה (טראס) למעלה
  c.strokeStyle = '#1b2029'; c.lineWidth = 6;
  for (let i = 0; i < 2; i++) { c.beginPath(); c.moveTo(0, 60 + i * 26); c.lineTo(W, 60 + i * 26); c.stroke(); }
  c.lineWidth = 2; for (let x = 0; x < W; x += 40) { c.beginPath(); c.moveTo(x, 60); c.lineTo(x + 20, 86); c.lineTo(x + 40, 60); c.stroke(); }
  // מסילת צילום מתכנסת לשער
  c.strokeStyle = '#7d8590'; c.lineWidth = 5;
  for (const side of [-1, 1]) { c.beginPath(); c.moveTo(960 + side * 34, 690); c.lineTo(960 + side * 330, H + 40); c.stroke(); }
  c.strokeStyle = '#4b525c'; c.lineWidth = 4;
  for (let k = 0; k < 14; k++) { const f = Math.pow(k / 13, 1.7), y = 690 + f * 430, hw = 34 + f * 300; c.beginPath(); c.moveTo(960 - hw - 10, y); c.lineTo(960 + hw + 10, y); c.stroke(); }
  // פנסים (סופטבוקס) על חצובות
  for (const [lx, ly, rot] of [[250, 330, -0.35], [1660, 330, 0.35]]) {
    c.strokeStyle = '#2b313b'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(lx, ly + 60); c.lineTo(lx, 760); c.moveTo(lx, 760); c.lineTo(lx - 60, 840); c.moveTo(lx, 760); c.lineTo(lx + 60, 840); c.stroke();
    c.save(); c.translate(lx, ly); c.rotate(rot);
    c.fillStyle = '#1a1e25'; c.fillRect(-95, -70, 190, 140);
    c.fillStyle = '#fffaf0'; c.fillRect(-82, -58, 164, 116); c.restore();
    c.save(); c.globalCompositeOperation = 'lighter'; glow(c, lx, ly, 300, '255,225,180', 0.32); c.restore();
  }
  // מנוף מצלמה בצד ימין (צללית)
  c.fillStyle = '#0c0f14'; c.strokeStyle = '#0c0f14';
  c.beginPath(); c.moveTo(1500, 1080); c.lineTo(1560, 860); c.lineTo(1640, 860); c.lineTo(1700, 1080); c.fill();
  c.lineWidth = 46; c.lineCap = 'round'; c.beginPath(); c.moveTo(1920, 760); c.lineTo(1250, 300); c.stroke();
  c.fillStyle = '#10141a'; c.fillRect(1180, 290, 120, 80); c.fillStyle = '#2c3440'; c.beginPath(); c.arc(1190, 330, 26, 0, 7); c.fill();
  c.fillStyle = 'rgba(120,200,255,0.9)'; c.beginPath(); c.arc(1190, 330, 9, 0, 7); c.fill();
  // מחברת פתוחה על הרצפה (מרכז)
  const nx = 960, ny = 800;
  c.save(); c.translate(nx, ny);
  c.fillStyle = 'rgba(0,0,0,0.5)'; c.beginPath(); c.ellipse(0, 26, 210, 30, 0, 0, 7); c.fill();
  for (const sd of [-1, 1]) {
    c.fillStyle = '#eef0f3'; c.beginPath(); c.moveTo(0, 6); c.quadraticCurveTo(sd * 90, -26, sd * 190, -4); c.lineTo(sd * 200, 22); c.quadraticCurveTo(sd * 95, 0, 0, 30); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(80,120,200,0.35)'; c.lineWidth = 1.5;
    for (let k = 1; k < 6; k++) { c.beginPath(); c.moveTo(sd * 18, 8 + k * 3.4); c.quadraticCurveTo(sd * 95, -20 + k * 4.2, sd * 182, 0 + k * 3.4); c.stroke(); }
  }
  c.restore();
  // קרן אור עולה מהמחברת
  const rise = ease((u - 1) / 4);
  c.save(); c.globalCompositeOperation = 'lighter';
  const beam = c.createLinearGradient(0, ny, 0, ny - 520);
  beam.addColorStop(0, 'rgba(120,200,255,0.55)'); beam.addColorStop(1, 'rgba(120,200,255,0)');
  c.fillStyle = beam; c.beginPath(); c.moveTo(nx - 60, ny); c.lineTo(nx + 60, ny); c.lineTo(nx + 230, ny - 520); c.lineTo(nx - 230, ny - 520); c.closePath(); c.fill();
  glow(c, nx, ny - 10, 260, '120,200,255', 0.7);
  // חלקיקי אור כחולים
  const r = R(3);
  for (let i = 0; i < 160; i++) {
    const ph = (r() + u * (0.08 + r() * 0.1)) % 1;
    const px = nx + (r() - 0.5) * 380 * ph + Math.sin(i + u) * 10, py = ny - ph * 560;
    glow(c, px, py, 3 + r() * 7, '160,225,255', (1 - ph) * 0.9);
  }
  c.restore();
  // המטוס עולה
  const py = ny - 120 - 270 * rise;
  goldTrail(c, [[nx, ny - 10], [nx - 30, ny - 90], [nx - 120, py + 120], [nx - 230, py + 40]], u, 11, 0.6);
  lightPlane(c, nx + 60, py - 40, 0.62 + 0.1 * rise, -0.18, u, 34);
  // ניירות עפים
  const rp = R(21);
  for (let i = 0; i < 16; i++) {
    const x = 200 + rp() * 1500 + Math.sin(u * 0.7 + i) * 40, y = 120 + rp() * 560 + Math.cos(u * 0.9 + i) * 30;
    c.save(); c.translate(x, y); c.rotate(rp() * 6 + u * (rp() - 0.5)); c.scale(1, 0.4 + 0.6 * Math.abs(Math.sin(u + i)));
    c.fillStyle = `rgba(200,210,225,${0.25 + rp() * 0.3})`; c.fillRect(-22, -28, 44, 56); c.restore();
  }
  c.restore();
  grade(c); letterbox(c);
  title(c, 'כל מסע גדול מתחיל במחברת אחת.', H - 190, 50, '#eaf6ff', ease((u - 2) / 1.2));
}

// ================= סצנה 2: מטוס האור של ח3 מעל חומות ירושלים =================
function jerusalemWalls(c, baseY) {
  // חומה עם צינורות (משוננת) + מגדל דוד, מוארת בזהב חם מלמטה
  const g = c.createLinearGradient(0, baseY - 260, 0, baseY + 40);
  g.addColorStop(0, '#b08448'); g.addColorStop(0.5, '#6e4c26'); g.addColorStop(1, '#1e140b');
  c.fillStyle = g;
  c.beginPath(); c.moveTo(0, H);
  const top = x => baseY - 150 - 30 * Math.sin(x / 600) - (x > 1180 && x < 1420 ? 0 : 0);
  c.lineTo(0, top(0));
  for (let x = 0; x <= W; x += 36) { const y = top(x); c.lineTo(x, y); c.lineTo(x, y - 22); c.lineTo(x + 20, y - 22); c.lineTo(x + 20, y); }
  c.lineTo(W, H); c.closePath(); c.fill();
  // מצודה מרובעת (בהשראת מצודת דוד) – מגדל רחב עם צינורות
  const tx = 1300, ty = top(1300) - 170;
  const tg = c.createLinearGradient(tx - 110, 0, tx + 110, 0);
  tg.addColorStop(0, '#6a4622'); tg.addColorStop(0.4, '#d4a660'); tg.addColorStop(1, '#5a3a1c');
  c.fillStyle = tg; c.fillRect(tx - 105, ty, 210, 220);
  c.fillRect(tx - 118, ty - 14, 236, 22);
  for (let k = -118; k < 118; k += 34) c.fillRect(tx + k, ty - 40, 20, 28);
  c.fillStyle = '#2a1a0c'; for (const wx of [-50, 0, 50]) { c.beginPath(); c.moveTo(wx - 7, ty + 90); c.lineTo(wx - 7, ty + 60); c.arc(wx, ty + 60, 7, Math.PI, 0); c.lineTo(wx + 7, ty + 90); c.fill(); }
  c.fillStyle = '#3a2614'; c.fillRect(tx - 1.5, ty - 110, 3, 72);
  c.fillStyle = '#f2f2f2'; c.fillRect(tx + 1.5, ty - 108, 62, 40);
  c.fillStyle = '#1f5fd0'; c.fillRect(tx + 1.5, ty - 102, 62, 5); c.fillRect(tx + 1.5, ty - 78, 62, 5);
  // שער עם קשת
  const gx = 520, gy = top(520);
  c.fillStyle = '#1a120a'; c.beginPath(); c.moveTo(gx - 40, gy + 160); c.lineTo(gx - 40, gy + 70); c.arc(gx, gy + 70, 40, Math.PI, 0); c.lineTo(gx + 40, gy + 160); c.fill();
  // אבנים (קווים עדינים)
  c.strokeStyle = 'rgba(60,35,15,0.35)'; c.lineWidth = 1.5;
  for (let y = baseY - 140; y < H; y += 26) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  // אורות חמים לאורך החומה
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let x = 60; x < W; x += 170) glow(c, x, top(x) + 150, 120, '255,170,70', 0.35);
  c.restore();
}
function sceneLightPlane(c, u) {
  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#02040d'); sky.addColorStop(0.55, '#0b1a3a'); sky.addColorStop(1, '#2a2f55');
  c.fillStyle = sky; c.fillRect(0, 0, W, H);
  const r = R(5);
  for (let i = 0; i < 260; i++) { const a = 0.3 + 0.7 * r() * (0.7 + 0.3 * Math.sin(u * 2 + i)); c.fillStyle = `rgba(255,255,255,${a})`; c.fillRect(r() * W, r() * 640, r() < 0.1 ? 2.4 : 1.4, r() < 0.1 ? 2.4 : 1.4); }
  glow(c, 1580, 190, 170, '200,215,255', 0.35); c.fillStyle = '#eef2ff'; c.beginPath(); c.arc(1580, 190, 46, 0, 7); c.fill();
  // הר הזיתים / גבעות רחוקות
  c.fillStyle = '#0d1428'; c.beginPath(); c.moveTo(0, 760);
  for (let x = 0; x <= W; x += 60) c.lineTo(x, 700 - 50 * Math.sin(x / 380) - 20 * Math.sin(x / 130)); c.lineTo(W, H); c.lineTo(0, H); c.fill();
  // ערפל זוהר בגובה העיר
  const fog = c.createLinearGradient(0, 620, 0, 820); fog.addColorStop(0, 'rgba(255,170,90,0)'); fog.addColorStop(1, 'rgba(255,170,90,0.22)');
  c.fillStyle = fog; c.fillRect(0, 620, W, 200);
  jerusalemWalls(c, 960);
  // המטוס חוצה את המסך משמאל לימין, נוסק
  const p = u / 8, px = -200 + 2300 * p, py = 520 - 140 * p + 20 * Math.sin(u * 0.8);
  const pts = []; for (let k = 0; k < 40; k++) { const q = p - k * 0.012; pts.push([-200 + 2300 * q - 150, 520 - 140 * q + 20 * Math.sin((q * 8) * 0.8) + 30]); }
  goldTrail(c, pts, u, 9, 1);
  lightPlane(c, px, py, 0.95, -0.08, u, 34);
  // השתקפות האור על החומה
  c.save(); c.globalCompositeOperation = 'lighter'; glow(c, px, 820, 380, '120,190,255', 0.18); c.restore();
  grade(c); letterbox(c);
  title(c, 'טיסה ח3 · עצירת ביניים: ירושלים', 175, 40, '#ffe2a6', ease(u / 1.5), 'Rubik');
  title(c, '34 חלונות. 34 אורות.', H - 190, 54, '#eaf6ff', ease((u - 1.5) / 1.2));
}

// ================= סצנה 3: רוח מכבה נר – 33 אורות נדלקים =================
function heart(c, x, y, s) {
  c.beginPath(); c.moveTo(x, y + s * 0.32);
  c.bezierCurveTo(x - s * 0.55, y - s * 0.05, x - s * 0.5, y - s * 0.55, x, y - s * 0.28);
  c.bezierCurveTo(x + s * 0.5, y - s * 0.55, x + s * 0.55, y - s * 0.05, x, y + s * 0.32); c.closePath();
}
function scene33(c, u, opt = {}) {
  // u: 0–2 נר דולק, 2–3 רוח ועשן, 3–4 חושך, 4+ 33 נדלקים יחד (ובסוף הנר חוזר)
  c.fillStyle = '#030306'; c.fillRect(0, 0, W, H);
  const cx = 960, cy = 700;
  const lit33 = ease((u - 4) / 0.5);
  const back = ease((u - 5.2) / 0.8);          // הנר שכבה נדלק מחדש – מהם
  const alive = u < 2.3 ? 1 : 0;
  // 33 לבבות בקשת
  const r = R(33);
  for (let i = 0; i < 33; i++) {
    const a = Math.PI * (1.08 + 0.84 * i / 32), ring = i % 2 ? 520 : 430;
    const x = cx + Math.cos(a) * ring * 1.35, y = cy + 100 + Math.sin(a) * ring * 0.86;
    const del = r() * 0.25, k = ease((u - 4 - del) / 0.35);
    if (k <= 0) continue;
    const fl = 0.85 + 0.15 * Math.sin(u * 5 + i * 2.1);
    c.save(); c.globalCompositeOperation = 'lighter'; glow(c, x, y, 120, '255,190,80', 0.45 * k * fl); c.restore();
    // לב: מקום לתמונת ילד/ה (כרגע צללית)
    const s = 96;
    c.save(); heart(c, x, y, s); c.clip();
    const hg = c.createLinearGradient(x, y - s / 2, x, y + s / 2); hg.addColorStop(0, '#3b2a4a'); hg.addColorStop(1, '#1b1426');
    c.fillStyle = hg; c.fillRect(x - s, y - s, s * 2, s * 2);
    c.fillStyle = 'rgba(255,220,170,0.35)'; c.beginPath(); c.arc(x, y - 10, 13, 0, 7); c.fill();
    c.beginPath(); c.ellipse(x, y + 24, 24, 16, 0, Math.PI, 0); c.fill();
    c.restore();
    heart(c, x, y, s); c.lineWidth = 4; c.strokeStyle = `rgba(255,214,130,${k})`; c.shadowColor = 'rgba(255,190,80,1)'; c.shadowBlur = 24 * k; c.stroke(); c.shadowBlur = 0;
    // ניצוץ שעף לנר האמצעי
    if (back > 0 && back < 1) { const qx = x + (cx - x) * back, qy = y + (cy - 120 - y) * back - 120 * Math.sin(back * Math.PI); c.save(); c.globalCompositeOperation = 'lighter'; glow(c, qx, qy, 18, '255,220,140', 0.9); c.restore(); }
  }
  // הנר האמצעי
  c.fillStyle = '#efe7d6'; c.fillRect(cx - 22, cy - 100, 44, 230);
  const wg = c.createLinearGradient(cx - 22, 0, cx + 22, 0); wg.addColorStop(0, 'rgba(0,0,0,0.35)'); wg.addColorStop(0.5, 'rgba(255,255,255,0)'); wg.addColorStop(1, 'rgba(0,0,0,0.35)');
  c.fillStyle = wg; c.fillRect(cx - 22, cy - 100, 44, 230);
  c.strokeStyle = '#222'; c.lineWidth = 3; c.beginPath(); c.moveTo(cx, cy - 100); c.lineTo(cx, cy - 116); c.stroke();
  const fa = Math.max(alive * (u < 2 ? 1 : 1 - (u - 2) / 0.3), back);
  if (fa > 0) {
    const lean = u > 1.8 && u < 2.3 ? (u - 1.8) * 120 : 0;
    c.save(); c.globalCompositeOperation = 'lighter'; glow(c, cx, cy - 150, 260, '255,170,60', 0.55 * fa); c.restore();
    c.save(); c.translate(cx, cy - 118); c.globalAlpha = fa;
    const fg = c.createRadialGradient(0, -18, 2, 0, -18, 46); fg.addColorStop(0, '#fffbe8'); fg.addColorStop(0.5, '#ffc457'); fg.addColorStop(1, 'rgba(255,110,20,0)');
    c.fillStyle = fg; c.beginPath(); c.moveTo(0, 6); c.quadraticCurveTo(-18, -14, lean * 0.4, -70); c.quadraticCurveTo(18, -14, 0, 6); c.fill(); c.restore();
  }
  // עשן אחרי הכיבוי
  if (u > 2.1 && u < 4.6) {
    const sk = (u - 2.1) / 2.5;
    for (let k = 0; k < 6; k++) {
      const yy = cy - 120 - k * 40 * (0.4 + sk), xx = cx + Math.sin(k * 1.3 + u * 2) * 18 * (k / 2 + sk * 3);
      c.fillStyle = `rgba(170,170,180,${0.16 * (1 - sk) * (1 - k / 7)})`; c.beginPath(); c.arc(xx, yy, 10 + k * 6, 0, 7); c.fill();
    }
  }
  // קווי רוח
  if (u > 1.6 && u < 2.6) {
    const w = (u - 1.6) / 1;
    c.strokeStyle = `rgba(190,210,240,${0.35 * Math.sin(w * Math.PI)})`; c.lineWidth = 2;
    for (let k = 0; k < 5; k++) { const y = cy - 220 + k * 34, x0 = -200 + w * 2400 - k * 90; c.beginPath(); c.moveTo(x0, y); c.bezierCurveTo(x0 + 160, y - 20, x0 + 320, y + 20, x0 + 480, y); c.stroke(); }
  }
  grade(c); letterbox(c);
  if (opt.text !== false) {
    title(c, 'לפעמים רוח מכבה נר אחד.', 175, 52, '#f2f2f2', ease((u - 2.2) / 0.8) * (1 - ease((u - 3.8) / 0.4)));
    title(c, 'ואז 33 נדלקים בשבילו.', 175, 56, '#ffd98a', ease((u - 4.3) / 0.6));
    title(c, 'נר אחד מדליק נר אחר, ולא מאבד כלום.', H - 190, 44, '#fff', ease((u - 5.8) / 0.8), 'Rubik');
  }
}

window.CINEMA = { sceneCineStudio, sceneLightPlane, scene33, lightPlane, goldTrail, letterbox };
})();
