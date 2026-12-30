// בדיקה עצמית: node share/arba/test.js
const s=require('fs').readFileSync(__dirname+'/src.html','utf8'),A=require('assert');
const js=s.slice(s.indexOf('const $='),s.indexOf('/*END-MATH*/'));
global.matchMedia=()=>({matches:true});global.document={};
const T=new Function(js+';return {WH,setup,val,smart,nevo,nevoRight,draw,why,diag,line,say}')();
for(const N of T.WH)for(let i=0;i<4000;i++){const q=T.setup(N);
  A(q[2].ans===N+q[2].k);A(q[3].opts.filter(o=>o.a+o.b===N).length===1);A(new Set(q[3].opts.map(o=>o.a+o.b)).size===3,JSON.stringify(q[3]));
  for(const x of q.slice(0,3))for(const e of [false,true]){const v=T.nevo(x,e);A(T.nevoRight(x,v)===!e,N+x.t+e+JSON.stringify(v));if(x.t!=="more")A(v.a!==0&&v.b!==0);
    if(x.t!=='more'){const h=T.draw(x.t,v.a,v.b,N)+T.why(x.t,v.a,v.b);A(!/NaN|undefined|Infinity/.test(h))}}
  const a=Math.floor(Math.random()*60-30),b=Math.floor(Math.random()*60-30);for(const t of ['add','mul'])A(!/NaN|undefined/.test(T.draw(t,a,b,N)+T.why(t,a,b)+T.diag(t,a,b,N)))}
console.log('עבר');
