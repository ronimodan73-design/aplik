/* סטודיו החלומות · הסגנון ההוליוודי (לפי הקליפ "נשאג בשבילכם", 24.12.2026) · ערכה: רוני מודן
   פתיחה בזהב ובכתב יד ← התמונות ← שיא ← "כולנו ביחד" ← כתוביות עולות עם הצוות בלבבות ← אותו דימוי ואותו זהב לסיום.
   הקובץ מרחיב את studio.html ולא מחליף אותו. התמונות לא יוצאות מהטלפון. */
let staff = [], hwBy = 'בימוי: רוני מודן', hwThanks = 'תודה להורים שלנו', sIdx = 0, hwReady = false;
const HAND = 'HollywoodHand', hwLogo = new Image(); hwLogo.src = '../studio/logo.png';
new FontFace(HAND, 'url(hollywood-hand.woff2)').load().then(f => { document.fonts.add(f); hwReady = true; if (HW && !playing) drawIdle(); }).catch(() => {});
const clean = t => String(t || '').replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '').replace(/…/g, '...').replace(/\s+/g, ' ').trim();
const esc = t => String(t || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ===== ציר הזמן ===== */
let crC = null, crKey = '';
function creditLines() { return hwThanks.split('\n').map(clean).filter(Boolean); }
const hasCredits = () => staff.length > 0 || creditLines().length > 0;
const plan0 = plan;
plan = function () {
  if (!HW) return plan0();
  const n = photos.length, C = 8 + 4 * Math.max(0, n - 1), M = n >= 4 ? 8 : 0, K = C + 8 + M;
  const L = hasCredits() ? Math.ceil((creditsHeight() + H) / 105) : 0;
  return { n, C, M, K, L, F: K + L, T: K + L + 10 };
};
const CALM = ['kb', 'polaroid', 'kb', 'frames', 'line', 'kb', 'collage', 'page', 'kb', 'film', 'carousel'];
const styleOf00 = styleOf0;
styleOf0 = function (i, n) {
  if (!HW) return styleOf00(i, n);
  const o = photos[i] && photos[i].fxs; if (o && !photos[i].vid && !(NEEDS[o] && i < NEEDS[o])) return o;
  const st = CALM[i % CALM.length]; return NEEDS[st] && i < NEEDS[st] ? 'kb' : st;
};

/* שיר מהיר: סופרים כל פעימה שנייה, כדי שכל תמונה תישאר לפחות 2.2 שניות ואפשר יהיה לקרוא שמות */
const prepare0 = prepare;
prepare = async function () { const m = await prepare0(); if (m && HW) while (m.beat < .55) m.beat *= 2; return m; };

/* ===== זהב בכתב יד ===== */
function goldText(t, y, size, alpha, rev, maxW) {
  t = clean(t); if (!t || alpha <= 0) return 0;
  cx.save(); cx.globalAlpha = alpha; cx.direction = 'rtl'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  const mw = (maxW || W * .88); let L;
  for (;;) { cx.font = `${size}px ${HAND},"Rubik",Arial,sans-serif`; L = wrap(t, mw); if (size < 44 || (L.length <= 3 && L.every(l => cx.measureText(l).width <= mw))) break; size *= .92; }
  const lh = size * .98, y0 = y - (L.length - 1) * lh / 2;
  if (rev != null && rev < 1) { const edge = W - (W + 120) * rev; cx.beginPath(); cx.rect(edge, y0 - size * 1.2, W - edge, lh * L.length + size * 1.4); cx.clip(); }
  L.forEach((l, i) => {
    const yy = y0 + i * lh, g = cx.createLinearGradient(0, yy - size * .5, 0, yy + size * .5);
    g.addColorStop(0, '#fff0b8'); g.addColorStop(.5, '#f6cf73'); g.addColorStop(1, '#e09a2b');
    cx.shadowColor = 'rgba(0,0,0,.75)'; cx.shadowBlur = size * .16; cx.shadowOffsetY = size * .03;
    cx.lineJoin = 'round'; cx.lineWidth = size * .035; cx.strokeStyle = g; cx.strokeText(l, W / 2, yy); cx.fillStyle = g; cx.fillText(l, W / 2, yy);
  });
  cx.restore(); return L.length * lh;
}
function plain(t, y, size, alpha, col, w, x) { if (!t || alpha <= 0) return 0; cx.save(); cx.globalAlpha = alpha; cx.direction = 'rtl'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.font = `700 ${size}px "Rubik","Assistant",Arial,sans-serif`; const L = wrap(t, w || W * .84); cx.fillStyle = col || '#fff'; cx.shadowColor = 'rgba(0,0,0,.6)'; cx.shadowBlur = 8; L.forEach((l, i) => cx.fillText(l, x == null ? W / 2 : x, y + i * size * 1.3)); cx.restore(); return L.length * size * 1.3; }

/* שתי שורות זהב זו מתחת לזו: הגובה נמדד קודם, כדי שלא ייגעו זו בזו */
function goldPair(A, B, mid, sa, sb, lb, t1, t2) {
  const need = (t, s) => { t = clean(t); if (!t) return 0; let L, z = s; for (;;) { cx.font = `${z}px ${HAND},"Rubik",Arial,sans-serif`; L = wrap(t, W * .88); if (z < 44 || (L.length <= 2 && L.every(l => cx.measureText(l).width <= W * .88))) break; z *= .92; } return { z, h: L.length * z * .98 }; };
  const a = need(A, sa), b = need(B, sb), gap = a && b ? 44 : 0, tot = (a.h || 0) + gap + (b.h || 0), top = mid - tot / 2;
  if (a) goldText(A, top + a.h / 2, a.z, clamp((lb - t1) * 1.5, 0, 1), clamp((lb - t1) / 1.4, 0, 1));
  if (b) goldText(B, top + (a.h || 0) + gap + b.h / 2, b.z, clamp((lb - t2) * 1.5, 0, 1), clamp((lb - t2) / 1.6, 0, 1));
}

/* ===== הדימוי: זריחה מעל ההרים (אותו דימוי בפתיחה ובסיום) ===== */
function sunrise(t, rise) {
  const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a0912'); g.addColorStop(.42, '#24161a'); g.addColorStop(.62, '#7a431d'); g.addColorStop(.74, '#eeb056'); g.addColorStop(1, '#eeb056'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { cx.globalAlpha = (.25 + .6 * rnd(i + 5)) * (.75 + .25 * Math.sin(t * .8 + i)); cx.fillStyle = '#ffe9b5'; cx.beginPath(); cx.arc(rnd(i) * W, rnd(i + 31) * H * .45, .8 + rnd(i + 9) * 1.6, 0, 7); cx.fill(); } cx.globalAlpha = 1;
  const sx = W / 2, sy = H * (.79 - .055 * rise);
  cx.save(); cx.globalCompositeOperation = 'screen'; cx.translate(sx, sy); cx.rotate(t * .015);
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, r = cx.createLinearGradient(0, 0, Math.cos(a) * 900, Math.sin(a) * 900); r.addColorStop(0, `rgba(255,205,110,${.16 * rise})`); r.addColorStop(1, 'rgba(255,180,80,0)'); cx.fillStyle = r; cx.beginPath(); cx.moveTo(0, 0); cx.arc(0, 0, 900, a - .055, a + .055); cx.closePath(); cx.fill(); }
  cx.restore();
  const s = cx.createRadialGradient(sx, sy, 10, sx, sy, 380); s.addColorStop(0, 'rgba(255,246,214,1)'); s.addColorStop(.2, 'rgba(255,221,140,.95)'); s.addColorStop(.32, 'rgba(255,190,90,.4)'); s.addColorStop(1, 'rgba(255,170,70,0)'); cx.fillStyle = s; cx.fillRect(0, 0, W, H);
  [['#5b3119', .80, 46, 1.3], ['#331c12', .85, 60, 2.1], ['#150c0a', .905, 38, 3.4]].forEach(([c, y, a, f], k) => { cx.fillStyle = c; cx.beginPath(); cx.moveTo(0, H); for (let x = 0; x <= W; x += 12) cx.lineTo(x, H * y - a * (Math.sin(x / W * f * 3 + k * 2) * .6 + Math.sin(x / W * f * 7 + k) * .25)); cx.lineTo(W, H); cx.closePath(); cx.fill(); });
}
function goldDust(t, n) { dust(t, n, '#ffd98a'); }
function shade(a) { const g = cx.createLinearGradient(0, H * .6, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); cx.fillStyle = g; cx.fillRect(0, H * .6, W, H * .4); }

