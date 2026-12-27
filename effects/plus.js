// כאן כל כלי בינה מוסיף אפקטים חדשים. קודם קוראים את README.md, ואז מוסיפים בסוף הקובץ.
// מבנה קבוע: layer('שם_באנגלית', 'שם בעברית', 'קבוצה', (t, D, o) => { ציור על ctx });
// קבוצות: חגיגה, רגש, שקט, טבע, במה, חגים, דרך
// לפני כל אפקט: // הוסיף: <Claude / ChatGPT / Gemini> · תאריך · למה הוא טוב

// הוסיף: Claude · 23.12.2026 · דוגמה למבנה: עפיפונים בשמיים, לל״ג בעומר, חופש וחלומות
layer('kites', 'עפיפונים', 'טבע', t => {
  for (let i = 0; i < 4; i++) {
    const x = 180 + i * 240 + Math.sin(t * .6 + i) * 34, y = 1080 + (i % 2) * 330 + Math.cos(t * .5 + i) * 30;
    at(x, y, Math.sin(t * .5 + i) * .14, 1, () => {
      path('M0 -110L72 0L0 130L-72 0Z', PAL[i]); path('M0 -110L0 130M-72 0L72 0', null, 'rgba(255,255,255,.75)', 5);
      path(`M0 130C${40 + Math.sin(t + i) * 20} 190 -40 240 10 310`, null, PAL[(i + 2) % 6], 7);
    });
  }
});

