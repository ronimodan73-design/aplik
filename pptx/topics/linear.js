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
          add([['כל ק״ג עולה '], [p + ' ₪', C.y, true], ['. בטבלה: כמה קנינו, וכמה שילמנו.']]);
          S.next();
          rows.forEach(([a, b], i) => S.dot(g.X(a), g.Y(b), 13, { delay: i * 300 }));
          add('כל שורה בטבלה היא נקודה אחת בגרף. כמו לתלות תמונה על הקיר: כמה ימינה, כמה למעלה.');
          S.next();
          S.line(g.X(0), g.Y(0), g.X(6), g.Y(6 * p), { color: C.line, width: 5, dur: 1200 });
          add('כל הנקודות על קו אחד, כמו חרוזים על חוט. זה הגרף של הפונקציה.');
          S.next();
          S.math(770, 830, 420, 110, [['y', C.y], [' = '], [String(p), C.line], ['·'], ['x', C.x]], { size: 54, align: 'center', valign: 'middle', fill: C.panel2, anim: 'zoom' });
          add([['הכלל: מכפילים את מספר הק״ג ב־'], [String(p), C.line, true], ['. לכל '], ['x', C.x, true], [' יש '], ['y', C.y, true], [' אחד בלבד: זו פונקציה!']], 150);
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
          add([['מתחילים למטה, בשורה של הכמות: '], [a + ' ק״ג', C.x, true]]);
          S.next();
          S.line(g.X(a), g.Y(0), g.X(a), g.Y(a * p), { color: C.x, width: 3, dash: true, dur: 700 });
          S.dot(g.X(a), g.Y(a * p), 14, { delay: 700 });
          add('עולים ישר למעלה, כמו מעלית, עד שפוגשים את הקו.');
          S.next();
          S.line(g.X(a), g.Y(a * p), g.X(0), g.Y(a * p), { color: C.y, width: 3, dash: true, dur: 700 });
          S.txt(g.X(0) - 190, g.Y(a * p) - 32, 170, 64, `${a * p} ₪`, { size: 28, bold: true, color: C.bg, fill: C.y, align: 'center', valign: 'middle', anim: 'zoom', delay: 700 });
          add([['ומשם הולכים שמאלה אל המחיר: '], [a * p + ' ₪', C.y, true]]);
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
          add('כל ' + 'פריט נוסף מוסיף עוד ' + c + ' ₪, כמו לשים עוד מטבעות בקופה.');
          S.next();
          S.math(780, 300, 460, 110, [[String(n), C.x], ['·'], [String(c), C.line], [' = '], [String(n * c), C.y]], { size: 50, align: 'center', valign: 'middle', fill: C.panel2, anim: 'zoom' });
          add([['מכפילים כמות במחיר של אחד: '], [`${n}·${c} = ${n * c}`, C.gold, true]]);
          S.next();
          S.math(780, 480, 460, 110, [['y', C.y], [' = '], [String(c), C.line], ['·'], ['x', C.x]], { size: 54, align: 'center', valign: 'middle', fill: C.gold, color: C.bg, anim: 'zoom' });
          add([['הכלל: המחיר של אחד הוא המספר שכופל את '], ['x', C.x, true]], 130);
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
          add(notFn ? 'בפונקציה לכל x יש y אחד בלבד. כאן יש x עם שני ערכים.' : 'הכלל רק אומר: לכל x יש y אחד. מותר ששני x יקבלו אותו y.', 150);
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
          add([['קודם מוצאים כמה עולה '], ['1 ק״ג', C.x, true], [': מחלקים.']]);
          S.next();
          S.math(900, 420, 860, 110, [[String(n), C.x], ['·'], [String(q), C.line], [' = '], [String(n * q), C.y]], { size: 50, align: 'center', valign: 'middle', fill: C.panel2, anim: 'zoom' });
          add([['עכשיו כופלים: '], [`${n}·${q} = ${n * q} ₪`, C.gold, true]]);
          S.next();
          S.math(900, 590, 860, 110, [['y', C.y], [' = '], [String(q), C.line], ['·'], ['x', C.x]], { size: 54, align: 'center', valign: 'middle', fill: C.gold, color: C.bg, anim: 'zoom' });
          add('הסוד: קודם מוצאים כמה עולה אחד. אחרי זה כל כמות קלה.', 130);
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
          add('המספר שמוסיפים בכל צעד הוא המספר בכלל. היום נקרא לו שיפוע: כמה מטפסים בכל צעד.', 130);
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
          add([['עושים צעד אחד ימינה: '], ['שעה אחת', C.x, true]]);
          S.next();
          S.line(g.X(1), g.Y(0), g.X(1), g.Y(v), { color: C.y, width: 7 });
          S.txt(g.X(1) + 12, g.Y(v / 2) - 25, 120, 50, String(v), { size: 28, bold: true, color: C.y, rtl: false, align: 'left', anim: 'fade', delay: 400 });
          add([['ומטפסים עד הקו: '], [v + ' ק״מ', C.y, true], ['. זה הגובה של מדרגה אחת.']]);
          S.next();
          for (let i = 1; i < 4; i++) {
            S.line(g.X(i), g.Y(i * v), g.X(i + 1), g.Y(i * v), { color: C.x, width: 7, delay: (i - 1) * 600 });
            S.line(g.X(i + 1), g.Y(i * v), g.X(i + 1), g.Y((i + 1) * v), { color: C.y, width: 7, delay: (i - 1) * 600 + 300 });
          }
          add('כל המדרגות באותו גובה, ולכן הקו ישר כמו סרגל.');
          S.next();
          S.math(140, 800, 520, 100, [['y', C.y], [' = '], [String(v), C.line], ['·'], ['x', C.x]], { size: 50, align: 'center', valign: 'middle', fill: C.gold, color: C.bg, anim: 'zoom' });
          add([['שיפוע = '], [String(v), C.line, true], ['. הוא המספר בכלל.']]);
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
          add('בכל צעד מוסיפים אותו מספר. זה השיפוע, והוא המספר בכלל.');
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
          add('שיפוע חיובי: מדרגות למעלה. שלילי: מגלשה למטה. אפס: הולכים על רצפה ישרה.', 130);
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
          add('מדרגה גבוהה יותר = הר תלול יותר. המכונית מטפסת מהר יותר.', 130);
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

    // שיעורים שיתווספו בשלבים הבאים (מופיעים במחולל כ"בקרוב")
    T.soon = ['נקודות חיתוך עם הצירים', 'מציאת משוואת ישר', 'אנליטית: שטח משולש'];

    // בניית מצגת שבועית: שקופית שער לכל שיעור + השיעורים
    T.buildDeck = async function (E2, keys, o) {
      const r = E.rng(o.seed || 1);
      const titles = keys.map(k => T[k].short).join(' · ');
      const D = new E.Deck('ח׳ א2 · ' + titles);
      keys.forEach(k => T[k].build(D, r, (o.texts && o.texts[k]) || {}));
      return D;
    };
    return T;
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = makeTopics;
  else root.RoniTopicsLinear = makeTopics(root.RoniPPT);
})(this);
