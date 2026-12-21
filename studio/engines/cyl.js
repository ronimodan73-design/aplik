/* RONI AI STUDIO · מנוע גליל (cyl) — ערכה: רוני מודן · שחקים
   מנוע כללי לפי ENGINE-CONTRACT.md: שאלות על גליל (פריסה, מעטפת, שטח פנים, נפח, ליטרים,
   שאלות הפוכות, שינוי פי k, פיתגורס בתוך גליל, השוואת פחיות, גליל חלול, צורה מורכבת, מזיגה).
   תשובות עם π: value = המקדם של π. כל תשובה מחושבת שוב ב־verify בדרך נפרדת.
   בלי AI ובלי רשת: אותו זרע ⇒ אותה שאלה. */
(function (root) {
  'use strict';
  const S = root.STUDIO || (typeof require !== 'undefined' ? require('../core.js') : null);
  const n = S.n;
  const U = { cm: 'ס״מ', cm2: 'סמ״ר', cm3: 'סמ״ק', L: 'ליטר' };

  // ---------- עזרים ----------
  const T = (t, r) => (r ? { t: String(t), r } : { t: String(t) });
  const CUTPI = () => ({ t: 'π', r: 'pct', cut: true });
  const P = c => (c === 1 ? 'π' : n(c) + 'π');                 // 42 → 42π
  const mk = (role, v) => `⟦${role}|${v}⟧`;
  const row = (cells, res, intent) => { const o = { cells }; if (res !== undefined) o.res = res; if (intent) o.intent = intent; return o; };
  const frPi = (a, b) => ({ fr: [[T(n(a), 'pct'), CUTPI()], [T(n(b)), CUTPI()]], cut: true });   // aπ / bπ עם קו צמצום על π
  const fr = (a, b) => ({ fr: [[T(n(a), 'pct')], [T(n(b))]] });
  const piAns = (v, unit) => ({ kind: 'num', value: v, suffix: 'π', unit });
  const numAns = (v, unit) => (unit ? { kind: 'num', value: v, unit } : { kind: 'num', value: v });
  const r2 = v => Math.round(v * 100) / 100;
  const dec2 = v => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6;
  const isSq = v => Number.isInteger(Math.sqrt(v));
  const fill = (tpl, v) => tpl.replace(/\{(\w+)\}/g, (m, k) => (v[k] !== undefined ? v[k] : m));
  const cylVis = items => ({ kind: 'cyl', items, unit: U.cm });
  const netVis = (r, h, w, abcd) => ({ kind: 'net', r: String(r), h: String(h), w, unit: U.cm, abcd: !!abcd });
  const pickR = (r, rg) => { if (!rg) return null; const [lo, hi, st] = rg; const s = st || 1; return lo + s * r.int(0, Math.floor((hi - lo) / s)); };
  const piT = (c, unit) => `${P(c)} ${unit}`;

  function part(ask, answer, answerText, oneLine, hint, steps, trap) {
    return { ask, answer, answerText, oneLine, hint, steps, trap: trap || null };
  }
  function choice(r, opts, correctText, trapText) {   // מערבבים ושומרים את האינדקסים
    const o = r.shuffle(opts);
    return { a: { kind: 'choice', options: o, correct: o.indexOf(correctText) }, wrong: trapText ? o.indexOf(trapText) : -1 };
  }
  function trapOf(topic, key, vals, wrong) {
    const tpl = topic.traps && topic.traps[key];
    if (!tpl) return null;
    return { text: fill(tpl, vals), wrong };
  }

  // שורות חשבון שחוזרות
  const rowCirc = R => row([T('2π', 'pct'), T('·'), T(n(R), 'whole'), T('='), T(P(2 * R), 'key')], 4);
  const rowLat = (R, H) => row([T('2π', 'pct'), T('·'), T(n(R), 'whole'), T('·'), T(n(H), 'part'), T('='), T(P(2 * R * H), 'key')], 6);
  const rowBase = R => row([T('π', 'pct'), T('·'), T(n(R) + '²', 'whole'), T('='), T(P(R * R), 'key')], 4);
  const rowVol = (R, H) => row([T(P(R * R), 'pct'), T('·'), T(n(H), 'part'), T('='), T(P(R * R * H), 'key')], 4);
  const rowSum = (a, b, c) => (c === undefined
    ? row([T(P(a), 'pct'), T('+'), T(P(b), 'pct'), T('='), T(P(a + b), 'key')], 4)
    : row([T(P(a), 'pct'), T('+'), T(P(b), 'pct'), T('+'), T(P(c), 'pct'), T('='), T(P(a + b + c), 'key')], 6));
  const rowLit = V => row([T(P(V), 'pct'), T(':'), T('1000'), T('='), T(P(V / 1000), 'key')], 4);

  // צעדים קבועים
  const stCirc = (R, rect) => ({ did: `היקף הבסיס: 2π · ${n(R)} = ${P(2 * R)}`, why: rect ? 'היקף עיגול = 2πr. זה האורך של המלבן, כי הוא מתלפף מסביב לעיגול.' : 'היקף עיגול = 2πr. מציבים את הרדיוס, לא את הקוטר.', rows: [rowCirc(R)] });
  const stLat = (R, H, vis) => { const s = { did: 'מעטפת = היקף הבסיס · הגובה', why: 'פורשים את המעטפת למלבן: האורך הוא היקף הבסיס והרוחב הוא הגובה.', rows: [rowLat(R, H)] }; if (vis) s.vis = netVis(n(R), n(H), P(2 * R)); return s; };
  const stBase = R => ({ did: `שטח הבסיס: π · ${n(R)}² = ${P(R * R)}`, why: 'שטח עיגול = πr². כופלים את הרדיוס בעצמו, לא ב־2.', rows: [rowBase(R)] });
  const stVol = (R, H) => ({ did: 'נפח = שטח הבסיס · הגובה', why: 'מערימים שכבות בגודל הבסיס עד הגובה: V = πr²h.', rows: [rowVol(R, H)] });
  const stLit = V => ({ did: 'מחלקים ב־1000', why: 'בליטר יש 1000 סמ״ק, ולכן מספר הליטרים קטן פי 1000.', rows: [rowLit(V)] });

  // ---------- בוני שאלות לפי סוג ----------
  const B = {};

  // ★ מעטפת בצעדים קטנים (נתון קוטר)
  B['s-lat'] = (tp, c, r) => {
    const R = pickR(r, c.r), H = pickR(r, c.h), D = 2 * R;
    if (R < 3 || H === R) return null;
    const v = { d: mk('whole', n(D)), h: mk('part', n(H)) };
    const vals = { d: n(D), r: n(R), h: n(H) };
    return {
      data: { R, H, D }, text: fill(c.t, v), idea: 'מעטפת = 2πr · h',
      visual: cylVis([{ r: n(D), h: n(H), d: true }]),
      parts: [
        part('מה הרדיוס של הבסיס?', numAns(R, U.cm), `${n(R)} ${U.cm}`, `${n(D)} : 2 = ${n(R)}`, 'הרדיוס הוא חצי מהקוטר.',
          [{ did: 'חילקנו את הקוטר ב־2', why: 'הקוטר עובר מקצה לקצה דרך המרכז. הרדיוס הוא רק מהמרכז לשפה, חצי.', rows: [row([T(n(D), 'whole'), T(':'), T('2'), T('='), T(n(R), 'key')], 4)], vis: cylVis([{ r: n(R), h: n(H) }]) }],
          trapOf(tp, 'diam', vals, D)),
        part('מה היקף הבסיס? (היקף = 2πr)', piAns(2 * R, U.cm), piT(2 * R, U.cm), `2π · ${n(R)} = ${P(2 * R)}`, 'מציבים את הרדיוס בנוסחה 2πr.',
          [stCirc(R, true)], trapOf(tp, 'circD', Object.assign({ T: P(2 * D) }, vals), 2 * D)),
        part('פורשים את המעטפת ומקבלים מלבן. אורכו הוא היקף הבסיס ורוחבו הוא הגובה. מה שטח המלבן?', piAns(2 * R * H, U.cm2), piT(2 * R * H, U.cm2),
          `${P(2 * R)} · ${n(H)} = ${P(2 * R * H)}`, 'שטח מלבן = אורך · רוחב.',
          [{ did: 'פרשנו את המעטפת', why: 'הנייר מתלפף מסביב לבסיס, ולכן אורך המלבן הוא בדיוק היקף הבסיס.', vis: netVis(n(R), n(H), P(2 * R)) },
            { did: 'כפלנו אורך · רוחב', why: 'שטח מלבן = אורך · רוחב. זה שטח המעטפת.', rows: [row([T(P(2 * R), 'pct'), T('·'), T(n(H), 'part'), T('='), T(P(2 * R * H), 'key')], 4)] }],
          trapOf(tp, 'latVol', Object.assign({ T: P(R * R * H) }, vals), R * R * H))
      ],
      check: `בדיקה בנוסחה: 2πrh = 2π · ${n(R)} · ${n(H)} = ${P(2 * R * H)}. יצא אותו דבר.`
    };
  };

  // ★ שטח פנים בצעדים קטנים
  B['s-total'] = (tp, c, r) => {
    const R = pickR(r, c.r), H = pickR(r, c.h);
    if (R < 3 || H === R) return null;
    const b = R * R, lat = 2 * R * H;
    const vals = { r: n(R), h: n(H) };
    return {
      data: { R, H }, text: fill(c.t, { r: mk('whole', n(R)), h: mk('part', n(H)) }), idea: 'שטח פנים = 2 בסיסים + מעטפת',
      visual: cylVis([{ r: n(R), h: n(H) }]),
      parts: [
        part('מה השטח של בסיס אחד? (שטח עיגול = πr²)', piAns(b, U.cm2), piT(b, U.cm2), `π · ${n(R)}² = ${P(b)}`, 'כופלים את הרדיוס בעצמו, ואז ב־π.',
          [stBase(R)], trapOf(tp, 'sq', Object.assign({ T: P(2 * R) }, vals), 2 * R)),
        part('לגליל יש שני בסיסים. מה השטח של שניהם יחד?', piAns(2 * b, U.cm2), piT(2 * b, U.cm2), `2 · ${P(b)} = ${P(2 * b)}`, 'שני עיגולים זהים: למטה ולמעלה.',
          [{ did: 'כפלנו ב־2', why: 'יש בסיס למטה ובסיס למעלה, ושניהם באותו גודל.', rows: [row([T('2'), T('·'), T(P(b), 'pct'), T('='), T(P(2 * b), 'key')], 4)], vis: netVis(n(R), n(H), P(2 * R)) }],
          trapOf(tp, 'oneBase', Object.assign({ T: P(b) }, vals), b)),
        part('מה שטח המעטפת? (מעטפת = 2πrh)', piAns(lat, U.cm2), piT(lat, U.cm2), `2π · ${n(R)} · ${n(H)} = ${P(lat)}`, 'היקף הבסיס כפול הגובה.',
          [stCirc(R, true), stLat(R, H)], trapOf(tp, 'no2', Object.assign({ T: P(R * H) }, vals), R * H)),
        part('מה שטח הפנים של כל הגליל?', piAns(2 * b + lat, U.cm2), piT(2 * b + lat, U.cm2), `${P(2 * b)} + ${P(lat)} = ${P(2 * b + lat)}`, 'מחברים את שני הבסיסים ואת המעטפת.',
          [{ did: 'חיברנו בסיסים + מעטפת', why: 'שטח הפנים הוא כל הפריסה: שני העיגולים והמלבן.', rows: [rowSum(2 * b, lat)] }],
          trapOf(tp, 'oneBase', Object.assign({ T: P(b + lat) }, vals), b + lat))
      ]
    };
  };

  // ★ נפח בצעדים קטנים (נתון קוטר)
  B['s-vol'] = (tp, c, r) => {
    const R = pickR(r, c.r), H = pickR(r, c.h), D = 2 * R;
    if (R < 3 || H === R) return null;
    const V = R * R * H;
    const lit = c.lit && V % 10 === 0;
    if (c.lit && !lit) return null;
    const vals = { d: n(D), r: n(R), h: n(H) };
    const parts = [
      part('מה הרדיוס של הבסיס?', numAns(R, U.cm), `${n(R)} ${U.cm}`, `${n(D)} : 2 = ${n(R)}`, 'הרדיוס הוא חצי מהקוטר.',
        [{ did: 'חילקנו את הקוטר ב־2', why: 'הרדיוס הולך מהמרכז לשפה, והוא חצי מהקוטר.', rows: [row([T(n(D), 'whole'), T(':'), T('2'), T('='), T(n(R), 'key')], 4)], vis: cylVis([{ r: n(R), h: n(H) }]) }],
        trapOf(tp, 'diam', vals, D)),
      part('מה שטח הבסיס? (שטח עיגול = πr²)', piAns(R * R, U.cm2), piT(R * R, U.cm2), `π · ${n(R)}² = ${P(R * R)}`, 'כופלים את הרדיוס בעצמו.',
        [stBase(R)], trapOf(tp, 'sq', Object.assign({ T: P(2 * R) }, vals), 2 * R)),
      part('הנפח = שטח הבסיס · הגובה. מה הנפח?', piAns(V, U.cm3), piT(V, U.cm3), `${P(R * R)} · ${n(H)} = ${P(V)}`, 'כופלים את שטח הבסיס בגובה.',
        [stVol(R, H)], trapOf(tp, 'volLat', Object.assign({ T: P(2 * R * H) }, vals), 2 * R * H))
    ];
    if (lit) parts.push(part('כמה ליטרים זה? (1 ליטר = 1000 סמ״ק)', piAns(V / 1000, U.L), piT(V / 1000, U.L), `${P(V)} : 1000 = ${P(V / 1000)}`, 'בכל ליטר יש 1000 סמ״ק.',
      [stLit(V)], trapOf(tp, 'liter', Object.assign({ T: P(V / 100) }, vals), r2(V / 100))));
    return { data: { R, H, D, lit }, text: fill(c.t, { d: mk('whole', n(D)), h: mk('part', n(H)) }), idea: 'נפח = πr² · h', visual: cylVis([{ r: n(D), h: n(H), d: true }]), parts };
  };

  // ★ פריסה בצעדים קטנים
  const NET1 = ['להיקף העיגול', 'לרדיוס העיגול', 'לקוטר העיגול'];
  B['s-net'] = (tp, c, r) => {
    const R = pickR(r, c.r), H = pickR(r, c.h);
    if (R < 3 || H === R) return null;
    const vals = { r: n(R), h: n(H) };
    const ch = choice(r, NET1, NET1[0], NET1[2]);
    return {
      data: { R, H }, text: fill(c.t, { r: mk('whole', n(R)), h: mk('part', n(H)) }), idea: 'AB = היקף הבסיס = 2πr',
      visual: netVis(n(R), n(H), '?', true),
      parts: [
        part('הצלע AB של המלבן מתלפפת מסביב לעיגול. לאיזה אורך היא שווה?', ch.a, 'להיקף העיגול', 'AB = היקף הבסיס', 'דמיינו שמגלגלים את המלבן סביב העיגול.',
          [{ did: 'גלגלנו את המלבן סביב העיגול', why: 'AB עוטפת את כל השפה של העיגול פעם אחת, ולכן היא שווה להיקף שלו.' }],
          trapOf(tp, 'netD', vals, ch.wrong)),
        part('חשבו את אורך AB. (היקף = 2πr)', piAns(2 * R, U.cm), piT(2 * R, U.cm), `2π · ${n(R)} = ${P(2 * R)}`, 'מציבים את הרדיוס בנוסחת ההיקף.',
          [Object.assign(stCirc(R, true), { vis: netVis(n(R), n(H), P(2 * R), true) })], trapOf(tp, 'circArea', Object.assign({ T: P(R * R) }, vals), R * R)),
        part('מה שטח המלבן ABCD?', piAns(2 * R * H, U.cm2), piT(2 * R * H, U.cm2), `${P(2 * R)} · ${n(H)} = ${P(2 * R * H)}`, 'אורך AB כפול AD.',
          [{ did: 'AB · AD', why: 'AD הוא גובה הגליל. שטח המלבן הוא שטח המעטפת.', rows: [row([T(P(2 * R), 'pct'), T('·'), T(n(H), 'part'), T('='), T(P(2 * R * H), 'key')], 4)] }],
          trapOf(tp, 'netR', Object.assign({ T: P(R * H) }, vals), R * H)),
        part('מה השטח של שני העיגולים יחד?', piAns(2 * R * R, U.cm2), piT(2 * R * R, U.cm2), `2 · π · ${n(R)}² = ${P(2 * R * R)}`, 'שטח עיגול אחד, ואז כפול 2.',
          [stBase(R), { did: 'כפלנו ב־2', why: 'בפריסה יש שני עיגולים זהים.', rows: [row([T('2'), T('·'), T(P(R * R), 'pct'), T('='), T(P(2 * R * R), 'key')], 4)] }],
          trapOf(tp, 'oneBase', Object.assign({ T: P(R * R) }, vals), R * R))
      ]
    };
  };

  // ★★ מעטפת ושטח לכיסוי (עם מכסה או בלי)
  B['lat-total'] = (tp, c, r) => {
    const R = pickR(r, c.r), H = pickR(r, c.h);
    if (R < 3 || H === R) return null;
    const b = R * R, lat = 2 * R * H, area = (c.open ? b : 2 * b) + lat;
    const vals = { r: n(R), h: n(H) };
    const st2 = c.open
      ? [stBase(R), { did: 'בסיס אחד + מעטפת', why: 'אין מכסה למעלה, ולכן סופרים רק בסיס אחד.', rows: [rowSum(b, lat)] }]
      : [stBase(R), { did: 'שני בסיסים + מעטפת', why: 'מכסים את כל הגליל: למטה, למעלה ומסביב.', rows: [rowSum(2 * b, lat)] }];
    return {
      data: { R, H, open: !!c.open }, text: fill(c.t, { r: mk('whole', n(R)), h: mk('part', n(H)) }), idea: c.open ? 'בלי מכסה: בסיס אחד + 2πrh' : 'שטח פנים = 2πr² + 2πrh',
      visual: cylVis([{ r: n(R), h: n(H) }]),
      parts: [
        part('מה שטח המעטפת?', piAns(lat, U.cm2), piT(lat, U.cm2), `2π · ${n(R)} · ${n(H)} = ${P(lat)}`, 'מעטפת = 2πrh.',
          [stLat(R, H, true)], trapOf(tp, 'latVol', Object.assign({ T: P(R * R * H) }, vals), R * R * H)),
        part(c.q2, piAns(area, U.cm2), piT(area, U.cm2), c.open ? `${P(b)} + ${P(lat)} = ${P(area)}` : `${P(2 * b)} + ${P(lat)} = ${P(area)}`,
          c.open ? 'בדקו: כמה בסיסים צריך לכסות?' : 'שני בסיסים ועוד המעטפת.', st2,
          c.open ? trapOf(tp, 'open', Object.assign({ T: P(2 * b + lat) }, vals), 2 * b + lat) : trapOf(tp, 'oneBase', Object.assign({ T: P(b + lat) }, vals), b + lat))
      ],
      check: `השטח בסעיף השני גדול משטח המעטפת, כי הוספנו ${c.open ? 'בסיס' : 'בסיסים'}.`
    };
  };

  // ★★ נפח וליטרים
  B['vol-liters'] = (tp, c, r) => {
    const R = pickR(r, c.r), H = pickR(r, c.h);
    if (R < 3 || H === R) return null;
    const V = R * R * H;
    if (V % 10) return null;
    const vals = { r: n(R), h: n(H) };
    return {
      data: { R, H }, text: fill(c.t, { r: mk('whole', n(R)), h: mk('part', n(H)) }), idea: '1 ליטר = 1000 סמ״ק',
      visual: cylVis([{ r: n(R), h: n(H) }]),
      parts: [
        part('מה הנפח בסמ״ק?', piAns(V, U.cm3), piT(V, U.cm3), `π · ${n(R)}² · ${n(H)} = ${P(V)}`, 'נפח = πr²h.',
          [stBase(R), stVol(R, H)], trapOf(tp, 'volLat', Object.assign({ T: P(2 * R * H) }, vals), 2 * R * H)),
        part('כמה ליטרים נכנסים בו?', piAns(V / 1000, U.L), piT(V / 1000, U.L), `${P(V)} : 1000 = ${P(V / 1000)}`, '1 ליטר = 1000 סמ״ק.',
          [stLit(V)], trapOf(tp, 'liter', Object.assign({ T: P(V / 100) }, vals), r2(V / 100)))
      ]
    };
  };

  // ★★ נתון קוטר: מעטפת ונפח
  B['diam'] = (tp, c, r) => {
    const R = pickR(r, c.r), H = pickR(r, c.h), D = 2 * R;
    if (R < 3 || H === R) return null;
    const vals = { d: n(D), r: n(R), h: n(H) };
    return {
      data: { R, H, D }, text: fill(c.t, { d: mk('whole', n(D)), h: mk('part', n(H)) }), idea: 'רדיוס = קוטר : 2',
      visual: cylVis([{ r: n(D), h: n(H), d: true }]),
      parts: [
        part(c.q1, piAns(2 * R * H, U.cm2), piT(2 * R * H, U.cm2), `2π · ${n(R)} · ${n(H)} = ${P(2 * R * H)}`, 'קודם מוצאים את הרדיוס.',
          [{ did: `רדיוס = ${n(D)} : 2 = ${n(R)}`, why: 'בנוסחה יש רדיוס, והנתון הוא קוטר. הרדיוס הוא חצי מהקוטר.', vis: cylVis([{ r: n(R), h: n(H) }]) }, stLat(R, H)],
          trapOf(tp, 'diam2', Object.assign({ T: P(2 * D * H) }, vals), 2 * D * H)),
        part(c.q2, piAns(R * R * H, U.cm3), piT(R * R * H, U.cm3), `π · ${n(R)}² · ${n(H)} = ${P(R * R * H)}`, 'נפח = πr²h, עם הרדיוס.',
          [stBase(R), stVol(R, H)], trapOf(tp, 'diam2', Object.assign({ T: P(D * D * H) }, vals), D * D * H))
      ]
    };
  };

  // ★★ הרבה גלילים: נפח של אחד, של כולם, בליטרים
  B['many'] = (tp, c, r) => {
    const R = pickR(r, c.r), H = pickR(r, c.h), N = pickR(r, c.N);
    if (R < 2 || H === R) return null;
    const V = R * R * H, VN = V * N;
    if (VN % 10) return null;
    const vals = { r: n(R), h: n(H), N: n(N) };
    return {
      data: { R, H, N }, text: fill(c.t, { r: mk('whole', n(R)), h: mk('part', n(H)), N: mk('pct', n(N)) }), idea: 'נפח של אחד · מספר הגלילים',
      visual: cylVis([{ r: n(R), h: n(H) }]),
      parts: [
        part(c.q1, piAns(V, U.cm3), piT(V, U.cm3), `π · ${n(R)}² · ${n(H)} = ${P(V)}`, 'נפח = πr²h.',
          [stBase(R), stVol(R, H)], trapOf(tp, 'volLat', Object.assign({ T: P(2 * R * H) }, vals), 2 * R * H)),
        part(`מה הנפח של כל ה־${n(N)} יחד, בסמ״ק?`, piAns(VN, U.cm3), piT(VN, U.cm3), `${P(V)} · ${n(N)} = ${P(VN)}`, 'כופלים את הנפח של אחד במספר.',
          [{ did: `כפלנו ב־${n(N)}`, why: 'כל אחד מכיל אותו נפח, ולכן כופלים במספר שלהם.', rows: [row([T(P(V), 'pct'), T('·'), T(n(N)), T('='), T(P(VN), 'key')], 4)] }]),
        part('כמה ליטרים צריך לכולם?', piAns(VN / 1000, U.L), piT(VN / 1000, U.L), `${P(VN)} : 1000 = ${P(VN / 1000)}`, '1 ליטר = 1000 סמ״ק.',
          [stLit(VN)], trapOf(tp, 'liter', Object.assign({ T: P(VN / 100) }, vals), r2(VN / 100)))
      ]
    };
  };

  // ★★★ שאלה הפוכה: מוצאים r או h
  B['back'] = (tp, c, r) => {
    const R = pickR(r, c.r), H = pickR(r, c.h);
    if (R < 3 || H === R) return null;
    const L = 2 * R * H, V = R * R * H;
    const vals = { r: n(R), h: n(H), L: P(L), V: P(V) };
    const mv = { r: mk('whole', n(R)), h: mk('part', n(H)), L: mk('pct', P(L)), V: mk('pct', P(V)) };
    let p1, p2, idea, vis;
    if (c.v === 'a') {          // מעטפת + גובה → רדיוס
      idea = 'r = מעטפת : 2πh'; vis = cylVis([{ r: '?', h: n(H) }]);
      p1 = part(c.q1, numAns(R, U.cm), `${n(R)} ${U.cm}`, `2π · r · ${n(H)} = ${P(L)} ⇒ r = ${n(R)}`, 'כתבו את נוסחת המעטפת והציבו את מה שידוע.',
        [{ did: 'כתבנו משוואה', why: 'מעטפת = 2πrh. ידועים המעטפת והגובה, חסר r.', rows: [row([T('2π', 'pct'), T('·'), T('r', 'key'), T('·'), T(n(H), 'part'), T('='), T(P(L), 'pct')]), row([T(P(2 * H), 'pct'), T('·'), T('r', 'key'), T('='), T(P(L), 'pct')], undefined, ': ' + P(2 * H))] },
          { did: `חילקנו ב־${P(2 * H)}`, why: 'החילוק מבטל את הכפל, ו־r נשאר לבד. ה־π מצטמצם.', rows: [row([T('r', 'key'), T('='), frPi(L, 2 * H), T('='), T(n(R), 'key')], 4)], vis: cylVis([{ r: n(R), h: n(H) }]) }],
        trapOf(tp, 'backNo2', Object.assign({ T: n(2 * R) }, vals), 2 * R));
      p2 = part(c.q2, piAns(V, U.cm3), piT(V, U.cm3), `π · ${n(R)}² · ${n(H)} = ${P(V)}`, 'עכשיו ידוע הרדיוס. נפח = πr²h.', [stBase(R), stVol(R, H)]);
    } else if (c.v === 'b') {   // מעטפת + רדיוס → גובה
      idea = 'h = מעטפת : 2πr'; vis = cylVis([{ r: n(R), h: '?' }]);
      p1 = part(c.q1, numAns(H, U.cm), `${n(H)} ${U.cm}`, `2π · ${n(R)} · h = ${P(L)} ⇒ h = ${n(H)}`, 'כתבו את נוסחת המעטפת והציבו את מה שידוע.',
        [{ did: 'כתבנו משוואה', why: 'מעטפת = 2πrh. ידועים המעטפת והרדיוס, חסר h.', rows: [row([T('2π', 'pct'), T('·'), T(n(R), 'whole'), T('·'), T('h', 'key'), T('='), T(P(L), 'pct')]), row([T(P(2 * R), 'pct'), T('·'), T('h', 'key'), T('='), T(P(L), 'pct')], undefined, ': ' + P(2 * R))] },
          { did: `חילקנו ב־${P(2 * R)}`, why: 'החילוק מבטל את הכפל, ו־h נשאר לבד. ה־π מצטמצם.', rows: [row([T('h', 'key'), T('='), frPi(L, 2 * R), T('='), T(n(H), 'key')], 4)], vis: cylVis([{ r: n(R), h: n(H) }]) }],
        trapOf(tp, 'backNo2', Object.assign({ T: n(2 * H) }, vals), 2 * H));
      p2 = part(c.q2, piAns(V, U.cm3), piT(V, U.cm3), `π · ${n(R)}² · ${n(H)} = ${P(V)}`, 'עכשיו ידוע הגובה. נפח = πr²h.', [stBase(R), stVol(R, H)]);
    } else if (c.v === 'c') {   // נפח + רדיוס → גובה
      idea = 'h = נפח : πr²'; vis = cylVis([{ r: n(R), h: '?' }]);
      p1 = part(c.q1, numAns(H, U.cm), `${n(H)} ${U.cm}`, `π · ${n(R)}² · h = ${P(V)} ⇒ h = ${n(H)}`, 'כתבו את נוסחת הנפח והציבו את מה שידוע.',
        [{ did: 'כתבנו משוואה', why: 'נפח = πr²h. ידועים הנפח והרדיוס, חסר h.', rows: [row([T('π', 'pct'), T('·'), T(n(R) + '²', 'whole'), T('·'), T('h', 'key'), T('='), T(P(V), 'pct')]), row([T(P(R * R), 'pct'), T('·'), T('h', 'key'), T('='), T(P(V), 'pct')], undefined, ': ' + P(R * R))] },
          { did: `חילקנו ב־${P(R * R)}`, why: 'החילוק מבטל את הכפל בשטח הבסיס, ו־h נשאר לבד.', rows: [row([T('h', 'key'), T('='), frPi(V, R * R), T('='), T(n(H), 'key')], 4)], vis: cylVis([{ r: n(R), h: n(H) }]) }],
        trapOf(tp, 'backSq', Object.assign({ T: n(r2(V / (2 * R))) }, vals), r2(V / (2 * R))));
      p2 = part(c.q2, piAns(L, U.cm2), piT(L, U.cm2), `2π · ${n(R)} · ${n(H)} = ${P(L)}`, 'מעטפת = 2πrh.', [stLat(R, H, true)]);
    } else {                    // נפח + גובה → רדיוס
      idea = 'r² = נפח : πh'; vis = cylVis([{ r: '?', h: n(H) }]);
      p1 = part(c.q1, numAns(R, U.cm), `${n(R)} ${U.cm}`, `π · r² · ${n(H)} = ${P(V)} ⇒ r² = ${n(R * R)} ⇒ r = ${n(R)}`, 'מוצאים קודם את r², ואז שואלים: איזה מספר כפול עצמו נותן אותו?',
        [{ did: 'כתבנו משוואה', why: 'נפח = πr²h. ידועים הנפח והגובה, חסר r.', rows: [row([T(P(H), 'pct'), T('·'), T('r²', 'key'), T('='), T(P(V), 'pct')], undefined, ': ' + P(H))] },
          { did: `חילקנו ב־${P(H)}`, why: 'כך r² נשאר לבד.', rows: [row([T('r²', 'key'), T('='), frPi(V, H), T('='), T(n(R * R))], 4)] },
          { did: `הוצאנו שורש: r = ${n(R)}`, why: `${n(R)} · ${n(R)} = ${n(R * R)}. רדיוס הוא אורך, ולכן חיובי.`, rows: [row([T('r', 'key'), T('='), T('√' + n(R * R)), T('='), T(n(R), 'key')], 4)], vis: cylVis([{ r: n(R), h: n(H) }]) }],
        trapOf(tp, 'noRoot', Object.assign({ T: n(R * R) }, vals), R * R));
      p2 = part(c.q2, piAns(2 * R, U.cm), piT(2 * R, U.cm), `2π · ${n(R)} = ${P(2 * R)}`, 'היקף = 2πr.', [stCirc(R)]);
    }
    return { data: { R, H, v: c.v }, text: fill(c.t, mv), idea, visual: vis, parts: [p1, p2] };
  };

  // ★★★ שינוי פי k
  const SC = {
    h: k => ({ ok: `לא. הבסיסים לא השתנו, ולכן שטח הפנים גדל פחות מפי ${k}`, tr: `כן. גם המעטפת וגם הבסיסים גדלים פי ${k}`, x: `לא. שטח הפנים גדל פי ${k * k}` }),
    r: k => ({ ok: `לא. הבסיסים גדלים פי ${k * k}, ולכן שטח הפנים גדל יותר מפי ${k}`, tr: `כן. הכול גדל פי ${k}, כמו המעטפת`, x: `לא. שטח הפנים גדל בדיוק פי ${k * k}` }),
    v: k => ({ ok: `להגדיל את הרדיוס פי ${k}, או את הגובה פי ${k * k}`, tr: `להגדיל את הרדיוס פי ${k * k}`, x: `להגדיל את הגובה פי ${k}` })
  };
  B['scale'] = (tp, c, r) => {
    const R = pickR(r, c.r), H = pickR(r, c.h), k = r.pick([2, 3]);
    if (H === R) return null;
    const mv = { r: mk('whole', n(R)), h: mk('part', n(H)), k: mk('pct', n(k)) };
    const vals = { r: n(R), h: n(H), k: n(k), k2: n(k * k) };
    let p1, p2, idea, vis;
    if (c.v === 'h' || c.v === 'r') {
      const R2 = c.v === 'r' ? k * R : R, H2 = c.v === 'h' ? k * H : H;
      const L1 = 2 * R * H, L2 = 2 * R2 * H2;
      vis = cylVis([{ r: n(R), h: n(H), label: 'לפני' }, { r: n(R2), h: n(H2), label: 'אחרי' }]);
      idea = c.v === 'h' ? 'h פי k ⇐ מעטפת פי k' : 'r פי k ⇐ מעטפת פי k, בסיס פי k²';
      p1 = part('פי כמה גדל שטח המעטפת?', numAns(k), `פי ${n(k)}`, `${P(L2)} : ${P(L1)} = ${n(k)}`, 'חשבו את המעטפת לפני ואחרי, וחלקו.',
        [{ did: 'מעטפת לפני ואחרי', why: `מעטפת = 2πrh. רק ${c.v === 'h' ? 'h' : 'r'} גדל פי ${n(k)}, ולכן גם המעטפת פי ${n(k)}.`, rows: [rowLat(R, H), rowLat(R2, H2)] },
          { did: 'חילקנו אחרי : לפני', why: 'פי כמה? מחלקים את החדש בישן. ה־π מצטמצם.', rows: [row([frPi(L2, L1), T('='), T(n(k), 'key')], 2)] }],
        c.v === 'r' ? trapOf(tp, 'scaleR', vals, k * k) : trapOf(tp, 'scaleH', vals, 1));
      const o = SC[c.v](k), ch = choice(r, [o.ok, o.tr, o.x], o.ok, o.tr);
      const T1 = 2 * R * R + L1, T2 = 2 * R2 * R2 + L2, tq = r2(T2 / T1);
      vals.why = c.v === 'h' ? 'הבסיסים לא תלויים בגובה, ולכן הם לא גדלים' : `הבסיסים גדלים פי ${n(k * k)}`;
      p2 = part(`בכיתה טוענים: גם שטח הפנים כולו גדל פי ${n(k)}. צודקים?`, ch.a, o.ok, `${P(T1)} → ${P(T2)}, ${Math.abs(tq - T2 / T1) < 1e-9 ? '' : 'בערך '}פי ${n(tq)}`, 'שטח הפנים = 2 בסיסים + מעטפת. מה קורה לבסיסים?',
        [{ did: 'שטח פנים לפני ואחרי', why: c.v === 'h' ? 'הבסיסים לא תלויים בגובה. רק המעטפת גדלה.' : `שטח עיגול = πr². כשהרדיוס פי ${n(k)}, הבסיס פי ${n(k * k)}.`, rows: [rowSum(2 * R * R, L1), rowSum(2 * R2 * R2, L2)] }],
        trapOf(tp, 'claim', vals, ch.wrong));
    } else {
      const V1 = R * R * H, V2 = k * k * V1;
      vis = cylVis([{ r: n(R), h: n(H), label: 'לפני' }, { r: n(k * R), h: n(H), label: 'אחרי' }]);
      idea = 'r פי k ⇐ נפח פי k²';
      p1 = part('פי כמה גדל הנפח?', numAns(k * k), `פי ${n(k * k)}`, `${P(V2)} : ${P(V1)} = ${n(k * k)}`, 'חשבו את הנפח לפני ואחרי, וחלקו.',
        [{ did: 'נפח לפני ואחרי', why: 'נפח = πr²h. הרדיוס מופיע פעמיים בכפל (r · r).', rows: [rowVol(R, H), rowVol(k * R, H)] },
          { did: 'חילקנו אחרי : לפני', why: `${n(k)} · ${n(k)} = ${n(k * k)}, כי r² = r · r.`, rows: [row([frPi(V2, V1), T('='), T(n(k * k), 'key')], 2)] }],
        trapOf(tp, 'scaleV', vals, k));
      const o = SC.v(k), ch = choice(r, [o.ok, o.tr, o.x], o.ok, o.tr);
      p2 = part(`רוצים כלי חדש שנפחו פי ${n(k * k)} מהמקורי. איזו דרך מתאימה?`, ch.a, o.ok, `r · ${n(k)} ⇒ V · ${n(k * k)} ; h · ${n(k * k)} ⇒ V · ${n(k * k)}`, 'בדקו כל הצעה: מה קורה ל־r² ומה קורה ל־h?',
        [{ did: 'בדקנו את שתי הדרכים', why: `רדיוס פי ${n(k)} נותן r² פי ${n(k * k)}. גובה פי ${n(k * k)} נותן נפח פי ${n(k * k)}.`, rows: [rowVol(k * R, H), rowVol(R, k * k * H)] }],
        trapOf(tp, 'tank', vals, ch.wrong));
    }
    return { data: { R, H, k, v: c.v }, text: fill(c.t, mv), idea, visual: vis, parts: [p1, p2] };
  };

  // ★★★ התאמת פריסה לגליל
  B['netmatch'] = (tp, c, r) => {
    const R = pickR(r, c.r), H = pickR(r, c.h);
    if (R < 2 || H === R || H === 2 * R) return null;
    const ok = `רדיוס ${n(R)}, גובה ${n(H)}`, tr = `רדיוס ${n(2 * R)}, גובה ${n(H)}`, sw = `רדיוס ${n(H)}, גובה ${n(R)}`;
    const ch = choice(r, [ok, tr, sw], ok, tr);
    const vals = { r: n(R), h: n(H), W: P(2 * R) };
    return {
      data: { R, H }, text: fill(c.t, { W: mk('pct', P(2 * R)), h: mk('part', n(H)) }), idea: 'AB = 2πr ⇐ r = AB : 2π',
      visual: netVis('?', n(H), P(2 * R), true),
      parts: [
        part('לאיזה גליל מתאימה הפריסה?', ch.a, ok, `2πr = ${P(2 * R)} ⇒ r = ${n(R)} ; h = AD = ${n(H)}`, 'AB מתלפפת סביב העיגול, ולכן AB = 2πr.',
          [{ did: 'AB = היקף הבסיס', why: 'המלבן מתלפף סביב העיגול, ולכן אורכו שווה להיקף הבסיס 2πr.', rows: [row([T('2π', 'pct'), T('·'), T('r', 'key'), T('='), T(P(2 * R), 'pct')], undefined, ': 2π')] },
            { did: `חילקנו ב־2π: r = ${n(R)}`, why: 'ה־π מצטמצם, ונשאר רדיוס. AD הוא הגובה.', rows: [row([T('r', 'key'), T('='), frPi(2 * R, 2), T('='), T(n(R), 'key')], 4)], vis: cylVis([{ r: n(R), h: n(H) }]) }],
          trapOf(tp, 'match', vals, ch.wrong)),
        part('מה הנפח של הגליל?', piAns(R * R * H, U.cm3), piT(R * R * H, U.cm3), `π · ${n(R)}² · ${n(H)} = ${P(R * R * H)}`, 'נפח = πr²h.', [stBase(R), stVol(R, H)])
      ]
    };
  };

  // ★★★ המלבן ABCD בחתך לאורך הגליל (AB קוטר, BC גובה)
  B['axial'] = (tp, c, r) => {
    const R = pickR(r, c.r), H = pickR(r, c.h), D = 2 * R;
    if (R < 2 || H === R || H === D) return null;
    const Sa = D * H, Pe = 2 * (D + H);
    const vals = { r: n(R), h: n(H), d: n(D), S: n(Sa), P: n(Pe) };
    const mv = { S: mk('pct', n(Sa)), P: mk('pct', n(Pe)), h: mk('part', n(H)), d: mk('whole', n(D)) };
    let p1, p2;
    const findR = (rows, why) => part('מה רדיוס הבסיס?', numAns(R, U.cm), `${n(R)} ${U.cm}`, c.v === 'per' ? `AB = (${n(Pe)} − 2 · ${n(H)}) : 2 = ${n(D)} ; r = ${n(R)}` : `AB = ${n(Sa)} : ${n(H)} = ${n(D)} ; r = ${n(R)}`, 'מצאו קודם את AB. זכרו: AB הוא קוטר.',
      [{ did: `מצאנו AB = ${n(D)}`, why, rows },
        { did: `רדיוס = ${n(D)} : 2 = ${n(R)}`, why: 'AB עובר דרך מרכז הבסיס, ולכן הוא קוטר. הרדיוס הוא חצי ממנו.', rows: [row([T(n(D), 'whole'), T(':'), T('2'), T('='), T(n(R), 'key')], 4)], vis: cylVis([{ r: n(R), h: n(H) }]) }],
      trapOf(tp, 'axD', vals, D));
    if (c.v === 'area') {
      p1 = findR([row([T('AB', 'key'), T('·'), T(n(H), 'part'), T('='), T(n(Sa), 'pct')], undefined, ': ' + n(H)), row([T('AB', 'key'), T('='), fr(Sa, H), T('='), T(n(D), 'whole')], 4)], 'שטח מלבן = AB · BC. חילקנו את השטח בגובה.');
      p2 = part('מה שטח הפנים של הגליל?', piAns(2 * R * R + 2 * R * H, U.cm2), piT(2 * R * R + 2 * R * H, U.cm2), `2π · ${n(R)}² + 2π · ${n(R)} · ${n(H)} = ${P(2 * R * R + 2 * R * H)}`, 'שני בסיסים + מעטפת.',
        [stLat(R, H), { did: 'בסיסים + מעטפת', why: 'שני הבסיסים יחד: 2πr². ועוד המעטפת.', rows: [rowSum(2 * R * R, 2 * R * H)] }],
        trapOf(tp, 'oneBase', Object.assign({ T: P(R * R + 2 * R * H) }, vals), R * R + 2 * R * H));
    } else if (c.v === 'per') {
      p1 = findR([row([T('2'), T('·'), T('AB', 'key'), T('+'), T('2 · ' + n(H), 'part'), T('='), T(n(Pe), 'pct')]), row([T('AB', 'key'), T('='), fr(Pe - 2 * H, 2), T('='), T(n(D), 'whole')], 4)], 'היקף מלבן = 2 · AB + 2 · BC. הורדנו את שני הגבהים וחילקנו ב־2.');
      p2 = part('מה נפח הגליל?', piAns(R * R * H, U.cm3), piT(R * R * H, U.cm3), `π · ${n(R)}² · ${n(H)} = ${P(R * R * H)}`, 'נפח = πr²h.', [stBase(R), stVol(R, H)]);
    } else {   // area + AB → גובה
      p1 = part('מה גובה הגליל?', numAns(H, U.cm), `${n(H)} ${U.cm}`, `BC = ${n(Sa)} : ${n(D)} = ${n(H)}`, 'שטח מלבן = AB · BC. מה חסר?',
        [{ did: 'כתבנו משוואה', why: 'BC הוא גובה הגליל. שטח המלבן = AB · BC.', rows: [row([T(n(D), 'whole'), T('·'), T('BC', 'key'), T('='), T(n(Sa), 'pct')], undefined, ': ' + n(D))] },
          { did: `חילקנו ב־${n(D)}`, why: 'החילוק מבטל את הכפל, ו־BC נשאר לבד.', rows: [row([T('BC', 'key'), T('='), fr(Sa, D), T('='), T(n(H), 'key')], 4)] }],
        trapOf(tp, 'axR', Object.assign({ T: n(r2(Sa / R)) }, vals), r2(Sa / R)));
      p2 = part('מה נפח הגליל?', piAns(R * R * H, U.cm3), piT(R * R * H, U.cm3), `π · ${n(R)}² · ${n(H)} = ${P(R * R * H)}`, 'רדיוס = AB : 2.',
        [{ did: `רדיוס = ${n(D)} : 2 = ${n(R)}`, why: 'AB הוא קוטר הבסיס, והרדיוס חצי ממנו.', vis: cylVis([{ r: n(R), h: n(H) }]) }, stVol(R, H)],
        trapOf(tp, 'diam2', Object.assign({ T: P(D * D * H) }, vals), D * D * H));
    }
    return { data: { R, H, v: c.v }, text: fill(c.t, mv), idea: 'במלבן ABCD: AB = 2r, BC = h', visual: cylVis([{ r: c.v === 'ad' ? n(D) : '?', h: c.v === 'ad' ? '?' : n(H), d: true }]), parts: [p1, p2] };
  };

  // ★★★ גובה שתלוי ברדיוס (h = r או h = 2r)
  B['hr'] = (tp, c, r) => {
    const R = pickR(r, c.r), m = c.m, H = m * R;
    if (R < 2) return null;
    const coef = c.w === 'total' ? 2 + 2 * m : 2 * m, G = coef * R * R;
    const trc = c.w === 'total' ? 1 + 2 * m : m;
    const ex = x => (x === 1 ? 'πr²' : `${x}πr²`);
    const third = c.w === 'total' ? coef + 2 : coef * 2;
    if (third === trc || third === coef) return null;
    const ch = choice(r, [ex(coef), ex(trc), ex(third)], ex(coef), ex(trc));
    const vals = { r: n(R), G: P(G), c: ex(coef), t: ex(trc) };
    const hs = m === 1 ? 'r' : '2r';
    const formulaRows = c.w === 'total'
      ? [row([T('2πr²', 'pct'), T('+'), T(`2πr · ${hs}`, 'pct'), T('='), T(ex(coef), 'key')], 4)]
      : [row([T('2πr', 'pct'), T('·'), T(hs, 'part'), T('='), T(ex(coef), 'key')], 4)];
    return {
      data: { R, m, w: c.w }, text: fill(c.t, { G: mk('pct', P(G)) }), idea: `h = ${hs} ⇐ הכול תלוי רק ב־r`,
      visual: cylVis([{ r: 'r', h: hs }]),
      parts: [
        part(`איזה ביטוי מתאר את ${c.w === 'total' ? 'שטח הפנים' : 'שטח המעטפת'}?`, ch.a, ex(coef), c.w === 'total' ? `2πr² + 2πr · ${hs} = ${ex(coef)}` : `2πr · ${hs} = ${ex(coef)}`, `הציבו ${hs} במקום h בנוסחה.`,
          [{ did: `הצבנו h = ${hs}`, why: 'כשהגובה תלוי ברדיוס, כל הנוסחה נכתבת עם r בלבד.', rows: formulaRows }],
          trapOf(tp, c.w === 'total' ? 'hrBase' : 'hr2', vals, ch.wrong)),
        part('מה הרדיוס?', numAns(R, U.cm), `${n(R)} ${U.cm}`, `${ex(coef)} = ${P(G)} ⇒ r² = ${n(R * R)} ⇒ r = ${n(R)}`, `השוו את הביטוי ל־${P(G)}.`,
          [{ did: 'כתבנו משוואה', why: 'הביטוי שמצאנו שווה לשטח הנתון.', rows: [row([T(P(coef), 'pct'), T('·'), T('r²', 'key'), T('='), T(P(G), 'pct')], undefined, ': ' + P(coef))] },
            { did: `חילקנו ב־${P(coef)}`, why: 'כך r² נשאר לבד, וה־π מצטמצם.', rows: [row([T('r²', 'key'), T('='), frPi(G, coef), T('='), T(n(R * R))], 4)] },
            { did: `הוצאנו שורש: r = ${n(R)}`, why: `${n(R)} · ${n(R)} = ${n(R * R)}.`, rows: [row([T('r', 'key'), T('='), T('√' + n(R * R)), T('='), T(n(R), 'key')], 4)], vis: cylVis([{ r: n(R), h: n(H) }]) }],
          trapOf(tp, 'noRoot', Object.assign({ T: n(R * R) }, vals), R * R))
      ]
    };
  };

  // ★★★★ ההפרש בין שטח הפנים למעטפת
  B['diff'] = (tp, c, r) => {
    const R = pickR(r, c.r), H = pickR(r, c.h);
    if (R < 3 || H === R) return null;
    const Df = 2 * R * R, L = 2 * R * H;
    const vals = { r: n(R), h: n(H), D: P(Df), L: P(L) };
    return {
      data: { R, H }, text: fill(c.t, { D: mk('pct', P(Df)), L: mk('pct', P(L)) }), idea: 'שטח פנים − מעטפת = 2 בסיסים = 2πr²',
      visual: cylVis([{ r: '?', h: '?' }]),
      parts: [
        part('מה הרדיוס?', numAns(R, U.cm), `${n(R)} ${U.cm}`, `2πr² = ${P(Df)} ⇒ r² = ${n(R * R)} ⇒ r = ${n(R)}`, 'מה נשאר כשמורידים את המעטפת משטח הפנים?',
          [{ did: 'ההפרש = שני הבסיסים', why: 'שטח הפנים = בסיסים + מעטפת. מורידים את המעטפת ונשארים שני בסיסים.', rows: [row([T('2π', 'pct'), T('·'), T('r²', 'key'), T('='), T(P(Df), 'pct')], undefined, ': 2π')], vis: netVis('?', '?', '?') },
            { did: 'חילקנו ב־2π', why: 'כך r² נשאר לבד.', rows: [row([T('r²', 'key'), T('='), frPi(Df, 2), T('='), T(n(R * R))], 4)] },
            { did: `הוצאנו שורש: r = ${n(R)}`, why: `${n(R)} · ${n(R)} = ${n(R * R)}.`, rows: [row([T('r', 'key'), T('='), T('√' + n(R * R)), T('='), T(n(R), 'key')], 4)] }],
          trapOf(tp, 'noRoot', Object.assign({ T: n(R * R) }, vals), R * R)),
        part('מה הגובה?', numAns(H, U.cm), `${n(H)} ${U.cm}`, `2π · ${n(R)} · h = ${P(L)} ⇒ h = ${n(H)}`, 'עכשיו ידוע r. השתמשו במעטפת.',
          [{ did: 'משוואת המעטפת', why: 'מעטפת = 2πrh, והרדיוס כבר ידוע.', rows: [row([T(P(2 * R), 'pct'), T('·'), T('h', 'key'), T('='), T(P(L), 'pct')], undefined, ': ' + P(2 * R))] },
            { did: `חילקנו ב־${P(2 * R)}`, why: 'ה־π מצטמצם ו־h נשאר לבד.', rows: [row([T('h', 'key'), T('='), frPi(L, 2 * R), T('='), T(n(H), 'key')], 4)], vis: cylVis([{ r: n(R), h: n(H) }]) }],
          trapOf(tp, 'backNo2', Object.assign({ T: n(2 * H) }, vals), 2 * H))
      ]
    };
  };

  // ★★★★ פיתגורס בתוך גליל: AB קוטר, BC גובה, AC אלכסון
  const TRIP = [[6, 8, 10], [8, 6, 10], [12, 5, 13], [8, 15, 17], [16, 12, 20], [12, 16, 20], [10, 24, 26], [24, 10, 26], [12, 9, 15], [18, 24, 30], [24, 18, 30], [16, 30, 34], [20, 21, 29], [14, 48, 50], [24, 7, 25], [20, 15, 25], [30, 16, 34]];
  B['pyth'] = (tp, c, r) => {
    let D, H, AC;
    if (c.v === 'mid') { const R0 = pickR(r, c.r); D = 2 * R0; H = pickR(r, c.h); AC = 0; }
    else { const t = r.pick(c.tri || TRIP); [D, H, AC] = t; }
    const R = D / 2;
    if (H === R) return null;
    const V = R * R * H, Sa = R * H;
    const vals = { r: n(R), d: n(D), h: n(H), AC: n(AC), S: n(Sa), V: P(V) };
    const mv = { r: mk('whole', n(R)), h: mk('part', n(H)), AC: mk('pct', n(AC)), S: mk('pct', n(Sa)), V: mk('pct', P(V)) };
    const pyRows = sought => (sought === 'AC'
      ? [row([T('AC²', 'key'), T('='), T(n(D) + '²', 'whole'), T('+'), T(n(H) + '²', 'part'), T('='), T(n(AC * AC))], 6), row([T('AC', 'key'), T('='), T('√' + n(AC * AC)), T('='), T(n(AC), 'key')], 4)]
      : [row([T(n(D) + '²', 'whole'), T('+'), T('h²', 'key'), T('='), T(n(AC) + '²', 'pct')]), row([T('h²', 'key'), T('='), T(n(AC * AC - D * D)), T('⇒'), T('h'), T('='), T(n(H), 'key')], 6)]);
    const why1 = 'AB עובר דרך המרכז ולכן הוא קוטר. BC מאונך לבסיס, ולכן הזווית B ישרה.';
    const volPart = part('מה הנפח?', piAns(V, U.cm3), piT(V, U.cm3), `π · ${n(R)}² · ${n(H)} = ${P(V)}`, 'רדיוס = חצי מהקוטר AB. נפח = πr²h.', [stBase(R), stVol(R, H)],
      trapOf(tp, 'diam2', Object.assign({ T: P(D * D * H) }, vals), D * D * H));
    let parts;
    if (c.v === 'long') {      // r, h → האלכסון AC
      const w = r2(Math.sqrt(R * R + H * H));
      parts = [part(c.q1, numAns(AC, U.cm), `${n(AC)} ${U.cm}`, `AC = √(${n(D)}² + ${n(H)}²) = ${n(AC)}`, 'הארוך ביותר הולך באלכסון: מקצה הבסיס התחתון לקצה הנגדי למעלה.',
        [{ did: `משולש ישר זווית: AB = ${n(D)}, BC = ${n(H)}`, why: why1 }, { did: 'משפט פיתגורס', why: 'AC הוא היתר, מול הזווית הישרה.', rows: pyRows('AC') }],
        w === AC ? null : trapOf(tp, 'pyR', Object.assign({ T: n(w) }, vals), w)), volPart];
    } else if (c.v === 'fit') { // r, AC → h → נפח
      const hw = r2(Math.sqrt(AC * AC - R * R));
      parts = [part(c.q1, numAns(H, U.cm), `${n(H)} ${U.cm}`, `h = √(${n(AC)}² − ${n(D)}²) = ${n(H)}`, 'בנו משולש ישר זווית: קוטר, גובה ואלכסון.',
        [{ did: `משולש ישר זווית: AB = ${n(D)}, AC = ${n(AC)}`, why: why1 }, { did: 'משפט פיתגורס', why: 'AC הוא היתר. מחסרים את ריבוע הקוטר מריבוע היתר.', rows: pyRows('h') }],
        hw === H ? null : trapOf(tp, 'pyR', Object.assign({ T: n(hw) }, vals), hw)), volPart];
    } else if (c.v === 'vol') { // נפח, r → h → AC
      parts = [part('מה הגובה?', numAns(H, U.cm), `${n(H)} ${U.cm}`, `π · ${n(R)}² · h = ${P(V)} ⇒ h = ${n(H)}`, 'נפח = πr²h. מה חסר?',
        [{ did: 'משוואת הנפח', why: 'ידועים הנפח והרדיוס.', rows: [row([T(P(R * R), 'pct'), T('·'), T('h', 'key'), T('='), T(P(V), 'pct')], undefined, ': ' + P(R * R))] },
          { did: `חילקנו ב־${P(R * R)}`, why: 'ה־π מצטמצם ו־h נשאר לבד.', rows: [row([T('h', 'key'), T('='), frPi(V, R * R), T('='), T(n(H), 'key')], 4)] }],
        trapOf(tp, 'backSq', Object.assign({ T: n(r2(V / (2 * R))) }, vals), r2(V / (2 * R)))),
      part('מה אורך האלכסון AC?', numAns(AC, U.cm), `${n(AC)} ${U.cm}`, `AC = √(${n(D)}² + ${n(H)}²) = ${n(AC)}`, 'AB הוא קוטר, לא רדיוס.',
        [{ did: `משולש ישר זווית: AB = ${n(D)}, BC = ${n(H)}`, why: why1 }, { did: 'משפט פיתגורס', why: 'AC הוא היתר.', rows: pyRows('AC') }],
        trapOf(tp, 'pyR', Object.assign({ T: n(r2(Math.sqrt(R * R + H * H))) }, vals), r2(Math.sqrt(R * R + H * H))))];
    } else {                   // C במרכז הבסיס העליון: שטח המשולש → h → נפח
      parts = [part('מה גובה הגליל?', numAns(H, U.cm), `${n(H)} ${U.cm}`, `${n(D)} · h : 2 = ${n(Sa)} ⇒ h = ${n(H)}`, 'שטח משולש = בסיס · גובה : 2. הבסיס הוא AB.',
        [{ did: 'הגובה של המשולש = גובה הגליל', why: 'C במרכז הבסיס העליון, ממש מעל מרכז AB. לכן גובה המשולש הוא h.' },
          { did: 'משוואת השטח', why: 'שטח משולש = AB · h : 2.', rows: [row([fr(D, 2), T('·'), T('h', 'key'), T('='), T(n(Sa), 'pct')], undefined, ': ' + n(R)), row([T('h', 'key'), T('='), fr(Sa, R), T('='), T(n(H), 'key')], 4)] }],
        trapOf(tp, 'triHalf', Object.assign({ T: n(r2(Sa / D)) }, vals), r2(Sa / D))), volPart];
    }
    return { data: { R, D, H, AC, v: c.v }, text: fill(c.t, mv), idea: 'AB = 2r, BC = h, AC² = AB² + BC²', visual: cylVis([{ r: n(R), h: c.v === 'long' ? n(H) : '?' }]), parts };
  };

  // ★★★★ שתי פחיות: פי כמה הנפח ומה משתלם
  const BUY = ['הגדולה: יותר נפח לכל שקל', 'הקטנה: יותר נפח לכל שקל', 'אין הבדל: אותו נפח לכל שקל'];
  B['can'] = (tp, c, r) => {
    const R1 = pickR(r, c.r), H1 = pickR(r, c.h), k = r.pick([2, 3]), m = r.pick([1, 2, 3]);
    if (k === 3 && m === 3) return null;
    const R2 = k * R1, H2 = m * H1, ratio = k * k * m;
    const p1 = r.int(3, 9), f = r() < 0.2 ? ratio : ratio + r.pick([-2, -1, 1, 2]);
    if (f < 2) return null;
    const p2 = p1 * f;
    const best = f < ratio ? 0 : f > ratio ? 1 : 2;
    const ch = choice(r, BUY, BUY[best], BUY[best === 0 ? 1 : 0]);
    const vals = { k: n(k), m: n(m), q: n(ratio), T: n(k * m), f: n(f) };
    const V1 = R1 * R1 * H1, V2 = R2 * R2 * H2;
    return {
      data: { R1, H1, R2, H2, p1, p2 },
      text: fill(c.t, { r1: mk('whole', n(R1)), h1: mk('part', n(H1)), r2: mk('whole', n(R2)), h2: mk('part', n(H2)), p1: mk('pct', n(p1)), p2: mk('pct', n(p2)) }),
      idea: 'משווים נפח לכל שקל', visual: cylVis([{ r: n(R1), h: n(H1), label: 'קטנה' }, { r: n(R2), h: n(H2), label: 'גדולה' }]),
      parts: [
        part('פי כמה גדול הנפח של הגדולה מהנפח של הקטנה?', numAns(ratio), `פי ${n(ratio)}`, `${P(V2)} : ${P(V1)} = ${n(ratio)}`, 'חשבו את שני הנפחים וחלקו.',
          [{ did: 'שני הנפחים', why: 'נפח = πr²h בכל קופסה.', rows: [rowVol(R1, H1), rowVol(R2, H2)] },
            { did: 'חילקנו גדולה : קטנה', why: `הרדיוס פי ${n(k)} ⇐ הבסיס פי ${n(k * k)}. הגובה פי ${n(m)}.`, rows: [row([frPi(V2, V1), T('='), T(n(ratio), 'key')], 2)] }],
          trapOf(tp, 'canK', vals, k * m)),
        part('איזו קופסה משתלמת יותר?', ch.a, BUY[best], `מחיר פי ${n(f)}, נפח פי ${n(ratio)}`, 'השוו: פי כמה גדל המחיר, ופי כמה גדל הנפח?',
          [{ did: `המחיר גדל פי ${n(f)}`, why: `${n(p2)} : ${n(p1)} = ${n(f)}.`, rows: [row([fr(p2, p1), T('='), T(n(f), 'key')], 2)] },
            { did: `הנפח גדל פי ${n(ratio)}`, why: best === 2 ? 'המחיר והנפח גדלים באותה מידה.' : best === 0 ? 'הנפח גדל יותר מהמחיר, ולכן בגדולה מקבלים יותר לכל שקל.' : 'המחיר גדל יותר מהנפח, ולכן בקטנה מקבלים יותר לכל שקל.' }],
          trapOf(tp, 'buy', vals, ch.wrong))
      ]
    };
  };

  // ★★★★ גליל חלול
  B['hollow'] = (tp, c, r) => {
    const R = pickR(r, c.r), ri = pickR(r, c.ri), H = pickR(r, c.h);
    if (ri >= R || R - ri < 1 || H === R) return null;
    const hole = ri * ri * H, mat = (R * R - ri * ri) * H, wr = (R - ri) * (R - ri) * H;
    const vals = { R: n(R), ri: n(ri), h: n(H), T: P(wr) };
    return {
      data: { R, ri, H }, text: fill(c.t, { R: mk('whole', n(R)), ri: mk('whole', n(ri)), h: mk('part', n(H)) }), idea: 'חומר = גליל גדול − חור',
      visual: cylVis([{ r: n(R), h: n(H), hollow: n(ri) }]),
      parts: [
        part('מה הנפח של החור?', piAns(hole, U.cm3), piT(hole, U.cm3), `π · ${n(ri)}² · ${n(H)} = ${P(hole)}`, 'החור הוא גליל קטן באותו גובה.',
          [{ did: 'החור = גליל קטן', why: 'לחור יש רדיוס פנימי וגובה כמו של כל הגליל.', rows: [rowBase(ri), rowVol(ri, H)] }]),
        part('מה הנפח של החומר עצמו?', piAns(mat, U.cm3), piT(mat, U.cm3), `π · ${n(R)}² · ${n(H)} − ${P(hole)} = ${P(mat)}`, 'נפח הגליל כולו פחות נפח החור.',
          [{ did: 'נפח הגליל כולו', why: 'מחשבים כאילו אין חור, עם הרדיוס החיצוני.', rows: [rowVol(R, H)] },
            { did: 'הורדנו את החור', why: 'החומר הוא מה שנשאר אחרי שמוציאים את החור.', rows: [row([T(P(R * R * H), 'pct'), T('−'), T(P(hole), 'pct'), T('='), T(P(mat), 'key')], 4)] }],
          wr === mat ? null : trapOf(tp, 'hollow', vals, wr))
      ]
    };
  };

  // ★★★★ צורה מורכבת: גליל קטן על גליל גדול
  B['combo'] = (tp, c, r) => {
    const R = pickR(r, c.R), H = pickR(r, c.H), ri = pickR(r, c.ri), h = pickR(r, c.hi);
    if (ri >= R) return null;
    const V = R * R * H + ri * ri * h, A = R * R + 2 * R * H + 2 * ri * h, W = A + ri * ri;
    const vals = { R: n(R), H: n(H), ri: n(ri), hi: n(h), T: P(W) };
    return {
      data: { R, H, ri, h }, text: fill(c.t, { R: mk('whole', n(R)), H: mk('part', n(H)), ri: mk('whole', n(ri)), hi: mk('part', n(h)) }), idea: 'מה רואים מבחוץ? סופרים כל משטח פעם אחת',
      visual: cylVis([{ r: n(R), h: n(H), label: 'למטה' }, { r: n(ri), h: n(h), label: 'למעלה' }]),
      parts: [
        part('מה הנפח של כל הצורה?', piAns(V, U.cm3), piT(V, U.cm3), `π · ${n(R)}² · ${n(H)} + π · ${n(ri)}² · ${n(h)} = ${P(V)}`, 'נפח של כל גליל, ואז מחברים.',
          [{ did: 'נפח כל גליל', why: 'הצורה בנויה משני גלילים, ולכן הנפח הוא הסכום.', rows: [rowVol(R, H), rowVol(ri, h), rowSum(R * R * H, ri * ri * h)] }]),
        part(c.q2, piAns(A, U.cm2), piT(A, U.cm2), `π · ${n(R)}² + 2π · ${n(R)} · ${n(H)} + 2π · ${n(ri)} · ${n(h)} = ${P(A)}`, 'מה רואים מלמעלה? ומה מסביב?',
          [{ did: 'מלמעלה רואים עיגול גדול אחד', why: 'הגליל הקטן מסתיר עיגול מהגג הגדול, אבל הגג שלו מכסה אותו בדיוק. יחד: עיגול גדול אחד.', rows: [rowBase(R)] },
            { did: 'שתי מעטפות', why: 'מסביב רואים את המעטפת של כל גליל. התחתית לא מכוסה.', rows: [rowLat(R, H), rowLat(ri, h)] },
            { did: 'מחברים', why: 'עיגול גדול + מעטפת גדולה + מעטפת קטנה.', rows: [rowSum(R * R, 2 * R * H, 2 * ri * h)] }],
          trapOf(tp, 'combo', vals, W))
      ]
    };
  };

  // ★★★★ מוזגים מגליל לגליל: לאיזה גובה יגיעו המים?
  B['fill'] = (tp, c, r) => {
    const R1 = pickR(r, c.r), H1 = pickR(r, c.h), R2 = pickR(r, c.r2);
    if (R1 === R2) return null;
    const V = R1 * R1 * H1, H2 = V / (R2 * R2);
    if (!dec2(H2) || H2 < 1) return null;
    const wr = r2(R1 * H1 / R2);
    if (wr === r2(H2)) return null;
    const vals = { r1: n(R1), r2: n(R2), h: n(H1), T: n(wr) };
    return {
      data: { R1, H1, R2 }, text: fill(c.t, { r1: mk('whole', n(R1)), h: mk('part', n(H1)), r2: mk('whole', n(R2)) }), idea: 'הנפח נשמר: πr₁²h₁ = πr₂²h₂',
      visual: cylVis([{ r: n(R1), h: n(H1), label: 'מכאן' }, { r: n(R2), h: '?', label: 'לכאן' }]),
      parts: [
        part('מה נפח הנוזל?', piAns(V, U.cm3), piT(V, U.cm3), `π · ${n(R1)}² · ${n(H1)} = ${P(V)}`, 'הנוזל הוא גליל: רדיוס הכלי וגובה הנוזל.',
          [stBase(R1), stVol(R1, H1)]),
        part('לאיזה גובה יגיע הנוזל בכלי השני?', numAns(r2(H2), U.cm), `${n(H2)} ${U.cm}`, `π · ${n(R2)}² · h = ${P(V)} ⇒ h = ${n(H2)}`, 'הנפח לא משתנה כשמוזגים. רק הצורה משתנה.',
          [{ did: 'אותו נפח בכלי השני', why: 'כשמוזגים, כמות הנוזל נשארת. בכלי החדש חסר רק הגובה.', rows: [row([T(P(R2 * R2), 'pct'), T('·'), T('h', 'key'), T('='), T(P(V), 'pct')], undefined, ': ' + P(R2 * R2))] },
            { did: `חילקנו ב־${P(R2 * R2)}`, why: 'ה־π מצטמצם ו־h נשאר לבד.', rows: [row([T('h', 'key'), T('='), frPi(V, R2 * R2), T('='), T(n(H2), 'key')], 4)], vis: cylVis([{ r: n(R1), h: '0', label: 'מכאן' }, { r: n(R2), h: n(H2), label: 'לכאן' }]) }],
          trapOf(tp, 'fill', vals, wr))
      ],
      check: R2 > R1 ? 'הכלי השני רחב יותר, ולכן הנוזל נמוך יותר בו.' : 'הכלי השני צר יותר, ולכן הנוזל גבוה יותר בו.'
    };
  };

  // ---------- בדיקה כפולה: מחשבים כל תשובה מחדש מהנתונים הגולמיים ----------
  const PI = Math.PI;
  const lat = (R, H) => 2 * PI * R * H, base = R => PI * R * R, vol = (R, H) => PI * R * R * H;
  const viaPi = x => x / PI;      // מקדם π מתוך ערך אמיתי
  function expected(q) {
    const d = q.data;
    switch (q.type) {
      case 's-lat': return [d.D / 2, viaPi(2 * PI * (d.D / 2)), viaPi(lat(d.D / 2, d.H))];
      case 's-total': return [viaPi(base(d.R)), viaPi(2 * base(d.R)), viaPi(lat(d.R, d.H)), viaPi(2 * base(d.R) + lat(d.R, d.H))];
      case 's-vol': { const R = d.D / 2, e = [R, viaPi(base(R)), viaPi(vol(R, d.H))]; if (d.lit) e.push(viaPi(vol(R, d.H)) / 1000); return e; }
      case 's-net': return ['להיקף העיגול', viaPi(2 * PI * d.R), viaPi(lat(d.R, d.H)), viaPi(2 * base(d.R))];
      case 'lat-total': return [viaPi(lat(d.R, d.H)), viaPi((d.open ? 1 : 2) * base(d.R) + lat(d.R, d.H))];
      case 'vol-liters': return [viaPi(vol(d.R, d.H)), viaPi(vol(d.R, d.H)) / 1000];
      case 'diam': { const R = d.D / 2; return [viaPi(lat(R, d.H)), viaPi(vol(R, d.H))]; }
      case 'many': return [viaPi(vol(d.R, d.H)), d.N * viaPi(vol(d.R, d.H)), d.N * viaPi(vol(d.R, d.H)) / 1000];
      case 'back': {
        const Lc = viaPi(lat(d.R, d.H)), Vc = viaPi(vol(d.R, d.H));
        if (d.v === 'a') return [Lc / (2 * d.H), Vc];
        if (d.v === 'b') return [Lc / (2 * d.R), Vc];
        if (d.v === 'c') return [Vc / (d.R * d.R), Lc];
        return [Math.sqrt(Vc / d.H), 2 * d.R];
      }
      case 'scale': {
        const k = d.k;
        if (d.v === 'v') {
          const q2 = q.parts[1].answer, opt = q2.options[q2.correct];
          const okR = Math.abs(vol(k * d.R, d.H) / vol(d.R, d.H) - k * k) < 1e-9, okH = Math.abs(vol(d.R, k * k * d.H) / vol(d.R, d.H) - k * k) < 1e-9;
          const badR = Math.abs(vol(k * k * d.R, d.H) / vol(d.R, d.H) - k * k) > 1e-9;
          return [vol(k * d.R, d.H) / vol(d.R, d.H), okR && okH && badR && opt.indexOf(`הרדיוס פי ${k},`) >= 0 ? opt : '#'];
        }
        const R2 = d.v === 'r' ? k * d.R : d.R, H2 = d.v === 'h' ? k * d.H : d.H;
        const tot = (R, H) => 2 * base(R) + lat(R, H), ratio = tot(R2, H2) / tot(d.R, d.H);
        const q2 = q.parts[1].answer, opt = q2.options[q2.correct];
        const truth = d.v === 'h' ? (ratio < k && ratio > 1 && opt.indexOf('פחות מפי') >= 0) : (ratio > k && ratio < k * k && opt.indexOf('יותר מפי') >= 0);
        return [lat(R2, H2) / lat(d.R, d.H), truth && opt.indexOf('לא.') === 0 ? opt : '#'];
      }
      case 'netmatch': { const Rr = viaPi(2 * PI * d.R) / 2; return [`רדיוס ${n(Rr)}, גובה ${n(d.H)}`, viaPi(vol(Rr, d.H))]; }
      case 'axial': {
        const D = 2 * d.R;
        if (d.v === 'area') return [(D * d.H / d.H) / 2, viaPi(2 * base(d.R) + lat(d.R, d.H))];
        if (d.v === 'per') return [((2 * (D + d.H) - 2 * d.H) / 2) / 2, viaPi(vol(d.R, d.H))];
        return [(D * d.H) / D, viaPi(vol(D / 2, d.H))];
      }
      case 'hr': {
        const H = d.m * d.R, G = viaPi(d.w === 'total' ? 2 * base(d.R) + lat(d.R, H) : lat(d.R, H));
        const cf = G / (d.R * d.R);
        return [(cf === 1 ? 'πr²' : `${n(cf)}πr²`), Math.sqrt(G / cf)];
      }
      case 'diff': { const Dc = viaPi(2 * base(d.R)); const R = Math.sqrt(Dc / 2); return [R, viaPi(lat(d.R, d.H)) / (2 * R)]; }
      case 'pyth': {
        const ac = Math.sqrt(d.D * d.D + d.H * d.H), Vc = viaPi(vol(d.D / 2, d.H));
        if (d.v === 'long') return [ac, Vc];
        if (d.v === 'fit') return [Math.sqrt(d.AC * d.AC - d.D * d.D), Vc];
        if (d.v === 'vol') return [Vc / ((d.D / 2) ** 2), ac];
        return [2 * (d.D / 2 * d.H) / d.D, Vc];
      }
      case 'can': {
        const ratio = vol(d.R2, d.H2) / vol(d.R1, d.H1), perA = vol(d.R1, d.H1) / d.p1, perB = vol(d.R2, d.H2) / d.p2;
        return [ratio, Math.abs(perA - perB) < 1e-9 ? BUY[2] : perB > perA ? BUY[0] : BUY[1]];
      }
      case 'hollow': return [viaPi(vol(d.ri, d.H)), viaPi(vol(d.R, d.H) - vol(d.ri, d.H))];
      case 'combo': return [viaPi(vol(d.R, d.H) + vol(d.ri, d.h)), viaPi(base(d.R) + lat(d.R, d.H) + lat(d.ri, d.h))];
      case 'fill': return [viaPi(vol(d.R1, d.H1)), vol(d.R1, d.H1) / base(d.R2)];
    }
    return null;
  }

  function verify(q) {
    try {
      const e = expected(q);
      if (!e || !q.parts || e.length !== q.parts.length) return false;
      for (let i = 0; i < e.length; i++) {
        const a = q.parts[i].answer;
        if (a.kind === 'num') {
          if (typeof a.value !== 'number' || !isFinite(a.value) || a.value <= 0 || !dec2(a.value)) return false;
          if (typeof e[i] !== 'number' || Math.abs(a.value - e[i]) > 1e-6) return false;
        } else if (a.kind === 'choice') {
          if (!(a.correct >= 0 && a.correct < a.options.length) || a.options[a.correct] !== e[i]) return false;
          if (new Set(a.options).size !== a.options.length) return false;
        } else return false;
        const tr = q.parts[i].trap;
        if (tr && tr.wrong !== null && tr.wrong !== undefined) {
          if (a.kind === 'num' && Math.abs(tr.wrong - a.value) < 1e-9) return false;
          if (a.kind === 'choice' && (tr.wrong === a.correct || tr.wrong < 0)) return false;
        }
      }
      return true;
    } catch (err) { return false; }
  }

  // ---------- gen / set ----------
  function pickCtx(topic, type, r, used) {
    const all = (topic.ctx && topic.ctx[type]) || [];
    if (!all.length) throw new Error('אין תבניות הקשר ל־' + type);
    const fresh = used ? all.filter(c => !used.has(type + '/' + c.id)) : all;
    return r.pick(fresh.length ? fresh : all);
  }

  function gen(topic, level, seed, typeHint, used) {
    const r = S.rng(seed);
    const L = topic.levels[String(level)];
    const type = typeHint || r.pick(L.types);
    if (!B[type]) throw new Error('סוג שאלה לא מוכר: ' + type);
    for (let attempt = 0; attempt < 200; attempt++) {
      const c = pickCtx(topic, type, r, used);
      const b = B[type](topic, c, r);
      if (!b) continue;
      const q = Object.assign({ kind: 'cyl', type, level: Number(level), seed, tpl: type + '/' + c.id, skill: (topic.skills && topic.skills[type]) || type, check: null }, b);
      if (!q.check) delete q.check;
      if (verify(q)) return q;
    }
    throw new Error('לא נמצאו מספרים מתאימים ל־' + type);
  }

  function set(topic, seed, plan) {
    const out = [], used = new Set();
    let s = seed;
    for (const [level, type] of plan) {
      const q = gen(topic, level, s, type, used);
      used.add(q.tpl); out.push(q);
      s = (s * 7919 + 104729) % 2147483647;
    }
    return out;
  }

  const ENGINE = { generic: true, gen, set, verify, plain: t => t.replace(/⟦\w+\|([^⟧]*)⟧/g, '$1') };
  S.ENGINES.cyl = ENGINE;
  if (typeof module !== 'undefined' && module.exports) module.exports = ENGINE;
})(typeof window !== 'undefined' ? window : globalThis);
