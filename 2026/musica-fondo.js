function setupCalendarMusic() {
  const audio = document.querySelector('#background-audio');
  if (!audio.hasAttribute('src')) return () => {};

  const toggle = document.querySelector('#background-toggle');
  const label = toggle.querySelector('.music-label');
  const home = document.querySelector('#music-home');
  const inDialog = document.querySelector('#music-dialog');
  let activeTrack = audio;

  audio.volume = 0.22;
  toggle.hidden = false;

  function updateLabel() {
    label.textContent = activeTrack?.paused ? 'Poner música' : 'Silenciar música';
  }

  function updatePlayback() {
    const track = activeTrack;
    if (!track) return;
    if (track.muted || document.hidden) {
      track.pause();
    } else if (track.paused && !track.ended) {
      track.play().catch(error => {
        if (track === activeTrack && error.name !== 'NotAllowedError' && error.name !== 'AbortError' && track.paused) {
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
    if (!activeTrack) return;
    activeTrack.muted = !activeTrack.paused;
    audio.muted = activeTrack.muted;
    if (activeTrack.ended) activeTrack.currentTime = 0;
    updatePlayback();
  });
  for (const type of ['keydown', 'keyup']) {
    toggle.addEventListener(type, event => {
      if (event.key === ' ' || event.key === 'Enter') event.stopPropagation();
    });
  }
  for (const type of ['playing', 'pause', 'ended']) {
    document.addEventListener(type, event => {
      if (event.target !== activeTrack) return;
      if (type === 'playing') gestures.abort();
      updateLabel();
    }, true);
  }
  document.addEventListener('visibilitychange', updatePlayback);
  updatePlayback();

  return (dialogOpen, gameHasMusic = false, letterTrack = null) => {
    const nextTrack = letterTrack || (gameHasMusic ? null : audio);
    if (nextTrack !== activeTrack) {
      activeTrack?.pause();
      activeTrack = nextTrack;
      if (activeTrack) activeTrack.muted = audio.muted;
    }
    const container = dialogOpen ? inDialog : home;
    if (toggle.parentElement !== container) container.append(toggle);
    toggle.hidden = !activeTrack;
    updatePlayback();
  };
}
