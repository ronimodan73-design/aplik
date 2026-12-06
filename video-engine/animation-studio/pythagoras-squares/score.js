// THE SCORE — Pythagoras with moving unit squares. Single source of truth for music AND picture.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, makeChords } = MU;
  const FPS = 30;
  const FORMAT = U.pickFormat('9:16');
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const WIDE = W / H > 1.2;
  const clock = makeClock({ bpm: 120, offset: 0.5 });
  const { T, BEAT } = clock;
  const DURATION = T(7) + 0.5; // 15s

  const S = { intro: [0, T(2)], fly: [T(2), T(3, 3)], breath: [T(3, 3), T(4)], drop: [T(4), T(6)], outro: [T(6), DURATION] };

  const { chords, chordAt } = makeChords(clock, {
    F: { notes: ['A3', 'C4', 'F4'], bass: 'F2' }, C: { notes: ['G3', 'C4', 'E4'], bass: 'C2' },
    Dm: { notes: ['A3', 'D4', 'F4'], bass: 'D2' }, Bb: { notes: ['Bb3', 'D4', 'F4'], bass: 'Bb1' },
    Fmaj9: { notes: ['A3', 'C4', 'E4', 'G4'], bass: 'F1' },
  }, [[0, 0, 4, 'F'], [1, 0, 4, 'C'], [2, 0, 4, 'Dm'], [3, 0, 3, 'Bb'], [4, 0, 4, 'F'], [5, 0, 4, 'C'], [6, 0, 4, 'Fmaj9']]);

  // ---------- geometry (designed on 1080x1920) ----------
  const k = W / 1080, u = 70 * k;
  const C = [430 * k, 1000 * k], A = [C[0], C[1] - 4 * u], B = [C[0] + 3 * u, C[1]];
  const e1 = [0.6, 0.8], e2 = [0.8, -0.6]; // along AB, outward normal
  const blueCell = (i, j) => [A[0] + e1[0] * (i + 0.5) * u + e2[0] * (j + 0.5) * u, A[1] + e1[1] * (i + 0.5) * u + e2[1] * (j + 0.5) * u];
  const ANG = Math.atan2(e1[1], e1[0]) - Math.PI / 2; // blue grid rotation

  const ev = {
    sides: [T(0, 1), T(0, 2), T(0, 3)],
    squares: [T(1, 0), T(1, 1), T(1, 2)], // pink, green, blue outlines stamp
    flyStart: T(2),
    breath: T(3, 3),
    drop: T(4),
    eq: [T(5, 0), T(5, 1), T(5, 2), T(5, 3)],
    end: T(6),
  };
  // 25 cells: 9 pink then 16 green, each LANDS on a 16th note
  const PENTA = ['F4', 'G4', 'A4', 'C5', 'D5', 'F5', 'G5', 'A5', 'C6', 'D6'];
  const src = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) src.push({ col: 'pink', x: C[0] + (c + 0.5) * u, y: C[1] + (r + 0.5) * u });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) src.push({ col: 'green', x: C[0] - 4 * u + (c + 0.5) * u, y: A[1] + (r + 0.5) * u });
  const cells = src.map((s, n) => {
    const i = n % 5, j = Math.floor(n / 5);
    const [tx, ty] = blueCell(i, j);
    const land = ev.flyStart + 0.25 + n * BEAT / 4;
    const idx = n < 9 ? n % 5 : (n % 10);
    return { ...s, n, tx, ty, land, launch: land - 0.42, midi: m(PENTA[idx]) };
  });

  const markers = {
    triangle: { t: ev.sides[0], sync: 'av' },
    pink: { t: ev.squares[0], sync: 'av' },
    fly: ev.flyStart,
    breath: ev.breath,
    drop: { t: ev.drop, sync: 'av' },
    eq: { t: ev.eq[0], sync: 'av' },
    end: { t: ev.end, sync: 'av' },
  };
  const SCORE = { FPS, FORMAT, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, S, m, chords, chordAt, ev, markers, u, k, A, B, C, e1, e2, ANG, blueCell, cells };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
