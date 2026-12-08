const year = 2026;
const dayLength = 24 * 60 * 60 * 1000;
const localPreview = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
  && new URLSearchParams(location.search).get('modo') === 'pruebas';

const days = [
  {
    paper: 'red', art: 'market', label: 'Nuestra primera cita',
    description: 'Los dos de negro en nuestra primera cita, con el puesto y la guirnalda de luces detrás.',
    dedication: 'Todavía me acuerdo perfectamente de aquel día que íbamos con un poquito de miedo por si nos veía alguien. Parece que fue ayer y te amo muchísimo más que ese día porque cada día que pasa te amo mucho más',
  },
  {
    paper: 'pink', art: 'towel', label: 'La toalla',
    dedication: 'Me siento muy querido por ti, aunque a veces se me olviden cosas o te saque de quicio, te amo con toda mi alma y quiero que seas mi esposa cuanto antes',
  },
  {
    paper: 'green', art: 'quevedo', label: 'Quevedo',
    description: 'Un beso durante nuestro primer concierto, con las camisetas amarillas.',
    dedication: 'Me encanta ir de concierto contigo, mi amor. El concierto de Quevedo fue nuestro primer concierto juntitos y lo recuerdo con mucho cariño. Ojalá poder ir a muchos conciertos juntos.',
    letter: { song: 'audio/kassandra/cancion.mp3?v=estribillo' },
  },
  {
    paper: 'cream', art: 'computer', label: '¿Me instalas Los Sims?',
    dedication: 'Te quiero con locura, cariño. Aunque a veces me gusta estresarte o agobiarte, yo siempre estaré ahí cuando te agobies al instalarte Los Sims, jeje ;)',
    letter: { art: 'sims-house', description: 'Nuestra casita, con un sofá para dos y el rombo verde en el jardín' },
  },
  {
    paper: 'berry', art: 'zoo', label: 'Otra vez al zoo',
    description: 'Los dos con la gorra hacia atrás, junto al agua del zoo.',
    dedication: 'Me gusta cualquier plan contigo, mi amor. Tengo ganas ya de ir al Bioparc de Valencia. Seguro que me lo paso genial contigo, como siempre. Te amo con locura, mi Reina.',
  },
  {
    paper: 'mint', art: 'wheel', label: '¡La otra derecha!',
    dedication: 'Me gusta un poquito reírme de ti, pero quiero que sepas que no lo hago a malas. Me pareces muy mona cuando te equivocas con las direcciones. Te amo infinito, mi amorcito.',
  },
  {
    paper: 'cream', art: 'boots', label: 'Senderismo · Hasta la cima',
    dedication: 'Me encanta ir de senderismo contigo, cariño. Es un momento muy bonito en el que desconectamos juntitos. Tengo ganitas de que nos vayamos otra vez un dominguito. Te amo más que a nada.',
  },
  {
    paper: 'mint', art: 'granada', label: 'Parque de las Ciencias',
    description: 'Los dos con el tigre de la exposición al fondo, en Granada.',
    dedication: 'Me encantó ir contigo al Parque de las Ciencias. ¡Qué ganitas ya de ir al de Valencia y verte toquetear cosas como a ti te gusta! Te pones monísima. Te quiero a reventar, mi Reina.',
  },
  {
    paper: 'pink', art: 'lola', label: 'Lola Índigo',
    description: 'Nuestro selfie delante del escenario, con sus arcos al fondo.',
    dedication: '¡Qué conciertazo fue el de Lola Índigo! Me encantó ir con mi Reina y más me gustó verte tan contenta cantando, jeje. Te amaré de por vida.',
  },
  {
    paper: 'green', art: 'weights', label: 'Gym · Una serie juntos',
    dedication: 'Me está encantando poder ir al gym contigo. Me cuesta muchísimo menos ir porque sé que si voy te veo y eso ya compensa todo. Te quiero infinito, mi Reina.',
  },
  {
    paper: 'berry', art: 'eli', label: 'Con Eli',
    description: 'Dos manos adultas sostienen una mano pequeña.',
    dedication: '¡Qué bonito es cada vez que salimos con Eli! Me encanta esta experiencia de «papis». Me encantas tanto cuando te pones a jugar con ella como cuando le regañas. Eres monísima siempre. Te amaré hasta el fin de los días.',
  },
  { paper: 'gold', art: 'envelope', label: 'Nuestro aniversario' },
];

