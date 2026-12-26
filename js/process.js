(function(){
'use strict';
/* Animation coordinates are in the original 1672 by 941 design space. */
function makeHowArt(plate,Path) {
 const C=[202,522,836,1153,1473];
 const clamp=n=>Math.max(0,Math.min(n,1)),smooth=n=>{n=clamp(n);return n*n*(3-2*n)};
 const S=(a,b,t)=>smooth((t-a)/(b-a));
 const gate=(t,a,b,c,d)=>S(a,b,t)*(1-S(c,d,t));
 const loop=10.8,stagger=1.88,start=1.26;
 function state(time,i,custom){
   const cycle=time%loop;
   const u=custom==null?cycle-start-stagger*i:custom;
   const visible=S(.12+i*.155,.86+i*.155,time);
   const focus=gate(u,-.18,.31,1.35,1.91);
   const run=clamp((u+.16)/1.92);
   return {u,visible,focus,run,cycle};
 }
 const paths={
  package:"M159 485 L207 461 L264 465 L327 484 Q330 485 330 491 L329 568 Q329 573 323 574 L230 593 Q226 594 220 591 L162 571 Q159 570 159 565 Z",
  lens:"M151 452 C128 416 136 370 168 344 C206 313 260 325 288 357 C318 394 307 445 273 470 C241 495 199 491 171 472 L162 481 Q168 485 158 495 L106 548 Q97 558 82 545 Q69 532 80 520 L132 467 Q138 460 142 462 Z",
  lid:"M418 412 Q418 391 432 387 L599 342 Q620 337 625 354 L626 361 Q626 368 619 371 L462 412 L440 426 Z",
  board:"M420 412 Q424 391 440 396 Q448 398 457 409 H621 Q633 409 633 423 V548 Q633 574 607 575 H445 Q420 575 420 550 Z",
  play:"M498 475 Q498 466 507 469 L558 497 Q567 502 558 509 L507 537 Q498 542 498 531 Z",
  rocket:"M795 417 Q818 376 875 351 Q895 340 938 337 Q953 336 950 350 Q948 377 938 408 Q930 435 907 462 Q887 485 868 498 C876 536 834 573 806 578 Q793 582 803 570 Q813 554 815 531 L809 525 L801 534 Q796 537 793 531 L756 498 Q752 494 758 486 L763 481 L752 476 Q735 478 713 495 Q703 500 709 484 Q732 416 790 416 Z",
  flame:"M756 498 Q733 508 719 575 C746 565 781 552 795 530 Z",
  barsArrow:"M1002 492 C1070 481 1165 409 1198 369 L1181 364 Q1172 360 1182 355 L1230 334 Q1238 329 1238 343 L1240 383 Q1240 394 1218 376 C1176 428 1050 497 1002 492 Z",
  green:"M1493 443 Q1525 421 1542 363 L1525 360 Q1518 359 1526 353 L1566 322 Q1572 318 1574 325 L1589 368 Q1592 379 1571 368 Q1552 417 1525 449Z",
  pile:"M1378 397 C1378 383 1492 382 1493 396 V447 C1523 452 1518 537 1489 578 L1378 569 Z",
  smallPile:"M1341 497 C1342 484 1457 483 1463 497 L1464 571 Q1458 583 1403 581 Q1341 581 1341 571 Z",
  face:"M1456 557 C1434 527 1436 472 1465 450 C1487 432 1519 437 1545 461 C1574 487 1592 532 1573 564 C1554 596 1491 599 1456 557 Z"
 };
 // Smooth vector silhouettes keep mechanical elements independent of the background.
 paths.lens="M151 451 C127 415 136 370 168 344 C206 313 260 326 288 357 C317 394 307 445 273 470 C241 495 199 491 171 472 L162 481 Q168 485 158 495 L106 548 Q97 558 82 545 Q69 532 80 520 L132 467 Q138 460 142 462 Z";
 for(const k in paths)paths[k]=new Path(paths[k]);
 const regions=[[64,312,286,286],[402,322,241,263],[683,325,280,260],[993,320,288,265],[1330,306,277,305]];
 const barSpecs=[[1050,492,70],[1120,454,71],[1191,405,70]];
 function art(c,i,s,time) {
   const {u,focus:f}=s, cx=C[i], box=regions[i], w=time*2*Math.PI/loop, pi=Math.PI;
   const draw=()=>c.drawImage(plate,...box,...box);
   const part=(name,shine=0,lightX=0)=>{
     c.save();c.clip(paths[name]);draw();
     if(shine>.002)flare(lightX,shine);
     c.restore();
   };
   function flare(x,alpha,width=44) {
     c.save();c.translate(x,460);c.rotate(.32);
     const g=c.createLinearGradient(-width,0,width,0);
     g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.43,'rgba(255,255,255,.25)');g.addColorStop(.53,'rgba(255,255,255,.75)');g.addColorStop(.62,'rgba(255,255,255,.39)');g.addColorStop(1,'rgba(255,255,255,0)');
     c.globalAlpha*=alpha;c.fillStyle=g;c.fillRect(-width,-240,width*2,480);c.restore();
   }
   function haze(x,y,rx,ry,color){
     c.save();c.translate(x,y);c.scale(rx,ry);
     const g=c.createRadialGradient(0,0,0,0,0,1);
     g.addColorStop(0,color);g.addColorStop(1,'rgba(76,130,228,0)');
     c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
   }
   function glint(x,y,size,v){
     if(v<=.002)return;
     c.save();c.translate(x,y);c.rotate(-.2);c.scale(size*v,size*v);
     haze(0,0,1.3,1.3,'rgba(255,255,255,.99)');c.fillStyle='white';c.beginPath();c.moveTo(0,-1.2);
     c.quadraticCurveTo(.08,-.08,.91,0);c.quadraticCurveTo(.08,.08,0,1.2);
     c.quadraticCurveTo(-.08,.08,-.91,0);c.quadraticCurveTo(-.08,-.08,0,-1.2);c.fill();c.restore()
   }
   function pivot(x,y,r){c.translate(x,y);c.rotate(r);c.translate(-x,-y)}
   const breathe=Math.sin(w*3-i*1.16);
   const thrust=gate(u,0,.73,.82,1.79);
   const shadowX=cx+(i===2?thrust*14:0);
   haze(shadowX,586,155,23,'rgba(25,59,122,'+(.20-.05*f)+')');
   haze(shadowX,580,121,10,'rgba(8,29,69,'+(.27-.09*f)+')');
   haze(shadowX,587,91,19,i===4?'rgba(236,158,41,.20)':'rgba(24,173,255,.22)');
   c.save();
   if(i===0){
     // Rebuild the little piece of the carton top which the lens normally hides.
     c.save();c.clip(paths.package);draw();
     const top=c.createLinearGradient(150,460,300,511);top.addColorStop(0,'#c5813d');top.addColorStop(.5,'#efb873');top.addColorStop(1,'#f6c981');c.fillStyle=top;
     c.beginPath();c.moveTo(158,483);c.lineTo(204,459);c.lineTo(270,465);c.lineTo(331,485);c.lineTo(226,504);c.closePath();c.fill();
     c.fillStyle='#fff0c8';c.beginPath();c.moveTo(207,467);c.lineTo(236,464);c.lineTo(296,492);c.lineTo(265,497);c.fill();
     c.restore();
     const scan=S(.02,.80,u)-S(.8,1.68,u);
     const dx=19*f*Math.sin(2*pi*clamp(u/1.7)) + .8*breathe;
     const dy=-6-16*scan+2*breathe;
     haze(209+dx,474,65,11,'rgba(72,35,8,.27)');
     c.save();c.translate(dx,dy);pivot(221,404,-.065*f*Math.sin(2*pi*clamp(u/1.7)));
     part('lens',.72*gate(u,0,.13,1.13,1.33),108+242*S(.01,1.14,u));
     glint(167,349,15,gate(u,.55,.79,.8,1.12));c.restore();
   } else if(i===1){
     const hit=S(.29,.46,u)-S(.53,1,u);
     const r=-.19*gate(u,-.06,.25,.25,.44)+.231*hit-.038*gate(u,.86,1.1,1.12,1.52);
     c.translate(0,-1.6*breathe-5*f+3*gate(u,.41,.47,.52,.68));
     c.save();pivot(437,411,r);part('lid');c.restore();
     part('board',.43*gate(u,.31,.56,1.45,1.67),323+427*S(.37,1.57,u));
     let flash=gate(u,.38,.52,.72,1.32);
     if(flash>0){
       haze(528,503,68,63,'rgba(255,53,39,'+(.42*flash)+')');
       c.save();c.translate(526,503);c.scale(1+.12*flash,1+.12*flash);c.translate(-526,-503);part('play');c.restore();
       glint(627,413,17,gate(u,.37,.48,.49,.71));
     }
   } else if(i===2){
     const ignition=gate(u,-.09,.24,.90,1.69);
     const kick=gate(u,-.05,.14,.15,.36);
     c.translate(27*thrust-5*kick + 1.8*breathe,-43*thrust+4*kick-2.4*breathe);
     pivot(806,454,-.055*thrust);
     if(ignition>0){
       const exhaust=20*ignition;
       haze(749-exhaust,552+exhaust,59,55,'rgba(255,161,22,'+(.47*ignition)+')');
       for(let j=0;j<14;j++){
         let v=(u*1.9+j*.61803+6)%1,l=(35+72*v)*ignition,d=Math.sin(j*12.73)*v*16;
         c.save();c.globalAlpha*=ignition*(1-v);c.strokeStyle=j%3?'#ffab2e':'#fff8b3';c.lineWidth=j%3+1;c.lineCap='round';c.beginPath();c.moveTo(763-l+d,519+l+d);c.lineTo(768-l+d,514+l+d);c.stroke();c.restore();
       }
     }
     c.save();c.translate(775,516);c.rotate(-pi/4);c.scale(1+ignition*(.47+.15*Math.sin(w*84))+.038*Math.sin(w*46),1+.12*ignition);c.rotate(pi/4);c.translate(-775,-516);part('flame');c.restore();
     part('rocket',.54*f,653+400*S(.09,1.6,u));
     glint(864,389,11,gate(u,.14,.5,.52,.97));
   } else if(i===3){
     // Extend each glass column from a fixed foot, keeping the bevels intact.
     const start=gate(u,-.1,.24,.26,1.29), p=S(.32,1.35,u);
     barSpecs.forEach(([x,y,width],j)=>{
       const h=578-y,phase=S(.21+.165*j,.78+.165*j,u);
       const cut=clamp(start*1.65)*(1-phase);
       const down=(h-38)*cut;
       const top=y+down;
       const path=new Path();path.roundRect(x,top,width,578-top,11);
       c.save();c.clip(path);
       c.drawImage(plate,x,y,width,17,x,top,width,17);
       c.drawImage(plate,x,y+16,width,h-32,x,top+16,width,h-32-down);
       c.drawImage(plate,x,561,width,17,x,561,width,17);
       flare(x-60+200*phase,.43*f);c.restore();
       glint(x+width-10,top+8,14,gate(u,.55+.17*j,.8+.17*j,.81+.17*j,1.14+.17*j));
     });
     const q=1-gate(u,-.14,.22,.28,1.38);
     c.save();c.globalAlpha*=.13+.87*q;part('barsArrow');c.restore();
     if(u>.3&&u<1.78){
       c.save();c.beginPath();c.rect(983,310,300*p,186);c.clip();part('barsArrow');c.restore();
       glint(1230,340,16,gate(u,1.11,1.35,1.4,1.70));
     }
   } else {
     const grow=gate(u,-.11,.21,.23,1.32);
     c.save();c.translate(-13*grow,32*grow);part('green');c.restore();
     // The gold stack builds one coin at a time. Uncovered faces share a common ellipse.
     const reveal=1-gate(u,-.17,.19,.22,1.26);
     const amount=clamp((1-reveal)*1.14);
     const lift=18*Math.round(4*amount);
     c.save();c.clip(paths.pile);c.beginPath();c.rect(1372,385+lift,124,196);c.clip();draw();c.restore();
     if(lift>0){
       c.drawImage(plate,1377,386,117,27,1377,386+lift,117,27);
       const drop=(u-.13)*4.05;
       if(drop>0&&drop<4.3){
         const z=drop%1,delta=61*(1-z*z);
         c.save();c.globalAlpha*=S(0,.28,z);c.translate(0,lift-18-delta);
         c.beginPath();c.roundRect(1378,387,115,28,9);c.clip();draw();c.restore();
       }
     }
     part('smallPile',.64*f,1290+225*S(0,1.18,u));
     c.save();pivot(1511,583,-.107*gate(u,.09,.68,.72,1.54));part('face',.71*f,1368+314*S(.36,1.54,u));c.restore();
     glint(1396,392,18,gate(u,1.13,1.33,1.42,1.68));glint(1536,467,15,gate(u,.80,1.06,1.08,1.34));
   }
   c.restore();
 }
 return {C,state,art,loop,clamp,S,gate,smooth};
}

// The static sprite shares the same layout and positions as the interactive artwork.
const root=document.querySelector('#how-i-work');
if(!root || !window.Path2D || !Path2D.prototype.roundRect) return;
if(root.__hiwCleanup) root.__hiwCleanup();
const source=root.querySelector('.hiw-source'), intro=root.querySelector('.hiw-intro');
const back=root.querySelector('.hiw-back');
const steps=Array.from(root.querySelectorAll('.hiw-step'));
const ctx=steps.map(step=>step.querySelector('canvas').getContext('2d'));
if(ctx.length!==5 || !ctx.every(Boolean)) return;
const media=window.matchMedia('(prefers-reduced-motion: reduce)');
const cleanups=[],manual=steps.map(()=>-Infinity);
const pointers=steps.map(()=>({x:0,y:0,tx:0,ty:0}));
const lastDraw=steps.map(()=>-Infinity);
function refract(el,p){
  if(p.x===p.tx && p.y===p.ty)return;
  const smooth=(v,t)=>Math.abs(t-v)<.004?t:v+(t-v)*.235;
  p.x=smooth(p.x,p.tx);p.y=smooth(p.y,p.ty);
  el.style.setProperty('--rx',(-3.9*p.y).toFixed(2)+'deg');
  el.style.setProperty('--ry',(4.9*p.x).toFixed(2)+'deg');
  el.style.setProperty('--hx',(35+51*p.x).toFixed(1)+'%');
  el.style.setProperty('--hy',(12+47*p.y).toFixed(1)+'%');
}
let clock=0,last=0,frameID=0,onscreen=false,ready=false,destroyed=false;
let artAPI,observer;
function bind(el,name,fn){
  el.addEventListener(name,fn);
  cleanups.push(()=>el.removeEventListener(name,fn));
}
function cleanup(){
  destroyed=true;
  if(observer)observer.disconnect();
  cancelAnimationFrame(frameID);
  cleanups.forEach(fn=>fn());
  root.classList.remove('hiw-ready');
  delete root.__hiwCleanup;
}
root.__hiwCleanup=cleanup;
function paint(t,still=false){
  const A=artAPI, phase=(t%A.loop)/A.loop, entry=A.S(-.10,.55,t);
  intro.style.opacity=String(.4+.6*entry);
  intro.style.transform='translateY('+(1-entry)*1.1+'cqw)';
  back.style.transform='translateY('+(still?0:Math.sin(phase*2*Math.PI)*.42)+'%)';
  back.style.setProperty('--hiw-ray',(564*phase)+'%');
  for(let i=0;i<5;i++){
    const el=steps[i],c=ctx[i], age=t-manual[i];
    const s=A.state(t,i,still?4:age<2.0?age:undefined);
    refract(el,pointers[i]);
    el.style.opacity=s.visible;
    el.style.transform='translate3d(0,'+(2.1*(1-s.visible))+'cqw,0)';
    el.style.setProperty('--hiw-f',s.focus.toFixed(4));
    el.style.setProperty('--hiw-shine',(-132+s.run*362).toFixed(2)+'%');
    // Keep a still copy of the two ending icons when their parts are at rest.
    const resting=i>=3 && s.visible>=1 && s.focus===0 && !still;
    if(resting && lastDraw[i]===1)continue;
    lastDraw[i]=resting?1:0;
    c.clearRect(0,0,354,376);
    if(s.visible<.001) continue;
    c.save();
    c.translate(177-A.C[i],-251-3*s.focus);
    A.art(c,i,s,t);
    c.restore();
  }
}
function tick(now){
  frameID=0;
  if(!root.isConnected){cleanup();return}
  if(!last)last=now;
  const elapsed=now-last;
  if(elapsed>=31){
    clock+=Math.min(elapsed,100)/1000;
    last=now;
    paint(clock);
  }
  frameID=requestAnimationFrame(tick);
}
function sync(){
  if(!ready || !onscreen || document.hidden || media.matches){
    cancelAnimationFrame(frameID);
    frameID=last=0;
  }else if(!frameID) frameID=requestAnimationFrame(tick);
}
// Refract the same water curves that pass behind the cards. This runs only when
// the layout changes. One small strip is sampled at a time, never per frame.
function mountWater(){
  if(!window.ResizeObserver)return;
  const svg=root.querySelector('.hiw-water svg');
  if(!svg)return;
  const cards=steps.map(el=>el.querySelector('.hiw-card'));
  const layers=cards.map(card=>{
    const layer=document.createElement('canvas');
    layer.className='hiw-lens';
    layer.setAttribute('aria-hidden','true');
    card.prepend(layer);
    return layer;
  });
  const curves=Array.from(svg.querySelectorAll('path'),p=>new Path2D(p.getAttribute('d')));
  const glass=document.createElement('canvas'),g=glass.getContext('2d',{willReadFrequently:true});
  const board=root.querySelector('.hiw-board'),water=svg.parentElement;
  const offset=(el)=>{
    let l=0,t=0;
    while(el && el!==board){l+=el.offsetLeft;t+=el.offsetTop;el=el.offsetParent}
    return [l,t];
  };
  const clamp=x=>Math.max(0,Math.min(1,x));
  let lastLayout='',frame=0;
  function draw(){
    frame=0;
    if(!root.isConnected || !water.offsetWidth)return;
    const [left,top]=offset(water),sw=water.offsetWidth/1600,sh=water.offsetHeight/280;
    const geometry=cards.map(el=>{
      const [x,y]=offset(el);
      return [x-left,y-top,el.offsetWidth,el.offsetHeight,parseFloat(getComputedStyle(el).borderTopLeftRadius)];
    });
    const layout=JSON.stringify([sw,sh,...geometry]);
    if(lastLayout===layout)return;
    lastLayout=layout;
    geometry.forEach(([px,py,width,height,radius],i)=>{
      if(!width||!height)return;
      const dpr=Math.min(1.5,devicePixelRatio||1),pad=18;
      const layer=layers[i],w=layer.width=Math.round(width*dpr),h=layer.height=Math.round(height*dpr);
      const c=layer.getContext('2d'), W=glass.width=w+pad*2,H=glass.height=h+pad*2;
      g.setTransform(sw*dpr,0,0,sh*dpr,pad-px*dpr,pad-py*dpr);
      const surf=g.createLinearGradient(0,58,0,280);
      surf.addColorStop(0,'#52a8ff9e');surf.addColorStop(.28,'#75c1ff88');
      surf.addColorStop(.68,'#97d8ff56');surf.addColorStop(1,'#caeaff00');
      g.fillStyle=surf;g.fill(curves[0]);g.fillStyle='#6abaff49';g.fill(curves[1]);
      for(let j=2;j<5;j++){
        g.strokeStyle=['#ffffffd4','#ffffff8c','#ffffffdb'][j-2];
        g.lineWidth=[2.6,1.4,2][j-2];
        g.stroke(curves[j]);
      }
      const source=g.getImageData(0,0,W,H).data, surface=c.createImageData(w,h);
      const r=radius*dpr, rim=Math.min(h*.24,21*dpr);
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const X=x+.5-w/2, Y=y+.5-h/2;
        const dx=Math.abs(X)-w/2+r,dy=Math.abs(Y)-h/2+r;
        const sx=Math.max(0,dx),sy=Math.max(0,dy),corner=Math.sqrt(sx*sx+sy*sy);
        const depth=r-corner-Math.min(Math.max(dx,dy),0);
        if(depth<0)continue;
        const nx=(X<0?-1:1)*(corner?sx/corner:Number(dx>=dy));
        const ny=(Y<0?-1:1)*(corner?sy/corner:Number(dx<dy));
        const edge=clamp(1-depth/rim);
        const bend=15*dpr*edge*edge;
        const bx=Math.round(pad+x-X*.04-nx*bend),by=Math.round(pad+y-Y*.05-ny*bend);
        const k=(by*W+bx)*4, dest=(y*w+x)*4,p=surface.data;
        // Short, directional highlights at the corners leave the sides clear.
        const key=clamp(-.72*nx-.69*ny),fill=clamp(.81*nx+.59*ny);
        const spec=clamp((Math.pow(key,5)*.84+Math.pow(fill,6)*.7)*Math.exp(-Math.pow((depth/dpr-3)/2.2,2)));
        const tint=clamp(edge*edge*(.12+.13*nx+.07*ny));
        const base=source[k+3]/255*.53, alpha=spec+(1-spec)*(base+tint*(1-base));
        if(alpha<.002)continue;
        p[dest+3]=255*alpha;
        for(let j=0;j<3;j++){
          const blue=j===0?58:j===1?157:247;
          p[dest+j]=(spec*255+(1-spec)*(source[k+j]*base+blue*tint*(1-base)))/alpha;
        }
      }
      c.putImageData(surface,0,0);
    });
  }
  const observe=new ResizeObserver(()=>{
    if(!frame)frame=requestAnimationFrame(draw);
  });
  observe.observe(board);
  cards.forEach(el=>observe.observe(el));
  cleanups.push(()=>{
    observe.disconnect();cancelAnimationFrame(frame);layers.forEach(l=>l.remove());
  });
}

