/* Shopify reports. All visible numbers and sources live in the HTML.
   Reports stay selected until the visitor chooses another one. */
(() => {
  'use strict';
  const work = document.getElementById('work');
  const viewer = document.getElementById('report-viewer');
  if (!work || !viewer) return;
  const gallery = work.querySelector('#shopify-reports');
  const sites = work.querySelector('#project-sites');
  const intro = work.querySelector('#sjw-intro');
  const reportsIntro = intro.textContent;
  const sitesIntro = 'I manage paid campaigns for LiftAXO, VoltaBeam and Present Panic.';
  const modes = [...work.querySelectorAll('.srp-mode button')];
  const dots = [...gallery.querySelectorAll('[data-report-dot]')];
  const status = gallery.querySelector('[data-report-status]');
  const items = [...gallery.querySelectorAll('.srp-item')];
  const stage = gallery.querySelector('.srp-stage');
  const screen = viewer.querySelector('img');
  const pane = viewer.querySelector('.srp-scroll');
  const zoom = viewer.querySelector('.srp-zoom');
  const link = viewer.querySelector('a[download]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const brief = 'cubic-bezier(.2,.76,.22,1)';
  const wrap = n => (n + items.length) % items.length;
  let index = 0, press, ignoreTap = 0, zoomRAF = 0;
  const appear = (node,dx = 0,dy = 8,delay = 0) => {
    if (motion.matches || !node.animate) return;
    node.animate([
      {opacity:0.25, transform:'translate3d('+dx+'px,'+dy+'px,0) scale(.986)'},
      {opacity:1, transform:'none'}
    ], {duration:405, easing:brief, delay, fill:'backwards'});
  };
  const setMode = mode => {
    const reports = modes[mode].getAttribute('aria-controls') === gallery.id;
    work.dataset.gallery = reports ? 'reports' : 'sites';
    modes.forEach((b,i) => b.setAttribute('aria-pressed',String(i === mode)));
    gallery.hidden = !reports;
    sites.hidden = reports;
    intro.textContent = reports ? reportsIntro : sitesIntro;
    work.dispatchEvent(new Event('gallerychange'));
    appear(reports ? gallery : sites,0,12);
  };
  modes.forEach((button,mode) => button.addEventListener('click',() => {
    if (button.getAttribute('aria-pressed') !== 'true') setMode(mode);
  }));
  work.dataset.gallery = gallery.hidden ? 'sites' : 'reports';

  // Two neighbours remain visible. The other cards move behind the stack.
  function select(n, focus = false) {
    index = wrap(n);
    items.forEach((item, i) => {
      const side = wrap(i-index+2) - 2;
      const button = item.querySelector('.srp-open');
      item.dataset.side = String(side);
      if (Math.abs(side) > 1) item.setAttribute('aria-hidden','true');
      else item.removeAttribute('aria-hidden');
      dots[i].setAttribute('aria-current',String(!side));
      button.tabIndex = side ? -1 : 0;
    });
    const item = items[index];
    status.textContent = [item.getAttribute('aria-label'), item.querySelector('h3').textContent,
      item.querySelector('.srp-mini p').textContent, ...[...item.querySelectorAll('dl>div')]
        .map(group => group.querySelector('dt').textContent + ' ' + group.querySelector('dd').textContent)].join(', ');
    if (focus) item.querySelector('.srp-open').focus({preventScroll:true});
  }
  select(0);
  gallery.querySelector('[data-report-prev]').addEventListener('click',()=>select(index-1));
  gallery.querySelector('[data-report-next]').addEventListener('click',()=>select(index+1));
  dots.forEach((dot,i)=>dot.addEventListener('click',()=>select(i)));
  gallery.addEventListener('keydown',e => {
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    const targets = {ArrowRight:index+1, ArrowLeft:index-1, Home:0, End:items.length-1};
    if (!Object.prototype.hasOwnProperty.call(targets,e.key)) return;
    e.preventDefault();
    select(targets[e.key], !!e.target.closest('.srp-item'));
    if (e.target.closest('[data-report-dot]')) dots[index].focus({preventScroll:true});
  });

  function setZoom(on, x = .5, y = .5) {
    viewer.classList.toggle('is-zoom',on);
    zoom.setAttribute('aria-pressed',String(on));
    zoom.setAttribute('aria-label',on ? 'Zoom out' : 'Zoom in');
    cancelAnimationFrame(zoomRAF);
    zoomRAF = requestAnimationFrame(() => {
      pane.scrollLeft = on ? x * pane.scrollWidth - pane.clientWidth / 2 : 0;
      pane.scrollTop = on ? y * pane.scrollHeight - pane.clientHeight / 2 : 0;
    });
  }
  function show(n) {
    select(n);
    const item = items[index], source = item.querySelector('img');
    viewer.querySelector('h2').textContent = item.querySelector('h3').textContent;
    viewer.querySelector('.srp-topline p').textContent = item.dataset.source+' · '+item.querySelector('.srp-mini p').textContent;
    screen.style.setProperty('--native',source.getAttribute('width')+'px');
    screen.alt = source.alt;
    screen.src = source.src;
    link.href = source.src;
    link.download = item.dataset.file;
    // Browsers can ignore download on a local file. Leave the portfolio open.
    if (link.protocol === 'file:') {
      link.target = '_blank';
      link.rel = 'noopener';
      link.title = 'Open original PNG in a new tab';
      link.setAttribute('aria-label',link.title);
      link.querySelector('path').setAttribute('d','M14 3h7v7M12 12l9-9M10 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5');
    }
    const values = [...item.querySelectorAll('dl > div')].map(g => g.querySelector('dd').textContent+' '+g.querySelector('dt').textContent.toLowerCase());
    const caption = viewer.querySelector('.srp-bottom p');
    const number = document.createElement('small');
    number.textContent = 'Report '+(index+1)+' of '+items.length;
    caption.replaceChildren(document.createTextNode(values.join(' · ')),number);
    setZoom(false);
    if (!viewer.open) viewer.showModal();
    else appear(screen,0,6);
  }
  stage.addEventListener('click',e => {
    const card = e.target.closest('.srp-item');
    if (!card || (e.detail && performance.now() < ignoreTap)) return;
    const target = Number(card.dataset.report);
    if (target === index) show(index);
    else select(target);
  });
  stage.addEventListener('pointerdown',e => {
    const card=e.target.closest('.srp-item');
    if (!card || !e.isPrimary || e.button!==0) return;
    press = {x:e.clientX,y:e.clientY,id:e.pointerId,card};
    ignoreTap=0;
    card.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove',e => {
    if (!press || press.id!==e.pointerId || motion.matches || press.card!==items[index]) return;
    const x=e.clientX-press.x;
    if (Math.abs(x)<6 || Math.abs(x)<Math.abs(e.clientY-press.y)) return;
    press.card.classList.add('srp-drag');
    press.card.style.transform = 'translate3d('+Math.max(-88,Math.min(88,x*.42))+'px,calc(-1 * var(--rise)),0)';
  });
  function release(e) {
    if (!press || e.pointerId!==press.id) return;
    const {x,y,card}=press;
    const dx=e.clientX-x,dy=e.clientY-y;
    press=null;
    card.classList.remove('srp-drag');
    card.style.removeProperty('transform');
    if (Math.abs(dx)>9 || Math.abs(dy)>9) ignoreTap = performance.now()+360;
    if (e.type==='pointerup' && Math.abs(dx)>32 && Math.abs(dx)>Math.abs(dy)*1.35) {
      select(index+(dx<0?1:-1));
    }
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) stage.addEventListener(type,release);
  viewer.querySelector('.srp-close').addEventListener('click',() => viewer.close());
  viewer.querySelector('.srp-prev').addEventListener('click',() => show(index-1));
  viewer.querySelector('.srp-next').addEventListener('click',() => show(index+1));
  viewer.addEventListener('click',e => { if(e.target===viewer) viewer.close() });
  viewer.addEventListener('keydown',e => {
    if (viewer.classList.contains('is-zoom') || !['ArrowRight','ArrowLeft'].includes(e.key)) return;
    e.preventDefault(); show(index+(e.key === 'ArrowRight' ? 1 : -1));
  });
  viewer.addEventListener('close',() => {
    setZoom(false);
    const target = items[index].querySelector('.srp-open');
    target.focus({preventScroll:true});
  });
  zoom.addEventListener('click',() => {
    setZoom(!viewer.classList.contains('is-zoom'),.5,.02);
    if(viewer.classList.contains('is-zoom')) pane.focus({preventScroll:true});
  });
  screen.addEventListener('click',e => {
    const bounds = screen.getBoundingClientRect();
    setZoom(!viewer.classList.contains('is-zoom'),(e.clientX-bounds.left)/bounds.width,(e.clientY-bounds.top)/bounds.height);
  });
  if ('IntersectionObserver' in window) {
    let first = true;
    const observer = new IntersectionObserver(([entry]) => {
      work.toggleAttribute('data-away',!entry.isIntersecting);
      if (first && entry.isIntersecting && !gallery.hidden) {
        first = false;
        appear(stage,0,12);
        if (motion.matches) return;
        for (const card of items) {
          if (Math.abs(Number(card.dataset.side)) !== 1) continue;
          const entry = card.animate?.([{transform:'translate3d(0,3%,-240px) scale(.86)'},{}],
            {duration:715,easing:brief,delay:75,fill:'backwards'});
          stage.addEventListener('pointerdown',()=>entry?.cancel(),{once:true});
        }
      }
    },{threshold:.08});
    observer.observe(gallery);
  }
})();
