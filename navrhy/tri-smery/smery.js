/* Pohyb závisí jen na posunutí stránky (transform, clip-path, opacity). Bez posouvání obraz stojí. */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=v=>v<0?0:v>1?1:v,mix=(a,b,t)=>a+(b-a)*t,ease=(v,a,b)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
const views=$$('.view'),picks=$$('.pick button');let now=0,cards=[],W=0,H=0,tall=false;
const show=(e,o)=>{e.style.opacity=o;e.style.visibility=o<.01?'hidden':'visible'};

const pans=$$('.pan'),copy1=$('.v1 .copy');
function layout(){
 const st=$('.stage',views[now]);W=st.clientWidth;H=st.clientHeight;tall=W<H*.95;
 if(now)return;
 const pad=tall?18:Math.max(24,W*.05),gap=tall?12:Math.max(16,W*.016),top=tall?76:Math.max(84,H*.12),bot=tall?86:Math.max(84,H*.12);
 cards=pans.map((p,i)=>{const c=tall?{x:pad,y:top+i*((H-top-bot-2*gap)/3+gap),w:W-2*pad,h:(H-top-bot-2*gap)/3}:{x:pad+i*((W-2*pad-2*gap)/3+gap),y:top,w:(W-2*pad-2*gap)/3,h:H-top-bot};
  const o=$('.own',p),k=$('.cap',p);/* vlastní fotka kryje pruh i kartu, ořez se pak jen plynule zmenšuje */
  const a=tall?{x:0,y:H*i/3,w:W,h:H/3}:{x:W*i/3,y:0,w:W/3,h:H},x0=Math.min(a.x,c.x)-1,y0=Math.min(a.y,c.y)-1,x1=Math.max(a.x+a.w,c.x+c.w)+1,y1=Math.max(a.y+a.h,c.y+c.h)+1,box={left:x0+'px',top:y0+'px',width:x1-x0+'px',height:y1-y0+'px'};
  Object.assign(o.style,box,{objectPosition:tall?['50% 36%','60% 22%','50% 22%'][i]:['51% 50%','66% 50%','55% 50%'][i]});
  const m=tall?18:Math.max(20,W*.02);Object.assign(k.style,{left:c.x+m+'px',width:c.w-2*m+'px',bottom:H-c.y-c.h+m+'px'});
  const d=$('.dusk',p);Object.assign(d.style,box,{right:'auto',bottom:'auto'});d.style.setProperty('--t',c.y-y0+c.h*.38+'px');d.style.setProperty('--b',c.y-y0+c.h*.86+'px');
  return c})}
function photo(p){
 const k=ease(p,.12,.62),own=ease(p,.26,.58);
 pans.forEach((e,i)=>{const c=cards[i],a=tall?{x:0,y:H*i/3,w:W,h:H/3}:{x:W*i/3,y:0,w:W/3,h:H},ov=(1-ease(p,.1,.14))*.6;
  const x=mix(a.x,c.x,k),y=mix(a.y,c.y,k),r=W-mix(a.x+a.w,c.x+c.w,k),b=H-mix(a.y+a.h,c.y+c.h,k);
  e.style.clipPath=`inset(${y-(tall?ov:0)}px ${r-(tall?0:ov)}px ${b-(tall?ov:0)}px ${x-(tall?0:ov)}px round ${k*26}px)`;
  $('.own',e).style.opacity=own;$('.dusk',e).style.opacity=own;const t=ease(p,.52+i*.05,.68+i*.05),q=$('.cap',e);q.style.opacity=t;q.style.transform=`translateY(${(1-t)*18}px)`});
 show(copy1,1-ease(p,.05,.26));copy1.style.translate=`0 ${-ease(p,.05,.3)*40}px`}

const orb=$('.orbit'),figs=$$('.orbit figure'),links=$$('.links path'),bub=$('.bubble'),a2=$('.v2 .a'),b2=$('.v2 .b'),dirs=[[0,-1],[-.866,.5],[.866,.5]];
function people(p){
 const k=ease(p,.18,.66),s=orb.clientWidth;
 figs.forEach((e,i)=>{const r=s*mix(.62,.42,k),o=ease(p,.12+i*.06,.36+i*.06);e.style.transform=`translate(${dirs[i][0]*r}px,${dirs[i][1]*r}px) scale(${mix(.8,1,k)})`;e.style.opacity=o});
 links.forEach((e,i)=>e.style.strokeDashoffset=1-ease(p,.42+i*.05,.72+i*.05));
 const q=1-ease(p,.1,.24);show(bub,q);bub.style.transform=`scale(${mix(.9,1,q)})`;
 show(a2,1-ease(p,.1,.3));show(b2,ease(p,.36,.56))}

const lays=[1,2,3,4,5,6].map(i=>$('.l'+i)),walk=$('.walk'),deep=[10,18,30,46,46,120],a3=$('.v3 .a'),b3=$('.v3 .b'),dayl=$('.dayl'),shade=$('.shade'),sun=$('.sun');
const way=[[790,902,.86],[874,884,.7],[900,852,.52],[838,798,.36],[806,756,.25]];
function land(p){
 lays.forEach((e,i)=>e.style.transform=`translateY(${(i===5?p:(1-p)*.5)*deep[i]}px)`);
 const g=ease(p,.04,.9)*(way.length-1.001),i=Math.floor(g),f=g-i,s=way[i],n=way[i+1];walk.setAttribute('transform',`translate(${mix(s[0],n[0],f)} ${mix(s[1],n[1],f)}) scale(${mix(s[2],n[2],f)})`);
 const d=ease(p,.12,.72);dayl.style.opacity=d;shade.style.opacity=1-d*.96;sun.style.transform=`translateY(${mix(14,-10,d)}vh)`;sun.style.opacity=mix(.45,1,d);
 show(a3,1-ease(p,.12,.32));show(b3,ease(p,.5,.7))}

const draw=[photo,people,land];let wait=false;
function step(){wait=false;const r=$('.run',views[now]),p=clamp(-r.getBoundingClientRect().top/(r.offsetHeight-H));draw[now](p)}
const ask=()=>{if(!wait){wait=true;requestAnimationFrame(step)}};
function pick(n,keep){now=n;views.forEach((v,i)=>v.hidden=i!==n);picks.forEach((b,i)=>b.setAttribute('aria-pressed',i===n));if(!keep){scrollTo({top:0,behavior:'instant'});try{history.replaceState(null,'','#'+(n+1))}catch(e){}}layout();step()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-to]');if(b)pick(b.dataset.to-1)});
addEventListener('scroll',ask,{passive:true});let w0=innerWidth;addEventListener('resize',()=>{layout();ask()});
pick(Math.max(0,Math.min(2,(parseInt(location.hash.slice(1))||1)-1)),true);
