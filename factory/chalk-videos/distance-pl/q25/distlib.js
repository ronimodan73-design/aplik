// DISTLIB — כלים לסרטוני "מרחק נקודה מישר" (שאלות 20, 24, 25). נשען על kit.js.
(function () {
  const U = globalThis.U, K = globalThis.Kit;
  const { ease, clamp, lerp } = U;
  const { CX, CHALK, YEL, BIS, HALF, DIM, font, pr, write, mathRow, stroke, label, thinkRing, keys } = K;
  const GOOD = '#8FE39A';
  const pt = (s) => '\u2066(' + s + ')\u2069'; // a point inside a Hebrew sentence keeps its reading order
  // visibility window: visible in [a, b), fading out over the last 0.45 s
  const vis = (t, a, b) => (t < a || t >= b ? 0 : 1 - pr(t, b - 0.45, 0.45));

  // ---------- coordinate plane ----------
  function plane(ox, oy, s, xr, yr) {
    const P = (x, y) => [ox + x * s, oy - y * s];
    return { ox, oy, s, xr, yr, P };
  }
  function drawPlane(ctx, pl, t, t0, { step = 1, num = 2 } = {}) {
    const a = pr(t, t0, 0.8); if (a <= 0) return;
    const { P, xr, yr } = pl;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.strokeStyle = 'rgba(244,241,232,0.13)'; ctx.lineWidth = 2;
    for (let x = Math.ceil(xr[0]); x <= xr[1]; x += step) { const [a1, b1] = P(x, yr[0]), [, b2] = P(x, yr[1]); ctx.beginPath(); ctx.moveTo(a1, b1); ctx.lineTo(a1, b2); ctx.stroke(); }
    for (let y = Math.ceil(yr[0]); y <= yr[1]; y += step) { const [a1, b1] = P(xr[0], y), [a2] = P(xr[1], y); ctx.beginPath(); ctx.moveTo(a1, b1); ctx.lineTo(a2, b1); ctx.stroke(); }
    ctx.restore();
    ctx.save(); ctx.globalAlpha *= a;
    stroke(ctx, [P(xr[0], 0), P(xr[1], 0)], { color: DIM, lw: 4 });
    stroke(ctx, [P(0, yr[0]), P(0, yr[1])], { color: DIM, lw: 4 });
    label(ctx, 'x', ...P(xr[1] - 0.25, -0.5), { size: 40, color: DIM });
    label(ctx, 'y', ...P(0.45, yr[1] - 0.2), { size: 40, color: DIM });
    for (let x = Math.ceil(xr[0]); x <= xr[1] - 0.6; x++) if (x !== 0 && x % num === 0) label(ctx, String(x), ...P(x, -0.42), { size: 30, color: DIM });
    for (let y = Math.ceil(yr[0]); y <= yr[1] - 0.6; y++) if (y !== 0 && y % num === 0) label(ctx, String(y), ...P(-0.42, y), { size: 30, color: DIM });
    ctx.restore();
  }
  function dot(ctx, pl, x, y, t, t0, { color = YEL, name, dx = 0, dy = -0.7, size = 44 } = {}) {
    const a = pr(t, t0, 0.4); if (a <= 0) return;
    const [px, py] = pl.P(x, y);
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(px, py, 13, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    if (name) label(ctx, name, px + dx * pl.s, py - dy * pl.s, { size, color, alpha: a, bg: true });
  }
  // line Ax + By + C = 0 clipped to the plane box
  function clipLine(pl, A, B, C) {
    const [x0, x1] = pl.xr, [y0, y1] = pl.yr, out = [];
    const add = (x, y) => { if (x >= x0 - 1e-9 && x <= x1 + 1e-9 && y >= y0 - 1e-9 && y <= y1 + 1e-9) out.push([x, y]); };
    if (Math.abs(B) > 1e-9) { add(x0, -(A * x0 + C) / B); add(x1, -(A * x1 + C) / B); }
    if (Math.abs(A) > 1e-9) { add(-(B * y0 + C) / A, y0); add(-(B * y1 + C) / A, y1); }
    out.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    return out.length >= 2 ? [out[0], out[out.length - 1]] : null;
  }
  function drawLine(ctx, pl, A, B, C, { color = CHALK, lw = 8, k = 1 } = {}) {
    const seg = clipLine(pl, A, B, C); if (!seg) return;
    stroke(ctx, [pl.P(...seg[0]), pl.P(...seg[1])], { color, lw, k });
  }
  const foot = (x, y, A, B, C) => { const v = (A * x + B * y + C) / (A * A + B * B); return [x - A * v, y - B * v]; };
  const dist = (x, y, A, B, C) => Math.abs(A * x + B * y + C) / Math.hypot(A, B);
  // dashed perpendicular from (x,y) to the line, with a right-angle square and an optional live number
  function perp(ctx, pl, x, y, A, B, C, { color = YEL, k = 1, sq = true, num, numColor = YEL, side = 1 } = {}) {
    if (k <= 0) return;
    const F = foot(x, y, A, B, C);
    const p1 = pl.P(x, y), p2 = pl.P(...F);
    stroke(ctx, [p1, p2], { color, lw: 6, k, dash: [16, 14] });
    const L = Math.hypot(p1[0] - p2[0], p1[1] - p2[1]);
    if (sq && k >= 1 && L > 40) {
      const ux = (p1[0] - p2[0]) / L, uy = (p1[1] - p2[1]) / L; // towards the point
      const vx = -uy, vy = ux; // along the line
      const s = 30;
      stroke(ctx, [[p2[0] + ux * s, p2[1] + uy * s], [p2[0] + ux * s + vx * s, p2[1] + uy * s + vy * s], [p2[0] + vx * s, p2[1] + vy * s]], { color, lw: 4 });
    }
    if (num != null && k >= 1) {
      const mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2;
      const ux = (p1[0] - p2[0]) / (L || 1), uy = (p1[1] - p2[1]) / (L || 1);
      label(ctx, num, mx - uy * 58 * side, my + ux * 58 * side, { size: 46, color: numColor, bg: true });
    }
  }

  // ---------- shared scene 1: "the shortest way home" (23 s from u0) ----------
  function sIdea(ctx, t, u0) {
    write(ctx, 'מה זה מרחק של נקודה מישר?', CX, 230, t, u0 + 0.3, { size: 66, color: YEL });
    const ry = 1140, P = [540, 640];
    stroke(ctx, [[110, ry], [970, ry]], { lw: 10, k: ease.inOutQuad(pr(t, u0 + 1.0, 0.8)) });
    write(ctx, 'הישר הוא כביש', 760, ry + 90, t, u0 + 1.6, { size: 50, color: DIM });
    if (t >= u0 + 1.8) {
      const a = pr(t, u0 + 1.8, 0.4);
      ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = YEL; ctx.beginPath(); ctx.arc(P[0], P[1], 16, 0, Math.PI * 2); ctx.fill();
      // a tiny house over the point
      ctx.strokeStyle = YEL; ctx.lineWidth = 6; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(P[0] - 50, P[1] - 40); ctx.lineTo(P[0], P[1] - 95); ctx.lineTo(P[0] + 50, P[1] - 40); ctx.closePath(); ctx.stroke();
      ctx.restore();
      write(ctx, 'הנקודה היא הבית', CX, 470, t, u0 + 2.2, { size: 50, color: YEL });
    }
    const fx = keys(t, [[u0 + 3.0, 160], [u0 + 6.0, 920], [u0 + 8.6, 300], [u0 + 15.0, 300], [u0 + 16.6, 540]]);
    if (t >= u0 + 3.0) {
      const k = pr(t, u0 + 3.0, 0.4);
      const L = Math.hypot(fx - P[0], ry - P[1]);
      stroke(ctx, [P, [fx, ry]], { color: BIS, lw: 6, k, dash: [16, 14] });
      ctx.save(); ctx.fillStyle = BIS; ctx.globalAlpha *= k; ctx.beginPath(); ctx.arc(fx, ry, 11, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      const near = t >= u0 + 16.6;
      label(ctx, (L / 50).toFixed(1), (fx + P[0]) / 2 + (fx < P[0] ? -70 : 70), (ry + P[1]) / 2, { size: 50, color: near ? YEL : BIS, alpha: k, bg: true });
      write(ctx, 'הולכים מהבית לכביש. כמה ארוכה הדרך?', CX, 1290, t, u0 + 3.4, { size: 46, alpha: 1 - pr(t, u0 + 8.8, 0.4) });
    }
    write(ctx, 'איפה הדרך הכי קצרה?', CX, 1300, t, u0 + 9.0, { size: 62, color: YEL, alpha: 1 - pr(t, u0 + 15.0, 0.4) });
    thinkRing(ctx, t, u0 + 9.4, u0 + 15.0, CX, 1480);
    if (t >= u0 + 16.6) {
      const k = pr(t, u0 + 16.6, 0.4), s = 34;
      ctx.save(); ctx.globalAlpha *= k; stroke(ctx, [[540 + s, ry], [540 + s, ry - s], [540, ry - s]], { color: YEL, lw: 5 }); ctx.restore();
      write(ctx, 'הולכים בדיוק למטה, בזווית של 90°', CX, 1300, t, u0 + 17.0, { size: 60, color: YEL });
      write(ctx, 'זה המרחק!', CX, 1420, t, u0 + 18.6, { size: 80, color: GOOD });
      write(ctx, 'כל דרך אחרת ארוכה יותר', CX, 1540, t, u0 + 19.8, { size: 52 });
    }
  }
  const IDEA_LEN = 23.5;

  // ---------- shared scene 2: "the distance machine" (u0 → u0 + MACHINE_LEN) ----------
  function sMachine(ctx, t, u0) {
    write(ctx, 'יש נוסחה שמודדת את הדרך הזאת', CX, 220, t, u0 + 0.3, { size: 54, color: YEL });
    write(ctx, 'הישר:', CX, 340, t, u0 + 1.0, { size: 52 });
    write(ctx, 'Ax + By + C = 0', CX, 430, t, u0 + 1.5, { size: 66, dir: 'ltr' });
    write(ctx, 'הנקודה:', CX, 530, t, u0 + 2.6, { size: 52 });
    write(ctx, '(x₀ ; y₀)', CX, 620, t, u0 + 3.1, { size: 66, dir: 'ltr', color: YEL });
    mathRow(ctx, [{ txt: 'd =' }, { frac: ['|Ax₀ + By₀ + C|', '√(A² + B²)'], color: YEL }], CX, 820, t, u0 + 4.4, { size: 66, per: 0.7 });
    write(ctx, 'למעלה: מציבים את הנקודה בישר', CX, 1000, t, u0 + 6.0, { size: 50 });
    write(ctx, 'למטה: שורש של A² + B²', CX, 1080, t, u0 + 7.6, { size: 50 });
    write(ctx, 'ערך מוחלט: המרחק אף פעם לא שלילי', CX, 1160, t, u0 + 9.2, { size: 50 });
    // a tiny try
    const q = u0 + 11.4;
    write(ctx, 'נסו: המרחק של ⁦(0;0)⁩ מהישר', CX, 1300, t, q, { size: 52, color: YEL });
    write(ctx, '3x + 4y − 10 = 0', CX, 1385, t, q + 1.0, { size: 58, dir: 'ltr', color: YEL });
    thinkRing(ctx, t, q + 2.0, q + 8.0, CX, 1560);
    if (t >= q + 8.0) mathRow(ctx, [{ txt: 'd =' }, { frac: ['|0 + 0 − 10|', '√(9 + 16)'] }, { txt: '=' }, { frac: ['10', '5'] }, { txt: '= 2', color: GOOD }], CX, 1580, t, q + 8.2, { size: 60, per: 0.6 });
  }
  const MACHINE_LEN = 25;

  function title(ctx, t, main, sub) {
    write(ctx, main, CX, 760, t, 0.4, { size: 104, d: 1.3 });
    stroke(ctx, [[CX + 360, 820], [CX - 360, 820]], { color: BIS, lw: 9, k: ease.inOutQuad(pr(t, 1.8, 0.6)) });
    write(ctx, sub, CX, 960, t, 2.4, { size: 66, color: YEL });
    write(ctx, 'הסבר פשוט, צעד אחרי צעד', CX, 1070, t, 3.2, { size: 50, color: DIM });
  }
  // the board fades between scenes; a helper that runs fn only inside [a, b)
  function sc(ctx, t, [a, b], fn) {
    if (t < a || t >= b) return;
    const al = Math.min(pr(t, a, 0.35), 1 - pr(t, b - 0.55, 0.5));
    ctx.save(); ctx.globalAlpha = al; fn(); ctx.restore();
  }

  globalThis.DL = { GOOD, pt, vis, plane, drawPlane, dot, clipLine, drawLine, foot, dist, perp, sIdea, IDEA_LEN, sMachine, MACHINE_LEN, title, sc };
})();
