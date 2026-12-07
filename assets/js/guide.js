(() => {
  const animation = JSON.parse(document.getElementById('ed-mascot-motion').textContent);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const markers = new Map(animation.markers.map(marker => [marker.cm, marker]));

  // Draw the shape and transform features used by this Lottie asset.
  function value(prop, frame) {
    if (!prop.a) return prop.k;
    const points = prop.k;
    const next = points.findIndex(item => item.t > frame);
    if (next === 0) return points[0].s;
    if (next < 0) return points.at(-1).s;
    const a = points[next - 1], b = points[next];
    const progress = (frame - a.t) / (b.t - a.t);
    const ease = a.h ? 0 : progress * progress * (3 - 2 * progress);
    return a.s.map((v, index) => v + (b.s[index] - v) * ease);
  }

  function outline(ctx, shape) {
    ctx.beginPath();
    if (shape.ty === 'el' || shape.ty === 'rc') {
      const [x,y] = shape.p.k, [w,h] = shape.s.k;
      if (shape.ty === 'el') ctx.ellipse(x,y,w/2,h/2,0,0,Math.PI*2);
      else ctx.roundRect(x-w/2,y-h/2,w,h,shape.r.k);
      return;
    }
    const {v,i,o,c} = shape.ks.k;
    ctx.moveTo(...v[0]);
    for (let n = 1; n < v.length + Number(c); n++) {
      const a = n-1, b = n % v.length;
      ctx.bezierCurveTo(v[a][0]+o[a][0],v[a][1]+o[a][1],v[b][0]+i[b][0],v[b][1]+i[b][1],v[b][0],v[b][1]);
    }
    if (c) ctx.closePath();
  }

  function draw(ctx, frame) {
    ctx.clearRect(0,0,animation.w,animation.h);
    for (const layer of [...animation.layers].reverse()) {
      if (frame < layer.ip || frame >= layer.op) continue;
      const [x,y] = value(layer.ks.p,frame);
      const [ax,ay] = layer.ks.a.k;
      const [sx,sy] = value(layer.ks.s,frame);
      ctx.save();
      ctx.translate(x,y);
      ctx.scale(sx/100,sy/100);
      ctx.translate(-ax,-ay);
      for (const group of [...layer.shapes].reverse()) {
        const [shape,...styles] = group.it;
        outline(ctx,shape);
        for (const style of styles) {
          if (!style.c) continue;
          const [r,g,b] = style.c.k;
          const color = 'rgb(' + [r,g,b].map(x=>Math.round(x*255)).join(' ') + ' / ' + style.o.k/100 + ')';
          if (style.ty === 'fl') {
            ctx.fillStyle = color;
            ctx.fill();
          } else if (style.ty === 'st') {
            ctx.strokeStyle = color;
            ctx.lineWidth = style.w.k;
            ctx.lineJoin = ctx.lineCap = 'round';
            ctx.stroke();
          }
        }
      }
      ctx.restore();
    }
  }

  const guide = document.querySelector('.ed-guide');
  const canvas = guide.querySelector('canvas');
  const bubble = guide.querySelector('.ed-guide-bubble');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.width = animation.w * 2;
  canvas.height = animation.h * 2;
  ctx.scale(2, 2);
  const stops = [...document.querySelectorAll('[data-guide-stop]')];
  const clamp = n => Math.max(0, Math.min(1, n));
  const ease = n => n * n * (3 - 2 * n);
  const mix = (a, b, t) => a + (b - a) * t;
  let points = [], width, height, size, travel, maxScroll;
  let needsMeasure = true, pending = 0, lastFrame = -1;
  let pose = '', started = 0;

  function measure() {
    width = document.documentElement.clientWidth;
    height = innerHeight;
    size = guide.offsetWidth;
    maxScroll = Math.max(0, document.documentElement.scrollHeight - height);
    travel = width <= 680 ? 38 : Math.min(68, width * .046);
    points = stops.map((el, i) => {
      const box = el.getBoundingClientRect();
      const y = scrollY + box.top + box.height / 2;
      const level = [.64, .45, .66, .49, .62, .48, .8][i];
      return {el, x:box.right - size / 2, y, at:Math.max(0, Math.min(maxScroll, y - height * level))};
    });
    needsMeasure = false;
  }

  function update(now) {
    pending = 0;
    if (needsMeasure) measure();
    const scroll = Math.min(maxScroll, Math.max(0, scrollY));
    let index = points.findIndex(point => point.at >= scroll);
    if (index === -1) index = points.length - 1;
    const next = points[index];
    const prev = index ? points[index - 1] : {at:0, y:height * .36};
    const t = clamp((scroll - prev.at) / Math.max(1, next.at - prev.at));
    const railY = mix(prev.y - prev.at, next.y - next.at, ease(t))
      + (motion.matches ? 0 : Math.sin(t * Math.PI * 2) * height * .075);
    const nearest = index && scroll - prev.at < next.at - scroll ? prev : next;
    const distance = Math.abs(nearest.at - scroll);
    const approach = 1 - ease(clamp((distance / height - .085) / .29));
    const dockY = nearest.y - scroll;
    const onScreen = dockY > 82 && dockY < height - 20;
    const docked = distance < height * .081 && onScreen;
    const railX = width - travel / 2 - 2;
    const scale = mix(Math.min(1, travel / size), 1, approach);
    const x = mix(railX, nearest.x, approach);
    const y = Math.min(height - 28, Math.max(78, mix(railY, dockY, approach)));
    guide.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0)';
    canvas.style.transform = 'translate(-50%, -50%) scale(' + scale.toFixed(3) + ')';
    const message = nearest.el.dataset.hint || '';
    if (bubble.textContent !== message) bubble.textContent = message;
    guide.classList.toggle('speaks', docked && Boolean(message));
    const nextPose = docked ? nearest.el.dataset.guideStop : 'hello';
    if (pose !== nextPose) {pose = nextPose; started = now;}
    const marker = markers.get(pose);
    const animate = docked && !motion.matches;
    const elapsed = animate ? (now - started) / 1000 * animation.fr : marker.dr - 1;
    const frame = marker.tm + Math.min(marker.dr - 1, Math.floor(elapsed));
    if (frame !== lastFrame) {draw(ctx, frame); lastFrame = frame;}
    guide.classList.add('ready');
    if (animate && elapsed < marker.dr - 1) queue();
  }
  function queue() {
    if (!pending && !document.hidden) pending = requestAnimationFrame(update);
  }
  function resize() {needsMeasure = true; queue();}
  addEventListener('scroll', queue, {passive:true});
  addEventListener('resize', resize);
  addEventListener('pageshow', resize);
  document.addEventListener('visibilitychange', resize);
  motion.addEventListener('change', resize);
  const observer = new ResizeObserver(resize);
  for (const el of document.querySelectorAll('header,main,main section,footer')) observer.observe(el);
  document.fonts?.ready.then(resize);
  resize();
})();
