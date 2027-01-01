(() => {
  'use strict';
  const dialog = document.getElementById('lumivex-birthday-welcome');
  const intro = document.getElementById('intro');
  const image = dialog?.querySelector('img');
  const button = document.getElementById('birthday-welcome-close');
  // The birthday announcement is for 1 January, Istanbul time.
  const starts = Date.parse('2027-01-01T00:00:00+03:00');
  const ends = Date.parse('2027-01-02T00:00:00+03:00');
  if (!dialog || !image || !button || Date.now() < starts || Date.now() >= ends) return;
  let shown = false, observer, previousFocus;
  const canvas = document.getElementById('birthday-confetti');
  const art = canvas?.parentElement;
  let confettiFrame = 0, confettiCleanup = null;
  function stopConfetti() {
    if (confettiFrame) cancelAnimationFrame(confettiFrame);
    confettiFrame = 0;
    if (confettiCleanup) { confettiCleanup(); confettiCleanup = null; }
  }
  function startConfetti() {
    if (!canvas || !art || !window.requestAnimationFrame || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    try { if (localStorage.getItem('lumivex-motion') === 'off') return; } catch {}
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    stopConfetti();
    const colors = ['#ffcf54','#ffeab0','#45cafa','#7df9df','#fb79ac','#b89cff','#ffffff','#1689f3'];
    const particles = [];
    let w = 0, h = 0, last = performance.now(), started = last, nextBurst = 0;
    const random = (a,b) => a + Math.random()*(b-a);
    function resize() {
      const factor = Math.min(window.devicePixelRatio || 1,1.5);
      w = art.clientWidth; h = art.clientHeight;
      canvas.width = Math.max(1,Math.round(w*factor));
      canvas.height = Math.max(1,Math.round(h*factor));
      ctx.setTransform(factor,0,0,factor,0,0);
    }
    function burst() {
      const limit = w < 480 ? 68 : 116;
      const count = Math.min(w < 480 ? 34 : 52, limit-particles.length);
      for(let i=0;i<count;i++){
        const left = i%2===0, fromTop = i%5===0;
        const size=random(4,9);
        particles.push({
          x:fromTop?random(0,w):(left?random(0,w*.09):random(w*.91,w)),
          y:fromTop?random(-h*.3,-8):random(h*.54,h*.82),
          vx:fromTop?random(-28,28):(left?random(55,185):random(-185,-55)),
          vy:fromTop?random(30,75):random(-340,-185),
          size, rot:random(0,Math.PI*2), spin:random(-9,9),
          flutter:random(4,10), color:colors[i%colors.length], phase:random(0,Math.PI*2),
          round:i%7===0
        });
      }
    }
    function frame(now) {
      const elapsed=now-started;
      if (elapsed>8200 || document.hidden || !dialog.hasAttribute('open')) { stopConfetti(); return; }
      if (elapsed>=nextBurst && nextBurst<=5100) { burst(); nextBurst+=1700; }
      const dt=Math.min((now-last)/1000,.035); last=now;
      ctx.clearRect(0,0,w,h);
      for(let i=particles.length-1;i>=0;i--){
        const p=particles[i];
        p.vy+=155*dt;
        p.vx*=Math.pow(.985,dt*60);
        p.x+=(p.vx+Math.sin(elapsed*.004+p.phase)*18)*dt;
        p.y+=p.vy*dt; p.rot+=p.spin*dt;
        if(p.y>h+25 || p.x<-35 || p.x>w+35){particles.splice(i,1);continue}
        ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);
        ctx.globalAlpha=.84*Math.min(1,Math.max(0,(8200-elapsed)/900));
        ctx.fillStyle=p.color;
        if(p.round){ctx.beginPath();ctx.arc(0,0,p.size*.47,0,Math.PI*2);ctx.fill()}
        else{const flip=.35+.65*Math.abs(Math.sin(elapsed*.001*p.flutter+p.phase));ctx.fillRect(-p.size*.55,-p.size*flip*.75,p.size*1.1,p.size*flip*1.5)}
        ctx.restore();
      }
      confettiFrame=requestAnimationFrame(frame);
    }
    resize();
    window.addEventListener('resize',resize,{passive:true});
    confettiCleanup=()=>{
      window.removeEventListener('resize',resize);
      ctx.clearRect(0,0,w,h);
      particles.length=0;
    };
    confettiFrame=requestAnimationFrame(frame);
  }
  function finish() {
    stopConfetti();
    document.body.classList.remove('birthday-welcome-open');
    if (previousFocus?.isConnected) previousFocus.focus({preventScroll:true});
  }
  function dismiss() {
    if (typeof dialog.close === 'function' && dialog.open) dialog.close();
    else { dialog.removeAttribute('open'); finish(); }
  }
  function openIfReady() {
    if (shown || Date.now() >= ends || (intro && !intro.hidden) || !image.complete || !image.naturalWidth) return;
    shown = true;
    observer?.disconnect();
    previousFocus = document.activeElement;
    const en = document.documentElement.lang === 'en';
    dialog.setAttribute('aria-label', en ? 'Happy birthday, Sait Kaçmaz!' : 'Sait Kaçmaz doğum günü kutlaması');
    image.alt = en ? 'Lumivex Labs wishes Sait Kaçmaz a happy birthday, filled with health, happiness and success.' : 'Lumivex Labs olarak Sait Kaçmaz’ın doğum gününü kutluyor; sağlık, mutluluk ve başarı dolu bir yaş diliyoruz.';
    if (typeof dialog.showModal === 'function') {
      try { dialog.showModal(); } catch { dialog.setAttribute('open',''); }
    } else dialog.setAttribute('open','');
    document.body.classList.add('birthday-welcome-open');
    button.focus({preventScroll:true});
    startConfetti();
  }
  button.addEventListener('click', dismiss);
  dialog.addEventListener('close', finish);
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dismiss();
  });
  image.addEventListener('load', openIfReady, {once:true});
  if (intro && !intro.hidden) {
    observer = new MutationObserver(openIfReady);
    observer.observe(intro, {attributes:true,attributeFilter:['hidden']});
  }
  // Closing applies only to this page load. At midnight, close any open announcement.
  function closeWhenExpired() {
    if (Date.now() >= ends) {
      observer?.disconnect();
      if (dialog.hasAttribute('open')) dismiss();
    }
  }
  setTimeout(closeWhenExpired, Math.max(0, ends - Date.now()));
  document.addEventListener('visibilitychange', closeWhenExpired);
  image.src = image.dataset.src;
  openIfReady();
})();
