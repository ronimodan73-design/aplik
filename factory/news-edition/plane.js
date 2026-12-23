const PLANE = { nose: 175, tail: 1820, top: 420, bot: 620, doorX: 410, groundY: 762 };
const WINX = i => 500 + i * (1140 / 33);
const boardStart = i => -2.5 + i * 0.3;          // מתי כל תלמיד מתחיל ללכת
const WALK = 4.5, CLIMB = 1.4;
const boardTime = i => boardStart(i) + WALK + CLIMB; // מתי נכנס בדלת ומדליק חלון
const STAIR_TOP = [455, 590], STAIR_BOT = [700, 762];

function fuselagePath(c) {
  const P = PLANE;
  c.beginPath();
  c.moveTo(330, P.top);
  c.lineTo(1580, P.top);
  c.bezierCurveTo(1690, P.top + 4, 1780, 440, 1830, 468);
  c.lineTo(1828, 500);
  c.bezierCurveTo(1760, 540, 1640, 612, 1500, P.bot);
  c.lineTo(330, P.bot);
  c.bezierCurveTo(240, P.bot, 178, 590, P.nose, 540);
  c.bezierCurveTo(180, 480, 250, P.top, 330, P.top);
  c.closePath();
}
function drawPlane(c, u) {
  const P = PLANE;
  // הגה כיוון (זנב)
  let g = c.createLinearGradient(0, 200, 0, 470); g.addColorStop(0, '#1b2a5c'); g.addColorStop(1, '#2d3f7a');
  c.fillStyle = g; c.beginPath(); c.moveTo(1590, P.top + 2); c.lineTo(1735, 205); c.lineTo(1815, 205); c.lineTo(1800, 455); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(200,215,255,0.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(1735, 205); c.lineTo(1815, 205); c.stroke();
  txt(c,CFG.plane_tail,1752,360,{size:62,w:700,color:'#f0c25a'});
  // גוף
  fuselagePath(c);
  g = c.createLinearGradient(0, P.top, 0, P.bot);
  g.addColorStop(0, '#eef1f8'); g.addColorStop(0.35, '#cdd3e0'); g.addColorStop(0.75, '#8b92a6'); g.addColorStop(1, '#3f4556');
  c.fillStyle = g; c.fill();
  c.save(); fuselagePath(c); c.clip();
  c.fillStyle = '#1b2a5c'; c.fillRect(150, 556, 1700, 16);
  c.fillStyle = '#d9a53c'; c.fillRect(150, 575, 1700, 4);
  c.restore();
  c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(330, P.top + 1.5); c.lineTo(1580, P.top + 1.5); c.stroke();
  txt(c,CFG.plane_side,1190,452,{size:44,w:700,color:'#1b2a5c'});
  // חלונות קוקפיט
  c.fillStyle = '#141a2e';
  c.beginPath(); c.moveTo(212, 486); c.lineTo(236, 468); c.lineTo(262, 468); c.lineTo(258, 488); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(268, 468); c.lineTo(300, 466); c.lineTo(300, 488); c.lineTo(264, 488); c.closePath(); c.fill();
  // חלונות נוסעים: כל חלון נדלק עם תמונת התלמיד שעלה
  for (let i = 0; i < 34; i++) {
    const x = WINX(i), y = 490, w = 20, h = 30;
    const lit = ss(boardTime(i), boardTime(i) + 0.45, u);
    c.save(); c.beginPath(); c.roundRect(x - w / 2, y, w, h, 9); c.clip();
    c.fillStyle = '#1a2238'; c.fillRect(x - w / 2, y, w, h);
    if (lit > 0) {
      c.globalAlpha = lit; c.fillStyle='#ffd58a';c.fillRect(x-w/2,y,w,h);
      c.fillStyle = 'rgba(255,190,110,0.28)'; c.fillRect(x - w / 2, y, w, h);
    }
    c.globalAlpha = 1; c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(x - w / 2, y, w * 0.35, h);
    c.restore();
    
  }
  // דלת
  const dx = P.doorX - 30, dy = 455, dw = 60, dh = 135;
  const close = ss(14.6, 15.3, u);
  c.fillStyle = '#2b1d10'; c.beginPath(); c.roundRect(dx, dy, dw, dh, 12); c.fill();
  const dg = c.createLinearGradient(0, dy, 0, dy + dh); dg.addColorStop(0, '#ffd99a'); dg.addColorStop(1, '#c07a2e');
  c.fillStyle = dg; c.globalAlpha = 0.9 * (1 - close); c.beginPath(); c.roundRect(dx + 5, dy + 5, dw - 10, dh - 10, 9); c.fill(); c.globalAlpha = 1;
  if (close > 0) { c.fillStyle = '#c3c9d6'; c.beginPath(); c.roundRect(dx + lerp(-50, 0, close), dy, dw, dh, 12); c.save(); c.clip(); c.fillRect(dx - 60, dy, dw + 60, dh); c.restore(); }
  c.strokeStyle = 'rgba(40,45,60,0.6)'; c.lineWidth = 2; c.beginPath(); c.roundRect(dx, dy, dw, dh, 12); c.stroke();
  // כנף ומנוע
  g = c.createLinearGradient(0, 595, 0, 700); g.addColorStop(0, '#b9c0cf'); g.addColorStop(1, '#5d6476');
  c.fillStyle = g; c.beginPath(); c.moveTo(820, 598); c.lineTo(1230, 606); c.lineTo(1010, 688); c.lineTo(930, 690); c.closePath(); c.fill();
  g = c.createLinearGradient(0, 630, 0, 712); g.addColorStop(0, '#d5dae4'); g.addColorStop(0.5, '#9aa1b2'); g.addColorStop(1, '#4b5162');
  c.fillStyle = g; c.beginPath(); c.roundRect(880, 632, 190, 78, 36); c.fill();
  c.fillStyle = '#10131c'; c.beginPath(); c.ellipse(892, 671, 14, 36, 0, 0, 6.29); c.fill();
  c.fillStyle = '#1b2a5c'; c.fillRect(980, 632, 8, 78);
  // גלגלים
  c.strokeStyle = '#3a3f4d'; c.lineWidth = 9;
  for (const [gx, gy] of [[300, P.bot - 6], [1060, P.bot + 60]]) { c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx, P.groundY - 22); c.stroke(); }
  for (const wx of [292, 1042, 1080]) { c.fillStyle = '#0b0c10'; c.beginPath(); c.arc(wx, P.groundY - 22, 22, 0, 6.29); c.fill(); c.fillStyle = '#5b606c'; c.beginPath(); c.arc(wx, P.groundY - 22, 8, 0, 6.29); c.fill(); }
}
