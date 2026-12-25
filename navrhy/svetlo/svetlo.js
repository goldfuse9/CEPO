/* Zeď: velké texty vystupují z plochy jako reliéf a vrhají skutečný stín podle směru světla.
   Shader dostane text jako výškovou mapu, okno a dveře počítá přímo, listí a siluetu bere z malé textury. */
const Zed=(()=>{
const VS=`#version 300 es
out vec2 v;void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}`;
const FS=`#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D T,B;uniform float a,rise,amb,px,plain;uniform vec3 wall,face,page;
/* světlo: střed xy, půlka šířky a výšky | sklon, ostrost, příčky, síla | směr k světlu xy, délka stínu, zesílení listí */
uniform vec4 P[2],Q[2],R[2];uniform vec4 leaf,kid;
float bx(float x,float h,float s){return smoothstep(-h-s,-h+s,x)*(1.-smoothstep(h-s,h+s,x));}
float noise(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float light(int i,vec2 q){vec4 p=P[i],k=Q[i];if(k.w<.002)return 0.;vec2 w=q-p.xy;w.x-=w.y*k.x;w.y+=w.x*.06;
 float s=k.y,l=bx(w.x,p.z,s)*bx(w.y,p.w,s);
 if(k.z>0.){float cx=1.-bx(w.x,.022,s*.8),cy=1.-bx(w.y-p.w*.18,.022,s*.8);l*=mix(1.,cx*cy,k.z);}
 float glow=bx(w.x,p.z+.05,.7)*bx(w.y,p.w+.05,.7)*.16;return(l+glow*(1.-l))*k.w;}
float shadow(vec2 d,float len,float j){float s=0.;vec2 st=vec2(d.x/a,d.y)*.5*len;
 for(int i=0;i<20;i++){float h=(float(i)+j)/20.;s=max(s,textureLod(T,v+st*h,h*3.6).r*(1.-h*h*.8));}return s;}
void main(){vec2 q=vec2((v.x*2.-1.)*a,v.y*2.-1.);float j=noise(gl_FragCoord.xy);
 float m=texture(T,v).r*rise;vec3 sum=vec3(0);float edge=0.;
 vec2 g=(q-leaf.xy)/leaf.z*.5+.5;float lf=(textureLod(B,vec2(g.x,1.-g.y),2.6).r*.75+textureLod(B,vec2(g.x*.93+.05,1.02-g.y*.96),4.2).r*.45)*leaf.w;
 vec2 c=(q-kid.xy)/kid.z;c.x=c.x-c.y*.05;float kd=0.;if(abs(c.x-.5)<.5&&c.y<1.&&c.y>0.)kd=textureLod(B,vec2(c.x,1.-c.y),3.2).g*kid.w;kd=smoothstep(.1,.9,kd);
 for(int i=0;i<2;i++){float l=light(i,q);if(l<.002)continue;vec2 d=R[i].xy;
  float sh=1.-shadow(d,R[i].z,j)*rise*.86*(1.-m);
  float gob=(1.-clamp(lf,0.,1.)*.72)*(1.-kd*.82);
  vec2 e=vec2(d.x/a,d.y)*px*2.2;float gr=(textureLod(T,v+e,1.2).r-textureLod(T,v-e,1.2).r)*rise;
  edge+=-gr*l*gob;sum+=(i==0?vec3(1.05,1.,.93):vec3(.93,.99,1.06))*l*sh*gob;}
 float ao=1.-textureLod(T,v+vec2(-.004/a,.006),4.).r*rise*.3*(1.-m);
 vec3 alb=mix(wall,face,m);float vig=1.-.22*dot(v-.5,v-.5)*2.;
 vec3 col=alb*(amb*ao*vig*mix(mix(vec3(.74,.9,1.13),vec3(.74,.88,1.08),m),vec3(.97,1.,1.04),smoothstep(.45,.66,amb))+sum*(1.08-amb*.72));
 col+=edge*.16*mix(wall,vec3(1),.5);
 col*=1.+(noise(floor(gl_FragCoord.xy/1.5)*vec2(1.3,1.7)+7.)-.5)*.022;
 col=mix(col,page,plain);
 o=vec4(col+(j-.5)/255.,1);}`;
const kidPts=[[6,1005],[22,959],[25,933],[68,830],[64,778],[55,758],[55,732],[71,677],[90,648],[123,616],[162,603],[136,580],[126,551],[106,557],[116,532],[103,519],[97,502],[97,460],[103,428],[93,399],[93,370],[113,305],[139,272],[165,250],[207,250],[213,237],[243,220],[252,201],[268,198],[278,188],[362,169],[375,159],[408,159],[447,178],[495,172],[495,185],[508,185],[518,195],[544,204],[560,201],[622,263],[654,276],[651,311],[644,314],[641,327],[622,344],[631,360],[636,392],[640,420],[656,440],[690,472],[686,484],[664,490],[670,506],[660,516],[664,530],[650,550],[642,566],[716,587],[761,651],[787,677],[800,677],[816,703],[842,729],[855,729],[907,784],[933,836],[962,865],[1007,953],[1007,966],[1017,982]];
function gobo(){const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,1024,1024);x.globalCompositeOperation='lighter';
 let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;x.fillStyle=x.strokeStyle='#f00';
 const twig=(px,py,g,n,w)=>{for(let i=0;i<n;i++){const l=26+r()*16,nx=px+Math.cos(g)*l,ny=py+Math.sin(g)*l;x.lineWidth=w*(1-i/n)+2;x.beginPath();x.moveTo(px,py);x.lineTo(nx,ny);x.stroke();px=nx;py=ny;g+=(r()-.47)*.32;
   for(const k of[-1,1])if(r()>.22){const h=g+k*(.7+r()*.6),b=30+r()*30;x.beginPath();x.ellipse(px+Math.cos(h)*b*.75,py+Math.sin(h)*b*.75,b*.72,b*.27,h,0,7);x.fill()}
   if(w>7&&i%4===2)twig(px,py,g+(r()>.5?.75:-.75),n-i>5?7:4,w*.45)}};
 twig(1000,40,2.55,24,15);twig(1010,420,2.95,17,11);twig(620,0,2.1,11,9);
 x.fillStyle='#0f0';x.beginPath();x.moveTo(6,1024);kidPts.forEach((p,i)=>{const n=kidPts[i+1]||p;x.quadraticCurveTo(p[0],p[1],(p[0]+n[0])/2,(p[1]+n[1])/2)});x.lineTo(1010,1024);x.fill();return c}

function create(canvas,texts){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance'});if(!gl)return null;
 let U,tex=[],lost=false,scale=1;const box=canvas.parentElement,dim={w:0,h:0,a:1,tall:false};
 function init(){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);U={};for(const n of['T','B','a','rise','amb','px','plain','wall','face','page','P','Q','R','leaf','kid'])U[n]=gl.getUniformLocation(p,n);
  gl.bindVertexArray(gl.createVertexArray());gl.uniform1i(U.T,0);gl.uniform1i(U.B,1);gl.activeTexture(gl.TEXTURE1);upload(gl.createTexture(),gobo(),gl.RGBA8,gl.RGBA);gl.activeTexture(gl.TEXTURE0);tex=texts.map(()=>gl.createTexture())}
 function upload(t,c,i,f){gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,i,f,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v)}
 /* text se kreslí znak po znaku tam, kde ho má prohlížeč rozložený */
 function paint(){const c=document.createElement('canvas'),d=canvas.width/dim.w;c.width=canvas.width;c.height=canvas.height;const x=c.getContext('2d'),o=box.getBoundingClientRect();
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  texts.forEach((e,i)=>{x.setTransform(1,0,0,1,0,0);x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);x.scale(d,d);x.fillStyle='#fff';const s=getComputedStyle(e);x.font=`${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;x.textBaseline='alphabetic';const asc=x.measureText('x').fontBoundingBoxAscent,r=document.createRange();
   for(const l of e.querySelectorAll('span')){const n=l.firstChild;for(let k=0;k<n.length;k++){r.setStart(n,k);r.setEnd(n,k+1);const b=r.getBoundingClientRect();x.fillText(n.data[k],b.left-o.left,b.top-o.top+asc)}}
   upload(tex[i],c,gl.R8,gl.RED)});gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false)}
 function size(force){const w=box.clientWidth,h=box.clientHeight;if(!force&&w===dim.w&&Math.abs(h-dim.h)<2)return;const d=Math.min(devicePixelRatio||1,w<h?2:1.6)*scale;Object.assign(dim,{w,h,a:w/h,tall:w<h*.95});canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);paint()}
 try{init()}catch(e){console.warn('Zeď bez WebGL:',e.message);return null}
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});canvas.addEventListener('webglcontextrestored',()=>{init();size(true);lost=false});
 return{dim,size,lighter(){scale=.72;size(true)},
  draw(i,s){if(lost)return;gl.viewport(0,0,canvas.width,canvas.height);gl.bindTexture(gl.TEXTURE_2D,tex[i]);
   for(const k of['rise','amb','plain'])gl.uniform1f(U[k],s[k]);gl.uniform1f(U.a,dim.a);gl.uniform1f(U.px,1/canvas.height);for(const k of['wall','face','page'])gl.uniform3fv(U[k],s[k]);for(const k of['P','Q','R'])gl.uniform4fv(U[k],s[k]);gl.uniform4fv(U.leaf,s.leaf);gl.uniform4fv(U.kid,s.kid);gl.drawArrays(gl.TRIANGLES,0,3)}}}
return{create}})();
