// A quiet starfield. The stars nearest the pointer form a temporary constellation.
(() => {
  const stage = document.querySelector('.hero');
  const sky = document.querySelector('#sky');
  const control = document.querySelector('#motion');
  const ctx = sky?.getContext('2d');
  if (!stage || !ctx || !control) return;
  const query = window.matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !query.matches;
  let w, h, ratio, stars = [], pointer, px = 0, py = 0;
  let frame, visible = true, last = 0, elapsed = 0, nextMeteor = 4, meteor;
  const tau = Math.PI * 2;

  function size() {
    w = stage.offsetWidth;
    h = stage.offsetHeight;
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    sky.width = w * ratio;
    sky.height = h * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    stars = Array.from({length:Math.min(420, Math.ceil(w * h / 4400))}, () => ({
      x:Math.random()*w, y:Math.random()*h*.88,
      size:.4+Math.pow(Math.random(),4)*1.15, phase:Math.random()*tau, speed:.3+Math.random()*.95
    }));
    draw(0);
  }
  function sparkle(x,y,r) {
    ctx.beginPath();
    ctx.moveTo(x-r,y);
    ctx.quadraticCurveTo(x,y,x,y-r*1.3);
    ctx.quadraticCurveTo(x,y,x+r,y);
    ctx.quadraticCurveTo(x,y,x,y+r*1.3);
    ctx.quadraticCurveTo(x,y,x-r,y);
    ctx.fill();
  }
  function draw(dt) {
    elapsed += dt;
    ctx.clearRect(0,0,w,h);
    const tx = pointer ? pointer.x/w-.5 : 0;
    const ty = pointer ? pointer.y/h-.5 : 0;
    px += (tx-px)*.07;
    py += (ty-py)*.07;
    const nearby = [];
    ctx.fillStyle = '#f7f5ff';
    for (const s of stars) {
      const x = s.x - px*s.size*18;
      const y = s.y - py*s.size*14;
      const glow = .5+.45*Math.sin(elapsed*s.speed+s.phase);
      ctx.globalAlpha = glow * Math.min(1, (1-y/h)*2);
      if (s.size>1.39) sparkle(x,y,s.size*3.4);
      else {
        ctx.beginPath();
        ctx.arc(x,y,s.size,0,tau);
        ctx.fill();
      }
      if (pointer && (pointer.x-x)**2+(pointer.y-y)**2 < 135**2)
        nearby.push({ x,y,d:Math.hypot(pointer.x-x,pointer.y-y) });
    }
    if (nearby.length) {
      nearby.sort((a,b) => a.d-b.d);
      let prev = pointer;
      ctx.strokeStyle = '#cdc2ff';
      ctx.lineWidth = .85;
      for (const star of nearby.slice(0,5)) {
        ctx.globalAlpha = (1-star.d/135)*.62;
        ctx.beginPath();
        ctx.moveTo(prev.x,prev.y);
        ctx.lineTo(star.x,star.y);
        ctx.stroke();
        ctx.globalAlpha *= 1.6;
        sparkle(star.x,star.y,4);
        prev = star;
      }
    }
    if (elapsed > nextMeteor && !meteor) {
      meteor = {x:w*(.38+Math.random()*.56),y:h*(.08+.12*Math.random()),start:elapsed};
      nextMeteor=elapsed+7+Math.random()*10;
    }
    if (meteor) {
      const t = (elapsed-meteor.start)/1.25;
      if (t>1) meteor = undefined;
      else {
        const run = Math.min(440,w*.45);
        const x = meteor.x-t*run;
        const y = meteor.y+t*run*.53;
        const gradient = ctx.createLinearGradient(x,y,x+120,y-63.6);
        gradient.addColorStop(0,'#fff');
        gradient.addColorStop(1,'rgba(173,145,255,0)');
        ctx.globalAlpha=.86*Math.sin(t*Math.PI);
        ctx.strokeStyle=gradient;
        ctx.lineWidth=1.3;
        ctx.beginPath();
        ctx.moveTo(x,y);
        ctx.lineTo(x+120,y-63.6);
        ctx.stroke();
        sparkle(x,y,3.6);
      }
    }
    ctx.globalAlpha=1;
  }
  function tick(now) {
    if (now-last >= 1000/30-1) {
      draw(Math.min((now-last)/1000,.05));
      last=now;
    }
    frame=requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    document.documentElement.classList.toggle('still',!playing);
    control.setAttribute('aria-label',playing?'Pause motion':'Play motion');
    control.setAttribute('title',playing?'Pause motion':'Play motion');
    if (playing && visible && !document.hidden) frame=requestAnimationFrame(tick);
    else {
      pointer=undefined;
      px=py=0;
      meteor=undefined;
      draw(0);
    }
  }
  stage.addEventListener('pointermove',e => {
    if (!playing || e.pointerType !== 'mouse') return;
    const rect=stage.getBoundingClientRect();
    pointer=e.target.closest('a, button, nav') ? undefined : {x:e.clientX-rect.left,y:e.clientY-rect.top};
  });
  stage.addEventListener('pointerleave',()=>pointer=undefined);
  control.addEventListener('click',()=>{playing=!playing;sync()});
  query.addEventListener('change',()=>{playing=!query.matches;sync()});
  new ResizeObserver(size).observe(stage);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(stage);
  document.addEventListener('visibilitychange',sync);
  size();
  sync();
})();
