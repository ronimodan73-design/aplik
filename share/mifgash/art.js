/* התפר: ציור המפגש בין שתי תרבויות. A תמיד בצד ימין. */
const PAL=[["#c8371e","#f3c14b","#2a1512"],["#12557a","#f0e3c0","#0b2431"],["#1f7a5c","#f4d58a","#0d2f27"],["#6d2f6b","#f2b5a0","#2a1030"],["#d98a1f","#fff0cf","#5a2b0c"],["#23272e","#d9dde2","#c8371e"],["#b9c7b0","#2f4a3a","#d9683c"],["#e7b7a5","#8c2b3a","#fbeee6"]];
const PALN=["אדום וזהב","כחול ושמנת","ירוק וחול","סגול ואפרסק","כתום ולבן","שחור וכסף","ירוק בהיר","ורוד ויין"];
const PATN=["משולשים","קשתות","גלים","מדרגות","כוכבים","עלים"];
function rnd(a,b,c){let x=Math.sin(a*127.1+b*311.7+(c||0)*74.7)*43758.5453;return x-Math.floor(x)}
function tile(g,p,x,y,s,c){g.save();g.beginPath();g.rect(x,y,s+.6,s+.6);g.clip();g.fillStyle=c[0];g.fillRect(x,y,s+1,s+1);g.translate(x,y);g.scale(s/100,s/100);g.fillStyle=c[1];
 const P=a=>{g.beginPath();a.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill()};
 if(p==0){P([[0,100],[50,10],[100,100]]);g.fillStyle=c[2];P([[28,100],[50,58],[72,100]]);P([[0,0],[18,0],[0,30]]);P([[100,0],[82,0],[100,30]])}
 else if(p==1){[[48,1],[36,0],[25,2],[12,1]].forEach(r=>{g.fillStyle=c[r[1]];g.beginPath();g.arc(50,62,r[0],Math.PI,0);g.rect(50-r[0],61,r[0]*2,60);g.fill()})}
 else if(p==2){for(let j=0;j<3;j++)for(let i=-1;i<2;i++){let cx=i*100+(j%2?50:0)+50,cy=j*50+20;[[50,1],[38,0],[26,2],[14,1]].forEach(r=>{g.fillStyle=c[r[1]];g.beginPath();g.arc(cx,cy+30,r[0],Math.PI,0);g.fill()})}}
 else if(p==3){[[0,80],[14,60],[28,40],[40,20]].forEach((q,i)=>{g.fillStyle=i%2?c[2]:c[1];g.fillRect(q[0],q[1],100-2*q[0],100)});g.fillStyle=c[1];g.fillRect(43,4,14,14)}
 else if(p==4){const S=(r,f)=>{g.fillStyle=f;g.save();g.translate(50,50);for(let k=0;k<2;k++){g.fillRect(-r,-r,2*r,2*r);g.rotate(Math.PI/4)}g.restore()};S(33,c[1]);S(21,c[2]);S(10,c[0])}
 else{const L=(a,f)=>{g.save();g.translate(50,50);g.rotate(a);g.fillStyle=f;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(34,-22,0,-66);g.quadraticCurveTo(-34,-22,0,0);g.fill();g.restore()};for(let k=0;k<4;k++)L(Math.PI/4+k*Math.PI/2,k%2?c[2]:c[1]);g.fillStyle=c[1];g.beginPath();g.arc(50,50,8,0,7);g.fill()}
 g.restore()}
