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
  }

  S.buildDeck = buildDeck;
})(typeof window !== 'undefined' ? window : globalThis);
