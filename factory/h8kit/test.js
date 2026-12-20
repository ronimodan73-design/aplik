const fs=require('fs');const h=fs.readFileSync('/home/claude/aplik/apps/h8_mid29.html','utf8');
const a=h.indexOf('<script>\nconst $=');const b=h.indexOf("const TL=['★ ידע'");
let code=h.slice(a+9,b);
global.document={querySelector:()=>({})};global.localStorage={getItem:()=>null,setItem:()=>{}};
code=code.replace("const $=s=>document.querySelector(s);const V=$('#view');","const $=()=>({});const V={};");
const eb=h.slice(h.indexOf('const EXAM_BLOCK='),h.indexOf('\n',h.indexOf('function examCopy')));
eval(code+'\n'+eb+`
const kinds=new Set();let bad=0,n=0,copies=0;const gens=new Set();LEVELS.forEach(l=>l.ladder.forEach(e=>gens.add(e.g)));TEST.flat().forEach(g=>gens.add(g));
const strip=t=>String(t).replace(/<[^>]+>/g,'');
for(const g of gens){for(let k=0;k<400;k++){let q;try{q=g();}catch(e){console.log('ERR',g.toString().slice(0,80),e.message);bad++;break;}n++;
 if(!q||!q.kind){console.log('NOQ',String(g).slice(0,60));bad++;break;}kinds.add(q.kind);
 if(APP.rc[q.kind]==null){console.log('NORC',q.kind);bad++;}
 if(q.ans)q.ans.forEach(x=>{if(typeof x.val!=='number'||!isFinite(x.val)){console.log('BADVAL',q.kind,x.val);bad++;}if(x.unit===undefined){console.log('NOUNIT',q.kind);bad++;}});
 if(q.choice){if(!(q.correct>=0&&q.correct<q.choice.length)){console.log('BADCH',q.kind,strip(q.text));bad++;}if(new Set(q.choice).size!==q.choice.length){console.log('DUPCH',q.kind,q.choice.map(strip));bad++;}}
 if(!q.ans&&!q.choice){console.log('NOANS',q.kind);bad++;}
 (q.work||[]).forEach(w=>{if(w.ans)w.ans.forEach(x=>{if(!isFinite(x.val)){console.log('BADW',q.kind,w.t);bad++;}});if(w.choice&&!(w.correct>=0&&w.correct<w.choice.length)){console.log('BADWC',q.kind);bad++;}});
 if(q.work&&q.ans&&q.ans.length===1){const L=q.work[q.work.length-1];if(L.ans&&L.ans.length===1&&L.ans[0].val!==q.ans[0].val){console.log('LASTSTEP',q.kind,L.ans[0].val,q.ans[0].val,strip(q.text).slice(0,90));bad++;}}
 if(examCopy(q)){copies++;if(copies<6)console.log("COPY",q.kind,strip(q.text).slice(0,100));}
 if(q.dia){try{const d=q.dia(false);q.dia(true);}catch(e){console.log('DIA',q.kind,e.message);bad++;}}
 if(/undefined|NaN/.test(q.text+JSON.stringify(q.lines||[]))){console.log('UNDEF',q.kind,strip(q.text).slice(0,120));bad++;}
 if(bad>40)process.exit(1);
}}
console.log('generated',n,'bad',bad,'examCopy',copies,'kinds',kinds.size);
const per=[4,4,4,4,4,4,4,4,3];console.log('35?',per.reduce((a,b)=>a+b));
RECAP.forEach((c,i)=>{try{c.svg()}catch(e){console.log('RECAPERR',i,e.message)}});
`);
