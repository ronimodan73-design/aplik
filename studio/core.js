/* RONI AI STUDIO · core — ערכה: רוני מודן · שחקים
   עזרים משותפים לכל המנועים: אקראיות עם זרע, סגנונות, צבעי תפקיד קבועים, פורמט מספרים, תוקף.
   אין כאן AI ואין קריאות רשת חוץ מקובצי האתר עצמו. */
(function (root) {
  'use strict';
  const S = {};

  // ---------- אקראיות עם זרע: אותו זרע = אותו תוצר בדיוק ----------
  S.rng = function (seed) {
    let a = (seed >>> 0) || 1;
    const r = () => {
      a = (a + 0x6D2B79F5) >>> 0; let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    r.int = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.pick = arr => arr[Math.floor(r() * arr.length)];
    r.shuffle = arr => { const b = arr.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
    return r;
  };
  S.newSeed = () => 1000 + Math.floor(Math.random() * 899000);

  // ---------- מספרים ----------
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  S.gcd = gcd;
  // מספר עברי־מתמטי: עד 2 ספרות אחרי הנקודה, בלי אפסים מיותרים, בלי פסיק אלפים עד 9999
  S.n = (v, keep2) => {
    if (keep2) return (Math.round(v * 100) / 100).toFixed(2);
    const r = Math.round(v * 100) / 100;
    let s = String(r);
    if (Math.abs(r) >= 1000) s = r.toLocaleString('en-US', { maximumFractionDigits: 2 });
    return s;
  };
  // אחוז כמספר עשרוני "של רוני": 20% → 0.20, 120% → 1.20, 5% → 0.05
  S.dec = p => (p / 100).toFixed(2);
  S.money = v => (Number.isInteger(v) ? S.n(v) : (Math.round(v * 100) / 100).toFixed(2));

  // תרגיל בתוך משפט עברי (HTML): עוטפים כך שיוצג משמאל לימין, "60 : 25 = 2.4" ולא הפוך
  // תרגיל, נקודה (x, y) או מספר שלילי בתוך משפט עברי: נכתבים משמאל לימין
  const TK = '[\\u2212-]?[\\da-zA-Z\\u03c0(][\\da-zA-Z\\u03c0\\u00b2.,()%]*';
  const MR = new RegExp('\\(\\s*[\\u2212-]?[\\d.]+\\s*,\\s*[\\u2212-]?[\\d.]+\\s*\\)|' + TK + '(?:\\s*[:=\\u00b7+\\u2212\\u00d7-]\\s*' + TK + ')+|\\u2212\\d[\\d.,]*%?', 'g');
  S.ltrMath = html => html.replace(MR, m => {
    const t = m.match(/[.,]+$/), core = t ? m.slice(0, -t[0].length) : m;
    if (!/[\d\u03c0=]/.test(core)) return m;
    return `<bdi dir="ltr" style="unicode-bidi:isolate;white-space:nowrap">${core}</bdi>` + (t ? t[0] : '');
  });

  // ---------- צבעי תפקיד: קבועים בכל הסגנונות (שלם כחול, חלק כתום, אחוז ירוק, מוקש אדום) ----------
  // רק הגוון מותאם לרקע כהה או בהיר, כדי שהילד יזהה את אותו צבע בכל תוצר.
  const ROLE_LIGHT = { whole: '#1F5FD1', part: '#D9650B', pct: '#138A4E', trap: '#D7263D', key: '#B07700', ink: '#18222D', soft: '#5B6876' };
  const ROLE_DARK = { whole: '#8CC8FF', part: '#FFB25C', pct: '#7BE3A6', trap: '#FF6B7A', key: '#FFD95A', ink: '#F4F1E8', soft: '#B9C2BE' };

  // ---------- סגנונות: לא רק צבע — רקע, גופן, מרקם, קצב תנועה ----------
  S.THEMES = {
    chalk: { name: 'לוח גיר', dark: true, bg: '#1F3A2E', bg2: '#27473A', panel: 'rgba(255,255,255,0.06)', line: 'rgba(244,241,232,0.45)', hand: true, texture: 'chalk', pace: 1.0, swatch: ['#1F3A2E', '#F4F1E8'] },
    white: { name: 'לוח לבן', dark: false, bg: '#FFFFFF', bg2: '#F3F6F9', panel: '#F3F6F9', line: '#C9D3DC', hand: false, texture: 'none', pace: 1.0, swatch: ['#FFFFFF', '#1F5FD1'] },
    paper: { name: 'מחברת', dark: false, bg: '#FBF8EF', bg2: '#F1ECDD', panel: 'rgba(31,95,209,0.06)', line: '#B8C9E6', hand: true, texture: 'grid', pace: 1.0, swatch: ['#FBF8EF', '#1F5FD1'] },
    night: { name: 'לילה', dark: true, bg: '#101B2D', bg2: '#17263D', panel: 'rgba(140,200,255,0.08)', line: 'rgba(185,195,214,0.45)', hand: false, texture: 'stars', pace: 1.05, swatch: ['#101B2D', '#FFD95A'] },
    slate: { name: 'צפחה', dark: true, bg: '#2A2826', bg2: '#35322F', panel: 'rgba(255,255,255,0.05)', line: 'rgba(244,241,232,0.4)', hand: true, texture: 'chalk', pace: 0.95, swatch: ['#2A2826', '#FFB25C'] },
    sea: { name: 'ים', dark: false, bg: '#EAF6F5', bg2: '#D8EFEC', panel: 'rgba(19,138,78,0.07)', line: '#A9D4CF', hand: false, texture: 'waves', pace: 1.0, swatch: ['#EAF6F5', '#138A4E'] }
  };
  S.theme = key => {
    const th = Object.assign({ key }, S.THEMES[key] || S.THEMES.white);
    th.c = th.dark ? ROLE_DARK : ROLE_LIGHT;
    th.fontHe = th.hand ? '"StudioHand", "StudioHandLatin", "Assistant", sans-serif' : '"Assistant", sans-serif';
    th.fontMath = th.hand ? '"StudioHandLatin", "StudioHand", "Assistant", sans-serif' : '"Assistant", sans-serif';
    return th;
  };

  // ---------- תוקף: 3 חודשים מיום ההפקה; אצל רוני (#rm-own-7319) לא פג לעולם ----------
  S.expiryParam = () => { const d = new Date(); d.setMonth(d.getMonth() + 3); return d.toISOString().slice(0, 10).replace(/-/g, ''); };
  S.checkExpiry = (q) => {
    try {
      if (location.hash.indexOf('rm-own-7319') >= 0) localStorage.setItem('roniOwner', '1');
      if (localStorage.getItem('roniOwner')) return true;
      const e = q.get('e'); if (!e || !/^\d{8}$/.test(e)) return true;
      const T = Date.UTC(+e.slice(0, 4), +e.slice(4, 6) - 1, +e.slice(6, 8), 21, 59, 59);
      if (Date.now() <= T) return true;
      document.body.innerHTML = '<div style="font-family:Assistant,Arial,sans-serif;direction:rtl;text-align:center;padding:12vh 6vw;background:#0b0c10;color:#f4e4c1;min-height:100vh;box-sizing:border-box"><div style="font-size:64px">⏳</div><h1 style="font-size:34px">תוקף החומר הסתיים</h1><p style="font-size:20px;opacity:.8">ערכה: רוני מודן · כל הזכויות שמורות</p></div>';
      document.body.style.margin = '0';
      return false;
    } catch (err) { return true; }
  };

  // ---------- טעינת נושא ----------
  S.TOPICS = {};          // נרשמים מקובצי topics/*.js
  S.ENGINES = {};         // מנועי נושא לפי סוג (pwp = שלם-חלק-אחוז)
  S.addTopic = t => { S.TOPICS[t.id] = t; };

  // שם קובץ ידידותי
  S.fileName = (topic, prod, level, ext) => `${topic.name}-${topic.grade}-${prod}${level ? '-רמה' + level : ''}.${ext}`.replace(/[\\/:*?"<>|׳]/g, '');

  // שיתוף או הורדה של קובץ (באייפון: גיליון השיתוף מאפשר "שמור בקבצים", דרייב או וואטסאפ)
  S.deliver = async (blob, name) => {
    const file = new File([blob], name, { type: blob.type });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: name }); return 'shared'; }
    } catch (e) { if (e && e.name === 'AbortError') return 'cancel'; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    return 'downloaded';
  };

  root.STUDIO = S;
  if (typeof module !== 'undefined' && module.exports) module.exports = S;
})(typeof window !== 'undefined' ? window : globalThis);
