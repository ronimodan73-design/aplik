// THE SCORE — שאלה 24. סרטון לוח שקט. כל הזמנים בשניות. (נוצר מתבנית המפעל)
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
  const S = { title: [0, 5], idea: [5, 28.5], machine: [28.5, 53.5], live: [53.5, 88], alg: [88, 120], end: [120, 129] };
  const ev = { ring1: 14.4, ans1: 21.6, ring2: 42, ans2: 48.2, ring3: 66.5, m2: 75.5, mHalf: 81.7, ring4: 99.5, ans4: 105.7 };
  const DURATION = 129;
  const markers = {};
  for (const k of Object.keys(S)) markers[k] = S[k][0];
  for (const k of Object.keys(ev)) markers[k] = ev[k];
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, S, m, ev, markers, subtitles: [] };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
