/* מנוע המצגות המונפשות של רוני: PowerPoint עם אנימציות אמיתיות.
   רץ בדפדפן (מחולל באתר aplik) וגם ב-Node (לבדיקות). אין בו בינה מלאכותית: כל המספרים מחושבים בקוד.
   קואורדינטות: רשת 1920×1080 פיקסלים (1px = 0.5pt). ערכה: רוני מודן · שחקים */
(function (root) {
  function makeEngine(PptxGenJS, JSZip) {
    const IN = v => +(v / 144).toFixed(4);
    const C = {
      bg: '0F1B2D', panel: '18263C', panel2: '22344F', ink: 'F5F1E8', soft: 'B9C3D6', gold: 'FFD166',
      x: '4CC9F0', y: 'FF9F1C', line: '2EC4B6', pt: 'FF5D8F', grid: '2A3A56', axis: 'D8DEE9',
      bad: 'FF6B6B', ok: '2EC4B6', purple: 'B388FF'
    };
    const FONT = 'Arial';
    const MINUS = '−', LRM = '‎';
    const num = v => (v < 0 ? LRM + MINUS + Math.abs(v) + LRM : String(v));   // מינוס תקין גם בתוך עברית

    // ---------- אקראיות עם זרע (אותו זרע = אותה מצגת) ----------
    function rng(seed) {
      let a = seed >>> 0;
      const r = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      r.int = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
      r.pick = arr => arr[Math.floor(r() * arr.length)];
      return r;
    }

    // ---------- טקסט: ריצות צבעוניות ----------
    // ביטוי מתמטי בתוך משפט עברי נעטף בסימני כיווון (LRM) כדי שלא יתהפך
    const MATHRE = /[0-9A-Za-z_(\u2212][0-9A-Za-z_·=+\u2212:<>(), .\-]*[0-9A-Za-z_)]/g;
    const fixBidi = t => t.replace(MATHRE, m => /[=·+\u2212:<>,]/.test(m) ? '\u200E' + m + '\u200E' : m);
    function runs(x, base, rtl) {
      if (!Array.isArray(x)) x = [x];
      return x.map(r => {
        if (typeof r === 'string') r = [r];
        let [text, color, bold] = r;
        if (rtl) text = fixBidi(text);
        return { text, options: { color: color || base.color, bold: bold === undefined ? base.bold : bold } };
      });
    }

    class Deck {
      constructor(title) {
        // בלי PptxGenJS (בנגן הקישור לתלמידים) – רק מודל לציור בדפדפן
        this.p = PptxGenJS ? new PptxGenJS() : { addSlide: () => ({ addText() {}, addShape() {} }), ShapeType: {} };
        this.p.layout = 'LAYOUT_WIDE';
        this.p.rtlMode = true;
        this.p.title = title; this.p.author = 'רוני מודן'; this.p.company = 'שחקים';
        this.slides = [];
      }
      slide(opt = {}) {
        const s = this.p.addSlide();
        s.background = { color: opt.bg || C.bg };
        const S = new Slide(this, s, this.slides.length + 1, opt);
        S.bg = opt.bg || C.bg;
        this.slides.push(S);
        if (opt.footer !== false) {
          S.txt(60, 1010, 700, 50, 'ערכה: רוני מודן · שחקים', { size: 13, color: C.soft, align: 'left', anim: null });
          if (opt.label) S.txt(1160, 1010, 700, 50, opt.label, { size: 13, color: C.soft, anim: null });
        }
        return S;
      }
      async build(outputType) {
        const buf = await this.p.write({ outputType: 'arraybuffer' });
        const zip = await JSZip.loadAsync(buf);
        for (const S of this.slides) {
          const f = `ppt/slides/slide${S.idx}.xml`;
          let xml = await zip.file(f).async('string');
          const ids = {};
          xml.replace(/<p:cNvPr id="(\d+)" name="([^"]+)"/g, (m, id, name) => { ids[name] = id; return m; });
          xml = xml.split('<p:sp>').map(seg => {
            const m = seg.match(/name="([^"]+)"/);
            if (!m || S.ltr.has(m[1])) return seg;
            return seg.replace(/<a:pPr (?![^>]*rtl=)/g, '<a:pPr rtl="1" ');
          }).join('<p:sp>');
          const add = transitionXml(S.trans) + timingXml(S.anims, ids);
          xml = xml.replace('</p:clrMapOvr>', '</p:clrMapOvr>' + add);
          zip.file(f, xml);
        }
        Object.keys(zip.files).filter(k => zip.files[k] && zip.files[k].dir).forEach(k => delete zip.files[k]);
        return zip.generateAsync({ type: outputType || 'blob', compression: 'DEFLATE' });
      }
    }

    class Slide {
      constructor(deck, s, idx, opt) {
        this.deck = deck; this.s = s; this.idx = idx; this.k = 0; this.anims = []; this.ltr = new Set(); this.model = []; this.narr = {};
        this.trans = opt.trans || 'fade'; this.cur = 0;           // cur = שלב (0 = אוטומטי בכניסה, 1.. = לחיצות)
      }
      nm() { return `r${this.idx}_${++this.k}`; }
      // אנימציה: kind = fade|rise|zoom|left|right|wipe|pulse ; step: מספר הלחיצה (0 = מיד)
      a(name, kind, o = {}) {
        if (!name || kind === null) return name;
        this.anims.push({ name, kind, step: o.step === undefined ? this.cur : o.step, delay: o.delay || 0, dur: o.dur || 500, dir: o.dir });
        return name;
      }
      txt(x, y, w, h, text, o = {}) {
        const name = this.nm();
        const base = { color: o.color || C.ink, bold: !!o.bold };
        if (o.rtl === false) this.ltr.add(name);
        const rr = runs(text, base, o.rtl !== false);
        this.model.push({ t: 'txt', name, x, y, w, h, runs: rr, size: o.size || 28, align: o.align || 'right', valign: o.valign || 'top', rtl: o.rtl !== false, fill: o.fill, r: o.shapeR, spacing: o.spacing || 1.1 });
        this.s.addText(rr, {
          x: IN(x), y: IN(y), w: IN(w), h: IN(h), fontFace: o.font || FONT, fontSize: o.size || 28,
          align: o.align || 'right', valign: o.valign || 'top', rtlMode: o.rtl !== false, lang: o.rtl === false ? 'en-US' : 'he-IL',
          color: base.color, bold: base.bold, margin: o.margin === undefined ? 4 : o.margin,
          fill: o.fill ? { color: o.fill } : undefined, lineSpacingMultiple: o.spacing || 1.1, objectName: name,
          shape: o.shapeR ? this.deck.p.ShapeType.roundRect : undefined, rectRadius: o.shapeR
        });
        if (o.anim !== null) this.a(name, o.anim || 'fade', o);
        return name;
      }
      math(x, y, w, h, text, o = {}) { return this.txt(x, y, w, h, text, Object.assign({ rtl: false, bold: true }, o)); }
      rect(x, y, w, h, o = {}) {
        const name = this.nm();
        this.model.push({ t: 'rect', name, x, y, w, h, fill: o.fill, alpha: o.alpha, line: o.line, lw: o.lw, dash: o.dash, r: o.r });
        this.s.addShape(o.r ? this.deck.p.ShapeType.roundRect : this.deck.p.ShapeType.rect, {
          x: IN(x), y: IN(y), w: IN(w), h: IN(h), rectRadius: o.r, objectName: name,
          fill: o.fill ? { color: o.fill, transparency: o.alpha || 0 } : { type: 'none' },
          line: o.line ? { color: o.line, width: o.lw || 2, dashType: o.dash ? 'dash' : 'solid' } : { type: 'none' }
        });
        if (o.anim !== null) this.a(name, o.anim || 'fade', o);
        return name;
      }
      dot(cx, cy, r, o = {}) {
        const name = this.nm();
        this.model.push({ t: 'dot', name, cx, cy, r, fill: o.fill || C.pt, line: o.line || 'FFFFFF', lw: o.lw || 2 });
        this.s.addShape(this.deck.p.ShapeType.ellipse, {
          x: IN(cx - r), y: IN(cy - r), w: IN(2 * r), h: IN(2 * r), objectName: name,
          fill: { color: o.fill || C.pt }, line: { color: o.line || 'FFFFFF', width: o.lw || 2 }
        });
        if (o.anim !== null) this.a(name, o.anim || 'zoom', o);
        return name;
      }
      line(x1, y1, x2, y2, o = {}) {
        const name = this.nm();
        const dx = x2 - x1, dy = y2 - y1;
        this.model.push({ t: 'line', name, x1, y1, x2, y2, color: o.color || C.ink, width: o.width || 3, dash: o.dash, arrow: o.arrow });
        this.s.addShape(this.deck.p.ShapeType.line, {
          x: IN(Math.min(x1, x2)), y: IN(Math.min(y1, y2)), w: IN(Math.abs(dx)), h: IN(Math.abs(dy)),
          flipH: dx < 0, flipV: (dx >= 0 && dy < 0) || (dx < 0 && dy < 0), objectName: name,
          line: { color: o.color || C.ink, width: o.width || 3, dashType: o.dash ? 'dash' : 'solid',
                  endArrowType: o.arrow ? 'triangle' : undefined, beginArrowType: o.arrow2 ? 'triangle' : undefined }
        });
        let dir = Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 'left' : 'right') : (dy < 0 ? 'down' : 'up');
        if (o.anim !== null) this.a(name, o.anim || 'wipe', Object.assign({ dir }, o));
        return name;
      }
      // קריינות לשלב (לנגן הקישור עם הקול)
      say(t, step) { if (!t) return; const st = step === undefined ? this.cur : step; const plain = Array.isArray(t) ? t.map(r => Array.isArray(r) ? r[0] : r).join('') : String(t); this.narr[st] = ((this.narr[st] || '') + ' ' + plain).trim(); }
      // שלב חדש = לחיצה חדשה של המורה
      next() { this.cur += 1; return this; }
    }

    // ---------- XML של אנימציות ----------
    function transitionXml(t) {
      const m = { fade: '<p:fade/>', push: '<p:push dir="l"/>', wipe: '<p:wipe dir="r"/>', circle: '<p:circle/>', split: '<p:split orient="horz" dir="out"/>' };
      return `<p:transition spd="med">${m[t] || m.fade}</p:transition>`;
    }
    function timingXml(anims, ids) {
      const list = anims.filter(a => ids[a.name]);
      if (!list.length) return '';
      let n = 4; const nid = () => ++n;
      const tgt = s => `<p:tgtEl><p:spTgt spid="${s}"/></p:tgtEl>`;
      const vis = s => `<p:set><p:cBhvr><p:cTn id="${nid()}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>${tgt(s)}<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set>`;
      const fx = (s, f, d) => `<p:animEffect transition="in" filter="${f}"><p:cBhvr><p:cTn id="${nid()}" dur="${d}"/>${tgt(s)}</p:cBhvr></p:animEffect>`;
      const an = (s, attr, frm, d) => {
        const v0 = frm === '0' ? '<p:fltVal val="0"/>' : `<p:strVal val="${frm}"/>`;
        return `<p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="${nid()}" dur="${d}" decel="100000" fill="hold"/>${tgt(s)}<p:attrNameLst><p:attrName>${attr}</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val>${v0}</p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#${attr}"/></p:val></p:tav></p:tavLst></p:anim>`;
      };
      const steps = {};
      for (const a of list) (steps[a.step] = steps[a.step] || []).push(a);
      const order = Object.keys(steps).map(Number).sort((a, b) => a - b);
      let groups = '';
      order.forEach((st, gi) => {
        const auto = st === 0;
        const outer = nid(), inner = nid();
        const effs = steps[st].sort((a, b) => a.delay - b.delay).map((a, i) => {
          const s = ids[a.name], d = a.dur;
          let cls = 'entr', pid = 10, sub = 0, body;
          switch (a.kind) {
            case 'fade': body = vis(s) + fx(s, 'fade', d); break;
            case 'rise': pid = 42; body = vis(s) + fx(s, 'fade', d) + an(s, 'ppt_x', '#ppt_x', d) + an(s, 'ppt_y', '#ppt_y+.06', d); break;
            case 'left': pid = 2; sub = 8; body = vis(s) + fx(s, 'fade', d) + an(s, 'ppt_x', '#ppt_x-.08', d) + an(s, 'ppt_y', '#ppt_y', d); break;
            case 'right': pid = 2; sub = 2; body = vis(s) + fx(s, 'fade', d) + an(s, 'ppt_x', '#ppt_x+.08', d) + an(s, 'ppt_y', '#ppt_y', d); break;
            case 'zoom': pid = 53; sub = 16; body = vis(s) + an(s, 'ppt_w', '0', d) + an(s, 'ppt_h', '0', d) + fx(s, 'fade', d); break;
            case 'wipe': { const dr = a.dir || 'left'; pid = 22; sub = { left: 8, up: 1, right: 2, down: 4 }[dr]; body = vis(s) + fx(s, `wipe(${dr})`, d); break; }
            case 'pulse': cls = 'emph'; pid = 6; body = `<p:animScale><p:cBhvr><p:cTn id="${nid()}" dur="${d}" autoRev="1" fill="hold"/>${tgt(s)}</p:cBhvr><p:by x="112000" y="112000"/></p:animScale>`; break;
            default: throw new Error('אנימציה לא מוכרת: ' + a.kind);
          }
          const nodeType = i === 0 ? (auto ? 'afterEffect' : 'clickEffect') : 'withEffect';
          return `<p:par><p:cTn id="${nid()}" presetID="${pid}" presetClass="${cls}" presetSubtype="${sub}" fill="hold" nodeType="${nodeType}"><p:stCondLst><p:cond delay="${a.delay}"/></p:stCondLst><p:childTnLst>${body}</p:childTnLst></p:cTn></p:par>`;
        }).join('');
        const cond = auto ? '<p:cond delay="indefinite"/><p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond>' : '<p:cond delay="indefinite"/>';
        groups += `<p:par><p:cTn id="${outer}" fill="hold"><p:stCondLst>${cond}</p:stCondLst><p:childTnLst><p:par><p:cTn id="${inner}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>${effs}</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>`;
      });
      return `<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst><p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>${groups}</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq></p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>`;
    }

    // ================= רכיבים קבועים של שיעור =================
    const K = {};
    // כותרת שקופית + תגית רמה
    K.head = (S, title, level) => {
      S.say(title, 0);
      S.txt(560, 50, 1300, 100, title, { size: title.length > 30 ? 32 : 40, bold: true, color: C.gold, anim: 'rise' });
      if (level) S.txt(60, 60, 460, 70, level, { size: 24, bold: true, color: C.bg, fill: C.gold, align: 'center', valign: 'middle', shapeR: 0.3, anim: 'zoom', delay: 200 });
    };
    // לוח "מה עשינו?" בצד שמאל. מחזיר פונקציה שמוסיפה שורה בשלב הנוכחי
    K.panel = (S, o = {}) => {
      const x = o.x || 60, w = o.w || 640, y0 = o.y || 190, h = o.h || 790;
      S.rect(x, y0, w, h, { fill: C.panel, r: 0.12, anim: null });
      S.txt(x + 20, y0 + 18, w - 40, 60, 'מה עשינו?', { size: 26, bold: true, color: C.gold, anim: null });
      let y = y0 + 95, k = 0;
      return (text, hh) => {
        hh = hh || 120; k++; S.say(text);
        S.txt(x + 20, y, w - 40, hh, [[k + '. ', C.gold, true]].concat(Array.isArray(text) ? text : [[text]]), { size: 26, color: C.ink, anim: 'rise', spacing: 1.15 });
        y += hh + 10;
      };
    };
    // גרף: שנתות, צירים, תוויות. מחזיר X(v), Y(v)
    K.graph = (S, g) => {
      const { x, y, w, h, xmax, ymax } = g, xs = g.xstep || 1, ys = g.ystep || 1, st = g.step || 0;
      const X = v => x + v / xmax * w, Y = v => y + h - v / ymax * h;
      for (let v = xs; v <= xmax + 1e-9; v += xs) S.line(X(v), Y(0), X(v), Y(ymax), { color: C.grid, width: 1.25, anim: null });
      for (let v = ys; v <= ymax + 1e-9; v += ys) S.line(X(0), Y(v), X(xmax), Y(v), { color: C.grid, width: 1.25, anim: null });
      S.line(X(0), Y(0), X(xmax) + 50, Y(0), { color: C.axis, width: 3, arrow: true, step: st });
      S.line(X(0), Y(0), X(0), Y(ymax) - 50, { color: C.axis, width: 3, arrow: true, step: st });
      for (let v = 0; v <= xmax + 1e-9; v += xs) S.math(X(v) - 40, Y(0) + 8, 80, 40, [[String(v), C.x]], { size: 18, align: 'center', anim: null });
      for (let v = ys; v <= ymax + 1e-9; v += ys) S.math(X(0) - 100, Y(v) - 20, 90, 40, [[String(v), C.y]], { size: 18, align: 'right', anim: null });
      if (g.xl) S.txt(X(xmax) - 260, Y(0) + 50, 320, 44, g.xl, { size: 20, bold: true, color: C.x, align: 'right', anim: null });
      if (g.yl) S.txt(X(0) + 20, Y(ymax) - 60, 360, 44, g.yl, { size: 20, bold: true, color: C.y, align: 'left', anim: null });
      return { X, Y };
    };
    // טבלה אנכית: עמודת x מימין, עמודת y משמאל. מחזיר מיקומי תאים
    K.table = (S, o) => {
      const { x, y, rows } = o, cw = o.cw || 170, rh = o.rh || 70;
      const xl = o.xl || 'x', yl = o.yl || 'y';
      const cx = x + cw, cy = x;           // עמודת x מימין
      S.txt(cx, y, cw, rh, xl, { size: 24, bold: true, color: C.bg, fill: C.x, align: 'center', valign: 'middle', anim: o.headAnim || 'fade', step: o.step });
      S.txt(cy, y, cw, rh, yl, { size: 24, bold: true, color: C.bg, fill: C.y, align: 'center', valign: 'middle', anim: o.headAnim || 'fade', step: o.step });
      const cells = [];
      rows.forEach((r, i) => {
        const yy = y + rh * (i + 1);
        const st = o.rowStep ? o.rowStep(i) : o.step;
        const a = S.math(cx, yy, cw, rh, [[String(r[0]), C.x]], { size: 28, align: 'center', valign: 'middle', fill: C.panel2, step: st, anim: 'rise', delay: o.rowDelay ? i * o.rowDelay : 0 });
        const b = S.math(cy, yy, cw, rh, [[r[1] === null ? '?' : String(r[1]), C.y]], { size: 28, align: 'center', valign: 'middle', fill: C.panel2, step: st, anim: 'rise', delay: (o.rowDelay ? i * o.rowDelay : 0) + 150 });
        cells.push({ y: yy, a, b });
      });
      return { cells, x: cy, w: 2 * cw, rh };
    };

    // כרטיסים קבועים
    K.cover = (D, o) => {
      const S = D.slide({ footer: true, label: o.label, trans: 'circle' });
      S.txt(1500, 120, 300, 260, o.emoji || '📈', { size: 110, align: 'center', anim: 'zoom', rtl: false });
      S.txt(200, 150, 1300, 180, o.title, { size: 60, bold: true, color: C.gold, anim: 'rise', delay: 200 });
      if (o.sub) S.txt(200, 330, 1300, 70, o.sub, { size: 26, color: C.soft, anim: 'fade', delay: 500 });
      S.rect(200, 450, 1600, 300, { fill: C.panel, r: 0.1, anim: 'fade', delay: 800 });
      S.txt(240, 475, 1520, 60, 'למה צריך את זה?', { size: 28, bold: true, color: C.y, anim: 'fade', delay: 900 });
      S.txt(240, 545, 1520, 190, o.why, { size: 30, anim: 'rise', delay: 1100 });
      S.say(o.title + '. למה צריך את זה? ' + o.why, 0);
      if (o.hook) { S.next(); S.say(o.hook); S.txt(200, 790, 1600, 160, o.hook, { size: 30, bold: true, color: C.x, anim: 'zoom' }); }
      return S;
    };
    K.list = (D, o) => {
      const S = D.slide({ label: o.label, trans: o.trans || 'push' });
      K.head(S, o.title);
      S.say(o.items.join('. '), 0);
      o.items.forEach((it, i) => {
        S.rect(200, 220 + i * 175, 1600, 150, { fill: C.panel, r: 0.15, anim: 'rise', delay: 300 + i * 450 });
        S.txt(1640, 240 + i * 175, 120, 110, o.icons ? o.icons[i] : String(i + 1), { size: 44, bold: true, color: C.gold, align: 'center', valign: 'middle', anim: 'zoom', delay: 450 + i * 450, rtl: false });
        S.txt(260, 240 + i * 175, 1360, 110, it, { size: 32, valign: 'middle', anim: 'rise', delay: 450 + i * 450 });
      });
      return S;
    };
    K.textCard = (D, o) => {
      const S = D.slide({ label: o.label, trans: 'wipe' });
      K.head(S, o.title);
      S.rect(200, 220, 1600, 720, { fill: C.panel, r: 0.08, anim: 'fade', delay: 200 });
      S.say(o.text || '', 0);
      S.txt(260, 260, 1480, 640, o.text || '', { size: 32, anim: 'rise', delay: 500, spacing: 1.3 });
      return S;
    };

    return { Deck, K, C, rng, num, MINUS };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = makeEngine;
  else root.RoniPPT = makeEngine(root.PptxGenJS, root.JSZip);
})(this);
