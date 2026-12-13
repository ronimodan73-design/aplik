// משחק אוטומטי באפליקציה הבנויה (mean2/app.html) בתוך DOM מינימלי: כל הרמות, תשובות נכונות ושגויות
const fs = require('fs'), vm = require('vm'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '../app.html'), 'utf8');
const VOID = new Set(['img', 'br', 'input', 'meta', 'link', 'hr']);
class El {
  constructor(tag) { this.tag = tag; this.attrs = {}; this.children = []; this.parent = null; this.style = { setProperty() {} }; this._text = null; this.scrollTop = 0; }
  get classList() { const e = this; const get = () => (e.attrs.class || '').split(/\s+/).filter(Boolean); const set = a => e.attrs.class = a.join(' ');
    return { add: (...c) => set([...new Set(get().concat(c))]), remove: (...c) => set(get().filter(x => !c.includes(x))), contains: c => get().includes(c), toggle: (c, f) => { const has = get().includes(c); const want = f === undefined ? !has : !!f; want ? set([...new Set(get().concat([c]))]) : set(get().filter(x => x !== c)); return want; } }; }
  get className() { return this.attrs.class || ''; } set className(v) { this.attrs.class = v; }
  get id() { return this.attrs.id; }
  get dataset() { const e = this; return new Proxy({}, { get: (_, k) => e.attrs['data-' + k.replace(/[A-Z]/g, m => '-' + m.toLowerCase())], set: (_, k, v) => { e.attrs['data-' + k] = String(v); return true; } }); }
  get hidden() { return 'hidden' in this.attrs; } set hidden(v) { if (v) this.attrs.hidden = ''; else delete this.attrs.hidden; }
  get disabled() { return 'disabled' in this.attrs; } set disabled(v) { if (v) this.attrs.disabled = ''; else delete this.attrs.disabled; }
  setAttribute(k, v) { this.attrs[k] = String(v); } getAttribute(k) { return this.attrs[k]; }
  appendChild(c) { if (c.parent) c.remove(); c.parent = this; this.children.push(c); return c; }
  insertBefore(c, ref) { if (c.parent) c.remove(); c.parent = this; const i = ref ? this.children.indexOf(ref) : -1; if (i < 0) this.children.push(c); else this.children.splice(i, 0, c); return c; }
  remove() { if (this.parent) { this.parent.children = this.parent.children.filter(x => x !== this); this.parent = null; } }
  set innerHTML(h) { this.children.forEach(c => c.parent = null); this.children = []; parseInto(this, String(h)); }
  get innerHTML() { return this.children.map(ser).join(''); }
  set textContent(t) { this.children = []; const n = new El('#text'); n._text = String(t); n.parent = this; this.children.push(n); }
  get textContent() { return this.tag === '#text' ? this._text : this.children.map(c => c.textContent).join(''); }
  getBoundingClientRect() { return { left: 10, top: 10, width: 10, height: 10 }; }
  get offsetWidth() { return 10; }
  closest(sel) { let e = this; while (e && e.tag !== '#doc') { if (e.tag !== '#text' && matches(e, sel)) return e; e = e.parent; } return null; }
  querySelectorAll(sel) { const out = []; const walk = n => n.children.forEach(c => { if (c.tag !== '#text') { if (matches(c, sel)) out.push(c); walk(c); } }); walk(this); return out; }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
}
function ser(n) { if (n.tag === '#text') return n._text; const a = Object.entries(n.attrs).map(([k, v]) => ` ${k}="${v}"`).join(''); return `<${n.tag}${a}>` + (VOID.has(n.tag) ? '' : n.children.map(ser).join('') + `</${n.tag}>`); }
function parseInto(root, h) {
  const re = /<!--[\s\S]*?-->|<\/([a-zA-Z0-9]+)\s*>|<([a-zA-Z0-9]+)((?:\s+[^\s=>\/]+(?:="[^"]*")?)*)\s*\/?>|([^<]+)/g;
  let m, cur = root;
  while ((m = re.exec(h))) {
    if (m[0].startsWith('<!--')) continue;
    if (m[1]) { let e = cur; while (e && e !== root && e.tag !== m[1].toLowerCase()) e = e.parent; if (e && e !== root) cur = e.parent; continue; }
    if (m[2]) { const el = new El(m[2].toLowerCase()); const ar = /([^\s=>\/]+)(?:="([^"]*)")?/g; let a; while ((a = ar.exec(m[3] || ''))) el.attrs[a[1]] = a[2] === undefined ? '' : a[2]; cur.appendChild(el); if (!VOID.has(el.tag) && !m[0].endsWith('/>')) cur = el; continue; }
    if (m[4]) { const t = new El('#text'); t._text = m[4]; cur.appendChild(t); }
  }
}
function simple(e, s) {
  const parts = s.match(/^[a-z0-9]+|#[\w-]+|\.[\w-]+|\[[^\]]+\]/gi) || [];
  if (parts.join('') !== s) throw new Error('selector unsupported: ' + s);
  return parts.every(p => {
    if (p[0] === '#') return e.attrs.id === p.slice(1);
    if (p[0] === '.') return (e.attrs.class || '').split(/\s+/).includes(p.slice(1));
    if (p[0] === '[') { const mm = p.slice(1, -1).match(/^([^=]+)(?:="?([^"]*)"?)?$/); return mm[2] === undefined ? mm[1] in e.attrs : e.attrs[mm[1]] === mm[2]; }
    return e.tag === p.toLowerCase();
  });
}
function matches(e, sel) { return sel.split(',').some(alt => { const ch = alt.trim().split(/\s+/); if (!simple(e, ch[ch.length - 1])) return false; let p = e.parent, i = ch.length - 2; while (i >= 0 && p) { if (p.tag !== '#doc' && simple(p, ch[i])) i--; p = p.parent; } return i < 0; }); }

// --- בונים מסמך מה־body ---
const doc = new El('#doc'); const htmlEl = new El('html'); doc.appendChild(htmlEl);
const body = new El('body'); htmlEl.appendChild(body);
const bodyHtml = html.slice(html.indexOf('<body>') + 6, html.indexOf('<script>/*') > 0 ? html.indexOf('<script>/*') : html.lastIndexOf('<script'));
parseInto(body, bodyHtml.replace(/<script[\s\S]*?<\/script>/g, ''));
let clickFns = [], Q = [];
doc.documentElement = htmlEl; doc.body = body;
doc.addEventListener = (t, f) => { if (t === 'click') clickFns.push(f); };
doc.createElement = t => new El(t);
const store = {};
const ctx = {
  document: doc, console, Math, Date, JSON, Object, Array, String, Number, Proxy, Set, parseInt, isFinite,
  localStorage: { getItem: k => store[k] || null, setItem: (k, v) => store[k] = String(v) },
  location: { hash: '#open' }, navigator: {}, innerWidth: 390, innerHeight: 844, confirm: () => true,
  performance: { now: () => Date.now() }, setTimeout: f => { Q.push(f); return Q.length; }, clearTimeout() {}, setInterval: () => 1, clearInterval() {},
  requestAnimationFrame: f => Q.push(() => f(Date.now() + 1e7))
};
ctx.window = ctx; vm.createContext(ctx);
const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
scripts.forEach((s, i) => vm.runInContext(s, ctx, { filename: 'script' + i + '.js' }));
const $ = s => doc.querySelector(s);
function flush() { let n = 0; while (Q.length) { if (n++ > 5000) throw new Error('timer loop'); Q.shift()(); } }
function click(el) { if (!el) throw new Error('click on null'); clickFns.forEach(f => f({ target: el })); if (el.onclick) el.onclick({ target: el }); flush(); }
const BAD = /undefined|NaN|\bnull\b|Infinity|\[object|×/;
let checks = 0, errsSeen = 0, reveals = 0, sortsWrong = 0;
function scan(where) { const h = $('#view').innerHTML + $('#sheet').innerHTML; checks++; if (BAD.test(h.replace(/data:[^"]+/g, ''))) { const i = h.search(BAD); throw new Error(where + ': bad text …' + h.slice(Math.max(0, i - 120), i + 60)); }
  if (!$('#ttl').textContent.includes('נושא: ממוצע, חציון, שכיח ושכיחות יחסית')) throw new Error('topic missing'); if (!$('#credit').textContent.includes('ערכה: רוני מודן · שחקים')) throw new Error('credit missing'); }
const rnd = (() => { let a = 12345; return () => { a = (a * 1103515245 + 12345) % 2147483648; return a / 2147483648; }; })();

flush(); scan('home');
if (!$('#view').innerHTML.includes('דסק השכר')) throw new Error('home not rendered');
const APP = ctx.__APP;
for (let round = 0; round < 6; round++) for (let lv = 1; lv <= 4; lv++) {
  click($('[data-lv="' + lv + '"]')); scan('start');
  let guard = 0;
  while (APP.state() && guard++ < 400) {
    const S = APP.state(), st = S.q.steps[S.si];
    scan(`L${lv} q${S.qi} s${S.si} ${S.q.tpl}`);
    const sheetOn = $('#sheet').classList.contains('on');
    if (sheetOn) {
      const nx = $('#sheet [data-a="next"]'), rt = $('#sheet [data-a="retry"]'), rv = $('#sheet [data-a="reveal"]');
      if (rt && rnd() < .15) { click($('#sheet [data-a="why"]')); click($('#sheet [data-a="ex"]')); if (!$('#ax')) throw new Error('no animated explanation'); scan('example'); click($('#ax .x')); continue; }
      if (nx) { click(nx); continue; } if (rv) { reveals++; click(rv); continue; } if (rt) { click(rt); continue; }
      throw new Error('sheet without action');
    }
    if (st.k === 'choice') {
      const wrongI = st.o.map((o, i) => o.ok ? -1 : i).filter(i => i >= 0);
      const okI = st.o.findIndex(o => o.ok);
      const i = (rnd() < .3 && S.errs < 2) ? wrongI[Math.floor(rnd() * wrongI.length)] : okI;
      if (i !== okI) errsSeen++;
      const ob = $('#dock [data-o="' + i + '"]'); clickFns.forEach(f => f({ target: ob }));
      if (i === okI && !ob.classList.contains('right')) throw new Error('right not marked');
      if (i !== okI && !$('#sheet').classList.contains('on')) throw new Error('no feedback sheet on wrong answer');
      flush();
    } else if (st.k === 'sort') {
      const rs = S.rs; const rest = rs.order.slice(rs.sortedN); const mn = Math.min(...rest.map(j => rs.list[j].cur));
      let pick = rest.find(j => rs.list[j].cur === mn);
      if (rnd() < .2) { const w = rest.find(j => rs.list[j].cur !== mn); if (w !== undefined) { pick = w; sortsWrong++; } }
      if (S.sortErr >= 3 && rnd() < .5) { click($('#dock [data-a="autosort"]')); continue; }
      click($('#rows [data-r="' + pick + '"]'));
    } else if (st.k === 'tap') {
      const rs = S.rs, L = rs.list, srt = L.map((_, j) => j).sort((a, b) => L[a].cur - L[b].cur || rs.order.indexOf(a) - rs.order.indexOf(b)), n = srt.length;
      let target;
      if (st.want === 'mode') target = rnd() < .25 ? srt.find(j => L[j].cur !== st.c.ans) : srt.find(j => L[j].cur === st.c.ans);
      else if (st.want === 'mid') target = rnd() < .25 ? srt[0] : srt[(n - 1) / 2];
      else { const ms = [srt[n / 2 - 1], srt[n / 2]].filter(j => !S.picks.includes(j)); target = rnd() < .2 ? srt[n - 1] : ms[0]; }
      click($('#rows [data-r="' + target + '"]'));
    }
    if (rnd() < .05 && !$('#sheet').classList.contains('on')) { click($('#dock [data-a="ex"]')); if (!$('#ax')) throw new Error('no animated explanation'); for (let k = 0; k < 9 && $('#ax'); k++) { scan('ex2'); click($('#ax .nx')); } if ($('#ax')) throw new Error('explanation did not close'); }
  }
  if (APP.state()) throw new Error('session did not finish L' + lv);
  scan('summary'); if (!$('#view').innerHTML.includes('סיכום משמרת')) throw new Error('no summary');
  click($('#view [data-a="home"]'));
}
// גם עם שעון והצלילים כבויים
click($('[data-a="timer"]')); click($('[data-a="sound"]'));
click($('[data-lv="1"]')); const S1 = APP.state(); if (!S1 || !$('#tb')) throw new Error('timer bar missing'); click($('#back'));
console.log('playthrough OK · screens scanned:', checks, '· wrong answers tried:', errsSeen, '· reveals:', reveals, '· wrong sort taps:', sortsWrong, '· balance:', APP.P.bal);
