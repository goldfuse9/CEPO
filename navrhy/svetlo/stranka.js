const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ease=(v,a,b)=>{v=clamp((v-a)/(b-a));return v*v*v*(v*(v*6-15)+10)};
const calm=matchMedia('(prefers-reduced-motion:reduce)'),hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);
root.classList.add('js');
const opening=$('.opening'),end=$('.end'),scenes=$$('.opening .scene'),jump=$('.jump'),day=hex('#e4ecf5'),before=hex('#2f6093');
const range=()=>opening.offsetHeight-opening.firstElementChild.offsetHeight;
/* zeď, písmena, okolní světlo */
const LOOK=[['#3b6d9b','#f4f8fc',.42],['#2f5782','#edf3f9',.32],['#467aa8','#ffffff',.44],['#6a92b8','#ffffff',.45],['#dae5f0','#1d4270',.8]].map(([w,f,a])=>({wall:hex(w),face:hex(f),amb:a}));
const unit=(x,y)=>{const l=Math.hypot(x,y);return[x/l,y/l]};
const none=[0,0,0,0,0,.1,0,0,0,1,0,0];
/* jedno světlo: střed, půlka šířky a výšky, sklon, měkkost, příčky, síla, směr, délka stínu */
const lamp=(x,y,w,h,skew,soft,bars,power,dx,dy,len)=>[x,y,w,h,skew,soft,bars,power,...unit(dx,dy),len,0];

function setup(i,f,t,wall,intro){
 const {a,tall}=wall.dim,sway=Math.sin(t*.22),k=i===0?intro:ease(f,0,.3),out=i===4?0:ease(f,.76,1),gone=i===4?ease(f,.72,.98):0;
 const s={...LOOK[i],rise:Math.min(k,1-out)*(1-gone),plain:gone,page:day,leaf:[0,0,1,0],kid:[0,0,1,0]};let A=none,B=none;const p=1-out,slide=(1-k)*-.9+out*.9;
 const lean=mix(.1,-.1,f)+mx*.12; // slunce se během scény pomalu posouvá
 if(i===0){A=lamp((tall?0:-.01)*a+slide,tall?.02:0,a*(tall?.98:.93),tall?.84:.86,(tall?-.14:-.16)+lean*.7,.035,1,k*p*.88,-.62+lean*2,.78,tall?.12:.2);
  s.leaf=[(tall?.15:.4)*a+sway*.014,.32+Math.cos(t*.17)*.008,tall?.8:1.15,.85];const z=tall?.6:1.22;s.kid=[tall?a*.9-z:a*.9-z,tall?.17:-1.03,z,1]}
 if(i===1){const w=mix(.03,a*(tall?.93:.86),ease(f,.12,.62));A=lamp(-a*.96+w+out*.5,0,w,1.4,-.14,mix(.016,.05,f),0,ease(f,0,.14)*p*.9,-.86,.42,mix(.3,.16,f));s.rise=ease(f,0,.12)*p}
 if(i===2){A=lamp(slide-.02*a,.05,a*(tall?1:.93),tall?.66:.8,-.2+lean,.04,1,k*p*.88,-.7+lean*2,.7,tall?.13:.24);s.leaf=[-.45*a+sway*.014,.3,1.2,.7]}
 if(i===3){const m=ease(f,.08,.6),w=a*(tall?.72:.62);A=lamp(mix(-a*1.5,-a*.3,m)-out*.8,0,w,1.3,-.3,.05,0,p*.56*k,-.85,.5,tall?.14:.24);B=lamp(mix(a*1.5,a*.3,m)+out*.8,0,w,1.3,.3,.05,0,p*.56*k,.85,.5,tall?.14:.24)}
 if(i===4){A=lamp(0,.1,a*1.5,1.6,-.2,.1,0,k*.5,-.6+lean*2,.75,mix(.34,.1,ease(f,0,.6))*(tall?.6:1));s.leaf=[.45*a+sway*.014,.35,1.25,.55*(1-gone)]}
 s.small=i===0?intro:Math.min(ease(f,i===1?.5:.16,i===1?.6:.36),1-out)*(1-gone);if(i===0)s.small*=1-ease(f,.6,.85);
 return light(s,A,B)}
function light(s,A,B){s.P=[...A.slice(0,4),...B.slice(0,4)];s.Q=[...A.slice(4,8),...B.slice(4,8)];s.R=[...A.slice(8),...B.slice(8)];return s}
function finish(f,t,wall){const {a,tall}=wall.dim,k=ease(f,.05,.85),sway=Math.sin(t*.22);
 return light({wall:hex('#467aa8'),face:[1,1,1],amb:.42,rise:k,plain:1-ease(f,-.35,.1),page:before,leaf:[.45*a+sway*.014,.4,1.2,.85],kid:[0,0,1,0]},lamp((k-1)*a*.9,.06,a*(tall?1:.94),tall?.76:.82,mix(-.4,-.15,k)+mx*.12,.04,1,ease(f,0,.5)*.9,-.65,.75,mix(.4,tall?.12:.18,k)),none)}

