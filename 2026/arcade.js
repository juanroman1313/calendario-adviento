// The same controls own the clock, focus and cleanup in both calendar doors.
function arcadeStage(label, width, height, start) {
  return `<div class="arc-stage">
    <canvas width="${width}" height="${height}" role="img" aria-label="${label}"></canvas>
    <div class="arc-curtain"><strong class="arc-result" hidden></strong>
      <button type="button" class="arc-start">${start}</button></div>
    <button type="button" aria-label="Pausar partida" class="arc-pause" hidden>Ⅱ</button>
  </div>`;
}

function arcadeSession(host, get, {reset, step, paint, act, release, keys}) {
  const abort = new AbortController(), opts = {signal:abort.signal};
  const curtain = get('.arc-curtain'), start = get('.arc-start'), pause = get('.arc-pause');
  const result = get('.arc-result'), canvas = get('canvas');
  const dialog = host.closest('dialog');
  get('.arc-readout').append(pause);
  const controls = Array.from(host.querySelectorAll('[data-play]'));
  let mode = 'ready', frame = 0, lastTime = 0, disposed = false;
  function enable(value) { controls.forEach(el => { el.disabled = !value; }); }
  function tick(time) {
    if (mode !== 'playing') return;
    const dt = lastTime ? Math.max(0, Math.min(.08, (time - lastTime) / 1000)) : 0;
    lastTime = time;
    step(dt);
    paint();
    if (mode === 'playing') frame = requestAnimationFrame(tick);
  }
  function overlay(message, button, state) {
    mode = state;
    cancelAnimationFrame(frame);
    release();
    result.textContent = message;
    result.hidden = !message;
    start.textContent = button;
    curtain.hidden = false;
    pause.hidden = true;
    enable(false);
    start.focus({preventScroll:true});
  }
  function suspend() {
    if (mode === 'playing') overlay('En pausa', 'Seguir jugando', 'paused');
  }
  start.addEventListener('click', () => {
    if (mode === 'finished') reset();
    mode = 'playing'; lastTime = 0;
    curtain.hidden = true; pause.hidden = false;
    enable(true); pause.focus({preventScroll:true});
    frame = requestAnimationFrame(tick);
  }, opts);
  pause.addEventListener('click', suspend, opts);
  dialog.addEventListener('keydown', e => {
    if (mode !== 'playing' || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key.toLowerCase() === 'p') { e.preventDefault(); suspend(); return; }
    const action = keys[e.key.toLowerCase()];
    if (!action) return;
    // A focused button retains its normal Space-to-click behaviour.
    if (e.key === ' ' && controls.includes(document.activeElement)) return;
    e.preventDefault();
    if (!e.repeat) act(action, true);
  }, opts);
  dialog.addEventListener('keyup', e => {
    if (keys[e.key.toLowerCase()]) release(keys[e.key.toLowerCase()]);
  }, opts);
  for (const button of controls) {
    const action = button.dataset.play;
    button.addEventListener('pointerdown', e => {
      if (mode !== 'playing' || e.button !== 0) return;
      button.setPointerCapture(e.pointerId);
      act(action, true);
    }, opts);
    button.addEventListener('lostpointercapture', () => release(action), opts);
    button.addEventListener('click', e => {
      if (mode === 'playing' && e.detail === 0) act(action, false);
    }, opts);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) suspend(); }, opts);
  window.addEventListener('blur', suspend, opts);
  enable(false);
  return {
    playing:() => mode === 'playing',
    finish:(title, button) => overlay(title, button, 'finished'),
    onBoardTap(callback) {
      canvas.addEventListener('pointerdown', e => {
        if (mode !== 'playing' || e.button !== 0) return;
        const rect = canvas.getBoundingClientRect();
        callback((e.clientX-rect.left)*canvas.width/rect.width, (e.clientY-rect.top)*canvas.height/rect.height);
      },opts);
    },
    image(path) {
      const img = new Image();
      img.addEventListener('load', () => { if (!disposed) paint(); },opts);
      img.src = 'recuerdos/' + path;
      return img;
    },
    close() { disposed = true; mode = 'closed'; cancelAnimationFrame(frame); release(); abort.abort(); }
  };
}
