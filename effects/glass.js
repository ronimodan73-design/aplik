// זכוכית וגלקסיה: תמונה אחת על שלושה לוחות זכוכית שמתעקלים, עלי כותרת סביב מערבולת מים, וסיום עם כותרת.
// הוסיף: Claude · 23.12.2026 · לפי הדגמה שרוני אישרה. סגנון: {"style":"glass","duration":17,"params":{"image":"photo.jpg","title":"...","subtitle":"..."}}
// הכול תלוי רק בזמן t (0 עד 17), בלי הבזקים ובלי רעידות. בלי ספריות ובלי אינטרנט.
const GLASS_SAMPLE = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200" viewBox="0 0 900 1200"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f7f95"/><stop offset=".5" stop-color="#7fc4b8"/><stop offset=".78" stop-color="#ffd9a0"/></linearGradient><linearGradient id="k" x1="0" y1="0" x2="1" y2=".3"><stop offset="0" stop-color="#f3bd97"/><stop offset="1" stop-color="#dc9670"/></linearGradient><linearGradient id="h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6b3a26"/><stop offset="1" stop-color="#2f1712"/></linearGradient><radialGradient id="i"><stop offset="0" stop-color="#6b4a2c"/><stop offset="1" stop-color="#38210f"/></radialGradient></defs><rect width="900" height="1200" fill="url(#s)"/><circle cx="690" cy="330" r="150" fill="#fff0c9" opacity=".85"/><path d="M0 790 Q200 640 420 760 T900 700 V1200 H0Z" fill="#3f8f7d"/><path d="M0 900 Q260 780 520 880 T900 840 V1200 H0Z" fill="#26695f"/><path d="M450 175C270 165 205 310 215 470C222 610 165 700 190 850C215 980 330 960 380 900L540 900C600 970 705 960 715 840C730 700 680 610 688 470C698 300 630 180 450 175Z" fill="url(#h)"/><path d="M365 720H535V930H365Z" fill="#d08a66"/><path d="M365 760Q450 850 535 750V800Q450 890 365 810Z" fill="#b9744f" opacity=".6"/><path d="M130 1200C140 1010 240 930 365 890Q450 980 535 890C660 930 760 1010 770 1200Z" fill="#f4b942"/><path d="M365 890Q450 980 535 890L556 898Q450 1022 344 898Z" fill="#fff6e2"/><ellipse cx="282" cy="530" rx="26" ry="44" fill="#dc9670"/><ellipse cx="618" cy="530" rx="26" ry="44" fill="#d38b66"/><path d="M285 470C285 330 350 270 450 270S615 330 615 470C615 640 550 775 450 775S285 640 285 470Z" fill="url(#k)"/><path d="M280 500C270 330 350 235 470 240C590 245 635 350 622 500C600 430 570 385 520 345C460 400 340 410 280 500Z" fill="url(#h)"/><path d="M335 450Q375 425 418 446M482 446Q525 425 565 450" fill="none" stroke="#4a261a" stroke-width="13" stroke-linecap="round"/><g><path d="M336 505Q376 465 416 507Q376 535 336 505Z" fill="#fff"/><path d="M484 507Q524 465 564 505Q524 535 484 507Z" fill="#fff"/><circle cx="378" cy="501" r="19" fill="url(#i)"/><circle cx="522" cy="501" r="19" fill="url(#i)"/><circle cx="385" cy="494" r="6" fill="#fff"/><circle cx="529" cy="494" r="6" fill="#fff"/><path d="M332 507Q376 460 418 508M482 508Q524 460 568 507" fill="none" stroke="#351a12" stroke-width="8" stroke-linecap="round"/></g><path d="M452 520Q440 575 430 592Q450 608 474 594" fill="none" stroke="#b56d4b" stroke-width="7" stroke-linecap="round"/><ellipse cx="345" cy="600" rx="36" ry="22" fill="#e9745f" opacity=".28"/><ellipse cx="557" cy="600" rx="36" ry="22" fill="#e9745f" opacity=".28"/><path d="M378 648Q450 672 524 646Q505 718 450 718T378 648Z" fill="#a83b42"/><path d="M392 655Q450 674 511 653Q502 678 450 680T392 655Z" fill="#fff"/><path d="M285 440C245 560 285 690 235 830M615 440C655 560 622 700 672 820M320 330C380 270 460 262 520 290" fill="none" stroke="#8d5136" stroke-width="7" stroke-linecap="round" opacity=".6"/></svg>');
function makeGlass(width) {
const cv=document.createElement('canvas');cv.width=width;cv.height=Math.round(width*16/9);
const gl=cv.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:true});
if(!gl)throw Error('הדפדפן הזה לא תומך באפקט הזכוכית. כדאי לעדכן אותו.');
const cl=x=>Math.min(1,Math.max(0,x)), ez=x=>{x=cl(x);return x*x*x*(x*(6*x-15)+10)}, at=(t,a,b)=>ez((t-a)/(b-a)), mix=(a,b,k)=>a+(b-a)*k;
const H=n=>{const s=Math.sin(n*127.1+31.7)*43758.5453;return s-Math.floor(s)}, TAU=Math.PI*2, CAM=5;
const NOISE=`float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.35);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.;a*=.5;}return s;}`;
const HD='#version 300 es\nprecision highp float;\n';
const prog=(v,f)=>{const p=gl.createProgram();for(const[k,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(k);gl.shaderSource(o,HD+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}
 gl.bindAttribLocation(p,0,'a');gl.bindAttribLocation(p,1,'b');gl.linkProgram(p);const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const m=gl.getActiveUniform(p,i).name;u[m]=gl.getUniformLocation(p,m)}return{p,u}};
// גלקסיה
const bg=prog(`in vec2 a;out vec2 v;void main(){v=a*vec2(1.,1.7778);gl_Position=vec4(a,0,1);}`,`in vec2 v;out vec4 o;uniform float t;${NOISE}
void main(){vec2 p=v+vec2(sin(t*.05),cos(t*.04))*.06;vec2 d=mat2(.82,.57,-.57,.82)*p;
float n=fb(p*1.5+3.),m=fb(p*2.6+n*1.6+9.);float band=exp(-d.x*d.x*2.2);
vec3 c=vec3(.022,.012,.06);c+=band*n*m*vec3(.62,.18,.82)*1.1;c+=band*pow(m,3.)*vec3(1.,.42,.66)*.9;
c+=smoothstep(.45,.9,fb(p*1.1+20.))*vec3(.03,.2,.34);c*=1.-.32*dot(v*vec2(.7,.42),v*vec2(.7,.42));
c+=(h2(gl_FragCoord.xy)-.5)/200.;o=vec4(c,1);}`);
// נקודות: כוכבים, נצנוצים, טיפות
const pt=prog(`in vec4 a;in vec4 b;out vec4 c;void main(){gl_Position=vec4(a.xy,0,1);gl_PointSize=a.z;c=vec4(b.rgb,a.w);}`,`in vec4 c;out vec4 o;uniform float kind;
void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);if(r>1.)discard;
if(kind<.5){float g=exp(-r*r*9.)+.45*exp(-abs(p.x)*22.)*exp(-abs(p.y)*4.)+.45*exp(-abs(p.y)*22.)*exp(-abs(p.x)*4.);g*=smoothstep(1.,.6,r);o=vec4(c.rgb*g*c.a,0.);}
else{float rim=smoothstep(.45,.95,r),e=smoothstep(1.,.86,r);float hi=exp(-dot(p-vec2(-.32,-.36),p-vec2(-.32,-.36))*22.),lo=exp(-dot(p-vec2(.3,.42),p-vec2(.3,.42))*9.);
float al=(.2+.5*rim)*e;o=vec4(c.rgb*al+vec3(1.)*(hi+.4*lo)*e,al)*c.a;}}`);
// לוח זכוכית גמיש
const VP=`in vec2 a;out vec2 q;out vec3 w,nr;uniform vec2 hs,vw;uniform vec4 pos;uniform mat3 R;uniform float bend,t,ph,petal;
vec3 P(vec2 q){vec2 e=q/max(hs.x,hs.y);
float side=e.x*e.x*sign(e.x);
float z=bend*(.62*side+.34*e.y*abs(e.y)*sin(t*.8+ph)+.10*sin(e.x*3.+t*1.1+ph)*abs(e.x));
z+=petal*(.45*e.y*e.y-.35*e.x*e.x);
return vec3(q.x*(1.-.16*bend*e.x*e.x),q.y,z*max(hs.x,hs.y));}
void main(){q=a*(hs+.16);vec3 p=P(q);nr=R*cross(P(q+vec2(.01,0))-p,P(q+vec2(0,.01))-p);
w=R*(p*pos.w)+pos.xyz;float k=${CAM}./(${CAM}.-w.z);gl_Position=vec4(w.xy*k*vw,0,1);}`;
const pn=prog(VP,`in vec2 q;in vec3 w,nr;out vec4 o;uniform sampler2D im;uniform vec2 hs;uniform float al,petal,t,ph,back,solo;uniform vec3 neon,neon2;
float sd(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
void main(){vec2 b=vec2(mix(hs.x,min(hs.x,hs.y*.72),petal),hs.y);
float y=clamp(q.y/b.y,-1.,1.);float tp=mix(1.,.5+.5*smoothstep(-1.1,.35,y),petal);
vec2 p=vec2(q.x/tp,q.y);float d=sd(p,b,mix(.075,b.x*.92,petal))*mix(1.,tp,petal);
vec3 n=normalize(nr);if(n.z<0.)n=-n;
float aa=fwidth(d),in_=1.-smoothstep(-aa,aa,d);
float edge=smoothstep(-.10,0.,d);
vec2 dir=normalize(q+1e-4);vec2 uv=(q-dir*edge*edge*.05)/hs*.5+.5;uv.y=1.-uv.y;
vec2 ca=dir*edge*.007*vec2(1,-1);
vec3 c=vec3(texture(im,uv+ca).r,texture(im,uv).g,texture(im,uv-ca).b);
c=mix(c,c*neon*1.15,back*.28);
c*=.80+.24*n.z;
float fre=pow(1.-n.z,1.6);
float st=n.x*1.3+n.y*.7+q.x*.5-q.y*.35;float glo=exp(-pow((st-.34)*5.,2.))*.20+exp(-pow((st+.42)*11.,2.))*.12;
c+=glo*vec3(.92,.96,1.)*(1.-.7*solo)+fre*neon*.5;
float body=in_*mix(.95,.60,edge*.6)*mix(1.,.72,back);
vec3 nn=mix(neon,neon2,.5+.5*sin(atan(q.y,q.x)*1.+t*.5+ph));
float line=exp(-pow(d/.011,2.)),halo=exp(-abs(d)*24.)*.42+exp(-max(d,0.)*13.)*.16*(1.-in_);
halo*=1.-smoothstep(.09,.155,d);
vec3 gw=nn*(line*1.15+halo)+vec3(1.)*exp(-pow(d/.0045,2.))*.65;
o=vec4(c*body+gw,body)*al;}`);
// מערבולת מים
const wt=prog(`in vec2 a;out vec2 q;uniform vec2 vw;uniform vec4 pos;void main(){q=a;gl_Position=vec4((a*pos.w*vec2(1.,.94)+pos.xy)*vw,0,1);}`,`in vec2 q;out vec4 o;uniform float t,al;${NOISE}
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c)*p;}
float ht(vec2 p){float r=length(p)+1e-3,l=log(r+.05),a=atan(p.y,p.x);
float w=fb(rot(p,2.4*l+t*.9)*3.4+4.);
return .34*sin(3.*a+7.5*l+t*2.2+w*4.)+.2*sin(5.*a+12.*l+t*3.1+w*5.)+.9*w;}
void main(){float r=length(q);if(r>1.)discard;float e=.006;float h=ht(q);
vec3 n=normalize(vec3(h-ht(q+vec2(e,0)),h-ht(q+vec2(0,e)),.034));
float rag=r+.26*(fb(rot(q,2.*log(r+.05)+t*.7)*4.)-.45);
float m=smoothstep(.94,.66,rag);float rim=smoothstep(.62,.80,rag)*m;
float s1=pow(max(dot(n,normalize(vec3(-.5,.6,.75))),0.),26.),s2=pow(max(dot(n,normalize(vec3(.6,-.3,.8))),0.),14.);
float hole=smoothstep(.02,.34,r);
vec3 c=mix(vec3(.02,.20,.38),vec3(.24,.80,.94),smoothstep(-.1,1.,h));
c=mix(vec3(.015,.03,.12),c,hole);
float body=m*mix(.88,.52+.30*smoothstep(.3,1.,h),hole);
vec3 li=vec3(.9,.98,1.)*(s1*.85+rim*.22*(.4+n.y*.5+.5*h))+vec3(.75,.55,1.)*s2*.28;
o=vec4(c*body+li*m,body)*al;}`);

const quad=gl.createVertexArray();gl.bindVertexArray(quad);const qb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const N=32,V=[],I=[];for(let y=0;y<=N;y++)for(let x=0;x<=N;x++){V.push(x/N*2-1,y/N*2-1);if(x<N&&y<N){const k=y*(N+1)+x;I.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1)}}
const mesh=gl.createVertexArray();gl.bindVertexArray(mesh);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(V),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);
const dots=gl.createVertexArray(),db=gl.createBuffer();gl.bindVertexArray(dots);gl.bindBuffer(gl.ARRAY_BUFFER,db);for(const i of[0,1]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16)}
gl.bindVertexArray(null);
const tex=gl.createTexture();let asp=.75;
const setImage=im=>{const w=im.naturalWidth,h=im.naturalHeight;if(!w)throw 0;asp=Math.min(1.34,Math.max(.7,w/h));
 const W=asp<1?Math.round(1200*asp):1200,Hh=Math.round(W/asp),k=document.createElement('canvas');k.width=W;k.height=Hh;const x=k.getContext('2d'),s=Math.max(W/w,Hh/h);
 x.fillStyle='#fff';x.fillRect(0,0,W,Hh);x.imageSmoothingQuality='high';x.drawImage(im,(W-w*s)/2,(Hh-h*s)*.3,w*s,h*s);
 gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,k);gl.generateMipmap(gl.TEXTURE_2D);
 for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b)};
