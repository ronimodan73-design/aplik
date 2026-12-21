/* RONI AI STUDIO · מנוע הלוח — ערכה: רוני מודן · שחקים
   מנוע אחד לשני תוצרים: "מורה על הלוח" (מתנגן לבד בדף) וסרטון לוח גיר שקט (אותו ציור, מוקלט ל־MP4).
   כל פריים הוא פונקציה טהורה של הזמן t: אותו זמן = אותה תמונה. בלי AI ובלי רשת. */
(function (root) {
  'use strict';
  const S = root.STUDIO;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = k => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);

  // ---------- טקסט מסומן: ⟦role|value⟧ → חלקים צבעוניים ----------
  // יחידות: מילה עברית (RTL, חלקים מימין לשמאל) או רצף מתמטי (LTR), כמו "760 : 20 = 38"
  const MATHW = /^[\da-zA-Zπ².,:=·+\-−×%()√]+[.,?!]?$/;
  const HEB = /[\u0590-\u05FF]/;
  function parse(text) {
    const units = [];
    const hebMarks = /⟦\w+\|[^⟧]*[\u0590-\u05FF][^⟧]*⟧/.test(text);   // נוסחה במילים: כל אסימון לבד, מימין לשמאל
    text.split(/\s+/).filter(Boolean).forEach(w => {
      const parts = []; let rest = w; const re = /⟦(\w+)\|([^⟧]*)⟧(%?)/;
      while (rest.length) {
        const m = rest.match(re);
        if (!m) { parts.push({ s: rest }); break; }
        if (m.index > 0) parts.push({ s: rest.slice(0, m.index) });
        parts.push({ s: m[2] + m[3], role: m[1], ltr: !HEB.test(m[2]) });
        rest = rest.slice(m.index + m[0].length);
      }
      const isMath = parts.every(p => (p.role && p.ltr) || (!p.role && MATHW.test(p.s)));
      // נקודה או פסיק בסוף תרגיל: נכתבים משמאל לתרגיל (סוף המשפט העברי)
      let tail = '';
      if (isMath) { const lp = parts[parts.length - 1]; const m = !lp.role && lp.s.match(/^(.*\d%?)([.,?!])$/); if (m) { lp.s = m[1]; tail = m[2]; } 
        // מספר מסומן שאחריו נקודה או פסיק ("הוא ⟦pct|5⟧."): גם כאן הסימן עובר לסוף המשפט העברי
        else if (parts.length > 1 && !lp.role && /^[.,?!]$/.test(lp.s) && parts[parts.length - 2].role) { tail = lp.s; parts.pop(); } }
      // רצף מתמטי משמאל לימין: אופרטור בודד מצטרף רק אם יש מתמטיקה משני צדדיו ("y = 2x"), לא בין מילה עברית לתרגיל
      const opOnly = isMath && parts.every(p => !p.role && /^[=:·+\-−×]+$/.test(p.s));
      const last = units[units.length - 1], prev = units[units.length - 2];
      const sp = { s: ' ', sp: true };
      if (isMath && !opOnly && !hebMarks && last && last.opOnly && prev && prev.math && !prev.opOnly && !prev.tail) { units.pop(); prev.parts.push(sp, ...last.parts, sp, ...parts); prev.tail = tail; }
      else units.push({ parts, math: isMath, tail, opOnly });
    });
    return units;
  }

  function Board(canvas, opt) {
    const th = S.theme(opt.theme || 'white');
    const ctx = canvas.getContext('2d');
    const portrait = opt.orient !== 'landscape';
    const W = portrait ? 1080 : 1920, H = portrait ? 1920 : 1080;
    canvas.width = W; canvas.height = H;
    const C = th.c;
    const pace = (opt.speed || 1) * th.pace;
    const FH = (px, w) => `${w || (th.hand ? 600 : 800)} ${px}px ${th.fontHe}`;
    const FM = px => `${th.hand ? 700 : 800} ${px}px ${th.fontMath}`;
    const roleColor = r => ({ whole: C.whole, part: C.part, pct: C.pct, key: C.key, x: C.key, trap: C.trap, op: C.ink }[r] || C.ink);
    const topic = opt.topic, probs = opt.problems;
    const logo = opt.logo || null;

    // ---------- פריסה ----------
    const L = portrait ? {
      pad: 60, qy: 236, qh: 272, bx: 60, bw: 960, tx: 90, tw: 900, ty: 452, chipCx: 540, chipW: 960, chipY: 706,
      remCx: 540, remY: 788, eqCx: 520, eqY0: 874, cx: 60, cy: 1420, cw: 960, ch: 400, foot: 1880
    } : {
      pad: 50, qy: 196, qh: 212, bx: 50, bw: 1180, tx: 1290, tw: 580, ty: 140, chipCx: 1580, chipW: 580, chipY: 384,
      remCx: 1580, remY: 466, eqCx: 640, eqY0: 470, cx: 1290, cy: 520, cw: 580, ch: 470, foot: 1056
    };

    // ---------- רקע (מרקם מצויר פעם אחת, עם זרע) ----------
    const bgCanvas = document.createElement('canvas'); bgCanvas.width = W; bgCanvas.height = H;
    (function paintBg() {
      const g = bgCanvas.getContext('2d'); const r = S.rng(7 + W);
      g.fillStyle = th.bg; g.fillRect(0, 0, W, H);
      if (th.texture === 'chalk') {
        const grd = g.createRadialGradient(W * 0.5, H * 0.45, 50, W * 0.5, H * 0.5, Math.max(W, H) * 0.75);
        grd.addColorStop(0, 'rgba(255,255,255,0.05)'); grd.addColorStop(1, 'rgba(0,0,0,0.25)');
        g.fillStyle = grd; g.fillRect(0, 0, W, H);
        for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(255,255,255,${0.015 + r() * 0.035})`; g.fillRect(r() * W, r() * H, 1 + r() * 2.2, 1 + r() * 2.2); }
        for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,255,255,0.008)'; g.beginPath(); g.ellipse(r() * W, r() * H, 120 + r() * 260, 30 + r() * 60, r() * 3, 0, 7); g.fill(); }
      } else if (th.texture === 'grid') {
        g.strokeStyle = th.line; g.lineWidth = 1; g.globalAlpha = 0.55;
        for (let x = 0; x < W; x += 36) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
        for (let y = 0; y < H; y += 36) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
        g.globalAlpha = 1; g.strokeStyle = '#E58C8C'; g.lineWidth = 2; g.beginPath(); g.moveTo(W - 46, 0); g.lineTo(W - 46, H); g.stroke();
      } else if (th.texture === 'stars') {
        for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,255,${0.08 + r() * 0.25})`; g.beginPath(); g.arc(r() * W, r() * H, 0.6 + r() * 1.6, 0, 7); g.fill(); }
      } else if (th.texture === 'waves') {
        g.strokeStyle = th.line; g.lineWidth = 2; g.globalAlpha = 0.5;
        for (let y = 80; y < H; y += 160) { g.beginPath(); for (let x = 0; x <= W; x += 20) g.lineTo(x, y + Math.sin(x / 90 + y) * 10); g.stroke(); }
        g.globalAlpha = 1;
      }
    })();

    // ---------- כלי ציור ----------
    function rr(x, y, w, h, rad, fill, stroke, lw) {
      ctx.beginPath(); ctx.roundRect(x, y, w, h, rad);
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 3; ctx.stroke(); }
    }
    // כתיבה מתגלה (כמו כתב יד): RTL נחשף מימין לשמאל
    function reveal(x, y, w, h, k, rtl, fn) {
      if (k <= 0) return; k = ease(clamp(k));
      ctx.save(); ctx.beginPath();
      if (rtl) ctx.rect(x + w * (1 - k) - 4, y - 4, w * k + 8, h + 8); else ctx.rect(x - 4, y - 4, w * k + 8, h + 8);
      ctx.clip(); fn(); ctx.restore();
    }
    // פסקה עברית עם מספרים צבעוניים, גלישה לשורות. מחזיר גובה
    function para(text, x, y, w, size, k, color, opts = {}) {
      const words = parse(text); const sp = size * 0.32; const lh = size * 1.38;
      const meas = (parts, tail) => parts.reduce((a, p) => { ctx.font = p.role ? FM(size * 1.04) : FH(size, opts.weight); return a + ctx.measureText(p.s).width; }, 0) + (tail ? (ctx.font = FH(size, opts.weight), ctx.measureText(tail).width) : 0);
      const lines = []; let cur = [], cw = 0;
      words.forEach(u => { const ww = meas(u.parts, u.tail); if (cur.length && cw + sp + ww > w) { lines.push({ words: cur, w: cw }); cur = []; cw = 0; } cur.push({ u, w: ww }); cw += (cur.length > 1 ? sp : 0) + ww; });
      if (cur.length) lines.push({ words: cur, w: cw });
      const total = lines.reduce((a, l) => a + l.w, 0) || 1; let done = 0;
      const drawPart = (p, xr, ly) => {   // xr = קצה ימני של החלק
        ctx.font = p.role ? FM(size * 1.04) : FH(size, opts.weight);
        const pw = ctx.measureText(p.s).width;
        if (p.sp) return pw;
        ctx.fillStyle = p.role ? roleColor(p.role) : (color || C.ink);
        const ltr = p.ltr || MATHW.test(p.s);
        ctx.direction = ltr ? 'ltr' : 'rtl'; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
        ctx.fillText(p.s, xr, ly);
        if (p.role) ctx.fillRect(xr - pw, ly + size * 0.14, pw, Math.max(3, size * 0.07));
        return pw;
      };
      lines.forEach((ln, i) => {
        const ly = y + i * lh; const kk = clamp((k * total - done) / ln.w); done += ln.w;
        const right = opts.center ? x + w / 2 + ln.w / 2 : x + w;
        reveal(right - ln.w, ly - size, ln.w, lh, kk, !(ln.words.length === 1 && ln.words[0].u.math), () => {
          let xx = right;
          ln.words.forEach(({ u, w: uw }) => {
            if (u.math) {
              ctx.font = FH(size, opts.weight); const tw = u.tail ? ctx.measureText(u.tail).width : 0;
              let xl = xx - uw + tw; u.parts.forEach(p => { ctx.font = p.role ? FM(size * 1.04) : FH(size, opts.weight); const pw = ctx.measureText(p.s).width; drawPart(p, xl + pw, ly); xl += pw; });
              if (u.tail) drawPart({ s: u.tail }, xx - uw + tw, ly);
              xx -= uw;
            }
            else u.parts.forEach(p => { xx -= drawPart(p, xx, ly); });
            xx -= sp;
          });
        });
      });
      return lines.length * lh;
    }
    // שורת מתמטיקה LTR מאסימונים, כולל שבר עם קו צמצום אדום
    function measTok(tk, size) {
      if (tk.fr) {
        const fs = size * 0.86;
        const wn = tk.fr[0].reduce((a, t) => a + measTok(t, fs).w, 0) + (tk.fr[0].length - 1) * 10;
        const wd = tk.fr[1].reduce((a, t) => a + measTok(t, fs).w, 0) + (tk.fr[1].length - 1) * 10;
        return { w: Math.max(wn, wd) + 30, fr: true };
      }
      ctx.font = tk.t === 'x' ? `italic 800 ${size * 1.05}px "Assistant", serif` : FM(size); return { w: ctx.measureText(tk.t).width };
    }
    function drawTok(tk, x, y, size, cutK) {
      if (tk.fr) {
        const fs = size * 0.86, w = measTok(tk, size).w, bar = y - size * 0.32;
        const row = (list, yy) => {
          const tw = list.reduce((a, t) => a + measTok(t, fs).w, 0) + (list.length - 1) * 10; let xx = x + (w - tw) / 2;
          list.forEach(t => { drawTok(t, xx, yy, fs, cutK); const tw2 = measTok(t, fs).w; if (t.cut && cutK > 0) strike(xx, yy, tw2, fs, cutK); xx += tw2 + 10; });
        };
        row(tk.fr[0], bar - 14); row(tk.fr[1], bar + fs * 0.92);
        ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x + 6, bar); ctx.lineTo(x + w - 6, bar); ctx.stroke();
        return;
      }
      ctx.font = tk.t === 'x' ? `italic 800 ${size * 1.05}px "Assistant", serif` : FM(size); ctx.direction = 'ltr'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = roleColor(tk.r); ctx.fillText(tk.t, x, y);
    }
    function strike(x, y, w, size, k) {   // קו צמצום אדום באלכסון
      ctx.save(); ctx.strokeStyle = C.trap; ctx.lineWidth = Math.max(4, size * 0.08); ctx.lineCap = 'round';
      const x1 = x - 4, y1 = y + size * 0.12, x2 = x + w + 4, y2 = y - size * 0.82;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 + (x2 - x1) * clamp(k), y1 + (y2 - y1) * clamp(k)); ctx.stroke(); ctx.restore();
    }
    function mathRow(row, cx, y, size, t0, t, per) {
      const gap = size * 0.28;
      const ws = row.cells.map(c => measTok(c, size).w);
      const total = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1);
      let x = cx - total / 2;
      const hasFr = row.cells.some(c => c.fr);
      row.cells.forEach((tk, i) => {
        const ts = t0 + i * per;
        if (t >= ts) {
          const k = clamp((t - ts) / (per * 0.85));
          reveal(x, y - size * (hasFr ? 2.1 : 1.1), ws[i], size * (hasFr ? 3.3 : 1.5), k, false, () => {
            if (row.res === i) { rr(x - 12, y - size * 0.95, ws[i] + 24, size * 1.25, 14, th.dark ? 'rgba(255,217,90,0.16)' : 'rgba(176,119,0,0.12)', C.key, 3); }
            drawTok(tk, x, y, size, clamp((t - ts - per * 2) / 0.6));
          });
        }
        x += ws[i] + gap;
      });
      // הצהרת כוונות: קו אנכי ואחריו הפעולה באדום, מימין לשורה
      if (row.intent) {
        const ti = t0 + row.cells.length * per + 0.2;
        if (t >= ti) {
          const k = clamp((t - ti) / 0.7), lx = cx + total / 2 + size * 0.6;
          ctx.save(); ctx.strokeStyle = C.trap; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(lx, y - size * 1.05); ctx.lineTo(lx, y - size * 1.05 + size * 1.4 * clamp(k * 2)); ctx.stroke(); ctx.restore();
          ctx.font = FM(size * 0.9); const iw = ctx.measureText(row.intent).width;
          reveal(lx + 16, y - size, iw, size * 1.3, (k - 0.3) / 0.7, false, () => { ctx.fillStyle = C.trap; ctx.direction = 'ltr'; ctx.textAlign = 'left'; ctx.fillText(row.intent, lx + 16, y); });
        }
      }
      return total;
    }

    // ---------- ציר זמן ----------
    const DUR = { cmp: 4, q: 4.2, whole: 3.6, remain: 3.4, table: 4.6, rule: 3.2, conv: 3.2, ans: 2.8, check: 3.6, trap: 5.5 };
    const readT = s => clamp(String(s || '').length * 0.055, 1.6, 5);
    const segs = []; let T0 = 0;
    const push = (kind, d, data) => { segs.push(Object.assign({ kind, t0: T0, d }, data)); T0 += d; };
    if (opt.intro !== false) push('intro', opt.short ? 4.5 : 7, {});
    probs.forEach((q, pi) => {
      if (q.parts) { const evs = genericEvs(q); push('prob', evs.end + 1.2, { q, pi, evs: evs.list }); return; }
      const evs = []; let t = 0;
      q.steps.forEach((st, si) => {
        let d = DUR[st.k] || 3;
        if (st.k === 'eq') { d = st.rows.reduce((a, r) => a + r.cells.length * 0.42 + (r.cells.some(c => c.fr) ? 2.6 : 0.6) + (r.intent ? 1.2 : 0), 0.6); }
        d = d + readT(st.why) * 0.35;
        evs.push({ st, si, t0: t, d: d / pace }); t += d / pace;
      });
      push('prob', t + 1.2, { q, pi, evs });
    });
    if (opt.outro !== false) push('outro', opt.short ? 4 : 7, {});
    const duration = T0;
    // ציר זמן לשאלה כללית: קוראים, ולכל סעיף: שאלת הסעיף ← צעדים ← תשובה ← מוקש
    function genericEvs(q) {
      const list = []; let t = 0;
      const add = (k, d, data) => { list.push(Object.assign({ st: { k }, t0: t, d: d / pace }, data)); t += d / pace; };
      add('q', 3.4 + readT(q.text) * 0.6, {});
      q.parts.forEach((p, pi) => {
        add('ask', 2.6 + readT(p.ask) * 0.5, { p, pi });
        p.steps.forEach((st, si) => {
          let d = 2.6 + readT(st.did) * 0.4 + readT(st.why) * 0.6;
          if (st.rows) d += st.rows.reduce((a, r) => a + r.cells.length * 0.42 + (r.cells.some(c => c.fr) ? 2.6 : 0.6) + (r.intent ? 1.2 : 0), 0);
          add('step', d, { p, pi, sti: si, step: st });
        });
        add('ans', 2.6 + readT(p.answerText) * 0.4, { p, pi });
        if (p.trap && p.trap.text) add('trap', 3.2 + readT(p.trap.text) * 0.7, { p, pi });
      });
      if (q.check) add('check', 2.6 + readT(q.check) * 0.6, {});
      return { list, end: t };
    }

    // ---------- ציור פריים ----------
    function frame(t) {
      ctx.save(); ctx.drawImage(bgCanvas, 0, 0);
      const seg = segs.find(s => t >= s.t0 && t < s.t0 + s.d) || segs[segs.length - 1];
      const lt = t - seg.t0;
      header(seg);
      if (seg.kind === 'intro') intro(lt, seg.d);
      else if (seg.kind === 'outro') outro(lt);
      else if (seg.q.parts) probG(seg, lt);
      else prob(seg, lt);
      footer();
      // מעבר רך בין קטעים (לא בתחילת הסרטון ולא בסופו)
      const i = segs.indexOf(seg);
      const fIn = i === 0 ? 1 : clamp(lt / 0.45), fOut = i === segs.length - 1 ? 1 : clamp((seg.d - lt) / 0.45);
      const a = 1 - Math.min(fIn, fOut);
      if (a > 0.01) { ctx.globalAlpha = a; ctx.drawImage(bgCanvas, 0, 0); ctx.globalAlpha = 1; header(seg); footer(); }
      ctx.restore();
    }

    function header(seg) {
      const y = portrait ? 92 : 78;
      ctx.font = FH(portrait ? 54 : 46, 800); ctx.direction = 'rtl'; ctx.textAlign = 'right'; ctx.fillStyle = C.ink; ctx.textBaseline = 'alphabetic';
      ctx.fillText(`${topic.name} · ${topic.grade}`, W - L.pad, y);
      if (seg.kind === 'prob') {
        const lv = topic.levels[String(seg.q.level)]; let tag = lv ? lv.name : '';
        const hw = ctx.measureText(`${topic.name} · ${topic.grade}`).width;
        ctx.font = FH(portrait ? 34 : 30, 800); let tw = ctx.measureText(tag).width + 40;
        const lgh = portrait ? 86 : 70, logoR = L.pad + 24 + (logo && logo.naturalWidth ? lgh * logo.naturalWidth / logo.naturalHeight : (portrait ? 190 : 160));
        if (W - L.pad - hw - 30 - tw < logoR) { tag = tag.split(' ')[0]; tw = ctx.measureText(tag).width + 40; }
        let bx = W - L.pad - hw - 30 - tw, ty = 0;
        if (bx < logoR) { tag = lv ? lv.name : ''; tw = ctx.measureText(tag).width + 40; bx = W - L.pad - tw; ty = portrait ? 66 : 0; if (!portrait) tag = ''; }
        if (tag) rr(bx, y + ty - (portrait ? 46 : 40), tw, portrait ? 58 : 52, 29, th.dark ? 'rgba(255,217,90,0.18)' : 'rgba(176,119,0,0.12)', null);
        ctx.fillStyle = C.key; ctx.textAlign = 'center'; ctx.fillText(tag, bx + tw / 2, y + ty - 4);
      }
      if (logo && logo.complete && logo.naturalWidth) {
        const lh = portrait ? 86 : 70, lw = lh * logo.naturalWidth / logo.naturalHeight;
        rr(L.pad - 8, y - lh + 18 - 8, lw + 16, lh + 16, 18, '#FFFFFF', null);
        ctx.drawImage(logo, L.pad, y - lh + 18, lw, lh);
      }
    }
    function footer() {
      ctx.font = FH(portrait ? 28 : 24, 400); ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.fillStyle = C.soft; ctx.textBaseline = 'alphabetic';
      ctx.fillText('ערכה: רוני מודן · שחקים', W / 2, L.foot);
    }

    const GEN = !topic.labels;
    function intro(lt, d) {
      if (GEN) return introG(lt);
      const cx = W / 2; let y = portrait ? 480 : 300;
      para('הרעיון הגדול', 0, y, W, portrait ? 52 : 44, lt / 0.8, C.soft, { center: true });
      y += portrait ? 150 : 120;
      const row = { cells: [{ t: topic.labels.whole, r: 'whole' }, { t: '·' }, { t: topic.labels.pct, r: 'pct' }, { t: '=' }, { t: topic.labels.part, r: 'part' }] };
      // מילים עבריות בשורת "מתמטיקה": נכתבות RTL ולכן מסדרים ביד
      ideaRow(cx, y, portrait ? 96 : 88, lt - 0.8);
      if (!opt.short) {
        y += portrait ? 200 : 150;
        topic.method.forEach((m, i) => {
          const t0 = 2.4 + i * 1.3; if (lt < t0) return;
          const yy = y + i * (portrait ? 120 : 92);
          para(`${m.n}. ${m.t}`, L.bx, yy, L.bw, portrait ? 44 : 38, (lt - t0) / 0.9, C.ink, { center: true });
        });
      }
      void row; void d;
    }
    function ideaRow(cx, y, size, lt) {
      if (lt < 0) return;
      const items = [[topic.labels.whole, 'whole'], ['·', 'op'], [topic.labels.pct, 'pct'], ['=', 'op'], [topic.labels.part, 'part']];
      ctx.font = FH(size, 800);
      const ws = items.map(([s]) => ctx.measureText(s).width); const gap = size * 0.35;
      const total = ws.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
      let x = cx + total / 2; // RTL: מימין לשמאל
      items.forEach(([s, r], i) => {
        const k = clamp((lt - i * 0.35) / 0.5);
        reveal(x - ws[i], y - size, ws[i], size * 1.4, k, true, () => { ctx.font = FH(size, 800); ctx.fillStyle = roleColor(r); ctx.direction = 'rtl'; ctx.textAlign = 'right'; ctx.fillText(s, x, y); });
        x -= ws[i] + gap;
      });
    }
    function outro(lt) {
      if (GEN) return outroG(lt);
      let y = portrait ? 520 : 320;
      para('מה זוכרים?', 0, y, W, portrait ? 52 : 44, lt / 0.8, C.soft, { center: true });
      y += portrait ? 160 : 130;
      ideaRow(W / 2, y, portrait ? 96 : 88, lt - 0.6);
      y += portrait ? 170 : 130;
      para(topic.lesson.summary, L.bx + 40, y, L.bw - 80, portrait ? 42 : 36, (lt - 2) / 2.2, C.ink, { center: true });
    }

    // ---------- שאלה אחת: שאלה, שלם, טבלה, כלל, משוואה, תשובה, מוקש ----------
    function prob(seg, lt) {
      const q = seg.q, evs = seg.evs;
      const cur = evs.filter(e => lt >= e.t0).pop() || evs[0];
      const ev = k => evs.find(e => e.st.k === k);
      const since = k => { const e = ev(k); return e ? lt - e.t0 : -1; };
      // שאלה
      const qSize = portrait ? 50 : 42;
      rr(L.bx - 10, L.qy - qSize - 24, L.bw + 20, L.qh, 26, th.panel, th.line, 2);
      para(q.text, L.bx + 20, L.qy + 6, L.bw - 40, qSize, since('q') / 2.6, C.ink);
      // השלם = 100%
      const sw = since('whole'), sru = since('rule');
      if (sru >= 0) chip(ev('rule').st.did, sru, C.key);
      else if (sw >= 0) chip(q.type === 'twice' ? 'שני שלמים: לפני ואחרי השינוי הראשון' : `השלם: ${q.labelWhole} = 100%`, sw, C.whole);
      // כמה אחוז משלמים
      const er = ev('remain');
      if (er && lt >= er.t0) mathRow({ cells: er.st.eq }, L.remCx, L.remY, portrait ? 52 : 44, er.t0, lt, 0.32);
      // טבלה
      const stb = since('table');
      if (stb >= 0) drawTable(q, stb, since('ans') >= 0);
      // משוואות: המרה לעשרוני, משפט במילים, מספרים, חילוק כשבר עם קו צמצום
      const conv = ev('conv');
      let ey = L.eqY0;
      if (conv && lt >= conv.t0) { mathRow({ cells: conv.st.eq }, L.eqCx, ey, portrait ? 56 : 48, conv.t0, lt, 0.35); }
      if (conv) ey += portrait ? 108 : 84;
      const ec = ev('cmp');
      if (ec && lt >= ec.t0) { const e0 = ev('eq'); const yy = L.eqY0 + (portrait ? 108 : 84) * ((e0 ? e0.st.rows.length : 0) + (conv ? 1 : 0)); mathRow(ec.st.rows[0], L.eqCx, yy, portrait ? 62 : 52, ec.t0, lt, 0.42); }
      const e = ev('eq');
      if (e && lt >= e.t0) {
        let t0 = e.t0;
        e.st.rows.forEach(row => {
          const isFr = row.cells.some(c => c.fr);
          if (isFr) ey += portrait ? 40 : 30;
          const size = row.words ? (portrait ? 54 : 46) : (portrait ? 62 : 52);
          if (row.words) wordsRow(row, L.eqCx, ey, size, t0, lt); else mathRow(row, L.eqCx, ey, size, t0, lt, 0.42);
          t0 += row.cells.length * 0.42 + (isFr ? 2.6 : 0.6) + (row.intent ? 1.2 : 0);
          ey += isFr ? (portrait ? 150 : 118) : (portrait ? 104 : 82);
        });
      }
      // כרטיס "מה עשינו? / למה?"
      card(cur, lt - cur.t0, q);
    }
    function chip(text, k, color) {
      let size = portrait ? 44 : 36; ctx.font = FH(size, 800);
      while (ctx.measureText(text).width + 60 > L.chipW && size > 22) { size -= 2; ctx.font = FH(size, 800); }
      const w = ctx.measureText(text).width + 60, x = L.chipCx - w / 2, y = L.chipY;
      ctx.globalAlpha = clamp(k / 0.5);
      rr(x, y - size - 4, w, size * 1.5, size * 0.75, color === C.key ? (th.dark ? 'rgba(255,217,90,0.16)' : 'rgba(176,119,0,0.10)') : (th.dark ? 'rgba(140,200,255,0.14)' : 'rgba(31,95,209,0.08)'), color, 3);
      ctx.fillStyle = color; ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.fillText(text, x + w / 2, y + 6);
      ctx.globalAlpha = 1;
    }
    function wordsRow(row, cx, y, size, t0, t) {
      // "שלם · אחוז = חלק" במילים: נכתב RTL, צבעי תפקיד
      const items = row.cells.map(c => [c.t, c.r]);
      ctx.font = FH(size, 800);
      const ws = items.map(([s]) => ctx.measureText(s).width); const gap = size * 0.35;
      const total = ws.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
      let x = cx + total / 2;
      items.forEach(([s, r], i) => {
        const k = clamp((t - t0 - i * 0.3) / 0.45);
        reveal(x - ws[i], y - size, ws[i], size * 1.4, k, true, () => { ctx.font = FH(size, 800); ctx.fillStyle = roleColor(r); ctx.direction = 'rtl'; ctx.textAlign = 'right'; ctx.fillText(s, x, y); });
        x -= ws[i] + gap;
      });
    }
    function drawTable(q, k, solved) {
      const tb = Object.assign({}, S.ENGINES.pwp.table(q));
      if (solved) { if (tb.whole === null) tb.whole = '✓' + S.n(q.W); if (tb.part === null) tb.part = '✓' + S.money(q.P); if (tb.pct === null) tb.pct = '✓' + q.X + '%'; }
      const cols = [['whole', topic.labels.whole, tb.whole], ['part', topic.labels.part, tb.part], ['pct', topic.labels.pct, tb.pct]];
      const tw = L.tw, cw = tw / 3, x0 = L.tx, y0 = L.ty;
      const rh1 = portrait ? 76 : 64, rh2 = portrait ? 104 : 90;
      ctx.globalAlpha = clamp(k / 0.5);
      cols.forEach(([role, lab, val], i) => {
        const x = x0 + tw - (i + 1) * cw;     // RTL: שלם מימין
        const col = roleColor(role);
        rr(x + 6, y0, cw - 12, rh1, 16, col, null);
        ctx.font = FH(portrait ? 40 : 34, 800); ctx.fillStyle = th.dark ? '#10202A' : '#FFFFFF'; ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(lab, x + cw / 2, y0 + rh1 / 2 + 2);
        const vk = clamp((k - 0.6 - i * 0.45) / 0.5);
        rr(x + 6, y0 + rh1 + 8, cw - 12, rh2, 16, th.panel, col, 3);
        if (vk > 0) {
          ctx.globalAlpha = clamp(k / 0.5) * vk;
          const missing = val === null, got = typeof val === 'string' && val[0] === '✓'; if (got) val = val.slice(1);
          ctx.font = missing ? FM(portrait ? 70 : 60) : FM(portrait ? 62 : 54); ctx.fillStyle = missing || got ? C.key : col; ctx.direction = 'ltr';
          ctx.fillText(missing ? '?' : val, x + cw / 2, y0 + rh1 + 8 + rh2 / 2 + 4);
          ctx.globalAlpha = clamp(k / 0.5);
        }
      });
      ctx.textBaseline = 'alphabetic'; ctx.globalAlpha = 1;
    }
    function card(ev, lt, q) {
      const st = ev.st; if (st.k === 'q') { hint(q, lt); return; }
      const trap = st.k === 'trap', ans = st.k === 'ans', check = st.k === 'check';
      const x = L.cx, y = L.cy, w = L.cw, h = L.ch;
      const border = trap ? C.trap : ans ? C.key : check ? C.pct : th.line;
      ctx.globalAlpha = clamp(lt / 0.4);
      rr(x, y, w, h, 28, th.dark ? 'rgba(0,0,0,0.22)' : '#FFFFFF', border, trap || ans || check ? 5 : 2);
      const ds = portrait ? 46 : 40, ws = portrait ? 38 : 33;
      let yy = y + ds + 30;
      ctx.font = FH(ws * 0.9, 800); ctx.fillStyle = trap ? C.trap : C.soft; ctx.direction = 'rtl'; ctx.textAlign = 'right';
      ctx.fillText(trap ? '⚠ המוקש' : ans ? 'התשובה' : check ? '✓ בודקים' : 'מה עשינו?', x + w - 30, yy - ds * 0.2);
      yy += ds + 6;
      if (!trap) { const hh = para(st.did, x + 30, yy, w - 60, ds, lt / 1.1, ans ? C.key : C.ink, { weight: 800 }); yy += hh + 10; }
      if (st.why) {
        if (!trap && !check) { ctx.font = FH(ws * 0.9, 800); ctx.fillStyle = C.soft; ctx.textAlign = 'right'; ctx.fillText('למה?', x + w - 30, yy); yy += ws * 1.35; }
        para(st.why, x + 30, yy, w - 60, ws, (lt - (trap ? 0.2 : 1.0)) / 1.8, trap ? C.trap : C.ink);
      }
      ctx.globalAlpha = 1;
    }
    function hint(q, lt) {
      const x = L.cx, y = L.cy, w = L.cw;
      ctx.globalAlpha = clamp((lt - 1.2) / 0.5);
      para('קוראים. מה השלם? מה חסר?', x, y + 80, w, portrait ? 42 : 36, (lt - 1.2) / 1.2, C.soft, { center: true });
      ctx.globalAlpha = 1;
    }

    // ---------- נושא כללי: פתיחה, שאלה עם תמונה, סעיפים, סיכום ----------
    function introG(lt) {
      let y = portrait ? 470 : 280;
      para('הרעיון הגדול', 0, y, W, portrait ? 52 : 44, lt / 0.8, C.soft, { center: true });
      y += portrait ? 160 : 130;
      para(topic.idea, L.pad, y, W - 2 * L.pad, portrait ? 84 : 76, (lt - 0.8) / 1.4, C.ink, { center: true, weight: 800 });
      if (!opt.short) {
        y += portrait ? 190 : 140;
        topic.method.forEach((m, i) => {
          const t0 = 2.6 + i * 1.4; if (lt < t0) return;
          const yy = y + i * (portrait ? 150 : 100);
          para(`${m.n}. ${m.t}`, L.pad + 20, yy, W - 2 * L.pad - 40, portrait ? 44 : 38, (lt - t0) / 1, C.ink, { center: true });
        });
      }
    }
    function outroG(lt) {
      let y = portrait ? 520 : 300;
      para('מה זוכרים?', 0, y, W, portrait ? 52 : 44, lt / 0.8, C.soft, { center: true });
      y += portrait ? 160 : 130;
      para(topic.idea, L.pad, y, W - 2 * L.pad, portrait ? 80 : 72, (lt - 0.6) / 1.2, C.ink, { center: true, weight: 800 });
      y += portrait ? 200 : 150;
      para(topic.lesson.summary, L.pad + 40, y, W - 2 * L.pad - 80, portrait ? 42 : 36, (lt - 2) / 2.2, C.ink, { center: true });
    }
    const G = portrait ? {
      qx: 60, qw: 960, qy: 210, vis: { x: 60, y: 0, w: 960, h: 0 }, chipY: 0, askY: 0, rowsY: 0, card: { x: 60, y: 1500, w: 960, h: 340 }
    } : {
      qx: 50, qw: 1180, qy: 180, vis: { x: 50, y: 0, w: 1180, h: 0 }, chipY: 190, askY: 0, rowsY: 0, card: { x: 1290, y: 600, w: 580, h: 440 }
    };
    // גובה השאלה נמדד פעם אחת לכל שאלה (כדי שהתמונה תתחיל מתחתיה)
    const qHeights = new Map();
    function qBoxH(q, size) {
      if (!qHeights.has(q)) { ctx.save(); ctx.globalAlpha = 0; const h = para(q.text, G.qx + 24, -9999, G.qw - 48, size, 1, C.ink); ctx.restore(); qHeights.set(q, h); }
      return qHeights.get(q);
    }
    function probG(seg, lt) {
      const q = seg.q, evs = seg.evs;
      const cur = evs.filter(e => lt >= e.t0).pop() || evs[0];
      const ci = evs.indexOf(cur);
      // השאלה
      const qSize = portrait ? 44 : 38;
      const qh = qBoxH(q, qSize) + qSize * 0.9;
      rr(G.qx - 10, G.qy - 6, G.qw + 20, qh + 10, 26, th.panel, th.line, 2);
      para(q.text, G.qx + 24, G.qy + qSize + 8, G.qw - 48, qSize, (lt - evs[0].t0) / 2.4, C.ink);
      // התמונה: האחרונה שצעד ביקש עד עכשיו, אחרת של השאלה
      let vis = q.visual, vis0 = evs[0].t0;
      for (let i = 0; i <= ci; i++) if (evs[i].step && evs[i].step.vis) { vis = evs[i].step.vis; vis0 = evs[i].t0; }
      const vy = G.qy + qh + 26;
      let vb;
      if (portrait) {
        const vh = vis ? Math.min(460, Math.max(220, W * 0.9 * S.visAspect(vis))) : 0;
        vb = { x: 60, y: vy, w: 960, h: vh };
      } else {
        vb = { x: 50, y: vy, w: 1180, h: Math.max(200, 1030 - vy) };
      }
      if (vis) S.drawVis(ctx, vis, vb, th, clamp((lt - vis0) / 1.6));
      // הכלל (צ׳יפ צהוב) מופיע עם הצעד הראשון
      const firstAsk = evs.find(e => e.st.k === 'ask');
      let y = portrait ? vb.y + vb.h + 70 : G.chipY;
      if (q.idea && firstAsk && lt >= firstAsk.t0) { chipAt(q.idea, lt - firstAsk.t0, portrait ? W / 2 : 1580, y, portrait ? 960 : 580); }
      y += portrait ? 110 : 100;
      // שאלת הסעיף הנוכחי
      if (cur.p) {
        const lab = q.parts.length > 1 ? 'אבגד'[cur.pi] + '. ' : '';
        const x = portrait ? 60 : 1290, w = portrait ? 960 : 580;
        const hh = para(lab + cur.p.ask, x, y, w, portrait ? 42 : 34, (lt - evs.find(e => e.p === cur.p).t0) / 1.2, C.key, { weight: 800 });
        y += hh + (portrait ? 20 : 14);
        // שורות החשבון של הצעד הנוכחי (או האחרון שהיו לו שורות באותו סעיף)
        let rowsEv = null;
        for (let i = ci; i >= 0 && evs[i].p === cur.p; i--) if (evs[i].step && evs[i].step.rows) { rowsEv = evs[i]; break; }
        if (rowsEv) {
          let t0 = rowsEv.t0 + 0.4, ry = y + (portrait ? 60 : 50);
          const rx = portrait ? W / 2 : 1580, maxW = portrait ? 940 : 560;
          const cardTop = (portrait ? G.card.y : G.card.y) - 20;
          rowsEv.step.rows.forEach(row => {
            const isFr = row.cells.some(c => c.fr);
            if (isFr) ry += portrait ? 36 : 26;
            let size = portrait ? 58 : 44;
            size = fitRow(row, size, maxW - (row.intent ? 160 : 0));
            if (ry + (isFr ? size * 1.2 : 0) < cardTop) mathRow(row, rx - (row.intent ? 70 : 0), ry, size, t0, lt, 0.4);
            t0 += row.cells.length * 0.42 + (isFr ? 2.6 : 0.6) + (row.intent ? 1.2 : 0);
            ry += isFr ? size * 2.5 : size * 1.65;
          });
        }
      }
      // כרטיס "מה עשינו? / למה?"
      cardG(cur, lt - cur.t0, q);
    }
    function fitRow(row, size, maxW) {
      const gap = s => s * 0.28;
      for (let i = 0; i < 12; i++) {
        const tot = row.cells.reduce((a, c) => a + measTok(c, size).w, 0) + gap(size) * (row.cells.length - 1);
        if (tot <= maxW || size < 26) break; size *= 0.9;
      }
      return size;
    }
    function chipAt(text, k, cx, y, maxW) {
      let size = portrait ? 42 : 34;
      const plain = text.replace(/⟦\w+\|([^⟧]*)⟧/g, '$1');
      const mw = () => { ctx.font = FH(size, 800); return ctx.measureText(plain).width * 1.12 + 80; };
      while (mw() > maxW && size > 20) size -= 2;
      const w = Math.min(maxW, mw());
      ctx.globalAlpha = clamp(k / 0.5);
      rr(cx - w / 2, y - size - 6, w, size * 1.55, size * 0.77, th.dark ? 'rgba(255,217,90,0.16)' : 'rgba(176,119,0,0.10)', C.key, 3);
      para(text, cx - w / 2 - 200, y + 4, w + 400, size, 1, C.key, { center: true, weight: 800 });
      ctx.globalAlpha = 1;
    }
    function cardG(ev, lt, q) {
      const k = ev.st.k;
      const x = G.card.x, y = G.card.y, w = G.card.w, h = G.card.h;
      if (k === 'q') { ctx.globalAlpha = clamp((lt - 1.2) / 0.5); para('קוראים לאט. מה נתון? מה שואלים?', x, y + 90, w, portrait ? 42 : 34, (lt - 1.2) / 1.2, C.soft, { center: true }); ctx.globalAlpha = 1; return; }
      const trap = k === 'trap', ans = k === 'ans', check = k === 'check';
      const border = trap ? C.trap : ans ? C.key : check ? C.pct : th.line;
      ctx.globalAlpha = clamp(lt / 0.4);
      rr(x, y, w, h, 28, th.dark ? 'rgba(0,0,0,0.22)' : '#FFFFFF', border, trap || ans || check ? 5 : 2);
      const ds = portrait ? 44 : 36, ws = portrait ? 38 : 31;
      let yy = y + ds + 26;
      ctx.font = FH(ws * 0.9, 800); ctx.fillStyle = trap ? C.trap : C.soft; ctx.direction = 'rtl'; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
      ctx.fillText(trap ? '⚠ המוקש' : ans ? 'התשובה' : check ? '✓ האם זה הגיוני?' : k === 'ask' ? 'איך מתחילים?' : 'מה עשינו?', x + w - 30, yy - ds * 0.2);
      yy += ds + 4;
      if (k === 'ask') { para(ev.p.hint, x + 30, yy, w - 60, ws, (lt - 0.4) / 1.6, C.ink); }
      else if (k === 'step') {
        const hh = para(ev.step.did, x + 30, yy, w - 60, ds, lt / 1.1, C.ink, { weight: 800 }); yy += hh + 8;
        if (ev.step.why) { ctx.font = FH(ws * 0.9, 800); ctx.fillStyle = C.soft; ctx.textAlign = 'right'; ctx.fillText('למה?', x + w - 30, yy); yy += ws * 1.3; para(ev.step.why, x + 30, yy, w - 60, ws, (lt - 1) / 1.8, C.ink); }
      }
      else if (ans) para(ev.p.answerText, x + 30, yy + 10, w - 60, ds * 1.05, lt / 1.1, C.key, { weight: 800 });
      else if (trap) para(ev.p.trap.text, x + 30, yy, w - 60, ws, (lt - 0.2) / 1.8, C.trap);
      else if (check) para(q.check, x + 30, yy, w - 60, ws, (lt - 0.2) / 1.8, C.ink);
      ctx.globalAlpha = 1;
    }

    return { duration, frame, W, H, segs, theme: th };
  }

  // ---------- קריינות: הקול המובנה של המכשיר (חינם, בלי שרת). הסרטון שקט עד שלוחצים 🔊 ----------
  const SAYL = { x: 'איקס', y: 'וואי', m: 'אֶם', b: 'בִּי', h: 'אֵייץ׳', r: 'אָר', n: 'אֶן', A: 'אֵיי', B: 'בִּי', C: 'סִי', D: 'דִּי', E: 'אִי' };
  function speakable(s) {
    s = String(s || '').replace(/⟦[^|⟧]*\|([^⟧]*)⟧/g, '$1').replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF★⭐]/gu, '');
    s = s.replace(/סמ["״]ק/g, 'סנטימטר מעוקב').replace(/סמ["״]ר/g, 'סנטימטר רבוע').replace(/ס["״]מ/g, 'סנטימטר').replace(/מ["״]ר/g, 'מטר רבוע').replace(/ק["״]מ/g, 'קילומטר').replace(/ש["״]ח/g, 'שקלים').replace(/מ["״]ל/g, 'מיליליטר');
    s = s.replace(/←|→|\|/g, ', ').replace(/["״׳']/g, ' ');
    s = s.replace(/≠/g, ' לא שווה ').replace(/=/g, ' שווה ').replace(/[·×]/g, ' כפול ').replace(/÷/g, ' חלקי ').replace(/(\d)\s*:\s*(?=\d)/g, '$1 חלקי ');
    s = s.replace(/\+/g, ' ועוד ').replace(/([0-9A-Za-z)²%])\s*[−-]\s*(?=[0-9A-Za-z(])/g, '$1 פחות ').replace(/[−-]\s*(?=[0-9A-Za-z(])/g, ' מינוס ');
    s = s.replace(/%/g, ' אחוז').replace(/²/g, ' בריבוע').replace(/³/g, ' בשלישית').replace(/π/g, ' פאי').replace(/√/g, ' שורש ').replace(/₪/g, ' שקלים').replace(/°/g, ' מעלות');
    s = s.replace(/\s:\s/g, ' חלקי ').replace(/(פאי|\d|\s|^)([xyrh]{2,3})(?![A-Za-z])/g, (m0, a, l) => a + ' ' + l.split('').join(' '));
    s = s.replace(/(^|[^A-Za-z])([xymbhrnA-E])(?![A-Za-z])/g, (m0, a, c) => a + ' ' + (SAYL[c] || c) + ' ');
    s = s.replace(/([?!:])\s*\./g, '$1');
    return s.replace(/\s+/g, ' ').trim();
  }
  function cuesOf(B, topic) {
    const out = [], add = (t, s) => { s = speakable(s); if (s) out.push({ t, s }); };
    B.segs.forEach(seg => {
      if (seg.kind === 'intro') add(seg.t0, (topic.name || '') + '. ' + (topic.ideaSay || ''));
      else if (seg.kind === 'outro') add(seg.t0, 'כל הכבוד!');
      else if (seg.kind === 'prob') (seg.evs || []).forEach(ev => {
        const T = seg.t0 + ev.t0, st = ev.st || {}, q = seg.q;
        if (!q.parts) { // שאלת אחוזים: לכל צעד יש "מה עשינו" ו"למה"
          if (st.k === 'q') add(T, 'קוראים את השאלה. ' + (q.text || ''));
          else if (st.k === 'ans') add(T, 'התשובה: ' + (q.answerText || st.did || ''));
          else if (st.k === 'trap') add(T, 'זהירות, מוקש! ' + ((q.trap && q.trap.text) || st.why || ''));
          else add(T, (st.did || '') + '. ' + (st.why || ''));
          return;
        }
        if (st.k === 'q') add(T, q.text || '');
        else if (st.k === 'ask') add(T, ev.p.ask);
        else if (st.k === 'step') add(T, ev.step.did + '. ' + (ev.step.why || ''));
        else if (st.k === 'ans') add(T, 'התשובה: ' + ev.p.answerText);
        else if (st.k === 'trap') add(T, 'זהירות, מוקש! ' + ev.p.trap.text);
        else if (st.k === 'check') add(T, q.check);
      });
    });
    return out;
  }
  let heVoice = null;
  function pickVoice() {
    if (!('speechSynthesis' in window)) return null;
    const vs = speechSynthesis.getVoices();
    heVoice = vs.find(v => /^he|^iw/i.test(v.lang)) || null;
    return heVoice;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }

  // ---------- נגן לדף: מתנגן לבד, מהירות, עצירה, קפיצה לשאלה ----------
  function Player(canvas, opt) {
    let B = Board(canvas, opt), t = 0, playing = true, last = null, speed = opt.rate || 1, raf = 0;
    const onTick = opt.onTick || (() => {});
    // קול: כשהוא דלוק, הלוח מחכה שהמשפט ייגמר לפני הצעד הבא
    let voice = false, cues = [], ci = 0, talking = false;
    const hush = () => { talking = false; if ('speechSynthesis' in window) speechSynthesis.cancel(); };
    const resync = () => { ci = 0; while (ci < cues.length && cues[ci].t < t - 0.05) ci++; };
    function say(text) {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'he-IL'; if (heVoice || pickVoice()) u.voice = heVoice;
      u.rate = speed < 1 ? 0.82 : 0.95;
      talking = true; u.onend = u.onerror = () => { talking = false; };
      speechSynthesis.speak(u);
    }
    function loop(ts) {
      if (last === null) last = ts;
      const dt = (ts - last) / 1000; last = ts;
      if (playing) {
        let nt = Math.min(B.duration, t + dt * speed);
        if (voice) {
          if (ci < cues.length && nt >= cues[ci].t) {
            if (talking) nt = Math.max(t, cues[ci].t - 0.01); // מחכים לסוף המשפט הקודם
            else { say(cues[ci].s); ci++; }
          }
          if (nt >= B.duration && talking) nt = B.duration - 0.01;
        }
        t = nt; if (t >= B.duration) playing = false;
      }
      B.frame(t); onTick(t, B.duration, playing);
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);
    return {
      get t() { return t; }, get duration() { return B.duration; }, board: () => B,
      play() { if (t >= B.duration) t = 0; playing = true; resync(); }, pause() { playing = false; hush(); },
      toggle() { if (playing) this.pause(); else this.play(); return playing; },
      seek(v) { hush(); t = clamp(v, 0, B.duration); resync(); },
      setSpeed(v) { speed = v; },
      jump(i) { const s = B.segs.filter(x => x.kind === 'prob')[i]; if (s) { hush(); t = s.t0 + 0.01; resync(); } },
      get voice() { return voice; },
      setVoice(on) {
        if (!('speechSynthesis' in window)) return false;
        voice = !!on; hush();
        if (voice) { cues = cuesOf(B, opt.topic || {}); resync(); speechSynthesis.speak(new SpeechSynthesisUtterance('')); }
        return voice;
      },
      hasHebrew: () => !!(heVoice || pickVoice()),
      stop() { cancelAnimationFrame(raf); hush(); }
    };
  }

  // ---------- סרטון: אותו ציור, מוקלט מהקנבס (MP4 כשהדפדפן יודע, אחרת WebM) ----------
  async function record(canvas, opt, onProgress) {
    const B = Board(canvas, opt);
    const types = ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    const type = types.find(x => window.MediaRecorder && MediaRecorder.isTypeSupported(x));
    if (!type) throw new Error('הדפדפן הזה לא יודע להקליט סרטון. נסי בכרום או בספארי מעודכנים.');
    const stream = canvas.captureStream(30);
    const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 6000000 });
    const chunks = []; rec.ondataavailable = e => e.data.size && chunks.push(e.data);
    const done = new Promise(res => (rec.onstop = res));
    B.frame(0); rec.start(500);
    const start = performance.now();
    await new Promise(res => {
      function step() {
        const t = (performance.now() - start) / 1000;
        B.frame(Math.min(t, B.duration)); onProgress && onProgress(t / B.duration);
        if (t < B.duration + 0.6) requestAnimationFrame(step); else res();
      }
      requestAnimationFrame(step);
    });
    rec.stop(); await done;
    return { blob: new Blob(chunks, { type: type.split(';')[0] }), ext: type.startsWith('video/mp4') ? 'mp4' : 'webm', duration: B.duration };
  }

  S.Board = Board; S.Player = Player; S.record = record; S.speakable = speakable; S.cuesOf = cuesOf;
})(typeof window !== 'undefined' ? window : globalThis);