/* ===== לב שלא חותך פנים ===== */
function heartPath(c, x, y, r) { c.beginPath(); for (let k = 0; k <= 80; k++) { const a = k / 80 * Math.PI * 2, hx = 16.6 * Math.pow(Math.abs(Math.sin(a)), 2.5) * Math.sign(Math.sin(a)), hy = 12.4 * Math.cos(a) - 4 * Math.cos(2 * a) - 1.6 * Math.cos(3 * a) - .8 * Math.cos(4 * a); const px = x + hx * r / 16.6, py = y - hy * r / 16.6 - r * .08; k ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); }
function staffHeart(c, p, x, y, r) {
  const fx = p.fx == null ? .5 : p.fx, fy = p.fy == null ? .4 : p.fy, box = 2.1 * r, s = Math.max(box / p.width, box / p.height) * (p.z || 1), dw = p.width * s, dh = p.height * s;
  const ix = clamp(x - fx * dw, x + box / 2 - dw, x - box / 2), iy = clamp(y - r * .12 - fy * dh, y + box / 2 - dh, y - box / 2);
  c.save(); heartPath(c, x, y, r); c.save(); c.clip(); c.drawImage(p, ix, iy, dw, dh); c.restore(); c.strokeStyle = '#f6cf73'; c.lineWidth = Math.max(4, r * .035); c.lineJoin = 'round'; c.stroke(); c.restore();
}

