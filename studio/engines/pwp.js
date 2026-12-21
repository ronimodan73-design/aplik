/* RONI AI STUDIO · מנוע "שלם · אחוז = חלק" (pwp) — ערכה: רוני מודן · שחקים
   מקבל קובץ נושא (JSON) ומספר זרע, ומחזיר שאלה עם מספרים ידידותיים, טבלה, פתרון בצעדים,
   "מה עשינו / למה", מוקש ובדיקת "האם זה הגיוני?". כל חישוב נבדק שוב בקוד לפני שהשאלה יוצאת.
   בלי AI ובלי רשת: "מספרים חדשים" = זרע חדש. */
(function (root) {
  'use strict';
  const S = root.STUDIO || (typeof require !== 'undefined' ? require('../core.js') : null);
  const n = S.n, dec = S.dec;
  const EPS = 1e-9;

  // אסימונים למשוואה: {t, r} r = whole|part|pct|x|op|trap
  const T = (t, r, cut) => ({ t: String(t), r: r || 'op', cut: !!cut });
  const X = r => ({ t: 'x', r: r || 'x' });

  function multiples(lo, hi, step, mustDiv) {
    const out = [];
    for (let w = Math.ceil(lo / step) * step; w <= hi; w += step) if (w % mustDiv === 0) out.push(w);
    return out;
  }
  // השלם חייב להתחלק כך שהחלק יוצא מספר שלם: W · p/100 שלם ⇔ W כפולה של 100/gcd(p,100)
  const need = p => 100 / S.gcd(p, 100);

  function fill(tpl, v) { return tpl.replace(/\{(\w+)\}/g, (m, k) => (v[k] !== undefined ? v[k] : m)); }
  // מסמנים בטקסט את מספרי התפקיד: ⟦role|value⟧ — המציירים צובעים לפי התפקיד
  const mark = (role, val) => `⟦${role}|${val}⟧`;

  function pickTemplate(topic, type, r, used) {
    const all = topic.templates[type], fresh = used ? all.filter(t => !used.has(t.t)) : all;
    return r.pick(fresh.length ? fresh : all);
  }

  function gen(topic, level, seed, typeHint, used) {
    const r = S.rng(seed);
    const L = topic.levels[String(level)];
    const type = typeHint || r.pick(L.types);
    for (let attempt = 0; attempt < 60; attempt++) {
      const q = build(topic, L, type, r, level, used);
      if (q && verify(q) && !avoided(topic, q)) { q.seed = seed; return q; }
    }
    throw new Error('לא נמצאו מספרים מתאימים ל־' + type);
  }

  function avoided(topic, q) {
    return (topic.avoid || []).some(a => a.type === q.type && a.W === q.W && (a.X === undefined || a.X === q.X));
  }

  function build(topic, L, type, r, level, used) {
    const tp = pickTemplate(topic, type, r, used);
    const [lo, hi, st] = tp.W;
    const lab = topic.labels;
    const q = { type, level, unit: tp.unit, tp, labelWhole: tp.whole, labelPart: tp.part, topic: topic.id };
    const pcts = L.pcts;
    let X, W, P, D = null, dir = null, R;

    if (type === 'part' || type === 'whole' || type === 'pct') {
      const okP = pcts.filter(p => p >= (tp.pmin || 0) && p <= (tp.pmax || 100));
      X = r.pick(okP.length ? okP : pcts);
      const cands = multiples(lo, hi, st, need(X));
      if (!cands.length) return null;
      W = r.pick(cands); P = W * X / 100;
      if (P === W || P < 2) return null;
      q.X = X; q.W = W; q.P = P; q.R = X;
      const vals = { W: mark('whole', W), X: mark('pct', X), P: mark('part', P) };
      q.text = fill(tp.t, vals);
      q.missing = type === 'part' ? 'part' : type === 'whole' ? 'whole' : 'pct';
    } else if (type === 'down' || type === 'up' || type === 'before') {
      D = r.pick(tp.pcts || pcts);
      dir = type === 'before' ? (tp.dir || 'down') : type;
      R = dir === 'down' ? 100 - D : 100 + D;
      const cands = multiples(lo, hi, st, need(R));
      if (!cands.length) return null;
      W = r.pick(cands); P = W * R / 100;
      if (D === 50 && dir === 'down') return null;          // 50%: ההנחה שווה למחיר — המוקש לא נראה
      if (type === 'up' && W === 100) return null;            // 100 + D שווה ל־100 · (1+D) — המוקש לא נראה
      q.D = D; q.dir = dir; q.R = R; q.W = W; q.P = P; q.X = R;
      const vals = { W: mark('whole', W), D: mark('pct', D), P: mark('part', P) };
      q.text = fill(tp.t, vals);
      q.missing = type === 'before' ? 'whole' : 'part';
    } else if (type === 'twice') {
      D = r.pick(pcts); W = r.pick(multiples(lo, hi, st, 100));
      const mid = W * (100 + D) / 100, end = mid * (100 - D) / 100;
      q.D = D; q.W = W; q.mid = mid; q.P = end; q.R = (100 + D) * (100 - D) / 100;
      q.text = fill(tp.t, { W: mark('whole', W), D: mark('pct', D) });
      q.missing = 'part';
    } else if (type === 'compare') {
      D = r.pick(pcts); R = 100 - D;
      W = r.pick(multiples(lo, hi, st, need(R)));
      const A = W * R / 100;
      let delta = r.pick([-15, -10, -5, 5, 10, 15]);
      const W2 = A + delta;
      if (W2 <= 0 || W2 === W) return null;
      q.D = D; q.W = W; q.W2 = W2; q.A = A; q.R = R; q.P = A;
      q.text = fill(tp.t, { W: mark('whole', W), D: mark('pct', D), W2: mark('part', W2) });
      q.missing = 'part';
    }
    q.answer = answerOf(q);
    q.answerText = answerText(q);
    q.trap = trapOf(topic, q);
    q.steps = stepsOf(topic, q);
    q.short = shortAnswer(q);
    return q;
  }

  function answerOf(q) {
    switch (q.missing) {
      case 'part': return q.type === 'compare' ? Math.abs(q.A - q.W2) : q.P;
      case 'whole': return q.W;
      case 'pct': return q.X;
    }
  }
  function answerText(q) {
    const u = q.unit;
    if (q.type === 'pct') return `${n(q.X)}%`;
    if (q.type === 'twice') return `לא. המחיר בסוף ${S.money(q.P)} ₪`;
    if (q.type === 'compare') return (q.A < q.W2 ? 'בחנות א׳' : 'בחנות ב׳') + `, זול יותר ב־${S.money(Math.abs(q.A - q.W2))} ₪`;
    return u === '₪' ? `${S.money(q.answer)} ₪` : `${n(q.answer)} ${u}`;
  }
  const shortAnswer = q => (q.type === 'pct' ? q.X : q.answer);

  // בדיקה כפולה: מחשבים שוב מהטבלה ובודקים שכל המספרים "ידידותיים"
  function verify(q) {
    const ok = v => typeof v === 'number' && isFinite(v) && v > 0 && Math.abs(v * 100 - Math.round(v * 100)) < EPS;
    if (![q.W, q.P, q.answer].every(ok)) return false;
    if (q.type === 'twice') return Math.abs(q.W * (1 + q.D / 100) * (1 - q.D / 100) - q.P) < 1e-6;
    if (q.type === 'compare') return Math.abs(q.W * (100 - q.D) / 100 - q.A) < 1e-6;
    if (Math.abs(q.W * q.R / 100 - q.P) > 1e-6) return false;
    if (q.unit !== '₪' && !Number.isInteger(q.P)) return false;   // אנשים ועמודים — רק מספרים שלמים
    return true;
  }

  function trapOf(topic, q) {
    let key = q.type === 'before' ? 'before_' + q.dir : q.type;
    if (q.type === 'part' && q.X === 10) key = 'part10';      // W:10 הוא באמת 10% — מוקש אחר
    if (q.type === 'pct' && q.X === 10) key = 'pct10';
    const tpl = topic.traps[key]; if (!tpl) return null;
    let wrong = null;
    const v = { W: n(q.W), P: n(q.P), X: n(q.X), D: n(q.D), XD: dec(q.X), RD: dec(q.R), DD: dec(q.D) };
    switch (q.type) {
      case 'part': wrong = q.X === 10 ? q.W / 100 : q.W / q.X; break;
      case 'whole': wrong = q.P * q.X / 100; break;
      case 'pct': wrong = q.X === 10 ? q.P / q.W : q.W / q.P; v.Q = dec(q.X); break;
      case 'down': wrong = q.W * q.D / 100; break;
      case 'up': wrong = q.W + q.D; break;
      case 'before': { const wr = q.dir === 'down' ? 100 + q.D : 100 - q.D; v.WR = dec(wr); wrong = q.P * wr / 100; break; }
      case 'twice': wrong = q.W; break;
      case 'compare': wrong = null; break;
    }
    v.T = wrong === null ? '' : n(wrong);
    return { text: fill(tpl, v), wrong: wrong === null ? null : Math.round(wrong * 100) / 100 };
  }

  // ---------- צעדי הפתרון: כל צעד = מה עשינו / למה ----------
  function stepsOf(topic, q) {
    const st = [];
    const lab = topic.labels;
    st.push({ k: 'q', did: 'קוראים את השאלה', why: 'מסמנים את המספרים בצבע.' });
    if (q.type === 'twice' || q.type === 'compare') { stepsThinking(st, q); return st; }
    const change = q.type === 'down' || q.type === 'up' || q.type === 'before';
    st.push({ k: 'whole', did: `מה השלם? ${q.labelWhole}`, why: change ? 'השינוי מחושב מהערך שלפני השינוי. הוא 100%.' : 'רמז: השלם בא אחרי "מ־" או "מתוך". הוא 100%.' });
    if (change) {
      const sign = q.dir === 'down' ? '−' : '+';
      st.push({ k: 'remain', did: q.dir === 'down' ? 'כמה אחוזים נשארו?' : 'כמה אחוזים יש עכשיו?', why: `100% ${sign} ${q.D}% = ${q.R}%`, eq: [T('100%', 'whole'), T(sign), T(q.D + '%', 'pct'), T('='), T(q.R + '%', 'pct')] });
    }
    st.push({ k: 'table', did: `ממלאים טבלה: ${lab.whole} | ${lab.part} | ${lab.pct}`, why: 'רואים מה ידוע ומה חסר.' });
    const rule = q.missing === 'part' ? `חסר ה${lab.part} ← כופלים` : q.missing === 'whole' ? `חסר ה${lab.whole} ← מחלקים` : `חסר ה${lab.pct} ← מחלקים`;
    st.push({ k: 'rule', did: rule, why: `כי ${topic.idea}.` });
    if (q.missing !== 'pct') st.push({ k: 'conv', did: `${q.R}% = ${dec(q.R)}`, why: `${q.R}% = ${q.R} מתוך 100 = ${q.R} : 100 = ${dec(q.R)}`, eq: [T(q.R + '%', 'pct'), T('='), T(dec(q.R), 'pct')] });

    // שורות המשוואה. intent = הצהרת כוונות אדומה מימין לקו. fr = חילוק כשבר עם קו צמצום אדום
    const words = { words: true, cells: [T(lab.whole, 'whole'), T('·'), T(lab.pct, 'pct'), T('='), T(lab.part, 'part')] };
    const Rd = dec(q.R);
    let rows;
    if (q.missing === 'part') {
      rows = [words, { cells: [T(n(q.W), 'whole'), T('·'), T(Rd, 'pct'), T('='), T(S.money(q.P), 'part')], res: 4 }];
      st.push({ k: 'eq', did: 'כופלים: שלם · אחוז', why: 'חסר החלק, ולכן כופלים.', rows });
    } else if (q.missing === 'whole') {
      rows = [words,
        { cells: [X('whole'), T('·'), T(Rd, 'pct'), T('='), T(n(q.P), 'part')], intent: ': ' + Rd },
        { cells: [{ fr: [[X('whole'), T('·'), T(Rd, 'pct', true)], [T(Rd, 'pct', true)]], cut: true }, T('='), { fr: [[T(n(q.P), 'part')], [T(Rd, 'pct')]] }] },
        { cells: [X('whole'), T('='), T(S.money(q.W), 'whole')], res: 2 }];
      st.push({ k: 'eq', did: `מחלקים ב־${Rd} את שני האגפים`, why: `החילוק מבטל את הכפל ב־${Rd}, ו־x נשאר לבד.`, rows });
    } else {
      rows = [words,
        { cells: [T(n(q.W), 'whole'), T('·'), X('pct'), T('='), T(n(q.P), 'part')], intent: ': ' + n(q.W) },
        { cells: [{ fr: [[T(n(q.W), 'whole', true), T('·'), X('pct')], [T(n(q.W), 'whole', true)]], cut: true }, T('='), { fr: [[T(n(q.P), 'part')], [T(n(q.W), 'whole')]] }] },
        { cells: [X('pct'), T('='), T(dec(q.X), 'pct'), T('='), T(q.X + '%', 'pct')], res: 4 }];
      st.push({ k: 'eq', did: `מחלקים ב־${n(q.W)} את שני האגפים`, why: `החילוק מבטל את הכפל ב־${n(q.W)}. אחר כך ${dec(q.X)} = ${q.X}%.`, rows });
    }
    st.push({ k: 'ans', did: `תשובה: ${q.answerText}`, why: '' });
    st.push({ k: 'check', did: 'האם זה הגיוני?', why: sense(q) });
    if (q.trap) st.push({ k: 'trap', did: 'המוקש', why: q.trap.text });
    return st;
  }

  function stepsThinking(st, q) {
    if (q.type === 'twice') {
      const up = dec(100 + q.D), down = dec(100 - q.D);
      st.push({ k: 'whole', did: 'שני שלמים שונים!', why: 'בשינוי השני השלם הוא המחיר אחרי השינוי הראשון.' });
      st.push({ k: 'eq', did: 'מחשבים שלב אחרי שלב', why: `${n(q.W)} · ${up} = ${S.money(q.mid)}, ואז ${S.money(q.mid)} · ${down} = ${S.money(q.P)}`,
        rows: [{ cells: [T(n(q.W), 'whole'), T('·'), T(up, 'pct'), T('='), T(S.money(q.mid), 'part')] }, { cells: [T(S.money(q.mid), 'whole'), T('·'), T(down, 'pct'), T('='), T(S.money(q.P), 'part')], res: 4 }] });
      st.push({ k: 'ans', did: `תשובה: ${q.answerText}`, why: '' });
      st.push({ k: 'check', did: 'האם זה הגיוני?', why: `${q.D}% מ־${S.money(q.mid)} גדול מ־${q.D}% מ־${n(q.W)}, ולכן המחיר ירד יותר ממה שעלה.` });
    } else {
      const Rd = dec(q.R);
      st.push({ k: 'eq', did: 'מחשבים את המחיר בחנות א׳', why: `הנחה של ${q.D}% ← משלמים ${q.R}%.`,
        rows: [{ cells: [T(n(q.W), 'whole'), T('·'), T(Rd, 'pct'), T('='), T(S.money(q.A), 'part')], res: 4 }] });
      const lo = Math.min(q.A, q.W2), hi = Math.max(q.A, q.W2);
      st.push({ k: 'cmp', did: 'משווים מחיר סופי', why: `${S.money(hi)} − ${S.money(lo)} = ${S.money(hi - lo)}`,
        rows: [{ cells: [T(S.money(hi)), T('−'), T(S.money(lo)), T('='), T(S.money(hi - lo), 'part')], res: 4 }] });
      st.push({ k: 'ans', did: `תשובה: ${q.answerText}`, why: `${S.money(q.A)} ₪ מול ${S.money(q.W2)} ₪` });
    }
    if (q.trap) st.push({ k: 'trap', did: 'המוקש', why: q.trap.text });
  }

  function sense(q) {
    switch (q.type) {
      case 'part': return q.X < 50 ? `${q.X}% זה פחות מחצי, ו־${n(q.P)} פחות מחצי מ־${n(q.W)}.` : q.X === 50 ? `50% זה בדיוק חצי, ו־${n(q.P)} הוא חצי מ־${n(q.W)}.` : `${q.X}% זה יותר מחצי, ו־${n(q.P)} יותר מחצי מ־${n(q.W)}.`;
      case 'whole': return `השלם גדול מהחלק: ${n(q.W)} גדול מ־${n(q.P)}.`;
      case 'pct': return q.X < 50 ? `${n(q.P)} מתוך ${n(q.W)} זה פחות מחצי, ו־${q.X}% זה פחות מ־50%.` : q.X === 50 ? `${n(q.P)} מתוך ${n(q.W)} זה בדיוק חצי, כלומר 50%.` : `${n(q.P)} מתוך ${n(q.W)} זה יותר מחצי, ו־${q.X}% זה יותר מ־50%.`;
      case 'down': return `אחרי הנחה המחיר קטן יותר: ${S.money(q.P)} קטן מ־${n(q.W)}.`;
      case 'up': return `אחרי התייקרות המחיר גדול יותר: ${S.money(q.P)} גדול מ־${n(q.W)}.`;
      case 'before': return q.dir === 'down' ? `לפני ההנחה המחיר היה גבוה יותר: ${n(q.W)} גדול מ־${n(q.P)}.` : `לפני ההתייקרות המחיר היה נמוך יותר: ${n(q.W)} קטן מ־${n(q.P)}.`;
    }
    return '';
  }

  // טבלה: ערכים לתצוגה (null = חסר, יופיע "?")
  function table(q) {
    return {
      whole: q.missing === 'whole' ? null : n(q.W),
      part: q.missing === 'part' ? null : S.money(q.P),
      pct: q.missing === 'pct' ? null : q.R + '%',
      wholePct: '100%'
    };
  }

  // סט שאלות לרמות: לוח/סרטון = רמה אחת בכל שאלה; דף עבודה = 10+10
  function set(topic, seed, plan) {
    const out = []; let s = seed;
    const used = new Set();
    for (const [level, type] of plan) { const q = gen(topic, level, s, type, used); used.add(q.tp.t); out.push(q); s = (s * 7919 + 104729) % 2147483647; }
    return out;
  }

  // פתרון בשורה אחת לדף התשובות
  function oneLine(q) {
    const m = S.money, Rd = dec(q.R);
    switch (q.type) {
      case 'part': case 'down': case 'up': return `${n(q.W)} · ${Rd} = ${m(q.P)}`;
      case 'whole': case 'before': return `${n(q.P)} : ${Rd} = ${m(q.W)}`;
      case 'pct': return `${n(q.P)} : ${n(q.W)} = ${dec(q.X)} = ${q.X}%`;
      case 'twice': return `${n(q.W)} · ${dec(100 + q.D)} · ${dec(100 - q.D)} = ${m(q.P)}`;
      case 'compare': { const lo = Math.min(q.A, q.W2), hi = Math.max(q.A, q.W2); return `${n(q.W)} · ${Rd} = ${m(q.A)}; ${m(hi)} − ${m(lo)} = ${m(hi - lo)}`; }
    }
    return '';
  }

  const ENGINE = { gen, set, table, verify, oneLine, plain: t => t.replace(/⟦\w+\|([^⟧]*)⟧/g, '$1') };
  S.ENGINES.pwp = ENGINE;
  if (typeof module !== 'undefined' && module.exports) module.exports = ENGINE;
})(typeof window !== 'undefined' ? window : globalThis);
