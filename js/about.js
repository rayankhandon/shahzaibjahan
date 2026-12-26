/* Animate the About section only while its content is in view. */
(() => {
  'use strict';
  const area = document.getElementById('about');
  if (!area || !area.classList.contains('sja')) return;
  const panel = area.querySelector('.sja-panel');
  const copy = area.querySelector('.sja-copy');
  if (!panel || !copy) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const intro = new Map([[copy, 'sja-intro'],[panel, 'sja-shown']]);
  const visible = new Set();
  let frame = 0, active = false, last = 0;
  let x = 0, y = 0, targetX = 0, targetY = 0, touched, timer;

  function rest() {
    if(frame) cancelAnimationFrame(frame);
    frame = last = x = y = targetX = targetY = 0;
    for(const name of ['--rx','--ry','--lx','--ly']) panel.style.removeProperty(name);
  }
  function sync() {
    active = !reduced.matches && visible.size > 0 && !document.hidden;
    area.classList.toggle('sja-live',active);
    if (!active) rest();
  }
  function enter(el) {
    visible.add(el);
    area.classList.add(intro.get(el));
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (e.isIntersecting && e.intersectionRatio >= .08) enter(e.target);
        else visible.delete(e.target);
      }
      sync();
    },{threshold:[0,.08,.35]});
    for (const el of intro.keys()) observer.observe(el);
  } else for (const el of intro.keys()) enter(el);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pageshow',sync);
  if (reduced.addEventListener) reduced.addEventListener('change',sync);
  else reduced.addListener(sync);
  sync();

  function follow(now) {
    frame = 0;
    if(!active) return;
    const k = 1-Math.exp(-Math.min(48,last ? now-last : 16)/95);
    last = now;
    x += (targetX-x)*k; y += (targetY-y)*k;
    const settled = Math.abs(x-targetX)+Math.abs(y-targetY) < .002;
    if(settled && !targetX && !targetY) {rest();return;}
    panel.style.setProperty('--rx',(-y*2.6).toFixed(2)+'deg');
    panel.style.setProperty('--ry',(x*3.5).toFixed(2)+'deg');
    panel.style.setProperty('--lx',(78+39*x-23*Math.abs(x)).toFixed(1)+'%');
    panel.style.setProperty('--ly',(28+42*y+24*Math.abs(y)).toFixed(1)+'%');
    if (!settled) frame = requestAnimationFrame(follow);
  }
  function seek(u,v) {
    if (!active) return;
    targetX = u; targetY = v;
    if (!frame) frame = requestAnimationFrame(follow);
  }
  const depth = panel.parentElement;
  depth.addEventListener('pointermove',event => {
    if (!active || event.pointerType === 'touch') return;
    const r=depth.getBoundingClientRect();
    seek((event.clientX-r.left)/r.width*2-1,(event.clientY-r.top)/r.height*2-1);
  },{passive:true});
  depth.addEventListener('pointerleave',()=>seek(0,0));
  depth.addEventListener('pointerdown',event => {
    if (!active || event.pointerType !== 'touch') return;
    const item = event.target.closest('.sja-step');
    if(!item)return;
    touched?.classList.remove('sja-touch');
    clearTimeout(timer);
    touched=item;
    item.classList.add('sja-touch');
    timer=setTimeout(()=>item.classList.remove('sja-touch'),820);
  },{passive:true});
})();
