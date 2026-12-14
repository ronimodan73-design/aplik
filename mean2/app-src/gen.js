/* מחולל השאלות של "אתם האנליסטים" – ממוצע, חציון, שכיח ושכיחות יחסית
   ערכה: רוני מודן · שחקים. כל הנתונים בדויים, חוץ מנתוני ביטוח לאומי (מסומנים). */
var GEN = (function () {
  'use strict';
  var R = Math.random;
  function mul(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function seed(s) { R = mul(s); }
  function ri(a, b) { return a + Math.floor(R() * (b - a + 1)); }
  function pick(a) { return a[Math.floor(R() * a.length)]; }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function sum(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s; }
  function asc(a) { return a.slice().sort(function (x, y) { return x - y; }); }
  function uniq(a) { var o = {}, r = []; a.forEach(function (x) { if (!o[x]) { o[x] = 1; r.push(x); } }); return r; }
  function mean(a) { return sum(a) / a.length; }
  function median(a) { var s = asc(a), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }
  function counts(a) { var c = {}; a.forEach(function (x) { c[x] = (c[x] || 0) + 1; }); return c; }
  function modeOf(a) { var c = counts(a), best = null, bc = 0, tie = false; Object.keys(c).forEach(function (k) { if (c[k] > bc) { bc = c[k]; best = +k; tie = false; } else if (c[k] === bc) tie = true; }); return (tie || bc < 2) ? null : best; }

  /* ---------- כתיבה ---------- */
  function fmt(n) { var s = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (n < 0 ? '−' : '') + s; }
  function M(s) { return '<span class="m">' + s + '</span>'; }
  function S(n) { return M(fmt(n) + ' ₪'); }
  function N(n) { return M(fmt(n)); }
  function wk(c) { return c === 1 ? 'עובד אחד' : N(c) + ' עובדים'; }
  function P(n) { return M(n + '%'); }
  function C(cls, s) { return '<b class="' + cls + '">' + s + '</b>'; }
  function FR(a, b) { return '<span class="m"><span class="fr"><i>' + fmt(a) + '</i><i>' + fmt(b) + '</i></span></span>'; }
  var MEAN = C('cm', 'ממוצע'), MED = C('cd', 'חציון'), MODE = C('co', 'שכיח'), REL = C('cr', 'שכיחות יחסית');
  function plusLine(vals, mark, cls) { return M(vals.map(function (v, i) { return i === mark ? C(cls, fmt(v)) : fmt(v); }).join(' + ') + ' = ' + fmt(sum(vals))); }

  /* ---------- הקשרים (הכול בכסף) ---------- */
  var CX = {
    pocket: { title: 'דמי כיס', line: function (n) { return 'כמה דמי כיס קיבלו ' + n + ' חברים השבוע'; }, step: 10, lo: 20, hi: 120, who: 'חברים', zero: 'חבר שלא קיבל דמי כיס השבוע' },
    tips: { title: 'טיפים במשמרת', line: function (n) { return 'הטיפים של ' + n + ' מלצרים בבית קפה, במשמרת אחת'; }, step: 10, lo: 40, hi: 200, who: 'מלצרים', zero: 'מלצר שלא קיבל טיפים במשמרת' },
    baby: { title: 'בייביסיטר', line: function (n) { return 'כמה הרוויחו ' + n + ' בייביסיטרים בערב אחד'; }, step: 10, lo: 50, hi: 200, who: 'בייביסיטרים', zero: 'בייביסיטר שהערב שלו בוטל' },
    shift: { title: 'משמרת בגלידרייה', line: function (n) { return 'השכר של ' + n + ' עובדים על משמרת אחת בגלידרייה'; }, step: 50, lo: 150, hi: 500, who: 'עובדים', zero: '' },
    salary: { title: 'שכר חודשי', line: function (n) { return 'השכר החודשי של ' + n + ' עובדים ברשת חנויות'; }, step: 1000, lo: 6000, hi: 16000, who: 'עובדים', zero: '' }
  };
  var ALLCX = ['pocket', 'tips', 'baby', 'shift', 'salary'];
  var NAMES = ['דנה', 'יואב', 'מאיה', 'עומר', 'ליה', 'איתי', 'נוי', 'רון', 'שירה', 'אורי', 'טל', 'גיא', 'הדר', 'עידן', 'יעל', 'אלון', 'נטע', 'בן', 'רותם', 'אדם'];
  function rows(vals, extraTop) { var nm = shuf(NAMES); return vals.map(function (v, i) { return { n: (extraTop && v === extraTop.v && i === extraTop.i) ? extraTop.n : nm[i], v: v }; }); }

  /* רשימה עם ממוצע עגול (כפולה של הצעד) */
  function listMean(n, cx, zeros, distinct) {
    var st = cx.step;
    for (var t = 0; t < 4000; t++) {
      var m = st * ri(Math.ceil((cx.lo + (cx.hi - cx.lo) * 0.2) / st), Math.floor((cx.hi - (cx.hi - cx.lo) * 0.25) / st));
      var a = [], k = n - (zeros || 0);
      for (var z = 0; z < (zeros || 0); z++) a.push(0);
      for (var i = 0; i < k - 1; i++) a.push(st * ri(cx.lo / st, cx.hi / st));
      var last = n * m - sum(a);
      if (last < cx.lo || last > cx.hi) continue;
      a.push(last);
      if (distinct ? uniq(a).length < n : uniq(a).length < Math.min(n, 3)) continue;
      if (a.every(function (x) { return x === m; })) continue;
      return shuf(a);
    }
    throw new Error('listMean');
  }
  function distinctVals(n, cx, lo, hi) { lo = lo == null ? cx.lo : lo; hi = hi == null ? cx.hi : hi; var pool = []; for (var v = lo; v <= hi; v += cx.step) pool.push(v); return shuf(pool).slice(0, n); }

  /* אפשרויות: מסננים כפולים, משאירים 3 (או כמה שיש) */
  function opts(list) {
    var seen = {}, out = [];
    list.forEach(function (o) { var key = String(o.v); if (o.v === undefined || o.v === null || (typeof o.v === 'number' && !isFinite(o.v))) return; if (seen[key]) return; seen[key] = 1; out.push(o); });
    return shuf(out);
  }
  function dirOpts(before, after, ex) {
    var v = after > before ? 'up' : after < before ? 'down' : 'same';
    var L = { up: 'עולה', down: 'יורד', same: 'לא משתנה' };
    return ['up', 'down', 'same'].map(function (k) { return k === v ? { v: k, t: L[k], ok: 1 } : { v: k, t: L[k], e: ex }; });
  }

  /* ---------- שלבי ממוצע ---------- */
  function meanSteps(vals, cx, opt) {
    opt = opt || {};
    var n = vals.length, s = sum(vals), m = s / n, st = cx.step;
    var nzI = []; vals.forEach(function (v, i) { if (v > 0) nzI.push(i); });
    var mi = pick(nzI), dl = nzI.filter(function (i) { return vals[i] !== vals[mi]; }), di = dl.length ? pick(dl) : mi;
    var hasZero = vals.indexOf(0) >= 0;
    var st1 = { k: 'choice', p: 'קודם מחברים את כל המשכורות. כמה יוצא?', c: { op: 'sum', a: vals }, fx: 'pool', ex: 'sum', o: opts([
      { v: s, t: S(s), ok: 1 },
      { v: s - vals[mi], t: S(s - vals[mi]), e: 'חסר סכום אחד: ' + C('bad', S(vals[mi])) + ' לא נכנס לחיבור.<br>' + plusLine(vals, mi, 'bad') },
      { v: s + vals[di], t: S(s + vals[di]), e: 'את ' + C('bad', S(vals[di])) + ' חיברתם פעמיים. כל סכום נכנס פעם אחת:<br>' + plusLine(vals, di, 'good') }
    ]) };
    var st2 = { k: 'choice', p: 'בין כמה ' + cx.who + ' מחלקים?', c: { op: 'count', a: vals }, ex: 'sum', o: opts([
      { v: n, t: N(n), ok: 1 },
      { v: n - 1, t: N(n - 1), e: hasZero ? 'גם מי שקיבל ' + C('bad', S(0)) + ' נספר! הוא חלק מהקבוצה. יש ' + C('good', N(n)) + ' שורות בדוח.' : 'ספרו שוב את השורות בדוח: יש ' + C('good', N(n)) + '.' },
      { v: n + 1, t: N(n + 1), e: 'ספרו שוב את השורות בדוח: יש ' + C('good', N(n)) + ', לא ' + C('bad', N(n + 1)) + '.' }
    ]) };
    var m2 = m + st * pick([1, 2]); if (m2 === s) m2 = m - st;
    var st3 = { k: 'choice', p: 'מחלקים שווה בשווה: ' + M(fmt(s) + ' : ' + n) + ' = ?', c: { op: 'mean', a: vals }, fx: 'equal', ex: 'mean', o: opts([
      { v: m, t: S(m), ok: 1 },
      { v: s, t: S(s), e: 'זה הסכום של כולם. עוד לא חילקתם!<br>' + M(fmt(s) + ' : ' + n + ' = ') + C('good', '?') },
      { v: m2, t: S(m2), e: 'בודקים בכפל: ' + M(fmt(m2) + ' · ' + n + ' = ' + fmt(m2 * n)) + '. זה לא ' + C('bad', N(s)) + '.' }
    ]) };
    return [st1, st2, st3];
  }

  /* ================= רמה 1: ידע ================= */
  var T = {};
  T.mean = function () {
    var n = pick([3, 4, 5]), key = pick(ALLCX), cx = CX[key], vals = listMean(n, cx);
    return { tpl: 'mean', kind: 'mean', title: cx.title, ctx: cx.line(n), data: { t: 'rows', rows: rows(vals) }, steps: meanSteps(vals, cx),
      why: MEAN + ' = חלוקה שווה. מחברים את כל הכסף, ומחלקים במספר האנשים.', tip: pick(['ממוצע = כמה כל אחד היה מקבל אם מחלקים שווה.', 'קודם חיבור, אחר כך חילוק.']), sig: key + vals.join(',') };
  };
  T.mean0 = function () {
    var n = pick([4, 5]), key = pick(['pocket', 'tips', 'baby']), cx = CX[key], vals = listMean(n, cx, 1);
    return { tpl: 'mean0', kind: 'mean', title: cx.title, ctx: cx.line(n) + '. אחד מהם קיבל 0 ₪.', data: { t: 'rows', rows: rows(vals) }, steps: meanSteps(vals, cx),
      why: 'גם ' + S(0) + ' הוא נתון. הוא לא מוסיף לסכום, אבל מחלקים גם בו, ולכן הוא ' + C('cm', 'מוריד את הממוצע') + '.', tip: pick(['שימו לב: גם 0 ₪ הוא נתון!', 'כמה שורות יש בדוח? כולן נספרות.']), sig: key + vals.join(',') };
  };
  T.mode = function () {
    var key = pick(ALLCX), cx = CX[key], n = pick([5, 6, 7]), k = pick([2, 3]);
    var pool = distinctVals(n - k + 1, cx), mv = pool[0], vals = shuf(pool.slice(1).concat(Array(k).fill(mv)));
    return { tpl: 'mode', kind: 'mode', title: cx.title, ctx: cx.line(n), data: { t: 'rows', rows: rows(vals) }, steps: [
      { k: 'tap', want: 'mode', p: 'איזה סכום מופיע הכי הרבה פעמים? הקישו עליו.', c: { op: 'mode', a: vals, ans: mv }, fx: 'modeHi', ex: 'mode' },
      { k: 'choice', p: 'ה' + MODE + ' הוא ' + S(mv) + '. מה הוא מלמד אותנו?', c: { op: 'fixed' }, ex: 'mode', o: opts([
        { v: 'a', t: 'זה הסכום הכי נפוץ', ok: 1 },
        { v: 'b', t: 'זה מה שכל אחד היה מקבל בחלוקה שווה', e: 'חלוקה שווה = ' + MEAN + '.<br>' + MODE + ' = מה שמופיע הכי הרבה פעמים.' },
        { v: 'c', t: 'זה השכר שבאמצע הרשימה', e: 'האמצע = ' + MED + '.<br>' + MODE + ' = מה שמופיע הכי הרבה פעמים.' }
      ]) }],
      why: MODE + ' = הכי נפוץ. אם תצטרפו לקבוצה הזו, זה הסכום שהכי סביר שתקבלו.', tip: pick(['מחפשים סכום שחוזר על עצמו.', 'שכיח = הכי הרבה פעמים.']), sig: key + vals.join(',') };
  };
  T.medOdd = function () {
    var key = pick(ALLCX), cx = CX[key], n = pick([5, 7]), vals = distinctVals(n, cx), md = median(vals);
    return { tpl: 'medOdd', kind: 'median', title: cx.title, ctx: cx.line(n), data: { t: 'rows', rows: rows(vals) }, steps: [
      { k: 'sort', p: 'קודם מסדרים מהקטן לגדול. הקישו על הסכום הכי קטן.', ex: 'sort' },
      { k: 'tap', want: 'mid', p: 'איזה סכום באמצע? הקישו עליו.', c: { op: 'median', a: vals, ans: md }, fx: 'midHi', ex: 'median' }],
      why: MED + ' = השכר שבאמצע, אחרי שמסדרים. בכל צד שלו יש אותו מספר ' + cx.who + '.', tip: pick(['בלי סידור, אין אמצע!', 'חציון: אותו מספר שורות מעל ומתחת.']), sig: key + vals.join(',') };
  };
  T.which = function () {
    var key = pick(['salary', 'tips', 'shift', 'pocket']), cx = CX[key], st = cx.step, vals, m, md, mo;
    for (var t = 0; t < 4000; t++) {
      var a = ri(cx.lo / st, cx.lo / st + 3) * st, b = a + st * ri(1, 3), c = b + st * ri(1, 3), d = c + st * ri(2, 6);
      vals = [a, a, b, c, d]; m = mean(vals); md = median(vals); mo = a;
      if (d <= cx.hi * 1.6 && m % st === 0 && m !== md && m !== mo) break; vals = null;
    }
    if (!vals) throw new Error('which');
    var ask = pick(['mode', 'median', 'mean']);
    var QS = { mode: '"איזה שכר הכי נפוץ?"', median: '"מה השכר שבאמצע הרשימה?"', mean: '"כמה כל אחד היה מקבל, אם מחלקים שווה בשווה?"' };
    var NAME = { mode: MODE, median: MED, mean: MEAN }, VAL = { mode: mo, median: md, mean: m };
    var ANS = { mode: 'הכי נפוץ', median: 'השכר שבאמצע', mean: 'חלוקה שווה' };
    var o1 = ['mean', 'median', 'mode'].map(function (k) { return k === ask ? { v: k, t: NAME[k], ok: 1 } : { v: k, t: NAME[k], e: NAME[k] + ' = ' + ANS[k] + '.<br>השאלה היא ' + QS[ask] + ', וזה ' + NAME[ask] + ' (' + ANS[ask] + ').' }; });
    var o2 = ['mean', 'median', 'mode'].map(function (k) { return k === ask ? { v: VAL[k], t: S(VAL[k]), ok: 1 } : { v: VAL[k], t: S(VAL[k]), e: 'זה ה' + NAME[k] + ' (' + ANS[k] + ').<br>צריך את ה' + NAME[ask] + ' (' + ANS[ask] + ').' }; });
    return { tpl: 'which', kind: 'which', title: cx.title, ctx: cx.line(5) + ' (כבר מסודר)', data: { t: 'rows', rows: rows(vals), sorted: true }, steps: [
      { k: 'choice', p: 'בדסק שאלו: ' + QS[ask] + '<br>איזה מדד עונה על זה?', c: { op: 'fixed' }, o: shuf(o1), ex: 'which' },
      { k: 'choice', p: 'ומה התשובה בדוח הזה?', c: { op: 'stat', s: ask, a: vals }, o: shuf(o2), fx: ask === 'mean' ? 'equal' : ask === 'median' ? 'midHi' : 'modeHi', ex: 'which' }],
      why: MEAN + ' = חלוקה שווה. ' + MED + ' = השכר שבאמצע. ' + MODE + ' = הכי נפוץ.', tip: 'כל מדד עונה על שאלה אחרת.', sig: key + ask + vals.join(',') };
  };

  /* ================= רמה 2: יישום ================= */
  T.medEven = function () {
    var key = pick(ALLCX), cx = CX[key], n = pick([4, 6, 8]), vals, s, a, b;
    var zero = key === 'pocket' && R() < 0.5;
    for (var t = 0; t < 4000; t++) {
      vals = distinctVals(zero ? n - 1 : n, cx); if (zero) vals.push(0);
      s = asc(vals); a = s[n / 2 - 1]; b = s[n / 2];
      if ((a + b) % 2 === 0 && ((a + b) / 2) % 5 === 0) break; vals = null;
    }
    if (!vals) throw new Error('medEven');
    var mid = (a + b) / 2;
    return { tpl: 'medEven', kind: 'median', title: cx.title, ctx: cx.line(n) + (zero ? '. אחד מהם קיבל 0 ₪.' : ''), data: { t: 'rows', rows: rows(shuf(vals)) }, steps: [
      { k: 'sort', p: 'מסדרים מהקטן לגדול. הקישו על הסכום הכי קטן.', ex: 'sort' },
      { k: 'tap', want: 'mid2', p: 'יש ' + n + ' שורות. באמצע יש שתיים. הקישו על שתיהן.', c: { op: 'mid2', a: vals, ans: [a, b] }, fx: 'midHi', ex: 'median2' },
      { k: 'choice', p: 'ה' + MED + ' באמצע בין ' + S(a) + ' ל־' + S(b) + '. כמה זה?', c: { op: 'median', a: vals }, fx: 'midLine', ex: 'median2', o: opts([
        { v: mid, t: S(mid), ok: 1 },
        { v: a + b, t: S(a + b), e: 'חיברתם: ' + M(fmt(a) + ' + ' + fmt(b) + ' = ' + fmt(a + b)) + '.<br>עכשיו ' + C('bad', 'חסר חילוק ב־2') + ': ' + M(fmt(a + b) + ' : 2 = ') + C('good', '?') },
        { v: a, t: S(a), e: 'זה רק אחד משני האמצעיים. החציון ' + C('good', 'באמצע ביניהם') + ':<br>' + M('(' + fmt(a) + ' + ' + fmt(b) + ') : 2') }
      ]) }],
      why: 'כשמספר הנתונים זוגי, באמצע יש שניים. ה' + MED + ' הוא באמצע ביניהם: מחברים ומחלקים ב־2.', tip: pick(['זוגי? יש שני אמצעיים.', 'קודם סדר, אחר כך אמצע.']), sig: key + vals.join(',') };
  };
  var TBL = [
    { title: 'סקר דמי כיס', ctx: 'סקר בכיתות ח׳: כמה דמי כיס מקבלים בשבוע?', head: ['דמי כיס בשבוע', 'תלמידים'], cats: ['0 ₪', '20 ₪', '50 ₪', '100 ₪'], who: 'תלמידים' },
    { title: 'טיפים בפיצרייה', ctx: 'כמה טיפים קיבלו שליחים במשמרת?', head: ['טיפים במשמרת', 'שליחים'], cats: ['50 ₪', '100 ₪', '150 ₪', '200 ₪'], who: 'שליחים' },
    { title: 'שכר לשעה', ctx: 'כמה מקבלים לשעה נערים בעבודת קיץ?', head: ['שכר לשעה', 'נערים'], cats: ['35 ₪', '40 ₪', '45 ₪', '50 ₪'], who: 'נערים' }
  ];
  function splitCounts(T_, k, parts) { for (var t = 0; t < 4000; t++) { var c = [k]; var left = T_ - k; for (var i = 0; i < parts - 2; i++) { var x = ri(1, Math.max(1, left - (parts - 2 - i))); c.push(x); left -= x; } c.push(left); if (left >= 1 && c.slice(1).every(function (x) { return x >= 1 && x !== k; })) return c; } return null; }
  T.relTable = function () {
    var tb = pick(TBL), Tt = pick([10, 20, 25, 50]), unit = 100 / Tt, k, cs;
    for (var t = 0; t < 200; t++) { k = ri(2, Math.floor(Tt * 0.6)); cs = splitCounts(Tt, k, 4); if (cs && k * unit !== 50 && Tt - k !== 100) break; cs = null; }
    if (!cs) throw new Error('relTable');
    var tgt = ri(0, 3), order = cs.slice(1); order.splice(tgt, 0, k);
    var cats = tb.cats.map(function (l, i) { return { l: l, c: order[i] }; });
    var p = k * unit, cat = tb.cats[tgt];
    var p3 = 100 - p;
    return { tpl: 'relTable', kind: 'rel', title: tb.title, ctx: tb.ctx + ' (סקר בדוי)', data: { t: 'table', head: tb.head, cats: cats, hi: tgt }, steps: [
      { k: 'choice', p: 'כמה ' + tb.who + ' ענו בסך הכול?', c: { op: 'sum', a: order }, ex: 'rel', o: opts([
        { v: Tt, t: N(Tt), ok: 1 },
        { v: 4, t: N(4), e: '4 זה מספר השורות בטבלה.<br>צריך לחבר את ה' + tb.who + ': ' + M(order.join(' + ') + ' = ') + C('good', '?') },
        { v: Tt - k, t: N(Tt - k), e: 'שכחתם שורה אחת: ' + C('bad', N(k)) + '.<br>' + plusLine(order, tgt, 'bad') }
      ]) },
      { k: 'choice', p: 'איזה חלק מכל ה' + tb.who + ' בשורה ' + M(cat) + '? כשבר:', c: { op: 'frac', k: k, T: Tt }, ex: 'rel', o: opts([
        { v: k + '/' + Tt, t: FR(k, Tt), ok: 1 },
        { v: k + '/' + (Tt - k), t: FR(k, Tt - k), e: 'במכנה צריך את ' + C('good', 'כולם') + ' (' + N(Tt) + '), לא רק את השאר (' + C('bad', N(Tt - k)) + ').' },
        { v: k + '/100', t: FR(k, 100), e: 'ענו ' + C('good', N(Tt)) + ' ' + tb.who + ', לא 100. המכנה = כל מי שענה.' }
      ]) },
      { k: 'choice', p: 'ועכשיו באחוזים: ' + FR(k, Tt) + ' = ?', c: { op: 'pct', k: k, T: Tt }, fx: 'pctBar', ex: 'pct', o: opts([
        { v: p, t: P(p), ok: 1 },
        { v: k, t: P(k), e: C('bad', N(k)) + ' זה מספר ה' + tb.who + ', לא אחוז.<br>מרחיבים למכנה 100: ' + M(fmt(k) + '/' + Tt + ' = ' + (k * unit) + '/100') },
        { v: p3, t: P(p3), e: P(p3) + ' זה ' + C('bad', 'כל שאר ה' + tb.who) + '.<br>' + M(fmt(k) + '/' + Tt + ' = ' + p + '/100') }
      ]) }],
      why: REL + ' = איזה חלק מתוך כולם. בשבר: המכנה הוא כל מי שענה. באחוזים: מתוך 100.', tip: pick(['קודם סופרים את כולם.', 'שבר = חלק מתוך הכול.']), sig: tb.title + order.join(',') + tgt };
  };
  T.roleTable = function () {
    var roles = ['מוכרים', 'קופאים', 'מחסנאים', 'מנהלים'], Tt = pick([10, 20, 25, 50]), unit = 100 / Tt, cs;
    for (var t = 0; t < 500; t++) { var k = ri(Math.ceil(Tt * 0.3), Math.floor(Tt * 0.6)); cs = splitCounts(Tt, k, 4); if (cs && cs.slice(1).every(function (x) { return x < k; }) && k * unit !== 50) break; cs = null; }
    if (!cs) throw new Error('roleTable');
    var k0 = cs[0], tgt = ri(0, 3), order = cs.slice(1); order.splice(tgt, 0, k0);
    var cats = roles.map(function (l, i) { return { l: l, c: order[i] }; }), p = k0 * unit, role = roles[tgt];
    var o1 = roles.map(function (r, i) { return i === tgt ? { v: r, t: r, ok: 1 } : { v: r, t: r, e: C('bad', r) + ': ' + wk(order[i]) + '. ' + C('good', role) + ': ' + wk(k0) + '. השכיח = הכי הרבה.' }; });
    return { tpl: 'roleTable', kind: 'rel', title: 'מי עובד ברשת?', ctx: 'בכמה עובדים יש מכל תפקיד, בסניף אחד (בדוי).', data: { t: 'table', head: ['תפקיד', 'עובדים'], cats: cats, hi: tgt }, steps: [
      { k: 'choice', p: 'מה התפקיד ה' + MODE + '?', c: { op: 'fixed' }, o: shuf(o1), ex: 'mode' },
      { k: 'choice', p: 'איזה אחוז מהעובדים הם ' + role + '?<br>יש ' + N(Tt) + ' עובדים.', c: { op: 'pct', k: k0, T: Tt }, fx: 'pctBar', ex: 'pct', o: opts([
        { v: p, t: P(p), ok: 1 },
        { v: k0, t: P(k0), e: C('bad', N(k0)) + ' זה מספר העובדים, לא אחוז.<br>' + M(k0 + '/' + Tt + ' = ' + p + '/100') + ' = ' + C('good', P(p)) },
        { v: 100 - p, t: P(100 - p), e: P(100 - p) + ' זה כל ' + C('bad', 'שאר העובדים') + '.<br>' + M(k0 + '/' + Tt + ' = ' + p + '/100') }
      ]) }],
      why: 'ה' + MODE + ' עובד גם בלי מספרים: התפקיד הכי נפוץ. ' + REL + ' אומרת איזה חלק הוא מכל העובדים.', tip: 'שכיח יכול להיות גם מילה, לא רק מספר.', sig: 'role' + order.join(',') };
  };
  T.modeRel = function () {
    var key = pick(['salary', 'shift', 'tips']), cx = CX[key], k = pick([3, 4, 5]), pool = distinctVals(10 - k + 1, cx), mv = pool[0];
    var vals = shuf(pool.slice(1).concat(Array(k).fill(mv))), p = k * 10;
    return { tpl: 'modeRel', kind: 'mode', title: cx.title, ctx: cx.line(10), data: { t: 'rows', rows: rows(vals) }, steps: [
      { k: 'tap', want: 'mode', p: 'מה ה' + MODE + '? הקישו על סכום אחד כזה.', c: { op: 'mode', a: vals, ans: mv }, fx: 'modeHi', ex: 'mode' },
      { k: 'choice', p: 'כמה מתוך 10 מקבלים ' + S(mv) + '? כשבר:', c: { op: 'frac', k: k, T: 10 }, ex: 'rel', o: opts([
        { v: k + '/10', t: FR(k, 10), ok: 1 },
        { v: k + '/' + (10 - k), t: FR(k, 10 - k), e: 'המכנה = ' + C('good', 'כל ה' + cx.who) + ' (10), לא רק השאר.' },
        { v: '1/10', t: FR(1, 10), e: 'יש ' + C('good', N(k)) + ' שורות עם ' + S(mv) + ', לא אחת.' }
      ]) },
      { k: 'choice', p: 'ובאחוזים?', c: { op: 'pct', k: k, T: 10 }, fx: 'pctBar', ex: 'pct', o: opts([
        { v: p, t: P(p), ok: 1 },
        { v: k, t: P(k), e: M(k + '/10 = ' + p + '/100') + '. כופלים ב־10 גם את המונה.' },
        { v: p === 50 ? 40 : 100 - p, t: P(p === 50 ? 40 : 100 - p), e: 'מרחיבים למכנה 100: ' + M(k + '/10 = ' + p + '/100') + ' → ' + C('good', P(p)) }
      ]) }],
      why: 'ה' + MODE + ' = הכי נפוץ. ' + REL + ' = כמה הוא נפוץ, מתוך כולם.', tip: 'שכיח, ואז: כמה מתוך כולם?', sig: key + vals.join(',') };
  };
  T.add0med = function () {
    var cx = CX.pocket, vals = asc(distinctVals(4, cx, 30, 120)), a = vals[1], b = vals[2];
    if ((a + b) % 20 !== 0) { vals[2] += 10; if (vals[2] === vals[3]) vals[3] += 10; a = vals[1]; b = vals[2]; }
    var mid = (a + b) / 2, nv = vals.concat([0]), nmd = median(nv);
    return { tpl: 'add0med', kind: 'median', title: 'דמי כיס', ctx: cx.line(4) + ' (כבר מסודר)', data: { t: 'rows', rows: rows(vals), sorted: true }, steps: [
      { k: 'tap', want: 'mid2', p: 'יש 4 חברים. הקישו על שני האמצעיים.', c: { op: 'mid2', a: vals, ans: [a, b] }, fx: 'midHi', ex: 'median2' },
      { k: 'choice', p: 'מה ה' + MED + '?', c: { op: 'median', a: vals }, fx: 'midLine', ex: 'median2', o: opts([
        { v: mid, t: S(mid), ok: 1 },
        { v: a + b, t: S(a + b), e: 'חיברתם, אבל ' + C('bad', 'לא חילקתם ב־2') + ': ' + M('(' + a + ' + ' + b + ') : 2') },
        { v: b, t: S(b), e: 'זה רק אחד מהשניים. החציון ' + C('good', 'באמצע ביניהם') + '.' }
      ]) },
      { k: 'choice', pre: { add: 0 }, p: 'מצטרף ' + cx.zero + ': ' + S(0) + '. עכשיו יש 5. מה ה' + MED + ' החדש?', c: { op: 'median', a: nv }, fx: 'midHi', ex: 'median', o: opts([
        { v: nmd, t: S(nmd), ok: 1 },
        { v: mid, t: S(mid), e: 'הוספנו שורה למטה (' + S(0) + '), אז האמצע זז.<br>עכשיו 5 שורות: האמצע הוא ' + C('good', 'השלישי') + ' מלמטה.' },
        { v: vals[2], t: S(vals[2]), e: 'ספרו: ' + M('0, ' + vals.join(', ')) + '.<br>השלישי מלמטה הוא ' + C('good', S(nmd)) + '.' }
      ]) }],
      why: 'מוסיפים 0 → הוא נכנס ' + C('cd', 'בתחתית') + ', והאמצע זז למטה. גם ה' + MEAN + ' יורד: אותו סכום, מחלקים ליותר.', tip: 'מה קורה לאמצע כשמוסיפים שורה למטה?', sig: 'a0' + vals.join(',') };
  };

  /* ================= רמה 3: הבנה ונימוק ================= */
  function base5(st, lo) {
    for (var t = 0; t < 8000; t++) {
      var a = st * ri(lo / st, lo / st + 2), b = a + st * ri(1, 3), c = b + st * ri(1, 3), d = c + st * ri(1, 3), big = st * ri(Math.round(2.2 * d / st), Math.round(3.2 * d / st));
      var v = [a, a, b, c, big]; if (pick([0, 1])) v = [a, a, b, d, big];
      if (sum(v) % (5 * st) === 0 && modeOf(v) === a) return v;
    }
    throw new Error('base5');
  }
  function kpi(v) { return { mean: mean(v), median: median(v), mode: modeOf(v) }; }
  T.topUp = function () {
    var v = base5(1000, 6000), X = pick([5000, 10000, 15000]), w = v.slice(), ask2 = pick(['median', 'mode']); w[4] += X;
    var sv = sum(v), sw = sum(w);
    var exMean = 'הסכום גדל: ' + M(fmt(sv) + ' → ' + fmt(sw)) + '.<br>מחלקים באותו מספר (5), אז ה' + MEAN + ' ' + C('good', 'עולה') + '.';
    var exMed = 'אחרי הסידור, ' + C('good', 'אותו עובד') + ' עדיין באמצע. ההעלאה הייתה רק למשכורת הגבוהה.';
    var exMode = 'הסכום שחוזר הכי הרבה (' + S(v[0]) + ') ' + C('good', 'לא זז') + '.';
    var L2 = ask2 === 'median' ? MED : MODE;
    var nm = ['יואב', 'מאיה', 'עומר', 'ליה'];
    return { tpl: 'topUp', kind: 'whatif', title: 'מה קורה אם…', ctx: 'השכר של 5 עובדים בחנות, ' + C('', 'כולל המנכ״ל') + '.', data: { t: 'rows', rows: shuf(nm).slice(0, 4).map(function (n, i) { return { n: n, v: v[i] }; }).concat([{ n: 'המנכ״ל', v: v[4] }]), sorted: true, after: w },
      kpi: kpi(v), event: 'המנכ״ל קיבל העלאה של ' + S(X),
      steps: [
        { k: 'choice', p: 'מה קורה ל' + MEAN + '?', c: { op: 'dir', s: 'mean', a: v, b: w }, o: dirOpts(mean(v), mean(w), exMean), ex: 'whatif' },
        { k: 'choice', p: 'ומה קורה ל' + L2 + '?', c: { op: 'dir', s: ask2, a: v, b: w }, o: dirOpts(1, 1, ask2 === 'median' ? exMed : exMode), ex: 'whatif' },
        { k: 'choice', p: 'למה?', c: { op: 'fixed' }, fx: 'after', ex: 'whatif', o: opts([
          { v: 'a', t: 'השתנה רק הסכום הגבוה. הסכום של כולם גדל, אבל השכר שבאמצע (וגם הכי נפוץ) לא זז.', ok: 1 },
          { v: 'b', t: 'כשמשהו משתנה, כל המדדים זזים יחד.', e: 'לא תמיד! ' + MEAN + ' תלוי ב' + C('good', 'כל') + ' הסכומים. ' + MED + ' ו' + MODE + ' לא תמיד זזים.' },
          { v: 'c', t: 'הממוצע לא מושפע מהמשכורת הכי גבוהה.', e: 'הוא כן! כל שקל נכנס לסכום, ולכן ' + C('bad', 'ערך קיצוני') + ' מושך את ה' + MEAN + '.' }
        ]) }],
      why: 'ערך קיצוני מזיז את ה' + MEAN + '. ה' + MED + ' וה' + MODE + ' לא מושפעים ממנו.', tip: 'מי השתנה? רק המנכ״ל.', sig: 'tu' + v.join(',') + X + ask2 };
  };
  T.add0dir = function () {
    var cx = CX.pocket, v; for (var t = 0; t < 4000; t++) { v = asc(distinctVals(4, cx, 30, 120)); if (sum(v) % 20 === 0) break; }
    var w = v.concat([0]);
    return { tpl: 'add0dir', kind: 'whatif', title: 'מה קורה אם…', ctx: cx.line(4) + ' (מסודר).', data: { t: 'rows', rows: rows(v), sorted: true, add: 0 }, kpi: { mean: mean(v), median: median(v), mode: null },
      event: 'מצטרף ' + cx.zero + ': ' + S(0),
      steps: [
        { k: 'choice', p: 'מה קורה ל' + MEAN + '?', c: { op: 'dir', s: 'mean', a: v, b: w }, o: dirOpts(mean(v), mean(w), 'הסכום ' + C('good', 'לא השתנה') + ' (' + N(sum(v)) + '), אבל מחלקים ב־5 במקום ב־4.<br>' + M(fmt(sum(v)) + ' : 5 = ' + fmt(mean(w))) + ' → ' + C('good', 'יורד')), ex: 'whatif' },
        { k: 'choice', p: 'ומה קורה ל' + MED + '?', c: { op: 'dir', s: 'median', a: v, b: w }, o: dirOpts(median(v), median(w), 'סדרו: ' + M('0, ' + v.join(', ')) + '.<br>עכשיו האמצע הוא ' + C('good', S(median(w))) + ', לפני כן ' + S(median(v)) + '.'), ex: 'whatif' },
        { k: 'choice', p: 'למה ה' + MEAN + ' משתנה?', c: { op: 'fixed' }, fx: 'after', ex: 'whatif', o: opts([
          { v: 'a', t: 'הסכום לא השתנה, אבל מחלקים ליותר חברים.', ok: 1 },
          { v: 'b', t: '0 לא משנה כלום, הוא לא מוסיף כסף.', e: 'הוא לא מוסיף כסף, ' + C('bad', 'אבל הוא נספר') + '. מחלקים ב־5 במקום ב־4.' },
          { v: 'c', t: 'יש יותר חברים, אז הממוצע עולה.', e: 'יותר חברים ' + C('bad', 'עם אותו סכום') + ' = לכל אחד פחות בחלוקה שווה.' }
        ]) }],
      why: 'מוסיפים 0: הסכום לא משתנה, אבל מחלקים ליותר אנשים. לכן ה' + MEAN + ' יורד. גם ה' + MED + ' זז למטה.', tip: 'גם 0 ₪ נספר.', sig: 'a0d' + v.join(',') };
  };
  T.addMean = function () {
    var v = base5(1000, 6000), m = mean(v), w = v.concat([m]);
    return { tpl: 'addMean', kind: 'whatif', title: 'מה קורה אם…', ctx: 'השכר החודשי של 5 עובדים בחנות.', data: { t: 'rows', rows: rows(v), sorted: true, add: m }, kpi: kpi(v),
      event: 'מצטרף עובד חדש, עם שכר בדיוק כמו ה' + MEAN + ': ' + S(m),
      steps: [
        { k: 'choice', p: 'מה קורה ל' + MEAN + '?', c: { op: 'dir', s: 'mean', a: v, b: w }, o: dirOpts(1, 1, 'בדיקה: ' + M(fmt(sum(v)) + ' + ' + fmt(m) + ' = ' + fmt(sum(w))) + '.<br>' + M(fmt(sum(w)) + ' : 6 = ' + fmt(m)) + ' → ' + C('good', 'לא משתנה')), ex: 'whatif' },
        { k: 'choice', p: 'למה?', c: { op: 'fixed' }, fx: 'after', ex: 'whatif', o: opts([
          { v: 'a', t: 'הוא מקבל בדיוק את החלק השווה. הוא לא נותן ולא לוקח.', ok: 1 },
          { v: 'b', t: 'כל עובד חדש מעלה את הממוצע.', e: 'רק עובד ' + C('good', 'מעל') + ' הממוצע מעלה אותו. ' + S(m) + ' זה בדיוק הממוצע.' },
          { v: 'c', t: 'כל עובד חדש מוריד את הממוצע.', e: 'רק עובד ' + C('good', 'מתחת') + ' לממוצע מוריד אותו. ' + S(m) + ' זה בדיוק הממוצע.' }
        ]) }],
      why: 'מתי ה' + MEAN + ' לא משתנה? כשמוסיפים ערך ששווה לו בדיוק.', tip: 'מעל הממוצע מעלה, מתחת מוריד. ובדיוק?', sig: 'am' + v.join(',') };
  };
  T.allPlus = function () {
    var useSal = R() < 0.6, st = useSal ? 1000 : 50, X = useSal ? pick([500, 1000]) : pick([50, 100]);
    var v = useSal ? base5(1000, 6000) : base5(50, 150), w = v.map(function (x) { return x + X; }), n = 5;
    function dOpts(stat) { var d = (stat === 'mean' ? mean(w) - mean(v) : median(w) - median(v)); var L = stat === 'mean' ? MEAN : MED;
      return opts([{ v: X, t: 'עולה ב־' + S(X), ok: d === X ? 1 : 0 }, { v: X * n, t: 'עולה ב־' + S(X * n), e: S(X * n) + ' זה כמה ' + C('bad', 'הסכום') + ' גדל (' + M(fmt(X) + ' · 5') + ').<br>אבל מחלקים ב־5, אז ה' + L + ' עולה ב־' + C('good', S(X)) + '.' }, { v: 0, t: 'לא משתנה', e: 'כל אחד קיבל ' + C('good', S(X)) + ' יותר. אז גם ה' + L + ' זז ב־' + S(X) + '.' }]); }
    var A = dOpts('mean'), B = dOpts('median');
    return { tpl: 'allPlus', kind: 'whatif', title: 'מה קורה אם…', ctx: useSal ? 'השכר החודשי של 5 עובדים בחנות.' : 'השכר של 5 עובדים על משמרת בגלידרייה.', data: { t: 'rows', rows: rows(v), sorted: true, after: w }, kpi: kpi(v),
      event: 'כל העובדים קיבלו תוספת של ' + S(X),
      steps: [
        { k: 'choice', p: 'מה קורה ל' + MEAN + '?', c: { op: 'delta', s: 'mean', a: v, b: w }, o: A, ex: 'whatif' },
        { k: 'choice', p: 'ומה קורה ל' + MED + '?', c: { op: 'delta', s: 'median', a: v, b: w }, o: B, ex: 'whatif' },
        { k: 'choice', p: 'למה?', c: { op: 'fixed' }, fx: 'after', ex: 'whatif', o: opts([
          { v: 'a', t: 'כולם זזו באותו סכום, אז גם הממוצע וגם האמצע זזים בו.', ok: 1 },
          { v: 'b', t: 'הממוצע עולה ב־' + fmt(X * n) + ' ₪, כי יש 5 עובדים.', e: 'הסכום עלה ב־' + S(X * n) + ', אבל ' + C('good', 'מחלקים ב־5') + ': ' + M(fmt(X * n) + ' : 5 = ' + fmt(X)) + '.' },
          { v: 'c', t: 'שום דבר לא משתנה, כי הסדר נשאר.', e: 'הסדר נשאר, ' + C('bad', 'אבל הסכומים גדלו') + '. כל המדדים עולים ב־' + S(X) + '.' }
        ]) }],
      why: 'מוסיפים לכולם אותו סכום → ה' + MEAN + ', ה' + MED + ' וה' + MODE + ' עולים באותו סכום.', tip: 'כולם קיבלו אותו דבר. אז כל השורה זזה.', sig: 'ap' + v.join(',') + X };
  };
  T.order = function () {
    var v = base5(1000, 6000), disp = shuf(v);
    return { tpl: 'order', kind: 'whatif', title: 'מה קורה אם…', ctx: 'השכר החודשי של 5 עובדים בחנות.', data: { t: 'rows', rows: rows(disp), resort: true }, kpi: kpi(v),
      event: 'מסדרים את הדוח לפי השמות, לפי סדר הא״ב',
      steps: [
        { k: 'choice', p: 'מה קורה ל' + MEAN + '?', c: { op: 'dir', s: 'mean', a: v, b: disp }, o: dirOpts(1, 1, 'אותם 5 סכומים → ' + C('good', 'אותו סכום') + ' (' + N(sum(v)) + ') → אותו ממוצע.'), ex: 'whatif' },
        { k: 'choice', p: 'ומה קורה ל' + MED + '?', c: { op: 'dir', s: 'median', a: v, b: disp }, o: dirOpts(1, 1, 'את החציון מוצאים ' + C('good', 'אחרי סידור מהקטן לגדול') + '. אותם מספרים → אותו אמצע.'), ex: 'whatif' },
        { k: 'choice', p: 'למה?', c: { op: 'fixed' }, ex: 'whatif', o: opts([
          { v: 'a', t: 'אלה אותם מספרים בדיוק. רק הסדר בדוח השתנה.', ok: 1 },
          { v: 'b', t: 'החציון משתנה, כי עכשיו מישהו אחר כתוב באמצע הדוח.', e: 'החציון הוא ' + C('bad', 'לא') + ' השורה האמצעית בדוח. מסדרים ' + C('good', 'מהקטן לגדול') + ' ואז מחפשים.' },
          { v: 'c', t: 'הממוצע תלוי במי שכתוב ראשון.', e: 'בחיבור הסדר לא משנה. ' + M('2 + 5 = 5 + 2') + '.' }
        ]) }],
      why: 'מתי ה' + MEAN + ' לא משתנה? כשמשנים רק את הסדר. גם ה' + MED + ' לא, כי תמיד מסדרים מחדש.', tip: 'השתנו המספרים? או רק הסדר?', sig: 'or' + disp.join(',') };
  };
  function payroll10() {
    for (var t = 0; t < 8000; t++) {
      var a = 1000 * ri(6, 8), v = [a, a, a, a], x = a;
      for (var i = 0; i < 5; i++) { x += 1000 * ri(1, 2); v.push(x); }
      var ceo = 1000 * ri(25, 45); v.push(ceo);
      if (sum(v) % 10000 === 0 && median(v) % 500 === 0 && modeOf(v) === a) return v;
    }
    throw new Error('payroll10');
  }
  T.honest = function () {
    var v = payroll10(), m = mean(v), md = median(v), mx = v[9], cnt = v.filter(function (x) { return x < m; }).length;
    var nm = shuf(NAMES).slice(0, 9).map(function (n, i) { return { n: n, v: v[i] }; }).concat([{ n: 'המנכ״ל', v: mx }]);
    var d1 = uniq([5, 10 - cnt, cnt - 1, cnt + 1, 3]).filter(function (x) { return x !== cnt && x >= 0; });
    return { tpl: 'honest', kind: 'honest', title: 'מודעת דרושים', ctx: 'מודעה (בדויה): "דרושים מוכרים! השכר הממוצע אצלנו ' + fmt(m) + ' ₪"', data: { t: 'rows', rows: nm, sorted: true, line: m }, kpi: { mean: m, median: md, mode: v[0] },
      steps: [
        { k: 'choice', p: 'כמה מתוך 10 העובדים מרוויחים ' + C('', 'פחות') + ' מ־' + S(m) + '?', c: { op: 'countBelow', a: v, x: m }, fx: 'below', ex: 'honest', o: opts([
          { v: cnt, t: N(cnt), ok: 1 },
          { v: d1[0], t: N(d1[0]), e: 'ספרו את השורות ' + C('good', 'מתחת לקו הכחול') + ' של הממוצע. יש ' + N(cnt) + '.' },
          { v: d1[1], t: N(d1[1]), e: 'ספרו רק את מי שמרוויח ' + C('good', 'פחות') + ' מ־' + S(m) + '.' }
        ]) },
        { k: 'choice', p: 'איזה מספר מתאר טוב יותר כמה מרוויח ' + C('', 'עובד רגיל') + '?', c: { op: 'fixed' }, ex: 'honest', o: opts([
          { v: 'md', t: 'ה' + MED + ': ' + S(md), ok: 1 },
          { v: 'm', t: 'ה' + MEAN + ': ' + S(m), e: N(cnt) + ' מתוך 10 מרוויחים ' + C('bad', 'פחות') + ' מהממוצע. המנכ״ל ' + C('bad', 'מושך אותו למעלה') + '.' },
          { v: 'mx', t: 'השכר הכי גבוה: ' + S(mx), e: 'זה רק המנכ״ל. ' + C('bad', 'אף עובד רגיל') + ' לא מרוויח את זה.' }
        ]) },
        { k: 'choice', p: 'למה המודעה מטעה, למרות שהחשבון נכון?', c: { op: 'fixed' }, ex: 'honest', o: opts([
          { v: 'a', t: 'שכר אחד גבוה מאוד מושך את הממוצע למעלה. החציון לא מושפע ממנו.', ok: 1 },
          { v: 'b', t: 'כי ממוצע תמיד יוצא שקר.', e: 'החשבון ' + C('good', 'נכון') + '. הבעיה: ' + C('bad', 'ערך קיצוני') + ' אחד מזיז את הממוצע.' },
          { v: 'c', t: 'כי החציון תמיד גדול מהממוצע.', e: 'כאן החציון ' + C('good', 'קטן') + ' מהממוצע (' + S(md) + ' מול ' + S(m) + ').' }
        ]) }],
      why: 'ממוצע + ערך קיצוני = מספר שנראה טוב, אבל רוב העובדים לא מרוויחים אותו. שואלים: ממוצע של מי? מה החציון?', tip: 'האם רוב העובדים באמת מרוויחים את זה?', sig: 'ho' + v.join(',') };
  };
  T.misconc = function () {
    var v = payroll10(), m = mean(v), cnt = v.filter(function (x) { return x >= m; }).length;
    return { tpl: 'misconc', kind: 'honest', title: 'בודקים כתבה', ctx: 'כתבה (בדויה): "הממוצע ברשת ' + fmt(m) + ' ₪, אז רוב העובדים מרוויחים בערך ' + fmt(m) + ' ₪."', data: { t: 'rows', rows: rows(v), sorted: true, line: m }, kpi: { mean: m, median: median(v), mode: v[0] },
      steps: [
        { k: 'choice', p: 'הכתבה צודקת?', c: { op: 'fixed' }, fx: 'below', ex: 'honest', o: opts([
          { v: 'no', t: 'לא', ok: 1 },
          { v: 'yes', t: 'כן', e: 'ספרו: רק ' + C('bad', N(cnt)) + ' מתוך 10 מרוויחים ' + S(m) + ' או יותר.' }
        ]) },
        { k: 'choice', p: 'למה?', c: { op: 'fixed' }, ex: 'honest', o: opts([
          { v: 'a', t: 'ממוצע = חלוקה שווה, לא מה שרוב האנשים מקבלים.', ok: 1 },
          { v: 'b', t: 'הממוצע הוא תמיד השכר הכי נפוץ.', e: 'הכי נפוץ = ' + MODE + '. כאן השכיח ' + S(v[0]) + ', ולא ' + S(m) + '.' },
          { v: 'c', t: 'הממוצע הוא תמיד השכר שבאמצע.', e: 'האמצע = ' + MED + '. כאן החציון ' + S(median(v)) + '.' }
        ]) }],
      why: MEAN + ', ' + MED + ' ו' + MODE + ' עונים על שאלות שונות. כתבה טובה אומרת איזה מדד היא נותנת.', tip: 'מה הכתבה באמת אומרת?', sig: 'mc' + v.join(',') };
  };
  T.real = function () {
    var vb = pick(['a', 'b']);
    var src = 'נתון אמיתי · ביטוח לאומי, דוח שכר ינואר–יוני 2025, לשכיר';
    var s1 = vb === 'a'
      ? { k: 'choice', p: 'מה אפשר להבין משני המספרים?', c: { op: 'fixed' }, ex: 'honest', o: opts([
        { v: 'a', t: 'רוב השכירים מרוויחים פחות מהממוצע.', ok: 1 },
        { v: 'b', t: 'רוב השכירים מרוויחים בערך 15,000 ₪.', e: 'החציון ' + C('cd', 'בערך 10,600 ₪') + ': חצי מהשכירים מרוויחים ' + C('good', 'פחות מזה') + '.' },
        { v: 'c', t: 'חצי מהשכירים מרוויחים יותר מ־15,000 ₪.', e: 'חצי מרוויחים יותר מ' + C('cd', 'החציון') + ' (10,600), לא מהממוצע.' }]) }
      : { k: 'choice', p: 'האם כל השכירים מרוויחים בערך 15,000 ₪?', c: { op: 'fixed' }, ex: 'honest', o: opts([
        { v: 'a', t: 'לא. חצי מהם מרוויחים פחות מ־10,600 ₪.', ok: 1 },
        { v: 'b', t: 'כן, זה הממוצע.', e: 'ממוצע = ' + C('cm', 'חלוקה שווה') + ', לא מה שכל אחד מקבל.' },
        { v: 'c', t: 'כן, כי ממוצע וחציון זה אותו דבר.', e: 'כאן הם שונים: ' + C('cm', '15,000') + ' מול ' + C('cd', '10,600') + '.' }]) };
    return { tpl: 'real', kind: 'real', title: 'השכר בישראל', ctx: src, real: true, data: { t: 'real' },
      steps: [s1, { k: 'choice', p: 'למה הממוצע גבוה יותר מהחציון?', c: { op: 'fixed' }, ex: 'honest', o: opts([
        { v: 'a', t: 'יש מעט שכירים עם שכר גבוה מאוד. הם מושכים את הממוצע למעלה.', ok: 1 },
        { v: 'b', t: 'כי ממוצע הוא תמיד הגדול.', e: 'לא תמיד. זה קורה כשיש ' + C('good', 'ערכים גבוהים מאוד') + ' בצד אחד.' },
        { v: 'c', t: 'כי בחציון לא סופרים את כולם.', e: 'בחציון סופרים את כולם, ' + C('good', 'ומסדרים') + '. הוא פשוט לא מושפע מהקצוות.' }]) }],
      why: 'בישראל: ממוצע בערך 15,000 ₪, חציון בערך 10,600 ₪. רוב השכירים מרוויחים פחות מהממוצע, כי שכר גבוה מאוד של מעטים מושך אותו.', tip: 'ממוצע של מי? יש ערך קיצוני? מה החציון?', sig: 'real' + vb };
  };
  var SCEN = [
    { a: 'mean', t: 'מלצרים שמים את כל הטיפים בקופה אחת ומחלקים שווה. כמה יקבל כל אחד?' },
    { a: 'mean', t: 'שלושה חברים הזמינו פיצה. כמה כל אחד ישלם, אם מתחלקים שווה?' },
    { a: 'median', t: 'כמה מרוויח העובד שבאמצע, בלי שהמנכ״ל ישפיע?' },
    { a: 'median', t: 'האם חצי מהכיתה מקבלים יותר מ־50 ₪ דמי כיס?' },
    { a: 'mode', t: 'חנות רוצה לדעת איזו מידת נעליים להזמין הכי הרבה.' },
    { a: 'mode', t: 'איזה סכום דמי כיס הכי הרבה תלמידים מקבלים?' },
    { a: 'rel', t: 'בשני סניפים יש מספר עובדים שונה. איפה יותר נפוץ לעבוד בחצי משרה?' },
    { a: 'rel', t: 'איזה חלק מהכיתה עובד בחופש?' }
  ];
  T.which2 = function () {
    var i1 = ri(0, SCEN.length - 1), i2; do { i2 = ri(0, SCEN.length - 1); } while (SCEN[i2].a === SCEN[i1].a);
    var NM = { mean: MEAN, median: MED, mode: MODE, rel: REL }, Q = { mean: 'חלוקה שווה', median: 'השכר שבאמצע', mode: 'הכי נפוץ', rel: 'איזה חלק מתוך כולם' };
    function st(sc, first) { return { k: 'choice', p: (first ? '' : 'ועכשיו: ') + sc.t + '<br>איזה מדד מתאים?', c: { op: 'fixed' }, ex: 'which', o: shuf(['mean', 'median', 'mode', 'rel'].map(function (k) { return k === sc.a ? { v: k, t: NM[k], ok: 1 } : { v: k, t: NM[k], e: NM[k] + ' = ' + Q[k] + '.<br>כאן צריך ' + C('good', Q[sc.a]) + ' → ' + NM[sc.a] + '.' }; })) }; }
    return { tpl: 'which2', kind: 'which', title: 'איזה מדד?', ctx: 'בדסק מקבלים שאלות. לכל שאלה מתאים מדד אחר.', data: { t: 'none' }, steps: [st(SCEN[i1], 1), st(SCEN[i2], 0)],
      why: MEAN + ' = חלוקה שווה. ' + MED + ' = השכר שבאמצע. ' + MODE + ' = הכי נפוץ. ' + REL + ' = איזה חלק מתוך כולם.', tip: 'מה השאלה באמת שואלת?', sig: 'w2' + i1 + '-' + i2 };
  };

  /* ================= רמה 4: חשיבה ================= */
  T.reverse = function () {
    var key = pick(['pocket', 'tips', 'baby', 'shift', 'salary']), cx = CX[key], n = pick([4, 5]), st = cx.step, vals, x, tgt, known, ks;
    for (var t = 0; t < 4000; t++) { vals = listMean(n, cx, 0, false); x = vals[n - 1]; known = vals.slice(0, n - 1); ks = sum(known); tgt = mean(vals); if (x !== tgt && x !== ks && tgt * (n - 1) !== tgt * n) break; }
    var tot = tgt * n, ki = ri(0, n - 2);
    var rs = rows(known).concat([{ n: '?', v: null }]);
    return { tpl: 'reverse', kind: 'reverse', title: cx.title, ctx: cx.line(n) + '. סכום אחד חסר.', data: { t: 'rows', rows: rs, miss: x }, kpi: { mean: tgt, median: null, mode: null, only: 'mean' },
      steps: [
        { k: 'choice', p: 'ה' + MEAN + ' צריך להיות ' + S(tgt) + '. כמה צריך להיות הסכום של כל ה־' + n + '?', c: { op: 'mul', a: tgt, b: n }, ex: 'reverse', o: opts([
          { v: tot, t: S(tot), ok: 1 },
          { v: tgt * (n - 1), t: S(tgt * (n - 1)), e: 'כופלים ב' + C('good', 'כל') + ' ה־' + n + ', גם במי שחסר: ' + M(fmt(tgt) + ' · ' + n) },
          { v: tgt * (n + 1), t: S(tgt * (n + 1)), e: 'יש ' + C('good', n) + ' שורות בדוח, כולל מי שחסר: ' + M(fmt(tgt) + ' · ' + n) }
        ]) },
        { k: 'choice', p: 'כמה כבר יש בדוח?', c: { op: 'sum', a: known }, fx: 'pool', ex: 'reverse', o: opts([
          { v: ks, t: S(ks), ok: 1 },
          { v: ks - known[ki], t: S(ks - known[ki]), e: 'חסר בחיבור: ' + C('bad', N(known[ki])) + '.<br>' + plusLine(known, ki, 'bad') },
          { v: tot, t: S(tot), e: 'זה הסכום ' + C('bad', 'שצריך להיות') + '. מה כבר יש? מחברים את השורות.' }
        ]) },
        { k: 'choice', p: 'כמה חסר?', c: { op: 'sub', a: tot, b: ks }, fx: 'fill', ex: 'reverse', o: opts([
          { v: x, t: S(x), ok: 1 },
          { v: tgt, t: S(tgt), e: 'זה הממוצע, לא החסר. ' + M(fmt(tot) + ' − ' + fmt(ks) + ' = ') + C('good', '?') },
          { v: tot + ks, t: S(tot + ks), e: 'צריך ' + C('good', 'לחסר') + ', לא לחבר: ' + M(fmt(tot) + ' − ' + fmt(ks)) }
        ]) }],
      why: 'שאלה הפוכה: ממוצע · מספר האנשים = הסכום שצריך. פחות מה שיש = מה שחסר.', tip: 'מתחילים מהסוף: איזה סכום צריך?', sig: key + vals.join(',') };
  };
  T.ceo = function () {
    var v = payroll10(), m = mean(v), k = pick([1, 2, 3]), tgt = m + 1000 * k, tot = tgt * 10, others = sum(v) - v[9], ceo = tot - others, md = median(v);
    var nm = shuf(NAMES).slice(0, 9).map(function (n, i) { return { n: n, v: v[i] }; }).concat([{ n: 'המנכ״ל', v: v[9] }]);
    var w = v.slice(); w[9] = ceo;
    return { tpl: 'ceo', kind: 'reverse', title: 'מודעה חדשה', ctx: 'הרשת רוצה לכתוב במודעה "ממוצע ' + fmt(tgt) + ' ₪". היא מעלה ' + C('', 'רק') + ' את המנכ״ל.', data: { t: 'rows', rows: nm, sorted: true, after: w }, kpi: { mean: m, median: md, mode: v[0] },
      steps: [
        { k: 'choice', p: 'כמה צריך להיות הסכום של כל 10 העובדים?', c: { op: 'mul', a: tgt, b: 10 }, ex: 'reverse', o: opts([
          { v: tot, t: S(tot), ok: 1 },
          { v: tgt * 9, t: S(tgt * 9), e: 'יש ' + C('good', '10') + ' עובדים, כולל המנכ״ל: ' + M(fmt(tgt) + ' · 10') },
          { v: sum(v), t: S(sum(v)), e: 'זה הסכום ' + C('bad', 'עכשיו') + '. כמה צריך שיהיה? ' + M(fmt(tgt) + ' · 10') }
        ]) },
        { k: 'choice', p: 'בלי המנכ״ל יש ' + S(others) + '. כמה המנכ״ל צריך להרוויח?', c: { op: 'sub', a: tot, b: others }, ex: 'reverse', o: opts([
          { v: ceo, t: S(ceo), ok: 1 },
          { v: tgt, t: S(tgt), e: 'זה הממוצע שרוצים. ' + C('good', 'המנכ״ל משלים') + ' את כל ההפרש: ' + M(fmt(tot) + ' − ' + fmt(others)) },
          { v: v[9] + 1000 * k, t: S(v[9] + 1000 * k), e: 'כדי שהממוצע יעלה ב־' + S(1000 * k) + ', הסכום צריך לעלות ' + C('good', 'פי 10') + ': ' + M(fmt(1000 * k) + ' · 10 = ' + fmt(10000 * k)) }
        ]) },
        { k: 'choice', p: 'ומה קורה ל' + MED + '?', c: { op: 'dir', s: 'median', a: v, b: w }, fx: 'after', ex: 'whatif', o: dirOpts(1, 1, 'רק המנכ״ל השתנה. הוא בקצה, ' + C('good', 'לא באמצע') + '. החציון נשאר ' + S(md) + '.') }],
      why: 'אפשר להגדיל ממוצע בלי שאף עובד רגיל ירוויח שקל יותר. החציון מגלה את זה.', tip: 'הסכום שצריך = הממוצע · 10.', sig: 'ceo' + v.join(',') + k };
  };
  var CMP = [
    { what: 'עובדים בחצי משרה', A: 'סניף בשכונה', B: 'סניף בקניון' },
    { what: 'עובדים שקיבלו בונוס', A: 'חנות קטנה', B: 'רשת גדולה' },
    { what: 'משמרות בלי טיפים', A: 'בית קפה קטן', B: 'מסעדה גדולה' }
  ];
  T.compare = function () {
    var c = pick(CMP), T1, k1, T2, k2, p1, p2, wantTrap = R() < 0.65;
    for (var t = 0; t < 4000; t++) { T1 = pick([10, 20, 25]); k1 = ri(2, T1 - 2); T2 = pick([50, 100]); k2 = ri(k1 + 1, Math.floor(T2 * 0.7)); p1 = k1 * 100 / T1; p2 = k2 * 100 / T2; if (p1 !== p2 && Math.abs(p1 - p2) >= 5 && p1 <= 80 && (wantTrap ? p1 > p2 : p1 < p2)) break; }
    var more = p1 > p2 ? 'A' : 'B';
    function dis(k, T_, p) { return uniq([k, 100 - p, p + 10, p - 10]).filter(function (x) { return x !== p && x > 0 && x < 100; }); }
    var d1 = dis(k1, T1, p1), d2 = dis(k2, T2, p2);
    return { tpl: 'compare', kind: 'compare', title: 'שני סניפים', ctx: c.what + ': איפה זה נפוץ יותר?', data: { t: 'cmp', A: { l: c.A, k: k1, T: T1 }, B: { l: c.B, k: k2, T: T2 }, what: c.what },
      steps: [
        { k: 'choice', p: c.A + ': ' + N(k1) + ' מתוך ' + N(T1) + '. כמה זה באחוזים?', c: { op: 'pct', k: k1, T: T1 }, fx: 'pctA', ex: 'pct', o: opts([
          { v: p1, t: P(p1), ok: 1 },
          { v: d1[0], t: P(d1[0]), e: 'מרחיבים למכנה 100: ' + M(k1 + '/' + T1 + ' = ' + p1 + '/100') + ' → ' + C('good', P(p1)) },
          { v: d1[1], t: P(d1[1]), e: 'מרחיבים למכנה 100: ' + M(k1 + '/' + T1 + ' = ' + p1 + '/100') + '.' }
        ]) },
        { k: 'choice', p: c.B + ': ' + N(k2) + ' מתוך ' + N(T2) + '. כמה זה באחוזים?', c: { op: 'pct', k: k2, T: T2 }, fx: 'pctB', ex: 'pct', o: opts([
          { v: p2, t: P(p2), ok: 1 },
          { v: d2[0], t: P(d2[0]), e: T2 === 100 ? 'מתוך 100 זה כבר באחוזים: ' + M(k2 + '/100') + ' = ' + C('good', P(p2)) : C('bad', N(k2)) + ' זה מספר העובדים, לא אחוז. ' + M(k2 + '/' + T2 + ' = ' + p2 + '/100') },
          { v: d2[1], t: P(d2[1]), e: T2 === 100 ? 'מתוך 100 זה כבר באחוזים: ' + M(k2 + '/100') + ' = ' + C('good', P(p2)) : 'מרחיבים למכנה 100: ' + M(k2 + '/' + T2 + ' = ' + p2 + '/100') + '.' }
        ]) },
        { k: 'choice', p: 'איפה זה ' + C('', 'נפוץ יותר') + '?', c: { op: 'cmp', A: [k1, T1], B: [k2, T2] }, ex: 'compare', o: [
          { v: 'A', t: c.A + ' (' + P(p1) + ')', ok: more === 'A' ? 1 : 0, e: more === 'A' ? '' : P(p1) + ' ' + C('bad', 'פחות') + ' מ־' + P(p2) + '.' },
          { v: 'B', t: c.B + ' (' + P(p2) + ')', ok: more === 'B' ? 1 : 0, e: more === 'B' ? '' : P(p2) + ' ' + C('bad', 'פחות') + ' מ־' + P(p1) + '. נכון ש־' + k2 + ' גדול מ־' + k1 + ', אבל ' + C('good', 'בסניף הזה יש הרבה יותר עובדים') + '.' },
          { v: 'X', t: 'אי אפשר לדעת, הגדלים שונים', e: 'בדיוק בשביל זה יש ' + REL + ': משווים ' + C('good', 'אחוזים') + ', לא מספרים.' }
        ] },
        { k: 'choice', p: 'למה לא משווים פשוט ' + N(k1) + ' מול ' + N(k2) + '?', c: { op: 'fixed' }, ex: 'compare', o: opts([
          { v: 'a', t: 'כי בסניפים יש מספר עובדים שונה. משווים חלק מתוך הכול.', ok: 1 },
          { v: 'b', t: 'כי המספר הגדול תמיד מנצח.', e: 'מספר לבד ' + C('bad', 'מטעה') + ': ' + N(k2) + ' מתוך ' + N(T2) + ' זה ' + P(p2) + ' בלבד.' },
          { v: 'c', t: 'כי אחוזים זה תמיד יותר מדויק ממספרים.', e: 'הסיבה: ' + C('good', 'הקבוצות בגודל שונה') + '. אחוז = חלק מתוך 100, אז אפשר להשוות.' }
        ]) }],
      why: 'למה צריך ' + REL + '? כדי להשוות קבוצות בגודל שונה. מספר לבד מטעה.', tip: 'מספר לבד מטעה. מתוך כמה?', sig: c.what + k1 + '/' + T1 + '-' + k2 + '/' + T2 };
  };
  T.add0calc = function () {
    var cx = CX.pocket, v; for (var t = 0; t < 4000; t++) { v = asc(distinctVals(4, cx, 30, 120)); if (sum(v) % 20 === 0 && (v[1] + v[2]) % 2 === 0) break; }
    var s = sum(v), m = s / 4, m2 = s / 5, w = [0].concat(v), md2 = median(w), md1 = median(v);
    return { tpl: 'add0calc', kind: 'add0', title: 'מוסיפים אפס', ctx: cx.line(4) + ' (מסודר).', data: { t: 'rows', rows: rows(v), sorted: true },
      steps: [
        { k: 'choice', p: 'מה ה' + MEAN + ' של 4 החברים?', c: { op: 'mean', a: v }, fx: 'equal', ex: 'mean', o: opts([
          { v: m, t: S(m), ok: 1 }, { v: s, t: S(s), e: 'זה הסכום. ' + C('bad', 'חסר חילוק') + ': ' + M(fmt(s) + ' : 4') },
          { v: m2, t: S(m2), e: 'יש כאן ' + C('good', '4') + ' חברים, לא 5: ' + M(fmt(s) + ' : 4') }]) },
        { k: 'choice', pre: { add: 0 }, p: 'מצטרף ' + cx.zero + ' (' + S(0) + '). מה ה' + MEAN + ' עכשיו?', c: { op: 'mean', a: w }, fx: 'equal', ex: 'add0', o: opts([
          { v: m2, t: S(m2), ok: 1 },
          { v: m, t: S(m), e: 'הסכום ' + C('good', 'אותו סכום') + ' (' + N(s) + '), אבל עכשיו מחלקים ב־' + C('good', '5') + ': ' + M(fmt(s) + ' : 5') },
          { v: m + 10, t: S(m + 10), e: 'יותר חברים ' + C('bad', 'עם אותו כסף') + ' = לכל אחד פחות. ' + M(fmt(s) + ' : 5') }]) },
        { k: 'choice', p: 'ומה ה' + MED + ' עכשיו?', c: { op: 'median', a: w }, fx: 'midHi', ex: 'median', o: opts([
          { v: md2, t: S(md2), ok: 1 },
          { v: md1, t: S(md1), e: 'זה החציון ' + C('bad', 'לפני') + ' ה־0. עכשיו יש 5: ' + M(w.join(', ')) + '. השלישי = ' + C('good', S(md2)) + '.' },
          { v: v[2], t: S(v[2]), e: 'סופרים מלמטה: ' + M(w.join(', ')) + '. השלישי = ' + C('good', S(md2)) + '.' }]) }],
      why: 'מה קורה אם מוסיפים 0? הסכום לא משתנה, אבל מחלקים ליותר, אז ה' + MEAN + ' יורד. ה' + MED + ' זז למטה.', tip: 'אותו סכום, יותר אנשים.', sig: 'a0c' + v.join(',') };
  };
  T.allPlusCalc = function () {
    var useSal = R() < 0.5, cx = useSal ? CX.salary : CX.shift, X = useSal ? pick([500, 1000]) : pick([50, 100]), n = pick([4, 5]), v = listMean(n, cx), s = sum(v), m = s / n;
    var w = v.map(function (x) { return x + X; });
    return { tpl: 'allPlusCalc', kind: 'whatif', title: 'תוספת לכולם', ctx: cx.line(n) + '. ה' + MEAN + ': ' + S(m) + '.', data: { t: 'rows', rows: rows(v), after: w }, kpi: { mean: m, median: null, mode: null, only: 'mean' },
      event: 'כל עובד קיבל תוספת של ' + S(X),
      steps: [
        { k: 'choice', p: 'בכמה גדל הסכום של כולם?', c: { op: 'mul', a: X, b: n }, ex: 'whatif', o: opts([
          { v: X * n, t: S(X * n), ok: 1 },
          { v: X, t: S(X), e: C('good', 'כל אחד') + ' מ־' + n + ' קיבל ' + S(X) + ': ' + M(fmt(X) + ' · ' + n) },
          { v: X * (n + 1), t: S(X * (n + 1)), e: 'יש ' + C('good', n) + ' עובדים: ' + M(fmt(X) + ' · ' + n) }]) },
        { k: 'choice', p: 'אז מה ה' + MEAN + ' החדש?', c: { op: 'mean', a: w }, fx: 'after', ex: 'whatif', o: opts([
          { v: m + X, t: S(m + X), ok: 1 },
          { v: m + X * n, t: S(m + X * n), e: 'הסכום גדל ב־' + S(X * n) + ', אבל ' + C('good', 'מחלקים ב־' + n) + ': ' + M(fmt(X * n) + ' : ' + n + ' = ' + fmt(X)) },
          { v: m, t: S(m), e: 'הסכום גדל, אז הממוצע ' + C('good', 'עולה') + '.' }]) }],
      why: 'מוסיפים לכולם אותו סכום → ה' + MEAN + ' עולה בדיוק באותו סכום.', tip: 'כל אחד +' + fmt(X) + '. וממוצע?', sig: 'apc' + v.join(',') + X };
  };
  T.raiseBy = function () {
    var cx = CX[pick(['tips', 'pocket', 'baby'])], n = 4, v = listMean(n, cx), m = mean(v), d = pick([10, 20]), tot = (m + d) * (n + 1), x = tot - sum(v);
    return { tpl: 'raiseBy', kind: 'reverse', title: 'מצטרף חדש', ctx: cx.line(n) + '. ה' + MEAN + ': ' + S(m) + '.', data: { t: 'rows', rows: rows(v), miss: x, addMiss: true }, kpi: { mean: m, median: null, mode: null, only: 'mean' },
      steps: [
        { k: 'choice', p: 'מצטרף עוד אחד, והממוצע צריך לעלות ל־' + S(m + d) + '. כמה צריך להיות הסכום של כל ה־5?', c: { op: 'mul', a: m + d, b: n + 1 }, ex: 'reverse', o: opts([
          { v: tot, t: S(tot), ok: 1 },
          { v: (m + d) * n, t: S((m + d) * n), e: 'עכשיו יש ' + C('good', '5') + ': ' + M(fmt(m + d) + ' · 5') },
          { v: sum(v) + d, t: S(sum(v) + d), e: 'סכום = ממוצע · מספר: ' + M(fmt(m + d) + ' · 5') }]) },
        { k: 'choice', p: 'כבר יש ' + S(sum(v)) + '. כמה צריך לקבל החדש?', c: { op: 'sub', a: tot, b: sum(v) }, fx: 'fill', ex: 'reverse', o: opts([
          { v: x, t: S(x), ok: 1 },
          { v: m + d, t: S(m + d), e: 'עם ' + S(m + d) + ' הממוצע יעלה ' + C('bad', 'רק קצת') + '. צריך: ' + M(fmt(tot) + ' − ' + fmt(sum(v))) },
          { v: tot, t: S(tot), e: 'זה הסכום של כולם. ' + C('good', 'מחסרים') + ' את מה שכבר יש.' }]) }],
      why: 'כדי להעלות ממוצע, החדש צריך להביא הרבה יותר מהממוצע: הוא "מחלק" לכולם.', tip: 'קודם: איזה סכום צריך בסוף?', sig: 'rb' + v.join(',') + d };
  };

  var LV = {
    1: ['mean', 'mean0', 'mode', 'medOdd', 'which'],
    2: ['medEven', 'relTable', 'roleTable', 'modeRel', 'add0med'],
    3: ['topUp', 'add0dir', 'addMean', 'allPlus', 'order', 'honest', 'misconc', 'real', 'which2'],
    4: ['reverse', 'ceo', 'compare', 'add0calc', 'allPlusCalc', 'raiseBy']
  };
  var LVNAME = { 1: 'ידע', 2: 'יישום', 3: 'הבנה ונימוק', 4: 'חשיבה' };

  function session(lv, count, s) {
    if (s != null) seed(s);
    var tpls = shuf(LV[lv]), out = [], seen = {}, ti = 0, guard = 0;
    while (out.length < count && guard++ < 500) {
      var id = tpls[ti % tpls.length]; ti++; if (ti % tpls.length === 0) tpls = shuf(LV[lv]);
      for (var t = 0; t < 30; t++) { var q = T[id](); if (!seen[q.sig]) { seen[q.sig] = 1; q.lvl = lv; out.push(q); break; } }
    }
    return out;
  }
  function one(lv, id) { var q = T[id](); q.lvl = lv; return q; }
  return { session: session, one: one, seed: seed, LV: LV, LVNAME: LVNAME, T: T, fmt: fmt, M: M, S: S, N: N, P: P, C: C, FR: FR, mean: mean, median: median, modeOf: modeOf, asc: asc, counts: counts, sum: sum };
})();
if (typeof module !== 'undefined') module.exports = GEN;
