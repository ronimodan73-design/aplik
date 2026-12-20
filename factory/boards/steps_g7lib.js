/* ---- סדרת ז׳ (מספרים מכוונים וזוויות) · ספרייה משותפת לדפים · מודל "מורה על הלוח" של הסטטיסטיקה · ערכה: רוני מודן (15.12.2026) ---- */
INTENT_COL=false; X_LEFT=false;
const HEB=s=>/[א-ת]/.test(String(s));
function _p(s,c){ return Array.isArray(s)?s:[[String(s),c||INK]]; }
/* שורת מתמטיקה שנכתבת לאט (תמיד משמאל לימין) */
function ML(t,t0,x,y,parts,fs){ if(t<t0) return null; const p=_p(parts), e=M(x,y,p,fs||30), n=p.map(a=>a[0]).join("").length, u=seg(t,t0,t0+Math.max(.6,n*.07)); wr(e,u); chalk(e,u); return e; }
/* שורה בעברית שנכתבת לאט. r: מיושרת לימין (x=615) */
function LINE(t,t0,x,y,s,o){ o=o||{}; if(t<t0) return null; if(!HEB(s)) return ML(t,t0,x,y,[[s,o.c||INK]],o.fs||30);
  return wline(t,t0,(o.r?HR:HC)(x,y,s,{"font-size":o.fs||25,"font-weight":o.fw||700,fill:o.c||INK}),true); }
function BOX(t,t0,txt){ if(t<t0) return; el("rect",{x:40,y:46,width:600,height:46,rx:12,fill:"#F4F6F9",stroke:"rgba(31,42,68,.12)","stroke-width":1.5,opacity:pop(t,t0)});
  wline(t,t0,HC(340,77,txt,{"font-size":26,"font-weight":700}),true); }
/* מה עשינו? / למה? – שורה בלי עברית נכתבת כמתמטיקה, משמאל לימין */
/* הערות "מה עשינו / למה" נכתבות לאט יותר מהלוח (CSTEP לשורה), וכרטיס מחכה שהקודם יסתיים */
var CSTEP=.85, CFADE=.6;
function cardSched(cards){ let pe=-9; return cards.map(c=>{ const s=Math.max(c[0],pe+.5); pe=s+.3+(c[1].length+c[2].length-1)*CSTEP+CFADE; return [s,c[1],c[2],pe]; }); }
function cardEnd(cards){ const s=cardSched(cards||[]); return s.length?s[s.length-1][3]:0; }
function card(t,cards){ cards=cardSched(cards); let c=null; cards.forEach(k=>{ if(t>=k[0]) c=k; });
  if(typeof NO_CARD!=="undefined"&&NO_CARD){ if(c) (window.__say=window.__say||[]).push(typeof SHORT_SAY!=="undefined"&&SHORT_SAY ? [c[1][0],c[2][0]].filter(x=>x&&HEB(x)).join(". ") : c[1].concat(c[2]).join(". ")); return; }
  el("rect",{x:660,y:50,width:280,height:400,rx:18,fill:"var(--soft)"});
  HC(800,88,"מה עשינו?",{"font-size":29,"font-weight":700,fill:XC});
  el("line",{x1:690,y1:258,x2:910,y2:258,stroke:"var(--grid)","stroke-width":2});
  HC(800,296,"למה?",{"font-size":29,"font-weight":700,fill:OK});
  if(!c) return; (window.__say=window.__say||[]).push(typeof SHORT_SAY!=="undefined"&&SHORT_SAY ? [c[1][0],c[2][0]].filter(x=>x&&HEB(x)).join(". ") : c[1].concat(c[2]).join(". "));
  let tt=c[0]+.3; [...c[1].map((l,k)=>[l,134+k*40,26,k===0?700:400]),...c[2].map((l,k)=>[l,342+k*40,25,400])].forEach(([l,y,fs,fw])=>{ const u=seg(t,tt,tt+CFADE); tt+=CSTEP; if(u<=0) return;
    const rtl=HEB(l), e=rtl?HC(800,y,l,{"font-size":fs,"font-weight":fw}):M(800,y,[[l,INK]],fs,{"font-weight":fw}); wr(e,u,rtl); chalk(e,u,rtl); }); }
