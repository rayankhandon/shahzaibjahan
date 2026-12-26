/* Mobile shelf motion. Keep the static list fully visible without JS. */
(() => {
  const tray = document.querySelector('.sjg .sjg-tray');
  const mobile = matchMedia('(max-width:760px) and (prefers-reduced-motion:no-preference)');
  if (!tray) return;
  let observer;
  function watch() {
    observer?.disconnect();
    tray.classList.remove('sjm-live');
    if (!mobile.matches || !('IntersectionObserver' in window)) return;
    observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && entry.intersectionRatio >= .24) {
        tray.classList.add('sjm-live');
        observer.disconnect();
      }
    }, {threshold: .24});
    observer.observe(tray);
  }
  watch();
  mobile.addEventListener?.('change', watch);
  tray.addEventListener('click', event => {
    const brand = event.target.closest('.sjg-brand');
    if (!mobile.matches || !brand?.animate) return;
    const mark = brand.querySelector('.sjm-mark');
    if (!mark) return;
    mark.animate([
      {transform: 'none'},
      {transform: 'translateY(2px) scale(.94)', offset: .15},
      {transform: 'translateY(-8px) rotate(-6deg) scale(1.09)', offset: .43},
      {transform: 'translateY(0) rotate(2deg)', offset: .78},
      {transform: 'none'}
    ], {duration: 640, easing: 'ease-in-out'});
  });
})();
