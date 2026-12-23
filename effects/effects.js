// חמשת אפקטי הנייר (23.12.2026): paper, morph, unroll, pause, reveal + כניסת "דף נייר" לכל סצנה (enter:"paper").
// הכול רגוע: בלי הבזק, בלי רעידה, בלי סחיפת מצלמה. parts = לכמה חלקים מחלקים, take = כמה חלקים צבועים.
const INK = '#22303c', RED = '#d8432f', CREAM = '#f3ead9', GREY = '#5c6872', BLUE = '#9fb6bd', PI = Math.PI;
const lerp = (a, b, k) => a + (b - a) * k;
const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const paperRnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const EDGE = Array.from({ length: 200 }, () => paperRnd() * 2 - 1);
const PAPER = document.createElement('canvas'); PAPER.width = W; PAPER.height = H;
{ const c = PAPER.getContext('2d'); c.fillStyle = CREAM; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 9000; i++) { c.strokeStyle = `rgba(${paperRnd() < .5 ? '120,95,60' : '255,255,255'},${paperRnd() * .16})`; const x = paperRnd() * W, y = paperRnd() * H, a = paperRnd() * 6.3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); c.stroke(); } }
const CX = W / 2, CY = 940, R = 330;
const shade = (b = 18, y = 8) => { ctx.shadowColor = 'rgba(60,40,15,.38)'; ctx.shadowBlur = b; ctx.shadowOffsetY = y; };
const bg = () => ctx.drawImage(PAPER, 0, 0);
const withAlpha = (a, f) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; f(); ctx.restore(); };
const seg = (t, a, b) => Math.min(easeOut(prog(t, a, .5)), 1 - prog(t, b - .35, .35));
// טקסט שמתכווץ לבד כדי לא לגעת בשוליים
function fit(s, x, y, size, col, max = 960, o = {}) { if (!s) return; ctx.font = `${o.weight || 900} ${size}px R`; const w = ctx.measureText(s).width; txt(s, x, y, w > max ? Math.floor(size * max / w) : size, col, o); }
const say = (s, t, a, b, y = 390, size = 78, col = INK) => { const k = seg(t, a, b); if (k > 0) fit(s, CX, y, size, col, 960, { alpha: k }); };

