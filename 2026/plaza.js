const plazaPlaces = [
  { x:34.4, y:46.1, height:9, name:'la terraza', clue:'Mira junto a las sillas de la terraza.' },
  { x:59.7, y:40.2, height:7.5, name:'los naranjos', clue:'Está bajo los naranjos, cerca de la pareja que pasea.' },
  { x:65.4, y:68.4, height:11, name:'el baile', clue:'Busca entre la fuente y la gente que baila.' },
  { x:49.6, y:77, height:12, name:'el perro', clue:'¿Ves al perro que olfatea una naranja? Mira cerca.' },
  { x:77.2, y:92.3, height:13, name:'la fuente', clue:'Mira delante de la fuente, cerca del grupo que se hace un selfi.' },
];

// Shared by the reference portrait and the figure in the square.
const plazaChildren = [
  { hair:'#64412f', skin:'#f0bd96', top:'#e9af43', pants:'#536f78', band:'#a4464f', style:0 },
  { hair:'#483631', skin:'#b77c58', top:'#a45b67', pants:'#e1ba82', band:'#dfad4c', style:1 },
  { hair:'#bd8353', skin:'#efbf97', top:'#e6b454', pants:'#886254', band:'#6a916d', style:2 },
  { hair:'#563a33', skin:'#dba27a', top:'#70928b', pants:'#9b6268', band:'#d9ad53', style:0 },
  { hair:'#80503c', skin:'#e7ad86', top:'#8eac87', pants:'#597a90', band:'#b1574a', style:1 },
];

function plazaChild({hair,skin,top,pants,band,style}) {
  const locks = style === 0 ? '<path d="M14 12Q8 8 7 16Q7 21 4 23Q12 26 15 18M30 11Q36 10 36 16Q36 22 39 23Q31 26 29 18"/>'
    : style === 1 ? '<path d="M12 15Q8 7 15 5Q18 0 23 4Q31 1 33 9L32 17Z"/>'
      : '<path d="M12 10Q9 20 10 29Q19 32 32 28L32 12Z"/>';
  return `<svg viewBox="0 0 44 74" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
    <g stroke="#583b36" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round">
      <g fill="${hair}">${locks}</g>
      <path fill="${skin}" d="m17 47 8 1-4 19-5 1zm8 0 6 1 1 18-5 1z"/>
      <path fill="#815848" d="m16 65 5 .5.3 4.2q-3 3-10 1.1.2-3.3 4.7-5.8zm11 .3 5-.6q4.8 2.1 5.4 5.3-5.2 2.3-10 .6z"/>
      <path fill="${skin}" d="m14 26 5 3-7 14q-1.7 4-4 .7-2.2-1 .5-5zm15 .5 4.5 1 2 12.7q2.5 4.5-.6 5-2.5 1-3.9-4.5z"/>
      <path fill="${top}" d="m16 24 3-1.5h7l4 1.7 5 8-5.1 2.6-1.9-3 1.8 12.1-15.2.8.8-13.2-2.9 3-4.7-2.7z"/>
      <path fill="${pants}" d="m16 25.4 2.2-.6 1.9 6.4h5l2-6.6 2.2 1.1-1.1 7.4 2.7 16.7-7.5.9-1-3.2-1.7 3.2-7-.7 3-16.9z"/>
      <path fill="${skin}" d="M18.8 18.8h6.5l.6 5.4q-4.2 4.1-7.2.1z"/>
      <path fill="${skin}" d="M12.7 11q1.3-8.4 10.7-7.9 8.3.7 8.2 10.3l-1.8 5.4q-4.9 7-12 2.7-3-1.9-4.2-5-3-1-1.9-3.3z"/>
      <path fill="${hair}" d="M12.5 15q-2-7.4 2.7-10.7 8-6 14.8.8 3.7 3.7 1.3 9.2l-2.1-4.2q-5.5 1.1-10-2.5-1.8 4-5 4.3l-.3 3.6z"/>
      <g fill="#50382e" stroke="none"><circle cx="19.7" cy="14.7" r=".95"/><circle cx="26.4" cy="14.4" r=".95"/></g>
      <path d="M21.5 18.9q1.8 1.2 3.5-.5" stroke-width=".8" fill="none"/>
      ${style === 0 ? `<path fill="${band}" d="m12.3 10-4.1-2.2-.1 4.4 3.8-.9 2.3 2.2 1.5-4.6z"/>` : ''}
    </g></svg>`;
}

