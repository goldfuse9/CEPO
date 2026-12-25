/* Barvy, písmo a tvar lana řídí jediné číslo P: 0–4 jsou scény úvodu, 5–9 části stránky. */
const {clamp,mix,ease}=Lano,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion:reduce)'),root=document.documentElement;
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);
/* podklad, text, lano, stín */
const KEYS=[
 ['#f4694c','#0b1b33','#fff3e4','#3a0d1e'],
 ['#0e1730','#ffffff','#f4694c','#030613'],
 ['#f2b93b','#0b1b33','#fffaf0','#5c3400'],
 ['#b9b3f1','#0b1b33','#ffffff','#221b66'],
 ['#7ccfb8','#0b1b33','#ffffff','#083b30'],
 ['#eef1f6','#0b1b33','#f4694c','#5b2a3c'],
 ['#0e1730','#ffffff','#f2b93b','#030613'],
 ['#c9dcf6','#0b1b33','#0b56a8','#0b2a5c'],
 ['#f2b93b','#0b1b33','#fffaf0','#5c3400'],
 ['#0a3f78','#ffffff','#ffffff','#031a38']].map(k=>k.map(hex));
const DARK=[.62,.75,.5,.5,.5,.38,.8,.42,.5,.7];
const opening=$('.opening'),scenes=$$('.scene'),parts=$$('.part'),jump=$('.jump'),h1=$$('.s0 h1 span'),voice=$('.voice'),vlines=$$('.voice span'),listen=$('.s2 .word'),twin=$('.twin'),act=$('.s4 .word'),last=$('.last'),lastLines=$$('.last span'),rows=$$('.stretch');
listen.setAttribute('aria-label',listen.dataset.word);listen.innerHTML=[...listen.dataset.word].map(c=>`<b aria-hidden="true">${c}</b>`).join('');const letters=$$('b',listen);
const say=$('.say');say.innerHTML=say.textContent.trim().split(/\s+/).map(w=>`<span>${w}</span>`).join(' ');const words=$$('span',say);
const lano=Lano.create($('.rope'));document.body.dataset.lano=lano.mode;
const range=()=>opening.offsetHeight-innerHeight;
const width=(e,w)=>{w=Math.round(w*2)/2;if(e._w!==w){e._w=w;e.style.fontStretch=w+'%'}};

let mouse=null,P=null,S=0,start=performance.now(),slow=0,prev=start;
addEventListener('pointermove',e=>{mouse=[(e.clientX/innerWidth*2-1)*lano.env.a,1-e.clientY/innerHeight*2]},{passive:true});
document.addEventListener('pointerleave',()=>mouse=null);addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')mouse=null});addEventListener('pointercancel',()=>mouse=null);

function target(){ // kam je stránka posunutá
 const s=clamp(scrollY/range())*5,i=Math.min(4,Math.floor(s)),f=s-i;
 let p=i<4?i+ease(f,.62,1):4;
 parts.forEach((e,n)=>{const top=e.getBoundingClientRect().top/innerHeight;lano.env.d[5+n]=clamp(-top*2,-1.6,3.4);p+=ease(-top,-.95,-.3)});
 return[p,s]}

