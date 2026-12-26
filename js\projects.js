(()=>{
/* Running Projects. One three-card carousel and a local screenshot viewer. */
function initRunningProjects(work,viewer) {
  if(!work || !viewer || work.dataset.sjfActive) return;
  const get=(s,root=work)=>root.querySelector(s), all=(s,root=work)=>Array.from(root.querySelectorAll(s));
  const stage=get('#sjw-stores'), tiles=all('.sjw-site',stage);
  const sites=get('#project-sites'), dots=all('.sjf-dots button',sites);
  const image=get('img',viewer),viewTitle=get('h2',viewer),scroll=get('.sjw-scroll',viewer);
  const count=get('.sjw-toolbar>span',viewer),magnify=get('[data-zoom]',viewer);
  const aborter=new AbortController(),listen=(node,event,fn,capture=false)=>node?.addEventListener(event,fn,{capture,signal:aborter.signal});

  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let position=0,active=0,zoomFrame=0,timer=null,drag=null,noClick=0;
  let visible=!('IntersectionObserver' in window),hovered=false,keyboard=false;
  work.dataset.sjfActive='true';
  const wrap=i=>(i+tiles.length)%tiles.length;
  const pending=new Map();
  // Normalized response of a unit-mass spring with stiffness 280 and damping 28.
  const freq=Math.sqrt(280-14*14);
  const response=t=>1-Math.exp(-14*t)*(Math.cos(freq*t)+(14/freq)*Math.sin(freq*t));
  const spring='linear('+Array.from({length:41},(_,i)=>i===40?'1':response(i*.013).toFixed(5)).join(',')+')';
  const easing=CSS.supports('animation-timing-function',spring)?spring:'cubic-bezier(.16,.84,.22,1.04)';
  const side=(i,n)=>wrap(i-n+1)-1;
  function place(next,animate=true){
    if(sites.hidden) return;
    const styles=getComputedStyle(stage);
    const v=name=>parseFloat(styles.getPropertyValue('--'+name));
    const span=tiles[0].offsetWidth*v('spread-card');
    const target=d=>'translate3d('+(span*d)+'px,'+(d?v('fan-drop'):-v('fan-lift'))+'px,'+(d?-v('fan-depth'):0)+'px) rotateX('+(d?12:0)+'deg) rotateZ('+(d*v('fan-angle'))+'deg) scale('+(d ? .94 : 1.03)+')';
    const previous=position;position=wrap(next);
    tiles.forEach((tile,i)=>{
      const old=side(i,previous),d=side(i,position);
      const from=pending.has(tile)?getComputedStyle(tile).transform:tile.style.transform||target(old),to=target(d);
      pending.get(tile)?.cancel();pending.delete(tile);
      tile.dataset.side=String(d);tile.style.zIndex=String(d===0?3:old===0?2:1);
      tile.style.transform=to;
      const name=get('b',tile).textContent;
      tile.setAttribute('aria-label',(d?'Select ':'Open ')+name+' website preview');
      if(d)tile.removeAttribute('aria-haspopup');else tile.setAttribute('aria-haspopup','dialog');
      tile.tabIndex=d?-1:0;
      if(animate && !reduce.matches && from!==to && tile.animate) {
        const edge=old*d===-1;
        const keys=edge?[{transform:from},{transform:'translate3d(0,24px,-270px) scale(.84)',offset:.5},{transform:to}]:[{transform:from},{transform:to}];
        const a=tile.animate(keys,{duration:520,easing});
        pending.set(tile,a);a.onfinish=()=>pending.delete(tile);
      }
    });
    dots.forEach((dot,i)=>dot.setAttribute('aria-current',String(i===position)));
  }
  function schedule(){
    clearTimeout(timer);
    if(!visible||document.hidden||hovered||sites.hidden||keyboard||drag||reduce.matches||viewer.open)return;
    timer=setTimeout(()=>{place(position+1);schedule()},2000);
  }
  function move(index){
    place(index);schedule();
  }
  dots.forEach((dot,i)=>listen(dot,'click',()=>move(i)));
  all('[data-step]').forEach(b=>listen(b,'click',()=>move(position+Number(b.dataset.step))));
  listen(get('.sjf-deck'),'keydown',e=>{
    if(!['ArrowLeft','ArrowRight','End','Home'].includes(e.key))return;
    e.preventDefault();
    const cardFocus=e.target.closest('.sjw-tile');
    move(e.key==='Home'?0:e.key==='End'?2:position+(e.key==='ArrowRight'?1:-1));
    if(cardFocus)tiles[position].focus({preventScroll:true});
  });
  listen(work,'pointerdown',()=>{keyboard=false},true);
  listen(get('.sjf-deck'),'focusin',e=>{keyboard=e.target.matches(':focus-visible');schedule()});
  listen(get('.sjf-deck'),'focusout',()=>{keyboard=false;schedule()});
  for(const el of [...tiles,get('.sjf-controls',sites)]){
    listen(el,'pointerenter',e=>{if(e.pointerType==='mouse'){hovered=true;schedule()}});
    listen(el,'pointerleave',e=>{if(e.pointerType==='mouse'){hovered=false;schedule()}});
  }
  function release(e,aborted){
    if(!drag||drag.id!==e.pointerId)return;
    const d=drag;drag=null;
    const travel=e.clientX-d.startX, elapsed=Math.max(16,e.timeStamp-d.t);
    const travelY=e.clientY-d.startY;
    const horizontal=Math.abs(travel)>Math.abs(travelY);
    if(d.motion || Math.abs(travel)>9 || Math.abs(travelY)>9)noClick=performance.now()+360;
    const change=!aborted&&horizontal&&Math.abs(travel)>9&&(Math.abs(travel)>Math.min(160,d.width*.22)||Math.abs(travel)/elapsed>.65);
    move(position+(change?(travel<0?1:-1):0));
  }
  for(const tile of tiles){
    listen(tile,'click',e=>{
      if(e.detail && performance.now()<noClick)return;
      const index=tiles.indexOf(tile);
      if(index!==position)move(index);
      else chooseSite(index);
    });
    listen(tile,'pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||drag)return;
      noClick=0;
      if(tile.dataset.side!=='0')return;
      pending.get(tile)?.cancel();
      drag={id:e.pointerId,startX:e.clientX,startY:e.clientY,t:e.timeStamp,width:tile.offsetWidth,motion:false,base:tile.style.transform};
      tile.setPointerCapture(e.pointerId);schedule();
    });
    listen(tile,'pointermove',e=>{
      if(!drag||e.pointerId!==drag.id)return;
      const x=e.clientX-drag.startX;
      if(Math.abs(x)<6||Math.abs(x)<Math.abs(e.clientY-drag.startY))return;
      drag.motion=true;
      if(!reduce.matches)tile.style.transform='translateX('+Math.max(-90,Math.min(90,x*.27))+'px) '+drag.base;
    });
    listen(tile,'pointerup',e=>release(e,false));
    listen(tile,'pointercancel',e=>release(e,true));
    listen(tile,'lostpointercapture',e=>release(e,true));
    listen(tile,'dragstart',e=>e.preventDefault());
  }
  const watch='IntersectionObserver' in window?new IntersectionObserver(entries=>{
    visible=entries[entries.length-1].isIntersecting;
    // Hiding the deck can skip pointerleave in some browsers.
    if(!visible){ hovered=false; keyboard=false; drag=null; }
    else {
      keyboard=get('.sjf-deck').contains(document.activeElement) && document.activeElement.matches(':focus-visible');
    }
    work.classList.toggle('sjw-away',!visible);schedule();
  },{threshold:.04}):null;
  watch?.observe(get('.sjf-deck'));
  const size=()=>place(position,false);
  const resize='ResizeObserver' in window?new ResizeObserver(size):null;
  resize?.observe(stage);
  listen(window,'resize',size);
  listen(work,'gallerychange',()=>{
    if(sites.hidden){hovered=false; keyboard=false; drag=null}
    else size();
    schedule();
  });
  listen(document,'visibilitychange',schedule);
  listen(window,'pageshow',()=>{size();schedule()});
  listen(reduce,'change',()=>{size();schedule()});
  listen(viewer,'toggle',schedule);
  listen(viewer,'close',()=>{
    if(active!==position)place(active,false);
    tiles[position].focus({preventScroll:true});
    hovered=matchMedia('(hover:hover)').matches && !!sites.querySelector('.sjw-tile:hover,.sjf-controls:hover');
    zoom(false);schedule();
  });
  function zoom(on,center){
    viewer.classList.toggle('sjw-zoom',on);
    magnify.setAttribute('aria-pressed',String(on));
    magnify.setAttribute('aria-label',on?'Zoom out':'Zoom in');
    cancelAnimationFrame(zoomFrame);
    zoomFrame=requestAnimationFrame(()=>{
      scroll.scrollLeft=on?(center?.x??.5)*scroll.scrollWidth-scroll.clientWidth/2:0;
      scroll.scrollTop=on?(center?.y??.5)*scroll.scrollHeight-scroll.clientHeight/2:0;
    });
  }
  function chooseSite(index) {
    active=(index+tiles.length)%tiles.length;
    const tile=tiles[active], thumb=get('img',tile);
    viewTitle.textContent=get('b',tile).textContent;
    count.textContent=(active+1)+' / '+tiles.length;
    image.src=thumb.src;image.alt=thumb.alt;
    if(!viewer.open){clearTimeout(timer);viewer.showModal();}
    zoom(false);
    if(!reduce.matches)image.animate?.([{opacity:.44},{opacity:1}],{duration:260});
  }
  listen(get('[data-prev]',viewer),'click',()=>chooseSite(active-1));
  listen(get('[data-next]',viewer),'click',()=>chooseSite(active+1));
  listen(get('[data-exit]',viewer),'click',()=>viewer.close());
  listen(viewer,'click',e=>{if(e.target===viewer)viewer.close()});
  listen(magnify,'click',()=>zoom(!viewer.classList.contains('sjw-zoom')));
  listen(image,'click',e=>{
    const b=image.getBoundingClientRect();
    zoom(!viewer.classList.contains('sjw-zoom'),{x:(e.clientX-b.left)/b.width,y:(e.clientY-b.top)/b.height});
  });
  listen(viewer,'keydown',e=>{
    if(viewer.classList.contains('sjw-zoom')||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();chooseSite(active+(e.key==='ArrowLeft'?-1:1));
  });
  size();schedule();
  return ()=>{
    aborter.abort();clearTimeout(timer);cancelAnimationFrame(zoomFrame);watch?.disconnect();resize?.disconnect();
    pending.forEach(a=>a.cancel());pending.clear();
    if(viewer.open)viewer.close();
    delete work.dataset.sjfActive;
  };
}
initRunningProjects(document.querySelector('#work.sjw'),document.querySelector('#sjw-viewer'));

})();
