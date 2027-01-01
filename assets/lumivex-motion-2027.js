'use strict';
(() => {
 const root=document.documentElement;
 const systemMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const finePointer=matchMedia('(pointer: fine) and (hover: hover)');
 const toggle=document.getElementById('motionToggle');
 const motionLabel=document.getElementById('motionLabel');
 const header=document.querySelector('.header');
 const progress=document.getElementById('readingProgress');
 const visual=document.querySelector('.hero-visual');
 const reveals=[...document.querySelectorAll('.section-heading,.product-grid .feature-card,.small-products .small-product,.work-card,.principles article,.about-statement,.about-mark,.mission-banner .shell,.contact-content')];
 const animated=[...document.querySelectorAll('.hero-visual,.feature-card,.pisi')];
 let motionPref=true,enabled=false,revealObserver=null,visibilityObserver=null;
 try{motionPref=localStorage.getItem('lumivex-motion')!=='off'}catch{}
 const currentLang=()=>document.documentElement.lang==='en'?'en':'tr';
 function updateMotionLabel(){
   const en=currentLang()==='en';
   toggle.setAttribute('aria-pressed',String(enabled));
   toggle.disabled=systemMotion.matches;
   motionLabel.textContent=systemMotion.matches?(en?'Reduced motion (system)':'Azaltılmış hareket (sistem)'):enabled?(en?'Motion effects on':'Hareket efektleri açık'):(en?'Motion effects off':'Hareket efektleri kapalı');
 }
 function disposeObservers(){
   revealObserver?.disconnect();visibilityObserver?.disconnect();
   reveals.forEach(el=>{el.classList.remove('reveal-pending');el.classList.add('is-visible')});
   animated.forEach(el=>el.classList.remove('in-view'));
 }
 function initObservers(){
   if(!('IntersectionObserver' in window)){animated.forEach(el=>el.classList.add('in-view'));return}
   revealObserver=new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target)}
   },{rootMargin:'0px 0px -6% 0px',threshold:.08});
   for(const el of reveals){
     const box=el.getBoundingClientRect();
     // Never hide visible content, even if the observer is throttled.
     if(box.top>innerHeight&&!el.classList.contains('is-visible')){el.classList.add('reveal-pending');revealObserver.observe(el)}
   }
   visibilityObserver=new IntersectionObserver(entries=>{
      for(const entry of entries)entry.target.classList.toggle('in-view',entry.isIntersecting);
   },{threshold:.03});
   animated.forEach(el=>visibilityObserver.observe(el));
 }
 function setMotion(){
   if(revealObserver||visibilityObserver)disposeObservers();
   enabled=motionPref&&!systemMotion.matches;
   root.classList.add('motion-ready');
   root.classList.toggle('motion-off',!enabled);
   if(enabled)initObservers();
   updateMotionLabel();
 }
 toggle.addEventListener('click',()=>{
   if(systemMotion.matches)return;
   motionPref=!motionPref;
   try{localStorage.setItem('lumivex-motion',motionPref?'on':'off')}catch{}
   setMotion();
 });
 systemMotion.addEventListener?.('change',setMotion);
 document.addEventListener('lumivex-language',updateMotionLabel);
 setMotion();
 // Scroll readout and active section navigation: single requestAnimationFrame per scroll burst.
 const navLinks=Array.from(document.querySelectorAll('#mainnav a'));
 const sectionList=navLinks.map(a=>({a,el:document.getElementById(a.getAttribute('href').slice(1))})).filter(x=>x.el);
 let scrollQueued=false;
 function onScroll(){
   scrollQueued=false;
   const y=window.scrollY;
   header.classList.toggle('scrolled',y>18);
   const range=Math.max(1,document.documentElement.scrollHeight-innerHeight);
   progress.style.transform='scaleX('+Math.min(1,Math.max(0,y/range))+')';
   let active=null;
   for(const sec of sectionList)if(sec.el.getBoundingClientRect().top<=140)active=sec;
   for(const sec of sectionList)if(active===sec)sec.a.setAttribute('aria-current','location');else sec.a.removeAttribute('aria-current');
 }
 function queueScroll(){if(!scrollQueued){scrollQueued=true;requestAnimationFrame(onScroll)}}
 window.addEventListener('scroll',queueScroll,{passive:true});window.addEventListener('resize',queueScroll,{passive:true});
 queueScroll();
 // Pointer motion only on fine-pointer desktop devices; no gyroscope or mobile listener.
 let bounds=null,tiltFrame=0,mx=0,my=0;
 visual.addEventListener('pointerenter',()=>{if(enabled&&finePointer.matches)bounds=visual.getBoundingClientRect()},{passive:true});
 visual.addEventListener('pointermove',e=>{
   if(!enabled||!finePointer.matches||!bounds)return;
   mx=(e.clientX-bounds.left)/bounds.width-.5;my=(e.clientY-bounds.top)/bounds.height-.5;
   if(!tiltFrame)tiltFrame=requestAnimationFrame(()=>{tiltFrame=0;visual.style.setProperty('--tilt-x',(-my*7)+'deg');visual.style.setProperty('--tilt-y',(mx*8)+'deg')});
 },{passive:true});
 visual.addEventListener('pointerleave',()=>{bounds=null;cancelAnimationFrame(tiltFrame);tiltFrame=0;visual.style.setProperty('--tilt-x','0deg');visual.style.setProperty('--tilt-y','0deg')},{passive:true});
 window.addEventListener('resize',()=>{bounds=null;},{passive:true});
})();