function init(){
  if(destroyed || ready || !source.naturalWidth)return;
  try{
    artAPI=makeHowArt(source,Path2D);
    paint(artAPI.loop,true);
  }catch(e){cleanup();return}
  ready=true;
  root.classList.add('hiw-ready');
  mountWater();
  bind(document,'visibilitychange',sync);
  bind(media,'change',()=>{
    if(media.matches){clock=artAPI.loop;manual.fill(-Infinity);paint(clock,true)}
    sync();
  });
  steps.forEach((step,i)=>{
    const replay=()=>{
      if(media.matches || !onscreen || clock<.48 || clock-manual[i]<.28)return;
      manual[i]=clock;
    };
    bind(step,'pointerenter',e=>{if(e.pointerType==='mouse') replay()});
    bind(step,'click',replay);
    const lens=step.querySelector('.hiw-card'),p=pointers[i];
    bind(lens,'pointermove',e=>{
      if(e.pointerType!=='mouse' || media.matches)return;
      const r=lens.getBoundingClientRect();
      p.tx=Math.min(1,Math.max(-1,2*(e.clientX-r.left)/r.width-1));
      p.ty=Math.min(1,Math.max(-1,2*(e.clientY-r.top)/r.height-1));
    });
    const reset=()=>{p.tx=p.ty=0};
    bind(lens,'pointerleave',reset);bind(lens,'pointercancel',reset);
  });
  if('IntersectionObserver' in window){
    observer=new IntersectionObserver(entries=>{
      const entry=entries[entries.length-1];onscreen=entry.isIntersecting;
      if(onscreen && clock===0 && !media.matches)paint(0);
      sync();
    },{threshold:0});
    observer.observe(root);
  }else onscreen=true;
  sync();
}
if(source.complete)init();else bind(source,'load',init);

})();
