// =====================================================================
//  גרסה 8 – "ח3 · חנוכה" לפי ההוראות של רוני (2.12.2026, ראו OPENING-SPEC.md)
//  כותרת → מהדורת חדשות (רוני ולביא מגישים, מבזק) → סיום מהדורה →
//  כרטיס עלייה → עלייה למטוס → המראה → חנוכייה (שמש + 2 תמונות, 3 לכל נר, פסיפס) → רוני שרה
//  מופעל רק כש-CUT=v8. גרסה 7 נשארת כמו שהיא.
// =====================================================================
(function () {
  const V8 = { TITLE: 6.0, NEWS_END: 22.6, PRE: 26.0, STORY_FROM: 7.0, SING: 10.0 };
  const STORY_END = T.end + BLEN;                       // סוף הסיפור בזמן-סיפור
  V8.DUR = V8.PRE + (STORY_END - V8.STORY_FROM) + V8.SING;
  const SHAM = [[48.7, 51.5], [51.3, 54.1]];            // שתי תמונות השמש (זמן-סיפור)
  const ANCH = [];                                       // 0 = רוני, 1 = לביא
  const SHP = [];

  const baseInit = window.init, baseFrame = window.renderFrame;

  function anchorPlaceholder(i) {
    const { c, x } = placeholder(400, 400, '', '', i ? 215 : 340);
    x.fillStyle = 'rgba(255,235,200,0.5)';
    x.beginPath(); x.arc(200, 165, 70, 0, 6.29); x.fill();
    x.beginPath(); x.ellipse(200, 360, 130, 100, 0, Math.PI, 0); x.fill();
    txt(x, i ? 'לביא' : 'רוני', 200, 330, { size: 54, w: 700, color: '#1d1420' });
    return c;
  }
  function shamashPlaceholder(i) {
    const { c, x } = placeholder(1200, 800, '', '', 40);
    txt(x, 'כאן תיכנס תמונה', 600, 360, { size: 64, w: 500, color: '#fbe8c8' });
    txt(x, `השמש · תמונה ${i + 1}`, 600, 460, { size: 42, w: 300, color: 'rgba(251,232,200,0.75)' });
    return c;
  }

  window.init = async function (cfg, scale) {
    const d = await baseInit(cfg, scale);
    if (CFG.cut !== 'v8') return d;
    const V = CFG.v8 || {};
    CFG.newsHeadlines = V.headlines || CFG.newsHeadlines;
    CFG.ticker = V.ticker || CFG.ticker;
    CFG.menorahLine = '';                                // במקום השורה – שתי תמונות השמש
    CFG.lowerThirds = (CFG.lowerThirds || []).filter(l => l.t > 30);   // הכתוביות של הפתיח הישן יוצאות
    const ap = CFG.anchorPhotos || [], sp = CFG.shamashPhotos || [];
    for (let i = 0; i < 2; i++) ANCH[i] = (ap[i] && await loadImage(ap[i])) || anchorPlaceholder(i);
    for (let i = 0; i < 2; i++) SHP[i] = (sp[i] && await loadImage(sp[i])) || shamashPlaceholder(i);
    window.drawAnchors = drawAnchors;
    return V8.DUR;
  };

  // ---------- שני המגישים מאחורי השולחן ----------
  function anchor(c, x, img, suit, u, k) {
    const sway = Math.sin(u * 0.9 + k * 2) * 4, nod = Math.sin(u * 2.3 + k) * 2;
    c.save(); c.translate(x + sway, 0);
    // גוף (חליפה)
    const g = c.createLinearGradient(0, 600, 0, 820); g.addColorStop(0, suit[0]); g.addColorStop(1, suit[1]);
    c.fillStyle = g; c.beginPath();
    c.moveTo(-150, 820); c.lineTo(-140, 650); c.quadraticCurveTo(-130, 605, -70, 598); c.lineTo(70, 598);
    c.quadraticCurveTo(130, 605, 140, 650); c.lineTo(150, 820); c.closePath(); c.fill();
    c.fillStyle = '#f1ece4'; c.beginPath(); c.moveTo(-34, 598); c.lineTo(0, 670); c.lineTo(34, 598); c.closePath(); c.fill();   // צווארון
    c.fillStyle = RED; c.beginPath(); c.arc(-82, 660, 9, 0, 6.29); c.fill();                                                    // מיקרופון דש
    // ראש = תמונה עגולה
    const hy = 510 + nod, r = 86;
    c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 30;
    c.fillStyle = '#e8c06a'; c.beginPath(); c.arc(0, hy, r + 6, 0, 6.29); c.fill(); c.shadowColor = 'transparent';
    c.save(); c.beginPath(); c.arc(0, hy, r, 0, 6.29); c.clip(); coverDraw(c, img, -r, hy - r, r * 2, r * 2, 1, 0.5, 0.4); c.restore();
    c.restore();
  }
  function drawAnchors(c, u) {
    if (CFG.cut !== 'v8') return;
    // לוגו על קיר הווידאו
    c.save(); c.globalAlpha *= 0.9;
    newsLogo(c, W / 2, 250, 0.42, u, 1);
    txt(c, 'מהדורת חנוכה', W / 2, 345, { size: 44, f: 'serif', w: 700, color: '#e9f0ff', glow: 'rgba(90,150,255,0.8)', blur: 20 });
    c.restore();
    anchor(c, W / 2 + 250, ANCH[0], ['#7a1630', '#3a0a18'], u, 0);   // רוני – מימין
    anchor(c, W / 2 - 250, ANCH[1], ['#1b2f66', '#0a1430'], u, 1);   // לביא – משמאל
  }
  function third(c, d, dur, title, sub) {
    if (d < 0 || d > dur) return;
    const a = win(d, 0, dur, 0.4, 0.4), k = eo(d / 0.6), x = lerp(W + 40, W - 80, k);
    c.save(); c.globalAlpha = a;
    c.fillStyle = RED; c.beginPath(); c.roundRect(x - 640, 640, 640, 70, 6); c.fill();
    c.fillStyle = 'rgba(7,19,48,0.92)'; c.beginPath(); c.roundRect(x - 640, 710, 640, 52, 6); c.fill();
    txt(c, title, x - 30, 676, { size: 42, w: 700, color: '#fff', align: 'right' });
    txt(c, sub, x - 30, 737, { size: 30, w: 400, color: '#cfe0ff', align: 'right' });
    c.restore();
  }

  // ---------- 1. כותרת פתיחה ----------
  function sceneTitle(c, t) {
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    c.save(); c.globalAlpha = win(t, 0, V8.TITLE + 0.3, 1.2, 0.4); c.translate(-t * 10, 0); c.drawImage(A.bokeh, -60, 0, W + 120, H); c.restore();
    c.globalCompositeOperation = 'lighter';
    sprite(c, A.glowWarm, W / 2, H / 2 - 40, 900, 0.22 * win(t, 0.3, V8.TITLE, 1.5, 0.4));
    for (let i = 0; i < 9; i++) {           // 9 נקודות אור – כמו חנוכייה
      const x = W / 2 + (i - 4) * 120, y = H / 2 + 200 - (i === 4 ? 40 : 0), on = ss(1.2 + i * 0.25, 1.5 + i * 0.25, t);
      sprite(c, A.glowGold, x, y, 70, 0.9 * on * (1 - ss(V8.TITLE - 0.4, V8.TITLE, t)));
      sprite(c, A.glowWhite, x, y, 16, on * (1 - ss(V8.TITLE - 0.4, V8.TITLE, t)));
    }
    c.globalCompositeOperation = 'source-over';
    const k = eo((t - 0.4) / 1.4), a = win(t, 0.4, V8.TITLE, 0.6, 0.35);
    txt(c, CFG.className, W / 2, H / 2 - 90, { size: lerp(150, 220, k), f: 'serif', w: 700, color: '#fff1d6', glow: 'rgba(255,170,60,0.85)', blur: 50, a });
    reveal(c, 'חנוכה', W / 2, H / 2 + 70, { size: 96, f: 'serif', w: 700, color: '#ffc861', glow: 'rgba(255,150,40,0.7)', blur: 30 }, t, 1.1, V8.TITLE);
    reveal(c, `${CFG.hebrewDate || ''} · בית ספר שחקים`.replace(/^ · /, ''), W / 2, H / 2 + 300, { size: 36, w: 400, color: '#f3d58a', ls: 6 }, t, 2.2, V8.TITLE);
  }

  // ---------- 2. מהדורת החדשות ----------
  function sceneNewsV8(c, t) {
    const u = t - V8.TITLE;                 // זמן מתחילת המהדורה
    newsBg(c, t);
    if (u < 2.4) {                          // סטינג לוגו
      const pop = u < 1.0 ? eo(u / 1.0) : 1;
      newsLogo(c, W / 2, H / 2 - 30, lerp(0.4, 1.15, pop), t, win(u, 0, 2.4, 0.15, 0.5));
      if (u < 0.45) { c.fillStyle = `rgba(255,255,255,${0.85 * (1 - u / 0.45)})`; c.fillRect(0, 0, W, H); }
    }
    const su = t - 3.1;                     // זמן פנימי של האולפן (מתחיל ב-4.6)
    if (t >= 7.7) studio(c, su, win(t, 7.7, V8.NEWS_END, 0.5, 0.6));
    if (t >= 8) newsLogo(c, 200, 70, 0.26, t, win(t, 8, V8.NEWS_END, 0.4, 0.6));
    third(c, t - 9.0, 4.0, 'רוני מודן', 'מגישת המהדורה · מחנכת ח3');
    third(c, t - 13.2, 4.0, 'לביא', 'עוזר הקריינות · ח3');
    lowerTicker(c, t, win(t, 8, V8.NEWS_END, 0.5, 0.6));
  }
  // ---------- 3. סיום המהדורה ----------
  function sceneNewsOut(c, t) {
    const u = t - V8.NEWS_END;
    newsBg(c, t);
    const k = eio(u / 2.6);
    newsLogo(c, W / 2, H / 2 - 40, lerp(1.1, 0.75, k), t, win(u, 0, 3.4, 0.4, 0.7));
    reveal(c, 'המהדורה תימשך אחרי ההמראה', W / 2, H / 2 + 120, { size: 52, f: 'serif', w: 700, color: '#e9f0ff' }, u, 0.5, 3.3);
    c.fillStyle = `rgba(0,0,0,${ss(V8.PRE - 0.9, V8.PRE, t)})`; c.fillRect(0, 0, W, H);
  }

  // ---------- שתי תמונות השמש ----------
  function shamashOverlay(tg) {
    if (tg < SHAM[0][0] || tg > SHAM[1][1]) return;
    const c = ctx;
    c.fillStyle = `rgba(4,5,14,${0.45 * win(tg, SHAM[0][0], SHAM[1][1], 0.6, 0.6)})`; c.fillRect(0, 0, W, H);
    reveal(c, 'השמש', W / 2, 110, { size: 38, w: 300, color: '#e9c97e', ls: 10 }, tg, SHAM[0][0], SHAM[1][1] - 0.2);
    SHP.forEach((img, i) => {
      const [a0, a1] = SHAM[i], a = win(tg, a0, a1, 0.6, 0.6); if (a <= 0) return;
      const p = clamp((tg - a0) / (a1 - a0)), dir = i ? 1 : -1, ar = img.width / img.height;
      let h = ar < 1 ? 720 : 640, w = h * ar; if (w > 1200) { w = 1200; h = w / ar; }
      photoCard(c, img, W / 2 + dir * lerp(30, -30, p), H / 2 - 20, w, h, dir * lerp(0.03, 0.012, p), lerp(1.0, 1.08, p), a);
    });
  }
  // ---------- 4. רוני שרה (סוף) ----------
  function sceneSing(c, u) {
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    reveal(c, 'בידור בטיסה: הקברניטית שרה.', W / 2, H / 2 - 60, { size: 64, f: 'serif', w: 700, color: '#fff4dc' }, u, 0.4, 3.6);
    reveal(c, 'הפעם... דווקא ביקשנו.', W / 2, H / 2 + 60, { size: 64, f: 'serif', w: 700, color: '#ffc861', glow: 'rgba(255,150,40,0.6)', blur: 24 }, u, 1.6, 3.6);
    const a = win(u, 3.8, V8.SING, 0.6, 0.8);
    if (a > 0) {
      const { c: ph } = placeholder(1200, 680, '', '', 330);
      txt(ph.getContext('2d'), 'כאן ייכנס הסרטון של רוני שרה 🎤', 600, 340, { size: 60, w: 500, color: '#fbe8c8' });
      photoCard(c, ph, W / 2, H / 2, 1200, 680, 0, 1, a);
    }
  }

  window.renderFrame = function (T0) {
    if (CFG.cut !== 'v8') return baseFrame(T0);
    ctx.setTransform(S, 0, 0, S, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if (T0 < V8.TITLE) { sceneTitle(ctx, T0); post(T0); return; }
    if (T0 < V8.NEWS_END) { sceneNewsV8(ctx, T0); post(T0); return; }
    if (T0 < V8.PRE) { sceneNewsOut(ctx, T0); post(T0); return; }
    const tg = V8.STORY_FROM + (T0 - V8.PRE);
    if (tg < STORY_END) {
      renderStory(tg);
      ctx.setTransform(S, 0, 0, S, 0, 0); ctx.globalAlpha = 1;
      shamashOverlay(tg >= BOARD0 + BLEN ? tg - BLEN : -1);
      lowerThirds(ctx, tg);
      for (const [a, b] of CFG.tickerFrom || []) { const al = win(tg, a, b, 0.6, 0.6); if (al > 0) lowerTicker(ctx, tg, al); }
      const fi = 1 - ss(V8.PRE, V8.PRE + 0.9, T0);
      if (fi > 0) { ctx.fillStyle = `rgba(0,0,0,${fi})`; ctx.fillRect(0, 0, W, H); }
      return;
    }
    sceneSing(ctx, T0 - V8.PRE - (STORY_END - V8.STORY_FROM)); post(T0);
  };
  window.V8 = V8;
})();
