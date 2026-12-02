// node cine_stills.js  -> out/cine-*.jpg (תמונות דוגמה לסגנון הקולנועי)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + path.resolve('cinema.html')); await p.evaluate(() => document.fonts.ready);
  const shots = [['sceneCineStudio', 6.5, 'studio'], ['sceneLightPlane', 4.2, 'jerusalem'], ['scene33', 7, 'lights33'], ['scene33', 1.0, 'lights33-before']];
  for (const [fn, u, name] of shots) {
    const d = await p.evaluate(([fn, u]) => { const c = document.getElementById('c'); c.width = 1920; c.height = 1080; const x = c.getContext('2d'); x.setTransform(1,0,0,1,0,0); CINEMA[fn](x, u); return c.toDataURL('image/jpeg', 0.9); }, [fn, u]);
    fs.writeFileSync(`out/cine-${name}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
  }
  await b.close(); console.log('ok');
})();
