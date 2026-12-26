(function(){
  'use strict';
  const root=document.querySelector('#expertise.sje');
  if(!root)return;
  root.__sjeCleanup?.();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let visible=false, hasStarted=false,observer;
  const controller=new AbortController(), options={signal:controller.signal};
  const on=(el,event,fn)=>el.addEventListener(event,fn,options);
  function sync(){
    const running=!reduced.matches && visible && !document.hidden;
    if(running && !hasStarted){
      hasStarted=true;root.classList.add('sje-started');
    }
    root.classList.toggle('sje-running',running);
  }
  on(document,'visibilitychange',sync);
  on(reduced,'change',sync);
  // No perpetual JavaScript frame loop. Replays restart just the focused artwork.
  root.querySelectorAll('.sje-platform,.sje-skill,.sje-paid').forEach(el=>{
    let last=0;
    const replay=()=>{
      if(!root.classList.contains('sje-running') || performance.now()-last<320)return;
      last=performance.now();
      el.classList.remove('sje-replay');
      void el.offsetWidth;
      el.classList.add('sje-replay');
      const anims=el.getAnimations?.({subtree:true})||[];
      let index=0;
      for(const a of anims){
        if(!/^sje-(flare|check|clap|chart|swing|rise)$/.test(a.animationName||''))continue;
        const timing=a.effect.getTiming();
        a.currentTime=timing.delay - .09*1000*index++;
        if(a.playState==='finished')a.play();
      }
    };
    on(el,'pointerenter',e=>{if(e.pointerType==='mouse')replay()});
    on(el,'click',replay);
  });
  root.querySelectorAll('.sje-panel').forEach(el=>{
    let request=0;
    on(el,'pointermove',event=>{
      if(request||event.pointerType!=='mouse'||reduced.matches)return;
      request=requestAnimationFrame(()=>{
        const b=el.getBoundingClientRect();
        el.style.setProperty('--mx',100*(event.clientX-b.left)/b.width+'%');
        el.style.setProperty('--my',100*(event.clientY-b.top)/b.height+'%');
        request=0;
      });
    });
  });
  if('IntersectionObserver' in window){
    observer=new IntersectionObserver(entries=>{visible=entries[entries.length-1].isIntersecting;sync()},{rootMargin:'0px 0px -4% 0px'});
    observer.observe(root);
  }else visible=true;
  sync();
  root.__sjeCleanup=()=>{
    observer?.disconnect();controller.abort();
    root.classList.remove('sje-started','sje-running');
    root.querySelectorAll('.sje-replay').forEach(el=>el.classList.remove('sje-replay'));
    delete root.__sjeCleanup;
  };
})();