/* o: {a:{pat,pal},b:{pat,pal},seam,k(0-1),dom} */
function art(g,W,H,o,rows){rows=rows||6;const s=H/rows,n=Math.ceil(W/s/2)+1,mid=W/2,A=o.a,B=o.b,cA=PAL[A.pal],cB=PAL[B.pal],k=o.k==null?.6:o.k;g.fillStyle="#17201e";g.fillRect(0,0,W,H);
 const put=(i,j,p,c)=>tile(g,p,mid+i*s,j*s,s,c);
 for(let j=0;j<rows;j++)for(let i=-n;i<n;i++)i>=0?put(i,j,A.pat,cA):put(i,j,B.pat,cB);
 if(o.seam==0){const D=o.dom=="b"?B:A,cD=PAL[D.pal],sg=D===A?-1:1;for(let d=n;d>=0;d--)for(let j=0;j<rows;j++){const lim=(.25+.8*k)*(W/2/s);if(d+rnd(d,j)*2.4-1.2<lim){const i=sg<0?-1-d:d;if(d>0&&rnd(d,j,5)<.13)continue;const x=mid+i*s,y=j*s,e=s*.07;g.save();g.shadowColor="rgba(0,0,0,.65)";g.shadowBlur=s*.16;g.shadowOffsetX=sg*s*.05;g.shadowOffsetY=s*.05;g.fillStyle=cD[0];g.fillRect(x-e/2,y-e/2,s+e,s+e);g.restore();tile(g,D.pat,x-e/2,y-e/2,s+e,cD)}}}
 else if(o.seam==1){const z=1+k*(W/2/s);for(let j=0;j<rows;j++)for(let i=-n;i<n;i++){const t=(i+.5)/z;if(Math.abs(t)>=1)continue;const pa=(t+1)/2,p=rnd(i,j,1)<pa?A.pat:B.pat,m=[0,1,2].map(q=>rnd(i,j,q+7)<pa?cA[q]:cB[q]);if(m[0]==m[1])m[1]=cB[1];put(i,j,p,m)}}
 else if(o.seam==2){const w=s*(.25+.75*k);g.save();g.shadowColor="rgba(0,0,0,.6)";g.shadowBlur=s*.3;g.fillStyle="#17201e";g.fillRect(mid-w/2,-9,w,H+18);g.restore();const h=s/3;for(let r=0;r*h<H;r++){const off=r%2?w/2:0;for(let q=-1;q<3;q++){const x=mid-w/2+q*w/1-off;const x0=Math.max(x+2,mid-w/2),x1=Math.min(x+w-2,mid+w/2);if(x1>x0){const v=88+rnd(q,r)*46|0;g.fillStyle=`rgb(${v},${v+3},${v})`;g.fillRect(x0,r*h+1.5,x1-x0,h-3)}}}
  const gh=s*1.3,gw=Math.max(w*.62,s*.2),gy=H-gh;g.fillStyle="#17201e";g.beginPath();g.arc(mid,gy+gw/2,gw/2+s*.05,Math.PI,0);g.lineTo(mid+gw/2+s*.05,H);g.lineTo(mid-gw/2-s*.05,H);g.fill();g.fillStyle="#ffd97a";g.beginPath();g.arc(mid,gy+gw/2,gw/2,Math.PI,0);g.lineTo(mid+gw/2,H);g.lineTo(mid-gw/2,H);g.fill()}
 else if(o.seam==3){const q=1+Math.round(k),e=[];for(let j=0;j<rows;j++){const L=j%2?q:-q;for(let i=0;i<q;i++)j%2?put(i,j,B.pat,cB):put(-1-i,j,A.pat,cA);e.push(mid+L*s)}
  g.lineJoin="round";const path=()=>{g.beginPath();g.moveTo(e[0],-9);e.forEach((x,j)=>{g.lineTo(x,j*s);g.lineTo(x,(j+1)*s)});g.lineTo(e[rows-1],H+9)};path();g.strokeStyle="rgba(15,20,18,.75)";g.lineWidth=s*.13;g.stroke();path();g.strokeStyle="#ffd97a";g.lineWidth=s*.05;g.stroke();
  g.lineWidth=s*.055;g.lineCap="round";e.forEach((x,j)=>{for(let u=.2;u<1;u+=.3){g.beginPath();g.moveTo(x-s*.17,(j+u)*s-s*.05);g.lineTo(x+s*.17,(j+u)*s+s*.05);g.stroke()}})}
}
