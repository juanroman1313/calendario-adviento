// Coordinates in the habitat are shared by the photograph and its scoring.
const safariWidth = 640, safariHeight = 360;
const safariWorld = { width: 1672, height: 440 };
const safariLenses = [1, 1.5, 2];
const safariStops = [
  {
    name: 'Sabana', animal: 'Jirafa', seconds: 38, film: 6, period: 7.6, floor: 352,
    backdrop: [0, 0, 1672, 310],
    goals: [
      { title: 'Las cuatro patas y las dos orejas', hint: 'Encuádrala de pie y deja aire alrededor.', lens: 0 },
      { title: 'Un bocado de hojas', hint: 'Busca a la segunda jirafa. Baja el cuello antes de comer.', lens: 1 },
    ],
  },
  {
    name: 'Bosque de lémures', animal: 'Lémur', seconds: 39, film: 5, period: 5.6, floor: 310,
    backdrop: [0, 315, 1672, 306],
    goals: [
      { title: 'La cola de rayas', hint: 'Acércate al primero mientras descansa en el tronco.', lens: 2 },
      { title: 'En pleno salto', hint: 'El segundo se agacha antes de saltar. Síguelo en el aire.', lens: 1 },
    ],
  },
  {
    name: 'Laguna', animal: 'Flamenco', seconds: 40, film: 4, period: 6.4, floor: 337,
    backdrop: [0, 627, 1672, 314],
    goals: [
      { title: 'Sobre una pata', hint: 'Busca al primero en el agua y encuadra también la pata.', lens: 1 },
      { title: 'Las alas abiertas', hint: 'Sigue al del fondo. Dispara cuando veas las puntas negras de las dos alas bien extendidas.', lens: 2 },
    ],
  },
];

function safariClamp(value, low, high) {
  return Math.max(low, Math.min(high, value));
}

function safariEase(from, to, phase) {
  const t = safariClamp((phase - from) / (to - from), 0, 1);
  return t * t * (3 - 2 * t);
}

