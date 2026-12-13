// בדיקת המחולל: 20,000 שאלות לכל רמה, חישוב עצמאי של כל תשובה
const GEN = require('../app-src/gen.js');
const sum = a => a.reduce((x, y) => x + y, 0);
const srt = a => [...a].sort((x, y) => x - y);
const mean = a => sum(a) / a.length;
const med = a => { const s = srt(a), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const mode = a => { const c = new Map(); a.forEach(x => c.set(x, (c.get(x) || 0) + 1)); let best = null, bc = 0, tie = false; for (const [k, v] of c) { if (v > bc) { bc = v; best = k; tie = false; } else if (v === bc) tie = true; } return tie || bc < 2 ? null : best; };
const stat = (s, a) => s === 'mean' ? mean(a) : s === 'median' ? med(a) : mode(a);
function expect(c) {
  switch (c.op) {
    case 'sum': return sum(c.a);
    case 'count': return c.a.length;
    case 'mean': return mean(c.a);
    case 'median': return med(c.a);
    case 'stat': return stat(c.s, c.a);
    case 'frac': return c.k + '/' + c.T;
    case 'pct': return c.k * 100 / c.T;
    case 'dir': { const b = stat(c.s, c.a), a = stat(c.s, c.b); return a > b ? 'up' : a < b ? 'down' : 'same'; }
    case 'delta': return stat(c.s, c.b) - stat(c.s, c.a);
    case 'countBelow': return c.a.filter(x => x < c.x).length;
    case 'mul': return c.a * c.b;
    case 'sub': return c.a - c.b;
    case 'cmp': return c.A[0] / c.A[1] > c.B[0] / c.B[1] ? 'A' : 'B';
    default: return undefined;
  }
}
const BAD = /×|NaN|undefined|Infinity|\bnull\b|\[object/;
let fails = [], total = 0, steps = 0, perTpl = {};
function fail(q, msg) { if (fails.length < 25) fails.push(`[L${q.lvl} ${q.tpl}] ${msg}`); }
function texts(q) { const out = [q.title, q.ctx, q.why, q.tip, q.event || '']; q.steps.forEach(s => { out.push(s.p); (s.o || []).forEach(o => { out.push(o.t); if (o.e) out.push(o.e); }); }); return out; }
function nums(q) { const v = []; if (q.data.rows) q.data.rows.forEach(r => { if (r.v !== null) v.push(r.v); }); if (q.data.after) v.push(...q.data.after); if (q.data.miss != null) v.push(q.data.miss); if (q.kpi) ['mean', 'median', 'mode'].forEach(k => { if (q.kpi[k] != null) v.push(q.kpi[k]); }); if (q.data.cats) q.data.cats.forEach(c => v.push(c.c)); return v; }

for (let lv = 1; lv <= 4; lv++) {
  let n = 0, s0 = 1000 * lv;
  while (n < 20000) {
    const ses = GEN.session(lv, 20, s0++);
    if (ses.length !== 20) { fails.push(`L${lv} session length ${ses.length}`); break; }
    const sigs = new Set(ses.map(q => q.sig)), full = new Set(ses.map(q => JSON.stringify(q.data) + q.steps.map(s => s.p).join()));
    if (sigs.size !== 20 || full.size !== 20) fail(ses[0], 'duplicate inside session');
    for (const q of ses) {
      n++; total++; perTpl[q.tpl] = (perTpl[q.tpl] || 0) + 1;
      if (q.lvl !== lv) fail(q, 'wrong level');
      texts(q).forEach(t => { if (typeof t !== 'string' || BAD.test(t)) fail(q, 'bad text: ' + String(t).slice(0, 80)); });
      nums(q).forEach(x => { if (!Number.isInteger(x) || x < 0) fail(q, 'non-integer / negative value ' + x); else if (x >= 100 && x % 5) fail(q, 'not round ' + x); });
      if (!q.steps.length) fail(q, 'no steps');
      // רמת החשיבה: כל שלב
      for (const st of q.steps) {
        steps++;
        if (st.k === 'choice') {
          const o = st.o, ok = o.filter(x => x.ok);
          if (o.length < 2) fail(q, 'less than 2 options: ' + st.p);
          if (ok.length !== 1) fail(q, 'ok count ' + ok.length + ' in ' + st.p);
          if (new Set(o.map(x => String(x.v))).size !== o.length) fail(q, 'dup option values');
          if (new Set(o.map(x => x.t)).size !== o.length) fail(q, 'dup option texts');
          o.forEach(x => { if (!x.ok && !x.e) fail(q, 'wrong option without feedback'); if (typeof x.v === 'number' && (!Number.isInteger(x.v) || x.v < 0)) fail(q, 'option value ' + x.v); });
          const ex = expect(st.c);
          if (st.c.op !== 'fixed') {
            if (ex === undefined) fail(q, 'no checker for ' + st.c.op);
            else if (ok[0] && String(ok[0].v) !== String(ex)) fail(q, `wrong answer ${st.c.op}: ok=${ok[0].v} expected=${ex}`);
            if (typeof ex === 'number' && !Number.isInteger(ex)) fail(q, 'answer not integer ' + ex);
          }
        } else if (st.k === 'tap') {
          const c = st.c;
          if (st.want === 'mode') { const m = mode(c.a); if (m === null || m !== c.ans) fail(q, 'mode ' + m + ' vs ' + c.ans); }
          else if (st.want === 'mid') { if (c.a.length % 2 !== 1 || med(c.a) !== c.ans) fail(q, 'mid'); }
          else if (st.want === 'mid2') { const s = srt(c.a), L = s.length; if (L % 2 || s[L / 2 - 1] !== c.ans[0] || s[L / 2] !== c.ans[1] || !Number.isInteger((c.ans[0] + c.ans[1]) / 2)) fail(q, 'mid2'); }
          else fail(q, 'unknown tap');
          // הנתונים בדוח הם אותם נתונים
          const rv = q.data.rows.map(r => r.v);
          if (JSON.stringify(srt(rv)) !== JSON.stringify(srt(c.a))) fail(q, 'tap data != rows');
        } else if (st.k === 'sort') {
          if (!q.data.rows || q.data.sorted) fail(q, 'sort step on sorted/no rows');
        } else fail(q, 'unknown step ' + st.k);
      }
      // ממוצע/חציון/שכיח שמוצגים בלוחות
      if (q.kpi && q.data.rows && !q.data.miss && q.data.add === undefined) {
        const rv = q.data.rows.map(r => r.v);
        if (q.kpi.mean != null && q.kpi.mean !== mean(rv)) fail(q, 'kpi mean');
        if (q.kpi.median != null && q.kpi.median !== med(rv)) fail(q, 'kpi median');
        if (q.kpi.mode != null && q.kpi.mode !== mode(rv)) fail(q, 'kpi mode');
      }
      if (q.data.miss != null && !q.data.addMiss) { const rv = q.data.rows.filter(r => r.v !== null).map(r => r.v).concat([q.data.miss]); if (q.kpi && q.kpi.mean !== mean(rv)) fail(q, 'reverse mean'); }
      if (q.data.addMiss) { const rv = q.data.rows.map(r => r.v).concat([q.data.miss]); const st0 = q.steps[0].c; if (mean(rv) !== st0.a) fail(q, 'raiseBy mean ' + mean(rv) + ' vs ' + st0.a); }
      if (q.data.t === 'cmp') { const A = q.data.A, B = q.data.B; if ((A.k * 100) % A.T || (B.k * 100) % B.T || B.k <= A.k) fail(q, 'cmp data'); }
    }
  }
}
console.log('questions:', total, 'steps:', steps);
console.log('templates:', JSON.stringify(perTpl));
if (fails.length) { console.log('FAILURES:\n' + fails.join('\n')); process.exit(1); }
console.log('ALL CHECKS PASSED');