function wedge(cx, cy, r, a0, a1, col, o = {}) {
  withAlpha(o.alpha ?? 1, () => { ctx.translate(cx, cy); if (!o.flat) shade(); ctx.beginPath(); ctx.moveTo(0, 0);
    for (let i = 0; i <= 26; i++) { const a = lerp(a0, a1, i / 26), q = r + (o.rough || 0) * EDGE[(i * 7 + Math.round(a0 * 10) + 90) % 200]; ctx.lineTo(q * Math.cos(a), q * Math.sin(a)); }
    ctx.closePath(); ctx.fillStyle = col; ctx.fill(); });
}
// עיגול נייר מחולק. o: enter (0..1 לכל חלק), pull, red, pizza
function disc(p, o) {
  const n = p.parts, k = p.take, d = 2 * PI / n;
  for (let i = 0; i < n; i++) {
    const e = o.enter ? o.enter(i) : 1; if (e <= 0) continue;
    const a0 = -PI / 2 + i * d, mid = a0 + d / 2, on = i < k, off = (1 - e) * 900 + (on ? 34 * (o.pull || 0) : 0) + 7;
    const x = CX + Math.cos(mid) * off, y = CY + Math.sin(mid) * off, red = on ? (o.red || 0) : 0;
    if (o.pizza) wedge(x, y, R, a0, a0 + d, '#b8763a', { rough: 4 });
    const r = o.pizza ? R - 34 : R;
    wedge(x, y, r, a0, a0 + d, o.pizza ? '#f0b84a' : BLUE, { rough: o.pizza ? 3 : 0, flat: o.pizza });
    if (red) wedge(x, y, r, a0, a0 + d, RED, { flat: 1, alpha: red * (o.pizza ? .82 : 1) });
    if (o.pizza) for (const [q, w] of (n <= 6 ? [[.42, .45], [.62, .2], [.7, .72]] : [[.62, .5]])) { ctx.fillStyle = red > .5 ? '#a92c1c' : '#c8502f'; ctx.beginPath(); ctx.arc(x + Math.cos(a0 + w * d) * R * q, y + Math.sin(a0 + w * d) * R * q, n <= 6 ? 26 : 18, 0, 7); ctx.fill(); }
  }
}
function clockFace(p, hand) {
  ctx.save(); shade(); ctx.fillStyle = '#fffdf7'; ctx.beginPath(); ctx.arc(CX, CY, R, 0, 7); ctx.fill(); ctx.restore();
  const d = 2 * PI / p.parts; for (let i = 0; i < p.take; i++) wedge(CX, CY, R - 40, -PI / 2 + i * d, -PI / 2 + (i + 1) * d, RED, { flat: 1 });
  for (let i = 0; i < 12; i++) { const a = i * PI / 6 - PI / 2, b = i % 3 === 0; ctx.strokeStyle = INK; ctx.lineWidth = b ? 12 : 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(CX + Math.cos(a) * (R - (b ? 78 : 64)), CY + Math.sin(a) * (R - (b ? 78 : 64))); ctx.lineTo(CX + Math.cos(a) * (R - 50), CY + Math.sin(a) * (R - 50)); ctx.stroke(); }
  for (const [a, s] of [[-PI / 2, '12'], [0, '3'], [PI / 2, '6'], [PI, '9']]) txt(s, CX + Math.cos(a) * (R - 122), CY + Math.sin(a) * (R - 122), 58, INK, { ltr: true });
  const h = -PI / 2 + hand * 2 * PI * p.take / p.parts; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(CX, CY); ctx.lineTo(CX + Math.cos(h) * (R - 165), CY + Math.sin(h) * (R - 165)); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(CX, CY, 20, 0, 7); ctx.fill();
}
const FACES = { pizza: (p) => disc(p, { pizza: true, pull: p._pull ?? 0, red: 1 }), pie: p => disc(p, { red: 1 }), clock: (p, h = 1) => clockFace(p, h) };
// פס שנפתח מעיגול: u=0 עיגול, u=1 פס ישר. אורך הקטע הצבוע נשאר תמיד take/parts מהשלם
function band(p, u) {
  const n = 40 * p.parts, th = 2 * PI * (1 - u), L = lerp(2 * PI * (R - 20), 900, u) * (1 - .3 * Math.sin(PI * u)), w = lerp(40, 150, u); let x = 0, y = 0; const q = [[0, 0]];
  for (let i = 0; i < n; i++) { const h = th * (i + .5) / n; x += Math.cos(h) * L / n; y += Math.sin(h) * L / n; q.push([x, y]); }
  const xs = q.map(v => v[0]), ys = q.map(v => v[1]), ox = CX - (Math.min(...xs) + Math.max(...xs)) / 2, oy = CY - (Math.min(...ys) + Math.max(...ys)) / 2;
  const dr = (b, c) => { ctx.beginPath(); for (let i = 0; i <= b; i++) i ? ctx.lineTo(q[i][0] + ox, q[i][1] + oy) : ctx.moveTo(q[i][0] + ox, q[i][1] + oy); ctx.strokeStyle = c; ctx.stroke(); };
  ctx.save(); ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.save(); shade(); dr(n, BLUE); ctx.restore(); dr(40 * p.take, RED);
  withAlpha(prog(u, .93, .07), () => { ctx.fillStyle = CREAM; for (let i = 1; i < p.parts; i++) ctx.fillRect(CX - 450 + i * 900 / p.parts - 4, CY - 75, 8, 150); }); ctx.restore();
}
// השלם "עף" מהציור אל המונה: שלם / parts (· take) = result
function fly(p, t, t0, from, side) {
  if (t < t0 || !p.whole) return; const y = 1480, big = Math.max(p.whole.length, p.result.length) > 2 || p.take > 1, s = big ? 100 : 118, m = p.take > 1;
  const fx = CX - (m ? 290 : big ? 215 : 165), k = ease(prog(t, t0, 1.3)), hw = big ? 160 : 110;
  const nx = Math.max(105, lerp(from[0], fx, k) - (side ? 370 : 0) * Math.sin(PI * k)), ny = lerp(from[1], y - s * .66, k) - 120 * Math.sin(PI * k);
  withAlpha(easeOut(prog(t, t0 + 1.3, .5)), () => { ctx.fillStyle = INK; rrect(fx - hw, y - 5, 2 * hw, 11, 5); ctx.fill(); });
  txt(String(p.parts), fx, y + s * .72, s, INK, { ltr: true, alpha: easeOut(prog(t, t0 + 1.7, .4)) });
  if (m) txt('· ' + p.take, fx + hw + 90, y, s, INK, { ltr: true, alpha: easeOut(prog(t, t0 + 2.1, .4)) });
  const e = easeOut(prog(t, t0 + 2.6, .5)), ex = m ? CX + 105 : CX + (big ? 15 : 30); txt('=', ex, y, s, INK, { ltr: true, alpha: e }); txt(p.result, ex + (big ? 205 : 170), y, s * 1.12, RED, { ltr: true, alpha: e });
  txt(p.whole, nx, ny, s, INK, { ltr: true });
}

