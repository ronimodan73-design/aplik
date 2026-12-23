// אפקטים לסרטון חברתי שמעביר מסר (23.12.2026): words, swap, chat, lights, gather. רגועים, בלי הבזק ובלי רעידה.
const NIGHT = '#16202b', GOLD = '#f5c15a';
const wordsOf = s => String(s).split(' ').filter(Boolean);
// שורות של מילים מימין לשמאל, כל מילה נכנסת בזמנה. מחזיר את זמן הסיום
function wordLines(s, t, o) {
  const size = o.size || 118, max = 900, gap = o.gap ?? .38, hot = new Set((o.hot || []).map(String)), bare = w => w.replace(/[.,!?:;]/g, '');
  ctx.font = `900 ${size}px R`; const sp = size * .28, lines = [[]]; let w = 0;
  for (const x of wordsOf(s)) { const m = ctx.measureText(x).width; if (w && w + sp + m > max) { lines.push([]); w = 0; } w += (w ? sp : 0) + m; lines[lines.length - 1].push([x, m]); }
  const lh = size * 1.32, y0 = (o.y ?? 860) - (lines.length - 1) * lh / 2; let n = 0;
  lines.forEach((L, i) => { let x = CX + (L.reduce((a, b) => a + b[1], 0) + sp * (L.length - 1)) / 2;
    for (const [z, m] of L) { const k = easeOut(prog(t, (o.start || .3) + n++ * gap, .5)), h = hot.has(bare(z));
      if (k > 0) { if (h) withAlpha(k, () => { ctx.fillStyle = o.mark || 'rgba(245,193,90,.55)'; const q = easeOut(prog(t, (o.start || .3) + n * gap + .2, .6)), b = m + 24; rrect(x + 12 - b * q, y0 + i * lh + size * .1, Math.max(1, b * q), size * .42, 10); ctx.fill(); });
        txt(z, x, y0 + i * lh + 26 * (1 - k), size, h ? (o.hotCol || RED) : (o.col || INK), { align: 'right', alpha: k }); }
      x -= m + sp; } });
  return (o.start || .3) + n * gap + .6;
}
const night = () => { ctx.fillStyle = NIGHT; ctx.fillRect(0, 0, W, H); };
// 12. מילים נכנסות אחת אחת ומילת המפתח מסומנת במרקר: {text, hot:["מילה"], dark}
function words(t, p) { p.dark ? night() : bg(); wordLines(p.text, t, { hot: p.hot, size: p.size, col: p.dark ? '#fff' : INK, hotCol: p.dark ? GOLD : RED, mark: p.dark ? 'rgba(245,193,90,.22)' : undefined }); }
// 13. מילה מתחלפת במילה: {before, from, to, after} — קו על המילה הישנה, והחדשה נכנסת מתחתיה
function swap(t, p) {
  bg(); say(p.before, t, .2, 99, 560, 92); const k = easeOut(prog(t, .9, .5)), c = ease(prog(t, 2.2, .8)), up = ease(prog(t, 2.9, .7));
  ctx.font = '900 170px R'; const w = Math.min(900, ctx.measureText(p.from).width); fit(p.from, CX, 800, 170, GREY, 900, { alpha: k * (1 - .55 * c) });
  if (c > 0) { ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(CX + w / 2 + 20, 812); ctx.lineTo(CX + w / 2 + 20 - (w + 40) * c, 812); ctx.stroke(); ctx.restore(); }
  if (up > 0) fit(p.to, CX, 1050 + 60 * (1 - up), 190, RED, 900, { alpha: up }); say(p.after, t, 3.9, 99, 1290, 80);
}
// 14. הודעות בטלפון: {title, messages:[{text, me:true|false}]} עד 4. בלי שמות ובלי תמונות
function chat(t, p) {
  bg(); say(p.title, t, .1, 99, 470, 84); let y = 640;
  p.messages.forEach((m, i) => { const k = easeOut(prog(t, .7 + i * 1.5, .5)); ctx.font = '700 60px R'; const L = [''];
    for (const w of wordsOf(m.text)) { const q = L[L.length - 1] ? L[L.length - 1] + ' ' + w : w; if (ctx.measureText(q).width > 620) L.push(w); else L[L.length - 1] = q; }
    const bw = Math.max(...L.map(s => ctx.measureText(s).width)) + 90, bh = L.length * 78 + 66, x = m.me ? W - 90 - bw : 90;
    withAlpha(k, () => { ctx.translate(0, 40 * (1 - k)); ctx.save(); shade(14, 6); ctx.fillStyle = m.me ? '#2f6f73' : '#fffdf7'; rrect(x, y, bw, bh, 44); ctx.fill(); ctx.restore(); L.forEach((s, j) => txt(s, x + bw - 45, y + 72 + j * 78, 60, m.me ? '#fff' : INK, { weight: 700, align: 'right' })); });
    y += bh + 44; });
}
// 15. אור שעובר מאחד לאחד: {title, title2} — נקודה אחת נדלקת ומדליקה את כולן, לפי מרחק
function lights(t, p, D) {
  night(); const g = 5, s = 160, t0 = 1.6, span = Math.max(2, D - 4.2);
  for (let r = 0; r < g; r++) for (let c = 0; c < g; c++) { const x = CX + (c - 2) * s, y = 1020 + (r - 2) * s, d = Math.hypot(c - 2, r - 2) / Math.hypot(2, 2), k = ease(prog(t, d ? t0 + d * span : .8, .8));
    if (k > 0) { const a = ctx.createRadialGradient(x, y, 10, x, y, 105); a.addColorStop(0, `rgba(245,193,90,${.5 * k})`); a.addColorStop(1, 'rgba(245,193,90,0)'); ctx.fillStyle = a; ctx.fillRect(x - 105, y - 105, 210, 210); }
    ctx.fillStyle = '#3a4857'; ctx.beginPath(); ctx.arc(x, y, 40, 0, 7); ctx.fill(); withAlpha(k, () => { ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(x, y, 40, 0, 7); ctx.fill(); }); }
  say(p.title, t, .2, D * .55, 430, 84, '#fff'); say(p.title2, t, D * .55, 999, 430, 84, GOLD);
}
// 16. מתקרבים זה לזה: {title, title2} — עיגולי נייר מפוזרים מתקרבים ונעשים מעגל אחד
function gather(t, p, D) {
  bg(); const n = 10, SP = [[170, 660], [820, 640], [500, 800], [930, 980], [150, 1010], [640, 1130], [330, 1290], [900, 1400], [180, 1560], [590, 1540]], cols = ['#2f6f73', '#d8432f', '#eeb040', '#5b7fa6', '#8c6bb1'], T = Math.max(2, D * .45);
  for (let i = 0; i < n; i++) { const a = -PI / 2 + i * 2 * PI / n, k = ease(prog(t, 1 + i * .12, T)), sx = SP[(i * 3 + 1) % 10][0], sy = SP[(i * 3 + 1) % 10][1], x = lerp(sx, CX + 290 * Math.cos(a), k), y = lerp(sy, 1080 + 290 * Math.sin(a), k);
    withAlpha(easeOut(prog(t, i * .05, .4)), () => { shade(); ctx.fillStyle = cols[i % 5]; ctx.beginPath(); for (let q = 0; q < 40; q++) { const b = q * PI / 20, r = 78 + 2.5 * EDGE[q + i * 9]; ctx.lineTo(x + r * Math.cos(b), y + r * Math.sin(b)); } ctx.closePath(); ctx.fill(); }); }
  say(p.title, t, .2, D * .55, 430, 88); say(p.title2, t, D * .55, 999, 430, 88, RED);
}
Object.assign(STYLES, { words, swap, chat, lights, gather }); ['words', 'swap', 'chat', 'lights', 'gather'].forEach(s => CALM.add(s));
Object.assign(MIN, { words: 3, swap: 5.5, chat: 4, lights: 6, gather: 6 });
// בדיקה חברתית: זמן קריאה ואורך טקסט
function checkSocial(s, at) { const p = s.params, b = [], n = x => wordsOf(x || '').length;
  if (s.style === 'words') { if (n(p.text) > 9) b.push(at + 'עד 9 מילים בסצנה'); if (s.duration < n(p.text) * .38 + 1.8) b.push(at + 'אין מספיק זמן לקרוא'); (p.hot || []).forEach(h => { if (!wordsOf(p.text).some(w => w.replace(/[.,!?:;]/g, '') === h)) b.push(at + `המילה המודגשת "${h}" לא נמצאת במשפט`); }); }
  if (s.style === 'chat') { if (p.messages.length > 4) b.push(at + 'עד 4 הודעות'); if (s.duration < p.messages.length * 1.5 + 1.7) b.push(at + 'אין מספיק זמן לקרוא את ההודעות'); }
  return b; }
