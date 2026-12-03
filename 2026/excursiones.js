function renderZooCamera(host, onFinish) {
  const get = gamePage(host, 5, 'Safari de fotos', `
    <div class="safari-game">
      <header class="safari-heading"><strong class="safari-location">Preparando la cámara…</strong><span class="safari-total"></span></header>
      <div class="safari-view" tabindex="0" role="group" aria-label="Visor de la cámara">
        <canvas width="960" height="540" role="img" aria-label="Paisaje del zoo"></canvas>
        <div class="safari-hud" aria-hidden="true"><span class="safari-lens"></span><span class="safari-film"></span></div>
        <i class="safari-reticle" aria-hidden="true"></i><strong class="safari-countdown" hidden></strong>
        <div class="safari-cover" hidden><span>En pausa</span></div>
      </div>
      <progress class="safari-route" value="0" max="1" aria-label="Recorrido de la zona"></progress>
      <div class="safari-brief"><div><strong class="safari-assignment"></strong><p class="safari-hint"></p></div><b class="safari-clock"></b></div>
      <div class="safari-tools" hidden>
        <button type="button" class="safari-zoom" aria-keyshortcuts="Z">Zoom · 1×</button>
        <button type="button" class="action safari-shutter" aria-keyshortcuts="Space">Hacer foto</button>
        <button type="button" class="safari-pause" aria-keyshortcuts="P">Pausa</button>
      </div>
      <div class="safari-feet" hidden><button type="button" data-foot="0">← Izquierdo</button><button type="button" data-foot="1">Derecho →</button></div>
      <p class="safari-message" role="status"></p>
      <div class="safari-actions"><button type="button" class="action safari-next" hidden></button><button type="button" class="text-action safari-retake" hidden>Repetir la foto</button></div>
      <ol class="safari-album" aria-label="Nuestro álbum del zoo"></ol>
    </div>`);
  const view = get('.safari-view'), canvas = get('canvas'), ctx = canvas.getContext('2d');
  const location = get('.safari-location'), total = get('.safari-total'), filmLabel = get('.safari-film');
  const lensLabel = get('.safari-lens'), clock = get('.safari-clock'), route = get('progress');
  const assignment = get('.safari-assignment'), hint = get('.safari-hint'), status = get('.safari-message');
  const tools = get('.safari-tools'), feet = get('.safari-feet'), zoomButton = get('.safari-zoom');
  const shutter = get('.safari-shutter'), pauseButton = get('.safari-pause'), next = get('.safari-next');
  const retake = get('.safari-retake'), cover = get('.safari-cover'), countdown = get('.safari-countdown');
  const reticle = get('.safari-reticle'), hud = get('.safari-hud'), album = get('.safari-album');
  const listeners = new AbortController(), opts = {signal: listeners.signal};
  const keys = new Set(), photos = new Map(), images = {};
  const names = {land:'safari-zonas.webp', couple:'safari-pareja.webp'};
  for (const sheet of Object.keys(safariSheets)) names[sheet] = 'safari-'+sheet+'.webp';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let mode = 'loading', paused = false, zone = 0, time = 0, seed = 0, film = 0, lens = 0;
  let panX = 0, panY = 0, drag = null, frame = 0, previous = 0, step = 0, selfie = null, nextShot = 0;
  let stepPosition = 0;
  ctx.setTransform(canvas.width / safariWidth, 0, 0, canvas.height / safariHeight, 0, 0);

  function setText(el, value) { if (el.textContent !== value) el.textContent = value; }
  function clearInput() { keys.clear(); drag = null; }
  function stopFrame() { cancelAnimationFrame(frame); frame = 0; previous = 0; clearInput(); }
  function focus(el) { el.focus({preventScroll:true}); }
  function setNext(label) { next.textContent = label; next.hidden = false; focus(next); }
  function countZone() { return Number(photos.has(zone*2)) + Number(photos.has(zone*2+1)); }
  function zoomLabel(index) { return String(safariLenses[index]).replace('.', ',') + '×'; }
  function snapshot() {
    const print = document.createElement('canvas');
    print.width = safariWidth; print.height = safariHeight;
    print.getContext('2d').drawImage(canvas, 0, 0, print.width, print.height);
    return print.toDataURL('image/jpeg', .85);
  }
  function addPrint(photo, id) {
    const item = document.createElement('li'), img = new Image(), caption = document.createElement('span');
    img.src = photo.src; img.alt = photo.alt; caption.textContent = photo.label;
    item.dataset.print = String(id);
    item.append(img, caption);
    if (photo.stars) {
      const score = document.createElement('small');
      score.textContent = '★'.repeat(photo.stars);
      score.setAttribute('aria-label', photo.stars + ' de 3 estrellas');
      item.append(score);
    }
    album.append(item);
    album.scrollLeft = album.scrollWidth;
  }
  function assess(a, camera) {
    const f = safariFrame(a, camera);
    const x = Math.abs(f.x), y = Math.abs(f.y);
    const marginX = 87 - zone*11, marginY = 64 - zone*8;
    let problem = '';
    if (x + f.halfW > safariWidth/2 - 7 || y + f.halfH > safariHeight/2 - 7) {
      problem = 'Parte del animal queda fuera. Mueve la cámara hasta que quepa entero.';
    } else if (x > marginX || y > marginY) {
      problem = 'Ha quedado en un borde. Lleva el animal a las marcas centrales.';
    } else if (lens !== a.goal.lens) {
      problem = 'Prueba con el objetivo de ' + zoomLabel(a.goal.lens) + '.';
    } else if (!a.ready) {
      problem = a.goal.hint;
    }
    const error = Math.max(x/marginX, y/marginY);
    return { problem, stars: error < .36 ? 3 : error < .7 ? 2 : 1, frame:f };
  }
  function scene() {
    const camera = safariCamera(time, zone, panX, panY, safariLenses[lens]);
    const animals = safariAnimals(zone, time, seed);
    drawSafariScene(ctx, images, zone, camera, animals, time);
    const remaining = animals.filter(a => !photos.has(zone*2 + a.index));
    const target = remaining.reduce((best,a) => !best || Math.abs(a.x-camera.x) < Math.abs(best.x-camera.x) ? a : best, null);
    if (!target) return null;
    const shot = assess(target, camera);
    const dx = shot.frame.x, dy = shot.frame.y;
    const bearing = Math.abs(dx) > 160 ? (dx > 0 ? 'Más a la derecha →' : '← Más a la izquierda')
      : Math.abs(dy) > 85 ? (dy > 0 ? 'Un poco más abajo ↓' : 'Un poco más arriba ↑') : target.gesture;
    setText(assignment, target.goal.title + ' · ' + zoomLabel(target.goal.lens));
    setText(hint, target.goal.hint);
    setText(lensLabel, zoomLabel(lens) + '  /  ' + bearing);
    setText(filmLabel, film + (film === 1 ? ' foto' : ' fotos'));
    setText(clock, Math.max(0,Math.ceil(safariStops[zone].seconds-time)) + ' s');
    route.value = time / safariStops[zone].seconds;
    reticle.classList.toggle('is-ready', !shot.problem);
    const description = safariStops[zone].animal + '. ' + bearing + '. ' + (shot.problem || 'Foto lista.');
    if (canvas.getAttribute('aria-label') !== description) canvas.setAttribute('aria-label',description);
    return {target, shot};
  }
  function stopRide(reason) {
    stopFrame(); mode = 'review'; tools.hidden = reticle.hidden = true;
    const complete = countZone() === 2;
    setText(assignment, complete ? 'Las dos fotos de esta zona' : 'Otra vuelta por ' + safariStops[zone].name);
    setText(hint, complete ? '' : 'Las fotos que ya tienes se guardan. Te damos un carrete nuevo.');
    setText(status, reason); clock.textContent = '';
    setNext(complete ? (zone === 2 ? 'Preparar nuestra foto' : 'Ir a ' + safariStops[zone+1].name) : 'Repetir esta zona');
  }
  function shoot() {
    if (mode !== 'ride' || paused || time < nextShot) return;
    const {target, shot} = scene();
    nextShot = time + .38;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      canvas.animate([{opacity:.55},{opacity:1}], {duration:140});
    }
    film--; setText(filmLabel, film + (film === 1 ? ' foto' : ' fotos'));
    if (shot.problem) {
      setText(status, 'Foto perdida. ' + shot.problem);
    } else {
      const photo = {src:snapshot(), alt:target.goal.title, label:target.goal.title, stars:shot.stars};
      const id = zone*2 + target.index;
      photos.set(id,photo); addPrint(photo,id);
      setText(total, photos.size + ' de 6 fotos');
      setText(status, '¡Al álbum! ' + photo.label + '.');
    }
    if (countZone() === 2) stopRide('Las dos han salido. Puedes seguir por el zoo.');
    else if (!film) stopRide('Se acabó el carrete.');
    else scene();
  }
  function setZoom() {
    if (mode !== 'ride' || paused) return;
    lens = (lens+1) % safariLenses.length;
    zoomButton.textContent = 'Zoom · ' + zoomLabel(lens); scene();
  }
  function aim(dx, dy) {
    panX = safariClamp(panX+dx, -200, 200);
    panY = safariClamp(panY+dy, -135, 135);
  }
  function beginRide() {
    stopFrame(); paused = false; mode = 'ride';
    time = lens = panX = panY = nextShot = 0; seed = Math.random(); film = safariStops[zone].film;
    setText(location, (zone+1) + '/3 · ' + safariStops[zone].name);
    setText(total, photos.size + ' de 6 fotos');
    setText(status, 'Mueve el visor con las flechas o arrastra el paisaje.');
    tools.hidden = shutter.hidden = zoomButton.hidden = hud.hidden = reticle.hidden = route.hidden = false;
    feet.hidden = next.hidden = retake.hidden = cover.hidden = countdown.hidden = true;
    zoomButton.textContent = 'Zoom · 1×'; pauseButton.textContent = 'Pausa';
    focus(view); scene(); frame = requestAnimationFrame(tick);
  }
  function prepSelfie() {
    stopFrame(); mode = 'tripod'; step = stepPosition = 0; selfie = null; paused = false;
    get('.safari-game').classList.remove('is-final');
    tools.hidden = hud.hidden = reticle.hidden = route.hidden = feet.hidden = retake.hidden = countdown.hidden = true;
    setText(location, 'La foto de los dos'); setText(total, 'Autodisparador');
    setText(assignment, 'Ponte a mi lado antes del disparo');
    setText(hint, 'Tienes seis segundos. Alterna ← y →, o los dos botones de los pies, para entrar en la foto.');
    setText(status, 'Yo te espero junto al estanque, con la gorra al revés.'); clock.textContent = '';
    canvas.setAttribute('aria-label','Él espera junto al estanque. Ella está entrando por la izquierda.');
    drawSafariSelfie(ctx, images, 0, reducedMotion.matches); setNext('Poner el temporizador');
  }
  function paintSelfie() {
    drawSafariSelfie(ctx, images, stepPosition, reducedMotion.matches);
    setText(countdown, String(Math.ceil(Math.max(0,6-time))));
    setText(assignment, step === 10 ? 'Ya estamos juntos. ¡Mira a cámara!' : 'Siguiente paso: ' + (step%2 ? 'derecho →' : '← izquierdo'));
    for (const button of feet.children) button.classList.toggle('is-next', step < 10 && Number(button.dataset.foot) === step%2);
  }
  function takeStep(foot) {
    if (mode !== 'selfie' || paused || step === 10) return;
    if (foot !== step%2) { setText(status, '¡Ahora el otro pie!'); return; }
    step++; setText(status, ''); paintSelfie();
  }
  function finishSelfie() {
    stopFrame(); mode = 'album'; feet.hidden = tools.hidden = countdown.hidden = true;
    get('.safari-game').classList.add('is-final');
    const label = step === 10 ? 'Con las gorras al revés' : '¡Que salta el temporizador!';
    selfie = {src:snapshot(), label, alt:step === 10 ? 'Los dos juntos con las gorras al revés junto al estanque.' : 'La foto del temporizador, con ella entrando por la izquierda.'};
    addPrint(selfie,'selfie');
    setText(location,'Nuestro álbum del zoo'); setText(total,'7 fotos');
    setText(assignment,label); setText(hint,''); setText(status,step === 10 ? '' : 'Esta también tiene su gracia. Puedes quedártela o repetirla.');
    canvas.setAttribute('aria-label',selfie.alt);
    retake.hidden = false; setNext('Abrir tu carta');
  }
  function advance() {
    if (mode === 'error') { loadArt(); return; }
    if (mode === 'review') {
      if (countZone() === 2) {
        if (zone === 2) { prepSelfie(); return; }
        zone++;
      }
      beginRide(); return;
    }
    if (mode === 'tripod') {
      mode = 'selfie'; time = 0; step = 0; next.hidden = shutter.hidden = zoomButton.hidden = true;
      feet.hidden = tools.hidden = countdown.hidden = false;
      setText(hint,'Alterna los dos pies hasta llegar a mi lado.'); setText(status,'');
      focus(view); paintSelfie(); frame = requestAnimationFrame(tick);
    } else if (mode === 'album') onFinish(selfie);
  }
  function tick(now) {
    if (paused || (mode !== 'ride' && mode !== 'selfie')) return;
    const dt = previous ? Math.min((now-previous)/1000,.1) : 0;
    previous = now; time += dt;
    if (mode === 'selfie') {
      stepPosition = time >= 6 || reducedMotion.matches ? step : Math.min(step,stepPosition+dt*12);
      paintSelfie();
      if (time >= 6) { finishSelfie(); return; }
    } else {
      const speed = 208 * dt / safariLenses[lens];
      aim((Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'))) * speed,
          (Number(keys.has('ArrowDown')) - Number(keys.has('ArrowUp'))) * speed);
      scene();
      if (time >= safariStops[zone].seconds) { stopRide('Has llegado al final de esta zona.'); return; }
    }
    frame = requestAnimationFrame(tick);
  }
  function togglePause() {
    if (mode !== 'ride' && mode !== 'selfie') return;
    paused = !paused; stopFrame(); cover.hidden = !paused;
    pauseButton.textContent = paused ? 'Continuar' : 'Pausa';
    setText(status,paused ? 'El recorrido y el reloj están en pausa.' : '');
    if (!paused) { focus(view); frame = requestAnimationFrame(tick); }
  }
  async function loadArt() {
    mode = 'loading'; next.hidden = true;
    try {
      await Promise.all(Object.entries(names).map(async ([name,file]) => {
        const img = new Image(); img.src = 'recuerdos/' + file; await img.decode(); images[name] = img;
      }));
      if (listeners.signal.aborted) return;
      beginRide();
      if (document.hidden) togglePause();
    } catch {
      if (listeners.signal.aborted) return;
      mode = 'error'; setText(status,'No han cargado los dibujos del zoo.'); setNext('Cargar los dibujos');
    }
  }
  shutter.addEventListener('click',shoot,opts); zoomButton.addEventListener('click',setZoom,opts);
  next.addEventListener('click',advance,opts); pauseButton.addEventListener('click',togglePause,opts);
  retake.addEventListener('click',() => { album.querySelector('[data-print="selfie"]')?.remove(); prepSelfie(); },opts);
  for (const button of feet.children) button.addEventListener('click',() => takeStep(Number(button.dataset.foot)),opts);
  host.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || (mode !== 'ride' && mode !== 'selfie')) return;
    if (e.code === 'KeyP') { e.preventDefault(); if (!e.repeat) togglePause(); return; }
    if (paused) return;
    if (e.key.startsWith('Arrow')) {
      e.preventDefault();
      if (mode === 'ride') keys.add(e.key);
      else if (!e.repeat && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) takeStep(Number(e.key === 'ArrowRight'));
    } else if (mode === 'ride' && (e.code === 'Space' || e.code === 'KeyZ')) {
      if (e.code === 'Space' && e.target.closest('button')) return;
      e.preventDefault(); if (!e.repeat) { if (e.code === 'KeyZ') setZoom(); else shoot(); }
    }
  },opts);
  window.addEventListener('keyup', e => keys.delete(e.key),opts);
  window.addEventListener('blur', clearInput,opts);
  document.addEventListener('visibilitychange',() => { if (document.hidden && !paused) togglePause(); },opts);
  view.addEventListener('pointerdown', e => {
    if (mode !== 'ride' || paused || drag || e.button !== 0) return;
    focus(view); drag = {id:e.pointerId,x:e.clientX,y:e.clientY}; view.setPointerCapture(e.pointerId);
  },opts);
  view.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    const scale = safariWidth / view.clientWidth / safariLenses[lens];
    aim((drag.x-e.clientX)*scale,(drag.y-e.clientY)*scale);
    drag.x = e.clientX; drag.y = e.clientY;
  },opts);
  view.addEventListener('lostpointercapture', () => { drag = null; },opts);
  loadArt();
  return () => { stopFrame(); listeners.abort(); };
}
