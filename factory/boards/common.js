/* ---- עזרים ---- */
/* רוני 14.12.2026 (ברירת מחדל לכל הלוחות): המילה שמסבירים מודגשת ובצבע אחר.
   כל לוח יכול להגדיר KEY=["ממוצע","סכום",...] בראש קובץ ה-steps. בלי KEY — רשימת המונחים הכללית. */
var KEYC="#0B5FA5";
var KEY_DEFAULT=["שכיחות יחסית","ערך קיצוני","חלוקה שווה","שכיחות","ממוצע","חציון","שכיח","סכום","האמצע","חילוק","כפל","סימן","חיובי","שלילי","פעולה הפוכה","משוואה","אגף","יחס","שיפוע","פונקציה","היתר","ניצב","זווית"];
function kwMark(e){ try{ if(!e||e.childElementCount) return e; const s=e.textContent; if(!/[א-ת]/.test(s)) return e;
  const f=e.getAttribute("fill"); if(f&&f!==INK) return e;
  const K=(typeof KEY!=="undefined"&&KEY&&KEY.length?KEY:KEY_DEFAULT).slice().sort((a,b)=>b.length-a.length);
  const esc=K.map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|"); if(!esc) return e;
  const re=new RegExp("((?:^|[^א-ת])(?:[והבלמשכ]{0,2}))("+esc+")(?![א-ת]{2})","g");
  let m,last=0,parts=[]; while((m=re.exec(s))){ const st=m.index+m[1].length-(m[1].replace(/^[^א-ת]/,"").length); const en=m.index+m[0].length; if(st>last) parts.push([s.slice(last,st),0]); parts.push([s.slice(st,en),1]); last=en; }
  if(!parts.length) return e; if(last<s.length) parts.push([s.slice(last),0]);
  e.textContent=""; parts.forEach(([p,k])=>{ const sp=document.createElementNS("http://www.w3.org/2000/svg","tspan"); sp.textContent=p; if(k){ sp.setAttribute("class","kw"); sp.setAttribute("fill",KEYC); sp.setAttribute("font-weight","800"); } e.appendChild(sp); });
 }catch(_){ } return e; }
const XC="var(--ele)", OPC="var(--bad)", OK="var(--good)", INK="var(--ink)", MU="var(--muted)", MUL="var(--det)";
const SVGM=/[+\-−]?[0-9xyma-zA-Z²₁₂½¼√(](?:[0-9xyma-zA-Z²₁₂½¼√\s+\-−·:=(),/.°]*[0-9xyma-zA-Z²₁₂½¼)°])?/g;
function heb(s){ s=String(s); return /[א-ת]/.test(s)?s.replace(SVGM,m=>/[+\-−·:=½¼]/.test(m)?"\u202A"+m+"\u202C":m):s; }
function HC(x,y,s,a){ s=heb(s); return kwMark(tx(x,y,s,Object.assign({direction:/[א-ת]/.test(s)?"rtl":"ltr","text-anchor":"middle","font-size":22,fill:INK},a||{}))); }
function HR(x,y,s,a){ s=heb(s); return kwMark(tx(x,y,s,Object.assign({direction:/[א-ת]/.test(s)?"rtl":"ltr","text-anchor":"start","font-size":22,fill:INK},a||{}))); }
function fillT(sp,s){ const F={"½":["1","2"],"¼":["1","4"],"¾":["3","4"]}; const bits=String(s).split(/([½¼¾])/);
  if(bits.length===1){ sp.textContent=s; return; }
  bits.forEach(b=>{ if(!b) return; if(!F[b]){ const q=el("tspan",{},sp); q.textContent=b; return; }
    const n=el("tspan",{"font-size":"56%",dy:"-0.55em",dx:"0.14em"},sp); n.textContent=F[b][0];
    n.setAttribute("class","fn"); const d=el("tspan",{"font-size":"56%",dx:"-0.62em",dy:"1.02em",class:"fd"},sp); d.textContent=F[b][1];
    const r=el("tspan",{dy:"-0.47em",dx:"0.06em"},sp); r.textContent="\u200A"; }); }
function keepAnswer(){ const fg=document.getElementById("fg"); const R=[...fg.querySelectorAll("rect[stroke='var(--good)']")]; if(!R.length) return;
  const box=R.map(r=>{ const b=r.getBoundingClientRect(); return [b.left,b.top,b.right,b.bottom]; });
  [...fg.querySelectorAll("text,rect[stroke='var(--good)']")].forEach(e=>{ if(e.parentNode!==fg) return; const b=e.getBoundingClientRect(), cx=(b.left+b.right)/2, cy=(b.top+b.bottom)/2;
    if(e.matches("rect")||box.some(q=>cx>=q[0]&&cx<=q[2]&&cy>=q[1]&&cy<=q[3])) fg.appendChild(e); }); }
