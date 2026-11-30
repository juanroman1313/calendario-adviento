function gamePage(host, day, title, contents) {
  host.innerHTML = `<section class="little-game"><p class="door-kicker">${day} de diciembre</p>
    <h2 id="door-title" class="dialog-heading">${title}</h2>${contents}</section>`;
  return selector => host.querySelector(selector);
}

function bindListeningKeys(field, listen, clue) {
  field.addEventListener('keydown', event => {
    if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    if (!event.repeat) (event.key === 'ArrowUp' ? listen : clue).click();
  });
}

function renderTowel(host) {
  const get = gamePage(host, 2, '¿Me pasas la toalla?', `
    <div class="bath-scene" role="img" aria-label="Una toalla blanca con una franja amarilla ancha, un cesto a la izquierda y mi mano asomando por la cortina de la ducha">
      <img src="recuerdos/bano-toalla.webp?v=cesto" alt=""><i class="flying-towel"></i>
    </div>
    <div class="throw-controls">
      <div><p class="throw-label">Fuerza del lanzamiento</p>
        <div class="throw-meter" aria-hidden="true"><i class="throw-zone"></i><b></b></div></div>
      <button class="action throw-button" type="button" aria-keyshortcuts="Space">Preparar lanzamiento</button>
    </div>
    <p class="play-message" role="status">Pulsa cuando la aguja entre en la franja verde.</p>`);
  const scene = get('.bath-scene'), towel = get('.flying-towel');
  const button = get('.throw-button'), needle = get('.throw-meter b'), zone = get('.throw-zone');
  const message = get('.play-message');
  const events = new AbortController();
  const start = { x: 12.4, y: 75.1 }, hand = { x: 69.7, y: 50.6 };
  const target = (hand.x - start.x) / 78;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let state = 'ready', power = 0, elapsed = 0, previous = 0, frame = 0, misses = 0;
  let margin = .075;
  function position(x, y, rotation) {
    towel.style.left = x + '%';
    towel.style.top = y + '%';
    towel.style.transform = `translate(-50%, -50%) rotate(${rotation}deg)`;
  }
  function setZone() {
    margin = Math.min(.14, .075 + misses * .011);
    zone.style.left = (target - margin) * 100 + '%';
    zone.style.width = 200 * margin + '%';
  }
  function landed(hit) {
    state = hit ? 'won' : 'ready';
    button.disabled = false;
    button.textContent = hit ? 'Volver a jugar' : 'Probar otra vez';
    message.classList.toggle('note-message', hit);
    message.textContent = hit ? 'Me siento muy querido por ti, aunque a veces se me olviden cosas o te saque de quicio, te amo con toda mi alma y quiero que seas mi esposa cuanto antes'
      : power < target ? 'Se ha quedado en la alfombrilla. Tira un poco más fuerte.'
        : '¡Por encima de mi mano! Prueba con menos fuerza.';
    if (!hit) { misses++; setZone(); }
    if (document.activeElement === document.body || document.activeElement === host.closest('dialog')) {
      button.focus({preventScroll:true});
    }
  }
  function animate(now) {
    elapsed += Math.min(48, Math.max(0, now - (previous || now)));
    previous = now;
    if (state === 'aiming') {
      power = 1 - Math.abs(elapsed / (reduced ? 2100 : 1300) % 2 - 1);
      needle.style.left = power * 100 + '%';
    } else if (state === 'flying') {
      const t = Math.min(1, elapsed / (reduced ? 180 : 780));
      const hit = Math.abs(power - target) <= margin;
      const endX = hit ? hand.x : start.x + 78 * power;
      const endY = hit ? hand.y : 89;
      position(start.x + (endX - start.x) * t,
        start.y + (endY - start.y) * t - (reduced ? 0 : 96 * t * (1-t)), reduced ? 0 : -15 + 145 * t);
      if (t === 1) { landed(hit); return; }
    } else return;
    frame = requestAnimationFrame(animate);
  }
  function act() {
    if (state === 'won') { misses = 0; setZone(); }
    if (state === 'aiming') {
      state = 'flying'; button.disabled = true;
      button.textContent = 'En el aire'; message.textContent = '';
    } else if (state !== 'flying') {
      state = 'aiming'; power = 0; needle.style.left = '0%';
      button.textContent = 'Lanzar la toalla';
      message.classList.remove('note-message');
      message.textContent = 'Espera a la franja verde y pulsa para lanzar.';
      position(start.x, start.y, -12);
    } else return;
    elapsed = previous = 0;
    cancelAnimationFrame(frame); frame = requestAnimationFrame(animate);
  }
  setZone(); position(start.x, start.y, -12);
  button.addEventListener('click', act, {signal:events.signal});
  host.addEventListener('keydown', event => {
    if (event.code !== 'Space' || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    if (!event.repeat && !button.disabled) button.click();
  }, {signal:events.signal});
  scene.addEventListener('click', () => { if (state === 'aiming') act(); }, {signal:events.signal});
  return () => { events.abort(); cancelAnimationFrame(frame); };
}
