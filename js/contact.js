/* Self-contained contact interactions. No requests, storage or analytics. */
window.mountSJContact = function (root) {
  'use strict';
  if (!root || root.dataset.sjcMounted) return () => {};

  const $ = s => root.querySelector(s);
  const form = $('.sjc-form'), post = $('.sjc-post'), mail = $('.sjc-email');
  const copy = $('.sjc-copy'), feedback = $('.sjc-feedback'), copied = $('.sjc-copied');
  const art = $('.sjc-art'), depth = $('.sjc-depth'), card = $('.sjc-card');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = matchMedia('(pointer: coarse)');
  if(!form || !mail || !copy || !feedback || !copied || !post || !card || !art || !depth) return () => {};
  const fields = Array.from(form.querySelectorAll('input:not([type="hidden"]),textarea'));
  if(fields.length !== 3) return () => {};
  root.dataset.sjcMounted='yes';
  const styled = !root.classList.contains('sjc-basic');
  const strokes = root.querySelectorAll('.sjc-ink path');
  const controller = new AbortController();
  const on = (el, event, fn) => el.addEventListener(event,fn,{signal:controller.signal});
  const clamp = (v,lo,hi) => Math.min(hi,Math.max(lo,v));
  let copyTimer, foldTimer, frame, active = false, inView = false, started = false;
  let t = 0, last = 0, px = 0, py = 0, x = 0, y = 0, pulse = -4;
  const animations = [];
  const canvas = $('.sjc-river canvas'), river = canvas.parentElement;
  let ctx = null;
  if(styled && typeof Path2D === 'function') {
    try { ctx = canvas.getContext('2d'); } catch { /* Use the SVG waves. */ }
  }
  let w=1,h=1,dpr=1,origin=.23, narrow=false;

  // Two independently travelling caustics. No full-screen blur or per-pixel effects.
  function paint() {
    if(!ctx || w<2 || h<2) return;
    const k=Math.min(1.45, Math.max(.7, w/1550));
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,w,h);
    ctx.globalCompositeOperation='lighter';
    const travel=clamp((t-pulse)/1.02,0,1);
    const signal=Math.sin(travel*Math.PI);
    const tx=origin+(.86-origin)*travel;
    const speed= t*.85;
    function lineY(u, j){
      const phase=1.7*speed + j*1.8;
      const amp=narrow ? .12 : .19;
      const lead=(j ? .582 : .402)-amp*(j ? .54 : .92)*Math.cos((u-(j?.075:0))*9.58);
      const ripple=.071*Math.sin(11*u-speed+j)+.042*Math.sin(17*u+phase);
      const bend=.062*Math.cos(4.4*u+.52*speed)+ .014*Math.sin(22*u-.7*speed);
      const touch=(.115*y+.04*Math.sin(phase))*Math.exp(-45*(u-(x+1)*.5)**2);
      const wake=.065*signal*Math.exp(-160*(u-tx)**2)*Math.cos(43*(u-tx));
      return h*clamp(lead+ripple+bend+touch-wake,.07,.93);
    }
    const n=Math.min(300,Math.ceil(w/5));
    const paths=[];
    for(let j=0;j<2;j++){
      const path=new Path2D();
      for(let i=-1;i<=n+1;i++){
        const u=i/n;
        if(i===-1)path.moveTo(u*w,lineY(u,j));
        else path.lineTo(u*w,lineY(u,j));
      }
      paths.push(path);
    }
    const ribbon=new Path2D(paths[0]);
    for(let i=n+1;i>=-1;i--)ribbon.lineTo(i/n*w,lineY(i/n,1));
    ribbon.closePath();
    const wash=ctx.createLinearGradient(0,.15*h,0,h*.85);
    wash.addColorStop(0,'rgba(48,230,255,.19)');
    wash.addColorStop(.46,'rgba(0,171,255,.025)');
    wash.addColorStop(.88,'rgba(11,159,255,.18)');
    ctx.fillStyle=wash;ctx.fill(ribbon,'evenodd');
    for(let j=0;j<2;j++){
      const path=paths[j];
      for (const [thickness,alpha] of [[44,.032],[28,.055],[17,.092],[10,.15],[5.5,.19],[2.7,.45],[1.22,.95]]) {
        ctx.lineWidth=thickness*k;
        ctx.strokeStyle=thickness>3?'rgba(0,186,255,'+alpha+')':'rgba(147,255,255,'+alpha+')';
        ctx.stroke(path);
      }
      const u=((t*(.084+.011*j)+j*.46)%1.2)-.1;
      for(const [z,r,f] of [[u,62,.77],[tx,28+35*signal,signal*.93]]){
        if(f<.002)continue;
        const cx=z*w,cy=lineY(z,j),radius=r*k;
        const flare=ctx.createRadialGradient(cx,cy,0,cx,cy,radius);
        flare.addColorStop(0,'rgba(97,242,255,'+f+')');
        flare.addColorStop(.33,'rgba(0,200,255,'+f*.35+')');
        flare.addColorStop(1,'rgba(0,129,255,0)');
        ctx.fillStyle=flare;ctx.fillRect(cx-radius,cy-radius,radius*2,radius*2);
      }
    }
    ctx.globalCompositeOperation='source-over';
  }
  function measure(){
    if(!styled)return;
    const b=art.getBoundingClientRect(),p=$('.sjc-stage').getBoundingClientRect();
    narrow=innerWidth<=850;
    if(narrow)root.style.setProperty('--river-y',(b.top-p.top+b.height*.11)+'px');
    const rect=river.getBoundingClientRect();
    w=rect.width;h=rect.height;
    origin=(b.left+b.width*.5-rect.left)/w;
    dpr=Math.min(devicePixelRatio||1,narrow?1.6:1.35);
    if(!ctx || w<2 || h<2) return;
    const cw=Math.round(w*dpr),ch=Math.round(h*dpr);
    if(canvas.width!==cw || canvas.height!==ch){canvas.width=cw;canvas.height=ch}
    paint();
    if(ctx)river.classList.add('has-canvas');
  }
  function step(now){
    if(!active) return;
    frame=requestAnimationFrame(step);
    if(last && now-last<(narrow?31:15))return;
    const dt=last?Math.min(.075,(now-last)/1000):0;
    last=now;t+=dt;
    if((Math.abs(px-x)+Math.abs(py-y))>.0006){
      const k=1-Math.exp(-7*dt);
      x+=(px-x)*k;y+=(py-y)*k;
      depth.style.setProperty('--rx',(-y*5.2).toFixed(2)+'deg');
      depth.style.setProperty('--ry',(x*8.6).toFixed(2)+'deg');
      card.style.setProperty('--cx',(50+48*x).toFixed(1)+'%');
      card.style.setProperty('--cy',(48+48*y).toFixed(1)+'%');
    }
    paint();
  }
  function enter(){
    started=true;root.classList.add('sjc-ready');
    if(reduced.matches || !root.animate || root.contains(document.activeElement)) return;
    function motion(el,seq,duration,delay){
      const a=el.animate(seq,{duration,delay,easing:'cubic-bezier(.17,.83,.23,1)',fill:'backwards'});
      animations.push(a);
    }
    root.querySelectorAll('.sjc-line>span,.sjc-invite,.sjc-links').forEach((el,i)=>{
      motion(el,[{opacity:0,transform:'translateY(20px)'},{opacity:1,transform:'none'}],690,75*i);
    });
    motion(card,[{opacity:0,transform:'translateY(27px) scale(.973)'},{opacity:1,transform:'none'}],880,135);
    form.querySelectorAll('label,button').forEach((el,i)=>{
      motion(el,[{opacity:0,transform:'translateY(13px)'},{opacity:1,transform:'none'}],560,255+i*65);
    });
    motion(art,[{opacity:0,transform:'translateY(17%) scale(.85) rotate(-7deg)'},{opacity:1,transform:'none'}],970,60);
    motion($('.sjc-inside'),[{opacity:1},{opacity:1,offset:.82},{opacity:0}],800,395);
    motion($('.sjc-paper'),[{transform:'translateY(45%)'},{transform:'translateY(-5%)',offset:.68},{transform:'translateY(0)'}],820,395);
    motion(river,[{opacity:0,clipPath:'inset(0 100% 0 0)'},{opacity:1,clipPath:'inset(0 0 0 0)'}],1350,120);
    pulse=.28;
  }
  function sync(){
    const enabled=inView&&!document.hidden&&!reduced.matches;
    if(styled&&inView&&!started)enter();
    root.classList.toggle('sjc-idle',!enabled);
    if(reduced.matches)animations.forEach(a=>a.cancel());
    if(!styled || enabled===active)return;
    active=enabled;cancelAnimationFrame(frame);last=0;
    if(active){frame=requestAnimationFrame(step)}
    else if(!inView)animations.forEach(a=>a.cancel());
  }
  const observer = window.IntersectionObserver?new IntersectionObserver(entries=>{
    inView=entries[entries.length-1].isIntersecting;
    sync();
  },{threshold:0}):null;
  if(observer)observer.observe(root);else inView=true;
  const ro=window.ResizeObserver?new ResizeObserver(measure):null;
  ro?.observe(root);ro?.observe($('.sjc-left'));
  measure();sync();
  on(window,'resize',measure);on(document,'visibilitychange',sync);
  on(reduced,'change',sync);
  on(window,'pageshow',()=>{measure();sync()});
  on(root,'pointermove',e=>{
    if(!active||coarse.matches||e.pointerType==='touch')return;
    const b=root.getBoundingClientRect();
    px=clamp((e.clientX-b.left)*2/b.width-1,-1,1);
    py=clamp((e.clientY-b.top)*2/b.height-1,-1,1);
  });
  on(root,'pointerleave',()=>{px=0;py=0});
  on(post,'pointerenter',e=>{if(e.pointerType!=='touch'){root.classList.add('sjc-hover');pulse=t}});
  on(post,'pointerleave',()=>root.classList.remove('sjc-hover'));
  on(form,'focusin',e=>{
    if(!fields.includes(e.target))return;
    animations.forEach(a=>a.cancel());
    root.classList.add('sjc-writing');root.classList.remove('sjc-folding');
    pulse=t;
  });
  on(form,'focusout',()=>root.classList.remove('sjc-writing'));
  function ink(){
    fields.forEach((field,i)=>{
      const hasText=field.value.trim().length>0;
      strokes[i].classList.toggle('is-marked',hasText);
      field.setCustomValidity(field.value && !hasText?'Please enter more than spaces.':'');
    });
  }
  on(form,'input',()=>{ink();feedback.textContent='';root.classList.remove('sjc-folding')});
  on(window,'pageshow',ink);ink();
  on(copy,'click',async()=>{
    let done=false;
    try{await navigator.clipboard.writeText(mail.textContent.trim());done=true}
    catch{
      const selection=window.getSelection(), range=document.createRange();
      if(selection){
        range.selectNodeContents(mail.querySelector('span'));selection.removeAllRanges();
        selection.addRange(range);
        try{done=document.execCommand('copy')}catch{}
        if(done)selection.removeAllRanges();
      }
    }
    if(controller.signal.aborted)return;
    copy.classList.toggle('is-copied',done);
    copied.textContent=done?'Email copied':'Email selected. Use Copy to save it.';
    clearTimeout(copyTimer);copyTimer=setTimeout(()=>{copy.classList.remove('is-copied');copied.textContent=''},2100);
    pulse=t;
  });
  const submitBtn = form.querySelector('.sjc-draft');
  on(form,'submit',async e=>{
    e.preventDefault();ink();
    if(!form.reportValidity())return;
    const [name,email,message]=fields.map(el=>el.value.trim());
    if(submitBtn)submitBtn.disabled=true;
    feedback.textContent='Sending your message...';
    try{
      const res=await fetch('https://api.web3forms.com/submit',{
        method:'POST',
        headers:{'Content-Type':'application/json','Accept':'application/json'},
        body:JSON.stringify({
          access_key:'af4a4e73-4de8-4c3c-afda-c17852c2e970',
          name,email,message,
          subject:'Portfolio enquiry from '+name,
          from_name:'Shahzaib Jahan Portfolio',
          replyto:email
        }),
        signal:controller.signal
      });
      const data=await res.json().catch(()=>({}));
      if(!res.ok || !data.success)throw new Error(data.message||'Failed to send');
      root.classList.add('sjc-folding');pulse=t;
      clearTimeout(foldTimer);
      foldTimer=setTimeout(()=>root.classList.remove('sjc-folding'),1950);
      form.reset();ink();
      feedback.textContent='Message sent! Thank you, I will reply soon.';
    }catch(err){
      if(err && err.name==='AbortError')return;
      feedback.textContent=(err&&err.message&&err.message!=='Failed to fetch')?err.message:'Could not send message. Please email ShahzaibJahan41@gmail.com directly.';
    }finally{
      if(submitBtn)submitBtn.disabled=false;
    }
  });
  return ()=>{
    controller.abort();observer?.disconnect();ro?.disconnect();
    clearTimeout(copyTimer);clearTimeout(foldTimer);cancelAnimationFrame(frame);
    animations.forEach(a=>a.cancel());delete root.dataset.sjcMounted;
    root.classList.remove('sjc-idle','sjc-ready','sjc-writing','sjc-hover','sjc-folding');
  };
};

window.mountSJContact(document.querySelector('#contact.sjc'));
