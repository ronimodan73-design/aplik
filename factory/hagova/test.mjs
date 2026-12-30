import fs from'fs';import{Resvg}from'@resvg/resvg-js';import vm from'vm';
const c=vm.createContext({console,Math});vm.runInContext(fs.readFileSync('engine.js','utf8')+['part1.js','part2.js','part3.js','part4.js','voice.js','bazak.js','diag.js'].map(p=>fs.readFileSync(p,'utf8')).join('\n')+';globalThis.X={PARTS,rich,DIAG}',c);const only=process.argv[2];
fs.mkdirSync('out',{recursive:true});const F=['f-h8.ttf','f-l8.ttf'];
function sheet(name,cells){const W=4,cw=300,ch=330;const R=Math.ceil(cells.length/W);let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${W*cw}" height="${R*ch}"><rect width="100%" height="100%" fill="#eee"/>`;
 cells.forEach(([lab,svg],i)=>{const x=(i%W)*cw+4,y=Math.floor(i/W)*ch+4;s+=`<g transform="translate(${x} ${y})"><rect width="${cw-8}" height="${ch-8}" fill="#fff"/><text x="6" y="18" font-size="14" fill="#c00">${lab}</text><svg x="0" y="26" width="${cw-8}" height="${cw-8}" viewBox="0 0 400 400">${svg}</svg></g>`});s+='</svg>';
 fs.writeFileSync(`out/${name}.png`,new Resvg(s,{font:{fontFiles:F,loadSystemFonts:false,defaultFontFamily:'Assistant'}}).render().asPng())}
c.X.PARTS.forEach(({SCENES,SETS},n)=>{if(only&&only!=n+1)return;
sheet('p'+(n+1)+'scenes',SCENES.flatMap((s,i)=>s.lines.map((l,j)=>[`S${i+1}.${j+1}`,s.draw((s.lines[j+1]?.[0]??s.dur)-.05)])));
SETS.forEach((S,k)=>sheet('p'+(n+1)+'set'+k,S.flatMap((q,i)=>[...(q.draw?[[`Q${i+1} ask`,q.draw()]]:[]),...q.opts?.filter(o=>o.svg).map((o,j)=>[`Q${i+1} opt${j}${j===q.ok?' OK':''}`,o.svg])??[],...q.show.lines.map((l,j)=>[`Q${i+1} show${j+1}`,q.show.draw((q.show.lines[j+1]?.[0]??q.show.dur)-.05)])])))});

if(!only||only=='b'){const Q=c.X.PARTS.b.SETS[0];sheet('bazak',Q.flatMap((q,i)=>[[`B${i+1} ask`,q.draw()],...q.show.lines.map((l,j)=>[`B${i+1}.${j+1}`,q.show.draw((q.show.lines[j+1]?.[0]??q.show.dur)-.05)])]));
const N=c.X.DIAG[6].clip()[0];sheet('diag',[...c.X.DIAG.flatMap((B,b)=>[...B.qs,B.again].map((q,i)=>[`D${b+1}.${i+1}`,q.draw()])),...N.lines.map((l,j)=>['NEG'+j,N.draw((N.lines[j+1]?.[0]??N.dur)-.05)])])}
