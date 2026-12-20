// שאלה 20 — האם קיים ישר דרך (7;2) שמרחקו מ־(5;6) הוא 5? לוח גיר, בלי קול. kit.js + distlib.js.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio, K = globalThis.Kit, D = globalThis.DL;
  const SC = S.S;
  const { ease } = U;
  const { CX, CHALK, YEL, BIS, HALF, DIM, D2R, pr, write, mathRow, stroke, label, thinkRing, keys, endCard, mark } = K;
  const { GOOD, vis, plane, drawPlane, dot, drawLine, perp, dist, sIdea, sc } = D;

  const pl = plane(90, 1160, 90, [0, 10], [0, 8]);
  const AX = 7, AY = 2, BX = 5, BY = 6;
  const lineAt = (deg) => { const A = Math.sin(deg * D2R), B = -Math.cos(deg * D2R); return [A, B, -(A * AX + B * AY)]; };
  const MAXDEG = Math.atan2(2, 4) / D2R; // perpendicular to AB: 26.57°

  function sRot(ctx, t, u) {
    write(ctx, 'שאלה 20', CX, 190, t, u + 0.3, { size: 66, color: YEL });
    write(ctx, 'האם יש ישר שעובר דרך ⁦(7;2)⁩,', CX, 285, t, u + 1.0, { size: 54 });
    write(ctx, 'והמרחק שלו מ־⁦(5;6)⁩ הוא 5?', CX, 370, t, u + 2.2, { size: 54 });
    drawPlane(ctx, pl, t, u + 3.2);
    const deg = keys(t, [[u + 6, 150], [u + 9.5, 70], [u + 12, 100], [u + 18.5, 100], [u + 21, MAXDEG]]);
    const [A, B, C] = lineAt(deg);
    if (t >= u + 5.6) {
      const k = ease.inOutQuad(pr(t, u + 5.6, 0.6));
      drawLine(ctx, pl, A, B, C, { k });
      perp(ctx, pl, BX, BY, A, B, C, { k: pr(t, u + 6.2, 0.5), color: HALF, num: dist(BX, BY, A, B, C).toFixed(2), numColor: t >= u + 21 ? YEL : HALF, sq: t < u + 21 });
    }
    dot(ctx, pl, AX, AY, t, u + 4.0, { name: 'A(7;2)', dx: 0.9, dy: -0.75, color: YEL });
    dot(ctx, pl, BX, BY, t, u + 4.6, { name: 'B(5;6)', dx: -1.2, dy: 0.1, color: HALF });
    write(ctx, 'נועצים את הישר ב־A ומסובבים אותו', CX, 1270, t, u + 5.4, { size: 52, alpha: vis(t, u + 5.4, u + 12) });
    write(ctx, 'המספר = המרחק של B מהישר', CX, 1360, t, u + 7.0, { size: 50, color: HALF, alpha: vis(t, u + 7.0, u + 12) });
    write(ctx, 'מתי המרחק הכי גדול?', CX, 1280, t, u + 12.0, { size: 62, color: YEL, alpha: vis(t, u + 12.0, u + 18.5) });
    thinkRing(ctx, t, u + 12.4, u + 18.5, CX, 1450);
    if (t >= u + 21) {
      const k = pr(t, u + 21, 0.5), s = 30, [ax, ay] = pl.P(AX, AY);
      // right angle at A between the line and AB
      const ux = Math.cos(MAXDEG * D2R), uy = -Math.sin(MAXDEG * D2R), vx = -0.4472, vy = -0.8944;
      ctx.save(); ctx.globalAlpha *= k; stroke(ctx, [[ax + ux * s, ay + uy * s], [ax + ux * s + vx * s, ay + uy * s + vy * s], [ax + vx * s, ay + vy * s]], { color: YEL, lw: 4 }); ctx.restore();
    }
    write(ctx, 'הכי גדול: כשהישר מאונך ל־AB', CX, 1270, t, u + 21.4, { size: 54, color: YEL });
    write(ctx, 'ואז המרחק הוא בדיוק AB', CX, 1360, t, u + 23.0, { size: 54 });
    write(ctx, 'AB = √(2² + 4²) = √20 ≈ 4.47', CX, 1480, t, u + 24.8, { size: 60, dir: 'ltr', color: YEL });
    write(ctx, 'המרחק הכי גדול: 4.47', CX, 1600, t, u + 27.0, { size: 56, color: YEL });
    write(ctx, 'למה? כי מ־B, הדרך של 90° היא הקצרה,', CX, 1710, t, u + 28.6, { size: 46 });
    write(ctx, 'ו־BA היא רק עוד דרך אחת', CX, 1790, t, u + 30.2, { size: 46 });
  }

  function sConcl(ctx, t, u) {
    write(ctx, 'המרחק יכול לגדול ולקטון,', CX, 300, t, u + 0.3, { size: 56 });
    write(ctx, 'אבל לא יותר מ־4.47', CX, 395, t, u + 1.4, { size: 60, color: YEL });
    write(ctx, 'אז האם יש ישר עם מרחק 5?', CX, 560, t, u + 2.7, { size: 58, color: YEL });
    thinkRing(ctx, t, u + 3.0, u + 9.2, CX, 740);
    if (t >= u + 9.2) {
      write(ctx, 'לא! אין ישר כזה', CX, 760, t, u + 9.2, { size: 88, color: BIS });
      write(ctx, 'כי 5 גדול מ־4.47', CX, 890, t, u + 10.6, { size: 56 });
      mark(ctx, false, 980, 735, t, u + 10.0);
    }
    if (t >= u + 12.2) {
      const a = pr(t, u + 12.2, 0.4);
      ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = DIM; ctx.lineWidth = 5; ctx.setLineDash([2, 14]); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.roundRect(90, 1040, 900, 360, 30); ctx.stroke(); ctx.restore();
    }
    write(ctx, 'הכלל:', CX, 1120, t, u + 12.5, { size: 60, color: YEL });
    write(ctx, 'ישר שעובר דרך A —', CX, 1215, t, u + 13.3, { size: 54 });
    write(ctx, 'המרחק שלו מ־B לא גדול מ־AB', CX, 1310, t, u + 14.6, { size: 54, color: YEL });
    write(ctx, 'תשובה: לא קיים ישר כזה', CX, 1560, t, u + 15.4, { size: 62, color: GOOD });
  }

  Studio.film({
    draw(ctx, t) {
      G.bg(ctx);
      sc(ctx, t, SC.title, () => D.title(ctx, t, 'האם קיים ישר?', 'שאלה 20'));
      sc(ctx, t, SC.idea, () => sIdea(ctx, t, SC.idea[0]));
      sc(ctx, t, SC.rot, () => sRot(ctx, t, SC.rot[0]));
      sc(ctx, t, SC.concl, () => sConcl(ctx, t, SC.concl[0]));
      sc(ctx, t, SC.end, () => endCard(ctx, t, SC.end[0], [
        { text: 'מרחק = הדרך הקצרה, בזווית 90°', size: 56 },
        { text: 'ישר שעובר דרך A:', size: 56, color: YEL },
        { text: 'המרחק מ־B לא גדול מ־AB', size: 56, color: YEL },
      ]));
    },
    post: { chalk: 0.5, grain: 0, vignette: 0.3, paper: 0 },
    fadeOut: 1.2,
  });
})();
