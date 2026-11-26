// La fase se mide desde el inicio del recorte que reproduce el juego.
const concertSong = {
  title: 'Pa ti toa · Ana Mena y Lola Índigo',
  file: 'audio/concierto.mp3',
  beat: 60 / 115,
  firstBeat: 0,
};

function concertSteps(song) {
  // Cada grupo es un compás. Los espacios dejan respirar el paso anterior.
  const bars = [
    '0.3.', '1.2.', '0.13', '2.3.',
    '3.0.', '2.1.', '3.20', '1.0.',
    '012.', '3.2.', '321.', '0.1.',
    '0.23', '3.10', '123.', '0.3.',
    '1..2',
  ];
  return bars.flatMap((bar, index) => Array.from(bar, (lane, beat) =>
    lane === '.' ? [] : [{
      time: song.firstBeat + (4 + index * 4 + beat) * song.beat,
      lane: Number(lane),
    }]
  ).flat());
}

function renderConcert(host, memoryDescription) {
  const arrows = ['←', '↓', '↑', '→'];
  const names = ['Izquierda', 'Abajo', 'Arriba', 'Derecha'];
  const keys = ['ArrowLeft', 'ArrowDown', 'ArrowUp', 'ArrowRight'];
  host.innerHTML = `
    <article class="concert">
      <p class="door-kicker">9 de diciembre</p>
      <h2 class="dialog-heading" id="door-title">Lola Índigo</h2>
      <p class="dance-song"></p>
      <div class="dance-game">
        <div class="dance-display">
          <canvas class="dance-stage" width="760" height="218" role="img"
            aria-label="Bailamos delante de los arcos iluminados del concierto"></canvas>
          <div class="dance-strip"><span class="dance-call"></span><span class="dance-score">0 aciertos</span></div>
          <div class="dance-board" aria-hidden="true">
            ${arrows.map((arrow, lane) => `<div class="dance-lane lane-${lane}"><span class="dance-target">${arrow}</span></div>`).join('')}
          </div>
        </div>
        <div class="dance-pads" role="group" aria-label="Pasos de baile">
          ${names.map((name, lane) => `<button class="dance-pad lane-${lane}" type="button" aria-label="${name}"><span aria-hidden="true">${arrows[lane]}</span></button>`).join('')}
        </div>
      </div>
      <div class="dance-memory" hidden>
        <span class="art art--lola" role="img"></span>
        <p class="dance-result"></p>
      </div>
      <div class="dance-footer">
        <p class="dance-instructions">Cuando una flecha llegue al círculo, pulsa esa tecla o tócala abajo.</p>
        <button type="button" class="action dance-toggle">Bailar</button>
      </div>
      <p class="dance-status" role="status"></p>
      <audio preload="metadata"></audio>
    </article>`;
  const find = selector => host.querySelector(selector);
  const canvas = find('.dance-stage');
  const board = find('.dance-board');
  const lanes = Array.from(board.children);
  const pads = Array.from(host.querySelectorAll('.dance-pad'));
  const toggle = find('.dance-toggle');
  const audio = find('audio');
  const call = find('.dance-call');
  const score = find('.dance-score');
  const message = find('.dance-status');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  find('.dance-song').textContent = concertSong.title;
  find('.dance-memory .art').setAttribute('aria-label', memoryDescription);
  const events = new AbortController();
  const listener = { signal: events.signal };
  const steps = concertSteps(concertSong);
  const hitWindow = Math.min(.205, concertSong.beat * .44);
  const travel = Math.max(1.35, 3 * concertSong.beat);
  let state = 'ready', frame = 0, playbackRequest = 0, hits = 0, combo = 0, best = 0;
  let lastHit = -10, lastLane = -1, feedbackUntil = -1;
  let targetY = 0;

  function measure() {
    targetY = lanes[0].querySelector('.dance-target').offsetTop +
      lanes[0].querySelector('.dance-target').offsetHeight / 2;
  }
  function reset() {
    find('.dance-game').hidden = false;
    find('.dance-memory').hidden = true;
    find('.dance-instructions').hidden = false;
    hits = combo = best = 0;
    lastHit = feedbackUntil = -10;
    lastLane = -1;
    for (const step of steps) {
      step.done = false;
      step.node?.remove();
      step.node = null;
    }
    audio.currentTime = 0;
    score.textContent = '0 aciertos';
    measure();
  }
  function feedback(text, time) {
    call.textContent = text;
    feedbackUntil = time + .55;
  }
  function finish() {
    if (state !== 'playing') return;
    state = 'finished';
    audio.pause();
    cancelAnimationFrame(frame);
    find('.dance-game').hidden = true;
    find('.dance-instructions').hidden = true;
    find('.dance-memory').hidden = false;
    const result = `${hits} de ${steps.length} pasos a tiempo. Mejor racha: ${best}.`;
    find('.dance-result').textContent = result;
    message.textContent = 'Fin del baile. ' + result;
    toggle.textContent = 'Volver a bailar';
    toggle.focus({ preventScroll: true });
  }
  function tick() {
    if (state !== 'playing') return;
    const time = audio.currentTime;
    for (const step of steps) {
      if (step.done) continue;
      const remaining = step.time - time;
      if (remaining > travel) break;
      if (remaining < -hitWindow) {
        step.done = true;
        step.node?.remove();
        combo = 0;
        feedback('Se pasó', time);
        continue;
      }
      if (!step.node) {
        step.node = document.createElement('span');
        step.node.className = 'dance-note';
        step.node.textContent = arrows[step.lane];
        lanes[step.lane].append(step.node);
      }
      const y = targetY - (targetY + 26) * remaining / travel;
      step.node.style.transform = `translate(-50%, ${y}px) translateY(-50%)`;
    }
    if (time > feedbackUntil) {
      const untilFirst = Math.ceil((steps[0].time - time) / concertSong.beat);
      call.textContent = untilFirst > 0 ? `Prepárate · ${Math.min(4, untilFirst)}` : combo > 1 ? `${combo} seguidas` : '';
    }
    const phase = Math.max(0, (time - concertSong.firstBeat) / concertSong.beat);
    const accent = Math.max(0, 1 - (time - lastHit) / (.92 * concertSong.beat));
    drawConcertStage(canvas, reduced.matches ? 0 : phase, lastLane, reduced.matches ? 0 : accent);
    frame = requestAnimationFrame(tick);
  }
  function press(lane) {
    if (state !== 'playing' || audio.paused || audio.readyState < 2) return;
    const time = audio.currentTime;
    const near = steps.find(step => !step.done && step.lane === lane && Math.abs(step.time - time) <= hitWindow);
    pads[lane].animate?.([{ filter: 'brightness(1.4)' }, { filter: 'brightness(1)' }], 120);
    if (!near) { combo = 0; feedback('Fuera de tiempo', time); return; }
    near.done = true;
    near.node?.remove();
    hits++;
    combo++;
    best = Math.max(best, combo);
    lastLane = lane;
    lastHit = time;
    score.textContent = hits === 1 ? '1 acierto' : `${hits} aciertos`;
    feedback(Math.abs(near.time - time) <= .09 ? '¡Clavado!' : '¡Bien!', time);
  }
  function pause() {
    if (state !== 'playing' && state !== 'loading') return;
    playbackRequest++;
    state = 'paused';
    audio.pause();
    cancelAnimationFrame(frame);
    toggle.textContent = 'Seguir bailando';
    call.textContent = 'En pausa';
    message.textContent = 'Baile en pausa.';
  }
  function failed() {
    if (state === 'closed') return;
    state = 'error';
    cancelAnimationFrame(frame);
    audio.pause();
    toggle.textContent = 'Reintentar';
    call.textContent = '';
    message.textContent = 'La canción no se ha podido cargar. Pulsa Reintentar.';
  }
  async function start() {
    if (state === 'playing' || state === 'loading') { pause(); return; }
    if (state === 'error') audio.load();
    if (state !== 'paused') reset();
    const request = ++playbackRequest;
    measure();
    state = 'loading';
    call.textContent = 'Preparando música…';
    message.textContent = '';
    toggle.textContent = 'Pausar';
    try {
      await audio.play();
      if (state !== 'loading' || request !== playbackRequest) return;
      state = 'playing';
      tick();
    } catch (error) {
      if (state === 'loading' && request === playbackRequest && error.name !== 'AbortError') failed();
    }
  }
  pads.forEach((pad, lane) => {
    pad.addEventListener('pointerdown', event => {
      if (event.button === 0) { event.preventDefault(); press(lane); }
    }, listener);
    pad.addEventListener('click', event => { if (!event.detail) press(lane); }, listener);
  });
  document.addEventListener('keydown', event => {
    const lane = keys.indexOf(event.key);
    if (lane < 0 || state !== 'playing' || event.ctrlKey || event.altKey || event.metaKey) return;
    event.preventDefault();
    if (!event.repeat) press(lane);
  }, listener);
  toggle.addEventListener('click', start, listener);
  audio.addEventListener('ended', finish, listener);
  audio.addEventListener('error', failed, listener);
  audio.addEventListener('pause', () => { if (!audio.ended && audio.paused) pause(); }, listener);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }, listener);
  window.addEventListener('pagehide', pause, listener);
  const observer = new ResizeObserver(measure);
  observer.observe(board);
  audio.src = concertSong.file;
  call.textContent = '¿Bailamos?';
  calendarFaces.image.addEventListener('load', () => {
    if (state === 'ready') drawConcertStage(canvas, 0, -1, 0);
  }, { once: true, signal: events.signal });
  drawConcertStage(canvas, 0, -1, 0);
  return () => {
    state = 'closed';
    events.abort();
    cancelAnimationFrame(frame);
    observer.disconnect();
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
  };
}

