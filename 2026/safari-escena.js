// Coordinates in the habitat are shared by the photograph and its scoring.
const safariWidth = 640, safariHeight = 360;
const safariWorld = { width: 1672, height: 440 };
const safariLenses = [1, 1.5, 2];
const safariStops = [
  {
    name: 'Sabana', animal: 'Jirafa', seconds: 38, film: 6, period: 7.6, floor: 352,
    backdrop: [0, 0, 1672, 310], crops: [[84, 7, 353, 489], [15, 610, 460, 372]],
    goals: [
      { title: 'Las cuatro patas y las dos orejas', hint: 'Encuádrala de pie y deja aire alrededor.', lens: 0 },
      { title: 'Un bocado de hojas', hint: 'Busca a la segunda jirafa. Baja el cuello antes de comer.', lens: 1 },
    ],
  },
  {
    name: 'Bosque de lémures', animal: 'Lémur', seconds: 39, film: 5, period: 5.6, floor: 310,
    backdrop: [0, 315, 1672, 306], crops: [[588, 88, 340, 403], [496, 640, 509, 224]],
    goals: [
      { title: 'La cola de rayas', hint: 'Acércate al primero mientras descansa en el tronco.', lens: 2 },
      { title: 'En pleno salto', hint: 'El segundo se agacha antes de saltar. Síguelo en el aire.', lens: 1 },
    ],
  },
  {
    name: 'Laguna', animal: 'Flamenco', seconds: 40, film: 4, period: 6.4, floor: 337,
    backdrop: [0, 627, 1672, 314], crops: [[1133, 14, 294, 485], [1032, 542, 499, 445]],
    goals: [
      { title: 'Sobre una pata', hint: 'Busca al primero en el agua y encuadra también la pata.', lens: 1 },
      { title: 'Las alas abiertas', hint: 'Sigue al del fondo. Estira el cuello antes de abrir las alas.', lens: 2 },
    ],
  },
];

function safariClamp(value, low, high) {
  return Math.max(low, Math.min(high, value));
}

function safariAnimals(zone, time, seed) {
  const stop = safariStops[zone];
  return stop.goals.map((goal, i) => {
    const cycle = time / stop.period + seed + i * .38;
    const beat = cycle % 1;
    const side = Math.floor(cycle) % 2 ? -1 : 1;
    let x = i ? 1220 : 535;
    let feet = stop.floor - i * 12;
    let width, pose, ready, gesture, flip = false, stretch = 1, lean = 0;
    if (zone === 0) {
      pose = beat > .49 && beat < .85 ? 1 : 0;
      ready = i ? pose === 1 : !pose && beat < .40;
      gesture = pose ? 'Está comiendo' : beat < .40 ? 'Está de pie' : 'Mueve el cuello';
      width = pose ? 181 : 111;
      x += 22 * Math.sin(cycle * Math.PI);
      feet += Math.sin(time * 2) * 1.4;
      if (!pose) {
        const dip = Math.max(0, 1 - Math.abs(beat-.49)/.1);
        stretch -= .14 * dip; lean = .16 * dip;
      }
    } else if (zone === 1) {
      const jump = safariClamp((beat - .47) / .31, 0, 1);
      pose = jump > 0 && jump < 1 ? 1 : 0;
      x += (jump - .5) * 156 * side;
      feet -= 76 * Math.sin(jump * Math.PI);
      flip = side < 0;
      ready = i ? jump > .16 && jump < .86 : !pose && beat < .34;
      gesture = pose ? '¡En el aire!' : beat < .34 ? 'Descansa en la rama' : beat < .47 ? 'Se agacha' : 'Ha aterrizado';
      width = pose ? 137 : 73;
      if (!pose && beat > .34 && beat < .47) stretch -= .23 * Math.sin(Math.PI * (beat - .34) / .13);
    } else {
      pose = beat > .53 && beat < .77 ? 1 : 0;
      ready = i ? pose === 1 : !pose && beat < .38;
      gesture = pose ? 'Tiene las alas abiertas' : beat < .38 ? 'Sobre una pata' : 'Estira el cuello';
      width = pose ? 142 + 8 * Math.cos(beat * 25) : 69;
      x += 36 * Math.sin(cycle * Math.PI * .83);
      feet += Math.sin(time * 2.8 + i) * 2;
      if (!pose && beat > .38 && beat < .53) stretch += .14 * Math.sin(Math.PI * (beat-.38) / .15);
    }
    const crop = stop.crops[pose];
    const height = width * crop[3] / crop[2] * stretch;
    return { x, y: feet - height / 2, width, height, feet, crop, flip, lean, ready, gesture, goal, index: i };
  });
}