function renderEli(host) {
  const get = gamePage(host, 11, '¿Dónde está Eli?', `
    <div class="plaza-brief"><span class="plaza-sample">${plazaChild(plazaChildren[0])}</span>
      <p>Esta es Eli. Fíjate en el lazo rojo y el peto azul. Encuéntrala tres veces en la plaza.</p></div>
    <div class="plaza-toolbar"><b class="plaza-round"></b><div>
      <button type="button" class="text-action plaza-zoom" aria-pressed="false">Acercar</button>
      <button type="button" class="text-action plaza-hint">Pista</button></div></div>
    <div class="plaza-frame" tabindex="0" role="region" aria-label="Plaza ilustrada. Recorre los personajes con las flechas izquierda y derecha. Pulsa Intro para elegir.">
      <div class="plaza-picture"><img src="recuerdos/plaza-eli.webp" alt="Una plaza andaluza con una terraza, una fuente, naranjos y gente bailando."></div>
    </div>
    <p class="play-message" role="status"></p>
    <div class="plaza-memory" hidden><span class="art art--eli" role="img" aria-label="Dos manos adultas sostienen una mano pequeña"></span><p>Los tres de la mano.</p></div>
    <button type="button" class="action plaza-next" hidden></button>`);
  const picture = get('.plaza-picture'), frame = get('.plaza-frame'), status = get('.play-message');
  const roundLabel = get('.plaza-round'), zoom = get('.plaza-zoom'), hint = get('.plaza-hint');
  const next = get('.plaza-next'), memory = get('.plaza-memory');
  const events = new AbortController(), listener = {signal:events.signal};
  let round, spots, target, found, enlarged = false;
  function shuffled(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i],result[j]] = [result[j],result[i]];
    }
    return result;
  }
  function magnify(on) {
    const oldWidth = frame.scrollWidth, oldHeight = frame.scrollHeight;
    const middleX = (frame.scrollLeft + frame.clientWidth / 2) / oldWidth;
    const middleY = (frame.scrollTop + frame.clientHeight / 2) / oldHeight;
    enlarged = on; picture.classList.toggle('enlarged',on);
    frame.scrollLeft = middleX * frame.scrollWidth - frame.clientWidth / 2;
    frame.scrollTop = middleY * frame.scrollHeight - frame.clientHeight / 2;
    zoom.textContent = on ? 'Alejar' : 'Acercar'; zoom.setAttribute('aria-pressed',String(on));
  }
  function setRound() {
    target = spots[round]; found = false;
    picture.querySelectorAll('.plaza-child').forEach(child => child.remove());
    const others = shuffled(plazaChildren.slice(1));
    plazaPlaces.forEach((place,i) => {
      const figure = document.createElement('button');
      figure.type = 'button'; figure.className = 'plaza-child';
      figure.dataset.place = i;
      figure.setAttribute('aria-label','Buscar en ' + place.name);
      figure.style.left = place.x + '%'; figure.style.top = place.y + '%'; figure.style.height = place.height + '%';
      figure.innerHTML = plazaChild(i === target ? plazaChildren[0] : others.pop());
      picture.append(figure);
    });
    roundLabel.textContent = 'Búsqueda ' + (round+1) + ' de 3';
    hint.disabled = false; next.hidden = true; memory.hidden = true;
    status.textContent = round ? 'Se ha cambiado de sitio. ¿La ves?' : '';
  }
  function restart() {
    round = 0; spots = shuffled(plazaPlaces.map((_,i) => i));
    if (enlarged) magnify(false);
    setRound();
  }
  hint.addEventListener('click', () => { status.textContent = plazaPlaces[target].clue; },listener);
  zoom.addEventListener('click', () => magnify(!enlarged),listener);
  frame.addEventListener('keydown', e => {
    if (found || e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    const figures = Array.from(picture.querySelectorAll('.plaza-child'))
      .sort((a,b) => plazaPlaces[a.dataset.place].x - plazaPlaces[b.dataset.place].x);
    const current = figures.indexOf(document.activeElement);
    const right = e.key === 'ArrowRight';
    const index = current < 0 ? (right ? 0 : figures.length - 1) : (current + (right ? 1 : -1) + figures.length) % figures.length;
    figures[index].focus();
  },listener);
  picture.addEventListener('click', e => {
    if (found) return;
    const candidate = e.target.closest('.plaza-child');
    if (!candidate || Number(candidate.dataset.place) !== target) {
      status.textContent = 'Por ahí no la veo. Fíjate en el lazo y el peto.'; return;
    }
    found = true; candidate.classList.add('spotted'); hint.disabled = true;
    status.textContent = round === 2 ? '¡Has encontrado a Eli las tres veces!' : '¡Ahí está Eli!';
    next.hidden = false; memory.hidden = round !== 2;
    next.textContent = round === 2 ? 'Volver a buscar' : 'Siguiente escondite';
    next.focus({preventScroll:true});
  },listener);
  next.addEventListener('click', () => {
    if (round === 2) restart(); else { round++; if (enlarged) magnify(false); setRound(); }
    frame.focus({preventScroll:true});
  },listener);
  restart();
  return () => events.abort();
}
