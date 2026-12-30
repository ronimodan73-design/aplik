import fs from'fs';import{JSDOM}from'jsdom';
const errs=[];const d=new JSDOM(fs.readFileSync('../../share/hagova/index.html','utf8'),{runScripts:'dangerously',pretendToBeVisual:true,url:'https://x.test/',beforeParse(w){w.matchMedia=()=>({matches:false,addEventListener(){}});w.scrollTo=()=>{};const vv=process.argv[2]!=='mute';w.spk=[];w.SpeechSynthesisUtterance=function(t){this.text=t};w.speechSynthesis={getVoices:()=>vv?[{name:'x en',lang:'en-US'},{name:'Carmit',lang:'he-IL'}]:[{name:'x en',lang:'en-US'}],addEventListener(){},cancel(){},speak(u){w.spk.push(u);setTimeout(()=>{u.onstart&&u.onstart();u.onend&&u.onend()},0)}};w.addEventListener('error',e=>errs.push(e.message))}});
const w=d.window,D=w.document,$=s=>D.querySelector(s),txt=()=>$('#panel').textContent.replace(/\s+/g,' ');const ok=(c,m)=>{if(!c){errs.push(m);console.log('FAIL',m)}};
let clicks=0;const cl=s=>{const e=typeof s==='string'?$(s):s;ok(e,'missing '+s);e&&(e.click(),clicks++)};
const P=w.eval('PARTS'),A=w.APP;let maxw={};
const len=(k,s)=>{const n=s.replace(/\[\[|\]\]/g,'').length;(maxw[k]=maxw[k]||[]).push([n,s])};

/* אבחון: כל הענפים */
const DG=w.eval('DIAG');ok($('#vo')&&/קול/.test($('#vo').textContent),'vo home');
if(process.argv[2]==='mute'){cl('#vo');ok($('#tip').className==='on','tip');}
cl('#go');ok(A.V.m==='diag'&&A.V.b===0,'diag start');ok(w.spk.length>0===(process.argv[2]!=='mute'),'spoke '+w.spk.length);
DG.forEach((B,b)=>{ /* תשובה נכונה מיד */ A.go({m:'diag',b,q:0});cl(`[data-o="${B.qs[0].ok}"]`);B.both&&(ok(A.V.b===b&&A.V.q===1,'both'),cl(`[data-o="${B.qs[1].ok}"]`));ok(b===6?A.V.m==='diag':A.V.b===b+1,'right moves on');
 if(B.both){A.go({m:'diag',b,q:0});cl(`[data-o="${B.qs[0].ok}"]`);cl('#dk');ok(A.V.b===b+1,'one miss')} /* פליטה: טעות ואז נכון */ A.go({m:'diag',b,q:0});cl(`[data-o="${B.qs[0].opts.findIndex((_,j)=>j!==B.qs[0].ok)}"]`);ok(A.V.q===1&&A.V.b===b,'second question');cl(`[data-o="${B.qs[1].ok}"]`);ok(A.V.m==='diag'&&A.V.b!==b||b===6,'slip ok');
 const W=q=>[...q.opts.map((_,j)=>j).filter(j=>j!==q.ok),-1];
 for(const x of W(B.qs[0]))for(const y of W(B.qs[1])){A.go({m:'diag',b,q:0});cl(x<0?'#dk':`[data-o="${x}"]`);ok(!/undefined/.test($('#panel').innerHTML),'undef d');cl(y<0?'#dk':`[data-o="${y}"]`);ok(A.V.m==='gap'&&A.V.b===b,'gap');
  const T=$('#page').textContent,k1=B.qs[0].miss[x],k2=B.qs[1].miss[y];ok(T.includes(B.name)&&!/undefined|null/.test(T),'gap text');ok(!!$('.card').children[2]===!!(k1===k2&&k1||(!k1&&k2)||(k1&&!k2)),'mistake line '+k1+' '+k2);
  let n=0;cl('#nx');while(A.V.m==='learn'&&n++<4){const C=A.clip;for(const l of C.lines){A.seek(l[0]+.2);ok(!/undefined|NaN/.test($('#svg').innerHTML+$('#panel').innerHTML),'NaN learn')}cl('#pp');cl('#pp');cl('#sl');cl('#sl');cl('#nx')}
  ok(A.V.m==='quiz'&&A.V.p==='d','practice');const q=B.again;ok($('#panel').textContent.length>8&&A.V.i===b,'again');q.opts.forEach((_,j)=>{if(j!==q.ok){cl(`[data-o="${j}"]`);ok($('#fb').textContent.length>8,'dg hint')}});cl('#why2');ok($('#say'),'dg show');cl('#bq');cl(`[data-o="${q.ok}"]`);ok($('#fb').className==='good','dg good');cl('#nx');ok(A.V.m==='diag','continues')}});