function text(P,S,t,still){
 const narrow=lano.env.tall,intro=clamp((performance.now()-start)/1500);
 scenes.forEach((e,i)=>{const d=P-i,on=Math.abs(d)<.55&&P<4.9;e.style.visibility=on?'visible':'hidden';if(on)e.style.opacity=1-ease(Math.abs(d),.12,.5)});
 const open=i=>1-ease(Math.abs(P-i),0,.5),pulse=still?0:1;
 if(P<.6){const k=open(0)*(still?1:ease(intro,0,1));h1.forEach((e,i)=>width(e,mix(62,(narrow?[84,92,104]:[88,97,118])[i]+pulse*3*Math.sin(t*.9+i*1.4),k)))}
 if(P>.4&&P<1.6){ // šepot, který zesílí
  const q=still?1:ease(S,1.02,1.62),o=open(1);voice.style.transform=`translateY(-50%) scale(${mix(.2,1,q)})`;voice.style.fontWeight=Math.round(mix(250,900,q));vlines.forEach((e,i)=>width(e,mix(62,(narrow?[80,66,62]:[112,100,92])[i],q*o)))}
 if(P>1.4&&P<2.6)letters.forEach((e,i)=>{const v=pulse*Math.sin(i*.95-t*2.4);width(e,mix(62,(narrow?68:97)+v*(narrow?6:26),open(2)));e.style.fontWeight=Math.round(790+v*110)});
 if(P>2.4&&P<3.6){const q=still?1:ease(S,2.85,3.45);twin.style.setProperty('--gap',1-q);width(twin,mix(62,narrow?72:112,open(3)));twin.firstElementChild.style.cssText=`display:block;transform:translate(${mix(-9,0,q)}%,0);opacity:${mix(.45,1,q)}`;twin.lastElementChild.style.cssText=`transform:translate(${mix(16,0,q)}%,${mix(16,0,q)}%);opacity:${mix(.45,1,q)}`}
 if(P>3.4&&P<4.9){const q=still?1:ease(S,3.75,4.7);width(act,mix(62,125,q));act.style.transform=`translateX(${mix(0,narrow?1:11,q)}vw) skewX(${mix(0,-9,q)}deg)`}
 jump.style.opacity=1-ease(P,3.9,4.4);jump.style.visibility=P>4.4?'hidden':'visible';
 const h=innerHeight,r=say.getBoundingClientRect(),n=still?1:clamp((h*.86-r.top)/(h*.45+r.height*.55));words.forEach((w,i)=>w.classList.toggle('on',n>=1||n>(i+.5)/words.length));
 for(const e of rows){const b=e.getBoundingClientRect();if(b.bottom<-80||b.top>h+80)continue;const v=(b.top+b.height/2)/h;width(e,still?(narrow?74:90):mix(narrow?66:66,narrow?88:112,Math.exp(-((v-.48)**2)*14)))}
 const b=last.getBoundingClientRect(),v=still?1:ease(1-b.top/h,.1,.6);if(b.top<h*1.2)lastLines.forEach((e,i)=>width(e,mix(62,(narrow?[112,74,70]:[125,100,96])[i],v)))}

function frame(now){
 const still=calm.matches,t=still?1.5:(now-start)/1000,[p,s]=target(),dt=Math.min(60,now-prev);
 if(now-start>2500&&!document.hidden){slow=slow*.95+(now-prev>30?.05:0);if(slow>.6){slow=0;lano.slower()}}prev=now;
 const k=P===null||still?1:1-Math.exp(-dt/130);P=P===null?p:P+(p-P)*k;S=still?s:S+(s-S)*k;
 const i=Math.min(8,Math.floor(P)),f=ease(P-i,.2,.8),[g,ink,rope,deep]=[0,1,2,3].map(c=>KEYS[i][c].map((v,j)=>mix(v,KEYS[i+1][c][j],c===1?+(f>.5):f)));
 const css=c=>`rgb(${c.map(v=>Math.round(v*255)).join(' ')})`;root.style.setProperty('--ground',css(g));root.style.setProperty('--ink',css(ink));
 text(P,S,t,still);lano.draw(P,t,mouse,rope,deep,mix(DARK[i],DARK[i+1],f),still);requestAnimationFrame(frame)}
requestAnimationFrame(frame);

/* menu, odkazy, filmy */
const burger=$('.burger'),setMenu=o=>{document.body.classList.toggle('menu',o);burger.setAttribute('aria-expanded',o);burger.textContent=o?'Zavřít':'Menu'};
burger.addEventListener('click',()=>setMenu(!document.body.classList.contains('menu')));
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('menu')){setMenu(false);burger.focus()}});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const to=document.getElementById(a.hash.slice(1));if(!to)return;e.preventDefault();setMenu(false);go(to)});
const go=to=>{scrollTo({top:to.id==='uvod'?0:to.getBoundingClientRect().top+scrollY+innerHeight*(lano.env.tall?0:.1),behavior:'instant'});if(to.tabIndex<0&&to.id==='projekt')to.focus({preventScroll:true})};
jump.addEventListener('click',()=>go($('#projekt')));
const videos=$$('video');videos.forEach(v=>{const b=v.nextElementSibling;b.addEventListener('click',()=>v.play());v.addEventListener('play',()=>{b.classList.add('gone');v.controls=true;videos.forEach(w=>w!==v&&w.pause())})});