/* ===== כתוביות סיום עולות ===== */
function layoutCredits() {
  const it = []; let y = 60; const big = staff.filter(p => p.big), rest = staff.filter(p => !p.big);
  if (staff.length) { it.push({ k: 'g', t: 'תודה לצוות שלנו', y: y + 60, s: 104 }); y += 200; }
  big.forEach(p => { it.push({ k: 'h', p, x: W / 2, y: y + 250, r: 245, n: 58, o: 36 }); y += 500 + (p.role ? 175 : 120); });
  for (let i = 0; i < rest.length; i += 2) { const row = rest.slice(i, i + 2); row.forEach((p, j) => it.push({ k: 'h', p, x: row.length < 2 ? W / 2 : j ? W * .265 : W * .735, y: y + 155, r: 150, n: 36, o: 26 })); y += 310 + (row.some(p => p.role) ? 125 : 90); }
  if (staff.length) y += 40;
  creditLines().forEach(l => { it.push({ k: 'p', t: l, y: y + 40, s: 46 }); cx.font = '700 46px "Rubik","Assistant",Arial,sans-serif'; y += wrap(l, W * .84).length * 60 + 46; });
  y += 30; it.push({ k: 'p', t: clean(hwBy), y: y + 30, s: 38, c: '#d9d2c4' }); y += 90;
  return { it, h: y };
}
const creditsHeight = () => layoutCredits().h;
function drawCredits(lb, L) {
  const { it, h } = layoutCredits(), key = staff.map(p => p.id + ':' + p.fx + p.fy + p.z).join('|');
  const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0d0b12'); g.addColorStop(1, '#1b1411'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  if (key !== crKey) { crKey = key; staff.forEach(p => p.hc = null); }
  const off = H - lb / L * (h + H);
  for (let y = ((off % 74) + 74) % 74 - 74; y < H; y += 74) { cx.fillStyle = 'rgba(255,255,255,.09)'; rr(10, y, 26, 40, 5); cx.fill(); rr(W - 36, y, 26, 40, 5); cx.fill(); }
  it.forEach(e => {
    const y = e.y + off; if (y < -620 || y > H + 420) return;
    if (e.k === 'g') goldText(e.t, y, e.s, 1);
    else if (e.k === 'p') plain(e.t, y, e.s, 1, e.c || '#fff3d6');
    else { const z = e.r * 2 + 40; if (!e.p.hc) { const c = document.createElement('canvas'); c.width = c.height = z; staffHeart(c.getContext('2d'), e.p, z / 2, z / 2, e.r); e.p.hc = c; } cx.drawImage(e.p.hc, e.x - z / 2, y - z / 2);
      const w = e.p.big ? W * .86 : W * .43; let yy = y + e.r + (e.p.big ? 62 : 40); yy += plain(clean(e.p.name), yy, e.n, 1, '#ffffff', w, e.x); if (e.p.role) plain(clean(e.p.role), yy, e.o, 1, '#f6cf73', w, e.x); }
  });
}

