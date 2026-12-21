/* RONI AI STUDIO · מצגת PowerPoint עריכה עם אנימציות אמיתיות — ערכה: רוני מודן · שחקים
   משתמש במנוע המצגות הקיים של רוני (pptx/engine.js) — לא בונים מנוע שני.
   כל לחיצה של המורה = שלב אחד: השלם, הטבלה, הכלל, המשוואה, התשובה. */
(function (root) {
  'use strict';
  const S = root.STUDIO;
  const hex = c => c.replace('#', '').slice(0, 6);

  async function buildDeck(topic, seed, styleKey) {
    const E = S.ENGINES[topic.kind];
    const eng = root.RoniPPT || (root.makeEngine ? root.makeEngine(root.PptxGenJS, root.JSZip) : null);
    if (!eng) throw new Error('מנוע המצגות לא נטען');
    const th = S.theme(styleKey || 'night');
    const C = eng.C, K = eng.K;
    // צבעי הסגנון (צבעי התפקיד נשארים קבועים: שלם כחול, חלק כתום, אחוז ירוק)
    const solid = v => (v.startsWith('#') ? hex(v) : null);
    Object.assign(C, {
      bg: hex(th.bg), panel: solid(th.bg2) || hex(th.bg2), panel2: hex(th.bg2), ink: hex(th.c.ink), soft: hex(th.c.soft),
      gold: hex(th.c.key), x: hex(th.c.whole), y: hex(th.c.part), line: hex(th.c.pct), bad: hex(th.c.trap), ok: hex(th.c.pct), grid: hex(th.bg2)
    });
    const RC = { whole: C.x, part: C.y, pct: C.line, x: C.gold, trap: C.bad, op: C.ink };
    const runs = text => {
      const out = []; const re = /⟦(\w+)\|([^⟧]*)⟧(%?)/g; let i = 0, m;
      while ((m = re.exec(text))) { if (m.index > i) out.push([text.slice(i, m.index)]); out.push([m[2] + m[3], RC[m[1]], true]); i = m.index + m[0].length; }
      if (i < text.length) out.push([text.slice(i)]);
      return out;
    };
    const D = new eng.Deck(`${topic.name} · ${topic.grade}`);
    const label = `${topic.name} · ${topic.grade}`;
    if (E.generic) return deckG();
    const probs = E.set(topic, seed, [[1, 'part'], [2, seed % 2 ? 'whole' : 'pct'], [3, ['down', 'before', 'up'][seed % 3]]]);
    const extra = E.set(topic, seed + 17, [[2, seed % 2 ? 'pct' : 'whole'], [3, 'down']]);

    // 1. שער + למה צריך + שאלת פתיחה
    K.cover(D, { title: `${topic.name} · כיתה ${topic.grade}`, sub: 'ערכה: רוני מודן · שחקים', why: topic.why, hook: topic.hook, emoji: '%', label });

    // 2. הרעיון הגדול
    {
      const s = D.slide({ label, trans: 'fade' });
      K.head(s, 'הרעיון הגדול');
      const W3 = [[topic.labels.part, RC.part], [' = ', C.ink], [topic.labels.pct, RC.pct], [' · ', C.ink], [topic.labels.whole, RC.whole]];
      s.txt(200, 230, 1520, 170, W3.map(([t, c]) => [t, c, true]), { size: 80, align: 'center', anim: 'zoom', delay: 200 });
      s.say(topic.ideaSay, 0);
      topic.method.forEach((m, i) => {
        s.next();
        s.rect(200, 450 + i * 180, 1520, 160, { fill: C.panel, r: 0.2, anim: 'rise' });
        s.txt(240, 462 + i * 180, 1440, 66, `${m.n}. ${m.t}`, { size: 25, bold: true, anim: 'rise', delay: 120 });
        s.txt(240, 535 + i * 180, 1440, 60, m.why, { size: 22, color: C.soft, anim: 'fade', delay: 300 });
        s.say(m.t + '. ' + m.why);
      });
    }

    // 3–5. דוגמה פתורה לכל רמה, שלב בכל לחיצה
    probs.forEach(q => solvedSlide(D, q));
    function solvedSlide(D, q) {
      // ימין: שאלה, השלם, טבלה, כלל, תשובה. שמאל: המשוואות, שורה בכל לחיצה
      const s = D.slide({ label, trans: 'push' });
      K.head(s, 'פותרים יחד', topic.levels[q.level].name);
      s.rect(100, 160, 1720, 180, { fill: C.panel, r: 0.12, anim: null });
      s.txt(140, 172, 1640, 160, runs(q.text), { size: 32, anim: 'fade', spacing: 1.2 });
      s.say(E.plain(q.text), 0);
      const RX = 1000, RW = 820;
      // שלב 1: השלם
      s.next(); s.say(q.labelWhole);
      s.txt(RX, 370, RW, 70, `השלם: ${q.labelWhole} = 100%`, { size: 24, bold: true, color: C.x, fill: C.panel, align: 'center', valign: 'middle', shapeR: 0.5, anim: 'zoom' });
      // שלב 2: טבלה (שלם מימין)
      s.next(); s.say('ממלאים טבלה');
      const tb = E.table(q), cols = [['whole', topic.labels.whole, tb.whole], ['part', topic.labels.part, tb.part], ['pct', topic.labels.pct, tb.pct]];
      cols.forEach(([r, lab, v], i) => {
        const x = RX + RW - (i + 1) * (RW / 3);
        s.txt(x + 8, 470, RW / 3 - 16, 64, lab, { size: 26, bold: true, color: C.bg, fill: RC[r], align: 'center', valign: 'middle', anim: 'rise', delay: i * 200 });
        s.math(x + 8, 540, RW / 3 - 16, 96, [[v === null ? '?' : v, v === null ? C.gold : RC[r]]], { size: 38, align: 'center', valign: 'middle', fill: C.panel, anim: 'rise', delay: 200 + i * 200 });
      });
      // שלב 3: הכלל
      const rule = q.steps.find(st => st.k === 'rule');
      if (rule) { s.next(); s.say(rule.did); s.txt(RX, 660, RW, 70, rule.did, { size: 28, bold: true, color: C.gold, align: 'center', valign: 'middle', anim: 'zoom' }); }
      // שלב 4: משוואה — שורה בכל לחיצה (צד שמאל)
      const eq = q.steps.find(st => st.k === 'eq');
      const conv = q.steps.find(st => st.k === 'conv');
      const rem = q.steps.find(st => st.k === 'remain');
      const rows = (rem ? [{ cells: rem.eq }] : []).concat(conv ? [{ cells: conv.eq }] : []).concat(eq.rows.filter(r => !r.words));
      let y = 380;
      rows.forEach(row => { s.next(); y = eqRow(s, row, y); });
      s.say(eq.why);
      // שלב 5: תשובה + האם הגיוני
      s.next(); s.say(q.answerText);
      s.txt(RX + 60, 770, RW - 120, 100, q.answerText, { size: 36, bold: true, color: C.gold, fill: C.panel, align: 'center', valign: 'middle', shapeR: 0.3, anim: 'zoom' });
      const chk = q.steps.find(st => st.k === 'check');
      if (chk) s.txt(RX, 885, RW, 110, '✓ ' + chk.why, { size: 22, color: C.ok, align: 'center', anim: 'fade', delay: 300 });
    }
    // שורת מתמטיקה (LTR) עם שבר וקו צמצום אדום — במרכז העמודה השמאלית
    function eqRow(s, row, y) {
      const size = 34, cw = t => String(t).length * 46 + 30;
      const fr = row.cells.some(c => c.fr);
      const ws = row.cells.map(c => (c.fr ? Math.max(c.fr[0].reduce((a, t) => a + cw(t.t), 0), c.fr[1].reduce((a, t) => a + cw(t.t), 0)) + 20 : cw(c.t)));
      const total = ws.reduce((a, b) => a + b, 0) + (row.intent ? 230 : 0);
      let x = 520 - total / 2;
      const h = fr ? 170 : 84;
      row.cells.forEach((c, i) => {
        if (c.fr) {
          const put = (list, yy) => { const tw = list.reduce((a, t) => a + cw(t.t), 0); let xx = x + (ws[i] - tw) / 2; list.forEach(t => { s.math(xx, yy, cw(t.t), 70, [[t.t, RC[t.r] || C.ink]], { size: 30, align: 'center', valign: 'middle', anim: 'fade' }); if (t.cut) s.line(xx + 6, yy + 60, xx + cw(t.t) - 6, yy + 10, { color: C.bad, width: 4, anim: 'wipe', delay: 500 }); xx += cw(t.t); }); };
          put(c.fr[0], y); s.line(x + 4, y + 80, x + ws[i] - 4, y + 80, { color: C.ink, width: 3, anim: 'wipe' }); put(c.fr[1], y + 90);
        } else s.math(x, y + (fr ? 45 : 0), ws[i], 76, [[c.t, RC[c.r] || C.ink]], { size: size, align: 'center', valign: 'middle', anim: 'fade', delay: i * 80, fill: row.res === i ? C.panel : undefined });
        x += ws[i];
      });
      if (row.intent) { s.line(x + 20, y + (fr ? 40 : 2), x + 20, y + (fr ? 130 : 78), { color: C.bad, width: 3, anim: 'wipe', delay: 300 }); s.math(x + 34, y + (fr ? 45 : 0), 200, 76, [[row.intent, C.bad]], { size: 30, valign: 'middle', anim: 'fade', delay: 450 }); }
      return y + h + 12;
    }

    // 6. איפה הטעות? (המוקש)
    {
      const q = probs[2];
      const s = D.slide({ label, trans: 'wipe' });
      K.head(s, 'איפה הטעות?', 'מוקש');
      s.txt(160, 200, 1600, 150, runs(q.text), { size: 34, anim: 'fade', spacing: 1.2 });
      s.say('תלמיד פתר כך. איפה הטעות?', 0);
      s.txt(360, 400, 1200, 110, `תלמיד ענה: ${S.money(q.trap.wrong)}`, { size: 44, bold: true, color: C.bad, fill: C.panel, align: 'center', valign: 'middle', shapeR: 0.3, anim: 'zoom', delay: 300 });
      s.next(); s.say(q.trap.text);
      s.txt(260, 560, 1400, 240, '⚠ ' + q.trap.text, { size: 30, color: C.bad, anim: 'rise' });
      s.next(); s.txt(260, 830, 1400, 90, `התשובה הנכונה: ${q.answerText}`, { size: 34, bold: true, color: C.ok, anim: 'zoom' });
    }

    // 7–8. שאלות בזק
    extra.forEach((q, i) => {
      const s = D.slide({ label, trans: 'push' });
      K.head(s, `שאלת בזק ${i + 1}`, topic.levels[q.level].name);
      s.txt(160, 240, 1600, 200, runs(q.text), { size: 38, anim: 'rise', spacing: 1.25 });
      s.say(E.plain(q.text), 0);
      s.txt(360, 500, 1200, 80, 'מה השלם? מה חסר? כפל או חילוק?', { size: 28, color: C.soft, align: 'center', anim: 'fade', delay: 600 });
      s.next(); s.say(q.answerText);
      s.txt(560, 640, 800, 110, q.answerText, { size: 46, bold: true, color: C.gold, fill: C.panel, align: 'center', valign: 'middle', shapeR: 0.3, anim: 'zoom' });
    });

    // 9. סיכום וכרטיס יציאה
    {
      const q = E.gen(topic, 2, seed + 99, seed % 2 ? 'pct' : 'whole');
      const s = D.slide({ label, trans: 'circle' });
      K.head(s, 'מה זוכרים?');
      s.txt(200, 220, 1520, 140, topic.lesson.summary, { size: 34, bold: true, align: 'center', anim: 'rise' });
      s.say(topic.lesson.summary, 0);
      s.next();
      s.rect(260, 450, 1400, 420, { fill: C.panel, r: 0.08, anim: 'fade' });
      s.txt(300, 470, 1320, 60, 'כרטיס יציאה', { size: 30, bold: true, color: C.gold, anim: 'fade' });
      s.txt(300, 540, 1320, 200, runs(q.text), { size: 34, anim: 'rise', spacing: 1.2 });
      s.txt(300, 770, 1320, 70, `תשובה לבדיקה עצמית: ${q.answerText}`, { size: 22, color: C.soft, anim: 'fade', step: s.cur + 1 });
    }
    return D.build('blob');

    // ---------- נושא כללי: שער, רעיון, 3 דוגמאות פתורות (סעיף בכל לחיצה), איפה הטעות, סיכום ----------
    function deckG() {
      const P = topic.plans, HEB = 'אבגד';
      RC.key = C.gold;
      const probs = E.set(topic, seed, P.board);
      const imgAt = (s, vis, x, y, w, h) => {
        if (!vis) return;
        const asp = S.visAspect(vis); let ww = w, hh = w * asp; if (hh > h) { hh = h; ww = h / asp; }
        s.s.addImage({ data: S.visImg(vis, styleKey || 'night', 640, Math.round(640 * asp)), x: ww && (x + (w - ww) / 2) / 144, y: y / 144, w: ww / 144, h: hh / 144 });
      };
      K.cover(D, { title: `${topic.name} · כיתה ${topic.grade}`, sub: 'ערכה: רוני מודן · שחקים', why: topic.why, hook: topic.hook, emoji: '★', label });
      {
        const s = D.slide({ label, trans: 'fade' });
        K.head(s, 'הרעיון הגדול');
        s.txt(160, 220, 1600, 170, runs(topic.idea), { size: 66, bold: true, align: 'center', anim: 'zoom', delay: 200 });
        s.say(topic.ideaSay, 0);
        topic.method.forEach((m, i) => {
          s.next();
          s.rect(200, 450 + i * 180, 1520, 160, { fill: C.panel, r: 0.2, anim: 'rise' });
          s.txt(240, 462 + i * 180, 1440, 66, `${m.n}. ${m.t}`, { size: 25, bold: true, anim: 'rise', delay: 120 });
          s.txt(240, 535 + i * 180, 1440, 60, m.why, { size: 22, color: C.soft, anim: 'fade', delay: 300 });
          s.say(m.t + '. ' + m.why);
        });
      }
      probs.forEach(q => {
        const s = D.slide({ label, trans: 'push' });
        K.head(s, 'פותרים יחד', topic.levels[q.level].name);
        s.txt(100, 150, 1720, 170, runs(q.text), { size: 28, anim: 'fade', spacing: 1.15, fill: C.panel });
        s.say(E.plain ? E.plain(q.text) : q.text.replace(/⟦\w+\|([^⟧]*)⟧/g, '$1'), 0);
        imgAt(s, q.visual, 80, 340, 860, 640);
        let y = 340;
        const RX = 980, RW = 860, per = Math.max(110, Math.floor(700 / q.parts.length));
        q.parts.forEach((p, j) => {
          s.next(); s.say(p.ask);
          s.txt(RX, y, RW, 60, runs((q.parts.length > 1 ? HEB[j] + '. ' : '') + p.ask), { size: 22, bold: true, color: C.gold, anim: 'rise' });
          const st = p.steps[p.steps.length - 1];
          s.txt(RX, y + 58, RW, 50, st.did + (st.why ? ' — ' + st.why : ''), { size: 17, color: C.soft, anim: 'fade', delay: 300 });
          s.next(); s.say(p.answerText);
          s.txt(RX + 40, y + Math.min(per - 66, 108), RW - 80, 56, p.answerText, { size: 24, bold: true, color: C.ok, fill: C.panel, align: 'center', valign: 'middle', shapeR: 0.3, anim: 'zoom' });
          y += per;
        });
        if (q.check) s.txt(RX, 1000, RW, 60, '✓ ' + q.check, { size: 18, color: C.ok, align: 'center', anim: 'fade', delay: 300 });
      });
      // איפה הטעות?
      const tq = probs.concat(E.set(topic, seed + 33, [[3, topic.levels['3'].types[0]]])).find(q => q.level >= 2 && q.parts.some(p => p.trap && p.trap.text && p.trap.wrong !== null && p.answer.kind !== 'nums'));
      if (tq) {
        const p = tq.parts.find(pp => pp.trap && pp.trap.text && pp.trap.wrong !== null && pp.answer.kind !== 'nums');
        const wrong = p.answer.kind === 'choice' ? p.answer.options[p.trap.wrong] : S.fmtNum(p.trap.wrong);
        const s = D.slide({ label, trans: 'wipe' });
        K.head(s, 'איפה הטעות?', 'מוקש');
        s.txt(160, 170, 1600, 150, runs(tq.text), { size: 28, anim: 'fade', spacing: 1.15 });
        s.txt(160, 330, 1600, 70, runs(p.ask), { size: 26, bold: true, color: C.gold, anim: 'fade' });
        s.say('תלמיד פתר כך. איפה הטעות?', 0);
        s.txt(360, 420, 1200, 100, runs('תלמיד ענה: ' + wrong), { size: 36, bold: true, color: C.bad, fill: C.panel, align: 'center', valign: 'middle', shapeR: 0.3, anim: 'zoom', delay: 300 });
        s.next(); s.say(p.trap.text);
        s.txt(260, 580, 1400, 220, '⚠ ' + p.trap.text, { size: 28, color: C.bad, anim: 'rise' });
        s.next(); s.txt(260, 830, 1400, 90, `התשובה הנכונה: ${p.answerText}`, { size: 30, bold: true, color: C.ok, anim: 'zoom' });
      }
      // סיכום וכרטיס יציאה
      {
        const q = E.gen(topic, P.exit[0], seed + 99, P.exit[1]);
        const s = D.slide({ label, trans: 'circle' });
        K.head(s, 'מה זוכרים?');
        s.txt(200, 200, 1520, 150, topic.lesson.summary, { size: 30, bold: true, align: 'center', anim: 'rise' });
        s.say(topic.lesson.summary, 0);
        s.next();
        s.rect(160, 400, 1600, 600, { fill: C.panel, r: 0.06, anim: 'fade' });
        s.txt(200, 415, 1520, 56, 'כרטיס יציאה', { size: 28, bold: true, color: C.gold, anim: 'fade' });
        s.txt(200, 475, 1520, 160, runs(q.text), { size: 26, anim: 'rise', spacing: 1.15 });
        imgAt(s, q.visual, 200, 640, 700, 340);
        s.txt(940, 650, 780, 330, q.parts.map((p, j) => (q.parts.length > 1 ? HEB[j] + '. ' : '') + p.ask.replace(/⟦\w+\|([^⟧]*)⟧/g, '$1')).join('\n'), { size: 22, anim: 'fade' });
      }
      return D.build('blob');
    }
  }

  S.buildDeck = buildDeck;
})(typeof window !== 'undefined' ? window : globalThis);
