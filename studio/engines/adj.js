/* RONI AI STUDIO · מנוע "זוויות צמודות" (adj) — ערכה: רוני מודן · שחקים
   מנוע כללי לפי ENGINE-CONTRACT.md: gen / set / verify.
   הרעיון: שתי זוויות צמודות יוצרות יחד זווית שטוחה, 180°. לכן צמודה = 180° פחות הזווית הנתונה.
   סוגי השאלות לפי פרק 26 בספר (האם צמודות, חישוב α, חישוב α ו־β, רשימת זוויות), במספרים חדשים.
   הסרטוטים מדויקים במעלות. כל תשובה מחושבת שוב ב־verify מהמספרים הגולמיים (q.raw). בלי AI ובלי רשת. */
(function (root) {
  'use strict';
  const S = root.STUDIO || (typeof require !== 'undefined' ? require('../core.js') : null);
  const n = v => S.n(v);
  const r2 = v => Math.round(v * 100) / 100;
  const dg = v => n(v) + '°';

  const T = (t, r) => { const o = { t: String(t) }; if (r) o.r = r; return o; };
  const O = t => ({ t });
  const mk = (role, v) => `⟦${role}|${v}⟧`;
  const num = v => ({ kind: 'num', value: r2(v), unit: '°' });

  function choice(r, opts, correctKey, trapKey) {
    const sh = r.shuffle(opts);
    const ans = { kind: 'choice', options: sh.map(o => o.t), correct: sh.findIndex(o => o.k === correctKey) };
    ans.keys = sh.map(o => o.k);
    return { ans, trapIdx: trapKey ? sh.findIndex(o => o.k === trapKey) : -1 };
  }
  function P(ask, answer, answerText, oneLine, hint, steps, trap) {
    return { ask, answer, answerText, oneLine, hint, steps, trap: trap || null };
  }
  // זווית שלמה בין lo ל־hi, לא קרובה ל־90 ולא מהמספרים של הספר ושל המבחנים
  function angle(r, topic, lo, hi, near90) {
    const avoid = topic.avoid || [];
    for (let i = 0; i < 200; i++) {
      const v = r.int(lo, hi);
      if (avoid.includes(v) || avoid.includes(180 - v)) continue;
      if (!near90 && Math.abs(v - 90) < 8) continue;
      return v;
    }
    return lo + 3;
  }
  // ---------- סרטוט ----------
  const D = Math.PI / 180;
  function fig(rays, arcs, o) {
    const v = Object.assign({ kind: 'ang', rays, arcs }, o || {});
    if (rays.some(a => Math.sin(((typeof a === 'number' ? a : a.a) + (v.rot || 0)) * D) < -0.05)) v.tall = true;
    return v;
  }
  const arc = (a0, a1, label, role, r) => { const o = { a0, a1, label, role }; if (r) o.r = r; return o; };
  // ישר וקרן אחת: הזווית הנתונה X בצד אחד, α בצד השני
  function lineFig(X, side, alphaLabel, rot) {
    const t = side === 'right' ? X : 180 - X;
    const given = side === 'right' ? arc(0, t, dg(X), 'part') : arc(t, 180, dg(X), 'part');
    const alpha = side === 'right' ? arc(t, 180, alphaLabel, 'key', 0.4) : arc(0, t, alphaLabel, 'key', 0.4);
    return fig([0, 180, t], [given, alpha], { tag: 0, rot: rot || 0 });
  }
  const flat = (a, b, res) => ({ cells: [T('180°', 'whole'), O('−'), T(dg(a), 'part')].concat(b !== undefined ? [O('−'), T(dg(b), 'pct')] : []).concat([O('='), T(dg(res), 'key')]), res: b !== undefined ? 6 : 4 });

  const IDEA = 'זוויות צמודות יוצרות יחד זווית שטוחה: 180°';
  const WHY180 = 'שתי זוויות צמודות יושבות יחד על ישר. ישר הוא זווית שטוחה, 180°.';

  // =====================================================================
  //                          רמה 1 · צעד קטן
  // =====================================================================
  // זווית אחת נתונה: מה הצמודה לה?
  function b_supp1(topic, r) {
    const X = angle(r, topic, 22, 158), side = r.pick(['right', 'left']), rot = 0;   // רמה 1: ישר אופקי, בלי הטיה
    const a = 180 - X, wrong = Math.abs(90 - X);
    const parts = [
      P('מה הסכום של שתי זוויות צמודות?', num(180), '180°', 'זווית שטוחה: 180°', 'שתי הזוויות יושבות יחד על ישר.',
        [{ did: 'נזכרים: ישר הוא זווית שטוחה', why: WHY180, vis: lineFig(X, side, 'α', rot) }]),
      P('מה הגודל של α?', num(a), dg(a), `180 − ${n(X)} = ${n(a)}`, 'חסרו את הזווית הנתונה מ־180.',
        [{ did: 'מחסרים מ־180° את הזווית הנתונה', why: `α והזווית של ${dg(X)} ביחד הן 180°. מה שנשאר הוא α.`, rows: [flat(X, undefined, a)], vis: lineFig(X, side, dg(a), rot) }],
        { text: `מחסרים מ־90° ומקבלים ${dg(wrong)}. זוויות צמודות משלימות ל־180°, לא ל־90°.`, wrong })
    ];
    return { tpl: 'supp', text: `בסרטוט יש שתי זוויות צמודות. אחת מהן היא ${mk('part', dg(X))}.`, visual: lineFig(X, side, 'α', rot), idea: IDEA, parts,
      check: `${n(X)} + ${n(a)} = 180. ביחד זווית שטוחה, אז זה הגיוני.`, raw: { X } };
  }

  // האם α ו־β צמודות?
  function b_is1(topic, r) {
    const v = r.pick(['yes', 'yesTilt', 'noline', 'noside']);
    const OPT = [{ k: 'yes', t: 'כן: יש להן שוק משותפת, ושתי השוקיים האחרות יוצרות ישר' }, { k: 'noline', t: 'לא: השוקיים האחרות לא יוצרות ישר' }, { k: 'noside', t: 'לא: אין להן שוק משותפת' }];
    let vis, key, a, b, p2, why, check;
    if (v === 'yes' || v === 'yesTilt') {
      a = angle(r, topic, 28, 152); b = 180 - a; key = 'yes';
      vis = fig([0, 180, a], [arc(0, a, 'α', 'part'), arc(a, 180, 'β', 'pct', 0.4)], { tag: 0, rot: v === 'yes' ? 0 : r.pick([25, -20, 40]) });
      why = 'יש קודקוד משותף ושוק משותפת, והשוקיים האחרות הן המשך אחת של השנייה: ישר אחד.';
      p2 = P(`הזווית α היא ${mk('part', dg(a))}. מה הגודל של β?`, num(b), dg(b), `180 − ${n(a)} = ${n(b)}`, 'הן צמודות, אז ביחד 180°.',
        [{ did: 'מחסרים מ־180°', why: WHY180, rows: [flat(a, undefined, b)] }], { text: `כותבים ${dg(a)} שוב. זוויות צמודות לא חייבות להיות שוות.`, wrong: a });
      check = `${n(a)} + ${n(b)} = 180.`;
    } else if (v === 'noline') {
      const s = r.int(8, 30); a = r.int(35, 70); b = r.int(40, 75); if (Math.abs(a + b - 180) < 15 || (topic.avoid || []).includes(a) || (topic.avoid || []).includes(b)) return null;
      key = 'noline';
      vis = fig([s, s + a, s + a + b], [arc(s, s + a, 'α', 'part'), arc(s + a, s + a + b, 'β', 'pct', 0.4)]);
      why = 'יש שוק משותפת, אבל שתי השוקיים האחרות לא יוצרות ישר. הזוויות רק סמוכות זו לזו.';
      p2 = P(`הזווית α היא ${mk('part', dg(a))} והזווית β היא ${mk('pct', dg(b))}. מה הסכום שלהן?`, num(a + b), dg(a + b), `${n(a)} + ${n(b)} = ${n(a + b)}`, 'חברו את שתי הזוויות.',
        [{ did: 'מחברים ובודקים', why: `הסכום הוא ${dg(a + b)}, לא 180°. זו עוד הוכחה שהן לא צמודות.`, rows: [{ cells: [T(dg(a), 'part'), O('+'), T(dg(b), 'pct'), O('='), T(dg(a + b), 'key')], res: 4 }] }]);
      check = `${n(a)} + ${n(b)} = ${n(a + b)}, לא 180.`;
    } else {
      a = r.int(30, 55); b = r.int(35, 60); const g = 180 - a - b; if ((topic.avoid || []).includes(a) || (topic.avoid || []).includes(b)) return null;
      key = 'noside';
      vis = fig([0, 180, a, a + g], [arc(0, a, 'α', 'part'), arc(a + g, 180, 'β', 'pct'), arc(a, a + g, 'γ', 'whole', 0.4)], { tag: 0 });
      why = 'בין α ל־β נמצאת הזווית γ. אין להן שוק משותפת, ולכן הן לא צמודות.';
      p2 = P(`הזווית α היא ${mk('part', dg(a))} והזווית β היא ${mk('pct', dg(b))}. מה הסכום שלהן?`, num(a + b), dg(a + b), `${n(a)} + ${n(b)} = ${n(a + b)}`, 'חברו את שתי הזוויות.',
        [{ did: 'מחברים ובודקים', why: `הסכום הוא ${dg(a + b)}, לא 180°. חסרה הזווית γ כדי להשלים לישר.`, rows: [{ cells: [T(dg(a), 'part'), O('+'), T(dg(b), 'pct'), O('='), T(dg(a + b), 'key')], res: 4 }] }]);
      check = `${n(a)} + ${n(b)} = ${n(a + b)}, לא 180.`;
    }
    const { ans: ch, trapIdx } = choice(r, OPT, key, key === 'yes' ? 'noline' : 'yes');
    const parts = [
      P('האם α ו־β הן זוויות צמודות?', ch, ch.options[ch.correct], key === 'yes' ? 'צמודות' : 'לא צמודות', 'בדקו שני דברים: שוק משותפת, וישר אחד.',
        [{ did: 'בודקים שני תנאים', why, vis }],
        { text: key === 'yes' ? 'הישר נטוי או שהזוויות לא שוות, ולכן חושבים שהן לא צמודות. מה שקובע: שוק משותפת וישר אחד.' : 'הזוויות קרובות זו לזו, ולכן חושבים שהן צמודות. צריך גם שוק משותפת וגם ישר אחד.', wrong: trapIdx }),
      p2
    ];
    return { tpl: 'is-' + v, text: 'התבוננו בסרטוט.', visual: vis, idea: 'צמודות: קודקוד משותף, שוק משותפת, והשוקיים האחרות על ישר אחד', parts, check, raw: { v: key, a, b } };
  }

  // רשימה: הזווית הצמודה לכל זווית
  function b_list1(topic, r) {
    const x1 = angle(r, topic, 21, 78), x2 = angle(r, topic, 102, 168);
    const one = (X, hint, why) => P(`מה גודל הזווית הצמודה לזווית של ${mk('part', dg(X))}?`, num(180 - X), dg(180 - X), `180 − ${n(X)} = ${n(180 - X)}`, hint,
      [{ did: 'מחסרים מ־180°', why, rows: [flat(X, undefined, 180 - X)] }]);
    const parts = [
      one(x1, 'חסרו מ־180.', 'הזווית חדה, אז הצמודה לה קהה: גדולה מ־90°.'),
      one(x2, 'חסרו מ־180.', 'הזווית קהה, אז הצמודה לה חדה: קטנה מ־90°.'),
      one(90, 'מה נשאר מ־180 כשמורידים 90?', 'הזווית הצמודה לזווית ישרה היא גם זווית ישרה. זה המקרה היחיד שבו הצמודות שוות.')
    ];
    parts[0].trap = { text: `מחסרים מ־90° ומקבלים ${dg(90 - x1)}. צמודות משלימות ל־180°.`, wrong: 90 - x1 };
    return { tpl: 'list', text: 'לכל זווית כתבו את גודל הזווית הצמודה לה.', visual: null, idea: IDEA, parts,
      check: `${n(x1)} + ${n(180 - x1)} = 180, ${n(x2)} + ${n(180 - x2)} = 180, 90 + 90 = 180.`, raw: { x1, x2 } };
  }

  // =====================================================================
  //                          רמה 2 · יישום
  // =====================================================================
  // זווית עם חצי או עם ספרה אחרי הנקודה
  function b_dec2(topic, r) {
    const x1 = r.int(21, 158) + 0.5, x2 = r2(r.int(21, 158) + r.pick([0.2, 0.4, 0.6, 0.8]));
    if (Math.floor(x1) === Math.floor(x2)) return null;
    const one = (X) => P(`מה גודל הזווית הצמודה לזווית של ${mk('part', dg(X))}?`, num(180 - X), dg(r2(180 - X)), `180 − ${n(X)} = ${n(r2(180 - X))}`, `אפשר בשני צעדים: קודם 180 פחות ${Math.floor(X)}, ואז להוריד את השבר.`,
      [{ did: 'מחסרים מ־180° בשני צעדים', why: `180 − ${Math.floor(X)} = ${180 - Math.floor(X)}. מורידים עוד ${n(r2(X - Math.floor(X)))} ומקבלים ${n(r2(180 - X))}.`, rows: [flat(X, undefined, r2(180 - X))] }],
      { text: `מחסרים רק את השלמים ומקבלים ${dg(180 - Math.floor(X))}. צריך להוריד גם את החלק שאחרי הנקודה.`, wrong: 180 - Math.floor(X) });
    return { tpl: 'dec', text: 'גם לזווית שאינה מספר שלם יש זווית צמודה.', visual: null, idea: IDEA, parts: [one(x1), one(x2)],
      check: `${n(x1)} + ${n(r2(180 - x1))} = 180, ${n(x2)} + ${n(r2(180 - x2))} = 180.`, raw: { x1, x2 } };
  }

  // ישר, קרן ואנך: β צמודה, ו־α משלימה אותה לזווית ישרה
  function b_perp2(topic, r) {
    const X = angle(r, topic, 108, 162), b = 180 - X, a = 90 - b; if (a < 20 || b < 20) return null;
    const mirror = r() < 0.5;
    const F = (la, lb) => (mirror
      ? fig([0, 180, 90, 180 - X], [arc(180 - X, 180, dg(X), 'part', 0.5), arc(0, 180 - X, lb, 'pct'), arc(180 - X, 90, la, 'key', 0.22)], { tag: 0, sq: [{ a0: 0 }] })
      : fig([0, 180, 90, X], [arc(0, X, dg(X), 'part', 0.5), arc(X, 180, lb, 'pct'), arc(90, X, la, 'key', 0.22)], { tag: 0, sq: [{ a0: 90 }] }));
    const parts = [
      P('מה הגודל של β?', num(b), dg(b), `180 − ${n(X)} = ${n(b)}`, `β צמודה לזווית של ${n(X)}°.`,
        [{ did: 'β צמודה לזווית הנתונה', why: WHY180, rows: [flat(X, undefined, b)], vis: F('α', dg(b)) }]),
      P('מה הגודל של α?', num(a), dg(a), `90 − ${n(b)} = ${n(a)}`, 'α ו־β ביחד הן הזווית הישרה שמסומנת בריבוע.',
        [{ did: 'מחסרים את β מ־90°', why: 'הריבוע הקטן מסמן זווית ישרה, 90°. α ו־β ממלאות אותה יחד.', rows: [{ cells: [T('90°', 'whole'), O('−'), T(dg(b), 'pct'), O('='), T(dg(a), 'key')], res: 4 }], vis: F(dg(a), dg(b)) }],
        { text: `מחסרים את β מ־180° ומקבלים ${dg(X)}. α ו־β משלימות לזווית ישרה, 90°.`, wrong: X })
    ];
    return { tpl: 'perp', text: `בסרטוט ישר, קרן, ואנך לישר. הזווית הנתונה היא ${mk('part', dg(X))}.`, visual: F('α', 'β'), idea: IDEA, parts,
      check: `${n(a)} + ${n(b)} = 90, וגם ${n(X)} + ${n(b)} = 180.`, raw: { X } };
  }

  // שני ישרים נחתכים
  function b_cross2(topic, r) {
    const X = angle(r, topic, 28, 152), a = 180 - X, rot = r.pick([0, 0, 12, -10]);
    const F = (la, lb) => fig([0, 180, X, X + 180], [arc(0, X, dg(X), 'part'), arc(X, 180, la, 'key', 0.4), arc(180, 180 + X, lb, 'pct')], { rot });
    const parts = [
      P('מה הגודל של α?', num(a), dg(a), `180 − ${n(X)} = ${n(a)}`, `α צמודה לזווית של ${n(X)}°.`,
        [{ did: 'α צמודה לזווית הנתונה', why: WHY180, rows: [flat(X, undefined, a)], vis: F(dg(a), 'β') }]),
      P('מה הגודל של β?', num(X), dg(X), `180 − ${n(a)} = ${n(X)}`, 'β צמודה ל־α. חסרו את α מ־180.',
        [{ did: 'β צמודה ל־α', why: `קיבלנו שוב ${dg(X)}: β והזווית הנתונה הן זוויות קודקודיות, והן שוות.`, rows: [{ cells: [T('180°', 'whole'), O('−'), T(dg(a), 'key'), O('='), T(dg(X), 'pct')], res: 4 }], vis: F(dg(a), dg(X)) }],
        { text: `כותבים שוב ${dg(a)}, כמו α. β צמודה ל־α, אז מחסרים את α מ־180°.`, wrong: a })
    ];
    return { tpl: 'cross', text: `שני ישרים נחתכים. אחת הזוויות היא ${mk('part', dg(X))}.`, visual: F('α', 'β'), idea: IDEA, parts,
      check: `${n(X)} + ${n(a)} = 180, וגם ${n(a)} + ${n(X)} = 180.`, raw: { X } };
  }

  // =====================================================================
  //                       רמה 3 · הבנה ונימוק
  // =====================================================================
  // שלוש זוויות על ישר
  function b_three3(topic, r) {
    const a = r.int(28, 70), b = r.int(30, 80), g = 180 - a - b; if (g < 25 || [a, b].some(v => (topic.avoid || []).includes(v))) return null;
    const F = lg => fig([0, 180, a, a + b], [arc(0, a, dg(a), 'part'), arc(a, a + b, dg(b), 'pct', 0.4), arc(a + b, 180, lg, 'key')], { tag: 0 });
    const { ans: ch, trapIdx } = choice(r, [{ k: 'no', t: 'לא: אין להן שוק משותפת' }, { k: 'yes', t: 'כן: שתיהן על אותו ישר' }, { k: 'sum', t: 'כן: כל שתי זוויות על ישר הן צמודות' }], 'no', 'yes');
    const parts = [
      P('מה הסכום של שלוש הזוויות יחד?', num(180), '180°', 'זווית שטוחה: 180°', 'שלושתן ממלאות יחד צד אחד של הישר.',
        [{ did: 'שלוש הזוויות ממלאות זווית שטוחה', why: 'לא משנה לכמה זוויות מחלקים את הישר. ביחד הן תמיד 180°.', vis: F('γ') }]),
      P('מה הגודל של γ?', num(g), dg(g), `180 − ${n(a)} − ${n(b)} = ${n(g)}`, 'חסרו מ־180 את שתי הזוויות הנתונות.',
        [{ did: 'מחסרים מ־180° את שתי הזוויות', why: `אחרי שמורידים ${dg(a)} ו־${dg(b)}, מה שנשאר הוא γ.`, rows: [flat(a, b, g)], vis: F(dg(g)) }],
        { text: `מחסרים רק זווית אחת ומקבלים ${dg(180 - a)}. על הישר יש שלוש זוויות.`, wrong: 180 - a }),
      P(`האם הזווית של ${n(a)}° ו־γ הן זוויות צמודות?`, ch, ch.options[ch.correct], 'לא צמודות', 'יש להן שוק משותפת?',
        [{ did: 'בודקים שוק משותפת', why: `בין שתיהן נמצאת הזווית של ${dg(b)}. בלי שוק משותפת הן לא צמודות, גם אם הן על אותו ישר.` }],
        { text: 'שתי הזוויות על אותו ישר, ולכן חושבים שהן צמודות. חייבת להיות גם שוק משותפת.', wrong: trapIdx })
    ];
    return { tpl: 'three', text: `על ישר יש שלוש זוויות. שתיים מהן נתונות: ${mk('part', dg(a))} וגם ${mk('pct', dg(b))}.`, visual: F('γ'), idea: 'כל הזוויות שעל צד אחד של ישר הן ביחד 180°', parts,
      check: `${n(a)} + ${n(b)} + ${n(g)} = 180.`, raw: { a, b } };
  }

  // חדה, קהה או ישרה?
  function b_kind3(topic, r) {
    const v = r.pick(['acute', 'obtuse']);
    const X = v === 'acute' ? angle(r, topic, 21, 78) : angle(r, topic, 102, 168);
    const OPT = [{ k: 'obtuse', t: 'זווית קהה: גדולה מ־90°' }, { k: 'acute', t: 'זווית חדה: קטנה מ־90°' }, { k: 'right', t: 'זווית ישרה: בדיוק 90°' }];
    const key = v === 'acute' ? 'obtuse' : 'acute';
    const { ans: ch, trapIdx } = choice(r, OPT, key, v);
    const parts = [
      P(`הזווית הצמודה לזווית ${v === 'acute' ? 'חדה' : 'קהה'} היא תמיד:`, ch, ch.options[ch.correct], v === 'acute' ? 'חדה ← הצמודה קהה' : 'קהה ← הצמודה חדה', 'ביחד הן 180°. אם אחת קטנה מ־90, מה קורה לשנייה?',
        [{ did: 'חושבים על הסכום 180°', why: v === 'acute' ? 'זווית חדה קטנה מ־90°. כדי להגיע יחד ל־180°, הצמודה חייבת להיות גדולה מ־90°.' : 'זווית קהה גדולה מ־90°. כדי להגיע יחד ל־180° בדיוק, הצמודה חייבת להיות קטנה מ־90°.' }],
        { text: 'חושבים שזוויות צמודות הן מאותו סוג. רק שתי זוויות ישרות צמודות הן מאותו סוג.', wrong: trapIdx }),
      P(`בדקו בדוגמה: מה גודל הזווית הצמודה לזווית של ${mk('part', dg(X))}?`, num(180 - X), dg(180 - X), `180 − ${n(X)} = ${n(180 - X)}`, 'חסרו מ־180.',
        [{ did: 'מחסרים מ־180°', why: `${dg(180 - X)} היא זווית ${v === 'acute' ? 'קהה' : 'חדה'}, כמו שאמרנו.`, rows: [flat(X, undefined, 180 - X)], vis: lineFig(X, 'right', dg(180 - X), 0) }])
    ];
    return { tpl: 'kind-' + v, text: 'שאלת חשיבה על זוויות צמודות.', visual: null, idea: IDEA, parts, check: `${n(X)} + ${n(180 - X)} = 180.`, raw: { v, X } };
  }

  // טענה ונימוק: צודק או לא?
  function b_claim3(topic, r) {
    const who = r.pick(topic.ctx.who), X = angle(r, topic, 24, 66), said = 90 - X, a = 180 - X;
    const { ans: ch, trapIdx } = choice(r, [
      { k: 'no', t: `${who.no}: זוויות צמודות משלימות ל־180°` },
      { k: 'yes', t: `${who.yes}: זוויות צמודות משלימות ל־90°` },
      { k: 'eq', t: `${who.no}: זוויות צמודות תמיד שוות` }], 'no', 'yes');
    const parts = [
      P(`${who.name} ${who.right}?`, ch, ch.options[ch.correct], 'צמודות: ביחד 180°', 'על מה יושבות שתי זוויות צמודות?',
        [{ did: 'בודקים לאיזה סכום משלימים', why: `צמודות יושבות על ישר, והישר הוא 180°. ${who.name} ${who.mix} עם זווית ישרה, 90°.`, vis: lineFig(X, 'right', 'α', 0) }],
        { text: 'מתבלבלים בין זווית ישרה (90°) לזווית שטוחה (180°).', wrong: trapIdx }),
      P('מה הגודל הנכון של הזווית הצמודה?', num(a), dg(a), `180 − ${n(X)} = ${n(a)}`, 'חסרו מ־180.',
        [{ did: 'מחסרים מ־180°', why: WHY180, rows: [flat(X, undefined, a)], vis: lineFig(X, 'right', dg(a), 0) }],
        { text: `התשובה של ${who.name}, ${dg(said)}, היא חיסור מ־90°.`, wrong: said })
    ];
    return { tpl: 'claim', text: `${who.name} ${who.said}: הזווית הצמודה לזווית של ${mk('part', dg(X))} היא ${mk('trap', dg(said))}.`, visual: lineFig(X, 'right', 'α', 0), idea: IDEA, parts,
      check: `${n(X)} + ${n(a)} = 180.`, raw: { X } };
  }

  // =====================================================================
  //                          רמה 4 · אתגר
  // =====================================================================
  // α גדולה מ־β ב־D
  function b_diff4(topic, r) {
    const b = angle(r, topic, 25, 82), Dd = 180 - 2 * b, a = b + Dd; if (Dd < 16) return null;
    const parts = [
      P(`מורידים מ־α את ${n(Dd)}° העודפות. כמה מעלות נשארות לשתי הזוויות יחד?`, num(180 - Dd), dg(180 - Dd), `180 − ${n(Dd)} = ${n(180 - Dd)}`, 'ביחד יש 180. הורידו את העודף.',
        [{ did: 'מורידים את העודף מ־180°', why: 'אחרי שמורידים את העודף, נשארות שתי זוויות שוות ל־β.', rows: [{ cells: [T('180°', 'whole'), O('−'), T(dg(Dd), 'part'), O('='), T(dg(180 - Dd), 'pct')], res: 4 }] }]),
      P('מה הגודל של β?', num(b), dg(b), `${n(180 - Dd)} : 2 = ${n(b)}`, 'מה שנשאר מתחלק לשתי זוויות שוות.',
        [{ did: 'מחלקים ל־2', why: 'שתי זוויות שוות, אז כל אחת היא חצי.', rows: [{ cells: [{ fr: [[T(dg(180 - Dd), 'pct')], [T(2)]] }, O('='), T(dg(b), 'key')], res: 2 }] }],
        { text: `מחלקים את 180° ל־2 ומקבלים 90°. הזוויות לא שוות: קודם מורידים את העודף.`, wrong: 90 }),
      P('מה הגודל של α?', num(a), dg(a), `${n(b)} + ${n(Dd)} = ${n(a)}`, 'α היא β ועוד העודף.',
        [{ did: 'מוסיפים את העודף', why: `בדיקה: ${n(a)} + ${n(b)} = 180.`, rows: [{ cells: [T(dg(b), 'key'), O('+'), T(dg(Dd), 'part'), O('='), T(dg(a), 'key')], res: 4 }], vis: fig([0, 180, b], [arc(0, b, dg(b), 'pct'), arc(b, 180, dg(a), 'key', 0.4)], { tag: 0 }) }])
    ];
    return { tpl: 'diff', text: `α ו־β הן זוויות צמודות. α גדולה מ־β ב־${mk('part', dg(Dd))}.`, visual: fig([0, 180, b], [arc(0, b, 'β', 'pct'), arc(b, 180, 'α', 'key', 0.4)], { tag: 0 }), idea: IDEA, parts,
      check: `${n(a)} + ${n(b)} = 180, וגם ${n(a)} − ${n(b)} = ${n(Dd)}.`, raw: { D: Dd } };
  }

  // α גדולה פי m מ־β
  function b_times4(topic, r) {
    const m = r.pick([2, 3, 4, 5, 8]), b = 180 / (m + 1), a = m * b;
    const parts = [
      P('אם β היא חלק אחד, כמה חלקים שווים יש בשתי הזוויות יחד?', { kind: 'num', value: m + 1 }, `${m + 1} חלקים`, `${m} + 1 = ${m + 1}`, `α היא ${m} חלקים כאלה, ו־β חלק אחד.`,
        [{ did: 'סופרים חלקים שווים', why: `α גדולה פי ${m}, כלומר ${m} חלקים. β היא חלק אחד.`, rows: [{ cells: [T(m, 'part'), O('+'), T(1, 'pct'), O('='), T(m + 1, 'key')], res: 4 }] }]),
      P('מה הגודל של β?', num(b), dg(b), `180 : ${m + 1} = ${n(b)}`, 'כל החלקים ביחד הם 180.',
        [{ did: 'מחלקים את 180° במספר החלקים', why: 'הזוויות צמודות, אז כל החלקים ביחד הם 180°.', rows: [{ cells: [{ fr: [[T('180°', 'whole')], [T(m + 1, 'key')]] }, O('='), T(dg(b), 'key')], res: 2 }] }],
        { text: `מחלקים ב־${m} ומקבלים ${dg(r2(180 / m))}. שוכחים לספור גם את החלק של β.`, wrong: r2(180 / m) }),
      P('מה הגודל של α?', num(a), dg(a), `${m} · ${n(b)} = ${n(a)}`, `α גדולה פי ${m} מ־β.`,
        [{ did: `כופלים את β ב־${m}`, why: `בדיקה: ${n(a)} + ${n(b)} = 180.`, rows: [{ cells: [T(m, 'part'), O('·'), T(dg(b), 'key'), O('='), T(dg(a), 'key')], res: 4 }], vis: fig([0, 180, b], [arc(0, b, dg(b), 'pct'), arc(b, 180, dg(a), 'key', 0.4)], { tag: 0 }) }])
    ];
    return { tpl: 'times', text: `α ו־β הן זוויות צמודות. α גדולה פי ${mk('part', m)} מ־β.`, visual: fig([0, 180, 50], [arc(0, 50, 'β', 'pct'), arc(50, 180, 'α', 'key', 0.4)], { tag: 0, caption: 'הסרטוט להמחשה בלבד' }), idea: IDEA, parts,
      check: `${n(a)} + ${n(b)} = 180, וגם ${n(a)} : ${n(b)} = ${m}.`, raw: { m } };
  }

  const BUILD = { supp1: b_supp1, is1: b_is1, list1: b_list1, dec2: b_dec2, perp2: b_perp2, cross2: b_cross2, three3: b_three3, kind3: b_kind3, claim3: b_claim3, diff4: b_diff4, times4: b_times4 };

  function gen(topic, level, seed, typeHint, used) {
    const r = S.rng(seed);
    const L = topic.levels[String(level)];
    const type = typeHint || r.pick(L.types);
    const fn = BUILD[type]; if (!fn) throw new Error('סוג שאלה לא מוכר: ' + type);
    for (let attempt = 0; attempt < 400; attempt++) {
      const q = fn(topic, r, used);
      if (!q) continue;
      if (used && used.has(q.tpl) && attempt < 40) continue;      // גיוון: לא אותו סרטוט פעמיים באותו דף
      q.kind = 'adj'; q.type = type; q.level = level; q.seed = seed; q.skill = (topic.skills || {})[type] || type;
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
  //   verify: חישוב שני ובלתי תלוי מהמספרים הגולמיים
  // =====================================================================
  const EXP = {
    supp1: d => [{ num: 180 }, { num: 180 - d.X }],
    is1: d => [{ key: d.v }, { num: d.v === 'yes' ? 180 - d.a : d.a + d.b }],
    list1: d => [{ num: 180 - d.x1 }, { num: 180 - d.x2 }, { num: 90 }],
    dec2: d => [{ num: 180 - d.x1 }, { num: 180 - d.x2 }],
    perp2: d => [{ num: 180 - d.X }, { num: 90 - (180 - d.X) }],
    cross2: d => [{ num: 180 - d.X }, { num: d.X }],
    three3: d => [{ num: 180 }, { num: 180 - d.a - d.b }, { key: 'no' }],
    kind3: d => [{ key: d.v === 'acute' ? 'obtuse' : 'acute' }, { num: 180 - d.X }],
    claim3: d => [{ key: 'no' }, { num: 180 - d.X }],
    diff4: d => [{ num: 180 - d.D }, { num: (180 - d.D) / 2 }, { num: (180 - d.D) / 2 + d.D }],
    times4: d => [{ num: d.m + 1 }, { num: 180 / (d.m + 1) }, { num: 180 / (d.m + 1) * d.m }]
  };
  function verify(q) {
    if (!q || !q.parts || !q.parts.length || q.parts.length > 4 || !q.raw || !EXP[q.type]) return false;
    const ex = EXP[q.type](q.raw); if (!ex || ex.length !== q.parts.length) return false;
    const close = (a, b) => typeof a === 'number' && typeof b === 'number' && isFinite(a) && Math.abs(a - b) < 1e-6;
    if (/undefined|NaN|\{\w+\}/.test(JSON.stringify(q))) return false;
    // כל סרטוט: זוויות הקשתות חיוביות וקטנות מ־360
    const figs = []; if (q.visual) figs.push(q.visual); q.parts.forEach(p => p.steps.forEach(s => s.vis && figs.push(s.vis)));
    for (const f of figs) if (f.kind === 'ang' && !f.arcs.every(a => a.a1 - a.a0 >= 15 && a.a1 - a.a0 < 360)) return false;
    for (let i = 0; i < ex.length; i++) {
      const p = q.parts[i], e = ex[i], A = p.answer;
      if (!A || !p.steps || !p.steps.length || p.steps.length > 3) return false;
      if (e.num !== undefined) {
        if (A.kind !== 'num' || !close(A.value, e.num) || A.value <= 0 || A.value > 180) return false;
        if (p.trap && (typeof p.trap.wrong !== 'number' || close(p.trap.wrong, A.value) || !(p.trap.wrong > 0))) return false;
      } else if (e.key) {
        if (A.kind !== 'choice' || !A.keys || A.keys[A.correct] !== e.key) return false;
        if (new Set(A.options).size !== A.options.length) return false;
        if (p.trap && (p.trap.wrong === A.correct || p.trap.wrong < 0 || p.trap.wrong >= A.options.length)) return false;
      } else return false;
    }
    return true;
  }

  const ENGINE = { generic: true, gen, set, verify, plain: t => t.replace(/⟦\w+\|([^⟧]*)⟧/g, '$1') };
  S.ENGINES.adj = ENGINE;
  if (typeof module !== 'undefined' && module.exports) module.exports = ENGINE;
})(typeof window !== 'undefined' ? window : globalThis);