let mx=0,mt=0,wallA=null,wallB=null,S=null,start=0,prev=0,seen=[],done=false,frames=[],last=-1;
if(matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>mt=e.clientX/innerWidth*2-1,{passive:true});
function draw(now){
 requestAnimationFrame(draw);const still=calm.matches,dt=Math.min(50,now-prev);prev=now;const t=still?0:(now-start)/1000;
 mx+=((still?0:mt)-mx)*(1-Math.exp(-dt/600));
 const o=opening.getBoundingClientRect(),h=innerHeight;
 if(o.bottom>0){
  const to=clamp(-o.top/range())*5;S=S===null||still||Math.abs(to-S)>1.6?to:S+(to-S)*(1-Math.exp(-dt/140));
  let i=Math.min(4,Math.floor(S)),f=S-i;if(still)f=i===4?Math.max(f,.5):.5;if(still&&S>4.75)f=1;
  const s=setup(i,f,t,wallA||{dim:{a:1,tall:false}},still?1:ease((now-start)/2600,.05,1));
  if(i!==last){scenes.forEach((e,n)=>e.style.visibility=n===i?'visible':'hidden');jump.style.color=i===4&&wallA?'var(--ink)':'';last=i}
  const small=$('.small',scenes[i]);if(small){small.style.opacity=s.small;small.style.visibility=s.small<.02?'hidden':''}
  if(!wallA)scenes[i].style.opacity=i===0?1:Math.max(.0,s.rise);
  jump.style.opacity=.85*(1-ease(S,4.5,4.8));jump.style.visibility=S>4.8?'hidden':'visible';
  if(wallA)wallA.draw(i,s);
  /* rozlišení se rozhodne jednou na začátku, pak už se obraz nemění */
  if(!done&&wallA&&!document.hidden&&now-start>200){frames.push(now-seen);if(frames.length>16){frames.sort((x,y)=>x-y);if(frames[8]>34)wallA.lighter(),wallB&&wallB.lighter();done=true}}seen=now}
 const e=end.getBoundingClientRect();
 if(e.top<h&&wallB)wallB.draw(0,finish(still?1:clamp(-e.top/(e.height-h),-.4,1),t,wallB))}
function begin(){const go=c=>{const cv=$('canvas',c),w=Zed.create(cv,$$('h1,.big',c));if(w){c.classList.add('gl');w.size(true)}else cv.remove();return w};
 wallA=go(opening);wallB=go(end);document.body.dataset.zed=wallA?'webgl':'css';
 let wait;addEventListener('resize',()=>{clearTimeout(wait);wait=setTimeout(()=>{wallA&&wallA.size();wallB&&wallB.size()},120)});
 start=prev=seen=performance.now();requestAnimationFrame(draw)}
Promise.race([Promise.all(['800 40px Figtree'].flatMap(f=>[document.fonts.load(f,'Za'),document.fonts.load(f,'ěřž')])),new Promise(r=>setTimeout(r,2500))]).then(begin,begin);

const io=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -12% 0px'});$$('.rise').forEach(e=>io.observe(e));

const burger=$('.burger'),setMenu=o=>{document.body.classList.toggle('menu',o);burger.setAttribute('aria-expanded',o);burger.textContent=o?'Zavřít':'Menu'};
burger.addEventListener('click',()=>setMenu(!document.body.classList.contains('menu')));
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('menu')){setMenu(false);burger.focus()}});
const go=to=>{const pad=to.id==='pribehy'?parseFloat(getComputedStyle(to).paddingTop)-innerHeight*.16:to.id==='zapojeni'?-innerHeight*.07:0;scrollTo({top:to.id==='uvod'?0:to.getBoundingClientRect().top+scrollY+pad+1,behavior:'instant'});if(to.id==='projekt')to.focus({preventScroll:true})};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const to=document.getElementById(a.hash.slice(1));if(!to)return;e.preventDefault();setMenu(false);go(to)});
jump.addEventListener('click',()=>go($('#projekt')));
const videos=$$('video');videos.forEach(v=>{const b=v.nextElementSibling;b.addEventListener('click',()=>v.play());v.addEventListener('play',()=>{b.classList.add('gone');v.controls=true;videos.forEach(w=>w!==v&&w.pause())})});
