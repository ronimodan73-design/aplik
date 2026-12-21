/* RONI AI STUDIO · מנוע "פונקציה קווית y = mx + b" (lin) — ערכה: רוני מודן · שחקים
   מנוע כללי לפי ENGINE-CONTRACT.md. כל שאלה נבנית מזרע, וכל תשובה מחושבת שוב ב־verify
   מתוך הישרים עצמם (q.data.L) ולא מתוך הטקסט. בלי AI ובלי רשת. */
(function (root) {
  'use strict';
  const S = root.STUDIO || require('../core.js');
  const MI = '\u2212';
  const EPS = 1e-9;

  // ---------- תצוגת מספרים ומשוואות ----------
  const r2 = v => Math.round(v * 100) / 100;
  const nn = v => (v < 0 ? MI + S.n(-v) : S.n(v));            // −3
  const pn = v => (v < 0 ? '(' + nn(v) + ')' : nn(v));         // (−3)
  const coef = m => (m === 1 ? '' : m === -1 ? MI : nn(m));
  const tail = b => (b > 0 ? ' + ' + S.n(b) : b < 0 ? ' ' + MI + ' ' + S.n(-b) : '');
  const eq = (m, b) => 'y = ' + (m === 0 ? nn(b) : coef(m) + 'x' + tail(b));
  const eqM = (m, b) => {                                       // משוואה עם צבעי תפקיד: m ירוק, b כתום
    const mm = m === 1 ? 'x' : m === -1 ? MI + 'x' : `⟦pct|${nn(m)}⟧x`;
    const bb = b > 0 ? ` + ⟦part|${S.n(b)}⟧` : b < 0 ? ` ${MI} ⟦part|${S.n(-b)}⟧` : '';
    return 'y = ' + mm + bb;
  };
  const pt = (x, y) => `(${nn(x)}, ${nn(y)})`;
  const mk = (role, v) => `⟦${role}|${v}⟧`;
  const fill = (tpl, v) => tpl.replace(/\{(\w+)\}/g, (m0, k) => (v[k] !== undefined ? v[k] : m0));
  const nice = v => isFinite(v) && Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;

  // ---------- אסימונים לשורות חשבון ----------
  const T = (t, r) => (r ? { t: String(t), r } : { t: String(t) });
  const X = () => ({ t: 'x', r: 'x' });
  const F = (top, bot, cut) => (cut ? { fr: [top, bot], cut: true } : { fr: [top, bot] });
  const R = (cells, res, intent) => { const o = { cells }; if (res !== undefined) o.res = res; if (intent) o.intent = intent; return o; };
  const eqRow = (m, b) => {                                    // y = 3x − 2 כשורה
    const c = [T('y'), T('=')];
    if (m !== 0) { if (m !== 1) c.push(T(m === -1 ? MI : nn(m), 'pct')); c.push(X()); }
    if (b !== 0 || m === 0) { if (m !== 0) c.push(T(b < 0 ? MI : '+')); c.push(T(m !== 0 ? S.n(Math.abs(b)) : nn(b), 'part')); }
    return R(c);
  };

  // ---------- תשובות וסעיפים ----------
  const num = (v, unit) => (unit ? { kind: 'num', value: v, unit } : { kind: 'num', value: v });
  const nums = (m, b) => ({ kind: 'nums', fields: [{ label: 'm =', value: m }, { label: 'b =', value: b }] });
  function part(ask, answer, answerText, oneLine, hint, steps, trap, spec) {
    return { ask, answer, answerText, oneLine, hint, steps, trap: trap || null, spec };
  }
  // אפשרויות בחירה: items = [{t, c, ok?, trap?}] — מערבבים ושומרים קוד לכל אפשרות (לבדיקה)
  function choice(r, items) {
    const sh = r.shuffle(items);
    const ans = { kind: 'choice', options: sh.map(i => i.t), correct: sh.findIndex(i => i.ok) };
    const ti = sh.findIndex(i => i.trap);
    return { ans, codes: sh.map(i => i.c), trapIdx: ti };
  }
  const chTrap = (ch, text) => (ch.trapIdx >= 0 ? { text, wrong: ch.trapIdx } : null);

  // ---------- גרפים ----------
  function niceStep(span) { for (const s of [1, 2, 5, 10, 20, 25, 50, 100]) if (span / s <= 10) return s; return 200; }
  function yRange(vals) {
    let lo = Math.min(0, ...vals), hi = Math.max(0, ...vals);
    const st = hi - lo + 2 <= 14 ? 1 : 2;
    lo = Math.floor((lo - 1) / st) * st; hi = Math.ceil((hi + 1) / st) * st;
    return { y: [lo, hi], yStep: st };
  }
  function clipLine(m, b, x0, x1, y0, y1) {
    if (m === 0) return [x0, x1];
    let a = (y0 - b) / m, c = (y1 - b) / m; if (a > c) [a, c] = [c, a];
    return [r2(Math.max(x0, a)), r2(Math.min(x1, c))];
  }
  function graph(xr, yr, yStep, lines, points, opt) {
    const g = { kind: 'graph', x: xr, y: yr, xStep: (opt && opt.xStep) || 1, yStep, lines: [], points: points || [] };
    if (opt && opt.xLabel) g.xLabel = opt.xLabel;
    if (opt && opt.yLabel) g.yLabel = opt.yLabel;
    lines.forEach(l => g.lines.push(Object.assign({}, l, (() => { const [f, t] = clipLine(l.m, l.b, xr[0], xr[1], yr[0], yr[1]); return { from: f, to: t }; })())));
    return g;
  }
  function gAdd(g, add) {
    const c = JSON.parse(JSON.stringify(g));
    if (add.lines) add.lines.forEach(l => { const [f, t] = clipLine(l.m, l.b, c.x[0], c.x[1], c.y[0], c.y[1]); c.lines.push(Object.assign({ from: f, to: t }, l)); });
    if (add.points) c.points = c.points.concat(add.points);
    if (add.hlPoints) c.points = c.points.map(p => (add.hlPoints.includes(p.label) ? Object.assign({}, p, { role: 'key' }) : p));
    return c;
  }
  const xyVis = (head, rows, hl) => (hl === undefined ? { kind: 'xy', head, rows } : { kind: 'xy', head, rows, hl });

  // ---------- עזרי הגרלה ----------
  const BOOK = [[2, 3], [2, 2], [2, 4], [1, -2], [0.5, 1], [0.5, 3], [0.5, 5], [2, 0], [1, 0], [0.5, 0]];   // צירופים מהספר — לא חוזרים עליהם
  const fromBook = (m, b) => BOOK.some(([a, c]) => a === m && c === b);
  const pickB = (r, lo, hi) => { let b = 0; while (b === 0) b = r.int(lo, hi); return b; };
  const xIntNice = (m, b) => (m !== 0 && nice(-b / m) ? r2(-b / m) : null);
  const word = (b) => (b > 0 ? 'למעלה' : 'למטה');
  const units = n => (n === 1 ? 'יחידה אחת' : `${n} יחידות`);

  const SLOPE_WHY = 'שיפוע = כמה y משתנה כש־x גדל ב־1.';

  // =====================================================================
  // רמה 1 · צעד קטן
  // =====================================================================
  function t1_table(topic, r) {
    const m = r.pick([2, 3, 4, -2, -3]), b = pickB(r, -4, 5);
    if (fromBook(m, b) || Math.abs(b) === Math.abs(m)) return null;
    const xs = [-2, -1, 0, 1, 2];
    const cols = r.shuffle([0, 1, 3, 4]); const j1 = cols[0], j2 = cols[1];
    const x1 = xs[j1], x2 = xs[j2];
    const row1 = xs.map((x, i) => (i === j1 ? '?' : m * x)), row2 = xs.map((x, i) => (i === j2 ? '?' : m * x + b));
    const e0 = eq(m, 0), e1 = eq(m, b);
    const vis = xyVis(['x', e0, e1], [xs, row1, row2]);
    const y1 = m * x1, y2 = m * x2 + b;
    const big = b > 0 ? 'גדול' : 'קטן';
    const p1 = part(`מה y של ${e0} כאשר x = ${nn(x1)}?`, num(y1), `y = ${nn(y1)}`, `${nn(m)} · ${pn(x1)} = ${nn(y1)}`,
      `כפלו את ${nn(m)} ב־x.`,
      [{ did: `מציבים x = ${nn(x1)}`, why: `בפונקציה ${e0} כופלים כל x ב־${nn(m)}.`, rows: [R([T(nn(m), 'pct'), T('·'), T(pn(x1), 'whole'), T('='), T(nn(y1), 'key')], 4)] }],
      (m * x1 < 0) ? { text: 'כפל של פלוס במינוס נותן מינוס.', wrong: -y1 } : null, { k: 'y', L: 'B0', x: x1 });
    const p2 = part(`מה y של ${e1} כאשר x = ${nn(x2)}?`, num(y2), `y = ${nn(y2)}`, `${nn(m)} · ${pn(x2)} ${b > 0 ? '+' : MI} ${Math.abs(b)} = ${nn(y2)}`,
      `קודם כפלו את ${nn(m)} ב־x, ואז ${b > 0 ? 'הוסיפו' : 'החסירו'} ${Math.abs(b)}.`,
      [{ did: `מציבים x = ${nn(x2)}`, why: `קודם כפל ב־${nn(m)}, ואחר כך ${b > 0 ? 'מוסיפים' : 'מחסירים'} ${Math.abs(b)}.`,
        rows: [R([T(nn(m), 'pct'), T('·'), T(pn(x2), 'whole'), T(b > 0 ? '+' : MI), T(Math.abs(b), 'part'), T('='), T(nn(y2), 'key')], 6)] }],
      { text: `שכחו את ה־${b > 0 ? '+' : MI} ${Math.abs(b)} שבסוף המשוואה.`, wrong: m * x2 }, { k: 'y', L: 'A', x: x2 });
    const xc = [-1, 0, 1].find(x => x !== x1 && x !== x2);
    const p3 = part(`בחרו עמודה אחת. בכמה y של ${e1} ${big} מ־y של ${e0}?`, num(Math.abs(b)), `ב־${Math.abs(b)}, בכל עמודה`,
      b > 0 ? `${nn(m * xc + b)} ${MI} ${pn(m * xc)} = ${b}` : `${nn(m * xc)} ${MI} ${pn(m * xc + b)} = ${-b}`, 'החסירו בעמודה שבחרתם: הגדול פחות הקטן.',
      [{ did: `בעמודה x = ${nn(xc)}: מחסירים`, why: `ההפרש הוא ${Math.abs(b)}, כי לכל y של ${e1} ${b > 0 ? 'מוסיפים' : 'מחסירים'} ${Math.abs(b)}.`,
        rows: [b > 0 ? R([T(nn(m * xc + b)), T(MI), T(pn(m * xc)), T('='), T(b, 'part')], 4) : R([T(nn(m * xc)), T(MI), T(pn(m * xc + b)), T('='), T(-b, 'part')], 4)], vis: xyVis(['x', e0, e1], [xs, xs.map(x => m * x), xs.map(x => m * x + b)], xs.indexOf(xc)) }],
      { text: `${nn(m)} הוא השיפוע: כמה y גדל כש־x גדל ב־1. ההפרש בין השורות הוא b.`, wrong: Math.abs(m) }, { k: 'diff', A: 'A', B: 'B0' });
    const amt = Math.abs(b);
    const ch = choice(r, [
      { t: `הגרף של ${e0}, מוזז ${units(amt)} ${word(b)}`, c: b > 0 ? 'up' : 'down', ok: true },
      { t: `הגרף של ${e0}, מוזז ${units(amt)} ${word(-b)}`, c: b > 0 ? 'down' : 'up' },
      { t: `הגרף של ${e0}, מוזז ${units(amt)} ימינה`, c: 'right', trap: true }]);
    const gy = yRange([-2 * Math.abs(m) + Math.min(b, 0), 2 * Math.abs(m) + Math.max(b, 0)]);
    const g = graph([-3, 3], gy.y, gy.yStep, [{ m, b: 0, role: 'whole', label: e0 }, { m, b, role: 'part', label: e1 }], [{ x: 0, y: 0, role: 'whole' }, { x: 0, y: b, role: 'part' }]);
    const p4 = part(`מה זה אומר על הגרף של ${e1}?`, ch.ans, ch.ans.options[ch.ans.correct], `${e1}: הזזה של ${amt} ${word(b)}`,
      'x לא משתנה. רק y משתנה. לאן זז y?',
      [{ did: `כל נקודה זזה ${units(amt)} ${word(b)}`, why: `לכל x, y ${b > 0 ? 'גדל' : 'קטן'} ב־${amt}. x לא משתנה, ולכן ההזזה אנכית.`, vis: g }],
      chTrap(ch, 'b משנה את y ולא את x, ולכן ההזזה למעלה או למטה, לא ימינה.'), { k: 'dir', A: 'A', B: 'B0', codes: ch.codes });
    return {
      type: 't1_table', tpl: 't1_table', key: `t1_table:${m}:${b}`,
      text: `בטבלה שתי פונקציות: ${eqM(m, 0)} ו־${eqM(m, b)}. בכל שורה חסר מספר אחד.`,
      visual: vis, idea: 'y = mx + b: כל y משתנה ב־b לעומת y = mx',
      parts: [p1, p2, p3, p4], data: { L: { A: { m, b }, B0: { m, b: 0 } } },
      check: `בכל עמודה ההפרש בין השורות הוא אותו מספר: ${Math.abs(b)}.`
    };
  }

  function t1_read(topic, r) {
    const m = r.pick([2, 3, 4, -2, -3]), b = pickB(r, -4, 5);
    if (fromBook(m, b) || b === m) return null;
    const yA = b, yB = m + b, yC = 2 * m + b;
    const gy = yRange([yA, yB, yC, -m + b]);
    const g = graph([-3, 4], gy.y, gy.yStep, [{ m, b, role: 'whole' }], [{ x: 0, y: yA, label: 'A', role: 'part' }, { x: 1, y: yB, label: 'B', role: 'whole' }, { x: 2, y: yC, label: 'C', role: 'whole' }]);
    const xi = xIntNice(m, b);
    const p1 = part('הישר חותך את ציר y בנקודה A. מה y של A?', num(b), `y = ${nn(b)}`, `A = ${pt(0, b)}`,
      'A נמצאת על ציר y, ושם x = 0. קראו את הגובה שלה.',
      [{ did: `A = ${pt(0, b)}`, why: 'על ציר y תמיד x = 0. הגובה של A הוא b.', vis: gAdd(g, { hlPoints: ['A'] }) }],
      xi !== null && xi !== b ? { text: 'b הוא החיתוך עם ציר y. החיתוך עם ציר x הוא נקודה אחרת.', wrong: xi } : null, { k: 'b', L: 'A' });
    const p2 = part('מה y של הנקודה B, שבה x = 1?', num(yB), `y = ${nn(yB)}`, `B = ${pt(1, yB)}`,
      `לכו ל־x = 1 ו${yB >= 0 ? 'עלו' : 'רדו'} עד הישר.`,
      [{ did: `B = ${pt(1, yB)}`, why: `מעל x = 1 הישר נמצא בגובה ${nn(yB)}.`, vis: gAdd(g, { hlPoints: ['B'] }) }],
      null, { k: 'y', L: 'A', x: 1 });
    const p3 = part(`עברנו מ־A ל־B: x גדל ב־1. בכמה השתנה y?${m < 0 ? ' (ירידה כותבים עם מינוס)' : ''}`, num(m), m > 0 ? `y גדל ב־${m}` : `y ירד ב־${-m}, כלומר השינוי הוא ${nn(m)}`,
      `${nn(yB)} ${MI} ${pn(yA)} = ${nn(m)}`, 'החסירו: y של B פחות y של A.',
      [{ did: 'מחסירים: y של B פחות y של A', why: m > 0 ? 'הישר עולה, ולכן השינוי חיובי.' : 'הישר יורד, ולכן השינוי שלילי.', rows: [R([T(nn(yB), 'whole'), T(MI), T(pn(yA), 'part'), T('='), T(nn(m), 'pct')], 4)] }],
      m < 0 ? { text: 'הישר יורד משמאל לימין, ולכן השינוי במינוס.', wrong: -m } : (yB !== m ? { text: 'שואלים בכמה y השתנה, לא מה y של B.', wrong: yB } : null), { k: 'm', L: 'A' });
    const p4 = part('השינוי הזה הוא השיפוע m. y של A הוא b. כתבו את המשוואה.', nums(m, b), eq(m, b), `m = ${nn(m)}, b = ${nn(b)} ← ${eq(m, b)}`,
      'הציבו את m ואת b בתבנית y = mx + b.',
      [{ did: `m = ${nn(m)}, b = ${nn(b)}`, why: 'm = השינוי ב־y כש־x גדל ב־1. b = החיתוך עם ציר y.', rows: [eqRow(m, b)], vis: gAdd(g, { hlPoints: ['A', 'B'] }) }],
      { text: 'לא מחליפים: m הוא השיפוע, b הוא החיתוך עם ציר y.', wrong: b, field: 0 }, { k: 'eq', L: 'A' });
    return {
      type: 't1_read', tpl: 't1_read', key: `t1_read:${m}:${b}`,
      text: 'לפניכם גרף של ישר. הנקודות A, B ו־C נמצאות עליו.', visual: g,
      idea: 'b = החיתוך עם ציר y. m = השינוי ב־y כש־x גדל ב־1',
      parts: [p1, p2, p3, p4], data: { L: { A: { m, b } } },
      check: `בדיקה ב־C: ${nn(m)} · 2 ${b > 0 ? '+' : MI} ${Math.abs(b)} = ${nn(yC)}, וזה הגובה של C בגרף.`
    };
  }

  function t1_shift(topic, r) {
    const m = r.pick([2, 3, -2, -3]), b = pickB(r, -5, 5);
    if (fromBook(m, b) || Math.abs(b) === Math.abs(m) || Math.abs(b) < 2) return null;
    const e0 = eq(m, 0);
    const gy = yRange([-2 * Math.abs(m) + Math.min(b, 0), 2 * Math.abs(m) + Math.max(b, 0)]);
    const g = graph([-3, 3], gy.y, gy.yStep, [{ m, b: 0, role: 'whole', label: e0 }, { m, b, role: 'part', label: '?' }], []);
    const xi = xIntNice(m, b);
    const p1 = part(`באיזה y הישר הכחול ${e0} חותך את ציר y?`, num(0), 'y = 0', `${nn(m)} · 0 = 0`,
      'על ציר y תמיד x = 0. הציבו x = 0.',
      [{ did: 'מציבים x = 0', why: `${nn(m)} · 0 = 0. לכן הישר עובר בראשית הצירים.`, rows: [R([T(nn(m), 'pct'), T('·'), T('0', 'whole'), T('='), T('0', 'key')], 4)], vis: gAdd(g, { points: [{ x: 0, y: 0, role: 'key' }] }) }],
      null, { k: 'y', L: 'B0', x: 0 });
    const p2 = part('באיזה y הישר הכתום חותך את ציר y?', num(b), `y = ${nn(b)}`, `(0, ${nn(b)})`,
      'חפשו איפה הישר הכתום פוגש את ציר y.',
      [{ did: `החיתוך: ${pt(0, b)}`, why: 'זה b של הישר הכתום: הגובה שלו כאשר x = 0.', vis: gAdd(g, { points: [{ x: 0, y: b, role: 'key' }] }) }],
      xi !== null && xi !== b ? { text: 'החיתוך עם ציר y הוא כאשר x = 0, לא החיתוך עם ציר x.', wrong: xi } : null, { k: 'b', L: 'A' });
    const amt = Math.abs(b);
    const ch = choice(r, [
      { t: `מזיזים ${units(amt)} ${word(b)}`, c: b > 0 ? 'up' : 'down', ok: true },
      { t: `מזיזים ${units(amt)} ${word(-b)}`, c: b > 0 ? 'down' : 'up' },
      { t: `מזיזים ${units(amt)} ימינה`, c: 'right', trap: true }]);
    const p3 = part('איך מקבלים את הישר הכתום מהישר הכחול?', ch.ans, ch.ans.options[ch.ans.correct], `0 ← ${nn(b)}: ${amt} ${word(b)}`,
      'השוו את שתי נקודות החיתוך עם ציר y.',
      [{ did: `מ־0 ל־${nn(b)} על ציר y`, why: `כל נקודה של הכחול זזה ${amt} ${word(b)}. x לא משתנה.`, vis: gAdd(g, { points: [{ x: 0, y: 0, role: 'key' }, { x: 0, y: b, role: 'key' }] }) }],
      chTrap(ch, 'b מזיז את הישר למעלה או למטה, לא הצידה.'), { k: 'dir', A: 'A', B: 'B0', codes: ch.codes });
    const p4 = part('מה השיפוע של הישר הכתום?', num(m), `m = ${nn(m)}, כמו לכחול`, `m = ${nn(m)}`,
      'הישרים מקבילים. מה זה אומר על השיפוע?',
      [{ did: 'הישרים מקבילים', why: 'הזזה למעלה או למטה לא משנה את התלילות. לכן אותו שיפוע.' },
        { did: `השיפוע של הכתום = ${nn(m)}`, why: `כמו הכחול ${e0}. המשוואה של הכתום: ${eq(m, b)}.`, rows: [eqRow(m, b)] }],
      { text: 'b לא משנה את השיפוע. b רק מזיז את הישר.', wrong: b }, { k: 'm', L: 'A' });
    return {
      type: 't1_shift', tpl: 't1_shift', key: `t1_shift:${m}:${b}`,
      text: `בגרף שני ישרים מקבילים. הכחול הוא ${eqM(m, 0)}. המשוואה של הכתום לא ידועה.`, visual: g,
      idea: 'b מזיז את הישר למעלה או למטה. השיפוע לא משתנה',
      parts: [p1, p2, p3, p4], data: { L: { A: { m, b }, B0: { m, b: 0 } } },
      check: `המשוואה של הכתום: ${eq(m, b)}.`
    };
  }

  // =====================================================================
  // רמה 2 · יישום
  // =====================================================================
  function t2_table(topic, r) {
    const m = r.pick([2, 3, 4, 5, -2, -3, -4]), b = pickB(r, -6, 9);
    if (fromBook(m, b)) return null;
    const v = r.int(0, 2);
    const xs = v === 0 ? [0, 1, 2, 3] : v === 1 ? [1, 2, 3, 4] : [0, 2, 4, 6];
    const ys = xs.map(x => m * x + b);
    const vis = xyVis(['x', 'y'], [xs, ys]);
    const dx = xs[1] - xs[0], dy = ys[1] - ys[0];
    // מוקש y : x בעמודה שבה x ≠ 0
    const k = xs.findIndex(x => x !== 0 && nice(m * x + b) && nice((m * x + b) / x) && r2((m * x + b) / x) !== m);
    const trap1 = k >= 0 ? { text: 'שיפוע הוא שינוי ב־y חלקי שינוי ב־x, לא y חלקי x.', wrong: r2(ys[k] / xs[k]) } : (m < 0 ? { text: 'y קטן, ולכן השינוי שלילי.', wrong: -m } : null);
    const p1Rows = dx === 1 ? [R([T(nn(ys[1])), T(MI), T(pn(ys[0])), T('='), T(nn(m), 'pct')], 4)]
      : [R([T('m', 'pct'), T('='), F([T(nn(ys[1]) + ' ' + MI + ' ' + pn(ys[0]))], [T(xs[1] + ' ' + MI + ' ' + xs[0])]), T('='), F([T(nn(dy))], [T(dx)]), T('='), T(nn(m), 'key')], 6)];
    const p1 = part(`כאשר x גדל ב־1, בכמה משתנה y?${m < 0 ? ' (ירידה במינוס)' : ''}`, num(m), `m = ${nn(m)}`,
      dx === 1 ? `${nn(ys[1])} ${MI} ${pn(ys[0])} = ${nn(m)}` : `${nn(dy)} : ${dx} = ${nn(m)}`,
      dx === 1 ? 'החסירו שני y שכנים.' : 'כאן x קופץ ב־2. חלקו את השינוי ב־y ב־2.',
      [{ did: dx === 1 ? 'מחסירים שני y שכנים' : `x גדל ב־${dx}, y השתנה ב־${nn(dy)}`, why: dx === 1 ? SLOPE_WHY : `צריך שינוי ל־x אחד, ולכן מחלקים ב־${dx}.`, rows: p1Rows, vis: xyVis(['x', 'y'], [xs, ys], 1) }],
      trap1, { k: 'm', L: 'A' });
    const has0 = xs[0] === 0;
    const p2 = part('כתבו את המשוואה y = mx + b.', nums(m, b), eq(m, b), has0 ? `b = y(0) = ${nn(b)} ← ${eq(m, b)}` : `b = ${nn(ys[0])} ${MI} ${pn(m)} = ${nn(b)} ← ${eq(m, b)}`,
      has0 ? 'b הוא y כאשר x = 0. חפשו בטבלה.' : 'אין x = 0 בטבלה. חזרו צעד אחד אחורה מ־x = 1.',
      [has0 ? { did: `כאשר x = 0, y = ${nn(b)}`, why: 'b הוא y של הנקודה על ציר y, כאשר x = 0.' }
        : { did: 'חוזרים מ־x = 1 ל־x = 0: מחסירים m', why: `כש־x קטן ב־1, y ${m > 0 ? 'קטן' : 'גדל'} ב־${Math.abs(m)}.`, rows: [R([T('b', 'part'), T('='), T(nn(ys[0])), T(MI), T(pn(m), 'pct'), T('='), T(nn(b), 'key')], 6)] },
        { did: eq(m, b), why: 'מציבים m ו־b בתבנית y = mx + b.', rows: [eqRow(m, b)] }],
      has0 ? null : { text: 'b הוא y כאשר x = 0, לא y הראשון בטבלה.', wrong: ys[0], field: 1 }, { k: 'eq', L: 'A' });
    const K = r.pick([8, 10, 12, 20]);
    const yK = m * K + b;
    const p3 = part(`מה y כאשר x = ${K}?`, num(yK), `y = ${nn(yK)}`, `${nn(m)} · ${K} ${b > 0 ? '+' : MI} ${Math.abs(b)} = ${nn(yK)}`,
      `הציבו x = ${K} במשוואה.`,
      [{ did: `מציבים x = ${K}`, why: 'המשוואה נותנת y לכל x, גם מחוץ לטבלה.', rows: [R([T(nn(m), 'pct'), T('·'), T(K, 'whole'), T(b > 0 ? '+' : MI), T(Math.abs(b), 'part'), T('='), T(nn(yK), 'key')], 6)] }],
      { text: 'שכחו את b. קודם כפל, ואחר כך מוסיפים את b.', wrong: m * K }, { k: 'y', L: 'A', x: K });
    return {
      type: 't2_table', tpl: 't2_table', key: `t2_table:${m}:${b}`,
      text: 'הטבלה מתארת פונקציה קווית.', visual: vis,
      idea: 'm = השינוי ב־y חלקי השינוי ב־x', parts: [p1, p2, p3], data: { L: { A: { m, b } }, xy: ['A'] },
      check: `בדיקה: ${nn(m)} · ${xs[2]} ${b > 0 ? '+' : MI} ${Math.abs(b)} = ${nn(ys[2])}, כמו בטבלה.`
    };
  }

  function t2_graph(topic, r) {
    const m = r.pick([2, 3, -2, -3, 4]), b = pickB(r, -5, 6);
    if (fromBook(m, b) || b === m) return null;
    const x1 = r.pick([-2, -1, 1]), x2 = x1 + r.pick([2, 3]);
    if (x1 === 0 || x2 === 0) return null;
    const y1 = m * x1 + b, y2 = m * x2 + b;
    const gy = yRange([y1, y2, b]);
    const g = graph([-3, 4], gy.y, gy.yStep, [{ m, b, role: 'whole' }], [{ x: x1, y: y1, label: 'P', role: 'whole' }, { x: x2, y: y2, label: 'Q', role: 'whole' }]);
    const dx = x2 - x1, dy = y2 - y1;
    const xi = xIntNice(m, b);
    const p1 = part('מצאו את המשוואה של הישר.', nums(m, b), eq(m, b), `m = ${nn(dy)} : ${dx} = ${nn(m)}, b = ${nn(b)}`,
      'שיפוע מ־P ל־Q. b מהחיתוך עם ציר y.',
      [{ did: `שיפוע מ־P ל־Q`, why: `x גדל ב־${dx}, y השתנה ב־${nn(dy)}. מחלקים כדי לדעת כמה ל־x אחד.`,
        rows: [R([T('m', 'pct'), T('='), F([T(nn(y2) + ' ' + MI + ' ' + pn(y1))], [T(nn(x2) + ' ' + MI + ' ' + pn(x1))]), T('='), F([T(nn(dy))], [T(dx)]), T('='), T(nn(m), 'key')], 6)] },
        { did: `החיתוך עם ציר y: ${pt(0, b)}`, why: 'b הוא y של הישר כאשר x = 0.', vis: gAdd(g, { points: [{ x: 0, y: b, role: 'part', label: 'b' }] }) },
        { did: eq(m, b), why: 'מציבים בתבנית y = mx + b.', rows: [eqRow(m, b)] }],
      xi !== null && xi !== b ? { text: 'b נקרא על ציר y, לא על ציר x.', wrong: xi, field: 1 } : { text: m < 0 ? 'הישר יורד, ולכן m שלילי.' : 'שיפוע הוא שינוי ב־y חלקי שינוי ב־x, לא להפך.', wrong: m < 0 ? -m : r2(dx / dy), field: 0 },
      { k: 'eq', L: 'A' });
    if (p1.trap && (p1.trap.wrong === m && p1.trap.field === 0)) p1.trap = null;
    const K = r.pick([6, 10, -5]);
    const yK = m * K + b;
    const p2 = part(`מה y של הישר כאשר x = ${nn(K)}?`, num(yK), `y = ${nn(yK)}`, `${nn(m)} · ${pn(K)} ${b > 0 ? '+' : MI} ${Math.abs(b)} = ${nn(yK)}`,
      'הנקודה מחוץ לגרף. השתמשו במשוואה.',
      [{ did: `מציבים x = ${nn(K)}`, why: 'המשוואה עובדת גם רחוק מהגרף.', rows: [R([T(nn(m), 'pct'), T('·'), T(pn(K), 'whole'), T(b > 0 ? '+' : MI), T(Math.abs(b), 'part'), T('='), T(nn(yK), 'key')], 6)] }],
      { text: 'שכחו את b.', wrong: m * K }, { k: 'y', L: 'A', x: K });
    return {
      type: 't2_graph', tpl: 't2_graph', key: `t2_graph:${m}:${b}`,
      text: `הישר בגרף עובר בנקודות P${pt(x1, y1)} ו־Q${pt(x2, y2)}.`, visual: g,
      idea: 'שיפוע משתי נקודות, b מציר y', parts: [p1, p2], data: { L: { A: { m, b } } },
      check: `בדיקה ב־Q: ${nn(m)} · ${pn(x2)} ${b > 0 ? '+' : MI} ${Math.abs(b)} = ${nn(y2)}.`
    };
  }

  function t2_shift(topic, r) {
    const m = r.pick([2, 3, -2, -3, 4]), b0 = pickB(r, -4, 4), k = pickB(r, -5, 5);
    const b = b0 + k;
    if (fromBook(m, b0) || fromBook(m, b) || Math.abs(k) < 2) return null;
    const e0 = eq(m, b0);
    const gy = yRange([-2 * Math.abs(m) + Math.min(b0, b), 2 * Math.abs(m) + Math.max(b0, b)]);
    const g = graph([-3, 3], gy.y, gy.yStep, [{ m, b: b0, role: 'whole', label: e0 }], []);
    const p1 = part('מה המשוואה של הישר החדש?', nums(m, b), eq(m, b), `m = ${nn(m)}, b = ${nn(b0)} ${k > 0 ? '+' : MI} ${Math.abs(k)} = ${nn(b)}`,
      `הזזה ${word(k)} משנה רק את b.`,
      [{ did: `m נשאר ${nn(m)}`, why: 'הזזה למעלה או למטה לא משנה את התלילות.' },
        { did: `b: ${nn(b0)} ${k > 0 ? '+' : MI} ${Math.abs(k)} = ${nn(b)}`, why: `כל נקודה זזה ${Math.abs(k)} ${word(k)}, גם החיתוך עם ציר y.`,
          rows: [eqRow(m, b)], vis: gAdd(g, { lines: [{ m, b, role: 'part', label: eq(m, b) }], points: [{ x: 0, y: b0, role: 'whole' }, { x: 0, y: b, role: 'key' }] }) }],
      { text: 'הזזה למעלה או למטה לא משנה את m. רק b משתנה.', wrong: m + k, field: 0 }, { k: 'eq', L: 'A' });
    const x2 = r.pick([1, 2, -1]);
    const y2 = m * x2 + b;
    const p2 = part(`מה y של הישר החדש כאשר x = ${nn(x2)}?`, num(y2), `y = ${nn(y2)}`, `${nn(m)} · ${pn(x2)} ${b >= 0 ? '+' : MI} ${Math.abs(b)} = ${nn(y2)}`,
      'הציבו במשוואה החדשה.',
      [{ did: `מציבים x = ${nn(x2)} ב־${eq(m, b)}`, why: 'משתמשים במשוואה של הישר החדש, לא של הישן.', rows: [R([T(nn(m), 'pct'), T('·'), T(pn(x2), 'whole'), T(b >= 0 ? '+' : MI), T(Math.abs(b), 'part'), T('='), T(nn(y2), 'key')], 6)] }],
      { text: 'הציבו במשוואה הישנה. צריך את החדשה.', wrong: m * x2 + b0 }, { k: 'y', L: 'A', x: x2 });
    const px = r.pick([1, 2, -1]), py = m * px + b0;
    const ch = choice(r, [
      { t: pt(px, py + k), c: [px, py + k], ok: true },
      { t: pt(px + k, py), c: [px + k, py], trap: true },
      { t: pt(px, py - k), c: [px, py - k] }]);
    const p3 = part(`הנקודה ${pt(px, py)} על הישר הישן. לאן היא זזה?`, ch.ans, ch.ans.options[ch.ans.correct], `${pt(px, py)} ← ${pt(px, py + k)}`,
      'x נשאר. מה קורה ל־y?',
      [{ did: `x נשאר ${nn(px)}, y ${k > 0 ? 'גדל' : 'קטן'} ב־${Math.abs(k)}`, why: 'בהזזה אנכית רק y משתנה.', rows: [R([T(nn(py)), T(k > 0 ? '+' : MI), T(Math.abs(k), 'part'), T('='), T(nn(py + k), 'key')], 4)] }],
      chTrap(ch, 'זו הזזה ימינה או שמאלה. כאן ההזזה למעלה או למטה.'), { k: 'onLine', L: 'A', codes: ch.codes });
    return {
      type: 't2_shift', tpl: 't2_shift', key: `t2_shift:${m}:${b0}:${k}`,
      text: `את הגרף של ${eqM(m, b0)} הזיזו ${Math.abs(k) === 1 ? 'יחידה אחת' : mk('key', Math.abs(k)) + ' יחידות'} ${word(k)}.`, visual: g,
      idea: `הזזה ${word(k)}: b משתנה, m נשאר`, parts: [p1, p2, p3], data: { L: { A: { m, b }, O: { m, b: b0 } }, k },
      check: `החיתוך עם ציר y זז מ־${nn(b0)} ל־${nn(b)}.`
    };
  }

  function t2_life(topic, r, used) {
    const cx = pickCtx(topic, 't2_life', r, used);
    const m = r.pick(cx.m), b = r.pick(cx.b);
    const K = r.int(cx.K[0], cx.K[1]), Xs = r.int(cx.X[0], cx.X[1]);
    if (K === Xs) return null;
    const Tt = m * Xs + b, yK = m * K + b;
    const v = { m: mk('pct', m), b: mk('part', b), K: mk('whole', K), T: mk('whole', Tt) };
    const p1 = part('כתבו משוואה y = mx + b למצב הזה.', nums(m, b), eq(m, b), `m = ${m} (${cx.mw}), b = ${b} (${cx.bw})`,
      `b = מה שיש כש־x = 0. m = כמה נוסף לכל ${cx.one}.`,
      [{ did: `b = ${b}`, why: `${cx.bw}: זה y כאשר x = 0.` }, { did: `m = ${m}`, why: `${cx.mw}: כמה y גדל כש־x גדל ב־1.` },
        { did: eq(m, b), why: 'מציבים בתבנית y = mx + b.', rows: [eqRow(m, b)] }],
      { text: `m הוא ${cx.mw}. b הוא ${cx.bw}. לא להחליף.`, wrong: b, field: 0 }, { k: 'eq', L: 'A' });
    const p2 = part(fill(cx.askV, v), num(yK, cx.yu), `${yK} ${cx.yu}`, `${m} · ${K} + ${b} = ${yK}`, `הציבו x = ${K}.`,
      [{ did: `מציבים x = ${K}`, why: `${K} פעמים ${m}, ועוד ${b} שיש מההתחלה.`, rows: [R([T(m, 'pct'), T('·'), T(K, 'whole'), T('+'), T(b, 'part'), T('='), T(yK, 'key')], 6)] }],
      { text: `שכחו את ${cx.bw}: ${b}.`, wrong: m * K }, { k: 'y', L: 'A', x: K });
    const wr = r2(Tt / m);
    const p3 = part(fill(cx.askX, v), num(Xs, cx.xu), `${Xs} ${cx.xu}`, `(${Tt} ${MI} ${b}) : ${m} = ${Xs}`,
      `y = ${Tt}. קודם החסירו את b, ואז חלקו ב־m.`,
      [{ did: `מציבים y = ${Tt}`, why: 'ידוע y, ומחפשים x.', rows: [R([T(m, 'pct'), T('·'), X(), T('+'), T(b, 'part'), T('='), T(Tt, 'whole')], undefined, MI + ' ' + b)] },
        { did: `מחסירים ${b} משני האגפים`, why: `${b} היו שם מההתחלה. נשאר מה שנוסף.`, rows: [R([T(m, 'pct'), T('·'), X(), T('='), T(Tt - b, 'whole')], undefined, ': ' + m)] },
        { did: `מחלקים ב־${m} את שני האגפים`, why: `החילוק מבטל את הכפל ב־${m}, ו־x נשאר לבד.`, rows: [R([F([T(m, 'pct'), T('·'), X()], [T(m, 'pct')], true), T('='), F([T(Tt - b, 'whole')], [T(m, 'pct')])]), R([X(), T('='), T(Xs, 'key')], 2)] }],
      wr !== Xs ? { text: `קודם מורידים את ${b}, ורק אחר כך מחלקים ב־${m}.`, wrong: wr } : null, { k: 'xfor', L: 'A', y: Tt });
    p3.steps[2].rows[0].cells[0].fr[0][0].cut = true; p3.steps[2].rows[0].cells[0].fr[1][0].cut = true;
    return {
      type: 't2_life', tpl: cx.id, key: `t2_life:${cx.id}:${m}:${b}`,
      text: fill(cx.t, v) + ' ' + cx.xy, visual: null,
      idea: 'b = ערך התחלתי. m = קצב לכל יחידה', parts: [p1, p2, p3], data: { L: { A: { m, b } } },
      check: `בדיקה: ${m} · ${Xs} + ${b} = ${Tt}.`
    };
  }

  // =====================================================================
  // רמה 3 · הבנה ונימוק
  // =====================================================================
  const VERD = t => (t ? 'נכונה' : 'לא נכונה');
  // טענה על A: y = mx + b1 ו־B: y = mx + b2. מחזיר טקסט, אמת, נימוק נכון, נימוק שגוי לפסיקה ההפוכה ונימוק שגוי לפסיקה הנכונה
  function claim(kind, r, m, b1, b2) {
    const d = b2 - b1, ad = Math.abs(d), big = d > 0 ? 'גדול' : 'קטן';
    switch (kind) {
      case 'diff': {
        const fake = r() < 0.5 && Math.abs(m) !== ad;
        const p = fake ? Math.abs(m) : ad;
        const txt = `לכל x, y של B ${big} ב־${p} מ־y של A.`;
        const hint = 'בחרו עמודה בטבלה והשוו את y של A ואת y של B: הגדול פחות הקטן.';
        return fake ? { kind, p, t: txt, truth: false, hint, good: `ההפרש בין ה־b הוא ${ad}`, myth: `ההפרש שווה לשיפוע ${nn(m)}`, myth2: 'הישרים לא מקבילים' }
          : { kind, p, t: txt, truth: true, hint, good: `ההפרש בין ה־b הוא ${ad} בכל x`, myth: 'ההפרש גדל כש־x גדל', myth2: `השיפוע הוא ${ad}` };
      }
      case 'shift': {
        const tr = r() < 0.5;
        return { kind, p: tr ? d : -d, hint: 'השוו את b של A ואת b של B.', t: `את הגרף של B מקבלים מהזזת A ${units(ad)} ${tr ? word(d) : word(-d)}.`, truth: tr,
          good: `b ${d > 0 ? 'גדל' : 'קטן'} מ־${nn(b1)} ל־${nn(b2)}`,
          myth: tr ? 'ההזזה היא ימינה' : 'b קובע רק את השיפוע', myth2: tr ? 'השיפוע גדל' : 'הישרים נחתכים' };
      }
      case 'slope': {
        const tr = r() < 0.5;
        const hi = d > 0 ? 'B' : 'A';
        const hint = 'השוו את m של A ואת m של B.';
        return tr ? { kind, p: 0, hint, t: 'לשני הגרפים אותו שיפוע.', truth: true, good: `לשניהם m = ${nn(m)}`, myth: 'b שונה, ולכן השיפוע שונה', myth2: 'יש להם אותו b' }
            : { kind, p: 1, hint, t: `השיפוע של ${hi} גדול יותר, כי ה־b שלו גדול יותר.`, truth: false, good: `לשניהם m = ${nn(m)}, b לא משנה שיפוע`, myth: 'b גדול נותן ישר תלול', myth2: 'השיפוע של שניהם 0' };
      }
      case 'meet': {
        const tr = r() < 0.5;
        const hint = 'האם לשני הישרים אותו m? מה זה אומר?';
        return tr ? { kind, p: 0, hint, t: 'הגרפים לא נפגשים אף פעם.', truth: true, good: 'הם מקבילים: אותו m, b שונה', myth: 'כל שני ישרים נחתכים', myth2: 'יש להם אותו b' }
            : { kind, p: 1, hint, t: 'הגרפים נחתכים בנקודה אחת.', truth: false, good: 'הם מקבילים: אותו m, b שונה', myth: 'כל שני ישרים נחתכים', myth2: 'יש להם אותו b' };
      }
      default: {          // rate: p = השינוי ב־y של B כש־x גדל ב־1, לפי הטענה
        const tr = r() < 0.5 || b2 <= 0 || b2 === Math.abs(m);
        const up = m > 0 ? 'גדל' : 'קטן', hint = 'מה השיפוע של B? הוא אומר כמה y משתנה כש־x גדל ב־1.';
        return tr ? { kind, p: m, hint, t: `כש־x גדל ב־1, y של B ${up} ב־${Math.abs(m)}.`, truth: true, good: `השיפוע של B הוא ${nn(m)}`, myth: `y משתנה ב־b, כלומר ב־${nn(b2)}`, myth2: `ה־b של B הוא ${nn(m)}` }
            : { kind, p: b2, hint, t: `כש־x גדל ב־1, y של B גדל ב־${b2}.`, truth: false, good: `השינוי הוא השיפוע ${nn(m)}, לא b`, myth: `b = ${b2} הוא הקצב`, myth2: 'y של B לא משתנה' };
      }
    }
  }
  // אמת של טענה — חישוב שני, רק מהמספרים
  function claimTruth(c, m, b1, b2) {
    const d = b2 - b1;
    switch (c.kind) {
      case 'diff': return Math.abs(d) === c.p;
      case 'shift': return c.p === d;
      case 'slope': return c.p === 0;
      case 'meet': return c.p === 0 && b1 !== b2;
      default: return c.p === m;
    }
  }

  function t3_claims(topic, r) {
    const m = r.pick([2, 3, -2, -3, 4]), b1 = pickB(r, -4, 4);
    let b2 = pickB(r, -5, 6);
    if (b2 === b1 || fromBook(m, b1) || fromBook(m, b2) || Math.abs(b2 - b1) === Math.abs(m)) return null;
    const xs = [-1, 0, 1, 2];
    const vis = xyVis(['x', 'A: ' + eq(m, b1), 'B: ' + eq(m, b2)], [xs, xs.map(x => m * x + b1), xs.map(x => m * x + b2)]);
    let kinds = r.shuffle(['diff', 'shift', 'slope', 'meet', 'rate']);
    if (kinds.slice(0, 2).includes('slope') && kinds.slice(0, 2).includes('meet')) kinds = [kinds[0], kinds[2]];   // שתי טענות כמעט זהות
    kinds = kinds.slice(0, 2);
    const parts = kinds.map(kd => {
      const c = claim(kd, r, m, b1, b2);
      const ch = choice(r, [
        { t: `${VERD(c.truth)}, כי ${c.good}`, c: c.truth, ok: true },
        { t: `${VERD(!c.truth)}, כי ${c.myth}`, c: !c.truth, trap: true },
        { t: `${VERD(c.truth)}, כי ${c.myth2}`, c: 'bad' }]);
      const gy = yRange([-2 * Math.abs(m) + Math.min(b1, b2), 2 * Math.abs(m) + Math.max(b1, b2)]);
      const g = graph([-3, 3], gy.y, gy.yStep,
        [{ m, b: b1, role: 'whole', label: 'A' }, { m, b: b2, role: 'part', label: 'B' }], [{ x: 0, y: b1, role: 'whole' }, { x: 0, y: b2, role: 'part' }]);
      return part(`טענה: ${c.t} נכונה או לא? בחרו גם את הנימוק.`, ch.ans, ch.ans.options[ch.ans.correct], `${VERD(c.truth)}: ${c.good}`,
        c.hint,
        [{ did: `m: ${nn(m)} ו־${nn(m)}. b: ${nn(b1)} ו־${nn(b2)}`, why: 'אותו m = ישרים מקבילים. ההפרש בין ה־b = ההזזה.', vis: g },
          { did: `הטענה ${VERD(c.truth)}`, why: c.good + '.' }],
        chTrap(ch, 'הנימוק חשוב: m קובע תלילות, b קובע הזזה למעלה או למטה.'), { k: 'claim', c: { kind: c.kind, p: c.p }, codes: ch.codes });
    });
    return {
      type: 't3_claims', tpl: 't3_claims', key: `t3_claims:${m}:${b1}:${b2}`,
      text: `נתונות שתי פונקציות: A: ${eqM(m, b1)} ו־B: ${eqM(m, b2)}.`, visual: vis,
      idea: 'אותו m = מקבילים. ההפרש בין ה־b = ההפרש בכל x', parts, data: { L: { A: { m, b: b1 }, B: { m, b: b2 } }, xy: ['A', 'B'] }
    };
  }

  function t3_parallel(topic, r) {
    const m = r.pick([2, 3, 4, -2, -3]), b = pickB(r, -5, 5);
    if (fromBook(m, b) || Math.abs(b) === Math.abs(m)) return null;
    let c = pickB(r, -6, 6); if (c === b) return null;
    let k = r.pick([2, 3, 4, 5, -2, -3, -4].filter(v => v !== m && v !== -m)); if (k === b) return null;
    const gy = yRange([-2 * Math.abs(m) + b, 2 * Math.abs(m) + b]);
    const g = graph([-3, 3], gy.y, gy.yStep, [{ m, b, role: 'whole', label: 'L' }], [{ x: 0, y: b, role: 'part' }]);
    const o1 = [[m, c], [k, b], [-m, c]];
    if (new Set(o1.map(o => eq(o[0], o[1]))).size < 3) return null;
    const ch1 = choice(r, [{ t: eq(m, c), c: o1[0], ok: true }, { t: eq(k, b), c: o1[1], trap: true }, { t: eq(-m, c), c: o1[2] }]);
    const p1 = part('איזה ישר מקביל ל־L?', ch1.ans, eq(m, c), `מקביל ← אותו m = ${nn(m)}`, 'ישרים מקבילים עולים או יורדים באותה תלילות.',
      [{ did: `ל־L יש m = ${nn(m)}`, why: 'מקבילים = אותו שיפוע. b יכול להיות שונה.' },
        { did: `${eq(m, c)} מקביל`, why: `גם לו m = ${nn(m)}. הוא רק מוזז על ציר y.`, vis: gAdd(g, { lines: [{ m, b: c, role: 'key', label: eq(m, c) }] }) }],
      chTrap(ch1, 'אותו b לא אומר מקבילים. מקבילים = אותו m.'), { k: 'par', L: 'A', codes: ch1.codes });
    const k2 = r.pick([1, 5, -1, -4].filter(v => v !== m && v !== k && v !== -m));
    const o2 = [[k2, b], [m, c], [b, m]];
    if (new Set(o2.map(o => eq(o[0], o[1]))).size < 3 || b === m) return null;
    const ch2 = choice(r, [{ t: eq(k2, b), c: o2[0], ok: true }, { t: eq(m, c), c: o2[1], trap: true }, { t: eq(b, m), c: o2[2] }]);
    const p2 = part('איזה ישר חותך את ציר y באותה נקודה כמו L?', ch2.ans, eq(k2, b), `אותה נקודה על ציר y ← אותו b = ${nn(b)}`, 'מה קובע איפה הישר חותך את ציר y?',
      [{ did: `L חותך את ציר y ב־${pt(0, b)}`, why: 'b הוא הגובה כאשר x = 0.' },
        { did: `${eq(k2, b)} עובר גם הוא ב־${pt(0, b)}`, why: 'אותו b, שיפוע אחר: הישרים נחתכים על ציר y.', vis: gAdd(g, { lines: [{ m: k2, b, role: 'key', label: eq(k2, b) }], points: [{ x: 0, y: b, role: 'key' }] }) }],
      chTrap(ch2, 'אותו m נותן ישר מקביל, לא אותה נקודה על ציר y.'), { k: 'sameB', L: 'A', codes: ch2.codes });
    return {
      type: 't3_parallel', tpl: 't3_parallel', key: `t3_parallel:${m}:${b}`,
      text: `הישר L הוא ${eqM(m, b)}.`, visual: g,
      idea: 'מקבילים = אותו m. אותה נקודה על ציר y = אותו b', parts: [p1, p2], data: { L: { A: { m, b } } }
    };
  }

  function t3_slope(topic, r) {
    const m = r.pick([2, 3, -2, -3, 4, -1]), b = pickB(r, -6, 8);
    if (fromBook(m, b)) return null;
    const x1 = r.pick([1, 2]), x2 = x1 + r.pick([2, 3]);
    const y1 = m * x1 + b, y2 = m * x2 + b;
    if (y2 === 0) return null;
    const ratio = y2 / x2;
    if (!nice(ratio) || r2(ratio) === m) return null;
    const gy = yRange([y1, y2, b, m * 5 + b]);
    if (gy.y[1] - gy.y[0] > 30) return null;
    const g = graph([-1, 5], gy.y, gy.yStep, [{ m, b, role: 'whole' }], [{ x: x1, y: y1, label: 'A', role: 'whole' }, { x: x2, y: y2, label: 'B', role: 'whole' }]);
    const ch = choice(r, [
      { t: 'לא. שיפוע = שינוי ב־y חלקי שינוי ב־x', c: 'dydx', ok: true },
      { t: 'כן. שיפוע = y חלקי x של נקודה', c: 'yx', trap: true },
      { t: 'לא. שיפוע = שינוי ב־x חלקי שינוי ב־y', c: 'dxdy' }]);
    const p1 = part(`טענה: השיפוע הוא y : x של B, כלומר ${nn(y2)} : ${x2} = ${nn(r2(ratio))}. נכון? בחרו גם את הנימוק.`, ch.ans, ch.ans.options[ch.ans.correct],
      'שיפוע = (שינוי ב־y) : (שינוי ב־x)', 'בדקו: האם הישר עובר בראשית הצירים?',
      [{ did: `הישר לא עובר ב־(0, 0)`, why: `b = ${nn(b)}. y : x עובד רק כשהישר יוצא מהראשית.`, vis: gAdd(g, { points: [{ x: 0, y: b, role: 'part', label: 'b' }] }) }],
      chTrap(ch, 'y : x נותן שיפוע רק כש־b = 0.'), { k: 'slopeDef', codes: ch.codes });
    const dy = y2 - y1, dx = x2 - x1;
    const p2 = part('מה השיפוע של הישר?', num(m), `m = ${nn(m)}`, `(${nn(y2)} ${MI} ${pn(y1)}) : (${x2} ${MI} ${x1}) = ${nn(m)}`,
      'חשבו שינוי ב־y ושינוי ב־x בין A ל־B.',
      [{ did: 'שינוי ב־y חלקי שינוי ב־x', why: `מ־A ל־B: x גדל ב־${dx}, y השתנה ב־${nn(dy)}.`,
        rows: [R([T('m', 'pct'), T('='), F([T(nn(y2) + ' ' + MI + ' ' + pn(y1))], [T(x2 + ' ' + MI + ' ' + x1)]), T('='), F([T(nn(dy))], [T(dx)]), T('='), T(nn(m), 'key')], 6)] }],
      m < 0 ? { text: 'הישר יורד, ולכן השיפוע שלילי.', wrong: -m } : { text: 'זה y : x, לא השיפוע.', wrong: r2(ratio) }, { k: 'm', L: 'A' });
    return {
      type: 't3_slope', tpl: 't3_slope', key: `t3_slope:${m}:${b}`,
      text: `הישר בגרף עובר בנקודות A${pt(x1, y1)} ו־B${pt(x2, y2)}.`, visual: g,
      idea: 'שיפוע = שינוי ב־y : שינוי ב־x, לא y : x', parts: [p1, p2], data: { L: { A: { m, b } }, ratio: r2(ratio) }
    };
  }

  // =====================================================================
  // רמה 4 · אתגר (מצבים מהחיים: שני ישרים, נקודות)
  // =====================================================================
  function pickCtx(topic, type, r, used) {
    const all = topic.ctx[type], fresh = used ? all.filter(c => !used.has(c.id)) : all;
    return r.pick(fresh.length ? fresh : all);
  }

  // כל הצירופים התקינים לשני ישרים מהחיים (A מתחיל גבוה יותר)
  function combos(cx) {
    const out = [];
    if (cx.dir === 'down') {
      for (const bA of cx.bA) for (const TA of cx.TA) for (const bB of cx.bB) for (const TB of cx.TB) {
        if (bB >= bA || TB <= TA || bA % TA || bB % TB) continue;
        const sA = bA / TA, sB = bB / TB; if (sA <= sB) continue;
        const Xc = (bA - bB) / (sA - sB); if (!Number.isInteger(Xc) || Xc < 2 || Xc >= TA) continue;   // חיתוך ב־x = 1 קל מדי (ו״אחרי 1 שעות״)
        const Y = bA - sA * Xc; if (Y <= 0 || Y === Xc) continue;
        out.push({ A: { m: -sA, b: bA }, B: { m: -sB, b: bB }, X: Xc, Y, xmax: TB, ymax: bA });
      }
    } else {
      for (const bA of cx.bA) for (const mA of cx.mA) for (const bB of cx.bB) for (const mB of cx.mB) {
        if (bB >= bA || mB <= mA) continue;
        const Xc = (bA - bB) / (mB - mA); if (!Number.isInteger(Xc) || Xc < 2 || Xc > cx.maxX) continue;
        const Y = bA + mA * Xc; if (Y === Xc) continue;
        const xmax = Math.min(10, Xc * 2);
        out.push({ A: { m: mA, b: bA }, B: { m: mB, b: bB }, X: Xc, Y, xmax, ymax: Math.max(bA + mA * xmax, bB + mB * xmax) });
      }
    }
    return out;
  }

  function lifeGraph(cx, c, withLabels) {
    const ys = niceStep(c.ymax), yTop = Math.ceil(c.ymax / ys) * ys;
    const pts = [{ x: c.X, y: c.Y, role: 'key', label: pt(c.X, c.Y) }];
    if (withLabels) { pts.push({ x: 0, y: c.A.b, role: 'whole', label: String(c.A.b) }); pts.push({ x: 0, y: c.B.b, role: 'part', label: String(c.B.b) }); }
    return graph([0, c.xmax], [0, yTop], ys, [{ m: c.A.m, b: c.A.b, role: 'whole', label: cx.nA }, { m: c.B.m, b: c.B.b, role: 'part', label: cx.nB }], pts, { xLabel: cx.xl, yLabel: cx.yl, xStep: niceStep(c.xmax) });
  }

  function t4_two(topic, r, used) {
    const cx = pickCtx(topic, 't4_two', r, used);
    const all = combos(cx); if (!all.length) return null;
    const c = r.pick(all);
    const g = lifeGraph(cx, c, true);
    const v = { X: c.X, Y: c.Y, nA: cx.nA, nB: cx.nB };
    const down = cx.dir === 'down';
    // סעיף ראשון: משמעות החיתוך או מי מהיר יותר
    const mean = () => {
      const ch = choice(r, [
        { t: fill(cx.meet, v), c: [c.X, c.Y], ok: true },
        { t: fill(cx.meet, { X: c.Y, Y: c.X }), c: [c.Y, c.X], trap: true },
        { t: fill(cx.alt, v), c: down ? [c.X, 0] : [0, c.Y] }]);
      return part('מה מייצגת נקודת החיתוך של שני הישרים?', ch.ans, ch.ans.options[ch.ans.correct], `${pt(c.X, c.Y)}: x = ${c.X} ${cx.xu}, y = ${c.Y} ${cx.yu}`,
        `בנקודת החיתוך לשני הישרים אותו x ואותו y. מה x כאן ומה y?`,
        [{ did: `החיתוך: ${pt(c.X, c.Y)}`, why: `x = ${cx.xl}, y = ${cx.yl}. בנקודה הזאת הערכים של שניהם שווים.`, vis: gAdd(g, { hlPoints: [pt(c.X, c.Y)] }) }],
        chTrap(ch, 'המספר הראשון בנקודה הוא x, השני הוא y. לא להחליף.'), { k: 'cross', A: 'A', B: 'B', codes: ch.codes });
    };
    const fast = () => {
      const f = down ? 'A' : 'B';
      const ch = choice(r, [
        { t: `${down ? cx.nA : cx.nB}: הישר ${down ? 'יורד' : 'עולה'} בתלילות רבה יותר`, c: f, ok: true },
        { t: `${down ? cx.nB : cx.nA}: ההתחלה ${down ? 'נמוכה' : 'גבוהה'} יותר`, c: f === 'A' ? 'B' : 'A' },
        { t: 'באותו קצב: הישרים נחתכים', c: 'same', trap: true }]);
      const mA = Math.abs(c.A.m), mB = Math.abs(c.B.m);
      return part(cx.fastQ, ch.ans, ch.ans.options[ch.ans.correct], `${mA} מול ${mB} ${cx.rateU}`, 'השוו את התלילות של הישרים, לא את נקודת ההתחלה.',
        [{ did: `קצב: ${cx.nA} ${mA}, ${cx.nB} ${mB} ${cx.rateU}`, why: 'הקצב הוא השיפוע: כמה y משתנה בכל יחידה של x.' },
          { did: `הקצב של ${down ? cx.nA : cx.nB} מהיר יותר`, why: `${Math.max(mA, mB)} גדול מ־${Math.min(mA, mB)}. ישר תלול יותר = קצב מהיר יותר.` }],
        chTrap(ch, 'בחיתוך הערכים שווים, לא הקצבים.'), { k: 'faster', A: 'A', B: 'B', codes: ch.codes });
    };
    const rate = () => {
      const s = Math.abs(c.A.m), w = r2(c.Y / c.X);
      return part(fill(cx.rateQ, v), num(s, cx.rateUnit), `${s} ${cx.rateU}`, `(${c.A.b} ${MI} ${c.Y}) : ${c.X} = ${s}`,
        `מ־x = 0 עד x = ${c.X}: בכמה ${down ? 'ירד' : 'עלה'} y? חלקו במספר ה${cx.xu}.`,
        [{ did: `מ־${pt(0, c.A.b)} עד ${pt(c.X, c.Y)}`, why: `ב־${c.X} ${cx.xu} y ${down ? 'ירד' : 'עלה'} ב־${Math.abs(c.A.b - c.Y)}. מחלקים כדי לדעת כמה ביחידה אחת.`,
          rows: [R([F([T(Math.abs(c.A.b - c.Y))], [T(c.X)]), T('='), T(s, 'key')], 2)] }],
        w !== s ? { text: 'y : x של נקודת החיתוך זה לא הקצב. צריך שינוי ב־y חלקי שינוי ב־x.', wrong: w } : { text: `${c.A.b} זה הערך בהתחלה, לא הקצב.`, wrong: c.A.b }, { k: 'absm', L: 'A' });
    };
    const zero = () => {
      const zB = -c.B.b / c.B.m;
      return part(fill(cx.zeroQ, v), num(zB, cx.xu), `אחרי ${zB} ${cx.xu}`, `${c.B.b} : ${Math.abs(c.B.m)} = ${zB}`,
        'חפשו איפה הישר פוגש את ציר x, כי שם y = 0.',
        [{ did: `${cx.nB}: מתחיל ב־${c.B.b}, יורד ${Math.abs(c.B.m)} בכל יחידה`, why: `צריך לרדת את כל ה־${c.B.b}. מחלקים בקצב.`,
          rows: [R([F([T(c.B.b, 'part')], [T(Math.abs(c.B.m), 'pct')]), T('='), T(zB, 'key')], 2)], vis: gAdd(g, { points: [{ x: zB, y: 0, role: 'key' }] }) }],
        zB !== c.X ? { text: 'נקודת החיתוך היא לא הרגע שמגיעים ל־0. מחפשים איפה y = 0.', wrong: c.X } : null, { k: 'zero', L: 'B' });
    };
    const value = () => {
      const K = c.xmax + r.int(1, 4), yK = c.B.m * K + c.B.b;
      return part(fill(cx.valQ, { K: mk('whole', K), nB: cx.nB }), num(yK, cx.yu), `${yK} ${cx.yu}`, `${c.B.m} · ${K} + ${c.B.b} = ${yK}`,
        `מצאו את המשוואה של ${cx.nB}, והציבו x = ${K}.`,
        [{ did: `המשוואה של ${cx.nB}: ${eq(c.B.m, c.B.b)}`, why: `b = ${c.B.b} (ההתחלה), m = ${c.B.m} (בכל יחידה של x).`, rows: [eqRow(c.B.m, c.B.b)] },
          { did: `מציבים x = ${K}`, why: 'הגרף לא מגיע לשם, אבל המשוואה כן.', rows: [R([T(c.B.m, 'pct'), T('·'), T(K, 'whole'), T('+'), T(c.B.b, 'part'), T('='), T(yK, 'key')], 6)] }],
        { text: 'שכחו את מה שהיה בהתחלה (b).', wrong: c.B.m * K }, { k: 'y', L: 'B', x: K });
    };
    const eqA = () => {
      const L = down ? c.A : c.B, nm = down ? cx.nA : cx.nB;
      const tr = down ? { text: 'הישר יורד, ולכן השיפוע שלילי.', wrong: -L.m, field: 0 } : (L.b !== L.m ? { text: 'b הוא הערך בהתחלה, m הוא הקצב. לא להחליף.', wrong: L.b, field: 0 } : null);
      return part(`כתבו את המשוואה של ${nm}.`, nums(L.m, L.b), eq(L.m, L.b), `m = ${nn(L.m)}, b = ${L.b}`, 'b = הערך כש־x = 0. m = השינוי בכל יחידה של x.',
        [{ did: `b = ${L.b}`, why: 'הישר מתחיל שם על ציר y.' }, { did: `m = ${nn(L.m)}`, why: down ? 'בכל יחידה של x, y יורד. לכן m שלילי.' : 'בכל יחידה של x, y עולה בקצב הזה.', rows: [eqRow(L.m, L.b)] }],
        tr, { k: 'eq', L: down ? 'A' : 'B' });
    };
    const p1 = r.pick([mean, fast])();
    const p2 = r.pick(down ? [rate, zero, eqA] : [value, eqA])();
    return {
      type: 't4_two', tpl: cx.id, key: `t4_two:${cx.id}:${c.A.b}:${c.A.m}:${c.B.b}:${c.B.m}`,
      text: cx.t, visual: g, idea: 'בנקודת החיתוך: אותו x ואותו y לשני הישרים',
      parts: [p1, p2], data: { L: { A: c.A, B: c.B } },
      check: `בדיקה: ${eq(c.A.m, c.A.b)} ו־${eq(c.B.m, c.B.b)} נותנים שניהם y = ${c.Y} כאשר x = ${c.X}.`
    };
  }

  function t4_plans(topic, r, used) {
    const cx = pickCtx(topic, 't4_plans', r, used);
    const all = [];
    for (const bA of cx.bA) for (const mA of cx.mA) for (const mB of cx.mB) {
      if (mB <= mA) continue;
      const Xc = bA / (mB - mA); if (!Number.isInteger(Xc) || Xc < 2 || Xc > 5) continue;
      const Y = mB * Xc; if (Y === Xc) continue;
      const xmax = Xc * 2; all.push({ A: { m: mA, b: bA }, B: { m: mB, b: 0 }, X: Xc, Y, xmax, ymax: Math.max(mB * xmax, mA * xmax + bA) });
    }
    if (!all.length) return null;
    const c = r.pick(all);
    const g = lifeGraph(cx, c, false);
    const v = { X: c.X, Y: c.Y, mA: mk('pct', c.A.m), bA: mk('part', c.A.b), mB: mk('pct', c.B.m) };
    const mean = () => {
      const ch = choice(r, [
        { t: fill(cx.meet, v), c: [c.X, c.Y], ok: true },
        { t: fill(cx.meet, { X: c.Y, Y: c.X }), c: [c.Y, c.X], trap: true },
        { t: fill(cx.alt, v), c: [0, c.Y] }]);
      return part('מה מייצגת נקודת החיתוך?', ch.ans, ch.ans.options[ch.ans.correct], `${pt(c.X, c.Y)}`, `x = ${cx.xl}, y = המחיר. מה שווה בחיתוך?`,
        [{ did: `החיתוך: ${pt(c.X, c.Y)}`, why: `ב־${c.X} ${cx.xu} ${cx.both} אותו מחיר.`, vis: gAdd(g, { hlPoints: [pt(c.X, c.Y)] }) }],
        chTrap(ch, `המספר הראשון הוא x (${cx.xl}), השני הוא y (המחיר).`), { k: 'cross', A: 'A', B: 'B', codes: ch.codes });
    };
    const cheap = () => {
      const N = c.X + r.int(1, Math.max(1, c.xmax - c.X));
      const ch = choice(r, [
        { t: `${cx.nA}: אחרי החיתוך הישר נמוך יותר`, c: 'A', ok: true },
        { t: `${cx.nB}: אין ${cx.feeW}`, c: 'B', trap: true },
        { t: 'אותו מחיר: הישרים נחתכים', c: 'same' }]);
      const pa = c.A.m * N + c.A.b, pb = c.B.m * N;
      return part(`מתכננים ${mk('whole', N)} ${cx.xu}. ${cx.cheapQ}`, ch.ans, ch.ans.options[ch.ans.correct], `${cx.nA}: ${pa} ₪, ${cx.nB}: ${pb} ₪`,
        `${N} גדול מ־${c.X}. מה קורה אחרי נקודת החיתוך?`,
        [{ did: `${N} ${cx.xu} זה אחרי החיתוך`, why: `אחרי ${c.X} ${cx.xu} הישר של ${cx.nA} עולה לאט יותר ונשאר מתחת.` },
          { did: `${cx.nA}: ${pa} ₪. ${cx.nB}: ${pb} ₪`, why: `${c.A.m} · ${N} + ${c.A.b} = ${pa}, ו־${c.B.m} · ${N} = ${pb}.` }],
        chTrap(ch, `את ${cx.feeD} משלמים רק פעם אחת. אחרי החיתוך המחיר לכל ${cx.one} קובע.`), { k: 'cheaper', A: 'A', B: 'B', N, codes: ch.codes });
    };
    const eqA = () => part(`כתבו את המשוואה של ${cx.nA}.`, nums(c.A.m, c.A.b), eq(c.A.m, c.A.b), `m = ${c.A.m}, b = ${c.A.b}`,
      `b = ${cx.feeD}. m = המחיר לכל ${cx.one}.`,
      [{ did: `b = ${c.A.b}`, why: `את ${cx.feeD} משלמים גם כש־x = 0.` }, { did: `m = ${c.A.m}`, why: `על כל ${cx.one} משלמים עוד ${c.A.m} ₪.`, rows: [eqRow(c.A.m, c.A.b)] }],
      { text: `m הוא המחיר לכל ${cx.one}, b הוא ${cx.feeD}.`, wrong: c.A.b, field: 0 }, { k: 'eq', L: 'A' });
    const costA = () => {
      const K = r.int(c.xmax + 1, c.xmax + 6), y = c.A.m * K + c.A.b;
      return part(`כמה יעלו ${mk('whole', K)} ${cx.xu} ב${cx.nA}?`, num(y, '₪'), `${y} ₪`, `${c.A.m} · ${K} + ${c.A.b} = ${y}`, `${cx.feeD} ועוד ${K} פעמים ${c.A.m}.`,
        [{ did: `מציבים x = ${K}`, why: `המשוואה: ${eq(c.A.m, c.A.b)}.`, rows: [R([T(c.A.m, 'pct'), T('·'), T(K, 'whole'), T('+'), T(c.A.b, 'part'), T('='), T(y, 'key')], 6)] }],
        { text: `שכחו את ${cx.feeD}.`, wrong: c.A.m * K }, { k: 'y', L: 'A', x: K });
    };
    const p1 = r.pick([mean, cheap])();
    const p2 = r.pick([eqA, costA])();
    return {
      type: 't4_plans', tpl: cx.id, key: `t4_plans:${cx.id}:${c.A.b}:${c.A.m}:${c.B.m}`,
      text: fill(cx.t, v), visual: g, idea: 'אחרי החיתוך, הזול יותר הוא הישר הנמוך יותר',
      parts: [p1, p2], data: { L: { A: c.A, B: c.B } },
      check: `בדיקה: ${c.A.m} · ${c.X} + ${c.A.b} = ${c.Y}, וגם ${c.B.m} · ${c.X} = ${c.Y}.`
    };
  }

  function t4_points(topic, r, used) {
    const cx = pickCtx(topic, 't4_points', r, used);
    const m = r.pick(cx.m);
    let b, x1, x2;
    if (m < 0) {
      const x0 = r.pick(cx.x0); b = r2(-m * x0);
      if (!Number.isInteger(b)) return null;
      x1 = r.pick([2, 4]); x2 = x1 + r.pick([2, 4]); if (x2 >= x0) return null;
    } else { b = r.pick(cx.b); x1 = r.pick([2, 4]); x2 = x1 + r.pick([2, 4, 6]); }
    const y1 = r2(m * x1 + b), y2 = r2(m * x2 + b);
    if (!Number.isInteger(y1) || !Number.isInteger(y2) || y1 <= 0 || y2 <= 0) return null;
    if (fromBook(m, b)) return null;
    const v = { x1: mk('whole', x1), y1: mk('whole', y1), x2: mk('whole', x2), y2: mk('whole', y2) };
    const xmax = m < 0 ? -b / m : x2 + 2, ymax = Math.max(b, y1, y2, m > 0 ? m * xmax + b : 0);
    const ys = niceStep(ymax), xs = niceStep(xmax);
    const g = graph([0, Math.ceil(xmax / xs) * xs], [0, Math.ceil(ymax / ys) * ys], ys, [], [{ x: x1, y: y1, label: 'A', role: 'whole' }, { x: x2, y: y2, label: 'B', role: 'whole' }], { xLabel: cx.xl, yLabel: cx.yl, xStep: xs });
    const dy = r2(y2 - y1), dx = x2 - x1, mx1 = r2(m * x1);
    const yx = r2(y1 / x1);
    const p1 = part('כתבו את המשוואה y = mx + b.', nums(m, b), eq(m, b), `m = ${nn(dy)} : ${dx} = ${nn(m)}, b = ${nn(y1)} ${MI} ${pn(mx1)} = ${nn(b)}`,
      'קודם שיפוע משתי הנקודות, ואז הציבו נקודה כדי למצוא b.',
      [{ did: 'שיפוע = שינוי ב־y : שינוי ב־x', why: `מ־A ל־B: x גדל ב־${dx}, y השתנה ב־${nn(dy)}.`,
        rows: [R([T('m', 'pct'), T('='), F([T(nn(y2) + ' ' + MI + ' ' + nn(y1))], [T(x2 + ' ' + MI + ' ' + x1)]), T('='), F([T(nn(dy))], [T(dx)]), T('='), T(nn(m), 'key')], 6)] },
        { did: `מציבים את A${pt(x1, y1)}`, why: 'הנקודה על הישר, ולכן היא מקיימת את המשוואה. נשאר רק b.',
          rows: [R([T(nn(y1), 'whole'), T('='), T(pn(m), 'pct'), T('·'), T(x1, 'whole'), T('+'), T('b', 'part')]), R([T('b', 'part'), T('='), T(nn(y1)), T(MI), T(pn(mx1)), T('='), T(nn(b), 'key')], 6)] },
        { did: eq(m, b), why: m < 0 ? 'm שלילי כי y יורד. b הוא y כאשר x = 0.' : 'b הוא y כאשר x = 0, ההתחלה.', rows: [eqRow(m, b)], vis: gAdd(g, { lines: [{ m, b, role: 'whole' }], points: [{ x: 0, y: b, role: 'part', label: 'b' }] }) }],
      m < 0 ? { text: 'y קטן כש־x גדל, ולכן m שלילי.', wrong: -m, field: 0 } : (yx !== m ? { text: 'שיפוע הוא לא y : x של נקודה אחת.', wrong: yx, field: 0 } : null), { k: 'eq', L: 'A' });
    let p2;
    if (m < 0) {
      const x0 = r2(-b / m);
      p2 = part(cx.zeroQ, num(x0, cx.xu), fill(cx.zeroA, { X: nn(x0) }), `0 = ${nn(m)}x + ${b} ← x = ${nn(x0)}`, 'שם y = 0. הציבו y = 0 ופתרו.',
        [{ did: 'מציבים y = 0', why: `${cx.zeroW}: אז y = 0.`, rows: [R([T('0', 'whole'), T('='), T(nn(m), 'pct'), T('·'), X(), T('+'), T(b, 'part')], undefined, MI + ' ' + b)] },
          { did: `מחסירים ${b} ומחלקים ב־${pn(m)}`, why: 'כך x נשאר לבד.', rows: [R([T(nn(-b)), T('='), T(nn(m), 'pct'), T('·'), X()], undefined, ': ' + pn(m)), R([X(), T('='), F([T(nn(-b))], [T(pn(m), 'pct')]), T('='), T(nn(x0), 'key')], 4)] }],
        { text: `${b} הוא b: הערך כאשר x = 0. מחפשים את x שבו y = 0.`, wrong: b }, { k: 'zero', L: 'A' });
    } else {
      const K = x2 + r.pick([4, 6, 8]), yK = r2(m * K + b);
      p2 = part(fill(cx.valQ, { K: mk('whole', K) }), num(yK, cx.yu), `${nn(yK)} ${cx.yu}`, `${nn(m)} · ${K} + ${b} = ${nn(yK)}`, `הציבו x = ${K} במשוואה.`,
        [{ did: `מציבים x = ${K}`, why: 'המשוואה נותנת y לכל x.', rows: [R([T(nn(m), 'pct'), T('·'), T(K, 'whole'), T('+'), T(b, 'part'), T('='), T(nn(yK), 'key')], 6)] }],
        { text: 'שכחו להוסיף את b.', wrong: r2(m * K) }, { k: 'y', L: 'A', x: K });
    }
    return {
      type: 't4_points', tpl: cx.id, key: `t4_points:${cx.id}:${m}:${b}`,
      text: fill(cx.t, v), visual: g, idea: 'm = שינוי ב־y : שינוי ב־x. אחר כך b = y − m · x',
      parts: [p1, p2], data: { L: { A: { m, b } } },
      check: `בדיקה ב־B: ${nn(m)} · ${x2} + ${b} = ${nn(y2)}.`
    };
  }

  const BUILD = { t1_table, t1_read, t1_shift, t2_table, t2_graph, t2_shift, t2_life, t3_claims, t3_parallel, t3_slope, t4_two, t4_plans, t4_points };

  // =====================================================================
  // gen / set / verify
  // =====================================================================
  function gen(topic, level, seed, typeHint, used) {
    const r = S.rng(seed);
    const L = topic.levels[String(level)];
    const type = typeHint || r.pick(L.types);
    if (!BUILD[type]) throw new Error('סוג שאלה לא מוכר: ' + type);
    for (let attempt = 0; attempt < 200; attempt++) {
      const q = BUILD[type](topic, r, used);
      if (!q) continue;
      if (used && used.has(q.key) && attempt < 150) continue;
      q.kind = 'lin'; q.level = level; q.seed = seed;
      q.skill = (topic.skills && topic.skills[type]) || type;
      if (verify(q)) return q;
    }
    throw new Error('לא נמצאו מספרים מתאימים ל־' + type);
  }

  function set(topic, seed, plan) {
    const out = []; let s = seed;
    const used = new Set();
    for (const [level, type] of plan) {
      const q = gen(topic, level, s, type, used);
      used.add(q.tpl); used.add(q.key);
      out.push(q);
      s = (s * 7919 + 104729) % 2147483647;
    }
    return out;
  }

  // ---------- בדיקה כפולה: כל תשובה מחושבת שוב מהישרים ----------
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function expected(spec, q) {
    const L = q.data.L, f = k => L[k];
    switch (spec.k) {
      case 'y': return { v: f(spec.L).m * spec.x + f(spec.L).b };
      case 'b': return { v: f(spec.L).b };
      case 'm': return { v: f(spec.L).m };
      case 'absm': return { v: Math.abs(f(spec.L).m) };
      case 'eq': return { f: [f(spec.L).m, f(spec.L).b] };
      case 'diff': return { v: Math.abs(f(spec.A).b - f(spec.B).b) };
      case 'zero': return { v: -f(spec.L).b / f(spec.L).m };
      case 'xfor': return { v: (spec.y - f(spec.L).b) / f(spec.L).m };
      case 'dir': { const d = f(spec.A).b - f(spec.B).b; return { c: d > 0 ? 'up' : 'down' }; }
      case 'onLine': return { test: c => c[1] === f(spec.L).m * c[0] + f(spec.L).b };
      case 'par': return { test: c => c[0] === f(spec.L).m };
      case 'sameB': return { test: c => c[1] === f(spec.L).b && c[0] !== f(spec.L).m };
      case 'cross': { const A = f(spec.A), B = f(spec.B); const x = (B.b - A.b) / (A.m - B.m); return { c: [x, A.m * x + A.b] }; }
      case 'faster': { const a = Math.abs(f(spec.A).m), b = Math.abs(f(spec.B).m); return { c: a > b ? 'A' : b > a ? 'B' : 'same' }; }
      case 'cheaper': { const A = f(spec.A), B = f(spec.B); const a = A.m * spec.N + A.b, b = B.m * spec.N + B.b; return { c: a < b ? 'A' : b < a ? 'B' : 'same' }; }
      case 'claim': return { c: claimTruth(spec.c, L.A.m, L.A.b, L.B.b) };
      case 'slopeDef': return { c: L.A.b !== 0 && q.data.ratio !== L.A.m ? 'dydx' : 'yx' };
    }
    return null;
  }

  function verify(q) {
    try {
      if (!q || !q.parts || !q.parts.length || q.parts.length > 4) return false;
      for (const k in q.data.L) { const l = q.data.L[k]; if (!nice(l.m) || !nice(l.b)) return false; }
      for (const p of q.parts) {
        const e = expected(p.spec, q); if (!e) return false;
        const a = p.answer;
        if (e.v !== undefined) {
          if (a.kind !== 'num' || !nice(e.v) || Math.abs(a.value - e.v) > EPS) return false;
          if (p.trap && (typeof p.trap.wrong !== 'number' || Math.abs(p.trap.wrong - a.value) < EPS)) return false;
        } else if (e.f) {
          if (a.kind !== 'nums' || a.fields.length !== 2 || a.fields.some((fl, i) => Math.abs(fl.value - e.f[i]) > EPS)) return false;
          if (p.trap && (typeof p.trap.wrong !== 'number' || Math.abs(p.trap.wrong - a.fields[p.trap.field || 0].value) < EPS)) return false;
        } else {
          if (a.kind !== 'choice' || a.options.length < 2 || a.options.length > 4) return false;
          if (new Set(a.options).size !== a.options.length) return false;
          const codes = p.spec.codes, ok = i => (e.test ? e.test(codes[i]) : same(codes[i], e.c));
          const hits = codes.map((c, i) => ok(i)).filter(Boolean).length;
          if (hits !== 1 || !ok(a.correct)) return false;
          if (p.trap && (p.trap.wrong === a.correct || ok(p.trap.wrong))) return false;
        }
      }
      // טבלת ערכים: כל מספר בשורה תואם לישר שלו
      if (q.visual && q.visual.kind === 'xy') {
        const rows = q.visual.rows, xs = rows[0];
        const lines = q.data.xy || (q.type === 't1_table' ? ['B0', 'A'] : []);
        for (let i = 0; i < lines.length; i++) {
          const l = q.data.L[lines[i]];
          if (!rows[i + 1].every((v, j) => v === '?' || v === l.m * xs[j] + l.b)) return false;
        }
      }
      // נקודות בגרף בתוך התחום
      const gs = [q.visual].concat(...q.parts.map(p => p.steps.map(s => s.vis))).filter(g => g && g.kind === 'graph');
      for (const g of gs) for (const P of g.points) if (P.x < g.x[0] || P.x > g.x[1] || P.y < g.y[0] || P.y > g.y[1]) return false;
      return true;
    } catch (err) { return false; }
  }

  const ENGINE = { generic: true, gen, set, verify, eq, plain: t => t.replace(/⟦\w+\|([^⟧]*)⟧/g, '$1') };
  S.ENGINES.lin = ENGINE;
  if (typeof module !== 'undefined' && module.exports) module.exports = ENGINE;
})(typeof window !== 'undefined' ? window : globalThis);
