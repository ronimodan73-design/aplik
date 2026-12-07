/* ---- עזרים ---- */
const XC="var(--ele)", OPC="var(--bad)", OK="var(--good)", INK="var(--ink)", MU="var(--muted)", MUL="var(--det)";
const SVGM=/[+\-−]?[0-9xyma-zA-Z²₁₂½¼√(](?:[0-9xyma-zA-Z²₁₂½¼√\s+\-−·:=(),/.°]*[0-9xyma-zA-Z²₁₂½¼)°])?/g;
function heb(s){ s=String(s); return /[א-ת]/.test(s)?s.replace(SVGM,m=>/[+\-−·:=½¼]/.test(m)?"\u202A"+m+"\u202C":m):s; }
function HC(x,y,s,a){ s=heb(s); return tx(x,y,s,Object.assign({direction:/[א-ת]/.test(s)?"rtl":"ltr","text-anchor":"middle","font-size":22,fill:INK},a||{})); }
function HR(x,y,s,a){ s=heb(s); return tx(x,y,s,Object.assign({direction:/[א-ת]/.test(s)?"rtl":"ltr","text-anchor":"start","font-size":22,fill:INK},a||{})); }
function M(x,y,parts,size,a){ const t=el("text",Object.assign({x,y,"font-size":size||30,direction:"ltr","text-anchor":"middle","font-weight":700},a||{}));
  for(const [s,c] of parts){ const sp=el("tspan",{fill:c||INK},t); sp.textContent=s; } return t; }
function pop(t,a){ return E(t,a,a+.6); }
/* פותר: שורות משוואה עם "=" מיושר, פעולה בצד ("/ −7") וכרטיס "מה עשינו?" */
const EQX=330; let Y1=95, DY=72, FS=40;
function side(x,y,parts,anchor,op){ const t=el("text",{x,y,"font-size":FS,"font-weight":700,direction:"ltr","text-anchor":anchor,opacity:op});
  for(const [s,c] of parts){ const sp=el("tspan",{fill:c||INK},t); sp.textContent=s; } return t; }
function wr(e,u,rtl){ if(u<1) e.setAttribute("style",`clip-path:inset(-40% ${rtl?0:(1-u)*100}% -40% ${rtl?(1-u)*100:0}%)`); return e; }
function chalk(e,u,rtl){ if(u<=0||u>=1) return; const b=e.getBBox(), x=rtl?b.x+b.width*(1-u):b.x+b.width*u, y=b.y+b.height*.55;
  el("rect",{x:x-4,y:y-26,width:9,height:34,rx:3,fill:"var(--muted)",transform:`rotate(28 ${x} ${y})`}); el("circle",{cx:x,cy:y+6,r:3,fill:"var(--muted)",opacity:.5}); }