ok(A.V.b===7&&/הבדיקה הסתיימה/.test($('#page').textContent),'diag end');cl('#ag');ok(A.V.p==='b','to bazak');
/* מבחן בזק */
const BZ=P.b.SETS[0];for(const wrong of[false,true]){A.go({m:'quiz',p:'b',s:0,i:0,ok:0,bad:[0,0,0,0]});BZ.forEach((q,i)=>{ok(A.V.i===i,'bz i');len('q',q.q);if(wrong){const e=q.opts.findIndex((_,j)=>j!==q.ok);cl(`[data-o="${e}"]`);ok($('#fb').textContent.length>8,'bz hint');cl('#why2');ok(!$('#nx'),'no skip');for(const l of q.show.lines){A.seek(l[0]+.2);ok(!/undefined|NaN/.test($('#svg').innerHTML+$('#panel').innerHTML),'NaN bz')}cl('#bq')}cl(`[data-o="${q.ok}"]`);ok($('#fb').className==='good','bz good');cl('#nx')});
 const T=$('#page').textContent;ok(wrong?/סיימנו את כל השאלות/.test(T)&&/לחזור אל/.test(T):/הכול נכון/.test(T),'bz end '+T.slice(0,80));cl('#nx');ok(A.V.m===(wrong?'scene':'book'),'bz next')}
A.go({m:'home'});cl('#dgb');ok(A.V.m==='diag'&&A.V.b===0,'restart diag');DG.forEach(B=>{cl(`[data-o="${B.qs[0].ok}"]`);B.both&&cl(`[data-o="${B.qs[1].ok}"]`)});ok(/הכול נכון בבדיקה/.test($('#page').textContent),'all known');cl('#nx');ok(A.V.p==='b','bz after');
A.go({m:'scene',p:0,i:0});
P.forEach((p,pi)=>{A.go({m:'home'});cl(`[data-p="${pi}"]`);
 for(let i=0;i<p.SCENES.length;i++){ok(A.V.i===i&&A.V.p===pi,'scene idx');for(const l of p.SCENES[i].lines){A.seek(l[0]+.2);ok($('#say').innerHTML.length>3,'say');ok(!/undefined|NaN/.test($('#svg').innerHTML),`NaN p${pi}s${i}@${l[0]}`);len('say',l[1]);len('why',l[2])}
  cl('#pp');cl('#sl');cl('#sl');cl('#vo');cl('#vo');if(i){cl('#back');ok(A.V.i===i-1,'prev');cl('#nx')}cl('#nx')}
 ok(A.V.m==='dict','dict');cl('.spk');cl('#back');ok(A.V.m==='scene','back');cl('#nx');cl('#nx');ok(A.V.m==='quiz','quiz');
 for(let s=0;s<p.SETS.length;s++){A.go({m:'quiz',p:pi,s,i:0,ok:0});
  for(let i=0;i<p.SETS[s].length;i++){const q=p.SETS[s][i];len('q',q.q);
   if(q.opts){ok(D.querySelectorAll('[data-o]').length===4||q.opts.length<4,'opts');q.opts.forEach((o,j)=>{if(j!==q.ok){cl(`[data-o="${j}"]`);ok($('#fb').textContent.length>8,`no hint ${pi}.${s}.${i}.${j}`);ok(!$('#nx'),'next too early');len('hint',q.hints[j])}});
    cl('#why2');for(const l of q.show.lines){A.seek(l[0]+.2);ok(!/undefined|NaN/.test($('#svg').innerHTML+$('#panel').innerHTML),`NaN show ${pi}.${s}.${i}`);len('say',l[1]);len('why',l[2])}
    cl('#bq');cl(`[data-o="${q.ok}"]`)}
   else{const[[a,b]]=q.tap;for(const[x,y]of[[a,b],[a,-b],[-a,q.odd?b:-b],[-a,3],[0,0]]){A.tapAt(A.V,q,x,y);ok(A.V.st==='ask'&&!A.V.tap,'wrong tap accepted '+x+','+y);ok($('#fb').textContent.length>8,'tap hint')}
    q.tap.forEach(([x,y])=>A.tapAt(A.V,q,-x,q.odd?-y:y))}
   ok($('#fb').className==='good','good '+pi+s+i);ok(!/undefined/.test($('#panel').innerHTML),'undef');cl('#why2');ok($('#pp'),'show');cl('#nx')}
  ok(A.V.m==='end','end');ok(/סיימנו את כל/.test($('#page').textContent),'score');}
 cl('#ag');ok(A.V.m==='quiz','again');A.go({m:'end',p:pi,ok:5,n:5});cl('#nx');});
ok(A.V.p==='b','bz last');A.go({m:'book'});D.querySelectorAll('[data-say]').forEach(b=>cl(b));ok(D.querySelectorAll('[data-say]').length>30,'spk');ok(A.V.m==='book','book');ok(D.querySelectorAll('.traps li').length===11,'traps');cl('#menu');cl('#bz');cl('#menu');cl('#bk');cl('#menu');ok(/לחזור על הכול/.test($('#go').textContent),'done label');
for(const k in maxw){maxw[k].sort((a,b)=>b[0]-a[0]);console.log(k,maxw[k].slice(0,4))}
console.log('clicks',clicks,'errors',errs.length,errs.slice(0,8));process.exit(0);
