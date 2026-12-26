(()=>{
'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const mast = $('#mast');
const menu = $('.menu');
const clock = $('#clock');
const formatter = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Karachi', hour: 'numeric', minute: '2-digit', hour12: true
});
function updateClock(){
  const now = new Date();
  if(!clock)return;
  clock.dateTime = now.toISOString();
  clock.textContent = formatter.format(now) + ' PKT';
}
updateClock();
setInterval(updateClock,15000);

function toggleNav(open){
  mast.classList.toggle('expanded', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
menu.addEventListener('click', () => toggleNav(!mast.classList.contains('expanded')));
document.addEventListener('click', event => {
  if(!menu.contains(event.target)) toggleNav(false);
});
document.addEventListener('keydown', event => {
  if(event.key === 'Escape' && mast.classList.contains('expanded')){
    toggleNav(false);
    menu.focus();
  }
});
mast.addEventListener('focusout',event => {
  if(event.relatedTarget && !mast.contains(event.relatedTarget)) toggleNav(false);
});
const anchors = $$('#navigation a,.nav-end a');
const destinations = anchors.map(link => document.getElementById(link.hash.slice(1)));
let ticking = false;
function updateHeader(){
  ticking = false;
  mast.classList.toggle('scrolled', scrollY > 28);
  let current = 0;
  destinations.forEach((section, i) => {
    if(section && section.getBoundingClientRect().top <= innerHeight * .32) current = i;
  });
  if(scrollY + innerHeight > document.documentElement.scrollHeight - 4) current = anchors.length - 1;
  anchors.forEach((link,i) => {
    if(current === i) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
addEventListener('scroll', () => {if(!ticking){ticking=true;requestAnimationFrame(updateHeader)}}, {passive:true});
addEventListener('resize', () => {if(innerWidth > 840) toggleNav(false); updateHeader()});
updateHeader();
})();

(()=>{
"use strict";
/**
 * Vitra glass interaction adapted from Code and Chill's Glass Pricing example.
 * Uses browser springs with the original 120/20 and 260/30 parameters.
 * Scope this controller to the section. No external runtime is required.
 */
function initVitraGlass(root) {
  if (!root || root.dataset.vitraReady) return () => {};
  const tray = root.querySelector('.sjg-tray');
  const frame = root.querySelector('.sjg-frame');
  const cards = root.querySelector('.sjg-cards');
  if (!tray || !frame || !cards) return () => {};
  root.dataset.vitraReady = 'true';
  const controller = new AbortController();
  const opts = {passive:true, signal:controller.signal};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover:hover) and (pointer:fine)');
  const desktop = matchMedia('(min-width:1081px)');
  const controls = [...document.querySelectorAll('[data-sjg-controls],[data-sjg-protect]')];
  let active = true, disposed = false, measureID = 0, buffer = 0;

  // Recalculate after a font change or responsive reflow. The panel may overlap
  // hero artwork, never the last visible control.
  function reserve(){
    measureID = 0;
    if (disposed || !root.isConnected) return;
    const lowest = Math.max(...controls.filter(e=>e.getClientRects().length)
      .map(e=>e.getBoundingClientRect().bottom));
    if (!Number.isFinite(lowest)) return;
    const gap = tray.getBoundingClientRect().top - buffer - lowest;
    const next = Math.max(0,Math.ceil((innerWidth > 760 ? 32 : 24)-gap));
    if (next !== buffer) {
      buffer = next;
      frame.style.setProperty('--sjg-buffer',buffer+'px');
    }
  }
  function measure(){
    if(!disposed && !measureID) measureID=requestAnimationFrame(reserve);
  }
  reserve();
  window.addEventListener('resize',measure,opts);
  window.addEventListener('load',measure,opts);
  document.fonts?.ready.then(measure);
  const ro = 'ResizeObserver' in window ? new ResizeObserver(measure) : null;
  for(const el of controls){ro?.observe(el);if(el.parentElement) ro?.observe(el.parentElement);}

  // The turbulence filter bends only the blue reflected light. The real
  // backdrop blur, type, illustrations and marks have separate paint layers.
  const svgNS='http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS,'svg');
  const uid='sjv-water-'+Math.random().toString(36).slice(2);
  function node(tag,attrs,parent) {
    const n = document.createElementNS(svgNS,tag);
    for(const [k,v] of Object.entries(attrs)) n.setAttribute(k,v);
    parent.appendChild(n);
    return n;
  }
  svg.setAttribute('width','0'); svg.setAttribute('height','0');
  svg.setAttribute('aria-hidden','true'); svg.style.position='absolute';
  const filter = node('filter',{id:uid,x:'-12%',y:'-20%',width:'124%',height:'140%','color-interpolation-filters':'sRGB'},node('defs',{},svg));
  node('feTurbulence',{type:'fractalNoise',baseFrequency:'0.006 0.011',numOctaves:'2',seed:'7',result:'n'},filter);
  node('feDisplacementMap',{in:'SourceGraphic',in2:'n',scale:'28',xChannelSelector:'R',yChannelSelector:'G',result:'d'},filter);
  node('feGaussianBlur',{in:'d',stdDeviation:'4.5',result:'b'},filter);
  node('feColorMatrix',{in:'b',type:'saturate',values:'1.45'},filter);
  const sky = root.querySelector('.sjv-sky');
  (sky || root).appendChild(svg);
  root.style.setProperty('--sjv-refraction','url(#'+uid+')');

  const surfaces = [tray, ...root.querySelectorAll('.sjg-card')];
  const cleanups=[];
  const effects = surfaces.map((el,idx) => {
    const isTray=idx===0;
    const glare=el.querySelector('.sjv-glare');
    const xy=[0,0,0,0], to=[0,0,0,0], velocity=[0,0,0,0];
    let raf=0, time=0, inside=false;
    function paint(){
      if(!isTray){
        el.style.setProperty('--sjv-rx',xy[0].toFixed(3)+'deg');
        el.style.setProperty('--sjv-ry',xy[1].toFixed(3)+'deg');
      }
      if(glare) glare.style.transform='translate3d('+xy[2].toFixed(2)+'px,'+xy[3].toFixed(2)+'px,0)';
    }
    function step(t){
      raf=0;
      const dt=Math.max(.001,Math.min(.032,time?(t-time)/1000:1/60));
      time=t;
      let unsettled=false;
      for(let i=0;i<xy.length;i++){
        const k=i<2 ? 120 : 260, damping=i<2 ? 20 : 30;
        const epsilon=i < 2 ? .002 : .05;
        velocity[i] += ((to[i]-xy[i])*k - velocity[i]*damping)*dt;
        xy[i]+=velocity[i]*dt;
        if(Math.abs(xy[i]-to[i])>epsilon || Math.abs(velocity[i])>epsilon*5) unsettled=true;
        else {xy[i]=to[i];velocity[i]=0;}
      }
      paint();
      if(unsettled && active && !reduce.matches) raf=requestAnimationFrame(step);
    }
    const wake=()=>{if(!raf){time=0;raf=requestAnimationFrame(step);}};
    function move(e){
      if(!fine.matches || reduce.matches || !active || e.pointerType==='touch') return;
      const r=el.getBoundingClientRect();
      const x=Math.min(r.width,Math.max(0,e.clientX-r.left));
      const y=Math.min(r.height,Math.max(0,e.clientY-r.top));
      // Keep the wide logo strip level. Tilt only the service cards.
      const a=isTray?0:(desktop.matches?9:5);
      to[0]=(.5-y/r.height)*a*.82;
      to[1]=(x/r.width-.5)*a;
      to[2]=x;to[3]=y;
      if(!inside){
        xy[2]=x;xy[3]=y;
        el.classList.add('sjv-active');inside=true;
      }
      wake();
    }
    function reset(now=false){
      el.classList.remove('sjv-active');inside=false;
      to[0]=to[1]=0;
      if(now || !active || reduce.matches) {
        cancelAnimationFrame(raf); raf=0;
        velocity.fill(0);xy.fill(0);to.fill(0);paint();
      }else wake();
    }
    el.addEventListener('pointermove',move,opts);
    el.addEventListener('pointerleave',()=>reset(),opts);
    el.addEventListener('pointercancel',()=>reset(),opts);
    cleanups.push(()=>{
      reset(true);el.style.removeProperty('--sjv-rx');el.style.removeProperty('--sjv-ry');
      if(glare) glare.style.removeProperty('transform');
    });
    return reset;
  });
  let visible=true;
  function activity(){
    active=visible && !document.hidden;
    root.classList.toggle('sjg-idle',!active);
    root.classList.toggle('sjv-liquid',desktop.matches && !reduce.matches && root.dataset.water!=='false');
    if(!active || reduce.matches || !fine.matches) effects.forEach(reset=>reset(true));
  }
  document.addEventListener('visibilitychange',activity,opts);
  for(const media of [fine,reduce,desktop]) media.addEventListener('change',activity,opts);
  activity();
  let observer;
  if('IntersectionObserver' in window){
    observer=new IntersectionObserver(entries=>{
      for(const e of entries) {
        if(e.target===root){visible=e.isIntersecting;activity();}
        if(e.target===cards && e.isIntersecting){
          if(!reduce.matches) cards.classList.add('sjg-enter');
          observer.unobserve(cards);
        }
      }
    },{rootMargin:'0px 0px 24px 0px'});
    observer.observe(root);observer.observe(cards);
  }
  return ()=>{
    disposed=true; controller.abort();ro?.disconnect();observer?.disconnect();
    cancelAnimationFrame(measureID);
    cleanups.forEach(f=>f());
    svg.remove();
    root.style.removeProperty('--sjv-refraction');
    frame.style.removeProperty('--sjg-buffer');
    root.classList.remove('sjg-idle','sjv-liquid');
    cards.classList.remove('sjg-enter');
    delete root.dataset.vitraReady;
  };
}

function start(){document.querySelectorAll('.sjg').forEach(root=>initVitraGlass(root));}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
else start();
})();