function makeRoom(top){ const fg=document.getElementById("fg"); const L=[...fg.querySelectorAll("text,line,rect,ellipse,path,circle,polyline,polygon,image")].filter(k=>{ if(k.closest("defs")) return false; try{ const b=k.getBBox(); return b.width+b.height>0 && b.x+b.width<=656 && b.y>56 && !(b.width>600 && b.height>300); }catch(e){ return false; } });
  if(!L.length) return; let bot=0; L.forEach(k=>{ const b=k.getBBox(); bot=Math.max(bot,b.y+b.height); }); if(bot<=top) return;
  const s=Math.max(0.55,(top-66)/(bot-66)), tr=`translate(330,66) scale(${s}) translate(-330,-66)`; L.forEach(k=>{ const o=k.getAttribute("transform"); k.setAttribute("transform",tr+(o?" "+o:"")); }); }
function M(x,y,parts,size,a){ const t=el("text",Object.assign({x,y,"font-size":size||30,direction:"ltr","text-anchor":"middle","font-weight":700},a||{}));
  for(const [s,c] of parts){ const sp=el("tspan",{fill:c||INK},t); fillT(sp,s); } return t; }
function pop(t,a){ return E(t,a,a+.6); }
/* פותר: שורות משוואה עם "=" מיושר, פעולה בצד ("/ −7") וכרטיס "מה עשינו?" */
const EQX=330; let Y1=95, DY=72, FS=40;
/* קו הצהרת כוונות: קו אנכי ארוך בין המשוואה לעמודת הפעולות (מופעל בקובצי המשוואות) */
let INTENT_COL=false;
/* x תמיד משמאל: כש־x נמצא רק באגף ימין, מוסיפים שורת "מחליפים בין האגפים" ומכאן x משמאל */
let SOLVE_BOTTOM=0, X_LEFT=false, XSH=0, XL_PROBE=false; const XSWAP=3;
function _txt(p){ return Array.isArray(p)?p.map(a=>a[0]).join(""):String(p??""); }
function _hasV(p){ return /[a-z]/.test(_txt(p)); }
function _sw(ln,sh){ const n=Object.assign({},ln); n.t=ln.t+sh; if(ln.opt!=null) n.opt=ln.opt+sh; if(ln.ringEnd!=null) n.ringEnd=ln.ringEnd+sh; delete n.arcs;
  if(ln.div){ const d=ln.div, num=Array.isArray(d.rn)?d.rn:[[d.rn,INK]]; n.div=Object.assign({},d,{num,rn:d.num,cutSide:d.cutSide==="R"?"L":"R"}); return n; }
  n.L=ln.R; n.R=ln.L; if(ln.ring) n.ring=[ln.ring[0]==="L"?"R":"L",ln.ring[1]]; if(ln.marks) n.marks=ln.marks.map(([a,...r])=>[a==="L"?"R":"L",...r]); return n; }
function xLeft(lines){ const k=lines.findIndex(l=>!l.div && l.R && _hasV(l.R) && !_hasV(l.L)); if(k<0) return lines;
  const a=lines[k], out=lines.slice(0,k), base={L:a.L,R:a.R,t:a.t,marks:a.marks,arcs:a.arcs,fin:a.fin};
  if(!a.op && a.ex) base.ex=a.ex, base.why=a.why;
  const s0=a.t+1.6, sw=_sw(a,s0-a.t); sw.t=s0; delete sw.fin; delete sw.ex0; delete sw.why0;
  sw.swapMark=true; sw.ex0=["מחליפים בין האגפים","כדי ש־x יהיה משמאל"]; sw.why0=["שני האגפים שווים,","אז מותר להחליף ביניהם"];
  if(a.op){ sw.opt=a.opt+XSWAP; sw.ex=a.ex; sw.why=a.why; } else { delete sw.ex; delete sw.why; delete sw.opt; sw.ex=sw.ex0; sw.why=sw.why0; delete sw.ex0; delete sw.why0; }
  if(a.fin){ sw.fin=true; }
  delete base.fin; out.push(base,sw); lines.slice(k+1).forEach(l=>out.push(_sw(l,XSWAP))); XSH=XSWAP; return out; }
