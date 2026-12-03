function renderCopilot(host, onFinish) {
  const get = gamePage(host, 6, '¡La otra derecha!', `
    <div class="arc-readout"><b class="rally-leg"></b><span class="rally-score"></span></div>
    <div class="rally-view">${arcadeStage('Carretera de tres carriles hacia el mirador',720,360,'Arrancar')}
      <div class="rally-cues" hidden>
        <div class="rally-call"><i aria-hidden="true"></i><b></b></div>
        <div class="rally-sign" role="img" hidden></div>
      </div>
    </div>
    <div class="arc-controls" role="group" aria-label="Conducir">
      <button type="button" data-play="left" aria-keyshortcuts="ArrowLeft">◀ Izquierda</button>
      <button type="button" data-play="brake" class="accent" aria-keyshortcuts="ArrowDown">Frenar</button>
      <button type="button" data-play="right" aria-keyshortcuts="ArrowRight">Derecha ▶</button>
    </div>
    <p class="arc-caption" role="status"></p>`);
  const canvas=get('canvas'), ctx=canvas.getContext('2d'), caption=get('.arc-caption');
  const legLabel=get('.rally-leg'), scoreLabel=get('.rally-score');
  const cues=get('.rally-cues'), call=get('.rally-call b'), sign=get('.rally-sign');
  const colors=['#6bb7ac','#e6aa48','#879ac1','#e7d3b1'];
  const trips=['La venta','El pueblo','El mirador'];
  const laneName=n=>['izquierda','centro','derecha'][n+1];
  const forkAt=360, maxHits=3;
  const wavePositions=[[74,151,222,281],[62,124,187,247,297],[60,115,168,219,265,310]];
  let leg, turns, honest, travel, odometer, traffic, lane, position, speed, braking, brakeTime;
  let overtakes, detours, hits, arrival, wobble, fork, warned, bend, scenery, roll, parkingTime;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function dashboard() {
    legLabel.textContent='Tramo '+(leg+1)+'/3 · '+trips[leg];
    scoreLabel.textContent='Adelantamientos '+overtakes+' · Toques '+hits+'/'+maxHits;
  }
  function trafficWave(at,lanes) {
    const cars=lanes.map(lane=>({lane,color:colors[Math.floor(Math.random()*colors.length)]}));
    return {at,cars,seen:false,passed:false};
  }
  function hideCues() {
    cues.hidden=true; sign.hidden=true;
  }
  function newLeg() {
    travel=0; warned=false; fork=turns[leg]; hideCues();
    const lanes=[-1,0,1];
    let lastGap;
    traffic=wavePositions[leg].map((at,index)=>{
      const choices=lanes.filter(n=>n!==lastGap);
      const gap=choices[Math.floor(Math.random()*choices.length)];
      lastGap=gap;
      const occupied=lanes.filter(n=>n!==gap);
      if(index<2-leg) occupied.splice(Math.floor(Math.random()*2),1);
      return trafficWave(at,occupied);
    });
    dashboard();
  }
  function reset() {
    const first=Math.random()<.5?-1:1;
    turns=[first,-first,Math.random()<.5?-1:1]; honest=Math.floor(Math.random()*3);
    leg=odometer=lane=position=overtakes=detours=hits=wobble=brakeTime=bend=0;
    speed=30; braking=false; arrival=false; roll=parkingTime=0;
    newLeg();
    canvas.setAttribute('aria-label','Carretera de tres carriles. Vais por el centro.');
    caption.textContent='Mantén ↓ o «Frenar» si necesitas tiempo para cambiar de carril.';
  }
  function act(action, held) {
    if (arrival==='parking') return;
    if (action==='brake') { braking=held; brakeTime=.9; return; }
    lane=Math.max(-1,Math.min(1,lane+(action==='left'?-1:1)));
    canvas.setAttribute('aria-label','Vais por el carril de la '+(lane===0?'zona central':laneName(lane))+'.');
  }
  function release(action) { if (!action || action==='brake') braking=false; }
  function turnResult() {
    const good=fork*position>.62;
    hideCues();
    bend=fork;
    if (!good) detours++;
    dashboard();
    if (!good) {
      // The extra section is driven, with a fresh car to pass before rejoining.
      arrival='detour'; travel=0;
      traffic=[trafficWave(66,[0,leg%2?1:-1])];
      caption.textContent='Ay, era la otra derecha. Nos toca dar la vuelta por el pueblo.';
    } else beginNext(leg===honest?'«¿Ves? ¡Esta me la sabía!»':'«Sí, esa. Eso quería decir yo».');
  }
  function beginNext(reply) {
    arrival=false;
    if (leg===2) {
      arrival='parking'; traffic=[]; hideCues(); parkingTime=0; braking=true;
      caption.textContent='Aparcamos aquí para ver la puesta de sol. '+overtakes+(overtakes===1?' adelantamiento y ':' adelantamientos y ')+detours+(detours===1?' rodeo.':' rodeos.');
      return;
    }
    leg++; newLeg();
    caption.textContent=reply || 'Ya estamos de vuelta en la carretera del mirador.';
  }
  function step(dt) {
    if (arrival==='parking') {
      parkingTime+=dt;
      speed*=Math.exp(-dt*3);
      odometer+=dt*speed;
      position+=(1.2-position)*(1-Math.exp(-dt*2.5));
      roll*=Math.exp(-dt*4);
      if (parkingTime>=1.8) onFinish();
      return;
    }
    const target=(braking || brakeTime>0)?19:38+leg*5;
    speed+=(target-speed)*Math.min(1,dt*2);
    brakeTime=Math.max(0,brakeTime-dt); wobble=Math.max(0,wobble-dt); bend*=Math.exp(-dt*1.8);
    roll+=((lane-position)*.13-roll)*(1-Math.exp(-dt*7));
    position+=(lane-position)*(1-Math.exp(-dt*11));
    const advance=dt*speed; travel+=advance; odometer+=advance;
    for (const wave of traffic) {
      const ahead=wave.at-travel;
      if (!wave.seen && ahead<53 && ahead>0) {
        wave.seen=true;
        if (wave.cars.length===2) {
          const gap=-(wave.cars[0].lane+wave.cars[1].lane);
          caption.textContent='Dos coches en paralelo. Hueco '+(gap===0?'en el centro':'a la '+laneName(gap))+'.';
        } else {
          const side=wave.cars[0].lane;
          caption.textContent='Coche en el carril '+(side===0?'central':'de la '+laneName(side))+'.';
        }
      }
      if (!wave.passed && ahead<=0) {
        wave.passed=true;
        if (wave.cars.some(car=>Math.abs(position-car.lane)<.62)) {
          speed=12; wobble=.55; hits++;
          caption.textContent=hits===1?'Un toque. Todavía podemos seguir.':'Dos toques. ¡Ojo con el siguiente!';
          if (hits===maxHits) {
            dashboard(); hideCues();
            caption.textContent='Tres toques. La próxima, frena antes de buscar el hueco.';
            session.finish('Toca parar en el arcén', 'Intentarlo otra vez'); return;
          }
        } else {
          overtakes+=wave.cars.length;
          caption.textContent=wave.cars.length===2?'¡Dos de una!':'¡Adelantamiento limpio!';
        }
        dashboard();
      }
    }
    if (arrival==='detour') { if (travel>=108) beginNext(); return; }
    const remaining=forkAt-travel;
    if (remaining<=120 && !warned) {
      warned=true;
      const claimed=laneName(leg===honest?fork:-fork);
      call.textContent=claimed==='izquierda'?'¡Izquierda!':'¡Derecha!';
      cues.hidden=false;
      caption.textContent='Tu copiloto dice «¡A la '+claimed+', cariño!».';
    }
    if (warned && sign.hidden && remaining<=86-4*leg && remaining>0) {
      sign.textContent=fork<0?'◀ Mirador':'Mirador ▶';
      sign.setAttribute('aria-label','Cartel del mirador a la '+laneName(fork));
      sign.hidden=false;
      caption.textContent='El cartel marca el mirador a la '+laneName(fork)+'.';
    }
    if (remaining<=0) turnResult();
  }

  function polygon(points,fill) {
    ctx.beginPath(); ctx.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2) ctx.lineTo(points[i],points[i+1]);
    ctx.closePath();ctx.fillStyle=fill;ctx.fill();
  }
  function centre(p) {
    return 360+Math.sin(odometer/112+.7)*67*(1-p)*(1-p)+bend*82*(1-p);
  }
  const horizon=145, ground=219;
  const half=p=>9+371*p;
  const projection=z=>Math.max(0,Math.min(1.35,(1/(1+z/43)-.15)/.85));
  function road() {
    const y=p=>Math.round(horizon+p*ground);
    for(let i=0;i<76;i++) {
      const p=i/76, n=(i+1)/76, x=centre(p), xx=centre(n), h=half(p), hh=half(n);
      const world=43*(1/(.15+.85*((p+n)/2))-1);
      const stripe=Math.floor((odometer+world)/9)%2===0;
      const edge=(a,b,c,d,color)=>polygon([a,y(p),b,y(p),d,y(n)+1,c,y(n)+1],color);
      // A real slip road opens out beyond the signed junction.
      if(!sign.hidden && !arrival && world>forkAt-travel) {
        const branch=(depth,center,width)=>{
          const z=43*(1/(.15+.85*depth)-1);
          const spread=Math.min(2.8,Math.max(0,(z-(forkAt-travel))/45));
          return center+fork*width*(.64+spread);
        };
        const a=branch(p,x,h), b=branch(n,xx,hh);
        edge(a-h*.36,a+h*.36,b-hh*.36,b+hh*.36,'#e4c99a');
        edge(a-h*.32,a+h*.32,b-hh*.32,b+hh*.32,'#645d65');
      }
      edge(x-h*1.075,x+h*1.075,xx-hh*1.075,xx+hh*1.075,stripe?'#f7dfab':'#b65446');
      edge(x-h,x+h,xx-hh,xx+hh,stripe?'#55525d':'#585660');
      for (const k of [-.95,.95]) edge(x+h*(k-.008),x+h*(k+.008),xx+hh*(k-.008),xx+hh*(k+.008),'#efdeba');
      if(stripe) for(const k of [-.315,.315]) edge(x+h*(k-.012),x+h*(k+.012),xx+hh*(k-.012),xx+hh*(k+.012),'#f4e8c7');
      if (warned && !arrival && Math.abs(world-(forkAt-travel))<14) {
        const a=x-h*.12, b=x+h*.12;
        edge(a,b,xx-hh*.12,xx+hh*.12,stripe?'#daba79':'#645e62');
      }
    }
  }
  function carShape(x,y,s,color,player) {
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);
    ctx.fillStyle='#2e2b3766';ctx.beginPath();ctx.ellipse(0,1,49,8,0,0,Math.PI*2);ctx.fill();
    if (player && !reducedMotion.matches) ctx.rotate(roll);
    const part=(points,fill)=>polygon(points,fill);
    part([-44,-17,-40,0,-29,0,-26,-15,27,-15,29,0,40,0,45,-18],'#242532');
    part([-47,-12,-46,-33,-35,-38,-25,-59,22,-59,36,-39,45,-36,48,-12,40,-6,-40,-6],'#392d38');
    part([-44,-15,-42,-32,-31,-36,-22,-55,21,-55,33,-36,41,-31,44,-16],color);
    part([-27,-36,-19,-50,18,-50,26,-36],'#344855');
    part([-23,-38,-18,-48,0,-48,-8,-38],'#759397');
    part([-42,-28,-25,-27,-27,-21,-41,-22],player&&(braking||brakeTime>0)?'#ff5442':'#ffc490');
    part([24,-27,41,-28,41,-22,27,-21],player&&(braking||brakeTime>0)?'#ff5442':'#ffc490');
    part([-41,-13,41,-13,37,-9,-38,-9],'#9d8985');
    ctx.fillStyle='#f8e5b5';ctx.fillRect(-9,-21,18,6);ctx.restore();
  }
  function paint() {
    const sky=ctx.createLinearGradient(0,0,0,165);sky.addColorStop(0,'#c68f90');sky.addColorStop(1,'#fbd19a');
    ctx.fillStyle=sky;ctx.fillRect(0,0,720,360);
    ctx.fillStyle='#798566';ctx.fillRect(0,horizon-6,720,230);
    if(scenery?.naturalWidth) {
      const cut=Math.round(scenery.height*.72);
      const parallax=reducedMotion.matches?0:Math.sin(odometer/112+.7)*6-position*1.5;
      ctx.drawImage(scenery,0,0,scenery.width,cut,-8+parallax,-41,736,222);
      ctx.drawImage(scenery,0,cut,scenery.width,scenery.height-cut,-8,180,736,180);
    }
    road();
    // Reflector posts pass the car on both sides as the bends come towards it.
    for(let i=7;i>=0;i--) {
      const z=i*31+30-(odometer%31), p=projection(z), h=half(p);
      for(const side of [-1,1]) {
        const x=centre(p)+side*(h*1.15+1), y=horizon+p*ground;
        ctx.fillStyle='#f6e7b9';ctx.fillRect(x-2*p,y-19*p,5*p,19*p);
        ctx.fillStyle='#a84445';ctx.fillRect(x-2*p,y-14*p,5*p,5*p);
      }
    }
    for(let i=traffic.length-1;i>=0;i--) {
      const wave=traffic[i], z=wave.at-travel;
      if(z< -7 || z>225 || (wave.passed && wobble>.05)) continue;
      const p=projection(z+5);
      for(const car of wave.cars) {
        const x=centre(p)+car.lane*half(p)*.64;
        carShape(x,horizon+p*ground,.06+.85*p,car.color,false);
      }
    }
    const playerX=360+position*half(.91)*.64+(wobble>0?Math.sin(wobble*60)*wobble*6:0);
    carShape(playerX,344,1.05,'#bd4c50',true);
  }
  const session=arcadeSession(host,get,{reset,step,paint,act,release,keys:{arrowleft:'left',a:'left',arrowright:'right',d:'right',arrowdown:'brake',s:'brake'}});
  reset();scenery=session.image('sierra-mirador.webp');paint();
  return session.close;
}
