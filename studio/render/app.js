/* RONI AI STUDIO · אפליקציית תרגול — ערכה: רוני מודן · שחקים
   מסך אחד, כפתור אחד ברור. מסתגלת: 3 הצלחות ברצף ← רמה למעלה; 2 טעויות ← רמה למטה.
   טעות שהיא "המוקש" מקבלת הסבר על המוקש עצמו. סולם רמזים: מה השלם? ← הטבלה ← "הראה לי" (הלוח המונפש של אותה שאלה).
   בסוף: אבחון — איזו מיומנות חסרה. בלי AI ובלי רשת. */
(function (root) {
  'use strict';
  const S = root.STUDIO;
  const SKILL = { part: 'חלק מכמות (כפל)', whole: 'מציאת השלם (חילוק)', pct: 'כמה אחוזים (חילוק)', down: 'מחיר אחרי הנחה', up: 'מחיר אחרי התייקרות', before: 'מחיר לפני שינוי', twice: 'שני שינויים ברצף', compare: 'השוואת מחירים' };
  const esc = t => S.ltrMath(String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'));
  const marks = t => esc(t).replace(/⟦(\w+)\|([^⟧]*)⟧(%?)/g, (m, r, v, p) => `<b class="r-${r}">${v}${p}</b>`);

  function App(el, topic, seed, styleKey, logo) {
    if (S.ENGINES[topic.kind].generic) return AppG(el, topic, seed, styleKey, logo);
    const E = S.ENGINES[topic.kind], th = S.theme(styleKey || 'white');
    const TEST = !!S.APP_TEST, TOTAL = TEST ? 8 : 12, PLAN = [1, 1, 2, 2, 3, 3, 3, 4];
    let level = 1, streak = 0, miss = 0, n = 0, score = 0, s = seed, q = null, tries = 0, hintStep = 0;
    const stats = {};
    el.innerHTML = `<style>${css(th)}</style><div class="app"><div class="top"><img src="logo.png" alt=""><div class="tt">${esc(topic.name)} · ${esc(topic.grade)}</div><div class="lvl" id="lvl"></div></div><div class="prog"><i id="pg"></i></div><main id="m"></main><div class="ft">ערכה: רוני מודן · שחקים</div></div>`;
    const M = el.querySelector('#m');
    const setTop = () => { el.querySelector('#lvl').textContent = topic.levels[level].name; el.querySelector('#pg').style.width = (100 * n / TOTAL) + '%'; };

    function start() {
      setTop();
      M.innerHTML = `<div class="card c"><div class="big"><span class="r-whole">${esc(topic.labels.whole)}</span> · <span class="r-pct">${esc(topic.labels.pct)}</span> = <span class="r-part">${esc(topic.labels.part)}</span></div><p class="soft">${TEST ? '📝 בחנו את עצמכם: 8 שאלות, בלי רמזים. בסוף רואים מה חזק אצלכם ומה כדאי לחזק.' : esc(topic.ideaSay)}</p><button class="go" id="go">${TEST ? 'מתחילים את הבוחן' : 'מתחילים'}</button></div>`;
      M.querySelector('#go').onclick = next;
    }
    function next() {
      if (n >= TOTAL) return end();
      s = (s * 48271) % 2147483647; tries = 0; hintStep = 0; if (TEST) { level = PLAN[n] || 3; setTop(); }
      const L = topic.levels[level];
      const spot = level >= 2 && n % 4 === 3;        // "איפה הטעות?" — פעם ב־4 שאלות
      q = E.gen(topic, level, s);
      if (spot && q.trap && q.trap.wrong !== null) return spotTheTrap();
      M.innerHTML = `<div class="card"><p class="q">${marks(q.text)}</p>
        <div id="hint"></div>
        ${q.type === 'compare' ? '<div class="two" id="store"><button class="ghost" data-st="a">חנות א׳</button><button class="ghost" data-st="b">חנות ב׳</button></div><p class="soft">איפה זול יותר? ובכמה שקלים?</p>' : ''}
        <div class="row"><input id="a" inputmode="decimal" autocomplete="off" placeholder="התשובה" aria-label="התשובה"><span class="u">${q.type === 'pct' ? '%' : (q.unit === '₪' ? '₪' : '')}</span></div>
        <button class="go" id="ok">בודקים</button>
        ${TEST ? '' : '<div class="sub"><button class="ghost" id="h">רמז</button><button class="ghost" id="show">הראה לי</button></div>'}
        <div id="fb"></div></div>`;
      let store = null;
      M.querySelectorAll('[data-st]').forEach(b => (b.onclick = () => { store = b.dataset.st; M.querySelectorAll('[data-st]').forEach(x => x.classList.toggle('on', x === b)); }));
      q._store = () => store;
      const inp = M.querySelector('#a'); inp.focus({ preventScroll: true });
      inp.onkeydown = e => { if (e.key === 'Enter') check(); };
      M.querySelector('#ok').onclick = check; if (!TEST) { M.querySelector('#h').onclick = hint; M.querySelector('#show').onclick = showMe; }
      void L;
    }
    const num = v => parseFloat(String(v).replace(/[^\d.\-−]/g, '').replace('−', '-'));
    function check() {
      const v = num(M.querySelector('#a').value);
      if (isNaN(v)) return;
      const fb = M.querySelector('#fb');
      const want = q.type === 'compare' ? q.answer : q.short;
      if (q.type === 'compare' && !q._store()) { fb.innerHTML = '<div class="bad">בחרו קודם: חנות א׳ או חנות ב׳?</div>'; return; }
      const storeOk = q.type !== 'compare' || q._store() === (q.A < q.W2 ? 'a' : 'b');
      if (Math.abs(v - want) < 0.011 && storeOk) {
        if (tries === 0) { score++; streak++; miss = 0; }
        stats[q.type] = stats[q.type] || { ok: 0, bad: 0 }; stats[q.type].ok++;
        const chk = q.steps.find(x => x.k === 'check');
        fb.innerHTML = `<div class="good">✓ נכון! ${esc(q.answerText)}${chk ? `<div class="soft">${esc(chk.why)}</div>` : ''}</div><button class="go" id="nx">לשאלה הבאה</button>`;
        n++; if (streak >= 3 && level < 4) { level++; streak = 0; fb.insertAdjacentHTML('afterbegin', `<div class="up">עלית לרמה ${esc(topic.levels[level].name)} 🎉</div>`); }
        setTop(); fb.querySelector('#nx').onclick = next; fb.querySelector('#nx').focus();
        M.querySelector('#ok').disabled = true;
        return;
      }
      tries++; streak = 0;
      stats[q.type] = stats[q.type] || { ok: 0, bad: 0 }; stats[q.type].bad++;
      if (TEST) {
        n++; setTop(); M.querySelector('#ok').disabled = true;
        fb.innerHTML = `<div class="bad">✗ לא נכון. התשובה: <b>${esc(q.answerText)}</b></div><button class="go" id="nx">לשאלה הבאה</button>`;
        fb.querySelector('#nx').onclick = next; return;
      }
      const isTrap = q.trap && q.trap.wrong !== null && Math.abs(v - q.trap.wrong) < 0.011;
      const decTrap = q.type === 'pct' && Math.abs(v - q.X / 100) < 0.0011;
      fb.innerHTML = decTrap ? `<div class="bad">כמעט! ${esc(S.dec(q.X))} = ${q.X}%. התשובה צריכה להיות באחוזים.</div>` : isTrap ? `<div class="bad">⚠ נפלת במוקש: ${esc(q.trap.text)}</div>` : `<div class="bad">עוד לא. ${tries === 1 ? 'מה השלם? מה חסר?' : 'בואו נראה יחד.'}</div>`;
      if (tries === 1) hint(); else if (tries === 2) { miss++; if (miss >= 2 && level > 1) { level--; miss = 0; setTop(); } showMe(); }
    }
    function hint() {
      const H = M.querySelector('#hint'); hintStep++;
      const tb = E.table(q);
      if (hintStep === 1) H.innerHTML = `<div class="hint">השלם: <b class="r-whole">${esc(q.labelWhole)}</b> = 100%</div>`;
      else H.innerHTML = q.level < 4 ? `<table class="t"><tr><th class="h-whole">${esc(topic.labels.whole)}</th><th class="h-part">${esc(topic.labels.part)}</th><th class="h-pct">${esc(topic.labels.pct)}</th></tr><tr><td class="r-whole">${tb.whole ?? '?'}</td><td class="r-part">${tb.part ?? '?'}</td><td class="r-pct">${tb.pct ?? '?'}</td></tr></table><div class="hint">${esc((q.steps.find(x => x.k === 'rule') || {}).did || '')}</div>` : `<div class="hint">${esc((q.steps.find(x => x.k === 'whole') || q.steps.find(x => x.k === 'eq') || { why: '' }).why)}</div>`;
    }
    // "הראה לי": הלוח המונפש של אותה שאלה בדיוק, באותם מספרים
    function showMe() {
      const ov = document.createElement('div'); ov.className = 'ov';
      ov.innerHTML = `<canvas></canvas><button class="go" id="cl">הבנתי, חוזרים לשאלה</button>`;
      el.appendChild(ov);
      const P = S.Player(ov.querySelector('canvas'), { theme: styleKey === 'chalk' ? 'chalk' : 'white', orient: 'portrait', topic, problems: [q], logo, intro: false, outro: false });
      ov.querySelector('#cl').onclick = () => { P.stop(); ov.remove(); };
    }
    function spotTheTrap() {
      M.innerHTML = `<div class="card"><div class="tag">איפה הטעות?</div><p class="q">${marks(q.text)}</p>
        <div class="wrong">תלמיד ענה: <b>${S.money(q.trap.wrong)}${q.type === 'pct' ? '' : (q.unit === '₪' ? ' ₪' : '')}</b></div>
        <div class="two"><button class="go" id="y">התשובה נכונה</button><button class="go alt" id="n">יש טעות</button></div><div id="fb"></div></div>`;
      const fin = ok => {
        if (ok) { score++; streak++; } else streak = 0;
        n++; setTop();
        M.querySelector('#fb').innerHTML = `<div class="${ok ? 'good' : 'bad'}">${ok ? '✓ צדקת, יש כאן טעות.' : 'יש כאן טעות.'} ${esc(q.trap.text)}</div><div class="soft">התשובה הנכונה: ${esc(q.answerText)}</div><button class="go" id="nx">לשאלה הבאה</button>`;
        M.querySelector('#nx').onclick = next; M.querySelectorAll('.two button').forEach(b => (b.disabled = true));
      };
      M.querySelector('#y').onclick = () => fin(false); M.querySelector('#n').onclick = () => fin(true);
    }
    function end() {
      setTop();
      const weak = Object.entries(stats).filter(([, v]) => v.bad > v.ok).map(([k]) => SKILL[k]);
      const strong = Object.entries(stats).filter(([, v]) => v.ok > 0 && v.bad === 0).map(([k]) => SKILL[k]);
      M.innerHTML = `<div class="card c"><div class="big">${score} / ${TOTAL}</div>${TEST ? '<p>סיימתם את הבוחן!</p>' : `<p>הגעת לרמה <b>${esc(topic.levels[level].name)}</b></p>`}
        ${strong.length ? `<p class="good">חזק אצלך: ${esc(strong.join(', '))}</p>` : ''}
        ${weak.length ? `<p class="bad">כדאי לחזק: ${esc(weak.join(', '))}</p>` : '<p class="good">אין מיומנות שצריך לחזק 👏</p>'}
        <button class="go" id="again">עוד סבב</button></div>`;
      M.querySelector('#again').onclick = () => { n = 0; score = 0; streak = 0; for (const k in stats) delete stats[k]; next(); };
    }
    start();
  }

  function css(th) {
    const c = th.c, dark = th.dark;
    return `
.app{max-width:560px;margin:0 auto;min-height:100vh;min-height:100dvh;display:flex;flex-direction:column;background:${th.bg};color:${c.ink};font-family:Assistant,Arial,sans-serif;padding:10px 14px 20px}
.top{display:flex;align-items:center;gap:10px}.top img{height:38px;background:#fff;border-radius:10px;padding:3px}.tt{font-size:22px;font-weight:800;flex:1}
.lvl{font-weight:800;color:${c.key};font-size:16px;white-space:nowrap}
.prog{height:8px;border-radius:8px;background:${dark ? 'rgba(255,255,255,.12)' : '#E3E8EE'};margin:10px 0 14px;overflow:hidden}.prog i{display:block;height:100%;width:0;background:${c.key};transition:width .4s}
main{flex:1}
.card{background:${dark ? 'rgba(0,0,0,.22)' : '#fff'};border:2px solid ${dark ? 'rgba(255,255,255,.12)' : '#E3E8EE'};border-radius:22px;padding:18px}
.card.c{text-align:center}.big{font-size:40px;font-weight:800;margin:8px 0}
.q{font-size:23px;line-height:1.55;margin:0 0 12px}
.r-whole{color:${c.whole}}.r-part{color:${c.part}}.r-pct{color:${c.pct}}b.r-whole,b.r-part,b.r-pct{text-decoration:underline;text-underline-offset:4px}
.row{display:flex;gap:8px;align-items:center;margin:8px 0}.row input{flex:1;font-size:30px;font-weight:800;padding:12px;border-radius:16px;border:3px solid ${c.key};text-align:center;direction:ltr;background:${dark ? '#0006' : '#fff'};color:${c.ink};min-width:0;font-family:inherit}
.u{font-size:28px;font-weight:800}
button{font-family:inherit;cursor:pointer}
.go{width:100%;font-size:24px;font-weight:800;border:0;border-radius:18px;padding:16px;background:${c.key};color:${dark ? '#111' : '#fff'};margin-top:8px;min-height:60px}
.go:disabled{opacity:.45}.go.alt{background:${c.whole};color:#fff}
.sub{display:flex;gap:8px;margin-top:8px}.ghost{flex:1;font-size:19px;font-weight:800;border:2px solid ${dark ? 'rgba(255,255,255,.25)' : '#C9D3DC'};background:transparent;color:${c.ink};border-radius:14px;padding:10px;min-height:50px}
.good{color:${c.pct};font-weight:800;font-size:20px;margin:10px 0}.bad{color:${c.trap};font-weight:800;font-size:19px;margin:10px 0;line-height:1.5}
.up{background:${c.key};color:#111;border-radius:12px;padding:8px;font-weight:800;text-align:center}
.soft{color:${c.soft};font-size:17px;font-weight:400}
.hint{font-size:19px;font-weight:800;color:${c.key};margin:6px 0}
table.t{width:100%;border-collapse:separate;border-spacing:6px 4px;font-weight:800;margin:4px 0}table.t th{color:#fff;border-radius:10px;padding:6px;font-size:17px}
table.t td{text-align:center;font-size:24px;border:2px solid ${dark ? 'rgba(255,255,255,.2)' : '#C9D3DC'};border-radius:10px;padding:6px;direction:ltr}
.h-whole{background:${c.whole}}.h-part{background:${c.part}}.h-pct{background:${c.pct}}
.tag{display:inline-block;background:${c.trap};color:#fff;font-weight:800;border-radius:12px;padding:4px 12px;margin-bottom:8px}
.wrong{font-size:22px;margin:8px 0;color:${c.trap}}.two{display:flex;gap:10px}.ghost.on{border-color:${c.key};color:${c.key}}
.ov{position:fixed;inset:0;background:#0E1318;z-index:20;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:8px;gap:8px}
.ov canvas{max-width:100%;max-height:calc(100dvh - 100px);max-height:calc(100vh - 100px)}.ov .go{max-width:520px}
.ft{text-align:center;color:${c.soft};font-size:13px;margin-top:14px}`;
  }

  // ---------- אפליקציה לנושא כללי: שאלה עם תמונה, סעיף אחרי סעיף על אותו מסך ----------
  function AppG(el, topic, seed, styleKey, logo) {
    const E = S.ENGINES[topic.kind], th = S.theme(styleKey || 'white');
    const TEST = !!S.APP_TEST, TOTAL = TEST ? 8 : 10, HEB = 'אבגד', PLAN = [1, 1, 2, 2, 3, 3, 3, 4];
    let level = 1, streak = 0, miss = 0, n = 0, score = 0, s = seed, q = null, pi = 0, tries = 0, qBad = 0, missedQ = false;
    const stats = {};
    el.innerHTML = `<style>${css(th)}${cssG(th)}</style><div class="app"><div class="top"><img src="logo.png" alt=""><div class="tt">${esc(topic.name)} · ${esc(topic.grade)}</div><div class="lvl" id="lvl"></div></div><div class="prog"><i id="pg"></i></div><main id="m"></main><div class="ft">ערכה: רוני מודן · שחקים</div></div>`;
    const M = el.querySelector('#m');
    const setTop = () => { el.querySelector('#lvl').textContent = topic.levels[level].name; el.querySelector('#pg').style.width = (100 * n / TOTAL) + '%'; };
    const img = v => (v ? `<img class="vis" alt="" src="${S.visImg(v, styleKey, 520, Math.round(520 * S.visAspect(v)))}">` : '');
    const num = v => parseFloat(String(v).replace(/\s/g, '').replace(/[−–]/g, '-').replace(/,(?=\d{3}\b)/g, '').replace(',', '.').replace(/[^\d.\-]/g, ''));
    const close = (a, b, tol) => Math.abs(a - b) < (tol || 0.011);
    const unitOf = a => (a.suffix ? a.suffix + ' ' : '') + (a.unit || '');

    function start() {
      setTop();
      M.innerHTML = `<div class="card c"><div class="big ideaG">${marks(topic.idea)}</div><p class="soft">${TEST ? '📝 בחנו את עצמכם: 8 שאלות, בלי רמזים. בסוף רואים מה חזק אצלכם ומה כדאי לחזק.' : esc(topic.ideaSay)}</p><button class="go" id="go">${TEST ? 'מתחילים את הבוחן' : 'מתחילים'}</button></div>`;
      M.querySelector('#go').onclick = next;
    }
    function next() {
      if (n >= TOTAL) return end();
      s = (s * 48271) % 2147483647; pi = 0; tries = 0; qBad = 0; missedQ = false; if (TEST) { level = PLAN[n] || 3; setTop(); }
      q = E.gen(topic, level, s);
      if (level >= 2 && n % 4 === 3) { const sp = spotPart(q); if (sp) return spotTheTrap(sp); }
      render();
    }
    function render() {
      const done = q.parts.slice(0, pi).map((p, i) => `<div class="done">✓ ${q.parts.length > 1 ? HEB[i] + '. ' : ''}${marks(p.ask)} <b>${esc(p.answerText)}</b></div>`).join('');
      const p = q.parts[pi], a = p.answer;
      let inp = '';
      if (a.kind === 'num') inp = `<div class="row"><input id="a0" inputmode="decimal" autocomplete="off" placeholder="התשובה" aria-label="התשובה">${unitOf(a) ? `<span class="u">${esc(unitOf(a))}</span>` : ''}</div><button class="go" id="ok">בודקים</button>`;
      else if (a.kind === 'nums') inp = `<div class="nums">${a.fields.map((f, i) => `<label><span>${esc(f.label)}</span><input id="a${i}" inputmode="decimal" autocomplete="off" aria-label="${esc(f.label)}"></label>`).join('')}</div><button class="go" id="ok">בודקים</button>`;
      else inp = `<div class="opts">${a.options.map((o, i) => `<button class="opt" data-i="${i}">${marks(o)}</button>`).join('')}</div>`;
      M.innerHTML = `<div class="card"><p class="q">${marks(q.text)}</p>${img(q.visual)}${done}
        <div class="ask">${q.parts.length > 1 ? `<span class="pn">${HEB[pi]}</span>` : ''}${marks(p.ask)}</div>
        <div id="hint"></div>${inp}
        ${TEST ? '' : '<div class="sub"><button class="ghost" id="h">רמז</button><button class="ghost" id="show">הראה לי</button></div>'}
        <div id="fb"></div></div>`;
      if (a.kind === 'choice') M.querySelectorAll('.opt').forEach(b => (b.onclick = () => check(+b.dataset.i, b)));
      else {
        M.querySelector('#ok').onclick = () => check();
        M.querySelectorAll('input').forEach((x, i, all) => (x.onkeydown = e => { if (e.key === 'Enter') { if (i < all.length - 1) all[i + 1].focus(); else check(); } }));
        const f = M.querySelector('#a0'); if (f && pi > 0) f.focus({ preventScroll: true });
      }
      if (!TEST) { M.querySelector('#h').onclick = hint; M.querySelector('#show').onclick = showMe; }
    }
    function check(choice, btn) {
      const p = q.parts[pi], a = p.answer, fb = M.querySelector('#fb');
      let ok, trapHit = false;
      if (a.kind === 'num') {
        const v = num(M.querySelector('#a0').value); if (isNaN(v)) return;
        ok = close(v, a.value, a.tol); trapHit = !ok && p.trap && typeof p.trap.wrong === 'number' && close(v, p.trap.wrong, a.tol);
      } else if (a.kind === 'nums') {
        const vs = a.fields.map((f, i) => num(M.querySelector('#a' + i).value)); if (vs.some(isNaN)) { fb.innerHTML = '<div class="bad">ממלאים את כל התיבות.</div>'; return; }
        ok = vs.every((v, i) => close(v, a.fields[i].value));
        if (!ok && p.trap && typeof p.trap.wrong === 'number') trapHit = p.trap.field !== undefined ? close(vs[p.trap.field], p.trap.wrong) : vs.some(v => close(v, p.trap.wrong));
      } else {
        ok = choice === a.correct; trapHit = !ok && p.trap && p.trap.wrong === choice;
        M.querySelectorAll('.opt').forEach(b => b.classList.toggle('on', b === btn));
      }
      const st = stats[q.skill] = stats[q.skill] || { ok: 0, bad: 0 };
      if (ok) {
        pi++;
        if (pi < q.parts.length) { tries = 0; render(); M.querySelector('#fb').innerHTML = `<div class="good">✓ נכון!</div>`; return; }
        if (qBad === 0) { score++; streak++; miss = 0; st.ok++; } else st.bad++;
        n++;
        const up = streak >= 3 && level < 4; if (up) { level++; streak = 0; }
        setTop();
        const sb = M.querySelector('.sub'); if (sb) sb.remove();
        fb.innerHTML = `${up ? `<div class="up">עלית לרמה ${esc(topic.levels[level].name)} 🎉</div>` : ''}<div class="good">✓ נכון! ${esc(p.answerText)}${q.check ? `<div class="soft">${esc(q.check)}</div>` : ''}</div><button class="go" id="nx">לשאלה הבאה</button>`;
        M.querySelectorAll('#ok,.opt').forEach(b => (b.disabled = true));
        fb.querySelector('#nx').onclick = next; fb.querySelector('#nx').focus({ preventScroll: true });
        return;
      }
      tries++; qBad++; streak = 0; if (TEST) tries = 2;
      fb.innerHTML = TEST ? `<div class="bad">✗ לא נכון.</div>` : trapHit ? `<div class="bad">⚠ נפלת במוקש: ${esc(p.trap.text)}</div>` : `<div class="bad">עוד לא. ${tries === 1 ? esc(p.hint) : 'בואו נראה יחד.'}</div>`;
      if (tries === 2) {
        if (!missedQ) { missedQ = true; miss++; if (miss >= 2 && level > 1) { level--; miss = 0; setTop(); } }
        fb.insertAdjacentHTML('beforeend', `<div class="soft">התשובה: <b>${esc(p.answerText)}</b></div><button class="go alt" id="cont">הבנתי, ממשיכים</button>`);
        fb.querySelector('#cont').onclick = () => { pi++; tries = 0; if (pi < q.parts.length) render(); else { n++; st.bad++; setTop(); next(); } };
        if (TEST) { M.querySelectorAll('#ok,.opt').forEach(b => (b.disabled = true)); fb.querySelector('#cont').textContent = 'ממשיכים'; } else showMe();
      }
    }
    function hint() {
      const p = q.parts[pi], H = M.querySelector('#hint');
      const st = p.steps[0];
      H.innerHTML = H.innerHTML ? `<div class="hint">${esc(st.did)}</div><div class="soft">${esc(st.why || '')}</div>` : `<div class="hint">${esc(p.hint)}</div>`;
    }
    function showMe() {
      const ov = document.createElement('div'); ov.className = 'ov';
      ov.innerHTML = `<canvas></canvas><button class="go" id="cl">הבנתי, חוזרים לשאלה</button>`;
      el.appendChild(ov);
      const P = S.Player(ov.querySelector('canvas'), { theme: styleKey === 'chalk' ? 'chalk' : 'white', orient: 'portrait', topic, problems: [q], logo, intro: false, outro: false });
      // מתחילים מהסעיף שהתלמיד נמצא בו (הקריאה של השאלה רק בסעיף הראשון)
      const sg = P.board().segs.find(x => x.kind === 'prob'), e = sg && sg.evs.find(x => x.st.k === 'ask' && x.pi === pi);
      if (e && pi > 0) P.seek(sg.t0 + e.t0);
      ov.querySelector('#cl').onclick = () => { P.stop(); ov.remove(); };
    }
    // "איפה הטעות?": סעיף שיש לו מוקש עם תשובה שגויה ברורה
    function spotPart(q) {
      const i = q.parts.findIndex(p => p.trap && p.trap.wrong !== null && p.trap.wrong !== undefined && p.answer.kind !== 'nums');
      return i < 0 ? null : i;
    }
    function spotTheTrap(i) {
      const p = q.parts[i], a = p.answer;
      const wrong = a.kind === 'choice' ? a.options[p.trap.wrong] : S.fmtNum(p.trap.wrong) + (unitOf(a) ? ' ' + unitOf(a) : '');
      M.innerHTML = `<div class="card"><div class="tag">איפה הטעות?</div><p class="q">${marks(q.text)}</p>${img(q.visual)}
        <div class="ask">${marks(p.ask)}</div><div class="wrong">תלמיד ענה: <b>${marks(wrong)}</b></div>
        <div class="two"><button class="go" id="y">התשובה נכונה</button><button class="go alt" id="nn">יש טעות</button></div><div id="fb"></div></div>`;
      const fin = ok => {
        const st = stats[q.skill] = stats[q.skill] || { ok: 0, bad: 0 };
        if (ok) { score++; streak++; st.ok++; } else { streak = 0; st.bad++; }
        n++; setTop();
        M.querySelector('#fb').innerHTML = `<div class="${ok ? 'good' : 'bad'}">${ok ? '✓ צדקת, יש כאן טעות.' : 'יש כאן טעות.'} ${esc(p.trap.text)}</div><div class="soft">התשובה הנכונה: ${esc(p.answerText)}</div><button class="go" id="nx">לשאלה הבאה</button>`;
        M.querySelector('#nx').onclick = next; M.querySelectorAll('.two button').forEach(b => (b.disabled = true));
      };
      M.querySelector('#y').onclick = () => fin(false); M.querySelector('#nn').onclick = () => fin(true);
    }
    function end() {
      setTop();
      const weak = Object.entries(stats).filter(([, v]) => v.bad > v.ok).map(([k]) => k);
      const strong = Object.entries(stats).filter(([, v]) => v.ok > 0 && v.bad === 0).map(([k]) => k);
      M.innerHTML = `<div class="card c"><div class="big">${score} / ${TOTAL}</div>${TEST ? '<p>סיימתם את הבוחן!</p>' : `<p>הגעת לרמה <b>${esc(topic.levels[level].name)}</b></p>`}
        ${strong.length ? `<p class="good">חזק אצלך: ${esc(strong.join(', '))}</p>` : ''}
        ${weak.length ? `<p class="bad">כדאי לחזק: ${esc(weak.join(', '))}</p>` : '<p class="good">אין מיומנות שצריך לחזק 👏</p>'}
        <button class="go" id="again">עוד סבב</button></div>`;
      M.querySelector('#again').onclick = () => { n = 0; score = 0; streak = 0; for (const k in stats) delete stats[k]; next(); };
    }
    start();
  }
  function cssG(th) {
    const c = th.c, dark = th.dark;
    return `
.r-key{color:${c.key}}.r-trap{color:${c.trap}}b.r-key{text-decoration:underline;text-underline-offset:4px}
.ideaG{font-size:34px;line-height:1.35}
img.vis{display:block;width:100%;height:auto;margin:4px 0 10px;border-radius:14px}
.done{font-size:17px;color:${c.soft};margin:4px 0;line-height:1.45}.done b{color:${c.pct}}
.ask{font-size:21px;font-weight:800;color:${c.ink};margin:12px 0 6px;line-height:1.45;border-inline-start:5px solid ${c.key};padding-inline-start:10px}
.pn{display:inline-block;background:${c.key};color:#111;border-radius:8px;padding:0 9px;margin-inline-end:8px}
.opts{display:flex;flex-direction:column;gap:8px;margin:8px 0}.opt{font-size:19px;font-weight:800;text-align:right;border:2px solid ${dark ? 'rgba(255,255,255,.25)' : '#C9D3DC'};background:${dark ? 'rgba(0,0,0,.2)' : '#fff'};color:${c.ink};border-radius:14px;padding:12px 14px;min-height:54px;line-height:1.4}
.opt.on{border-color:${c.key};outline:2px solid ${c.key}}.opt:disabled{opacity:.6}
.nums{display:flex;gap:10px;direction:ltr;margin:8px 0}.nums label{flex:1;display:flex;align-items:center;gap:6px;font-size:24px;font-weight:800}.nums input{flex:1;min-width:0;font-size:28px;font-weight:800;padding:10px;border-radius:14px;border:3px solid ${c.key};text-align:center;background:${dark ? '#0006' : '#fff'};color:${c.ink};font-family:inherit}`;
  }

  S.App = App;
})(typeof window !== 'undefined' ? window : globalThis);