function side(x,y,parts,anchor,op){ const t=el("text",{x,y,"font-size":FS,"font-weight":700,direction:"ltr","text-anchor":anchor,opacity:op});
  for(const [s,c] of parts){ const sp=el("tspan",{fill:c||INK},t); fillT(sp,s); } return t; }
function wr(e,u,rtl){ if(u<1) e.setAttribute("style",`clip-path:inset(-40% ${rtl?0:(1-u)*100}% -40% ${rtl?(1-u)*100:0}%)`); return e; }
function chalk(e,u,rtl){ if(u<=0||u>=1) return; if(typeof NO_PEN!=="undefined"&&NO_PEN) return; const b=e.getBBox(), x=rtl?b.x+b.width*(1-u):b.x+b.width*u, y=b.y+b.height*.62;
  const g=el("g",{transform:`translate(${x} ${y}) rotate(32)`}); el("path",{d:"M-3,-7 L3,-7 L1.5,0 L-1.5,0 Z",fill:"#1F2A44"},g);
  el("rect",{x:-7,y:-50,width:14,height:44,rx:4,fill:"#2F6FD6"},g); el("rect",{x:-7,y:-60,width:14,height:12,rx:4,fill:"#1F2A44"},g); el("rect",{x:-7,y:-30,width:14,height:4,fill:"#fff",opacity:.6},g); }