// ==== שמונה אפקטים חדשים · הוסיף: Claude · 27.12.2026 · רעיונות מקוריים, רגועים, שעובדים לכל אירוע ====
// 1. הצל שחולם: חפץ קטן, והצל שלו מראה מה הוא יכול להיות. לחלומות, סוף שנה, מסר, שיווק
layer('dream', 'הצל שחולם', 'רגש', t => {
  const k = ease(prog(t, 1.2, 2.6)), y = 1690;
  ctx.save(); shade(10, 4); ctx.fillStyle = '#f6ead2'; rrect(110, 850, 860, 850, 30); ctx.fill(); ctx.restore();
  glow(CX, 1290, 420, '255,220,140', .55);
  const s = lerp(.35, 1.25, k), up = 60 * ease(prog(t, 3.6, 3));
  ctx.save(); ctx.beginPath(); ctx.rect(110, 850, 860, 850); ctx.clip();
  withAlpha(.25 + .5 * k, () => at(CX, 1330 - up, 0, s, () => {
    path('M0 -330C90 -230 104 -90 92 120L-92 120C-104 -90 -90 -230 0 -330Z', '#3a3f5c'); path('M-92 20C-170 70 -182 140 -176 210L-92 130ZM92 20C170 70 182 140 176 210L92 130Z', '#3a3f5c');
    circ(0, -110, 40, '#f6ead2'); path(`M-50 124C-40 ${230 + 14 * Math.sin(t * 1.4)} 40 ${230 + 14 * Math.sin(t * 1.4)} 50 124Z`, '#3a3f5c');
  })); ctx.restore();
  ctx.fillStyle = '#b98a5a'; ctx.fillRect(0, y, W, 20);
  at(CX, y, 0, 1, () => { ctx.save(); shade(12, 6); path('M-15 0L-15 -118L0 -156L15 -118L15 0Z', '#f2b544'); ctx.restore(); path('M-15 -118L0 -156L15 -118Z', '#f3dcb8'); path('M-5 -143L0 -156L5 -143Z', '#3a3f5c'); ctx.fillStyle = '#e4574a'; ctx.fillRect(-15, -20, 30, 20); });
});
// 2. עולם קטן על המחברת: עיר מיניאטורית שצומחת מהדף. לפתיחה, טיול, כיתה, שיווק
layer('tinycity', 'עולם קטן על המחברת', 'דרך', t => {
  const y = 1610; ctx.save(); shade(26, 16); path(`M70 ${y}L1010 ${y}L1070 1790L10 1790Z`, '#fffdf6'); ctx.restore();
  ctx.strokeStyle = 'rgba(110,160,200,.4)'; ctx.lineWidth = 3; for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(70 - i * 10, y + i * 30); ctx.lineTo(1010 + i * 10, y + i * 30); ctx.stroke(); }
  path(`M${CX} ${y}L${CX} 1790`, null, 'rgba(120,100,70,.35)', 5);
  const B = [[130, 300, 110], [255, 430, 120], [390, 260, 130], [700, 380, 120], [830, 520, 110], [945, 280, 100]];
  B.forEach(([x, h, w], i) => { const k = easeOut(prog(t, .3 + i * .28, 1.3)), z = h * k; if (z < 2) return; const c = PAL[i % 6];
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, y + 6); ctx.clip(); ctx.save(); shade(12, 6); ctx.fillStyle = c; ctx.fillRect(x - w / 2, y - z, w, z + 6); ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.fillRect(x + w / 2 - 22, y - z, 22, z + 6);
    for (let r = 0; r * 62 + 70 < h; r++) for (let q = 0; q < 2; q++) { const on = ease(prog(t, 2.4 + H1(i * 9 + r, q) * 2, .7)); ctx.fillStyle = `rgba(255,${lerp(255, 236, on)},${lerp(255, 160, on)},${.35 + .6 * on})`; ctx.fillRect(x - w / 2 + 16 + q * 36, y - z + 26 + r * 62, 24, 34); } ctx.restore(); });
  [[545, 1], [615, .8], [485, .7]].forEach(([x, s], i) => at(x, y + 4, Math.sin(t * .9 + i) * .02, s * easeOut(prog(t, 1.4 + i * .3, 1)), () => { path('M0 0L0 -70', null, '#8a5a3a', 14); circ(0, -110, 52, '#7fb069'); circ(-28, -84, 34, '#6a9f5a'); }));
  const u = prog(t, 2.2, 6), bx = lerp(1160, -120, u); at(bx, y + 74, 0, 1, () => { ctx.save(); shade(8, 5); ctx.fillStyle = '#f2b544'; rrect(-70, -56, 140, 62, 14); ctx.fill(); ctx.restore(); ctx.fillStyle = '#d8eef8'; for (let i = 0; i < 4; i++) ctx.fillRect(-58 + i * 30, -44, 22, 20); circ(-38, 8, 13, '#2c3742'); circ(38, 8, 13, '#2c3742'); });
});
// 3. ספר קופץ: ספר נפתח והסיפור קם ממנו. לתנ״ך, ספרות, פתיחת פרק, יום הולדת
layer('popbook', 'ספר שקם לחיים', 'במה', t => {
  const k = ease(prog(t, .3, 1.8)), y = 1690, half = s => { ctx.save(); shade(20, 12); path(`M0 0C${s * 150} -46 ${s * 330} -40 ${s * 430} -6L${s * 430} 74C${s * 330} 40 ${s * 150} 34 0 80Z`, '#fffaf0'); ctx.restore(); for (let i = 0; i < 3; i++) path(`M${s * 60} ${6 + i * 16}C${s * 160} ${-22 + i * 16} ${s * 300} ${-18 + i * 16} ${s * 385} ${6 + i * 16}`, null, 'rgba(120,100,70,.28)', 4); };
  at(CX, y, 0, 1, () => { ctx.save(); shade(); ctx.fillStyle = '#8d3a3a'; rrect(-lerp(225, 450, k), 0, lerp(450, 900, k), 96, 14); ctx.fill(); ctx.restore(); ctx.save(); ctx.scale(lerp(.5, 1, k), 1); half(-1); half(1); ctx.restore(); });
  const up = (st, f) => { const e = easeOut(prog(t, st, 1.3)); if (e > 0) { ctx.save(); ctx.translate(CX, y - 12); ctx.scale(1, e); f(); ctx.restore(); } };
  up(1.7, () => { ctx.save(); shade(14, 6); path('M-400 0L-250 -390L-130 -190L20 -470L170 -210L280 -360L400 0Z', '#5b7fc0'); ctx.restore(); path('M-250 -390L-290 -286L-245 -310L-196 -300ZM20 -470L-30 -372L22 -396L76 -366ZM280 -360L236 -298L282 -312L316 -254Z', '#fff'); });
  up(2.3, () => { ctx.save(); shade(12, 5); path('M-120 0L-120 -210L-80 -210L-80 -178L-40 -178L-40 -250L40 -250L40 -178L80 -178L80 -210L120 -210L120 0Z', '#f2b544'); ctx.restore(); path('M-28 0L-28 -76C-28 -114 28 -114 28 -76L28 0Z', '#8d5a2a'); path(`M0 -250L0 -350L${70 + 8 * Math.sin(t * 1.6)} -322L0 -296`, '#e4574a', '#8a5a3a', 5); });
  up(2.8, () => [-330, -230, 215, 320].forEach((x, i) => at(x, 0, 0, .9 + .3 * H1(i), () => { path('M-46 0L0 -150L46 0Z', '#3d8f92'); path('M-34 -60L0 -190L34 -60Z', '#4ea6a8'); })));
  const m = ease(prog(t, 3.2, 1.6)); if (m > 0) at(CX + 270, lerp(1500, 1130, m), 0, m, () => { glow(0, 0, 150, '255,225,140', .6); circ(0, 0, 56, '#ffe08a'); });
});
// 4. קו זהב אחד: קו אחד שלא נעצר מצייר לב, בית, כוכב ואדם. למסר, ביחד, תודה
layer('goldline', 'קו זהב אחד', 'רגש', (t, D) => {
  const d = 'M-60 1500L170 1500C60 1420 40 1322 104 1302C142 1292 166 1328 170 1360C174 1328 198 1292 236 1302C300 1322 280 1420 170 1500L330 1500L330 1330L420 1240L510 1330L510 1500L450 1500L450 1400L390 1400L390 1500L560 1500C600 1500 620 1480 640 1440L690 1300L740 1440L620 1355L760 1355L640 1440C660 1490 720 1500 790 1500L840 1400L840 1330C800 1330 790 1250 845 1245C900 1250 890 1330 845 1330L845 1400L900 1500C960 1500 1040 1500 1140 1500';
  if (!LAYERS.goldline.el) { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); LAYERS.goldline.el = e; LAYERS.goldline.len = e.getTotalLength(); }
  const L = LAYERS.goldline.len, u = ease(prog(t, .2, Math.max(3.5, D - 2))), q = LAYERS.goldline.el.getPointAtLength(L * u), P = new Path2D(d);
  ctx.save(); ctx.lineCap = ctx.lineJoin = 'round'; ctx.setLineDash([L * u, L * 2]); ctx.shadowColor = 'rgba(214,160,50,.55)'; ctx.shadowBlur = 22; ctx.lineWidth = 15; ctx.strokeStyle = '#d9a032'; ctx.stroke(P); ctx.shadowBlur = 0; ctx.lineWidth = 5; ctx.strokeStyle = '#ffedb0'; ctx.stroke(P); ctx.restore();
  if (u < 1) { glow(q.x, q.y, 90, '255,220,120', .7); circ(q.x, q.y, 13, '#fff6d2'); }
});
// 5. ציפור נייר: דף מתקפל לציפור ועף. לסיום, פרידה, אומץ, תחילת דרך
layer('origami', 'דף שהופך לציפור', 'דרך', t => {
  const k = ease(prog(t, .8, 2.4)), f = ease(prog(t, 3.4, 4)), x = CX + 330 * Math.sin(f * 1.6), y = 1420 - 420 * f, w = Math.sin(t * 2.2) * (k > .98 ? 1 : 0), M = (a, b) => a.map((v, i) => lerp(v, b[i], k)), pg = (p, c) => path('M' + p.slice(0, 2).join(' ') + 'L' + p.slice(2).join(' ') + 'Z', c);
  withAlpha(.18 * (1 - f * .7), () => { ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x, 1730, 200 - 90 * f, 22, 0, 0, 7); ctx.fill(); });
  at(x, y, -.12 * f, 1 - .3 * f, () => { ctx.save(); shade(18, 14);
    pg(M([-170, -210, 0, -210, 0, 0, -170, 0], [-30, -20, 60, -260 - 60 * w, 110, -10, 20, 60]), '#dfe9f3'); ctx.restore();
    pg(M([0, 0, 170, 0, 170, 210, 0, 210], [-40, 10, 130, -10, 290, -90, 60, 70]), '#c3d4e5');
    pg(M([-170, 0, 0, 0, 0, 210, -170, 210], [-300, -110, -40, 10, 60, 70, -90, 50]), '#eef4fa');
    pg(M([0, -210, 170, -210, 170, 0, 0, 0], [-60, 0, -10, -300 - 70 * w, 90, 0, 30, 60]), '#ffffff');
    withAlpha(k, () => path('M-300 -110L-352 -92L-272 -84Z', '#f2b544'));
    withAlpha(1 - k, () => { for (let i = 0; i < 6; i++) path(`M-130 ${-150 + i * 58}L130 ${-150 + i * 58}`, null, 'rgba(90,130,180,.45)', 6); }); });
});
// 6. דומינו: דחיפה קטנה אחת ושרשרת שנגמרת בלב. למסר על מילה טובה, חברות, סיבה ותוצאה
layer('domino', 'דחיפה קטנה אחת', 'רגש', t => {
  const N = 17, X = i => 1000 - i * 50, base = 1650; ctx.fillStyle = '#b98a5a'; ctx.fillRect(0, base, W, 18);
  circ(lerp(1160, 1046, ease(prog(t, .2, 1))), base - 34, 34, '#e4574a');
  for (let i = N - 1; i >= 0; i--) { const k = Math.pow(prog(t, 1.1 + i * .2, .55), 2); at(X(i) - 9, base, -k * 1.02, 1, () => { ctx.save(); shade(8, 4); ctx.fillStyle = PAL[i % 6]; rrect(0, -190, 24, 190, 7); ctx.fill(); ctx.restore(); circ(12, -140, 5, '#fff'); circ(12, -52, 5, '#fff'); }); }
  const h = easeOut(prog(t, 1.1 + N * .2 + .2, 1.6)); if (h > 0) { const s = 3.4 * h * (1 + .03 * Math.sin(t * 1.6)); glow(CX, 1240, 380 * h, '255,150,140', .4); at(CX, 1250, 0, s, () => path(HEART, '#e4574a')); }
});
// 7. השלולית: ביום אפור רואים בשלולית שמיים מלאי כוכבים. לתקווה, נקודת מבט, מסר שקט
layer('puddle', 'שלולית של כוכבים', 'רגש', t => {
  const k = ease(prog(t, .4, 2)), y = 1430, rx = 430 * k, ry = 245 * k; if (k <= 0) return;
  ctx.save(); ctx.beginPath(); ctx.ellipse(CX, y, rx, ry, 0, 0, 7); ctx.clip(); const g = ctx.createLinearGradient(0, y - 250, 0, y + 250); g.addColorStop(0, '#101a3c'); g.addColorStop(1, '#4b3a7c'); ctx.fillStyle = g; ctx.fillRect(0, y - 260, W, 520);
  for (let i = 0; i < 60; i++) { const x = CX + (H1(i) - .5) * 860 + Math.sin(t * .7 + i) * 4, yy = y + (H1(i, 1) - .5) * 480; circ(x, yy, 2 + 4 * H1(i, 2), `rgba(255,245,210,${.45 + .4 * Math.sin(t * .8 + i * 2) ** 2})`); }
  const s = ease(prog(t, 2.6, 2)); glow(CX + 150, y - 60, 150 * s, '255,230,150', .8 * s); circ(CX + 150, y - 60, 52 * s, '#ffe9a8');
  for (let i = 0; i < 3; i++) { const u = ((t * .28 + i / 3) % 1); ctx.strokeStyle = `rgba(200,215,255,${.35 * (1 - u) * Math.min(1, u * 6)})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(CX - 130, y + 40, 330 * u, 150 * u, 0, 0, 7); ctx.stroke(); } ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(CX, y, rx, ry, 0, 3.5, 5.2); ctx.stroke();
});
// 8. מילה שהיא חלון: בתוך האותיות רואים שקיעה, ים וציפורים. לכותרת, טיול, שיווק. {id:'window', text:'ביחד'}
layer('window', 'מילה שהיא חלון', 'במה', (t, D, o) => {
  const s = String(o.text || 'ביחד'), y = 1250, C = LAYERS.window.cv || (LAYERS.window.cv = Object.assign(document.createElement('canvas'), { width: W, height: 760 })), c = C.getContext('2d'); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, 760);
  const g = c.createLinearGradient(0, 100, 0, 700); g.addColorStop(0, '#46539a'); g.addColorStop(.42, '#ee8b6a'); g.addColorStop(.6, '#ffd487'); c.fillStyle = g; c.fillRect(0, 0, W, 760);
  c.fillStyle = '#fff3c9'; c.beginPath(); c.arc(CX + 60, lerp(470, 390, ease(prog(t, 0, D))), 92, 0, 7); c.fill();
  ['#d0694f', '#8d4a6b', '#3c4a80'].forEach((q, j) => { c.fillStyle = q; c.beginPath(); c.moveTo(0, 760); for (let x = 0; x <= W; x += 20) c.lineTo(x, 455 + j * 52 + Math.sin(x / (130 - j * 20) + t * (.5 + j * .15) + j * 2) * 17); c.lineTo(W, 760); c.fill(); });
  c.strokeStyle = '#37305c'; c.lineWidth = 7; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const x = ((i * 210 + t * 44) % 1240) - 80, yy = 250 + 80 * H1(i) + Math.sin(t + i) * 8, w = 9 + 7 * Math.sin(t * 2 + i); c.beginPath(); c.moveTo(x - 24, yy - w); c.quadraticCurveTo(x - 8, yy - w - 6, x, yy); c.quadraticCurveTo(x + 8, yy - w - 6, x + 24, yy - w); c.stroke(); }
  let z = 460; c.font = `900 ${z}px R`; z = Math.min(460, z * 1000 / c.measureText(s).width); c.font = `900 ${z}px R`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = HEB.test(s) ? 'rtl' : 'ltr'; c.globalCompositeOperation = 'destination-in'; c.fillText(s, CX, 390);
  withAlpha(ease(prog(t, .3, 1.4)), () => { shade(22, 12); ctx.drawImage(C, 0, y - 380); });
});