/* ===== הסרט ===== */
const fc0 = frameCore;
frameCore = function (t, beat) {
  if (!HW || !photos.length) return fc0(t, beat);
  const P = plan(), { n, C, M, K, L, F } = P, b = t / beat, last = photos[n - 1];
  cx.fillStyle = '#000'; cx.fillRect(0, 0, W, H);
  if (b < 8) {
    sunrise(t, clamp(b / 8, 0, 1)); goldDust(t, 45);
    goldText(hwBy, H * .3, 78, clamp((b - .3) * 2, 0, 1) * clamp((3.3 - b) * 2, 0, 1), clamp((b - .3) / 1.4, 0, 1));
    if (b > 3.3) { goldText(caps.name, H * .29, 210, 1, clamp((b - 3.4) / 1.7, 0, 1)); goldText(caps.intro, H * .5, 76, clamp((b - 5.2) * 1.5, 0, 1), clamp((b - 5.2) / 1.2, 0, 1)); }
    fadeTo(clamp(1 - b * 1.6, 0, 1)); return;
  }
  if (b < C) {
    const i = Math.floor((b - 8) / 4), lb = (b - 8) - i * 4, img = photos[i], st = img.vid ? 'kb' : styleOf(i, n);
    liveVideo(img, 'm' + i, lb); drawStyle(st, img, i, lb, 0); grade(.16); goldDust(t, 16); shade(.62);
    hwCaption(caps.mont[i], lb); letterbox(.45); fadeTo(i === 0 ? clamp(.8 - lb * 1.6, 0, 1) : 0); corner(); return;
  }
  if (b < C + 8) {
    const lb = b - C; liveVideo(last, 'hero', 1.5); photo(last, 1.06 + lb * .018, 0, 0, 0); grade(.22); shade(.8); sparks(lb, t);
    goldPair(caps.c1, caps.c2, H * .8, 88, 112, lb, 0, 1.4);
    letterbox(.45); corner(); return;
  }
  if (b < K) {
    const lb = b - C - 8; drawMosaic(lb, n); cx.fillStyle = `rgba(8,6,10,${clamp((lb - 2) * .4, 0, .5)})`; cx.fillRect(0, 0, W, H);
    goldText(caps.all || 'כולנו ביחד', H * .47, 150, clamp((lb - 2.2) * 1.4, 0, 1), clamp((lb - 2.2) / 1.6, 0, 1)); fadeTo(clamp((lb - M + .8) * 1.25, 0, 1)); return;
  }
  if (b < F) { const lb = b - K; drawCredits(lb, L); fadeTo(Math.max(clamp(.6 - lb, 0, 1), clamp((lb - L + .7) * 1.4, 0, 1))); return; }
  const lb = b - F; sunrise(t, 1); goldDust(t, 60);
  goldPair(caps.tag, caps.outro, H * .31, 92, 140, lb, .8, 2.8);
  const a = clamp((lb - 4.6) * 1.2, 0, 1); if (a && hwLogo.width) { cx.save(); cx.globalAlpha = a; cx.fillStyle = '#fff'; const lw = 150, lh = lw * hwLogo.height / hwLogo.width; rr(W / 2 - lw / 2 - 12, H * .875 - 8, lw + 24, lh + 16, 14); cx.fill(); cx.drawImage(hwLogo, W / 2 - lw / 2, H * .875, lw, lh); cx.restore(); }
  plain('ערכה: רוני מודן · שחקים', H * .855, 28, a, '#fff3d6'); fadeTo(Math.max(clamp(1 - lb * 1.4, 0, 1), clamp((lb - 9.2) * 1.25, 0, 1)));
};
function fadeTo(a) { if (a > 0) { cx.fillStyle = `rgba(0,0,0,${a})`; cx.fillRect(0, 0, W, H); } }
function corner() { if (!hwLogo.width) return; const w = 84, h = w * hwLogo.height / hwLogo.width; cx.save(); cx.globalAlpha = .92; cx.fillStyle = '#fff'; rr(22, H * .055, w + 16, h + 12, 10); cx.fill(); cx.drawImage(hwLogo, 30, H * .055 + 6, w, h); cx.restore(); }
function hwCaption(s, lb) { s = clean(s); if (!s) return; const k = clamp((lb - .3) * 2.2, 0, 1); cx.save(); cx.translate(0, (1 - k) * 24); cx.font = '700 50px "Rubik","Assistant",Arial,sans-serif'; const L = wrap(s, W * .84).length; plain(s, H * .87 - (L - 1) * 65, 50, k, '#fff8e6'); cx.restore(); }
function sparks(lb, t) { cx.save(); cx.globalCompositeOperation = 'screen'; for (let i = 0; i < 60; i++) { const p = ((lb * .12 + rnd(i)) % 1), x = W * rnd(i + 11) + Math.sin(t + i) * 16, y = H * (1.02 - p * .95); cx.globalAlpha = Math.sin(p * Math.PI) * .75; const r = 3 + rnd(i + 4) * 7, g = cx.createRadialGradient(x, y, 0, x, y, r * 2.4); g.addColorStop(0, '#fff2c4'); g.addColorStop(.3, 'rgba(255,205,110,.8)'); g.addColorStop(1, 'rgba(255,180,80,0)'); cx.fillStyle = g; cx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); } cx.restore(); cx.globalAlpha = 1; }

