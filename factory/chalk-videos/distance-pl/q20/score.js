// THE SCORE — שאלה 20: האם קיים ישר. סרטון לוח שקט. כל הזמנים בשניות. (נוצר מתבנית המפעל)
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
  const S = { title: [0, 5], idea: [5, 28.5], rot: [28.5, 64.5], concl: [64.5, 85.5], end: [85.5, 94.5] };
  const ev = { ring1: 14.4, ans1: 21.6, ring2: 40.5, max: 49.5, ring3: 67.5, no: 73.7 };
  const DURATION = 94.5;
  const markers = {};
  for (const k of Object.keys(S)) markers[k] = S[k][0];
  for (const k of Object.keys(ev)) markers[k] = ev[k];
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, S, m, ev, markers, subtitles: [] };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