function safariAnimals(zone, time, seed) {
  const stop = safariStops[zone];
  return stop.goals.map((goal, index) => {
    const cycle = time / stop.period + seed + index * .38;
    const beat = cycle % 1;
    const wave = Math.sin(2 * Math.PI * beat);
    const home = index ? 1220 : 535;
    const floor = stop.floor - index * 12;
    let baseX = home, feet = floor, sx = 1, sy = 1, turn = 0, impact = 0;
    let sheet, position, ready, gesture;
    if (zone === 0) {
      const feed = safariEase(.26,.59,beat) * (1-safariEase(.80,.99,beat));
      const nibble = .5 + .5*Math.cos((beat-.60)*67);
      sheet = 'jirafa';
      position = .025*(1+wave)*(1-feed) + feed*(1-.07*nibble);
      ready = index ? feed > .97 : feed < .045;
      gesture = feed > .97 ? 'Está comiendo' : feed < .045 ? 'Está de pie' : 'Mueve el cuello';
    } else if (zone === 1) {
      const direction = Math.floor(cycle) % 2 ? -1 : 1;
      const jump = safariClamp((beat-.405)/.305,0,1);
      const crouch = safariEase(.30,.39,beat)*(1-safariEase(.39,.46,beat));
      impact = safariEase(.69,.725,beat)*(1-safariEase(.725,.80,beat));
      const extension = safariEase(.39,.48,beat)*(1-safariEase(.625,.725,beat));
      const turning = safariEase(.82,.99,beat);
      turn = direction === 1 ? turning : 1-turning;
      const tucked = crouch + impact*.95;
      baseX += (jump-.5)*156*direction;
      feet -= 4*jump*(1-jump)*80;
      sy = 1-.22*tucked;
      sx = (1+.10*tucked)*(1-.56*Math.sin(Math.PI*turning));
      if (extension > 0) {
        sheet = 'salto'; position = extension;
      } else {
        sheet = 'cola';
        const rest = 1-safariEase(.26,.39,beat) + safariEase(.725,.82,beat);
        position = .5 + .5*rest*Math.sin(beat*Math.PI*4);
      }
      ready = index ? jump > .19 && jump < .80 : jump === 0 && beat < .30;
      gesture = jump > 0 && jump < 1 ? '¡En el aire!' : crouch > .1 ? 'Se agacha' : impact > .1 ? 'Ha aterrizado' : 'Descansa en la rama';
    } else if (!index) {
      sheet = 'laguna';
      position = .5 - .5*Math.cos(beat*Math.PI*2);
      ready = position < .39;
      gesture = ready ? 'Sobre una pata' : 'Gira la cabeza';
    } else {
      sheet = 'alas';
      const open = safariEase(.25,.55,beat)*(1-safariEase(.79,.99,beat));
      position = open*(.91+.09*Math.cos((beat-.58)*43));
      sy = 1-.025*(1-open);
      ready = position > .80;
      gesture = ready ? 'Tiene las alas abiertas' : open < .12 ? 'Recoge las alas' : 'Despliega las alas';
    }
    const atlas = safariSheets[sheet];
    const frame = Math.round(safariClamp(position,0,1)*(atlas.bounds.length-1));
    const [left,top,right,bottom] = atlas.bounds[frame];
    const facing = turn < .5 ? 1 : -1;
    const width = (right-left)*sx, height = (bottom-top)*sy;
    const x = baseX + (right+left)*sx*facing/2, y = feet+(top+bottom)*sy/2;
    return {x,y,width,height,baseX,feet,floor,home,sx,sy,turn,sheet,frame,position,impact,beat,ready,gesture,goal,index};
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

function safariLeaf(ctx, x, y, angle, length, color) {
  ctx.save(); ctx.translate(x,y); ctx.rotate(angle);
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0,0);
  ctx.quadraticCurveTo(length*.36,-length*.38,length,0);
  ctx.quadraticCurveTo(length*.4,length*.24,0,0); ctx.fill(); ctx.restore();
}

function safariBrowse(ctx, animal, time) {
  const bite = safariEase(.85,.96,animal.position);
  const shake = bite * Math.sin(time*8 + animal.index) * 2.4;
  ctx.save(); ctx.translate(animal.home+88, animal.floor-63);
  ctx.strokeStyle='#70593c'; ctx.lineCap='round'; ctx.lineWidth=3.1;
  ctx.beginPath(); ctx.moveTo(52,65); ctx.quadraticCurveTo(47,39,39,22);
  ctx.quadraticCurveTo(25,2,shake,shake); ctx.moveTo(35,17); ctx.quadraticCurveTo(37,3,44,-7);
  ctx.stroke();
  for (let k=0;k<8;k++) {
    const x=k*4.4+shake*(1-k/8), y=k*k*.26+shake*(1-k/8);
    safariLeaf(ctx,x,y,-2.36,9+k%3,k%2?'#58794d':'#759052');
    safariLeaf(ctx,x+1,y,-1.25,8,'#929d59');
  }
  for(let k=0;k<4;k++) safariLeaf(ctx,36+k*2,9-k*4,-.78,10,'#698456');
  ctx.restore();
}

function safariBranch(ctx, animal) {
  const {home, floor, baseX, impact} = animal;
  const left = baseX<home ? 3*impact : 0, right = baseX>home ? 3*impact : 0;
  ctx.save(); ctx.translate(home,floor);
  ctx.lineCap = 'round';
  for (const [color, width] of [['#49382e', 12], ['#926e4f', 8], ['#b49069', 2]]) {
    ctx.strokeStyle = color; ctx.lineWidth = width;
    ctx.beginPath(); ctx.moveTo(-176,16+left); ctx.quadraticCurveTo(-132,5+left,-78,5+left);
    ctx.bezierCurveTo(-25,7,30,9,78,5+right); ctx.quadraticCurveTo(130,3+right,159,-8+right);
    ctx.moveTo(106,4+right); ctx.quadraticCurveTo(123,-13+right,127,-20+right); ctx.stroke();
  }
  for (let k=0;k<5;k++) safariLeaf(ctx,117+k*2.7,-8-k*2.6+right,-1.7+k*.27,10,'#617c4d');
  ctx.restore();
}

function safariSprite(ctx, images, a, direction) {
  const atlas = safariSheets[a.sheet];
  const [dx,dy,w,h] = atlas.box;
  ctx.save(); ctx.scale(direction*a.sx,a.sy);
  ctx.drawImage(images[a.sheet], (a.frame%atlas.columns)*w*2, Math.floor(a.frame/atlas.columns)*h*2,
    w*2,h*2,dx,dy,w,h);
  ctx.restore();
}

function safariRipples(ctx, a, time) {
  for (let n=0;n<3;n++) {
    const phase = (time*.43+n/3+a.index*.24)%1;
    ctx.strokeStyle = 'rgba(217,235,207,'+(.60*(1-phase))+')';
    ctx.lineWidth = 1.15;
    ctx.beginPath(); ctx.ellipse(0,2,4+phase*(23+10*a.position),1+phase*3.6,0,.2,Math.PI*1.83); ctx.stroke();
  }
}

function drawSafariScene(ctx, images, zone, camera, animals, time) {
  ctx.save();
  ctx.translate(safariWidth / 2, safariHeight / 2);
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-camera.x, -camera.y);
  safariBackdrop(ctx, images, zone);
  for (const a of animals) {
    if (Math.abs(a.home-camera.x)>safariWidth/(2*camera.zoom)+185) continue;
    if (zone===0) safariBrowse(ctx,a,time);
    if (zone===1) safariBranch(ctx,a);
    ctx.save(); ctx.translate(a.baseX,a.feet);
    if (zone===0) {
      ctx.fillStyle='#64522e38'; ctx.beginPath(); ctx.ellipse(-5,-1,35,3.8,0,0,Math.PI*2); ctx.fill();
    } else if (zone===2) {
      ctx.save(); ctx.globalAlpha=.16; ctx.scale(1,-.28); safariSprite(ctx,images,a,1); ctx.restore();
    }
    const blend = safariEase(.37,.63,a.turn);
    if (blend<1) {
      ctx.globalAlpha=1-blend; safariSprite(ctx,images,a,1); ctx.globalAlpha=1;
    }
    if (blend>0) {
      ctx.globalAlpha = blend; safariSprite(ctx,images,a,-1); ctx.globalAlpha = 1;
    }
    if (zone===2) safariRipples(ctx,a,time);
    ctx.restore();
  }
  ctx.restore();
}


function drawSafariSelfie(ctx, images, steps, reducedMotion) {
  const bg = safariStops[2].backdrop;
  ctx.drawImage(images.land, 30, bg[1], 640, bg[3], 0, 0, safariWidth, safariHeight);
  const size = 315;
  ctx.drawImage(images.couple, 320, 0, 320, 320, 254, 67, size, size);
  const stride = reducedMotion ? 0 : Math.sin(steps * Math.PI);
  ctx.save();
  ctx.translate(-142 + steps * 27.5 + size / 2, 80 + size - Math.abs(stride) * 5);
  ctx.rotate(stride * .025);
  ctx.drawImage(images.couple, 0, 0, 320, 320, -size / 2, -size, size, size);
  ctx.restore();
}