function seq(t,cx,yc,items,fs){ fs=fs||34; const W=items.map(it=>{ const a=M(-3000,0,_p(it.s,it.c),fs), w=a.getBBox().width; a.remove(); return w; });
  const gap=fs*0.32, tot=W.reduce((a,b)=>a+b,0)+gap*(W.length-1); let x=cx-tot/2;
  items.forEach((it,i)=>{ const xc=x+W[i]/2; x+=W[i]+gap; if(t<it.at) return; const e=M(xc,yc+fs*0.32,_p(it.s,it.c),fs), u=seg(t,it.at,it.at+.5); wr(e,u); chalk(e,u); }); }
function rows(t,R,y0,dy,cx){ y0=y0||200; dy=dy||56; (R||[]).forEach((r,i)=>{ if(t<r.t) return; const it=r.p.map((x,k)=>Object.assign({at:r.t+k*.45},x)); seq(t,r.x||cx||340,r.y||(y0+i*dy),it,r.fs||30); }); }
function ruleB(t,t0,txt,bad){ if(t<t0) return; const o=pop(t,t0), C=bad?OPC:XC; (window.__say=window.__say||[]).push(txt);
  el("rect",{x:40,y:(typeof RULE_Y!=="undefined"?RULE_Y:388),width:600,height:60,rx:16,fill:bad?"rgba(217,59,48,.06)":"#EAF4FF",stroke:C,"stroke-width":3,opacity:o});
  HC(340,(typeof RULE_Y!=="undefined"?RULE_Y:388)+40,txt,{"font-size":txt.length>40?22:25,"font-weight":700,fill:bad?OPC:INK,opacity:o}); }
/* צעד פתרון: השאלה למעלה, שורות חישוב, מוקש וכרטיס */
function TS(o){ const last=Math.max(0,...(o.calc||[]).map(r=>r.t+r.p.length*.45),o.rule?o.rule[0]:0,o.end||0);
  const cap=[[0,o.q[0]]].concat((o.card||[]).map(c=>[c[0],c[1].join(o.capSep||" ")+(o.capSep?". ":" · ")+c[2].join(" ")]));
  return {g:o.g,nm:o.nm,title:o.title,key:o.key,dur:o.dur||Math.ceil(Math.max(last,cardEnd(o.card))+3.5),cap,note:"",
  draw(t){ HR(615,72,o.q[0],{"font-size":23,"font-weight":700,opacity:pop(t,0)});
    if(o.qm) M(o.qx||340,120,[[o.qm,XC]],30,{opacity:pop(t,.4)});
    if(o.ex) o.ex(t); rows(t,o.calc,o.y0,o.dy,o.cx);
    if(o.rule) ruleB(t,o.rule[0],o.rule[1],o.rule[2]); card(t,o.card||[]); }}; }
function SUM(o){ return {g:"📋 סיכום",nm:"📋 סיכום",title:o.title,key:o.key,dur:12,cap:[[0,o.title]],note:"",
  draw(t){ o.rows.forEach((r,i)=>{ const y=50+i*108, t0=.4+i*2.2, op=pop(t,t0); if(t<t0) return;
      el("rect",{x:40,y,width:600,height:94,rx:16,fill:"var(--soft)",stroke:"var(--grid)","stroke-width":2,opacity:op});
      HR(615,y+38,r[0],{"font-size":26,"font-weight":700,fill:r[3]?OPC:XC,opacity:op});
      HR(615,y+76,r[1],{"font-size":23,"font-weight":700,opacity:pop(t,t0+.4)});
      seq(t,o.sx||165,y+40,r[2].map(x=>Object.assign({at:t0+.8},x)),o.sf||24); });
    ruleB(t,7.2,o.check); card(t,o.card||[]); }}; }
