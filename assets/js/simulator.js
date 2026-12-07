(() => {
  const surface = document.getElementById('surface');
  const ctx = surface.getContext('2d');
  const dirt = document.getElementById('dirt-source');
  const stage = surface.parentElement;
  const nozzle = stage.querySelector('.wash-tool');
  const play = document.querySelector('.wash-play');
  const reset = document.querySelector('.wash-reset');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const {width, height} = surface;
  const duration = 16000;
  const passes = 12;
  let frame = 0;
  let elapsed = 0;
  let lastFrame = 0;
  let previous = null;
  let pointer = null;
  let ready = false;
  let mode;

  const brush = document.createElement('canvas');
  brush.width = brush.height = 120;
  const tip = brush.getContext('2d');
  const gradient = tip.createRadialGradient(60,60,0,60,60,60);
  gradient.addColorStop(0,'#000');
  gradient.addColorStop(.8,'#000');
  gradient.addColorStop(1,'transparent');
  tip.fillStyle = gradient;
  tip.fillRect(0,0,120,120);

  const cutBrush = document.createElement('canvas');
  cutBrush.width = cutBrush.height = 120;
  const cutter = cutBrush.getContext('2d');
  const cutEdge = cutter.createRadialGradient(60,60,0,60,60,60);
  cutEdge.addColorStop(0,'#000');
  cutEdge.addColorStop(.92,'#000');
  cutEdge.addColorStop(1,'transparent');
  cutter.fillStyle = cutEdge;
  cutter.fillRect(0,0,120,120);

  let toolAngle = 0;
  let aim = {x: width * .28, y: height * .62};
  function viewport() {
    const box = surface.getBoundingClientRect();
    const scale = Math.max(box.width / width, box.height / height);
    return {box, scale, left: (box.width - width * scale)/2, top: (box.height - height * scale)/2};
  }
  function moveTool(x,y) {
    aim = {x,y};
    const {box,scale,left,top} = viewport();
    if (!box.width || !box.height) return;
    const px = x*scale+left;
    const py = y*scale+top;
    const tilt = 33 - 62 * Math.min(1,Math.max(0,py/box.height));
    nozzle.style.left = px+'px';
    nozzle.style.top = py+'px';
    nozzle.style.setProperty('--tilt',(mode?.tool ? toolAngle : tilt)+'deg');
  }
  new ResizeObserver(() => moveTool(aim.x,aim.y)).observe(stage);
  function clean(x,y) {
    const size = mode.brush || 76;
    const start = previous || {x,y};
    const distance = Math.hypot(x-start.x,y-start.y);
    if (distance > 2 && mode.pose === 'mower') {
      const heading = Math.atan2(y-start.y,x-start.x)*180/Math.PI+180;
      toolAngle += ((heading-toolAngle+540)%360)-180;
    }
    if (distance > 2 && mode.pose === 'trimmer') {
      toolAngle = Math.abs(y-start.y) > Math.abs(x-start.x)*1.3 ? 67 : -13;
    }
    const stamp = mode.pose === 'mower' ? cutBrush : brush;
    const steps = Math.max(1,Math.ceil(distance/8));
    for (let i=1;i<=steps;i++) {
      ctx.drawImage(stamp,start.x+(x-start.x)*i/steps-size/2,start.y+(y-start.y)*i/steps-size/2,size,size);
    }
    previous = {x,y};
    moveTool(x,y);
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    previous = null;
    stage.classList.remove('spraying');
    play.textContent = elapsed === duration ? 'Prikaži ponovo' : elapsed ? mode.resume : mode.play;
  }
  function restore() {
    stop();
    elapsed = 0;
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(dirt,0,0,width,height);
    ctx.globalCompositeOperation = 'destination-out';
    toolAngle = mode.pose === 'trimmer' ? -13 : 0;
    moveTool(width*.28,height*.62);
    play.textContent = mode.play;
  }
  function tick(now) {
    elapsed = Math.min(duration,elapsed + Math.min(60,now-lastFrame));
    lastFrame = now;
    const tracks = mode.tracks || passes;
    const progress = elapsed/duration*tracks;
    const row = Math.min(tracks-1, Math.floor(progress));
    const across = progress-row;
    const {box,scale,left,top} = viewport();
    const sweep = row % 2 ? 1-across : across;
    if (mode.pose === 'trimmer') {
      clean(width*(.065+sweep*.87),height*(.14+row*.185));
    } else {
      clean((sweep*box.width-left)/scale, ((row+.5)*box.height/tracks-top)/scale);
    }
    if (elapsed === duration) {
      ctx.clearRect(0,0,width,height);
      stop();
    } else frame = requestAnimationFrame(tick);
  }
  play.addEventListener('click', () => {
    if (!ready) return;
    if (frame) { stop(); return; }
    if (elapsed === duration) restore();
    if (reduced.matches) {
      ctx.clearRect(0,0,width,height);
      elapsed = duration;
      stop();
      return;
    }
    stage.classList.add('spraying');
    play.textContent = 'Pauziraj';
    lastFrame = performance.now();
    frame = requestAnimationFrame(tick);
  });
  reset.addEventListener('click', () => { if (ready) restore(); });
  function point(event) {
    const {box,scale,left,top} = viewport();
    clean((event.clientX-box.left-left)/scale,(event.clientY-box.top-top)/scale);
  }
  surface.addEventListener('pointerdown', event => {
    if (!ready || pointer !== null || event.button !== 0) return;
    stop();
    elapsed = 0;
    play.textContent = mode.play;
    pointer = event.pointerId;
    surface.setPointerCapture(pointer);
    stage.classList.add('spraying');
    point(event);
  });
  surface.addEventListener('pointermove', event => { if (pointer === event.pointerId) point(event); });
  surface.addEventListener('lostpointercapture', () => { pointer = null; stop(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && frame) stop(); });
  const cleanPhoto = stage.querySelector('.clean-base');
  const surfaceButtons = [...document.querySelectorAll('.wash-picker button')];
  const concreteVideo = document.querySelector('.video-trigger');
  const toolImage = nozzle.querySelector('.garden-tool');
  const help = document.querySelector('.surface-help');
  const gardenExample = document.querySelector('.garden-example');
  const washing = {play: 'Pokreni pranje', resume: 'Nastavi pranje', reset: 'Vrati naslage', help: 'Povuci mlaz preko površine.'};
  const surfaceImages = {
    concrete: {clean: cleanPhoto.getAttribute('src'), dirty: dirt.getAttribute('src'), alt: 'Ilustracija očišćenih betonskih ploča', label: 'Simulacija pranja betona'},
    roof: {clean: 'krov-cist.webp', dirty: 'krov-naslage.webp', alt: 'Ilustracija očišćenog crijepa na krovu kuće', label: 'Simulacija pranja krova'},
    lawn: {clean:'travnjak-pokosen.webp', dirty:'travnjak-visok.webp', tool:'kosilica.webp', alt:'Ilustracija pokošenog travnjaka', label:'Simulacija košenja trave', play:'Pokreni košenje', resume:'Nastavi košenje', reset:'Vrati visoku travu', help:'Vodi kosilicu po visokoj travi. Iza nje ostaje ravna, pokošena traka.', brush:126, tracks:7, pose:"mower", project:'Održavanje travnjaka'},
    hedge: {clean:'zivica-uredjena.webp', dirty:'zivica-neuredjena.webp', tool:'trimer.webp', alt:'Ilustracija ravno ošišane živice', label:'Simulacija šišanja živice', play:'Pokreni šišanje', resume:'Nastavi šišanje', reset:'Vrati neuređenu živicu', help:'Vodi trimer preko prednje i bočnih strana živice pa poravnaj vrh.', brush:152, tracks:5, pose:"trimmer", project:'Uređivanje živice'}
  };
  gardenExample.addEventListener('click', () => {
    const tile = [...document.querySelectorAll('#tiles .tile')].find(item => item.getAttribute('aria-label') === 'Otvori rad — ' + mode.project);
    if (!tile) return;
    if (tile.hidden) document.querySelector('[data-category="all"]').click();
    tile.click();
  });
  let activeSurface;
  let loadNumber = 0;

  async function selectSurface(name) {
    if (name === activeSurface) return;
    activeSurface = name;
    const version = ++loadNumber;
    const details = surfaceImages[name];
    mode = details.tool ? details : {...details,...washing};
    stage.dataset.surface = name;
    help.textContent = mode.help;
    reset.textContent = mode.reset;
    gardenExample.hidden = !mode.project;
    toolImage.hidden = !mode.tool;
    if (mode.tool) toolImage.src = mode.tool;
    ready = false;
    stop();
    if (pointer !== null && surface.hasPointerCapture(pointer)) surface.releasePointerCapture(pointer);
    pointer = null;
    play.disabled = reset.disabled = true;
    stage.setAttribute('aria-busy', 'true');
    for (const button of surfaceButtons) button.setAttribute('aria-pressed', String(button.dataset.surface === name));
    concreteVideo.hidden = name !== 'concrete';
    surface.setAttribute('aria-label', details.label + '. Za automatski prikaz koristi dugme Pokreni pranje.');
    cleanPhoto.alt = details.alt;
    cleanPhoto.src = details.clean;
    dirt.src = details.dirty;
    try {
      await Promise.all([cleanPhoto.decode(), dirt.decode()]);
      if (version !== loadNumber) return;
      nozzle.hidden = false;
      ready = true;
      restore();
      play.disabled = reset.disabled = false;
    } catch {
      if (version !== loadNumber) return;
      ctx.clearRect(0,0,width,height);
      nozzle.hidden = true;
    } finally {
      if (version === loadNumber) stage.removeAttribute('aria-busy');
    }
  }

  for (const button of surfaceButtons) button.addEventListener('click', () => selectSurface(button.dataset.surface));
  selectSurface('concrete');
})();