/* ===== כתוביות מוכנות לסגנון ===== */
const regen0 = regen;
regen = function () { regen0(); if (HW && !capsEdited) { const trip = /טיול|גיחה|סיור|מסע/.test($('idea').value); if (clean(caps.mont[0]) === clean(caps.name)) caps.mont[0] = trip ? 'בוקר של התחלה' : 'רגע ראשון'; caps.tag = 'לב אחד, כיתה אחת'; caps.outro = trip ? 'נתראה בטיול הבא' : 'המשך יבוא'; if (/שכב/.test($('idea').value)) caps.tag = 'לב אחד, שכבה אחת'; renderCaps(); } };
const drawIdle0 = drawIdle;
drawIdle = function () { if (!HW || !photos.length) return drawIdle0(); if (!caps) regen(); const b = 60 / STYLES.epic.bpm; frame(7.4 * b, b); };

/* ===== בחירת הסגנון ===== */
const paint0 = paintStyles;
paintStyles = function () { paint0(); document.querySelectorAll('[data-m="hw"]').forEach(e => e.classList.toggle('on', HW)); if (HW) { document.querySelectorAll('.sc[data-m="epic"],.sc[data-m="happy"],.sc[data-m="soft"]').forEach(e => e.classList.remove('on')); $('styleName').textContent = 'הוליוודי' + (music === 'own' ? ' + השיר שלי' : ''); } $('hwPanel').style.display = HW ? 'block' : 'none'; };
function hwOn() { HW = true; if (music === 'happy') music = 'epic'; panel(); regen(); paintStyles(); drawIdle(); }
const sel0 = selStyle;
selStyle = function (m) { const was = HW; HW = false; sel0(m); if (was) { regen(); drawIdle(); } };

function panel() {
  const p = $('hwPanel'); if (!p.innerHTML) p.innerHTML = `<h2>🏆 כתוביות הסיום</h2><div class="panel">
    <div style="font-weight:800;margin-bottom:8px">הצוות (כל אחד יופיע בלב, עם השם)</div>
    <div class="chars"><div id="sThumbs" style="display:flex;gap:12px;align-items:center"></div><div class="add" aria-label="הוספת איש צוות">+<input type="file" id="staffIn" class="ovf" accept="image/*" multiple onclick="this.value=''"></div></div>
    <label class="lb" for="hwT">🙏 תודות (כל תודה בשורה נפרדת)</label><textarea id="hwT" rows="3" class="cap" style="resize:vertical;font-family:inherit"></textarea>
    <label class="lb" for="hwB">🎬 שורת הבימוי</label><input id="hwB" class="cap">
    <button class="opt" style="text-align:center;margin-top:12px" onclick="checkSheet()">📋 דף בדיקה: מי מופיע בקליפ</button></div>`;
  $('hwT').value = hwThanks; $('hwB').value = hwBy; $('hwT').oninput = e => { hwThanks = e.target.value; }; $('hwB').oninput = e => { hwBy = e.target.value; if (!playing) drawIdle(); };
  $('staffIn').onchange = async e => { const f = [...e.target.files]; let first = -1; for (const x of f) { const im = await loadImg(x); if (im) { im.id = Date.now() + Math.random(); im.name = ''; im.role = ''; im.z = 1; staff.push(im); if (first < 0) first = staff.length - 1; } } sThumbs(); if (first >= 0) staffOpen(first); };
  sThumbs();
}
function sThumbs() { $('sThumbs').innerHTML = staff.map((p, i) => `<div class="th" onclick="staffOpen(${i})"><img src="${p.src}" alt=""><i style="position:absolute;bottom:0;left:0;right:0;background:rgba(0,0,0,.7);font-style:normal;font-size:11px;text-align:center;padding:2px">${esc(p.name) || 'בלי שם'}</i><b onclick="event.stopPropagation();staff.splice(${i},1);sThumbs()">✖</b></div>`).join(''); }
document.body.insertAdjacentHTML('beforeend', `<div class="ov" id="ovStaff"><div class="sheet" style="max-height:94vh;overflow:auto"><h3>👤 איש צוות</h3><canvas id="sCv" width="440" height="440" style="display:block;margin:0 auto;width:220px;height:220px"></canvas>
  <div style="text-align:center;font-size:14px;margin:4px 0 8px">נגיעה בפנים בתמונה למטה ממקמת אותן בלב</div><img id="sImg" alt="" style="display:block;margin:0 auto;max-width:100%;max-height:28vh;border-radius:12px">
  <label class="lb" for="sZ">גודל הפנים</label><input type="range" id="sZ" min="1" max="6" step=".05" style="width:100%">
  <label class="lb" for="sN">שם מלא (כדאי לבדוק איות)</label><input id="sN" class="cap"><label class="lb" for="sR">תפקיד (לא חובה)</label><input id="sR" class="cap" placeholder="למשל: רכז השכבה">
  <label style="display:flex;gap:10px;align-items:center;min-height:48px;font-weight:700"><input type="checkbox" id="sB" style="width:24px;height:24px"> בגדול, לבד על המסך</label>
  <button class="opt" id="sDone" style="background:#7c3aed;text-align:center;font-weight:bold">סיום</button></div></div>
  <div class="ov" id="ovSheet" onclick="if(event.target===this)this.classList.remove('on')"><div class="sheet" style="max-height:94vh;overflow:auto"><h3>📋 מי מופיע בקליפ</h3><p style="margin:6px 0 10px;line-height:1.5">עברי עם רשימת השמות. מי שחסר, מוסיפים לו תמונה. מי שמסתיר את הפנים, מוציאים.</p><img id="shImg" alt="כל התמונות עם מספרים" style="width:100%;border-radius:12px"><button class="opt" style="background:#7c3aed;text-align:center;font-weight:bold" onclick="$('ovSheet').classList.remove('on')">סיום</button></div></div>`);
