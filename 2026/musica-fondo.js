function setupCalendarMusic() {
  const audio = document.querySelector('#background-audio');
  if (!audio.hasAttribute('src')) return () => {};

  const toggle = document.querySelector('#background-toggle');
  const label = toggle.querySelector('.music-label');
  const home = document.querySelector('#music-home');
  const inDialog = document.querySelector('#music-dialog');
  let muted = false;
  let gameHasMusic = false;

  audio.volume = 0.22;
  toggle.hidden = false;

  function updateLabel() {
    label.textContent = audio.paused ? 'Poner música' : 'Silenciar música';
  }

  function updatePlayback() {
    if (muted || gameHasMusic || document.hidden) {
      audio.pause();
    } else if (audio.paused) {
      audio.play().catch(error => {
        if (error.name !== 'NotAllowedError' && error.name !== 'AbortError' && audio.paused) {
          label.textContent = 'Reintentar música';
        }
      });
    }
    updateLabel();
  }

  function firstGesture(event) {
    if (!event.isTrusted || toggle.contains(event.target) || event.ctrlKey || event.altKey || event.metaKey) return;
    updatePlayback();
  }
  const gestures = new AbortController();
  for (const type of ['click', 'keydown']) {
    document.addEventListener(type, firstGesture, { signal: gestures.signal });
  }
  toggle.addEventListener('click', () => {
    muted = !audio.paused;
    updatePlayback();
  });
  for (const type of ['keydown', 'keyup']) {
    toggle.addEventListener(type, event => {
      if (event.key === ' ' || event.key === 'Enter') event.stopPropagation();
    });
  }
  audio.addEventListener('playing', () => {
    gestures.abort();
    updateLabel();
  });
  audio.addEventListener('pause', updateLabel);
  document.addEventListener('visibilitychange', updatePlayback);
  updatePlayback();

  return (dialogOpen, hasOwnMusic = false) => {
    gameHasMusic = hasOwnMusic;
    const container = dialogOpen ? inDialog : home;
    if (toggle.parentElement !== container) container.append(toggle);
    toggle.hidden = gameHasMusic;
    updatePlayback();
  };
}
