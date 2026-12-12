// Orthographic renderer for the box geometry used by these examples.
// Rasterize the visible faces with a depth buffer, including on devices without WebGL.
function createView(canvas) {
  const ctx=canvas.getContext('2d');
  const lights=document.createElement('canvas');
  const lightCtx=lights.getContext('2d');
  let bitmap, lit, depth;
  function fit() {
    const density=Math.min(1.6, window.devicePixelRatio||1, 1152/canvas.clientWidth);
    const w=Math.round(canvas.clientWidth*density), h=Math.round(canvas.clientHeight*density);
    if (!w || !h || (bitmap && canvas.width===w && canvas.height===h)) return;
    canvas.width=lights.width=w;
    canvas.height=lights.height=h;
    bitmap=ctx.createImageData(w,h);
    lit=lightCtx.createImageData(w,h);
    depth=new Float32Array(w*h);
  }
  return function draw(parts,progress,yaw,pitch,animate) {
    fit();
    if(!bitmap) return;
    const w=canvas.width,h=canvas.height;
    const pixels=new Uint32Array(bitmap.data.buffer), glow=new Uint32Array(lit.data.buffer);
    pixels.fill(0);
    glow.fill(0);
    depth.fill(-Infinity);
    const co=Math.cos(yaw),si=Math.sin(yaw),el=Math.sin(pitch),ce=Math.cos(pitch);
    const scale=Math.min(w/37,h/34);
    const project=(x,y,z)=>[w*.5+(x*co-z*si)*scale,h*.5+((x*si+z*co)*el-(y-8.5)*ce)*scale,(x*si+z*co)*ce+y*el];
    const ease = value => 1-Math.pow(1-Math.max(0,Math.min(1,value)),3);
    const steps=Math.round(progress*parts.length);
    const trail=animate?Math.min(12,steps,Math.max(0,parts.length-steps)):0;
    for(let i=0;i<steps && i<parts.length;i++){
      const p=parts[i];
      const f=trail>0?ease((steps-i)/trail):1;
      const x=p.x, y=p.y+5*(1-f), z=p.z;
      const a=p.w*.5*f, b=p.h*.5*f, c=p.d*.5*f;
      const X=x+Math.sign(si)*a,Z=z+Math.sign(co)*c;
      const rgb=parseInt(p.color,16);
      function shade(amount) {
        const ch=k=>Math.min(255,Math.round(k*amount));
        return 0xff000000 | (ch(rgb&255)<<16) | (ch((rgb>>8)&255)<<8) | ch(rgb>>16);
      }
      function face(O,A,B,bright) {
        const [ox,oy,oz]=O;
        const ax=A[0]-ox,ay=A[1]-oy,az=A[2]-oz,bx=B[0]-ox,by=B[1]-oy,bz=B[2]-oz;
        const det=ax*by-bx*ay;
        if(Math.abs(det)<.05)return;
        const isLight=p.neon;
        const color=shade(isLight?1.12:bright);
        const edge=shade(isLight?1.23:bright+.13);
        const x0=Math.max(0,Math.floor(ox+Math.min(0,ax)+Math.min(0,bx)));
        const x1=Math.min(w,Math.ceil(ox+Math.max(0,ax)+Math.max(0,bx)));
        const y0=Math.max(0,Math.floor(oy+Math.min(0,ay)+Math.min(0,by)));
        const y1=Math.min(h,Math.ceil(oy+Math.max(0,ay)+Math.max(0,by)));
        const uEdge=.85*Math.hypot(bx,by)/Math.abs(det),vEdge=.85*Math.hypot(ax,ay)/Math.abs(det);
        for(let row=y0;row<y1;row++){
          const dy=row+.5-oy;
          let u=((x0+.5-ox)*by-dy*bx)/det, v=(dy*ax-(x0+.5-ox)*ay)/det;
          const du=by/det,dv=-ay/det;
          for(let col=x0;col<x1;col++,u+=du,v+=dv){
            if(u<0||u>1||v<0||v>1) continue;
            const d=oz+u*az+v*bz, idx=col+row*w;
            if(d<depth[idx])continue;
            depth[idx]=d;
            pixels[idx]=(u<uEdge||v<vEdge||u>1-uEdge||v>1-vEdge)?edge:color;
            glow[idx]=isLight?color:0;
          }
        }
      }
      face(project(x-a,y+b,z-c),project(x+a,y+b,z-c),project(x-a,y+b,z+c),1.11);
      face(project(X,y-b,z-c),project(X,y+b,z-c),project(X,y-b,z+c),si>0?.56:.87);
      face(project(x-a,y-b,Z),project(x+a,y-b,Z),project(x-a,y+b,Z),co>0?.86:.64);
    }
    ctx.putImageData(bitmap,0,0);
    lightCtx.putImageData(lit,0,0);
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    ctx.filter='blur('+Math.round(scale*.42)+'px)';
    ctx.globalAlpha=.65;
    ctx.drawImage(lights,0,0);
    ctx.restore();
  };
}

