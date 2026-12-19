// סכום הזוויות במשולש — כיתה ז׳. לוח גיר, בלי קול. בנוי על kit.js של המפעל.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio, K = globalThis.Kit;
  const { ev } = S, SC = S.S;
  const { ease, lerp } = U;
  const { CX, CHALK, YEL, BIS, HALF, DIM, D2R, pr, write, mathRow, stroke, ray, arc, label, scene, thinkRing, swap, warnSign, qHeader, notation, title, endCard, mark, keys } = K;
  const COLS = { A: YEL, B: HALF, C: BIS };

  const dirDeg = (P, Q) => Math.atan2(-(Q[1] - P[1]), Q[0] - P[0]) / D2R;
  // the angle at V between rays V→P and V→Q, as [from, to] with 0 < to − from < 180
  function span(V, P, Q) {
    let a = dirDeg(V, P), b = dirDeg(V, Q);
    let d = ((b - a) % 360 + 360) % 360;
    if (d > 180) { [a, b] = [b, a]; d = 360 - d; }
    return [a, a + d];
  }
  // triangle from a base A—B and the base angles
  function makeTri(xa, xb, y, al, be) {
    const base = xb - xa, tt = (base * Math.sin(be * D2R)) / Math.sin((al + be) * D2R);
    return { A: [xa, y], B: [xb, y], C: [xa + tt * Math.cos(al * D2R), y - tt * Math.sin(al * D2R)] };
  }
  // o: {tri, t0, show: {A: t, B: t, C: t}, txt: {A: fn, ...}, r}
  function triFig(ctx, t, o) {
    const { A, B, C } = o.tri, t0 = o.t0;
    stroke(ctx, [A, B, C, A], { k: ease.inOutQuad(pr(t, t0, 1.4)) });
    const la = pr(t, t0 + 1.3, 0.4);
    const out = (V, P, Q, d) => { const [a, b] = span(V, P, Q); return ray(V[0], V[1], (a + b) / 2 + 180, d); };
    label(ctx, 'A', ...out(A, B, C, 44), { alpha: la });
    label(ctx, 'B', ...out(B, C, A, 44), { alpha: la });
    label(ctx, 'C', ...out(C, A, B, 44), { alpha: la });
    const corners = { A: [A, B, C], B: [B, C, A], C: [C, A, B] };
    for (const n of ['A', 'B', 'C']) {
      const st = o.show && o.show[n];
      if (st == null || t < st) continue;
      const [V, P, Q] = corners[n], [a, b] = span(V, P, Q), r = o.r || 70;
      arc(ctx, V[0], V[1], r, a, b, { color: COLS[n], fill: COLS[n], k: pr(t, st, 0.6) });
      const txt = o.txt && o.txt[n] ? o.txt[n](t) : null;
      if (txt) label(ctx, txt, ...ray(V[0], V[1], (a + b) / 2, r + 58), { color: COLS[n], alpha: pr(t, st + 0.4, 0.4), bg: true, size: 46 });
    }
  }
  // a filled wedge (a torn corner) at P, from angle a to b
  function wedge(ctx, P, a, b, r, col, txt) {
    ctx.save();
    ctx.globalAlpha *= 0.85; ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(P[0], P[1]); ctx.arc(P[0], P[1], r, -a * D2R, -b * D2R, true); ctx.closePath(); ctx.fill();
    ctx.globalAlpha /= 0.85;
    ctx.strokeStyle = CHALK; ctx.lineWidth = 4; ctx.stroke();
    ctx.restore();
    if (txt) label(ctx, txt, ...ray(P[0], P[1], (a + b) / 2, r * 0.62), { color: '#1E2E26', size: 42 });
  }

  // ---------- the idea: tear the three corners and lay them on a straight line ----------
  function sIdea(ctx, t) {
    const t0 = SC.idea[0];
    const T3 = makeTri(190, 890, 980, 50, 60);
    write(ctx, 'בכל משולש יש 3 זוויות', CX, 270, t, t0 + 0.3, { size: 70 });
    triFig(ctx, t, { tri: T3, t0: t0 + 0.8 });
    write(ctx, 'נקרע את 3 הפינות…', CX, 380, t, t0 + 4.0, { size: 62, color: YEL, alpha: 1 - pr(t, t0 + 10.0, 0.4) });
    if (t >= t0 + 10.4 && t < t0 + 14.0) { write(ctx, 'מה יוצרות 3 הפינות יחד?', CX, 380, t, t0 + 10.4, { size: 62, color: YEL }); thinkRing(ctx, t, t0 + 10.4, t0 + 13.4, CX, 1600); }
    const P = [CX, 1380], r = 150;
    const starts = { A: [T3.A, span(T3.A, T3.B, T3.C)], B: [T3.B, span(T3.B, T3.C, T3.A)], C: [T3.C, span(T3.C, T3.A, T3.B)] };
    const target = { A: 0, B: 50, C: 110 };
    const sizes = { A: 50, B: 60, C: 70 };
    const order = ['A', 'B', 'C'];
    // the straight line under the wedges
    stroke(ctx, [[P[0] - 330, P[1]], [P[0] + 330, P[1]]], { k: ease.inOutQuad(pr(t, t0 + 4.6, 0.8)), color: DIM, lw: 5 });
    order.forEach((n, i) => {
      const tm = t0 + 5.6 + i * 1.6;
      if (t < t0 + 3.0) return;
      const [V, [a0]] = starts[n];
      const k = ease.inOutQuad(pr(t, tm, 1.4));
      const pos = [lerp(V[0], P[0], k), lerp(V[1], P[1], k)];
      // rotate the short way from a0 to target
      let d = ((target[n] - a0) % 360 + 540) % 360 - 180;
      const a = a0 + d * k;
      const rr = lerp(70, r, k);
      ctx.save(); ctx.globalAlpha *= pr(t, t0 + 3.0 + i * 0.3, 0.5);
      wedge(ctx, pos, a, a + sizes[n], rr, COLS[n], k > 0.85 ? sizes[n] + '°' : null);
      ctx.restore();
    });
    if (t >= t0 + 14.0) {
      label(ctx, '180°', P[0], P[1] - r - 50, { color: CHALK, alpha: pr(t, t0 + 14.0, 0.5), size: 60 });
    }
    write(ctx, 'יחד הן יוצרות קו ישר!', CX, 1540, t, t0 + 14.6, { size: 66, color: YEL });
    write(ctx, 'סכום הזוויות במשולש = 180°', CX, 1650, t, t0 + 16.2, { size: 66, color: BIS });
    mathRow(ctx, [{ txt: '50°', color: YEL }, { txt: '+' }, { txt: '60°', color: HALF }, { txt: '+' }, { txt: '70°', color: BIS }, { txt: '=' }, { txt: '180°' }], CX, 1770, t, t0 + 18.0, { size: 62, per: 0.4 });
  }

  function sEx1(ctx, t) {
    const t0 = SC.ex1[0], ans = t0 + 6.2;
    write(ctx, 'דוגמה: מוצאים את הזווית השלישית', CX, 250, t, t0 + 0.2, { size: 62, color: YEL });
    triFig(ctx, t, { tri: makeTri(200, 880, 900, 40, 75), t0: t0 + 0.8, show: { A: t0 + 2.2, B: t0 + 2.6, C: t0 + 3.0 }, txt: { A: () => '40°', B: () => '75°', C: swap(ans + 3.0, '?', '65°') } });
    write(ctx, '∢A = 40°, ∢B = 75°', CX, 1030, t, t0 + 3.4, { size: 58, dir: 'ltr' });
    write(ctx, 'מצאו: ∢C', CX, 1115, t, t0 + 4.4, { size: 60, color: YEL });
    write(ctx, 'שלב 1: מחברים את מה שידוע', CX, 1250, t, ans, { size: 54 });
    mathRow(ctx, [{ txt: '40° + 75° = 115°' }], CX, 1335, t, ans + 0.8, { size: 58 });
    write(ctx, 'שלב 2: מה שחסר עד 180°', CX, 1450, t, ans + 2.0, { size: 54 });
    mathRow(ctx, [{ txt: '∢C = 180° − 115° =' }, { txt: '65°', color: BIS }], CX, 1535, t, ans + 2.8, { size: 58 });
    write(ctx, 'כי יחד שלוש הזוויות הן 180°', CX, 1670, t, ans + 4.2, { size: 54, color: BIS });
  }

  function sTrap(ctx, t) {
    const t0 = SC.trap[0];
    warnSign(ctx, CX, 290, t, t0 + 0.2);
    write(ctx, 'מוקש במבחן!', CX, 490, t, t0 + 0.9, { size: 88, color: BIS });
    write(ctx, 'יש משולש עם 2 זוויות ישרות?', CX, 620, t, t0 + 2.0, { size: 60 });
    // two right angles on one base: the sides never meet
    const y = 1050, xa = 320, xb = 760;
    thinkRing(ctx, t, t0 + 2.8, t0 + 5.8, CX, 900);
    const g = ease.inOutQuad(pr(t, t0 + 6.4, 1.0));
    stroke(ctx, [[xa, y], [xb, y]], { k: g });
    stroke(ctx, [[xa, y], [xa, y - 330]], { k: g });
    stroke(ctx, [[xb, y], [xb, y - 330]], { k: g });
    const sq = 40;
    if (g >= 1) {
      stroke(ctx, [[xa + sq, y], [xa + sq, y - sq], [xa, y - sq]], { color: YEL, lw: 5 });
      stroke(ctx, [[xb - sq, y], [xb - sq, y - sq], [xb, y - sq]], { color: YEL, lw: 5 });
      label(ctx, '?', CX, y - 200, { color: BIS, size: 80, alpha: pr(t, t0 + 7.6, 0.4) });
    }
    mathRow(ctx, [{ txt: '90° + 90° = 180°' }], CX, 1200, t, t0 + 8.0, { size: 62 });
    write(ctx, 'נשאר 0° לזווית השלישית', CX, 1330, t, t0 + 9.2, { size: 58 });
    write(ctx, 'הצלעות לא נפגשות!', CX, 1430, t, t0 + 10.4, { size: 62, color: BIS });
    write(ctx, 'אין משולש כזה!', CX, 1560, t, t0 + 11.6, { size: 70, color: BIS });
  }

  function sQ1(ctx, t) {
    const t0 = SC.q1[0], ans = ev.ans1;
    qHeader(ctx, t, t0, 'שאלה 1 · קלה');
    triFig(ctx, t, { tri: makeTri(200, 880, 860, 35, 85), t0: t0 + 1.2, show: { A: t0 + 2.6, B: t0 + 2.9, C: t0 + 3.2 }, txt: { A: () => '35°', B: () => '85°', C: swap(ans + 2.4, '?', '60°') } });
    write(ctx, '∢A = 35°, ∢B = 85°', CX, 1010, t, t0 + 3.4, { size: 58, dir: 'ltr' });
    write(ctx, 'מה גודל ∢C?', CX, 1100, t, t0 + 4.4, { size: 62, color: YEL });
    thinkRing(ctx, t, ev.think1, ans, CX, 1300);
    mathRow(ctx, [{ txt: '35° + 85° = 120°' }], CX, 1290, t, ans + 0.3, { size: 58 });
    mathRow(ctx, [{ txt: '∢C = 180° − 120° =' }, { txt: '60°', color: BIS }], CX, 1400, t, ans + 1.4, { size: 58 });
  }

  function sQ2(ctx, t) {
    const t0 = SC.q2[0], ans = ev.ans2;
    qHeader(ctx, t, t0, 'שאלה 2 · בינונית');
    // right angle at C: build from base A—B with angles 35 and 55
    const T2 = makeTri(180, 900, 860, 35, 55);
    triFig(ctx, t, { tri: T2, t0: t0 + 1.2, show: { A: t0 + 2.6, B: t0 + 3.0 }, txt: { A: () => '35°', B: swap(ans + 2.4, '?', '55°') } });
    if (t >= t0 + 2.9) {
      const C = T2.C, s = 42, uA = [(T2.A[0] - C[0]), (T2.A[1] - C[1])], uB = [(T2.B[0] - C[0]), (T2.B[1] - C[1])];
      const nA = Math.hypot(...uA), nB = Math.hypot(...uB);
      const p1 = [C[0] + uA[0] / nA * s, C[1] + uA[1] / nA * s], p3 = [C[0] + uB[0] / nB * s, C[1] + uB[1] / nB * s];
      const p2 = [p1[0] + p3[0] - C[0], p1[1] + p3[1] - C[1]];
      ctx.save(); ctx.globalAlpha *= pr(t, t0 + 2.9, 0.4); stroke(ctx, [p1, p2, p3], { color: BIS, lw: 5 }); ctx.restore();
    }
    write(ctx, 'משולש ישר זווית: ∢C = 90°', CX, 1010, t, t0 + 3.4, { size: 56 });
    write(ctx, '∢A = 35°', CX, 1095, t, t0 + 4.2, { size: 58, dir: 'ltr' });
    write(ctx, 'מה גודל ∢B?', CX, 1180, t, t0 + 4.8, { size: 62, color: YEL });
    thinkRing(ctx, t, ev.think2, ans, CX, 1380);
    mathRow(ctx, [{ txt: '90° + 35° = 125°' }], CX, 1370, t, ans + 0.3, { size: 58 });
    mathRow(ctx, [{ txt: '∢B = 180° − 125° =' }, { txt: '55°', color: HALF }], CX, 1480, t, ans + 1.4, { size: 58 });
    write(ctx, 'בישר זווית: שתי החדות יחד 90°', CX, 1620, t, ans + 2.2, { size: 52, color: YEL });
  }

  function sQ3(ctx, t) {
    const t0 = SC.q3[0], ans = ev.ans3;
    qHeader(ctx, t, t0, 'שאלה 3 · קשה');
    const T = makeTri(130, 690, 900, 50, 60);
    triFig(ctx, t, { tri: T, t0: t0 + 1.2, show: { A: t0 + 2.6, C: t0 + 3.0, B: ans + 0.9 }, txt: { A: () => '50°', C: () => '70°', B: () => '60°' } });
    // D on the extension of AB beyond B
    const B = T.B, D = [B[0] + 240, B[1]];
    stroke(ctx, [B, D], { k: ease.inOutQuad(pr(t, t0 + 3.4, 0.6)), dash: [4, 14] });
    label(ctx, 'D', D[0] + 34, D[1], { alpha: pr(t, t0 + 3.9, 0.4) });
    if (t >= t0 + 4.2) {
      const [a, b] = span(B, D, T.C);
      arc(ctx, B[0], B[1], 95, a, b, { color: CHALK, fill: CHALK, k: pr(t, t0 + 4.2, 0.6) });
      label(ctx, swap(ans + 3.6, '?', '120°')(t), ...ray(B[0], B[1], (a + b) / 2, 150), { color: CHALK, bg: true, size: 46, alpha: pr(t, t0 + 4.6, 0.4) });
    }
    const gA = 1 - 0.3 * pr(t, ans, 0.5);
    write(ctx, '∢A = 50°, ∢C = 70°', CX, 1030, t, t0 + 4.6, { size: 56, dir: 'ltr', alpha: gA });
    write(ctx, 'D על המשך הצלע AB', CX, 1110, t, t0 + 5.4, { size: 56, alpha: gA });
    write(ctx, 'מה גודל ∢CBD?', CX, 1200, t, t0 + 6.2, { size: 62, color: YEL });
    thinkRing(ctx, t, ev.think3, ans, CX, 1400);
    write(ctx, 'שלב 1: במשולש', CX, 1310, t, ans + 0.3, { size: 52 });
    mathRow(ctx, [{ txt: '∢ABC = 180° − 50° − 70° = 60°', color: HALF }], CX, 1395, t, ans + 0.9, { size: 54 });
    write(ctx, 'שלב 2: זוויות צמודות, יחד 180°', CX, 1500, t, ans + 2.4, { size: 52 });
    mathRow(ctx, [{ txt: '∢CBD = 180° − 60° = 120°' }], CX, 1585, t, ans + 3.0, { size: 54 });
    write(ctx, 'גילוי:', CX + 260, 1710, t, ans + 5.0, { size: 56, color: CHALK });
    mathRow(ctx, [{ txt: '120° =' }, { txt: '50°', color: YEL }, { txt: '+' }, { txt: '70°', color: BIS }], CX - 70, 1710, t, ans + 5.4, { size: 56, gap: 14, per: 0.3 });
  }

  // level 3: how does it behave? ∢A grows, ∢B stays, so ∢C shrinks by the same amount
  function sQ4(ctx, t) {
    const t0 = SC.q4[0], ans = ev.ans4;
    qHeader(ctx, t, t0, 'שאלה 4 · חשיבה');
    const al = keys(t, [[ans + 0.3, 40], [ans + 2.3, 50]]);
    const T = makeTri(240, 800, 900, al, 60);
    const R = Math.round;
    triFig(ctx, t, { tri: T, t0: t0 + 1.2, show: { A: t0 + 2.6, B: t0 + 2.9, C: t0 + 3.2 }, txt: { A: () => R(al) + '°', B: () => '60°', C: () => R(120 - al) + '°' } });
    write(ctx, '∢A גדלה ב־10°', CX, 1010, t, t0 + 3.4, { size: 60, color: YEL });
    write(ctx, '∢B לא משתנה', CX, 1095, t, t0 + 4.2, { size: 60, color: HALF });
    write(ctx, 'מה קורה ל־∢C?', CX, 1180, t, t0 + 5.0, { size: 62, color: BIS });
    thinkRing(ctx, t, ev.think4, ans, CX, 1380);
    write(ctx, '∢C קטנה ב־10°', CX, 1400, t, ans + 2.4, { size: 66, color: BIS });
    write(ctx, 'כי הסכום נשאר 180°', CX, 1510, t, ans + 3.4, { size: 58, color: YEL });
  }

  Studio.film({
    draw(ctx, t) {
      G.bg(ctx);
      scene(ctx, t, SC.title, (tt) => title(ctx, tt, 'סכום זוויות במשולש'));
      scene(ctx, t, SC.notation, (tt) => notation(ctx, tt, SC.notation[0]));
      scene(ctx, t, SC.idea, (tt) => sIdea(ctx, tt));
      scene(ctx, t, SC.ex1, (tt) => sEx1(ctx, tt));
      scene(ctx, t, SC.trap, (tt) => sTrap(ctx, tt));
      scene(ctx, t, SC.q1, (tt) => sQ1(ctx, tt));
      scene(ctx, t, SC.q2, (tt) => sQ2(ctx, tt));
      scene(ctx, t, SC.q3, (tt) => sQ3(ctx, tt));
      scene(ctx, t, SC.q4, (tt) => sQ4(ctx, tt));
      scene(ctx, t, SC.end, (tt) => endCard(ctx, tt, SC.end[0], [
        { text: 'סכום הזוויות במשולש' }, { text: 'תמיד 180°', size: 90, color: BIS }, { text: 'יודעים 2 זוויות? משלימים עד 180°', size: 52, color: YEL },
      ]));
    },
    post: { chalk: 0.5, grain: 0, vignette: 0.3, paper: 0 },
    fadeOut: 1.2,
  });
})();
