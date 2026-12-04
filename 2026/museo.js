function renderScienceMuseum(host, onFinish) {
  const names=['Aire','Luces','Balanza','Espejo'];
  const goals=[
    ['Mete la pelota en el aro de la izquierda.','Ahora llévala hasta el aro de arriba a la derecha.'],
    ['Consigue un círculo amarillo en el centro.','Cambia la mezcla hasta que el centro sea cian.'],
    ['Equilibra la barra con las dos pesas. A la izquierda cuelgan 2 kg del tercer gancho.','La pesa de la izquierda ahora es de 3 kg. Busca otro reparto.'],
    ['Mueve la luz hasta que en el cristal solo se vea ella.','Deja media cara de cada uno y sube mi asiento hasta que coincidan los ojos. Haz la foto.'],
  ];
  const colorNames=['apagado','rojo','verde','amarillo','azul','magenta','cian','blanco'];
  const models=[
    {done:0,power:0,angle:0,ballX:320,ballY:209},
    {done:0,mask:0},
    {done:0,slots:[0,0],selected:0,angle:0},
    {done:0,mix:2,offset:2},
  ];
  const get=gamePage(host,8,'¿Y esto qué hace?',`
    <div class="science-lab">
      <div class="lab-heading"><div role="group" aria-label="Mesas del museo" class="lab-tabs">
        ${names.map((name,i)=>`<button type="button" class="lab-tab" data-table="${i}" aria-keyshortcuts="${i+1}">${name}<span aria-hidden="true"></span></button>`).join('')}
      </div><span class="lab-tally"></span></div>
      <p class="lab-goal" aria-live="polite"></p>
      <canvas class="lab-bench" width="960" height="402" role="img"></canvas>
      <div class="lab-controls"></div>
      <div class="lab-reading"><span></span><button class="action lab-check" type="button"></button></div>
      <p class="lab-msg" role="status"></p>
      <button class="action lab-finish" type="button" hidden>Terminar la visita</button>
    </div>`);
  const root=get('.science-lab'), tabs=[...root.querySelectorAll('.lab-tab')], tally=get('.lab-tally');
  const goal=get('.lab-goal'), canvas=get('canvas'), ctx=canvas.getContext('2d');
  const controls=get('.lab-controls'), reading=get('.lab-reading span'), check=get('.lab-check');
  const message=get('.lab-msg'), finish=get('.lab-finish');
  const listeners=new AbortController(), options={signal:listeners.signal};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'), faces=new Image();
  let table=0, photo, frame=0, last=0, phase=0, drag=null;
  ctx.scale(canvas.width/museumBench.width,canvas.height/museumBench.height);
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  function paint() {
    museumBench.draw(ctx,table,models[table],faces,phase,!reduced.matches,drag);
  }
  function tick(now) {
    frame=0;
    const dt=last?Math.min((now-last)/1000,.065):0;last=now;
    const s=models[table], follow=reduced.matches?1:1-Math.exp(-dt*9);
    let moving=false;
    if(table===0){
      const target=museumBench.ballAt(s.angle,s.power);
      s.ballX+=(target.x-s.ballX)*follow;s.ballY+=(target.y-s.ballY)*follow;
      moving=(!reduced.matches&&s.power>0)||Math.hypot(s.ballX-target.x,s.ballY-target.y)>.2;
    }else if(table===2){
      const target=museumBench.tilt(s);s.angle+=(target-s.angle)*follow;
      moving=Math.abs(s.angle-target)>.0005;
    }
    phase+=dt;paint();
    if(moving)frame=requestAnimationFrame(tick);else last=0;
  }
  function refreshDrawing() {
    if(!document.hidden && !frame && !listeners.signal.aborted) frame=requestAnimationFrame(tick);
  }
  function stopFrame() {cancelAnimationFrame(frame);frame=last=0;}
  function range(id,label,min,max,value) {
    return `<label class="lab-range"><span>${label} <b data-value="${id}"></b></span><input type="range" data-knob="${id}" min="${min}" max="${max}" step="1" value="${value}"></label>`;
  }
  const button=(cmd,label)=>`<button type="button" data-cmd="${cmd}">${label}</button>`;
  function showTable(i) {
    if(drag && canvas.hasPointerCapture(drag.id))canvas.releasePointerCapture(drag.id);
    drag=null;stopFrame();table=i;message.textContent='';
    const s=models[i];
    if(i===0)controls.innerHTML=range('power','Potencia',0,6,s.power)+range('angle','Boquilla',-3,3,s.angle);
    if(i===1)controls.innerHTML=['Rojo','Verde','Azul'].map((name,k)=>button('lamp'+k,name)).join('');
    if(i===2)controls.innerHTML=`<div class="lab-weights" role="group" aria-label="Elige una pesa">${button('weight0','1 kg')}${button('weight1','2 kg')}</div>
      <div class="lab-hooks" role="group" aria-label="Cuelga la pesa seleccionada">${[1,2,3,4].map(n=>button('hook'+n,'Gancho '+n)).join('')}</div>`;
    if(i===3)controls.innerHTML=range('mix','Reparto de luz',0,4,s.mix)+`<div class="lab-seat">${button('raise','Subir asiento')}${button('lower','Bajar asiento')}</div>`;
    canvas.dataset.table=String(i);
    sync();paint();refreshDrawing();
  }
  function sync() {
    const s=models[table],total=models.reduce((sum,m)=>sum+m.done,0);
    for(const [i,tab] of tabs.entries()){
      tab.setAttribute('aria-pressed',String(i===table));
      tab.setAttribute('aria-label',names[i]+', '+models[i].done+' de 2 hallazgos');
      tab.querySelector('span').textContent=models[i].done===2?' ✓':'';
    }
    tally.textContent=total+' / 8 hallazgos';
    goal.textContent=s.done<2?goals[table][s.done]:'Ya tienes los dos hallazgos de esta mesa. Puedes seguir probando.';
    finish.hidden=total!==8;check.hidden=s.done===2;
    check.textContent=['Comprobar el aro','Comprobar la mezcla','Comprobar el equilibrio',s.done===1?'Hacer la foto':'Mirar el reflejo'][table];
    let detail='';
    const labels={};
    if(table===0){
      labels.power=s.power+' / 6';
      labels.angle=s.angle===0?'recta':Math.abs(s.angle)+' a la '+(s.angle<0?'izquierda':'derecha');
      if(!s.power)detail='La pelota descansa en la boquilla.';
      else if(s.done<2){
        const target=museumBench.jets[s.done];
        const dy=target.power-s.power;
        const dx=museumBench.ballAt(target.angle,target.power).x-museumBench.ballAt(s.angle,s.power).x;
        detail=dy?'La pelota queda '+(dy>0?'por debajo':'por encima')+' del aro.':Math.abs(dx)>10?'El aro queda a la '+(dx<0?'izquierda.':'derecha.'):'La pelota queda dentro del aro.';
      }else detail='La pelota flota en el chorro.';
    }else if(table===1){
      for(let k=0;k<3;k++)get('[data-cmd="lamp'+k+'"]').setAttribute('aria-pressed',String(!!(s.mask&(1<<k))));
      detail='Centro de la pantalla · '+colorNames[s.mask];
    }else if(table===2){
      for(let k=0;k<2;k++)get('[data-cmd="weight'+k+'"]').setAttribute('aria-pressed',String(k===s.selected));
      for(let k=1;k<=4;k++){
        const w=s.slots.indexOf(k)+1;
        get('[data-cmd="hook'+k+'"]').setAttribute('aria-label','Gancho '+k+(w?', con '+w+' kg':', libre'));
      }
      const t=museumBench.tilt(s);
      detail=(t===0?'La barra está nivelada.':t<0?'Baja el lado izquierdo.':'Baja el lado derecho.')+' 1 kg '+(s.slots[0]?'en el gancho '+s.slots[0]:'en la mesa')+' · 2 kg '+(s.slots[1]?'en el gancho '+s.slots[1]:'en la mesa');
    }else{
      labels.mix=['Solo ella','Más luz para ella','Mitad y mitad','Más luz para él','Solo él'][s.mix];
      detail=s.mix===0?'En el cristal solo se ve ella.':s.mix===4?'En el cristal solo se ve él.':s.offset===0?'Los ojos están a la misma altura.':'Sus ojos quedan más '+(s.offset>0?'abajo.':'arriba.');
      get('[data-cmd="raise"]').disabled=s.offset===-3;get('[data-cmd="lower"]').disabled=s.offset===3;
    }
    for(const input of controls.querySelectorAll('input')){
      const id=input.dataset.knob;input.value=s[id];input.setAttribute('aria-valuetext',labels[id]);get('[data-value="'+id+'"]').textContent=labels[id];
    }
    reading.textContent=detail;canvas.setAttribute('aria-label',names[table]+'. '+detail);
  }
  function change(cmd) {
    const s=models[table], value=Number(cmd.slice(-1));message.textContent='';
    if(cmd.startsWith('lamp'))s.mask^=1<<value;
    else if(cmd.startsWith('weight'))s.selected=value;
    else if(cmd.startsWith('hook')){
      if(s.slots[1-s.selected]===value){message.textContent='Ese gancho ya tiene la otra pesa. Prueba uno libre.';return;}
      s.slots[s.selected]=s.slots[s.selected]===value?0:value;
    }else if(cmd==='raise'||cmd==='lower')s.offset=clamp(s.offset+(cmd==='raise'?-1:1),-3,3);
    sync();refreshDrawing();
  }
  function visitCheck() {
    const s=models[table],r=s.done;
    if(r===2)return;
    if(table===3 && !faces.naturalWidth){
      message.textContent='Estamos cargando vuestros dibujos. Puedes probar otra mesa mientras tanto.';
      if(faces.complete)faces.src='recuerdos/espejo-granada.webp';
      return;
    }
    const jet=museumBench.jets[r];
    const valid=[
      ()=>s.power===jet.power && s.angle===jet.angle,
      ()=>s.mask===(r===0?3:6),
      ()=>s.slots.every(Boolean) && museumBench.tilt(s)===0,
      ()=>r===0?s.mix===0:s.mix===2 && s.offset===0,
    ][table]();
    if(!valid){
      message.textContent=[
        'Prueba a cambiar la fuerza del aire o a girar la boquilla.',
        r===0?'Prueba a encender el rojo y el verde juntos.':'Prueba el verde y el azul juntos.',
        'Cuelga las dos pesas a la derecha. Cuanto más lejos del centro, más baja ese lado.',
        r===0?'Lleva toda la luz hacia ella.':'Reparte la luz por igual y alinea los ojos con el asiento.',
      ][table];return;
    }
    if(table===3 && r===1){
      paint();
      const print=document.createElement('canvas');
      print.width=640;print.height=360;
      print.getContext('2d').drawImage(canvas,144,6,672,378,0,0,640,360);
      photo={src:print.toDataURL('image/jpeg',.9),alt:'Vuestros retratos de Granada, mitad y mitad en el espejo del museo.'};
    }
    s.done++;sync();refreshDrawing();
    message.textContent=[
      ['¡Ha entrado! El segundo aro está más alto.','Has alcanzado los dos aros.'],
      ['¡Amarillo! Ahora prueba con otro par de focos.','¡Cian! Ya tienes las dos mezclas.'],
      ['¡En equilibrio! Vamos a poner un kilo más a la izquierda.','Las dos cargas han quedado en equilibrio.'],
      ['Ahí está ella. Ahora te toca salir a ti también.','¡Ya tenemos la foto del espejo!'],
    ][table][r];
    if(!finish.hidden)finish.focus({preventScroll:true});
    else if(s.done===2)tabs[models.findIndex(m=>m.done<2)].focus({preventScroll:true});
  }
  root.addEventListener('click',e=>{
    const tab=e.target.closest('[data-table].lab-tab'),cmd=e.target.closest('[data-cmd]');
    if(tab)showTable(Number(tab.dataset.table));else if(cmd)change(cmd.dataset.cmd);
  },options);
  controls.addEventListener('input',e=>{
    if(!e.target.matches('input[type=range]'))return;
    models[table][e.target.dataset.knob]=Number(e.target.value);message.textContent='';sync();refreshDrawing();
  },options);
  root.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||!['1','2','3','4'].includes(e.key))return;
    e.preventDefault();const i=Number(e.key)-1;showTable(i);tabs[i].focus({preventScroll:true});
  },options);
  const point=e=>{
    const r=canvas.getBoundingClientRect();
    return {x:(e.clientX-r.left)*museumBench.width/r.width,y:(e.clientY-r.top)*museumBench.height/r.height};
  };
  function nearestHook(p) {
    for(let n=1;n<=4;n++){
      const h=museumBench.hook(n,models[2].angle);
      if(Math.abs(p.x-h.x)<24 && p.y>h.y-36 && p.y<h.y+68)return n;
    }
    return 0;
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0||drag)return;
    const p=point(e),s=models[table];
    if(table===1){
      const i=museumBench.lightX.findIndex(x=>Math.abs(p.x-x)<48);if(i>=0 && p.y>185)change('lamp'+i);
    }else if(table===2){
      const slot=nearestHook(p), selected=slot?s.slots.indexOf(slot):s.slots.findIndex((value,i)=>!value && p.y>198 && Math.abs(p.x-(465+i*55))<30);
      if(selected>=0){
        change('weight'+selected);drag={id:e.pointerId,weight:selected,x:p.x,y:p.y};canvas.setPointerCapture(e.pointerId);refreshDrawing();
      }else if(slot){
        change('hook'+slot);
      }
    }else if((table===0 && p.y>191 && Math.abs(p.x-320)<80)||(table===3 && p.x>170 && p.x<470)){
      drag={id:e.pointerId,x:p.x,y:p.y,initial:table===0?s.angle:s.offset};canvas.setPointerCapture(e.pointerId);
    }else if(table===3 && p.y>86 && p.y<161){
      if(p.x<175)s.mix=clamp(s.mix-1,0,4);else if(p.x>465)s.mix=clamp(s.mix+1,0,4);
      message.textContent='';sync();refreshDrawing();
    }
  },options);
  canvas.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return;
    const p=point(e),s=models[table];
    if(table===2){drag.x=p.x;drag.y=p.y;refreshDrawing();return;}
    if(table===0)s.angle=clamp(drag.initial+Math.round((p.x-drag.x)/24),-3,3);
    else s.offset=clamp(drag.initial+Math.round((p.y-drag.y)/15),-3,3);
    message.textContent='';sync();refreshDrawing();
  },options);
  canvas.addEventListener('pointerup',e=>{
    if(drag?.id!==e.pointerId || table!==2)return;
    const p=point(e),s=models[2],slot=nearestHook(p);
    if(slot && s.slots[1-drag.weight]!==slot)s.slots[drag.weight]=slot;
    else if(!slot && p.y>190)s.slots[drag.weight]=0;
    else if(slot)message.textContent='Ese gancho ya tiene la otra pesa.';
    sync();
  },options);
  canvas.addEventListener('lostpointercapture',()=>{drag=null;refreshDrawing();},options);
  check.addEventListener('click',visitCheck,options);
  finish.addEventListener('click',()=>onFinish(photo),options);
  faces.addEventListener('load',()=>{
    if(table===3)message.textContent='';
    refreshDrawing();
  },options);
  faces.src='recuerdos/espejo-granada.webp';
  reduced.addEventListener('change',refreshDrawing,options);
  document.addEventListener('visibilitychange',()=>document.hidden?stopFrame():refreshDrawing(),options);
  showTable(0);
  return ()=>{stopFrame();listeners.abort();};
}
