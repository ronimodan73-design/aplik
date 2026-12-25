/* ===== 🧊 הסבר תלת־ממדי (מנוע קטן, בלי ספריות ובלי אינטרנט) =====
   כרטיס הסבר עם s3:{steps:[{c:'משפט', p:{פרמטרים}, ms}], view:{yaw,pitch}, init:{}, draw(g,P)}.
   מסובבים באצבע. כל לחיצה על "הלאה" מזיזה את הציור ומחליפה משפט אחד. */
const HX=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const V3={add:(a,b)=>a.map((x,i)=>x+b[i]),sub:(a,b)=>a.map((x,i)=>x-b[i]),mul:(a,k)=>a.map(x=>x*k),dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]};
function solid3d(cv,sc){
 const ctx=cv.getContext('2d'),P={yaw:0,pitch:.42,zoom:60,cy:0,...(sc.view||{}),...(sc.init||{})};let ry=0,rp=0,raf=0,tw=null;
 const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 function frame(){const W=cv.clientWidth,H=cv.clientHeight,dp=Math.min(2,devicePixelRatio||1);if(!W)return;
  if(cv.width!==Math.round(W*dp)){cv.width=Math.round(W*dp);cv.height=Math.round(H*dp);}
  ctx.setTransform(dp,0,0,dp,0,0);ctx.clearRect(0,0,W,H);
  const y=P.yaw+ry,p=Math.max(-.2,Math.min(1.35,P.pitch+rp)),cy=Math.cos(y),sy=Math.sin(y),cp=Math.cos(p),sp=Math.sin(p),D=16;
  const rot=a=>{const x=a[0]*cy+a[2]*sy,z=-a[0]*sy+a[2]*cy;return [x,a[1]*cp-z*sp,a[1]*sp+z*cp];};
  const pr=a=>{const q=rot(a),k=D/(D-q[2])*P.zoom*Math.min(1,W/330);return [W/2+q[0]*k,H/2-(q[1]-P.cy)*k,q[2]];};
  const L=[],O=[],light=[-.35,.7,.62];
  const g={P,line:(a,b,c,w=5,d)=>O.push(()=>{const A=pr(a),B=pr(b);ctx.setLineDash(d||[]);ctx.lineCap='round';ctx.lineWidth=w;ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);ctx.stroke();ctx.setLineDash([]);}),
   path:(pts,c,w=5)=>O.push(()=>{ctx.lineJoin='round';ctx.lineWidth=w;ctx.strokeStyle=c;ctx.beginPath();pts.forEach((q,i)=>{const A=pr(q);i?ctx.lineTo(A[0],A[1]):ctx.moveTo(A[0],A[1]);});ctx.stroke();}),
   text:(a,t,c,dx=0,dy=0,s=20,al=1)=>{if(al>.02)O.push(()=>{const A=pr(a);ctx.globalAlpha=al;ctx.font=`700 ${s}px Rubik, Arial, sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.direction=/[א-ת]/.test(t)?'rtl':'ltr';ctx.lineWidth=5;ctx.lineJoin='round';ctx.strokeStyle='#13233a';ctx.strokeText(t,A[0]+dx,A[1]+dy);ctx.fillStyle=c;ctx.fillText(t,A[0]+dx,A[1]+dy);ctx.globalAlpha=1;});},
   /* o:{n נורמל, al שקיפות, b קדימות, back:מציירים רק פנים אחוריות, two:דו־צדדי, st קו} */
   poly:(pts,c,o={})=>{const Q=pts.map(pr);const m=pts.reduce((s,q)=>V3.add(s,q),[0,0,0]).map(x=>x/pts.length),R=rot(m);let k=1;
    if(o.n){const n=rot(o.n),vis=V3.dot(n,V3.sub([0,0,D],R))>0;if(!o.two&&vis===!!o.back)return;const l=V3.dot(vis?n:V3.mul(n,-1),light);k=.6+.42*Math.max(0,l);if(o.two&&!vis)k*=.8;}
    L.push({d:R[2]+(o.b||0),f:()=>{const [r,gg,b]=HX(c).map(v=>Math.min(255,Math.round(v*k)));ctx.globalAlpha=o.al==null?1:o.al;ctx.beginPath();Q.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.closePath();ctx.fillStyle=`rgb(${r},${gg},${b})`;ctx.fill();ctx.lineWidth=o.st?1.5:.7;ctx.strokeStyle=o.st||ctx.fillStyle;if(o.st||o.al==null)ctx.stroke();ctx.globalAlpha=1;}});},
   /* גליל: תחתית ב־y. o:{side,top,bot,al,b,back,xf} */
   cyl:(x,yy,z,r,h,o)=>{const N=40,X=o.xf||(a=>a),c=i=>{const t=i/N*2*Math.PI;return [Math.sin(t),Math.cos(t)];},nn=(a,n)=>V3.sub(X(V3.add(a,n)),X(a)),oo={al:o.al,b:o.b,back:o.back};
    if(o.side)for(let i=0;i<N;i++){const A=c(i),B=c(i+1),M0=c(i+.5),q=(u,t)=>X([x+u[0]*r,yy+t,z+u[1]*r]);g.poly([q(A,0),q(B,0),q(B,h),q(A,h)],o.side,{...oo,n:nn([x,yy,z],[M0[0],0,M0[1]])});}
    const cap=(t,col,ny)=>{if(!col)return;const v=[];for(let i=0;i<N;i++){const A=c(i);v.push(X([x+A[0]*r,yy+t,z+A[1]*r]));}g.poly(v,col,{...oo,b:(o.b||0)+.02,n:nn([x,yy,z],[0,ny,0]),st:o.st});};cap(h,o.top,1);cap(0,o.bot,-1);},
   /* כוס שקופה עם מים. lv 0..1 */
   glass:(x,yy,z,r,h,lv,o={})=>{const b=o.b||0;g.cyl(x,yy,z,r,h,{side:'#9fb8d8',bot:'#9fb8d8',al:.3,b:b-8,back:true,xf:o.xf});if(lv>.005)g.cyl(x,yy,z,r*.96,h*lv,{side:'#2f8fe0',top:'#7cc8ff',b,xf:o.xf});g.cyl(x,yy,z,r,h,{side:'#cfe3ff',al:.16,b:b+8,xf:o.xf});g.path(Array.from({length:41},(_,i)=>{const t=i/40*2*Math.PI,q=[x+Math.sin(t)*r,yy+h,z+Math.cos(t)*r];return o.xf?o.xf(q):q;}),'#e8f1ff',2);},
   ring:(x,yy,z,r,c,w=6)=>g.path(Array.from({length:61},(_,i)=>{const t=i/60*2*Math.PI;return [x+Math.sin(t)*r,yy,z+Math.cos(t)*r];}),c,w),
   /* תווית באורך 2πr: t=0 מגולגלת סביב הגליל, t=1 מלבן שטוח. האורך נשמר בדיוק. */
   label:(yy,r,h,t,z0,col,o={})=>{const N=44,k=(1-t)/r,pt=(s,v)=>k<1e-4?[s,yy+v,z0]:[Math.sin(s*k)/k,yy+v,z0-(1-Math.cos(s*k))/k];for(let i=0;i<N;i++){const a=(i/N*2-1)*Math.PI*r,b=((i+1)/N*2-1)*Math.PI*r,m=(a+b)/2;g.poly([pt(a,0),pt(b,0),pt(b,h),pt(a,h)],col,{two:true,n:[Math.sin(m*k),0,Math.cos(m*k)],b:o.b||0});}return pt;}};
  sc.draw(g,P);L.sort((a,b)=>a.d-b.d).forEach(e=>e.f());O.forEach(f=>f());}
 const run=()=>{raf=0;if(!cv.isConnected)return;if(tw){const u=Math.min(1,(performance.now()-tw.t0)/tw.ms),e=u<.5?2*u*u:1-2*(1-u)*(1-u);for(const k in tw.to)P[k]=tw.from[k]+(tw.to[k]-tw.from[k])*(tw.lin&&tw.lin.includes(k)?u:e);if(u>=1)tw=null;}frame();if(tw)raf=requestAnimationFrame(run);};
 const kick=()=>{if(!raf)raf=requestAnimationFrame(run);};
 let last=null;cv.style.touchAction='pan-y';cv.onpointerdown=e=>{last=[e.clientX,e.clientY];try{cv.setPointerCapture(e.pointerId);}catch(_){}};cv.onpointermove=e=>{if(!last||sc.flat)return;ry+=(e.clientX-last[0])*.011;rp+=(e.clientY-last[1])*.008;last=[e.clientX,e.clientY];kick();};cv.onpointerup=cv.onpointercancel=()=>{last=null;};
 if(typeof ResizeObserver!=='undefined'){const ro=new ResizeObserver(()=>cv.isConnected?kick():ro.disconnect());ro.observe(cv);}
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(kick);kick();
 return {go(to,ms=1100,lin){const from={};for(const k in to){if(P[k]==null)P[k]=0;from[k]=P[k];}ry*=.0;rp*=.0;if(tw)Object.assign(P,tw.to);for(const k in to)from[k]=P[k];if(calm){Object.assign(P,to);tw=null;}else tw={from,to,ms,lin,t0:performance.now()};kick();},busy:()=>!!tw};}
/* 🔊 בהסבר תלת־ממדי: לחיצה אחת מפעילה הקראה לכל הצעדים, לחיצה נוספת מכבה */
let S3A=false;document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#ttsb');if(!b||!document.querySelector('#s3c'))return;S3A=!S3A;b.style.borderColor=S3A?'var(--ok)':'';if(!S3A){speechSynthesis.cancel();e.stopImmediatePropagation();}},true);
/* מסך ההסבר: ציור, משפט אחד, כפתור אחד */
document.head.insertAdjacentHTML('beforeend',`<style>.s3{position:relative}.s3 canvas{display:block;width:100%;height:min(290px,38vh);cursor:grab;border-radius:14px;background:#13233a}.s3 .tip{position:absolute;top:6px;inset-inline-start:10px;font-size:14px;color:var(--muted)}
.s3c{min-height:84px;display:flex;align-items:center;justify-content:center;text-align:center;font:700 23px/1.45 Rubik,sans-serif;padding:8px 2px}.s3d{display:flex;gap:6px;justify-content:center;margin:2px 0 10px}.s3d i{width:9px;height:9px;border-radius:50%;background:var(--line)}.s3d i.on{background:var(--acc)}
.s3b{display:flex;gap:10px}.s3b .btn{min-height:58px;margin:0}.s3b .btn.main{flex:1;font-size:22px}</style>`);
function recap3d(n,one,h){const c=RECAP[n],sc=c.s3,N=RECAP.length;let i=0;$('#sc').textContent='';const back=S&&S.mode&&S.q?{...S}:null;
 V.innerHTML=`<div class="card pop"><span class="kind">${APP.core&&n<APP.core?`${n+1} מתוך ${APP.core}`:APP.core?`טריק ${n+1-APP.core} מתוך ${N-APP.core}`:`הסבר ${n+1} מתוך ${N}`}</span><h2 style="margin:4px 0 8px">${c.h}</h2><div class="s3"><canvas role="img" aria-label="${c.h.replace(/<[^>]+>/g,'')} – ציור תלת־ממדי"></canvas>${sc.flat?'':'<span class="tip">👆 אפשר לסובב</span>'}</div><div class="s3c" id="s3c" role="status" aria-live="polite"></div><div class="s3d">${sc.steps.map(()=>'<i></i>').join('')}</div><div class="s3b"><button class="btn main" id="nx" type="button"></button><button class="btn sec" id="pv" type="button" aria-label="צעד אחורה">↪</button></div></div>`;
 const m=solid3d(V.querySelector('canvas'),sc),D=V.querySelectorAll('.s3d i');
 /* צעד אחורה: מחשבים את כל הפרמטרים עד הצעד הזה */
 const at=k=>Object.assign({},sc.view,sc.init,...sc.steps.slice(0,k+1).map(s=>s.p||{}));
 const show=(b)=>{const s=sc.steps[i],end=i===sc.steps.length-1;$('#s3c').innerHTML=`<div class="pop">${s.c}</div>`;D.forEach((d,j)=>d.classList.toggle('on',j<=i));m.go(at(i),b?500:s.ms||1100,s.lin);
  const nx=$('#nx');nx.dataset.more=end?'':'1';nx.textContent=end?(one?(back?'חזרה לשאלה ←':'סיימתי ←'):(APP.chkN||3)+' שאלות ←'):'הלאה ←';$('#pv').style.visibility=i||n?'visible':'hidden';if(S3A&&window.speechSynthesis){speechSynthesis.cancel();const t=$('#ttsb');if(t&&t.onclick)setTimeout(()=>t.onclick(),60);}};
 $('#nx').onclick=()=>{if(i<sc.steps.length-1){i++;show();return;}if(!one)return chkStart(n);if(back&&!back.done){S=back;draw();}else menu();};
 $('#pv').onclick=()=>{if(i){i--;show(true);}else if(n)h(n-1,one);};show();window.scrollTo(0,0);}
