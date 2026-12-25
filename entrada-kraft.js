{
/* =========================================================
   Papel y cordel: entrada animada en forma de kraft.
   Para otra invitación se cambian las iniciales, la fecha,
   los tres colores y, si se quiere, las piezas (imágenes).
   ========================================================= */
const CONFIG={
  iniciales:'F & F', fecha:'31 · 12 · 2027',
  papel:'#BC9064', forro:'#F1E0C4', cordel:'#CDA26A', tinta:'#6E3E1C',
  piezas:{papel:'entrada/kraft.webp',rama1:'entrada/rama1.webp',rama2:'entrada/rama2.webp',anis:'entrada/anis.webp',etiqueta:'entrada/etiqueta.webp'}
};
const $=i=>document.getElementById(i),esc=$('introVideo'),cv=$('kraftLienzo'),avisa=n=>esc.dispatchEvent(new CustomEvent(n));
const gl=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance'});
const RUI=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float rui(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*rui(p);p=mat2(.8,.6,-.6,.8)*p*2.07+3.1;a*=.5;}return s;}
`;
const VQ=`#version 300 es
layout(location=0) in vec2 q;out vec2 vP;uniform float uAsp;void main(){vP=vec2(q.x*uAsp,q.y);gl_Position=vec4(q,0,1);}`;
// papel: se calcula una vez. rgb = cara de afuera, ya con arrugas y pliegues
const FB=`#version 300 es
precision highp float;in vec2 vP;out vec4 O;uniform sampler2D uTex;uniform vec3 uCol;uniform float uKy;`+RUI+`
float arr(vec2 p){vec2 w=vec2(fbm(p*1.1+7.),fbm(p*1.1+19.))-.5;float a=abs(fbm(p*1.5+w*1.7)-.5),b=abs(fbm(p*3.1+w*2.4+31.)-.5);return .030*smoothstep(0.,.20,a)+.0085*smoothstep(0.,.14,b)+.024*rui(p*1.7+3.);}
void main(){vec2 p=vP;float e=.006,h=arr(p);vec2 g=vec2(arr(p+vec2(e,0))-h,arr(p+vec2(0,e))-h)/e;
  float l=dot(g,normalize(vec2(-.6,.75)));float t=(texture(uTex,p*.84).r-.502)/1.18;
  vec3 c=uCol*(1.+t*1.05-clamp(l,-1.,1.)*.19);
  // el cordel aprieta el papel
  float dx=abs(p.x),dy=abs(p.y-uKy);c*=1.-.13*exp(-dx/.030)-.13*exp(-dy/.030);
  c*=1.+.05*exp(-pow((dx-.075)/.035,2.))+.05*exp(-pow((dy-.075)/.035,2.));
  // orilla de la hoja de encima
  float x=p.x-.0;c*=1.-(x<0.?.34*exp(x/.012):0.);c+=.10*exp(-pow((x-.003)/.0022,2.))*uCol;
  c*=1.05-.22*smoothstep(.35,1.35,length((p-vec2(-.12,.28))*vec2(.95,.80)));O=vec4(c,1);}`;
const FP=`#version 300 es
precision highp float;in vec2 vP;out vec4 O;uniform float uAsp,uO,uPx,uLuzD,uIn;uniform vec2 uLuz;uniform vec3 uFor;uniform sampler2D uBase,uTex;
`+RUI+`
vec4 sobre(vec4 a,vec3 c,float k){return a*(1.-k)+vec4(c,1.)*k;}
void main(){vec2 p=vP;float sg=p.x<0.?-1.:1.,X=abs(p.x),y=p.y;
  float am=smoothstep(0.,.35,uO);
  float o=uO*(1.+.10*sin(y*1.7+sg*1.1+uO*2.))+am*(.030*sin(y*4.3+sg*2.+uO*3.)+.012*sin(y*9.7+sg*5.));o=max(o,0.);
  if(uO<=0.){vec3 c=texture(uBase,vec2(p.x/uAsp,p.y)*.5+.5).rgb;c*=1.+.10*exp(-pow((p.x*.8+p.y*.5-uLuz.x*1.6)/.45,2.));O=vec4(c*uIn,1);return;}
  float R=.052+.034*smoothstep(0.,1.,uO)+.010*sin(y*3.1+sg+uO*4.);
  // lo que se ve debajo: la invitación, con la sombra del rollo y luz tibia
  float hu=max(o-R*sin(min(o/R,1.5708))-X,0.);
  float so=.62*exp(-hu/.045)*smoothstep(0.,.05,o)*(1.-uLuzD);vec3 lz=vec3(1.,.93,.76);float br=uLuzD*(.80+.20*exp(-X/.12));O=vec4(0);
  O=vec4(lz*br,max(so,br));
  vec3 L=normalize(vec3(-.45+uLuz.x*.5,.62,.66));
  if(X>o-uPx){ // parte plana
    vec3 c=texture(uBase,vec2(p.x/uAsp,p.y)*.5+.5).rgb;c*=1.+.10*exp(-pow((p.x*.8+p.y*.5-uLuz.x*1.6)/.45,2.));
    c*=1.-.58*exp(-max(X-o-R*.9,0.)/.050)*smoothstep(0.,.12,o);
    O=sobre(O,c,smoothstep(-uPx,uPx,X-o));}
  float s=(o-X)/R;
  if(s>0.&&s<1.){float a=asin(s),u=a*R;float k=smoothstep(-uPx,uPx,o-u);if(k>0.){float x0=(o-u)*sg;vec3 c=texture(uBase,vec2(x0/uAsp,y)*.5+.5).rgb;vec3 N=vec3(sg*sin(a),0.,cos(a));c*=.42+.88*max(dot(N,L),0.);O=sobre(O,c,k);}}
  if(abs(s)<1.02){float ss=clamp(s,-1.,1.),a=3.14159-asin(ss),u=a*R;float k=smoothstep(-uPx,uPx,o-u)*smoothstep(1.+uPx/R,1.-uPx/R,abs(s));
    if(k>0.){vec2 q=vec2((o-u)*sg,y);float t=(texture(uTex,q*.84+.37).r-.502)/1.18;vec3 N=vec3(-ss*sg,.06*sin(y*21.+sg),sqrt(max(1.-ss*ss,0.)));N=normalize(N+vec3(0,(rui(q*vec2(9.,14.))-.5)*.35,0));
      float d=max(dot(N,L),0.);vec3 c=uFor*(1.+t*.55)*(.40+.74*d);c+=vec3(1.,.95,.85)*pow(max(dot(N,normalize(L+vec3(0,0,1))),0.),22.)*.07;
      c*=1.-.34*smoothstep(.55,1.,-ss);c+=uFor*vec3(1.,.72,.40)*.30*smoothstep(.35,1.,ss)*(.35+uLuzD); // la luz de adentro toca el rollo
      c*=1.-.30*smoothstep(.014,.0,o-u);O=sobre(O,c,k);}}
}`;
// cordel torcido
const VC=`#version 300 es
layout(location=0) in vec2 c;layout(location=1) in vec2 n;layout(location=2) in vec2 a;uniform float uAsp,uW,uE;uniform vec2 uOff;out vec2 vA;out vec2 vN;
void main(){vA=vec2(a.x,a.y*uE);vN=n;vec2 p=c+n*a.y*uW*uE+uOff;gl_Position=vec4(p.x/uAsp,p.y,0,1);}`;
const FC=`#version 300 es
precision highp float;in vec2 vA,vN;out vec4 O;uniform float uW,uK,uSo,uIn;uniform vec3 uCol;
float h1(float p){return fract(sin(p*127.1)*43758.5453);}
void main(){float v=vA.y;if(uSo>0.){float k=uSo*smoothstep(2.6,.2,abs(v))*uK;O=vec4(vec3(.10,.05,.02)*k,k);return;}
  float w=vA.x/uW;float ph=w*.62+asin(clamp(v,-1.,1.))*.52;float id=floor(ph),f=fract(ph);float hebra=sin(f*3.14159);
  float bor=.86+.14*hebra;float fw=fwidth(v)*1.1;float al=smoothstep(bor+fw,bor-fw,abs(v));
  vec2 N2=normalize(vN);float z=sqrt(max(1.-v*v,0.));float l=dot(normalize(vec3(N2*v,z)),normalize(vec3(-.45,.62,.66)));
  float fi=h1(floor(ph*9.)+floor(w*.5)*3.)*.16-.08;vec3 c=uCol*(.36+.78*max(l,0.))*(.50+.62*pow(hebra,.6))*(1.+fi+.10*(h1(id)-.5));
  c+=vec3(1.,.9,.7)*pow(max(l,0.),12.)*hebra*.10;
  // pelitos sueltos
  float q=w*1.15+v*.9*sign(sin(w*1.7));float g=fract(q);float pe=smoothstep(.10,.0,abs(g-.5))*step(.62,h1(floor(q)))*smoothstep(1.9,.9,abs(v))*.55;
  float a=max(al,pe);c=mix(uCol*1.12,c,al/max(a,1e-3));a*=uK;O=vec4(c*uIn*a,a);}`;
const VS=`#version 300 es
layout(location=0) in vec2 q;uniform float uAsp,uR;uniform vec2 uC,uH;out vec2 vL;void main(){vL=q*uH*1.25;float c=cos(uR),s=sin(uR);vec2 p=uC+mat2(c,s,-s,c)*vL;gl_Position=vec4(p.x/uAsp,p.y,0,1);}`;
const FS=`#version 300 es
precision highp float;in vec2 vL;out vec4 O;uniform sampler2D uTex;uniform vec2 uH;uniform float uR,uZ,uSo,uIn;
vec4 m(vec2 l,float d){vec2 u=l/uH*.5/1.25+.5;u.y=1.-u.y;vec2 k=smoothstep(vec2(0),vec2(.02),u)*smoothstep(vec2(1),vec2(.98),u);return textureLod(uTex,u,d)*k.x*k.y;}
void main(){vec2 u=vL/uH*.5/1.25+.5;u.y=1.-u.y;vec4 t=texture(uTex,u);float c=cos(uR),s=sin(uR);vec2 of=vec2(.009,-.015)*(1.+uZ*2.);of=mat2(c,-s,s,c)*of;
  float d=2.6+uZ*1.2;float a=0.;for(int i=0;i<5;i++){float g=float(i)*1.2566;a+=m(vL-of+vec2(cos(g),sin(g))*.006*(1.+uZ),d).a*.2;}a*=uSo;
  O=vec4(vec3(.10,.05,.02)*a*(1.-t.a)+t.rgb*uIn,a*(1.-t.a)+t.a);}`;
const VPt=`#version 300 es
layout(location=0) in vec4 a;uniform float uN,uAsp,uDpr,uT;out float vA,vC;
void main(){float t=(uN-a.y*1.5)/(1.3+1.6*a.w),g=a.x*6.283;float y=a.x*2.2-1.1;vec2 p=vec2((a.z-.5)*(.10+1.7*max(t,0.)*uAsp)+.03*sin(g*3.+t*7.),y+.14*t-.24*t*t+.03*sin(g+t*6.));
 vA=(t>0.&&t<1.)?smoothstep(0.,.1,t)*pow(1.-t,1.2)*(.45+.55*sin(g*5.+uT*(5.+8.*a.w))):0.;vC=a.w;gl_Position=vA>0.?vec4(p.x/uAsp,p.y,0,1):vec4(2,2,2,1);gl_PointSize=uDpr*(2.+13.*a.w*a.w*a.w*a.w);}`;
const FPt=`#version 300 es
precision highp float;in float vA,vC;out vec4 O;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);float a=(exp(-r*6.)+.9*exp(-r*34.)+.4*exp(-abs(q.x*q.y)*80.)*(1.-r))*smoothstep(1.,.6,r)*max(vA,0.);O=vec4(mix(vec3(1.,.74,.38),vec3(1.,.92,.74),vC)*a,a*.3);}`;

const sat=x=>Math.min(1,Math.max(0,x)),mz=(a,b,x)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
let vivo=true;
function respaldo(){vivo=false;esc.classList.add('sin-webgl','listo');esc.style.backgroundColor=CONFIG.papel;window.kraft={};const n=document.createElement('div');n.className='kraft-respaldo';n.textContent=CONFIG.iniciales;esc.append(n);
  esc.addEventListener('click',()=>{esc.classList.add('abierto','ido');avisa('kraft:abre');avisa('kraft:portada');setTimeout(()=>avisa('kraft:fin'),1300)},{once:true})}
if(!gl)respaldo();else{
const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);const c={};return{p,u:n=>n in c?c[n]:c[n]=gl.getUniformLocation(p,n)}};
const PB=prog(VQ,FB),PP=prog(VQ,FP),PC=prog(VC,FC),PS=prog(VS,FS),PT=prog(VPt,FPt);
const vao=(d,n)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,n,gl.FLOAT,false,0,0);return v};
const vQ=vao([-1,-1,1,-1,-1,1,1,1],2),NP=500,vP=vao(Array.from({length:NP*4},Math.random),4);
const vC=gl.createVertexArray(),bC=gl.createBuffer();gl.bindVertexArray(vC);gl.bindBuffer(gl.ARRAY_BUFFER,bC);[[0,0],[1,8],[2,16]].forEach(([l,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,24,o)});
const texDe=(src,rep)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!rep);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);const w=rep?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);return t};
const carga=u=>new Promise((s,n)=>{const i=new Image;i.onload=()=>s(i);i.onerror=n;i.src=u});
const tBase=gl.createTexture(),fb=gl.createFramebuffer(),tx={},cPa=rgb(CONFIG.papel),cFo=rgb(CONFIG.forro),cCo=rgb(CONFIG.cordel);
let asp,dpr,cal=1,e=.46,ky=.18,W=.007,armado='';
/* piezas: imagen con margen para la sombra */
function pieza(k,im,f){const m=1.25,c=document.createElement('canvas');c.width=Math.round(im.width*m);c.height=Math.round(im.height*m);const g=c.getContext('2d');g.translate((c.width-im.width)/2,(c.height-im.height)/2);g.drawImage(im,0,0);f&&f(g,im.width,im.height);tx[k]={t:texDe(c),r:im.height/im.width}}
function letrero(g,w,h){g.fillStyle=CONFIG.tinta;g.textAlign='center';g.textBaseline='alphabetic';const cx=w*.60,mw=w*.64;let z=h*.40;g.font=`700 ${z}px "Playfair Display",Georgia,serif`;z*=Math.min(1,mw/g.measureText(CONFIG.iniciales).width);g.font=`700 ${z}px "Playfair Display",Georgia,serif`;g.fillText(CONFIG.iniciales,cx,h*.55);
  z=h*.115;g.font=`600 ${z}px Cinzel,"Times New Roman",serif`;z*=Math.min(1,mw/g.measureText(CONFIG.fecha).width);g.font=`600 ${z}px Cinzel,"Times New Roman",serif`;g.fillText(CONFIG.fecha,cx,h*.76)}
function medir(){const w=esc.clientWidth,h=esc.clientHeight;if(!w||!h)return;dpr=Math.min(devicePixelRatio||1,2.5,Math.sqrt(2.4e6/(w*h)))*cal;cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);asp=w/h;e=Math.min(asp,.56);W=.0165*e;
  const n=w+'x'+h;if(n===armado)return;armado=n;const B=Math.min(2,devicePixelRatio||1),bw=Math.min(1800,Math.round(w*B)),bh=Math.min(2600,Math.round(h*B));gl.bindTexture(gl.TEXTURE_2D,tBase);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,bw,bh,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const p of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tBase,0);gl.viewport(0,0,bw,bh);gl.disable(gl.BLEND);gl.useProgram(PB.p);gl.uniform1f(PB.u('uAsp'),asp);gl.uniform1f(PB.u('uKy'),ky);gl.uniform3fv(PB.u('uCol'),cPa);gl.uniform1i(PB.u('uTex'),0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tx.papel.t);gl.bindVertexArray(vQ);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}

/* ---------- formas del cordel ---------- */
const lin=(a,b,n,f)=>Array.from({length:n},(_,i)=>{const t=i/(n-1),p=[mix(a[0],b[0],t),mix(a[1],b[1],t)];return f?f(p,t):p});
const REL=.92; // momento en que el nudo se suelta
const hor=s=>lin([s*(asp+.15),ky-s*.006],[0,ky],26,(p,t)=>[p[0],p[1]+.003*Math.sin(t*9)]);
const ver=s=>lin([.004*s,s>0?1.15:-1.15],[0,ky],34,(p,t)=>[p[0]+.0025*Math.sin(t*11+s),p[1]]);
// lazada: q=1 entera, q=0 recogida dentro del nudo
function lazada(s,q,ba){const A=.50*e*Math.pow(q,.8),al=.20*e*q,c=[];for(let i=0;i<54;i++){const t=i/53,b=Math.sin(Math.PI*t);const x=s*A*b*(1-.10*Math.sin(t*6.28)),y=al*Math.sin(2*Math.PI*t)+(.10*e*q)*b*(1+ba);c.push([x*Math.cos(ba*.3)-y*Math.sin(ba*.3*s),ky+y+x*Math.sin(ba*.3)*s*s*.4])}return c}
function cola(s,q,ba){const r=1-q,L=e*mix(.52,.98,r),g=e*mix(.23,.40,r),o=mix(1,.30,r),c=[];for(let i=0;i<30;i++){const t=i/29;c.push([s*(.02*e+g*t+.045*e*o*Math.sin(t*5.2)*(1+s*.25))+ba*.03*t,ky-L*t*(s>0?1:.90)-.03*e*o*Math.sin(t*6+s)])}return c}
/* cadena con peso (cordel suelto) */
class Cadena{constructor(P,o){this.p=P.map(a=>a.slice());this.a=P.map(a=>a.slice());this.l=P.slice(1).map((a,i)=>Math.hypot(a[0]-P[i][0],a[1]-P[i][1]));Object.assign(this,o);this.t=0;this.o=P[0].slice()}
  paso(dt){this.t+=dt;const p=this.p,a=this.a,n=p.length,k=Math.pow(this.roce||.35,dt);for(let i=0;i<n;i++){const u=i/n,x=p[i][0],y=p[i][1],vx=(x-a[i][0])*k,vy=(y-a[i][1])*k;a[i][0]=x;a[i][1]=y;p[i][0]=x+vx+(this.fx?this.fx(u,this.t):0)*dt*dt;p[i][1]=y+vy+((this.g??-1.1)+(this.fy?this.fy(u,this.t):0))*dt*dt}
    for(let r=0;r<14;r++){if(this.fijo){const f=this.fijo(this.t,this.o);p[0][0]=f[0];p[0][1]=f[1]}if(this.fin){const f=this.fin();p[n-1][0]=f[0];p[n-1][1]=f[1]}
      for(let i=0;i<n-1;i++){const A=p[i],B=p[i+1];let dx=B[0]-A[0],dy=B[1]-A[1],d=Math.hypot(dx,dy)||1e-6;const q=(d-this.l[i])/d*.5;dx*=q;dy*=q;A[0]+=dx;A[1]+=dy;B[0]-=dx;B[1]-=dy}
      if(r<4)for(let i=0;i<n-2;i++){const A=p[i],M=p[i+1],B=p[i+2];const mx=(A[0]+B[0])/2-M[0],my=(A[1]+B[1])/2-M[1];M[0]+=mx*.06;M[1]+=my*.06}}}}

/* ---------- línea de tiempo ---------- */
let T=0,t0=-1,portada=false,mx=0,my=0,sx=0,sy=0,cad=null,resto=0;const FINZ=4.9,G=2.7;
const n_=()=>t0<0?-1:T-t0;
// piezas: posición en reposo y caída
const cosas=()=>{const n=n_(),ti=n<0?0:.5*Math.sin(n*34)*Math.exp(-n*1.2)*mz(0,.1,n)*(n<REL?1:0);
  const cae=(c,w,r,d,vx,vy,om)=>{const t=Math.max(0,n-REL-d),en=mz(0,.25,t);return{c:[c[0]+vx*t,c[1]+vy*t-.5*G*t*t],w,r:r+om*t*en,z:Math.min(3,t*5)}};
  return{rama1:cae([-.02*e,ky+.115*e],.93*e,.24+ti*.012,.10,-.10,.22,1.5),rama2:cae([.04*e,ky+.02*e],.86*e,-.12-ti*.012,.03,.13,.10,-1.9),anis:cae([.27*e,ky+.21*e],.25*e,.35+ti*.02,.0,.32,.62,-4.2)}};
let eti={x:0,y:0,r:0,vx:0,vy:0,vr:0,z:0};
const etiCentro=()=>[.02*e,ky-.93*e];
const hoyo=()=>{const w=.42*e*.95,x=(71/660*2-1)*w,c=Math.cos(eti.r),s=Math.sin(eti.r);return[eti.x+x*c,eti.y+x*s]};
const hilo0=()=>[-.03*e,ky-.02*e];
function pasoEti(dt){const n=n_();if(n<REL+.06){const c=etiCentro(),en=Math.exp(-T*2.2)*Math.sin(T*7)*.09;const ti=n<0?0:mz(0,.6,n);eti.r=-.085+en+Math.sin(T*1.3)*.012+sx*.03+ti*.03*Math.sin(n*17);eti.x=c[0]+en*.12+ti*.006*Math.sin(n*23);eti.y=c[1]+ti*.012;eti.vx=.10;eti.vy=.12;eti.vr=-.9;eti.z=0}
  else{eti.vy-=G*.92*dt;eti.vr+=-2.2*dt;eti.x+=eti.vx*dt;eti.y+=eti.vy*dt;eti.r+=eti.vr*dt;eti.z=Math.min(3,eti.z+dt*4)}}
const hilo=()=>{const a=hilo0(),b=hoyo();return lin(a,b,22,(p,t)=>[p[0]-.05*e*Math.sin(t*Math.PI),p[1]-.02*e*Math.sin(t*Math.PI)])};
function soltar(){const jala=(vx,vy,ac)=>(t,o)=>[o[0]+vx*ac*t*t*.5,o[1]+vy*ac*t*t*.5];
  const une=s=>hor(s).concat(cola(s,0,0).slice(1));const nh=26;
  cad={izq:new Cadena(une(-1),{fijo:jala(-1,.10,3.4),g:-1.5,nh,fy:(u,t)=>u>.4?1.6*Math.sin(t*9+u*7)*Math.exp(-t*2):0}),der:new Cadena(une(1),{fijo:jala(1,.16,3.0),g:-1.5,nh,fy:(u,t)=>u>.4?1.9*Math.sin(t*8+u*6+1)*Math.exp(-t*2):0}),
    arr:new Cadena(ver(1),{fijo:jala(.05,1,3.6),g:-.5,fx:(u,t)=>5*Math.sin(t*11+u*8)*u*Math.exp(-t*1.4)}),aba:new Cadena(ver(-1),{fijo:jala(-.05,-1,4.6),g:-.6,fx:(u,t)=>-5.5*Math.sin(t*10+u*9)*u*Math.exp(-t*1.4)}),
    hil:new Cadena(hilo(),{fin:hoyo,g:-2.2})}}
function paso(dt){T+=dt;sx+=(mx-sx)*Math.min(1,dt*3);sy+=(my-sy)*Math.min(1,dt*3);pasoEti(dt);const n=n_();if(n>=REL){if(!cad)soltar();for(const k in cad)cad[k].paso(dt)}
  if(n>1.75&&!portada){portada=true;avisa('kraft:portada')}}
function avanza(dt){resto+=dt;while(resto>1e-6){const d=Math.min(1/120,resto);paso(d);resto-=d;if(resto<1e-4)resto=0}if(T>.7)esc.classList.add('listo')}

/* ---------- dibujo ---------- */
let som=1,bri=1;
function curva(P){ // suaviza y reparte
  const o=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let k=0;k<3;k++){const t=k/3,t2=t*t,t3=t2*t;o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3)))}}o.push(P[P.length-1]);return o}
function cuerda(P,g=1,k=1,u0=0,som_=1){if(P.length<2||k<=0)return;const C=curva(P),n=C.length,D=new Float32Array(n*12);let u=u0;for(let i=0;i<n;i++){const a=C[Math.max(0,i-1)],b=C[Math.min(n-1,i+1)];let tx=b[0]-a[0],ty=b[1]-a[1];const l=Math.hypot(tx,ty)||1e-6;tx/=l;ty/=l;if(i)u+=Math.hypot(C[i][0]-C[i-1][0],C[i][1]-C[i-1][1]);D.set([C[i][0],C[i][1],-ty,tx,u,-1,C[i][0],C[i][1],-ty,tx,u,1],i*12)}
  gl.useProgram(PC.p);gl.bindVertexArray(vC);gl.bindBuffer(gl.ARRAY_BUFFER,bC);gl.bufferData(gl.ARRAY_BUFFER,D,gl.DYNAMIC_DRAW);const f=(a,b)=>gl.uniform1f(PC.u(a),b);f('uAsp',asp);f('uW',W*g);f('uK',k);f('uIn',bri);gl.uniform3fv(PC.u('uCol'),cCo);
  if(som*som_>.01){f('uSo',.50*som*som_);f('uE',2.6);gl.uniform2f(PC.u('uOff'),W*.75*g,-W*1.25*g);gl.drawArrays(gl.TRIANGLE_STRIP,0,n*2)}
  f('uSo',0);f('uE',2);gl.uniform2f(PC.u('uOff'),0,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,n*2)}
function cosa(k,o){const t=tx[k],w=o.w/2,h=w*t.r;if(o.c[1]<-1.5)return;gl.useProgram(PS.p);gl.uniform1f(PS.u('uAsp'),asp);gl.uniform2f(PS.u('uC'),...o.c);gl.uniform2f(PS.u('uH'),w,h);gl.uniform1f(PS.u('uR'),o.r);gl.uniform1f(PS.u('uZ'),o.z);gl.uniform1f(PS.u('uSo'),.62*som/(1+o.z*.35));gl.uniform1f(PS.u('uIn'),bri);gl.uniform1i(PS.u('uTex'),0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t.t);gl.bindVertexArray(vQ);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
function pintar(){const n=n_();gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.disable(gl.BLEND);bri=mix(.80,1,mz(0,.9,T));
  const u=sat((n-1.42)/3.1),ab=n<1.42?0:(asp+.42)*(u*u*(3-2*u)*.65+.35*u*u);
  gl.useProgram(PP.p);const f=(k,v)=>gl.uniform1f(PP.u(k),v);f('uAsp',asp);f('uO',ab);f('uPx',1.2/cv.height);f('uIn',bri);f('uLuzD',mz(1.42,1.6,n)*(1-mz(1.85,2.75,n)));gl.uniform2f(PP.u('uLuz'),sx*.4+Math.sin(T*.5)*.35,sy);gl.uniform3fv(PP.u('uFor'),cFo);gl.uniform1i(PP.u('uTex'),0);gl.uniform1i(PP.u('uBase'),1);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tBase);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tx.papel.t);gl.bindVertexArray(vQ);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);som=1-.65*mz(1.6,2.6,n);
  const C=cosas(),et={c:[eti.x,eti.y],w:.84*e*.95,r:eti.r,z:eti.z};
  if(!cad){const q=n<0?1:1-Math.pow(sat(n/(REL-.02)),1.7),ap=mix(.86,1,1-Math.exp(-T*4)*Math.cos(T*9)),ba=Math.sin(T*1.1)*.05+sx*.10+(n>0?.12*Math.sin(n*20)*q:0);
    cuerda(ver(1));cuerda(ver(-1));cuerda(hor(-1));cuerda(hor(1));cosa('rama1',C.rama1);cosa('rama2',C.rama2);
    cuerda(cola(-1,q,ba));cuerda(cola(1,q,ba));
    if(q>.015){cuerda(lazada(-1,q*ap,ba));cuerda(lazada(1,q*ap,-ba))}
    cosa('anis',C.anis);nudo(1,1);cosa('etiqueta',et);cuerda(hilo(),.55)}
  else{const m=n-REL;cuerda(cad.arr.p);cuerda(cad.aba.p);const l=c=>c.p.slice(0,c.nh),r=c=>c.p.slice(c.nh-1),lu=c=>c.l.slice(0,c.nh-1).reduce((a,b)=>a+b,0);cuerda(l(cad.izq));cuerda(l(cad.der));
    cosa('rama1',C.rama1);cosa('rama2',C.rama2);cuerda(r(cad.izq),1,1,lu(cad.izq));cuerda(r(cad.der),1,1,lu(cad.der));cosa('anis',C.anis);nudo(1+m*2.4,1-mz(.02,.16,m));cosa('etiqueta',et);cuerda(cad.hil.p,.55)}
  if(n>1.3){gl.useProgram(PT.p);gl.uniform1f(PT.u('uN'),n-1.5);gl.uniform1f(PT.u('uT'),T);gl.uniform1f(PT.u('uAsp'),asp);gl.uniform1f(PT.u('uDpr'),dpr);gl.bindVertexArray(vP);gl.drawArrays(gl.POINTS,0,NP)}}
function nudo(z,k){if(k<=0)return;const a=.075*e*z,b=.055*e*z;cuerda(lin([-a,ky+b],[a*.9,ky-b],9,(p,t)=>[p[0],p[1]+.016*e*Math.sin(t*Math.PI)]),1.12,k,0,.7);cuerda(lin([-a*.95,ky-b*.9],[a,ky+b*.95],9,(p,t)=>[p[0],p[1]+.020*e*Math.sin(t*Math.PI)]),1.16,k,.3,.8)}
let ant=0,len=0,cu=0;const prueba=location.hash==='#prueba';
function cuadro(k){if(prueba)return;const dt=Math.min(.05,(k-ant)/1000||.016);ant=k;avanza(dt);pintar();len+=dt;if(++cu===30){if(len/cu>.024&&cal>.55){cal*=.8;medir();pintar()}len=cu=0}
  if(t0>=0&&T-t0>FINZ){avisa('kraft:fin');return}requestAnimationFrame(cuadro)}
function abrir(){if(T<.5||t0>=0)return;t0=T;esc.classList.add('abierto');avisa('kraft:abre')}
function reinicio(){T=0;t0=-1;cad=null;portada=false;esc.classList.remove('abierto','ido')}
const tope=(p,s)=>Promise.race([p,new Promise((_,n)=>setTimeout(n,s))]);
Promise.all([tope(Promise.all(Object.entries(CONFIG.piezas).map(async([k,u])=>[k,await carga(u)])),9000),tope(Promise.all([document.fonts.load('700 80px "Playfair Display"',CONFIG.iniciales),document.fonts.load('600 40px Cinzel',CONFIG.fecha)]),3000).catch(()=>{})]).then(([l])=>{
  for(const[k,i]of l)k==='papel'?tx.papel={t:texDe(i,true)}:pieza(k,i,k==='etiqueta'&&letrero);
  medir();esc.addEventListener('click',abrir);esc.addEventListener('pointermove',v=>{mx=v.clientX/esc.clientWidth*2-1;my=1-v.clientY/esc.clientHeight*2});addEventListener('resize',()=>medir());
  cv.addEventListener('webglcontextlost',()=>{if(!cv.isConnected)return;avisa('kraft:portada');avisa('kraft:fin')});
  esc.classList.add('con-tela');window.kraft={avanza,pintar,abrir,reinicio,arranca:()=>requestAnimationFrame(cuadro)};requestAnimationFrame(cuadro)}).catch(x=>{console.error(x);vivo&&respaldo()});
}
}