const load=src=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>{try{setImage(im);ok()}catch(e){no(e)}};im.onerror=no;im.src=src});

const NEON=[[.70,.36,1],[.25,.86,1],[1,.38,.76]];
const BASE=[{x:0,y:-.04,z:.45,ry:-.14,rz:-.03,s:.80},{x:-.27,y:.80,z:-.5,ry:.40,rz:.12,s:.82},{x:.27,y:-.74,z:-.25,ry:-.40,rz:-.10,s:.78}];
const mat=(x,y,z)=>{const a=Math.cos(x),b=Math.sin(x),c=Math.cos(y),d=Math.sin(y),e=Math.cos(z),f=Math.sin(z);
 return new Float32Array([e*c,f*c,-d,e*d*b-f*a,f*d*b+e*a,c*b,e*d*a+f*b,f*d*a-e*b,c*a])};
const poses=(t,hh)=>{const L=[];for(let i=0;i<8;i++){const g=i%3,B=BASE[g],lead=i<3;
 const inn=g?at(t,.5+g*.5,2.2+g*.5):at(t,-.6,2),fl=Math.sin(t*.7+g*2.1);
 let o={x:B.x,y:B.y+fl*.025,z:mix(g?-3.2:-1.1,B.z,inn),rx:.05*Math.sin(t*.6+g),ry:B.ry+.09*Math.sin(t*.55+g),rz:B.rz,s:B.s,bend:mix(.05,.85,at(t,2.6,5.6)),petal:0,back:lead&&g?1:0,al:lead?(g?inn:1):0,i,g,solo:0};
 const slot=[0,5,3,1,4,6,2,7][i],k=at(t,6.2+i*.09,8.5+i*.09);
 if(k>0){let th=Math.PI/2+slot*TAU/8;let rz=th-Math.PI/2;if(rz>Math.PI)rz-=TAU;const turn=.16*Math.max(0,t-6.2);th+=turn;rz+=turn;
  const breathe=1+.03*Math.sin(t*1.1),R=.565*breathe;
  o.x=mix(o.x,Math.cos(th)*R,k);o.y=mix(o.y,Math.sin(th)*R+.06,k);o.z=mix(o.z,(slot%2)*.10+Math.sin(th)*-.05,k);
  o.rx=mix(o.rx,-.38,k);o.ry=mix(o.ry,.10*Math.sin(t*.8+slot),k);o.rz=mix(o.rz,rz,k);o.s=mix(o.s,.35/hh,k);o.bend*=1-k*.8;o.petal=k;o.back*=1-k;
  if(!lead)o.al=at(t,6.7+i*.09,8+i*.09)}
 const f=at(t,12+i*.05,14.3+i*.05);
 if(f>0){const m=i===0;o.x=mix(o.x,0,f);o.y=mix(o.y,.26,f);o.z=mix(o.z,m?.1:-.3,f);o.rx*=1-f;o.ry=mix(o.ry,.07*Math.sin((t-14)*.8),f);o.rz=mix(o.rz,0,f);o.s=mix(o.s,m?1.02:.8,f);o.bend=mix(o.bend,.10,f);o.petal*=1-f;o.solo=f;if(!m)o.al*=1-at(t,13,14.3)}
 L.push(o)}return L.sort((a,b)=>(a.solo>.3&&a.i===0?9:a.z)-(b.solo>.3&&b.i===0?9:b.z))};