// ---- 7. גזירי נייר: {title, title2, parts, take, look:"pizza"|"pie"}
function paper(t, p, D) {
  bg(); const step = Math.floor(t * 8) / 8, gap = 1.4 / p.parts;
  disc(p, { pizza: p.look !== 'pie', enter: i => easeOut(clamp((step - .3 - i * gap) / .6)), pull: ease(prog(t, 3, .9)), red: ease(prog(t, 3, .6)) });
  say(p.title, t, .2, 3); say(p.title2, t, 3, D + 9); withAlpha(easeOut(prog(t, 3.6, .5)), () => frac(p.take, p.parts, CX, 1500, 130, RED));
}
// ---- 8. צורה הופכת לצורה: {title, title2, parts, take, from, to, whole, result}
function morph(t, p, D) {
  bg(); const m = ease(prog(t, .2, 1.2)), to = p.to || 'clock'; p._pull = 1 - m;
  if (m < 1) withAlpha(1 - m, () => FACES[p.from || 'pizza'](p)); p._pull = 0; if (m > 0) withAlpha(m, () => FACES[to](p, ease(prog(t, 2.2, 1.8))));
  say(p.title, t, 1, 3.8); say(p.title2, t, 3.8, D + 9); fly(p, t, 1.8, [CX, 390], true);
}
// ---- 9. עיגול נפתח לפס: {title, title2, parts, take, from, whole, result, unit?}
function unroll(t, p, D) {
  bg(); const f = 1 - prog(t, 0, .7), u = ease(prog(t, .7, 2.4)); p._pull = 0; if (f > 0) withAlpha(f, () => FACES[p.from || 'clock'](p)); withAlpha(prog(t, 0, .5), () => band(p, u));
  say(p.title, t, .5, 3.5); say(p.title2, t, 3.5, D + 9);
  const l = prog(t, 3.1, .4); if (l > 0) { txt(p.zero || (/%/.test(p.whole) ? '0%' : '0'), CX - 415, CY + 130, 50, GREY, { ltr: true, alpha: l }); if (p.take < p.parts) txt(p.whole, CX + 385, CY + 130, 50, GREY, { ltr: true, alpha: l });
    txt(p.result, clamp(CX - 450 + 900 * p.take / p.parts, CX - 260, CX + 230), CY + 130, 60, RED, { ltr: true, alpha: prog(t, 5.9, .4) }); }
  fly(p, t, 3.3, [CX + 385, CY + 130], false);
}
// ---- 10. הכול נעצר: {title, question, parts?, take?, shape?:"bar"|"circle"} — הטבעת מתרוקנת עד סוף הסצנה
function pause(t, p, D) {
  bg(); say(p.title, t, 0, D + 9, 390, 84); say(p.question, t, .6, D + 9, 510, 84, RED);
  if (p.parts) (p.shape === 'circle' ? FACES.pie(p) : band(p, 1));
  const y = p.parts ? CY + 470 : CY, v = 1 - prog(t, 1, Math.max(1, D - 1.4)), k = easeOut(prog(t, 0, .5));
  withAlpha(k, () => { ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(34,48,60,.14)'; ctx.beginPath(); ctx.arc(CX, y, 105, 0, 7); ctx.stroke(); if (v > .01) { ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(CX, y, 105, -PI / 2, -PI / 2 + 2 * PI * v); ctx.stroke(); } txt('חושבים', CX, y, 44, INK); });
}
// ---- 11. סיכום: {title, subtitle, parts, take, rows:[{whole, part, shape:"pizza"|"circle"|"bar"}]} עד 3 שורות
function reveal(t, p) {
  bg(); fit(p.title, CX, 390, 88, INK); fit(p.subtitle, CX, 505, 58, GREY, 960, { weight: 700 });
  p.rows.forEach((r, i) => { const y = 780 + i * 300, n = p.parts, d = 2 * PI / n;
    ctx.save(); shade(14, 6); ctx.fillStyle = '#fffdf7'; rrect(90, y - 125, 900, 250, 36); ctx.fill(); ctx.restore();
    if (r.shape === 'bar') { const w = 196 / n; for (let q = 0; q < n; q++) { ctx.fillStyle = q < p.take ? RED : BLUE; ctx.fillRect(745 + q * w, y - 38, w - 5, 76); } }
    else { for (let q = 0; q < n; q++) wedge(840, y, 92, -PI / 2 + q * d, -PI / 2 + (q + 1) * d, q < p.take ? RED : r.shape === 'pizza' ? '#eeb040' : '#dfe6e6', { flat: 1 });
      ctx.strokeStyle = '#fffdf7'; ctx.lineWidth = 6; ctx.beginPath(); for (let q = 0; q < n; q++) { const a = -PI / 2 + q * d; ctx.moveTo(840, y); ctx.lineTo(840 + 94 * Math.cos(a), y + 94 * Math.sin(a)); } ctx.stroke(); }
    fit(r.whole, 590, y, 54, INK, 270); fit(r.part, 250, y, 54, RED, 270);
    ctx.strokeStyle = GREY; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(446, y); ctx.lineTo(394, y); ctx.moveTo(410, y - 15); ctx.lineTo(394, y); ctx.lineTo(410, y + 15); ctx.stroke(); });
}
Object.assign(STYLES, { paper, morph, unroll, pause, reveal });
const CALM = new Set(['paper', 'morph', 'unroll', 'pause', 'reveal']);   // בלי סחיפת מצלמה: רצף אחד בלי קפיצות

// דף נייר חוצה את המסך: drawOld = הסצנה הקודמת, drawNew = החדשה. יוצא מהמסך תוך 1.5 שניות
function paperWipe(t, drawOld, drawNew) {
  const k = ease(prog(t, 0, 1.5)); if (k >= 1) return drawNew();
  const e = lerp(-60, W + 260, k); drawOld(); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, Math.max(0, e - 200), H); ctx.clip(); drawNew(); ctx.restore();
  ctx.save(); shade(40, 0); ctx.fillStyle = '#2f6f73'; ctx.beginPath(); ctx.moveTo(e - 200, -20); for (let i = 0; i <= 40; i++) ctx.lineTo(e + 10 * EDGE[i], i * 49 - 20); ctx.lineTo(e - 200, H + 20); ctx.closePath(); ctx.fill(); ctx.restore();
}
// חותמת קבועה בכל סרטון: לוגו שחקים + ערכה: רוני מודן
const LOGO = new Image(); LOGO.src = 'logo.png';
function brand() { ctx.save(); ctx.fillStyle = 'rgba(255,253,247,.94)'; rrect(CX - 250, 1815, 500, 84, 42); ctx.fill(); ctx.restore(); if (LOGO.naturalWidth) ctx.drawImage(LOGO, CX + 85, 1819, 147, 76); txt('ערכה: רוני מודן', CX - 75, 1857, 38, GREY, { weight: 700 }); }

// בדיקה אוטומטית: מספרים, חלקים ומשכים. שגיאה עוצרת את הסרטון לפני שהוא נוצר
const MIN = { paper: 5.5, morph: 7, unroll: 7.5, pause: 5, reveal: 5 };
function checkScenes(sc) {
  const bad = [], num = s => parseFloat(String(s).replace(/,/g, ''));
  sc.forEach((s, i) => { const p = s.params || {}, at = `סצנה ${i + 1} (${s.style}): `;
    if (!STYLES[s.style]) { bad.push(at + 'סגנון לא קיים'); return; }
    if (MIN[s.style] && s.duration < MIN[s.style]) bad.push(at + `קצר מדי, לפחות ${MIN[s.style]} שניות`);
    if (['paper', 'morph', 'unroll', 'reveal'].includes(s.style) || p.parts) { if (!(Number.isInteger(p.parts) && Number.isInteger(p.take) && p.parts >= 2 && p.parts <= 12 && p.take >= 1 && p.take <= p.parts)) bad.push(at + 'parts צריך להיות 2 עד 12, ו־take בין 1 ל־parts'); }
    if (s.style === 'unroll' && !p.whole) bad.push(at + 'חסר whole');
    if (typeof checkSocial === 'function') bad.push(...checkSocial(s, at), ...checkEvent(s, at));
    const eq = (w, r) => { if (Math.abs(num(w) * p.take / p.parts - num(r)) > 1e-9) bad.push(at + `חשבון שגוי: ${w} לחלק ל־${p.parts} כפול ${p.take} אינו ${r}`); if (/%/.test(w) !== /%/.test(r)) bad.push(at + 'חסר סימן % באחד הצדדים'); };
    if (p.whole) eq(p.whole, p.result);
    if (s.style === 'morph' && (p.to || 'clock') === 'clock' && p.whole && num(p.whole) !== 60) bad.push(at + 'בשעון השלם הוא 60');
    if (s.style === 'reveal') { if (p.rows.length > 3) bad.push(at + 'עד 3 שורות'); p.rows.forEach(r => { if (/\d/.test(r.whole) && /\d/.test(r.part) && !isNaN(num(r.whole))) eq(r.whole, r.part); }); }
  }); return bad;
}
