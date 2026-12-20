// שאלה 24 — ישר דרך ראשית הצירים, בין (1;7) ל־(6;2), סכום מרחקים 3√5. לוח גיר, בלי קול. kit.js + distlib.js.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio, K = globalThis.Kit, D = globalThis.DL;
  const SC = S.S;
  const { CX, CHALK, YEL, BIS, HALF, DIM, D2R, pr, write, mathRow, thinkRing, keys, endCard, label } = K;
  const { GOOD, vis, plane, drawPlane, dot, drawLine, perp, dist, sIdea, sMachine, sc } = D;

  const pl = plane(260, 1190, 80, [-1, 8], [-1, 9]);
  const TARGET = 3 * Math.sqrt(5);
  const M2 = Math.atan(2) / D2R, MH = Math.atan(0.5) / D2R;

  function sLive(ctx, t, u) {
    write(ctx, 'שאלה 24', CX, 190, t, u + 0.3, { size: 66, color: YEL });
    write(ctx, 'ישר עובר דרך ⁦(0;0)⁩, בין A ל־B,', CX, 275, t, u + 1.0, { size: 52 });
    write(ctx, 'וסכום המרחקים שלו מהן הוא ⁦3√5⁩', CX, 355, t, u + 2.2, { size: 52 });
    write(ctx, '3√5 ≈ 6.71', CX, 430, t, u + 3.3, { size: 46, dir: 'ltr', color: DIM });
    drawPlane(ctx, pl, t, u + 4.0);
    dot(ctx, pl, 0, 0, t, u + 4.6, { color: CHALK });
    const deg = keys(t, [[u + 6, 20], [u + 12, 80], [u + 19, 80], [u + 22, M2], [u + 25, M2], [u + 28, MH]]);
    const A = Math.sin(deg * D2R), B = -Math.cos(deg * D2R);
    if (t >= u + 5.6) {
      drawLine(ctx, pl, A, B, 0, { k: pr(t, u + 5.6, 0.6) });
      const k = pr(t, u + 6.0, 0.5);
      const dA = dist(1, 7, A, B, 0), dB = dist(6, 2, A, B, 0), sum = dA + dB;
      perp(ctx, pl, 1, 7, A, B, 0, { color: YEL, k, num: dA.toFixed(2) });
      perp(ctx, pl, 6, 2, A, B, 0, { color: HALF, k, num: dB.toFixed(2), numColor: HALF, side: -1 });
      const hit = Math.abs(sum - TARGET) < 0.004;
      if (k > 0) label(ctx, 'dA + dB = ' + sum.toFixed(2), CX, 1460, { size: 64, color: hit ? GOOD : CHALK, alpha: k });
    }
    dot(ctx, pl, 1, 7, t, u + 4.8, { name: 'A(1;7)', dx: -1.7, dy: 0.1, color: YEL, size: 40 });
    dot(ctx, pl, 6, 2, t, u + 5.0, { name: 'B(6;2)', dx: 0.6, dy: -0.75, color: HALF, size: 40 });
    write(ctx, 'מסובבים את הישר סביב ⁦(0;0)⁩', CX, 1360, t, u + 5.6, { size: 52 });
    write(ctx, 'כמה ישרים נותנים 6.71?', CX, 1575, t, u + 12.0, { size: 60, color: YEL, alpha: vis(t, u + 12.0, u + 19) });
    thinkRing(ctx, t, u + 12.6, u + 18.8, CX, 1700);
    write(ctx, 'שניים!', CX, 1580, t, u + 19.2, { size: 70, color: GOOD });
    write(ctx, 'y = 2x', 790, 1710, t, u + 22.2, { size: 66, dir: 'ltr', color: YEL });
    write(ctx, 'או', CX, 1710, t, u + 27.2, { size: 56 });
    write(ctx, 'y = 0.5x', 290, 1710, t, u + 28.2, { size: 66, dir: 'ltr', color: YEL });
  }

  function sAlg(ctx, t, u) {
    write(ctx, 'ועכשיו בחשבון:', CX, 200, t, u + 0.3, { size: 60, color: YEL });
    write(ctx, 'הישר עובר דרך ⁦(0;0)⁩, לכן:', CX, 290, t, u + 1.2, { size: 50 });
    write(ctx, 'y = mx    →    mx − y = 0', CX, 380, t, u + 2.2, { size: 58, dir: 'ltr' });
    write(ctx, 'A מעל הישר, B מתחת לישר', CX, 485, t, u + 3.8, { size: 52 });
    write(ctx, 'לכן מורידים את הקווים של הערך המוחלט:', CX, 565, t, u + 4.8, { size: 44, color: DIM });
    mathRow(ctx, [{ txt: 'dA =' }, { frac: ['7 − m', '√(m² + 1)'], color: YEL }], 300, 720, t, u + 6.0, { size: 56, per: 0.6 });
    mathRow(ctx, [{ txt: 'dB =' }, { frac: ['6m − 2', '√(m² + 1)'], color: HALF }], 780, 720, t, u + 6.0, { size: 56, per: 0.6 });
    write(ctx, 'מחברים את שני המרחקים:', CX, 870, t, u + 8.0, { size: 50 });
    write(ctx, '7 − m + 6m − 2 = 5m + 5', CX, 960, t, u + 8.8, { size: 52, dir: 'ltr' });
    mathRow(ctx, [{ frac: ['5m + 5', '√(m² + 1)'], color: YEL }, { txt: '= 3√5' }], CX, 1110, t, u + 10.0, { size: 62, per: 0.7 });
    write(ctx, 'מה עושים עם השורש?', CX, 1275, t, u + 11.6, { size: 60, color: YEL, alpha: vis(t, u + 11.6, u + 18.0) });
    thinkRing(ctx, t, u + 12.0, u + 18.0, CX, 1440);
    write(ctx, 'מעלים בריבוע:', CX, 1270, t, u + 18.2, { size: 50 });
    write(ctx, '25(m + 1)² = 45(m² + 1)', CX, 1360, t, u + 19.0, { size: 56, dir: 'ltr' });
    write(ctx, '20m² − 50m + 20 = 0', CX, 1455, t, u + 20.6, { size: 56, dir: 'ltr' });
    write(ctx, 'מחלקים ב־10:', CX, 1530, t, u + 22.0, { size: 44, color: DIM });
    write(ctx, '2m² − 5m + 2 = 0', CX, 1615, t, u + 22.6, { size: 58, dir: 'ltr', color: YEL });
    write(ctx, 'm = 2', 790, 1740, t, u + 24.2, { size: 62, dir: 'ltr', color: YEL });
    write(ctx, 'או', CX, 1740, t, u + 25.0, { size: 54 });
    write(ctx, 'm = 0.5', 290, 1740, t, u + 25.6, { size: 62, dir: 'ltr', color: YEL });
    write(ctx, 'בדיוק כמו בתשובות בספר', CX, 1855, t, u + 27.0, { size: 50, color: GOOD });
  }

  Studio.film({
    draw(ctx, t) {
      G.bg(ctx);
      sc(ctx, t, SC.title, () => D.title(ctx, t, 'סכום של שני מרחקים', 'שאלה 24'));
      sc(ctx, t, SC.idea, () => sIdea(ctx, t, SC.idea[0]));
      sc(ctx, t, SC.machine, () => sMachine(ctx, t, SC.machine[0]));
      sc(ctx, t, SC.live, () => sLive(ctx, t, SC.live[0]));
      sc(ctx, t, SC.alg, () => sAlg(ctx, t, SC.alg[0]));
      sc(ctx, t, SC.end, () => endCard(ctx, t, SC.end[0], [
        { text: 'מרחק = הדרך הקצרה, בזווית 90°', size: 54 },
        { text: 'ישר בין שתי נקודות:', size: 54, color: YEL },
        { text: 'מחברים את שני המרחקים', size: 54, color: YEL },
        { text: 'מוקש: יש כאן שני ישרים!', size: 56, color: BIS },
      ]));
    },
    post: { chalk: 0.5, grain: 0, vignette: 0.3, paper: 0 },
    fadeOut: 1.2,
  });
})();