/* לוח השאלה: שורה בלי עברית נכתבת כמתמטיקה, משמאל לימין (מחליף את qPanel של common.js בדפים האלה בלבד) */
function qPanel(t,Q){ const T=qTimes(Q);
  { const stars=(Q.st.match(/★+/)||[""])[0], rest=Q.st.replace(/★+/,"").trim(); HR(615,76,"שאלה "+Q.n+(rest?": "+rest:""),{"font-size":27,"font-weight":700,fill:XC}); if(stars) tx(70,78,stars,{"font-size":30,fill:"var(--det)","text-anchor":"start",direction:"ltr"}); }
  if(t>=T.tq[0]) el("rect",{x:48,y:94,width:580,height:Q.q.length*38+12,rx:14,fill:"rgba(242,169,0,.12)",stroke:"var(--det)","stroke-width":2.5,opacity:pop(t,T.tq[0])});
  Q.q.forEach((l,k)=>{ if(t<T.tq[k]) return; const y=122+k*38;
    if(HEB(l)) wline(t,T.tq[k],HC(340,y,l,{"font-size":26,"font-weight":700}),true);
    else { const e=M(340,y+2,[[l,XC]],30), u=seg(t,T.tq[k],T.tq[k]+_wdur(l)); wr(e,u); chalk(e,u); } });
  if(t<T.ta) return; const o=pop(t,T.ta);
  el("line",{x1:60,y1:268,x2:620,y2:268,stroke:"var(--grid)","stroke-width":2,opacity:o});
  HR(615,302,"מה שואלים?",{"font-size":25,"font-weight":700,fill:"var(--opt)",opacity:o});
  if(t>=T.ta+.5) wline(t,T.ta+.5,HC(340,340,Q.ask,{"font-size":25}),true);
  if(t<T.tk) return; const o2=pop(t,T.tk);
  HR(615,394,"מילת המפתח:",{"font-size":25,"font-weight":700,fill:OK,opacity:o2});
  const k=HC(330,394,Q.kw,{"font-size":28,"font-weight":800,opacity:o2}); try{ const b=k.getBBox(); const r=el("rect",{x:b.x-14,y:b.y-6,width:b.width+28,height:b.height+12,rx:12,fill:"rgba(242,169,0,.22)",stroke:"var(--det)","stroke-width":2.5,opacity:o2}); k.parentNode.insertBefore(r,k); }catch(e){}
  if(Q.why&&t>=T.tk+1.2) wline(t,T.tk+1.2,HC(340,442,"⇐ "+Q.why,{"font-size":23,fill:MU}),true); }
/* ציר המספרים */
function NL(t,t0,y,a,b,o){ o=o||{}; const x0=o.x0||70, x1=o.x1||610, X=v=>x0+(v-a)*(x1-x0)/(b-a); if(t<t0) return X; const op=pop(t,t0), st=o.step||1, lb=o.lab||st;
  el("line",{x1:x0-16,y1:y,x2:x1+16,y2:y,stroke:INK,"stroke-width":3,opacity:op});
  el("path",{d:`M${x1+24},${y} l-12,-7 v14 z`,fill:INK,opacity:op}); el("path",{d:`M${x0-24},${y} l12,-7 v14 z`,fill:INK,opacity:op});
  for(let v=a;v<=b;v+=st){ const z=v===0; el("line",{x1:X(v),y1:y-(z?12:8),x2:X(v),y2:y+(z?12:8),stroke:INK,"stroke-width":z?3.5:2,opacity:op});
    if(v%lb===0) M(X(v),y+32,[[v<0?"−"+(-v):String(v),z?INK:MU]],o.fs||19,{opacity:op,"font-weight":z?800:600}); }
  return X; }
function DOT(t,t0,X,y,v,col,lab){ if(t<t0) return; const o=pop(t,t0); el("circle",{cx:X(v),cy:y,r:9,fill:col,opacity:o});
  if(lab) (HEB(lab)?HC:((x,yy,s,a)=>M(x,yy,[[s,col]],24,a)))(X(v),y-20,lab,{opacity:o,"font-size":22,"font-weight":800,fill:col}); }
/* קפיצה על הציר, עם חץ ותווית */
function HOP(t,t0,t1,X,y,v0,v1,col,lab,hmax){ if(t<t0) return; const u=E(t,t0,t1), xa=X(v0), xe=X(v1), xb=xa+(xe-xa)*u, h=Math.min(hmax||56,Math.abs(xe-xa)*.4)+10;
  const xm=(xa+xb)/2, cy=y-8-2*h*u; el("path",{d:`M${xa},${y-8} Q${xm},${cy} ${xb},${y-8}`,fill:"none",stroke:col,"stroke-width":4,"stroke-linecap":"round"});
  if(u>=1){ const d=xe>xa?-1:1; el("path",{d:`M${xe},${y-6} l${d*12},-12 l${d*4},10 z`,fill:col});
    if(lab) (HEB(lab)?HC:((x,yy,s,a)=>M(x,yy,[[s,col]],24,a)))((xa+xe)/2,y-h-14,lab,{opacity:pop(t,t1),"font-size":22,"font-weight":800,fill:col}); } }
