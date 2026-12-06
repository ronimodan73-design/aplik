(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { ev, u, A, B, C, e1, e2, ANG, cells, BEAT, clock } = S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H, k = S.k;
  const PINK = '#E8478B', GREEN = '#2FA35A', BLUE = '#2F6FE0', INK = '#2A2540', GOLD = '#F2B84B';
  const COL = { pink: PINK, green: GREEN };
  const HEB = '"DejaVu Sans", sans-serif';
  const add = (p, v, s) => [p[0] + v[0] * s, p[1] + v[1] * s];
  const SQ = {
    pink: { col: PINK, pts: [C, B, [B[0], B[1] + 3 * u], [C[0], C[1] + 3 * u]], n: 3, lab: '3²', lp: [C[0] + 1.5 * u, C[1] + 3 * u + 70 * k] },
    green: { col: GREEN, pts: [C, A, [A[0] - 4 * u, A[1]], [C[0] - 4 * u, C[1]]], n: 4, lab: '4²', lp: [C[0] - 2 * u, A[1] - 30 * k] },
    blue: { col: BLUE, pts: [A, B, add(B, e2, 5 * u), add(A, e2, 5 * u)], n: 5, lab: '5²', lp: [add(B, e2, 5 * u)[0] + 10 * k, add(B, e2, 5 * u)[1] + 75 * k] },
  };
  const stamp = (t, t0) => (t < t0 ? 0 : ease.outBack(clamp((t - t0) / 0.14), 2));
  function square(ctx, sq, t, t0, glow) {
    const p = stamp(t, t0); if (p <= 0) return;
    const c = sq.pts.reduce((s, q) => [s[0] + q[0] / 4, s[1] + q[1] / 4], [0, 0]);
    const pts = sq.pts.map((q) => [c[0] + (q[0] - c[0]) * p, c[1] + (q[1] - c[1]) * p]);
    if (glow) { ctx.save(); ctx.shadowColor = GOLD; ctx.shadowBlur = 40 * glow; G.poly(ctx, pts, { fill: null, color: GOLD, lw: 10 * k, seed: 5 }); ctx.restore(); }
    G.poly(ctx, pts, { fill: sq.col + '22', color: sq.col, lw: 6 * k, seed: 11 + sq.n });
    // unit grid
    const [p0, p1, , p3] = pts;
    for (let i = 1; i < sq.n; i++) {
      const f = i / sq.n;
      ctx.strokeStyle = sq.col + '66'; ctx.lineWidth = 2 * k; ctx.beginPath();
      ctx.moveTo(lerp(p0[0], p1[0], f), lerp(p0[1], p1[1], f)); ctx.lineTo(lerp(p3[0], pts[2][0], f), lerp(p3[1], pts[2][1], f));
      ctx.moveTo(lerp(p0[0], p3[0], f), lerp(p0[1], p3[1], f)); ctx.lineTo(lerp(p1[0], pts[2][0], f), lerp(p1[1], pts[2][1], f));
      ctx.stroke();
    }
    G.text(ctx, sq.lab, sq.lp[0], sq.lp[1], { size: 64 * k, color: sq.col, align: 'center', alpha: clamp((t - t0) / 0.3) });
  }
  function cell(ctx, x, y, rot, s, col, flash) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const h = u / 2 - 4 * k;
    ctx.fillStyle = col; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3 * k;
    ctx.beginPath(); ctx.roundRect(-h, -h, 2 * h, 2 * h, 6 * k); ctx.fill(); ctx.stroke();
    if (flash > 0) { ctx.globalAlpha = flash; ctx.fillStyle = '#fff'; ctx.fill(); }
    ctx.restore();
  }
  function cells_(ctx, t) {
    for (const c of cells) {
      const appear = c.col === 'pink' ? ev.squares[0] : ev.squares[1];
      if (t < appear) continue;
      const pop = ease.outBack(clamp((t - appear) / 0.2), 2);
      if (t < c.launch) { cell(ctx, c.x, c.y, 0, pop, COL[c.col], 0); continue; }
      const f = clamp((t - c.launch) / (c.land - c.launch)), e = ease.inOutQuad(f);
      const x = lerp(c.x, c.tx, e), y = lerp(c.y, c.ty, e) - Math.sin(Math.PI * f) * 120 * k;
      const fl = t >= c.land ? Math.max(0, 1 - (t - c.land) / 0.25) : 0;
      if (t >= c.land && t - c.land < 0.35) { // landing ring
        const r = (t - c.land) / 0.35; ctx.save(); ctx.globalAlpha = 1 - r; ctx.strokeStyle = GOLD; ctx.lineWidth = 5 * k;
        ctx.beginPath(); ctx.arc(c.tx, c.ty, u * (0.4 + r * 0.8), 0, 7); ctx.stroke(); ctx.restore();
      }
      // ghost left behind
      ctx.save(); ctx.globalAlpha = 0.25; ctx.strokeStyle = COL[c.col]; ctx.setLineDash([6 * k, 6 * k]); ctx.lineWidth = 2 * k;
      ctx.strokeRect(c.x - u / 2 + 4 * k, c.y - u / 2 + 4 * k, u - 8 * k, u - 8 * k); ctx.restore();
      cell(ctx, x, y, ANG * e, 1 + 0.25 * Math.sin(Math.PI * f), COL[c.col], fl);
    }
  }
  function triangle(ctx, t) {
    const seg = [[C, A], [A, B], [B, C]];
    seg.forEach(([p, q], i) => {
      const f = ease.outQuad(clamp((t - ev.sides[i] + 0.02) / 0.3)); if (f <= 0) return;
      G.line(ctx, [p, [lerp(p[0], q[0], f), lerp(p[1], q[1], f)]], { color: INK, lw: 9 * k, seed: 20 + i });
    });
    if (t > ev.sides[2] + 0.3) { ctx.strokeStyle = INK; ctx.lineWidth = 4 * k; ctx.strokeRect(C[0], C[1] - 26 * k, 26 * k, 26 * k); }
  }
  function heb(ctx, s, x, y, size, color, alpha = 1, stroke) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.font = `bold ${size}px ${HEB}`; ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (stroke) { ctx.lineWidth = 12 * k; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y); }
    ctx.fillStyle = color; ctx.fillText(s, x, y); ctx.restore();
  }
  function tokens(ctx, toks, y, size, t) {
    ctx.save(); ctx.font = `bold ${size}px ${HEB}`; ctx.direction = 'ltr'; ctx.textBaseline = 'middle';
    const gap = 22 * k; const ws = toks.map((q) => ctx.measureText(q[0]).width);
    let x = W / 2 - (ws.reduce((a, b) => a + b, 0) + gap * (toks.length - 1)) / 2;
    toks.forEach(([s, col, t0], i) => {
      const p = stamp(t, t0);
      if (p > 0) { ctx.save(); ctx.translate(x + ws[i] / 2, y); ctx.scale(p, p); ctx.textAlign = 'center';
        ctx.lineWidth = 10 * k; ctx.strokeStyle = '#fff'; ctx.lineJoin = 'round'; ctx.strokeText(s, 0, 0); ctx.fillStyle = col; ctx.fillText(s, 0, 0); ctx.restore(); }
      x += ws[i] + gap;
    });
    ctx.restore();
  }
  Studio.film({
    draw(ctx, t) {
      const drop = t >= ev.drop;
      const shake = drop ? 16 * k * Math.exp(-(t - ev.drop) * 5) : 0;
      ctx.save(); ctx.translate(U.noise1(t * 30, 1) * shake, U.noise1(t * 30, 2) * shake);
      ctx.fillStyle = '#FBF6EA'; ctx.fillRect(-50, -50, W + 100, H + 100);
      ctx.strokeStyle = 'rgba(60,80,140,0.07)'; ctx.lineWidth = 2;
      for (let x = (C[0] % u); x < W; x += u) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = (C[1] % u); y < H; y += u) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      const glow = t >= ev.breath ? (t < ev.drop ? 0.6 : 0.6 + 0.4 * Math.abs(Math.sin((t - ev.drop) * Math.PI / BEAT / 2))) : 0;
      square(ctx, SQ.pink, t, ev.squares[0]); square(ctx, SQ.green, t, ev.squares[1]); square(ctx, SQ.blue, t, ev.squares[2], glow);
      triangle(ctx, t);
      cells_(ctx, t);
      // counter
      if (t >= ev.flyStart && t < ev.eq[0]) {
        const n = cells.filter((c) => c.land <= t).length;
        const last = cells[Math.max(0, n - 1)], bump = n && t - last.land < 0.12 ? 1.12 : 1;
        ctx.save(); ctx.translate(W / 2, 1360 * k); ctx.scale(bump, bump);
        ctx.fillStyle = n === 25 ? BLUE : INK; ctx.font = `bold ${78 * k}px ${HEB}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'ltr';
        ctx.fillText(`${n} / 25`, 0, 0); ctx.restore();
      }
      if (drop) G.confetti(ctx, t, ev.drop, { n: 120, seed: 7, spawn: 2 });
      ctx.restore();
      if (t >= ev.breath && t < ev.drop) { ctx.fillStyle = 'rgba(20,15,40,0.18)'; ctx.fillRect(0, 0, W, H); }
      const flash = drop ? 0.85 * Math.exp(-(t - ev.drop) * 10) : 0;
      if (flash > 0.01) { ctx.fillStyle = `rgba(255,250,235,${flash})`; ctx.fillRect(0, 0, W, H); }
      // titles (top band)
      const ty = 290 * k;
      if (t < ev.drop) {
        heb(ctx, 'משפט פיתגורס', W / 2, ty, 96 * k, INK, clamp((t - 0.25) / 0.3));
        if (t >= ev.flyStart) heb(ctx, 'כל ריבוע = צליל 🎵'.replace(' 🎵', ''), W / 2, ty + 100 * k, 52 * k, '#7a6f8f', clamp((t - ev.flyStart) / 0.3));
      } else if (t < ev.end) {
        tokens(ctx, [['9', PINK, ev.drop], ['+', INK, ev.drop], ['16', GREEN, ev.drop], ['=', INK, ev.drop], ['25', BLUE, ev.drop]], ty, 110 * k, t);
      } else {
        heb(ctx, 'משפט פיתגורס', W / 2, ty, 104 * k, BLUE, 1, '#fff');
        tokens(ctx, [['a²', PINK, ev.end + 0.25], ['+', INK, ev.end + 0.25], ['b²', GREEN, ev.end + 0.25], ['=', INK, ev.end + 0.25], ['c²', BLUE, ev.end + 0.25]], ty + 120 * k, 80 * k, t);
      }
      if (t >= ev.eq[0]) tokens(ctx, [['3²', PINK, ev.eq[0]], ['+', INK, ev.eq[1]], ['4²', GREEN, ev.eq[1]], ['=', INK, ev.eq[2]], ['5²', BLUE, ev.eq[3]]], 1440 * k, 100 * k, t);
      if (t >= ev.end) heb(ctx, 'ערכה: רוני מודן · שחקים', W / 2, 1550 * k, 40 * k, '#7a6f8f', clamp((t - ev.end - 0.5) / 0.4));
    },
    post: { paper: 0.4, vignette: 0.25, grain: 0.04 },
    fadeOut: 0.5,
  });
})();
