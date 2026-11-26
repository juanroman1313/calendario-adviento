function renderTigerChase(host) {
  const get=gamePage(host,8,'¡Que viene el tigre!',`
    <p class="arc-intro">Se ha bajado de la vitrina. Coged las tres llaves y salid juntos por la puerta verde. Si se os echa encima, el flash de la cámara lo despista.</p>
    <div class="arc-readout"><b class="museum-keys"></b><span class="museum-chances"></span></div>
    ${arcadeStage('Plano del museo, con las llaves, la salida, el tigre y vosotros dos',650,450,'Entrar al museo')}
    <div class="arc-controls museum-pad" role="group" aria-label="Moverse por el museo">
      <button type="button" data-play="up" aria-label="Arriba" aria-keyshortcuts="ArrowUp">▲</button>
      <button type="button" data-play="left" aria-label="Izquierda" aria-keyshortcuts="ArrowLeft">◀</button>
      <button type="button" data-play="down" aria-label="Abajo" aria-keyshortcuts="ArrowDown">▼</button>
      <button type="button" data-play="right" aria-label="Derecha" aria-keyshortcuts="ArrowRight">▶</button>
      <button type="button" data-play="flash" class="accent" aria-keyshortcuts="Space">Flash</button>
    </div><p class="arc-caption" role="status"></p>
    <div class="outing-memory" hidden><span class="art art--granada" role="img" aria-label="Nuestro dibujo delante del tigre de Granada"></span>
    <p>Para la próxima foto, mejor un tigre que se esté quieto.</p></div>`);
  // Every gallery opens onto a second corridor so the tiger can be led around it.
  const plan=['.............','.##..##..###.','....#...#....','.##.#.#...##.','......###....',
    '.###......##.','.....#..#....','.##..##..###.','.............'];
  const cols=plan[0].length, rows=plan.length, cell=50, exit=12, den=4*cols+10;
  const dirs={up:[0,-1],left:[-1,0],down:[0,1],right:[1,0]};
  const keysByRoom=[[2,3,2*cols+1],[4*cols+4,6*cols+3,8*cols+4],[4*cols+12,6*cols+10,8*cols+11]];
  const passage=(x,y)=>x>=0&&x<cols&&y>=0&&y<rows&&plan[y][x]==='.';
  const cx=id=>id%cols, cy=id=>Math.floor(id/cols);
  const canvas=get('canvas'), g=canvas.getContext('2d'), caption=get('.arc-caption'), memory=get('.outing-memory');
  const keyLabel=get('.museum-keys'), chanceLabel=get('.museum-chances'), flashButton=get('[data-play=flash]');
  let keys, pair, tiger, held, queued, route, charges, stun, grace, time, pulse, order, scares;
  let pairImage,tigerImage,exhibitImage,backdrop,backdropHasArt;
  function actor(tile) {
    return {tile,to:tile,x:cx(tile),y:cy(tile),fraction:1,facing:1};
  }
  function neighbour(tile,dir) {
    if (!dir) return -1;
    const x=cx(tile)+dirs[dir][0], y=cy(tile)+dirs[dir][1];
    return passage(x,y)?y*cols+x:-1;
  }
  function path(from,to) {
    if (from===to) return [];
    const queue=[from], prev=new Map([[from,-1]]);
    for(let n=0;n<queue.length;n++) {
      const here=queue[n];
      for(const dir of order) {
        const next=neighbour(here,dir);
        if(next<0||prev.has(next)) continue;
        prev.set(next,here);
        if(next===to) {
          const steps=[];
          for(let i=to;i!==from;i=prev.get(i)) steps.push(i);
          return steps.reverse();
        }
        queue.push(next);
      }
    }
    return [];
  }
  function updateLabels() {
    keyLabel.textContent='Llaves '+(3-keys.length)+'/3';
    chanceLabel.textContent=scares?'¡Ya os ha visto una vez!':'Dos oportunidades';
    flashButton.textContent='Flash ×'+charges;
    flashButton.setAttribute('aria-label','Flash de la cámara, '+charges+' disponible'+(charges===1?'':'s'));
  }
  function reset() {
    pair=actor(8*cols); tiger=actor(den);
    time=pulse=stun=scares=0; grace=3; charges=1;
    keys=keysByRoom.map(options=>options[Math.floor(Math.random()*options.length)]);
    order=Math.random()<.5?['up','right','down','left']:['down','left','up','right'];
    held=queued=null; route=[];
    caption.textContent='Toca un pasillo para ir hasta él o usa las flechas. Espacio dispara el flash.';
    memory.hidden=true; updateLabels();
  }
  function act(action,isHeld) {
    if(action==='flash') {
      if(!charges) {caption.textContent='La cámara se recarga al recoger una llave.';return;}
      if(stun>0) return;
      charges--;stun=2.9;pulse=.75;
      caption.textContent='¡Ahora! El tigre se ha quedado quieto.';updateLabels();return;
    }
    route=[]; queued=action; held=isHeld?action:null;
  }
  function release(action) {
    if(!action || action===held) held=null;
  }
  function move(who,dt,interval,nextTile,onArrival) {
    if(who.fraction===1) {
      const next=nextTile();
      if(next==null||next<0||next===who.tile) return;
      who.to=next; who.fraction=0;
      if(cx(next)!==cx(who.tile)) who.facing=Math.sign(cx(next)-cx(who.tile));
    }
    who.fraction=Math.min(1,who.fraction+dt/interval);
    who.x=cx(who.tile)+(cx(who.to)-cx(who.tile))*who.fraction;
    who.y=cy(who.tile)+(cy(who.to)-cy(who.tile))*who.fraction;
    if(who.fraction===1) {who.tile=who.to;onArrival?.();}
  }
  function nextStep() {
    if(route.length) return route.shift();
    const direction=queued||held;
    if(!direction) return -1;
    const next=neighbour(pair.tile,direction);
    queued=null;
    return next;
  }
  function arrive() {
    const idx=keys.indexOf(pair.tile);
    if(idx!==-1) {
      keys.splice(idx,1); charges=Math.min(2,charges+1);updateLabels();
      caption.textContent=keys.length?'Llave guardada. Se ha recargado el flash.':'¡Las tres llaves! A la puerta verde de arriba a la derecha.';
    }
    if(pair.tile===exit) {
      if(keys.length) caption.textContent='La puerta está cerrada. Faltan '+(keys.length===1?'una llave.':keys.length+' llaves.');
      else {
        memory.hidden=false;
        caption.textContent='Cierra, cierra… ¡que se queda dentro!';
        session.finish('¡Por los pelos!', 'Volver al museo');
      }
    }
  }
  function step(dt) {
    time+=dt;grace=Math.max(0,grace-dt);stun=Math.max(0,stun-dt);pulse=Math.max(0,pulse-dt);
    move(pair,dt,.18,nextStep,arrive);
    if(!session.playing()) return;
    if(!grace && !stun) {
      move(tiger,dt,.40-((3-keys.length)*.022),()=>path(tiger.tile,pair.to)[0]);
      if(Math.hypot(tiger.x-pair.x,tiger.y-pair.y)<.64) {
        scares++;updateLabels();
        if(scares>=2) {
          caption.textContent='Nos ha cortado el paso. Podemos probar por otra sala.';
          session.finish('¡Nos ha pillado!', 'Volver a intentarlo');
        } else {
          // Keep the keys and give the couple a head start from the entrance.
          tiger=actor(den);pair=actor(8*cols);route=[];held=queued=null;grace=3.5;charges=Math.max(1,charges);updateLabels();
          caption.textContent='¡Por poco! Seguimos con las llaves y un flash desde la entrada.';
        }
      }
    }
  }

  function prepareFloor() {
    const art=!!exhibitImage?.naturalWidth;
    if(backdrop && backdropHasArt===art) return;
    backdropHasArt=art;
    backdrop=document.createElement('canvas');backdrop.width=650;backdrop.height=450;
    const c=backdrop.getContext('2d');
    for(let y=0;y<rows;y++) for(let x=0;x<cols;x++) {
      const px=x*cell,py=y*cell;
      c.fillStyle=(x+y)%2?'#4b6e70':'#547978';c.fillRect(px,py,cell,cell);
      c.strokeStyle='#acc0a53d';c.lineWidth=1;c.strokeRect(px+1,py+1,48,48);
      c.fillStyle='#cdbf9270';
      for(const dx of [3,46]) for(const dy of [3,46]) c.fillRect(px+dx,py+dy,1.5,1.5);
      if(passage(x,y)) continue;
      c.fillStyle='#243e43';c.fillRect(px+1,py+3,48,47);
      c.fillStyle='#38575a';c.fillRect(px+2,py+1,46,44);
      c.strokeStyle='#a99067';c.strokeRect(px+3,py+2,44,42);
      const i=(x+2*y)%3;
      if(art) {
        const sw=exhibitImage.naturalWidth/3;
        c.drawImage(exhibitImage,i*sw,0,sw,exhibitImage.naturalHeight,px+1,py,48,46);
      } else {
        c.fillStyle=['#e7ce9e','#bfa7da','#d3a85e'][i];c.beginPath();c.ellipse(px+25,py+22,12,9,-.3,0,Math.PI*2);c.fill();
      }
    }
  }
  function keyAt(x,y) {
    g.save();g.translate(x,y);g.rotate(-.53);
    g.strokeStyle='#654a30';g.lineWidth=9;g.beginPath();g.arc(-7,0,7,0,Math.PI*2);g.stroke();
    g.strokeStyle='#ffda71';g.lineWidth=5;g.stroke();
    g.beginPath();g.moveTo(0,0);g.lineTo(14,0);g.lineTo(14,6);g.moveTo(8,0);g.lineTo(8,5);g.stroke();g.restore();
  }
  function drawActor(who,isTiger) {
    const x=(who.x+.5)*cell,y=(who.y+.5)*cell;
    g.save();g.translate(x,y);g.scale(who.facing,1);
    g.fillStyle='#152e3790';g.beginPath();g.ellipse(0,12,isTiger?22:17,5,0,0,Math.PI*2);g.fill();
    if(!isTiger) {
      g.fillStyle='#d5ead692';g.beginPath();g.ellipse(0,9,20,9,0,0,Math.PI*2);g.fill();
    }
    if(isTiger && tigerImage?.naturalWidth) {
      g.drawImage(tigerImage,-27,-14,54,29);
    } else if(!isTiger && pairImage?.naturalWidth) {
      const sw=pairImage.naturalWidth/4;
      const f=who.fraction===1?0:Math.floor(time*11)%4;
      g.drawImage(pairImage,sw*f,0,sw,pairImage.naturalHeight,-22,-22,44,39);
    } else {
      g.fillStyle=isTiger?'#ec914a':'#f4d8bd';g.beginPath();g.arc(0,0,12,0,Math.PI*2);g.fill();
    }
    g.restore();
  }
  function paint() {
    prepareFloor();g.drawImage(backdrop,0,0);
    const x=cx(exit)*cell,y=cy(exit)*cell;g.fillStyle='#243c3b';g.fillRect(x+1,y+1,48,48);
    g.fillStyle=keys.length?'#507460':'#6ea464';g.fillRect(x+6,y+4,38,42);
    g.strokeStyle='#e4daa2';g.lineWidth=2;g.strokeRect(x+6,y+4,38,42);
    g.fillStyle='#f9f0bc';g.font='bold 17px sans-serif';g.textAlign='center';g.fillText('↑',x+25,22);
    g.font='bold 9px sans-serif';g.fillText('SALIDA',x+25,36);
    const shine=.5+.5*Math.sin(time*3);
    for(const id of keys) {
      const kx=(cx(id)+.5)*cell,ky=(cy(id)+.5)*cell;
      g.fillStyle='#ffde7b30';g.beginPath();g.arc(kx,ky,17+shine*2,0,Math.PI*2);g.fill();keyAt(kx,ky);
    }
    g.fillStyle='#e8ebbe99';
    for(const id of route) {g.beginPath();g.arc((cx(id)+.5)*cell,(cy(id)+.5)*cell,2.25,0,Math.PI*2);g.fill();}
    const tx=(tiger.x+.5)*cell,ty=(tiger.y+.5)*cell;
    g.strokeStyle=stun?'#ffdb75':'#e99269';g.lineWidth=2;g.setLineDash([4,5]);g.beginPath();g.ellipse(tx,ty+4,23,14,0,0,Math.PI*2);g.stroke();g.setLineDash([]);
    drawActor(tiger,true);drawActor(pair,false);
    if(stun>0) {
      g.font='bold 17px sans-serif';g.fillStyle='#ffe39b';g.fillText('✦',tx,ty-13);
      if(pulse>0) {g.beginPath();g.arc(tx,ty,21+(.75-pulse)*24,0,Math.PI*2);g.stroke();}
    }
  }
  const session=arcadeSession(host,get,{reset,step,paint,act,release,
    keys:{arrowup:'up',w:'up',arrowleft:'left',a:'left',arrowdown:'down',s:'down',arrowright:'right',d:'right',' ':'flash',f:'flash'}});
  session.onBoardTap((x,y)=>{
    const gx=Math.floor(x/cell),gy=Math.floor(y/cell);
    if(!passage(gx,gy)) {caption.textContent='Por la vitrina no cabemos. Toca las baldosas del pasillo.';return;}
    held=queued=null;route=path(pair.to,gy*cols+gx);
  });
  reset();
  pairImage=session.image('granada-corriendo.webp');tigerImage=session.image('tigre.webp');exhibitImage=session.image('vitrinas-museo.webp');paint();
  return session.close;
}
