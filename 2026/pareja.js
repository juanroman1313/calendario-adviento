// Cada celda utiliza la barbilla como punto de anclaje, incluida la melena.
const calendarFaces = (() => {
  const image = new Image();
  image.src = 'recuerdos/caras.webp?v=dibujos2';
  function draw(ctx, scene, her, x, chinY, height) {
    if (!image.complete || !image.naturalWidth) return false;
    const size = 192;
    const scale = height / 112;
    ctx.drawImage(image, her ? 0 : size, scene === 'malaga' ? 0 : size, size, size,
      x - 96 * scale, chinY - 132 * scale, size * scale, size * scale);
    return true;
  }
  return { image, draw };
})();

// Coordenadas de los retratos respecto a la cadera. Las manos y los pies
// se dibujan aparte para conservar el contacto durante la zancada.
const drawMarketCouple = (() => {
  const ink = '#322730';
  const skin = '#e8b599';
  const shadowSkin = '#cb9179';
  const charcoal = '#292832';
  const jacket = '#373740';
  const sole = '#d8c6ae';

  function stroke(ctx, points, color, width) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function portrait(her) {
    const tile = document.createElement('canvas');
    tile.width = 52 * 3;
    tile.height = 80 * 3;
    const ctx = tile.getContext('2d');
    ctx.scale(3, 3);
    ctx.translate(25, 71);
    ctx.lineJoin = ctx.lineCap = 'round';
    function paint(d, fill, edge = ink, weight = 1.2) {
      const path = new Path2D(d);
      if (fill) { ctx.fillStyle = fill; ctx.fill(path); }
      if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = weight; ctx.stroke(path); }
    }
    if (her) {
      if (!calendarFaces.image.naturalWidth)
        paint('M-12 -27 Q-17 -43 -11 -53 Q-7 -64 4 -63 Q18 -63 17 -48 Q18 -35 21 -28 Q16 -24 9 -29 Q1 -23 -12 -27Z', '#855d55');
      paint('M-6 -34 Q-14 -33 -14 -23 L-10 -13 L-12 0 Q-4 4 10 1 L12 -19 Q11 -30 5 -33Z', charcoal);
      paint('M-8 -8 Q-1 -6 6 -9 M-10 -1 Q-2 1 8 -1', null, '#55505a', 1.1);
    } else {
      paint('M-7 -37 Q-13 -36 -17 -29 L-13 -12 L-14 1 Q-5 4 13 1 L14 -22 Q13 -32 7 -34Z', jacket);
      paint('M-10 -31 Q-10 -44 -1 -40 L8 -34 L4 -26 Q-6 -25 -10 -31Z', '#25242b');
      paint('M0 -34 L10 -36 L9 -28Z', '#f6e8d6');
      paint('M3 -26 Q7 -17 6 1 M-10 -7 L-5 -11', null, '#68616a', 1.3);
      for (const y of [-20, -11, -3]) {
        ctx.fillStyle = '#dacbb6'; ctx.beginPath(); ctx.arc(7, y, 1.1, 0, 2*Math.PI); ctx.fill();
      }
    }
    // Cuello, mandíbula y nariz en tres cuartos.
    paint('M-5 -45 L6 -44 L6 -34 Q4 -30 1 -30 L-5 -34Z', shadowSkin);
    if (calendarFaces.draw(ctx, 'malaga', her, 1, her ? -34 : -37, her ? 27 : 29))
      return tile;
    ctx.translate(0, her ? 0 : -4);
    paint(her
      ? 'M-9 -49 Q-10 -58 1 -59 Q12 -61 15 -53 L15 -49 Q16 -46 17 -45 L15 -44 Q15 -38 9 -36 Q3 -34 -4 -39 L-8 -43Z'
      : 'M-10 -51 Q-11 -61 1 -61 Q13 -62 16 -54 L16 -49 L19 -45 L16 -44 Q16 -38 10 -36 Q5 -34 -2 -38 Q-8 -41 -9 -46Z', skin);
    if (!her) paint('M0 -40 Q5 -36 10 -37 Q14 -38 16 -41 Q15 -37 10 -35.8 Q5 -34 -1 -38Z', '#b98471', null);
    paint('M4 -51 Q6 -52.5 9 -51.6 M12.5 -52 Q14 -52.7 15 -52', null, her ? '#63433f' : '#493935', 1.4);
    paint('M5.5 -48.6 Q7 -49.6 8 -48.6 M13 -49 L14.3 -49', null, '#352a2a', 1.3);
    paint('M11 -48 L12.1 -45.4 L10.8 -45', null, '#bb8067', .9);
    paint(her ? 'M6 -41.8 Q9 -40.1 13 -42.5 Q11 -39.1 8 -40.1Z' : 'M7 -41 Q10 -39.5 13 -42', her ? '#852e42' : null, her ? '#803448' : '#804e46', 1);
    if (her) {
      paint('M-12 -26 Q-17 -36 -14 -50 Q-12 -63 1 -63 Q10 -65 15 -57 Q8 -59 5 -57 Q2 -52 -3 -49 Q-6 -45 -5 -36 Q-4 -30 -1 -26 Q-7 -26 -9 -31 L-8 -25Z', '#946d5e');
      paint('M3 -60 Q-9 -59 -10 -47 Q-12 -38 -9 -32', null, '#c2957d', 1.8);
      paint('M-13 -38 Q-12 -30 -8 -26 M-6 -34 Q-5 -29 -2 -27', null, '#ba8290', 1.9);
    } else {
      paint('M-10 -45 Q-15 -50 -12 -56 L-14 -55 Q-13 -62 -5 -64 L-8 -66 Q0 -68 7 -64 Q13 -64 16 -59 L17 -56 Q13 -57 10 -54 L11 -57 Q6 -53 1 -53 L3 -56 Q-4 -54 -6 -49 L-7 -44Z', '#493a33');
      paint('M-10 -58 Q-5 -63 2 -62 M-3 -58 Q3 -62 8 -60', null, '#735949', 1.35);
    }
    return tile;
  }

  // Un pie apoyado retrocede mientras el escenario avanza. El otro pasa
  // por detrás, se levanta y vuelve a adelantar la cadera.
  const step = [[14,0],[2,0],[-10,0],[-17,-5],[-16,-16],[-4,-22],[9,-17],[17,-8]];
  function leg(ctx, x, hipY, phase, near, her, moving, tuck) {
    const frame = phase * step.length;
    const a = step[Math.floor(frame) % step.length];
    const b = step[(Math.floor(frame) + 1) % step.length];
    const mix = frame % 1;
    const standing = near ? 5 : -6;
    const strideX = moving ? a[0] + (b[0]-a[0])*mix : standing;
    const strideY = moving ? a[1] + (b[1]-a[1])*mix : 0;
    const forward = near === her;
    const ankle = [x + strideX*(1-tuck) + (forward ? 14 : -17)*tuck,
      -4 + strideY*(1-tuck) - (forward ? 12 : 19)*tuck];
    const dx = ankle[0]-x, dy = ankle[1]-hipY;
    const reach = Math.hypot(dx, dy);
    const bend = moving ? Math.sqrt(Math.max(0, 21*21 - reach*reach/4)) : 1.8;
    const knee = [x+dx/2 + bend*dy/reach, hipY+dy/2 - bend*dx/reach];
    const legColor = near ? (her ? '#403841' : '#464650') : '#292732';
    stroke(ctx, [[x,hipY],knee], legColor, her ? 8 : 9.2);
    stroke(ctx, [knee,ankle], legColor, her ? 6.5 : 7.2);
    ctx.save();
    ctx.translate(...ankle);
    ctx.rotate(Math.max(0, -strideX/35)*(moving ? 1 : 0)*(1-tuck) + (forward ? -.1 : .42)*tuck);
    stroke(ctx, [[-1,-1],[1,0.6],[7,1.5]], near ? '#3a3037' : '#302831', 5);
    stroke(ctx, [[-3,2.2],[0,3],[8,3]], near ? sole : '#998779', 1.9);
    ctx.restore();
  }

  function meshSleeve(ctx, start, end) {
    const length = Math.hypot(end[0]-start[0], end[1]-start[1]);
    ctx.save();
    ctx.translate(...start);
    ctx.rotate(Math.atan2(end[1]-start[1], end[0]-start[0]));
    stroke(ctx, [[0,0],[length,0]], '#c6a08e', 5.8);
    ctx.beginPath(); ctx.roundRect(-2.9,-2.9,length+5.8,5.8,2.9); ctx.clip();
    for (let i = -6; i < length + 5; i += 4.8) {
      stroke(ctx, [[i,-3],[i+4.8,3]], charcoal, 1.1);
      stroke(ctx, [[i,3],[i+4.8,-3]], charcoal, 1.1);
    }
    ctx.restore();
  }

  let portraits;
  calendarFaces.image.addEventListener('load', () => { portraits = null; }, { once: true });
  return function draw(ctx, x, ground, distance, lift, running) {
    portraits ??= [portrait(true), portrait(false)];
    const cycle = (distance % 96)/96;
    const tuck = Math.min(1,lift/54);
    const rise = running ? (1-Math.cos(cycle*4*Math.PI))*1.35*(1-tuck) : 0;
    const hip = -39-rise;
    ctx.save();
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.translate(x,ground);
    const shadowSize = 1-.26*tuck;
    ctx.fillStyle = 'rgba(56,36,47,.46)';
    ctx.beginPath(); ctx.ellipse(23,2.8,42*shadowSize,4.4*shadowSize,0,0,Math.PI*2); ctx.fill();
    ctx.translate(0,-lift);
    const grip = [25,hip-12-4*tuck];
    for (const [index, center] of [4,49].entries()) {
      const her = index === 0;
      const phase = (cycle + (her ? 0 : .36)) % 1;
      const hipY = hip + (her ? 1 : -2);
      const swing = running ? Math.sin(phase*2*Math.PI)*(1-tuck) : 0;
      leg(ctx,center-3,hipY,(phase+.5)%1,false,her,running,tuck);
      leg(ctx,center+2,hipY,phase,true,her,running,tuck);
      // El brazo libre se ve por detrás del tronco, flexionado al correr.
      const shoulder = [center+(her ? -7 : 7),hipY-25];
      const elbow = [center+(her ? -13 : 12)+swing*5,hipY-10-4*tuck];
      const hand = running
        ? [elbow[0]+(her ? -2 : 9)+swing*3,elbow[1]-7-5*tuck]
        : [elbow[0]+2,elbow[1]+8];
      stroke(ctx,[shoulder,elbow,hand],her ? '#53444b' : '#292832',7.5);
      stroke(ctx,[hand,[hand[0]+2,hand[1]-1]],shadowSkin,4.6);
      ctx.drawImage(portraits[index],center-25,hipY-71,52,80);
    }
    // Los dos antebrazos terminan en el mismo punto, también en el aire.
    const shoulder = [11,hip-25], elbow = [14,hip-12], wrist = [grip[0]-3,grip[1]];
    meshSleeve(ctx,shoulder,elbow);
    meshSleeve(ctx,elbow,wrist);
    stroke(ctx,[[9,hip-27],[12,hip-22]],charcoal,7.4);
    stroke(ctx,[[42,hip-29],[39,hip-16],[29,grip[1]]],ink,9.2);
    stroke(ctx,[[42,hip-29],[39,hip-16],[29,grip[1]]],jacket,7.2);
    stroke(ctx,[[39,hip-23],[42,hip-22]],'#dbd6cb',1.7);
    stroke(ctx,[[38,hip-20],[41,hip-19]],'#ebe4d7',1.2);
    stroke(ctx,[wrist,[grip[0]+1,grip[1]+1]],skin,5);
    stroke(ctx,[[28.6,grip[1]-.8],[grip[0],grip[1]+.2]],'#dbab8e',4.4);
    ctx.restore();
  };
})();