const tracks = ['Percusión', 'Bajo', 'Guitarra', 'Voz'];
const icons = {
  lock: '<rect x="4.5" y="7.5" width="9" height="7.5" rx="1.5"/><path d="M6.5 7.5V5.6a2.5 2.5 0 0 1 5 0v1.9m-2.5 3v2"/>',
  open: '<rect x="4.5" y="7.5" width="9" height="7.5" rx="1.5"/><path d="M6.5 7.5V5.6a2.5 2.5 0 0 1 4.4-1.6M9 10.5v2"/>',
};

const doors = document.querySelector('#doors');
const dialog = document.querySelector('#door-dialog');
const content = document.querySelector('#door-content');
const status = document.querySelector('#calendar-status');
const placeMusicControl = setupCalendarMusic();
let stopGame;

function dateForDay(day) {
  // The dates on this calendar are all in December, when Madrid is UTC+1.
  return Date.UTC(year, 11, day, -1);
}

function calendarDay(now) {
  const day = Math.floor((now - dateForDay(1)) / dayLength) + 1;
  return Math.min(days.length + 1, Math.max(0, day));
}

function canOpenDay(day, today) {
  return day >= 1 && day <= days.length && (localPreview || day <= today);
}

const tiles = days.map(({ paper, art, description }, index) => {
  const day = index + 1;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `door paper--${paper}`;
  button.style.gridArea = `d${day}`;
  button.classList.toggle('door--feature', day === 1 || day === days.length);
  button.classList.toggle('door--memory', Boolean(description));
  button.innerHTML = `
    <span class="door-date" aria-hidden="true">${day}</span>
    <span class="door-state" aria-hidden="true"></span>
    <span class="art art--${art}" aria-hidden="true"></span>
  `;
  button.addEventListener('click', () => openDoor(day));
  doors.append(button);
  return button;
});

function updateDoors(today) {
  tiles.forEach((tile, index) => {
    const day = index + 1;
    const label = days[index].label;
    const isOpen = canOpenDay(day, today);
    const state = isOpen ? 'abierta' : 'aún cerrada';
    tile.disabled = !isOpen;
    tile.setAttribute('aria-label', `${day} de diciembre${label ? `, ${label}` : ''}, ${state}`);
    tile.classList.toggle('is-today', day === today && !localPreview);
    const icon = tile.querySelector('.door-state');
    icon.hidden = localPreview;
    icon.innerHTML = `<svg viewBox="0 0 18 18" aria-hidden="true">${isOpen ? icons.open : icons.lock}</svg>`;
  });
}

function countdown(now) {
  const minutes = Math.ceil((dateForDay(1) - now) / 60000);
  const daysLeft = Math.floor(minutes / 1440);
  const hours = Math.floor(minutes % 1440 / 60);
  const remainder = minutes % 60;
  if (daysLeft > 0) {
    return `La primera se abre en ${daysLeft} ${daysLeft === 1 ? 'día' : 'días'} y ${hours} h`;
  }
  return `La primera se abre en ${hours} h y ${remainder} min`;
}

let lastDateState;
let refreshTimer;
function refreshCalendar() {
  const now = Date.now();
  const today = calendarDay(now);
  if (lastDateState !== today) {
    updateDoors(today);
    lastDateState = today;
  }
  clearTimeout(refreshTimer);
  if (localPreview) {
    status.textContent = 'Prueba local · Las doce casillas están abiertas.';
  } else if (today === 0) {
    status.textContent = countdown(now);
  } else if (today === 1) {
    status.textContent = 'Ya puedes abrir la primera casilla.';
  } else if (today < days.length) {
    status.textContent = `Puedes abrir las casillas del 1 al ${today}.`;
  } else {
    status.textContent = 'Ya puedes abrir las doce casillas.';
  }
  if (!localPreview && today <= days.length) {
    refreshTimer = setTimeout(refreshCalendar, Math.min(30000, dateForDay(today + 1) - now));
  }
  status.hidden = false;
}

