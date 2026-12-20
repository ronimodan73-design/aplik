/* ---- קישור תלמיד לנושא · זוויות כיתה ז׳ · ערכה: רוני מודן · שחקים ----
   קישור אחד לכל נושא: 1 סרטון · 2 דף מונפש (3 רמות) · 3 תרגול (★ ★★ ★★★ + חשיבה הפוכה, "הראה לי") · 4 בחני את עצמך.
   הדף נבנה מ־window.TOPIC (bisector | adjacent | vertical | triangle | mix). לוח גיר כמו בסרטונים, בלי קול כברירת מחדל. */
(function () {
  'use strict';
  // ---------- tiny helpers ----------
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const m = (s) => `<span class="m" dir="ltr">${s}</span>`; // math / angle names always left-to-right
  const k = (s) => `<span class="k" dir="ltr">${s}</span>`; // the key number (yellow)
  const ang = (n) => `∢${n}`;
  const eq = (...a) => `<span class="eq" dir="ltr">${a.join('')}</span>`; // a whole equation stays left-to-right
  const fr = (a, b) => `<span class="fr" dir="ltr"><span>${a}</span><span>${b}</span></span>`;
  const D = '°';
  const COL = { chalk: '#1f2937', yel: '#b45309', blue: '#2f6fa8', sal: '#b42318', green: '#1f7a3f', dim: 'rgba(31,41,55,.22)' };
  const R2D = Math.PI / 180;

  // ---------- figures (SVG) ----------
  // rays fig: {B:[x,y], rays:[{a, name, col, len, dash}], arcs:[{id, a1, a2, r, col, txt, base}], right:[{a1,a2}]}
  // tri fig:  {tri:{al, be}, arcs:[{id, at:'A'|'B'|'C'|'X', col, txt, base}], ext:true}
  const P = (B, a, r) => [B[0] + Math.cos(a * R2D) * r, B[1] - Math.sin(a * R2D) * r];
  function arcPath(B, r, a1, a2) {
    const [x1, y1] = P(B, a1, r), [x2, y2] = P(B, a2, r);
    const large = (a2 - a1) > 180 ? 1 : 0;
    return `M${B[0]},${B[1]} L${x1},${y1} A${r},${r} 0 ${large} 0 ${x2},${y2} Z`;
  }
  function arcLine(B, r, a1, a2) {
    const [x1, y1] = P(B, a1, r), [x2, y2] = P(B, a2, r);
    return `M${x1},${y1} A${r},${r} 0 ${(a2 - a1) > 180 ? 1 : 0} 0 ${x2},${y2}`;
  }
  function tag(x, y, txt, col, size = 30) {
    const w = String(txt).length * size * 0.58 + 16;
    return `<g class="tg"><rect x="${x - w / 2}" y="${y - size * 0.72}" width="${w}" height="${size * 1.3}" rx="9" fill="#f6f1e7" opacity=".92"/><text x="${x}" y="${y + size * 0.3}" fill="${col}" font-size="${size}" text-anchor="middle" direction="ltr">${txt}</text></g>`;
  }
  function figSVG(f, shown) {
    if (!f) return '';
    const lbl = (a) => (shown && shown.has('ans') && a.ans ? a.ans : a.txt);
    const vis = (a) => a.base || (shown && shown.has(a.id));
    let s = '';
    if (f.tri) return triSVG(f, vis, lbl);
    const B = f.B || [300, 300];
    for (const a of f.arcs || []) if (vis(a)) s += `<path d="${arcPath(B, a.r, a.a1, a.a2)}" fill="${a.col}" fill-opacity=".28"/><path d="${arcLine(B, a.r, a.a1, a.a2)}" stroke="${a.col}" stroke-width="5" fill="none"/>`;
    for (const r of f.rays) {
      const [x, y] = P(B, r.a, r.len || 230);
      s += `<line x1="${B[0]}" y1="${B[1]}" x2="${x}" y2="${y}" stroke="${r.col || COL.chalk}" stroke-width="${r.col ? 7 : 6}" stroke-linecap="round" ${r.dash ? 'stroke-dasharray="4 14"' : ''}/>`;
      const [lx, ly] = P(B, r.a, (r.len || 230) + 30);
      if (r.name) s += `<text x="${lx}" y="${ly + 11}" fill="${r.col || COL.chalk}" font-size="32" text-anchor="middle">${r.name}</text>`;
    }
    for (const q of f.right || []) if (!q.id || vis(q)) { const t = 30; const [x1, y1] = P(B, q.a1, t), [x3, y3] = P(B, q.a2, t); s += `<path d="M${x1},${y1} L${x1 + x3 - B[0]},${y1 + y3 - B[1]} L${x3},${y3}" stroke="${COL.chalk}" stroke-width="4" fill="none"/>`; }
    s += `<text x="${B[0] + (f.bdx || 0)}" y="${B[1] + 44}" fill="${COL.chalk}" font-size="32" text-anchor="middle">B</text>`;
    for (const a of f.arcs || []) if (vis(a) && lbl(a)) { const [x, y] = P(B, (a.a1 + a.a2) / 2 + (a.dt || 0), a.r + (a.lr || 44)); s += tag(x, y, lbl(a), a.ans && shown && shown.has('ans') ? COL.yel : a.col); }
    return `<svg viewBox="0 0 600 ${f.h || 400}" class="fig">${s}</svg>`;
  }
  function triPts(al, be) {
    let base = 380;
    let t = (base * Math.sin(be * R2D)) / Math.sin((al + be) * R2D);
    const hgt = t * Math.sin(al * R2D);
    if (hgt > 270) { const f = 270 / hgt; base *= f; t *= f; } // tall triangle: shrink so C stays on screen
    const x0 = 300 - base / 2 - 10;
    const A = [x0, 330], Bp = [x0 + base, 330];
    return { A, B: Bp, C: [A[0] + t * Math.cos(al * R2D), A[1] - t * Math.sin(al * R2D)] };
  }
  const dir = (P1, P2) => Math.atan2(-(P2[1] - P1[1]), P2[0] - P1[0]) / R2D;
  function span(V, A, Bq) { let a = dir(V, A), b = dir(V, Bq); let d = ((b - a) % 360 + 360) % 360; if (d > 180) { [a, b] = [b, a]; d = 360 - d; } return [a, a + d]; }
  function triSVG(f, vis, lbl) {
    const { A, B, C } = triPts(f.tri.al, f.tri.be);
    let s = '';
    const corner = { A: [A, B, C], B: [B, C, A], C: [C, A, B] };
    const X = [B[0] + 110, B[1]];
    if (f.ext) corner.X = [B, X, C];
    for (const a of f.arcs || []) if (vis(a)) { const [V, p, q] = corner[a.at]; const [a1, a2] = span(V, p, q); const r = a.r || (a.at === 'X' ? 60 : 46); s += `<path d="${arcPath(V, r, a1, a2)}" fill="${a.col}" fill-opacity=".3"/><path d="${arcLine(V, r, a1, a2)}" stroke="${a.col}" stroke-width="5" fill="none"/>`; }
    s += `<path d="M${A} L${B} L${C} Z" stroke="${COL.chalk}" stroke-width="6" fill="none" stroke-linejoin="round"/>`;
    if (f.ext) s += `<line x1="${B[0]}" y1="${B[1]}" x2="${X[0]}" y2="${X[1]}" stroke="${COL.chalk}" stroke-width="5" stroke-dasharray="4 13"/><text x="${X[0] + 24}" y="${X[1] + 11}" fill="${COL.chalk}" font-size="32">D</text>`;
    if (f.rightC) { const t = 26, u = (P1) => { const dx = P1[0] - C[0], dy = P1[1] - C[1], n = Math.hypot(dx, dy); return [C[0] + dx / n * t, C[1] + dy / n * t]; }; const p1 = u(A), p3 = u(B); s += `<path d="M${p1} L${p1[0] + p3[0] - C[0]},${p1[1] + p3[1] - C[1]} L${p3}" stroke="${COL.sal}" stroke-width="4" fill="none"/>`; }
    const out = (V, p, q, d) => { const [a1, a2] = span(V, p, q); return P(V, (a1 + a2) / 2 + 180, d); };
    const lab = (n, V, p, q) => { const [x, y] = out(V, p, q, 30); s += `<text x="${x}" y="${y + 11}" fill="${COL.chalk}" font-size="32" text-anchor="middle">${n}</text>`; };
    lab('A', A, B, C); lab('B', B, C, A); lab('C', C, A, B);
    for (const a of f.arcs || []) if (vis(a) && lbl(a)) { const [V, p, q] = corner[a.at]; const [a1, a2] = span(V, p, q); const [x, y] = P(V, (a1 + a2) / 2, (a.at === 'X' ? 60 : 46) + 46); s += tag(x, y, lbl(a), a.col, 28); }
    return `<svg viewBox="0 0 600 ${f.h || 380}" class="fig">${s}</svg>`;
  }

  // ---------- figure builders per topic ----------
  // bisector: angle of W° from C (0°) to A (W°), bisector BD
  function figBis({ W, whole, upper, lower, showBis = true, dAt, wAns }) {
    const B = [W > 90 ? 330 : 200, 330], dd = dAt == null ? W / 2 : dAt;
    const rays = [{ a: 0, name: 'C' }, { a: W, name: 'A' }];
    if (showBis) rays.push({ a: dd, name: 'D', col: COL.sal, len: 250 });
    const arcs = [];
    if (whole) arcs.push({ id: 'w', a1: 0, a2: W, r: 150, col: COL.chalk, txt: whole, ans: wAns, base: true, lr: 40 });
    if (upper) arcs.push({ id: 'u', a1: dd, a2: W, r: 92, col: COL.blue, txt: upper.t, ans: upper.ans, base: upper.base, lr: 34 });
    if (lower) arcs.push({ id: 'l', a1: 0, a2: dd, r: 76, col: COL.yel, txt: lower.t, ans: lower.ans, base: lower.base, lr: 34 });
    return { B, rays, arcs };
  }
  // straight line A—B—D(… named per topic) with ray BC at c°
  function figLine({ c, left, right, names = ['A', 'D', 'C'], extra }) {
    const B = [300, 320];
    const rays = [{ a: 180, name: names[0] }, { a: 0, name: names[1] }, { a: c, name: names[2] }];
    if (extra) rays.push(...extra.rays);
    const arcs = [];
    if (right) arcs.push({ id: 'r', a1: 0, a2: c, r: 80, col: COL.yel, txt: right.t, ans: right.ans, base: right.base });
    if (left) arcs.push({ id: 'l', a1: c, a2: 180, r: 110, col: COL.blue, txt: left.t, ans: left.ans, base: left.base });
    if (extra && extra.arcs) arcs.push(...extra.arcs);
    return { B, rays, arcs, h: 380 };
  }
  // two lines crossing: AC fixed (A 160°, C −20°), DE with D at d°
  function figCross({ d, labels }) {
    const B = [300, 210];
    const rays = [{ a: 160, name: 'A', len: 220 }, { a: -20, name: 'C', len: 220 }, { a: d, name: 'D', len: 200 }, { a: d + 180, name: 'E', len: 200 }];
    const parts = { DBC: [-20, d, COL.yel, 62], ABE: [160, d + 180, COL.yel, 62], ABD: [d, 160, COL.blue, 84], CBE: [d + 180, 340, COL.blue, 84] };
    const arcs = [];
    for (const [n, v] of Object.entries(labels)) { const [a1, a2, col, r] = parts[n]; arcs.push({ id: n, a1, a2, r, col, txt: v.t, ans: v.ans, base: v.base, lr: 38 }); }
    return { B, rays, arcs, h: 420, bdx: 26 };
  }

  // ---------- question bank (generators) ----------
  // every question: {lvl:'★'|'★★'|'★★★'|'הפוכה', skill, q:[html lines], fig, kind:'num'|'choice', ans, choices?, steps:[{say, why, show:[ids]}]}
  const T = {};
  T.bisector = {
    name: 'חוצה זווית', vid: 'vid/bisector.mp4',
    skills: { half: 'מוצאים חצי: מחלקים ב־2', whole: 'מוצאים את כל הזווית: כופלים ב־2', adj: 'חוצה של זווית צמודה', rev: 'מזהים חוצה זווית' },
    gen: {
      '★'() {
        const W = pick([60, 70, 80, 90, 100, 110, 120, 130, 140]), h = W / 2;
        return { lvl: '★', skill: 'half', q: [`BD חוצה את ${m(ang('ABC'))}`, m(`${ang('ABC')} = ${W}${D}`), `מה גודל ${m(ang('ABD'))}?`], kind: 'num', ans: h,
          hints: { [W]: 'זו כל הזווית. BD חוצה אותה, לכן מחלקים ב־2', [2 * W]: 'כפלתם. חצי? מחלקים ב־2' },
          fig: figBis({ W, whole: W + D, upper: { t: '?', ans: h + D, base: true } }),
          steps: [{ say: `BD חוצה את ${m(ang('ABC'))}`, why: 'חוצה = מחלק ל־2 חלקים שווים' }, { say: eq(m(`${ang('ABD')} = `) + fr(W + D, 2) + m(' = ') + k(h + D)), why: 'שני חלקים שווים, לכן מחלקים ב־2', show: ['u'] }] };
      },
      '★★'() {
        const h = pick([20, 25, 30, 35, 40, 45, 50, 55, 60, 65]), W = 2 * h;
        return { lvl: '★★', skill: 'whole', q: [`BD חוצה את ${m(ang('ABC'))}`, m(`${ang('ABD')} = ${h}${D}`), `מה גודל ${m(ang('ABC'))}?`], kind: 'num', ans: W,
          hints: { [h]: 'זה רק החצי. כל הזווית היא 2 חצאים', [h / 2]: 'חילקתם. כאן כופלים ב־2' },
          fig: figBis({ W, whole: '?', wAns: W + D, upper: { t: h + D, base: true }, lower: { t: h + D } }),
          steps: [{ say: m(`${ang('ABD')} = ${h}${D}`), why: 'זה חצי מהזווית' }, { say: 'הזווית כולה היא 2 חצאים', why: 'החוצה חילק אותה ל־2 חלקים שווים', show: ['l'] }, { say: eq(m(`${ang('ABC')} = 2 × ${h}${D} = `) + k(W + D)), why: 'שלם = 2 × חצי' }] };
      },
      '★★★'() {
        const a = pick([100, 110, 120, 130, 140]), e = 180 - a, h = e / 2;
        const f = figLine({ c: e, names: ['A', 'E', 'C'], left: { t: a + D, base: true }, extra: { rays: [{ a: h, name: 'F', col: COL.sal, len: 250 }], arcs: [{ id: 'h', a1: 0, a2: h, r: 70, col: COL.yel, txt: '?', ans: h + D, base: true, lr: 40 }] } });
        return { lvl: '★★★', skill: 'adj', q: [`${m(ang('ABC'))} ו־${m(ang('CBE'))} צמודות`, m(`${ang('ABC')} = ${a}${D}`), `BF חוצה את ${m(ang('CBE'))}`, `מה גודל ${m(ang('FBE'))}?`], kind: 'num', ans: h, fig: f, hints: { [e]: `זו כל ${ang('CBE')}. BF חוצה אותה, לכן מחלקים ב־2`, [a / 2]: `קודם מוצאים את ${ang('CBE')}: מה חסר עד 180°` },
          steps: [{ say: m(`${ang('CBE')} = 180${D} − ${a}${D} = ${e}${D}`), why: 'צמודות: יחד 180°' }, { say: eq(m(`${ang('FBE')} = `) + fr(e + D, 2) + m(' = ') + k(h + D)), why: 'BF חוצה, לכן מחלקים ב־2' }] };
      },
      'הפוכה'() {
        if (Math.random() < 0.5) {
          const x = pick([25, 30, 35, 40, 45]), y = pick([x, x, x + 10, x - 5]);
          const yes = x === y;
          return { lvl: 'הפוכה', skill: 'rev', q: [m(`${ang('ABD')} = ${x}${D}`), m(`${ang('DBC')} = ${y}${D}`), `האם BD חוצה את ${m(ang('ABC'))}?`], kind: 'choice', choices: ['כן', 'לא'], ans: yes ? 'כן' : 'לא',
            fig: figBis({ W: x + y, dAt: y, upper: { t: x + D, base: true }, lower: { t: y + D, base: true } }),
            steps: [{ say: 'חוצה זווית = 2 חלקים שווים', why: 'בודקים אם שני החלקים שווים' }, { say: yes ? `${m(x + D + ' = ' + y + D)}, לכן ${k('כן')}` : `${m(x + D + ' ≠ ' + y + D)}, לכן ${k('לא')}`, why: yes ? 'החלקים שווים' : 'החלקים לא שווים' }] };
        }
        const good = m(`${ang('ABD')} = ${ang('DBC')}`);
        return { lvl: 'הפוכה', skill: 'rev', q: [`מה מוכיח ש־BD חוצה את ${m(ang('ABC'))}?`], kind: 'choice', choices: shuffle([good, m(`${ang('ABD')} + ${ang('DBC')} = 180${D}`), m(`${ang('ABC')} = 90${D}`)]), ans: good,
          fig: figBis({ W: 80, showBis: true }),
          steps: [{ say: 'חוצה זווית = מחלק ל־2 חלקים שווים', why: 'זו ההגדרה' }, { say: `לכן צריך להראות: ${good}`, why: 'שני החלקים שווים' }] };
      },
    },
  };

  T.adjacent = {
    name: 'זוויות צמודות', vid: 'vid/adjacent.mp4',
    skills: { other: 'משלימים ל־180°', parts: 'חלקים שווים של 180°', beh: 'מה קורה כשזווית משתנה', rev: 'מזהים זוויות צמודות' },
    gen: {
      '★'() {
        const a = pick([110, 120, 130, 140, 150, 100, 70, 60, 50]), c = 180 - a;
        return { lvl: '★', skill: 'other', q: [`${m(ang('ABC'))} ו־${m(ang('CBD'))} צמודות`, m(`${ang('ABC')} = ${a}${D}`), `מה גודל ${m(ang('CBD'))}?`], kind: 'num', ans: c,
          hints: { [a]: 'זו הזווית שנתונה. מה חסר עד 180°?', [90 - a]: 'צמודות משלימות ל־180°, לא ל־90°' },
          fig: figLine({ c, left: { t: a + D, base: true }, right: { t: '?', ans: c + D, base: true } }),
          steps: [{ say: 'צמודות: יחד 180°', why: 'השוקיים שאינן משותפות יוצרות קו ישר' }, { say: eq(m(`${ang('CBD')} = 180${D} − ${a}${D} = `) + k(c + D)), why: 'מה שחסר עד 180°' }] };
      },
      '★★'() {
        const kk = pick([1, 2, 3, 4, 5]), p = 180 / (kk + 1);
        const q = kk === 1 ? [`${m(ang('ABC'))} ו־${m(ang('CBD'))} צמודות`, 'והן שוות זו לזו', `מה גודל ${m(ang('CBD'))}?`] : [`${m(ang('ABC'))} ו־${m(ang('CBD'))} צמודות`, `${m(ang('ABC'))} גדולה פי ${kk} מ־${m(ang('CBD'))}`, `מה גודל ${m(ang('CBD'))}?`];
        return { lvl: '★★', skill: 'parts', q, kind: 'num', ans: p, hints: { [180 / kk]: `יש ${kk + 1} חלקים שווים, לא ${kk}`, [180 - p]: `זו הזווית הגדולה. שאלו על ${ang('CBD')}` },
          fig: figLine({ c: p, left: { t: '?', ans: (180 - p) + D, base: true }, right: { t: '?', ans: p + D, base: true } }),
          steps: [{ say: `יש ${kk + 1} חלקים שווים` + (kk > 1 ? ` (${kk} ועוד 1)` : ''), why: 'כל חלק בגודל של ' + m(ang('CBD')) }, { say: eq(m(`${ang('CBD')} = `) + fr('180' + D, kk + 1) + m(' = ') + k(p + D)), why: 'יחד 180°, מחלקים לחלקים השווים' }] };
      },
      '★★★'() {
        const d = pick([10, 15, 20, 25, 30]), up = Math.random() < 0.5;
        const ch = [`${m(ang('CBD'))} קטנה ב־${d}${D}`, `${m(ang('CBD'))} גדלה ב־${d}${D}`, `${m(ang('CBD'))} לא משתנה`];
        const ans = up ? ch[0] : ch[1];
        return { lvl: '★★★', skill: 'beh', q: [`${m(ang('ABC'))} ו־${m(ang('CBD'))} צמודות`, `${m(ang('ABC'))} ${up ? 'גדלה' : 'קטנה'} ב־${d}${D}`, `מה קורה ל־${m(ang('CBD'))}?`], kind: 'choice', choices: shuffle(ch), ans,
          fig: figLine({ c: 60, left: { t: '', base: true }, right: { t: '?', base: true } }),
          steps: [{ say: 'יחד הן תמיד 180°', why: 'הסכום לא משתנה' }, { say: `אחת ${up ? 'גדלה' : 'קטנה'} ב־${m(d + D)}, לכן השנייה ${k(up ? 'קטנה' : 'גדלה')} ב־${m(d + D)}`, why: 'כדי שהסכום יישאר 180°' }] };
      },
      'הפוכה'() {
        const a = pick([100, 110, 120, 130]), b = pick([180 - a, 180 - a, 180 - a + 10, 180 - a - 20]);
        const yes = a + b === 180;
        return { lvl: 'הפוכה', skill: 'rev', q: [m(`${ang('ABC')} = ${a}${D}`), m(`${ang('CBD')} = ${b}${D}`), 'האם הן יכולות להיות זוויות צמודות?'], kind: 'choice', choices: ['כן', 'לא'], ans: yes ? 'כן' : 'לא',
          fig: figLine({ c: 60, left: { t: '', base: true }, right: { t: '', base: true } }),
          steps: [{ say: 'צמודות: יחד בדיוק 180°', why: 'בודקים את הסכום' }, { say: m(`${a}${D} + ${b}${D} = ${a + b}${D}`) + `, לכן ${k(yes ? 'כן' : 'לא')}`, why: yes ? 'הסכום 180°' : 'הסכום לא 180°' }] };
      },
    },
  };

  T.vertical = {
    name: 'זוויות קודקודיות', vid: 'vid/vertical.mp4',
    skills: { same: 'קודקודיות שוות', nb: 'הזווית שליד: משלימים ל־180°', sum: 'סכום של שתי קודקודיות', rev: 'מזהים קודקודיות' },
    gen: {
      '★'() {
        const x = pick([40, 50, 60, 70, 80, 100, 110]);
        return { lvl: '★', skill: 'same', hints: { [180 - x]: `זו הזווית שליד. ${ang('ABE')} מול ${ang('DBC')}, לכן הן שוות` }, q: ['הישרים AC ו־DE נחתכים בנקודה B', m(`${ang('DBC')} = ${x}${D}`), `מה גודל ${m(ang('ABE'))}?`], kind: 'num', ans: x,
          fig: figCross({ d: x - 20, labels: { DBC: { t: x + D, base: true }, ABE: { t: '?', ans: x + D, base: true } } }),
          steps: [{ say: `${m(ang('ABE'))} מול ${m(ang('DBC'))}`, why: 'זו מול זו = קודקודיות' }, { say: eq(m(`${ang('ABE')} = `) + k(x + D)), why: 'זוויות קודקודיות שוות' }] };
      },
      '★★'() {
        const x = pick([40, 50, 60, 70, 80, 100]), y = 180 - x;
        return { lvl: '★★', skill: 'nb', hints: { [x]: `${ang('ABD')} ליד ${ang('DBC')}, לא מולה. משלימים ל־180°` }, q: ['הישרים AC ו־DE נחתכים בנקודה B', m(`${ang('DBC')} = ${x}${D}`), `מה גודל ${m(ang('ABD'))}?`], kind: 'num', ans: y,
          fig: figCross({ d: x - 20, labels: { DBC: { t: x + D, base: true }, ABD: { t: '?', ans: y + D, base: true } } }),
          steps: [{ say: `${m(ang('ABD'))} ליד ${m(ang('DBC'))}`, why: 'זו ליד זו = צמודות, יחד 180°' }, { say: eq(m(`${ang('ABD')} = 180${D} − ${x}${D} = `) + k(y + D)), why: 'מה שחסר עד 180°' }] };
      },
      '★★★'() {
        const s = pick([60, 80, 100, 120, 140]), x = s / 2;
        return { lvl: '★★★', skill: 'sum', hints: { [s]: 'זה הסכום של שתיהן. קודקודיות שוות, לכן כל אחת חצי' }, q: ['הישרים AC ו־DE נחתכים בנקודה B', `${m(ang('DBC'))} ו־${m(ang('ABE'))} קודקודיות`, `יחד הן ${m(s + D)}`, `מה גודל ${m(ang('DBC'))}?`], kind: 'num', ans: x,
          fig: figCross({ d: x - 20, labels: { DBC: { t: '?', ans: x + D, base: true }, ABE: { t: '?', ans: x + D, base: true } } }),
          steps: [{ say: 'קודקודיות שוות', why: 'לכן הסכום מתחלק ל־2 חלקים שווים' }, { say: eq(m(`${ang('DBC')} = `) + fr(s + D, 2) + m(' = ') + k(x + D)), why: '2 זוויות שוות, מחלקים ב־2' }] };
      },
      'הפוכה'() {
        const x = pick([40, 50, 60, 70]), y = pick([x, x + 10, x + 20, x]);
        const yes = x === y;
        return { lvl: 'הפוכה', skill: 'rev', q: [`${m(ang('DBC'))} ו־${m(ang('ABE'))} קודקודיות`, `האם ייתכן ש־${m(ang('DBC') + ' = ' + x + D)} ו־${m(ang('ABE') + ' = ' + y + D)}?`], kind: 'choice', choices: ['כן', 'לא'], ans: yes ? 'כן' : 'לא',
          fig: figCross({ d: 40, labels: { DBC: { t: '', base: true }, ABE: { t: '', base: true } } }),
          steps: [{ say: 'קודקודיות תמיד שוות', why: 'שתיהן משלימות את אותה זווית ל־180°' }, { say: yes ? `${m(x + D + ' = ' + y + D)}, לכן ${k('כן')}` : `${m(x + D + ' ≠ ' + y + D)}, לכן ${k('לא')}`, why: yes ? 'הן שוות' : 'הן לא שוות' }] };
      },
    },
  };

  T.triangle = {
    name: 'סכום זוויות במשולש', vid: 'vid/triangle.mp4',
    skills: { third: 'הזווית השלישית: מה שחסר עד 180°', right: 'משולש ישר זווית', ext: 'זווית צמודה לזווית במשולש', rev: 'מזהים משולש אפשרי', eq: 'משולש שכל זוויותיו שוות: מחלקים ב־3' },
    gen: {
      '★'() {
        const a = pick([40, 50, 60, 70]), b = pick([45, 55, 65, 75]), c = 180 - a - b;
        return { lvl: '★', skill: 'third', q: [m(`${ang('A')} = ${a}${D}, ${ang('B')} = ${b}${D}`), `מה גודל ${m(ang('C'))}?`], kind: 'num', ans: c,
          fig: { tri: { al: a, be: b }, arcs: [{ at: 'A', col: COL.yel, txt: a + D, base: true }, { at: 'B', col: COL.blue, txt: b + D, base: true }, { id: 'c', at: 'C', col: COL.sal, txt: '?', ans: c + D, base: true }] },
          hints: { [a + b]: 'זה הסכום של שתי הזוויות. מה חסר עד 180°?', [180 - a]: `שכחתם את ${ang('B')}` },
          steps: [{ say: m(`${a}${D} + ${b}${D} = ${a + b}${D}`), why: 'מחברים את מה שידוע' }, { say: eq(m(`${ang('C')} = 180${D} − ${a + b}${D} = `) + k(c + D)), why: 'סכום הזוויות במשולש 180°' }] };
      },
      '★★'() {
        if (Math.random() < 0.3) return { lvl: '★★', skill: 'eq', hints: { 90: 'יש 3 זוויות שוות, לא 2: מחלקים ב־3' }, q: ['במשולש ABC כל הזוויות שוות', `מה גודל ${m(ang('A'))}?`], kind: 'num', ans: 60,
          fig: { tri: { al: 60, be: 60 }, arcs: [{ at: 'A', col: COL.yel, txt: '?', ans: '60' + D, base: true }, { at: 'B', col: COL.yel, base: true }, { at: 'C', col: COL.yel, base: true }] },
          steps: [{ say: '3 זוויות שוות, יחד 180°', why: 'סכום הזוויות במשולש' }, { say: eq(m(`${ang('A')} = `) + fr('180' + D, 3) + m(' = ') + k('60' + D)), why: '3 חלקים שווים' }] };
        const a = pick([25, 30, 35, 40, 50, 55, 60]), b = 90 - a;
        return { lvl: '★★', skill: 'right', q: [`משולש ישר זווית: ${m(ang('C') + ' = 90' + D)}`, m(`${ang('A')} = ${a}${D}`), `מה גודל ${m(ang('B'))}?`], kind: 'num', ans: b,
          fig: { tri: { al: a, be: b }, rightC: true, arcs: [{ at: 'A', col: COL.yel, txt: a + D, base: true }, { at: 'B', col: COL.blue, txt: '?', ans: b + D, base: true }] }, hints: { [180 - a]: 'שכחתם את הזווית הישרה, 90°', [a]: 'זו הזווית שנתונה. מחפשים את השלישית' },
          steps: [{ say: m(`90${D} + ${a}${D} = ${90 + a}${D}`), why: 'מחברים את מה שידוע' }, { say: eq(m(`${ang('B')} = 180${D} − ${90 + a}${D} = `) + k(b + D)), why: 'סכום הזוויות במשולש 180°' }] };
      },
      '★★★'() {
        const a = pick([40, 50, 60]), c = pick([60, 70, 80]), b = 180 - a - c, x = a + c;
        return { lvl: '★★★', skill: 'ext', q: [m(`${ang('A')} = ${a}${D}, ${ang('C')} = ${c}${D}`), 'D על המשך הצלע AB', `מה גודל ${m(ang('CBD'))}?`], kind: 'num', ans: x,
          fig: { tri: { al: a, be: b }, ext: true, arcs: [{ at: 'A', col: COL.yel, txt: a + D, base: true }, { at: 'C', col: COL.sal, txt: c + D, base: true }, { id: 'b', at: 'B', col: COL.blue, txt: b + D }, { at: 'X', col: COL.chalk, txt: '?', ans: x + D, base: true }] }, hints: { [b]: `זו ${ang('ABC')} שבתוך המשולש. ${ang('CBD')} צמודה לה` },
          steps: [{ say: m(`${ang('ABC')} = 180${D} − ${a}${D} − ${c}${D} = ${b}${D}`), why: 'סכום הזוויות במשולש 180°', show: ['b'] }, { say: eq(m(`${ang('CBD')} = 180${D} − ${b}${D} = `) + k(x + D)), why: 'זוויות צמודות: יחד 180°' }] };
      },
      'הפוכה'() {
        const a = pick([50, 60, 70]), b = pick([40, 50, 60]), c0 = 180 - a - b, c = pick([c0, c0, c0 + 10, c0 - 10]);
        const yes = a + b + c === 180;
        return { lvl: 'הפוכה', skill: 'rev', q: ['האם יש משולש עם הזוויות', m(`${a}${D}, ${b}${D}, ${c}${D}`) + '?'], kind: 'choice', choices: ['כן', 'לא'], ans: yes ? 'כן' : 'לא',
          fig: { tri: { al: 60, be: 60 }, arcs: [] },
          steps: [{ say: 'במשולש: יחד בדיוק 180°', why: 'בודקים את הסכום' }, { say: m(`${a}${D} + ${b}${D} + ${c}${D} = ${a + b + c}${D}`) + `, לכן ${k(yes ? 'כן' : 'לא')}`, why: yes ? 'הסכום 180°' : 'הסכום לא 180°' }] };
      },
    },
  };

  // fixed worked examples for the animated page (one per level), built from the generators with fixed numbers
  function examples(topic) {
    const save = Math.random; let i = 0; const seq = [0.35, 0.6, 0.45, 0.3, 0.5, 0.55, 0.4, 0.62];
    Math.random = () => seq[i++ % seq.length];
    const e = ['★', '★★', '★★★'].map((l) => T[topic].gen[l]());
    Math.random = save; return e;
  }

  // ---------- speech (off by default) ----------
  let voiceOn = false;
  const plain = (html) => { const d = el('div', null, html); return d.textContent.replace(/∢/g, 'זווית ').replace(/°/g, ' מעלות').replace(/×/g, ' כפול ').replace(/−/g, ' פחות '); };
  function say(text, done) {
    if (!voiceOn || !('speechSynthesis' in window)) return false;
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(plain(text)); u.lang = 'he-IL'; try { const vs = speechSynthesis.getVoices(), sc = (v) => !/^he|^iw/i.test(v.lang) ? -1 : 100 + (/Natural|Neural|Online|Enhanced|Premium/i.test(v.name) ? 40 : 0) + (/Google/i.test(v.name) ? 25 : 0) + (/Carmit|Asaf|Hila|Avri/i.test(v.name) ? 15 : 0); const bv = vs.filter((v) => sc(v) >= 0).sort((a, b) => sc(b) - sc(a))[0]; if (bv) u.voice = bv; } catch (e) {} u.rate = 0.95; if (done) { let fired = false; const f = () => { if (!fired) { fired = true; done(); } }; u.onend = f; u.onerror = f; setTimeout(f, 15000); } speechSynthesis.speak(u); return true; } catch (e) { return false; }
  }

  // ---------- board player ("מורה על הלוח": whole solution writes itself) ----------
  function board(host, item, { title } = {}) {
    host.innerHTML = '';
    if (title) host.append(el('div', 'btitle', title));
    const figBox = el('div', 'figbox'); host.append(figBox);
    const list = el('div', 'steps'); host.append(list);
    const shown = new Set();
    figBox.innerHTML = figSVG(item.fig, shown);
    let i = 0, timer;
    let alive = true;
    const next = () => {
      if (!alive) return;
      if (i >= item.steps.length) { shown.add('ans'); figBox.innerHTML = figSVG(item.fig, shown); replay.style.visibility = 'visible'; return; }
      const st = item.steps[i++];
      (st.show || []).forEach((id) => shown.add(id));
      figBox.innerHTML = figSVG(item.fig, shown);
      const row = el('div', 'step', `<div class="say">${st.say}</div><div class="why"><b>למה?</b> ${st.why}</div>`);
      list.append(row);
      const words = plain(st.say + ' ' + st.why).split(/\s+/).length;
      const spoken = say(st.say + '. ' + st.why, () => { timer = setTimeout(next, 900); });
      if (!spoken) timer = setTimeout(next, 3500 + 250 * words); // time to read for a weak reader
    };
    const replay = el('button', 'ghost', '↺ שוב');
    replay.style.visibility = 'hidden';
    replay.onclick = () => { alive = false; clearTimeout(timer); board(host, item, { title }); };
    host.append(replay);
    timer = setTimeout(next, 900);
    return () => { alive = false; clearTimeout(timer); };
  }

  // ---------- show-me overlay ----------
  function showMe(item) {
    const ov = el('div', 'ov'); const card = el('div', 'ovc');
    const x = el('button', 'x', '✕'); x.onclick = () => { stop(); ov.remove(); };
    card.append(x); const host = el('div'); card.append(host); ov.append(card); document.body.append(ov);
    const stop = board(host, item, { title: 'הראה לי: איך פותרים' });
  }

  // ---------- question card ----------
  // onDone(correct:boolean, firstTry:boolean)
  function questionCard(host, item, { test = false, onDone }) {
    host.innerHTML = '';
    if (window.ZAVIOT) window.ZAVIOT.cur = item;
    const hdr = el('div', 'qhdr'); hdr.append(el('div', 'lvl', item.lvl === 'הפוכה' ? 'חשיבה הפוכה' : 'רמה ' + item.lvl)); host.append(hdr);
    const fb = el('div', 'figbox', figSVG(item.fig, new Set())); host.append(fb);
    const qbox = el('div', 'q', item.q.map((l) => `<div>${l}</div>`).join('')); host.append(qbox);
    say(item.q.join('. '));
    const fbk = el('div', 'fbk'); host.append(fbk); let tries = 0, done = false;
    const show = el('button', 'ghost show', '👀 הראה לי'); show.onclick = () => showMe(item); hdr.append(show);
    if (test) show.style.visibility = 'hidden'; // in the self-test the solution opens only after answering
    const finish = (ok) => {
      done = true;
      fbk.className = 'fbk ' + (ok ? 'ok' : 'bad');
      fbk.innerHTML = ok ? '✓ נכון!' : 'התשובה הנכונה: ' + (item.kind === 'num' ? m(item.ans + D) : item.ans);
      if (!ok) show.classList.add('blink');
      show.style.visibility = 'visible';
      onDone(ok, tries === 1);
    };
    const check = (val) => {
      if (done) return;
      tries++;
      const ok = String(val) === String(item.ans);
      if (ok) return finish(true);
      if (test || tries >= 2) return finish(false);
      fbk.className = 'fbk bad'; fbk.innerHTML = (item.hints && item.hints[val]) ? item.hints[val] + '. נסו שוב' : 'עוד לא. ' + item.steps[0].why + '. נסו שוב';
      show.classList.add('blink');
    };
    if (item.kind === 'choice') {
      const ch = el('div', 'choices');
      item.choices.forEach((c) => { const b = el('button', 'ch', c); b.onclick = () => { if (done) return; ch.querySelectorAll('.ch').forEach((x) => x.classList.remove('sel')); b.classList.add('sel'); check(c); }; ch.append(b); });
      host.append(ch);
    } else {
      const disp = el('div', 'disp', '<span class="v" dir="ltr"></span><span class="deg">°</span>'); host.append(disp);
      const v = $('.v', disp); let val = '';
      const pad = el('div', 'pad');
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✓'].forEach((n) => {
        const b = el('button', n === '✓' ? 'pk go' : 'pk', n === '✓' ? 'בדיקה' : n);
        b.onclick = () => {
          if (done) return;
          if (n === '⌫') val = val.slice(0, -1);
          else if (n === '✓') { if (val) check(+val); return; }
          else if (val.length < 3) val += n;
          v.textContent = val;
        };
        pad.append(b);
      });
      host.append(pad);
    }
  }

  // ---------- the student flow ----------
  function practiceSet(topics) {
    const lv = ['★', '★', '★★', '★★', '★★★', '★★★', 'הפוכה', 'הפוכה'];
    return lv.map((l, i) => { const tp = topics[i % topics.length]; const it = T[tp].gen[l](); it.topic = tp; return it; });
  }
  function testSet(topics) {
    const lv = shuffle(['★', '★★', '★★★', 'הפוכה', '★', '★★', '★★★', 'הפוכה']);
    return lv.map((l) => { const tp = pick(topics); const it = T[tp].gen[l](); it.topic = tp; return it; });
  }

  function start() {
    const topic = window.TOPIC || 'bisector';
    const mix = topic === 'mix';
    const topics = mix ? ['bisector', 'adjacent', 'vertical', 'triangle'] : [topic];
    const name = mix ? 'כל נושאי הזוויות' : T[topic].name;
    document.title = name + ' · מתמטיקה ז׳ · שחקים';
    const app = el('div', 'app'); document.body.append(app);
    const top = el('div', 'top');
    const dots = el('div', 'dots');
    const spk = el('button', 'spk', '🔈'); spk.title = 'הקראה';
    spk.onclick = () => { voiceOn = !voiceOn; spk.textContent = voiceOn ? '🔊' : '🔈'; spk.classList.toggle('on', voiceOn); if (!voiceOn && 'speechSynthesis' in window) speechSynthesis.cancel(); };
    const logo = el('img', 'logo'); logo.src = '../logo.png'; logo.alt = 'שחקים';
    top.append(logo, el('div', 'tname', name), dots, spk);
    app.append(top);
    const what = el('div', 'what'); app.append(what);
    const main = el('div', 'main'); app.append(main);
    const bar = el('div', 'bar'); const big = el('button', 'big'); bar.append(big); app.append(bar);
    app.append(el('div', 'credit', 'ערכה: רוני מודן · שחקים'));

    const steps = mix ? ['דף מונפש', 'תרגול', 'בחנו את עצמכם'] : ['סרטון', 'דף מונפש', 'תרגול', 'בחנו את עצמכם'];
    const off = mix ? 1 : 0; // mix has no video step
    const setDots = (i) => { dots.innerHTML = ''; steps.forEach((nm, j) => { const b = el('button', j === i ? 'cur' : j < i ? 'past' : '', String(j + 1)); b.title = nm; b.setAttribute('aria-label', nm); b.onclick = () => go([sVideo, sBoard, sPractice, sTest][j + off]); dots.append(b); }); };
    let stopBoard = null;
    const go = (fn) => { if (stopBoard) stopBoard(); stopBoard = null; if ('speechSynthesis' in window) speechSynthesis.cancel(); main.innerHTML = ''; window.scrollTo(0, 0); fn(); };
    const setWhat = (t) => { what.innerHTML = '<b>מה עושים עכשיו?</b> ' + t; say(t); };
    const setBig = (t, fn, enabled = true) => { big.textContent = t; big.onclick = fn; big.disabled = !enabled; bar.style.display = enabled ? 'flex' : 'none'; };

    // 1 · video
    function sVideo() {
      setDots(0); setWhat('צופים בסרטון. אפשר לעצור ולחשוב.');
      const v = el('video'); v.src = T[topic].vid; v.controls = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'metadata';
      main.append(el('div', 'vidbox')); main.firstChild.append(v);
      setBig('המשך ←', () => { v.pause(); go(sBoard); });
    }
    // 2 · animated board, one example per level
    function sBoard() {
      setDots(1 - off);
      const ex = mix ? topics.map((tp) => examples(tp)[1]) : examples(topic); let i = 0; const last = ex.length - 1;
      const show = () => {
        setWhat(`דוגמה ${i + 1} מתוך ${ex.length}. רק מסתכלים: הלוח כותב לבד.`);
        const host = el('div', 'boardhost'); main.innerHTML = ''; main.append(host);
        stopBoard = board(host, ex[i], { title: `${mix ? T[topics[i]].name + ' · ' : 'דוגמה · '}רמה ${ex[i].lvl}<div class="bq">${ex[i].q.join(' · ')}</div>` });
        setBig(i < last ? 'לדוגמה הבאה ←' : 'מתרגלים ←', () => { if (stopBoard) stopBoard(); if (i < last) { i++; show(); } else go(sPractice); });
      };
      show();
    }
    // 3 · practice: ★ ★★ ★★★ + reverse, two tries, "show me"
    function sPractice() {
      setDots(2 - off);
      const set = practiceSet(topics); let i = 0;
      const show = () => {
        setWhat(`שאלה ${i + 1} מתוך ${set.length}. פותרים ולוחצים "בדיקה".`);
        const host = el('div', 'qhost'); main.innerHTML = ''; main.append(host);
        setBig('הבאה ←', null, false);
        questionCard(host, set[i], { onDone: () => setBig(i < set.length - 1 ? 'לשאלה הבאה ←' : 'בחנו את עצמכם ←', () => { if (i < set.length - 1) { i++; show(); } else go(sTest); }) });
      };
      show();
    }
    // 4 · self test with diagnosis
    function sTest() {
      setDots(3 - off);
      const set = testSet(topics); let i = 0, score = 0; const miss = [];
      const show = () => {
        setWhat(`בחנו את עצמכם: שאלה ${i + 1} מתוך ${set.length}. ניסיון אחד. ציון: ${score}`);
        const host = el('div', 'qhost'); main.innerHTML = ''; main.append(host);
        setBig('הבאה ←', null, false);
        questionCard(host, set[i], { test: true, onDone: (ok) => { if (ok) score++; else miss.push(set[i]); setWhat(`ציון עד עכשיו: ${score} מתוך ${i + 1}`); setBig(i < set.length - 1 ? 'לשאלה הבאה ←' : 'לתוצאה ←', () => { if (i < set.length - 1) { i++; show(); } else go(sEnd); }); } });
      };
      const sEnd = () => {
        const n = set.length;
        setWhat(score === n ? 'מושלם! סיימתם.' : score >= 6 ? 'כמעט! הנה מה שכדאי לחזור עליו.' : 'יופי שניסיתם! הנה מה שכדאי לחזור עליו.');
        const box = el('div', 'endbox', `<div class="score">${score} מתוך ${n}</div>`);
        if (miss.length) {
          box.append(el('div', 'rep', 'מה עוד לא יושב:'));
          const seen = new Set();
          miss.forEach((it) => {
            const key = it.topic + it.skill; if (seen.has(key)) return; seen.add(key);
            const b = el('button', 'skill', `${mix ? T[it.topic].name + ': ' : ''}${T[it.topic].skills[it.skill]} <span>▶ הסבר מונפש</span>`);
            b.onclick = () => showMe(it); box.append(b);
          });
        } else box.append(el('div', 'rep', 'כל הכבוד! כל המיומנויות יושבות.'));
        main.append(box);
        setBig('סיימתי ✓ חזרה לשיעור', () => { main.innerHTML = '<div class="bye">כל הכבוד! 🌟<br>אפשר לחזור לשיעור.</div>'; what.innerHTML = ''; bar.style.display = 'none'; });
      };
      show();
    }
    go(mix ? sBoard : sVideo);
  }

  // ---------- style ----------
  const css = `
@font-face{font-family:Fr;src:url(fonts/fredoka-hebrew-600-normal.woff2) format('woff2');unicode-range:U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F}
@font-face{font-family:Fr;src:url(fonts/fredoka-latin-600-normal.woff2) format('woff2')}
*{box-sizing:border-box}html,body{margin:0;background:#fffdf8}
body{font-family:Fr,Assistant,Arial,sans-serif;color:#1f2937;direction:rtl;-webkit-tap-highlight-color:transparent}
.app{max-width:560px;margin:0 auto;min-height:100vh;padding:10px 14px 110px;background:radial-gradient(ellipse at 50% 30%,#d9d0bd,#f6f1e7 70%)}
.top{display:flex;align-items:center;gap:8px}.tname{flex:1;font-size:18px;color:#b45309;line-height:1.15}
.logo{height:34px;background:#fff;border-radius:10px;padding:3px 6px}
.dots{display:flex;gap:6px;direction:rtl}.dots button{font:inherit;color:#1f2937;background:transparent;width:34px;height:34px;padding:0;border-radius:50%;border:2px solid rgba(31,41,55,.06);display:grid;place-items:center;font-size:15px;opacity:.75}
.dots .cur{background:#b45309;color:#f6f1e7;border-color:#b45309;opacity:1}.dots .past{background:rgba(31,122,63,.15);opacity:1}
.spk{width:48px;height:48px;border-radius:14px;border:2px solid rgba(31,41,55,.06);background:transparent;color:#1f2937;font-size:24px}.spk.on{background:#b45309}
.what{margin:8px 0 6px;font-size:18px;line-height:1.4;background:rgba(31,41,55,.05);border-radius:12px;padding:8px 12px}.what b{color:#1f7a3f}
.vidbox video{width:100%;max-height:68vh;border-radius:14px;background:#000;display:block}
.figbox{background:rgba(0,0,0,.12);border-radius:14px;margin:6px 0}.qhost .fig{max-height:30vh;margin:0 auto}.fig{width:100%;display:block;font-family:Fr,Arial,sans-serif}
.btitle{font-size:18px;color:#b45309;margin:4px 0}.bq{color:#1f2937;font-size:17px;margin-top:4px}
.steps .step{background:rgba(31,41,55,.05);border-right:5px solid #b42318;border-radius:10px;padding:8px 12px;margin:8px 0;animation:wr .9s ease-out both}
@keyframes wr{from{clip-path:inset(0 0 0 100%)}to{clip-path:inset(0 0 0 0)}}
.say{font-size:22px;line-height:1.5}.why{font-size:17px;color:#1f7a3f;margin-top:4px}.why b{color:#1f7a3f}
.m{unicode-bidi:isolate;white-space:nowrap}.eq{unicode-bidi:isolate;white-space:nowrap;display:inline-block}.k{color:#b45309;font-weight:700;white-space:nowrap;unicode-bidi:isolate}
.fr{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.1;margin:0 3px}.fr span:first-child{border-bottom:3px solid currentColor;padding:0 4px}
.qhdr{display:flex;align-items:center;justify-content:space-between;gap:8px}.qhdr .show{margin:0;padding:6px 12px;font-size:17px}.lvl{display:inline-block;border:2px solid #b45309;color:#b45309;border-radius:999px;padding:2px 14px;font-size:17px}
.q{font-size:21px;line-height:1.45;margin:4px 0}.q div:last-child{color:#b45309}
.disp{font-size:34px;text-align:center;background:rgba(31,41,55,.06);border-radius:12px;padding:6px;min-height:58px;direction:ltr}.disp .deg{opacity:.7}
.pad{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px;direction:ltr}
.pk{font:inherit;font-size:26px;height:48px;border-radius:12px;border:none;background:#fffdf8;border:1.5px solid #d9d0bd;color:#1f2937}.pk.go{background:#2f6fa8;color:#ffffff;font-size:22px}
.choices{display:grid;gap:10px;margin-top:8px}.ch{font:inherit;font-size:21px;min-height:58px;border-radius:14px;border:2px solid rgba(31,41,55,.06);background:#fffdf8;color:#1f2937;padding:6px 10px}.ch.sel{border-color:#b45309}
.fbk{min-height:30px;margin:2px 0 4px;font-size:20px;text-align:center}.fbk.ok{color:#1f7a3f}.fbk.bad{color:#b42318}
button{cursor:pointer;font-family:inherit}
.ghost{font:inherit;font-size:19px;background:transparent;color:#1f2937;border:2px dashed rgba(31,41,55,.06);border-radius:12px;padding:10px 16px;margin:8px auto;display:block}
.show.blink{animation:none;border-color:#b45309;color:#b45309}@keyframes bl{50%{background:rgba(180,83,9,.12)}}
.bar{position:fixed;z-index:20;bottom:0;left:0;right:0;padding:10px 14px calc(10px + env(safe-area-inset-bottom));background:linear-gradient(transparent,#fffdf8 35%);display:flex;justify-content:center}
.big{font:inherit;font-size:24px;width:100%;max-width:532px;min-height:64px;border:none;border-radius:18px;background:#2f6fa8;color:#ffffff;box-shadow:0 2px 0 #24527d}.big:disabled{opacity:.35}
.credit{text-align:center;font-size:13px;opacity:.5;margin-top:18px}
.ov{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:50;display:flex;align-items:flex-end;justify-content:center}
.ovc{background:#f6f1e7;width:100%;max-width:560px;max-height:94vh;overflow:auto;border-radius:20px 20px 0 0;padding:14px 14px 24px;position:relative}
.x{position:absolute;left:10px;top:10px;width:44px;height:44px;border-radius:12px;border:none;background:rgba(31,41,55,.07);color:#fff;font-size:20px}
.endbox{text-align:center}.score{font-size:64px;color:#b45309;margin:10px 0}.rep{font-size:20px;margin:6px 0 10px}
.skill{font:inherit;display:block;width:100%;text-align:right;font-size:19px;background:#fff5f4;color:#1f2937;border:2px solid #b42318;border-radius:14px;padding:10px 12px;margin:8px 0}.skill span{color:#b45309;float:left}
.bye{text-align:center;font-size:30px;margin-top:20vh;line-height:1.6}
`;
  document.head.append(el('style', null, css));
  window.ZAVIOT = { T, figSVG, examples };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
