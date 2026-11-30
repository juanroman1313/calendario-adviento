function renderMarketRunner(host, onFinish) {
  const narrowScreen = matchMedia('(max-width: 36rem)');
  let width = narrowScreen.matches ? 540 : 720;
  const height = 320;
  const street = 260;
  const playerX = 118;
  const pace = 232;
  const finish = 5150;
  const remarks = ['me gusta eso', 'puta navidad', 'uy que mono', '¿Te lo compro?'];
  const obstacles = [
    { at: 775, type: 'crate', width: 39, height: 33 },
    { at: 1305, type: 'shopper', pose: 0, width: 43, height: 87 },
    { at: 1850, type: 'puddle', width: 65, height: 12 },
    { at: 2380, type: 'shopper', pose: 1, width: 42, height: 85 },
    { at: 2920, type: 'parcel', width: 43, height: 41 },
    { at: 3460, type: 'crate', width: 39, height: 33 },
    { at: 3950, type: 'puddle', width: 68, height: 12 },
    { at: 4480, type: 'shopper', pose: 2, width: 45, height: 91 },
    { at: 4960, type: 'crate', width: 43, height: 36 },
  ];
  const inks = {
    sky: '#293747', horizon: '#414a58', distant: '#4e5661', building: '#6b5c5c',
    road: '#795656', stone: '#a37266', shadow: '#493646', night: '#272833',
    cream: '#ffe8af', light: '#f5ca79', timber: '#895d45', red: '#b95158',
    russet: '#90504c', pine: '#4c6e63',
  };
  const stallColors = [inks.red, inks.pine, inks.russet, '#b4784d'];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  host.innerHTML = `
    <section class="runner" aria-labelledby="door-title">
      <p class="door-kicker">1 de diciembre</p>
      <h2 id="door-title" class="dialog-heading">Nuestra primera cita</h2>
      <p id="runner-instructions" class="runner-instructions">Toca el dibujo para saltar justo antes del obstáculo.</p>
      <div class="runner-stage">
        <div class="runner-world">
          <canvas class="runner-scene" width="${width}" height="${height}" role="img" aria-label="Corremos de la mano por los puestos de Málaga."></canvas>
          <p class="runner-speech" role="status" aria-label="Mi Reina" hidden></p>
        </div>
      </div>
      <div class="runner-controls">
        <div class="runner-progress">
          <progress max="100" value="0" aria-label="Progreso del paseo"></progress>
          <span class="runner-keys">Espacio o ↑</span>
        </div>
        <button class="action runner-action" type="button" aria-describedby="runner-instructions">Empezar</button>
      </div>
      <p class="runner-feedback" role="status"></p>
    </section>
  `;

  const canvas = host.querySelector('canvas');
  const pen = canvas.getContext('2d');
  const action = host.querySelector('.runner-action');
  const bar = host.querySelector('progress');
  const message = host.querySelector('.runner-feedback');
  const speech = host.querySelector('.runner-speech');
  const events = new AbortController();
  const { signal } = events;
  const shoppers = new Image();
  if (!pen) {
    action.disabled = true;
    message.textContent = 'Este navegador no puede mostrar el juego.';
    return () => events.abort();
  }

  let running = false;
  let distance = 0;
  let lift = 0;
  let verticalSpeed = 0;
  let lastFrame;
  let frame;
  let nextRemarkAt = 0;

  function updateSpeech() {
    if (distance >= nextRemarkAt) {
      if (speech.hidden) {
        speech.hidden = false;
        speech.textContent = remarks[Math.floor(Math.random() * remarks.length)];
        nextRemarkAt = distance + pace * (1.9 + Math.random() * .7);
      } else {
        speech.hidden = true;
        nextRemarkAt = distance + pace * (.65 + Math.random() * 1.15);
      }
    }
    if (!speech.hidden) speech.style.bottom = (height - street + 116 + lift) / height * 100 + '%';
  }

  function box(x, y, w, h, fill) {
    pen.fillStyle = fill;
    pen.fillRect(x, y, w, h);
  }

  function ellipse(x, y, rx, ry, fill) {
    pen.beginPath();
    pen.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    pen.fillStyle = fill;
    pen.fill();
  }

  function shape(points, fill) {
    pen.beginPath();
    pen.moveTo(...points[0]);
    for (const point of points.slice(1)) pen.lineTo(...point);
    pen.closePath();
    pen.fillStyle = fill;
    pen.fill();
  }

  function line(points, stroke, weight = 2) {
    pen.beginPath();
    pen.moveTo(...points[0]);
    for (const point of points.slice(1)) pen.lineTo(...point);
    pen.strokeStyle = stroke;
    pen.lineCap = 'round';
    pen.lineJoin = 'round';
    pen.lineWidth = weight;
    pen.stroke();
  }

  function tower(x) {
    box(x, 111, 53, 61, inks.building);
    box(x + 11, 87, 32, 27, inks.building);
    box(x + 20, 69, 15, 20, inks.building);
    shape([[x + 17, 70], [x + 27, 57], [x + 38, 70]], inks.building);
    box(x + 24, 76, 6, 10, inks.horizon);
    for (const offset of [10, 24, 38]) {
      box(x + offset, 124, 5, 21, inks.horizon);
    }
  }

  function marketStall(x, color) {
    box(x + 9, 169, 167, 82, inks.timber);
    box(x + 21, 177, 143, 60, inks.shadow);
    box(x + 22, 178, 141, 25, '#785355');
    box(x + 23, 208, 141, 5, inks.timber);
    for (let i = 0; i < 7; i += 1) {
      const tones = [inks.light, color, '#d2a079'];
      const dx = x + 31 + i * 18;
      const jarHeight = 5 + (i * 3) % 11;
      box(dx, 207 - jarHeight, 9, jarHeight, tones[i % tones.length]);
      box(dx + 1, 205 - jarHeight, 7, 2, inks.cream);
    }
    box(x + 9, 233, 167, 7, inks.light);
    box(x + 9, 240, 167, 11, color);
    shape([[x, 172], [x + 16, 139], [x + 169, 139], [x + 185, 172]], inks.cream);
    for (let i = 0; i < 5; i += 1) {
      const top = x + 16 + i * 31;
      const bottom = x + i * 37;
      shape([[top, 139], [top + 15, 139], [bottom + 18, 172], [bottom, 172]], color);
    }
    box(x, 171, 185, 6, color);
  }

  function decorations() {
    box(0, 0, width, height, inks.sky);
    box(0, 133, width, 127, inks.horizon);
    const skyline = reduceMotion ? 0 : (distance * .14) % 450;
    for (let x = -skyline - 110; x < width + 150; x += 450) {
      box(x, 111, 118, 69, inks.distant);
      box(x + 123, 101, 74, 75, inks.distant);
      box(x + 209, 124, 132, 53, inks.distant);
      box(x + 343, 108, 92, 66, inks.distant);
      tower(x + 229);
      for (let i = 0; i < 10; i += 1) {
        box(x + 15 + 42 * i, 144 - (i % 3) * 8, 5, 7, '#9c826e');
      }
    }
    const marketDistance = distance * (reduceMotion ? .23 : .54);
    const firstStall = Math.floor(marketDistance / 209);
    for (let i = -1; i < 5; i += 1) {
      const x = (firstStall + i) * 209 - marketDistance + 13;
      marketStall(x, stallColors[(firstStall + i + stallColors.length) % stallColors.length]);
    }
    pen.beginPath();
    pen.moveTo(0, 84);
    pen.quadraticCurveTo(width / 2, 156, width, 77);
    pen.strokeStyle = inks.night;
    pen.lineWidth = 2.5;
    pen.stroke();
    for (let x = 23; x < width; x += 41) {
      const t = x / width;
      const y = 84 * (1 - t) ** 2 + 2 * 156 * t * (1 - t) + 77 * t ** 2;
      box(x, y, 2, 4, inks.night);
      ellipse(x + 1, y + 7, 3.2, 4.2, inks.cream);
    }
    box(0, 251, width, 9, inks.light);
    box(0, 256, width, height - 256, inks.road);
    line([[0, 260], [width, 260]], inks.stone, 3);
    for (let i = 0; i < 3; i += 1) {
      for (let x = -(distance % 67) - 25; x < width; x += 67) {
        const left = x + (i % 2) * 24;
        const y = 270 + 17 * i;
        line([[left, y], [left + 17, y], [left + 23, y + 3]], inks.stone, 1.4);
      }
    }
  }


  function drawObstacle(obstacle) {
    const { at, width: w, height: h, type } = obstacle;
    const x = at - distance;
    if (x > width + 3 || x + w < -3) return;
    const y = street - h;
    if (type === 'shopper') {
      ellipse(x + w / 2, street + 1, w * .38, 2.3, inks.shadow);
      if (shoppers.naturalWidth) {
        const cell = shoppers.naturalWidth / 3;
        pen.drawImage(shoppers, obstacle.pose * cell, 0, cell, shoppers.naturalHeight, x, y, w, h);
      } else {
        const cx = x + w / 2;
        const skin = ['#714532','#a36d49','#86543a'][obstacle.pose];
        ellipse(cx, y + h * .15, w * .16, h * .12, skin);
        ellipse(cx + 1, y + h * .08, w * .18, h * .07, '#332a2d');
        box(cx - w * .22, y + h * .27, w * .44, h * .35, '#273449');
        box(cx - w * .09, y + h * .28, w * .07, h * .32, inks.red);
        line([[cx-4,y+h*.6],[cx-6,street-2]],'#273449',7);
        line([[cx+4,y+h*.6],[cx+5,street-2]],'#273449',7);
      }
      return;
    }
    if (type === 'puddle') {
      ellipse(x + w / 2, street - 2, w / 2, h / 2, inks.shadow);
      ellipse(x + w / 2, street - 3, w / 2 - 5, h / 2 - 2, '#607482');
      line([[x + 15, street - 4], [x + w - 18, street - 4]], '#a8bec0', 1.4);
      return;
    }
    box(x - 2, y - 2, w + 4, h + 2, inks.shadow);
    box(x, y, w, h, type === 'crate' ? '#c58d56' : inks.red);
    if (type === 'crate') {
      line([[x + 2, y + 12], [x + w - 2, y + 12]], inks.timber, 2.5);
      line([[x + 3, street - 3], [x + w - 3, y + 2]], inks.timber, 4);
    } else {
      box(x + w / 2 - 3, y, 6, h, inks.cream);
      box(x, y + 8, w, 5, inks.cream);
      line([[x + w / 2 - 10, y - 5], [x + w / 2, y + 2],
        [x + w / 2 + 9, y - 6]], inks.cream, 3.5);
    }
  }

  function locationMarker() {
    const x = finish + playerX + 27 - distance;
    if (x > width) return;
    box(x - 27, 196, 5, 62, inks.cream);
    box(x + 27, 196, 5, 62, inks.cream);
    line([[x - 26, 198], [x - 12, 180], [x + 14, 180], [x + 29, 198]], inks.cream, 4);
    box(x - 18, 183, 39, 20, inks.red);
    for (const offset of [-10, 1, 12]) {
      ellipse(x + offset, 192, 2.8, 4.3, inks.cream);
    }
  }

  function draw() {
    decorations();
    locationMarker();
    obstacles.forEach(drawObstacle);
    drawMarketCouple(pen, playerX, street, distance, lift, running);
  }

  function resizeScene() {
    width = narrowScreen.matches ? 540 : 720;
    speech.style.left = (playerX + 4) / width * 100 + '%';
    const density = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    pen.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    draw();
  }

  function jump() {
    if (running && lift === 0) verticalSpeed = 665;
  }

  function frameStep(timestamp) {
    if (!running) return;
    const seconds = lastFrame === undefined ? 0 : Math.min((timestamp - lastFrame) / 1000, .036);
    lastFrame = timestamp;
    distance += pace * seconds;
    if (verticalSpeed !== 0 || lift > 0) {
      lift = Math.max(0, lift + verticalSpeed * seconds - .5 * 1690 * seconds * seconds);
      verticalSpeed -= 1690 * seconds;
      if (lift === 0 && verticalSpeed < 0) verticalSpeed = 0;
    }
    const progress = Math.min(100, Math.floor(distance / finish * 100));
    if (bar.value !== progress) bar.value = progress;

    const hit = obstacles.find(({ at, width: w, height: h, type }) => {
      const x = at - distance;
      const inset = type === 'shopper' ? w * .23 : 5;
      return x + inset < playerX + 51 && x + w - inset > playerX + 5 && lift < h - 5;
    });
    if (hit) {
      running = false;
      speech.hidden = true;
      message.textContent = hit.type === 'shopper' ? 'Se ha parado delante del puesto. Prueba a saltar un poco antes.' : 'Habéis tropezado.';
      action.textContent = 'Volver a empezar';
      action.focus({ preventScroll: true });
      draw();
      return;
    }
    if (distance >= finish) {
      running = false;
      onFinish();
      return;
    }
    updateSpeech();
    draw();
    frame = requestAnimationFrame(frameStep);
  }

  function start() {
    distance = 0;
    lift = 0;
    lastFrame = undefined;
    verticalSpeed = 0;
    running = true;
    speech.hidden = true;
    nextRemarkAt = pace * (.35 + Math.random() * .55);
    action.textContent = 'Saltar';
    message.textContent = '';
    bar.value = 0;
    draw();
    frame = requestAnimationFrame(frameStep);
  }

  action.addEventListener('click', () => (running ? jump() : start()), { signal });
  host.querySelector('.runner-stage').addEventListener('pointerdown', jump, { signal });
  host.closest('dialog').addEventListener('keydown', event => {
    if (!running || (event.code !== 'Space' && event.key !== 'ArrowUp')) return;
    if (event.code === 'Space' && event.target?.closest('button')) return;
    event.preventDefault();
    if (!event.repeat) jump();
  }, { signal });
  narrowScreen.addEventListener('change', resizeScene, { signal });
  calendarFaces.image.addEventListener('load', draw, { once: true, signal });
  shoppers.addEventListener('load', draw, { once: true, signal });
  shoppers.src = 'recuerdos/peatones-mercado.webp';
  resizeScene();

  return () => {
    running = false;
    cancelAnimationFrame(frame);
    events.abort();
  };
}
