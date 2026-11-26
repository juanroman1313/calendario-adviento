function renderGym(host) {
  const get=gamePage(host,10,'Una serie juntos',`
    <p class="arc-intro gym-guide"></p>
    <div class="arc-readout"><b class="gym-station"></b><span class="gym-score"></span></div>
    <div class="gym-floor">
      ${arcadeStage('Los dos entrenando en el gimnasio',720,380,'Empezar el circuito')}
      <div class="gym-coach" role="status" aria-atomic="true"></div>
      <div class="gym-pair-levels" hidden>
        <label>Izq.<progress max="1" value="0"></progress></label>
        <label>Der.<progress max="1" value="0"></progress></label>
      </div>
    </div>
    <div class="arc-controls leisure-controls gym-controls" role="group" aria-label="Entrenar">
      <button type="button" data-play="squat" class="accent" aria-keyshortcuts="S ArrowDown">Mantener para bajar</button>
      <button type="button" data-play="show" class="accent" aria-keyshortcuts="V">Ver combinación</button>
      <button type="button" data-play="left" aria-keyshortcuts="ArrowLeft">Izquierda</button>
      <button type="button" data-play="right" aria-keyshortcuts="ArrowRight">Derecha</button>
      <button type="button" data-play="help" class="minor" aria-keyshortcuts="A">Pedir ayuda</button>
    </div><p class="arc-caption" role="status"></p>`);
  const stations=[
    {name:'Sentadillas · Ella',guide:'Mantén pulsado el botón o la tecla S para bajar. Cuando tu pareja muestre el número acordado, suelta para subir.'},
    {name:'Curl de bíceps · Él',guide:'Fíjate en qué mancuerna levanta ella. Cuando te toque, repite la combinación con izquierda y derecha.'},
    {name:'Press de hombros · Los dos',guide:'Cada toque sube una mancuerna. Reparte los empujes y compensa el lado que ceda hasta levantar las dos.'}
  ];
  const controls=Object.fromEntries(['squat','show','left','right','help'].map(key=>[key,get('[data-play="'+key+'"]')]));
  const canvas=get('canvas'),ctx=canvas.getContext('2d'),caption=get('.arc-caption'),coach=get('.gym-coach');
  const title=get('.gym-station'),score=get('.gym-score'),levels=get('.gym-pair-levels');
  const bars=Array.from(levels.querySelectorAll('progress'));
  const targets=[2,3,2], beat=[.64,.57,.48], names=['Izquierda','Derecha'];
  const perStation=3;
  let set,reps,misses,phase,elapsed,flash,assisted,helpLeft,backdrop;
  let squatDepth,toggleHold,sequence,position,demoIndex,curledArm,curlPulse;
  let heights,recovery,heavy,tiltTime;

  function say(text) {
    if(coach.textContent!==text) coach.textContent=text;
  }
  function buttons() {
    for(const [key,button] of Object.entries(controls)) {
      const visible=key==='help' || (set===0?key==='squat':set===1 && phase==='ready'?key==='show':key==='left'||key==='right');
      button.hidden=!visible;
    }
    const demo=phase==='demo';
    controls.left.setAttribute('aria-disabled',String(demo));
    controls.right.setAttribute('aria-disabled',String(demo));
    controls.help.setAttribute('aria-disabled',String(!helpLeft));
    controls.help.textContent=helpLeft?'Pedir ayuda':'Ayuda usada';
    controls.left.textContent=set===2?'Subir izquierda':'Izquierda';
    controls.right.textContent=set===2?'Subir derecha':'Derecha';
    levels.hidden=set!==2;
    title.textContent=stations[set].name;
    score.textContent='Series '+(set+1)+'/3 · Reps '+reps+'/'+perStation+' · Fallos '+misses+'/3';
    canvas.setAttribute('aria-label',stations[set].name);
    get('.gym-guide').textContent=stations[set].guide;
  }
  function ready() {
    phase='ready';elapsed=0;squatDepth=0;toggleHold=false;curlPulse=0;position=0;demoIndex=-1;
    heights=[0,0];recovery=[0,0];tiltTime=0;heavy=Math.floor(Math.random()*2);
    bars.forEach(bar=>{bar.value=0;});
    const prompts=['Suelta en '+targets[Math.min(reps,perStation-1)],'Mira primero sus brazos','Subid las dos pesas'];
    say(prompts[set]);buttons();
  }
  function reset() {
    set=reps=misses=flash=0;assisted=false;helpLeft=true;
    sequence=[];curledArm=0;ready();
    caption.textContent='Él cuenta cuando llegas abajo. También puedes usar Intro en el botón para bajar y otra vez para subir.';
  }
  function miss(reason) {
    misses++;assisted=false;flash=0;ready();caption.textContent=reason;
    if(misses===3) {
      phase='done';say('');session.finish('Descanso entre series','Volver al circuito');
    }
  }
  function count() {
    reps++;assisted=false;flash=.65;
    if(reps===perStation && set===2) {
      phase='done';say('');buttons();
      caption.textContent='Nueve repeticiones juntos. '+(misses===0?'¡Todas a la primera!':'La última ha subido bien pareja.');
      session.finish('¡Circuito completo!', 'Volver al gimnasio');return;
    }
    if(reps===perStation) {
      set++;reps=0;helpLeft=true;
      caption.textContent=set===1?'Cambio. Ella te enseña la secuencia y luego te toca a ti.':'Ahora juntos. Las flechas también sirven para levantar cada lado.';
    } else {
      caption.textContent=['Buena sentadilla. Fíjate en la nueva cuenta.','¡Esa era! La siguiente tiene un movimiento más.','¡Arriba las dos! En la siguiente puede pesar más el otro lado.'][set];
    }
    ready();
  }

  function releaseSquat() {
    const targetTime=.42+targets[reps]*beat[reps];
    if(elapsed<targetTime) {miss('Has subido antes de la cuenta. Mantén hasta el número que pide.');return;}
    phase='rise';elapsed=0;toggleHold=false;say('¡Arriba!');
  }
  function squatStep(dt) {
    elapsed+=dt;
    if(phase==='rise') {
      squatDepth=Math.max(0,1-elapsed/.36);
      if(elapsed>=.36) count();
      return;
    }
    squatDepth=Math.min(1,elapsed/.42);
    const beats=Math.floor(Math.max(0,elapsed-.42)/beat[reps]);
    const goal=targets[reps];
    if(beats<goal) {say(beats?beats+' de '+goal:'Aguanta hasta '+goal);return;}
    if(elapsed>.42+goal*beat[reps]+(.72-reps*.09)+(assisted?.65:0)) {
      miss('Te has quedado abajo una cuenta de más. Suelta al llegar al número.');return;
    }
    say('¡'+goal+'! Suelta');
  }
  function newCombination() {
    const first=Math.floor(Math.random()*2), length=3+reps;
    sequence=[first,1-first];
    while(sequence.length<length) {
      const last=sequence.at(-1);
      sequence.push(last===sequence.at(-2)?1-last:Math.floor(Math.random()*2));
    }
  }
  function demonstrate() {
    phase='demo';elapsed=0;position=0;demoIndex=-1;curlPulse=0;
    say('Mira sus brazos');buttons();
    caption.textContent='Memoriza '+sequence.length+' movimientos. Espérate al «Te toca».';
  }
  function curlStep(dt) {
    elapsed+=dt;
    if(phase==='copy') {
      if(elapsed>(assisted?3.3:2.1)-reps*.10) miss('Se ha cortado la serie. Mira otra combinación antes de intentarlo.');
      return;
    }
    const interval=(assisted?1.14:.92)-reps*.065;
    const index=Math.floor((elapsed-.5)/interval);
    if(index<0||index===demoIndex) return;
    if(index>=sequence.length) {
      phase='copy';position=0;elapsed=0;curlPulse=0;buttons();say('Te toca · 0/'+sequence.length);
      caption.textContent='Repite los brazos en el mismo orden. Usa los botones o las flechas.';return;
    }
    demoIndex=index;curledArm=sequence[index];curlPulse=.50;
    say((index+1)+' · '+names[curledArm]);
  }
  function curlInput(side) {
    if(side!==sequence[position]) {miss('Ese era el otro brazo. Volved a mirar la serie.');return;}
    curledArm=side;curlPulse=.40;position++;elapsed=0;
    if(position===sequence.length) {phase='curl-finish';elapsed=0;say('¡Secuencia completa!');return;}
    say('Te toca · '+position+'/'+sequence.length);
  }
  function push(side) {
    if(recovery[side]>0) return;
    recovery[side]=.19;
    if(phase==='ready') {phase='press';elapsed=0;caption.textContent='Mira las pesas. Si una baja más, dale tú el siguiente empujón.';}
    const affected=(reps>0 && Math.min(...heights)>.46)?1-heavy:heavy;
    const lift=side===affected?.125:.19;
    heights[side]=Math.min(1,heights[side]+lift);
    if(Math.min(...heights)>=.9 && Math.abs(heights[0]-heights[1])<=.105) {
      phase='lockout';elapsed=0;say('¡Las dos arriba!');
    }
  }
  function pressStep(dt) {
    elapsed+=dt;
    if(phase==='lockout') {if(elapsed>=.55) count();return;}
    const drag=(assisted?.5:1)*(.032+reps*.007);
    for(let side=0;side<2;side++) {
      recovery[side]=Math.max(0,recovery[side]-dt);
      heights[side]=Math.max(0,heights[side]-dt*drag*(side===heavy?1.5:1));
    }
    const difference=heights[0]-heights[1],limit=assisted?.40:.29-reps*.02;
    if(Math.abs(difference)>limit) tiltTime+=dt;else tiltTime=0;
    if(tiltTime>.73 || elapsed>(assisted?17:12)-reps*.7) {
      miss(tiltTime>.73?'Se han torcido las pesas. Empuja antes el lado que quede más bajo.':'Se ha agotado la fuerza. Prueba con empujes más seguidos.');return;
    }
    if(Math.abs(difference)>.13) say(difference>0?'Compensa la derecha':'Compensa la izquierda');
    else say(Math.min(...heights)>.65?'¡Último empujón!':'Pesas niveladas');
  }
  function help() {
    if(!helpLeft) return;
    helpLeft=false;assisted=true;buttons();
    if(set===1 && (phase==='demo'||phase==='copy')) demonstrate();
    caption.textContent=['«Te aviso al subir». Tienes más margen para soltar.','«Mira, así». Ella te enseña la combinación más despacio.','«Yo te sujeto». Las pesas ceden más despacio en esta repetición.'][set];
  }
  function act(action,held) {
    if(phase==='done'||['rise','lockout','curl-finish'].includes(phase)) return;
    if(action==='help') {help();return;}
    if(set===0 && action==='squat') {
      if(phase==='ready') {phase='hold';elapsed=0;toggleHold=!held;say('Baja y aguanta');}
      else if(phase==='hold' && toggleHold && !held) releaseSquat();
      return;
    }
    if(set===1 && action==='show' && phase==='ready') {newCombination();demonstrate();return;}
    if(action!=='left' && action!=='right') return;
    const side=action==='left'?0:1;
    if(set===1 && phase==='copy') curlInput(side);
    if(set===2 && (phase==='ready'||phase==='press')) push(side);
  }
  function release(action) {
    if(phase!=='hold') return;
    if(!action) {ready();caption.textContent='Cuando vuelvas, empieza la sentadilla desde arriba.';}
    else if(action==='squat'&&!toggleHold) releaseSquat();
  }
  function step(dt) {
    flash=Math.max(0,flash-dt);curlPulse=Math.max(0,curlPulse-dt);
    if(phase==='hold'||phase==='rise') squatStep(dt);
    else if(phase==='demo'||phase==='copy') curlStep(dt);
    else if(phase==='curl-finish') {elapsed+=dt;if(elapsed>=.40) count();}
    else if(phase==='press'||phase==='lockout') {
      pressStep(dt);bars.forEach((bar,i)=>{bar.value=heights[i];});
    }
  }

  function stroke(points,color,width) {
    ctx.beginPath();ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  function weight(x,y,angle=0) {
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    stroke([[-18,0],[18,0]],'#443d42',5);
    stroke([[-9,0],[9,0]],'#d6d3bb',3);
    for(const side of [-1,1]) {
      ctx.fillStyle='#273b40';ctx.fillRect(side*13-4,-10,8,20);
      ctx.fillStyle='#4c6767';ctx.fillRect(side*19-3,-7,6,14);
      ctx.fillStyle='#9bada1';ctx.fillRect(side*13-3,-8,1.5,15);
    }
    ctx.restore();
  }
  function athlete(x,her,active) {
    ctx.save();ctx.translate(x,319);const scale=active?1.12:1.00;ctx.scale(scale,scale);
    ctx.lineCap='round';ctx.lineJoin='round';
    const squat=active&&set===0?squatDepth:0;
    const hip=-82+35*squat,shoulder=hip-49;
    const shirt=her?'#91415b':'#33635d',shorts=her?'#41404f':'#443c49',skin=her?'#edbba2':'#dda98b';
    ctx.fillStyle='#273a3580';ctx.beginPath();ctx.ellipse(0,2,36,6,0,0,Math.PI*2);ctx.fill();
    for(const side of [-1,1]) {
      const knee=[side*(17+18*squat),-40+12*squat],ankle=[side*21,-8];
      stroke([[side*10,hip],knee,ankle],'#4b393d',13);
      stroke([[side*10,hip],knee],shorts,14);
      stroke([knee,ankle],her?'#53495a':skin,10);
      if(!her)stroke([[side*20,-19],ankle],'#f2debc',10);
      stroke([[side*22,-7],[side*28,-4]],her?'#be7863':'#273f44',11);
      stroke([[side*18,-2],[side*31,-2]],'#f0d6b1',3);
    }
    ctx.fillStyle=shirt;ctx.strokeStyle='#50383f';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(-19,shoulder+2);ctx.quadraticCurveTo(0,shoulder-6,19,shoulder+2);
    ctx.lineTo(15,hip+2);ctx.quadraticCurveTo(0,hip+8,-15,hip+2);ctx.closePath();ctx.fill();ctx.stroke();
    stroke([[-13,hip-2],[10,hip]],her?'#c67e83':'#749488',2);
    stroke([[0,shoulder-8],[0,shoulder]],skin,11);
    const chin=shoulder-5;
    if(!calendarFaces.draw(ctx,'malaga',her,0,chin,32)) {
      ctx.fillStyle=skin;ctx.beginPath();ctx.ellipse(0,chin-14,11,15,0,0,Math.PI*2);ctx.fill();
    }
    for(const side of [-1,1]) {
      const start=[side*17,shoulder+3];let elbow,hand;
      if(!active) {
        elbow=[side*24,shoulder+24];
        const cheering=(assisted||flash>0)&&side===(her?1:-1);
        hand=cheering?[side*31,shoulder+2]:[side*16,shoulder+38];
      } else if(set===0) {
        elbow=[side*(22+5*squat),shoulder+24];hand=[side*7,shoulder+12];
      } else if(set===1) {
        const v=(side<0?0:1)===curledArm?Math.sin(Math.PI*Math.min(1,curlPulse/.52)):0;
        elbow=[side*22,shoulder+27];hand=[side*(26+10*Math.sin(v*Math.PI)),shoulder+48-42*v];
      } else {
        const v=heights[side<0?0:1];
        elbow=[side*(39-6*v),shoulder+10-37*v];hand=[side*(38-10*v),shoulder-15-44*v];
      }
      stroke([start,elbow,hand],'#674849',10);stroke([start,elbow,hand],skin,7.5);
      stroke([start,[start[0]+(elbow[0]-start[0])*.30,start[1]+(elbow[1]-start[1])*.30]],shirt,12);
      if(active&&set!==0)weight(...hand,side*.05);
      ctx.fillStyle=skin;ctx.beginPath();ctx.arc(...hand,4,0,Math.PI*2);ctx.fill();
    }
    if(active&&set===0)weight(0,shoulder+14,Math.PI/2);
    ctx.restore();
  }
  function paint() {
    ctx.fillStyle='#bba88b';ctx.fillRect(0,0,720,380);
    if(backdrop?.naturalWidth)ctx.drawImage(backdrop,0,0,720,380);
    const demonstrating=set===1 && phase==='demo';
    athlete(225,true,set!==1||demonstrating);athlete(408,false,set!==0&&!demonstrating);
    if(flash>0) {
      ctx.save();ctx.globalAlpha=Math.min(1,flash*3);
      ctx.font='bold 30px sans-serif';ctx.lineWidth=3;ctx.strokeStyle='#49383b';ctx.fillStyle='#ffe4a2';
      ctx.strokeText('+1',306,115);ctx.fillText('+1',306,115);ctx.restore();
    }
  }
  const session=arcadeSession(host,get,{reset,step,paint,act,release,
    keys:{s:'squat',arrowdown:'squat',v:'show',arrowleft:'left',arrowright:'right',a:'help'}});
  reset();backdrop=session.image('sala-gym.webp');paint();
  return session.close;
}
