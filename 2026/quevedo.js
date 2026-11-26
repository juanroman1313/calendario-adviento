// Each verse has two excerpts of the same recording, cut before and after the missing word.
const kassandraVerses = [
  { lead:'Ella nunca está', word:'sola' },
  { lead:'También te pone', word:'triste' },
  { lead:'Círculos distintos, diferentes', word:'calles' },
  { lead:'Ni desfiles de', word:'moda' },
];

function renderQuevedo(host) {
  const get = gamePage(host, 3, 'Completa la letra', `
    <p>Escucha dónde se corta «Kassandra» y escribe la palabra que viene después.</p>
    <div class="sing-stage">
      <div class="stage-rig" aria-hidden="true">${kassandraVerses.map(() => '<i></i>').join('')}</div>
      <span class="art art--quevedo" role="img" aria-label="Los dos de amarillo en el concierto de Quevedo"></span>
      <div class="sing-caption"><span class="sing-turn">Quevedo</span><strong>Kassandra</strong></div></div>
    <div class="lyric-round">
      <h3 class="lyric-count" tabindex="-1"></h3>
      <p class="lyric-line"><span class="lyric-lead"></span> <span class="lyric-blank" aria-label="Hueco"></span></p>
      <button type="button" class="action lyric-listen" aria-keyshortcuts="ArrowUp">Escuchar el corte</button>
      <form class="lyric-form">
        <label for="lyric-answer">La palabra que falta</label>
        <div class="lyric-entry"><input id="lyric-answer" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="60" required>
        <button class="action" type="submit">Comprobar</button></div>
      </form>
      <p class="play-message lyric-message" role="status"></p>
      <div class="lyric-actions"><button type="button" class="text-action lyric-hint" aria-keyshortcuts="ArrowDown">Dame una pista</button>
        <button type="button" class="action lyric-next" hidden>Siguiente verso</button></div>
    </div>
    <div class="lyric-finish" hidden><h3 tabindex="-1">¡Te la sabes!</h3>
      <p>Y yo me sigo acordando de aquel beso mientras sonaba Quevedo.</p>
      <button type="button" class="action lyric-replay">Volver a jugar</button></div>
    <p class="lyric-audio-error" role="status"></p>`);
  const listen = get('.lyric-listen'), entry = get('#lyric-answer'), form = get('.lyric-form');
  const heading = get('.lyric-count'), lead = get('.lyric-lead'), blank = get('.lyric-blank');
  const hint = get('.lyric-hint'), next = get('.lyric-next'), message = get('.lyric-message');
  const roundPanel = get('.lyric-round'), finish = get('.lyric-finish'), audioError = get('.lyric-audio-error');
  const lamps = Array.from(host.querySelectorAll('.stage-rig i'));
  const events = new AbortController(), options = {signal:events.signal};
  let index = 0, solved = false, heard = false, player = null;
  const verse = () => kassandraVerses[index];
  function normalise(text) {
    return text.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g,'')
      .trim().replace(/^[¿¡"'«]+|[.!?,;:"'»]+$/g,'').replace(/\s+/g,' ');
  }
  function listenLabel() {
    return solved ? 'Escuchar la frase entera' : heard ? 'Volver a escuchar el corte' : 'Escuchar el corte';
  }
  function stopClip() {
    if (player) {
      player.onended = player.onerror = null;
      player.pause(); player.removeAttribute('src'); player.load(); player = null;
    }
    listen.textContent = listenLabel();
  }
  function playClip() {
    if (player) { stopClip(); return; }
    const clip = new Audio(); player = clip; audioError.textContent = '';
    function failed() {
      if (player !== clip) return;
      stopClip(); audioError.textContent = 'El audio no ha cargado. Pulsa para volver a escucharlo.';
    }
    clip.onerror = failed; clip.onended = () => { if (player === clip) stopClip(); };
    clip.src = 'audio/kassandra/' + (index + 1) + (solved ? '-entera.mp3' : '-corte.mp3');
    listen.textContent = 'Parar el audio';
    clip.play().then(() => { if (player === clip && !solved) heard = true; }).catch(failed);
  }
  function showVerse(moveFocus) {
    stopClip(); solved = heard = false;
    heading.textContent = 'Verso ' + (index + 1) + ' de ' + kassandraVerses.length;
    lead.textContent = verse().lead;
    blank.textContent = ''; blank.classList.remove('filled'); blank.setAttribute('aria-label','Hueco');
    form.hidden = hint.hidden = false; next.hidden = true;
    entry.value = ''; entry.removeAttribute('aria-invalid');
    message.textContent = audioError.textContent = '';
    listen.textContent = listenLabel(); roundPanel.hidden = false; finish.hidden = true;
    if (moveFocus) heading.focus({preventScroll:true});
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (solved) return;
    const word = verse().word;
    const accepted = [word,...(verse().variants || [])].map(normalise);
    if (!accepted.includes(normalise(entry.value))) {
      entry.setAttribute('aria-invalid','true');
      message.textContent = 'Esa no es. Puedes volver a escuchar el corte.';
      entry.focus(); entry.select(); return;
    }
    stopClip(); solved = true;
    entry.removeAttribute('aria-invalid'); form.hidden = hint.hidden = true;
    blank.removeAttribute('aria-label'); blank.textContent = word; blank.classList.add('filled');
    lamps[index].classList.add('lit'); listen.textContent = listenLabel();
    message.textContent = '¡Eso es! La palabra es «' + word + '».';
    next.hidden = false; next.textContent = index + 1 === kassandraVerses.length ? 'Terminar' : 'Siguiente verso';
    next.focus({preventScroll:true});
  },options);
  entry.addEventListener('input', () => {
    if (entry.hasAttribute('aria-invalid')) { entry.removeAttribute('aria-invalid'); message.textContent = ''; }
  },options);
  bindListeningKeys(entry, listen, hint);
  hint.addEventListener('click', () => {
    const word = verse().word;
    message.textContent = 'Empieza por «' + word[0].toLocaleUpperCase('es') + '» y tiene ' + [...word].filter(c => /\p{L}/u.test(c)).length + ' letras.';
  },options);
  listen.addEventListener('click',playClip,options);
  next.addEventListener('click', () => {
    stopClip();
    if (index + 1 < kassandraVerses.length) { index++; showVerse(true); return; }
    roundPanel.hidden = true; finish.hidden = false; audioError.textContent = '';
    get('.lyric-finish h3').focus({preventScroll:true});
  },options);
  get('.lyric-replay').addEventListener('click', () => {
    index = 0; lamps.forEach(l => l.classList.remove('lit')); showVerse(true);
  },options);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopClip(); },options);
  showVerse(false);
  return () => { events.abort(); stopClip(); };
}
