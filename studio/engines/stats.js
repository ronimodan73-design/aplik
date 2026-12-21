/* RONI AI STUDIO · מנוע "ממוצע, חציון ושכיח" (stats) — ערכה: רוני מודן · שחקים
   מנוע כללי לפי ENGINE-CONTRACT.md: gen / set / verify.
   רמה 1 = שרשרת צעדים קטנים (סגנון בר אילן), ואז יישום, הבנה ונימוק, אתגר.
   כל תשובה מחושבת שוב ב־verify מהנתונים הגולמיים, בפונקציות נפרדות. בלי AI ובלי רשת. */
(function (root) {
  'use strict';
  const S = root.STUDIO || (typeof require !== 'undefined' ? require('../core.js') : null);
  const n = v => S.n(v);
  const r2 = v => Math.round(v * 100) / 100;
  const nice2 = v => Math.abs(v * 100 - Math.round(v * 100)) < 1e-9;
  const nice1 = v => Math.abs(v * 10 - Math.round(v * 10)) < 1e-9;

  // ---------- אסימונים ללוח ----------
  const T = (t, r, cut) => { const o = { t: String(t) }; if (r) o.r = r; if (cut) o.cut = true; return o; };
  const O = t => ({ t });
  const FR = (num, den, cut) => (cut ? { fr: [num, den], cut: true } : { fr: [num, den] });
  const mk = (role, v) => `⟦${role}|${v}⟧`;
  const fill = (tpl, v) => tpl.replace(/\{(\w+)\}/g, (m, k) => (v[k] !== undefined ? v[k] : m));
  const listTxt = vals => vals.map(v => mk('whole', n(v))).join(', ');
  const sumTok = vals => T(vals.map(n).join(' + '), 'whole');

  // ---------- חישובים בסיסיים (לבנייה) ----------
  const sum = a => a.reduce((s, v) => s + v, 0);
  const mean = a => sum(a) / a.length;
  const sorted = a => a.slice().sort((x, y) => x - y);
  const median = a => { const s = sorted(a), k = s.length; return k % 2 ? s[(k - 1) / 2] : (s[k / 2 - 1] + s[k / 2]) / 2; };
  const counts = a => { const m = new Map(); a.forEach(v => m.set(v, (m.get(v) || 0) + 1)); return m; };
  const mode = a => { const c = counts(a); let best = null, bf = 0, tie = false; c.forEach((f, v) => { if (f > bf) { bf = f; best = v; tie = false; } else if (f === bf) tie = true; }); return tie || bf < 2 ? null : best; };
  const expand = (vals, freqs) => { const o = []; vals.forEach((v, i) => { for (let j = 0; j < freqs[i]; j++) o.push(v); }); return o; };
  const range = (lo, hi, st) => { const o = []; for (let v = lo; v <= hi + 1e-9; v += st) o.push(r2(v)); return o; };

  // יחידה בתשובה
  function uTxt(v, c) {
    const u = c.unit || '';
    if (c.pre) return `${c.pre} ${n(v)}`;
    if (v === 1 && ONE[u]) return ONE[u];
    if (u === '%') return `${n(v)}%`;
    if (u === '₪') return `${S.money(v)} ₪`;
    return u ? `${n(v)} ${u}` : n(v);
  }
  const ONE = { 'שערים': 'שער אחד', 'שעות': 'שעה אחת', 'אימונים': 'אימון אחד', 'נקודות': 'נקודה אחת', 'כדורים': 'כדור אחד', 'חוגים': 'חוג אחד', 'פעמים': 'פעם אחת',
    'חיות': 'חיה אחת', 'ספרים': 'ספר אחד', 'משולשים': 'משולש אחד', 'בקבוקים': 'בקבוק אחד', 'דקות': 'דקה אחת', 'קפיצות': 'קפיצה אחת' };
  const numA = (v, c) => { const a = { kind: 'num', value: r2(v) }; if (c && c.unit && !c.pre) a.unit = c.unit; return a; };
  const cnt = v => ({ kind: 'num', value: v });
  const cy = v => (v === 1 ? 'y' : n(v) + 'y');   // מקדם של y: 1y נכתב y

  // אפשרויות בחירה עם מפתח, מעורבבות. key נשמר כדי ש־verify יבדוק לפי המשמעות
  function choice(r, opts, correctKey, trapKey) {
    const sh = r.shuffle(opts);
    const ans = { kind: 'choice', options: sh.map(o => o.t), correct: sh.findIndex(o => o.k === correctKey) };
    ans.keys = sh.map(o => o.k);
    const trapIdx = trapKey ? sh.findIndex(o => o.k === trapKey) : -1;
    return { ans, trapIdx };
  }

  function P(ask, answer, answerText, oneLine, hint, steps, trap) {
    return { ask, answer, answerText, oneLine, hint, steps, trap: trap || null };
  }

  // בחירת הקשר שלא יצא עדיין (לגיוון)
  function pickCtx(r, pool, used) {
    const fresh = used ? pool.filter(c => !used.has(c.id)) : pool;
    return r.pick(fresh.length ? fresh : pool);
  }
  const strip = (values, extra) => Object.assign({ kind: 'strip', values: values.slice() }, extra || {});
  const allRole = (k, role) => { const o = {}; for (let i = 0; i < k; i++) o[i] = role; return o; };

  // רשימה עם ערכים שונים זה מזה (או לא) בתחום
  function randList(r, c, k, distinct) {
    const pool = range(c.lo, c.hi, c.st || 1);
    if (distinct) { if (pool.length < k) return null; return r.shuffle(pool).slice(0, k); }
    const o = []; for (let i = 0; i < k; i++) o.push(r.pick(pool)); return o;
  }

  const IDEA = {
    mean: 'ממוצע = סכום הנתונים : מספר הנתונים',
    median: 'חציון = הנתון האמצעי אחרי שמסדרים מהקטן לגדול',
    mode: 'שכיח = הנתון שמופיע הכי הרבה פעמים',
    all: 'ממוצע = סכום : כמות · חציון = האמצע · שכיח = הכי הרבה פעמים'
  };

  // =====================================================================
  //                          רמה 1 · צעד קטן
  // =====================================================================
  function b_mean1(topic, r, used) {
    const c = pickCtx(r, topic.ctx.list, used);
    const k = r.int(5, 7);
    const vals = randList(r, c, k, false); if (!vals) return null;
    // מתקנים נתון אחרון כך שהממוצע יוצא שלם
    const st = c.st || 1, rem = sum(vals) % (k * st);
    vals[k - 1] -= rem; if (vals[k - 1] < c.lo) vals[k - 1] += k * st;
    if (vals[k - 1] > c.hi || vals[k - 1] < c.lo) return null;
    const s = sum(vals), M = s / k;
    if (!Number.isInteger(M)) return null;
    const above = vals.filter(v => v > M).length;
    if (above === 0 || above === k) return null;
    const wrongDiv = r2(s / (k - 1));
    const hiIdx = vals.map((v, i) => (v > M ? i : -1)).filter(i => i >= 0);
    const parts = [
      P('כמה נתונים יש ברשימה?', cnt(k), `${k} נתונים`, `סופרים: ${k} נתונים`, 'ספרו את המספרים ברשימה, אחד אחד.',
        [{ did: 'סופרים את הנתונים', why: 'כל מספר ברשימה הוא נתון אחד.', vis: strip(vals, { roles: allRole(k, 'pct'), caption: `${k} נתונים` }) }]),
      P('מה הסכום של כל הנתונים?', numA(s, c.unit === '%' ? null : c), c.unit === '%' ? n(s) : uTxt(s, c), `${vals.map(n).join(' + ')} = ${n(s)}`, 'חברו את כל המספרים. אפשר לחבר שניים־שניים.',
        [{ did: 'מחברים את כל הנתונים', why: 'הממוצע מחלק את הסכום שווה בשווה. לכן קודם צריך את הסכום.', rows: [{ cells: [sumTok(vals), O('='), T(n(s), 'part')], res: 2 }] }],
        { text: `שוכחים נתון אחד ומקבלים ${n(s - vals[0])}. סמנו כל נתון שחיברתם.`, wrong: r2(s - vals[0]) }),
      P('חלקו את הסכום במספר הנתונים. מה הממוצע?', numA(M, c), uTxt(M, c), `${n(s)} : ${k} = ${n(M)}`, 'סכום חלקי כמות. בכמה מחלקים?',
        [{ did: 'סכום : מספר הנתונים', why: 'מחלקים את הסכום שווה בשווה בין כל הנתונים. כל אחד מקבל חלק שווה.', rows: [{ cells: [FR([T(n(s), 'part')], [T(k, 'pct')]), O('='), T(n(M), 'key')], res: 2 }] }],
        { text: `מחלקים ב־${k - 1} במקום ב־${k} ומקבלים ${n(wrongDiv)}. מחלקים במספר כל הנתונים.`, wrong: wrongDiv }),
      P('כמה נתונים גדולים מהממוצע?', cnt(above), `${above} נתונים`, `גדולים מ־${n(M)}: ${above}`, 'השוו כל נתון לממוצע שמצאתם.',
        [{ did: 'משווים כל נתון לממוצע', why: 'הממוצע הוא נקודת איזון: חלק מהנתונים מעליו וחלק מתחתיו.', vis: strip(vals, { hl: hiIdx, caption: `ממוצע ${n(M)}` }) }])
    ];
    return { tpl: c.id, text: `${c.intro} ${listTxt(vals)}.`, visual: strip(vals, { roles: allRole(k, 'whole') }), idea: IDEA.mean, parts,
      check: `הממוצע ${n(M)} נמצא בין הנתון הקטן ${n(Math.min(...vals))} לגדול ${n(Math.max(...vals))}.`, data: { vals } };
  }

  function b_median1(topic, r, used) {
    const c = pickCtx(r, topic.ctx.list, used);
    const k = r.pick([5, 7]);
    const vals = randList(r, c, k, true); if (!vals) return null;
    const s = sorted(vals), mid = (k - 1) / 2, Md = s[mid];
    if (vals[mid] === Md) return null;                     // המוקש חייב להיראות
    const posTxt = (k + 1) / 2;
    const parts = [
      P('כמה נתונים יש ברשימה?', cnt(k), `${k} נתונים`, `סופרים: ${k} נתונים`, 'ספרו את המספרים.',
        [{ did: 'סופרים את הנתונים', why: `${k} הוא מספר אי־זוגי, ולכן יש נתון אחד בדיוק באמצע.`, vis: strip(vals, { roles: allRole(k, 'pct') }) }]),
      P('אחרי שמסדרים את הנתונים, באיזה מקום יהיה הנתון האמצעי?', cnt(posTxt), `במקום ה־${posTxt}`, `(${k} + 1) : 2 = ${posTxt}`, `כמה נתונים צריכים להיות לפני האמצע, וכמה אחריו?`,
        [{ did: `${mid} נתונים לפני, ${mid} נתונים אחרי`, why: `לאמצע יש אותו מספר נתונים מכל צד. לכן הוא במקום ה־${posTxt}.`, rows: [{ cells: [FR([T(k, 'pct'), O('+'), T(1)], [T(2)]), O('='), T(posTxt, 'key')], res: 2 }] }]),
      P('סדרו את הנתונים מהקטן לגדול. איזה נתון נמצא באמצע?', numA(Md, c), uTxt(Md, c), `${s.map(n).join(', ')} ← ${n(Md)}`, 'קודם מסדרים, רק אחר כך מחפשים את האמצע.',
        [{ did: 'מסדרים מהקטן לגדול', why: 'החציון הוא האמצע של הנתונים לפי הגודל, לא לפי הסדר שבו נכתבו.', vis: strip(s, { roles: allRole(k, 'whole') }) },
         { did: `האמצע: הנתון במקום ה־${posTxt}`, why: 'זה החציון.', vis: strip(s, { hl: [mid], caption: `חציון ${n(Md)}` }) }],
        { text: `לוקחים את האמצע בלי לסדר ומקבלים ${n(vals[mid])}. קודם מסדרים!`, wrong: vals[mid] }),
      P('כמה נתונים גדולים מהחציון?', cnt(mid), `${mid} נתונים`, `${k} − 1 = ${k - 1}, ${k - 1} : 2 = ${mid}`, 'הסתכלו על הרשימה המסודרת.',
        [{ did: 'סופרים את הנתונים שאחרי החציון', why: 'החציון מחלק את הנתונים לשני חצאים שווים.', vis: strip(s, { hl: s.map((v, i) => i).filter(i => i > mid), roles: { [mid]: 'key' } }) }])
    ];
    return { tpl: c.id, text: `${c.intro} ${listTxt(vals)}.`, visual: strip(vals, { roles: allRole(k, 'whole') }), idea: IDEA.median, parts,
      check: `יש ${mid} נתונים קטנים מ־${n(Md)} ו־${mid} נתונים גדולים ממנו.`, data: { vals } };
  }

  function b_median2(topic, r, used) {
    const c = pickCtx(r, topic.ctx.list, used);
    const k = r.pick([6, 8]);
    const vals = randList(r, c, k, true); if (!vals) return null;
    const s = sorted(vals), a = s[k / 2 - 1], b = s[k / 2], Md = (a + b) / 2;
    if (!nice2(Md)) return null;
    const parts = [
      P('כמה נתונים יש ברשימה?', cnt(k), `${k} נתונים`, `סופרים: ${k} נתונים`, 'ספרו את המספרים.',
        [{ did: 'סופרים את הנתונים', why: `${k} הוא מספר זוגי: אין נתון אחד באמצע, יש שניים.`, vis: strip(vals, { roles: allRole(k, 'pct') }) }]),
      P('סדרו מהקטן לגדול. אילו שני נתונים נמצאים באמצע?', { kind: 'nums', fields: [{ label: 'הקטן מהשניים', value: a }, { label: 'הגדול מהשניים', value: b }] },
        `${n(a)} ו־${n(b)}`, `${s.map(n).join(', ')} ← ${n(a)}, ${n(b)}`, `לפני שני האמצעיים יש ${k / 2 - 1} נתונים, ואחריהם עוד ${k / 2 - 1}.`,
        [{ did: 'מסדרים מהקטן לגדול', why: 'החציון נקבע לפי הגודל, ולכן קודם מסדרים.', vis: strip(s, { roles: allRole(k, 'whole') }) },
         { did: `שני האמצעיים: במקום ${k / 2} ובמקום ${k / 2 + 1}`, why: `${k / 2 - 1} נתונים מכל צד שלהם.`, vis: strip(s, { hl: [k / 2 - 1, k / 2] }) }]),
      P('מה הממוצע של שני הנתונים האמצעיים? זה החציון.', numA(Md, c), uTxt(Md, c), `(${n(a)} + ${n(b)}) : 2 = ${n(Md)}`, 'חברו את שני האמצעיים וחלקו ב־2.',
        [{ did: 'ממוצע של שני האמצעיים', why: 'החציון נמצא בדיוק באמצע הדרך בין שני הנתונים האמצעיים.', rows: [{ cells: [FR([T(n(a), 'whole'), O('+'), T(n(b), 'whole')], [T(2, 'pct')]), O('='), T(n(Md), 'key')], res: 2 }] }],
        { text: `בוחרים רק אחד מהאמצעיים, ${n(a)}. כשמספר הנתונים זוגי, החציון הוא הממוצע של שניהם.`, wrong: a })
    ];
    return { tpl: c.id, text: `${c.intro} ${listTxt(vals)}.`, visual: strip(vals, { roles: allRole(k, 'whole') }), idea: IDEA.median, parts,
      check: `החציון ${n(Md)} נמצא בין ${n(a)} ל־${n(b)}. חצי מהנתונים קטנים ממנו וחצי גדולים.`, data: { vals } };
  }

  function b_mode1(topic, r, used) {
    const c = pickCtx(r, topic.ctx.small, used);
    const pool = range(c.lo, c.hi, 1);
    const k = r.int(8, 10);
    const sh = r.shuffle(pool);
    const m = sh[0], x = sh[1];
    if (m === 3) return null;                          // השכיח לא יכול להיות שווה לשכיחות שלו (המוקש)
    let vals = [m, m, m, x, x];
    const rest = sh.slice(2);
    if (!rest.length) return null;
    while (vals.length < k) { const v = r.pick(rest); if (vals.filter(u => u === v).length < 2) vals.push(v); else if (rest.every(u => vals.filter(w => w === u).length >= 2)) return null; }
    vals = r.shuffle(vals);
    if (mode(vals) !== m) return null;
    const xi = vals.map((v, i) => (v === x ? i : -1)).filter(i => i >= 0);
    const mi = vals.map((v, i) => (v === m ? i : -1)).filter(i => i >= 0);
    const { ans: ch, trapIdx } = choice(r, [
      { k: 'value', t: `השכיח הוא ${n(m)}: הנתון עצמו` },
      { k: 'count', t: 'השכיח הוא 3: מספר הפעמים' },
      { k: 'none', t: 'אין שכיח: כל הנתונים שונים' }], 'value', 'count');
    const parts = [
      P(`כמה פעמים מופיע הנתון ${n(x)} ברשימה?`, cnt(2), '2 פעמים', `${n(x)} מופיע 2 פעמים`, `חפשו את ${n(x)} וסמנו כל פעם שהוא מופיע.`,
        [{ did: `מסמנים כל ${n(x)}`, why: 'סופרים כמה פעמים חוזר נתון. כך נמצא את השכיח.', vis: strip(vals, { hl: xi }) }]),
      P('איזה נתון מופיע הכי הרבה פעמים? הוא השכיח.', numA(m, c), uTxt(m, c), `${n(m)} מופיע 3 פעמים ← השכיח ${n(m)}`, 'בדקו כל נתון: כמה פעמים הוא מופיע?',
        [{ did: `${n(m)} מופיע 3 פעמים`, why: 'אף נתון אחר לא מופיע 3 פעמים.', vis: strip(vals, { hl: mi }) }],
        { text: `3 הוא מספר הפעמים, לא הנתון. השכיח הוא הנתון שחוזר: ${n(m)}.`, wrong: 3 }),
      P('נבו כתב: השכיח הוא 3. מה נכון?', ch, ch.options[ch.correct], `השכיח = ${n(m)}`, 'השכיח הוא נתון מהרשימה.',
        [{ did: 'מבדילים בין הנתון לבין מספר הפעמים', why: `3 הוא מספר הפעמים. השכיח הוא הנתון שחוזר: ${n(m)}.` }],
        { text: 'מבלבלים בין השכיח לבין מספר הפעמים שהוא מופיע.', wrong: trapIdx })
    ];
    return { tpl: c.id, text: `${c.intro} ${listTxt(vals)}.`, visual: strip(vals, { roles: allRole(vals.length, 'whole') }), idea: IDEA.mode, parts,
      check: `השכיח ${n(m)} הוא אחד מהנתונים ברשימה.`, data: { vals, x } };
  }

  // =====================================================================
  //                          רמה 2 · יישום
  // =====================================================================
  function b_list3(topic, r, used) {
    const c = pickCtx(r, topic.ctx.list, used);
    const k = r.pick([6, 7, 8]);
    const base = randList(r, c, k - 1, true); if (!base) return null;
    const vals = r.shuffle(base.concat([r.pick(base)]));
    const s = sum(vals), M = s / k, Md = median(vals), Mo = mode(vals);
    if (Mo === null || !nice1(M)) return null;
    if (Md === Mo) return null;
    const ss = sorted(vals);
    const mids = k % 2 ? [(k - 1) / 2] : [k / 2 - 1, k / 2];
    const um = k % 2 ? vals[mids[0]] : (vals[mids[0]] + vals[mids[1]]) / 2;   // האמצע בלי לסדר
    const parts = [
      P('מה הממוצע?', numA(M, c), uTxt(M, c), `${n(s)} : ${k} = ${n(M)}`, 'חברו את כל הנתונים וחלקו במספר הנתונים.',
        [{ did: 'מחברים את כל הנתונים', why: 'הממוצע מתחיל מהסכום.', rows: [{ cells: [sumTok(vals), O('='), T(n(s), 'part')], res: 2 }] },
         { did: `מחלקים ב־${k}`, why: `יש ${k} נתונים, וכל אחד מקבל חלק שווה מהסכום.`, rows: [{ cells: [FR([T(n(s), 'part')], [T(k, 'pct')]), O('='), T(n(M), 'key')], res: 2 }] }],
        { text: `סופרים את ${n(Mo)} פעם אחת בלבד ומחלקים ב־${k - 1}. כל נתון נספר, גם אם הוא חוזר: מחלקים ב־${k}.`, wrong: r2(s / (k - 1)) }),
      P('מה החציון?', numA(Md, c), uTxt(Md, c), `${ss.map(n).join(', ')} ← ${n(Md)}`, 'סדרו מהקטן לגדול ומצאו את האמצע.',
        [{ did: 'מסדרים ומוצאים את האמצע', why: k % 2 ? 'מספר אי־זוגי של נתונים: יש נתון אחד באמצע.' : 'מספר זוגי של נתונים: החציון הוא ממוצע שני האמצעיים.', vis: strip(ss, { hl: mids, caption: `חציון ${n(Md)}` }) }],
        um !== Md && nice2(um) ? { text: `לוקחים את האמצע בלי לסדר ומקבלים ${n(um)}. קודם מסדרים מהקטן לגדול.`, wrong: r2(um) } : null),
      P('מה השכיח?', numA(Mo, c), uTxt(Mo, c), `${n(Mo)} מופיע פעמיים`, 'איזה נתון חוזר?',
        [{ did: `${n(Mo)} מופיע פעמיים`, why: 'כל שאר הנתונים מופיעים פעם אחת בלבד.', vis: strip(vals, { hl: vals.map((v, i) => (v === Mo ? i : -1)).filter(i => i >= 0) }) }],
        Mo !== 2 ? { text: `2 הוא מספר הפעמים, לא הנתון. השכיח הוא ${n(Mo)}.`, wrong: 2 } : null)
    ];
    if (parts[1].trap && parts[1].trap.wrong === Md) parts[1].trap = null;
    return { tpl: c.id, text: `${c.intro} ${listTxt(vals)}.`, visual: strip(vals, { roles: allRole(k, 'whole') }), idea: IDEA.all, parts,
      check: 'שלושת המדדים נמצאים בין הנתון הקטן ביותר לגדול ביותר.', data: { vals } };
  }

  // טבלת שכיחויות: ערכים עוקבים ושכיחויות
  function freqData(r, c, kMin, kMax, nMin, nMax) {
    const pool = range(c.lo, c.hi, c.st || 1);
    const k = r.int(kMin, kMax); if (pool.length < k) return null;
    const start = r.int(0, pool.length - k), vals = pool.slice(start, start + k);
    const freqs = vals.map(() => r.int(1, 8));
    const N = sum(freqs); if (N < nMin || N > nMax) return null;
    return { vals, freqs, N };
  }

  function b_freqTable(topic, r, used) {
    const c = pickCtx(r, topic.ctx.freq, used);
    const d = freqData(r, c, 4, 5, 12, 30); if (!d) return null;
    const { vals, freqs, N } = d;
    const all = expand(vals, freqs), s = sum(all), M = s / N, Md = median(all);
    if (!nice2(M) || !nice2(Md)) return null;
    const wrongM = r2(s / vals.length);
    const midCol = vals.length % 2 ? vals[(vals.length - 1) / 2] : (vals[vals.length / 2 - 1] + vals[vals.length / 2]) / 2;
    const prod = vals.map((v, i) => `${n(v)}·${freqs[i]}`).join(' + ');
    const pos = N % 2 ? `${(N + 1) / 2}` : `${N / 2} ו־${N / 2 + 1}`;
    const mdCol = vals.findIndex((v, i) => sum(freqs.slice(0, i + 1)) >= Math.ceil(N / 2));
    const vis = { kind: 'freq', head: c.head, vals: vals.slice(), freqs: freqs.slice() };
    const parts = [
      P(`כמה ${c.ent} יש בסך הכול?`, cnt(N), `${N} ${c.ent}`, `${freqs.join(' + ')} = ${N}`, 'חברו את השורה התחתונה של הטבלה.',
        [{ did: 'מחברים את השורה התחתונה', why: 'כל מספר בשורה התחתונה אומר כמה פעמים מופיע הערך שמעליו.', rows: [{ cells: [T(freqs.join(' + '), 'pct'), O('='), T(N, 'pct')], res: 2 }] }]),
      P('מה הממוצע?', numA(M, c), uTxt(M, c), `(${prod}) : ${N} = ${n(M)}`, 'כפלו כל ערך במספר הפעמים שהוא מופיע, חברו, וחלקו בסך הכול.',
        [{ did: 'כופלים כל ערך במספר הפעמים שלו', why: `ערך שמופיע 3 פעמים נכנס לסכום 3 פעמים. כך מקבלים את סכום כל ${N} הנתונים.`, rows: [{ cells: [T(prod, 'whole'), O('='), T(n(s), 'part')], res: 2 }] },
         { did: `מחלקים ב־${N}`, why: `יש ${N} נתונים, לא ${vals.length}. העמודות הן רק סוגי הערכים.`, rows: [{ cells: [FR([T(n(s), 'part')], [T(N, 'pct')]), O('='), T(n(M), 'key')], res: 2 }] }],
        { text: `מחלקים ב־${vals.length}, מספר העמודות, ומקבלים ${n(wrongM)}. מחלקים במספר כל ה${c.ent}: ${N}.`, wrong: wrongM }),
      P('מה החציון?', numA(Md, c), uTxt(Md, c), `האמצע: מקום ${pos} ← ${n(Md)}`, `חפשו את המקום האמצעי מתוך ${N}. ספרו מצטבר בטבלה, מימין לשמאל.`,
        [{ did: `האמצע: מקום ${pos}`, why: N % 2 ? `${N} אי־זוגי: יש נתון אחד באמצע.` : `${N} זוגי: מחפשים שני נתונים אמצעיים.` },
         { did: 'סופרים מצטבר עד שמגיעים לאמצע', why: 'הטבלה כבר מסודרת מהקטן לגדול, ולכן אפשר לספור.', vis: Object.assign({}, vis, { hl: mdCol }) }],
        midCol !== Md ? { text: `לוקחים את העמודה האמצעית בטבלה, ${n(midCol)}. החציון הוא אמצע הנתונים, לא אמצע הטבלה.`, wrong: r2(midCol) } : null)
    ];
    return { tpl: c.id, text: `${c.intro} הנתונים בטבלה.`, visual: vis, idea: IDEA.all, parts,
      check: `הממוצע ${n(M)} נמצא בין ${n(vals[0])} ל־${n(vals[vals.length - 1])}.`, data: { vals, freqs } };
  }

  function b_bars(topic, r, used) {
    const c = pickCtx(r, topic.ctx.freq, used);
    const d = freqData(r, c, 4, 5, 10, 26); if (!d) return null;
    const { vals, freqs, N } = d;
    const all = expand(vals, freqs), s = sum(all), M = s / N, Md = median(all), Mo = mode(all);
    if (Mo === null || !nice2(M) || !nice2(Md)) return null;
    const maxF = Math.max(...freqs); if (maxF === Mo) return null;
    const vis = { kind: 'bars', labels: vals.map(n), values: freqs.slice(), xLabel: c.head[0], yLabel: c.head[1] };
    const mi = vals.indexOf(Mo);
    const prod = vals.map((v, i) => `${n(v)}·${freqs[i]}`).join(' + ');
    const parts = [
      P('מה השכיח?', numA(Mo, c), uTxt(Mo, c), `העמודה הגבוהה: ${n(Mo)}`, 'חפשו את העמודה הגבוהה ביותר. מה כתוב מתחתיה?',
        [{ did: 'העמודה הגבוהה ביותר', why: 'גובה העמודה = כמה פעמים מופיע הערך. השכיח הוא הערך שמתחת לעמודה הגבוהה.', vis: Object.assign({}, vis, { hl: [mi] }) }],
        { text: `עונים ${maxF}, גובה העמודה. השכיח הוא הערך שמתחת לעמודה.`, wrong: maxF }),
      P('מה החציון?', numA(Md, c), uTxt(Md, c), `${N} נתונים, האמצע ← ${n(Md)}`, `כמה נתונים יש בסך הכול? חברו את גובה כל העמודות.`,
        [{ did: `סך הכול ${N} נתונים`, why: 'מחברים את גובה כל העמודות.', rows: [{ cells: [T(freqs.join(' + '), 'pct'), O('='), T(N, 'pct')], res: 2 }] },
         { did: N % 2 ? `האמצע: מקום ${(N + 1) / 2}` : `האמצע: מקום ${N / 2} ו־${N / 2 + 1}`, why: 'סופרים משמאל לימין, עמודה אחרי עמודה, עד המקום האמצעי.' }]),
      P('מה הממוצע?', numA(M, c), uTxt(M, c), `(${prod}) : ${N} = ${n(M)}`, 'כל ערך כפול גובה העמודה שלו, ואז מחלקים בסך הכול.',
        [{ did: 'כופלים ערך · גובה עמודה ומחברים', why: 'כך מקבלים את סכום כל הנתונים.', rows: [{ cells: [T(prod, 'whole'), O('='), T(n(s), 'part')], res: 2 }] },
         { did: `מחלקים ב־${N}`, why: 'מחלקים במספר הנתונים, כלומר בסכום הגבהים.', rows: [{ cells: [FR([T(n(s), 'part')], [T(N, 'pct')]), O('='), T(n(M), 'key')], res: 2 }] }],
        { text: `מחלקים במספר העמודות, ${vals.length}, ומקבלים ${n(r2(s / vals.length))}. מחלקים במספר כל הנתונים: ${N}.`, wrong: r2(s / vals.length) })
    ];
    return { tpl: c.id, text: `${c.intro} הנתונים בדיאגרמת העמודות.`, visual: vis, idea: IDEA.all, parts,
      check: 'השכיח הוא ערך שמתחת לעמודה, לא גובה של עמודה.', data: { vals, freqs } };
  }

  function b_pie(topic, r, used) {
    const c = pickCtx(r, topic.ctx.pie, used);
    const k = Math.min(c.vals.length, r.pick([4, 5]));
    const st = r.int(0, c.vals.length - k), vals = c.vals.slice(st, st + k);
    // אחוזים בכפולות של 5, כל אחד לפחות 5
    let pcts = vals.map(() => 5 * r.int(1, 8));
    const rest = 100 - sum(pcts.slice(1));
    const yi = r.int(0, k - 1);
    pcts[yi] = 0; const y = 100 - sum(pcts);
    if (y < 5 || y > 60 || y === 50 || y % 5) return null;
    pcts[yi] = y;
    // חציון: לא נופלים בדיוק על 50% מצטבר
    let cum = 0, Md = null;
    for (let i = 0; i < k; i++) { cum += pcts[i]; if (cum === 50) return null; if (cum > 50) { Md = vals[i]; break; } }
    const Ns = range(40, 400, 20); const N = r.pick(Ns);
    const qi = r.pick(vals.map((v, i) => i).filter(i => i !== yi));
    const kq = N * pcts[qi] / 100;
    if (!Number.isInteger(kq) || kq < 2) return null;
    const midLabel = k % 2 ? vals[(k - 1) / 2] : null;
    const labels = vals.map(n);
    const pY = pcts.slice(); pY[yi] = 'y';
    const vis = { kind: 'pie', labels, pcts: pY };          // בשאלה: האחוז החסר מסומן y
    const visY = { kind: 'pie', labels, pcts: pcts.slice() }; // בפתרון: האחוז נחשף
    const known = pcts.filter((p, i) => i !== yi);
    const cumTxt = [];
    let cc = 0; for (let i = 0; i < k; i++) { cc += pcts[i]; cumTxt.push(cc); if (cc > 50) break; }
    const parts = [
      P(`איזה אחוז מהתלמידים ענו ${n(vals[yi])}? בדיאגרמה הוא מסומן y.`, { kind: 'num', value: y, unit: '%' }, `${y}%`, `100 − (${known.join(' + ')}) = ${y}`, 'כל העוגה היא 100%.',
        [{ did: 'כל העוגה = 100%', why: 'מחסירים מ־100 את כל האחוזים הידועים.', rows: [{ cells: [T(100, 'pct'), O('−'), O('('), T(known.join(' + '), 'pct'), O(')'), O('='), T(y, 'key')], res: 6 }], vis: visY }],
        { text: `עוצרים בסכום הידוע, ${sum(known)}%. צריך את מה שחסר עד 100%.`, wrong: sum(known) }),
      P(`מה החציון של ${c.what}?`, numA(Md, c), uTxt(Md, c), `מצטבר: ${cumTxt.map(v => v + '%').join(', ')} ← ${n(Md)}`, 'סדרו מהקטן לגדול וחברו אחוזים עד שעוברים 50%.',
        [{ did: 'מחברים אחוזים מהערך הקטן', why: 'החציון הוא הנתון שבאמצע, כלומר במקום של 50% מהתלמידים.', rows: [{ cells: [T(cumTxt.map(v => v + '%').join(' → '), 'pct')] }] },
         { did: `עוברים את 50% אצל ${n(Md)}`, why: `לכן החציון הוא ${n(Md)}.` }],
        midLabel !== null && midLabel !== Md ? { text: `לוקחים את הערך האמצעי בעוגה, ${n(midLabel)}. החציון נקבע לפי האחוזים.`, wrong: midLabel } : null),
      P(`ידוע ש־${kq} תלמידים ענו ${n(vals[qi])}. כמה תלמידים השתתפו בסקר?`, cnt(N), `${N} תלמידים`, `${kq} : ${S.dec(pcts[qi])} = ${N}`, `${kq} תלמידים הם ${pcts[qi]}% מכולם. מה השלם?`,
        [{ did: `${kq} תלמידים = ${pcts[qi]}%`, why: 'שלם · אחוז = חלק. חסר השלם, ולכן מחלקים.',
          rows: [{ cells: [T('x', 'x'), O('·'), T(S.dec(pcts[qi]), 'pct'), O('='), T(kq, 'part')], intent: ': ' + S.dec(pcts[qi]) },
                 { cells: [T('x', 'x'), O('='), FR([T(kq, 'part')], [T(S.dec(pcts[qi]), 'pct')]), O('='), T(N, 'key')], res: 4 }] }],
        { text: `כופלים ${kq} · ${S.dec(pcts[qi])} במקום לחלק. ${kq} הוא החלק, לא השלם.`, wrong: r2(kq * pcts[qi] / 100) })
    ];
    if (parts[2].trap && parts[2].trap.wrong === N) parts[2].trap = null;
    return { tpl: c.id, text: `${c.intro} התוצאות בדיאגרמת העוגה. במקרא: ${c.what}, ואחוז התלמידים שענו כך.`, visual: vis, idea: IDEA.median, parts,
      check: 'סכום כל האחוזים בעוגה הוא 100%.', data: { vals, pcts, yi, qi, kq } };
  }

  // =====================================================================
  //                       רמה 3 · הבנה ונימוק
  // =====================================================================
  function b_outlier(topic, r, used) {
    const c = pickCtx(r, topic.ctx.outlier, used);
    const k = 5;
    const vals = randList(r, c, k, true); if (!vals) return null;
    let s = sum(vals);
    const fix = s % k; vals[k - 1] -= fix; if (vals[k - 1] < c.lo || vals.slice(0, k - 1).includes(vals[k - 1])) return null;
    s = sum(vals); const M = s / k;
    const Xs = range(c.xlo, c.xhi, 1).filter(X => (s + X) % (k + 1) === 0);
    if (!Xs.length) return null;
    const X = r.pick(Xs), all = vals.concat([X]), M2 = (s + X) / (k + 1);
    if (X === s) return null;
    const Md = median(vals), Md2 = median(all);
    if (!nice2(Md2)) return null;
    const dM = M2 - M, dMd = Md2 - Md;
    if (!(dM > 2 * dMd + 2)) return null;
    const { ans: ch, trapIdx } = choice(r, [
      { k: 'mean', t: 'הממוצע: הנתון הקיצוני נכנס לסכום' },
      { k: 'median', t: 'החציון: כל נתון חדש מזיז את האמצע' },
      { k: 'same', t: 'שניהם השתנו באותה מידה' }], 'mean', 'same');
    const ss = sorted(all);
    const parts = [
      P('מה הממוצע אחרי שמוסיפים את הנתון החדש?', numA(M2, c), uTxt(M2, c), `(${n(s)} + ${n(X)}) : ${k + 1} = ${n(M2)}`, `מה הסכום החדש? וכמה נתונים יש עכשיו?`,
        [{ did: `לפני: ${n(s)} : ${k} = ${n(M)}`, why: 'מתחילים מהממוצע הישן, כדי להשוות.', rows: [{ cells: [FR([T(n(s), 'part')], [T(k, 'pct')]), O('='), T(n(M), 'key')], res: 2 }] },
         { did: `אחרי: ${k + 1} נתונים`, why: 'הסכום גדל מאוד, ומספר הנתונים גדל רק ב־1.', rows: [{ cells: [FR([T(n(s), 'part'), O('+'), T(n(X), 'trap')], [T(k + 1, 'pct')]), O('='), T(n(M2), 'key')], res: 2 }] }],
        { text: `מחלקים ב־${k} ולא ב־${k + 1}. גם הנתון החדש נספר.`, wrong: r2((s + X) / k) }),
      P('מה השתנה יותר: הממוצע או החציון? למה?', ch, ch.options[ch.correct], `ממוצע ${n(M)} ← ${n(M2)}, חציון ${n(Md)} ← ${n(Md2)}`, 'חשבו גם את החציון לפני ואחרי, והשוו.',
        [{ did: `חציון: ${n(Md)} ← ${n(Md2)}`, why: 'החציון זז רק מעט: הוא תלוי במקום של הנתונים, לא בגודל של הקיצוני.', vis: strip(ss, { roles: { [ss.length - 1]: 'trap' }, hl: [2, 3], caption: `חציון ${n(Md2)}` }) },
         { did: `ממוצע: ${n(M)} ← ${n(M2)}`, why: 'הממוצע קפץ, כי הנתון הקיצוני נכנס לסכום.' }],
        { text: 'חושבים שכל המדדים משתנים אותו דבר. נתון קיצוני מזיז בעיקר את הממוצע.', wrong: trapIdx })
    ];
    return { tpl: c.id, text: `${c.intro} ${listTxt(vals)}. ${fill(c.add, { X: mk('trap', n(X)) })}`, visual: strip(vals, { roles: allRole(k, 'whole') }), idea: 'נתון קיצוני מזיז את הממוצע הרבה, ואת החציון מעט', parts,
      check: `${n(M2)} גדול מרוב הנתונים, ולכן הממוצע כבר לא מייצג אותם טוב.`, data: { vals, X } };
  }

  function b_shift(topic, r, used) {
    const c = pickCtx(r, topic.ctx.shift, used);
    const b = c.base ? topic.ctx.list.find(x => x.id === c.base) : c;
    const cc = { unit: b.unit, lo: b.lo, hi: b.hi, st: b.st || 1 };
    const k = r.pick([5, 6]);
    const vals = randList(r, cc, k, true); if (!vals) return null;
    const M = mean(vals), Md = median(vals);
    if (!Number.isInteger(M) || !nice2(Md) || M === Md) return null;
    const op = c.op, a = op === '·' ? r.pick(c.b) : r.pick(c.a);
    const f = v => (op === '+' ? v + a : op === '−' ? v - a : v * a);
    const nv = vals.map(f);
    if (nv.some(v => v <= 0)) return null;
    const M2 = f(M), Md2 = f(Md);
    const wM = op === '·' ? M + a : M, wMd = op === '·' ? Md + a : Md;
    if (wM === M2 || wMd === Md2) return null;
    const opTxt = op === '·' ? `· ${a}` : `${op} ${a}`;
    const whyM = op === '·' ? `כל נתון גדל פי ${a}, ולכן גם הסכום גדל פי ${a}. מחלקים באותה כמות: הממוצע גדל פי ${a}.` :
      `כל נתון ${op === '+' ? 'גדל' : 'קטן'} ב־${a}, ולכן הסכום ${op === '+' ? 'גדל' : 'קטן'} ב־${k}·${a}. מחלקים ב־${k}: הממוצע ${op === '+' ? 'גדל' : 'קטן'} ב־${a}.`;
    const parts = [
      P('מה הממוצע החדש?', numA(M2, cc), uTxt(M2, cc), `${n(M)} ${opTxt} = ${n(M2)}`, 'מה קרה לכל נתון? אותו דבר קורה לממוצע.',
        [{ did: `כל נתון ${opTxt}`, why: whyM, vis: strip(nv, { roles: allRole(k, 'whole') }) },
         { did: `${n(M)} ${opTxt} = ${n(M2)}`, why: 'לא צריך לחשב הכול מחדש.', rows: [{ cells: [T(n(M), 'key'), O(op), T(a, 'pct'), O('='), T(n(M2), 'key')], res: 4 }] }],
        { text: op === '·' ? `מוסיפים ${a} במקום לכפול: ${n(M)} + ${a} = ${n(wM)}.` : `משאירים את הממוצע ${n(M)}. כל הנתונים זזו, ולכן גם הממוצע זז.`, wrong: wM }),
      P('מה החציון החדש?', numA(Md2, cc), uTxt(Md2, cc), `${n(Md)} ${opTxt} = ${n(Md2)}`, 'הסדר של הנתונים לא השתנה. מה קרה לנתון האמצעי?',
        [{ did: 'הסדר נשאר אותו סדר', why: `האמצע נשאר אותו נתון, והוא ${op === '·' ? `גדל פי ${a}` : (op === '+' ? `גדל ב־${a}` : `קטן ב־${a}`)}.`, vis: strip(sorted(nv), { hl: k % 2 ? [(k - 1) / 2] : [k / 2 - 1, k / 2] }) },
         { did: `${n(Md)} ${opTxt} = ${n(Md2)}`, why: 'גם החציון עובר את אותו שינוי.', rows: [{ cells: [T(n(Md), 'key'), O(op), T(a, 'pct'), O('='), T(n(Md2), 'key')], res: 4 }] }],
        { text: op === '·' ? `מוסיפים ${a} במקום לכפול: ${n(Md)} + ${a} = ${n(wMd)}.` : `משאירים את החציון ${n(Md)}. גם הנתון האמצעי זז.`, wrong: wMd })
    ];
    const intro = c.base ? b.intro : c.intro;
    return { tpl: c.id, text: `${intro} ${listTxt(vals)}. הממוצע ${mk('key', n(M))}, החציון ${mk('key', n(Md))}. ${fill(c.ev, { a: mk('pct', a), b: mk('pct', a) })}`,
      visual: strip(vals, { roles: allRole(k, 'whole') }), idea: 'משנים כל נתון באותה פעולה ← הממוצע והחציון משתנים באותה פעולה', parts,
      check: op === '·' ? `הממוצע והחציון גדלו פי ${a}, בדיוק כמו כל נתון.` : `הממוצע והחציון ${op === '+' ? 'גדלו' : 'קטנו'} ב־${a}, בדיוק כמו כל נתון.`, data: { vals, op, a } };
  }

  function b_claim(topic, r, used) {
    const pool = topic.ctx.claim;
    const c = pickCtx(r, pool, used);
    if (c.v === 'sameMean') {
      const A = randList(r, c, 5, false); if (!A) return null;
      const sa = sum(A); if (sa % 5) return null;
      const same = r() < 0.5;
      let B = randList(r, c, 5, false); const target = same ? sa : sa + 5 * r.pick([-2, -1, 1, 2]);
      B[4] += target - sum(B); if (B[4] < c.lo || B[4] > c.hi) return null;
      if (sorted(A).join() === sorted(B).join()) return null;
      const mA = mean(A), mB = mean(B);
      const opts = same ? [
        { k: 'yes', t: `צודק: לשניהם ממוצע ${n(mA)}` },
        { k: 'noData', t: 'לא צודק: הנתונים שונים, אז גם הממוצע' },
        { k: 'noMed', t: 'לא צודק: צריך להשוות את החציון' }] : [
        { k: 'no', t: `לא צודק: ${n(mA)} מול ${n(mB)}` },
        { k: 'yesCount', t: `צודק: לשניהם 5 ${c.word}` },
        { k: 'yesClose', t: 'צודק: הנתונים קרובים' }];
      const { ans: ch, trapIdx } = choice(r, opts, same ? 'yes' : 'no', same ? 'noData' : 'yesCount');
      const parts = [
        P('חשבו את הממוצע של נועה ואת הממוצע של נבו.', { kind: 'nums', fields: [{ label: 'נועה', value: mA }, { label: 'נבו', value: mB }] }, `נועה ${n(mA)}, נבו ${n(mB)}`,
          `${n(sa)} : 5 = ${n(mA)}, ${n(sum(B))} : 5 = ${n(mB)}`, 'לכל אחד: סכום : 5.',
          [{ did: 'הממוצע של נועה', why: 'הסכום שלה חלקי 5.', rows: [{ cells: [FR([T(n(sa), 'part')], [T(5, 'pct')]), O('='), T(n(mA), 'key')], res: 2 }] },
           { did: 'הממוצע של נבו', why: 'אותו דבר עם הנתונים של נבו.', rows: [{ cells: [FR([T(n(sum(B)), 'part')], [T(5, 'pct')]), O('='), T(n(mB), 'key')], res: 2 }], vis: strip(B, { roles: allRole(5, 'whole') }) }]),
        P('נבו טוען: לי ולנועה יש אותו ממוצע. האם הוא צודק?', ch, ch.options[ch.correct], same ? `${n(mA)} = ${n(mB)}` : `${n(mA)} ≠ ${n(mB)}`, 'השוו את שני הממוצעים שחישבתם.',
          [{ did: same ? 'הממוצעים שווים' : 'הממוצעים שונים', why: same ? 'נתונים שונים יכולים לתת אותו סכום, ולכן אותו ממוצע.' : 'הסכומים שונים, ולכן גם הממוצעים.' }],
          { text: same ? 'חושבים שנתונים שונים חייבים לתת ממוצע שונה.' : `חושבים שאותו מספר ${c.word} נותן אותו ממוצע.`, wrong: trapIdx })
      ];
      return { tpl: c.id, text: `${c.intro} נועה: ${listTxt(A)}. נבו: ${listTxt(B)}.`, visual: strip(A, { roles: allRole(5, 'whole'), caption: 'נועה' }), idea: IDEA.mean, parts,
        check: 'אותו ממוצע לא אומר אותם נתונים.', data: { v: 'sameMean', A, B } };
    }
    if (c.v === 'addMode') {
      const pool2 = range(c.lo, c.hi, 1);
      const freqs = pool2.map(() => r.int(1, 6));
      const vals = pool2;
      const all = expand(vals, freqs), Mo = mode(all); if (Mo === null) return null;
      const fM = freqs[vals.indexOf(Mo)];
      const vi = r.pick(vals.map((v, i) => i).filter(i => vals[i] !== Mo));
      const v = vals[vi], kk = r.int(2, 4);
      const g2 = freqs[vi] + kk; if (g2 === fM) return null;
      const freqs2 = freqs.slice(); freqs2[vi] = g2;
      const newMo = mode(expand(vals, freqs2)); if (newMo === null) return null;
      const changes = newMo !== Mo;
      if (changes && newMo !== v) return null;
      if (Mo === fM) return null;
      const opts = [
        { k: 'toV', t: `השכיח יהיה ${n(v)}: הוא יופיע ${g2} פעמים` },
        { k: 'stay', t: `השכיח נשאר ${n(Mo)}: הוא עדיין הכי גבוה` },
        { k: 'none', t: 'לא יהיה שכיח: שתי עמודות יהיו באותו גובה' }];
      const { ans: ch, trapIdx } = choice(r, opts, changes ? 'toV' : 'stay', changes ? 'stay' : 'toV');
      const vis = { kind: 'bars', labels: vals.map(n), values: freqs.slice(), xLabel: c.head[0], yLabel: c.head[1] };
      const parts = [
        P('מה השכיח לפני התוספת?', { kind: 'num', value: Mo }, uTxt(Mo, c), `העמודה הגבוהה: ${n(Mo)}`, 'חפשו את העמודה הגבוהה ביותר.',
          [{ did: 'העמודה הגבוהה ביותר', why: `הערך ${n(Mo)} מופיע ${fM} פעמים, יותר מכל ערך אחר.`, vis: Object.assign({}, vis, { hl: [vals.indexOf(Mo)] }) }],
          { text: `עונים ${fM}, גובה העמודה. השכיח הוא הערך שמתחת לה.`, wrong: fM }),
        P('נועה טוענת: אחרי התוספת השכיח לא ישתנה. מה נכון?', ch, ch.options[ch.correct], `${n(v)} יופיע ${g2} פעמים, ${n(Mo)} מופיע ${fM} פעמים ← השכיח ${n(changes ? v : Mo)}`, `כמה פעמים יופיע ${n(v)} אחרי התוספת?`,
          [{ did: `${freqs[vi]} + ${kk} = ${g2}`, why: `העמודה של ${n(v)} עולה ל־${g2}.`, vis: Object.assign({}, vis, { values: freqs2.slice(), hl: [vi] }) },
           { did: changes ? `${g2} > ${fM}` : `${g2} < ${fM}`, why: changes ? `עכשיו ${n(v)} מופיע הכי הרבה פעמים, ולכן השכיח השתנה.` : `${n(Mo)} עדיין מופיע הכי הרבה פעמים.` }],
          { text: changes ? 'חושבים שהשכיח קבוע. בודקים מחדש את הגבהים אחרי כל תוספת.' : 'חושבים שכל תוספת משנה את השכיח. משווים גבהים.', wrong: trapIdx })
      ];
      return { tpl: c.id, text: `${c.intro} ${fill(c.add, { k: mk('pct', kk), v: mk('whole', n(v)) })}`, visual: vis, idea: IDEA.mode, parts,
        check: 'השכיח משתנה רק אם ערך אחר עוקף את העמודה הגבוהה.', data: { v: 'addMode', vals, freqs, vi, kk } };
    }
    // medianValue: נועה טוענת שהחציון תמיד אחד מהנתונים
    const L = topic.ctx.list.find(x => x.id === c.base);
    const vals = randList(r, L, 6, true); if (!vals) return null;
    const ss = sorted(vals), a = ss[2], b = ss[3], Md = (a + b) / 2;
    if (!nice2(Md)) return null;
    const opts = [
      { k: 'no', t: `לא צודקת: כאן החציון ${n(Md)}, והוא לא ברשימה` },
      { k: 'yesMid', t: 'צודקת: החציון הוא תמיד נתון מהאמצע' },
      { k: 'yesA', t: `צודקת: כאן החציון הוא ${n(a)}` }];
    const { ans: ch, trapIdx } = choice(r, opts, 'no', 'yesA');
    const parts = [
      P('מה החציון?', numA(Md, L), uTxt(Md, L), `(${n(a)} + ${n(b)}) : 2 = ${n(Md)}`, 'סדרו. יש 6 נתונים: מה עושים עם שני האמצעיים?',
        [{ did: 'מסדרים: שני נתונים באמצע', why: '6 הוא מספר זוגי, ולכן יש שני נתונים אמצעיים.', vis: strip(ss, { hl: [2, 3] }) },
         { did: 'ממוצע של שני האמצעיים', why: 'החציון באמצע הדרך ביניהם.', rows: [{ cells: [FR([T(n(a), 'whole'), O('+'), T(n(b), 'whole')], [T(2, 'pct')]), O('='), T(n(Md), 'key')], res: 2 }] }],
        { text: `בוחרים רק אחד מהאמצעיים, ${n(a)}. כשמספר הנתונים זוגי, החציון הוא הממוצע של שניהם.`, wrong: a }),
      P('נועה טוענת: החציון הוא תמיד אחד מהנתונים. האם היא צודקת?', ch, ch.options[ch.correct], `${n(Md)} לא ברשימה`, 'בדקו: האם החציון שמצאתם מופיע ברשימה?',
        [{ did: `${n(Md)} לא מופיע ברשימה`, why: 'כשמספר הנתונים זוגי, החציון יכול להיות מספר שלא נמדד בכלל.' }],
        { text: 'חושבים שהחציון חייב להיות נתון מהרשימה. זה נכון רק כשמספר הנתונים אי־זוגי.', wrong: trapIdx })
    ];
    return { tpl: c.id, text: `${L.intro} ${listTxt(vals)}.`, visual: strip(vals, { roles: allRole(6, 'whole') }), idea: IDEA.median, parts,
      check: `${n(Md)} נמצא בין ${n(a)} ל־${n(b)}.`, data: { v: 'medianValue', vals } };
  }

  // =====================================================================
  //                          רמה 4 · אתגר
  // =====================================================================
  function b_missing(topic, r, used) {
    const c = pickCtx(r, topic.ctx.missing, used);
    const k = r.int(c.kmin, c.kmax);
    const known = randList(r, c, k - 1, false); if (!known) return null;
    const Mlist = range(c.mlo, c.mhi, 1); const M = r.pick(Mlist);
    const tot = M * k, sk = sum(known), x = tot - sk;
    if (x < c.lo || x > c.hi) return null;
    if (x === M || sk === tot) return null;
    const parts = [
      P(`מה צריך להיות הסכום של כל ה${c.ent}?`, numA(tot, c), uTxt(tot, c), `${n(M)} · ${k} = ${n(tot)}`, 'ממוצע = סכום : כמות. איך מקבלים את הסכום מהממוצע?',
        [{ did: 'הופכים את כלל הממוצע', why: `אם סכום : ${k} = ${n(M)}, אז הסכום = ${n(M)} · ${k}.`,
          rows: [{ cells: [FR([T('סכום', 'part')], [T(k, 'pct')]), O('='), T(n(M), 'key')], intent: '· ' + k },
                 { cells: [T('סכום', 'part'), O('='), T(n(M), 'key'), O('·'), T(k, 'pct'), O('='), T(n(tot), 'part')], res: 6 }] }],
        { text: `מחברים רק את ${k - 1} הנתונים הידועים ומקבלים ${n(sk)}. צריך את הסכום של כל ${k}.`, wrong: sk }),
      P(`מה הערך החסר?`, numA(x, c), uTxt(x, c), `${n(tot)} − ${n(sk)} = ${n(x)}`, 'כמה חסר לסכום הידוע כדי להגיע לסכום הדרוש?',
        [{ did: 'סכום הנתונים הידועים', why: 'מחברים את כל מה שכבר ידוע.', rows: [{ cells: [sumTok(known), O('='), T(n(sk), 'part')], res: 2 }] },
         { did: 'מה שחסר = הערך החסר', why: 'הסכום הכולל פחות מה שכבר יש.', rows: [{ cells: [T(n(sk), 'part'), O('+'), T('x', 'x'), O('='), T(n(tot), 'part')], intent: '− ' + n(sk) }, { cells: [T('x', 'x'), O('='), T(n(x), 'key')], res: 2 }] }],
        { text: `חושבים שהערך החסר שווה לממוצע, ${n(M)}. הוא לא חייב להיות שווה לממוצע.`, wrong: M })
    ];
    return { tpl: c.id, text: fill(c.t, { k: mk('pct', k), k1: mk('pct', k - 1), M: mk('key', n(M)), L: listTxt(known) }), visual: strip(known.concat(['?']), { roles: Object.assign(allRole(k - 1, 'whole'), { [k - 1]: 'x' }) }),
      idea: 'סכום = ממוצע · כמות', parts, check: `בדיקה: ${n(tot)} : ${k} = ${n(M)}.`, data: { known, M } };
  }

  function b_find5(topic, r, used) {
    const c = pickCtx(r, topic.ctx.find5, used);
    const pool = range(c.lo, c.hi, 1);
    const top = r() < 0.5;
    const d = r.pick(pool), m = r.pick(pool), R = r.int(c.rlo, c.rhi);
    let a;
    if (!top) {
      if (!(d < m)) return null;
      const a5 = d + R, Ms = range(c.lo, c.hi, 1);
      const cands = Ms.filter(M => { const a4 = 5 * M - 2 * d - m - a5; return a4 > m && a4 < a5; });
      if (!cands.length) return null;
      const M = r.pick(cands); a = [d, d, m, 5 * M - 2 * d - m - a5, a5];
    } else {
      if (!(d > m)) return null;
      const a1 = d - R; if (a1 < c.lo) return null;
      const cands = range(c.lo, c.hi, 1).filter(M => { const a2 = 5 * M - a1 - m - 2 * d; return a2 > a1 && a2 < m; });
      if (!cands.length) return null;
      const M = r.pick(cands); a = [a1, 5 * M - a1 - m - 2 * d, m, d, d];
    }
    if (a.some(v => v < c.lo || v > c.hi)) return null;
    const M = mean(a);
    if (mode(a) !== d || median(a) !== m || Math.max(...a) - Math.min(...a) !== R) return null;
    const tot = 5 * M;
    const fields = a.map((v, i) => ({ label: i === 0 ? 'הקטן' : i === 4 ? 'הגדול' : `${i + 1}`, value: v }));
    const why2 = top ? `${n(d)} גדול מהחציון, ולכן הוא שני הגדולים. הקטן: ${n(d)} − ${R} = ${n(a[0])}.` : `${n(d)} קטן מהחציון, ולכן הוא שני הקטנים. הגדול: ${n(d)} + ${R} = ${n(a[4])}.`;
    const miss = top ? 1 : 3;
    const knownSum = tot - a[miss];
    const parts = [
      P('מה הסכום של חמשת הנתונים?', numA(tot, c), uTxt(tot, c), `${n(M)} · 5 = ${n(tot)}`, 'מהממוצע אפשר לקבל את הסכום.',
        [{ did: 'סכום = ממוצע · כמות', why: 'הממוצע הוא הסכום חלקי 5, ולכן כופלים ב־5.', rows: [{ cells: [T(n(M), 'key'), O('·'), T(5, 'pct'), O('='), T(n(tot), 'part')], res: 4 }] }],
        { text: `מחלקים ב־5 במקום לכפול ומקבלים ${n(r2(M / 5))}.`, wrong: r2(M / 5) }),
      P('מצאו את חמשת הנתונים, מהקטן לגדול.', { kind: 'nums', fields }, a.map(n).join(', '), a.map(n).join(', '), 'מה יודעים על האמצעי? איפה השכיח? מה ההפרש בין הקטן לגדול?',
        [{ did: `החציון ${n(m)} באמצע`, why: 'חמישה נתונים מסודרים: האמצעי הוא השלישי.', vis: strip(['?', '?', m, '?', '?'], { roles: { 2: 'key' } }) },
         { did: `השכיח ${n(d)} מופיע פעמיים`, why: why2, vis: strip(top ? [a[0], '?', m, d, d] : [d, d, m, '?', a[4]], { roles: top ? { 3: 'key', 4: 'key' } : { 0: 'key', 1: 'key' } }) },
         { did: `הנתון האחרון: ${n(tot)} − ${n(knownSum)} = ${n(a[miss])}`, why: 'מהסכום מחסירים את ארבעת הנתונים שכבר מצאנו.', vis: strip(a, { roles: { [miss]: 'key' } }) }])
    ];
    return { tpl: c.id, text: fill(c.t, { d: mk('key', n(d)), m: mk('key', n(m)), M: mk('key', n(M)), R: mk('pct', R) }), visual: strip(['?', '?', '?', '?', '?']),
      idea: 'כל מדד נותן רמז: החציון = האמצע, השכיח חוזר, הממוצע נותן את הסכום', parts,
      check: `בדיקה: סכום ${n(tot)}, אמצע ${n(m)}, ${n(d)} פעמיים, הפרש ${R}.`, data: { a, d, m, M, R } };
  }

  function b_freqY(topic, r, used) {
    const c = pickCtx(r, topic.ctx.freqY, used);
    const v3 = r.pick(['total', 'mean', 'median']);
    const pool = range(c.lo, c.hi, c.st);
    const k = r.pick([3, 4]);
    const st = r.int(0, pool.length - k), vals = pool.slice(st, st + k);
    const yi = r.int(0, k - 1);
    const freqs = vals.map(() => r.int(2, 9));
    const vis = (f, hl) => { const o = { kind: 'freq', head: c.head, vals: vals.slice(), freqs: f.slice() }; if (hl !== undefined) o.hl = hl; return o; };
    const fy = freqs.slice(); fy[yi] = 'y';
    const Nk = sum(freqs.filter((f, i) => i !== yi)), Sk = sum(vals.map((v, i) => (i === yi ? 0 : v * freqs[i])));
    const vy = vals[yi];
    if (v3 === 'total') {
      const y = r.int(2, 10), N = Nk + y; freqs[yi] = y;
      const Md = median(expand(vals, freqs)); if (!nice2(Md)) return null;
      const parts = [
        P('מצאו את y.', { kind: 'num', value: y }, `y = ${y}`, `${N} − ${Nk} = ${y}`, `סך כל ה${c.ent}: ${N}.`,
          [{ did: `סכום השורה התחתונה = ${N}`, why: 'כל מספר בשורה התחתונה סופר חלק מהנתונים, ויחד הם כל הנתונים.',
            rows: [{ cells: [T(Nk, 'pct'), O('+'), T('y', 'x'), O('='), T(N, 'pct')], intent: '− ' + Nk }, { cells: [T('y', 'x'), O('='), T(y, 'key')], res: 2 }] }],
          { text: `${N} הוא הסך הכול. y הוא רק החלק שחסר.`, wrong: N }),
        P('מה החציון?', numA(Md, c), uTxt(Md, c), `${N} נתונים ← ${n(Md)}`, 'הכניסו את y לטבלה וספרו מצטבר עד האמצע.',
          [{ did: N % 2 ? `האמצע: מקום ${(N + 1) / 2}` : `האמצע: מקום ${N / 2} ו־${N / 2 + 1}`, why: 'הטבלה מסודרת מהקטן לגדול, ולכן סופרים מצטבר.', vis: vis(freqs, vals.indexOf(Md) >= 0 ? vals.indexOf(Md) : undefined) }])
      ];
      return { tpl: c.id + '-t', text: fill(c.t, { v: mk('whole', n(vy)) }) + ` בסך הכול ${mk('pct', N)} ${c.ent}.`, visual: vis(fy), idea: 'סכום השכיחויות = מספר כל הנתונים', parts,
        check: `${freqs.join(' + ')} = ${N}`, data: { v: 'total', vals, freqs, yi } };
    }
    if (v3 === 'mean') {
      const ys = []; for (let y = 1; y <= 15; y++) { const t = Sk + vy * y, NN = Nk + y; if (t % NN === 0) ys.push(y); }
      if (!ys.length) return null;
      const y = r.pick(ys), NN = Nk + y, M = (Sk + vy * y) / NN;
      if (vy <= M) return null;
      const co = vy - M, rhs = M * Nk - Sk;
      if (rhs !== co * y) return null;
      freqs[yi] = y;
      const Md = median(expand(vals, freqs)); if (!nice2(Md)) return null;
      const prodK = vals.map((v, i) => (i === yi ? null : `${n(v)}·${freqs[i]}`)).filter(Boolean).join(' + ');
      const parts = [
        P('מצאו את y.', { kind: 'num', value: y }, `y = ${y}`, `${n(Sk)} + ${cy(vy)} = ${M === 1 ? '' : n(M)}(${Nk} + y) ← y = ${y}`, 'כתבו משוואה: סכום כל הנתונים : מספר הנתונים = הממוצע.',
          [{ did: 'בונים משוואת ממוצע', why: `הסכום: ${prodK} = ${n(Sk)}, ועוד ${n(vy)}·y. הכמות: ${Nk} + y.`,
            rows: [{ cells: [FR([T(n(Sk), 'part'), O('+'), T(cy(vy), 'x')], [T(Nk, 'pct'), O('+'), T('y', 'x')]), O('='), T(n(M), 'key')], intent: `· (${Nk} + y)` },
                   { cells: [T(n(Sk), 'part'), O('+'), T(cy(vy), 'x'), O('='), T(n(M * Nk), 'part'), O('+'), T(cy(M), 'x')], intent: `− ${cy(M)} − ${n(Sk)}` }] },
           co === 1 ? { did: `מכנסים איברים: y = ${n(rhs)}`, why: 'אחרי שמעבירים אגפים, y כבר לבד.',
            rows: [{ cells: [T('y', 'x'), O('='), T(y, 'key')], res: 2 }] } :
           { did: `מכנסים איברים: ${cy(co)} = ${n(rhs)}`, why: `מחלקים ב־${n(co)} כדי ש־y יישאר לבד.`,
            rows: [{ cells: [T(cy(co), 'x'), O('='), T(n(rhs), 'part')], intent: ': ' + n(co) },
                   { cells: [FR([T(n(co), 'pct', true), T('y', 'x')], [T(n(co), 'pct', true)], true), O('='), FR([T(n(rhs), 'part')], [T(n(co), 'pct')]), O('='), T(y, 'key')], res: 4 }] }],
          { text: `מחלקים רק ב־${Nk}, מספר הנתונים הידועים. גם y הנתונים החסרים נכנסים לכמות.`, wrong: r2((M * Nk - Sk) / vy) }),
        P('מה החציון?', numA(Md, c), uTxt(Md, c), `${NN} נתונים ← ${n(Md)}`, 'הכניסו את y לטבלה. כמה נתונים עכשיו? איפה האמצע?',
          [{ did: `${NN} נתונים`, why: 'סופרים מצטבר בטבלה המסודרת עד המקום האמצעי.', vis: vis(freqs, vals.indexOf(Md) >= 0 ? vals.indexOf(Md) : undefined) }])
      ];
      if (parts[0].trap.wrong === y || parts[0].trap.wrong <= 0) parts[0].trap = null;
      return { tpl: c.id + '-m', text: fill(c.t, { v: mk('whole', n(vy)) }) + ` הממוצע הוא ${mk('key', n(M))}.`, visual: vis(fy), idea: 'ממוצע = סכום : כמות, גם כשחסר נתון', parts,
        check: `בדיקה: הסכום חלקי ${NN} יוצא ${n(M)}.`, data: { v: 'mean', vals, freqs, yi, M } };
    }
    // median: הערך הקטן ביותר של y שבשבילו החציון הוא vy
    const med = y => { const f = freqs.slice(); f[yi] = y; return median(expand(vals, f)); };
    if (med(0) === vy) return null;
    let ymin = null; for (let y = 1; y <= 25; y++) if (med(y) === vy) { ymin = y; break; }
    if (ymin === null || ymin < 2) return null;
    for (let y = ymin; y <= 60; y++) if (med(y) !== vy) return null;
    const { ans: ch, trapIdx } = choice(r, [
      { k: 'yes', t: `כן: האמצע נשאר בתוך הנתונים של ${n(vy)}` },
      { k: 'no', t: 'לא: יותר נתונים מזיזים את האמצע' },
      { k: 'maybe', t: 'רק אם y זוגי: אחרת אין נתון אחד באמצע' }], 'yes', 'no');
    const fmin = freqs.slice(); fmin[yi] = ymin;
    const Nmin = Nk + ymin;
    const parts = [
      P(`מה הערך הקטן ביותר של y, שבשבילו החציון הוא ${n(vy)}?`, { kind: 'num', value: ymin }, `y = ${ymin}`, `y = ${ymin} ← החציון ${n(vy)}`, 'נסו y = 1, 2, 3... ובכל פעם מצאו את האמצע.',
        [{ did: `בלי y החציון ${n(med(0))}`, why: `צריך מספיק ${c.ent} עם הערך ${n(vy)}, כדי שהאמצע ייפול עליהם.`, vis: vis(fy) },
         { did: `y = ${ymin - 1} ← החציון ${n(med(ymin - 1))}`, why: 'עוד לא מספיק.' },
         { did: `y = ${ymin} ← החציון ${n(vy)}`, why: `${Nmin} נתונים, והאמצע נופל על ${n(vy)}.`, vis: vis(fmin, yi) }],
        { text: `עוצרים ב־y = ${ymin - 1}, אבל אז החציון עוד ${n(med(ymin - 1))}. בודקים את האמצע בכל ניסיון.`, wrong: ymin - 1 }),
      P(`אם y גדול יותר מ־${ymin}, האם החציון יישאר ${n(vy)}?`, ch, ch.options[ch.correct], `y גדול יותר ← החציון ${n(vy)}`, `מה קורה לאמצע כשמוסיפים עוד נתונים של ${n(vy)}?`,
        [{ did: `מוסיפים עוד נתונים של ${n(vy)}`, why: `האמצע זז לכיוון הנתונים של ${n(vy)} ונשאר בתוכם.` }],
        { text: 'חושבים שכל נתון חדש מזיז את החציון למקום אחר.', wrong: trapIdx })
    ];
    return { tpl: c.id + '-d', text: fill(c.t, { v: mk('whole', n(vy)) }), visual: vis(fy), idea: IDEA.median, parts,
      check: `עם y = ${ymin} יש ${Nmin} נתונים, והאמצע נופל על ${n(vy)}.`, data: { v: 'median', vals, freqs, yi } };
  }

  function b_weighted(topic, r, used) {
    const c = pickCtx(r, topic.ctx.weighted, used);
    const n1 = r.int(c.nlo, c.nhi), n2 = r.int(c.nlo, c.nhi);
    if (n1 === n2) return null;
    const m1 = r.int(c.lo, c.hi), m2 = r.int(c.lo, c.hi);
    if (Math.abs(m1 - m2) < 3) return null;
    const S1 = n1 * m1, S2 = n2 * m2, N = n1 + n2, M = (S1 + S2) / N;
    if (!nice1(M)) return null;
    const wrong = (m1 + m2) / 2; if (!nice2(wrong) || wrong === M) return null;
    const { ans: ch, trapIdx } = choice(r, [
      { k: 'no', t: 'לא: צריך את כל הנתונים כדי לסדר אותם' },
      { k: 'avg', t: 'כן: החציון שווה לממוצע שמצאנו' },
      { k: 'mid', t: 'כן: זה אמצע בין שני הממוצעים' }], 'no', 'avg');
    const parts = [
      P(`מה הממוצע של כל ${c.all || 'הנתונים'} יחד?`, numA(M, c), uTxt(M, c), `(${n1}·${m1} + ${n2}·${m2}) : ${N} = ${n(M)}`, 'מצאו את הסכום של כל קבוצה: ממוצע · כמות.',
        [{ did: 'סכום כל קבוצה = ממוצע · כמות', why: `${n1}·${m1} = ${n(S1)} ו־${n2}·${m2} = ${n(S2)}.`, rows: [{ cells: [T(`${n1}·${m1}`, 'pct'), O('+'), T(`${n2}·${m2}`, 'pct'), O('='), T(n(S1 + S2), 'part')], res: 4 }] },
         { did: `מחלקים ב־${N}`, why: 'סכום כל הנתונים חלקי מספר כל הנתונים.', rows: [{ cells: [FR([T(n(S1 + S2), 'part')], [T(n1, 'pct'), O('+'), T(n2, 'pct')]), O('='), T(n(M), 'key')], res: 2 }] }],
        { text: `עושים ממוצע של שני הממוצעים: ${n(wrong)}. בקבוצות יש מספר שונה של נתונים, ולכן זה לא נכון.`, wrong: r2(wrong) }),
      P(`אפשר לדעת מה החציון של כל ${c.all || 'הנתונים'} יחד?`, ch, ch.options[ch.correct], 'לא. חסרים הנתונים עצמם.', 'מה צריך כדי למצוא חציון?',
        [{ did: 'לחציון צריך את כל הנתונים בסדר', why: 'יש לנו רק סכומים וכמויות. אי אפשר לדעת מי באמצע.' }],
        { text: 'חושבים שהחציון שווה לממוצע. אלה שני מדדים שונים.', wrong: trapIdx })
    ];
    return { tpl: c.id, text: fill(c.t, { n1: mk('pct', n1), n2: mk('pct', n2), m1: mk('key', m1), m2: mk('key', m2) }), visual: null,
      idea: 'ממוצע משותף = (סכום 1 + סכום 2) : (כמות 1 + כמות 2)', parts,
      check: `${n(M)} נמצא בין ${Math.min(m1, m2)} ל־${Math.max(m1, m2)}, קרוב יותר לממוצע של הקבוצה הגדולה.`, data: { n1, n2, m1, m2 } };
  }

  function b_best(topic, r, used) {
    const c = pickCtx(r, topic.ctx.best, used);
    let vals;
    if (c.v === 'outlier') {
      const k = 7;
      const base = randList(r, c, k - 2, true); if (!base) return null;
      const lo = Math.min(...base); base.push(lo);
      const s0 = sum(base);
      const Xs = range(c.xlo, c.xhi, 1).filter(X => (s0 + X) % k === 0);
      if (!Xs.length) return null;
      vals = r.shuffle(base.concat([r.pick(Xs)]));
    } else if (c.v === 'mode') {
      const k = r.int(9, 11); const pool = range(c.lo, c.hi, 1);
      const m = r.pick(pool.slice(1, -1));
      vals = [m, m, m, m];
      while (vals.length < k) { const v = r.pick(pool); if (v !== m && vals.filter(u => u === v).length < 2) vals.push(v); }
      vals = r.shuffle(vals);
      if (Number.isInteger(mean(vals)) || !nice2(mean(vals))) return null;
    } else {
      const k = r.pick([8, 10]); const pool = range(c.lo, c.hi, 1);
      vals = []; for (let i = 0; i < k; i++) vals.push(r.pick(pool));
      const lo = Math.min(...vals); vals.push(lo, lo); vals = r.shuffle(vals);
      if (!nice1(mean(vals))) return null;
    }
    const M = mean(vals), Md = median(vals), Mo = mode(vals);
    if (Mo === null || !nice2(M) || !nice2(Md)) return null;
    if (M === Md || Md === Mo || M === Mo) return null;
    const key = c.v === 'outlier' ? 'median' : c.v === 'mode' ? 'mode' : 'mean';
    // בדיקות היגיון לכל גרסה
    if (key === 'median' && !(vals.filter(v => v > M).length === 1 && Mo === Math.min(...vals))) return null;
    if (key === 'mode' && Number.isInteger(M)) return null;
    if (key === 'mean' && Mo !== Math.min(...vals)) return null;
    const opts = {
      median: [{ k: 'median', t: 'החציון: הנתון הקיצוני לא מזיז אותו' }, { k: 'mean', t: 'הממוצע: הוא משתמש בכל הנתונים' }, { k: 'mode', t: 'השכיח: הוא חוזר הכי הרבה' }],
      mode: [{ k: 'mode', t: 'השכיח: המידה שהכי הרבה צריכים' }, { k: 'mean', t: `הממוצע: הוא מתחשב בכל השחקנים` }, { k: 'median', t: 'החציון: הוא באמצע' }],
      mean: [{ k: 'mean', t: `הממוצע: ממוצע · ${c.N} = הכמות לכולם` }, { k: 'mode', t: 'השכיח: מה שחוזר הכי הרבה' }, { k: 'median', t: 'החציון: הנתון שבאמצע' }]
    }[key];
    const trapK = { median: 'mean', mode: 'mean', mean: 'mode' }[key];
    const { ans: ch, trapIdx } = choice(r, opts, key, trapK);
    const ss = sorted(vals), k = vals.length;
    const whyBest = { median: `הממוצע ${n(M)} גדול מכל הנתונים חוץ מאחד, בגלל הנתון הקיצוני. השכיח ${n(Mo)} הוא הנתון הקטן ביותר.`,
      mode: `הממוצע ${n(M)} הוא מידה שלא קיימת. צריך את המידה שהכי הרבה שחקנים לובשים.`,
      mean: `ממוצע · ${c.N} נותן את הסך הכול. השכיח ${n(Mo)} הוא הנתון הקטן ביותר, ולפיו לא יהיה מספיק.` }[key];
    const parts = [
      P('מצאו את הממוצע, החציון והשכיח.', { kind: 'nums', fields: [{ label: 'ממוצע', value: r2(M) }, { label: 'חציון', value: Md }, { label: 'שכיח', value: Mo }] },
        `ממוצע ${n(M)}, חציון ${n(Md)}, שכיח ${n(Mo)}`, `${n(sum(vals))} : ${k} = ${n(M)}; חציון ${n(Md)}; שכיח ${n(Mo)}`, 'כל מדד בדרך שלו: סכום וחילוק, סידור, ספירה.',
        [{ did: 'ממוצע', why: `סכום ${n(sum(vals))} חלקי ${k} נתונים.`, rows: [{ cells: [FR([T(n(sum(vals)), 'part')], [T(k, 'pct')]), O('='), T(n(M), 'key')], res: 2 }] },
         { did: `מסדרים: חציון ${n(Md)}`, why: 'החציון הוא האמצע של הרשימה המסודרת.', vis: strip(ss, { hl: k % 2 ? [(k - 1) / 2] : [k / 2 - 1, k / 2] }) },
         { did: `שכיח: ${n(Mo)}`, why: 'הנתון שמופיע הכי הרבה פעמים.', vis: strip(vals, { hl: vals.map((v, i) => (v === Mo ? i : -1)).filter(i => i >= 0) }) }]),
      P(c.q, ch, ch.options[ch.correct], { median: `חציון ${n(Md)}`, mode: `שכיח ${n(Mo)}`, mean: `ממוצע ${n(M)}` }[key], 'חשבו מה צריך לדעת כדי להחליט, ואיזה מדד עונה על זה.',
        [{ did: { median: 'החציון', mode: 'השכיח', mean: 'הממוצע' }[key], why: whyBest }],
        { text: { median: 'בוחרים בממוצע כי הוא משתמש בכל הנתונים. נתון קיצוני מושך אותו רחוק.', mode: 'בוחרים בממוצע, אבל צריך מידה שקיימת באמת.', mean: 'בוחרים בשכיח כי הוא חוזר הכי הרבה. אבל צריך סך הכול.' }[key], wrong: trapIdx })
    ];
    return { tpl: c.id, text: `${c.intro} ${listTxt(vals)}.`, visual: strip(vals, { roles: allRole(k, 'whole') }), idea: 'בוחרים מדד לפי השאלה שרוצים לענות עליה', parts,
      check: 'לכל מדד יש יתרון. השאלה קובעת איזה מתאים.', data: { v: c.v, vals } };
  }

  const BUILD = { mean1: b_mean1, median1: b_median1, median2: b_median2, mode1: b_mode1, list3: b_list3, freqTable: b_freqTable, bars: b_bars, pie: b_pie,
    outlier: b_outlier, shift: b_shift, claim: b_claim, missing: b_missing, find5: b_find5, freqY: b_freqY, weighted: b_weighted, best: b_best };

  function gen(topic, level, seed, typeHint, used) {
    const r = S.rng(seed);
    const L = topic.levels[String(level)];
    const type = typeHint || r.pick(L.types);
    const fn = BUILD[type]; if (!fn) throw new Error('סוג שאלה לא מוכר: ' + type);
    for (let attempt = 0; attempt < 400; attempt++) {
      const q = fn(topic, r, used);
      if (!q) continue;
      q.kind = 'stats'; q.type = type; q.level = level; q.seed = seed; q.skill = (topic.skills || {})[type] || type;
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
  //   verify: חישוב שני ובלתי תלוי מהנתונים הגולמיים (פונקציות נפרדות)
  // =====================================================================
  const V = {
    sum(a) { let t = 0; for (let i = 0; i < a.length; i++) t += a[i]; return t; },
    mean(a) { return V.sum(a) / a.length; },
    // חציון בלי מיון: נתון x הוא אמצע אם לכל היותר חצי קטנים ממנו ולכל היותר חצי גדולים ממנו
    median(a) {
      const k = a.length, low = [], hi = [];
      const isMid = (x, pos) => { let less = 0, leq = 0; a.forEach(v => { if (v < x) less++; if (v <= x) leq++; }); return less < pos && leq >= pos; };
      const at = pos => a.find(x => isMid(x, pos));
      if (k % 2) return at((k + 1) / 2);
      return (at(k / 2) + at(k / 2 + 1)) / 2;
    },
    mode(a) { const o = {}; a.forEach(v => { o[v] = (o[v] || 0) + 1; }); const e = Object.entries(o).sort((x, y) => y[1] - x[1]); if (e[0][1] < 2 || (e[1] && e[1][1] === e[0][1])) return null; return Number(e[0][0]); },
    expand(vals, f) { const o = []; for (let i = 0; i < vals.length; i++) for (let j = 0; j < f[i]; j++) o.push(vals[i]); return o; }
  };

  // ציפייה לכל סעיף: {num} | {nums:[...]} | {key}
  function expect(q) {
    const d = q.data, t = q.type;
    const N = v => ({ num: v }), K = k => ({ key: k });
    switch (t) {
      case 'mean1': { const a = d.vals, M = V.mean(a); return [N(a.length), N(V.sum(a)), N(M), N(a.filter(v => v > M).length)]; }
      case 'median1': { const a = d.vals; return [N(a.length), N((a.length + 1) / 2), N(V.median(a)), N(a.filter(v => v > V.median(a)).length)]; }
      case 'median2': { const a = d.vals, k = a.length, s = a.slice().sort((x, y) => x - y); return [N(k), { nums: [s[k / 2 - 1], s[k / 2]] }, N(V.median(a))]; }
      case 'mode1': { const a = d.vals; return [N(a.filter(v => v === d.x).length), N(V.mode(a)), K('value')]; }
      case 'list3': { const a = d.vals; return [N(V.mean(a)), N(V.median(a)), N(V.mode(a))]; }
      case 'freqTable': { const a = V.expand(d.vals, d.freqs); return [N(a.length), N(V.mean(a)), N(V.median(a))]; }
      case 'bars': { const a = V.expand(d.vals, d.freqs); return [N(V.mode(a)), N(V.median(a)), N(V.mean(a))]; }
      case 'pie': { const y = 100 - V.sum(d.pcts.filter((p, i) => i !== d.yi)); let c = 0, md = null; for (let i = 0; i < d.vals.length; i++) { c += d.pcts[i]; if (c > 50) { md = d.vals[i]; break; } } return [N(y), N(md), N(d.kq * 100 / d.pcts[d.qi])]; }
      case 'outlier': { const a = d.vals, b = a.concat([d.X]); const dm = V.mean(b) - V.mean(a), dd = V.median(b) - V.median(a); return [N(V.mean(b)), K(dm > dd ? 'mean' : dd > dm ? 'median' : 'same')]; }
      case 'shift': { const f = v => (d.op === '+' ? v + d.a : d.op === '−' ? v - d.a : v * d.a); const b = d.vals.map(f); return [N(V.mean(b)), N(V.median(b))]; }
      case 'claim': {
        if (d.v === 'sameMean') { const ma = V.mean(d.A), mb = V.mean(d.B); return [{ nums: [ma, mb] }, K(ma === mb ? 'yes' : 'no')]; }
        if (d.v === 'addMode') { const a = V.expand(d.vals, d.freqs), f2 = d.freqs.slice(); f2[d.vi] += d.kk; const m0 = V.mode(a), m1 = V.mode(V.expand(d.vals, f2)); return [N(m0), K(m1 === m0 ? 'stay' : m1 === d.vals[d.vi] ? 'toV' : 'none')]; }
        const md = V.median(d.vals); return [N(md), K(d.vals.includes(md) ? 'yes' : 'no')];
      }
      case 'missing': { const tot = d.M * (d.known.length + 1); return [N(tot), N(tot - V.sum(d.known))]; }
      case 'find5': { const a = d.a; const ok = V.mode(a) === d.d && V.median(a) === d.m && V.mean(a) === d.M && Math.max(...a) - Math.min(...a) === d.R; return ok ? [N(5 * d.M), { nums: a.slice().sort((x, y) => x - y) }] : null; }
      case 'freqY': {
        const a = V.expand(d.vals, d.freqs);
        if (d.v === 'total') return [N(d.freqs[d.yi]), N(V.median(a))];
        if (d.v === 'mean') return V.mean(a) === d.M ? [N(d.freqs[d.yi]), N(V.median(a))] : null;
        const vy = d.vals[d.yi], md = y => { const f = d.freqs.slice(); f[d.yi] = y; return V.median(V.expand(d.vals, f)); };
        let ym = null; for (let y = 0; y <= 25; y++) if (md(y) === vy) { ym = y; break; }
        let stays = true; for (let y = ym; y <= 60; y++) if (md(y) !== vy) stays = false;
        return [N(ym), K(stays ? 'yes' : 'no')];
      }
      case 'weighted': return [N((d.n1 * d.m1 + d.n2 * d.m2) / (d.n1 + d.n2)), K('no')];
      case 'best': { const a = d.vals; return [{ nums: [r2(V.mean(a)), V.median(a), V.mode(a)] }, K({ outlier: 'median', mode: 'mode', mean: 'mean' }[d.v])]; }
    }
    return null;
  }

  function verify(q) {
    if (!q || !q.parts || !q.parts.length || q.parts.length > 4) return false;
    const ex = expect(q); if (!ex || ex.length !== q.parts.length) return false;
    const close = (a, b) => typeof a === 'number' && typeof b === 'number' && isFinite(a) && Math.abs(a - b) < 1e-6;
    for (let i = 0; i < ex.length; i++) {
      const p = q.parts[i], e = ex[i], A = p.answer;
      if (!A || !p.steps || !p.steps.length || p.steps.length > 3) return false;
      if (e.num !== undefined) {
        if (A.kind !== 'num' || !close(A.value, e.num) || !nice2(A.value)) return false;
        if (p.trap && (typeof p.trap.wrong !== 'number' || close(p.trap.wrong, A.value))) return false;
      } else if (e.nums) {
        if (A.kind !== 'nums' || A.fields.length !== e.nums.length) return false;
        if (!A.fields.every((f, j) => close(f.value, e.nums[j]) && nice2(f.value))) return false;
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
  S.ENGINES.stats = ENGINE;
  if (typeof module !== 'undefined' && module.exports) module.exports = ENGINE;
})(typeof window !== 'undefined' ? window : globalThis);
