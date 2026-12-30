// משוואות: הגלגל בוחר את הפתרון, והילד בונה משוואות שזה הפתרון שלהן. דורס את פונקציות הנושא ב־src.html.
NAME='ארבע על אחד: משוואות';KEY='arbaEq';WH=[3,-2,5,-4,2,-5,7,-3,6,-6,4,-8,9,-7,8,-9];
const Q=()=>S.qs[S.i],kx=k=>k===1?'x':k===-1?'−x':n(k)+'x';
function left(q,a,N){return q.t==='add'?N+a:q.t==='mul'?a*N:q.k*N+a}
function setup(N){return [{t:'add',N},{t:'mul',N},{t:'two',N,k:R(2,4)},{t:'story',N,...story(N)}]}
function story(N){const k=R(2,3),m=R(1,3),a=k*m,b=k*N+a;return {k,opts:shuf([{o:'ma',k,a,b,ok:1},{o:'am',k,a,b},{o:'ms',k,a,b}])}}
function solve(o){return o.o==='ma'?(o.b-o.a)/o.k:o.o==='am'?o.b/o.k-o.a:(o.b+o.a)/o.k}
function smart(t,a){return a<0}
function nevo(q,err){const N=q.N;
  if(q.t==='mul'){const a=pick([2,3,4,5].filter(a=>!err||N+a!==a*N));return {a,b:err?N+a:a*N}}
  const a=R(2,9);return {a,b:(q.t==='two'?q.k:1)*N+(err?-a:a)}}
function nevoRight(q,v){return !(q.t==='mul'&&!v.a)&&left(q,v.a,q.N)===v.b}
function EQq(q,a,b){const A=`<span class="ca">${q.t==='mul'?kx(a):pn(a)}</span>`,B=`<span class="cb">${n(b)}</span>`;return M(`${q.t==='add'?'x + '+A:q.t==='mul'?A:kx(q.k)+' + '+A} = ${B}`)}
function EQ(t,a,b){return EQq(Q(),a,b)}
function put(q,a,N){return q.t==='add'?`${n(N)} + ${pn(a)}`:q.t==='mul'?`${n(a)} · ${pn(N)}`:`${q.k} · ${pn(N)} + ${pn(a)}`}
function board(expr,L,Rr,N){return `<div class="put">מציבים ${M('x = '+n(N))}:<br>${M(expr+' = '+n(L))}</div><div class="sub ${L===Rr?'y':'x'}"><div>${n(L)}<small>אגף שמאל</small></div>${L===Rr?'=':'≠'}<div>${n(Rr)}<small>אגף ימין</small></div></div>`}
function draw(t,a,b,N){const q=Q();return board(put(q,a,N),left(q,a,N),b,N)}
function why(){return `שני האגפים שווים, ולכן ${M(n(S.N))} הוא הפתרון.`}
function head(){$('tgt').innerHTML=`<span>הפתרון שלכם</span><b class="m">x = ${n(S.N)}</b>`}
function title(q){return q.t==='story'?`חשבתי על מספר.<br>מתי הוא ${M(n(q.N))}?`:'משלימים משוואה עם הפתרון הזה'}
function par(q,k){return k==='a'&&q.t!=='mul'}
function cells(q,v,ro){$('eq').classList.remove('no');const c=(k,cl)=>ro?`<span class="cell ${cl}">${par(q,k)?pn(v[k]):n(v[k])}</span>`:`<button class="cell ${cl}" data-k="${k}" aria-label="${k==='a'?'המספר הראשון':'המספר השני'}"></button>`;
  return `${q.t==='add'?'x +'+c('a','ca'):q.t==='mul'?c('a','ca')+'· x':kx(q.k)+' +'+c('a','ca')}<span class="e">=</span>${c('b','cb')}`}
function check(q,a,b){const g=draw(q.t,a,b,q.N);
  if(q.t==='mul'&&!a){lose(q,'0 לא מתאים כאן',b?`${M('0 · x')} הוא תמיד ${M('0')}. אין פתרון.`:`${M('0 · x = 0')} נכון לכל מספר, לא רק ל־${M(n(q.N))}.`,'');neq(!!b);return}
  if(nevoRight(q,{a,b})){const sm=smart(q.t,a),pt=sm?15:10;S.me+=pt;S.ways.push(EQq(q,a,b));return win(q,sm?`דרך מיוחדת! ${M('+15')}`:`נכון! ${M('+10')}`,why(),g)}
  lose(q,'עוד לא שווה','משנים מספר אחד, עד ששני האגפים שווים.',g)}
function nevoWhy(q,v,ok){return ok?why():`כדי לפתור צריך ${q.t==='mul'?'לחלק':'להחסיר'} ${q.t==='mul'?'ב־':''}${M(v.a)}.<br>נבו ${q.t==='mul'?'החסיר':'הוסיף'}.`}
function example(q){const N=10,a=q.t==='mul'?3:5,b=left(q,a,N);$('eq').innerHTML=`<span class="m" style="font-size:22px">דוגמה לפתרון אחר</span>`;
  panel('',EQq(q,a,b),'שני האגפים שווים.',board(put(q,a,N),b,b,N),[['הבנתי',ask]])}
function storyText(q,o){const K=M(o.k),A=M(o.a);return `${o.o==='ma'?`כפלתי ב־${K} והוספתי ${A}`:o.o==='am'?`הוספתי ${A} וכפלתי ב־${K}`:`כפלתי ב־${K} והחסרתי ${A}`}.<br>יצא ${M(n(o.b))}.`}
function storyShow(q,o){const N=q.N,L=o.o==='ma'?N*o.k+o.a:o.o==='am'?(N+o.a)*o.k:N*o.k-o.a,
  e=x=>o.o==='am'?`(${x} + ${o.a}) · ${o.k}`:`${o.k}${x==='x'?'x':' · '+x} ${o.o==='ma'?'+':'−'} ${o.a}`;
  return {eq:M(`${e('x')} = <span class="cb">${n(o.b)}</span>`),g:board(e(o.o==='am'?n(N):pn(N)),L,o.b,N),p:o.ok?why():`בסיפור הזה המספר הוא ${M(n(solve(o)))}.`,bad:'הסיפור הזה לא מתאים'}}