function note(title, { day, art, description, message, song, photo, result, onReplay } = {}) {
  const article = document.createElement('article');
  article.className = 'note';
  if (day) {
    const date = document.createElement('p');
    date.className = 'door-kicker';
    date.textContent = `${day} de diciembre`;
    article.append(date);
  }
  const heading = document.createElement('h2');
  heading.id = 'door-title';
  heading.className = 'dialog-heading';
  heading.tabIndex = -1;
  heading.textContent = title;
  article.append(heading);
  if (photo) {
    const print = new Image();
    print.className = 'safari-keepsake';
    print.src = photo.src;
    print.alt = photo.alt;
    article.append(print);
  }
  if (art) {
    const artwork = document.createElement('span');
    artwork.className = `art art--${art}`;
    if (description) {
      artwork.setAttribute('role', 'img');
      artwork.setAttribute('aria-label', description);
    } else {
      artwork.setAttribute('aria-hidden', 'true');
    }
    article.append(artwork);
  }
  if (message) {
    const copy = document.createElement('p');
    copy.className = 'note-message';
    copy.textContent = message;
    article.append(copy);
  }
  if (result) {
    const score = document.createElement('p');
    score.className = 'note-result';
    score.textContent = result;
    article.append(score);
  }
  const player = song ? document.createElement('audio') : null;
  if (player) {
    player.hidden = true;
    player.src = song;
    player.volume = 0.45;
    article.append(player);
  }
  if (onReplay) {
    const replay = document.createElement('button');
    replay.type = 'button';
    replay.className = 'text-action';
    replay.textContent = 'Volver a jugar';
    replay.addEventListener('click', onReplay, { once: true });
    article.append(replay);
  }
  content.replaceChildren(article);
  dialog.scrollTop = 0;
  heading.focus({ preventScroll: true });
  placeMusicControl(true, false, player);
}

function endGame() {
  stopGame?.();
  stopGame = undefined;
  content.querySelector('audio')?.pause();
}

dialog.addEventListener('close', () => {
  if (dialog.open) return;
  endGame();
  placeMusicControl(false);
});

function openDoor(day) {
  const now = Date.now();
  if (!canOpenDay(day, calendarDay(now))) {
    refreshCalendar();
    return;
  }
  endGame();
  const showGuide = () => renderGameGuide(content, day, days[day - 1], (guide, keyboard) => startDay(day, guide, keyboard));
  if (day === 12) {
    renderAnniversaryEnvelope(showGuide);
  } else {
    showGuide();
  }
  placeMusicControl(true);
  dialog.showModal();
  focusDoorTitle();
}

function focusDoorTitle() {
  dialog.scrollTop = 0;
  content.querySelector('#door-title').focus({ preventScroll: true });
}

function prepareRevealSound(filename) {
  const music = document.querySelector('#background-audio');
  const sound = new Audio('audio/' + filename);
  sound.hidden = true;
  sound.volume = .8;
  dialog.append(sound);
  const syncMute = () => { sound.muted = music.muted || document.hidden; };
  music.addEventListener('volumechange', syncMute);
  document.addEventListener('visibilitychange', syncMute);
  stopGame = () => {
    music.removeEventListener('volumechange', syncMute);
    document.removeEventListener('visibilitychange', syncMute);
    sound.pause();
    sound.removeAttribute('src');
    sound.load();
    sound.remove();
  };
  return (start = 0) => {
    syncMute();
    sound.currentTime = start;
    sound.play().catch(() => {}); // La animación también funciona si el navegador bloquea el audio.
  };
}

function renderAnniversaryEnvelope(showGuide) {
  content.innerHTML = `
    <article class="anniversary-envelope">
      <p class="door-kicker">12 de diciembre</p>
      <h2 id="door-title" class="dialog-heading" tabindex="-1">Nuestro aniversario</h2>
      <div class="paper-mail" aria-hidden="true">
        <span class="mail-flap"></span>
        <span class="mail-insert"></span>
        <span class="mail-pocket"></span>
        <span class="mail-seal">♥</span>
      </div>
      <button type="button" class="action">Desvelar sorpresa</button>
    </article>`;
  const envelope = content.querySelector('.anniversary-envelope');
  const playPaper = prepareRevealSound('abrir-sobre.mp3?v=redoble12');
  envelope.querySelector('.action').addEventListener('click', async event => {
    event.currentTarget.setAttribute('aria-disabled', 'true');
    envelope.classList.add('is-opening');
    const animations = envelope.getAnimations?.({ subtree: true }) || [];
    // Con movimiento reducido se salta directamente al golpe que cierra el redoble.
    playPaper(animations.length ? 0 : 9.54);
    await Promise.allSettled(animations.map(animation => animation.finished));
    if (!dialog.open || envelope.parentElement !== content) return;
    content.innerHTML = `
      <article class="jump-voucher">
        <div class="voucher-view" aria-hidden="true"><span class="voucher-stamp"><b>1</b>salto</span></div>
        <div class="voucher-body">
          <h2 class="voucher-label" id="door-title" tabindex="-1">Vale regalo</h2>
          <p class="voucher-prize"><span>Un salto de</span> <b>puenting</b></p>
          <p class="voucher-place"><strong>Puente de la Ventilla</strong> · Ronda (Málaga)</p>
          <p class="voucher-date">Fecha del salto <strong>A elegir</strong></p>
        </div>
        <footer class="voucher-stub">
          <span>Para Mi Reina</span>
          <button type="button" class="voucher-number" aria-label="Vale número 1212">N.º 1212</button>
        </footer>
      </article>`;
    focusDoorTitle();
    content.querySelector('.voucher-number').addEventListener('click', () => {
      endGame();
      placeMusicControl(true, true);
      showGuide();
      focusDoorTitle();
    }, { once: true });
  }, { once: true });
}

