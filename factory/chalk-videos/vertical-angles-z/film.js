// זוויות קודקודיות — כיתה ז׳. לוח גיר, בלי קול. בנוי על kit.js של המפעל.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio, K = globalThis.Kit;
  const { ev } = S, SC = S.S;
  const { ease } = U;
  const { CX, CHALK, YEL, BIS, HALF, DIM, pr, write, mathRow, stroke, ray, arc, label, scene, thinkRing, swap, warnSign, qHeader, notation, title, endCard, mark, keys } = K;
  const R = (x) => Math.round(x);
  const A_DEG = 160, C_DEG = -20; // line AC is fixed; line DE turns (D at angle d, E at d + 180)

  // two lines crossing at B. o.show: which arcs, o.txt: {DBC, ABD, ABE, CBE} label functions
  function cross(ctx, t, o) {
    const { bx, by, len, d, t0 } = o;
    const e = d + 180;
    const g1 = ease.inOutQuad(pr(t, t0, 0.9)), g2 = ease.inOutQuad(pr(t, t0 + 0.5, 0.9));
    stroke(ctx, [ray(bx, by, A_DEG, len), ray(bx, by, C_DEG, len)], { k: g1 });
    stroke(ctx, [ray(bx, by, e, len), ray(bx, by, d, len)], { k: g2 });
    const la = pr(t, t0 + 1.3, 0.4);
    label(ctx, 'A', ...ray(bx, by, A_DEG, len + 40), { alpha: la });
    label(ctx, 'C', ...ray(bx, by, C_DEG, len + 40), { alpha: la });
    label(ctx, 'D', ...ray(bx, by, d, len + 40), { alpha: la });
    label(ctx, 'E', ...ray(bx, by, e, len + 40), { alpha: la });
    label(ctx, 'B', bx + 6, by + 58, { alpha: la, size: 48 });
    const parts = {
      DBC: [C_DEG, d, YEL, 95], ABE: [A_DEG, e, YEL, 95],
      ABD: [d, A_DEG, HALF, 120], CBE: [e, C_DEG + 360, HALF, 120],
    };
    for (const [name, [a, b, col, r]] of Object.entries(parts)) {
      const st = o.show && o.show[name];
      if (st == null || t < st) continue;
      const k = pr(t, st, 0.6);
      arc(ctx, bx, by, r, a, b, { color: col, fill: col, k });
      const txt = o.txt && o.txt[name] ? o.txt[name](t) : R(b - a) + '°';
      if (txt) label(ctx, txt, ...ray(bx, by, (a + b) / 2, r + 66), { color: col, alpha: pr(t, st + 0.5, 0.4), bg: true, size: 50 });
    }
  }

  function sIdea(ctx, t) {
    const t0 = SC.idea[0];
    const bx = 540, by = 1000, len = 360;
    const d = keys(t, [[t0 + 17.0, 40], [t0 + 19.5, 75], [t0 + 22.0, 20], [t0 + 24.0, 40]]);
    write(ctx, 'שני ישרים נחתכים', CX, 270, t, t0 + 0.3, { size: 70 });
    write(ctx, 'ויוצרים 4 זוויות', CX, 370, t, t0 + 1.3, { size: 70 });
    const S1 = t0 + 3.2;
    cross(ctx, t, { bx, by, len, d, t0: t0 + 0.6, show: { DBC: S1, ABE: S1 + 5.4, ABD: S1 + 7.6, CBE: S1 + 8.2 } });
    if (t < S1 + 5.4) { write(ctx, 'עצרו! כמה ∢ABE?', CX, 1450, t, S1 + 1.0, { size: 62, color: YEL }); thinkRing(ctx, t, S1 + 1.6, S1 + 5.0, CX, 1600); }
    if (t >= S1 + 5.4) write(ctx, 'זו מול זו = זוויות קודקודיות', CX, 1460, t, S1 + 5.8, { size: 60, color: YEL });
    // live equal pairs
    if (t >= t0 + 13.5) {
      ctx.save(); ctx.globalAlpha *= pr(t, t0 + 13.5, 0.5);
      mathRow(ctx, [{ txt: '∢DBC = ∢ABE = ' + R(d + 20) + '°', color: YEL }], CX, 1560, t, t0 + 13.5, { size: 60, per: 0.01 });
      mathRow(ctx, [{ txt: '∢ABD = ∢CBE = ' + R(160 - d) + '°', color: HALF }], CX, 1650, t, t0 + 13.5, { size: 60, per: 0.01 });
      ctx.restore();
    }
    write(ctx, 'מסובבים את DE…', CX, 1760, t, t0 + 16.7, { size: 52, color: DIM, alpha: 1 - pr(t, t0 + 24.1, 0.4) });
    if (t >= t0 + 24.5) write(ctx, 'קודקודיות תמיד שוות!', CX, 1760, t, t0 + 24.5, { size: 64, color: BIS });
  }

  function sWhy(ctx, t) {
    const t0 = SC.why[0];
    write(ctx, 'למה הן שוות?', CX, 260, t, t0 + 0.2, { size: 80, color: BIS });
    const bx = 540, by = 820, len = 330;
    cross(ctx, t, { bx, by, len, d: 40, t0: t0 + 0.4, show: { ABD: t0 + 1.4, DBC: t0 + 5.2, ABE: t0 + 9.2 } });
    write(ctx, '∢ABD = 120°', CX, 1240, t, t0 + 1.8, { size: 60, dir: 'ltr', color: HALF });
    write(ctx, 'צמודה לה: ∢DBC = 180° − 120° = 60°', CX, 1340, t, t0 + 3.6, { size: 52 });
    write(ctx, 'צמודה לה: ∢ABE = 180° − 120° = 60°', CX, 1430, t, t0 + 7.6, { size: 52 });
    write(ctx, 'שתיהן משלימות את אותה זווית ל־180°', CX, 1570, t, t0 + 10.4, { size: 54, color: YEL });
    write(ctx, 'לכן הן שוות', CX, 1660, t, t0 + 12.0, { size: 66, color: YEL });
  }

  function sTrap(ctx, t) {
    const t0 = SC.trap[0];
    warnSign(ctx, CX, 290, t, t0 + 0.2);
    write(ctx, 'מוקש במבחן!', CX, 490, t, t0 + 0.9, { size: 88, color: BIS });
    write(ctx, 'מול או ליד?', CX, 610, t, t0 + 2.0, { size: 62 });
    const bx = 540, by = 920, len = 230;
    cross(ctx, t, { bx, by, len, d: 40, t0: t0 + 2.4, show: { DBC: t0 + 6.8, ABE: t0 + 6.8, ABD: t0 + 9.6 }, txt: { DBC: () => '', ABE: () => '', ABD: () => '' } });
    thinkRing(ctx, t, t0 + 3.4, t0 + 6.4, CX, 1300);
    write(ctx, 'זו מול זו (צהוב) = קודקודיות: שוות', CX, 1260, t, t0 + 7.2, { size: 56, color: YEL });
    write(ctx, 'זו ליד זו (צהוב וכחול) = צמודות: יחד 180°', CX, 1380, t, t0 + 10.2, { size: 50, color: HALF });
  }

  function sQ1(ctx, t) {
    const t0 = SC.q1[0], ans = ev.ans1;
    qHeader(ctx, t, t0, 'שאלה 1 · קלה');
    cross(ctx, t, { bx: 540, by: 760, len: 300, d: 50, t0: t0 + 1.2, show: { DBC: t0 + 2.6, ABE: t0 + 4.4 }, txt: { DBC: () => '70°', ABE: swap(ans + 1.0, '?', '70°') } });
    write(ctx, '∢DBC = 70°', CX, 1150, t, t0 + 3.0, { size: 60, dir: 'ltr' });
    write(ctx, 'מה גודל ∢ABE?', CX, 1240, t, t0 + 4.2, { size: 62, color: CHALK });
    thinkRing(ctx, t, ev.think1, ans, CX, 1430);
    write(ctx, '∢ABE = 70°', CX, 1430, t, ans + 0.4, { size: 66, dir: 'ltr', color: YEL });
    write(ctx, 'קודקודיות (זו מול זו) שוות', CX, 1560, t, ans + 1.8, { size: 56 });
  }

  function sQ2(ctx, t) {
    const t0 = SC.q2[0], ans = ev.ans2;
    qHeader(ctx, t, t0, 'שאלה 2 · בינונית');
    cross(ctx, t, { bx: 540, by: 760, len: 300, d: 50, t0: t0 + 1.2, show: { DBC: t0 + 2.6, ABE: ans + 0.6, ABD: ans + 2.2, CBE: ans + 3.6 }, txt: { DBC: () => '70°' } });
    write(ctx, '∢DBC = 70°', CX, 1150, t, t0 + 3.0, { size: 60, dir: 'ltr' });
    write(ctx, 'מצאו את כל 4 הזוויות', CX, 1240, t, t0 + 4.2, { size: 62, color: CHALK });
    thinkRing(ctx, t, ev.think2, ans, CX, 1430);
    // two columns: the reason (Hebrew, right) and the math (left), so the directions never mix
    const row = (why, math, y, t1, col) => { write(ctx, why, 905, y, t, t1, { size: 50, color: DIM }); write(ctx, math, 410, y, t, t1 + 0.4, { size: 52, dir: 'ltr', color: col }); };
    row('קודקודית', '∢ABE = 70°', 1400, ans + 0.6, YEL);
    row('צמודה', '∢ABD = 180° − 70° = 110°', 1495, ans + 2.2, HALF);
    row('קודקודית', '∢CBE = 110°', 1590, ans + 3.6, HALF);
  }

  function sQ3(ctx, t) {
    const t0 = SC.q3[0], ans = ev.ans3;
    qHeader(ctx, t, t0, 'שאלה 3 · קשה');
    cross(ctx, t, { bx: 540, by: 740, len: 290, d: 30, t0: t0 + 1.2, show: { DBC: t0 + 2.6, ABE: t0 + 2.6, ABD: ans + 4.2, CBE: ans + 4.2 }, txt: { DBC: swap(ans + 2.6, '?', '50°'), ABE: swap(ans + 2.6, '?', '50°') } });
    const gA = 1 - 0.55 * pr(t, ans, 0.5);
    write(ctx, '∢DBC ו־∢ABE קודקודיות', CX, 1110, t, t0 + 2.8, { size: 56, alpha: gA });
    write(ctx, 'יחד הן 100°', CX, 1190, t, t0 + 3.8, { size: 60, alpha: gA });
    write(ctx, 'מה גודל כל אחת מ־4 הזוויות?', CX, 1280, t, t0 + 4.8, { size: 58, color: CHALK });
    thinkRing(ctx, t, ev.think3, ans, CX, 1460);
    write(ctx, 'קודקודיות שוות, לכן כל אחת:', CX, 1390, t, ans + 0.3, { size: 52 });
    mathRow(ctx, [{ frac: ['100°', '2'] }, { txt: '=' }, { txt: '50°', color: YEL }], CX, 1500, t, ans + 1.4, { size: 58 });
    write(ctx, 'הצמודות להן: 180° − 50° = 130°', CX, 1660, t, ans + 4.2, { size: 52, color: HALF });
  }

  // level 3: how does it behave? turn DE so ∢DBC grows by 10°
  function sQ4(ctx, t) {
    const t0 = SC.q4[0], ans = ev.ans4;
    qHeader(ctx, t, t0, 'שאלה 4 · חשיבה');
    const d = keys(t, [[t0 + 4.4, 50], [t0 + 6.2, 60]]);
    cross(ctx, t, { bx: 540, by: 760, len: 300, d, t0: t0 + 1.2, show: { DBC: t0 + 2.6, ABE: ans + 0.6, ABD: ans + 2.6 } });
    write(ctx, 'מסובבים את DE:', CX, 1160, t, t0 + 2.8, { size: 58 });
    write(ctx, '∢DBC גדלה ב־10°', CX, 1245, t, t0 + 4.4, { size: 60, color: YEL });
    write(ctx, 'מה קורה ל־∢ABE? ול־∢ABD?', CX, 1335, t, t0 + 5.4, { size: 58 });
    thinkRing(ctx, t, ev.think4, ans, CX, 1510);
    write(ctx, '∢ABE גדלה גם היא ב־10°', CX, 1470, t, ans + 0.6, { size: 58, color: YEL });
    write(ctx, '∢ABD קטנה ב־10°', CX, 1570, t, ans + 2.6, { size: 58, color: HALF });
    write(ctx, '(קודקודיות שוות, צמודות יחד 180°)', CX, 1670, t, ans + 3.8, { size: 48, color: DIM });
  }

  Studio.film({
    draw(ctx, t) {
      G.bg(ctx);
      scene(ctx, t, SC.title, (tt) => title(ctx, tt, 'זוויות קודקודיות'));
      scene(ctx, t, SC.notation, (tt) => notation(ctx, tt, SC.notation[0]));
      scene(ctx, t, SC.idea, (tt) => sIdea(ctx, tt));
      scene(ctx, t, SC.why, (tt) => sWhy(ctx, tt));
      scene(ctx, t, SC.trap, (tt) => sTrap(ctx, tt));
      scene(ctx, t, SC.q1, (tt) => sQ1(ctx, tt));
      scene(ctx, t, SC.q2, (tt) => sQ2(ctx, tt));
      scene(ctx, t, SC.q3, (tt) => sQ3(ctx, tt));
      scene(ctx, t, SC.q4, (tt) => sQ4(ctx, tt));
      scene(ctx, t, SC.end, (tt) => endCard(ctx, tt, SC.end[0], [
        { text: 'זוויות קודקודיות' }, { text: 'זו מול זו, והן שוות', size: 76, color: BIS }, { text: 'כי שתיהן משלימות אותה זווית ל־180°', size: 50, color: YEL },
      ]));
    },
    post: { chalk: 0.5, grain: 0, vignette: 0.3, paper: 0 },
    fadeOut: 1.2,
  });
})();
