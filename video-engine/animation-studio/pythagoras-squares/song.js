const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, clock } = sc;
const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), brass = bus(), fx = bus(), verb = bus(), dly = bus();

// intro: triangle sides + square stamps, each a music-box / marimba note
['F5', 'A5', 'C6'].forEach((n, i) => { const x = I.musicBox(m(n)); keys.addMono(x, ev.sides[i], 0.3); verb.addMono(x, ev.sides[i], 0.2); });
[['F4', -0.3], ['A4', -0.5], ['C5', 0.4]].forEach(([n, p], i) => { const x = I.marimba(m(n)); keys.addMono(x, ev.squares[i], 0.55, p); fx.addMono(I.thud(120, 0.05), ev.squares[i], 0.35); verb.addMono(x, ev.squares[i], 0.2); });
// every flying square plays its note as it lands
for (const c of sc.cells) { const x = I.marimba(c.midi, { thock: 0 }); keys.addMono(x, c.land, 0.42, c.col === 'pink' ? -0.35 : 0.35); verb.addMono(x, c.land, 0.15); }

// drums: light shaker under the flight, full groove from the drop
const K = I.kick(), CL = I.clap(), HC = [I.hat(false, 11), I.hat(false, 12)], SH = [I.shaker(1, 15), I.shaker(1, 16)], CR = I.crash(18), SN = I.snare();
const kicks = [];
clock.eachStep(2, 7, 16, (t, b, s) => {
  if (t >= ev.breath && t < ev.drop) return;
  if (b < 4) { if (s % 2 === 0) drums.addMono(SH[(s / 2) % 2], t, 0.14, 0.3); if (b === 3 && s % 8 === 0) { drums.addMono(K, t, 0.6); kicks.push(t); } return; }
  if (t >= DURATION - 1.2) return;
  if (s % 4 === 0) { drums.addMono(K, t, 0.95); kicks.push(t); }
  if (s % 8 === 4) { drums.addMono(CL, t, 0.6); verb.addMono(CL, t, 0.25); }
  drums.addMono(HC[s % 2], t, s % 2 ? 0.2 : 0.1, -0.3);
});
drums.addMono(CR, ev.drop, 0.45, -0.2); drums.addMono(CR, ev.end, 0.35, 0.2);
for (let i = 0; i < 4; i++) drums.addMono(SN, T(3, 2) + i * BEAT / 4, 0.2 + i * 0.05); // ends a 16th before the breath... short roll

// bass + pads
clock.eachStep(2, 7, 8, (t, b, s) => {
  if (t >= ev.breath && t < ev.drop) return; if (t > DURATION - 1.5) return;
  const c = sc.chordAt(t); if (!c) return; const R = c.bass + 12;
  if (b >= 4) bass.addMono(I.bass(s % 2 ? R + 12 : R, BEAT / 2 * 0.8, { sub: 0.8 }), t, 0.55);
  else if (s % 4 === 0) bass.addMono(I.bass(R, BEAT * 0.9), t, 0.5);
});
for (const c of sc.chords) {
  const t1 = c.t1 > ev.breath && c.t0 < ev.breath ? ev.breath : Math.min(c.t1, DURATION);
  for (const n of c.notes) { const { L, R } = I.padNote(n, t1 - c.t0, { cutoff: c.t0 >= ev.drop ? 2400 : 1000, attack: 0.3, release: 1.2 }); pad.addStereo(L, R, c.t0, 0.09); }
}
// brass stab on the drop and on each equation stamp
const stab = (t, notes, d = 0.4) => notes.forEach((n) => { const a = I.brassNote(m(n), d); brass.addStereo(a.L, a.R, t, 0.22); verb.addStereo(a.L, a.R, t, 0.1); });
stab(ev.drop, ['F4', 'A4', 'C5'], 0.9);
[['C5'], ['D5'], ['E5'], ['F5', 'A5']].forEach((ns, i) => { stab(ev.eq[i], ns, 0.35); fx.addMono(I.thud(140, 0.05), ev.eq[i], 0.5); });
stab(ev.end, ['F4', 'A4', 'C5', 'E5'], 1.8);
// fx
fx.addMono(I.noiseSweep(ev.breath - T(3), 200, 7000, { q: 0.9, shape: (x) => x * x, pink: true }), T(3), 0.35);
fx.addMono(I.subBoom(2), ev.drop, 0.7);
fx.addMono(I.whoosh ? I.whoosh() : I.noiseSweep(0.3, 4000, 600, { pink: true }), ev.sides[0] - 0.25, 0.15);

MIX.sidechain([pad, bass], kicks.filter((t) => t >= ev.drop));
const stems = { drums, bass, pad, keys, brass, fx, verb: reverb(verb, { room: 0.8, damp: 0.3 }), dly: pingpong(dly, BEAT * 0.75, 0.35, 3500) };
const GAIN = { drums: 0.4, bass: 0.7, pad: 2.4, keys: 1.0, brass: 1.8, fx: 0.8, verb: 1, dly: 1 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 22);
MIX.gate(mix, ev.breath, ev.drop);
MIX.fadeOut(mix, DURATION - 0.9, DURATION);
const M = MIX.master(mix, 0.8, undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : -14 });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s, ${M.lufs !== undefined ? M.lufs.toFixed(1) + ' LUFS' : ''})`);