function startDay(day, guide, keyboard) {
  endGame();
  const { label, art, description, dedication, letter } = days[day - 1];
  placeMusicControl(true, [3, 9, 12].includes(day));
  function showDedication(photo, { title = 'Para Mi Reina', ...details } = {}) {
    endGame();
    note(title, {
      day, message: dedication, photo, ...letter, ...details,
      onReplay: () => startDay(day, guide, false),
    });
  }
  if (day === 1) {
    stopGame = renderMarketRunner(content, showDedication);
  } else if (day === 2) {
    stopGame = renderTowel(content, showDedication);
  } else if (day === 3) {
    stopGame = renderQuevedo(content, showDedication);
  } else if (day === 4) {
    stopGame = renderComputer(content, showDedication);
  } else if (day === 5) {
    stopGame = renderZooCamera(content, showDedication);
  } else if (day === 6) {
    stopGame = renderCopilot(content, showDedication);
  } else if (day === 7) {
    stopGame = renderHike(content, showDedication);
  } else if (day === 8) {
    stopGame = renderScienceMuseum(content, photo => showDedication(photo, { title: dedication ? 'Para Mi Reina' : 'Una tarde en el museo' }));
  } else if (day === 9) {
    stopGame = renderConcert(content, result => showDedication(undefined, { art, description, result }));
  } else if (day === 10) {
    stopGame = renderGym(content, result => showDedication(undefined, { art, result }));
  } else if (day === 11) {
    stopGame = renderEli(content, () => showDedication(undefined, { art, description, result: 'Los tres de la mano.' }));
  } else if (day === days.length) {
    renderMusic();
  } else if (label) {
    note(label, { day, art, description });
  } else {
    note(`${day} de diciembre`, { art });
  }
  dialog.scrollTop = 0;
  const firstControl = content.querySelector(guide.start || guide.focus);
  firstControl.focus({ preventScroll: true });
  if (guide.start) firstControl.click();
  if (keyboard && guide.answer) content.querySelector(guide.answer).focus({ preventScroll: true });
}

