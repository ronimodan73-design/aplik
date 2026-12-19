// THE FILM — חוצה זווית. לוח גיר, כתב יד, בלי קול. כל פריים = פונקציה של t בלבד.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { ev } = S;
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


  // ---------- NEW: how we write an angle (comes first, right after the title) ----------
  const NOTE = [SC.title[1], SC.title[1] + S.SHIFT];
  function sNotation(ctx, t) {
    const u0 = NOTE[0];
    write(ctx, 'קודם: איך כותבים זווית?', CX, 280, t, u0 + 0.3, { size: 74, color: YEL });
    const bx = 300, by = 1000, len = 520, deg = 70;
    angleFig(ctx, t, { bx, by, len, deg, t0: u0 + 1.2 });
    // the whole angle lights up when its name is written
    if (t >= u0 + 2.8 && t < u0 + 8.0) {
      const a = Math.min(pr(t, u0 + 2.8, 0.5), 1 - pr(t, u0 + 7.6, 0.4));
      ctx.save(); ctx.globalAlpha *= a; arc(ctx, bx, by, 150, 0, deg, { color: CHALK, fill: CHALK }); ctx.restore();
    }
    // the vertex B circled in yellow
    if (t >= u0 + 4.4) {
      const k = ease.inOutQuad(pr(t, u0 + 4.4, 0.7));
      ctx.save(); ctx.strokeStyle = YEL; ctx.lineWidth = 6; ctx.lineCap = 'round';
      const [lx, ly] = ray(bx, by, 215, 46);
      ctx.beginPath(); ctx.arc(lx, ly, 34, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke(); ctx.restore();
    }
    const nameA = 1 - pr(t, u0 + 7.6, 0.4);
    ctx.save(); ctx.globalAlpha *= nameA;
    mathRow(ctx, [{ txt: '∢A' }, { txt: 'B', color: YEL }, { txt: 'C' }], CX, 1220, t, u0 + 2.8, { size: 120, gap: 2, per: 0.45 });
    write(ctx, 'האות שבאמצע היא הקודקוד', CX, 1360, t, u0 + 4.6, { size: 62, color: YEL });
    ctx.restore();
    // with the bisector: two new angles, each with B in the middle
    if (t >= u0 + 8.0) {
      stroke(ctx, [[bx, by], ray(bx, by, deg / 2, len * 1.02)], { color: BIS, lw: 8, k: ease.inOutQuad(pr(t, u0 + 8.0, 0.8)) });
      label(ctx, 'D', ...ray(bx, by, deg / 2, len * 1.02 + 34), { color: BIS, alpha: pr(t, u0 + 8.7, 0.4) });
      const k1 = pr(t, u0 + 9.2, 0.5), k2 = pr(t, u0 + 10.6, 0.5);
      arc(ctx, bx, by, 160, deg / 2, deg, { color: HALF, k: k1, fill: HALF });
      arc(ctx, bx, by, 130, 0, deg / 2, { color: YEL, k: k2, fill: YEL });
      mathRow(ctx, [{ txt: '∢ABD', color: HALF }], CX + 220, 1230, t, u0 + 9.2, { size: 96 });
      mathRow(ctx, [{ txt: '∢DBC', color: YEL }], CX - 220, 1230, t, u0 + 10.6, { size: 96 });
      write(ctx, 'גם כאן B באמצע', CX, 1380, t, u0 + 11.8, { size: 62 });
    }
  }

  // ================= SCENES =================
  function sTitle(ctx, t) {
    write(ctx, 'חוצה זווית', CX, 800, t, 0.5, { size: 150, color: CHALK, d: 1.4 });
    stroke(ctx, [[CX + 300, 850], [CX - 300, 850]], { color: BIS, lw: 9, k: ease.inOutQuad(pr(t, 2.0, 0.6)) });
    write(ctx, 'לקראת המבחן בכיתה ז׳', CX, 1000, t, 2.7, { size: 66, color: YEL });
  }

  // --- the paper fold ---
  const FB = { bx: 300, by: 1150, len: 560, deg: 80 };
  const PAPER_PTS = [[190, 500], [960, 500], [960, 1260], [190, 1260]];
  function sFold(ctx, t) {
    const { bx, by, len, deg } = FB, th = (deg / 2) * D2R;
    const paperIn = pr(t, 6.3, 0.6);
    const paperOut = pr(t, ev.crease + 1.4, 0.9); // the paper fades, the drawing stays on the board
    // local frame: x along the bisector, y>0 = the BC side
    const toL = ([x, y]) => { const dx = x - bx, dy = y - by; return [dx * Math.cos(th) - dy * Math.sin(th), dx * Math.sin(th) + dy * Math.cos(th)]; };
    const paperL = PAPER_PTS.map(toL);
    const armBC = [[0, 0], [len * Math.cos(th), len * Math.sin(th)]];
    const armBA = [[0, 0], [len * Math.cos(th), -len * Math.sin(th)]];
    // fold angle φ: 0 → π (folded) → 0
    let phi = 0;
    if (t >= ev.foldStart && t < ev.unfoldStart) phi = Math.PI * ease.inOutQuad(pr(t, ev.foldStart, ev.foldEnd - ev.foldStart));
    else if (t >= ev.unfoldStart) phi = Math.PI * (1 - ease.inOutQuad(pr(t, ev.unfoldStart, ev.unfoldEnd - ev.unfoldStart)));
    const c = Math.cos(phi);
    const armK1 = ease.inOutQuad(pr(t, 7.2, 0.9)), armK2 = ease.inOutQuad(pr(t, 7.6, 0.9));
    const inkA = 1 - paperOut;

    ctx.save();
    ctx.translate(bx, by); ctx.rotate(-th);
    const half = (sign, back) => {
      ctx.save();
      ctx.beginPath(); ctx.rect(-2000, sign > 0 ? 0 : -2000, 4000, 2000); ctx.clip();
      ctx.globalAlpha *= paperIn * (1 - paperOut);
      ctx.fillStyle = back ? PAPER_BACK : PAPER;
      ctx.beginPath(); paperL.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fill();
      ctx.restore();
    };
    half(-1, false);
    // ink arm BA (on the paper, dark) and its chalk twin (fades in as the paper fades out)
    stroke(ctx, armBA, { color: INK, lw: 8, k: armK2 });
    ctx.save(); ctx.globalAlpha *= paperOut; stroke(ctx, armBA, { color: CHALK, lw: 7, k: armK2 }); ctx.restore();
    // the moving half
    ctx.save();
    ctx.scale(1, c === 0 ? 0.0001 : c);
    if (Math.abs(c) > 0.02) {
      half(1, c < 0);
      stroke(ctx, armBC, { color: c < 0 ? 'rgba(43,58,49,0.85)' : INK, lw: 8, k: armK1 });
      ctx.save(); ctx.globalAlpha *= paperOut; stroke(ctx, armBC, { color: CHALK, lw: 7, k: armK1 }); ctx.restore();
    }
    ctx.restore();
    // crease (fold line), drawn once the paper is open again
    if (t >= ev.crease) {
      const k = ease.inOutQuad(pr(t, ev.crease, 0.8));
      stroke(ctx, [[0, 0], [lerp(0, len * 1.08, k), 0]], { color: BIS, lw: 9 });
    }
    ctx.restore();

    // labels (ink on the paper → chalk)
    const la = pr(t, 8.4, 0.4);
    const lab = (s, x, y, col) => { label(ctx, s, x, y, { color: INK, alpha: la * inkA }); label(ctx, s, x, y, { color: col || CHALK, alpha: la * paperOut }); };
    if (phi < 0.05) lab('C', ...ray(bx, by, -6, len + 30));
    lab('A', ...ray(bx, by, deg + 6, len + 30));
    lab('B', ...ray(bx, by, 220, 46));
    if (t >= ev.crease + 0.6) { const a = pr(t, ev.crease + 0.6, 0.4); label(ctx, 'D', ...ray(bx, by, deg / 2, len * 1.08 + 36), { color: BIS, alpha: a }); }
    // the whole angle: 80°
    if (t >= 9.0 && t < ev.foldStart) {
      const k = pr(t, 9.0, 0.6), a = 1 - pr(t, ev.foldStart - 0.4, 0.4);
      ctx.save(); ctx.globalAlpha *= a;
      arc(ctx, bx, by, 130, 0, deg, { color: INK, lw: 6, k });
      label(ctx, '80°', ...ray(bx, by, deg / 2, 196), { color: '#B4441F', alpha: pr(t, 9.4, 0.4), size: 58 });
      ctx.restore();
    }

    // words
    const top = (str, a, b, opts = {}) => { if (t >= a && t < b) { ctx.save(); ctx.globalAlpha *= 1 - pr(t, b - 0.35, 0.35); write(ctx, str, CX, opts.y || 300, t, a, { size: opts.size || 70, color: opts.color || CHALK }); ctx.restore(); } };
    top('ניקח זווית על דף', 5.6, 10.0);
    top('נקפל את הדף', 10.0, 15.2);
    top('כך שזרוע תעלה על זרוע', 10.6, 15.2, { y: 400 });
    if (t >= ev.foldEnd && t < ev.unfoldStart + 0.3) {
      ctx.save(); ctx.globalAlpha *= 1 - pr(t, ev.unfoldStart, 0.3);
      write(ctx, 'הזרועות עולות זו על זו בדיוק!', CX, 1440, t, ev.foldEnd + 0.1, { size: 70, color: YEL });
      ctx.restore();
    }
    top('פותחים את הדף', ev.unfoldStart, 21.5);
    const endA = 1 - pr(t, SC.fold[1] - 0.5, 0.5);
    write(ctx, 'קו הקיפול הוא', CX, 1420, t, ev.crease + 0.9, { size: 68, alpha: endA });
    write(ctx, 'חוצה הזווית', CX, 1540, t, ev.crease + 1.8, { size: 96, color: BIS, alpha: endA });
  }

  function sRule(ctx, t) {
    const { bx, by, len, deg } = FB;
    // the same drawing, now on the board in chalk
    stroke(ctx, [[bx, by], ray(bx, by, 0, len)]);
    stroke(ctx, [[bx, by], ray(bx, by, deg, len)]);
    stroke(ctx, [[bx, by], ray(bx, by, deg / 2, len * 1.08)], { color: BIS, lw: 9 });
    label(ctx, 'C', ...ray(bx, by, -6, len + 30));
    label(ctx, 'A', ...ray(bx, by, deg + 6, len + 30));
    label(ctx, 'B', ...ray(bx, by, 220, 46));
    label(ctx, 'D', ...ray(bx, by, deg / 2, len * 1.08 + 36), { color: BIS });
    const t0 = SC.rule[0] + 0.3;
    const k = pr(t, t0, 0.7);
    arc(ctx, bx, by, 170, deg / 2, deg, { color: HALF, k, fill: HALF });
    arc(ctx, bx, by, 150, 0, deg / 2, { color: HALF, k, fill: HALF });
    if (k >= 1) { tick(ctx, bx, by, 170, deg * 0.75, HALF); tick(ctx, bx, by, 150, deg * 0.25, HALF); }
    label(ctx, '40°', ...ray(bx, by, deg * 0.75, 240), { color: YEL, alpha: pr(t, t0 + 0.8, 0.4), size: 58 });
    label(ctx, '40°', ...ray(bx, by, deg * 0.25, 222), { color: YEL, alpha: pr(t, t0 + 1.1, 0.4), size: 58 });
    write(ctx, 'חוצה זווית מחלק אותה', CX, 290, t, t0 + 1.5, { size: 70 });
    write(ctx, 'ל־2 זוויות שוות', CX, 395, t, t0 + 2.6, { size: 70, color: HALF });
    mathRow(ctx, [{ frac: ['80°', '2'] }, { txt: '=' }, { txt: '40°', color: YEL }], CX, 1460, t, t0 + 4.0);
    write(ctx, 'יש 2 חלקים שווים, לכן מחלקים ב־2', CX, 1660, t, t0 + 5.8, { size: 54, color: CHALK });
  }

  function exampleFrame(ctx, t, t0, title) {
    write(ctx, title, CX, 250, t, t0 + 0.2, { size: 74, color: YEL });
  }

  function sEx1(ctx, t) {
    const t0 = SC.ex1[0];
    exampleFrame(ctx, t, t0, 'דוגמה 1: מוצאים חצי');
    const ans = t0 + 7.2;
    angleFig(ctx, t, {
      bx: 300, by: 900, len: 470, deg: 70, t0: t0 + 1.0,
      bis: { t0: t0 + 2.2 },
      whole: { t0: t0 + 3.0, r: 185, text: () => '70°', tcolor: () => CHALK },
      halves: { t0: t0 + 5.0, r: 110, lr: 146, texts: [swap(ans + 1.0, '?', '35°'), null], size: 46 },
    });
    write(ctx, 'נתון: BD חוצה את ∢ABC', CX, 1090, t, t0 + 3.4, { size: 60 });
    write(ctx, '∢ABC = 70°', CX, 1175, t, t0 + 4.4, { size: 60, dir: 'ltr' });
    write(ctx, 'מצאו: ∢ABD', CX, 1260, t, t0 + 5.2, { size: 60, color: YEL });
    mathRow(ctx, [{ txt: '∢ABD =' }, { frac: ['70°', '2'] }, { txt: '=' }, { txt: '35°', color: YEL }], CX, 1440, t, ans, { size: 66 });
    write(ctx, 'למה מחלקים ב־2?', CX, 1610, t, ans + 2.4, { size: 58, color: BIS });
    write(ctx, 'כי החוצה מחלק ל־2 חלקים שווים', CX, 1700, t, ans + 3.4, { size: 54 });
  }

  function sEx2(ctx, t) {
    const t0 = SC.ex2[0];
    exampleFrame(ctx, t, t0, 'דוגמה 2: מוצאים את כל הזווית');
    const ans = t0 + 7.2;
    angleFig(ctx, t, {
      bx: 300, by: 900, len: 470, deg: 50, t0: t0 + 1.0,
      bis: { t0: t0 + 2.2 },
      halves: { t0: t0 + 3.0, r: 150, lr: 205, texts: [() => '25°', null], colors: [() => CHALK, () => YEL], size: 46 },
      whole: { t0: t0 + 5.0, r: 260, text: swap(ans + 1.6, '?', '50°') },
    });
    write(ctx, 'נתון: BD חוצה את ∢ABC', CX, 1090, t, t0 + 3.4, { size: 60 });
    write(ctx, '∢ABD = 25°', CX, 1175, t, t0 + 4.4, { size: 60, dir: 'ltr' });
    write(ctx, 'מצאו: ∢ABC', CX, 1260, t, t0 + 5.2, { size: 60, color: YEL });
    mathRow(ctx, [{ txt: '∢ABC =' }, { txt: '2 × 25°' }, { txt: '=' }, { txt: '50°', color: YEL }], CX, 1420, t, ans, { size: 66 });
    write(ctx, 'למה כפול 2?', CX, 1600, t, ans + 2.4, { size: 58, color: BIS });
    write(ctx, 'כי הזווית כולה היא 2 חצאים', CX, 1690, t, ans + 3.4, { size: 54 });
  }

  function warnSign(ctx, cx, cy, t, t0) {
    const k = ease.inOutQuad(pr(t, t0, 0.8));
    const r = 70;
    const P = [[cx, cy - r], [cx + r * 0.95, cy + r * 0.7], [cx - r * 0.95, cy + r * 0.7], [cx, cy - r]];
    stroke(ctx, P, { color: BIS, lw: 9, k });
    if (k >= 1) { stroke(ctx, [[cx, cy - 22], [cx, cy + 18]], { color: BIS, lw: 10 }); stroke(ctx, [[cx, cy + 42], [cx, cy + 43]], { color: BIS, lw: 13 }); }
  }
  function box(ctx, t, t0, y, l1, l2, c2) {
    const a = pr(t, t0, 0.4); if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.strokeStyle = DIM; ctx.lineWidth = 5; ctx.setLineDash([2, 14]); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.roundRect(110, y - 95, W - 220, 230, 30); ctx.stroke(); ctx.restore();
    write(ctx, l1, CX, y, t, t0 + 0.2, { size: 58 });
    write(ctx, l2, CX, y + 95, t, t0 + 1.3, { size: 70, color: c2 });
  }
  function sTrap(ctx, t) {
    const t0 = SC.trap[0];
    warnSign(ctx, CX, 330, t, t0 + 0.2);
    write(ctx, 'מוקש במבחן!', CX, 540, t, t0 + 0.9, { size: 90, color: BIS });
    write(ctx, 'קודם קוראים: מה שואלים?', CX, 680, t, t0 + 2.0, { size: 62 });
    box(ctx, t, t0 + 3.0, 900, 'שואלים על חצי (∢ABD)?', 'מחלקים ב־2', HALF);
    box(ctx, t, t0 + 5.0, 1220, 'שואלים על כל הזווית (∢ABC)?', 'כופלים ב־2', YEL);
  }

  function qHeader(ctx, t, t0, level) {
    write(ctx, 'בחנו את עצמכם', CX, 220, t, t0 + 0.2, { size: 70 });
    chip(ctx, level, CX, 330, t, t0 + 0.9);
  }

  function sQ1(ctx, t) {
    const t0 = SC.q1[0], ans = ev.ans1;
    qHeader(ctx, t, t0, 'שאלה 1 · קלה');
    angleFig(ctx, t, {
      bx: 560, by: 850, len: 400, deg: 120, t0: t0 + 1.2,
      bis: { t0: t0 + 2.2 },
      whole: { t0: t0 + 2.6, r: 90, at: 98, until: ans + 0.4, text: () => '120°', tcolor: () => CHALK },
      halves: { t0: ans + 0.4, r: 175, lr: 232, texts: [() => '60°', () => '60°'], size: 48 },
    });
    write(ctx, 'BD חוצה את ∢ABC', CX, 1010, t, t0 + 2.8, { size: 60 });
    write(ctx, '∢ABC = 120°', CX, 1095, t, t0 + 3.6, { size: 60, dir: 'ltr' });
    write(ctx, 'מה גודל ∢ABD?', CX, 1180, t, t0 + 4.2, { size: 62, color: YEL });
    thinkRing(ctx, t, ev.think1, ans, CX, 1380);
    mathRow(ctx, [{ txt: '∢ABD =' }, { frac: ['120°', '2'] }, { txt: '=' }, { txt: '60°', color: YEL }], CX, 1420, t, ans + 0.4, { size: 66 });
    write(ctx, 'חצי? מחלקים ב־2', CX, 1620, t, ans + 2.6, { size: 54, color: HALF });
  }

  function sQ2(ctx, t) {
    const t0 = SC.q2[0], ans = ev.ans2;
    qHeader(ctx, t, t0, 'שאלה 2 · בינונית');
    angleFig(ctx, t, {
      bx: 330, by: 900, len: 450, deg: 90, t0: t0 + 1.2,
      bis: { t0: t0 + 2.2 },
      halves: { t0: t0 + 2.6, r: 120, lr: 178, texts: [null, () => '45°'], colors: [() => YEL, () => CHALK], size: 48 },
      whole: { t0: t0 + 3.2, r: 250, text: swap(ans + 1.6, '?', '90°') },
    });
    if (t >= ans + 1.6) { const sq = 44, bx2 = 330, by2 = 900; ctx.save(); ctx.globalAlpha *= pr(t, ans + 1.6, 0.5); stroke(ctx, [[bx2 + sq, by2], [bx2 + sq, by2 - sq], [bx2, by2 - sq]], { color: YEL, lw: 5 }); ctx.restore(); }
    write(ctx, 'BD חוצה את ∢ABC', CX, 1040, t, t0 + 2.8, { size: 60 });
    write(ctx, '∢DBC = 45°', CX, 1125, t, t0 + 3.6, { size: 60, dir: 'ltr' });
    write(ctx, 'מה גודל ∢ABC?', CX, 1210, t, t0 + 4.2, { size: 62, color: YEL });
    thinkRing(ctx, t, ev.think2, ans, CX, 1400);
    mathRow(ctx, [{ txt: '∢ABC =' }, { txt: '2 × 45°' }, { txt: '=' }, { txt: '90°', color: YEL }], CX, 1420, t, ans + 0.4, { size: 66 });
    write(ctx, 'כל הזווית? כופלים ב־2', CX, 1610, t, ans + 2.6, { size: 54, color: YEL });
  }

  function sQ3(ctx, t) {
    const t0 = SC.q3[0], ans = ev.ans3;
    qHeader(ctx, t, t0, 'שאלה 3 · קשה');
    const bx = CX, by = 850, len = 380;
    const gk = (d) => ease.inOutQuad(pr(t, t0 + 1.2 + d, 0.8));
    stroke(ctx, [[bx, by], ray(bx, by, 0, len + 40)], { k: gk(0) }); // BE
    stroke(ctx, [[bx, by], ray(bx, by, 180, len + 40)], { k: gk(0) }); // BA
    stroke(ctx, [[bx, by], ray(bx, by, 80, len)], { k: gk(0.4) }); // BC
    const la = pr(t, t0 + 2.2, 0.4);
    label(ctx, 'E', ...ray(bx, by, 0, len + 80), { alpha: la });
    label(ctx, 'A', ...ray(bx, by, 180, len + 80), { alpha: la });
    label(ctx, 'C', ...ray(bx, by, 84, len + 36), { alpha: la });
    label(ctx, 'B', bx, by + 50, { alpha: la });
    // given: ∢ABC = 100°
    if (t < ans + 0.2) {
      const a = 1 - pr(t, ans, 0.2);
      ctx.save(); ctx.globalAlpha *= a;
      arc(ctx, bx, by, 90, 80, 180, { k: pr(t, t0 + 2.4, 0.6) });
      label(ctx, '100°', ...ray(bx, by, 130, 150), { alpha: pr(t, t0 + 2.8, 0.4), size: 50 });
      ctx.restore();
    }
    // the two bisectors
    const bk = (d) => ease.inOutQuad(pr(t, t0 + 3.4 + d, 0.8));
    stroke(ctx, [[bx, by], ray(bx, by, 130, len)], { color: BIS, lw: 8, k: bk(0) });
    stroke(ctx, [[bx, by], ray(bx, by, 40, len)], { color: BIS, lw: 8, k: bk(0.5) });
    label(ctx, 'D', ...ray(bx, by, 130, len + 36), { color: BIS, alpha: pr(t, t0 + 4.2, 0.4) });
    label(ctx, 'F', ...ray(bx, by, 40, len + 36), { color: BIS, alpha: pr(t, t0 + 4.7, 0.4) });
    // answer marks on the drawing
    if (t >= ans) {
      const k = pr(t, ans, 0.6);
      arc(ctx, bx, by, 150, 80, 130, { color: HALF, k, fill: HALF });
      arc(ctx, bx, by, 132, 40, 80, { color: YEL, k, fill: YEL });
      label(ctx, '50°', ...ray(bx, by, 105, 215), { color: HALF, alpha: pr(t, ans + 0.5, 0.4), size: 54, bg: true });
      label(ctx, '40°', ...ray(bx, by, 58, 200), { color: YEL, alpha: pr(t, ans + 1.2, 0.4), size: 54, bg: true });
      // right-angle square between BD and BF
      const ra = pr(t, ans + 4.6, 0.5);
      if (ra > 0) {
        const s = 70, p1 = ray(bx, by, 40, s), p3 = ray(bx, by, 130, s);
        const p2 = [p1[0] + p3[0] - bx, p1[1] + p3[1] - by];
        ctx.save(); ctx.globalAlpha *= ra; stroke(ctx, [p1, p2, p3], { color: CHALK, lw: 5 }); ctx.restore();
      }
    }
    const gA = 1 - 0.55 * pr(t, ans, 0.5); // the givens dim once the solution starts
    write(ctx, '∢ABC ו־∢CBE צמודות', CX, 1010, t, t0 + 2.6, { size: 56, alpha: gA });
    write(ctx, '∢ABC = 100°', CX, 1085, t, t0 + 3.2, { size: 56, dir: 'ltr', alpha: gA });
    write(ctx, 'BD חוצה את ∢ABC', CX, 1155, t, t0 + 3.8, { size: 54, alpha: gA });
    write(ctx, 'BF חוצה את ∢CBE', CX, 1225, t, t0 + 4.4, { size: 54, alpha: gA });
    write(ctx, 'מה גודל ∢DBF?', CX, 1315, t, t0 + 5.0, { size: 62, color: YEL });
    thinkRing(ctx, t, ev.think3, ans, CX, 1480);
    write(ctx, '∢CBE = 180° − 100° = 80°', CX, 1440, t, ans + 0.3, { size: 54, dir: 'ltr' });
    mathRow(ctx, [{ txt: '∢DBC =', color: HALF }, { frac: ['100°', '2'], color: HALF }, { txt: '= 50°', color: HALF }], CX, 1525, t, ans + 1.6, { size: 50, per: 0.35 });
    mathRow(ctx, [{ txt: '∢CBF =', color: YEL }, { frac: ['80°', '2'], color: YEL }, { txt: '= 40°', color: YEL }], CX, 1625, t, ans + 2.9, { size: 50, per: 0.35 });
    mathRow(ctx, [{ txt: '∢DBF = 50° + 40° =' }, { txt: '90°', color: YEL }], CX, 1730, t, ans + 4.2, { size: 60 });
  }

  function sEnd(ctx, t) {
    const t0 = SC.end[0];
    write(ctx, 'גילינו:', CX, 640, t, t0 + 0.2, { size: 72, color: YEL });
    write(ctx, 'חוצי שתי זוויות צמודות', CX, 800, t, t0 + 1.0, { size: 66 });
    write(ctx, 'יוצרים תמיד זווית של 90°', CX, 920, t, t0 + 2.4, { size: 74, color: BIS });
    write(ctx, 'כי יחד הן 180°,', CX, 1060, t, t0 + 3.8, { size: 56, color: CHALK });
    write(ctx, 'וחצי מזה הוא 90°', CX, 1140, t, t0 + 4.8, { size: 56, color: YEL });
    write(ctx, 'ערכה: רוני מודן', CX, 1480, t, t0 + 6.0, { size: 46, color: DIM });
  }

  Studio.film({
    draw(ctx, t) {
      G.bg(ctx);
      scene(ctx, t, SC.title, (tt) => sTitle(ctx, tt));
      scene(ctx, t, NOTE, (tt) => sNotation(ctx, tt));
      const t2 = t - S.SHIFT; // everything after the naming scene keeps its own clock
      scene(ctx, t2, SC.fold, (tt) => sFold(ctx, tt), { fadeOut: false, fadeIn: false });
      scene(ctx, t2, SC.rule, (tt) => sRule(ctx, tt), { fadeIn: false });
      scene(ctx, t2, SC.ex1, (tt) => sEx1(ctx, tt));
      scene(ctx, t2, SC.ex2, (tt) => sEx2(ctx, tt));
      scene(ctx, t2, SC.trap, (tt) => sTrap(ctx, tt));
      scene(ctx, t2, SC.q1, (tt) => sQ1(ctx, tt));
      scene(ctx, t2, SC.q2, (tt) => sQ2(ctx, tt));
      scene(ctx, t2, SC.q3, (tt) => sQ3(ctx, tt));
      scene(ctx, t2, SC.end, (tt) => sEnd(ctx, tt));
    },
    post: { chalk: 0.5, grain: 0, vignette: 0.3, paper: 0 },
    fadeOut: 1.2,
  });
})();