function drawConcertStage(canvas, beat, direction, accent) {
  const ctx = canvas.getContext('2d');
  const w = 380, h = 109;
  ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
  ctx.lineCap = ctx.lineJoin = 'round';
  const backdrop = ctx.createLinearGradient(0, 0, 0, h);
  backdrop.addColorStop(0, '#211329');
  backdrop.addColorStop(.66, '#5f324c');
  backdrop.addColorStop(1, '#2a192c');
  ctx.fillStyle = backdrop;
  ctx.fillRect(0, 0, w, h);

  function path(points, color, width) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    if (width) { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke(); }
    else { ctx.closePath(); ctx.fillStyle = color; ctx.fill(); }
  }
  function oval(x, y, rx, ry, fill) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
    ctx.fillStyle = fill; ctx.fill();
  }
  for (let i = 0; i < 4; i++) {
    const x = 15 + i * 89;
    ctx.beginPath(); ctx.moveTo(x, 80); ctx.lineTo(x, 49);
    ctx.bezierCurveTo(x, 2, x + 81, 2, x + 81, 49);
    ctx.lineTo(x + 81, 80);
    ctx.strokeStyle = '#75465d'; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = '#e3b394'; ctx.lineWidth = 1.2; ctx.stroke();
  }
  for (const x of [39, 124, 256, 341]) {
    const spread = (x < 190 ? 1 : -1) * (23 + Math.sin(beat * Math.PI / 8) * 9);
    path([[x-2,7],[x+2,7],[x+spread+26,84],[x+spread-18,84]], '#f6bb9c13');
    oval(x, 7, 3.2, 1.6, '#ffe7ae');
  }
  ctx.fillStyle = '#321e35'; ctx.fillRect(0, 80, w, 29);
  for (let x = -70; x < 480; x += 44)
    path([[190 + (x - 190) * .68, 80],[x, h]], '#643650', .8);
  path([[0,91],[w,91]], '#643650', .8);
  path([[0,104],[w,104]], '#643650', .8);

  function dancer(x, longHair) {
    const rhythm = Math.sin(beat * Math.PI);
    const bounce = (1 - Math.cos(beat * Math.PI * 2)) * 1.6;
    const side = direction === 0 ? -1 : direction === 3 ? 1 : 0;
    const dip = direction === 1 ? accent * 5 : 0;
    const up = direction === 2 ? accent * 9 : 0;
    const sway = rhythm * 3 + side * accent * 7;
    const hip = [sway * .65, -30 + bounce + dip - up * .24];
    const chest = [sway, hip[1] - 17];
    const skin = longHair ? '#ecaf94' : '#d6a080';
    const shirt = longHair ? '#312331' : '#88928c';
    const jeans = longHair ? '#454050' : '#443648';
    ctx.save(); ctx.translate(x, 101);
    ctx.scale(longHair ? 1.22 : 1.28, longHair ? 1.22 : 1.28);
    oval(0, 1, 19, 2.5, '#1d1526');
    for (const s of [-1, 1]) {
      const lift = Math.max(0, rhythm * s) * 4 + (side === s ? accent * 5 : 0);
      const foot = [s * (9 + lift), -2 - lift];
      const knee = [hip[0] + s * 6.5 + rhythm * 2, -15 + dip];
      const thigh = hip[0] + s * 3.5;
      path([[thigh-4,hip[1]-1],[thigh+4,hip[1]-1],[knee[0]+3.2,knee[1]],
        [foot[0]+2.3,foot[1]],[foot[0]-2.4,foot[1]],[knee[0]-2.9,knee[1]+1]], jeans);
      path([[thigh+s*2.3,hip[1]+5],[knee[0]+s*2,knee[1]],[foot[0]+s*.9,foot[1]-1]], '#59505d', .65);
      ctx.save(); ctx.translate(...foot); ctx.scale(s,1);
      path([[-2.5,-.6],[1.8,-1.5],[3,.1],[5.3,.9],[5.5,2.3],[-2.7,2.3]], '#c2afa5');
      path([[-2.5,2.4],[5.4,2.3]], '#eedbc3', .85);
      ctx.restore();
    }
    for (const s of [-1, 1]) {
      const raise = up + (side === s ? accent * 7 : 0) + (longHair === (s === 1) ? 4 : -3);
      const shoulder = [chest[0] + s * 6, chest[1]+2];
      const elbow = [chest[0]+s*(13 + accent * 2), chest[1]+6-raise*.45];
      const wrist = [chest[0]+s*(15 + accent * 5 + rhythm * 2), chest[1]-(s*rhythm*5)-raise];
      path([shoulder, elbow], skin, 4.6);
      path([elbow, wrist], skin, 3.4);
      if (!longHair) path([shoulder, [shoulder[0]+s*4.2,shoulder[1]+2.5]], shirt, 6.5);
      oval(wrist[0],wrist[1]-.4,1.9,2.2,skin);
      path([[wrist[0]-s,wrist[1]],[wrist[0]-s*2.2,wrist[1]-1.3]], skin, 1.5);
    }
    const [cx, cy] = chest;
    path([[cx-6.6,cy+1],[cx-2.7,cy-.8],[cx+2.7,cy-.8],[cx+6.6,cy+1],
      [cx+7.3,cy+8],[hip[0]+6.6,hip[1]+2],[hip[0]-6.8,hip[1]+2],[cx-7.3,cy+8]], shirt);
    if (longHair) {
      path([[cx-6,cy+1],[cx-2.4,cy],[cx+2.4,cy],[cx+6,cy+1],[cx+4,cy+4],
        [cx+.6,cy+5],[cx-4,cy+4]], skin);
    } else {
      path([[cx-3.5,cy],[cx+3,cy],[cx,cy+7]], skin);
      path([[cx-3.5,cy-1],[cx-5,cy+1],[cx-3.6,cy+6],[cx,cy+5]], '#68746f');
      path([[cx+3,cy-1],[cx+5.5,cy+1],[cx+4,cy+6],[cx,cy+5]], '#a9b2a8');
      path([[cx,cy+7],[hip[0]+.4,hip[1]+1]], '#63716a', .65);
      for (const h of [9,14]) oval(cx+.5,cy+h,.55,.55,'#e1d9c8');
    }
    const head = [chest[0],chest[1]-10];
    path([[head[0],head[1]+4],[chest[0],chest[1]]], skin, 4.5);
    if (calendarFaces.draw(ctx, 'lola', longHair, cx, cy-2.6, longHair ? 18 : 18.5)) {
      ctx.restore();
      return;
    }
    oval(...head,5.9,7.4,skin);
    const [hx,hy] = head;
    if (longHair) {
      path([[hx-6,hy+1],[hx-7,hy-5],[hx-3,hy-9],[hx+3,hy-9],
        [hx+7,hy-5],[hx+7,hy+4],[hx+3,hy-4],[hx,hy-6],[hx-3,hy-2]], '#79404a');
    } else {
      path([[hx-6,hy+1],[hx-6.8,hy-6],[hx-4,hy-9],[hx-1,hy-8.6],
        [hx+1,hy-10],[hx+6,hy-7],[hx+6,hy-3],[hx+3,hy-5],[hx-3,hy-4]], '#ebd9b5');
    }
    for (const s of [-1,1]) oval(hx+s*2.2,hy, .65,.85,'#472b33');
    path([[hx-1.4,hy+3.1],[hx,hy+3.7],[hx+1.5,hy+3]], longHair ? '#8e444b' : '#935b50', .8);
    ctx.restore();
  }
  dancer(158, false);
  dancer(221, true);
}