/* קטע מרחק מעל הציר */
function SPAN(t,t0,X,y,v0,v1,col,lab){ if(t<t0) return; const u=E(t,t0,t0+1.2), xa=X(v0), xb=xa+(X(v1)-xa)*u;
  el("line",{x1:xa,y1:y,x2:xb,y2:y,stroke:col,"stroke-width":7,"stroke-linecap":"round",opacity:.85});
  if(u>=1&&lab) (HEB(lab)?HC:((x,yy,s,a)=>M(x,yy,[[s,col]],24,a)))((xa+xb)/2,y-14,lab,{"font-size":22,"font-weight":800,fill:col,opacity:pop(t,t0+1.2)}); }
/* זוויות: קרן, קשת ותווית (מעלות נמדדות נגד כיוון השעון, 0 = ימינה) */
function RAY(t,t0,cx,cy,deg,r,col){ if(t<t0) return; const u=E(t,t0,t0+.8), a=deg*Math.PI/180;
  el("line",{x1:cx,y1:cy,x2:cx+r*u*Math.cos(a),y2:cy-r*u*Math.sin(a),stroke:col||INK,"stroke-width":4.5,"stroke-linecap":"round"}); }
function ARC(t,t0,cx,cy,d0,d1,r,col){ if(t<t0) return; const u=E(t,t0,t0+.8), e=d0+(d1-d0)*u, P=d=>[cx+r*Math.cos(d*Math.PI/180),cy-r*Math.sin(d*Math.PI/180)], [xa,ya]=P(d0), [xb,yb]=P(e);
  el("path",{d:`M${cx},${cy} L${xa},${ya} A${r},${r} 0 ${e-d0>180?1:0} 0 ${xb},${yb} Z`,fill:col,"fill-opacity":.16,stroke:col,"stroke-width":3}); }
function ALAB(t,t0,cx,cy,deg,r,txt,col,fs){ if(t<t0) return; const a=deg*Math.PI/180; M(cx+r*Math.cos(a),cy-r*Math.sin(a)+9,[[txt,col||INK]],fs||26,{opacity:pop(t,t0)}); }
function wrapMath(h){ return String(h).split(/(<[^>]+>)/).map(p=>p.startsWith("<")?p:p.replace(/[+\-−|∢]?[0-9a-zA-Z²³√□(|∢][0-9a-zA-Z²³√□?\s+\-−·:=(),✓%/.|°<>↔∢]*[0-9a-zA-Z²³□?)✓%|°]/g,m=>/[+\-−·:=|<>↔°]|\(.*,/.test(m)?'<bdi dir="ltr">'+m+'</bdi>':m)).join(""); }
function G7FIN(){ STEPS.forEach(s=>{ s.cap=s.cap.map(([a,b])=>[a,wrapMath(b)]); s.keyH=wrapMath(s.key); }); }

/* פיצוח שאלה בדפי ז׳: זמן לכרטיסים האיטיים לפני הפתרון */
function withQ(st,Q){ const T=qTimes(Q), QC=[[0,["קראנו את השאלה","לאט, עד הסוף"],["קודם מבינים,","אחר כך פותרים"]],[T.ta,["כתבנו:","מה שואלים?"],["כך יודעים","מה מחפשים"]],[T.tk,["סימנו את","מילת המפתח"],["היא אומרת לנו","מה לעשות"]]], R=Math.max(T.end,cardEnd(QC))+1.2, W=typeof wrapMath==="function"?wrapMath:(x=>x);
  return Object.assign({},st,{dur:st.dur+R,
    cap:[[0,"קוראים את השאלה לאט."],[T.ta,"מה שואלים?"],[T.tk,W("מילת המפתח: "+Q.kw)]].concat(st.cap.map(([a,b])=>[a+R,b])),
    draw(t){ if(t<R){ qPanel(t,Q); card(t,QC); } else st.draw(t-R); }}); }