function solve(t,lines,o){ const _sv=[FS,DY,Y1]; if(o){ FS=o.fs||FS; DY=o.dy||DY; Y1=o.y0||Y1; } try{ solve0(t,lines); } finally { FS=_sv[0]; DY=_sv[1]; Y1=_sv[2]; } }
function solve0(t,lines){ let card=null;
  const YS=[]; lines.reduce((y,ln)=>{ YS.push(y); return y+(ln.under?DY+FS*0.75:DY); },Y1-(lines.some(l=>l.under)?5:0));
  lines.forEach((ln,i)=>{ if(t<ln.t) return; const y=YS[i];
    const uL=seg(t,ln.t,ln.t+.7), uE=seg(t,ln.t+.7,ln.t+.85), uR=seg(t,ln.t+.85,ln.t+1.4);
    const Lt=wr(side(EQX-22,y,ln.L,"end",1),uL); chalk(Lt,uL);
    if(uE>0) wr(tx(EQX,y,"=",{"text-anchor":"middle","font-size":FS,"font-weight":700,fill:INK}),uE);
    let Rt=null; if(uR>0){ Rt=wr(side(EQX+22,y,ln.R,"start",1),uR); chalk(Rt,uR); }
    if(ln.ring && t>ln.t+1.5){ const T=(ln.ring[0]==="L"?Lt:Rt); const sp=T&&T.children[ln.ring[1]]; if(sp){ const b=sp.getBBox(), lead=/^\s/.test(sp.textContent)?10:0, end=ln.ringEnd??ln.opt??99, o=pop(t,ln.t+1.5)*(t>end+.6?0.35:1);
      el("ellipse",{cx:b.x+lead+(b.width-lead)/2,cy:b.y+b.height/2+2,rx:(b.width-lead)/2+7,ry:b.height/2+4,fill:"none",stroke:OPC,"stroke-width":3.5,pathLength:1,"stroke-dasharray":`${E(t,ln.t+1.5,ln.t+2.3)} 1`,opacity:o}); } }
    if(ln.fin && t>ln.t+1.5) el("rect",{x:EQX-120,y:y-FS*1.05,width:240,height:FS*1.45,rx:12,fill:"none",stroke:OK,"stroke-width":4,opacity:pop(t,ln.t+1.5)});
    if(ln.arcs && t>ln.t+1.5) ln.arcs(Lt,t-ln.t-1.5);
    if(ln.op && t>=ln.opt){ const uo=seg(t,ln.opt,ln.opt+.5); const rb=Rt?Rt.getBBox():null, ox=rb?Math.min(600,rb.x+rb.width+34):560; const ot=wr(tx(ox,y,"\u202D/ "+ln.op+"\u202C",{"text-anchor":"start","font-size":32,"font-weight":700,fill:OPC,direction:"ltr"}),uo); chalk(ot,uo); }
    if(ln.under && ln.op && t>=ln.opt+.5){ const uu=seg(t,ln.opt+.5,ln.opt+1.1), ua=wr(side(EQX-22,y+FS*1.1,[[ln.op,OPC]],"end",1),uu); ua.setAttribute("font-size",Math.round(FS*.7)); chalk(ua,uu);
      const ub=wr(side(EQX+22,y+FS*1.1,[[ln.op,OPC]],"start",1),seg(t,ln.opt+1.1,ln.opt+1.7)); ub.setAttribute("font-size",Math.round(FS*.7)); if(t<ln.opt+1.1) ub.setAttribute("opacity",0); else chalk(ub,seg(t,ln.opt+1.1,ln.opt+1.7));
      el("line",{x1:EQX-200,y1:y+FS*1.4,x2:EQX+200,y2:y+FS*1.4,stroke:"var(--grid)","stroke-width":2,opacity:pop(t,ln.opt+1.7)}); }
    if(ln.ex && t>=(ln.opt??ln.t)) card=[ln.ex,(ln.opt??ln.t)+.5,ln.why]; });
  el("rect",{x:660,y:50,width:280,height:400,rx:18,fill:"var(--soft)"});
  HC(800,88,"מה עשינו?",{"font-size":25,"font-weight":700,fill:XC});
  el("line",{x1:690,y1:258,x2:910,y2:258,stroke:"var(--grid)","stroke-width":2});
  HC(800,296,"למה?",{"font-size":25,"font-weight":700,fill:OK});
  if(card){ let tt=card[1]; const all=[...card[0].map((l,k)=>[l,132+k*38,22,k===0?700:400]),...(card[2]||[]).map((l,k)=>[l,340+k*38,21,400])];
    all.forEach(([l,y,fs,fw])=>{ const u=seg(t,tt,tt+.4); tt+=.45; if(u<=0) return; const rtl=/[א-ת]/.test(l);
      const e=wr(HC(800,y,l,{"font-size":fs,"font-weight":fw}),u,rtl); chalk(e,u,rtl); }); } }
function arcs(Lt,u,from,targets){ const P0=i=>(Lt.getStartPositionOfChar(i).x+Lt.getEndPositionOfChar(i).x)/2, P=i=>Array.isArray(i)?(P0(i[0])+P0(i[1]))/2:P0(i), y=Lt.getAttribute("y")-38;
  targets.forEach((j,k)=>{ const x1=P(from), x2=P(j), w=E(u,k*.7,k*.7+.7); if(w<=0) return;
    el("path",{d:`M${x1},${y} Q${(x1+x2)/2},${y-40-k*16} ${x2},${y}`,fill:"none",stroke:MUL,"stroke-width":3,pathLength:1,"stroke-dasharray":`${w} 1`}); }); }


/* המטרה: לבודד את הנעלם */
function goal(t,v){ v=v||"x"; const o=pop(t,.1);
  el("rect",{x:40,y:2,width:600,height:36,rx:10,fill:"rgba(199,122,0,.10)",stroke:XC,"stroke-width":2,opacity:o});
  const g=el("text",{x:620,y:28,"font-size":21,"font-weight":700,direction:"rtl","text-anchor":"start",fill:INK,opacity:o});
  [["🎯 המטרה: לבודד את ",INK],[v,XC],[" — ש־",INK],[v,XC],[" יישאר לבד באגף",INK]].forEach(([a,c])=>{ const sp=el("tspan",{fill:c},g); sp.textContent=a; }); }
