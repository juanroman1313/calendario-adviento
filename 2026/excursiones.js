function renderZooCamera(host) {
  const animals = [
    {name:'Jirafa', title:'Fotografía a la jirafa', aim:21, clue:'Busca junto a la acacia.'},
    {name:'Lémur', title:'Fotografía al lémur', aim:79, clue:'Mira entre las ramas. Tiene la cola a rayas.'},
    {name:'Flamencos', title:'Fotografía a los flamencos', aim:51, clue:'Están en la orilla del estanque.'},
  ];
  const get = gamePage(host, 5, 'Fotos en el zoo', `
    <p>Te toca llevar la cámara. Encuadra los animales y haz tres fotos para nuestro álbum.</p>
    <div class="zoo-header"><strong class="zoo-target"></strong><span class="zoo-counter"></span></div>
    <div class="zoo-view" role="img" aria-label="Visor de la cámara en el zoo">
      <img src="recuerdos/zoo-panorama.webp" draggable="false" alt=""><i class="zoo-sight" aria-hidden="true"></i>
    </div>
    <div class="zoo-controls"><label class="zoo-slider">Mover la cámara
      <input type="range" min="21" max="79" step="1" value="50"></label>
      <button type="button" class="action zoo-shutter" aria-keyshortcuts="Space">Hacer foto</button></div>
    <p class="play-message" role="status"></p>
    <ul class="zoo-album" aria-label="Fotos del álbum"></ul>
    <div class="outing-memory" hidden><span class="art art--zoo" role="img" aria-label="Los dos en el zoo con las gorras hacia atrás"></span>
      <p>Y después de hacerles fotos a todos, una de los dos.</p></div>
    <button type="button" class="text-action zoo-replay" hidden>Hacer otro álbum</button>`);
  const view = get('.zoo-view'), scenery = get('.zoo-view img'), slider = get('input');
  const shutter = get('.zoo-shutter'), album = get('.zoo-album'), counter = get('.zoo-counter');
  const target = get('.zoo-target'), message = get('.play-message'), replay = get('.zoo-replay');
  const events = new AbortController(), opts = {signal:events.signal};
  let index = 0, position = 50, drag = null;
  function aim(value) {
    position = Math.max(21,Math.min(79,Math.round(value))); slider.value = position;
    scenery.style.transform = 'translate(-' + position + '%, -46%)';
    const seen = animals.find(a => Math.abs(a.aim-position)<=6);
    slider.setAttribute('aria-valuetext',seen ? seen.name + ' en el centro' : 'Vegetación entre los animales');
    view.setAttribute('aria-label',seen ? 'En el visor: ' + seen.name : 'En el visor: vegetación');
  }
  function reset() {
    index = 0; drag = null; aim(50); album.replaceChildren(); get('.zoo-controls').hidden = false;
    target.textContent = animals[0].title; counter.textContent = '0 de 3';
    message.textContent = animals[0].clue; replay.hidden = get('.outing-memory').hidden = true;
  }
  function shoot() {
    if (index >= animals.length) return;
    const animal = animals[index];
    if (Math.abs(position-animal.aim)>6) {
      message.textContent = 'Todavía no está en el centro. ' + animal.clue; return;
    }
    const photo = document.createElement('li');
    const print = document.createElement('span'), caption = document.createElement('span');
    print.className = 'zoo-print'; print.setAttribute('role','img'); print.setAttribute('aria-label','Foto de ' + animal.name);
    print.style.backgroundPositionX = ((2.4 * position - 50)/1.4) + '%';
    caption.textContent = animal.name; photo.append(print,caption); album.append(photo);
    index++; counter.textContent = index + ' de 3';
    if (index < animals.length) {
      target.textContent = animals[index].title;
      message.textContent = 'Foto guardada. ' + animals[index].title + '. ' + animals[index].clue;
      return;
    }
    target.textContent = 'Nuestro álbum'; message.textContent = '¡Ya tenemos las tres fotos!';
    get('.zoo-controls').hidden = true; replay.hidden = get('.outing-memory').hidden = false;
    replay.focus({preventScroll:true});
  }
  slider.addEventListener('input', () => aim(Number(slider.value)),opts);
  host.addEventListener('keydown', e => {
    if (index >= animals.length || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      aim(position + (e.key === 'ArrowLeft' ? -1 : 1));
    } else if (e.code === 'Space') {
      e.preventDefault();
      if (!e.repeat) shoot();
    }
  },opts);
  view.addEventListener('pointerdown', e => {
    if (index === animals.length || e.button !== 0 || drag) return;
    drag = {id:e.pointerId,x:e.clientX,start:position}; view.setPointerCapture(e.pointerId);
  },opts);
  view.addEventListener('pointermove', e => {
    if (drag?.id === e.pointerId) aim(drag.start - (e.clientX-drag.x)*100/(2.4*view.clientWidth));
  },opts);
  view.addEventListener('lostpointercapture', () => { drag = null; },opts);
  shutter.addEventListener('click',shoot,opts);
  replay.addEventListener('click',() => { reset(); slider.focus({preventScroll:true}); },opts);
  reset(); return () => events.abort();
}