const points=(arr,kind)=>{if(!arr.length)return;gl.useProgram(pt.p);gl.uniform1f(pt.u.kind,kind);gl.bindVertexArray(dots);gl.bindBuffer(gl.ARRAY_BUFFER,db);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.DYNAMIC_DRAW);gl.drawArrays(gl.POINTS,0,arr.length/8)};
const draw=t=>{const W=cv.width,HH=cv.height,px=W/540,vw=[1,W/HH];gl.viewport(0,0,W,HH);
 gl.disable(gl.BLEND);gl.useProgram(bg.p);gl.uniform1f(bg.u.t,t);gl.bindVertexArray(quad);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 const S=[];for(let i=0;i<300;i++){const big=i%14===0,z=.4+H(i+900);S.push(((H(i)*2.2-1.1+t*.004*z+1.1)%2.2)-1.1,H(i+300)*2-1,(big?20+14*H(i+7):3+4.5*H(i+50))*px,(.35+.6*H(i+77))*(.78+.22*Math.sin(t*(.5+H(i+5)*.7)+i)),...[[1,.95,1],[.75,.88,1],[1,.8,.93]][i%3],0)}
 points(S,0);
 const hw0=.70,hh=Math.min(.93,hw0/asp),hw=hh*asp;
 gl.useProgram(pn.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(pn.u.im,0);gl.uniform2f(pn.u.hs,hw,hh);gl.uniform2fv(pn.u.vw,vw);gl.uniform1f(pn.u.t,t);gl.bindVertexArray(mesh);
 for(const o of poses(t,hh)){if(o.al<.004)continue;gl.uniform4f(pn.u.pos,o.x,o.y,o.z,o.s);gl.uniformMatrix3fv(pn.u.R,false,mat(o.rx,o.ry,o.rz));
  gl.uniform1f(pn.u.bend,o.bend);gl.uniform1f(pn.u.ph,o.g*2.1);gl.uniform1f(pn.u.petal,o.petal);gl.uniform1f(pn.u.back,o.back);gl.uniform1f(pn.u.al,o.al);gl.uniform1f(pn.u.solo,o.solo);
  gl.uniform3fv(pn.u.neon,NEON[o.g]);gl.uniform3fv(pn.u.neon2,NEON[(o.g+1)%3]);gl.drawElements(gl.TRIANGLES,I.length,gl.UNSIGNED_SHORT,0)}
 const wa=at(t,7,9)*(1-at(t,11.7,13.2)),ws=.48*(.35+.65*at(t,7,9.2))*(1-.5*at(t,11.7,13.2));
 if(wa>.004){gl.useProgram(wt.p);gl.uniform2fv(wt.u.vw,vw);gl.uniform4f(wt.u.pos,0,.06,0,ws);gl.uniform1f(wt.u.t,t);gl.uniform1f(wt.u.al,wa);gl.bindVertexArray(quad);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  const D=[],G=[];for(let i=0;i<72;i++){const life=((t*(.11+.07*H(i+3))+H(i))%1),r=ws*(.55+life*1.35),a=H(i+40)*TAU+t*.75+life*1.4,al=Math.sin(Math.PI*life);
   D.push(Math.cos(a)*r*vw[0],(Math.sin(a)*r+.06)*vw[1],(5+15*Math.pow(H(i+9),3)+6*life)*px,al*wa,.45,.85,1,0)}
  for(let i=0;i<64;i++){const life=((t*(.08+.06*H(i+13))+H(i+60))%1),r=ws*(.3+life*2),a=H(i+140)*TAU+t*.5+life;G.push(Math.cos(a)*r*vw[0],(Math.sin(a)*r+.06)*vw[1],(10+18*H(i+19))*px,.75*Math.sin(Math.PI*life)*wa,...[[1,.75,.95],[.7,.95,1],[.85,.75,1]][i%3],0)}
  points(D,1);points(G,0)}};
return{cv,setImage,draw};
}

