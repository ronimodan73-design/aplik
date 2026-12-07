// בדיקת משחק: מחוללים (1000 שאלות לכל סוג), משחק מלא עד הכתר, טעויות → רמז ודוגמה פתורה, מסך מורה, טלפון.
const {chromium}=require('playwright');
(async()=>{const file=process.argv[2];let b;try{b=await chromium.launch()}catch(e){b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'})}
 const pg=await b.newPage({viewport:{width:390,height:844}});const errors=[];pg.on('pageerror',e=>errors.push(String(e)));
 await pg.goto('file://'+file);const r={};
 r.generators=await pg.evaluate(()=>{const out={};const strip=s=>String(s).replace(/<[^>]+>/g,'');
  for(const k of new Set(CFG.gates.flatMap(g=>g.kinds))){let bad=0,n=0;for(let i=0;i<1000;i++){const q=__GEN[k]();n++;
   if(q.tap){if(q.answer!==2)bad++;continue}
   const correct=q.o.filter(o=>o[1]===null);if(correct.length!==1||q.o.length<2)bad++;
   if(q.o.some(o=>o[1]!==null&&!o[2]))bad++;
   const txt=q.o.map(o=>strip(o[0]));if(new Set(txt).size!==txt.length)bad++;}
   out[k]={n,bad}}return out});
 r.math=await pg.evaluate(()=>{let bad=0;const s=x=>+String(x).replace(/<[^>]+>/g,'').replace(/[^\d−.-]/g,'').replace('−','-');
  for(let i=0;i<500;i++){const h=__GEN.hyp?__GEN.hyp():null;if(!h)break;const nums=h.q.replace(/<[^>]+>/g,'').match(/\d+/g).map(Number);
   const c=s(h.o.find(o=>o[1]===null)[0]);if(Math.abs(Math.hypot(nums[0],nums[1])-c)>1e-9)bad++;}
  for(let i=0;i<500;i++){const m=__GEN.mult?__GEN.mult():null;if(!m)break;const t=m.q.replace(/<[^>]+>/g,'').replace(/−/g,'-').match(/-?\d+/g).map(Number);
   const c=s(m.o.find(o=>o[1]===null)[0]);if(t[0]*t[1]!==c)bad++;}return bad});
 r.calc=await pg.evaluate(()=>{let n=0,bad=0;const num=x=>+String(x).replace(/<[^>]+>/g,'').replace(/[^\d.]/g,'');
  for(const k of Object.keys(__GEN))for(let i=0;i<300;i++){const q=__GEN[k]();if(!q.calc)break;n++;
   if(!/^[\d.+\-*/() ]+$/.test(q.calc)){bad++;continue}const want=Function('return '+q.calc)();
   const co=String(q.o.find(o=>o[1]===null)[0]);const dv=co.match(/data-v="([^"]+)"/);const got=dv?+dv[1]:num(co);
   if(Math.abs(got-want)>1e-9)bad++;if(q.o.filter(o=>o[1]!==null).some(o=>{const m=String(o[0]).match(/data-v="([^"]+)"/);return m&&Math.abs(+m[1]-want)<1e-9}))bad++}return {checked:n,bad}});
 await pg.fill('#name','בדיקה');await pg.click('#start');r.map=await pg.isVisible('#map');
 // טעות פעמיים → רמז ואז דוגמה פתורה
 await pg.click('#enter');
 for(let step=0;step<200;step++){const [gate,NG]=await pg.evaluate(()=>[P.gate,CFG.gates.length]);if(gate>=NG)break;
  if(!(await pg.isVisible('#sGate'))){if(await pg.isVisible('#rNext'))await pg.click('#rNext');if(await pg.isVisible('#enter'))await pg.click('#enter');continue}
  const tap=await pg.evaluate(()=>!!Q.tap);
  if(step<3&&!tap){await pg.evaluate(()=>{const o=[...document.querySelectorAll('#gOpts .opt')];const i=Q.o.findIndex(x=>x[1]!==null);o[i].click()});
   r['hint'+step]=await pg.textContent('#gFb');}
  if(step==1)r.worked=await pg.isVisible('.worked');
  if(tap){await pg.evaluate(()=>document.querySelector(`#gFig .sd[data-n="${Q.answer}"]`).dispatchEvent(new MouseEvent('click',{bubbles:true})))}
  else await pg.evaluate(()=>{const o=[...document.querySelectorAll('#gOpts .opt')];o[Q.o.findIndex(x=>x[1]===null)].click()});
  await pg.waitForTimeout(1000);
  if(await pg.isVisible('#gNext'))await pg.click('#gNext');
  if(await pg.isVisible('#rNext')){if(!r.firstReward)r.firstReward=await pg.textContent('#rTxt');await pg.screenshot({path:file.replace('.html','_qa_reward.png')});await pg.click('#rNext');
   if(await pg.isVisible('#enter'))await pg.click('#enter')}}
 r.final=await pg.evaluate(()=>({gate:P.gate,keys:P.keys,best:P.best,of:CFG.gates.length}));
 await pg.evaluate(()=>{show('sMap');drawMap()});await pg.screenshot({path:file.replace('.html','_qa_map.png')});
 await pg.reload();await pg.fill('#name','בדיקה');await pg.click('#start');r.resumed_gate=await pg.evaluate(()=>P.gate);
 await pg.evaluate(()=>show('sLogin'));await pg.click('#teacherBtn');r.teacher_rows=await pg.evaluate(()=>document.querySelectorAll('#tTab tr').length);
 r.teacher_err_rows=await pg.evaluate(()=>document.querySelectorAll('#tErr tr').length);
 await pg.screenshot({path:file.replace('.html','_qa_teacher.png')});r.errors=errors;console.log(JSON.stringify(r,null,1));await b.close()})();