function initBuild() {
  const root=document.querySelector('#vsl');
  const canvas=root.querySelector('canvas');
  const draw=createView(canvas);
  const range=root.querySelector('input');
  const code=root.querySelector('code');
  const picker=[...root.querySelectorAll('[data-scene]')];
  const play=root.querySelector('#play');
  const count=root.querySelector('#count');
  const batch=root.querySelector('#batch');
  const desc=root.querySelector('#brief');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let scene, parts, progress=1, yaw, pitch, pointer, playing=false, request, last, prev=-1;
  let visited=false;
  function render() {
    const n=Math.min(parts.length,Math.max(1,Math.ceil(progress*parts.length-1e-8)));
    range.value=n;
    range.setAttribute('aria-valuetext',n+' of '+parts.length+' parts');
    count.textContent=n+' / '+parts.length+' parts';
    batch.textContent='Batch '+Math.ceil(n/25)+' of '+Math.ceil(parts.length/25);
    if(prev!==n) {
      code.replaceChildren();
      for(const line of partVSL(parts[n-1]).split('\n')){
        const boundary=line.indexOf(':');
        const key=document.createElement('span');
        key.textContent=line.slice(0,boundary);
        code.append(key,line.slice(boundary)+'\n');
      }
      prev=n;
    }
    draw(parts,n/parts.length,yaw,pitch,playing);
    play.textContent=playing?'Pause':progress>=1?'Replay build':'Resume';
  }
  function tick(now){
    if(!playing)return;
    const dt=Math.max(0,now-last);
    last=now;
    progress=Math.min(1,progress+dt/5600);
    if(!pointer&&!motion.matches)yaw+=dt*.000075;
    if(progress>=1)playing=false;
    render();
    if(playing)request=requestAnimationFrame(tick);
  }
  function run(active) {
    cancelAnimationFrame(request);
    playing=active;
    if(active && progress>=1)progress=0;
    last=performance.now();
    render();
    if(active)request=requestAnimationFrame(tick);
  }
  function choose(button,animate) {
    scene=button.dataset.scene;
    picker.forEach(t=>t.setAttribute('aria-pressed',String(t===button)));
    parts=makeScene(scene);
    prev=-1;
    range.max=parts.length;
    yaw=animate ? .12 : .54;
    pitch=scene==='obby' ? .58 : .43;
    progress=1;
    desc.textContent=button.dataset.prompt;
    canvas.textContent=button.textContent+' assembled from '+parts.length+' parts.';
    canvas.setAttribute('aria-label',button.textContent+' 3D preview. Drag or use arrow keys to rotate.');
    run(animate);
  }
  function rotate(dx,dy) {
    yaw+=dx;
    pitch=Math.max(.12,Math.min(.94,pitch+dy));
    render();
  }
  canvas.addEventListener('pointerdown',e=>{
    pointer={x:e.clientX,y:e.clientY};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!pointer||!canvas.hasPointerCapture(e.pointerId))return;
    rotate((e.clientX-pointer.x)*.009,(e.clientY-pointer.y)*.006);
    pointer={x:e.clientX,y:e.clientY};
  });
  canvas.addEventListener('lostpointercapture',()=>{pointer=null;});
  canvas.addEventListener('keydown',e=>{
    const step={ArrowUp:[0,.08],ArrowDown:[0,-.08],ArrowRight:[.16,0],ArrowLeft:[-.16,0]}[e.key];
    if(step){e.preventDefault();rotate(...step);}
  });
  picker.forEach(t=>t.onclick=()=>{visited=true;choose(t,!motion.matches);});
  play.onclick=()=>{visited=true;run(!playing);};
  range.oninput=()=>{visited=true;progress=Number(range.value)/parts.length;run(false);};
  choose(picker[0],false);
  new ResizeObserver(render).observe(canvas);
  const watch=new IntersectionObserver(([entry])=>{
    if(entry.intersectionRatio>=.45&&!visited&&!motion.matches) {
      visited=true;
      choose(picker[0],true);
    } else if(!entry.isIntersecting && playing) run(false);
  },{threshold:[0,.45]});
  watch.observe(canvas);
}
initBuild();
