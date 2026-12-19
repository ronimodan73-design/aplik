// זוויות צמודות — כיתה ז׳. לוח גיר, בלי קול. בנוי על kit.js של המפעל.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio, K = globalThis.Kit;
  const { ev } = S, SC = S.S;
  const { ease } = U;
  const { CX, CHALK, YEL, BIS, HALF, DIM, pr, write, mathRow, stroke, ray, arc, label, scene, thinkRing, swap, warnSign, qHeader, notation, title, endCard, mark, keys } = K;
  const R = (x) => Math.round(x);

  // a straight line A—B—D with a ray BC at angle c (measured from BD)
  function lineFig(ctx, t, o) {
    const { bx, by, len, c, t0, rl = len * 0.92 } = o;
    stroke(ctx, [[bx - len, by], [bx + len, by]], { k: ease.inOutQuad(pr(t, t0, 0.9)) });
    const la = pr(t, t0 + 0.9, 0.4);
    label(ctx, 'A', bx - len - 40, by, { alpha: la });
    label(ctx, 'D', bx + len + 40, by, { alpha: la });
    label(ctx, 'B', bx, by + 50, { alpha: la });
    if (o.rayT != null && t >= o.rayT) {
      stroke(ctx, [[bx, by], ray(bx, by, c, rl)], { k: ease.inOutQuad(pr(t, o.rayT, 0.7)) });
      label(ctx, 'C', ...ray(bx, by, c, rl + 38), { alpha: pr(t, o.rayT + 0.6, 0.4) });
    }
    if (o.arcT != null && t >= o.arcT) {
      const k = pr(t, o.arcT, 0.6);
      arc(ctx, bx, by, o.r1 || 100, 0, c, { color: YEL, fill: YEL, k });
      arc(ctx, bx, by, o.r2 || 135, c, 180, { color: HALF, fill: HALF, k });
      const na = pr(t, o.arcT + 0.5, 0.4);
      const t1 = o.txt1 ? o.txt1(t) : R(c) + '°', t2 = o.txt2 ? o.txt2(t) : R(180 - c) + '°';
      if (t1) label(ctx, t1, ...ray(bx, by, c / 2, (o.r1 || 100) + 62), { color: YEL, alpha: na, bg: true, size: 52 });
      if (t2) label(ctx, t2, ...ray(bx, by, (c + 180) / 2, (o.r2 || 135) + 62), { color: HALF, alpha: na, bg: true, size: 52 });
    }
  }

  // ---------- the idea: a straight angle split by a ray; the ray turns, the sum stays 180° ----------
  function sIdea(ctx, t) {
    const t0 = SC.idea[0];
    write(ctx, 'זווית שטוחה (קו ישר) היא 180°', CX, 280, t, t0 + 0.3, { size: 66, alpha: 1 - pr(t, t0 + 6.0, 0.4) });
    const bx = 540, by = 1000, len = 400;
    // the straight angle 180° (before the ray)
    if (t < t0 + 6.4) {
      const a = 1 - pr(t, t0 + 6.0, 0.4);
      ctx.save(); ctx.globalAlpha *= a;
      arc(ctx, bx, by, 120, 0, 180, { k: pr(t, t0 + 2.0, 1.0) });
      label(ctx, '180°', bx, by - 175, { color: YEL, alpha: pr(t, t0 + 2.8, 0.4), size: 58 });
      ctx.restore();
    }
    const c = keys(t, [[t0 + 12.5, 60], [t0 + 14.8, 130], [t0 + 17.1, 40], [t0 + 19.0, 75]]);
    lineFig(ctx, t, { bx, by, len, c, t0: t0 + 0.8, rayT: t0 + 6.4, arcT: t0 + 7.2 });
    write(ctx, 'זוויות צמודות:', CX, 260, t, t0 + 7.4, { size: 72, color: YEL });
    write(ctx, 'קודקוד ושוק משותפים (B, BC)', CX, 360, t, t0 + 8.4, { size: 58 });
    write(ctx, 'השוקיים האחרות יוצרות קו ישר', CX, 445, t, t0 + 9.6, { size: 58 });
    // live sum
    if (t >= t0 + 11.0) {
      const a = pr(t, t0 + 11.0, 0.5);
      ctx.save(); ctx.globalAlpha *= a;
      mathRow(ctx, [{ txt: R(180 - c) + '°', color: HALF }, { txt: '+' }, { txt: R(c) + '°', color: YEL }, { txt: '=' }, { txt: '180°', color: BIS }], CX, 1300, t, t0 + 11.0, { size: 80, per: 0.01 });
      ctx.restore();
    }
    write(ctx, 'מסובבים את BC…', CX, 1440, t, t0 + 12.4, { size: 56, color: DIM });
    write(ctx, 'הסכום נשאר תמיד 180°', CX, 1580, t, t0 + 19.4, { size: 76, color: BIS });
  }

  function sEx1(ctx, t) {
    const t0 = SC.ex1[0], ans = t0 + 8.6;
    write(ctx, 'דוגמה: מוצאים את הזווית הצמודה', CX, 250, t, t0 + 0.2, { size: 64, color: YEL });
    lineFig(ctx, t, { bx: 540, by: 720, len: 400, c: 50, t0: t0 + 0.8, rayT: t0 + 1.6, arcT: t0 + 2.4, txt1: swap(ans + 1.2, '?', '50°'), txt2: () => '130°' });
    write(ctx, '∢ABC ו־∢CBD צמודות', CX, 960, t, t0 + 2.8, { size: 60 });
    write(ctx, '∢ABC = 130°', CX, 1045, t, t0 + 3.8, { size: 60, dir: 'ltr', color: HALF });
    thinkRing(ctx, t, t0 + 5.6, ans, CX, 1320);
    write(ctx, 'מצאו: ∢CBD', CX, 1130, t, t0 + 4.6, { size: 60, color: YEL });
    mathRow(ctx, [{ txt: '∢CBD = 180° − 130° =' }, { txt: '50°', color: YEL }], CX, 1300, t, ans + 0.3, { size: 64 });
    write(ctx, 'למה מחסירים מ־180°?', CX, 1470, t, ans + 1.8, { size: 58, color: BIS });
    write(ctx, 'כי יחד הן 180°, ואחת כבר ידועה', CX, 1560, t, ans + 2.8, { size: 54 });
  }

  function sTrap(ctx, t) {
    const t0 = SC.trap[0];
    warnSign(ctx, CX, 300, t, t0 + 0.2);
    write(ctx, 'מוקש במבחן!', CX, 500, t, t0 + 0.9, { size: 88, color: BIS });
    write(ctx, 'לא כל שתי זוויות עם שוק משותפת הן צמודות', CX, 620, t, t0 + 2.0, { size: 54 });
    // left: bent (not adjacent) · right: straight (adjacent)
    const g = (d) => ease.inOutQuad(pr(t, t0 + 3.4 + d, 0.8));
    // bent
    const bx1 = 290, by1 = 1000;
    stroke(ctx, [[bx1, by1], ray(bx1, by1, 0, 200)], { k: g(0) });
    stroke(ctx, [[bx1, by1], ray(bx1, by1, 155, 200)], { k: g(0) });
    stroke(ctx, [[bx1, by1], ray(bx1, by1, 70, 200)], { k: g(0.3) });
    // straight
    const bx2 = 790, by2 = 1000;
    stroke(ctx, [[bx2 - 210, by2], [bx2 + 210, by2]], { k: g(0) });
    stroke(ctx, [[bx2, by2], ray(bx2, by2, 70, 200)], { k: g(0.3) });
    write(ctx, 'אין קו ישר', bx1, 1120, t, t0 + 5.0, { size: 50 });
    mark(ctx, false, bx1, 1230, t, t0 + 5.6);
    write(ctx, 'יש קו ישר', bx2, 1120, t, t0 + 6.4, { size: 50 });
    mark(ctx, true, bx2, 1230, t, t0 + 7.0);
    write(ctx, 'רק כשיש קו ישר: הסכום 180°', CX, 1430, t, t0 + 7.8, { size: 60, color: YEL });
  }

  function sQ1(ctx, t) {
    const t0 = SC.q1[0], ans = ev.ans1;
    qHeader(ctx, t, t0, 'שאלה 1 · קלה');
    lineFig(ctx, t, { bx: 540, by: 800, len: 400, c: 70, t0: t0 + 1.2, rayT: t0 + 1.8, arcT: t0 + 2.6, txt1: swap(ans + 1.2, '?', '70°'), txt2: () => '110°' });
    write(ctx, '∢ABC ו־∢CBD צמודות', CX, 1010, t, t0 + 2.8, { size: 60 });
    write(ctx, '∢ABC = 110°', CX, 1095, t, t0 + 3.6, { size: 60, dir: 'ltr', color: HALF });
    write(ctx, 'מה גודל ∢CBD?', CX, 1180, t, t0 + 4.2, { size: 62, color: YEL });
    thinkRing(ctx, t, ev.think1, ans, CX, 1380);
    mathRow(ctx, [{ txt: '∢CBD = 180° − 110° =' }, { txt: '70°', color: YEL }], CX, 1400, t, ans + 0.4, { size: 62 });
    write(ctx, 'צמודות? משלימים ל־180°', CX, 1580, t, ans + 2.6, { size: 54, color: BIS });
  }

  function sQ2(ctx, t) {
    const t0 = SC.q2[0], ans = ev.ans2;
    qHeader(ctx, t, t0, 'שאלה 2 · בינונית');
    lineFig(ctx, t, { bx: 540, by: 800, len: 400, c: 90, t0: t0 + 1.2, rayT: t0 + 1.8, arcT: t0 + 2.6, txt1: swap(ans + 1.2, '?', '90°'), txt2: swap(ans + 1.2, '?', '90°') });
    if (t >= ans + 2.0) { const s = 50; ctx.save(); ctx.globalAlpha *= pr(t, ans + 2.0, 0.5); stroke(ctx, [[540 + s, 800], [540 + s, 800 - s], [540, 800 - s]], { color: CHALK, lw: 5 }); ctx.restore(); }
    write(ctx, '∢ABC ו־∢CBD צמודות', CX, 1010, t, t0 + 2.8, { size: 60 });
    write(ctx, 'והן שוות זו לזו', CX, 1095, t, t0 + 3.6, { size: 60 });
    write(ctx, 'מה גודל כל אחת?', CX, 1180, t, t0 + 4.2, { size: 62, color: YEL });
    thinkRing(ctx, t, ev.think2, ans, CX, 1380);
    mathRow(ctx, [{ frac: ['180°', '2'] }, { txt: '=' }, { txt: '90°', color: YEL }], CX, 1420, t, ans + 0.4, { size: 66 });
    write(ctx, 'כל אחת זווית ישרה!', CX, 1600, t, ans + 2.4, { size: 58, color: YEL });
  }

  function sQ3(ctx, t) {
    const t0 = SC.q3[0], ans = ev.ans3;
    qHeader(ctx, t, t0, 'שאלה 3 · קשה');
    const bx = 540, by = 780, len = 400, c = 45;
    lineFig(ctx, t, { bx, by, len, c, t0: t0 + 1.2, rayT: t0 + 1.8, arcT: t0 + 2.6, txt1: swap(ans + 4.4, '?', '45°'), txt2: swap(ans + 5.6, '?', '135°') });
    // the 4 equal parts
    if (t >= ans + 1.0) {
      const k = pr(t, ans + 1.0, 0.6);
      for (const d of [45, 90, 135]) stroke(ctx, [[bx, by], ray(bx, by, d, 150)], { color: CHALK, lw: 4, k, dash: [6, 12] });
    }
    const gA = 1 - 0.55 * pr(t, ans, 0.5);
    write(ctx, '∢ABC ו־∢CBD צמודות', CX, 990, t, t0 + 2.8, { size: 58, alpha: gA });
    write(ctx, '∢ABC גדולה פי 3 מ־∢CBD', CX, 1075, t, t0 + 3.6, { size: 58, alpha: gA });
    write(ctx, 'מה גודל כל אחת?', CX, 1165, t, t0 + 4.6, { size: 62, color: YEL });
    thinkRing(ctx, t, ev.think3, ans, CX, 1360);
    write(ctx, 'יש 4 חלקים שווים: 3 ועוד 1', CX, 1290, t, ans + 0.5, { size: 54 });
    write(ctx, 'חלק אחד:', CX, 1385, t, ans + 1.4, { size: 54 });
    mathRow(ctx, [{ frac: ['180°', '4'] }, { txt: '=' }, { txt: '45°', color: YEL }], CX, 1490, t, ans + 2.8, { size: 60 });
    mathRow(ctx, [{ txt: '∢CBD = 45°', color: YEL }], CX, 1630, t, ans + 4.4, { size: 58 });
    mathRow(ctx, [{ txt: '∢ABC = 3 × 45° = 135°', color: HALF }], CX, 1715, t, ans + 5.6, { size: 58 });
  }


  // level 3: how does it behave? one angle grows, the other must shrink by the same amount
  function sQ4(ctx, t) {
    const t0 = SC.q4[0], ans = ev.ans4;
    qHeader(ctx, t, t0, 'שאלה 4 · חשיבה');
    const c = keys(t, [[ans + 0.3, 60], [ans + 2.3, 40]]);
    lineFig(ctx, t, { bx: 540, by: 800, len: 400, c, t0: t0 + 1.2, rayT: t0 + 1.8, arcT: t0 + 2.6 });
    write(ctx, '∢ABC ו־∢CBD צמודות', CX, 1010, t, t0 + 2.8, { size: 60 });
    write(ctx, '∢ABC גדלה ב־20°', CX, 1095, t, t0 + 3.6, { size: 60, color: HALF });
    write(ctx, 'מה קורה ל־∢CBD?', CX, 1180, t, t0 + 4.2, { size: 62, color: YEL });
    thinkRing(ctx, t, ev.think4, ans, CX, 1380);
    write(ctx, '∢CBD קטנה ב־20°', CX, 1400, t, ans + 2.4, { size: 66, color: YEL });
    write(ctx, 'כי הסכום נשאר 180°', CX, 1510, t, ans + 3.4, { size: 58, color: BIS });
  }

  Studio.film({
    draw(ctx, t) {
      G.bg(ctx);
      scene(ctx, t, SC.title, (tt) => title(ctx, tt, 'זוויות צמודות'));
      scene(ctx, t, SC.notation, (tt) => notation(ctx, tt, SC.notation[0]));
      scene(ctx, t, SC.idea, (tt) => sIdea(ctx, tt));
      scene(ctx, t, SC.ex1, (tt) => sEx1(ctx, tt));
      scene(ctx, t, SC.trap, (tt) => sTrap(ctx, tt));
      scene(ctx, t, SC.q1, (tt) => sQ1(ctx, tt));
      scene(ctx, t, SC.q2, (tt) => sQ2(ctx, tt));
      scene(ctx, t, SC.q3, (tt) => sQ3(ctx, tt));
      scene(ctx, t, SC.q4, (tt) => sQ4(ctx, tt));
      scene(ctx, t, SC.end, (tt) => endCard(ctx, tt, SC.end[0], [
        { text: 'זוויות צמודות' }, { text: 'יחד הן תמיד 180°', size: 80, color: BIS }, { text: 'יודעים אחת? משלימים ל־180°', size: 56, color: YEL },
      ]));
    },
    post: { chalk: 0.5, grain: 0, vignette: 0.3, paper: 0 },
    fadeOut: 1.2,
  });
})();