function safariCamera(time, zone, panX, panY, zoom) {
  const progress = Math.min(1, time / safariStops[zone].seconds);
  const halfW = safariWidth / (2 * zoom), halfH = safariHeight / (2 * zoom);
  return {
    x: safariClamp(330 + 995 * progress + panX, halfW, safariWorld.width - halfW),
    y: safariClamp(228 + panY, halfH, safariWorld.height - halfH),
    zoom,
  };
}

function safariFrame(animal, camera) {
  return {
    x: (animal.x - camera.x) * camera.zoom,
    y: (animal.y - camera.y) * camera.zoom,
    halfW: animal.width * camera.zoom / 2,
    halfH: animal.height * camera.zoom / 2,
  };
}

function safariBackdrop(ctx, images, zone) {
  ctx.drawImage(images.land, ...safariStops[zone].backdrop, 0, 0, safariWorld.width, safariWorld.height);
}

function safariBranch(ctx, x, y) {
  ctx.lineCap = 'round';
  for (const [color, width] of [['#49382e', 14], ['#8c6746', 9], ['#aa815a', 3]]) {
    ctx.strokeStyle = color; ctx.lineWidth = width;
    ctx.beginPath(); ctx.moveTo(x - 151, y + 10);
    ctx.bezierCurveTo(x - 80, y - 4, x + 12, y + 8, x + 149, y - 5);
    ctx.moveTo(x - 16, y + 4); ctx.quadraticCurveTo(x + 4, y - 13, x + 20, y - 20);
    ctx.stroke();
  }
}

function drawSafariScene(ctx, images, zone, camera, animals, time) {
  ctx.save();
  ctx.translate(safariWidth / 2, safariHeight / 2);
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-camera.x, -camera.y);
  safariBackdrop(ctx, images, zone);
  if (zone === 1) {
    safariBranch(ctx, 535, safariStops[1].floor);
    safariBranch(ctx, 1220, safariStops[1].floor - 12);
  }
  for (const a of animals) {
    ctx.save(); ctx.translate(a.x, a.feet); if (a.flip) ctx.scale(-1, 1);
    if (zone !== 1) {
      ctx.fillStyle = zone === 0 ? '#64522e38' : '#244f5838';
      ctx.beginPath(); ctx.ellipse(0, -1, a.width * .37, 4, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.transform(1, 0, -a.lean, 1, 0, 0);
    ctx.drawImage(images.animals, ...a.crop, -a.width / 2, -a.height, a.width, a.height);
    if (zone === 2) {
      ctx.strokeStyle = '#d2ebd8a8'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(0, 0, 10 + (1 + Math.sin(time * 2)) * 7, 2, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawSafariSelfie(ctx, images, steps, seconds) {
  const bg = safariStops[2].backdrop;
  ctx.drawImage(images.land, 30, bg[1], 640, bg[3], 0, 0, safariWidth, safariHeight);
  const size = 315;
  ctx.drawImage(images.couple, 320, 0, 320, 320, 254, 67, size, size);
  const walking = steps < 10 && seconds > 0;
  const bob = walking ? Math.sin(seconds * 12) * 3 : 0;
  ctx.drawImage(images.couple, 0, 0, 320, 320, -142 + steps * 27.5, 80 + bob, size, size);
}