function sDraw() { const c = $('sCv').getContext('2d'); c.clearRect(0, 0, 440, 440); staffHeart(c, staff[sIdx], 220, 220, 200); }
function staffOpen(i) { sIdx = i; const p = staff[i]; $('sImg').src = p.src; $('sN').value = p.name; $('sR').value = p.role; $('sZ').value = p.z; $('sB').checked = !!p.big; $('ovStaff').classList.add('on'); sDraw(); }
$('sImg').onclick = e => { const r = e.target.getBoundingClientRect(), p = staff[sIdx]; p.fx = clamp((e.clientX - r.left) / r.width, 0, 1); p.fy = clamp((e.clientY - r.top) / r.height, 0, 1); if (p.z < 1.6) { p.z = 2; $('sZ').value = 2; } sDraw(); };
$('sZ').oninput = e => { staff[sIdx].z = +e.target.value; sDraw(); }; $('sN').oninput = e => { staff[sIdx].name = e.target.value; }; $('sR').oninput = e => { staff[sIdx].role = e.target.value; }; $('sB').onchange = e => { staff[sIdx].big = e.target.checked; };
$('sDone').onclick = () => { const nx = staff.findIndex((p, k) => k > sIdx && !p.name); staff.forEach(p => p.hc = null); sThumbs(); if (nx >= 0) staffOpen(nx); else $('ovStaff').classList.remove('on'); };
function checkSheet() {
  if (!photos.length) { toast('📸 קודם מוסיפים תמונות'); return; }
  const cols = 3, w = 330, h = 330, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = cols * w; c.height = Math.ceil(photos.length / cols) * h; g.fillStyle = '#14101f'; g.fillRect(0, 0, c.width, c.height);
  photos.forEach((p, i) => { const s = Math.min((w - 10) / p.width, (h - 10) / p.height), dw = p.width * s, dh = p.height * s, x = c.width - (i % cols + 1) * w + (w - dw) / 2, y = Math.floor(i / cols) * h + (h - dh) / 2; g.drawImage(p, x, y, dw, dh); g.fillStyle = '#f6cf73'; g.beginPath(); g.arc(x + 32, y + 32, 27, 0, 7); g.fill(); g.fillStyle = '#111'; g.font = '800 30px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i + 1, x + 32, y + 33); });
  $('shImg').src = c.toDataURL('image/jpeg', .85); $('ovSheet').classList.add('on');
}
if (location.hash.indexOf('hw') >= 0) hwOn();
