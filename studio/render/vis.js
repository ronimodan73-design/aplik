/* RONI AI STUDIO · מצייר התמונות (VIS) — ערכה: רוני מודן · שחקים
   מצייר אחד לקנבס: הלוח המונפש והסרטון מציירים ישר, האפליקציה והדף מקבלים תמונה (PNG) מאותו ציור.
   סוגים: strip, freq, bars, pie, cyl, net, graph, xy, ang (ראו ENGINE-CONTRACT.md). */
(function (root) {
  'use strict';
  const S = root.STUDIO;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const fmt = v => (typeof v === 'number' ? (v < 0 ? '−' + S.n(-v) : S.n(v)) : String(v).replace(/^-(?=\d)/, '−'));
  const HEB = /[\u0590-\u05FF]/;

  // ctx, vis, תיבה {x,y,w,h}, ערכת צבעים th (S.theme), k = כמה מהציור נחשף (0..1)
  function drawVis(ctx, vis, B, th, k) {
    if (!vis) return;
    k = k === undefined ? 1 : clamp(k);
    const C = th.c;
    const role = r => ({ whole: C.whole, part: C.part, pct: C.pct, key: C.key, x: C.key, trap: C.trap }[r] || C.ink);
    const FH = (px, w) => `${w || 800} ${px}px ${th.fontHe}`;
    const FM = px => `${th.hand ? 700 : 800} ${px}px ${th.fontMath}`;
    const fontFor = (s, px, w) => (HEB.test(s) ? FH(px, w) : FM(px));
    const panel = th.dark ? 'rgba(0,0,0,0.22)' : '#FFFFFF';
    const keyFill = th.dark ? 'rgba(255,217,90,0.22)' : 'rgba(176,119,0,0.14)';
    function rr(x, y, w, h, rad, fill, stroke, lw) {
      ctx.beginPath(); ctx.roundRect(x, y, w, h, rad);
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 3; ctx.stroke(); }
    }
    function txt(s, x, y, px, color, align, w) {
      s = fmt(s); ctx.font = fontFor(s, px, w); ctx.fillStyle = color || C.ink;
      ctx.direction = HEB.test(s) ? 'rtl' : 'ltr'; ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(s, x, y);
    }
    function fitPx(s, px, maxW, w) { s = fmt(s); ctx.font = fontFor(s, px, w); while (ctx.measureText(s).width > maxW && px > 12) { px -= 1; ctx.font = fontFor(s, px, w); } return px; }
    const appear = (i, n) => clamp(k * (n + 1) - i);   // חשיפה הדרגתית של רכיב i מתוך n
    ctx.save();
    ctx.textBaseline = 'middle';

    switch (vis.kind) {
      case 'strip': {
        const vals = vis.values, n = vals.length;
        const capH = vis.caption ? B.h * 0.2 : 0;
        const rows = n > 8 ? 2 : 1, per = Math.ceil(n / rows);
        const gap = Math.min(16, B.w * 0.015);
        const tw = Math.min((B.w - gap * (per - 1)) / per, (B.h - capH) / rows * 1.35, 190);
        const th2 = Math.min(tw * 0.78, (B.h - capH - gap) / rows);
        const totalW = per * tw + (per - 1) * gap;
        const x0 = B.x + (B.w - totalW) / 2, y0 = B.y + (B.h - capH - rows * th2 - (rows - 1) * gap) / 2;
        vals.forEach((v, i) => {
          const a = appear(i, n); if (a <= 0) return;
          const rI = Math.floor(i / per), cI = i % per;
          const x = x0 + (per - 1 - cI) * (tw + gap), y = y0 + rI * (th2 + gap);   // מימין לשמאל, כמו המשפט בעברית
          const rl = vis.roles && vis.roles[i], hl = vis.hl && vis.hl.includes(i);
          ctx.globalAlpha = a;
          rr(x, y, tw, th2, Math.min(18, tw * 0.2), hl ? keyFill : panel, hl ? C.key : rl ? role(rl) : th.line, hl ? 5 : 3);
          const s = fmt(v) + (vis.unit && typeof v === 'number' ? '' : '');
          txt(s, x + tw / 2, y + th2 / 2 + 2, fitPx(s, th2 * 0.5, tw * 0.86), rl ? role(rl) : hl ? C.key : C.ink);
        });
        ctx.globalAlpha = 1;
        if (vis.caption && k > 0.6) { ctx.globalAlpha = clamp((k - 0.6) / 0.4); const s = vis.caption; txt(s, B.x + B.w / 2, B.y + B.h - capH / 2, fitPx(s, capH * 0.6, B.w * 0.95), C.key); ctx.globalAlpha = 1; }
        break;
      }
      case 'freq': {
        const n = vis.vals.length;
        // עמודת כותרת מימין (RTL), אחריה הערכים
        const headW = Math.min(B.w * 0.34, 330);
        const cw = (B.w - headW) / n, rh = Math.min(B.h / 2, 110);
        const y0 = B.y + (B.h - 2 * rh) / 2;
        const xr = B.x + B.w;
        [0, 1].forEach(r => {
          const y = y0 + r * rh, col = r === 0 ? C.whole : C.pct;
          rr(xr - headW, y + 3, headW - 6, rh - 6, 12, col, null);
          const s = vis.head[r]; txt(s, xr - headW / 2 - 3, y + rh / 2, fitPx(s, rh * 0.34, headW - 20), th.dark ? '#10202A' : '#FFFFFF');
        });
        for (let i = 0; i < n; i++) {
          const a = appear(i, n); if (a <= 0) continue;
          ctx.globalAlpha = a;
          const x = xr - headW - (i + 1) * cw, hl = vis.hl === i;
          [vis.vals[i], vis.freqs[i]].forEach((v, r) => {
            const y = y0 + r * rh;
            rr(x + 3, y + 3, cw - 6, rh - 6, 10, hl ? keyFill : panel, hl ? C.key : (r === 0 ? C.whole : C.pct), hl ? 4 : 2);
            const s = fmt(v), unk = s === '?' || /^[a-z]$/.test(s);
            txt(s, x + cw / 2, y + rh / 2 + 2, fitPx(s, rh * 0.46, cw - 12), unk ? C.key : (r === 0 ? C.whole : C.pct));
          });
        }
        ctx.globalAlpha = 1;
        break;
      }
      case 'bars': {
        const n = vis.values.length, mx = Math.max(...vis.values) || 1;
        const step = niceStep(mx / 4), top = Math.ceil(mx / step) * step;
        const padL = B.w * 0.11, padB = B.h * 0.2, padT = B.h * 0.1;
        const ax = B.x + padL, ay = B.y + B.h - padB, aw = B.w - padL - B.w * 0.03, ah = ay - (B.y + padT);
        ctx.strokeStyle = C.soft; ctx.lineWidth = 2;
        for (let v = 0; v <= top; v += step) {
          const y = ay - ah * v / top;
          ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.moveTo(ax, y); ctx.lineTo(ax + aw, y); ctx.stroke(); ctx.globalAlpha = 1;
          txt(v, ax - 10, y, Math.min(30, B.h * 0.06), C.soft, 'right');
        }
        ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ax, B.y + padT * 0.4); ctx.lineTo(ax, ay); ctx.lineTo(ax + aw, ay); ctx.stroke();
        const bw = aw / n;
        vis.values.forEach((v, i) => {
          const a = appear(i, n); const hl = vis.hl && vis.hl.includes(i);
          const h = ah * v / top * ease(a), x = ax + i * bw + bw * 0.18;
          rr(x, ay - h, bw * 0.64, h, 6, hl ? C.key : C.whole, null);
          const lp = Math.min(34, B.h * 0.07, bw * 0.5);
          txt(vis.labels[i], x + bw * 0.32, ay + lp * 0.9, fitPx(vis.labels[i], lp, bw * 0.95), C.ink);
          if (a > 0.9) txt(v, x + bw * 0.32, ay - h - lp * 0.7, lp, hl ? C.key : C.whole);
        });
        if (vis.xLabel) { const s = vis.xLabel; txt(s, ax + aw / 2, B.y + B.h - padB * 0.22, fitPx(s, Math.min(30, B.h * 0.06), aw, 400), C.soft); }
        if (vis.yLabel) { const s = vis.yLabel; ctx.save(); ctx.translate(B.x + padL * 0.18, ay - ah / 2); ctx.rotate(-Math.PI / 2); txt(s, 0, 0, fitPx(s, Math.min(28, B.h * 0.055), ah, 400), C.soft); ctx.restore(); }
        break;
      }
      case 'ang': {
        // זוויות סביב קודקוד: קרניים במעלות (0 = ימינה, נגד כיוון השעון), קשתות עם תווית וסימון זווית ישרה. הציור מדויק במעלות
        const rot = vis.rot || 0, DG = Math.PI / 180;
        const rays = vis.rays.map(r => (typeof r === 'number' ? { a: r } : r)), arcs = vis.arcs || [], sqs = vis.sq || [];
        const below = rays.some(r => Math.sin((r.a + rot) * DG) < -0.05);
        const capH = vis.caption ? Math.min(34, B.h * 0.13) : 0, H = B.h - capH;
        const L = Math.min(B.w * 0.44, below ? H * 0.47 : H * (vis.tag !== undefined ? 0.8 : 0.84));
        const tagged = vis.tag !== undefined;
        const cx = B.x + B.w / 2, cy = below ? B.y + H / 2 : B.y + H * (tagged ? 0.86 : 0.93);
        const pt = (ang, r) => [cx + Math.cos((ang + rot) * DG) * r, cy - Math.sin((ang + rot) * DG) * r];
        const lab = Math.max(15, Math.min(36, L * 0.19)), n = rays.length + arcs.length;
        arcs.forEach((ar, i) => {
          const p = appear(rays.length + i, n); if (p <= 0) return;
          const R = L * (ar.r || 0.32), col = role(ar.role);
          const c0 = -(ar.a0 + rot) * DG, c1 = -(ar.a0 + (ar.a1 - ar.a0) * p + rot) * DG;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, c0, c1, true); ctx.closePath(); ctx.globalAlpha = 0.16; ctx.fillStyle = col; ctx.fill(); ctx.globalAlpha = 1;
          ctx.beginPath(); ctx.arc(cx, cy, R, c0, c1, true); ctx.strokeStyle = col; ctx.lineWidth = 3.5; ctx.stroke();
          if (p > 0.6 && ar.label) { const [lx, ly] = pt((ar.a0 + ar.a1) / 2, R + lab * 0.95); txt(ar.label, lx, ly, lab, col); }
        });
        sqs.forEach(q => {
          if (k < 0.7) return;
          const sz = L * 0.13, p1 = pt(q.a0, sz), p3 = pt(q.a0 + 90, sz), p2 = [p1[0] + p3[0] - cx, p1[1] + p3[1] - cy];
          ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]); ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.stroke();
        });
        rays.forEach((r, i) => {
          const p = appear(i, n); if (p <= 0) return;
          const [x1, y1] = pt(r.a, L * p);
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x1, y1); ctx.strokeStyle = r.role ? role(r.role) : C.ink; ctx.lineWidth = 4; ctx.lineCap = 'round';
          if (r.dash) ctx.setLineDash([10, 9]); ctx.stroke(); ctx.setLineDash([]);
        });
        ctx.beginPath(); ctx.arc(cx, cy, 5, 0, 7); ctx.fillStyle = C.ink; ctx.fill();
        if (vis.tag !== undefined && k > 0.5) { const [tx, ty] = pt(vis.tag, L * 0.86); txt('ישר', tx, ty + (below ? -lab * 0.7 : lab * 0.5), lab * 0.62, C.soft || C.ink); }   // בציור רגיל: מתחת לישר, כדי לא להתנגש בתוויות הזוויות
        if (vis.caption && k > 0.8) txt(vis.caption, B.x + B.w / 2, B.y + B.h - capH / 2, fitPx(vis.caption, capH * 0.62, B.w * 0.96), C.key);
        break;
      }
      case 'pie': {
        const cols = [C.whole, C.part, C.pct, C.key, '#8E5BD9', '#2BA6A6'];
        const R = Math.min(B.h * 0.46, B.w * 0.26), cx = B.x + B.w - R - B.w * 0.04, cy = B.y + B.h / 2;
        let a0 = -Math.PI / 2;
        const tot = vis.pcts.reduce((a, b) => a + (typeof b === 'number' ? b : 0), 0) || 100;
        vis.pcts.forEach((p, i) => {
          const val = typeof p === 'number' ? p : Math.max(0, 100 - tot);
          const a1 = a0 + 2 * Math.PI * val / 100 * clamp(k * 1.2);
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, a0, a1); ctx.closePath(); ctx.fillStyle = cols[i % cols.length]; ctx.fill();
          ctx.strokeStyle = th.bg; ctx.lineWidth = 3; ctx.stroke();
          a0 = a1;
        });
        // מקרא משמאל לעוגה
        const lx = B.x + B.w * 0.02, lw = cx - R - lx - B.w * 0.04, lh = Math.min(B.h / vis.labels.length, 64);
        vis.labels.forEach((lab, i) => {
          if (k < 0.5) return;
          const y = B.y + (B.h - lh * vis.labels.length) / 2 + i * lh + lh / 2;
          rr(lx + lw - lh * 0.5, y - lh * 0.22, lh * 0.44, lh * 0.44, 6, cols[i % cols.length], null);
          const s = `${fmt(lab)}: ${fmt(vis.pcts[i])}${typeof vis.pcts[i] === 'number' ? '%' : ''}`;
          txt(s, lx + lw - lh * 0.7, y, fitPx(s, lh * 0.5, lw - lh * 0.8), C.ink, 'right');
        });
        break;
      }
      case 'cyl': {
        const items = vis.items, n = items.length, gw = B.w / n;
        items.forEach((it, i) => {
          const a = appear(i, n); if (a <= 0) return;
          ctx.globalAlpha = a;
          drawCyl(ctx, it, { x: B.x + (n - 1 - i) * gw, y: B.y, w: gw, h: B.h }, th, role, txt, fitPx, vis.unit || '');
          ctx.globalAlpha = 1;
        });
        break;
      }
      case 'net': {
        const lab = Math.min(40, B.h * 0.08);
        const rw = Math.min(B.w * 0.62, B.h * 1.1), rh = Math.min(B.h * 0.36, rw * 0.5);
        const cx = B.x + B.w / 2, R = Math.min(rh * 0.62, (B.h - rh) / 4.4);
        const ry = B.y + (B.h - rh) / 2;
        const rx = cx - rw / 2;
        ctx.globalAlpha = appear(0, 3);
        rr(rx, ry, rw, rh, 4, th.dark ? 'rgba(140,200,255,0.16)' : 'rgba(31,95,209,0.10)', C.whole, 4);
        ctx.globalAlpha = appear(1, 3);
        [[ry - R, -1], [ry + rh + R, 1]].forEach(([cy]) => { ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fillStyle = th.dark ? 'rgba(255,170,90,0.18)' : 'rgba(217,101,11,0.12)'; ctx.fill(); ctx.strokeStyle = C.part; ctx.lineWidth = 4; ctx.stroke(); });
        // רדיוס בעיגול העליון
        ctx.strokeStyle = C.whole; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, ry - R); ctx.lineTo(cx + R, ry - R); ctx.stroke();
        ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(cx, ry - R, 5, 0, 7); ctx.fill();
        txt('r = ' + fmt(vis.r), cx + R / 2, ry - R - lab * 0.6, lab * 0.85, C.whole);
        ctx.globalAlpha = appear(2, 3);
        const u = vis.unit ? ' ' + vis.unit : '';
        txt('h = ' + fmt(vis.h), rx - lab * 0.3, ry + rh / 2, fitPx('h = ' + fmt(vis.h), lab, B.w * 0.18), C.part, 'right');
        if (vis.w) txt(fmt(vis.w) === '?' ? '?' : fmt(vis.w), cx + rw * 0.3, ry + rh + lab * 0.7, lab, C.pct);
        if (vis.abcd) { const p = lab * 0.85; txt('A', rx + rw + p * 0.6, ry - p * 0.2, p, C.ink); txt('B', rx - p * 0.6, ry - p * 0.2, p, C.ink); txt('C', rx - p * 0.6, ry + rh + p * 0.3, p, C.ink); txt('D', rx + rw + p * 0.6, ry + rh + p * 0.3, p, C.ink); }
        void u;
        ctx.globalAlpha = 1;
        break;
      }
      case 'graph': drawGraph(ctx, vis, B, th, role, txt, fitPx, k); break;
      case 'xy': {
        const rows = vis.rows, nc = rows[0].length;
        const headW = Math.min(B.w * 0.3, 300);
        const cw = (B.w - headW) / nc, rh = Math.min(B.h / rows.length, 96);
        const y0 = B.y + (B.h - rh * rows.length) / 2, xr = B.x + B.w;
        const rc = [C.ink, C.whole, C.part, C.pct];
        rows.forEach((row, r) => {
          const y = y0 + r * rh, col = r === 0 ? C.soft : rc[r % rc.length];
          rr(xr - headW, y + 3, headW - 6, rh - 6, 10, r === 0 ? (th.dark ? 'rgba(255,255,255,0.08)' : '#EEF2F6') : col, null);
          const s = vis.head[r] || ''; txt(s, xr - headW / 2 - 3, y + rh / 2, fitPx(s, rh * 0.4, headW - 18), r === 0 ? C.ink : (th.dark ? '#10202A' : '#FFFFFF'));
          row.forEach((v, i) => {
            const a = appear(i, nc); if (a <= 0) return;
            ctx.globalAlpha = a;
            const x = B.x + i * cw, hl = vis.hl === r && r > 0;   // x משמאל לימין, כמו ציר
            rr(x + 3, y + 3, cw - 6, rh - 6, 8, hl ? keyFill : panel, hl ? C.key : th.line, hl ? 4 : 2);
            const s = fmt(v), unk = s === '?';
            txt(s, x + cw / 2, y + rh / 2 + 2, fitPx(s, rh * 0.46, cw - 10), unk ? C.key : (r === 0 ? C.ink : col));
            ctx.globalAlpha = 1;
          });
        });
        break;
      }
    }
    ctx.restore();
  }
  const ease = k => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
  function niceStep(v) { const p = Math.pow(10, Math.floor(Math.log10(Math.max(v, 1e-9)))); const m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; }

  function drawCyl(ctx, it, B, th, role, txt, fitPx, unit) {
    const C = th.c, lab = Math.min(38, B.h * 0.075);
    const fill = th.dark ? 'rgba(140,200,255,0.14)' : 'rgba(31,95,209,0.08)';
    if (it.lying) {
      // גליל שוכב: בסיסים בצדדים
      const w = Math.min(B.w * 0.7, B.h * 1.4), ry = Math.min(B.h * 0.3, w * 0.35), rx = ry * 0.32;
      const cx = B.x + B.w / 2, cy = B.y + B.h * 0.5, xl = cx - w / 2, xr = cx + w / 2;
      ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(xl, cy - ry); ctx.lineTo(xr, cy - ry); ctx.ellipse(xr, cy, rx, ry, 0, -Math.PI / 2, Math.PI / 2); ctx.lineTo(xl, cy + ry); ctx.ellipse(xl, cy, rx, ry, 0, Math.PI / 2, -Math.PI / 2, true); ctx.fill();
      ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(xl, cy - ry); ctx.lineTo(xr, cy - ry); ctx.moveTo(xl, cy + ry); ctx.lineTo(xr, cy + ry); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(xl, cy, rx, ry, 0, 0, 7); ctx.stroke();
      ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.ellipse(xr, cy, rx, ry, 0, -Math.PI / 2, Math.PI / 2, true); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.ellipse(xr, cy, rx, ry, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke();
      ctx.strokeStyle = C.whole; ctx.beginPath(); ctx.moveTo(xl, cy); ctx.lineTo(xl, cy - (it.d ? -ry : 0) - ry); ctx.stroke();
      txt((it.d ? 'd = ' : 'r = ') + fmtv(it.r), xl - lab * 0.4, cy - ry / 2, lab, C.whole, 'right');
      txt('h = ' + fmtv(it.h), cx, cy + ry + lab * 0.9, lab, C.part);
      if (it.label) txt(it.label, cx, B.y + lab * 0.7, lab, C.ink);
      return;
    }
    const capH = it.label ? lab * 1.4 : 0, botH = lab * 1.6;
    const avail = B.h - capH - botH;
    const rx = Math.min(B.w * 0.3, avail * 0.36), ry = rx * 0.3;
    const hh = avail - 2 * ry;
    const cx = B.x + B.w / 2 + lab * 0.6, yt = B.y + capH + ry, yb = yt + hh;
    ctx.fillStyle = fill;
    ctx.beginPath(); ctx.moveTo(cx - rx, yt); ctx.lineTo(cx - rx, yb); ctx.ellipse(cx, yb, rx, ry, 0, Math.PI, 0, true); ctx.lineTo(cx + rx, yt); ctx.ellipse(cx, yt, rx, ry, 0, 0, Math.PI, true); ctx.fill();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(cx, yt, rx, ry, 0, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - rx, yt); ctx.lineTo(cx - rx, yb); ctx.moveTo(cx + rx, yt); ctx.lineTo(cx + rx, yb); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, yb, rx, ry, 0, 0, Math.PI); ctx.stroke();
    ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.ellipse(cx, yb, rx, ry, 0, Math.PI, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
    if (it.hollow) { ctx.beginPath(); ctx.ellipse(cx, yt, rx * 0.4, ry * 0.4, 0, 0, 7); ctx.fillStyle = th.bg; ctx.fill(); ctx.stroke(); }
    // רדיוס או קוטר על הבסיס העליון
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(cx, yt, 5, 0, 7); ctx.fill();
    ctx.strokeStyle = C.whole; ctx.lineWidth = 4; ctx.beginPath();
    if (it.d) { ctx.moveTo(cx - rx, yt); ctx.lineTo(cx + rx, yt); } else { ctx.moveTo(cx, yt); ctx.lineTo(cx + rx, yt); }
    ctx.stroke();
    const rs = (it.d ? 'd = ' : 'r = ') + fmtv(it.r);
    txt(rs, cx + (it.d ? 0 : rx / 2), yt - ry - lab * 0.55, fitPx(rs, lab, B.w * 0.9), C.whole);
    if (it.hollow) { const hs = 'r פנימי = ' + fmtv(it.hollow); txt(hs, cx, yt + ry + lab * 0.8, fitPx(hs, lab * 0.8, rx * 2), C.trap); }
    // גובה: חץ משמאל לגליל
    const hx = cx - rx - lab * 0.6;
    ctx.strokeStyle = C.part; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hx, yt); ctx.lineTo(hx, yb); ctx.stroke();
    [yt, yb].forEach((y, j) => { ctx.beginPath(); ctx.moveTo(hx - 9, y + (j ? -12 : 12)); ctx.lineTo(hx, y); ctx.lineTo(hx + 9, y + (j ? -12 : 12)); ctx.stroke(); });
    const hs = 'h = ' + fmtv(it.h);
    txt(hs, hx - 8, (yt + yb) / 2, fitPx(hs, lab, B.w * 0.36), C.part, 'right');
    if (it.label) txt(it.label, cx, B.y + lab * 0.7, lab, C.ink);
    if (unit) txt(unit, cx, yb + ry + lab * 0.9, lab * 0.7, C.soft);
  }
  const fmtv = v => fmt(v);

  function drawGraph(ctx, g, B, th, role, txt, fitPx, k) {
    const C = th.c;
    const [x0, x1] = g.x, [y0, y1] = g.y, xs = g.xStep || 1, ys = g.yStep || 1;
    const fs = Math.min(28, B.h * 0.05);
    const pad = { l: fs * 2.6, r: fs * 1.2, t: fs * 1.2, b: fs * 2.2 };
    const W = B.w - pad.l - pad.r, H = B.h - pad.t - pad.b;
    const X = x => B.x + pad.l + (x - x0) / (x1 - x0) * W, Y = y => B.y + pad.t + (y1 - y) / (y1 - y0) * H;
    // רשת
    ctx.strokeStyle = th.line; ctx.lineWidth = 1.5; ctx.globalAlpha = th.dark ? 0.5 : 0.8;
    for (let x = Math.ceil(x0 / xs) * xs; x <= x1 + 1e-9; x += xs) { ctx.beginPath(); ctx.moveTo(X(x), Y(y0)); ctx.lineTo(X(x), Y(y1)); ctx.stroke(); }
    for (let y = Math.ceil(y0 / ys) * ys; y <= y1 + 1e-9; y += ys) { ctx.beginPath(); ctx.moveTo(X(x0), Y(y)); ctx.lineTo(X(x1), Y(y)); ctx.stroke(); }
    ctx.globalAlpha = 1;
    // צירים
    const ax = clamp(0, x0, x1), ay = clamp(0, y0, y1);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(X(x0), Y(ay)); ctx.lineTo(X(x1) + 10, Y(ay)); ctx.moveTo(X(ax), Y(y0)); ctx.lineTo(X(ax), Y(y1) - 10); ctx.stroke();
    ctx.fillStyle = C.ink;
    ctx.beginPath(); ctx.moveTo(X(x1) + 16, Y(ay)); ctx.lineTo(X(x1) + 4, Y(ay) - 7); ctx.lineTo(X(x1) + 4, Y(ay) + 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(X(ax), Y(y1) - 16); ctx.lineTo(X(ax) - 7, Y(y1) - 4); ctx.lineTo(X(ax) + 7, Y(y1) - 4); ctx.fill();
    // מספרים על הצירים (מדלגים אם צפוף)
    const xEvery = Math.max(1, Math.ceil((x1 - x0) / xs / 12)), yEvery = Math.max(1, Math.ceil((y1 - y0) / ys / 10));
    let i = 0;
    for (let x = Math.ceil(x0 / xs) * xs; x <= x1 + 1e-9; x += xs, i++) if (Math.abs(x) > 1e-9 && i % xEvery === 0) txt(fmt(round(x)), X(x), Y(ay) + fs * 0.85, fs * 0.8, C.soft);
    i = 0;
    for (let y = Math.ceil(y0 / ys) * ys; y <= y1 + 1e-9; y += ys, i++) if (Math.abs(y) > 1e-9 && i % yEvery === 0) txt(fmt(round(y)), X(ax) - 8, Y(y), fs * 0.8, C.soft, 'right');
    txt('0', X(ax) - 8, Y(ay) + fs * 0.75, fs * 0.8, C.soft, 'right');
    if (g.xLabel) { const s = g.xLabel; txt(s, X(x1), Y(ay) + fs * 1.85, fitPx(s, fs * 0.85, W * 0.6, 400), C.soft, 'right'); } else txt('x', X(x1) + 14, Y(ay) - fs * 0.7, fs, C.ink);
    if (g.yLabel) { const s = g.yLabel; txt(s, X(ax) + 12, Y(y1) - fs * 0.2, fitPx(s, fs * 0.85, W * 0.6, 400), C.soft, 'left'); } else txt('y', X(ax) + 16, Y(y1) - 6, fs, C.ink, 'left');
    // ישרים (נמתחים לפי k)
    const L = g.lines || [];
    ctx.save(); ctx.beginPath(); ctx.rect(B.x + pad.l - 2, B.y + pad.t - 2, W + 4, H + 4); ctx.clip();
    L.forEach((ln, j) => {
      const a = clamp(k * (L.length + 1) - j); if (a <= 0) return;
      const xa = ln.from !== undefined ? ln.from : x0, xb0 = ln.to !== undefined ? ln.to : x1;
      const xb = xa + (xb0 - xa) * ease(a);
      ctx.strokeStyle = role(ln.role || 'whole'); ctx.lineWidth = 5; ctx.lineCap = 'round';
      if (ln.dash) ctx.setLineDash([14, 10]);
      ctx.beginPath(); ctx.moveTo(X(xa), Y(ln.m * xa + ln.b)); ctx.lineTo(X(xb), Y(ln.m * xb + ln.b)); ctx.stroke(); ctx.setLineDash([]);
    });
    ctx.restore();
    // תוויות ישרים: ליד הקצה, בתוך התחום
    L.forEach((ln, j) => {
      if (!ln.label || k < 0.7) return;
      const xa = ln.from !== undefined ? ln.from : x0, xb = ln.to !== undefined ? ln.to : x1;
      let xl = xa + (xb - xa) * (0.82 - j * 0.22), yl = ln.m * xl + ln.b;
      if (yl > y1 || yl < y0) { xl = (clamp(yl, y0, y1) - ln.b) / (ln.m || 1); yl = ln.m * xl + ln.b; }
      const s = fmt(ln.label), px = fitPx(s, fs * 0.95, W * 0.45);
      ctx.font = `800 ${px}px ${HEB.test(s) ? th.fontHe : th.fontMath}`;
      const w = ctx.measureText(s).width + 14;
      const bx = clamp(X(xl) - w / 2, B.x + pad.l, B.x + pad.l + W - w), by = clamp(Y(yl) - px * 1.6 - (ln.m < 0 ? -px * 2.2 : 0), B.y, B.y + pad.t + H - px * 1.2);
      ctx.fillStyle = th.dark ? 'rgba(0,0,0,0.55)' : 'rgba(255,255,255,0.88)'; ctx.beginPath(); ctx.roundRect(bx, by, w, px * 1.3, 8); ctx.fill();
      txt(s, bx + w / 2, by + px * 0.68, px, role(ln.role || 'whole'));
    });
    // נקודות
    (g.points || []).forEach((p, j) => {
      const a = clamp(k * 1.6 - 0.6 - j * 0.08); if (a <= 0) return;
      ctx.globalAlpha = a;
      const col = role(p.role || 'key');
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 9, 0, 7); ctx.fill();
      ctx.strokeStyle = th.dark ? '#000' : '#fff'; ctx.lineWidth = 2; ctx.stroke();
      if (p.label) {
        const s = fmt(p.label), px = fs * 0.9;
        const right = X(p.x) > B.x + B.w * 0.7;
        txt(s, X(p.x) + (right ? -14 : 14), Y(p.y) - px * 0.9, px, col, right ? 'right' : 'left');
      }
      ctx.globalAlpha = 1;
    });
  }
  const round = v => Math.round(v * 100) / 100;

  // תמונה (PNG) מאותו ציור — לאפליקציה, לדף ולמצגת
  function visImg(vis, styleKey, w, h, scale) {
    if (!vis || typeof document === 'undefined') return '';
    const sc = scale || 2, c = document.createElement('canvas');
    c.width = w * sc; c.height = h * sc;
    const ctx = c.getContext('2d'); ctx.scale(sc, sc);
    const th = S.theme(styleKey || 'white');
    drawVis(ctx, vis, { x: 6, y: 6, w: w - 12, h: h - 12 }, th, 1);
    return c.toDataURL('image/png');
  }
  // יחס גובה/רוחב מתאים לכל סוג
  const visAspect = v => (!v ? 0 : { strip: 0.28, freq: 0.36, xy: v.rows ? 0.13 * v.rows.length + 0.06 : 0.4, bars: 0.62, pie: 0.55, cyl: v.items && v.items.length > 1 ? 0.55 : 0.7, net: 0.85, graph: 0.78, ang: v.tall ? 0.86 : 0.52 }[v.kind] || 0.6);

  S.drawVis = drawVis; S.visImg = visImg; S.visAspect = visAspect; S.fmtNum = fmt;
})(typeof window !== 'undefined' ? window : globalThis);
