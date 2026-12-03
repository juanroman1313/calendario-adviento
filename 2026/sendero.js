function renderHike(host, onFinish) {
  const get=gamePage(host,7,'Hasta la cima',`
    <p class="arc-intro">Podéis mirar el mapa con calma. El reloj avanza al caminar, cruzar el arroyo o hacer una parada.</p>
    <div class="arc-readout"><b class="hike-place"></b><span class="hike-hour"></span></div>
    <div class="hike-day"><progress aria-label="Luz del día consumida"></progress><p class="hike-forecast"></p></div>
    ${arcadeStage('Mapa de nuestra ruta por la sierra',720,416,'Preparar la mochila')}
    <div class="hike-stock" aria-label="Recursos"><span></span><span></span><span></span></div>
    <div class="arc-controls leisure-controls" role="group" aria-label="Elegir paso">
      <button type="button" data-play="first" aria-keyshortcuts="1"><b></b><small></small></button>
      <button type="button" data-play="second" aria-keyshortcuts="2"><b></b><small></small></button>
      <button type="button" data-play="third" aria-keyshortcuts="3"><b></b><small></small></button>
    </div>
    <div class="arc-controls hike-tools" role="group" aria-label="Gestionar la ruta">
      <button type="button" data-play="pace" aria-keyshortcuts="M" hidden></button>
      <button type="button" data-play="eat" aria-keyshortcuts="B" hidden></button>
      <button type="button" data-play="fill" aria-keyshortcuts="F" hidden></button>
      <button type="button" data-play="photo" aria-keyshortcuts="C" hidden>Hacernos la foto · 20 min</button>
      <button type="button" data-play="look" aria-keyshortcuts="R" hidden>Volver a mirar · 15 min</button>
    </div><p class="arc-caption" role="status"></p>
    <details class="hike-book"><summary>Cuaderno de ruta</summary>
      <p>Con 7 u 8 tragos a la espalda tardáis 10 min más por tramo. Durante las horas de calor, los tramos al sol gastan un trago extra. A paso rápido ahorráis tiempo y gastáis 1 de fuerza más y, al sol, otro trago.</p>
      <div class="hike-legs"></div></details>
    <figure class="hike-print" hidden><canvas width="300" height="174" role="img" aria-label="Nuestro dibujo juntos en el mirador"></canvas>
      <figcaption>Los dos en el mirador</figcaption></figure>`);
  const places={
    salida:{name:'Inicio de la senda',x:65,y:365},
    pinar:{name:'Pinar',x:142,y:284},
    loma:{name:'Loma',x:104,y:161},
    fuente:{name:'Fuente',x:312,y:328},
    vado:{name:'Vado',x:247,y:223},
    collado:{name:'Collado',x:407,y:135},
    mirador:{name:'Mirador',x:491,y:227},
    cima:{name:'Cima',x:618,y:74},
    bosque:{name:'Bosque',x:548,y:308}, pedrera:{name:'Pedrera',x:657,y:203}, refugio:{name:'Refugio',x:653,y:352}
  };
  // Destination, walking minutes, water, energy and exposure to the sun.
  const paths={
    salida:[['pinar',75,1,1,false],['loma',45,2,2,true]],
    pinar:[['fuente',55,1,1,false],['vado',65,1,2,false]],
    loma:[['vado',55,1,2,true],['fuente',45,1,1,false]], fuente:[['vado',45,1,1,false]],
    vado:[['collado',85,1,2,true],['mirador',105,1,1,false]],
    collado:[['cima',65,1,2,true],['mirador',40,1,1,true]], mirador:[['cima',70,1,2,true]],
    cima:[['bosque',95,1,1,false],['pedrera',55,2,2,true]],
    bosque:[['refugio',60,1,1,false]],pedrera:[['refugio',50,1,1,false]],refugio:[]
  };
  const startTime=480, maxWater=8, maxEnergy=7;
  const forecasts=[
    {heat:720,gate:825,sunset:1020}, {heat:690,gate:855,sunset:1050}, {heat:780,gate:795,sunset:1005}
  ];
  const packs=[{name:'Más agua',water:8,food:1},{name:'Repartida',water:6,food:2},{name:'Más comida',water:4,food:3}];
  const getTime=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
  const canvas=get('.arc-stage canvas'),ctx=canvas.getContext('2d'),caption=get('.arc-caption');
  const choices=['first','second','third'].map(k=>get('[data-play="'+k+'"]'));
  const tools=Object.fromEntries(['pace','eat','fill','photo','look'].map(k=>[k,get('[data-play="'+k+'"]')]));
  const stock=Array.from(get('.hike-stock').querySelectorAll('span')), daylight=get('.hike-day progress');
  const souvenir=get('.hike-print'), print=get('.hike-print canvas').getContext('2d');
  const stoneX=[200,361,523], stoneY=[[150,274],[113,245],[144,279]];
  const bankStart={x:62,y:230}, bankEnd={x:658,y:199};
  const spot=(i,row)=>({x:stoneX[i],y:stoneY[i][row]});
  let terrain,river,place,water,energy,food,now,weather,fast,visited,photo,mode,next,elapsed,clock,pattern,stone,landing;
  function estimate(edge,at=now,load=water,hurry=fast) {
    const [id,minutes,drink,effort,exposed]=edge;
    const duration=(hurry?Math.ceil(minutes*.74/5)*5:minutes)+(load>=7?10:0);
    const eta=at+duration,hot=exposed && eta>weather.heat && at<weather.heat+180;
    return {id,duration,eta,water:drink+Number(hot)+Number(hurry&&exposed),energy:effort+Number(hurry),closed:id==='collado' && eta>weather.gate};
  }
  function reason(trip,w=water,e=energy) {
    if(trip.closed) return 'Paso cerrado';
    if(trip.eta>weather.sunset) return 'Anochece antes';
    if(w<trip.water) return 'Falta agua';
    if(e<trip.energy) return 'Falta fuerza';
    return '';
  }
  // A stop can still be saved by eating, refilling at the spring or changing pace.
  function canLeave() {
    const fills=place==='fuente'?Math.ceil((maxWater-water)/2):0;
    for(let f=0;f<=fills;f++) for(let b=0;b<=food;b++) {
      const w=Math.min(maxWater,water+2*f), e=Math.min(maxEnergy,energy+3*b), at=now+15*(f+b);
      for(const hurry of [false,true]) {
        if(paths[place].some(edge=>!reason(estimate(edge,at,w,hurry),w,e))) return true;
      }
    }
    return false;
  }
  function inRiver() {return ['study','ford','hop'].includes(mode);}
  function showHeader() {
    get('.hike-place').textContent=mode==='pack'?'Salida · Mochilas':inRiver()?'Cruzar el arroyo':places[place].name;
    get('.hike-hour').textContent=getTime(now)+' · Ocaso '+getTime(weather.sunset);
    daylight.max=weather.sunset-startTime;daylight.value=now-startTime;
    get('.hike-forecast').textContent='Calor de '+getTime(weather.heat)+' a '+getTime(weather.heat+180)+' · Paso del collado hasta las '+getTime(weather.gate);
    stock[0].textContent=mode==='pack'?'Agua por elegir':'Agua '+water+'/'+maxWater;
    stock[1].textContent='Fuerza '+energy+'/'+maxEnergy;
    stock[2].textContent=mode==='pack'?'Comida por elegir':food+(food===1?' barrita':' barritas');
  }
  function button(index,name,detail='',blocked=false) {
    const el=choices[index];el.hidden=!name;el.querySelector('b').textContent=name;el.querySelector('small').textContent=detail;
    el.setAttribute('aria-disabled',String(blocked));
  }
  function options() {
    showHeader();choices.forEach((_,i)=>button(i,''));
    for(const el of Object.values(tools)) {el.hidden=true;el.removeAttribute('aria-disabled');}
    let hint='Mapa de nuestra ruta. Estáis en '+places[place].name+'.';
    if(mode==='pack') packs.forEach((p,i)=>button(i,p.name,p.water+' de agua · '+p.food+(p.food===1?' barrita':' barritas')));
    if(mode==='map') {
      paths[place].forEach((edge,i)=>{
        const trip=estimate(edge),why=reason(trip);
        button(i,places[trip.id].name,'Llegada '+getTime(trip.eta)+' · '+trip.water+' agua · '+trip.energy+' fuerza'+(why?' · '+why:''),!!why);
      });
      tools.pace.hidden=false;tools.pace.textContent='Paso '+(fast?'rápido':'normal')+' ⇄';tools.pace.setAttribute('aria-pressed',String(fast));
      tools.eat.hidden=false;tools.eat.textContent='Comer · +'+Math.min(3,maxEnergy-energy)+' fuerza · 15 min';
      tools.eat.setAttribute('aria-disabled',String(!food || energy===maxEnergy));
      tools.fill.hidden=place!=='fuente';tools.fill.textContent='Rellenar · +'+Math.min(2,maxWater-water)+' agua · 15 min';
      tools.fill.setAttribute('aria-disabled',String(water===maxWater));
      tools.photo.hidden=place!=='mirador'||photo;
    }
    if(mode==='study') {
      button(0,'Ya las tengo','Cruzar · 15 min');hint='Piedras marcadas, de izquierda a derecha: '+pattern.map(row=>row?'abajo':'arriba').join(', ');
    }
    if(mode==='ford') {
      button(0,'Piedra de arriba');button(1,'Piedra de abajo');tools.look.hidden=false;
      hint='Agua sobre las piedras. Elige una del par '+(stone+1)+' de 3.';
    }
    canvas.setAttribute('aria-label',hint);
  }
  function reset() {
    place='salida';water=food=0;energy=maxEnergy;now=startTime;fast=false;photo=false;visited=['salida'];
    weather=forecasts[Math.floor(Math.random()*forecasts.length)];mode='pack';
    next=null;elapsed=clock=stone=0;landing=bankStart;souvenir.hidden=true;get('.hike-book').open=false;
    const mask=1+Math.floor(Math.random()*6);pattern=[mask&1,(mask>>1)&1,(mask>>2)&1];
    caption.textContent='La cantimplora y las barritas son para los dos, ida y vuelta.';options();
  }
  function end(won,message) {
    mode='done';options();
    if(won && photo) {
      if(terrain?.naturalWidth) print.drawImage(terrain,terrain.width*.32,0,terrain.width*.65,terrain.height*.65,0,0,300,174);
      else {print.fillStyle='#b0c59c';print.fillRect(0,0,300,174);}
      hikers(print,152,174,2.65,false);souvenir.hidden=false;
    }
    caption.textContent=message;
    if (won) {mode='refuge';elapsed=0;}
    else session.finish('Toca dar la vuelta','Preparar otra ruta');
  }
  function settle(message) {
    if(now>weather.sunset) {end(false,'Se os ha hecho de noche a las '+getTime(weather.sunset)+'.');return;}
    if(mode==='map' && !canLeave()) {
      end(false,'Desde '+places[place].name+' ya no queda un tramo que podáis completar con vuestra agua, fuerza y horas de luz.');return;
    }
    caption.textContent=message;options();
  }
  function chooseTrail(index) {
    const edge=paths[place][index];if(!edge) return;
    const trip=estimate(edge);
    if(reason(trip)) {caption.textContent=reason(trip)+'. Consultad la mochila o cambiad el paso.';return;}
    next=trip.id;water-=trip.water;energy-=trip.energy;now=trip.eta;mode='walk';elapsed=0;
    caption.textContent='Marcha hacia '+places[next].name.toLowerCase()+' · '+trip.duration+' min.';
    for(const el of [...choices,...Object.values(tools)]) el.setAttribute('aria-disabled','true');
    showHeader();
  }
  function arrive() {
    place=next;visited.push(place);next=null;mode='map';
    if(place==='refugio') {
      end(true,'Habéis llegado al refugio a las '+getTime(now)+', con '+(weather.sunset-now)+' min de luz y '+water+(water===1?' trago de agua.':' tragos de agua.')+(photo?' Nos llevamos la foto del mirador.':''));return;
    }
    if(place==='vado') {
      mode='study';stone=0;landing=bankStart;
      settle('Memorizad las tres marcas de izquierda a derecha. Cruzar lleva 15 min. Un resbalón cuesta otros 25 min y 1 de fuerza.');return;
    }
    const notes={pinar:'Aquí hay sombra. Podéis buscar la fuente o atajar hasta el arroyo.',loma:'Desde aquí podéis bajar al vado o desviaros por agua.',
      fuente:'Rellenad de dos en dos tragos. Cada parada cuesta 15 min. Con siete u ocho tragos tardáis más en caminar.',
      collado:'Habéis pasado a tiempo. Mirad cuánta fuerza hará falta para la bajada.',
      mirador:'¿Nos hacemos una foto aquí? La parada son 20 minutos.',
      cima:'¡Cima! Todavía falta bajar al refugio. La pedrera es rápida y exigente. Por el bosque hay sombra.',
      bosque:'Desde los árboles ya se ve el tejado del refugio.',pedrera:'Se acaba la piedra suelta. Queda la última senda al refugio.'};
    settle(notes[place]);
  }
  function act(action) {
    const index=['first','second','third'].indexOf(action);
    if(mode==='pack' && index>=0) {
      water=packs[index].water;food=packs[index].food;mode='map';settle('¿Pinar o loma? Comparad el agua y la hora de llegada.');return;
    }
    if(mode==='map') {
      if(index>=0) {chooseTrail(index);return;}
      if(action==='pace') {fast=!fast;options();caption.textContent=fast?'A este paso llegáis antes, pero gastaréis más fuerza.':'Paso normal. Guardáis fuerzas para la vuelta.';return;}
      if(action==='eat' && food>0 && energy<maxEnergy) {
        food--;energy=Math.min(maxEnergy,energy+3);now+=15;settle('Compartís una barrita. La parada os ha llevado 15 min.');return;
      }
      if(action==='fill' && place==='fuente' && water<maxWater) {
        water=Math.min(maxWater,water+2);now+=15;settle('Ya hay más agua en la cantimplora. Han pasado 15 minutos.');return;
      }
      if(action==='photo' && place==='mirador' && !photo) {
        photo=true;now+=20;settle('Foto guardada. Ahora a por la cima.');return;
      }
      return;
    }
    if(mode==='study' && action==='first') {
      now+=15;mode='ford';settle('La corriente tapa las marcas. ¿Arriba o abajo en el primer par?');return;
    }
    if(mode!=='ford' || (index!==0 && index!==1 && action!=='look')) return;
    if(action==='look'||index!==pattern[stone]) {
      const slip=action!=='look';now+=slip?25:15;
      if(slip && !energy) {end(false,'Se ha movido la piedra y ya no quedan fuerzas para volver a cruzar.');return;}
      if(slip) energy--;
      mode='study';stone=0;landing=bankStart;
      settle(slip?'¡Esa se mueve! Volvéis a la orilla. Han pasado 25 min y habéis gastado 1 de fuerza.':'Esperáis 15 min a que se vean otra vez las marcas.');return;
    }
    mode='hop';elapsed=0;landing=spot(stone,index);
    for(const el of [...choices,tools.look]) el.setAttribute('aria-disabled','true');
  }
  function step(dt) {
    clock+=dt;
    if (mode==='refuge') {
      elapsed+=dt;
      if (elapsed>=1.8) onFinish(photo ? {src:print.canvas.toDataURL('image/jpeg',.9),alt:'Los dos en el mirador de la ruta.'} : undefined);
      return;
    }
    if(mode!=='walk' && mode!=='hop') return;
    elapsed+=dt;
    if(mode==='walk' && elapsed>=.72) {arrive();return;}
    if(mode==='hop' && elapsed>=.45) {
      stone++;elapsed=0;
      if(stone===4) {mode='map';settle('¡En la otra orilla! Comprobad si aún da tiempo a llegar al paso del collado.');return;}
      if(stone===3) {landing=bankEnd;return;}
      mode='ford';settle(stone===1?'Bien. ¿Qué piedra era la segunda?':'Solo queda el último par.');
    }
  }
  function hikers(ctx,x,y,scale,moving,jump=0) {
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.lineCap='round';ctx.lineJoin='round';
    function line(points,color,width) {
      ctx.beginPath();ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
    }
    for(const [i,her] of [true,false].entries()) {
      const dx=i*23-12, swing=moving?Math.sin(clock*12+i)*4:1;
      ctx.save();ctx.translate(dx,-jump-(her?0:2));
      ctx.fillStyle='#26392d72';ctx.beginPath();ctx.ellipse(0,0,13,3,0,0,Math.PI*2);ctx.fill();
      for(const k of [-1,1]) {
        line([[k*3,-19],[k*4+swing*k*.5,-9],[k*4+swing*k,-2]],'#343a3e',5);
        line([[k*4+swing*k-1,-1],[k*4+swing*k+3,-1]],'#634739',4);
      }
      line([[-6,-35],[-7,-24]],'#c89557',9);
      line([[0,-37],[0,-20]],her?'#9a4951':'#34594e',13);
      line([[4,-33],[8,-25],[12,-27]],'#d8ac8a',4);line([[13,-29],[10+swing,-2]],'#a77747',2);
      if(!calendarFaces.draw(ctx,'malaga',her,0,-37,15)) {
        ctx.fillStyle='#e6ba97';ctx.beginPath();ctx.arc(0,-44,7,0,Math.PI*2);ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }
  function paintMap() {
    ctx.fillStyle='#abc099';ctx.fillRect(0,0,720,416);
    if(terrain?.naturalWidth)ctx.drawImage(terrain,0,0,720,416);
    const downhill=visited.includes('cima');
    const dusk=Math.max(0,Math.min(1,(now-(weather.sunset-150))/150));
    if(dusk) {ctx.fillStyle='rgba(102,53,81,'+(dusk*.28)+')';ctx.fillRect(0,0,720,416);}
    const edges=paths[place];
    for(const [id,routes] of Object.entries(paths)) for(const [to] of routes) {
      if(!downhill && ['cima','bosque','pedrera'].includes(id)) continue;
      const a=places[id], b=places[to];
      const used=visited.some((v,i)=>v===id&&visited[i+1]===to);
      const open=place===id && mode!=='done';
      ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.setLineDash([]);
      ctx.strokeStyle=used||open?'#473e38':'#544e4790';ctx.lineWidth=used||open?6:3;ctx.stroke();
      ctx.setLineDash(used?[]:[8,6]);ctx.lineWidth=used||open?3:1.5;ctx.strokeStyle=used?'#ffe3a1':open?'#fff5cd':'#f3e2b5';ctx.stroke();ctx.setLineDash([]);
    }
    for(const [id,p] of Object.entries(places)) {
      if(!downhill && ['bosque','pedrera','refugio'].includes(id)) continue;
      const open=edges.some(([to])=>to===id);
      ctx.fillStyle=id===place?'#852f46':open?'#fff0c7':'#d7c6a5';ctx.strokeStyle='#423b35';ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(p.x,p.y,id==='cima'?9:7,0,2*Math.PI);ctx.fill();ctx.stroke();
      if(id===place||open||(downhill?['cima','refugio']:['fuente','cima','mirador']).includes(id)) {
        const label=id==='salida'?'Salida':p.name;
        ctx.font='bold 18px sans-serif';const w=ctx.measureText(label).width+15;
        const yy=p.y+11;
        ctx.fillStyle=open?'#fcf0d2':'#294d40';ctx.fillRect(p.x-w/2,yy,w,23);
        ctx.fillStyle=open?'#3b362e':'#fff2d5';ctx.textAlign='center';ctx.fillText(label,p.x,yy+17);
      }
    }
    const a=places[place],b=places[next]||a,t=mode==='walk'?Math.min(1,elapsed/.72):0;
    hikers(ctx,a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t-4,.84,mode==='walk');
  }
  function paintFord() {
    ctx.fillStyle='#498e88';ctx.fillRect(0,0,720,416);
    if(river?.naturalWidth)ctx.drawImage(river,0,0,720,416);
    for(let i=0;i<3;i++) for(let row=0;row<2;row++) {
      const {x,y}=spot(i,row),onStep=i===stone && mode==='ford';
      ctx.fillStyle='#264f508c';ctx.beginPath();ctx.ellipse(x+5,y+8,46,25,-.1,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#908e7b';ctx.strokeStyle=onStep?'#fff1c1':'#605f52';ctx.lineWidth=onStep?4:2;
      ctx.beginPath();ctx.ellipse(x,y,43,23,-.1,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.fillStyle='#b2ac96';ctx.beginPath();ctx.ellipse(x-4,y-3,33,16,-.14,0,Math.PI*2);ctx.fill();
      if(mode==='study' && pattern[i]===row) {
        ctx.fillStyle='#fff4db';ctx.fillRect(x-13,y-9,26,7);ctx.fillStyle='#edbd42';ctx.fillRect(x-13,y,26,7);
      } else {
        ctx.strokeStyle='#6e7770';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-23,y+3);ctx.lineTo(x-14,y);ctx.lineTo(x-8,y+2);ctx.stroke();
      }
    }
    const from=stone>0?spot(stone-1,pattern[stone-1]):bankStart;
    const t=mode==='hop'?Math.min(1,elapsed/.45):0;
    hikers(ctx,from.x+(landing.x-from.x)*t,from.y+(landing.y-from.y)*t,.96,mode==='hop',Math.sin(Math.PI*t)*24);
  }
  function paint() {
    if(['study','ford','hop'].includes(mode)) paintFord(); else paintMap();
  }
  const book=get('.hike-legs');
  book.innerHTML=Object.entries(paths).filter(([,edges])=>edges.length).map(([id,edges])=>
    '<p><b>'+places[id].name+'</b> · '+edges.map(([dest,t,w,e,sun])=>places[dest].name+' ('+t+' min, '+w+' agua, '+e+' fuerza, '+(sun?'sol':'sombra')+')').join(' / ')+'</p>').join('');
  const session=arcadeSession(host,get,{reset,step,paint,act,release(){},keys:{'1':'first','2':'second','3':'third',r:'look',m:'pace',b:'eat',f:'fill',c:'photo'}});
  session.onBoardTap((x,y)=>{
    if(mode==='map') {
      const i=paths[place].findIndex(([id])=>Math.hypot(x-places[id].x,y-places[id].y-4)<37);
      if(i>=0) chooseTrail(i);
    } else if(mode==='ford' && Math.abs(x-stoneX[stone])<64) {
      const row=stoneY[stone].findIndex(sy=>Math.abs(y-sy)<38);
      if(row>=0) act(row===0?'first':'second');
    }
  });
  reset();terrain=session.image('mapa-sendero.webp');river=session.image('vado-sendero.webp');paint();
  return session.close;
}