// ---------- חיבור למנוע ----------
const GLASS = { T: 17, imgs: {}, eng: null, now: null };
// טוענים את התמונות לפני שמציירים. render.py והדפים מחכים ל־glassReady()
const glassReady = () => Promise.all(Object.values(GLASS.imgs).map(o => o.p));
function glassLoad(src) {
  if (GLASS.imgs[src]) return GLASS.imgs[src].p;
  const im = new Image(), o = GLASS.imgs[src] = { im };
  o.p = new Promise((ok, no) => { im.onload = () => im.naturalWidth ? ok() : no(Error('התמונה לא נפתחה')); im.onerror = () => { delete GLASS.imgs[src]; no(Error('התמונה לא נפתחה')); }; });
  im.src = src; return o.p;
}
function glass(t, p, D) {
  const src = p.image || GLASS_SAMPLE, o = GLASS.imgs[src], u = t / D * GLASS.T;
  if (!o || !o.im.naturalWidth) { ctx.fillStyle = '#0a0618'; ctx.fillRect(0, 0, W, H); return; }
  GLASS.eng = GLASS.eng || makeGlass(window.GLASS_W || W);
  if (GLASS.now !== src) { GLASS.eng.setImage(o.im); GLASS.now = src; }
  GLASS.eng.draw(u); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(GLASS.eng.cv, 0, 0, W, H);
  const a = ease(prog(u, 14.4, 1.2)), S = { alpha: a, shadow: 'rgba(20,6,46,.9)' };
  fit(p.title, CX, p.subtitle ? 1500 : 1545, 104, '#fff', 940, S);
  fit(p.subtitle, CX, 1615, 58, '#e9dcff', 940, { ...S, weight: 700 });
}
STYLES.glass = glass; CALM.add('glass'); MIN.glass = 12;
{ const base = window.setScenes; window.setScenes = sc => { const n = base(sc); sc.filter(s => s.style === 'glass').forEach(s => glassLoad(s.params.image || GLASS_SAMPLE).catch(() => {})); return n; }; }