function solve(t,lines,o){ XSH=0; if(X_LEFT) lines=xLeft(lines); if(XL_PROBE) return; const _sv=[FS,DY,Y1]; if(o){ FS=o.fs||FS; DY=o.dy||DY; Y1=o.y0||Y1; } if(XSH) DY=Math.round(DY*0.86); try{ solve0(t,lines); } finally { FS=_sv[0]; DY=_sv[1]; Y1=_sv[2]; } }
function solve0(t,lines){ let card=null;
  const YS=[]; lines.reduce((y,ln,i)=>{ if(ln.div) y+=FS*0.5; YS.push(y); return y+(ln.under?DY+FS*(ln.marks?0.95:0.75):ln.div?DY+FS*0.9:DY); },Y1-(lines.some(l=>l.under)?5:0));
  let COLX=null; const opI=lines.findIndex(l=>l.op);
  if(INTENT_COL && opI>=0){ let mw=0; lines.forEach(ln=>{ if(!ln.R) return; const m=side(EQX+22,-500,ln.R,"start",0); mw=Math.max(mw,m.getBBox().width); m.remove(); });
    COLX=Math.max(EQX+138,Math.min(600,EQX+22+mw+26));
    if(t>=lines[opI].opt){ let last=opI; lines.forEach((ln,i)=>{ if(t>=ln.t) last=Math.max(last,i); });
      const yb=YS[last]+(lines[last].under?FS*1.45:lines[last].div?FS*1.1:FS*0.45);
      el("line",{x1:COLX,y1:YS[opI]-FS*1.0,x2:COLX,y2:yb,stroke:OPC,"stroke-width":3,"stroke-linecap":"round",opacity:pop(t,lines[opI].opt)}); } }
  SOLVE_BOTTOM=YS[YS.length-1]+(lines[lines.length-1].div?FS*0.9:FS*0.45);
  lines.forEach((ln,i)=>{ if(t<ln.t) return; const y=YS[i];
    if(ln.swapMark) HC(95,y-6,"⇄ מחליפים",{"font-size":19,fill:"var(--det)","font-weight":700,opacity:pop(t,ln.t)});
    if(ln.div){ drawDiv(t,ln,y); if(ln.ex) card=[ln.ex,ln.t+1.2,ln.why]; return; }
    const uL=seg(t,ln.t,ln.t+.7), uE=seg(t,ln.t+.7,ln.t+.85), uR=seg(t,ln.t+.85,ln.t+1.4);
    const Lt=wr(side(EQX-22,y,ln.L,"end",1),uL); chalk(Lt,uL);
    if(uE>0) wr(tx(EQX,y,"=",{"text-anchor":"middle","font-size":FS,"font-weight":700,fill:INK}),uE);
    let Rt=null; if(uR>0){ Rt=wr(side(EQX+22,y,ln.R,"start",1),uR); chalk(Rt,uR); }
    if(i===0 && t>=ln.t+1.4 && Rt){ const ol=pop(t,ln.t+1.4), lb=Lt.getBBox(), rb=Rt.getBBox(), ya=y-FS*0.92, A={"font-size":16,fill:"var(--muted)","font-weight":700,opacity:ol};
      HC(rb.x+rb.width/2,ya,"אגף ימין",A);
      if(!ln.arcs) HC(lb.x+lb.width/2,ya,"אגף שמאל",A); else if(lb.x>100) HC(lb.x-38,y-FS*0.3,"אגף שמאל",Object.assign({},A,{"font-size":15})); else HC(lb.x+34,ya,"אגף שמאל",A); }
    if(ln.marks && t>ln.t+1.5) ln.marks.forEach(([sd,k,sh],j)=>{ const T=sd==="L"?Lt:Rt, sp=T&&T.children[k]; if(!sp) return; const b=sp.getBBox(), lead=/^\s/.test(sp.textContent)?10:0, x1=b.x+lead, x2=b.x+b.width, yy=b.y+b.height+3, w=E(t,ln.t+1.5+j*.25,ln.t+1.9+j*.25); if(w<=0) return;
      const c=sh==="x"?XC:"var(--opt)"; el("line",{x1,y1:yy,x2:x1+(x2-x1)*w,y2:yy,stroke:c,"stroke-width":3.5,"stroke-linecap":"round"}); if(sh!=="x") el("line",{x1,y1:yy+6,x2:x1+(x2-x1)*w,y2:yy+6,stroke:c,"stroke-width":3.5,"stroke-linecap":"round"}); });
    if(ln.ring && t>ln.t+1.5){ const T=(ln.ring[0]==="L"?Lt:Rt); const sp=T&&T.children[ln.ring[1]]; if(sp){ const b=sp.getBBox(), lead=/^\s/.test(sp.textContent)?10:0, end=ln.ringEnd??ln.opt??99, o=pop(t,ln.t+1.5)*(t>end+.6?0.35:1);
      el("ellipse",{cx:b.x+lead+(b.width-lead)/2,cy:b.y+b.height/2+2,rx:(b.width-lead)/2+7,ry:b.height/2+4,fill:"none",stroke:OPC,"stroke-width":3.5,pathLength:1,"stroke-dasharray":`${E(t,ln.t+1.5,ln.t+2.3)} 1`,opacity:o}); } }
    if(ln.fin && t>ln.t+1.5) el("rect",{x:EQX-120,y:y-FS*1.05,width:240,height:FS*1.45,rx:12,fill:"none",stroke:OK,"stroke-width":4,opacity:pop(t,ln.t+1.5)});
    if(ln.arcs && t>ln.t+1.5) ln.arcs(Lt,t-ln.t-1.5);
    if(ln.op && t>=ln.opt){ const uo=seg(t,ln.opt,ln.opt+.5); const rb=Rt?Rt.getBBox():null, ox=COLX!=null?COLX+16:rb?Math.min(600,rb.x+rb.width+34):560; const ot=wr(tx(ox,y,"\u202D/ "+ln.op+"\u202C",{"text-anchor":"start","font-size":32,"font-weight":700,fill:OPC,direction:"ltr"}),uo); if(COLX!=null){ const ow=ot.getBBox().width, av=652-ox; if(ow>av) ot.setAttribute("font-size",Math.floor(32*av/ow)); } chalk(ot,uo); }
    if(ln.under && ln.op && t>=ln.opt+.5){ const uu=seg(t,ln.opt+.5,ln.opt+1.1), ua=wr(side(EQX-22,y+FS*(ln.marks?1.3:1.1),[[ln.op,OPC]],"end",1),uu); ua.setAttribute("font-size",Math.round(FS*.7)); chalk(ua,uu);
      const ub=wr(side(EQX+22,y+FS*(ln.marks?1.3:1.1),[[ln.op,OPC]],"start",1),seg(t,ln.opt+1.1,ln.opt+1.7)); ub.setAttribute("font-size",Math.round(FS*.7)); if(t<ln.opt+1.1) ub.setAttribute("opacity",0); else chalk(ub,seg(t,ln.opt+1.1,ln.opt+1.7));
      el("line",{x1:EQX-200,y1:y+FS*(ln.marks?1.6:1.4),x2:COLX!=null?Math.min(EQX+200,COLX-6):EQX+200,y2:y+FS*(ln.marks?1.6:1.4),stroke:"var(--grid)","stroke-width":2,opacity:pop(t,ln.opt+1.7)}); }
    if(ln.ex0 && t>=ln.t && (ln.opt==null||t<ln.opt)) card=[ln.ex0,ln.t+.5,ln.why0];
    if(ln.ex && t>=(ln.opt??ln.t)) card=[ln.ex,(ln.opt??ln.t)+.5,ln.why]; });
  el("rect",{x:660,y:50,width:280,height:400,rx:18,fill:"var(--soft)"});
  HC(800,88,"מה עשינו?",{"font-size":25,"font-weight":700,fill:XC});
  el("line",{x1:690,y1:258,x2:910,y2:258,stroke:"var(--grid)","stroke-width":2});
  HC(800,296,"למה?",{"font-size":25,"font-weight":700,fill:OK});
  if(card) (window.__say=window.__say||[]).push(card[0].concat(card[2]||[]).join(". "));
  if(card){ let tt=card[1]; const all=[...card[0].map((l,k)=>[l,132+k*38,22,k===0?700:400]),...(card[2]||[]).map((l,k)=>[l,340+k*38,21,400])];
    all.forEach(([l,y,fs,fw])=>{ const u=seg(t,tt,tt+.4); tt+=.45; if(u<=0) return; const rtl=/[א-ת]/.test(l);
      const e=wr(HC(800,y,l,{"font-size":fs,"font-weight":fw}),u,rtl); chalk(e,u,rtl); }); } }
