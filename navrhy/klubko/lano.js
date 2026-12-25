/* Lano: jedna křivka, která se posouváním stránky mění z klubka v další tvary.
   Kreslí se ve WebGL2 se skutečným stínem; bez něj nakreslí jednodušší čáru do 2D plátna. */
const Lano=(()=>{
const N=460,M=12,TAU=Math.PI*2,{sin,cos,abs,min,max,PI}=Math;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ease=(v,a,b)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
/* souřadnice: y od -1 (dole) do 1 (nahoře), x od -a do a, kde a = šířka / výška */
const ball=(u,k,t)=>{ // nepravidelné namotání po kouli
  const p=u*TAU*9.2,q=u*TAU*3.37+.6*sin(p*.31)+t*.12,r=.74+.26*sin(p*.73+1.3);
  const th=p+.5*sin(q*2.1),ph=1.25*sin(p*.417+q);
  return[k*r*cos(th)*cos(ph),k*r*sin(ph+.25*sin(th)),k*.62*r*sin(th)*cos(ph)]};
const along=(pts,u)=>{const n=pts.length-1,i=min(n-1,Math.floor(u*n)),f=u*n-i;return pts[i].map((v,j)=>mix(v,pts[i+1][j],f))};
/* lomená trasa rozdělená rovnoměrně podle délky */
const path=pts=>{const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(...pts[i].map((v,j)=>v-pts[i-1][j])));const T=L[L.length-1];
  return u=>{const d=u*T;let i=1;while(i<L.length-1&&L[i]<d)i++;const f=(d-L[i-1])/(L[i]-L[i-1]||1);return pts[i].map((v,j)=>mix(pts[i-1][j],v,clamp(f)))}};
const curve=(f,n=160)=>{const p=[];for(let i=0;i<=n;i++)p.push(f(i/n));return p};
const bez=(a,b,c,d)=>curve(t=>{const s=1-t;return[0,1].map(i=>s*s*s*a[i]+3*s*s*t*b[i]+3*s*t*t*c[i]+t*t*t*d[i]).concat(0)},30);

const book=path([
  ...bez([0,.5],[-.16,.68],[-.5,.72],[-.98,.66]),...bez([-.98,.66],[-1,.2],[-1,-.2],[-.98,-.5]),
  ...bez([-.98,-.5],[-.5,-.44],[-.16,-.48],[0,-.66]),...bez([0,-.66],[.16,-.48],[.5,-.44],[.98,-.5]),
  ...bez([.98,-.5],[1,-.2],[1,.2],[.98,.66]),...bez([.98,.66],[.5,.72],[.16,.68],[0,.5]),
  ...bez([0,.5],[.012,.2],[-.012,-.2],[0,-.58])].map((p,i,a)=>[p[0],p[1],i>a.length-31?.07:0]));
const quest=path([...curve(t=>{const g=mix(PI*.98,-PI*.42,t);return[.42*cos(g),.42+.42*sin(g),.1*t]},70),
  ...bez([.13,.02],[0,-.06],[-.02,-.18],[-.02,-.36]).map(p=>[p[0],p[1],.1]),
  ...curve(t=>[-.02,mix(-.36,-.6,t),mix(.1,-.6,sin(t*PI))],24),
  ...curve(t=>{const g=PI/2-t*TAU*2.4,r=.095*(1-t*.75);return[-.02+r*cos(g),-.7+r*sin(g),.02+t*.06]},60)]);

const shapes=[
 (u,e)=>{ // 0 klubko s volnými konci
  const m=e.tall,c=m?[.04,.48]:[e.a*.5,.3],k=m?.33:.52,b=ball(u,k,e.t);
  const o=[c[0]+b[0],c[1]+b[1],b[2]],f=ease(u,.9,.93),g=1-ease(u,.05,.08);
  const w=clamp((u-.9)/.1),A=m?[mix(.1,-e.a-.2,w),mix(.3,.4,w)+.12*sin(w*7+e.t*.8),.25]:[mix(c[0]-.3,-e.a-.3,w),mix(.1,.5,w)+.13*sin(w*8+e.t*.7),.34];
  const v=clamp(u/.08),B=[mix(e.a+.3,c[0]+.3,v),mix(1.05,c[1]+.3,v)+.1*sin(v*6-e.t*.6),.2];
  return o.map((x,i)=>mix(mix(x,A[i],f),B[i],g))},
 (u,e)=>{ // 1 stažený uzel, chvěje se
  const j=e.shake*.006,b=ball(u,e.tall?.2:.25,0),c=e.tall?[e.a*.45,.55]:[e.a*.64,.42];
  return[c[0]+b[0]+j*sin(e.t*47+u*90),c[1]+b[1]+j*cos(e.t*53+u*70),b[2]*1.2]},
 (u,e)=>{ // 2 hlas
  const x=mix(-e.a-.25,e.a+.25,u),v=x/e.a,env=Math.exp(-v*v*2.2)*(.55+.45*sin(u*9-e.t*1.1));
  return[x,(e.tall?-.1:-.18)+env*(.38*sin(u*TAU*(e.tall?6:9)-e.t*2.4)+.1*sin(u*TAU*21+e.t*3)),.12*cos(u*TAU*9-e.t*2.4)]},
 (u,e)=>{ // 3 dvě propojené strany
  const s=u<.5,R=e.tall?min(.38,e.a*.62):.5,d=R*.62,g0=Math.acos(d/R),v=(s?u:u-.5)*2;
  const g=s?g0+v*TAU:PI-g0-v*TAU,cx=(s?-d:d),y=e.tall?-.08:-.3;
  return[cx+R*cos(g)+(e.tall?0:-e.a*.3),y+R*sin(g)*(1+.02*sin(e.t+u*6)),(s?1:-1)*.11*sin(v*TAU*.5)*cos(g)*1.4+(s?.04:-.04)*sin(v*PI)]},
 (u,e)=>{ // 4 šipka
  const y0=e.tall?-.42:-.62,x1=e.a*(e.tall?.78:.62),y1=e.tall?.12:-.1,sl=Math.atan2(y1-y0,x1+e.a),q=e.tall?.3:.42;
  const p=(r,g)=>[x1-q*r*cos(sl+g),y1-q*r*sin(sl+g)];
  if(u<.62){const v=u/.62;return[mix(-e.a-.3,x1,v),mix(y0-.05,y1,v)+.012*sin(v*30-e.t*9)*sin(v*PI),0]}
  if(u<.74)return[...p((u-.62)/.12,.62),.03];if(u<.86)return[...p(1-(u-.74)/.12,.62),.09];return[...p((u-.86)/.14,-.62),.06]},
 (u,e)=>{const n=e.tall,g=u*TAU*2.5+e.t*.25;return[(n?e.a*.55:e.a*.74)+(n?.16:.27)*sin(g)*(.4+u*.6),mix(n?1.9:1.5,n?-.02:-.95,u)+e.drift,.2*cos(g)]}, // 5 volně visí
 (u,e)=>{const n=e.tall,g=u*TAU*3.6+e.t*.2,r=(n?.3:.62)*(1-u*.82);return[(n?e.a*.45:e.a*.6)+r*cos(g),(n?.42:.12)+r*sin(g)+e.drift,.04+u*.34]}, // 6 smyčka kolem filmů
 (u,e)=>{const n=e.tall,g=u*TAU+e.t*.03,k=n?.36:.68;return[(n?.02:e.a*.56)+k*(n?1:.92)*sin(3*g+.5),(n?.4:.14)+k*sin(4*g)+e.drift,.15*cos(7*g+.4)]}, // 7 síť
 (u,e)=>{const p=quest(u),k=e.tall?.42:.72;return[(e.tall?0:-e.a*.62)+p[0]*k+.012*sin(e.t+p[1]*3),(e.tall?.38+e.drift:-.28)+p[1]*k,p[2]]}, // 8 otazník
 (u,e)=>{const p=book(u),k=e.tall?e.a*.8:.5;return[p[0]*k*1.05,(e.tall?.4:.46)+p[1]*k*.8,p[2]+.1*abs(p[0])*(1+.25*sin(e.t*.9))]}, // 9 kniha z loga
];

const VS=`#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec3 g;layout(location=3) in vec2 k;
uniform float a;uniform mat3 L;uniform bool sh;out vec3 N,G,W;out vec2 K;
void main(){N=n;G=g;W=p;K=k;vec3 l=L*p;
 if(sh)gl_Position=vec4(l.xy/2.7,-l.z/3.,1);
 else{float f=1./(1.-p.z*.24);gl_Position=vec4(p.x*f/a,p.y*f,-p.z*.4,1);}}`;
const PCF=`uniform highp sampler2DShadow S;uniform mat3 L;
float lit(vec3 w,float r,float bias,float rot){vec3 l=L*w;vec3 c=vec3(l.xy/5.4+.5,-l.z/6.+.5-bias);float s=0.;
 for(int i=0;i<18;i++){float q=(float(i)+.5)/18.,t=float(i)*2.39996+rot;s+=texture(S,vec3(c.xy+r*sqrt(q)*vec2(cos(t),sin(t)),c.z));}return s/18.;}`;
const FS=`#version 300 es
precision highp float;in vec3 N,G,W;in vec2 K;uniform vec3 col,deep;uniform bool sh;${PCF}out vec4 o;
void main(){if(sh){o=vec4(1);return;}
 vec3 n=normalize(N),g=normalize(G),b=cross(g,n);
 float ph=K.x*3.+K.y*26.,q=fract(ph/6.28318)*2.-1.,fib=sin(ph*7.+sin(K.y*60.)*.6);
 n=normalize(n+(b*.8+g*.55)*(q*.72+fib*.07));
 vec3 l=vec3(-.42,.62,.66);float d=dot(n,l);
 float s=mix(1.,lit(W+N*.012,.0035,.004,0.),.8);
 float groove=smoothstep(1.02,.62,abs(q)),wrap=clamp(d*.62+.38,0.,1.);
 float spec=pow(max(dot(n,normalize(l+vec3(0,0,1))),0.),26.)*.16*s;
 float light=wrap*mix(.48,1.,s)*mix(.55,1.,groove);
 vec3 c=mix(deep*.55+col*.12,col,smoothstep(0.,.86,light))+spec;
 float rim=pow(1.-max(n.z,0.),3.);c=mix(c,deep,rim*.22);
 o=vec4(c,1);}`;
const GV=`#version 300 es
out vec2 v;void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(v,.999,1);}`;
const GF=`#version 300 es
precision highp float;in vec2 v;uniform float a;uniform vec3 deep;uniform float dark;${PCF}out vec4 o;
void main(){float f=1.+.34*.24;vec3 w=vec3(v.x*a*f,v.y*f,-.34);
 float r=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283;
 float s=1.-(lit(w,.011,.002,r)*.55+lit(w,.034,.002,r+1.)*.45);float k=s*dark;o=vec4(deep*k,k);}`;

function create(canvas){
 const pos=new Float32Array(N*3),off=new Float32Array(N*3),vert=new Float32Array(N*(M+1)*11),env={a:1,drift:0,t:0,tall:false,shake:1,d:Array(shapes.length).fill(0)};
 let gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance'}),ctx=null,quality=1,lost=false;
 const zl=[.42,-.62,-.66].map(v=>-v),norm=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const Z=norm([-.42,.62,.66]),X=norm(cross([0,1,0],Z)),Y=cross(Z,X),Lm=new Float32Array([X[0],Y[0],Z[0],X[1],Y[1],Z[1],X[2],Y[2],Z[2]]);
 let G={};
 function init(){
  const pr=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return{p,u:n=>gl.getUniformLocation(p,n)}};
  G.rope=pr(VS,FS);G.floor=pr(GV,GF);G.vao=gl.createVertexArray();G.none=gl.createVertexArray();gl.bindVertexArray(G.vao);
  G.vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,G.vb);gl.bufferData(gl.ARRAY_BUFFER,vert.byteLength,gl.DYNAMIC_DRAW);
  [[0,3,0],[1,3,12],[2,3,24],[3,2,36]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,44,o)});
  const ix=[];for(let i=0;i<N-1;i++)for(let j=0;j<M;j++){const p=i*(M+1)+j,q=p+M+1;ix.push(p,q,p+1,p+1,q,q+1)}G.n=ix.length;
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
  G.size=1024;G.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,G.tex);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,G.size,G.size);
  for(const[k,v]of[[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  G.fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,G.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,G.tex,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
 if(gl)try{init()}catch(e){console.warn('Lano bez WebGL:',e.message);gl=null}
 if(!gl){ctx=canvas.getContext('2d');if(!ctx){const c=canvas.cloneNode();canvas.replaceWith(c);canvas=c;ctx=c.getContext('2d')}}
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});
 canvas.addEventListener('webglcontextrestored',()=>{init();lost=false});

 function build(P,mouse,still){
  const i=min(shapes.length-2,Math.floor(P)),f=P-i,A=shapes[i],B=shapes[i+1];
  for(let k=0;k<N;k++){
   const u=k/(N-1),t=ease(f*1.45-(1-u)*.45,0,1);env.drift=env.d[i];let p=t<1?A(u,env):null;
   if(t>0){env.drift=env.d[i+1];const q=B(u,env);p=p?p.map((v,j)=>mix(v,q[j],t)):q}
   if(t>0&&t<1)p[2]+=.22*sin(t*PI)*sin(u*31);
   const o=k*3;let tx=0,ty=0,tz=0;
   if(mouse&&!still){const dx=p[0]-mouse[0],dy=p[1]-mouse[1],d=Math.hypot(dx,dy)||1e-3,w=Math.exp(-d*d*22)*.2;tx=dx/d*w;ty=dy/d*w;tz=w*.9}
   off[o]+=(tx-off[o])*.1;off[o+1]+=(ty-off[o+1])*.1;off[o+2]+=(tz-off[o+2])*.1;
   for(let j=0;j<3;j++)pos[o+j]=p[j]+off[o+j]}
  /* vyhlazení ostrých ohybů, ať se lano nikdy nezlomí */
  for(let r=0;r<3;r++)for(let k=1;k<N-1;k++)for(let j=0;j<3;j++){const o=k*3+j;pos[o]=pos[o]*.5+(pos[o-3]+pos[o+3])*.25}}
 function mesh(R){
  let n=[0,0,1],len=0;
  for(let k=0;k<N;k++){
   const o=k*3,a=max(0,k-1)*3,b=min(N-1,k+1)*3,T=norm([pos[b]-pos[a]+1e-6,pos[b+1]-pos[a+1],pos[b+2]-pos[a+2]]);
   const d=n[0]*T[0]+n[1]*T[1]+n[2]*T[2];n=norm([n[0]-d*T[0],n[1]-d*T[1]+1e-6,n[2]-d*T[2]]);const m=cross(T,n);
   if(k)len+=Math.hypot(pos[o]-pos[o-3],pos[o+1]-pos[o-2],pos[o+2]-pos[o-1]);
   const e=min(k,N-1-k),r=R*(e<4?Math.sqrt(max(0,1-(1-e/4)**2)):1);
   for(let j=0;j<=M;j++){const g=j/M*TAU,c=cos(g),s=sin(g),w=(k*(M+1)+j)*11;
    for(let q=0;q<3;q++){const h=n[q]*c+m[q]*s;vert[w+q]=pos[o+q]+h*r;vert[w+3+q]=h;vert[w+6+q]=T[q]}
    vert[w+9]=g;vert[w+10]=len*.045/R}}}
 function size(){const d=min(devicePixelRatio||1,1.75)*quality,w=Math.round(canvas.clientWidth*d),h=Math.round(canvas.clientHeight*d);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}env.a=w/h;env.tall=w<h*.95}
 return{env,get mode(){return gl?'webgl':'2d'},slower(){if(quality>.6)quality-=.2},
  draw(P,t,mouse,col,deep,dark,still){
   if(lost)return;size();env.t=t;env.shake=still?0:1;build(P,mouse,still);const R=env.tall?.034:.046;
   if(!gl){const w=canvas.width,h=canvas.height,pt=k=>[(pos[k*3]/env.a+1)*w/2,(1-pos[k*3+1])*h/2],s=c=>'rgb('+c.map(v=>v*255|0)+')';ctx.clearRect(0,0,w,h);ctx.lineJoin=ctx.lineCap='round';
    const line=(dx,dy,lw,c)=>{ctx.beginPath();for(let k=0;k<N;k++){const p=pt(k);ctx.lineTo(p[0]+dx,p[1]+dy)}ctx.lineWidth=lw;ctx.strokeStyle=c;ctx.stroke()};
    const W=R*h;ctx.globalAlpha=.22;line(W*.9,W*1.3,W,s(deep));ctx.globalAlpha=1;for(let k=0;k<N-1;k+=6){for(const[lw,c]of[[W*1.14,s(deep)],[W,s(col)]]){ctx.beginPath();for(let q=k;q<=min(N-1,k+7);q++)ctx.lineTo(...pt(q));ctx.lineWidth=lw;ctx.strokeStyle=c;ctx.lineCap=c===s(col)?'round':'butt';ctx.stroke()}}return}
   mesh(R);gl.bindVertexArray(G.vao);gl.bindBuffer(gl.ARRAY_BUFFER,G.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,vert);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.depthMask(true);
   const U=G.rope.u,set=p=>{gl.uniformMatrix3fv(p.u('L'),false,Lm);gl.uniform1f(p.u('a'),env.a);gl.uniform3fv(p.u('deep'),deep)};
   gl.useProgram(G.rope.p);set(G.rope);gl.uniform3fv(U('col'),col);
   gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,G.fb);gl.viewport(0,0,G.size,G.size);gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniform1i(U('sh'),1);gl.drawElements(gl.TRIANGLES,G.n,gl.UNSIGNED_SHORT,0);
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.bindTexture(gl.TEXTURE_2D,G.tex);
   gl.uniform1i(U('sh'),0);gl.drawElements(gl.TRIANGLES,G.n,gl.UNSIGNED_SHORT,0);
   gl.useProgram(G.floor.p);set(G.floor);gl.uniform1f(G.floor.u('dark'),dark);gl.bindVertexArray(G.none);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,3)}}}
return{create,clamp,mix,ease}})();
