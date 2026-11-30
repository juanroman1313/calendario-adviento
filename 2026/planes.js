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
  const passes = [
    { name: 'Desde el cesto', x: 12.4, y: 75.1, speed: 1550, margin: .085 },
    { name: 'Por encima del tendedero', x: 17.5, y: 76, speed: 1420, margin: .072, rack: 43 },
    { name: 'Por debajo de la sábana', x: 28.5, y: 84, speed: 1300, margin: .061, sheet: 48 },
    { name: 'Entre la sábana y el tendedero', x: 8.8, y: 78, speed: 1200, margin: .052, sheet: 33, rack: 48 },
  ];
  const hand = { x: 69.7, y: 50.6 };
  const obstacle = { left: 39, right: 47 };
  const get = gamePage(host, 2, '¿Me pasas la toalla?', `
    <p class="throw-round"><strong></strong><span></span></p>
    <div class="bath-scene" role="img" aria-label="Una toalla blanca con una franja amarilla ancha, un cesto a la izquierda y mi mano asomando por la cortina de la ducha">
      <img src="recuerdos/bano-toalla.webp?v=cesto" alt="">
      <i class="bath-sheet" hidden></i><i class="bath-rack" hidden></i>
      <div class="throw-path"></div><i class="flying-towel"></i>
    </div>
    <div class="throw-height" hidden>
      <span aria-live="polite" aria-atomic="true">Altura <strong></strong></span>
      <button class="text-action" type="button" aria-label="Bajar la trayectoria" aria-keyshortcuts="ArrowDown">↓ Bajar</button>
      <button class="text-action" type="button" aria-label="Subir la trayectoria" aria-keyshortcuts="ArrowUp">↑ Subir</button>
    </div>
    <div class="throw-controls">
      <div><p class="throw-label">Fuerza del lanzamiento</p>
        <div class="throw-meter" aria-hidden="true"><i class="throw-zone"></i><b></b></div></div>
      <button class="action throw-button" type="button" aria-keyshortcuts="Space">Preparar lanzamiento</button>
    </div>
    <p class="play-message" role="status"></p>`);
  const scene = get('.bath-scene'), towel = get('.flying-towel');
  const button = get('.throw-button'), needle = get('.throw-meter b'), zone = get('.throw-zone');
  const message = get('.play-message');
  const path = get('.throw-path'), sheet = get('.bath-sheet'), rack = get('.bath-rack');
  const heightControl = get('.throw-height');
  const [lower, raise] = heightControl.querySelectorAll('button');
  const dots = Array.from({ length: 11 }, () => path.appendChild(document.createElement('i')));
  for (const prop of [sheet, rack]) {
    prop.style.left = obstacle.left + '%';
    prop.style.width = (obstacle.right - obstacle.left) + '%';
  }
  const events = new AbortController();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let passIndex = 0, height = 2, misses = 0;
  let state = 'ready', power = 0, elapsed = 0, previous = 0, frame = 0;
  let pass, target, margin, landingX, caught;

  function pointOnArc(t, endX) {
    const y = pass.y + (hand.y - pass.y) * t - 4 * (8 + 7 * (height - 1)) * t * (1 - t);
    return { x: pass.x + (endX - pass.x) * t, y };
  }
  function position(x, y, rotation) {
    towel.style.left = x + '%';
    towel.style.top = y + '%';
    towel.style.transform = `translate(-50%, -50%) rotate(${rotation}deg)`;
  }
  function updateHeight() {
    get('.throw-height strong').textContent = height + '/5';
    if ((height === 1 && document.activeElement === lower) || (height === 5 && document.activeElement === raise)) {
      button.focus({ preventScroll: true });
    }
    lower.disabled = state !== 'aiming' || height === 1;
    raise.disabled = state !== 'aiming' || height === 5;
    dots.forEach((dot, i) => {
      const point = pointOnArc((i + 1) / (dots.length + 1), hand.x);
      dot.style.left = point.x + '%';
      dot.style.top = point.y + '%';
    });
  }
  function startPass() {
    pass = passes[passIndex];
    target = (hand.x - pass.x) / 78;
    margin = pass.margin + Math.min(misses, 3) * .01;
    zone.style.left = (target - margin) * 100 + '%';
    zone.style.width = 200 * margin + '%';
    get('.throw-round strong').textContent = 'Pase ' + (passIndex + 1) + ' de ' + passes.length;
    get('.throw-round span').textContent = pass.name;
    sheet.hidden = !pass.sheet;
    rack.hidden = !pass.rack;
    if (pass.sheet) sheet.style.height = pass.sheet + '%';
    if (pass.rack) rack.style.top = pass.rack + '%';
    heightControl.hidden = passIndex === 0;
    path.hidden = false;
    state = 'aiming';
    power = 0;
    needle.style.left = '0%';
    updateHeight();
    position(pass.x, pass.y, -12);
    button.textContent = 'Lanzar la toalla';
    message.classList.remove('note-message');
    message.textContent = passIndex === 0 ? 'Lanza cuando la aguja entre en la franja verde.'
      : 'Ajusta los puntos del recorrido y lanza cuando la aguja esté en verde.';
  }
  function landed(problem) {
    button.disabled = false;
    if (problem) {
      state = 'retry';
      misses++;
      button.textContent = 'Repetir este pase';
      message.textContent = problem;
    } else if (passIndex + 1 < passes.length) {
      state = 'caught';
      button.textContent = 'Siguiente pase';
      message.textContent = '¡La tengo! Ahora, ' + passes[passIndex + 1].name.toLocaleLowerCase('es') + '.';
    } else {
      state = 'won';
      button.textContent = 'Volver a jugar';
      message.classList.add('note-message');
      message.textContent = 'Me siento muy querido por ti, aunque a veces se me olviden cosas o te saque de quicio, te amo con toda mi alma y quiero que seas mi esposa cuanto antes';
    }
    if (document.activeElement === document.body || document.activeElement === host.closest('dialog')) {
      button.focus({preventScroll:true});
    }
  }
  function animate(now) {
    elapsed += Math.min(48, Math.max(0, now - (previous || now)));
    previous = now;
    if (state === 'aiming') {
      power = 1 - Math.abs(elapsed / (pass.speed * (reduced ? 1.5 : 1)) % 2 - 1);
      needle.style.left = power * 100 + '%';
    } else if (state === 'flying') {
      const t = Math.min(1, elapsed / (reduced ? 520 : 1050));
      const { x, y } = pointOnArc(t, landingX);
      position(x, y, reduced ? 0 : -15 + 145 * t);
      if (x >= obstacle.left - 1 && x <= obstacle.right + 1) {
        if (pass.sheet && y - 2 <= pass.sheet) { landed('Se ha enganchado en la sábana. Baja la trayectoria.'); return; }
        if (pass.rack && y + 2 >= pass.rack) { landed('Ha dado en el tendedero. Sube la trayectoria.'); return; }
      }
      if (t === 1) {
        const miss = power < target ? 'Se ha quedado corta. Dale un poco más de fuerza.' : '¡Te has pasado de largo! Prueba con menos fuerza.';
        landed(caught ? '' : miss);
        return;
      }
    } else return;
    frame = requestAnimationFrame(animate);
  }
  function act() {
    if (state === 'flying') return;
    if (state === 'aiming') {
      state = 'flying';
      caught = Math.abs(power - target) <= margin;
      landingX = caught ? hand.x : pass.x + 78 * power;
      button.disabled = true;
      lower.disabled = raise.disabled = true;
      path.hidden = true;
      button.textContent = 'En el aire'; message.textContent = '';
    } else {
      if (state === 'won') { passIndex = 0; height = 2; misses = 0; }
      if (state === 'caught') { passIndex++; misses = 0; }
      startPass();
    }
    elapsed = previous = 0;
    cancelAnimationFrame(frame); frame = requestAnimationFrame(animate);
  }
  function changeHeight(step) {
    if (state !== 'aiming' || passIndex === 0) return;
    height = Math.max(1, Math.min(5, height + step));
    updateHeight();
  }
  button.addEventListener('click', act, {signal:events.signal});
  lower.addEventListener('click', () => changeHeight(-1), {signal:events.signal});
  raise.addEventListener('click', () => changeHeight(1), {signal:events.signal});
  host.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (state === 'aiming' && passIndex > 0 && ['ArrowUp', 'ArrowDown'].includes(event.key)) {
      event.preventDefault();
      if (!event.repeat) changeHeight(event.key === 'ArrowUp' ? 1 : -1);
      return;
    }
    if (event.code !== 'Space') return;
    event.preventDefault();
    if (!event.repeat && !button.disabled) button.click();
  }, {signal:events.signal});
  scene.addEventListener('click', () => { if (state === 'aiming') act(); }, {signal:events.signal});
  return () => { events.abort(); cancelAnimationFrame(frame); };
}
