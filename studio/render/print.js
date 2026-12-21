/* RONI AI STUDIO · מערך שיעור + דף משימות 10 לכיתה ו־10 לבית + תשובות — ערכה: רוני מודן · שחקים
   עמוד להדפסה (A4). בטלפון: שיתוף ← הדפסה ← שמירה כ־PDF. */
(function (root) {
  'use strict';
  const S = root.STUDIO;
  const esc = t => S.ltrMath(String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'));
  const marks = t => esc(t).replace(/⟦(\w+)\|([^⟧]*)⟧(%?)/g, (m, r, v, p) => `<b class="r-${r}">${v}${p}</b>`);
  const math = t => `<span class="m">${esc(t)}</span>`;

  function sheetPlan(seed, k) {
    // 10 משימות בכל רמות החשיבה: 3 ★, 3 ★★, 3 ★★★, 1 ★★★★
    const t2 = ['whole', 'pct', k ? 'pct' : 'whole'], t3 = ['down', 'before', k ? 'up' : 'down'];
    return [[1, 'part'], [1, 'part'], [1, 'part'], [2, t2[0]], [2, t2[1]], [2, t2[2]], [3, t3[0]], [3, t3[1]], [3, t3[2]], [4, (seed + k) % 2 ? 'twice' : 'compare']];
  }

  function build(topic, seed, styleKey, links) {
    if (S.ENGINES[topic.kind].generic) return buildG(topic, seed, styleKey, links);
    const E = S.ENGINES[topic.kind];
    const cls = E.set(topic, seed, sheetPlan(seed, 0));
    const home = E.set(topic, seed + 501, sheetPlan(seed, 1));
    const ex = E.gen(topic, 2, seed + 99, seed % 2 ? 'pct' : 'whole');
    const lv = n => topic.levels[n].name;
    const hdr = sub => `<header><img src="logo.png" alt="שחקים"><div><h1>${esc(topic.name)} · כיתה ${esc(topic.grade)}</h1><p>${esc(sub)}</p></div><div class="nm">שם: ____________ &nbsp; תאריך: ________</div></header>`;
    const foot = '<footer>ערכה: רוני מודן · שחקים</footer>';
    const task = (q, i) => {
      const tbl = q.level < 4 ? `<table class="t"><tr><th class="h-whole">${esc(topic.labels.whole)}</th><th class="h-part">${esc(topic.labels.part)}</th><th class="h-pct">${esc(topic.labels.pct)}</th></tr><tr><td></td><td></td><td></td></tr></table>` : '';
      return `<div class="task"><div class="tn">${i + 1}</div><div class="tb"><div class="lv">${esc(lv(q.level))}</div><p>${marks(q.text)}</p>${tbl}<div class="lines"><i></i><i></i></div><div class="ans">תשובה: __________</div></div></div>`;
    };
    const sol = (q, i) => `<li><b>${i + 1}.</b> ${esc(q.answerText)} <span class="sl">${math(E.oneLine(q))}</span></li>`;
    const L = topic.lesson;
    const plan = `
<section class="page">${hdr('מערך שיעור')}
  <div class="idea"><span class="r-whole">${esc(topic.labels.whole)}</span> · <span class="r-pct">${esc(topic.labels.pct)}</span> = <span class="r-part">${esc(topic.labels.part)}</span></div>
  <h2>מטרות השיעור</h2><ul>${L.goals.map(g => `<li>${esc(g)}</li>`).join('')}</ul>
  <h2>השיטה האחידה</h2><ol>${topic.method.map(m => `<li><b>${esc(m.t)}</b> — ${esc(m.why)}</li>`).join('')}</ol>
  <h2>מהלך השיעור</h2>
  <table class="flow"><tr><th>זמן</th><th>שלב</th><th>מה עושים</th></tr>${L.flow.map(f => `<tr><td>${f.min} דק׳</td><td><b>${esc(f.t)}</b></td><td>${esc(f.d)}</td></tr>`).join('')}</table>
  <h2>שאלת הפתיחה</h2><p>${esc(topic.hook)}<br><span class="soft">תשובה: ${esc(topic.hookAnswer)}</span></p>
  <h2>המוקש שמדברים עליו</h2><p class="trap">${esc(cls[7].trap.text)}</p>
  <h2>כרטיס יציאה</h2><p>${marks(ex.text)} <span class="soft">(תשובה: ${esc(ex.answerText)})</span></p>
  ${links ? `<h2>קישורים לשיעור</h2><p class="soft">${links}</p>` : ''}
  ${foot}</section>`;
    const sheet = (title, list) => `<section class="page">${hdr(title)}<p class="inst">בכל משימה: מוצאים את השלם, ממלאים טבלה, וחושבים: כפל או חילוק?</p><div class="tasks">${list.map(task).join('')}</div>${foot}</section>`;
    const answers = `<section class="page">${hdr('תשובות (למורה)')}<h2>משימות לכיתה</h2><ol class="sols">${cls.map(sol).join('')}</ol><h2>משימות לבית</h2><ol class="sols">${home.map(sol).join('')}</ol>${foot}</section>`;
    return { html: plan + sheet('משימות לכיתה', cls) + sheet('משימות לבית', home) + answers, css: CSS };
  }

  const CSS = `
body.doc{background:#e9edf1;color:#16202c;font-family:Assistant,Arial,sans-serif}
.page{background:#fff;width:210mm;min-height:297mm;margin:12px auto;padding:14mm 14mm 18mm;position:relative;box-shadow:0 4px 20px rgba(0,0,0,.12);page-break-after:always}
header{display:flex;align-items:center;gap:14px;border-bottom:3px solid #1F5FD1;padding-bottom:8px;margin-bottom:10px}
header img{height:46px}header h1{margin:0;font-size:24px}header p{margin:2px 0 0;font-size:16px;color:#5B6876;font-weight:800}
header .nm{margin-inline-start:auto;font-size:14px;color:#5B6876}
h2{font-size:18px;margin:14px 0 6px;color:#1F5FD1}
.idea{font-size:34px;font-weight:800;text-align:center;margin:6px 0 4px}
.r-whole{color:#1F5FD1}.r-part{color:#D9650B}.r-pct{color:#138A4E}.r-x{color:#B07700}
b.r-whole,b.r-part,b.r-pct{text-decoration:underline;text-underline-offset:3px}
.m{direction:ltr;unicode-bidi:isolate;display:inline-block;white-space:nowrap;font-weight:800}
.soft{color:#5B6876}.trap{color:#D7263D;font-weight:800}
.flow{width:100%;border-collapse:collapse;font-size:15px}.flow th,.flow td{border:1px solid #C9D3DC;padding:6px;text-align:right;vertical-align:top}.flow th{background:#F3F6F9}
.inst{font-weight:800;background:#F3F6F9;padding:8px 12px;border-radius:10px;margin:0 0 8px}
.tasks{display:grid;grid-template-columns:1fr 1fr;gap:8px 12px}
.task{display:flex;gap:8px;border:1.5px solid #C9D3DC;border-radius:12px;padding:8px;break-inside:avoid}
.tn{font-weight:800;font-size:18px;min-width:26px;height:26px;border-radius:50%;background:#16202c;color:#fff;text-align:center;line-height:26px}
.tb{flex:1}.tb p{margin:2px 0 6px;font-size:15.5px;line-height:1.45}.lv{font-size:12px;color:#B07700;font-weight:800}
table.t{border-collapse:collapse;width:100%;font-size:13px;margin:4px 0}table.t th{border:1.5px solid #16202c;padding:2px}table.t td{border:1.5px solid #16202c;height:26px}
.h-whole{color:#1F5FD1}.h-part{color:#D9650B}.h-pct{color:#138A4E}
.lines i{display:block;border-bottom:1px solid #C9D3DC;height:22px}.ans{font-weight:800;margin-top:6px;font-size:14px}
.sols li{margin:4px 0;font-size:15px}.sl{margin-inline-start:8px;color:#5B6876}
footer{position:absolute;bottom:8mm;left:0;right:0;text-align:center;font-size:12px;color:#5B6876}
#tools{position:sticky;top:0;z-index:5;display:flex;gap:8px;justify-content:center;padding:8px;background:#16202c}
#tools button{font-family:inherit;font-weight:800;font-size:18px;border:0;border-radius:12px;padding:10px 16px;background:#FFD95A;color:#111}
@media (max-width:820px){.page{width:auto;min-height:0;margin:8px;padding:14px}.tasks{grid-template-columns:1fr}header{flex-wrap:wrap}}
@media print{@page{size:A4;margin:0}body.doc{background:#fff}#tools{display:none}.page{margin:0;box-shadow:none;width:210mm;min-height:297mm}.tasks{grid-template-columns:1fr 1fr}}
`;
  // ---------- נושא כללי: מערך, 10 לכיתה, 10 לבית, תשובות ----------
  function buildG(topic, seed, styleKey, links) {
    const E = S.ENGINES[topic.kind], P = topic.plans, HEB = 'אבגד';
    const cls = E.set(topic, seed, P.sheetClass), home = E.set(topic, seed + 501, P.sheetHome);
    const ex = E.gen(topic, P.exit[0], seed + 99, P.exit[1]);
    const lv = n => topic.levels[n].name;
    const img = (v, w) => (v ? `<img class="vis" alt="" src="${S.visImg(v, 'white', w, Math.round(w * S.visAspect(v)))}">` : '');
    const hdr = sub => `<header><img src="logo.png" alt="שחקים"><div><h1>${esc(topic.name)} · כיתה ${esc(topic.grade)}</h1><p>${esc(sub)}</p></div><div class="nm">שם: ____________ &nbsp; תאריך: ________</div></header>`;
    const foot = '<footer>ערכה: רוני מודן · שחקים</footer>';
    const task = (q, i) => `<div class="task"><div class="tn">${i + 1}</div><div class="tb"><div class="lv">${esc(lv(q.level))}</div><p>${marks(q.text)}</p>${img(q.visual, 420)}
      ${q.parts.map((p, j) => `<div class="pq">${q.parts.length > 1 ? `<b>${HEB[j]}.</b> ` : ''}${marks(p.ask)}${p.answer.kind === 'choice' ? `<ul class="ch">${p.answer.options.map(o => `<li>○ ${marks(o)}</li>`).join('')}</ul>` : '<div class="lines"><i></i></div>'}</div>`).join('')}</div></div>`;
    const sol = (q, i) => `<li><b>${i + 1}.</b> ${q.parts.map((p, j) => `${q.parts.length > 1 ? HEB[j] + '. ' : ''}${esc(p.answerText)} <span class="sl">${math(p.oneLine)}</span>`).join(' &nbsp;|&nbsp; ')}</li>`;
    const L = topic.lesson;
    const trapQ = cls.concat(home).find(q => q.level >= 2 && q.parts.some(p => p.trap && p.trap.text));
    const trapP = trapQ && trapQ.parts.find(p => p.trap && p.trap.text);
    const plan = `
<section class="page">${hdr('מערך שיעור')}
  <div class="idea">${marks(topic.idea)}</div><p class="soft" style="text-align:center;margin:0">${esc(topic.ideaSay)}</p>
  <h2>מטרות השיעור</h2><ul>${L.goals.map(g => `<li>${esc(g)}</li>`).join('')}</ul>
  <h2>השיטה האחידה</h2><ol>${topic.method.map(m => `<li><b>${esc(m.t)}</b> — ${esc(m.why)}</li>`).join('')}</ol>
  <h2>מהלך השיעור</h2>
  <table class="flow"><tr><th>זמן</th><th>שלב</th><th>מה עושים</th></tr>${L.flow.map(f => `<tr><td>${f.min} דק׳</td><td><b>${esc(f.t)}</b></td><td>${esc(f.d)}</td></tr>`).join('')}</table>
  <h2>שאלת הפתיחה</h2><p>${esc(topic.hook)}<br><span class="soft">תשובה: ${esc(topic.hookAnswer)}</span></p>
  ${trapP ? `<h2>המוקש שמדברים עליו</h2><p>${marks(trapQ.text)}<br>${marks(trapP.ask)}</p><p class="trap">${esc(trapP.trap.text)}</p>` : ''}
  <h2>כרטיס יציאה</h2><p>${marks(ex.text)}</p>${img(ex.visual, 360)}<p>${ex.parts.map((p, j) => `${ex.parts.length > 1 ? HEB[j] + '. ' : ''}${marks(p.ask)} <span class="soft">(${esc(p.answerText)})</span>`).join('<br>')}</p>
  ${links ? `<h2>קישורים לשיעור</h2><p class="soft">${links}</p>` : ''}
  ${foot}</section>`;
    const sheet = (title, list) => `<section class="page">${hdr(title)}<p class="inst">${esc(P.inst || 'קוראים לאט, עונים סעיף אחרי סעיף, וכותבים איך חישבתם.')}</p><div class="tasks g">${list.map(task).join('')}</div>${foot}</section>`;
    const answers = `<section class="page">${hdr('תשובות (למורה)')}<h2>משימות לכיתה</h2><ol class="sols">${cls.map(sol).join('')}</ol><h2>משימות לבית</h2><ol class="sols">${home.map(sol).join('')}</ol>${foot}</section>`;
    return { html: plan + sheet('משימות לכיתה', cls) + sheet('משימות לבית', home) + answers, css: CSS + CSSG };
  }
  const CSSG = `
.r-key{color:#B07700}.r-trap{color:#D7263D}b.r-key{text-decoration:underline;text-underline-offset:3px}
.idea .r-key,.idea .r-whole,.idea .r-part,.idea .r-pct{text-decoration:none}
img.vis{display:block;max-width:100%;max-height:150px;margin:4px auto 6px}
.pq{font-size:14.5px;margin:4px 0;line-height:1.45}.pq .lines i{height:20px}
ul.ch{list-style:none;margin:2px 0;padding:0 8px;font-size:13.5px}
.tasks.g .task{page-break-inside:avoid}
.sols li{line-height:1.6}`;

  S.buildPrint = build;
})(typeof window !== 'undefined' ? window : globalThis);