function arcs(Lt,u,from,targets){ const n=Lt.getNumberOfChars(), s0=Lt.getStartPositionOfChar(0).x, s1=Lt.getEndPositionOfChar(n-1).x, bb=Lt.getBBox(), K=(s1-s0)?bb.width/(s1-s0):1, Q=x=>bb.x+(x-s0)*K, P0=i=>(Q(Lt.getStartPositionOfChar(i).x)+Q(Lt.getEndPositionOfChar(i).x))/2, P=i=>Array.isArray(i)?(P0(i[0])+P0(i[1]))/2:P0(i), y=Lt.getAttribute("y")-34;
  targets.forEach((j,k)=>{ const x1=P(from), x2=P(j), w=E(u,k*.7,k*.7+.7); if(w<=0) return;
    el("path",{d:`M${x1},${y} Q${(x1+x2)/2},${y-24-k*12} ${x2},${y}`,fill:"none",stroke:MUL,"stroke-width":3,pathLength:1,"stroke-dasharray":`${w} 1`}); }); }


/* המטרה: לבודד את הנעלם */
function goal(t,v){ v=v||"x"; const o=pop(t,.1);
  el("rect",{x:40,y:2,width:600,height:36,rx:10,fill:"#F4F6F9",stroke:"rgba(31,42,68,.12)","stroke-width":1.5,opacity:o});
  const g=el("text",{x:340,y:28,"font-size":21,"font-weight":600,direction:"rtl","text-anchor":"middle",fill:INK,opacity:o});
  [["המטרה: לבודד את ",INK],[v,XC],[" — ש־",INK],[v,XC],[" יישאר לבד באגף",INK]].forEach(([a,c])=>{ const sp=el("tspan",{fill:c},g); sp.textContent=a; }); }

/* חילוק כשבר + קו צמצום: div:{num:[parts], den:"3", rn:"15", cut:0} */
function fracSide(x,yc,num,den,anchor,u,fs){ const n=side(x,yc-fs*0.18,num,anchor,1); n.setAttribute("font-size",fs); wr(n,u);
  const b=n.getBBox(); const bx=b.x-6, bw=b.width+12;
  el("line",{x1:bx,y1:yc,x2:bx+bw*u,y2:yc,stroke:INK,"stroke-width":3});
  const d=tx(bx+bw/2,yc+fs*0.95,den,{"text-anchor":"middle","font-size":fs,"font-weight":700,fill:OPC,direction:"ltr",opacity:u>=1?1:0}); return [n,d]; }
function cut(e,t0,t){ if(!e||t<t0) return; const b=e.getBBox(), u=E(t,t0,t0+.5);
  el("line",{x1:b.x-4,y1:b.y+b.height+2,x2:b.x-4+(b.width+8)*u,y2:b.y+b.height+2-(b.height+4)*u,stroke:OPC,"stroke-width":3.5,"stroke-linecap":"round"}); }
