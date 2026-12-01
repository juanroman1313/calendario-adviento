function setupCalendarMusic() {
  const audio = document.querySelector('#background-audio');
  if (!audio.hasAttribute('src')) return () => {};

  const toggle = document.querySelector('#background-toggle');
  const label = toggle.querySelector('.music-label');
  const home = document.querySelector('#music-home');
  const inDialog = document.querySelector('#music-dialog');
  const preference = 'calendario-2026-musica-silenciada';
  let muted = false;
  let activated = false;
  let gameHasMusic = false;

  try { muted = localStorage.getItem(preference) === '1'; } catch {}
  audio.volume = 0.22;
  toggle.hidden = false;

  function updateLabel() {
    label.textContent = audio.paused ? 'Poner música' : 'Silenciar música';
  }

  function updatePlayback() {
    if (muted || !activated || gameHasMusic || document.hidden) {
      audio.pause();
    } else if (audio.paused) {
      audio.play().catch(error => {
        if (error.name !== 'AbortError' && audio.paused) label.textContent = 'Reintentar música';
      });
    }
    updateLabel();
  }

  function firstGesture(event) {
    if (!event.isTrusted || toggle.contains(event.target) || event.ctrlKey || event.altKey || event.metaKey) return;
    activated = true;
    updatePlayback();
    gestures.abort();
  }
  const gestures = new AbortController();
  for (const type of ['click', 'keydown']) {
    document.addEventListener(type, firstGesture, { signal: gestures.signal });
  }
  toggle.addEventListener('click', () => {
    gestures.abort();
    activated = true;
    muted = !audio.paused;
    try { localStorage.setItem(preference, muted ? '1' : '0'); } catch {}
    updatePlayback();
  });
  for (const type of ['keydown', 'keyup']) {
    toggle.addEventListener(type, event => {
      if (event.key === ' ' || event.key === 'Enter') event.stopPropagation();
    });
  }
  audio.addEventListener('playing', updateLabel);
  audio.addEventListener('pause', updateLabel);
  document.addEventListener('visibilitychange', updatePlayback);

  return (dialogOpen, hasOwnMusic = false) => {
    gameHasMusic = hasOwnMusic;
    const container = dialogOpen ? inDialog : home;
    if (toggle.parentElement !== container) container.append(toggle);
    toggle.hidden = gameHasMusic;
    updatePlayback();
  };
}
