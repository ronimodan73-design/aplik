/* RONI AI STUDIO · מנוע "יחס ויחס הפוך" (ratio) — ערכה: רוני מודן · שחקים
   מנוע כללי לפי ENGINE-CONTRACT.md: gen / set / verify.
   השיטה של רוני: קבוצה אחת (סכום מספרי היחס) ← גורם ההרחבה ← כופלים. ביחס הפוך: המכפלה קבועה.
   רמה 1 = שרשרת צעדים קטנים, ואז יישום, הבנה ונימוק, אתגר.
   כל תשובה מחושבת שוב ב־verify מהמספרים הגולמיים (q.raw), בפונקציות נפרדות. בלי AI ובלי רשת. */
(function (root) {
  'use strict';
  const S = root.STUDIO || (typeof require !== 'undefined' ? require('../core.js') : null);
  const n = v => S.n(v);
  const r2 = v => Math.round(v * 100) / 100;
  const nice2 = v => Math.abs(v * 100 - Math.round(v * 100)) < 1e-9;
  const nice1 = v => Math.abs(v * 2 - Math.round(v * 2)) < 1e-9;      // שלם או חצי
  const gcd = S.gcd;

  // ---------- אסימונים ללוח ----------
  const T = (t, r) => { const o = { t: String(t) }; if (r) o.r = r; return o; };
  const O = t => ({ t });
  const FR = (num, den) => ({ fr: [num, den] });
  const mk = (role, v) => `⟦${role}|${v}⟧`;
  const fill = (tpl, v) => tpl.replace(/\{(\w+)\}/g, (m, k) => (v[k] !== undefined ? v[k] : m));
  // סימן כיוון (LRM) לפני כל מספר: היחס נכתב תמיד משמאל לימין, 2 : 3, בלוח, בדף, באפליקציה ובמצגת
  const LRM = '\u200E';
  const ratioTxt = (a, b, c) => `${mk('part', LRM + a)} : ${mk('pct', LRM + b)}` + (c !== undefined ? ` : ${mk('whole', LRM + c)}` : '');

  const num = (v, unit) => { const a = { kind: 'num', value: r2(v) }; if (unit) a.unit = unit; return a; };
  const uT = (v, unit) => (unit === '₪' ? `${S.money(v)} ₪` : unit ? `${n(v)} ${unit}` : n(v));
  const ratioAns = (a, b) => ({ kind: 'nums', fields: [{ label: '', value: a }, { label: ':', value: b }] });

  function choice(r, opts, correctKey, trapKey) {
    const sh = r.shuffle(opts);
    const ans = { kind: 'choice', options: sh.map(o => o.t), correct: sh.findIndex(o => o.k === correctKey) };
    ans.keys = sh.map(o => o.k);
    return { ans, trapIdx: trapKey ? sh.findIndex(o => o.k === trapKey) : -1 };
  }
  function P(ask, answer, answerText, oneLine, hint, steps, trap) {
    return { ask, answer, answerText, oneLine, hint, steps, trap: trap || null };
  }
  function pickCtx(r, pool, used) {
    const fresh = used ? pool.filter(c => !used.has(c.id)) : pool;
    return r.pick(fresh.length ? fresh : pool);
  }
  // שני מספרים זרים ושונים, 1..hi
  function pair(r, hi, minSum) {
    for (let i = 0; i < 60; i++) {
      const a = r.int(1, hi), b = r.int(1, hi);
      if (a !== b && gcd(a, b) === 1 && a + b >= (minSum || 3)) return [a, b];
    }
    return [2, 3];
  }
  // מודל הפסים: כל אריח הוא חלק שווה אחד. חלק א׳ כתום, חלק ב׳ ירוק
  function bar(a, b, val, caption) {
    const values = [], roles = {};
    // האריחים מצוירים מימין לשמאל, והיחס נכתב משמאל לימין. לכן החלק הראשון נכנס אחרון, ויוצא בצד שמאל כמו בכתיבה 2 : 3
    for (let i = 0; i < a + b; i++) { values.push(val); roles[i] = i < b ? 'pct' : 'part'; }
    return { kind: 'strip', values, roles, caption };
  }
  const tbl = (c, top, bottom, hl) => { const v = { kind: 'xy', head: [c.W, c.D], rows: [top, bottom] }; if (hl !== undefined) v.hl = hl; return v; };

  const IDEA = {
    direct: 'קבוצה אחת ← גורם ההרחבה ← כופלים את שני החלקים',
    inverse: 'יחס הפוך: כשאחד גדל, השני קטן. המכפלה קבועה',
    both: 'גדל וגדל: יחס ישר (כופלים). גדל וקטן: יחס הפוך (המכפלה קבועה)'
  };

  // =====================================================================
  //                          רמה 1 · צעד קטן
  // =====================================================================
  // שלם ידוע: קבוצה אחת, כמה קבוצות, וכמה בכל חלק
  function b_sum1(topic, r, used) {
    const c = pickCtx(r, topic.ctx.pair, used);
    const [a, b] = pair(r, 5, 4); const g = a + b; if (g > 8) return null;
    const k = r.int(3, 9), W = g * k, A = a * k, B = b * k;
    const wrongK = r2(W / Math.max(a, b)); if (!nice2(W / Math.max(a, b)) || wrongK === k) return null;
    const big = Math.max(a, b);
    const parts = [
      P('כמה יש בקבוצה אחת לפי היחס?', num(g), n(g), `${a} + ${b} = ${g}`, 'חברו את שני המספרים שביחס.',
        [{ did: 'מחברים את מספרי היחס', why: `היחס אומר: ${a} מול ${b}. קבוצה אחת היא ${a} ועוד ${b}.`, rows: [{ cells: [T(a, 'part'), O('+'), T(b, 'pct'), O('='), T(g, 'key')], res: 4 }], vis: bar(a, b, '1', `קבוצה אחת: ${g}`) }]),
      P(`כמה קבוצות כאלה יש ב־${n(W)}?`, num(k), `${k} קבוצות`, `${n(W)} : ${g} = ${k}`, 'חלקו את השלם בגודל של קבוצה אחת.',
        [{ did: 'שלם : קבוצה אחת = גורם ההרחבה', why: 'גורם ההרחבה אומר פי כמה השלם גדול מקבוצה אחת.', rows: [{ cells: [FR([T(n(W), 'whole')], [T(g, 'key')]), O('='), T(k, 'key')], res: 2 }] }],
        { text: `מחלקים ב־${big} במקום ב־${g} ומקבלים ${n(wrongK)}. מחלקים בגודל של כל הקבוצה.`, wrong: wrongK }),
      P(`כמה ${c.A} יש?`, num(A), `${n(A)} ${c.A}`, `${a} · ${k} = ${n(A)}`, 'מספר ביחס כפול גורם ההרחבה.',
        [{ did: 'מספר ביחס · גורם ההרחבה', why: `${c.A}: ${a} בכל קבוצה, ויש ${k} קבוצות.`, rows: [{ cells: [T(a, 'part'), O('·'), T(k, 'key'), O('='), T(n(A), 'part')], res: 4 }], vis: bar(a, b, String(k), `כל חלק שווה ${k}`) }]),
      P(`כמה ${c.B} יש?`, num(B), `${n(B)} ${c.B}`, `${b} · ${k} = ${n(B)}`, 'אותו גורם הרחבה, הפעם לחלק השני.',
        [{ did: 'כופלים באותו גורם הרחבה', why: `היחס נשמר רק כששני החלקים גדלים באותו גורם. בדיקה: ${n(A)} + ${n(B)} = ${n(W)}.`, rows: [{ cells: [T(b, 'pct'), O('·'), T(k, 'key'), O('='), T(n(B), 'pct')], res: 4 }] }])
    ];
    return { tpl: c.id, text: `${fill(c.intro, { W: mk('whole', n(W)) })} היחס בין ${c.A} ל${c.B} הוא ${ratioTxt(a, b)}.`,
      visual: bar(a, b, '?', `קבוצה אחת: ${a} ועוד ${b}`), idea: IDEA.direct, parts,
      check: `${n(A)} + ${n(B)} = ${n(W)}. הסכום חוזר לשלם, אז זה הגיוני.`, raw: { a, b, W } };
  }

  // חלק אחד ידוע: פי כמה גדל, ומה החלק השני
  function b_part1(topic, r, used) {
    const c = pickCtx(r, topic.ctx.mix, used);
    const [a, b] = pair(r, 5, 3); if (a === 1) return null;
    const k = r.int(2, 8), X = a * k, Y = b * k;
    const add = b + (X - a); if (add === Y) return null;
    const parts = [
      P(`פי כמה גדלה הכמות של ${c.A}?`, num(k), `פי ${k}`, `${n(X)} : ${a} = ${k}`, `ביחס כתוב ${a}. בפועל יש ${n(X)}. חלקו.`,
        [{ did: 'כמות : מספר ביחס = גורם ההרחבה', why: `מ־${a} הגענו ל־${n(X)}. שואלים: פי כמה גדלנו?`, rows: [{ cells: [FR([T(n(X), 'part')], [T(a, 'part')]), O('='), T(k, 'key')], res: 2 }] }]),
      P(`כמה ${c.unit} של ${c.B} צריך?`, num(Y, c.unit), uT(Y, c.unit), `${b} · ${k} = ${n(Y)}`, 'כפלו את המספר השני ביחס באותו גורם.',
        [{ did: 'כופלים גם את החלק השני', why: 'היחס נשמר רק כששני החלקים גדלים באותו גורם.', rows: [{ cells: [T(b, 'pct'), O('·'), T(k, 'key'), O('='), T(n(Y), 'pct')], res: 4 }], vis: bar(a, b, String(k), `כל חלק שווה ${k}`) }],
        { text: `מוסיפים ${n(X - a)} לשני המספרים ומקבלים ${n(add)}. ביחס כופלים, לא מחברים.`, wrong: add }),
      P(`כמה ${c.unit} יש בתערובת ביחד?`, num(X + Y, c.unit), uT(X + Y, c.unit), `${n(X)} + ${n(Y)} = ${n(X + Y)}`, 'חברו את שני החלקים.',
        [{ did: 'מחברים את שני החלקים', why: 'השלם הוא כל מה שנכנס לתערובת.', rows: [{ cells: [T(n(X), 'part'), O('+'), T(n(Y), 'pct'), O('='), T(n(X + Y), 'whole')], res: 4 }] }])
    ];
    return { tpl: c.id, text: `${c.intro} ביחס ${ratioTxt(a, b)}. ${fill(c.used, { X: mk('part', n(X)) })}`,
      visual: bar(a, b, '?', `${a} חלקים ${c.A}, ${b} חלקים ${c.B}`), idea: IDEA.direct, parts,
      check: `${n(X)} : ${n(Y)} מצטמצם ל־${a} : ${b}. היחס נשמר.`, raw: { a, b, X } };
  }

  // יחס הפוך: המכפלה קבועה
  function invNums(r) {
    for (let i = 0; i < 80; i++) {
      const w = r.int(2, 9), d = r.int(2, 12), Tt = w * d;
      const cand = []; for (let x = 2; x <= 12; x++) if (x !== w && Tt % x === 0 && Tt / x >= 2 && Tt / x <= 24) cand.push(x);
      if (!cand.length) continue;
      const w2 = r.pick(cand), d2 = Tt / w2, direct = d * w2 / w;
      if (r2(direct) === d2 || w2 === d) continue;
      return { w, d, Tt, w2, d2, direct: r2(direct) };
    }
    return null;
  }
  function b_inv1(topic, r, used) {
    const c = pickCtx(r, topic.ctx.inv, used);
    const N = invNums(r); if (!N) return null;
    const { w, d, Tt, w2, d2, direct } = N, fewer = w2 < w;
    const { ans: ch, trapIdx } = choice(r, [{ k: 'more', t: `יותר ${c.D}` }, { k: 'less', t: `פחות ${c.D}` }, { k: 'same', t: `אותו מספר ${c.D}` }], fewer ? 'more' : 'less', fewer ? 'less' : 'more');
    const parts = [
      P(`כמה ${c.prod} צריך בסך הכול?`, num(Tt), `${n(Tt)} ${c.prod}`, `${w} · ${d} = ${n(Tt)}`, `כפלו: מספר ה${c.W} כפול מספר ה${c.D}.`,
        [{ did: 'כופלים את שני המספרים', why: `זו כל העבודה. היא לא משתנה, גם כשמספר ה${c.W} משתנה.`, rows: [{ cells: [T(w, 'part'), O('·'), T(d, 'pct'), O('='), T(n(Tt), 'whole')], res: 4 }] }]),
      P(`עכשיו יש ${w2} ${c.W}. יהיו יותר ${c.D} או פחות?`, ch, ch.options[ch.correct], fewer ? `פחות ${c.W}, יותר ${c.D}` : `יותר ${c.W}, פחות ${c.D}`, 'חשבו בהיגיון, עוד לפני החישוב.',
        [{ did: 'שואלים: גדל או קטן?', why: fewer ? `כשיש פחות ${c.W}, אותה עבודה לוקחת יותר זמן. זה יחס הפוך.` : `כשיש יותר ${c.W}, אותה עבודה לוקחת פחות זמן. זה יחס הפוך.`, vis: tbl(c, [w, w2], [d, '?'], 1) }],
        { text: 'חושבים שהכול גדל או קטן יחד. ביחס הפוך אחד גדל והשני קטן.', wrong: trapIdx }),
      P(fill(c.ask, { w2 }), num(d2, c.D), uT(d2, c.D), `${n(Tt)} : ${w2} = ${n(d2)}`, 'חלקו את כל העבודה במספר החדש.',
        [{ did: 'מכפלה קבועה : המספר החדש', why: `כל העבודה היא ${n(Tt)}. מחלקים אותה ב־${w2}, המספר החדש.`, rows: [{ cells: [FR([T(n(Tt), 'whole')], [T(w2, 'part')]), O('='), T(n(d2), 'key')], res: 2 }], vis: tbl(c, [w, w2], [d, n(d2)], 1) }],
        { text: `מחשבים כמו ביחס ישר ומקבלים ${n(direct)}. כאן המכפלה קבועה.`, wrong: direct })
    ];
    return { tpl: c.id, text: fill(c.intro, { w: mk('part', w), d: mk('pct', d) }), visual: tbl(c, [w, w2], [d, '?']), idea: IDEA.inverse, parts,
      check: `${w} · ${d} = ${w2} · ${n(d2)} = ${n(Tt)}. המכפלה נשארה אותו דבר.`, raw: { w, d, w2 } };
  }

  // =====================================================================
  //                          רמה 2 · יישום
  // =====================================================================
  // כותבים יחס, מצמצמים ומרחיבים
  function b_simp2(topic, r, used) {
    const c = pickCtx(r, topic.ctx.pair, used);
    const [a, b] = pair(r, 6, 4), g = r.pick([2, 3, 4, 5, 6, 8]), X = a * g, Y = b * g; if (a + b > 8) return null;
    let m = r.int(2, 9); if (m === g) m += 1;
    const parts = [
      P(`מהו המספר הגדול ביותר ששני המספרים, ${n(X)} ו־${n(Y)}, מתחלקים בו?`, num(g), n(g), `${n(X)} : ${g} = ${a}, ${n(Y)} : ${g} = ${b}`, 'נסו 2, 3, 5. בדקו ששני המספרים מתחלקים.',
        [{ did: 'מחפשים מחלק משותף', why: 'כדי לצמצם יחס מחלקים את שני המספרים באותו מספר, כמו בצמצום שבר.', rows: [{ cells: [FR([T(n(X), 'part')], [T(g, 'key')]), O('='), T(a, 'part')] }, { cells: [FR([T(n(Y), 'pct')], [T(g, 'key')]), O('='), T(b, 'pct')] }] }]),
      P(`כתבו את היחס המצומצם בין ${c.A} ל${c.B}.`, ratioAns(a, b), `${a} : ${b}`, `${n(X)} : ${n(Y)} = ${a} : ${b}`, 'חלקו את שני המספרים במספר שמצאתם.',
        [{ did: 'מחלקים את שני החלקים', why: `היחס ${a} : ${b} אומר: על כל ${a} מהסוג הראשון יש ${b} מהסוג השני.`, vis: bar(a, b, '1', `${a} : ${b}`) }]),
      P(`היחס נשמר. כמה ${c.B} יהיו כשיש ${n(a * m)} ${c.A}?`, num(b * m), `${n(b * m)} ${c.B}`, `${a * m} : ${a} = ${m}, ${b} · ${m} = ${n(b * m)}`, `פי כמה ${n(a * m)} גדול מ־${a}?`,
        [{ did: 'מוצאים גורם הרחבה וכופלים', why: `${n(a * m)} גדול פי ${m} מ־${a}. כופלים גם את ${b} פי ${m}.`, rows: [{ cells: [T(b, 'pct'), O('·'), T(m, 'key'), O('='), T(n(b * m), 'pct')], res: 4 }] }],
        { text: `מוסיפים במקום לכפול ומקבלים ${n(b + a * m - a)}. ביחס כופלים.`, wrong: b + a * m - a })
    ];
    if (parts[2].trap.wrong === b * m) return null;
    return { tpl: c.id, text: fill(c.count, { X: mk('part', n(X)), Y: mk('pct', n(Y)) }), visual: null, idea: 'מצמצמים יחס כמו שבר: מחלקים את שני המספרים באותו מספר', parts,
      check: `${a} · ${g} = ${n(X)} וגם ${b} · ${g} = ${n(Y)}. הצמצום נכון.`, raw: { X, Y, m } };
  }

  // יחס משולש: זוויות במשולש (השלם 180° לא כתוב) או חלוקה לשלושה
  function b_tri2(topic, r, used) {
    const c = pickCtx(r, topic.ctx.tri, used);
    const sums = c.angles ? [4, 5, 6, 9, 10, 12, 15, 18] : [5, 6, 7, 8, 9, 10, 12];
    const s = r.pick(sums);
    const a = r.int(1, Math.floor(s / 3)), b = r.int(a + 1, Math.floor((s - a) / 2) + 1), cc = s - a - b;
    if (!(a < b && b < cc) || gcd(gcd(a, b), cc) !== 1) return null;
    const k = c.angles ? 180 / s : r.pick(c.ks), W = s * k;
    if (!Number.isInteger(k) || k < 2) return null;
    const u = c.unit, wrong = r2(W / 3); if (wrong === k) return null;
    const vals = [a * k, b * k, cc * k];
    const parts = [
      P('כמה חלקים שווים יש ביחד?', num(s), `${s} חלקים`, `${a} + ${b} + ${cc} = ${s}`, 'חברו את שלושת המספרים שביחס.',
        [{ did: 'מחברים את מספרי היחס', why: 'כל מספר ביחס אומר כמה חלקים שווים יש לאותו חלק.', rows: [{ cells: [T(a, 'part'), O('+'), T(b, 'pct'), O('+'), T(cc, 'whole'), O('='), T(s, 'key')], res: 6 }] }]),
      P('מה הגודל של חלק אחד?', num(k, u), uT(k, u), `${n(W)} : ${s} = ${k}`, c.angles ? 'מה סכום הזוויות בכל משולש? חלקו אותו במספר החלקים.' : 'חלקו את השלם במספר החלקים.',
        [{ did: 'שלם : מספר החלקים', why: c.angles ? 'סכום הזוויות במשולש הוא 180°. זה השלם, גם כשהוא לא כתוב בשאלה.' : 'כל החלקים שווים, אז מחלקים את השלם ביניהם.', rows: [{ cells: [FR([T(n(W), 'whole')], [T(s, 'key')]), O('='), T(k, 'key')], res: 2 }] }],
        { text: `מחלקים ב־3 כי יש 3 מספרים, ומקבלים ${n(wrong)}. מחלקים במספר החלקים: ${s}.`, wrong }),
      P(c.askBig, num(cc * k, u), uT(cc * k, u), `${cc} · ${k} = ${n(cc * k)}`, 'המספר הגדול ביחס כפול הגודל של חלק אחד.',
        [{ did: 'מספר ביחס · חלק אחד', why: `בדיקה: ${vals.map(n).join(' + ')} = ${n(W)}.`, rows: [{ cells: [T(cc, 'whole'), O('·'), T(k, 'key'), O('='), T(n(cc * k), 'whole')], res: 4 }], vis: { kind: 'strip', values: vals.map(n).reverse(), roles: { 0: 'whole', 1: 'pct', 2: 'part' }, caption: `ביחד ${n(W)}` } }])
    ];
    return { tpl: c.id, text: `${fill(c.intro, { W: mk('whole', n(W)) })} ${ratioTxt(a, b, cc)}.`,
      visual: { kind: 'strip', values: [cc, b, a], roles: { 0: 'whole', 1: 'pct', 2: 'part' }, caption: c.angles ? 'שלוש הזוויות: כמה חלקים לכל אחת' : 'כמה חלקים לכל אחד' },
      idea: IDEA.direct, parts, check: `${vals.map(n).join(' + ')} = ${n(W)}. הסכום חוזר לשלם.`, raw: { a, b, c: cc, W } };
  }

  // ההפרש ידוע
  function b_diff2(topic, r, used) {
    const c = pickCtx(r, topic.ctx.duo, used);
    let [a, b] = pair(r, 6, 4); if (a > b) [a, b] = [b, a]; if (a + b > 8) return null;
    const df = b - a, k = r.pick(c.ks), D = df * k; if (df < 2) return null;
    const wrong = r2(D / b); if (!nice2(D / b) || wrong === k) return null;
    const parts = [
      P(`בכמה חלקים יש ל${c.nb} יותר מאשר ל${c.na}?`, num(df), `${df} חלקים`, `${b} − ${a} = ${df}`, 'חסרו את שני המספרים שביחס.',
        [{ did: 'מחסרים את מספרי היחס', why: `ל${c.nb} ${b} חלקים ול${c.na} ${a}. ההפרש הוא ${df} חלקים.`, rows: [{ cells: [T(b, 'pct'), O('−'), T(a, 'part'), O('='), T(df, 'key')], res: 4 }] }]),
      P('מה הגודל של חלק אחד?', num(k, c.unit), uT(k, c.unit), `${n(D)} : ${df} = ${n(k)}`, 'ההפרש בכמות חלקי ההפרש בחלקים.',
        [{ did: 'הפרש : מספר החלקים שבהפרש', why: `${df} חלקים שווים ל־${n(D)}. מחלקים כדי למצוא חלק אחד.`, rows: [{ cells: [FR([T(n(D), 'whole')], [T(df, 'key')]), O('='), T(n(k), 'key')], res: 2 }] }],
        { text: `מחלקים את ההפרש ב־${b} ומקבלים ${n(wrong)}. ההפרש שייך רק ל־${df} חלקים.`, wrong }),
      P(`כמה ${c.unit === '₪' ? 'כסף' : c.unit} יש לשניהם ביחד?`, num((a + b) * k, c.unit), uT((a + b) * k, c.unit), `${a + b} · ${n(k)} = ${n((a + b) * k)}`, 'כמה חלקים יש לשניהם ביחד? כפלו בגודל של חלק.',
        [{ did: 'כל החלקים · חלק אחד', why: `ביחד ${a} + ${b} = ${a + b} חלקים. ${c.na}: ${n(a * k)}, ${c.nb}: ${n(b * k)}.`, rows: [{ cells: [T(a + b, 'key'), O('·'), T(n(k), 'key'), O('='), T(n((a + b) * k), 'whole')], res: 4 }], vis: bar(a, b, n(k), `כל חלק שווה ${n(k)}`) }])
    ];
    return { tpl: c.id, text: `${fill(c.intro, {})} ביחס ${ratioTxt(a, b)}. ${fill(c.more, { D: mk('whole', n(D)) })}`,
      visual: bar(a, b, '?', `${c.na}: ${a} חלקים. ${c.nb}: ${b} חלקים`), idea: IDEA.direct, parts,
      check: `${n(b * k)} − ${n(a * k)} = ${n(D)}. ההפרש מתאים לנתון.`, raw: { a, b, D } };
  }

  // יחס הפוך: מהירות וזמן, או "כמה צריך כדי לסיים ב..."
  function b_inv2(topic, r, used) {
    if (r() < 0.5) {
      const v = r.pick([40, 50, 60, 80, 90, 100]), t = r.int(2, 6), Dk = v * t;
      const v2 = r.pick([30, 40, 45, 50, 60, 75, 80, 90, 100, 120].filter(x => x !== v && nice1(Dk / x) && Dk / x >= 1.5 && Dk / x <= 12));
      if (!v2) return null;
      const t2 = Dk / v2, direct = r2(t * v2 / v); if (direct === r2(t2)) return null;
      const c = { W: 'קמ״ש', D: 'שעות' };
      const parts = [
        P('מה אורך הדרך?', num(Dk, 'ק״מ'), `${n(Dk)} ק״מ`, `${v} · ${t} = ${n(Dk)}`, 'מהירות כפול זמן.',
          [{ did: 'מהירות · זמן = דרך', why: 'הדרך היא אותה דרך בשתי הנסיעות. היא המכפלה הקבועה.', rows: [{ cells: [T(v, 'part'), O('·'), T(t, 'pct'), O('='), T(n(Dk), 'whole')], res: 4 }] }]),
        P(`כמה שעות תימשך הנסיעה במהירות ${v2} קמ״ש?`, num(t2, 'שעות'), `${n(t2)} שעות`, `${n(Dk)} : ${v2} = ${n(t2)}`, 'חלקו את הדרך במהירות החדשה.',
          [{ did: 'דרך : המהירות החדשה', why: v2 > v ? 'נוסעים מהר יותר, אז מגיעים בפחות זמן. זה יחס הפוך.' : 'נוסעים לאט יותר, אז הנסיעה ארוכה יותר. זה יחס הפוך.', rows: [{ cells: [FR([T(n(Dk), 'whole')], [T(v2, 'part')]), O('='), T(n(t2), 'key')], res: 2 }], vis: tbl(c, [v, v2], [t, n(t2)], 1) }],
          { text: `מחשבים כמו ביחס ישר ומקבלים ${n(direct)}. ${v2 > v ? 'מהר יותר לא יכול לקחת יותר זמן.' : 'לאט יותר לא יכול לקחת פחות זמן.'}`, wrong: direct })
      ];
      return { tpl: 'speed', text: `${r.pick(topic.ctx.trip)} במהירות ${mk('part', v)} קמ״ש הנסיעה נמשכת ${mk('pct', t)} שעות.`, visual: tbl(c, [v, v2], [t, '?']), idea: IDEA.inverse, parts,
        check: `${v} · ${t} = ${v2} · ${n(t2)} = ${n(Dk)}. אותה דרך.`, raw: { v: 'speed', w: v, d: t, w2: v2 } };
    }
    const c = pickCtx(r, topic.ctx.inv, used);
    const N = invNums(r); if (!N) return null;
    const { w, d, Tt, w2, d2 } = N, direct = r2(w * d2 / d); if (direct === w2) return null;
    const parts = [
      P(`כמה ${c.prod} צריך בסך הכול?`, num(Tt), `${n(Tt)} ${c.prod}`, `${w} · ${d} = ${n(Tt)}`, 'כפלו את שני המספרים.',
        [{ did: 'כופלים את שני המספרים', why: 'זו כל העבודה. היא המכפלה הקבועה.', rows: [{ cells: [T(w, 'part'), O('·'), T(d, 'pct'), O('='), T(n(Tt), 'whole')], res: 4 }] }]),
      P(`כמה ${c.W} צריך כדי לסיים ב־${n(d2)} ${c.D}?`, num(w2, c.W), uT(w2, c.W), `${n(Tt)} : ${n(d2)} = ${w2}`, 'חלקו את כל העבודה בזמן החדש.',
        [{ did: 'מכפלה קבועה : הזמן החדש', why: d2 < d ? `רוצים לסיים מהר יותר, אז צריך יותר ${c.W}. זה יחס הפוך.` : `יש יותר זמן, אז צריך פחות ${c.W}. זה יחס הפוך.`, rows: [{ cells: [FR([T(n(Tt), 'whole')], [T(n(d2), 'pct')]), O('='), T(w2, 'key')], res: 2 }], vis: tbl(c, [w, w2], [d, n(d2)], 1) }],
        { text: `מחשבים כמו ביחס ישר ומקבלים ${n(direct)}. כאן המכפלה קבועה.`, wrong: direct })
    ];
    return { tpl: c.id, text: fill(c.intro, { w: mk('part', w), d: mk('pct', d) }), visual: tbl(c, [w, '?'], [d, n(d2)]), idea: IDEA.inverse, parts,
      check: `${w} · ${d} = ${w2} · ${n(d2)} = ${n(Tt)}. המכפלה נשארה אותו דבר.`, raw: { v: 'rev', w, d, d2 } };
  }

  // =====================================================================
  //                       רמה 3 · הבנה ונימוק
  // =====================================================================
  // ישר או הפוך? קודם מחליטים, אחר כך מחשבים
  function b_kind3(topic, r, used) {
    const c = pickCtx(r, topic.ctx.kind, used);
    let x, y, p, ans, other;
    if (c.inverse) {
      const N = invNums(r); if (!N) return null;
      x = N.w; p = N.d; y = N.w2; ans = N.d2; other = N.direct;
    } else {
      const u = r.pick(c.unitVals); x = r.int(2, 6); y = r.int(2, 12); if (y === x) return null;
      p = x * u; ans = y * u; other = r2(x * p / y);
      if (other === ans) return null;
    }
    const { ans: ch, trapIdx } = choice(r, [{ k: 'direct', t: c.optDirect }, { k: 'inverse', t: c.optInverse }, { k: 'same', t: c.optSame }], c.inverse ? 'inverse' : 'direct', c.inverse ? 'direct' : 'inverse');
    const parts = [
      P(c.q, ch, ch.options[ch.correct], c.inverse ? 'אחד גדל והשני קטן: יחס הפוך' : 'שניהם גדלים יחד: יחס ישר', 'דמיינו את המצב. מה הגיוני?',
        [{ did: 'שואלים: גדל או קטן?', why: c.whyKind }],
        { text: 'מחשבים לפני שמחליטים איזה יחס זה. קודם שואלים: גדל או קטן?', wrong: trapIdx }),
      P(fill(c.ask, { y }), num(ans, c.unit), uT(ans, c.unit), c.inverse ? `${x} · ${n(p)} = ${n(x * p)}, ${n(x * p)} : ${y} = ${n(ans)}` : `${n(p)} : ${x} = ${n(p / x)}, ${n(p / x)} · ${y} = ${n(ans)}`, c.inverse ? 'מצאו את המכפלה הקבועה, וחלקו במספר החדש.' : 'מצאו כמה ליחידה אחת, וכפלו במספר החדש.',
        c.inverse ? [
          { did: 'מוצאים את המכפלה הקבועה', why: 'ביחס הפוך המכפלה של שני המספרים לא משתנה.', rows: [{ cells: [T(x, 'part'), O('·'), T(n(p), 'pct'), O('='), T(n(x * p), 'whole')], res: 4 }] },
          { did: 'מחלקים במספר החדש', why: `בדיקה: ${y} · ${n(ans)} = ${n(x * p)}.`, rows: [{ cells: [FR([T(n(x * p), 'whole')], [T(y, 'part')]), O('='), T(n(ans), 'key')], res: 2 }] }
        ] : [
          { did: 'מוצאים כמה ליחידה אחת', why: 'ביחס ישר המנה קבועה: לכל יחידה אותה כמות.', rows: [{ cells: [FR([T(n(p), 'pct')], [T(x, 'part')]), O('='), T(n(p / x), 'key')], res: 2 }] },
          { did: 'כופלים במספר החדש', why: `${y} יחידות, לכל אחת ${n(p / x)}.`, rows: [{ cells: [T(n(p / x), 'key'), O('·'), T(y, 'part'), O('='), T(n(ans), 'key')], res: 4 }] }
        ],
        { text: `${c.inverse ? 'מחשבים כמו ביחס ישר' : 'מחשבים כמו ביחס הפוך'} ומקבלים ${n(other)}. זה לא מתאים למה שהחלטנו.`, wrong: other })
    ];
    return { tpl: c.id, text: fill(c.intro, { x: mk('part', x), p: mk('pct', n(p)) }), visual: null, idea: IDEA.both, parts,
      check: c.inverse ? `${x} · ${n(p)} = ${y} · ${n(ans)}. המכפלה קבועה.` : `${n(p)} : ${x} = ${n(ans)} : ${y} = ${n(p / x)}. הכמות ליחידה אחת קבועה.`, raw: { inverse: !!c.inverse, x, p, y } };
  }

  // טענה ונימוק: צודק או לא?
  function b_claim3(topic, r, used) {
    const who = r.pick(topic.ctx.who);
    if (r() < 0.5) {
      const c = pickCtx(r, topic.ctx.inv, used);
      const N = invNums(r); if (!N || !Number.isInteger(N.direct) || N.direct < 2) return null;
      const { w, d, Tt, w2, d2, direct } = N, fewer = w2 < w;
      const { ans: ch, trapIdx } = choice(r, [
        { k: 'no', t: `${who.no}: ${fewer ? 'פחות' : 'יותר'} ${c.W}, אז צריך ${fewer ? 'יותר' : 'פחות'} ${c.D}` },
        { k: 'yes', t: `${who.yes}: כך מחשבים יחס` },
        { k: 'same', t: `${who.no}: מספר ה${c.D} לא משתנה` }], 'no', 'yes');
      const parts = [
        P(`${who.name} ${who.right}?`, ch, ch.options[ch.correct], `${fewer ? 'פחות' : 'יותר'} ${c.W}, ${fewer ? 'יותר' : 'פחות'} ${c.D}`, 'האם התשובה הגיונית? גדל או קטן?',
          [{ did: 'בודקים אם זה הגיוני', why: fewer ? `עם פחות ${c.W} אי אפשר לסיים מהר יותר. ${n(direct)} קטן מ־${d}, אז זו טעות.` : `עם יותר ${c.W} לא צריך יותר זמן. ${n(direct)} גדול מ־${d}, אז זו טעות.`, vis: tbl(c, [w, w2], [d, '?'], 1) }],
          { text: 'מחשבים כמו ביחס ישר בלי לבדוק אם התשובה הגיונית.', wrong: trapIdx }),
        P(fill(c.ask, { w2 }), num(d2, c.D), uT(d2, c.D), `${w} · ${d} = ${n(Tt)}, ${n(Tt)} : ${w2} = ${n(d2)}`, 'מכפלה קבועה, ואז חילוק במספר החדש.',
          [{ did: 'מוצאים את המכפלה הקבועה', why: 'כל העבודה לא משתנה.', rows: [{ cells: [T(w, 'part'), O('·'), T(d, 'pct'), O('='), T(n(Tt), 'whole')], res: 4 }] },
           { did: 'מחלקים במספר החדש', why: `בדיקה: ${w2} · ${n(d2)} = ${n(Tt)}.`, rows: [{ cells: [FR([T(n(Tt), 'whole')], [T(w2, 'part')]), O('='), T(n(d2), 'key')], res: 2 }], vis: tbl(c, [w, w2], [d, n(d2)], 1) }],
          { text: `התשובה של ${who.name}, ${n(direct)}, היא חישוב של יחס ישר.`, wrong: direct })
      ];
      return { tpl: c.id, text: `${fill(c.intro, { w: mk('part', w), d: mk('pct', d) })} ${who.name} ${who.said}: ${w2} ${c.W} יסיימו ב־${mk('trap', n(direct))} ${c.D}.`, visual: tbl(c, [w, w2], [d, '?']), idea: IDEA.inverse, parts,
        check: `${w} · ${d} = ${w2} · ${n(d2)} = ${n(Tt)}.`, raw: { v: 'inv', w, d, w2 } };
    }
    const c = pickCtx(r, topic.ctx.pair, used);
    const [a, b] = pair(r, 5, 4); const g = a + b; if (b === 1 || g > 8) return null;
    const mlt = r.int(1, 3), W = g * b * mlt; if (W > 150) return null;
    const k = W / g, wk = W / b, wrongA = a * wk;
    const { ans: ch, trapIdx } = choice(r, [
      { k: 'no', t: `${who.no}: מחלקים בקבוצה כולה, ב־${g}` },
      { k: 'yes', t: `${who.yes}: מחלקים במספר השני שביחס` },
      { k: 'a', t: `${who.no}: מחלקים ב־${a}` }], 'no', 'yes');
    const parts = [
      P(`${who.name} ${who.right}?`, ch, ch.options[ch.correct], `קבוצה אחת: ${a} + ${b} = ${g}`, 'כמה יש בקבוצה אחת לפי היחס?',
        [{ did: 'בודקים במה מחלקים', why: `בקבוצה אחת יש ${a} ועוד ${b}, כלומר ${g}. השלם מתחלק לקבוצות של ${g}, לא של ${b}.`, vis: bar(a, b, '1', `קבוצה אחת: ${g}`) }],
        { text: `מחלקים ב־${b} כי הוא כתוב ביחס. המכנה הוא גודל הקבוצה כולה.`, wrong: trapIdx }),
      P(`כמה ${c.A} יש באמת?`, num(a * k), `${n(a * k)} ${c.A}`, `${n(W)} : ${g} = ${k}, ${a} · ${k} = ${n(a * k)}`, 'שלם חלקי קבוצה אחת, ואז כפול המספר ביחס.',
        [{ did: 'שלם : קבוצה אחת = גורם ההרחבה', why: 'גורם ההרחבה אומר כמה קבוצות יש בשלם.', rows: [{ cells: [FR([T(n(W), 'whole')], [T(g, 'key')]), O('='), T(k, 'key')], res: 2 }] },
         { did: 'מספר ביחס · גורם ההרחבה', why: `בדיקה: ${n(a * k)} + ${n(b * k)} = ${n(W)}.`, rows: [{ cells: [T(a, 'part'), O('·'), T(k, 'key'), O('='), T(n(a * k), 'part')], res: 4 }] }],
        { text: `התשובה של ${who.name}, ${n(wrongA)}, יוצאת מחילוק ב־${b}.`, wrong: wrongA })
    ];
    if (wrongA === a * k) return null;
    return { tpl: c.id, text: `${fill(c.intro, { W: mk('whole', n(W)) })} היחס בין ${c.A} ל${c.B} הוא ${ratioTxt(a, b)}. ${who.name} ${who.calc}: ${n(W)} : ${b} = ${n(wk)}, ולכן יש ${mk('trap', n(wrongA))} ${c.A}.`,
      visual: bar(a, b, '?', `קבוצה אחת: ${a} ועוד ${b}`), idea: IDEA.direct, parts, check: `${n(a * k)} + ${n(b * k)} = ${n(W)}. הסכום חוזר לשלם.`, raw: { v: 'den', a, b, W } };
  }

  // שאלה הפוכה: החלק ידוע, השלם חסר
  function b_whole3(topic, r, used) {
    const c = pickCtx(r, topic.ctx.duo, used);
    const [a, b] = pair(r, 6, 4); if (a + b > 8 || b < 2) return null;
    const k = r.pick(c.ks), X = b * k, W = (a + b) * k;
    const parts = [
      P('מה הגודל של חלק אחד?', num(k, c.unit), uT(k, c.unit), `${n(X)} : ${b} = ${n(k)}`, `ל${c.nb} יש ${b} חלקים שווים. חלקו.`,
        [{ did: 'כמות : מספר החלקים שלה', why: `${b} חלקים שווים הם ${n(X)}. מחלקים כדי למצוא חלק אחד.`, rows: [{ cells: [FR([T(n(X), 'pct')], [T(b, 'pct')]), O('='), T(n(k), 'key')], res: 2 }] }],
        { text: `מחלקים ב־${a + b} ומקבלים ${n(r2(X / (a + b)))}. ${n(X)} שייך רק ל־${b} החלקים של ${c.nb}.`, wrong: r2(X / (a + b)) }),
      P(`כמה ${c.unit === '₪' ? 'כסף' : c.unit} יש לשניהם ביחד?`, num(W, c.unit), uT(W, c.unit), `${a + b} · ${n(k)} = ${n(W)}`, 'כמה חלקים יש ביחד? כפלו בגודל של חלק.',
        [{ did: 'כל החלקים · חלק אחד', why: `ביחד ${a} + ${b} = ${a + b} חלקים. ${c.na}: ${n(a * k)}.`, rows: [{ cells: [T(a + b, 'key'), O('·'), T(n(k), 'key'), O('='), T(n(W), 'whole')], res: 4 }], vis: bar(a, b, n(k), `כל חלק שווה ${n(k)}`) }],
        { text: `מחשבים רק את החלק של ${c.na}, ${n(a * k)}, ושוכחים לחבר.`, wrong: a * k })
    ];
    return { tpl: c.id, text: `${fill(c.intro, {})} ביחס ${ratioTxt(a, b)}. ${fill(c.got, { X: mk('pct', n(X)) })}`,
      visual: bar(a, b, '?', `${c.na}: ${a} חלקים. ${c.nb}: ${b} חלקים`), idea: 'כשהשלם חסר: מוצאים חלק אחד, ואז כופלים בכל החלקים', parts,
      check: `${n(a * k)} + ${n(X)} = ${n(W)}, והיחס ${n(a * k)} : ${n(X)} מצטמצם ל־${a} : ${b}.`, raw: { a, b, X } };
  }

  // =====================================================================
  //                          רמה 4 · אתגר
  // =====================================================================
  // היחס משתנה אחרי שמצטרפים
  function b_join4(topic, r, used) {
    const c = pickCtx(r, topic.ctx.pair, used);
    const [a, b] = pair(r, 5, 4); const g = a + b; if (g > 8) return null;
    const k = r.int(3, 8), A = a * k, B = b * k, add = r.int(2, 12), B2 = B + add, gg = gcd(A, B2), na = A / gg, nb = B2 / gg;
    if (gg < 2 || na > 9 || nb > 9 || (na === a && nb === b)) return null;
    const parts = [
      P(`כמה ${c.A} וכמה ${c.B} יש עכשיו?`, { kind: 'nums', fields: [{ label: c.sa, value: A }, { label: c.sb, value: B }] }, `${n(A)} ${c.A}, ${n(B)} ${c.B}`, `${n(g * k)} : ${g} = ${k}, ${a} · ${k} = ${n(A)}, ${b} · ${k} = ${n(B)}`, 'קבוצה אחת, גורם ההרחבה, וכפל.',
        [{ did: 'שלם : קבוצה אחת = גורם ההרחבה', why: `קבוצה אחת היא ${a} + ${b} = ${g}.`, rows: [{ cells: [FR([T(n(g * k), 'whole')], [T(g, 'key')]), O('='), T(k, 'key')], res: 2 }] },
         { did: 'כופלים את שני מספרי היחס', why: 'שני החלקים גדלים באותו גורם.', rows: [{ cells: [T(a, 'part'), O('·'), T(k, 'key'), O('='), T(n(A), 'part')] }, { cells: [T(b, 'pct'), O('·'), T(k, 'key'), O('='), T(n(B), 'pct')] }] }]),
      P(`${fill(c.join, { n: add })} מה היחס החדש בין ${c.A} ל${c.B}, מצומצם?`, ratioAns(na, nb), `${na} : ${nb}`, `${n(B)} + ${add} = ${n(B2)}, ${n(A)} : ${n(B2)} = ${na} : ${nb}`, 'מצאו את הכמות החדשה, כתבו יחס וצמצמו.',
        [{ did: 'מוסיפים רק לחלק אחד', why: `רק החלק השני גדל: ${n(B)} + ${add} = ${n(B2)}. החלק הראשון נשאר ${n(A)}.`, rows: [{ cells: [T(n(B), 'pct'), O('+'), T(add, 'key'), O('='), T(n(B2), 'pct')], res: 4 }] },
         { did: 'מצמצמים את היחס החדש', why: `מחלקים את שני המספרים ב־${gg}. הוספה לחלק אחד משנה את היחס.`, rows: [{ cells: [FR([T(n(A), 'part')], [T(gg, 'key')]), O('='), T(na, 'part')] }, { cells: [FR([T(n(B2), 'pct')], [T(gg, 'key')]), O('='), T(nb, 'pct')] }] }])
    ];
    return { tpl: c.id, text: `${fill(c.intro, { W: mk('whole', n(g * k)) })} היחס בין ${c.A} ל${c.B} הוא ${ratioTxt(a, b)}.`, visual: bar(a, b, '?', `קבוצה אחת: ${a} ועוד ${b}`), idea: 'הוספה לחלק אחד בלבד משנה את היחס', parts,
      check: `${na} · ${gg} = ${n(A)} וגם ${nb} · ${gg} = ${n(B2)}.`, raw: { a, b, W: g * k, add } };
  }

  // יחס הפוך: כמה צריך להוסיף?
  function b_inv4(topic, r, used) {
    const c = pickCtx(r, topic.ctx.inv, used);
    const N = invNums(r); if (!N || N.w2 <= N.w || N.w2 - N.w === N.w2) return null;
    const { w, d, Tt, w2, d2 } = N, more = w2 - w;
    const parts = [
      P(`כמה ${c.W} צריך בסך הכול כדי לסיים ב־${n(d2)} ${c.D}?`, num(w2, c.W), uT(w2, c.W), `${w} · ${d} = ${n(Tt)}, ${n(Tt)} : ${n(d2)} = ${w2}`, 'מצאו את המכפלה הקבועה, וחלקו בזמן החדש.',
        [{ did: 'מוצאים את המכפלה הקבועה', why: 'כל העבודה לא משתנה.', rows: [{ cells: [T(w, 'part'), O('·'), T(d, 'pct'), O('='), T(n(Tt), 'whole')], res: 4 }] },
         { did: 'מחלקים בזמן החדש', why: `רוצים לסיים מהר יותר, אז צריך יותר ${c.W}.`, rows: [{ cells: [FR([T(n(Tt), 'whole')], [T(n(d2), 'pct')]), O('='), T(w2, 'key')], res: 2 }], vis: tbl(c, [w, w2], [d, n(d2)], 1) }]),
      P(`כמה ${c.W} צריך להוסיף?`, num(more, c.W), uT(more, c.W), `${w2} − ${w} = ${more}`, 'כמה יש כבר? חסרו.',
        [{ did: 'מחסרים את מה שכבר יש', why: `צריך ${w2} בסך הכול, ויש כבר ${w}.`, rows: [{ cells: [T(w2, 'key'), O('−'), T(w, 'part'), O('='), T(more, 'key')], res: 4 }] }],
        { text: `עונים ${w2}, כמה צריך בסך הכול. השאלה היא כמה להוסיף.`, wrong: w2 })
    ];
    return { tpl: c.id, text: `${fill(c.intro, { w: mk('part', w), d: mk('pct', d) })} רוצים לסיים כבר ב־${mk('key', n(d2))} ${c.D}.`, visual: tbl(c, [w, '?'], [d, n(d2)]), idea: IDEA.inverse, parts,
      check: `${w2} · ${n(d2)} = ${n(Tt)}, כמו ${w} · ${d}.`, raw: { w, d, d2 } };
  }

  const BUILD = { sum1: b_sum1, part1: b_part1, inv1: b_inv1, simp2: b_simp2, tri2: b_tri2, diff2: b_diff2, inv2: b_inv2, kind3: b_kind3, claim3: b_claim3, whole3: b_whole3, join4: b_join4, inv4: b_inv4 };

  function gen(topic, level, seed, typeHint, used) {
    const r = S.rng(seed);
    const L = topic.levels[String(level)];
    const type = typeHint || r.pick(L.types);
    const fn = BUILD[type]; if (!fn) throw new Error('סוג שאלה לא מוכר: ' + type);
    for (let attempt = 0; attempt < 400; attempt++) {
      const q = fn(topic, r, used);
      if (!q) continue;
      q.kind = 'ratio'; q.type = type; q.level = level; q.seed = seed; q.skill = (topic.skills || {})[type] || type;
      if (verify(q)) return q;
    }
    throw new Error('לא נמצאו מספרים מתאימים ל־' + type);
  }
  function set(topic, seed, plan) {
    const out = []; let s = seed; const used = new Set();
    for (const [level, type] of plan) { const q = gen(topic, level, s, type, used); used.add(q.tpl); out.push(q); s = (s * 7919 + 104729) % 2147483647; }
    return out;
  }

  // =====================================================================
  //   verify: חישוב שני ובלתי תלוי מהמספרים הגולמיים (בלי פונקציות הבנייה)
  // =====================================================================
  function hcf(x, y) { x = Math.abs(x); y = Math.abs(y); while (y) { const t = x % y; x = y; y = t; } return x; }
  const EXP = {
    sum1: d => { const unit = d.W / (d.a + d.b); return [{ num: d.a + d.b }, { num: unit }, { num: d.a * unit }, { num: d.W - d.a * unit }]; },
    part1: d => { const f = d.X / d.a; return [{ num: f }, { num: d.b * f }, { num: d.X + d.b * f }]; },
    inv1: d => [{ num: d.w * d.d }, { key: d.w2 < d.w ? 'more' : 'less' }, { num: d.w * d.d / d.w2 }],
    simp2: d => { const h = hcf(d.X, d.Y); return [{ num: h }, { nums: [d.X / h, d.Y / h] }, { num: (d.Y / h) * d.m }]; },
    tri2: d => { const s = d.a + d.b + d.c, one = d.W / s; return [{ num: s }, { num: one }, { num: Math.max(d.a, d.b, d.c) * one }]; },
    diff2: d => { const one = d.D / (d.b - d.a); return [{ num: d.b - d.a }, { num: one }, { num: (d.a + d.b) * one }]; },
    inv2: d => (d.v === 'speed' ? [{ num: d.w * d.d }, { num: d.w * d.d / d.w2 }] : [{ num: d.w * d.d }, { num: d.w * d.d / d.d2 }]),
    kind3: d => [{ key: d.inverse ? 'inverse' : 'direct' }, { num: d.inverse ? d.x * d.p / d.y : d.p / d.x * d.y }],
    claim3: d => (d.v === 'inv' ? [{ key: 'no' }, { num: d.w * d.d / d.w2 }] : [{ key: 'no' }, { num: d.W / (d.a + d.b) * d.a }]),
    whole3: d => { const one = d.X / d.b; return [{ num: one }, { num: one * (d.a + d.b) }]; },
    join4: d => { const f = d.W / (d.a + d.b), A = d.a * f, B = d.b * f + d.add, h = hcf(A, B); return [{ nums: [A, d.b * f] }, { nums: [A / h, B / h] }]; },
    inv4: d => { const need = d.w * d.d / d.d2; return [{ num: need }, { num: need - d.w }]; }
  };
  function verify(q) {
    if (!q || !q.parts || !q.parts.length || q.parts.length > 4 || !q.raw || !EXP[q.type]) return false;
    const ex = EXP[q.type](q.raw); if (!ex || ex.length !== q.parts.length) return false;
    const close = (a, b) => typeof a === 'number' && typeof b === 'number' && isFinite(a) && Math.abs(a - b) < 1e-6;
    if (/undefined|NaN|\{\w+\}/.test(JSON.stringify(q))) return false;
    for (let i = 0; i < ex.length; i++) {
      const p = q.parts[i], e = ex[i], A = p.answer;
      if (!A || !p.steps || !p.steps.length || p.steps.length > 3) return false;
      if (e.num !== undefined) {
        if (A.kind !== 'num' || !close(A.value, e.num) || !nice2(A.value) || A.value <= 0) return false;
        if (p.trap && (typeof p.trap.wrong !== 'number' || close(p.trap.wrong, A.value) || !(p.trap.wrong > 0))) return false;
      } else if (e.nums) {
        if (A.kind !== 'nums' || A.fields.length !== e.nums.length) return false;
        if (!A.fields.every((f, j) => close(f.value, e.nums[j]) && Number.isInteger(f.value))) return false;
      } else if (e.key) {
        if (A.kind !== 'choice' || !A.keys || A.correct < 0 || A.correct >= A.options.length) return false;
        if (A.keys[A.correct] !== e.key) return false;
        if (new Set(A.options).size !== A.options.length || A.options.length < 2 || A.options.length > 4) return false;
        if (p.trap && (p.trap.wrong === A.correct || p.trap.wrong < 0 || p.trap.wrong >= A.options.length)) return false;
      } else return false;
    }
    return true;
  }

  const ENGINE = { generic: true, gen, set, verify, plain: t => t.replace(/⟦\w+\|([^⟧]*)⟧/g, '$1') };
  S.ENGINES.ratio = ENGINE;
  if (typeof module !== 'undefined' && module.exports) module.exports = ENGINE;
})(typeof window !== 'undefined' ? window : globalThis);
