// THE SCORE — סרטון לוח שקט. כל הזמנים בשניות. (נוצר מתבנית המפעל)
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
  const clock = makeClock({ bpm: 60, offset: 0 });
  const { T, BEAT } = clock;
  const S = {
    title: [0, 5], notation: [5, 16.5], idea: [16.5, 40], ex1: [40, 57], trap: [57, 69],
    q1: [69, 85], q2: [85, 101], q3: [101, 124], q4: [124, 141], end: [141, 149],
  };
  const ev = { think1: 74, ans1: 80, think2: 90, ans2: 96, think3: 106.5, ans3: 114.5, think4: 129, ans4: 136 };
  const DURATION = 149;
  const markers = {};
  for (const k of Object.keys(S)) markers[k] = S[k][0];
  for (const k of Object.keys(ev)) markers[k] = ev[k];
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, S, m, ev, markers, subtitles: [] };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
