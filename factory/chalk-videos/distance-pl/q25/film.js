// שאלה 25 — ישר שמרחקו מ־(0;0) הוא 5 ומ־(5;5) הוא 4. לוח גיר, בלי קול. kit.js + distlib.js.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio, K = globalThis.Kit, D = globalThis.DL;
  const SC = S.S;
  const { CX, CHALK, YEL, BIS, HALF, DIM, pr, write, mathRow, thinkRing, endCard } = K;
  const { GOOD, vis, plane, drawPlane, dot, drawLine, perp, sIdea, sMachine, sc } = D;

  function sSetup(ctx, t, u) {
    write(ctx, 'שאלה 25', CX, 190, t, u + 0.3, { size: 66, color: YEL });
    write(ctx, 'מחפשים ישר:', CX, 290, t, u + 1.0, { size: 54 });
    write(ctx, 'המרחק שלו מ־⁦(0;0)⁩ הוא 5', CX, 375, t, u + 1.9, { size: 54 });
    write(ctx, 'והמרחק שלו מ־⁦(5;5)⁩ הוא 4', CX, 460, t, u + 3.0, { size: 54 });
    write(ctx, 'שלב 1: כותבים ישר עם אותיות', CX, 610, t, u + 4.5, { size: 54, color: YEL });
    write(ctx, 'y = mx + b', CX, 710, t, u + 5.6, { size: 66, dir: 'ltr' });
    write(ctx, 'מעבירים הכול לצד אחד:', CX, 805, t, u + 7.0, { size: 50 });
    write(ctx, 'mx − y + b = 0', CX, 895, t, u + 8.0, { size: 66, dir: 'ltr', color: YEL });
    write(ctx, 'A = m ,  B = −1 ,  C = b', CX, 985, t, u + 9.5, { size: 50, dir: 'ltr', color: DIM });
    write(ctx, 'שלב 2: מפעילים את המכונה פעמיים', CX, 1120, t, u + 11.5, { size: 54, color: YEL });
    mathRow(ctx, [{ frac: ['|b|', '√(m² + 1)'] }, { txt: '= 5', color: YEL }], CX, 1290, t, u + 13.0, { size: 62, per: 0.7 });
    write(ctx, 'מציבים ⁦(0;0)⁩: נשאר רק b', CX, 1420, t, u + 14.8, { size: 46, color: DIM });
    write(ctx, 'ומה מציבים כדי למדוד מ־⁦(5;5)⁩?', CX, 1560, t, u + 16.4, { size: 54, color: YEL, alpha: vis(t, u + 16.4, u + 22.8) });
    thinkRing(ctx, t, u + 16.8, u + 22.8, CX, 1700);
    mathRow(ctx, [{ frac: ['|5m − 5 + b|', '√(m² + 1)'] }, { txt: '= 4', color: YEL }], CX, 1590, t, u + 23.0, { size: 62, per: 0.7 });
    write(ctx, 'מציבים ⁦(5;5)⁩: x = 5 , y = 5', CX, 1720, t, u + 24.8, { size: 46, color: DIM });
  }

  function sSolve(ctx, t, u) {
    write(ctx, 'שלב 3: מחלקים את המשוואות', CX, 200, t, u + 0.3, { size: 56, color: YEL });
    write(ctx, 'המכנה זהה, ולכן הוא מצטמצם:', CX, 290, t, u + 1.5, { size: 50 });
    mathRow(ctx, [{ frac: ['|b|', '|5m − 5 + b|'] }, { txt: '=' }, { frac: ['5', '4'], color: YEL }], CX, 440, t, u + 2.8, { size: 62, per: 0.7 });
    write(ctx, '4b = 5(5m − 5 + b)', CX, 610, t, u + 5.0, { size: 62, dir: 'ltr' });
    write(ctx, 'מורידים את הקווים: רק הסימן הזה נותן פתרון', CX, 695, t, u + 6.4, { size: 48 });
    write(ctx, '(הסימן השני נותן משוואה בלי פתרון)', CX, 765, t, u + 7.4, { size: 42, color: DIM });
    write(ctx, '4b = 25m − 25 + 5b', CX, 865, t, u + 8.8, { size: 62, dir: 'ltr' });
    write(ctx, 'b = 25 − 25m', CX, 965, t, u + 10.4, { size: 70, dir: 'ltr', color: YEL });
    write(ctx, 'איך נמצא עכשיו את m?', CX, 1060, t, u + 12.0, { size: 60, color: YEL, alpha: vis(t, u + 12.0, u + 18.6) });
    thinkRing(ctx, t, u + 12.6, u + 18.6, CX, 1250);
    write(ctx, 'מעלים בריבוע את השורה הראשונה:', CX, 1060, t, u + 18.8, { size: 46 });
    write(ctx, 'b² = 25(m² + 1)', CX, 1150, t, u + 19.8, { size: 58, dir: 'ltr' });
    write(ctx, 'מציבים b = 25 − 25m:', CX, 1235, t, u + 21.4, { size: 46 });
    write(ctx, '(25 − 25m)² = 25(m² + 1)', CX, 1320, t, u + 22.6, { size: 58, dir: 'ltr' });
    write(ctx, '24m² − 50m + 24 = 0', CX, 1420, t, u + 24.6, { size: 58, dir: 'ltr' });
    write(ctx, 'מחלקים ב־2:', CX, 1500, t, u + 26.0, { size: 44, color: DIM });
    write(ctx, '12m² − 25m + 12 = 0', CX, 1585, t, u + 26.6, { size: 58, dir: 'ltr', color: YEL });
    mathRow(ctx, [{ txt: 'm =' }, { frac: ['3', '4'], color: YEL }], 780, 1760, t, u + 28.6, { size: 64, per: 0.5 });
    write(ctx, 'או', CX, 1740, t, u + 29.6, { size: 56 });
    mathRow(ctx, [{ txt: 'm =' }, { frac: ['4', '3'], color: HALF }], 300, 1760, t, u + 30.2, { size: 64, per: 0.5 });
  }

  const pl = plane(402, 820, 55, [-6, 11], [-6, 12]);
  function sPic(ctx, t, u) {
    drawPlane(ctx, pl, t, u + 0.3, { num: 2 });
    dot(ctx, pl, 0, 0, t, u + 1.0, { name: '(0;0)', dx: -0.9, dy: -0.9, color: CHALK, size: 38 });
    dot(ctx, pl, 5, 5, t, u + 1.4, { name: '(5;5)', dx: 1.0, dy: 1.0, color: CHALK, size: 38 });
    const k1 = pr(t, u + 2.4, 0.8), k2 = pr(t, u + 13.2, 0.8);
    drawLine(ctx, pl, 3, -4, 25, { color: YEL, k: k1 });
    perp(ctx, pl, 0, 0, 3, -4, 25, { color: YEL, k: pr(t, u + 3.6, 0.5), num: '5' });
    perp(ctx, pl, 5, 5, 3, -4, 25, { color: YEL, k: pr(t, u + 4.4, 0.5), num: '4', side: -1 });
    drawLine(ctx, pl, 4, -3, -25, { color: HALF, k: k2 });
    perp(ctx, pl, 0, 0, 4, -3, -25, { color: HALF, k: pr(t, u + 14.4, 0.5), num: '5', numColor: HALF, side: -1 });
    perp(ctx, pl, 5, 5, 4, -3, -25, { color: HALF, k: pr(t, u + 15.2, 0.5), num: '4', numColor: HALF });
    write(ctx, 'יש עוד ישר כזה?', CX, 1560, t, u + 6.0, { size: 60, color: YEL, alpha: vis(t, u + 6.0, u + 12.6) });
    thinkRing(ctx, t, u + 6.4, u + 12.6, CX, 1700);
    write(ctx, '3x − 4y + 25 = 0', CX, 1290, t, u + 2.6, { size: 62, dir: 'ltr', color: YEL });
    mathRow(ctx, [{ txt: 'm =' }, { frac: ['3', '4'] }, { txt: ' ,  b =' }, { frac: ['25', '4'] }], CX, 1410, t, u + 4.0, { size: 46, per: 0.4 });
    write(ctx, '4x − 3y − 25 = 0', CX, 1560, t, u + 13.4, { size: 62, dir: 'ltr', color: HALF });
    mathRow(ctx, [{ txt: 'm =' }, { frac: ['4', '3'] }, { txt: ' ,  b = −' }, { frac: ['25', '3'] }], CX, 1680, t, u + 14.8, { size: 46, per: 0.4 });
    write(ctx, 'שני ישרים! בדיוק כמו בתשובות בספר', CX, 1810, t, u + 17.0, { size: 50, color: GOOD });
  }

  Studio.film({
    draw(ctx, t) {
      G.bg(ctx);
      sc(ctx, t, SC.title, () => D.title(ctx, t, 'ישר בין שתי נקודות', 'שאלה 25'));
      sc(ctx, t, SC.idea, () => sIdea(ctx, t, SC.idea[0]));
      sc(ctx, t, SC.machine, () => sMachine(ctx, t, SC.machine[0]));
      sc(ctx, t, SC.setup, () => sSetup(ctx, t, SC.setup[0]));
      sc(ctx, t, SC.solve, () => sSolve(ctx, t, SC.solve[0]));
      sc(ctx, t, SC.pic, () => sPic(ctx, t, SC.pic[0]));
      sc(ctx, t, SC.end, () => endCard(ctx, t, SC.end[0], [
        { text: 'מרחק = הדרך הקצרה, בזווית 90°', size: 54 },
        { text: 'שני מרחקים → שתי משוואות', size: 54, color: YEL },
        { text: 'מחלקים ביניהן, ומוצאים את m', size: 54, color: YEL },
        { text: 'מוקש: יש כאן שני ישרים!', size: 56, color: BIS },
      ]));
    },
    post: { chalk: 0.5, grain: 0, vignette: 0.3, paper: 0 },
    fadeOut: 1.2,
  });
})();