function renderMusic() {
  content.innerHTML = `
    <div class="music">
      <p class="door-kicker">12 de diciembre</p>
      <h2 id="door-title" class="dialog-heading">Adivina la canción</h2>
      <p>¿Ya te suena? Puedes probar un título en cualquier momento.</p>
      <div class="music-player">
        <button class="action audio-toggle" type="button" aria-keyshortcuts="ArrowUp">Escuchar pista</button>
        <progress max="1" value="0" aria-label="Reproducción de la pista"></progress>
        <audio preload="none" hidden></audio>
      </div>
      <ol class="tracklist" aria-label="Instrumentos"></ol>
      <form class="answer">
        <label for="guess">¿Qué canción es?</label>
        <div class="answer-controls">
          <input id="guess" name="guess" type="text" placeholder="Título de la canción" required autocomplete="off">
          <button class="action" type="submit">Probar</button>
        </div>
      </form>
      <p class="feedback" role="status"></p>
      <div class="secondary-actions">
        <button class="text-action next-track" type="button" aria-keyshortcuts="ArrowDown">Añadir instrumento</button>
      </div>
    </div>
  `;
  const trackList = content.querySelector('.tracklist');
  const feedback = content.querySelector('.feedback');
  const next = content.querySelector('.next-track');
  const guess = content.querySelector('#guess');
  const player = content.querySelector('audio');
  const listen = content.querySelector('.audio-toggle');
  const playback = content.querySelector('progress');
  const ticketMusic = new Audio('audio/revelar-entradas.mp3?v=estopa12');
  ticketMusic.preload = 'auto';
  ticketMusic.volume = .55;
  stopGame = () => {
    ticketMusic.pause();
    ticketMusic.removeAttribute('src');
    ticketMusic.load();
  };
  let stage = 1;
  let playbackRequest = 0;

  function updatePlayback() {
    listen.textContent = player.paused || player.ended ? 'Escuchar pista' : 'Pausar';
    playback.value = Number.isFinite(player.duration) && player.duration > 0
      ? player.currentTime / player.duration
      : 0;
  }

  for (const event of ['playing', 'pause', 'ended', 'timeupdate']) {
    player.addEventListener(event, updatePlayback);
  }
  listen.addEventListener('click', async () => {
    const request = ++playbackRequest;
    if (!player.paused) {
      player.pause();
      return;
    }
    feedback.textContent = '';
    try {
      await player.play();
    } catch (error) {
      if (request === playbackRequest && error.name !== 'AbortError' && dialog.open) {
        feedback.textContent = 'No se ha podido reproducir la pista. Prueba otra vez.';
      }
    }
  });

  function showTracks() {
    trackList.innerHTML = tracks.map((instrument, index) => {
      const enabled = index < stage;
      return `<li class="track${enabled ? ' is-on' : ''}">
        <span class="track-symbol" aria-hidden="true">${enabled ? '♪' : '·'}</span>
        <span>${instrument}</span><span class="track-state">${enabled ? 'En la mezcla' : 'Por añadir'}</span>
      </li>`;
    }).join('');
    next.disabled = stage === tracks.length;
    next.textContent = stage >= tracks.length - 1 ? 'Añadir voz' : 'Añadir instrumento';
    playbackRequest += 1;
    player.pause();
    player.src = `audio/mezcla-${stage}.wav`;
    listen.textContent = 'Escuchar pista';
    playback.value = 0;
  }

  function addTrack() {
    if (stage === tracks.length) return false;
    stage += 1;
    showTracks();
    return true;
  }

  next.addEventListener('click', () => {
    if (addTrack()) {
      feedback.textContent = `${tracks[stage - 1]} en la mezcla. Pulsa «Escuchar pista» para oírla.`;
      if (next.disabled) guess.focus();
    }
  });
  bindListeningKeys(guess, listen, next);
  content.querySelector('.answer').addEventListener('submit', (event) => {
    event.preventDefault();
    const answer = guess.value.normalize('NFD').replace(/\p{Diacritic}/gu, '')
      .toLocaleLowerCase('es').replace(/[^a-z]+/g, ' ').trim().replace(/\s+(?:de\s+)?estopa$/, '');
    if (answer === 'tu calorro') {
      playbackRequest += 1;
      player.pause();
      revealGift(ticketMusic);
      return;
    }
    feedback.textContent = addTrack()
      ? `Ese título no es. Prueba a escuchar la mezcla con ${tracks[stage - 1].toLowerCase()}.`
      : 'Prueba con otro título.';
    guess.select();
  });
  showTracks();
}

function revealGift(ticketMusic) {
  content.innerHTML = `
    <div class="music concert-gift">
      <p class="gift-kicker">Nuestro aniversario · 12 de diciembre</p>
      <h2 id="door-title" class="dialog-heading" tabindex="-1">¡Era Tu calorro!</h2>
      <div class="ticket">
        <div class="ticket-main">
          <span class="art art--envelope" aria-hidden="true"></span>
          <p class="ticket-date"><time datetime="2027-06-26">Sábado 26 de junio de 2027</time></p>
          <p class="ticket-artist">Estopa</p>
          <p class="ticket-venue">Estadio La Cartuja · Sevilla</p>
        </div>
        <p class="ticket-stub">Para Mi Reina</p>
      </div>
      <a class="track-original" href="https://music.apple.com/es/song/1643711551" target="_blank" rel="noopener">Escuchar la grabación de Estopa</a>
    </div>
  `;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) ticketMusic.currentTime = 3.28;
  ticketMusic.hidden = true;
  content.querySelector('.concert-gift').append(ticketMusic);
  placeMusicControl(true, false, ticketMusic);
  dialog.scrollTop = 0;
  content.querySelector('#door-title').focus();
}

refreshCalendar();
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refreshCalendar();
});