function drawDiv(t,ln,y){ const d=ln.div, fs=FS*0.85, yc=y-FS*0.32, u=seg(t,ln.t,ln.t+.8);
  const [nL,dL]=fracSide(EQX-30,yc,d.num,d.den,"end",u,fs);
  if(t>ln.t+.8) tx(EQX,y,"=",{"text-anchor":"middle","font-size":FS,"font-weight":700,fill:INK});
  let nR=null, dR=null; if(t>ln.t+.9) [nR,dR]=fracSide(EQX+30,yc,Array.isArray(d.rn)?d.rn:[[d.rn,INK]],d.den,"start",seg(t,ln.t+.9,ln.t+1.5),fs);
  const R=d.cutSide==="R", sp=(R?nR:nL)&&(R?nR:nL).children[d.cut??0]; if(!sp) return; cut(sp,ln.t+1.7,t); cut(R?dR:dL,ln.t+2.1,t);
  if(t>ln.t+2.6){ const b=sp.getBBox(); tx(b.x+b.width/2,b.y-4,"1",{"text-anchor":"middle","font-size":fs*.55,"font-weight":700,fill:OK,direction:"ltr",opacity:pop(t,ln.t+2.6)}); } }
/* רוני 15.12.2026: כל שאלה נפתחת בלוח קריאה – השאלה נכתבת לאט, "מה שואלים?", "מילת המפתח" – והפתרון ממשיך באותו מסך */
function _wdur(s){ return Math.max(.7,String(s).length*.055); }
function wline(t,t0,e,rtl){ const u=seg(t,t0,t0+_wdur(e.textContent)); wr(e,u,rtl); chalk(e,u,rtl); return e; }
function qTimes(Q){ let tt=.6; const tq=Q.q.map(l=>{ const a=tt; tt+=_wdur(l)+.25; return a; }); const ta=tt+.4; tt=ta+.5+_wdur(Q.ask); const tk=tt+.3; return {tq,ta,tk,end:tk+2.4+_wdur(Q.why||"")}; }
function qPanel(t,Q){ const T=qTimes(Q);
  { const stars=(Q.st.match(/★+/)||[""])[0], rest=Q.st.replace(/★+/,"").trim(); HR(615,76,"שאלה "+Q.n+(rest?": "+rest:""),{"font-size":27,"font-weight":700,fill:XC}); if(stars) tx(70,78,stars,{"font-size":30,fill:"var(--det)","text-anchor":"start",direction:"ltr"}); }
  Q.q.forEach((l,k)=>{ if(t<T.tq[k]) return; wline(t,T.tq[k],HC(340,122+k*38,l,{"font-size":26,"font-weight":700}),/[א-ת]/.test(l)); });
  if(t<T.ta) return; const o=pop(t,T.ta);
  el("line",{x1:60,y1:268,x2:620,y2:268,stroke:"var(--grid)","stroke-width":2,opacity:o});
  HR(615,302,"מה שואלים?",{"font-size":25,"font-weight":700,fill:"var(--opt)",opacity:o});
  if(t>=T.ta+.5) wline(t,T.ta+.5,HC(340,340,Q.ask,{"font-size":25}),true);
  if(t<T.tk) return; const o2=pop(t,T.tk);
  HR(615,394,"מילת המפתח:",{"font-size":25,"font-weight":700,fill:OK,opacity:o2});
  const k=HC(330,394,Q.kw,{"font-size":28,"font-weight":800,opacity:o2}); try{ const b=k.getBBox(); const r=el("rect",{x:b.x-14,y:b.y-6,width:b.width+28,height:b.height+12,rx:12,fill:"rgba(242,169,0,.22)",stroke:"var(--det)","stroke-width":2.5,opacity:o2}); k.parentNode.insertBefore(r,k); }catch(e){}
  if(Q.why&&t>=T.tk+1.2) wline(t,T.tk+1.2,HC(340,442,"⇐ "+Q.why,{"font-size":23,fill:MU}),true); }
function withQ(st,Q){ const T=qTimes(Q), R=T.end+1.2, W=typeof wrapMath==="function"?wrapMath:(x=>x);
  return Object.assign({},st,{dur:st.dur+R,
    cap:[[0,"קוראים את השאלה לאט."],[T.ta,"מה שואלים?"],[T.tk,W("מילת המפתח: "+Q.kw)]].concat(st.cap.map(([a,b])=>[a+R,b])),
    draw(t){ if(t<R){ qPanel(t,Q); card(t,[[0,["קראנו את השאלה","לאט, עד הסוף"],["קודם מבינים,","אחר כך פותרים"]],[T.ta,["כתבנו:","מה שואלים?"],["כך יודעים","מה מחפשים"]],[T.tk,["סימנו את","מילת המפתח"],["היא אומרת לנו","מה לעשות"]]]); } else st.draw(t-R); }}); }
