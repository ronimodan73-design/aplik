/* נושא: פונקציה קווית · ח׳ א2 · שלב 1: מהי פונקציה, שיפוע.
   כל שיעור = פונקציה שמקבלת (D, E, r, o) ובונה את השקופיות. המספרים מוגרלים, החישובים בקוד. */
(function (root) {
  function makeTopics(E) {
    const { K, C, num, MINUS } = E;
    const T = {};

    // ---------- עזרים ----------
    function niceAxis(p, xmax, opts) {           // בוחר קפיצה בציר y כך שהקריאה תיפול על שנתה
      for (const ys of (opts || [5, 10, 20])) {
        const ymax = Math.ceil(p * xmax / ys) * ys;
        if (ymax / ys <= 7) return { ys, ymax };
      }
      return { ys: p, ymax: p * xmax };
    }
    function recapJumps(D, r, label, k1) {
      const S = D.slide({ label, trans: 'push' });
      K.head(S, 'תזכורת: קפיצות בציר', 'חימום');
      S.say('לפני כל גרף בודקים: בכמה עולה כל שנתה? מה המספר החסר?', 0);
      S.txt(200, 170, 1600, 60, 'לפני כל גרף בודקים: בכמה עולה כל שנתה?', { size: 28, color: C.soft, anim: 'fade', delay: 300 });
      const k2 = r.pick([50, 80].filter(v => v !== k1));
      [k1, k2].forEach((k, row) => {
        const y = 300 + row * 330;
        if (row === 1) S.next();
        [0, k, 2 * k].forEach((v, i) => {
          S.math(1560 - i * 300, y, 240, 130, String(v), { size: 54, align: 'center', valign: 'middle', fill: C.panel2, anim: 'zoom', delay: row === 0 ? 600 + i * 300 : i * 300, color: C.y });
        });
        S.txt(660, y, 240, 130, '?', { size: 60, bold: true, align: 'center', valign: 'middle', fill: C.panel, color: C.gold, anim: 'zoom', delay: row === 0 ? 1500 : 900, rtl: false });
        S.next();
        S.math(660, y, 240, 130, String(3 * k), { size: 54, align: 'center', valign: 'middle', fill: C.gold, color: C.bg, anim: 'zoom' });
        S.say(`${3 * k}. כל קפיצה ועוד ${k}.`);
        S.txt(200, y + 20, 420, 90, [['כל קפיצה ', C.ink], ['+' + k, C.line, true]], { size: 34, valign: 'middle', anim: 'rise', delay: 300 });
      });
      return S;
    }
    const exitAnswer = (S, items) => {
      S.next(); S.say('בדיקה עצמית. ' + items.join('. '));
      S.txt(200, 730, 1600, 60, 'בדיקה עצמית ✓', { size: 28, bold: true, color: C.ok, anim: 'fade' });
      items.forEach((t, i) => S.txt(200 + (items.length - 1 - i) * 540, 815, 520, 80, t, { size: 28, valign: 'middle', fill: C.panel2, anim: 'rise', delay: 200 + i * 300 }));
    };

    // ================= שיעור: מהי פונקציה =================
    T.function = {
      title: 'מהי פונקציה?', short: 'מהי פונקציה',
      inClass: 'לב השיעור: ספר עמ׳ 82 תרגיל 4. ממשיכים: עמ׳ 85 תרגיל 8 (א, ב, ג). ואחר כך משימות 1 עד 10 בדף העבודה.',
      atHome: 'ספר עמ׳ 85 תרגיל 8 (ה, ט), ומשימות 11 עד 20 בדף העבודה.\n💻 משימת מודל (חובה): "קריאת גרף" · רשות: "האם פונקציה? ייצוג בטבלה".',
      build(D, r, o) {
        const L = 'מהי פונקציה · ח׳ א2';
        const [prod, emo] = r.pick([['תפוזים', '🍊'], ['תפוחים', '🍎'], ['עגבניות', '🍅'], ['בננות', '🍌']]);
        const p = r.pick([4, 5, 6, 8]);
        const { ys, ymax } = niceAxis(p, 6);
        const KG = 'כמות (ק״ג)', NIS = 'מחיר (₪)';

        K.cover(D, { label: L, emoji: emo, title: 'מהי פונקציה?', sub: 'פונקציות · כיתה ח׳ א2',
          why: 'פונקציה היא כמו מכונה: מכניסים מספר, ויוצא מספר. מי שמכיר את המכונה יודע מראש מה ייצא, בלי לחשב כל פעם מחדש.',
          hook: `כל ק״ג ${prod} עולה ${p} ₪. איך נדע מה המחיר של כל כמות? גרף אחד עונה על הכול.` });
        recapJumps(D, r, L, ys);
        K.list(D, { label: L, title: 'מטרות השיעור', items: ['לקרוא ציר שהשנתות בו בקפיצות', 'לקרוא מתוך גרף מחיר של כמות, וכמות של מחיר', 'לכתוב כלל y = m·x מתוך המחיר של 1 ק״ג', 'להסביר מתי טבלה מתארת פונקציה'], icons: null });

        // --- מכונת הפונקציה: מכניסים x, יוצא y ---
        {
          const S = D.slide({ label: L, trans: 'circle' });
          K.head(S, 'פונקציה = מכונה', 'הרעיון');
          S.txt(200, 160, 1600, 60, 'מכניסים מספר מימין, המכונה עושה פעולה אחת, ויוצא מספר משמאל.', { size: 26, color: C.soft, align: 'center', anim: 'fade', delay: 400 });
          S.say('פונקציה היא כמו מכונה. מכניסים מספר, המכונה עושה תמיד את אותה פעולה, ויוצא מספר.', 0);
          S.rect(760, 330, 400, 300, { fill: C.panel2, line: C.gold, lw: 4, r: 0.15, anim: 'zoom', delay: 600 });
          S.txt(760, 380, 400, 80, '⚙️ המכונה', { size: 32, bold: true, color: C.gold, align: 'center', anim: 'fade', delay: 800 });
          S.math(760, 470, 400, 110, [['·', C.ink], [String(p), C.line]], { size: 72, align: 'center', valign: 'middle', anim: 'zoom', delay: 1000 });
          S.txt(1300, 260, 420, 60, [['נכנס: ', C.ink], ['x', C.x, true], [' (ק״ג)', C.soft]], { size: 28, align: 'center', anim: 'fade', delay: 600 });
          S.txt(200, 260, 420, 60, [['יוצא: ', C.ink], ['y', C.y, true], [' (₪)', C.soft]], { size: 28, align: 'center', anim: 'fade', delay: 600 });
          [1, 2, 5].forEach((v, i) => {
            S.next(); const yy = 340 + i * 110;
            S.math(1400, yy, 220, 90, [[String(v), C.x]], { size: 56, align: 'center', valign: 'middle', fill: C.panel, anim: 'left' });
            S.line(1380, yy + 45, 1180, yy + 45, { color: C.x, width: 5, arrow: true, delay: 400 });
            S.line(740, yy + 45, 640, yy + 45, { color: C.y, width: 5, arrow: true, delay: 900 });
            S.math(400, yy, 220, 90, [[String(v * p), C.y]], { size: 56, align: 'center', valign: 'middle', fill: C.panel, anim: 'zoom', delay: 1200 });
            S.say(i === 0 ? `מכניסים 1, המכונה כופלת ב־${p}, ויוצא ${p}.` : `מכניסים ${v}, ויוצא ${v * p}.`);
          });
          S.next();
          S.math(700, 700, 520, 110, [['y', C.y], [' = '], [String(p), C.line], ['·'], ['x', C.x]], { size: 60, align: 'center', valign: 'middle', fill: C.gold, color: C.bg, anim: 'zoom' });
          S.txt(200, 840, 1600, 120, 'זה הכלל של המכונה. לכל מספר שנכניס יש תשובה אחת בלבד, ולכן זו פונקציה.', { size: 30, align: 'center', anim: 'rise', delay: 500 });
          S.say(`זה הכלל של המכונה: וַיי שווה ${p} כפול איקס. לכל מספר שנכניס יש תשובה אחת בלבד, ולכן זו פונקציה.`);
        }

        // --- הרעיון ---
        {
          const S = D.slide({ label: L, trans: 'wipe' });
          K.head(S, 'הרעיון: מחיר כפונקציה של כמות', 'הרעיון');
          const add = K.panel(S);
          const g = K.graph(S, { x: 1250, y: 230, w: 540, h: 560, xmax: 6, ymax, ystep: ys, xl: KG, yl: NIS });
          S.next();
          const rows = [1, 2, 3, 4].map(v => [v, v * p]);
          K.table(S, { x: 770, y: 230, rows, xl: 'ק״ג', yl: '₪', cw: 150, rh: 68, rowDelay: 350 });
          add([['כל ק״ג עולה '], [p + ' ₪', C.y, true], ['. בטבלה: כמה קנינו, כמה שילמנו.']]);
          S.next();
          rows.forEach(([a, b], i) => S.dot(g.X(a), g.Y(b), 13, { delay: i * 300 }));
          add('כל שורה בטבלה היא נקודה בגרף.');
          S.next();
          S.line(g.X(0), g.Y(0), g.X(6), g.Y(6 * p), { color: C.line, width: 5, dur: 1200 });
          add('הנקודות על קו אחד, כמו חרוזים על חוט.');
          S.next();
          S.math(770, 830, 420, 110, [['y', C.y], [' = '], [String(p), C.line], ['·'], ['x', C.x]], { size: 54, align: 'center', valign: 'middle', fill: C.panel2, anim: 'zoom' });
          add([['הכלל: כופלים ב־'], [String(p), C.line, true], ['. לכל '], ['x', C.x, true], [' יש '], ['y', C.y, true], [' אחד.']]);
        }

        // --- ★ ידע: קוראים נקודה ---
        {
          const a = [5, 4, 3, 2].find(v => (p * v) % ys === 0) || 5;
          const S = D.slide({ label: L, trans: 'push' });
          K.head(S, `כמה עולים ${a} ק״ג?`, '★ ידע');
          const add = K.panel(S);
          const g = K.graph(S, { x: 1000, y: 220, w: 760, h: 620, xmax: 6, ymax, ystep: ys, xl: KG, yl: NIS });
          S.line(g.X(0), g.Y(0), g.X(6), g.Y(6 * p), { color: C.line, width: 5, delay: 400, dur: 900 });
          S.next();
          S.dot(g.X(a), g.Y(0), 14, { fill: C.x });
          add([['מתחילים למטה: '], [a + ' ק״ג', C.x, true]]);
          S.next();
          S.line(g.X(a), g.Y(0), g.X(a), g.Y(a * p), { color: C.x, width: 3, dash: true, dur: 700 });
          S.dot(g.X(a), g.Y(a * p), 14, { delay: 700 });
          add('עולים כמו מעלית עד הקו.');
          S.next();
          S.line(g.X(a), g.Y(a * p), g.X(0), g.Y(a * p), { color: C.y, width: 3, dash: true, dur: 700 });
          S.txt(g.X(0) - 190, g.Y(a * p) - 32, 170, 64, `${a * p} ₪`, { size: 28, bold: true, color: C.bg, fill: C.y, align: 'center', valign: 'middle', anim: 'zoom', delay: 700 });
          add([['הולכים שמאלה למחיר: '], [a * p + ' ₪', C.y, true]]);
          S.next();
          add([['בודקים בחשבון: '], [`${a}·${p} = ${a * p}`, C.gold, true], [' ✓']]);
        }

        // --- ★★ יישום: ממחיר של 1 לכלל ---
        {
          const [item, iemo] = r.pick([['מחברת', '📒'], ['עט', '🖊️'], ['גלידה', '🍦'], ['כרטיס', '🎟️']]);
          const c = r.pick([3, 4, 6, 7, 9].filter(v => v !== p));
          const n = r.int(5, 9);
          const S = D.slide({ label: L, trans: 'push' });
          K.head(S, `${iemo} ${item} עולה ${c} ₪. כמה עולות ${n}?`, '★★ יישום');
          const add = K.panel(S);
          S.next();
          K.table(S, { x: 1300, y: 220, rows: [[1, c], [2, 2 * c], [3, 3 * c]], xl: 'כמות', yl: '₪', rowDelay: 350 });
          add('כל פריט נוסף: עוד ' + c + ' ₪.');
          S.next();
          S.math(780, 300, 460, 110, [[String(n), C.x], ['·'], [String(c), C.line], [' = '], [String(n * c), C.y]], { size: 50, align: 'center', valign: 'middle', fill: C.panel2, anim: 'zoom' });
          add([['כמות כפול מחיר של אחד: '], [`${n}·${c} = ${n * c}`, C.gold, true]]);
          S.next();
          S.math(780, 480, 460, 110, [['y', C.y], [' = '], [String(c), C.line], ['·'], ['x', C.x]], { size: 54, align: 'center', valign: 'middle', fill: C.gold, color: C.bg, anim: 'zoom' });
          add([['המחיר של אחד הוא המספר שליד '], ['x', C.x, true]]);
        }

        // --- ★★★ נימוק: האם זו פונקציה? ---
        {
          const k = r.pick([5, 6, 8, 10]);
          const notFn = r() < 0.6;
          const rows = notFn ? [[1, k], [2, 2 * k], [2, 2 * k + r.pick([2, 3, 5])], [3, 3 * k]] : [[1, k], [2, 2 * k], [3, 2 * k], [4, 3 * k]];
          const S = D.slide({ label: L, trans: 'push' });
          K.head(S, 'האם הטבלה מתארת פונקציה?', '★★★ נימוק');
          const add = K.panel(S);
          const t = K.table(S, { x: 1300, y: 220, rows, rowDelay: 250, step: 0 });
          S.next();
          S.rect(t.x - 12, t.cells[1].y - 6, t.w + 24, (notFn ? 2 : 2) * t.rh + 12, { line: C.gold, lw: 4, r: 0.1, anim: 'zoom' });
          if (notFn) add([['ל־'], ['x = 2', C.x, true], [' יש שני ערכים של '], ['y', C.y, true], [`: ${rows[1][1]} וגם ${rows[2][1]}.`]], 130);
          else add([['ל־'], ['x = 2', C.x, true], [' ול־'], ['x = 3', C.x, true], [' אותו '], ['y', C.y, true], [`: ${2 * k}. זה מותר!`]], 130);
          S.next();
          S.txt(740, 560, 520, 150, notFn ? 'לא פונקציה ✗' : 'כן, פונקציה ✓', { size: 40, bold: true, color: C.bg, fill: notFn ? C.bad : C.ok, align: 'center', valign: 'middle', anim: 'zoom' });
          add(notFn ? 'מכונה לא נותנת שתי תשובות לאותו מספר.' : 'מותר ששני מספרים יתנו אותה תשובה.');
        }

        // --- ★★★★ חשיבה: ממחיר של כמה ק״ג לכלל ---
        {
          const q = r.pick([6, 7, 9, 12].filter(v => v !== p));
          const k = r.pick([2, 3, 4]);
          const n = r.pick([5, 6, 10].filter(v => v !== k));
          const S = D.slide({ label: L, trans: 'push' });
          K.head(S, `${k} ק״ג עולים ${k * q} ₪. כמה עולים ${n} ק״ג?`, '★★★★ חשיבה');
          const add = K.panel(S);
          S.next();
          S.math(900, 250, 860, 110, [[`${k * q} : ${k} = `], [String(q), C.line]], { size: 50, align: 'center', valign: 'middle', fill: C.panel2, anim: 'zoom' });
          add([['קודם: כמה עולה '], ['1 ק״ג', C.x, true], ['? מחלקים.']]);
          S.next();
          S.math(900, 420, 860, 110, [[String(n), C.x], ['·'], [String(q), C.line], [' = '], [String(n * q), C.y]], { size: 50, align: 'center', valign: 'middle', fill: C.panel2, anim: 'zoom' });
          add([['עכשיו כופלים: '], [`${n}·${q} = ${n * q} ₪`, C.gold, true]]);
          S.next();
          S.math(900, 590, 860, 110, [['y', C.y], [' = '], [String(q), C.line], ['·'], ['x', C.x]], { size: 54, align: 'center', valign: 'middle', fill: C.gold, color: C.bg, anim: 'zoom' });
          add('הסוד: קודם כמה עולה אחד.');
        }

        K.textCard(D, { label: L, title: 'מה עושים היום בכיתה?', text: o.inClass || this.inClass });
        {
          const e = r.pick([3, 7, 8, 9].filter(v => v !== p));
          const n = r.pick([3, 4, 6]);
          const S = D.slide({ label: L, trans: 'circle' });
          K.head(S, 'כרטיס יציאה', 'סיום'); S.say('ענו לבד במחברת, ואז לחצו לבדיקה עצמית.', 0);
          S.rect(200, 220, 1600, 500, { fill: C.panel, r: 0.08, anim: 'fade', delay: 200 });
          S.txt(260, 260, 1480, 90, `א. כל ק״ג עולה ${e} ₪. כמה עולים ${n} ק״ג?`, { size: 34, anim: 'rise', delay: 400 });
          S.txt(260, 380, 1480, 90, 'ב. כתבו את הכלל: y = ___·x', { size: 34, anim: 'rise', delay: 700 });
          S.txt(260, 500, 1480, 90, 'ג. האם בפונקציה מותר ששני x יקבלו אותו y?', { size: 34, anim: 'rise', delay: 1000 });
          exitAnswer(S, [`א. ${n}·${e} = ${n * e} ₪`, `ב. y = ${e}·x`, 'ג. כן, מותר']);
        }
        K.textCard(D, { label: L, title: 'שיעורי בית', text: o.atHome || this.atHome });
      }
    };

    // ================= שיעור: שיפוע =================
    T.slope = {
      title: 'שיפוע: גובה המדרגה', short: 'שיפוע',
      inClass: 'לב השיעור: ספר עמ׳ 88 המשימה "שיפוע". ממשיכים: עמ׳ 89 המשימה "שיפועים שונים" (א, ב, ה). ואחר כך משימות 1 עד 10 בדף העבודה.',
      atHome: 'ספר עמ׳ 94 תרגילים 1, 2, ומשימות 11 עד 20 בדף העבודה.\n💻 משימת מודל (חובה): "זיהוי מדרגה מתוך גרף" · רשות: "זיהוי פונקציה עולה או יורדת".',
      build(D, r, o) {
        const L = 'שיפוע · ח׳ א2';
        const v = r.pick([40, 50, 60]);
        const HR = 'זמן (שעות)', KM = 'דרך (ק״מ)';

        K.cover(D, { label: L, emoji: '🚗', title: 'שיפוע: גובה המדרגה', sub: 'פונקציות · כיתה ח׳ א2',
          why: 'שיפוע הוא כמה מטפסים בכל צעד. מדרגות גבוהות = מטפסים מהר. ככה יודעים מה גדל מהר יותר: מחיר, מרחק או חיסכון.',
          hook: 'מכונית נוסעת שעה אחרי שעה. איך רואים בגרף כמה מהר היא נוסעת? התשובה מסתתרת ב"מדרגה" אחת קטנה.' });

        // תזכורת מהשיעור הקודם
        {
          const p = r.pick([4, 5, 6]);
          const S = D.slide({ label: L, trans: 'push' });
          K.head(S, 'תזכורת: מה זכרנו?', 'חימום');
          const add = K.panel(S);
          K.table(S, { x: 1300, y: 220, rows: [[1, p], [2, 2 * p], [3, 3 * p]], xl: 'ק״ג', yl: '₪', rowStep: i => i + 1 });
          S.cur = 1; add(`1 ק״ג עולה ${p} ₪.`);
          S.cur = 3;
          [0, 1].forEach(i => S.txt(1660, 220 + 68 * 0 + 70 * (i + 1) + 35, 140, 70, '+' + p, { size: 30, bold: true, color: C.line, rtl: false, anim: 'zoom', delay: i * 300 }));
          add(`כל ק״ג נוסף מוסיף ${p} ₪.`);
          S.next();
          S.math(780, 500, 460, 110, [['y', C.y], [' = '], [String(p), C.line], ['·'], ['x', C.x]], { size: 54, align: 'center', valign: 'middle', fill: C.gold, color: C.bg, anim: 'zoom' });
          add('מה שמוסיפים בכל צעד הוא השיפוע.');
        }
        K.list(D, { label: L, title: 'מטרות השיעור', items: ['למצוא גובה מדרגה בגרף ובטבלה', 'לכתוב כלל y = m·x מתוך גובה המדרגה', 'להבחין בין פונקציה עולה, יורדת וקבועה', 'להשוות: איזה גרף תלול יותר'], icons: null });

        // --- הרעיון: מדרגות ---
        {
          const S = D.slide({ label: L, trans: 'wipe' });
          K.head(S, 'הרעיון: גובה המדרגה', 'הרעיון');
          const add = K.panel(S);
          const g = K.graph(S, { x: 1000, y: 220, w: 760, h: 620, xmax: 4, ymax: 4 * v, ystep: v, xl: HR, yl: KM });
          S.line(g.X(0), g.Y(0), g.X(4), g.Y(4 * v), { color: C.line, width: 5, delay: 400, dur: 1000 });
          S.next();
          S.line(g.X(0), g.Y(0), g.X(1), g.Y(0), { color: C.x, width: 7 });
          S.txt(g.X(0.5) - 60, g.Y(0) - 60, 120, 50, '1', { size: 28, bold: true, color: C.x, align: 'center', rtl: false, anim: 'fade', delay: 400 });
          add([['צעד אחד ימינה: '], ['שעה', C.x, true]]);
          S.next();
          S.line(g.X(1), g.Y(0), g.X(1), g.Y(v), { color: C.y, width: 7 });
          S.txt(g.X(1) + 12, g.Y(v / 2) - 25, 120, 50, String(v), { size: 28, bold: true, color: C.y, rtl: false, align: 'left', anim: 'fade', delay: 400 });
          add([['מטפסים '], [v + ' ק״מ', C.y, true], ['. זו מדרגה.']]);
          S.next();
          for (let i = 1; i < 4; i++) {
            S.line(g.X(i), g.Y(i * v), g.X(i + 1), g.Y(i * v), { color: C.x, width: 7, delay: (i - 1) * 600 });
            S.line(g.X(i + 1), g.Y(i * v), g.X(i + 1), g.Y((i + 1) * v), { color: C.y, width: 7, delay: (i - 1) * 600 + 300 });
          }
          add('כל המדרגות שוות, ולכן הקו ישר.');
          S.next();
          S.math(140, 800, 520, 100, [['y', C.y], [' = '], [String(v), C.line], ['·'], ['x', C.x]], { size: 50, align: 'center', valign: 'middle', fill: C.gold, color: C.bg, anim: 'zoom' });
          add([['השיפוע הוא '], [String(v), C.line, true], [', המספר שליד x.']]);
        }

        // --- עולה, יורדת או קבועה: לפי המקדם של x (מהציור) ---
        {
          const S = D.slide({ label: L, trans: 'wipe' });
          K.head(S, 'עולה, יורדת או קבועה?', 'הרעיון');
          const G3 = [
            { x: 1330, f: v => 2 * v, rule: [['y', C.y], [' = '], ['2', C.line], ['·'], ['x', C.x]], m: '2', word: 'עולה · מדרגות', col: C.ok, say: 'כמו לעלות במדרגות. המקדם של x הוא 2, מספר חיובי, ולכן הפונקציה עולה.' },
            { x: 730, f: v => 8 - 2 * v, rule: [['y', C.y], [' = '], [MINUS + '2', C.bad], ['·'], ['x', C.x], [' + 8']], m: MINUS + '2', word: 'יורדת · מגלשה', col: C.bad, say: 'כמו מגלשה. המקדם של x הוא מינוס 2, מספר שלילי, ולכן הפונקציה יורדת.' },
            { x: 130, f: () => 4, rule: [['y', C.y], [' = 4']], m: '0', word: 'קבועה · רצפה', col: C.gold, say: 'כמו ללכת על רצפה ישרה. אין x בכלל, המקדם הוא אפס, ולכן הפונקציה קבועה.' }];
          const gs = G3.map(o => K.graph(S, { x: o.x + 40, y: 230, w: 400, h: 360, xmax: 4, ymax: 8, ystep: 2 }));
          S.txt(200, 160, 1600, 50, 'בגרף תמיד הולכים משמאל לימין, כמו ש־x גדל ➜', { size: 24, color: C.x, bold: true, align: 'center', anim: 'fade', delay: 600 });
          S.say('בגרף תמיד הולכים משמאל לימין, כמו ש איקס גדל.', 0);
          G3.forEach((o, i) => {
            S.next(); const g = gs[i];
            S.line(g.X(0), g.Y(o.f(0)), g.X(4), g.Y(o.f(4)), { color: o.col, width: 6, dur: 1000 });
            S.math(o.x + 40, 652, 420, 62, o.rule, { size: 34, align: 'center', valign: 'middle', fill: C.panel2, anim: 'rise', delay: 800 });
            S.txt(o.x + 40, 718, 420, 60, [[o.word, o.col, true]], { size: 28, align: 'center', valign: 'middle', anim: 'zoom', delay: 1200 });
            S.txt(o.x + 250, 778, 200, 50, 'המקדם:', { size: 24, align: 'right', anim: 'fade', delay: 1500 });
            S.math(o.x + 40, 778, 200, 50, [[o.m, o.col]], { size: 26, align: 'right', anim: 'fade', delay: 1500 });
            S.say(o.say);
          });
          S.next();
          S.rect(160, 845, 1600, 135, { fill: C.panel, r: 0.1, anim: 'zoom' });
          S.txt(160, 852, 1600, 56, 'המקדם של x הוא השיפוע:', { size: 26, align: 'center', anim: 'fade', delay: 200 });
          S.txt(160, 910, 1600, 60, [['חיובי ← עולה', C.ok, true], ['   ·   '], ['שלילי ← יורדת', C.bad, true], ['   ·   '], ['אפס ← קבועה', C.gold, true]], { size: 28, align: 'center', valign: 'middle', anim: 'fade', delay: 400 });
          S.say('הכלל: המקדם של איקס הוא השיפוע. חיובי, עולה. שלילי, יורדת. אפס, קבועה.');
        }

        // --- ★ ידע: מדרגה בגרף (משבצת ≠ 1) ---
        {
          const m = r.pick([4, 6]), ys = 2;
          const S = D.slide({ label: L, trans: 'push' });
          K.head(S, 'מה גובה המדרגה בגרף?', '★ ידע');
          const add = K.panel(S);
          const g = K.graph(S, { x: 1000, y: 220, w: 760, h: 620, xmax: 3, ymax: 3 * m, ystep: ys, xl: 'x', yl: 'y' });
          S.line(g.X(0), g.Y(0), g.X(3), g.Y(3 * m), { color: C.line, width: 5, delay: 400, dur: 900 });
          S.next();
          S.rect(g.X(0) - 62, g.Y(ys) - 24, 56, 48, { line: C.gold, lw: 4, r: 0.2, anim: 'zoom' });
          add([['זהירות! כל משבצת למעלה היא '], [String(ys), C.y, true], [', לא 1.']]);
          S.next();
          S.line(g.X(1), g.Y(m), g.X(2), g.Y(m), { color: C.x, width: 7 });
          add([['צעד אחד ימינה: '], ['x', C.x, true], [' גדל ב־1.']]);
          S.next();
          S.line(g.X(2), g.Y(m), g.X(2), g.Y(2 * m), { color: C.y, width: 7 });
          S.txt(g.X(2) + 12, g.Y(1.5 * m) - 25, 240, 50, `${m / ys} משבצות`, { size: 22, bold: true, color: C.y, align: 'left', anim: 'fade', delay: 300 });
          add([['עולים '], [`${m / ys} משבצות`, C.y, true], [` · ${ys} = `], [String(m), C.y, true]]);
          S.next();
          add([['גובה המדרגה: '], [String(m), C.line, true]]);
          add([['הכלל: '], [`y = ${m}·x`, C.gold, true]]);
        }

        // --- ★★ יישום: מטבלה לכלל ---
        {
          const d = r.pick([3, 5, 7, 8]);
          const S = D.slide({ label: L, trans: 'push' });
          K.head(S, 'מהטבלה לכלל: מה השיפוע?', '★★ יישום');
          const add = K.panel(S);
          const t = K.table(S, { x: 1300, y: 220, rows: [1, 2, 3, 4].map(a => [a, a * d]), rowDelay: 250, step: 0 });
          S.next();
          [0, 1, 2].forEach(i => S.txt(1000, t.cells[i].y + 35, 260, 70, [['+' + d, C.line, true], [' ↓', C.line]], { size: 30, rtl: false, align: 'right', anim: 'zoom', delay: i * 350 }));
          add([['בודקים בכמה '], ['y', C.y, true], [' גדל כש־'], ['x', C.x, true], [' גדל ב־1: '], ['+' + d, C.line, true]]);
          S.next();
          S.math(780, 600, 460, 110, [['y', C.y], [' = '], [String(d), C.line], ['·'], ['x', C.x]], { size: 54, align: 'center', valign: 'middle', fill: C.gold, color: C.bg, anim: 'zoom' });
          add('מה שמוסיפים בכל צעד הוא השיפוע.');
        }

        // --- ★★★ נימוק: עולה או יורדת? ---
        {
          const d = r.pick([2, 3, 4, 5]);
          const S = D.slide({ label: L, trans: 'push' });
          K.head(S, 'עולה או יורדת?', '★★★ נימוק');
          const add = K.panel(S);
          const t = K.table(S, { x: 1300, y: 220, rows: [0, 1, 2, 3].map(a => [a, (4 - a) * d]), rowDelay: 250, step: 0 });
          S.next();
          [0, 1, 2].forEach(i => S.txt(1000, t.cells[i].y + 35, 260, 70, [[num(-d), C.bad, true], [' ↓', C.bad]], { size: 30, rtl: false, align: 'right', anim: 'zoom', delay: i * 350 }));
          add([['כש־'], ['x', C.x, true], [' גדל ב־1, '], ['y', C.y, true], [' קטן ב־' + d]]);
          S.next();
          S.txt(760, 600, 480, 130, 'יורדת ↓', { size: 46, bold: true, color: C.bg, fill: C.bad, align: 'center', valign: 'middle', anim: 'zoom' });
          add([['הפונקציה יורדת, השיפוע '], [num(-d), C.bad, true], ['.']]);
          S.next();
          add('חיובי: מדרגות. שלילי: מגלשה. אפס: רצפה.');
        }

        // --- ★★★★ חשיבה: מכונית מול אופניים ---
        {
          const v1 = r.pick([50, 60, 80]), v2 = r.pick([10, 15, 20]), t = r.pick([2, 3]);
          const S = D.slide({ label: L, trans: 'push' });
          K.head(S, `מכונית: ${v1} ק״מ בשעה. אופניים: ${v2} ק״מ בשעה.`, '★★★★ חשיבה');
          const add = K.panel(S);
          S.next();
          S.math(900, 230, 860, 100, [['🚗  '], ['y', C.y], [' = '], [String(v1), C.line], ['·'], ['x', C.x]], { size: 46, align: 'center', valign: 'middle', fill: C.panel2, anim: 'zoom' });
          S.math(900, 350, 860, 100, [['🚲  '], ['y', C.y], [' = '], [String(v2), C.purple], ['·'], ['x', C.x]], { size: 46, align: 'center', valign: 'middle', fill: C.panel2, anim: 'zoom', delay: 400 });
          add('כותבים כלל לכל אחד: המהירות היא השיפוע.');
          S.next();
          S.math(900, 500, 860, 100, [[`${v1 * t} : ${v1} = `], [String(t), C.x]], { size: 46, align: 'center', valign: 'middle', fill: C.panel2, anim: 'zoom' });
          add([[`כמה זמן נוסעת המכונית ${v1 * t} ק״מ? `], [t + ' שעות', C.x, true]]);
          S.next();
          S.txt(900, 650, 860, 120, `המכונית תלולה יותר, כי ${v1} > ${v2}`, { size: 28, bold: true, color: C.bg, fill: C.gold, align: 'center', valign: 'middle', anim: 'zoom' });
          add('מדרגה גבוהה: תלול ומהיר.');
        }

        K.textCard(D, { label: L, title: 'מה עושים היום בכיתה?', text: o.inClass || this.inClass });
        {
          const k = r.pick([4, 6, 7, 9]);
          const S = D.slide({ label: L, trans: 'circle' });
          K.head(S, 'כרטיס יציאה', 'סיום'); S.say('ענו לבד במחברת, ואז לחצו לבדיקה עצמית.', 0);
          S.rect(200, 220, 1600, 500, { fill: C.panel, r: 0.08, anim: 'fade', delay: 200 });
          K.table(S, { x: 300, y: 250, rows: [[1, k], [2, 2 * k], [3, 3 * k]], cw: 130, rh: 62, rowDelay: 200 });
          S.txt(700, 260, 1040, 90, 'א. מה גובה המדרגה בטבלה?', { size: 34, anim: 'rise', delay: 400 });
          S.txt(700, 380, 1040, 90, 'ב. כתבו את הכלל.', { size: 34, anim: 'rise', delay: 700 });
          S.txt(700, 500, 1040, 90, 'ג. פונקציה עם שיפוע שלילי: עולה או יורדת?', { size: 34, anim: 'rise', delay: 1000 });
          exitAnswer(S, [`א. ${k}`, `ב. y = ${k}·x`, 'ג. יורדת']);
        }
        K.textCard(D, { label: L, title: 'שיעורי בית', text: o.atHome || this.atHome });
      }
    };

    // ================= הרעיון המזוקק: כל קו = התחלה + צעד =================
    const IDEA = (S, y0) => S.txt(200, y0, 1600, 70, [['כל קו = '], ['התחלה', C.purple, true], [' + '], ['צעד', C.line, true], ['.  y = '], ['m', C.line, true], ['·x + '], ['b', C.purple, true]], { size: 30, bold: true, align: 'center', valign: 'middle', fill: C.panel, anim: 'fade' });
    const RULE = (m, b) => [['y', C.y], [' = '], [String(m), C.line], ['·'], ['x', C.x]].concat(b ? [[b > 0 ? ' + ' : ' ' + MINUS + ' '], [String(Math.abs(b)), C.purple]] : []);

    T.line = {
      title: 'התחלה וצעד: y = m·x + b', short: 'התחלה וצעד',
      inClass: 'לב השיעור: ספר, השיעור "הפונקציה הקווית y = mx + b". ואחר כך משימות 1 עד 10 בדף העבודה.',
      atHome: 'משימות 11 עד 20 בדף העבודה.\n💻 משימת מודל (חובה) של השיעור.',
      build(D, r, o) {
        const L = 'התחלה וצעד · ח׳ א2';
        const b = r.pick([6, 8, 10, 12]), m = r.pick([2, 3, 4]);
        K.cover(D, { label: L, emoji: '🚕', title: 'התחלה וצעד', sub: 'הפונקציה הקווית · כיתה ח׳ א2',
          why: 'כל קו בעולם בנוי משני דברים בלבד: איפה מתחילים, וכמה מטפסים בכל צעד. מי שמבין את שניהם פותר כל שאלה על קו.',
          hook: `מונית: ${b} ₪ ברגע שנכנסים, ועוד ${m} ₪ על כל ק״מ. כמה משלמים על 5 ק״מ?` });
        {
          const S = D.slide({ label: L, trans: 'push' });
          K.head(S, 'תזכורת: מה זה שיפוע?', 'חימום');
          const add = K.panel(S);
          const g = K.graph(S, { x: 1000, y: 220, w: 760, h: 600, xmax: 4, ymax: 8, ystep: 2 });
          S.line(g.X(0), g.Y(0), g.X(4), g.Y(8), { color: C.line, width: 5, delay: 300 });
          S.next(); S.line(g.X(1), g.Y(2), g.X(2), g.Y(2), { color: C.x, width: 7 }); S.line(g.X(2), g.Y(2), g.X(2), g.Y(4), { color: C.y, width: 7, delay: 400 });
          add('צעד אחד ימינה, ומטפסים 2.');
          S.next(); add([['השיפוע הוא '], ['2', C.line, true], ['. הכלל '], ['y = 2·x', C.gold, true]]);
          add('היום: מה קורה כשלא מתחילים מ־0?');
        }
        K.list(D, { label: L, title: 'מטרות השיעור', items: ['להבין: כל קו = התחלה + צעד', 'למצוא בגרף את ההתחלה (b) ואת הצעד (m)', 'לתרגם סיפור לכלל y = m·x + b', 'לפתור שאלה מילולית עם הכלל'] });
        // הרעיון: מונית
        {
          const S = D.slide({ label: L, trans: 'wipe' });
          K.head(S, 'הרעיון: התחלה + צעד', 'הרעיון');
          const add = K.panel(S);
          const g = K.graph(S, { x: 1000, y: 220, w: 760, h: 600, xmax: 5, ymax: b + 5 * m + (10 - (b + 5 * m) % 10) % 10, ystep: 5, xl: 'ק״מ', yl: '₪' });
          S.next(); S.dot(g.X(0), g.Y(b), 15, { fill: C.purple });
          S.txt(g.X(0) + 20, g.Y(b) - 30, 260, 60, [['התחלה: ' + b, C.purple, true]], { size: 26, align: 'left', anim: 'zoom', delay: 300 });
          add([['נכנסים למונית: '], [b + ' ₪', C.purple, true], [', עוד לפני שנסענו.']]);
          S.next();
          for (let i = 0; i < 5; i++) { S.line(g.X(i), g.Y(b + i * m), g.X(i + 1), g.Y(b + i * m), { color: C.x, width: 6, delay: i * 500 }); S.line(g.X(i + 1), g.Y(b + i * m), g.X(i + 1), g.Y(b + (i + 1) * m), { color: C.line, width: 6, delay: i * 500 + 250 }); }
          add([['כל ק״מ: עוד '], [m + ' ₪', C.line, true], ['. זה הצעד.']]);
          S.next(); S.line(g.X(0), g.Y(b), g.X(5), g.Y(b + 5 * m), { color: C.gold, width: 4, dash: true });
          add([['5 ק״מ: '], [`${b} + 5·${m} = ${b + 5 * m}`, C.gold, true], [' ₪']]);
          S.next(); S.math(140, 830, 520, 100, RULE(m, b), { size: 46, align: 'center', valign: 'middle', fill: C.gold, color: C.bg, anim: 'zoom' });
          add('הצעד ליד x, וההתחלה לבד בסוף.');
        }
        // ★ ידע: מוצאים b ו־m בגרף
        {
          const b2 = r.pick([2, 3, 4]), m2 = 2;
          const S = D.slide({ label: L, trans: 'push' });
          K.head(S, 'מה ההתחלה ומה הצעד?', '★ ידע');
          const add = K.panel(S);
          const g = K.graph(S, { x: 1000, y: 220, w: 760, h: 600, xmax: 4, ymax: 12, ystep: 2 });
          S.line(g.X(0), g.Y(b2), g.X(4), g.Y(b2 + 4 * m2), { color: C.line, width: 5, delay: 300 });
          S.next(); S.dot(g.X(0), g.Y(b2), 15, { fill: C.purple }); add([['איפה הקו פוגש את ציר y? ב־'], [String(b2), C.purple, true], ['. זו ההתחלה.']]);
          S.next(); S.line(g.X(1), g.Y(b2 + m2), g.X(2), g.Y(b2 + m2), { color: C.x, width: 7 }); S.line(g.X(2), g.Y(b2 + m2), g.X(2), g.Y(b2 + 2 * m2), { color: C.line, width: 7, delay: 400 });
          add([['צעד ימינה, ומטפסים '], [String(m2), C.line, true], ['. זה הצעד.']]);
          S.next(); S.math(140, 830, 520, 100, RULE(m2, b2), { size: 46, align: 'center', valign: 'middle', fill: C.gold, color: C.bg, anim: 'zoom' }); add('בונים את הכלל: צעד ליד x, התחלה בסוף.');
        }
        // ★★ אוריינות: מסיפור לכלל
        {
          const [f, per, what, n] = r.pick([[50, 20, 'חודש', 6], [30, 15, 'שעה', 4], [40, 25, 'שיעור', 5]]);
          const S = D.slide({ label: L, trans: 'push' });
          K.head(S, `חדר כושר: ${f} ₪ הרשמה, ועוד ${per} ₪ לכל ${what}`, '★★ יישום');
          const add = K.panel(S);
          S.next(); S.txt(780, 250, 980, 90, [['הרשמה: פעם אחת ← '], ['התחלה: ' + f, C.purple, true]], { size: 32, fill: C.panel2, valign: 'middle', anim: 'rise' });
          add([['"הרשמה", "פעם אחת": זו '], ['ההתחלה', C.purple, true]]);
          S.next(); S.txt(780, 370, 980, 90, [[`"לכל ${what}" ← `], ['צעד: ' + per, C.line, true]], { size: 32, fill: C.panel2, valign: 'middle', anim: 'rise' });
          add([['"לכל": זה '], ['הצעד', C.line, true]]);
          S.next(); S.math(780, 500, 980, 100, RULE(per, f), { size: 46, align: 'center', valign: 'middle', fill: C.gold, color: C.bg, anim: 'zoom' });
          S.next(); S.math(780, 630, 980, 100, [[`${per}·${n} + ${f} = `], [String(per * n + f), C.y]], { size: 44, align: 'center', valign: 'middle', fill: C.panel2, anim: 'zoom' });
          add([[`${n} ${what === 'חודש' ? 'חודשים' : what === 'שעה' ? 'שעות' : 'שיעורים'}: `], [`${per * n + f} ₪`, C.gold, true]]);
        }
        // ★★★ נימוק: צ׳יפ הפך
        {
          const f = r.pick([10, 15, 20]), per = r.pick([4, 5, 6]);
          const S = D.slide({ label: L, trans: 'push' });
          K.head(S, `השכרת אופניים: ${f} ₪ פיקדון, ועוד ${per} ₪ לשעה`, '★★★ נימוק');
          const add = K.panel(S);
          S.txt(1460, 250, 300, 100, '🤖 צ׳יפ כתב:', { size: 32, valign: 'middle', anim: 'fade', delay: 300 }); S.math(780, 250, 660, 100, [['y = ' + f + '·x + ' + per, C.bad]], { size: 40, align: 'center', valign: 'middle', fill: C.panel2, anim: 'fade', delay: 300 });
          S.say(`צ׳יפ כתב: וַיי שווה ${f} כפול איקס ועוד ${per}. הוא צודק?`, 0);
          S.next(); add([['ליד x צריך לבוא מה שקורה "לכל שעה": '], [String(per), C.line, true]], 130);
          S.next(); add([['הפיקדון הוא פעם אחת, בהתחלה: '], [String(f), C.purple, true]]);
          S.next(); S.math(780, 420, 980, 100, RULE(per, f), { size: 46, align: 'center', valign: 'middle', fill: C.gold, color: C.bg, anim: 'zoom' });
          S.txt(780, 560, 980, 120, `בודקים 2 שעות: נכון ${2 * per + f} ₪. אצל צ׳יפ יוצא ${2 * f + per} ₪, ככה הפיקדון היה נספר כל שעה.`, { size: 26, anim: 'rise', delay: 500 });
          add('צ׳יפ הפך! הצעד תמיד ליד x.');
        }
        // ★★★★ חשיבה (מפמ״ר): מתי שתי תוכניות שוות?
        {
          const m1 = r.pick([10, 12]), m2 = m1 + r.pick([4, 5, 6]), t = r.pick([5, 6, 8]), b1 = (m2 - m1) * t;
          const S = D.slide({ label: L, trans: 'push' });
          K.head(S, `תוכנית א: ${b1} ₪ + ${m1} ₪ לחודש. תוכנית ב: ${m2} ₪ לחודש`, '★★★★ חשיבה');
          const add = K.panel(S);
          S.next(); S.math(780, 240, 980, 90, [['א:  '], ...RULE(m1, b1)], { size: 40, align: 'center', valign: 'middle', fill: C.panel2, anim: 'zoom' });
          S.math(780, 345, 980, 90, [['ב:  '], ...RULE(m2, 0)], { size: 40, align: 'center', valign: 'middle', fill: C.panel2, anim: 'zoom', delay: 300 });
          add('כותבים כלל לכל תוכנית.');
          S.next(); S.math(780, 460, 980, 90, [[`${m1}·x + ${b1} = ${m2}·x`]], { size: 40, align: 'center', valign: 'middle', fill: C.panel2, anim: 'zoom' });
          add('מתי המחיר שווה? משווים את שני הכללים.');
          S.next(); S.math(780, 570, 980, 90, [[`${b1} = ${m2 - m1}·x  →  x = `], [String(t), C.x]], { size: 40, align: 'center', valign: 'middle', fill: C.panel2, anim: 'zoom' });
          add([['כל חודש ב׳ יקרה ב־' + (m2 - m1) + ' ₪. אחרי '], [t + ' חודשים', C.x, true], [' השתוו.']], 130);
          S.next(); S.txt(780, 690, 980, 90, `עד ${t} חודשים ב׳ זולה, ואחר כך א׳.`, { size: 30, bold: true, color: C.bg, fill: C.gold, align: 'center', valign: 'middle', anim: 'zoom' });
          add('זו נקודת המפגש של שני הקווים.');
        }
        K.textCard(D, { label: L, title: 'מה עושים היום בכיתה?', text: o.inClass || this.inClass });
        {
          const f = r.pick([20, 30]), per = r.pick([5, 8]);
          const S = D.slide({ label: L, trans: 'circle' });
          K.head(S, 'כרטיס יציאה', 'סיום'); S.say('ענו לבד במחברת, ואז לחצו לבדיקה עצמית.', 0);
          S.rect(200, 220, 1600, 500, { fill: C.panel, r: 0.08, anim: 'fade', delay: 200 });
          S.txt(260, 260, 1480, 90, `א. חוג: ${f} ₪ דמי רישום, ועוד ${per} ₪ לכל מפגש. מה ההתחלה ומה הצעד?`, { size: 32, anim: 'rise', delay: 400 });
          S.txt(260, 400, 1480, 90, 'ב. כתבו את הכלל.', { size: 32, anim: 'rise', delay: 700 });
          S.txt(260, 520, 1480, 90, 'ג. כמה עולים 10 מפגשים?', { size: 32, anim: 'rise', delay: 1000 });
          exitAnswer(S, [`א. ${f} ו־${per}`, `ב. y = ${per}·x + ${f}`, `ג. ${per * 10 + f} ₪`]);
        }
        K.textCard(D, { label: L, title: 'שיעורי בית', text: o.atHome || this.atHome });
      }
    };

    T.twopts = {
      title: 'שיפוע משתי נקודות', short: 'שיפוע משתי נקודות',
      inClass: 'לב השיעור: ספר, השיעור "חישוב השיפוע משתי נקודות". ואחר כך משימות 1 עד 10 בדף העבודה.',
      atHome: 'משימות 11 עד 20 בדף העבודה.\n💻 משימת מודל (חובה) של השיעור.',
      build(D, r, o) {
        const L = 'שיפוע משתי נקודות · ח׳ א2';
        K.cover(D, { label: L, emoji: '⛰️', title: 'שיפוע משתי נקודות', sub: 'כיתה ח׳ א2',
          why: 'לפעמים אין לנו ציור, רק שתי נקודות. השיפוע הוא כמה טיפסנו בסך הכול, חלקי כמה צעדים עשינו.',
          hook: 'מטפס עלה מגובה 2 לגובה 14 בשישה צעדים. כמה הוא טיפס בכל צעד?' });
        K.list(D, { label: L, title: 'מטרות השיעור', items: ['שיפוע = כמה טיפסנו : כמה צעדים', 'למצוא שיפוע משתי נקודות בגרף', 'למצוא שיפוע משתי נקודות בלי גרף', 'לזהות שיפוע שלילי (יורדים)'] });
        {
          const x1 = 1, y1 = 2, x2 = 4, m = r.pick([2, 3]), y2 = y1 + m * (x2 - x1);
          const S = D.slide({ label: L, trans: 'wipe' });
          K.head(S, 'הרעיון: טיפוס : צעדים', 'הרעיון');
          const add = K.panel(S);
          const g = K.graph(S, { x: 1000, y: 220, w: 760, h: 600, xmax: 5, ymax: 12, ystep: 2 });
          S.dot(g.X(x1), g.Y(y1), 14, { delay: 300 }); S.dot(g.X(x2), g.Y(y2), 14, { delay: 600 });
          S.txt(g.X(x1) - 40, g.Y(y1) + 10, 200, 50, `(${x1}, ${y1})`, { size: 22, rtl: false, align: 'left', anim: 'fade', delay: 400 });
          S.txt(g.X(x2) - 200, g.Y(y2) - 55, 200, 50, `(${x2}, ${y2})`, { size: 22, rtl: false, align: 'right', anim: 'fade', delay: 700 });
          S.next(); S.line(g.X(x1), g.Y(y1), g.X(x2), g.Y(y1), { color: C.x, width: 7 });
          S.txt(g.X(2) - 60, g.Y(y1) + 10, 200, 50, `${x2 - x1} צעדים`, { size: 24, bold: true, color: C.x, anim: 'fade', delay: 400 });
          add([['כמה צעדים ימינה? '], [`${x2} − ${x1} = ${x2 - x1}`, C.x, true]]);
          S.next(); S.line(g.X(x2), g.Y(y1), g.X(x2), g.Y(y2), { color: C.y, width: 7 });
          S.txt(g.X(x2) + 12, g.Y((y1 + y2) / 2) - 25, 220, 50, `טיפסנו ${y2 - y1}`, { size: 24, bold: true, color: C.y, align: 'left', anim: 'fade', delay: 400 });
          add([['כמה טיפסנו? '], [`${y2} − ${y1} = ${y2 - y1}`, C.y, true]]);
          S.next(); for (let i = x1; i < x2; i++) { S.line(g.X(i), g.Y(y1 + (i - x1) * m), g.X(i + 1), g.Y(y1 + (i - x1) * m), { color: C.x, width: 4, delay: (i - x1) * 400 }); S.line(g.X(i + 1), g.Y(y1 + (i - x1) * m), g.X(i + 1), g.Y(y1 + (i + 1 - x1) * m), { color: C.line, width: 4, delay: (i - x1) * 400 + 200 }); }
          add([['מחלקים את הטיפוס לצעדים: '], [`${y2 - y1} : ${x2 - x1} = ${m}`, C.line, true]]);
          S.next(); S.math(140, 830, 520, 100, [['m = '], [`${y2 - y1}`, C.y], [' : '], [`${x2 - x1}`, C.x], [' = '], [String(m), C.line]], { size: 38, align: 'center', valign: 'middle', fill: C.gold, color: C.bg, anim: 'zoom' });
          add('השיפוע: טיפוס חלקי צעדים.');
        }
        const ex = (lvl, title, p1, p2, extra) => {
          const S = D.slide({ label: L, trans: 'push' }), dx = p2[0] - p1[0], dy = p2[1] - p1[1], m = dy / dx;
          K.head(S, title, lvl); const add = K.panel(S);
          S.math(780, 240, 980, 90, [['A', C.x], [`(${p1[0]}, ${p1[1]})      `], ['B', C.y], [`(${p2[0]}, ${p2[1]})`]], { size: 40, align: 'center', valign: 'middle', fill: C.panel2, anim: 'fade', delay: 300 });
          S.next(); S.txt(1500, 350, 260, 90, 'צעדים:', { size: 32, color: C.soft, valign: 'middle', anim: 'rise' }); S.math(780, 350, 700, 90, [[`${p2[0]} ${MINUS} ${p1[0]} = ${dx}`, C.x]], { size: 38, align: 'center', valign: 'middle', fill: C.panel2, anim: 'rise' });
          add([['צעדים: x של B פחות x של A: '], [String(dx), C.x, true]]);
          S.next(); S.txt(1500, 460, 260, 90, 'טיפוס:', { size: 32, color: C.soft, valign: 'middle', anim: 'rise' }); S.math(780, 460, 700, 90, [[`${p2[1]} ${MINUS} ${p1[1]} = `, C.y], [(dy < 0 ? MINUS : '') + Math.abs(dy), dy < 0 ? C.bad : C.y]], { size: 38, align: 'center', valign: 'middle', fill: C.panel2, anim: 'rise' });
          add(dy < 0 ? [['טיפוס: '], [num(dy), C.bad, true], ['. מספר שלילי = ירדנו!']] : [['טיפוס: y של B פחות y של A: '], [String(dy), C.y, true]]);
          S.next(); S.math(780, 570, 980, 100, [['m = '], [(dy < 0 ? MINUS : '') + Math.abs(dy), dy < 0 ? C.bad : C.y], [' : '], [String(dx), C.x], [' = '], [(m < 0 ? MINUS : '') + Math.abs(m), dy < 0 ? C.bad : C.line]], { size: 46, align: 'center', valign: 'middle', fill: C.gold, color: C.bg, anim: 'zoom' });
          add(dy < 0 ? 'שיפוע שלילי: הקו יורד, כמו מגלשה.' : 'טיפוס חלקי צעדים: זה השיפוע.');
          if (extra) extra(S, add, m);
        };
        { const a = r.int(1, 2), m = r.pick([2, 3]), d = r.pick([2, 3]); ex('★ ידע', 'מה השיפוע בין שתי הנקודות?', [a, 1], [a + d, 1 + m * d]); }
        { const a = r.int(2, 5), m = r.pick([4, 5]), d = r.pick([2, 3]), y0 = r.int(3, 9); ex('★★ יישום', 'שיפוע בלי ציור', [a, y0], [a + d, y0 + m * d]); }
        { const m = r.pick([2, 3]), d = r.pick([2, 4]), y0 = m * d + r.int(2, 6); ex('★★★ נימוק', 'עולה או יורדת? בלי ציור', [1, y0], [1 + d, y0 - m * d]); }
        { const m = r.pick([2, 3]), b0 = r.int(1, 5), xs = r.pick([3, 4]);
          ex('★★★★ חשיבה', 'הנקודה C נמצאת על אותו ישר?', [0, b0], [2, b0 + 2 * m], (S, add, mm) => {
            const xc = xs + 2, yc = b0 + xc * mm, wrongY = yc + 1, ok = r() < 0.5, yy = ok ? yc : wrongY;
            S.next(); S.math(780, 690, 980, 90, [['C', C.purple], [`(${xc}, ${yy})  ?`]], { size: 40, align: 'center', valign: 'middle', fill: C.panel2, anim: 'zoom' });
            add([['מ־A: '], [`${b0} + ${xc}·${mm} = ${yc}`, C.gold, true]]);
            S.next(); S.txt(780, 800, 980, 80, ok ? 'כן! C על הישר ✓' : `לא. על הישר צריך ${yc}, ול־C יש ${yy}.`, { size: 30, bold: true, color: C.bg, fill: ok ? C.ok : C.bad, align: 'center', valign: 'middle', anim: 'zoom' });
            add('בודקים אם מגיעים ל־C.');
          }); }
        K.textCard(D, { label: L, title: 'מה עושים היום בכיתה?', text: o.inClass || this.inClass });
        { const a = r.int(1, 3), m = r.pick([3, 4]), d = 2;
          const S = D.slide({ label: L, trans: 'circle' }); K.head(S, 'כרטיס יציאה', 'סיום'); S.say('ענו לבד במחברת, ואז לחצו לבדיקה עצמית.', 0);
          S.rect(200, 220, 1600, 500, { fill: C.panel, r: 0.08, anim: 'fade', delay: 200 });
          S.txt(260, 260, 1480, 90, [['א. מה השיפוע בין '], [`(${a}, 1)`, C.x], [' לבין '], [`(${a + d}, ${1 + m * d})`, C.y], ['?']], { size: 32, anim: 'rise', delay: 400 });
          S.txt(260, 400, 1480, 90, 'ב. הקו עולה או יורד?', { size: 32, anim: 'rise', delay: 700 });
          exitAnswer(S, [`א. ${m * d} : ${d} = ${m}`, 'ב. עולה (שיפוע חיובי)']); }
        K.textCard(D, { label: L, title: 'שיעורי בית', text: o.atHome || this.atHome });
      }
    };

    T.cross = {
      title: 'נקודות חיתוך ושטח', short: 'נקודות חיתוך',
      inClass: 'לב השיעור: ספר, השיעור "פונקציות קוויות ושטחים". ואחר כך משימות 1 עד 10 בדף העבודה.',
      atHome: 'משימות 11 עד 20 בדף העבודה.\n💻 משימת מודל (חובה) של השיעור.',
      build(D, r, o) {
        const L = 'נקודות חיתוך · ח׳ א2';
        const m = r.pick([2, 3]), k = r.pick([2, 3, 4]), b = m * k; // y = -m·x + b , פוגש את ציר x ב־k
        K.cover(D, { label: L, emoji: '🎯', title: 'נקודות חיתוך', sub: 'עם הצירים · כיתה ח׳ א2',
          why: 'איפה הקו מתחיל, ומתי הוא מגיע ל־0? למשל: כמה דלק יש בהתחלה, ומתי הוא נגמר.',
          hook: `במכל יש ${b} ליטר. כל שעה יורדים ${m} ליטר. מתי המכל ריק?` });
        K.list(D, { label: L, title: 'מטרות השיעור', items: ['חיתוך עם ציר y: ההתחלה (x = 0)', 'חיתוך עם ציר x: מתי מגיעים ל־0 (y = 0)', 'למצוא נקודות חיתוך מהכלל', 'לחשב שטח משולש בין הקו לצירים'] });
        {
          const S = D.slide({ label: L, trans: 'wipe' });
          K.head(S, 'הרעיון: איפה מתחילים, ומתי נגמר?', 'הרעיון');
          const add = K.panel(S);
          const g = K.graph(S, { x: 1000, y: 220, w: 760, h: 600, xmax: k + 1, ymax: b + 2, ystep: 2, xl: 'שעות', yl: 'ליטר' });
          S.line(g.X(0), g.Y(b), g.X(k), g.Y(0), { color: C.bad, width: 5, delay: 300 });
          S.next(); S.dot(g.X(0), g.Y(b), 15, { fill: C.purple }); S.txt(g.X(0) + 20, g.Y(b) - 30, 300, 60, [[`(0, ${b})`, C.purple, true]], { size: 26, rtl: false, align: 'left', anim: 'zoom', delay: 300 });
          add([['על ציר y תמיד '], ['x = 0', C.x, true], ['. ההתחלה: '], [String(b), C.purple, true]]);
          S.next(); for (let i = 0; i < k; i++) { S.line(g.X(i), g.Y(b - i * m), g.X(i + 1), g.Y(b - i * m), { color: C.x, width: 5, delay: i * 500 }); S.line(g.X(i + 1), g.Y(b - i * m), g.X(i + 1), g.Y(b - (i + 1) * m), { color: C.bad, width: 5, delay: i * 500 + 250 }); }
          add([['כל צעד יורדים '], [String(m), C.bad, true], ['. כמה צעדים עד 0?']]);
          S.next(); S.dot(g.X(k), g.Y(0), 15, { fill: C.gold }); S.txt(g.X(k) - 40, g.Y(0) - 70, 200, 50, `(${k}, 0)`, { size: 26, bold: true, color: C.gold, rtl: false, anim: 'zoom', delay: 300 });
          add([['על ציר x תמיד '], ['y = 0', C.y, true], ['. '], [`${b} : ${m} = ${k}`, C.gold, true], [' צעדים']]);
          S.next(); S.math(140, 830, 520, 100, [[`${MINUS}${m}·x + ${b} = 0`]], { size: 40, align: 'center', valign: 'middle', fill: C.gold, color: C.bg, anim: 'zoom' });
          add([['בחשבון: שמים '], ['y = 0', C.y, true], [' ופותרים. '], ['x = ' + k, C.gold, true]]);
        }
        // ★ קוראים מהגרף
        { const k2 = r.pick([3, 4]), b2 = r.pick([4, 6, 8]);
          const S = D.slide({ label: L, trans: 'push' }); K.head(S, 'קוראים נקודות חיתוך מהגרף', '★ ידע'); const add = K.panel(S);
          const g = K.graph(S, { x: 1000, y: 220, w: 760, h: 600, xmax: 5, ymax: 10, ystep: 2 });
          S.line(g.X(0), g.Y(b2), g.X(k2), g.Y(0), { color: C.line, width: 5, delay: 300 });
          S.next(); S.dot(g.X(0), g.Y(b2), 14, { fill: C.purple }); add([['פוגש את ציר y: '], [`(0, ${b2})`, C.purple, true]]);
          S.next(); S.dot(g.X(k2), g.Y(0), 14, { fill: C.gold }); add([['פוגש את ציר x: '], [`(${k2}, 0)`, C.gold, true]]);
          add('בנקודה על ציר, אחד המספרים תמיד 0.'); }
        // ★★ מהכלל
        { const mm = r.pick([2, 3, 4]), kk = r.pick([2, 3, 5]), bb = mm * kk;
          const S = D.slide({ label: L, trans: 'push' }); K.head(S, 'נקודות חיתוך מהכלל', '★★ יישום'); const add = K.panel(S);
          S.math(780, 240, 980, 100, [['y = ' + MINUS + mm + '·x + '], [String(bb), C.purple]], { size: 46, align: 'center', valign: 'middle', fill: C.panel2, anim: 'fade', delay: 300 });
          S.next(); S.math(780, 370, 980, 90, [['x = 0  →  y = '], [String(bb), C.purple]], { size: 40, align: 'center', valign: 'middle', fill: C.panel2, anim: 'rise' }); add([['ציר y: שמים 0 במקום x. נקודה '], [`(0, ${bb})`, C.purple, true]]);
          S.next(); S.math(780, 480, 980, 90, [[`${MINUS}${mm}·x + ${bb} = 0  →  x = `], [String(kk), C.gold]], { size: 40, align: 'center', valign: 'middle', fill: C.panel2, anim: 'rise' }); add([['ציר x: שמים 0 במקום y. נקודה '], [`(${kk}, 0)`, C.gold, true]]);
          add('מה שעל הציר מקבל 0.'); }
        // ★★★ אוריינות: סיפור
        { const L0 = r.pick([600, 800, 1200]), per = r.pick([100, 200]);
          const S = D.slide({ label: L, trans: 'push' }); K.head(S, `בכרטיס ${L0} ₪. כל שבוע מוציאים ${per} ₪`, '★★★ נימוק'); const add = K.panel(S);
          S.next(); S.math(780, 250, 980, 100, [['y = ' + MINUS + per + '·x + '], [String(L0), C.purple]], { size: 44, align: 'center', valign: 'middle', fill: C.panel2, anim: 'zoom' }); add('בכל שבוע יורדים, לכן השיפוע שלילי.');
          S.next(); add([['ציר y: '], [String(L0), C.purple, true], [' ₪, הכסף בהתחלה.']]);
          S.next(); add([['ציר x: אחרי '], [`${L0} : ${per} = ${L0 / per}`, C.gold, true], [' שבועות הכסף נגמר.']]);
          S.txt(780, 400, 980, 90, `נקודות החיתוך מספרות את הסיפור: מתחילים עם ${L0} ₪, ונגמר אחרי ${L0 / per} שבועות.`, { size: 28, anim: 'rise', delay: 300 }); }
        // ★★★★ שטח משולש (מפמ״ר)
        { const mm = r.pick([2, 3]), kk = r.pick([2, 4]), bb = mm * kk;
          const S = D.slide({ label: L, trans: 'push' }); K.head(S, 'שטח המשולש בין הקו לצירים', '★★★★ חשיבה'); const add = K.panel(S);
          const g = K.graph(S, { x: 1000, y: 220, w: 760, h: 600, xmax: kk + 1, ymax: bb + 2, ystep: 2 });
          S.line(g.X(0), g.Y(bb), g.X(kk), g.Y(0), { color: C.line, width: 5, delay: 300 });
          S.math(1000, 160, 760, 60, [['y = ' + MINUS + mm + '·x + ' + bb]], { size: 30, align: 'center', anim: 'fade', delay: 300 });
          S.next(); S.dot(g.X(0), g.Y(bb), 13, { fill: C.purple }); S.dot(g.X(kk), g.Y(0), 13, { fill: C.gold, delay: 300 }); add([['חיתוכים: '], [`(0, ${bb})`, C.purple, true], [' ו־'], [`(${kk}, 0)`, C.gold, true]]);
          S.next(); S.line(g.X(0), g.Y(0), g.X(kk), g.Y(0), { color: C.gold, width: 8 }); S.line(g.X(0), g.Y(0), g.X(0), g.Y(bb), { color: C.purple, width: 8, delay: 300 });
          add([['בסיס על ציר x: '], [String(kk), C.gold, true], ['. גובה על ציר y: '], [String(bb), C.purple, true]]);
          S.next(); S.math(140, 830, 520, 100, [[`${kk}·${bb} : 2 = `], [String(kk * bb / 2), C.line]], { size: 44, align: 'center', valign: 'middle', fill: C.gold, color: C.bg, anim: 'zoom' });
          add('שטח משולש: בסיס כפול גובה, חלקי 2.'); }
        K.textCard(D, { label: L, title: 'מה עושים היום בכיתה?', text: o.inClass || this.inClass });
        { const mm = r.pick([2, 4]), kk = 3, bb = mm * kk;
          const S = D.slide({ label: L, trans: 'circle' }); K.head(S, 'כרטיס יציאה', 'סיום'); S.say('ענו לבד במחברת, ואז לחצו לבדיקה עצמית.', 0);
          S.rect(200, 220, 1600, 500, { fill: C.panel, r: 0.08, anim: 'fade', delay: 200 });
          S.math(260, 250, 1480, 90, [['y = ' + MINUS + mm + '·x + ' + bb]], { size: 38, align: 'right', anim: 'rise', delay: 300 });
          S.txt(260, 360, 1480, 90, 'א. איפה הקו חותך את ציר y?', { size: 32, anim: 'rise', delay: 500 });
          S.txt(260, 470, 1480, 90, 'ב. איפה הקו חותך את ציר x?', { size: 32, anim: 'rise', delay: 800 });
          S.txt(260, 580, 1480, 90, 'ג. מה שטח המשולש בין הקו לצירים?', { size: 32, anim: 'rise', delay: 1100 });
          exitAnswer(S, [`א. (0, ${bb})`, `ב. (${kk}, 0)`, `ג. ${kk * bb / 2}`]); }
        K.textCard(D, { label: L, title: 'שיעורי בית', text: o.atHome || this.atHome });
      }
    };

    // שיעורים שיתווספו בשלבים הבאים (מופיעים במחולל כ"בקרוב")
    T.soon = ['מציאת משוואת ישר מנקודה ושיפוע'];

    // בניית מצגת שבועית: שקופית שער לכל שיעור + השיעורים
    T.buildDeck = async function (E2, keys, o) {
      const titles = keys.map(k => T[k].short).join(' · ');
      const D = new E.Deck('ח׳ א2 · ' + titles);
      D.parts = [];
      // לכל שיעור אקראיות משלו: אותו שיעור ואותו מספר = אותם מספרים תמיד (חשוב להקלטות הקול של רוני)
      keys.forEach(k => { const h = [...k].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
        const start = D.slides.length; T[k].build(D, E.rng(((o.seed || 1) * 1000003 + h) >>> 0), (o.texts && o.texts[k]) || {});
        D.parts.push({ k, start, end: D.slides.length }); });
      return D;
    };
    return T;
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = makeTopics;
  else root.RoniTopicsLinear = makeTopics(root.RoniPPT);
})(this);
