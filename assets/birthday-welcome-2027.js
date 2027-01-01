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
  function finish() {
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
