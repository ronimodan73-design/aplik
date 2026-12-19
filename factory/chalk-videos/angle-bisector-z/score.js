// THE SCORE — חוצה זווית (כיתה ז׳). סרטון שקט, לוח גיר, כתב יד. כל הזמנים כאן, בשניות.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock } = MU;

  const FPS = 30;
  const FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const WIDE = W / H > 1.2;
  const STYLE = 'chalk';
  const clock = makeClock({ bpm: 60, offset: 0 }); // 1 beat = 1 s (silent film: the clock only names times)
  const { T, BEAT } = clock;

  // ---------- scenes [start, end] ----------
  const S = {
    title: [0, 5.2],
    fold: [5.2, 21.5],
    rule: [21.5, 31.5],
    ex1: [31.5, 47],
    ex2: [47, 62.5],
    trap: [62.5, 74],
    q1: [74, 91.5],
    q2: [91.5, 109],
    q3: [109, 139],
    end: [139, 148],
  };
  const SHIFT = 14; // the angle-naming scene inserted after the title
  const DURATION = 148 + SHIFT;

  const ev = {
    foldStart: 11.6, foldEnd: 13.6, unfoldStart: 15.2, unfoldEnd: 16.8,
    crease: 16.9,
    think1: 78.5, ans1: 84.5,
    think2: 96.0, ans2: 102.0,
    think3: 115.0, ans3: 128.0,
  };

  const markers = {
    fold: ev.foldStart, crease: ev.crease, rule: S.rule[0], ex1: S.ex1[0], ex2: S.ex2[0], trap: S.trap[0],
    q1: S.q1[0], ans1: ev.ans1, q2: S.q2[0], ans2: ev.ans2, q3: S.q3[0], ans3: ev.ans3, end: S.end[0],
  };

  const SCORE = { SHIFT, FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, S, m, ev, markers, subtitles: [] };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
