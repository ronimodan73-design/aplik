// KIT — מפעל סרטוני הלוח של רוני: כלים משותפים לכל סרטון (כתיבה בגיר, שרטוט זוויות, שאלות עם שעון).
// Each topic film reads them from globalThis.Kit. Everything is a pure function of t.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE;
  const SC = S.S;
  const { clamp, lerp, ease } = U;
  const W = G.W, H = G.H, CX = W / 2;
  G.setStyle('chalk', { boilFps: 0.0001 }); // static chalk texture: calm, no flicker
  // ---------- palette ----------
  const CHALK = '#F4F1E8', YEL = '#FFD95A', BIS = '#FF9E7A', HALF = '#8FD3FF', DIM = 'rgba(244,241,232,0.55)';
  const PAPER = '#EFE6D2', PAPER_BACK = '#D9CDB0', INK = '#2B3A31';
  const D2R = Math.PI / 180;

  const font = (size, w = 700) => `${w} ${size}px "HebHand", "HebHandLatin", "DejaVu Sans", sans-serif`;
  const pr = (t, t0, d) => clamp((t - t0) / d);
  const wdur = (s) => clamp(String(s).length * 0.055, 0.5, 1.5);

  // ---------- writing (chalk text revealed like handwriting) ----------
  // dir 'rtl' reveals right→left (Hebrew), 'ltr' left→right (math). Always centred on cx.
  function write(ctx, str, cx, y, t, t0, { size = 64, color = CHALK, dir = 'rtl', d, alpha = 1 } = {}) {
    if (t < t0) return 0;
    if (dir === 'rtl') str = String(str).replace(/∢/g, '\u200E∢'); // keep the angle sign before its letters
    if (dir === 'rtl' && !/[A-Z]/.test(str)) str = str.replace(/\d[\d°\s.]*[=+−×][\d°\s=+−×.]*[\d°]/g, (m) => '\u2066' + m + '\u2069'); // keep sums like 120° = 50° + 70° in reading order
    const k = ease.inOutQuad(pr(t, t0, d ?? wdur(str)));
    ctx.save();
    ctx.font = font(size);
    ctx.direction = dir;
    ctx.textBaseline = 'alphabetic';
    const w = ctx.measureText(str).width;
    const x0 = cx - w / 2;
    ctx.beginPath();
    if (dir === 'rtl') ctx.rect(x0 + w * (1 - k) - 6, y - size * 1.3, w * k + 12, size * 1.9);
    else ctx.rect(x0 - 6, y - size * 1.3, w * k + 12, size * 1.9);
    ctx.clip();
    ctx.globalAlpha *= alpha;
    ctx.textAlign = dir === 'rtl' ? 'right' : 'left';
    ctx.fillStyle = color;
    ctx.fillText(str, dir === 'rtl' ? x0 + w : x0, y);
    ctx.restore();
    return w;
  }

  // a row of math tokens, left→right, each token written in turn: {txt, color} or {frac: [num, den], color}
  function mathRow(ctx, tokens, cx, y, t, t0, { size = 72, gap = 22, per = 0.55 } = {}) {
    ctx.save();
    ctx.font = font(size);
    const fs = size * 0.85;
    const widths = tokens.map((tk) => {
      if (tk.frac) { ctx.font = font(fs); const w = Math.max(...tk.frac.map((s) => ctx.measureText(s).width)) + 24; ctx.font = font(size); return w; }
      return ctx.measureText(tk.txt).width;
    });
    const total = widths.reduce((a, b) => a + b, 0) + gap * (tokens.length - 1);
    let x = cx - total / 2;
    tokens.forEach((tk, i) => {
      const ts = t0 + i * per;
      const w = widths[i];
      if (t >= ts) {
        const k = ease.inOutQuad(pr(t, ts, per * 0.9));
        ctx.save();
        ctx.beginPath(); ctx.rect(x - 8, y - size * 2.2, w * k + 16, size * 3.4); ctx.clip();
        ctx.fillStyle = tk.color || CHALK; ctx.direction = 'ltr'; ctx.textBaseline = 'alphabetic';
        if (tk.frac) {
          ctx.font = font(fs); ctx.textAlign = 'center';
          const mx = x + w / 2, barY = y - size * 0.33;
          ctx.fillText(tk.frac[0], mx, barY - 16);
          ctx.fillText(tk.frac[1], mx, barY + fs * 0.82 + 10);
          ctx.strokeStyle = tk.color || CHALK; ctx.lineWidth = 6; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(x + 4, barY); ctx.lineTo(x + w - 4, barY); ctx.stroke();
        } else {
          ctx.font = font(size); ctx.textAlign = 'left';
          ctx.fillText(tk.txt, x, y);
        }
        ctx.restore();
      }
      x += w + gap;
    });
    ctx.restore();
  }

  // ---------- chalk geometry ----------
  function stroke(ctx, pts, { color = CHALK, lw = 7, k = 1, dash } = {}) {
    if (k <= 0) return;
    // partial polyline up to fraction k of its length
    let L = 0; const seg = [];
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); L += l; }
    let rem = L * clamp(k);
    ctx.save();
    ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length && rem > 0; i++) {
      const f = Math.min(1, rem / seg[i - 1]);
      ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f));
      rem -= seg[i - 1];
    }
    ctx.stroke();
    ctx.restore();
  }
  const ray = (bx, by, deg, len) => [bx + Math.cos(deg * D2R) * len, by - Math.sin(deg * D2R) * len];
  function arc(ctx, bx, by, r, a1, a2, { color = CHALK, lw = 6, k = 1, fill } = {}) {
    if (k <= 0) return;
    const e = a1 + (a2 - a1) * clamp(k);
    ctx.save();
    if (fill) {
      ctx.globalAlpha *= 0.28; ctx.fillStyle = fill;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.arc(bx, by, r, -a1 * D2R, -e * D2R, true); ctx.closePath(); ctx.fill();
      ctx.globalAlpha /= 0.28;
    }
    ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(bx, by, r, -a1 * D2R, -e * D2R, true); ctx.stroke();
    ctx.restore();
  }
  function label(ctx, str, x, y, { size = 54, color = CHALK, alpha = 1, bg = false } = {}) {
    if (alpha <= 0) return;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.font = font(size);
    if (bg) { const w = ctx.measureText(str).width + 24; ctx.fillStyle = '#2E4638'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - size * 0.62, w, size * 1.24, 14); ctx.fill(); }
    ctx.fillStyle = color;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'ltr';
    ctx.fillText(str, x, y); ctx.restore();
  }
  const tick = (ctx, bx, by, r, deg, color) => {
    const [x1, y1] = ray(bx, by, deg, r - 14), [x2, y2] = ray(bx, by, deg, r + 14);
    stroke(ctx, [[x1, y1], [x2, y2]], { color, lw: 5 });
  };

  // a full angle figure on the board.
  // o: {bx, by, len, deg, rot, t0, labels: [A, B, C], bis: {t0, name}, whole: {t0, text, color, r}, halves: {t0, texts:[upper, lower], colors, r}}
  function angleFig(ctx, t, o) {
    const { bx, by, len, deg, rot = 0, t0 } = o;
    const a1 = rot, a2 = rot + deg, am = rot + deg / 2;
    const g = pr(t, t0, 0.9);
    stroke(ctx, [[bx, by], ray(bx, by, a1, len)], { k: ease.inOutQuad(g) });
    stroke(ctx, [[bx, by], ray(bx, by, a2, len)], { k: ease.inOutQuad(pr(t, t0 + 0.3, 0.9)) });
    const la = pr(t, t0 + 1.1, 0.4);
    const [lA, lB, lC] = o.labels || ['A', 'B', 'C'];
    label(ctx, lC, ...ray(bx, by, a1 - 6, len + 30), { alpha: la });
    label(ctx, lA, ...ray(bx, by, a2 + 6, len + 30), { alpha: la });
    label(ctx, lB, ...ray(bx, by, am + 180, 46), { alpha: la });
    if (o.whole && t >= o.whole.t0 && !(o.whole.until && t >= o.whole.until)) {
      const r = o.whole.r || 150;
      arc(ctx, bx, by, r, a1, a2, { color: o.whole.color || CHALK, k: pr(t, o.whole.t0, 0.6) });
      if (o.whole.text) label(ctx, o.whole.text(t), ...ray(bx, by, o.whole.at ?? am, r + 52), { color: o.whole.tcolor ? o.whole.tcolor(t) : YEL, alpha: pr(t, o.whole.t0 + 0.4, 0.4), bg: true });
    }
    if (o.bis && t >= o.bis.t0) {
      stroke(ctx, [[bx, by], ray(bx, by, am, len * 1.02)], { color: BIS, lw: 8, k: ease.inOutQuad(pr(t, o.bis.t0, 0.8)) });
      label(ctx, o.bis.name || 'D', ...ray(bx, by, am, len * 1.02 + 34), { color: BIS, alpha: pr(t, o.bis.t0 + 0.7, 0.4) });
    }
    if (o.halves && t >= o.halves.t0) {
      const r = o.halves.r || 100, k = pr(t, o.halves.t0, 0.6);
      arc(ctx, bx, by, r, am, a2, { color: HALF, k, fill: HALF });
      arc(ctx, bx, by, r - 16, a1, am, { color: HALF, k, fill: HALF });
      if (k >= 1) { tick(ctx, bx, by, r, (am + a2) / 2, HALF); tick(ctx, bx, by, r - 16, (a1 + am) / 2, HALF); }
      const la2 = pr(t, o.halves.t0 + 0.5, 0.4);
      const [tu, tl] = o.halves.texts || [];
      const cu = o.halves.colors ? o.halves.colors[0](t) : YEL, cl = o.halves.colors ? o.halves.colors[1](t) : YEL;
      const rr = o.halves.lr || r + 62;
      if (tu) label(ctx, tu(t), ...ray(bx, by, (am + a2) / 2, rr), { color: cu, alpha: la2, size: o.halves.size || 50 });
      if (tl) label(ctx, tl(t), ...ray(bx, by, (a1 + am) / 2, rr), { color: cl, alpha: la2, size: o.halves.size || 50 });
    }
  }

  // fade a scene in and out (the board "erases" between scenes)
  function scene(ctx, t, [a, b], fn, { fadeIn = true, fadeOut = true } = {}) {
    if (t < a || t >= b) return;
    const al = Math.min(fadeIn ? pr(t, a, 0.35) : 1, fadeOut ? 1 - pr(t, b - 0.55, 0.5) : 1);
    ctx.save(); ctx.globalAlpha = al; fn(t - 0); ctx.restore();
  }

  // ---------- small UI bits ----------
  function chip(ctx, text, cx, y, t, t0, color = YEL) {
    const a = pr(t, t0, 0.4); if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.font = font(52); ctx.direction = 'rtl';
    const w = ctx.measureText(text).width + 60, h = 84;
    ctx.strokeStyle = color; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(cx - w / 2, y - h / 2, w, h, 42); ctx.stroke();
    ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, y + 3); ctx.restore();
  }
  function thinkRing(ctx, t, t0, t1, cx, cy) {
    if (t < t0 || t >= t1 + 0.3) return;
    const a = Math.min(pr(t, t0, 0.3), 1 - pr(t, t1, 0.3));
    const k = pr(t, t0, t1 - t0);
    const left = Math.max(0, Math.ceil(t1 - t - 1e-6));
    ctx.save(); ctx.globalAlpha *= a;
    ctx.strokeStyle = DIM; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(cx, cy, 62, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = YEL; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy, 62, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - k)); ctx.stroke();
    ctx.font = font(64); ctx.fillStyle = YEL; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'ltr';
    ctx.fillText(String(left), cx, cy + 4);
    ctx.restore();
    write(ctx, 'עצרו וחשבו', cx, cy + 150, t, t0 + 0.2, { size: 58, color: CHALK });
  }
  const swap = (t0, a, b) => (t) => (t < t0 ? a : b);


  function warnSign(ctx, cx, cy, t, t0) {
    const k = ease.inOutQuad(pr(t, t0, 0.8));
    const r = 70;
    const P = [[cx, cy - r], [cx + r * 0.95, cy + r * 0.7], [cx - r * 0.95, cy + r * 0.7], [cx, cy - r]];
    stroke(ctx, P, { color: BIS, lw: 9, k });
    if (k >= 1) { stroke(ctx, [[cx, cy - 22], [cx, cy + 18]], { color: BIS, lw: 10 }); stroke(ctx, [[cx, cy + 42], [cx, cy + 43]], { color: BIS, lw: 13 }); }
  }  function box(ctx, t, t0, y, l1, l2, c2) {
    const a = pr(t, t0, 0.4); if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.strokeStyle = DIM; ctx.lineWidth = 5; ctx.setLineDash([2, 14]); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.roundRect(110, y - 95, W - 220, 230, 30); ctx.stroke(); ctx.restore();
    write(ctx, l1, CX, y, t, t0 + 0.2, { size: 58 });
    write(ctx, l2, CX, y + 95, t, t0 + 1.3, { size: 70, color: c2 });
  }  function qHeader(ctx, t, t0, level) {
    write(ctx, 'בחנו את עצמכם', CX, 220, t, t0 + 0.2, { size: 70 });
    chip(ctx, level, CX, 330, t, t0 + 0.9);
  }
  // opening scene used by every topic: how we write an angle (the vertex letter is in the middle). ~11 s from u0.
  function notation(ctx, t, u0) {
    write(ctx, 'קודם: איך כותבים זווית?', CX, 280, t, u0 + 0.3, { size: 74, color: YEL });
    const bx = 300, by = 1000, len = 520, deg = 70;
    angleFig(ctx, t, { bx, by, len, deg, t0: u0 + 1.2 });
    if (t >= u0 + 2.8) arc(ctx, bx, by, 150, 0, deg, { color: CHALK, fill: CHALK, k: pr(t, u0 + 2.8, 0.5) });
    if (t >= u0 + 4.4) {
      const k = ease.inOutQuad(pr(t, u0 + 4.4, 0.7));
      ctx.save(); ctx.strokeStyle = YEL; ctx.lineWidth = 6; ctx.lineCap = 'round';
      const [lx, ly] = ray(bx, by, 215, 46);
      ctx.beginPath(); ctx.arc(lx, ly, 34, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke(); ctx.restore();
    }
    mathRow(ctx, [{ txt: '∢A' }, { txt: 'B', color: YEL }, { txt: 'C' }], CX, 1220, t, u0 + 2.8, { size: 120, gap: 2, per: 0.45 });
    write(ctx, 'האות שבאמצע היא הקודקוד', CX, 1360, t, u0 + 4.6, { size: 62, color: YEL });
    write(ctx, 'אפשר גם: ∢CBA', CX, 1480, t, u0 + 6.4, { size: 58 });
    write(ctx, 'B נשארת באמצע', CX, 1570, t, u0 + 7.6, { size: 58, color: YEL });
  }
  // title scene
  function title(ctx, t, name) {
    write(ctx, name, CX, 800, t, 0.5, { size: 140, color: CHALK, d: 1.4 });
    stroke(ctx, [[CX + 320, 850], [CX - 320, 850]], { color: BIS, lw: 9, k: ease.inOutQuad(pr(t, 2.0, 0.6)) });
    write(ctx, 'לקראת המבחן בכיתה ז׳', CX, 1000, t, 2.7, { size: 66, color: YEL });
  }
  // end card
  function endCard(ctx, t, t0, lines) {
    write(ctx, 'גילינו:', CX, 640, t, t0 + 0.2, { size: 72, color: YEL });
    lines.forEach((l, i) => write(ctx, l.text, CX, 790 + i * 120, t, t0 + 1.0 + i * 1.3, { size: l.size || 66, color: l.color || CHALK, dir: l.dir || 'rtl' }));
    write(ctx, 'ערכה: רוני מודן', CX, 1480, t, t0 + 1.2 + lines.length * 1.3, { size: 46, color: DIM });
  }
  // a check ✓ or a cross ✗ drawn in chalk
  function mark(ctx, ok, x, y, t, t0) {
    const k = ease.inOutQuad(pr(t, t0, 0.5));
    if (ok) stroke(ctx, [[x - 30, y], [x - 8, y + 26], [x + 34, y - 30]], { color: '#8FE39A', lw: 10, k });
    else { stroke(ctx, [[x - 28, y - 28], [x + 28, y + 28]], { color: BIS, lw: 10, k: k * 2 }); stroke(ctx, [[x + 28, y - 28], [x - 28, y + 28]], { color: BIS, lw: 10, k: k * 2 - 1 }); }
  }
  // smooth keyframes: [[t, value], ...]
  function keys(t, kf) {
    if (t <= kf[0][0]) return kf[0][1];
    for (let i = 1; i < kf.length; i++) if (t < kf[i][0]) { const [t0, a] = kf[i - 1], [t1, b] = kf[i]; return lerp(a, b, ease.inOutQuad((t - t0) / (t1 - t0))); }
    return kf[kf.length - 1][1];
  }

  globalThis.Kit = { W, H, CX, CHALK, YEL, BIS, HALF, DIM, PAPER, PAPER_BACK, INK, D2R, font, pr, wdur, write, mathRow, stroke, ray, arc, label, tick, angleFig, scene, chip, thinkRing, swap, warnSign, box, qHeader, notation, title, endCard, mark, keys };
})();
