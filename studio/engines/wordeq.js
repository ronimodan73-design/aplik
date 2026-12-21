/* RONI AI STUDIO · מנוע "בעיות מילוליות וגרף תנועה" (wordeq) — ערכה: רוני מודן · שחקים
   מנוע כללי לפי ENGINE-CONTRACT.md. נעלם אחד, משוואה אחת (בלי מערכות).
   כל תשובה נבדקת שוב ב־verify: הסיפור נכתב שם כפונקציה g(x) = 0, x נמצא ממנה מחדש,
   ואפשרויות הבחירה נבדקות מול הסיפור עצמו (או מול הקווים שבגרף). בלי AI ובלי רשת. */
(function (root) {
  'use strict';
  const S = root.STUDIO || require('../core.js');
  const MI = '\u2212';
  const EPS = 1e-9;

  // ---------- מספרים וביטויים ----------
  const r2 = v => Math.round(v * 100) / 100;
  const nn = v => (v < 0 ? MI + S.n(-v) : S.n(v));
  const nice = v => isFinite(v) && Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;
  const mk = (role, v) => `⟦${role}|${v}⟧`;
  const fill = (tpl, v) => tpl.replace(/\{(\w+)\}/g, (m0, k) => (v[k] !== undefined ? v[k] : m0));
  const cx = a => (a === 1 ? 'x' : a === -1 ? MI + 'x' : nn(a) + 'x');                 // 3x, x, −x
  const lx = (a, b) => {                                                                // 3x + 2, x − 5
    if (a === 0) return nn(b);
    let s = cx(a);
    if (b > 0) s += ' + ' + S.n(b); else if (b < 0) s += ' ' + MI + ' ' + S.n(-b);
    return s;
  };
  const par = (a, b) => '(' + lx(a, b) + ')';
  const sg = b => (b < 0 ? MI : '+');

  // ---------- אסימונים לשורות חשבון ----------
  const T = (t, r) => (r ? { t: String(t), r } : { t: String(t) });
  const X = () => ({ t: 'x', r: 'x' });
  const R = (cells, res, intent) => { const o = { cells }; if (res !== undefined) o.res = res; if (intent) o.intent = intent; return o; };
  const cutTok = (t, r) => { const o = T(t, r); o.cut = true; return o; };

  // ---------- תשובות וסעיפים ----------
  const num = (v, unit) => (unit ? { kind: 'num', value: v, unit } : { kind: 'num', value: v });
  function part(ask, answer, answerText, oneLine, hint, steps, trap, spec) {
    return { ask, answer, answerText, oneLine, hint, steps, trap: trap || null, spec };
  }
  function choice(r, items) {
    const sh = r.shuffle(items);
    const ans = { kind: 'choice', options: sh.map(i => i.t), correct: sh.findIndex(i => i.ok) };
    return { ans, codes: sh.map(i => i.c), trapIdx: sh.findIndex(i => i.trap) };
  }
  const chTrap = (ch, text) => (ch.trapIdx >= 0 ? { text, wrong: ch.trapIdx } : null);
  const chPart = (ask, ch, oneLine, hint, steps, trapText, spec) =>
    part(ask, ch.ans, ch.ans.options[ch.ans.correct], oneLine, hint, steps, chTrap(ch, trapText), Object.assign({ codes: ch.codes }, spec));
  const numTrap = (wrong, right, text) => (wrong !== null && wrong !== undefined && nice(wrong) && Math.abs(wrong - right) > EPS ? { text, wrong: r2(wrong) } : null);

  // ---------- פתרון משוואה על הלוח: A·x + B = C ----------
  // pre = הצעד הראשון (בניית המשוואה וכינוס). שורתו האחרונה = A·x + B = C. מוסיפים: העברה, חילוק כשבר עם קו צמצום.
  function solve(pre, A, B, C) {
    const steps = pre.slice();
    const last = steps[steps.length - 1].rows;
    const L = last[last.length - 1];
    const Rv = C - B, x = Rv / A;
    const divIntent = ': ' + (A < 0 ? '(' + nn(A) + ')' : nn(A));
    if (B !== 0) {
      L.intent = B > 0 ? MI + ' ' + S.n(B) : '+ ' + S.n(-B);
      steps.push({ did: `${B > 0 ? 'מחסירים' : 'מוסיפים'} ${S.n(Math.abs(B))} ${B > 0 ? 'משני' : 'לשני'} האגפים`, why: 'כך בצד אחד נשארים רק האיברים עם x.',
        rows: [R([T(cx(A), 'x'), T('='), T(nn(Rv), 'whole')], undefined, A !== 1 ? divIntent : undefined)] });
    } else if (A !== 1) L.intent = divIntent;
    if (A !== 1) {
      const An = A < 0 ? '(' + nn(A) + ')' : nn(A);
      steps.push({ did: `מחלקים את שני האגפים ב־${An}`, why: `החילוק מבטל את הכפל ב־${An}, ו־x נשאר לבד.`,
        rows: [R([{ fr: [[cutTok(nn(A)), X()], [cutTok(nn(A))]], cut: true }, T('='), { fr: [[T(nn(Rv))], [T(nn(A))]] }]), R([X(), T('='), T(nn(r2(x)), 'key')], 2)] });
    }
    return steps;
  }

  // ---------- גרפים ----------
  function niceStep(span, max) { for (const s of [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000]) if (span / s <= max) return s; return 2000; }
  function graph(xMax, yMax, lines, points, xl, yl, yStep) {
    const xs = niceStep(xMax, 12), ys = yStep && yMax / yStep <= 12 ? yStep : niceStep(yMax, 8);
    return { kind: 'graph', x: [0, Math.ceil(xMax / xs) * xs], y: [0, Math.ceil(yMax / ys) * ys], xStep: xs, yStep: ys, xLabel: xl, yLabel: yl, lines, points: points || [] };
  }
  const gAdd = (g, add) => {
    const c = JSON.parse(JSON.stringify(g));
    if (add.lines) c.lines = c.lines.concat(add.lines);
    if (add.points) c.points = c.points.concat(add.points);
    return c;
  };

  const pickCtx = (list, r, used) => { const fresh = used ? list.filter(c => !used.has(c.id)) : list; return r.pick(fresh.length ? fresh : list); };
  const ctxOf = (topic, k) => (topic.ctx && topic.ctx[k]) || [];
  const G = f => (f ? { was: 'הייתה', arrived: 'הגיעה', passed: 'עברה', to: 'לה', of: 'שלה', ran: 'רצה', ahead: 'לפניה' } : { was: 'היה', arrived: 'הגיע', passed: 'עבר', to: 'לו', of: 'שלו', ran: 'רץ', ahead: 'לפניו' });

  // =====================================================================
  // רמה 1 · צעד קטן (בר אילן)
  // =====================================================================
  function t1_consec(topic, r) {
    const d = r.pick([1, 1, 2]);
    let x = r.int(6, 45); if (d === 2 && x % 2) x++;
    const Sm = 3 * x + 3 * d;
    if (Sm === 63) return null;                                   // הספר
    const nx = lx(1, d), nx2 = lx(1, 2 * d);
    const ch1 = choice(r, d === 1
      ? [{ t: 'x + 1', c: [1, 1], ok: true }, { t: '2x', c: [2, 0], trap: true }, { t: 'x + 2', c: [1, 2] }]
      : [{ t: 'x + 2', c: [1, 2], ok: true }, { t: 'x + 1', c: [1, 1], trap: true }, { t: '2x', c: [2, 0] }]);
    const p1 = chPart('נסמן את המספר הקטן ב־x. מה המספר הבא אחריו?', ch1, `המספר הבא: ${nx}`,
      d === 1 ? 'עוקבים: כל מספר גדול ב־1 מהקודם.' : 'זוגיים עוקבים: כל מספר גדול ב־2 מהקודם.',
      [{ did: `אחרי x בא ${nx}`, why: d === 1 ? 'למשל אחרי 7 בא 8: מוסיפים 1, לא כופלים.' : 'למשל אחרי 8 בא 10: מוסיפים 2, כי 9 אינו זוגי.' }],
      d === 1 ? '2x זה פי 2. המספר הבא גדול רק ב־1.' : 'x + 1 הוא מספר אי־זוגי. הזוגי הבא הוא x + 2.', { k: 'next' });
    const ch2 = choice(r, [
      { t: `x + (${nx}) + (${nx2}) = ${Sm}`, c: [3, 3 * d, Sm], ok: true },
      d === 1 ? { t: `x + 2x + 3x = ${Sm}`, c: [6, 0, Sm], trap: true } : { t: `x + (x + 1) + (x + 2) = ${Sm}`, c: [3, 3, Sm], trap: true },
      { t: `3x = ${Sm}`, c: [3, 0, Sm] }]);
    const p2 = chPart(`כתבו משוואה: הסכום של שלושת המספרים הוא ${Sm}.`, ch2, `x + (${nx}) + (${nx2}) = ${Sm}`,
      'כתבו כל מספר בעזרת x, וחברו את שלושתם.',
      [{ did: 'מחברים את שלושת המספרים', why: `x, ${nx} ו־${nx2}. הסכום שלהם שווה ל־${Sm}.`,
        rows: [R([X(), T('+'), T(par(1, d)), T('+'), T(par(1, 2 * d)), T('='), T(Sm, 'whole')])] }],
      d === 1 ? 'המספרים הם x, x + 1, x + 2. לא x, 2x, 3x.' : 'x + 1 ו־x + 2 אינם שני זוגיים עוקבים.', { k: 'eq' });
    const p3 = part('פתרו את המשוואה. מה x?', num(x), `x = ${x}`, `3x + ${3 * d} = ${Sm} ⇒ x = ${x}`,
      'קודם מכנסים: את ה־x לחוד ואת המספרים לחוד.',
      solve([{ did: 'מכנסים איברים דומים', why: `שלושה x נותנים 3x. המספרים: ${d} + ${2 * d} = ${3 * d}.`, rows: [R([T('3x', 'x'), T('+'), T(3 * d), T('='), T(Sm, 'whole')])] }], 3, 3 * d, Sm),
      numTrap(Sm / 3, x, `${Sm} : 3 = ${Sm / 3} הוא המספר האמצעי. קודם מחסירים ${3 * d}, ורק אז מחלקים.`), { k: 'x' });
    const p4 = part('מה המספר הגדול מבין השלושה?', num(x + 2 * d), `${x + 2 * d}`, `${x} + ${2 * d} = ${x + 2 * d}`,
      `המספר הגדול הוא ${nx2}. הציבו את x.`,
      [{ did: `מציבים x = ${x} ב־${nx2}`, why: 'x הוא רק המספר הקטן. את התשובה מחשבים בסוף.', rows: [R([T(x, 'x'), T('+'), T(2 * d), T('='), T(x + 2 * d, 'key')], 4)] }],
      { text: 'x הוא המספר הקטן. שואלים על הגדול.', wrong: x }, { k: 'big' });
    return {
      type: 't1_consec', tpl: d === 1 ? 'consec' : 'consecEven', key: `t1_consec:${d}:${x}`,
      text: `מצאו שלושה מספרים ${d === 1 ? 'טבעיים עוקבים' : 'זוגיים עוקבים'} שהסכום שלהם ${mk('whole', Sm)}.`, visual: null,
      idea: 'מסמנים את הקטן ב־x. את השאר כותבים בעזרת x',
      parts: [p1, p2, p3, p4], data: { d, S: Sm },
      check: `בדיקה: ${x} + ${x + d} + ${x + 2 * d} = ${Sm}.`
    };
  }

  function t1_iso(topic, r) {
    const s = r.pick([1, -1]), k = r.int(2, 7);
    const x = s < 0 ? r.int(2 * k + 1, 2 * k + 12) : r.int(4, 16);
    const P = 3 * x + 2 * s * k;
    if (s < 0 && k === 5 && P === 26) return null;               // הספר
    const leg = x + s * k;
    const ch1 = choice(r, [{ t: lx(1, s * k), c: [1, s * k], ok: true }, { t: lx(1, -s * k), c: [1, -s * k], trap: true }, { t: `${k}x`, c: [k, 0] }]);
    const p1 = chPart('נסמן את אורך הבסיס ב־x. מה אורך שוק אחת?', ch1, `שוק = ${lx(1, s * k)}`,
      s > 0 ? 'השוק ארוכה מהבסיס, ולכן מוסיפים.' : 'השוק קצרה מהבסיס, ולכן מחסירים.',
      [{ did: `שוק = ${lx(1, s * k)}`, why: `השוק ${s > 0 ? 'ארוכה' : 'קצרה'} ב־${k} ס״מ מהבסיס x.` }],
      s > 0 ? 'ארוכה ב־' + k + ' = מוסיפים, לא מחסירים.' : 'קצרה ב־' + k + ' = מחסירים, לא מוסיפים.', { k: 'leg' });
    const ch2 = choice(r, [
      { t: `x + 2(${lx(1, s * k)}) = ${P}`, c: [3, 2 * s * k, P], ok: true },
      { t: `x + (${lx(1, s * k)}) = ${P}`, c: [2, s * k, P], trap: true },
      { t: `2x + (${lx(1, s * k)}) = ${P}`, c: [3, s * k, P] }]);
    const p2 = chPart(`במשולש בסיס אחד ושתי שוקיים. ההיקף ${P} ס״מ. איזו משוואה מתאימה?`, ch2, `x + 2(${lx(1, s * k)}) = ${P}`,
      'היקף = סכום כל הצלעות. כמה שוקיים יש?',
      [{ did: 'בסיס אחד ועוד שתי שוקיים', why: 'במשולש שווה שוקיים שתי השוקיים שוות, ולכן כופלים את השוק ב־2.',
        rows: [R([X(), T('+'), T('2' + par(1, s * k)), T('='), T(P, 'whole')])] }],
      'יש שתי שוקיים. צריך לספור את השוק פעמיים.', { k: 'eq' });
    const p3 = part('פתרו את המשוואה. מה x?', num(x, 'ס״מ'), `x = ${x} ס״מ`, `3x ${sg(s)} ${2 * k} = ${P} ⇒ x = ${x}`,
      'פתחו את הסוגריים: 2 כפול כל מה שבתוכם.',
      solve([{ did: 'פותחים סוגריים ומכנסים', why: `2 כפול ${lx(1, s * k)} הוא ${lx(2, 2 * s * k)}. ועוד x: יחד 3x.`,
        rows: [R([X(), T('+'), T(lx(2, 2 * s * k)), T('='), T(P, 'whole')]), R([T('3x', 'x'), T(sg(s)), T(2 * k), T('='), T(P, 'whole')])] }], 3, 2 * s * k, P),
      numTrap((P - s * k) / 3, x, 'כופלים ב־2 את כל הסוגריים: גם את x וגם את המספר.'), { k: 'x' });
    const p4 = part('מה אורך השוק?', num(leg, 'ס״מ'), `${leg} ס״מ`, `${x} ${sg(s)} ${k} = ${leg}`,
      `השוק היא ${lx(1, s * k)}. הציבו את x.`,
      [{ did: `מציבים x = ${x}`, why: 'x הוא הבסיס. את השוק מחשבים מ־x.', rows: [R([T(x, 'x'), T(sg(s)), T(k), T('='), T(leg, 'key')], 4)] }],
      { text: 'x הוא הבסיס. שואלים על השוק.', wrong: x }, { k: 'legv' });
    return {
      type: 't1_iso', tpl: s > 0 ? 'isoLong' : 'isoShort', key: `t1_iso:${s}:${k}:${x}`,
      text: `במשולש שווה שוקיים כל שוק ${s > 0 ? 'ארוכה' : 'קצרה'} ב־${mk('part', k)} ס״מ מהבסיס. ההיקף של המשולש ${mk('whole', P)} ס״מ.`, visual: null,
      idea: 'היקף = בסיס + 2 · שוק', parts: [p1, p2, p3, p4], data: { s, k, P },
      check: `בדיקה: ${x} + ${leg} + ${leg} = ${P}.`
    };
  }

  function t1_buy(topic, r, used) {
    const c = pickCtx(ctxOf(topic, 't1_buy'), r, used);
    const n = r.pick(c.n), x = r.pick(c.x), p = x + r.pick(c.m);
    if (n === p || p === 2 * x) return null;
    const I = n * p, P = n * (p - x);
    const v = { n: mk('whole', n), p: mk('part', p), P: mk('key', P) };
    const p1 = part(`כמה כסף קיבלו מהמכירה של ${c.all}?`, num(I, '₪'), `${I} ₪`, `${n} · ${p} = ${I}`,
      'כמות כפול מחיר המכירה.',
      [{ did: `${n} פעמים ${p} ₪`, why: `מכרו ${n} ${c.many}. כל ${c.one} ב־${p} ₪.`, rows: [R([T(n, 'whole'), T('·'), T(p, 'part'), T('='), T(I, 'key')], 4)] }],
      null, { k: 'income' });
    const ch2 = choice(r, [{ t: `${n}x`, c: [n, 0], ok: true }, { t: `x + ${n}`, c: [1, n], trap: true }, { t: `${p}x`, c: [p, 0] }]);
    const p2 = chPart('כמה שילמו בקנייה? בחרו ביטוי עם x.', ch2, `${n}x`,
      `המחיר של ${c.oneW} הוא x ₪. כמה ${c.many} קנו?`,
      [{ did: `${n} פעמים x`, why: `קנו ${n} ${c.many}. כל ${c.one} ב־x ₪. כמות כפול מחיר.` }],
      'x + ' + n + ' מוסיף את הכמות. צריך לכפול את המחיר בכמות.', { k: 'cost' });
    const ch3 = choice(r, [
      { t: `${I} ${MI} ${n}x = ${P}`, c: [-n, I, P], ok: true },
      { t: `${n}x ${MI} ${I} = ${P}`, c: [n, -I, P], trap: true },
      { t: `${I} + ${n}x = ${P}`, c: [n, I, P] }]);
    const p3 = chPart('רווח = הכנסה פחות הוצאה. איזו משוואה מתאימה?', ch3, `${I} ${MI} ${n}x = ${P}`,
      'קודם ההכנסה, ממנה מחסירים את ההוצאה.',
      [{ did: 'הכנסה פחות הוצאה = רווח', why: `ההכנסה ${I}, ההוצאה ${n}x, הרווח ${P}.`, rows: [R([T(I, 'whole'), T(MI), T(n + 'x', 'x'), T('='), T(P, 'key')])] }],
      'הרווח הוא הכנסה פחות הוצאה, לא הוצאה פחות הכנסה.', { k: 'eq' });
    const p4 = part(`פתרו: מה המחיר ששילמו על ${c.oneW}?`, num(x, '₪'), `${x} ₪`, `${n}x = ${I} ${MI} ${P} = ${I - P} ⇒ x = ${x}`,
      `${I} פחות כמה נותן ${P}? ההוצאה היא ההכנסה פחות הרווח.`,
      solve([{ did: 'ההוצאה = הכנסה פחות רווח', why: `${I} פחות ההוצאה נותן ${P}. לכן ההוצאה ${n}x היא ${I} ${MI} ${P}.`,
        rows: [R([T(I, 'whole'), T(MI), T(n + 'x', 'x'), T('='), T(P, 'key')]), R([T(n + 'x', 'x'), T('='), T(I), T(MI), T(P)]), R([T(n + 'x', 'x'), T('='), T(I - P, 'whole')])] }], n, 0, I - P),
      numTrap(P / n, x, `${P} : ${n} זה הרווח על כל ${c.one}, לא המחיר ששילמו.`), { k: 'x' });
    return {
      type: 't1_buy', tpl: c.id, key: `t1_buy:${c.id}:${n}:${x}:${p}`,
      text: fill(c.t, v), visual: null, idea: 'רווח = הכנסה − הוצאה',
      parts: [p1, p2, p3, p4], data: { n, p, P },
      check: `בדיקה: ${I} ${MI} ${n} · ${x} = ${P}.`
    };
  }

  // גרף תנועה בקצב קבוע: המרחק מהבית עולה, המרחק מהיעד יורד
  function t1_motion(topic, r, used) {
    const c = pickCtx(ctxOf(topic, 'motion'), r, used);
    const v = r.pick(c.v), Tt = r.int(c.T[0], c.T[1]), D = v * Tt;
    if (D > 3000) return null;
    const t1 = r.int(1, Tt - 1), g0 = G(c.f);
    const A = { x: 0, y: 0, label: 'A', role: 'whole' }, Bp = { x: Tt, y: D, label: 'B', role: 'whole' };
    const g = graph(Tt + 1, D, [{ m: v, b: 0, role: 'whole', label: 'מרחק מ־A', from: 0, to: Tt }], [A, Bp], 'זמן (דקות)', 'מרחק מ־A (מטרים)', v);
    const p1 = part(`כמה מטרים מ־A ${g0.was} ${c.who} אחרי ${t1} דקות?`, num(v * t1, 'מטרים'), `${v * t1} מטרים`, `${v} · ${t1} = ${v * t1}`,
      `מצאו את ${t1} על ציר הזמן, ועלו עד הקו.`,
      [{ did: `מעל ${t1} דקות הקו בגובה ${v * t1}`, why: 'ציר y הוא המרחק מ־A. קוראים את הגובה של הקו.', vis: gAdd(g, { points: [{ x: t1, y: v * t1, role: 'key' }] }) }],
      null, { k: 'atT', t: t1 });
    const p2 = part(`אחרי כמה דקות ${c.who} ${g0.arrived} ל־B?`, num(Tt, 'דקות'), `${Tt} דקות`, `B = (${Tt}, ${D})`,
      'הקו נעצר בנקודה B. מה הזמן שם?',
      [{ did: `הנקודה B: ${Tt} דקות`, why: `ב־B הקו נעצר: ${c.who} ${g0.arrived} ליעד.`, vis: gAdd(g, { points: [{ x: Tt, y: D, role: 'key' }] }) }],
      { text: `${D} הוא המרחק, לא הזמן. הזמן על ציר x.`, wrong: D }, { k: 'arrive' });
    const p3 = part(`כמה מטרים ${c.who} ${g0.passed} בכל דקה?`, num(v, 'מטרים'), `${v} מטרים בדקה`, `${D} : ${Tt} = ${v}`,
      'כל הדרך חלקי כל הזמן.',
      [{ did: `${D} מטרים ב־${Tt} דקות`, why: 'הקו ישר: בכל דקה אותו מרחק. מחלקים את הדרך בזמן.',
        rows: [R([{ fr: [[T(D, 'whole')], [T(Tt)]] }, T('='), T(v, 'key')], 2)] }],
      { text: 'מחלקים מרחק בזמן, לא כופלים.', wrong: D * Tt > 99999 ? D + Tt : D * Tt }, { k: 'speed' });
    const left = D - v * t1;
    const p4 = part(`אחרי ${t1} דקות, כמה מטרים נשארו ${g0.to} עד B?`, num(left, 'מטרים'), `${left} מטרים`, `${D} ${MI} ${v * t1} = ${left}`,
      'כל הדרך פחות מה שכבר עברו.',
      [{ did: 'כל הדרך פחות מה שעברו', why: 'המרחק מ־A גדל, אבל המרחק עד B קטן.', rows: [R([T(D, 'whole'), T(MI), T(v * t1, 'part'), T('='), T(left, 'key')], 4)] },
        { did: 'הקו הכתום: המרחק עד B', why: `הוא יורד מ־${D} עד 0. ב־${t1} דקות הוא בגובה ${left}.`,
          vis: gAdd(g, { lines: [{ m: -v, b: D, role: 'part', label: 'מרחק מ־B', from: 0, to: Tt }], points: [{ x: t1, y: left, role: 'key' }] }) }],
      { text: 'זה המרחק מ־A. שואלים כמה נשאר עד B.', wrong: v * t1 }, { k: 'left', t: t1 });
    return {
      type: 't1_motion', tpl: c.id, key: `t1_motion:${c.id}:${v}:${Tt}`,
      text: `${c.who} ${c.verb} ${c.path} במהירות קבועה. הגרף מראה את המרחק ${g0.of} מ־A לפי הזמן.`, visual: g,
      idea: 'המרחק מ־A עולה. המרחק עד B יורד',
      parts: [p1, p2, p3, p4], data: { t1 },
      check: `${v * t1} + ${left} = ${D}: מה שעברו ועוד מה שנשאר = כל הדרך.`
    };
  }

  // =====================================================================
  // רמה 2 · יישום
  // =====================================================================
  function t2_rect(topic, r) {
    const a = r.int(2, 5), b = r.int(1, 6), x = r.int(2, 12);
    if (a === 3 && b === 2) return null;                         // הספר
    const P = (2 * a + 2) * x + 2 * b, AB = a * x + b;
    const E = lx(a, b);
    const ch = choice(r, [
      { t: `2x + 2(${E})`, c: [2 * a + 2, 2 * b], ok: true },
      { t: `2 · ${E} + 2x`, c: [2 * a + 2, b], trap: true },
      { t: `x + ${E}`, c: [a + 1, b] },
      { t: `4x + 2(${E})`, c: [2 * a + 4, 2 * b] }]);
    const p1 = chPart('איזה ביטוי מתאר את ההיקף של המלבן?', ch, `2x + 2(${E})`,
      'במלבן שתי צלעות ארוכות ושתי צלעות קצרות.',
      [{ did: 'שתי צלעות AB ושתי צלעות BC', why: `שתי צלעות של ${E}, ולכן כופלים את כל הצלע ב־2, בסוגריים.` }],
      `בלי סוגריים רק ${a}x מוכפל ב־2. צריך לכפול את כל הצלע.`, { k: 'perim' });
    const p2 = part(`ההיקף של המלבן ${P} ס״מ. מה x?`, num(x, 'ס״מ'), `x = ${x}`, `${cx(2 * a + 2)} + ${2 * b} = ${P} ⇒ x = ${x}`,
      'פתחו סוגריים, ואז כנסו את ה־x.',
      solve([{ did: 'פותחים סוגריים ומכנסים', why: `2 כפול ${E} הוא ${lx(2 * a, 2 * b)}. ועוד 2x: יחד ${cx(2 * a + 2)}.`,
        rows: [R([T('2x', 'x'), T('+'), T('2' + par(a, b)), T('='), T(P, 'whole')]), R([T(cx(2 * a + 2), 'x'), T('+'), T(2 * b), T('='), T(P, 'whole')])] }], 2 * a + 2, 2 * b, P),
      numTrap((P - b) / (2 * a + 2), x, 'כופלים ב־2 את כל הסוגריים, גם את המספר.'), { k: 'x' });
    const p3 = part('מה אורך הצלע CD?', num(AB, 'ס״מ'), `${AB} ס״מ`, `CD = AB = ${a} · ${x} + ${b} = ${AB}`,
      'במלבן צלעות נגדיות שוות. CD שווה לאיזו צלע?',
      [{ did: 'CD = AB', why: 'צלעות נגדיות במלבן שוות.', rows: [R([T(a), T('·'), T(x, 'x'), T('+'), T(b), T('='), T(AB, 'key')], 6)] }],
      { text: 'x הוא האורך של BC. CD נגדית ל־AB.', wrong: x }, { k: 'cd' });
    return {
      type: 't2_rect', tpl: 'rect', key: `t2_rect:${a}:${b}:${x}`,
      text: `במלבן ABCD אורך הצלע AB הוא ${E} ס״מ, ואורך הצלע BC הוא x ס״מ.`, visual: null,
      idea: 'היקף מלבן = 2 · אורך + 2 · רוחב', parts: [p1, p2, p3], data: { a, b, P },
      check: `בדיקה: 2 · ${AB} + 2 · ${x} = ${P}.`
    };
  }

  function t2_items(topic, r, used) {
    const c = pickCtx(ctxOf(topic, 't2_items'), r, used);
    let x, y, Tt, Sm, k, d, a, n2, ex, A, B, pre;
    if (c.mode === 'sum') {
      x = r.int(c.x[0], c.x[1]); y = r.int(c.y[0], c.y[1]); k = r.pick(c.k);
      if (x === y) return null;
      Sm = x + y; Tt = k * x + y;
      if (Sm === 38 && Tt === 74) return null;
      ex = { ok: [-1, Sm], t: `${Sm} ${MI} x`, trap: [1, -Sm], tt: `x ${MI} ${Sm}`, o3: [1, Sm], t3: `${Sm} + x` };
      A = k - 1; B = Sm;
      pre = [{ did: 'כותבים משוואה ומכנסים', why: `${k} פעמים x ועוד ${c.yOne}. מכנסים: ${k}x ${MI} x = ${cx(k - 1)}.`,
        rows: [R([T(k + 'x', 'x'), T('+'), T('(' + Sm + ' ' + MI + ' x)'), T('='), T(Tt, 'whole')]), R([T(cx(k - 1), 'x'), T('+'), T(Sm), T('='), T(Tt, 'whole')])] }];
    } else {
      x = r.int(c.x[0], c.x[1]); d = r.pick(c.d); a = r.pick(c.a); n2 = r.pick(c.c);
      y = x + d; Tt = a * y + n2 * x;
      ex = { ok: [1, d], t: lx(1, d), trap: [1, -d], tt: lx(1, -d), o3: [d, 0], t3: `${d}x` };
      A = a + n2; B = a * d;
      pre = [{ did: 'כותבים משוואה ומכנסים', why: `${a} פעמים ${par(1, d)}, ועוד ${n2} פעמים x. פותחים סוגריים.`,
        rows: [R([T(a + par(1, d)), T('+'), T(n2 + 'x', 'x'), T('='), T(Tt, 'whole')]), R([T(cx(A), 'x'), T('+'), T(B), T('='), T(Tt, 'whole')])] }];
    }
    const v = { S: mk('whole', Sm), k: mk('part', k), T: mk('whole', Tt), d: mk('part', d), a: mk('part', a), c: mk('part', n2) };
    const yk = c.yF ? 'יקרה' : 'יקר';
    const ch = choice(r, [{ t: ex.t, c: ex.ok, ok: true }, { t: ex.tt, c: ex.trap, trap: true }, { t: ex.t3, c: ex.o3 }]);
    const p1 = chPart(`נסמן ב־x את ${c.xName}. מה ${c.yName}? בחרו ביטוי.`, ch, `${c.yName}: ${ex.t}`,
      c.mode === 'sum' ? `יחד הם ${Sm}. כמה נשאר אחרי x?` : `${c.yShort} ${yk} ב־${d} ₪.`,
      [{ did: `${c.yName}: ${ex.t}`, why: c.mode === 'sum' ? `יחד ${Sm} ₪. מורידים את ${c.xName} (x), ונשאר ${c.yName}.` : `${yk} ב־${d} = מוסיפים ${d} למחיר x.` }],
      c.mode === 'sum' ? 'מהסכום מחסירים את x, לא להפך.' : `${yk} ב־${d} = מוסיפים ${d}, לא מחסירים.`, { k: 'y' });
    const p2 = part(`כתבו משוואה ופתרו: מה ${c.xName}?`, num(x, '₪'), `${x} ₪`, `${cx(A)} + ${B} = ${Tt} ⇒ x = ${x}`,
      c.mode === 'sum' ? `${k} פעמים x, ועוד ${c.yOne}: ${Sm} ${MI} x.` : `${a} פעמים ${par(1, d)}, ועוד ${n2} פעמים x.`,
      solve(pre, A, B, Tt), c.mode === 'sum' ? numTrap((Tt - Sm) / k, x, `גם ב־${Sm} ${MI} x יש x. מכנסים: ${k}x ${MI} x.`) : numTrap((Tt - d) / A, x, `${a} כפול הסוגריים: כופלים גם את ${d}.`), { k: 'x' });
    const p3 = part(`מה ${c.yName}?`, num(y, '₪'), `${y} ₪`, c.mode === 'sum' ? `${Sm} ${MI} ${x} = ${y}` : `${x} + ${d} = ${y}`,
      `הציבו את x בביטוי ${ex.t}.`,
      [{ did: `מציבים x = ${x}`, why: 'x הוא רק המחיר הראשון. את השני מחשבים ממנו.',
        rows: [R(c.mode === 'sum' ? [T(Sm, 'whole'), T(MI), T(x, 'x'), T('='), T(y, 'key')] : [T(x, 'x'), T('+'), T(d, 'part'), T('='), T(y, 'key')], 4)] }],
      { text: `x הוא ${c.xName}. שואלים על ${c.yName}.`, wrong: x }, { k: 'yv' });
    return {
      type: 't2_items', tpl: c.id, key: `t2_items:${c.id}:${x}:${y}`,
      text: fill(c.t, v), visual: null,
      idea: c.mode === 'sum' ? 'שני מחירים, נעלם אחד: השני הוא הסכום פחות x' : 'שני מחירים, נעלם אחד: השני הוא x ועוד ההפרש',
      parts: [p1, p2, p3], data: c.mode === 'sum' ? { mode: 'sum', S: Sm, k, T: Tt } : { mode: 'diff', d, a, c: n2, T: Tt },
      check: c.mode === 'sum' ? `בדיקה: ${k} · ${x} + ${y} = ${Tt}.` : `בדיקה: ${a} · ${y} + ${n2} · ${x} = ${Tt}.`
    };
  }

  const DIVF = {
    'x/(x-k)': (x, d) => x / (x - d.k), '(x-k)/x': (x, d) => (x - d.k) / x, 'x/k': (x, d) => x / d.k,
    'x/(S-x)': (x, d) => x / (d.S - x), '(S-x)/x': (x, d) => (d.S - x) / x, 'x/S': (x, d) => x / d.S
  };
  function t2_divide(topic, r) {
    const q = r.int(2, 7);
    const A = r() < 0.5;
    let x, k, Sm, text, opts, mul, pre, Ac, Cc;
    if (A) {
      const j = r.int(2, 9); k = (q - 1) * j; x = q * j;
      if (k === 8 && q === 9) return null;
      text = `מצאו מספר: אם מחלקים אותו במספר הקטן ממנו ב־${mk('part', k)}, מקבלים ${mk('key', q)}.`;
      opts = [{ t: `x : (x ${MI} ${k}) = ${q}`, c: 'x/(x-k)', ok: true }, { t: `(x ${MI} ${k}) : x = ${q}`, c: '(x-k)/x', trap: true }, { t: `x : ${k} = ${q}`, c: 'x/k' }];
      mul = [{ t: `x = ${q}(x ${MI} ${k})`, c: [1 - q, q * k, 0], ok: true }, { t: `x = ${q}x ${MI} ${k}`, c: [1 - q, k, 0], trap: true }, { t: `x = ${q} + x ${MI} ${k}`, c: [0, k - q, 0] }];
      Ac = q - 1; Cc = q * k;
      pre = [{ did: 'פותחים סוגריים ומעבירים', why: `${q}(x ${MI} ${k}) = ${q}x ${MI} ${q * k}. מעבירים את x ימינה ואת ${q * k} שמאלה.`,
        rows: [R([X(), T('='), T(q + 'x', 'x'), T(MI), T(q * k)]), R([T(q * k), T('='), T(q + 'x', 'x'), T(MI), X()]), R([T(cx(q - 1), 'x'), T('='), T(q * k, 'whole')])] }];
    } else {
      const j = r.int(3, 10); Sm = (q + 1) * j; x = q * j;
      if (Sm === 30 && q === 9) return null;
      text = `הסכום של שני מספרים הוא ${mk('whole', Sm)}. מחלקים את הראשון בשני ומקבלים ${mk('key', q)}. נסמן את הראשון ב־x.`;
      opts = [{ t: `x : (${Sm} ${MI} x) = ${q}`, c: 'x/(S-x)', ok: true }, { t: `(${Sm} ${MI} x) : x = ${q}`, c: '(S-x)/x', trap: true }, { t: `x : ${Sm} = ${q}`, c: 'x/S' }];
      mul = [{ t: `x = ${q}(${Sm} ${MI} x)`, c: [1 + q, -q * Sm, 0], ok: true }, { t: `x = ${q} · ${Sm} ${MI} x`, c: [2, -q * Sm, 0], trap: true }, { t: `x = ${q} + ${Sm} ${MI} x`, c: [2, -(q + Sm), 0] }];
      Ac = q + 1; Cc = q * Sm;
      pre = [{ did: 'פותחים סוגריים ומעבירים', why: `${q}(${Sm} ${MI} x) = ${q * Sm} ${MI} ${q}x. מעבירים את ${q}x שמאלה.`,
        rows: [R([X(), T('='), T(q * Sm), T(MI), T(q + 'x', 'x')]), R([X(), T('+'), T(q + 'x', 'x'), T('='), T(q * Sm)]), R([T(cx(q + 1), 'x'), T('='), T(q * Sm, 'whole')])] }];
    }
    const ch1 = choice(r, opts);
    const p1 = chPart('איזו משוואה מתאימה?', ch1, opts[0].t, A ? `המספר הוא x. הקטן ממנו ב־${k}: x ${MI} ${k}.` : `הראשון x, השני ${Sm} ${MI} x.`,
      [{ did: A ? `המספר x, המחלק x ${MI} ${k}` : `השני: ${Sm} ${MI} x`, why: A ? 'את x מחלקים במספר הקטן ממנו. לכן x במונה.' : 'יחד הם ' + Sm + '. את הראשון מחלקים בשני.' }],
      'סדר החילוק חשוב: מה מחלקים ובמה מחלקים.', { k: 'eq' });
    const ch2 = choice(r, mul);
    const den = A ? `(x ${MI} ${k})` : `(${Sm} ${MI} x)`;
    const p2 = chPart('כופלים את שני האגפים במכנה. מה מקבלים?', ch2, mul[0].t, 'כפל במכנה מבטל את החילוק. בצד השני כופלים את כל המכנה.',
      [{ did: `כופלים את שני האגפים ב־${den}`, why: `בשבר המכנה מצטמצם ונשאר x. בצד השני ${q} כפול כל המכנה, בסוגריים.`,
        rows: [R([{ fr: [[X()], [T(den)]] }, T('='), T(q, 'key')], undefined, '· ' + den),
          R([{ fr: [[X(), T('·'), cutTok(den)], [cutTok(den)]] }, T('='), T(q + den, 'key')]),
          R([X(), T('='), T(q + den, 'key')])] }],
      'כופלים את כל הסוגריים, לא רק חלק מהם.', { k: 'mul' });
    const p3 = part('פתרו: מה x?', num(x), `x = ${x}`, `${cx(Ac)} = ${Cc} ⇒ x = ${x}`,
      'פתחו סוגריים, והעבירו את כל ה־x לצד אחד.', solve(pre, Ac, 0, Cc), null, { k: 'x' });
    return {
      type: 't2_divide', tpl: A ? 'divLess' : 'divSum', key: `t2_divide:${A ? 'A' : 'B'}:${q}:${x}`,
      text, visual: null, idea: 'משוואה עם חילוק: כופלים במכנה',
      parts: [p1, p2, p3], data: A ? { v: 'A', q, k } : { v: 'B', q, S: Sm },
      check: A ? `בדיקה: ${x} : ${x - k} = ${q}.` : `בדיקה: ${x} : ${Sm - x} = ${q}.`
    };
  }

  function t2_motion(topic, r, used) {
    const c = pickCtx(ctxOf(topic, 'motion'), r, used);
    const v = r.pick(c.v), Tt = 2 * r.int(Math.ceil(c.T[0] / 2), Math.floor(c.T[1] / 2)), D = v * Tt;
    if (D > 3000) return null;
    const g0 = G(c.f);
    const labs = r.shuffle(['גרף 1', 'גרף 2']);
    const g = graph(Tt + 1, D, [{ m: v, b: 0, role: 'whole', label: labs[0], from: 0, to: Tt }, { m: -v, b: D, role: 'part', label: labs[1], from: 0, to: Tt }],
      [], 'זמן (דקות)', 'מרחק (מטרים)', v);
    const ch = choice(r, [
      { t: `${labs[1]}: יורד, כי המרחק מ־B הולך וקטן`, c: labs[1], ok: true },
      { t: `${labs[0]}: עולה, כי ${c.who} ${c.moves}`, c: labs[0], trap: true },
      { t: 'אי אפשר לדעת, כי זו אותה דרך', c: 'none' }]);
    const p1 = chPart('איזה גרף מראה את המרחק מ־B?', ch, `${labs[1]}: המרחק מ־B יורד עד 0`,
      'בהתחלה הכי רחוק מ־B, ובסוף המרחק הוא 0.',
      [{ did: `ב־0 דקות: ${D} מטרים מ־B`, why: `בהתחלה כל הדרך עוד ${g0.ahead}. ב־${Tt} דקות המרחק מ־B הוא 0. לכן הגרף יורד.` }],
      'הגרף העולה הוא המרחק מ־A. המרחק מ־B קטן.', { k: 'fall' });
    const h = Tt / 2;
    const p2 = part('אחרי כמה דקות המרחק מ־A שווה למרחק מ־B?', num(h, 'דקות'), `${h} דקות`, `${v}x = ${D} ${MI} ${v}x ⇒ x = ${h}`,
      'בנקודה שבה הגרפים נפגשים. נסמן את הזמן ב־x.',
      solve([{ did: 'מרחק מ־A = מרחק מ־B', why: `מ־A: ${v}x. מ־B: ${D} ${MI} ${v}x. מעבירים ${v}x שמאלה.`,
        rows: [R([T(v + 'x', 'x'), T('='), T(D, 'whole'), T(MI), T(v + 'x', 'x')]), R([T(cx(2 * v), 'x'), T('='), T(D, 'whole')])] }], 2 * v, 0, D),
      { text: `${Tt} דקות זה הזמן להגיע ל־B. מחפשים מתי המרחקים שווים.`, wrong: Tt }, { k: 'meetT' });
    const p3 = part('ברגע הזה, כמה מטרים נשארו עד B?', num(D / 2, 'מטרים'), `${D / 2} מטרים`, `${D} ${MI} ${v} · ${h} = ${D / 2}`,
      `הציבו ${h} דקות במרחק מ־B.`,
      [{ did: `${D} ${MI} ${v} · ${h}`, why: 'המרחקים שווים, ולכן זה בדיוק אמצע הדרך.', rows: [R([T(D, 'whole'), T(MI), T(v), T('·'), T(h, 'x'), T('='), T(D / 2, 'key')], 6)],
        vis: gAdd(g, { points: [{ x: h, y: D / 2, role: 'key' }] }) }],
      { text: 'זו כל הדרך. מחפשים כמה נשאר ברגע הזה.', wrong: D }, { k: 'meetY' });
    return {
      type: 't2_motion', tpl: c.id, key: `t2_motion:${c.id}:${v}:${Tt}`,
      text: `${c.who} ${c.verb} מ־A ל־B במהירות קבועה של ${mk('pct', v)} מטרים בדקה. בגרף שני קווים: המרחק מ־A והמרחק מ־B.`, visual: g,
      idea: 'המרחק מ־A עולה, המרחק מ־B יורד. באמצע הם שווים',
      parts: [p1, p2, p3], data: {},
      check: `בדיקה: ${v} · ${h} = ${D / 2} מ־A, וגם ${D} ${MI} ${D / 2} = ${D / 2} מ־B.`
    };
  }

  // =====================================================================
  // רמה 3 · הבנה ונימוק
  // =====================================================================
  const POLY = [
    { A: 'משולש שווה צלעות', nA: 3, B: 'משושה משוכלל', bD: 'המשושה', nB: 6 },
    { A: 'ריבוע', nA: 4, B: 'מחומש משוכלל', bD: 'המחומש', nB: 5 },
    { A: 'מחומש משוכלל', nA: 5, B: 'ריבוע', bD: 'הריבוע', nB: 4 },
    { A: 'משושה משוכלל', nA: 6, B: 'משולש שווה צלעות', bD: 'המשולש', nB: 3 }];
  function t3_whicheq(topic, r, used) {
    const kind = r.pick(['poly', 'fence', 'damaged']);
    let text, opts, data, A, B, C, x, pre, unit, ask, tpl, why1, trapT;
    if (kind === 'poly') {
      const sh = r.pick(POLY), k = r.int(1, 5); x = r.int(2, 12);
      C = (sh.nA + sh.nB) * x + sh.nA * k; A = sh.nA + sh.nB; B = sh.nA * k;
      text = `סכום ההיקפים של ${sh.A} ושל ${sh.B} הוא ${mk('whole', C)} ס״מ. כל צלע ב${sh.A} ארוכה ב־${mk('part', k)} ס״מ מכל צלע ב${sh.B}. נסמן ב־x את הצלע של ${sh.bD}.`;
      opts = [{ t: `${sh.nA}(x + ${k}) + ${sh.nB}x = ${C}`, c: [A, B, C], ok: true },
        { t: `${sh.nA}x + ${k} + ${sh.nB}x = ${C}`, c: [A, k, C], trap: true },
        { t: `(x + ${k}) + x = ${C}`, c: [2, k, C] },
        { t: `${sh.nA}x + ${sh.nB}(x + ${k}) = ${C}`, c: [A, sh.nB * k, C] }];
      data = { kind, nA: sh.nA, nB: sh.nB, k, C }; unit = 'ס״מ'; tpl = 'poly' + sh.nA + sh.nB;
      ask = `מה אורך הצלע של ${sh.bD}?`; why1 = `ב${sh.A} יש ${sh.nA} צלעות של x + ${k}, וב${sh.B} ${sh.nB} צלעות של x.`;
      trapT = `בלי סוגריים רק x מוכפל ב־${sh.nA}. כל צלע ארוכה ב־${k}, ולכן כופלים את כל x + ${k}.`;
      pre = [{ did: 'פותחים סוגריים ומכנסים', why: `${sh.nA}(x + ${k}) = ${sh.nA}x + ${sh.nA * k}. ועוד ${sh.nB}x: יחד ${A}x.`,
        rows: [R([T(sh.nA + par(1, k)), T('+'), T(sh.nB + 'x', 'x'), T('='), T(C, 'whole')]), R([T(A + 'x', 'x'), T('+'), T(B), T('='), T(C, 'whole')])] }];
    } else if (kind === 'fence') {
      const d = r.int(2, 9); x = r.int(3, 20);
      C = 4 * x + 2 * d; A = 4; B = 2 * d;
      text = `גינה מלבנית מוקפת בגדר באורך ${mk('whole', C)} מטרים. האורך של הגינה גדול ב־${mk('part', d)} מטרים מהרוחב. נסמן את הרוחב ב־x.`;
      opts = [{ t: `2x + 2(x + ${d}) = ${C}`, c: [4, 2 * d, C], ok: true },
        { t: `x + (x + ${d}) = ${C}`, c: [2, d, C], trap: true },
        { t: `2x + x + ${d} = ${C}`, c: [3, d, C] },
        { t: `4x + ${d} = ${C}`, c: [4, d, C] }];
      data = { kind, d, C }; unit = 'מטרים'; tpl = 'fence';
      ask = 'מה הרוחב של הגינה?'; why1 = `הגדר מקיפה את כל הגינה: שני רוחבים x ושני אורכים x + ${d}.`;
      trapT = 'הגדר היא כל ההיקף: ארבע צלעות, לא שתיים.';
      pre = [{ did: 'פותחים סוגריים ומכנסים', why: `2(x + ${d}) = 2x + ${2 * d}. ועוד 2x: יחד 4x.`,
        rows: [R([T('2x', 'x'), T('+'), T('2' + par(1, d)), T('='), T(C, 'whole')]), R([T('4x', 'x'), T('+'), T(2 * d), T('='), T(C, 'whole')])] }];
    } else {
      const c = pickCtx(ctxOf(topic, 'damaged'), r, used);
      const cost = r.pick(c.c), p = cost + r.pick([4, 5, 6, 8, 10]), dd = r.int(2, 6); x = r.int(12, 40);
      C = p * (x - dd) - cost * x;
      if (C < 20 || p === cost * 2) return null;
      A = p - cost; B = -p * dd;
      text = fill(c.tN, { c: mk('part', cost), p: mk('part', p), d: mk('part', dd), P: mk('key', C) }) + ' נסמן ב־x את ' + c.numOf + ' ' + c.bought + '.';
      opts = [{ t: `${p}(x ${MI} ${dd}) ${MI} ${cost}x = ${C}`, c: [A, B, C], ok: true },
        { t: `${p}x ${MI} ${cost}x = ${C}`, c: [A, 0, C], trap: true },
        { t: `${p}(x ${MI} ${dd}) + ${cost}x = ${C}`, c: [p + cost, B, C] },
        { t: `${cost}(x ${MI} ${dd}) ${MI} ${p}x = ${C}`, c: [cost - p, -cost * dd, C] }];
      data = { kind, cost, p, dd, C }; unit = c.unit; tpl = 'wq_' + c.id;
      ask = c.askN; why1 = `מכרו רק x ${MI} ${dd}, כל אחד ב־${p}. שילמו על כל x, כל אחד ב־${cost}.`;
      trapT = `${dd} ${c.many} ${c.broke} ולא נמכרו. מוכרים רק x ${MI} ${dd}.`;
      pre = [{ did: 'פותחים סוגריים ומכנסים', why: `${p}(x ${MI} ${dd}) = ${p}x ${MI} ${p * dd}. ${p}x ${MI} ${cost}x = ${cx(A)}.`,
        rows: [R([T(p + '(x ' + MI + ' ' + dd + ')'), T(MI), T(cost + 'x', 'x'), T('='), T(C, 'key')]), R([T(cx(A), 'x'), T(MI), T(p * dd), T('='), T(C, 'key')])] }];
    }
    const ch = choice(r, opts);
    const p1 = chPart('איזו משוואה מתאימה לסיפור?', ch, opts[0].t, 'תרגמו כל משפט בסיפור לביטוי עם x.',
      [{ did: 'מתרגמים את הסיפור', why: why1 }], trapT, { k: 'eq' });
    const p2 = part(ask, num(x, unit), `${x} ${unit}`, `${opts[0].t} ⇒ x = ${x}`, 'פתרו את המשוואה הנכונה.',
      solve(pre, A, B, C), null, { k: 'x' });
    return {
      type: 't3_whicheq', tpl, key: `t3_whicheq:${tpl}:${x}:${C}`,
      text, visual: null, idea: 'כל משפט בסיפור = חלק במשוואה',
      parts: [p1, p2], data,
      check: kind === 'poly' ? `בדיקה: ${data.nA} · ${x + data.k} + ${data.nB} · ${x} = ${C}.`
        : kind === 'fence' ? `בדיקה: 2 · ${x} + 2 · ${x + data.d} = ${C}.`
          : `בדיקה: ${data.p} · ${x - data.dd} ${MI} ${data.cost} · ${x} = ${C}.`
    };
  }

  function t3_check(topic, r) {
    const kind = r.pick(['consec', 'iso']);
    const who = r.pick(['נועה', 'נבו']), f = who === 'נועה';
    const wrote = f ? 'כתבה' : 'כתב', right = f ? 'צודקת' : 'צודק';
    const mode = r.pick(['ok', 'shift', 'gap']);
    let text, claim, data, x, p2, optsT, tpl;
    if (kind === 'consec') {
      x = r.int(8, 40); const Sm = 3 * x + 3;
      if (Sm === 63) return null;
      claim = mode === 'ok' ? [x, x + 1, x + 2] : mode === 'shift' ? [x + 1, x + 2, x + 3] : [x - 1, x + 1, x + 3];
      text = `שאלה: מצאו שלושה מספרים עוקבים שהסכום שלהם ${mk('whole', Sm)}. ${who} ${wrote}: ${claim.join(', ')}.`;
      const sum = claim[0] + claim[1] + claim[2];
      optsT = {
        ok: `${right}: הם עוקבים, והסכום ${Sm}`,
        nosum: `לא ${right}: הם עוקבים, אבל הסכום ${sum === Sm ? sum + 3 : sum}`,
        nocons: `לא ${right}: הסכום ${Sm}, אבל הם לא עוקבים`,
        realNosum: `לא ${right}: הם עוקבים, אבל הסכום ${sum}` };
      data = { kind, S: Sm, claim };
      tpl = 'chkConsec';
      p2 = part('מה המספר האמצעי בתשובה הנכונה?', num(x + 1), `${x + 1}`, `${Sm} : 3 = ${x + 1}`,
        'בשלושה עוקבים, האמצעי הוא בדיוק הממוצע.',
        [{ did: `${Sm} : 3`, why: 'הקטן קטן ב־1 מהאמצעי, והגדול גדול ב־1. יחד זה כמו 3 פעמים האמצעי.',
          rows: [R([{ fr: [[T(Sm, 'whole')], [T(3)]] }, T('='), T(x + 1, 'key')], 2)] }],
        { text: 'זה המספר הקטן. שואלים על האמצעי.', wrong: x }, { k: 'mid' });
    } else {
      const k = r.int(2, 6); x = r.int(2 * k + 1, 2 * k + 10);
      const P = 3 * x - 2 * k, leg = x - k;
      claim = mode === 'ok' ? [x, leg] : mode === 'shift' ? [x + 1, leg + 1] : [x - 2, leg + 1];
      text = `שאלה: במשולש שווה שוקיים כל שוק קצרה ב־${mk('part', k)} ס״מ מהבסיס, וההיקף ${mk('whole', P)} ס״מ. ${who} ${wrote}: בסיס ${claim[0]} ס״מ, שוק ${claim[1]} ס״מ.`;
      const per = claim[0] + 2 * claim[1];
      optsT = {
        ok: `${right}: השוק קצרה ב־${k}, וההיקף ${P}`,
        nosum: `לא ${right}: השוק קצרה ב־${k}, אבל ההיקף ${per === P ? per + 3 : per}`,
        nocons: `לא ${right}: ההיקף ${P}, אבל השוק לא קצרה ב־${k}`,
        realNosum: `לא ${right}: השוק קצרה ב־${k}, אבל ההיקף ${per}` };
      data = { kind, k, P, claim };
      tpl = 'chkIso';
      p2 = part('מה אורך הבסיס בתשובה הנכונה?', num(x, 'ס״מ'), `${x} ס״מ`, `x + 2(x ${MI} ${k}) = ${P} ⇒ x = ${x}`,
        `בסיס x, שוק x ${MI} ${k}. כתבו משוואה להיקף.`,
        solve([{ did: 'בסיס ועוד שתי שוקיים', why: `x + 2(x ${MI} ${k}) = 3x ${MI} ${2 * k}.`,
          rows: [R([X(), T('+'), T('2' + par(1, -k)), T('='), T(P, 'whole')]), R([T('3x', 'x'), T(MI), T(2 * k), T('='), T(P, 'whole')])] }], 3, -2 * k, P),
        numTrap((P + k) / 3, x, 'כופלים ב־2 את כל הסוגריים, גם את המספר.'), { k: 'base' });
    }
    // נבנה שלוש אפשרויות: הנכונה לפי המצב, ועוד שתיים
    const items = mode === 'ok'
      ? [{ t: optsT.ok, c: 'ok', ok: true }, { t: optsT.nosum, c: 'nosum', trap: true }, { t: optsT.nocons, c: 'nocons' }]
      : mode === 'shift'
        ? [{ t: optsT.realNosum, c: 'nosum', ok: true }, { t: optsT.ok, c: 'ok', trap: true }, { t: optsT.nocons, c: 'nocons' }]
        : [{ t: optsT.nocons, c: 'nocons', ok: true }, { t: optsT.ok, c: 'ok', trap: true }, { t: optsT.realNosum, c: 'nosum' }];
    if (new Set(items.map(i => i.t)).size < 3) return null;
    const ch = choice(r, items);
    const p1 = chPart(`${who} ${right}? בחרו את הנימוק.`, ch, items[0].t,
      kind === 'consec' ? 'בדקו שני דברים: האם הם עוקבים? מה הסכום?' : 'בדקו שני דברים: ההפרש בין הבסיס לשוק, וההיקף.',
      [{ did: 'בודקים את שני התנאים', why: kind === 'consec' ? 'תשובה נכונה צריכה לקיים גם עוקבים וגם את הסכום.' : 'תשובה נכונה צריכה לקיים גם את ההפרש וגם את ההיקף.' }],
      'בודקים את כל התנאים בשאלה, לא רק אחד.', { k: 'verdict' });
    return {
      type: 't3_check', tpl, key: `t3_check:${kind}:${mode}:${x}`,
      text, visual: null, idea: 'בדיקה: מציבים את התשובה בכל תנאי בשאלה',
      parts: [p1, p2], data
    };
  }

  // ריצה בקצב משתנה: בכל דקה עוברים פחות. הגרף עולה ומתעקם (קטעים ישרים לכל דקה)
  function t3_motion(topic, r, used) {
    const c = pickCtx(ctxOf(topic, 'motion'), r, used);
    const d1 = r.pick([200, 220, 240, 250, 260, 280, 300]), d = r.pick([20, 25, 30, 40]), n = r.pick([4, 5]);
    if (d1 - (n - 1) * d < 120) return null;                      // ריצה אמיתית: 7–18 קמ״ש
    const step = [...Array(n).keys()].map(i => d1 - i * d), cum = [0];
    step.forEach(s => cum.push(cum[cum.length - 1] + s));
    const D = cum[n], g0 = G(c.f);
    const labs = r.shuffle(['גרף 1', 'גרף 2', 'גרף 3']);
    const L = { curve: labs[0], straight: labs[1], fall: labs[2] };
    const mid = Math.floor(n / 2);
    const seg = (i, down, lab) => {
      const o = down ? { m: -step[i], b: D - cum[i] + step[i] * i } : { m: step[i], b: cum[i] - step[i] * i };
      return Object.assign(o, { role: down ? 'part' : 'whole', from: i, to: i + 1 }, lab ? { label: lab } : {});
    };
    const lines = [Object.assign({ m: D / n, b: 0, role: 'pct', from: 0, to: n, label: L.straight }), seg(mid, false, L.curve), seg(n - 2, true, L.fall)];
    for (let i = 0; i < n; i++) { if (i !== mid) lines.push(seg(i, false)); if (i !== n - 2) lines.push(seg(i, true)); }
    if (!nice(D / n)) return null;
    const pts = [];
    for (let i = 1; i < n; i++) pts.push({ x: i, y: cum[i], role: 'whole' });
    const g = graph(n + 1, D, lines, pts, 'זמן (דקות)', 'מרחק (מטרים)');
    const ch = choice(r, [
      { t: `${L.curve}: עולה, ובכל דקה עולה פחות`, c: L.curve, ok: true },
      { t: `${L.straight}: קו ישר שעולה`, c: L.straight, trap: true },
      { t: `${L.fall}: יורד, כי ${g0.ran} פחות`, c: L.fall }]);
    const p1 = chPart(`איזה גרף מראה את המרחק של ${c.who} מ־A?`, ch, `${L.curve}: עולה ומתעקם`,
      'המרחק מ־A גדל. האם הוא גדל בכל דקה באותה כמות?',
      [{ did: `${step[0]}, ${step[1]}, ${step[2]} מטרים בדקות הראשונות`, why: 'בכל דקה עוברים פחות. לכן הגרף עולה פחות בכל דקה ומתעקם.' }],
      'קו ישר אומר מהירות קבועה. כאן בכל דקה עוברים פחות.', { k: 'home' });
    let p2;
    if (r() < 0.5) {
      const two = cum[2], left = D - two;
      p2 = part('כמה מטרים נשארו עד B אחרי 2 דקות?', num(left, 'מטרים'), `${left} מטרים`, `${D} ${MI} (${step[0]} + ${step[1]}) = ${left}`,
        'כל הדרך פחות מה שעברו בשתי הדקות הראשונות.',
        [{ did: 'עברו בשתי דקות', why: `בדקה הראשונה ${step[0]}, בשנייה ${d} פחות: ${step[1]}.`, rows: [R([T(step[0]), T('+'), T(step[1]), T('='), T(two, 'part')], 4)] },
          { did: 'כל הדרך פחות מה שעברו', why: `כל הדרך: ${D} מטרים. זה הגובה של ${L.fall} ב־0 דקות.`, rows: [R([T(D, 'whole'), T(MI), T(two, 'part'), T('='), T(left, 'key')], 4)],
            vis: gAdd(g, { points: [{ x: 2, y: left, role: 'key' }] }) }],
        { text: 'זה המרחק מ־A. שואלים כמה נשאר עד B.', wrong: two }, { k: 'leftB', t: 2 });
    } else {
      const ch2 = choice(r, [
        { t: 'לא. בכל דקה הגרף עולה פחות, ולכן הוא מתעקם', c: 'bend', ok: true },
        { t: 'כן. הגרף עולה כל הזמן', c: 'up', trap: true },
        { t: 'לא. הגרף יורד', c: 'down' }]);
      p2 = chPart(`המהירות של ${c.who} קבועה? איך רואים את זה בגרף?`, ch2, 'לא קבועה: הגרף מתעקם',
        'מהירות קבועה = אותו מרחק בכל דקה = קו ישר.',
        [{ did: `${step[0]} ואז ${step[1]} מטרים`, why: 'המרחק בכל דקה קטן, ולכן המהירות יורדת והקו לא ישר.' }],
        'גרף שעולה אומר שהמרחק גדל. קו ישר אומר שהמהירות קבועה.', { k: 'speed' });
    }
    return {
      type: 't3_motion', tpl: c.id, key: `t3_motion:${c.id}:${d1}:${d}:${n}`,
      text: `${c.who} ${g0.ran} מ־A ל־B במשך ${n} דקות. בדקה הראשונה ${g0.passed} ${mk('part', d1)} מטרים, ובכל דקה הבאה ${g0.passed} ${mk('part', d)} מטרים פחות מבדקה שלפניה.`,
      visual: g, idea: 'מהירות קבועה = קו ישר. מהירות שיורדת = קו שמתעקם',
      parts: [p1, p2], data: { d1, d, n },
      check: `כל הדרך: ${step.join(' + ')} = ${D} מטרים.`
    };
  }

  // =====================================================================
  // רמה 4 · אתגר
  // =====================================================================
  function t4_damaged(topic, r, used) {
    const c = pickCtx(ctxOf(topic, 'damaged'), r, used);
    const unknownN = r() < 0.5;
    const dd = r.int(2, 6);
    let p1, p2, text, data, x, key, chk;
    if (unknownN) {
      const cost = r.pick(c.c), p = cost + r.pick([5, 8, 10, 12, 15, 20]); x = r.int(15, 60);
      const P = p * (x - dd) - cost * x;
      if (P <= 0 || (cost === 10 && p === 30 && dd === 3)) return null;
      const A = p - cost;
      text = fill(c.tN, { c: mk('part', cost), p: mk('part', p), d: mk('part', dd), P: mk('key', P) });
      p1 = part(c.askN, num(x, c.unit), `${x} ${c.unit}`, `${p}(x ${MI} ${dd}) ${MI} ${cost}x = ${P} ⇒ x = ${x}`,
        `נסמן ב־x את ${c.numOf}. הכנסה פחות הוצאה = רווח.`,
        solve([{ did: 'משוואה: הכנסה פחות הוצאה = רווח', why: `מכרו רק x ${MI} ${dd}. שילמו על כל x. פותחים סוגריים ומכנסים.`,
          rows: [R([T(p + '(x ' + MI + ' ' + dd + ')'), T(MI), T(cost + 'x', 'x'), T('='), T(P, 'key')]), R([T(cx(A), 'x'), T(MI), T(p * dd), T('='), T(P, 'key')])] }], A, -p * dd, P),
        numTrap(P / A, x, `${dd} ${c.many} לא נמכרו. ההכנסה היא רק על x ${MI} ${dd}.`), { k: 'x' });
      const I = p * (x - dd);
      p2 = part('כמה כסף קיבלו מהמכירה?', num(I, '₪'), `${I} ₪`, `${p} · ${x - dd} = ${I}`, `כמה ${c.many} מכרו באמת?`,
        [{ did: `מכרו ${x} ${MI} ${dd} = ${x - dd}`, why: `כל אחד ב־${p} ₪.`, rows: [R([T(p, 'part'), T('·'), T(x - dd, 'whole'), T('='), T(I, 'key')], 4)] }],
        { text: `${dd} ${c.many} ${c.broke} ולא נמכרו. ההכנסה רק על ${x - dd}.`, wrong: p * x }, { k: 'income' });
      data = { v: 'N', cost, p, dd, P }; key = `N:${cost}:${p}:${dd}:${x}`; chk = `${p} · ${x - dd} ${MI} ${cost} · ${x} = ${P}`;
    } else {
      const n = r.pick([20, 24, 25, 30, 40, 50]), p = r.pick(c.p); x = r.pick(c.c);
      const P = p * (n - dd) - n * x;
      if (P <= 0 || x >= p || (n === 30 && dd === 5 && p === 25)) return null;
      const I = p * (n - dd);
      text = fill(c.tX, { n: mk('whole', n), p: mk('part', p), d: mk('part', dd), P: mk('key', P) });
      p1 = part(c.askX, num(x, '₪'), `${x} ₪`, `${p}(${n} ${MI} ${dd}) ${MI} ${n}x = ${P} ⇒ ${n}x = ${I - P} ⇒ x = ${x}`,
        'הכנסה פחות הוצאה = רווח. ההכנסה רק ממה שנמכר.',
        solve([{ did: 'הכנסה פחות הוצאה = רווח', why: `מכרו ${n} ${MI} ${dd} = ${n - dd}, הכנסה ${I}. לכן ההוצאה ${n}x היא ${I} ${MI} ${P}.`,
          rows: [R([T(I, 'whole'), T(MI), T(n + 'x', 'x'), T('='), T(P, 'key')]), R([T(n + 'x', 'x'), T('='), T(I), T(MI), T(P)]), R([T(n + 'x', 'x'), T('='), T(I - P, 'whole')])] }], n, 0, I - P),
        numTrap((p * n - P) / n, x, `${dd} ${c.many} לא נמכרו. ההכנסה היא על ${n - dd} בלבד.`), { k: 'x' });
      p2 = part(c.costAll, num(n * x, '₪'), `${n * x} ₪`, `${n} · ${x} = ${n * x}`, `שילמו על כל ה־${n}, גם על אלה ש${c.broke}.`,
        [{ did: `${n} פעמים ${x}`, why: `${c.got} ${n} ${c.many}. משלמים גם על מה ש${c.broke}.`, rows: [R([T(n, 'whole'), T('·'), T(x, 'x'), T('='), T(n * x, 'key')], 4)] }],
        { text: `משלמים על כל ה־${n}, לא רק על מה שנמכר.`, wrong: (n - dd) * x }, { k: 'cost' });
      data = { v: 'X', n, p, dd, P }; key = `X:${n}:${p}:${dd}:${x}`; chk = `${p} · ${n - dd} ${MI} ${n} · ${x} = ${P}`;
    }
    return {
      type: 't4_damaged', tpl: c.id, key: `t4_damaged:${c.id}:${key}`,
      text, visual: null, idea: 'מוכרים רק מה שנשאר, אבל משלמים על הכול',
      parts: [p1, p2], data,
      check: `בדיקה: ${chk}.`
    };
  }

  function t4_square(topic, r) {
    const v = r.pick(['A', 'B']);
    let p1, p2, text, data, x, key;
    if (v === 'A') {
      const a = r.int(2, 9), b = r.int(1, 5); x = r.int(Math.max(6, b + 2), 20);
      if (a === b || a === 8 || b === 6) return null;                  // הספר: 8 ו־6
      const P = 4 * x + 2 * a - 2 * b, K = 2 * a - 2 * b, area = (x + a) * (x - b);
      text = `נתון ריבוע. מאריכים שתי צלעות נגדיות ב־${mk('part', a)} ס״מ, ומקצרים את שתי הצלעות האחרות ב־${mk('part', b)} ס״מ. מתקבל מלבן שההיקף שלו ${mk('whole', P)} ס״מ.`;
      p1 = part('מה אורך הצלע של הריבוע המקורי?', num(x, 'ס״מ'), `${x} ס״מ`, `2(x + ${a}) + 2(x ${MI} ${b}) = ${P} ⇒ x = ${x}`,
        `נסמן את צלע הריבוע ב־x. צלעות המלבן: x + ${a} ו־x ${MI} ${b}.`,
        solve([{ did: 'היקף המלבן, ופותחים סוגריים', why: `שתי צלעות x + ${a} ושתי צלעות x ${MI} ${b}. יחד: 4x ${K < 0 ? MI : '+'} ${Math.abs(K)}.`,
          rows: [R([T('2' + par(1, a)), T('+'), T('2' + par(1, -b)), T('='), T(P, 'whole')]), R([T('4x', 'x'), T(sg(K)), T(Math.abs(K)), T('='), T(P, 'whole')])] }], 4, K, P),
        numTrap((P - a + b) / 4, x, 'יש שתי צלעות ארוכות ושתי קצרות: כל שינוי נספר פעמיים.'), { k: 'x' });
      p2 = part('מה השטח של המלבן שהתקבל?', num(area, 'סמ״ר'), `${area} סמ״ר`, `(${x} + ${a}) · (${x} ${MI} ${b}) = ${x + a} · ${x - b} = ${area}`,
        'קודם מחשבים את שתי הצלעות של המלבן.',
        [{ did: `צלעות המלבן: ${x + a} ו־${x - b}`, why: 'שטח מלבן = אורך כפול רוחב.', rows: [R([T(x + a, 'whole'), T('·'), T(x - b, 'whole'), T('='), T(area, 'key')], 4)] }],
        x * x !== area ? { text: 'זה השטח של הריבוע המקורי, לא של המלבן.', wrong: x * x } : null, { k: 'area' });
      data = { v, a, b, P }; key = `A:${a}:${b}:${x}`;
    } else {
      const k = r.int(2, 5); x = r.int(3, 15);
      const Gd = (2 * k - 2) * x, Pn = (2 * k + 2) * x;
      if (Gd === 104) return null;                                     // הספר
      text = `נתון ריבוע שאורך הצלע שלו x ס״מ. מאריכים פי ${mk('part', k)} שתי צלעות נגדיות, ומתקבל מלבן. ההיקף של המלבן גדול ב־${mk('whole', Gd)} ס״מ מההיקף של הריבוע.`;
      p1 = part('מה x?', num(x, 'ס״מ'), `x = ${x}`, `2 · ${k}x + 2x ${MI} 4x = ${Gd} ⇒ x = ${x}`,
        'היקף המלבן פחות היקף הריבוע = ההפרש.',
        solve([{ did: 'היקף מלבן פחות היקף ריבוע', why: `במלבן שתי צלעות ${k}x ושתי צלעות x. בריבוע 4x.`,
          rows: [R([T('2 · ' + k + 'x', 'x'), T('+'), T('2x', 'x'), T(MI), T('4x', 'x'), T('='), T(Gd, 'whole')]), R([T(cx(2 * k - 2), 'x'), T('='), T(Gd, 'whole')])] }], 2 * k - 2, 0, Gd),
        numTrap(Gd / (2 * k + 2), x, `${Gd} הוא רק ההפרש. מחסירים את היקף הריבוע, 4x.`), { k: 'x' });
      p2 = part('מה ההיקף של המלבן?', num(Pn, 'ס״מ'), `${Pn} ס״מ`, `2 · ${k * x} + 2 · ${x} = ${Pn}`,
        `צלעות המלבן: ${k}x ו־x. הציבו את x.`,
        [{ did: `צלעות: ${k * x} ו־${x}`, why: 'היקף מלבן = 2 · אורך + 2 · רוחב.', rows: [R([T(2 * k * x, 'whole'), T('+'), T(2 * x, 'whole'), T('='), T(Pn, 'key')], 4)] }],
        { text: `${Gd} הוא ההפרש בין ההיקפים, לא ההיקף.`, wrong: Gd }, { k: 'perim' });
      data = { v, k, G: Gd }; key = `B:${k}:${x}`;
    }
    return {
      type: 't4_square', tpl: 'square' + v, key: `t4_square:${key}`,
      text, visual: null, idea: 'מסמנים את צלע הריבוע ב־x, ובונים ממנה את המלבן',
      parts: [p1, p2], data,
      check: v === 'A' ? `בדיקה: 2 · ${x + data.a} + 2 · ${x - data.b} = ${data.P}.` : `בדיקה: ${2 * data.k * x + 2 * x} ${MI} 4 · ${x} = ${data.G}.`
    };
  }

  function t4_mixed(topic, r, used) {
    const c = pickCtx(ctxOf(topic, 't4_mixed'), r, used);
    const N = r.pick([40, 50, 60, 80, 100]), g = r.pick([4, 5, 8, 10]), n1 = r.pick([10, 15, 20, 25, 30, 40]);
    const n2 = N - g - n1;
    if (n2 < 5) return null;
    const a = r.int(3, 12), b = r.int(1, 4), x = r.int(c.x[0], c.x[1]);
    const Cc = n1 * a - n2 * b, P = Cc - g * x;
    if (P <= 0 || (N === 60 && g === 10)) return null;              // הספר: 60 אריזות, 10 במתנה
    const pct = 100 * n1 / N;
    if (!nice(pct)) return null;
    const v = { N: mk('whole', N), g: mk('part', g), n1: mk('part', n1), a: mk('part', a), b: mk('part', b), P: mk('key', P) };
    const p1 = part(c.ask, num(x, '₪'), `${x} ₪`, `${n1}(x + ${a}) + ${n2}(x ${MI} ${b}) ${MI} ${N}x = ${P} ⇒ x = ${x}`,
      `נסמן ב־x את מחיר הקנייה. ברווח מוכרים ב־x + ${a}, בהפסד ב־x ${MI} ${b}.`,
      solve([{ did: 'הכנסה פחות הוצאה = רווח, ומכנסים', why: `x: ${n1 + n2}x ${MI} ${N}x = ${cx(-g)}. המספרים: ${n1} · ${a} ${MI} ${n2} · ${b} = ${Cc}.`,
        rows: [R([T(n1 + par(1, a)), T('+'), T(n2 + par(1, -b)), T(MI), T(N + 'x', 'x'), T('='), T(P, 'key')]), R([T(cx(-g), 'x'), T(sg(Cc)), T(Math.abs(Cc)), T('='), T(P, 'key')])] }], -g, Cc, P),
      { text: `מחלקים ב־(${MI}${g}): מינוס חלקי מינוס נותן פלוס.`, wrong: -x }, { k: 'x' });
    const wr = 100 * n1 / (n1 + n2);
    const p2 = part(`כמה אחוזים מכל ה${c.many} נמכרו ברווח?`, num(r2(pct), '%'), `${S.n(pct)}%`, `${n1} : ${N} · 100 = ${S.n(pct)}`,
      `החלק: ${n1}. השלם: כל ה${c.many} שנקנו.`,
      [{ did: `${n1} מתוך ${N}`, why: `השלם הוא כל ה־${N} שנקנו, גם אלה שניתנו במתנה.`, rows: [R([{ fr: [[T(n1, 'part')], [T(N, 'whole')]] }, T('·'), T(100), T('='), T(S.n(pct), 'key')], 4)] }],
      numTrap(wr, pct, `השלם הוא ${N}, כל מה שנקנה, לא רק מה שנמכר.`), { k: 'pct' });
    return {
      type: 't4_mixed', tpl: c.id, key: `t4_mixed:${c.id}:${N}:${g}:${n1}:${a}:${b}:${x}`,
      text: fill(c.t, v), visual: null, idea: 'רווח = כל ההכנסות פחות כל ההוצאה',
      parts: [p1, p2], data: { N, g, n1, a, b, P },
      check: `בדיקה: ${n1} · ${x + a} + ${n2} · ${x - b} ${MI} ${N} · ${x} = ${P}.`
    };
  }

  // =====================================================================
  // תקציב קבוע (כמו שאלה 39): שתי קניות שונות באותו סכום. x = המחיר של הזול
  // =====================================================================
  function t2_budget(topic, r, used) {
    const c = pickCtx(ctxOf(topic, 't2_budget'), r, used);
    const s = r.int(c.s[0], c.s[1]), L = r.int(c.L[0], c.L[1]);
    const b = r.pick([3, 4, 5]), d = r.int(2, b - 1), u = r.pick(c.u);
    if (L < 2 * s || ((b - d) * L) % s) return null;
    const a = u * b, cc = a + (b - d) * L / s, Bt = a * s + b * L, M = Bt / b;
    if (cc > 60 || Bt > 900 || Bt === 160 || (a === 4 && b === 5 && cc === 8 && d === 2)) return null;   // הספר: 160 ₪, 8+2 / 4+5
    const A = cc - d * u, Bc = d * M;                                 // cc·x + d(M − ux) = Bt ⇒ A·x + Bc = Bt
    const v = { B: mk('whole', Bt), a: mk('part', a), b: mk('part', b), c: mk('part', cc), d: mk('part', d) };
    const Le = `${M} ${MI} ${cx(u)}`;
    const ch1 = choice(r, [{ t: Le, c: [-u, M], ok: true }, { t: `${Bt} ${MI} ${cx(a)}`, c: [-a, Bt], trap: true }, { t: `${M}`, c: [0, M] }]);
    const p1 = chPart(`נסמן ב־x את המחיר של ${c.sOne}. מה המחיר של ${c.lOneW}? בחרו ביטוי.`, ch1, `${c.lOneW}: ${Le}`,
      `קודם: כמה כסף נשאר ל־${b} ${c.lMany} אחרי ${a} ${c.sMany}?`,
      [{ did: `${b} ${c.lMany}: ${Bt} ${MI} ${cx(a)}`, why: `מכל התקציב מורידים את המחיר של ${a} ${c.sMany}, ${a}x.` },
        { did: `מחלקים ב־${b}`, why: `כל איבר מחלקים ב־${b}: ${Bt} : ${b} = ${M}, וגם ${a}x : ${b} = ${cx(u)}.`,
          rows: [R([{ fr: [[T(Bt, 'whole'), T(MI), T(cx(a), 'x')], [T(b)]] }, T('='), T(M), T(MI), T(cx(u), 'x')])] }],
      `${Bt} ${MI} ${a}x הוא המחיר של ${b} ${c.lMany} יחד. צריך לחלק ב־${b}.`, { k: 'L' });
    const dPar = (d === 1 ? '' : d) + '(' + Le + ')';
    const p2 = part(`כתבו משוואה לקנייה השנייה ופתרו: מה המחיר של ${c.sOne}?`, num(s, '₪'), `${s} ₪`,
      `${cc}x + ${dPar} = ${Bt} ⇒ x = ${s}`,
      `${cc} ${c.sMany} ועוד ${d} ${c.lMany}. כל ${c.lOne} עולה ${Le}.`,
      solve([{ did: 'כותבים משוואה ומכנסים', why: `${d} כפול הסוגריים: ${d * M} ${MI} ${cx(d * u)}. ואז ${cc}x ${MI} ${d * u}x = ${cx(A)}.`,
        rows: [R([T(cc + 'x', 'x'), T('+'), T(dPar), T('='), T(Bt, 'whole')]), R([T(cx(A), 'x'), T('+'), T(Bc), T('='), T(Bt, 'whole')])] }], A, Bc, Bt),
      numTrap((Bt - M) / A, s, `כופלים ב־${d} את כל הסוגריים, גם את ${M}.`), { k: 'x' });
    const p3 = part(`מה המחיר של ${c.lOneW}?`, num(L, '₪'), `${L} ₪`, `${M} ${MI} ${u} · ${s} = ${L}`,
      `הציבו את x בביטוי ${Le}.`,
      [{ did: `מציבים x = ${s}`, why: `x הוא המחיר של ${c.sOne}. את המחיר של ${c.lOne} מחשבים ממנו.`,
        rows: [R([T(M), T(MI), T(u), T('·'), T(s, 'x'), T('='), T(L, 'key')], 6)] }],
      { text: `${M} הוא ${Bt} : ${b}, כאילו כל התקציב הולך ל${c.lMany}. מציבים x.`, wrong: M }, { k: 'Lv' });
    return {
      type: 't2_budget', tpl: 'bud_' + c.id, key: `t2_budget:${c.id}:${s}:${L}:${a}:${b}:${d}`,
      text: fill(c.t, v), visual: null,
      idea: 'אותו תקציב בשתי הקניות: את המחיר השני כותבים בעזרת x',
      parts: [p1, p2, p3], data: { B: Bt, a, b, c: cc, d },
      check: `בדיקה: ${a} · ${s} + ${b} · ${L} = ${Bt}, וגם ${cc} · ${s} + ${d} · ${L} = ${Bt}.`
    };
  }

  // =====================================================================
  // 25% יותר או פחות (כמו שאלה 44): פי 1.25 או פי 0.75
  // =====================================================================
  const adjOf = (it, cheap) => (cheap ? (it.f ? 'זולה' : 'זול') : (it.f ? 'יקרה' : 'יקר'));
  function t4_pct25(topic, r, used) {
    const c = pickCtx(ctxOf(topic, 't4_pct25'), r, used);
    if (c.mode === 'disc') {
      const x = r.int(c.x[0], c.x[1]), m = r.pick(c.m), e = r.pick(c.e), n = m + e;
      const A = m + 0.75 * e, Tt = A * x;
      if (!Number.isInteger(A) || x === 100) return null;
      const v = { n: mk('whole', n), m: mk('part', m), T: mk('whole', S.n(Tt)) };
      const Ts = S.n(Tt), okT = `${m}x + ${e} · 0.75x = ${Ts}`;
      const ch = choice(r, [
        { t: okT, c: [A, 0, Tt], ok: true },
        { t: `${m}x + ${e}(x ${MI} 25) = ${Ts}`, c: [n, -25 * e, Tt], trap: true },
        { t: `${n} · 0.75x = ${Ts}`, c: [0.75 * n, 0, Tt] },
        { t: `${m}x + ${e} · 0.25x = ${Ts}`, c: [m + 0.25 * e, 0, Tt] }]);
      const p1 = chPart(`נסמן ב־x את המחיר המלא של ${c.one}. איזו משוואה מתאימה?`, ch, okT,
        `כמה ${c.many} קיבלו הנחה? ומה המחיר של ${c.one} אחרי הנחה של 25%?`,
        [{ did: `${m} במחיר מלא, ${e} בהנחה`, why: `${n} ${MI} ${m} = ${e}. ${m} ${c.many} במחיר מלא, ו־${e} ${c.many} במחיר מוזל.` },
          { did: 'מחיר בהנחה: 0.75x', why: 'הנחה של 25% = משלמים 75% מהמחיר = פי 0.75. לא מחסירים 25 ₪.' }],
        '25% הם לא 25 ₪. מחיר אחרי הנחה של 25% הוא 0.75x.', { k: 'eq' });
      const p2 = part(`פתרו: מה המחיר המלא של ${c.oneW}?`, num(x, '₪'), `${x} ₪`, `${okT} ⇒ ${cx(A)} = ${Ts} ⇒ x = ${x}`,
        `${e} · 0.75 = ? ואז מכנסים את ה־x.`,
        solve([{ did: 'כופלים ומכנסים', why: `${e} · 0.75 = ${S.n(0.75 * e)}. ${m}x + ${S.n(0.75 * e)}x = ${cx(A)}.`,
          rows: [R([T(m + 'x', 'x'), T('+'), T(e + ' · 0.75x', 'x'), T('='), T(Ts, 'whole')]), R([T(cx(A), 'x'), T('='), T(Ts, 'whole')])] }], A, 0, Tt),
        numTrap(Tt / n, x, `ההנחה רק על ${e} ${c.many}. לא מחלקים את כל הסכום ב־${n}.`) ||
        numTrap((Tt + 25 * e) / n, x, `25% הם לא 25 ₪. המחיר בהנחה הוא 0.75x, לא x ${MI} 25.`) ||
        numTrap(Tt / (m + 0.25 * e), x, `בהנחה של 25% משלמים 75%, כלומר 0.75x, לא 0.25x.`), { k: 'x' });
      return {
        type: 't4_pct25', tpl: 'p25_' + c.id, key: `t4_pct25:${c.id}:${x}:${m}:${e}`,
        text: fill(c.t, v), visual: null, idea: '25% הנחה = פי 0.75, לא 25 ₪ פחות',
        parts: [p1, p2], data: { mode: 'd', m, e, T: Tt },
        check: `בדיקה: ${m} · ${x} + ${e} · ${S.n(0.75 * x)} = ${Ts}.`
      };
    }
    // שתי קבוצות: x ו־x + k. פריט אחד לכל אחד בקבוצה. מחיר = סכום : כמות
    const x0 = r.int(c.nX[0], c.nX[1]), k = r.pick(c.k), pQ = r.pick(c.q), pX = r() < 0.5;
    const cheap = c.cheap ? (pX ? c.cheap === 'A' : c.cheap === 'B') : r() < 0.5;   // cheap: איזה פריט תמיד הזול (ריאליות)
    const f = cheap ? 0.75 : 1.25, F = cheap ? '0.75' : '1.25', Fw = cheap ? '1.25' : '0.75';
    const P = pX ? c.A : c.B, Q = pX ? c.B : c.A;
    const pP = f * pQ, nPv = pX ? x0 : x0 + k, nQv = pX ? x0 + k : x0;
    const TP = pP * nPv, TQ = pQ * nQv, Qn = f * TQ;
    if (!Number.isInteger(pP) || TP === 108 || TQ === 120 || TP === TQ) return null;   // הספר: 108 ו־120
    const TA = pX ? TP : TQ, TB = pX ? TQ : TP;
    const nPs = pX ? 'x' : `(x + ${k})`, nQs = pX ? `(x + ${k})` : 'x';
    const nPf = pX ? 'x' : `x + ${k}`, nQf = pX ? `x + ${k}` : 'x';
    const v = { k: mk('part', k), TA: mk('whole', S.n(TA)), TB: mk('whole', S.n(TB)) };
    const TPs = S.n(TP), TQs = S.n(TQ);
    const text = fill(c.t, v) + ` ${P.one} ${adjOf(P, cheap)} ב־${mk('pct', '25%')} ${Q.mi}.`;
    const okT = `${TPs} : ${nPs} = ${F} · (${TQs} : ${nQs})`;
    const ch = choice(r, [
      { t: okT, c: [f, 0, 0], ok: true },
      { t: `${TPs} : ${nPs} = ${TQs} : ${nQs} ${cheap ? MI : '+'} 25`, c: [1, 0, cheap ? -25 : 25], trap: true },
      { t: `${TPs} : ${nPs} = ${Fw} · (${TQs} : ${nQs})`, c: [2 - f, 0, 0] },
      { t: `${TPs} : ${nQs} = ${F} · (${TQs} : ${nPs})`, c: [f, 1, 0] }]);
    const p1 = chPart(`נסמן ב־x את ${c.xName}. איזו משוואה מתאימה?`, ch, okT,
      `מחיר של אחד = סכום : כמות. ${P.one} ${adjOf(P, cheap)} ב־25%: פי ${F}.`,
      [{ did: 'מחיר של אחד = סכום : כמות', why: `${c.A.one}: ${S.n(TA)} : x. ${c.B.one}: ${S.n(TB)} : (x + ${k}).` },
        { did: `${P.one} = ${F} · ${Q.one}`, why: cheap ? '25% פחות = משלמים 75% מהמחיר = פי 0.75. לא מחסירים 25 ₪.' : '25% יותר = משלמים 125% מהמחיר = פי 1.25. לא מוסיפים 25 ₪.' }],
      `25% הם לא 25 ₪. 25% ${cheap ? 'פחות' : 'יותר'} = כפול ${F}.`, { k: 'eq' });
    // כפל בהצלבה: TP · nQ = Qn · nP
    let A, C, row2, why;
    if (pX) {            // TP(x + k) = Qn·x  ⇒  (Qn − TP)x = TP·k
      A = Qn - TP; C = TP * k;
      row2 = R([T(TPs + 'x', 'x'), T('+'), T(S.n(TP * k)), T('='), T(S.n(Qn) + 'x', 'x')]);
      why = `${F} · ${TQs} = ${S.n(Qn)}. כפל בהצלבה: ${TPs}(x + ${k}) = ${S.n(Qn)}x. מעבירים את ${TPs}x ימינה.`;
    } else {             // TP·x = Qn(x + k)  ⇒  (TP − Qn)x = Qn·k
      A = TP - Qn; C = Qn * k;
      row2 = R([T(TPs + 'x', 'x'), T('='), T(S.n(Qn) + 'x', 'x'), T('+'), T(S.n(Qn * k))]);
      why = `${F} · ${TQs} = ${S.n(Qn)}. כפל בהצלבה: ${TPs}x = ${S.n(Qn)}(x + ${k}). מעבירים את ${S.n(Qn)}x שמאלה.`;
    }
    const xs = C / A;
    const st = solve([{ did: 'כופלים בהצלבה ומכנסים', why,
      rows: [R([{ fr: [[T(TPs, 'whole')], [T(nPf)]] }, T('='), { fr: [[T(S.n(Qn))], [T(nQf)]] }], undefined, `· x(x + ${k})`), row2, R([T(cx(A), 'x'), T('='), T(S.n(C), 'whole')])] }], A, 0, C);
    st.push({ did: `המחיר של ${P.one}: ${TPs} : ${nPv}`, why: `x = ${xs} הוא ${c.xName}, לא המחיר. מחלקים את הסכום בכמות.`,
      rows: [R([{ fr: [[T(TPs, 'whole')], [T(nPv)]] }, T('='), T(pP, 'key')], 2)] });
    const p2 = part(`פתרו: מה המחיר של ${P.oneW}?`, num(pP, '₪'), `${pP} ₪`,
      `${cx(A)} = ${S.n(C)} ⇒ x = ${xs} ⇒ ${TPs} : ${nPv} = ${pP}`,
      'כפלו בהצלבה, מצאו את x, ורק אז חשבו את המחיר.', st,
      numTrap(xs, pP, `x הוא ${c.xName}. שואלים על המחיר.`), { k: 'price' });
    return {
      type: 't4_pct25', tpl: 'p25_' + c.id, key: `t4_pct25:${c.id}:${x0}:${k}:${pQ}:${f}:${pX}`,
      text, visual: null, idea: `25% ${cheap ? 'פחות = פי 0.75' : 'יותר = פי 1.25'}. מחיר = סכום : כמות`,
      parts: [p1, p2], data: { mode: 'g', TP, TQ, f, k, pX },
      check: `בדיקה: ${c.A.one} ${S.n(TA)} : ${x0} = ${S.n(TA / x0)}, ${c.B.one} ${S.n(TB)} : ${x0 + k} = ${S.n(TB / (x0 + k))}, ו־${S.n(pQ)} · ${F} = ${S.n(pP)}.`
    };
  }

  const BUILD = { t1_consec, t1_iso, t1_buy, t1_motion, t2_rect, t2_items, t2_divide, t2_motion, t3_whicheq, t3_check, t3_motion, t4_damaged, t4_square, t4_mixed, t2_budget, t4_pct25 };

  // =====================================================================
  // gen / set
  // =====================================================================
  function gen(topic, level, seed, typeHint, used) {
    const r = S.rng(seed);
    const L = topic.levels[String(level)];
    const type = typeHint || r.pick(L.types);
    if (!BUILD[type]) throw new Error('סוג שאלה לא מוכר: ' + type);
    for (let attempt = 0; attempt < 300; attempt++) {
      const q = BUILD[type](topic, r, used);
      if (!q) continue;
      if (used && (used.has(q.key) || (used.has(q.tpl) && attempt < 60)) && attempt < 200) continue;
      q.kind = 'wordeq'; q.level = level; q.seed = seed;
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

  // =====================================================================
  // verify — חישוב שני: הסיפור כ־g(x) = 0, ו־x נפתר מחדש
  // =====================================================================
  function solveG(g) {
    const g0 = g(0), g1 = g(1), a = g1 - g0;
    if (Math.abs(a) < EPS || Math.abs(g(2) - g1 - a) > 1e-6) return NaN;
    const x = -g0 / a;
    return Math.abs(g(x)) < 1e-6 ? x : NaN;
  }
  const exprIs = E => c => Array.isArray(c) && c.length === 2 && Math.abs(c[1] - E(0)) < EPS && Math.abs(c[0] + c[1] - E(1)) < EPS;
  const eqIs = g => c => {                                   // a·x + b = t שקולה ל־g(x) = 0
    if (!Array.isArray(c) || c.length !== 3 || c[0] === 0) return false;
    const G0 = g(0), G1 = g(1) - G0;
    return Math.abs(c[0] * G0 - (c[1] - c[2]) * G1) < 1e-6;
  };
  const isTag = t => c => c === t;
  const nat = x => Number.isInteger(x) && x > 0;

  const EXP = {
    t1_consec: d => {
      const g = x => x + (x + d.d) + (x + 2 * d.d) - d.S, x = solveG(g);
      return { ok: nat(x) && (d.d === 1 || x % 2 === 0), next: { test: exprIs(y => y + d.d) }, eq: { test: eqIs(g) }, x: { v: x }, big: { v: x + 2 * d.d } };
    },
    t1_iso: d => {
      const g = x => x + 2 * (x + d.s * d.k) - d.P, x = solveG(g), leg = x + d.s * d.k;
      return { ok: x > 0 && leg > 0 && 2 * leg > x, leg: { test: exprIs(y => y + d.s * d.k) }, eq: { test: eqIs(g) }, x: { v: x }, legv: { v: leg } };
    },
    t1_buy: d => {
      const g = x => d.n * d.p - d.n * x - d.P, x = solveG(g);
      return { ok: x > 0 && x < d.p, income: { v: d.n * d.p }, cost: { test: exprIs(y => d.n * y) }, eq: { test: eqIs(g) }, x: { v: x } };
    },
    t1_motion: (d, q) => {
      const L = q.visual.lines[0], end = L.m * L.to + L.b, Bp = q.visual.points.find(p => p.label === 'B');
      return { ok: L.m > 0 && L.b === 0 && Bp && Bp.x === L.to && Bp.y === end, atT: { v: L.m * d.t1 }, arrive: { v: L.to }, speed: { v: (end - L.b) / (L.to - L.from) }, left: { v: end - L.m * d.t1 } };
    },
    t2_rect: d => {
      const g = x => 2 * (d.a * x + d.b) + 2 * x - d.P, x = solveG(g);
      return { ok: nat(x), perim: { test: exprIs(y => 2 * (d.a * y + d.b) + 2 * y) }, x: { v: x }, cd: { v: d.a * x + d.b } };
    },
    t2_items: d => {
      if (d.mode === 'sum') {
        const g = x => d.k * x + (d.S - x) - d.T, x = solveG(g);
        return { ok: x > 0 && d.S - x > 0, y: { test: exprIs(y => d.S - y) }, x: { v: x }, yv: { v: d.S - x } };
      }
      const g = x => d.a * (x + d.d) + d.c * x - d.T, x = solveG(g);
      return { ok: x > 0, y: { test: exprIs(y => y + d.d) }, x: { v: x }, yv: { v: x + d.d } };
    },
    t2_divide: d => {
      const g = d.v === 'A' ? (x => x - d.q * (x - d.k)) : (x => x - d.q * (d.S - x)), x = solveG(g);
      const orig = d.v === 'A' ? x / (x - d.k) : x / (d.S - x);
      return { ok: nat(x) && Math.abs(orig - d.q) < EPS, eq: { test: c => !!DIVF[c] && Math.abs(DIVF[c](x, d) - d.q) < EPS }, mul: { test: eqIs(g) }, x: { v: x } };
    },
    t2_motion: (d, q) => {
      const up = q.visual.lines.find(l => l.m > 0), dn = q.visual.lines.find(l => l.m < 0);
      const t = (dn.b - up.b) / (up.m - dn.m);
      return { ok: up && dn && up.to === dn.to && Math.abs(dn.m * dn.to + dn.b) < EPS, fall: { test: isTag(dn.label) }, meetT: { v: t }, meetY: { v: dn.m * t + dn.b } };
    },
    t3_whicheq: d => {
      const g = d.kind === 'poly' ? (x => d.nA * (x + d.k) + d.nB * x - d.C)
        : d.kind === 'fence' ? (x => 2 * x + 2 * (x + d.d) - d.C)
          : (x => d.p * (x - d.dd) - d.cost * x - d.C);
      const x = solveG(g);
      return { ok: nat(x) && (d.kind !== 'damaged' || x > d.dd), eq: { test: eqIs(g) }, x: { v: x } };
    },
    t3_check: d => {
      const c = d.claim;
      let verdict, ans, ok;
      if (d.kind === 'consec') {
        const cons = c[1] === c[0] + 1 && c[2] === c[1] + 1, sumOk = c[0] + c[1] + c[2] === d.S;
        verdict = cons && sumOk ? 'ok' : !cons && sumOk ? 'nocons' : cons ? 'nosum' : 'both';
        const x = solveG(y => y + (y + 1) + (y + 2) - d.S); ans = { mid: { v: x + 1 } }; ok = nat(x);
      } else {
        const rel = c[1] === c[0] - d.k, perOk = c[0] + 2 * c[1] === d.P;
        verdict = rel && perOk ? 'ok' : !rel && perOk ? 'nocons' : rel ? 'nosum' : 'both';
        const x = solveG(y => y + 2 * (y - d.k) - d.P); ans = { base: { v: x } }; ok = nat(x) && 2 * (x - d.k) > x;
      }
      return Object.assign({ ok: ok && verdict !== 'both', verdict: { test: isTag(verdict) } }, ans);
    },
    t3_motion: (d, q) => {
      // מחשבים מחדש את המרחק בכל דקה, ומזהים כל קו לפי הקטעים שבגרף
      let cum = 0; const pos = [0];
      for (let i = 0; i < d.n; i++) { cum += d.d1 - i * d.d; pos.push(cum); }
      const D = cum, lines = q.visual.lines;
      const at = (l, t) => l.m * t + l.b;
      const lab = {};
      for (const l of lines) if (l.label) {
        if (l.from === 0 && l.to === d.n && Math.abs(at(l, 0)) < EPS && Math.abs(at(l, d.n) - D) < EPS) lab.straight = l.label;
        else if (l.to - l.from === 1 && Math.abs(at(l, l.from) - pos[l.from]) < EPS && Math.abs(at(l, l.to) - pos[l.to]) < EPS) lab.curve = l.label;
        else if (l.to - l.from === 1 && Math.abs(at(l, l.from) - (D - pos[l.from])) < EPS && Math.abs(at(l, l.to) - (D - pos[l.to])) < EPS) lab.fall = l.label;
      }
      return { ok: !!(lab.straight && lab.curve && lab.fall) && d.d1 - (d.n - 1) * d.d > 0, home: { test: isTag(lab.curve) }, leftB: { v: D - pos[2] }, speed: { test: isTag('bend') } };
    },
    t4_damaged: d => {
      if (d.v === 'N') {
        const g = x => d.p * (x - d.dd) - d.cost * x - d.P, x = solveG(g);
        return { ok: nat(x) && x > d.dd, x: { v: x }, income: { v: d.p * (x - d.dd) } };
      }
      const g = x => d.p * (d.n - d.dd) - d.n * x - d.P, x = solveG(g);
      return { ok: x > 0 && x < d.p, x: { v: x }, cost: { v: d.n * x } };
    },
    t4_square: d => {
      if (d.v === 'A') {
        const g = x => 2 * (x + d.a) + 2 * (x - d.b) - d.P, x = solveG(g);
        return { ok: nat(x) && x > d.b, x: { v: x }, area: { v: (x + d.a) * (x - d.b) } };
      }
      const g = x => (2 * d.k * x + 2 * x) - 4 * x - d.G, x = solveG(g);
      return { ok: nat(x), x: { v: x }, perim: { v: 2 * d.k * x + 2 * x } };
    },
    t4_mixed: d => {
      const n2 = d.N - d.g - d.n1;
      const g = x => d.n1 * (x + d.a) + n2 * (x - d.b) - d.N * x - d.P, x = solveG(g);
      return { ok: nat(x) && x > d.b, x: { v: x }, pct: { v: 100 * d.n1 / d.N } };
    },
    t2_budget: d => {
      const Lf = y => (d.B - d.a * y) / d.b, g = x => d.c * x + d.d * Lf(x) - d.B, x = solveG(g);
      return { ok: x > 0 && Lf(x) > x && nice(Lf(x)) && Math.abs(d.a * x + d.b * Lf(x) - d.B) < 1e-6, L: { test: exprIs(Lf) }, x: { v: x }, Lv: { v: Lf(x) } };
    },
    t4_pct25: d => {
      if (d.mode === 'd') {
        const g = x => d.m * x + d.e * 0.75 * x - d.T, x = solveG(g);
        return { ok: nat(x), eq: { test: eqIs(g) }, x: { v: x } };
      }
      const nP = x => (d.pX ? x : x + d.k), nQ = x => (d.pX ? x + d.k : x);
      const g = x => d.TP * nQ(x) - d.f * d.TQ * nP(x), x = solveG(g);
      const holds = c => Array.isArray(c) && c.length === 3 &&
        Math.abs(d.TP / (c[1] ? nQ(x) : nP(x)) - (c[0] * d.TQ / (c[1] ? nP(x) : nQ(x)) + c[2])) < 1e-9;
      const price = d.TP / nP(x), other = d.TQ / nQ(x);
      return { ok: nat(x) && nice(price) && Math.abs(price - d.f * other) < 1e-9, eq: { test: holds }, price: { v: price } };
    }
  };

  function verify(q) {
    try {
      if (!q || !q.parts || !q.parts.length || q.parts.length > 4 || !EXP[q.type]) return false;
      const E = EXP[q.type](q.data, q);
      if (!E.ok) return false;
      for (const p of q.parts) {
        const e = E[p.spec.k]; if (!e) return false;
        const a = p.answer;
        if (e.v !== undefined) {
          if (a.kind !== 'num' || !nice(e.v) || Math.abs(a.value - e.v) > 1e-6) return false;
          if (p.trap && (typeof p.trap.wrong !== 'number' || Math.abs(p.trap.wrong - a.value) < EPS)) return false;
        } else {
          if (a.kind !== 'choice' || a.options.length < 2 || a.options.length > 4) return false;
          if (new Set(a.options).size !== a.options.length) return false;
          const codes = p.spec.codes, hits = codes.filter(c => e.test(c)).length;
          if (hits !== 1 || !e.test(codes[a.correct])) return false;
          if (p.trap && (p.trap.wrong === a.correct || e.test(codes[p.trap.wrong]))) return false;
        }
      }
      // נקודות בגרף בתוך התחום, וקטעים בתוך הציר
      const gs = [q.visual].concat(...q.parts.map(p => p.steps.map(s => s.vis))).filter(g => g && g.kind === 'graph');
      for (const g of gs) {
        for (const P of g.points) if (P.x < g.x[0] || P.x > g.x[1] || P.y < g.y[0] || P.y > g.y[1]) return false;
        for (const l of g.lines) {
          if (l.from < g.x[0] || l.to > g.x[1]) return false;
          for (const t of [l.from, l.to]) { const y = l.m * t + l.b; if (y < g.y[0] - EPS || y > g.y[1] + EPS) return false; }
        }
      }
      return true;
    } catch (err) { return false; }
  }

  const ENGINE = { generic: true, gen, set, verify, plain: t => t.replace(/⟦\w+\|([^⟧]*)⟧/g, '$1') };
  S.ENGINES.wordeq = ENGINE;
  if (typeof module !== 'undefined' && module.exports) module.exports = ENGINE;
})(typeof window !== 'undefined' ? window : globalThis);
