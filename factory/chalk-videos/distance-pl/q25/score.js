// THE SCORE — שאלה 25. סרטון לוח שקט. כל הזמנים בשניות. (נוצר מתבנית המפעל)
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
  const S = { title: [0, 5], idea: [5, 28.5], machine: [28.5, 53.5], setup: [53.5, 86.5], solve: [86.5, 123.5], pic: [123.5, 146], end: [146, 155] };
  const ev = { ring1: 14.4, ans1: 21.6, ring2: 42, ans2: 48.2, ringS: 70.3, ring3: 99.1, ans3: 105.3, ring4: 129.9, two: 136.7 };
  const DURATION = 155;
  const markers = {};
  for (const k of Object.keys(S)) markers[k] = S[k][0];
  for (const k of Object.keys(ev)) markers[k] = ev[k];
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, STYLE, DURATION, clock, T, BEAT, S, m, ev, markers, subtitles: [] };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
