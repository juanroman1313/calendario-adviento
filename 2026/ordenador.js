function renderComputer(host) {
  const get = gamePage(host, 4, '¿Me instalas Los Sims?', `
    <p>«Quiero el juego base para Windows, en español. Y déjame las fotos y mi partida donde están, ¿eh?»</p>
    <div class="toy-pc sims-pc"><div class="pc-desktop" aria-label="Escritorio del juego">
      <div class="pc-shortcuts">
        <button type="button" data-app="web"><i class="pc-globe" aria-hidden="true"></i>Navegador</button>
        <button type="button" data-app="downloads"><i class="pc-folder"></i>Descargas</button>
        <button type="button" data-app="games"><i class="pc-folder"></i>Juegos</button>
        <button type="button" data-app="source" draggable="true" hidden><i class="pc-folder"></i>Los Sims</button>
      </div>
      <div class="pc-window" hidden><div class="pc-titlebar"><b></b><button type="button" class="pc-close" aria-label="Cerrar ventana del ordenador">×</button></div>
        <div class="pc-window-content"></div></div>
      <div class="pc-running" hidden><img src="recuerdos/casa-sims.webp" alt="Nuestra casita, con un sofá para dos y el rombo verde en el jardín"></div>
    </div>
    <section class="pc-transfer" aria-label="Transferencia de archivos" hidden>
      <div class="pc-meter-head"><b class="pc-job-title"></b><b class="pc-percent"></b></div>
      <progress value="0" max="240" aria-label="Progreso del archivo"></progress>
      <div class="pc-readout"><span class="pc-amount"></span><span class="pc-rate"></span></div>
      <div class="pc-transfer-actions"><button type="button" class="pc-tool pc-pause">Pausar</button>
        <button type="button" class="pc-tool pc-manage">Organizar disco</button></div>
    </section>
    <div class="pc-taskbar"><span>Escritorio</span><span class="pc-counter"></span></div></div>
    <p class="play-message" role="status"></p>
    <button type="button" class="text-action pc-replay" hidden>Volver a instalar</button>`);
  const events = new AbortController(), listener = {signal:events.signal};
  const icons = get('.pc-shortcuts'), win = get('.pc-window'), body = get('.pc-window-content');
  const title = get('.pc-titlebar b'), close = get('.pc-close'), status = get('.play-message');
  const replay = get('.pc-replay'), running = get('.pc-running'), source = get('[data-app="source"]');
  const transfer = get('.pc-transfer'), meter = get('progress'), pause = get('.pc-pause'), manage = get('.pc-manage');
  const initialSpace = 96, usbSpace = 160, zipSize = 240, expandedSize = 460;
  const editions = [
    {id:'mac', name:'Los Sims · Juego base', info:'Mac · Español'},
    {id:'base', name:'Los Sims · Juego base', info:'Windows · Español'},
    {id:'pets', name:'Los Sims · Mascotas', info:'Windows · Expansión'},
    {id:'en', name:'Los Sims · Juego base', info:'Windows · Inglés'},
  ];
  const tips = {
    catalog:'En el navegador hay varias ediciones. Busca la que te he pedido.',
    torrent:'El .torrent está en Descargas. Ábrelo para empezar la transferencia.',
    downloading:'Puedes seguir usando el escritorio mientras se descarga el juego.',
    archive:'Ya tienes Los Sims.zip. Ábrelo y busca una unidad con sitio para extraerlo.',
    extracting:'Se está extrayendo la carpeta Los Sims en el escritorio.',
    extracted:'Mueve Los Sims del escritorio a Juegos. Puedes arrastrar la carpeta o cortarla y pegarla.',
    moved:'Ya está en Juegos. Abre la carpeta y busca el programa que inicia la partida.',
    done:'«¡Ya está! Siéntate conmigo, que vamos a hacer nuestra casa».',
  };
  let phase, view, launcher, files, catalogOrder, movedMB, selected, cut, dragging;
  let job, timer = 0, last = 0;
  function shuffle(items) {
    const copy = [...items];
    for (let i = copy.length-1; i>0; i--) {
      const j = Math.floor(Math.random()*(i+1)); [copy[i],copy[j]] = [copy[j],copy[i]];
    }
    return copy;
  }
  function tile(action, label, glyph = 'file', detail = '') {
    return `<button class="pc-item" type="button" data-action="${action}"><i class="pc-glyph ${glyph}" aria-hidden="true"></i><span>${label}</span>${detail ? '<small>'+detail+'</small>' : ''}</button>`;
  }
  function setPhase(next) {
    phase = next; status.textContent = tips[next];
    const n = {catalog:0,torrent:1,downloading:1,archive:2,extracting:2,extracted:3,moved:4,done:5}[next];
    get('.pc-counter').textContent = n + ' de 5';
  }
  function setWindow(id, name, contents, focus = true) {
    view = id; win.hidden = false; icons.inert = true; title.textContent = name; body.innerHTML = contents;
    if (focus) (body.querySelector('button,input') || close).focus({preventScroll:true});
  }
  function desktop(focusApp = launcher) {
    view = ''; win.hidden = true; icons.inert = false;
    const button = icons.querySelector('[data-app="'+focusApp+'"]');
    (button && !button.hidden ? button : icons.querySelector('button')).focus({preventScroll:true});
  }
  function downloads(focus = true) {
    let rows = phase === 'catalog' ? '<p>La carpeta está vacía.</p>' : tile('torrent','Los Sims.torrent');
    if (['archive','extracting','extracted','moved'].includes(phase)) rows += tile('zip','Los Sims.zip','zip','240 MB');
    if (cut) rows += tile('wrongPaste','Pegar aquí','folder');
    setWindow('downloads','Descargas (D:)',rows,focus);
  }
  function games() {
    const rows = phase === 'moved' ? tile('installed','Los Sims','folder')
      : cut ? tile('paste','Pegar carpeta Los Sims','folder') : '<p>La carpeta Juegos está vacía.</p>';
    setWindow('games','Juegos (C:)',rows);
  }
  function diskView() {
    const items = files.map((f,i) => `<label class="pc-disk-file"><input type="checkbox" value="${i}" ${selected.has(i) ? 'checked' : ''}>
      <span>${f.name}</span><b>${f.size} MB</b></label>`).join('');
    setWindow('disk','Disco de descargas',`<fieldset><legend>Pasar archivos al pendrive</legend>
      <p>Necesitas liberar ${zipSize-initialSpace} MB. En el pendrive caben ${usbSpace} MB.</p>
      ${items}</fieldset><div class="pc-budget"><span>Seleccionados</span><b class="pc-selected"></b></div>
      <button type="button" class="pc-tool" data-action="offload">Mover al pendrive</button>`);
    updateSelection();
  }
  function updateSelection() {
    const size = [...selected].reduce((sum,i) => sum + files[i].size,0);
    get('.pc-selected').textContent = size+' MB';
    return size;
  }
  function offload() {
    const size = updateSelection();
    if ([...selected].some(i => files[i].keep)) { status.textContent = '«Las fotos y mi partida se quedan aquí, acuérdate». Elige otros archivos.'; return; }
    if (size > usbSpace) { status.textContent = 'Te pasas por '+(size-usbSpace)+' MB. Esa selección no cabe en el pendrive.'; return; }
    if (size < zipSize-initialSpace) { status.textContent = 'Con esa selección aún faltarían '+(zipSize-initialSpace-size)+' MB para terminar de descargar.'; return; }
    movedMB = size; selected.clear(); desktop('downloads');
    if (job.state === 'blocked') resume();
    paintJob();
    status.textContent = 'Has liberado '+size+' MB. '+(job.state === 'paused' ? 'La descarga sigue en pausa.' : 'Ahora cabe el juego entero.');
  }
  function paintJob() {
    const download = job.kind === 'download', done = job.state === 'done';
    const names = {run:download ? 'Descargando Los Sims.zip' : 'Extrayendo Los Sims', paused:'Descarga en pausa', blocked:'Disco de descargas lleno', done:download ? 'Descarga completada' : 'Extracción completada'};
    get('.pc-job-title').textContent = names[job.state];
    get('.pc-percent').textContent = Math.floor(100*job.bytes/job.total)+' %';
    meter.max = job.total; meter.value = job.bytes;
    get('.pc-amount').textContent = Math.floor(job.bytes)+' / '+job.total+' MB';
    get('.pc-rate').textContent = job.state === 'run' ? job.speed+' MB/s' : '';
    pause.hidden = !download || done || job.state === 'blocked';
    pause.textContent = job.state === 'paused' ? 'Reanudar' : 'Pausar';
    manage.hidden = !done && (!download || movedMB > 0);
    manage.textContent = done ? (download ? 'Ver en Descargas' : 'Ver carpeta extraída') : 'Organizar disco';
    transfer.dataset.state = job.state;
  }
  function stopClock() { clearInterval(timer); timer = 0; }
  function tick() {
    const now = performance.now();
    const limit = job.kind === 'download' ? Math.min(job.total,initialSpace + movedMB) : job.total;
    job.bytes = Math.min(limit,job.bytes + (now-last)/1000*job.speed); last = now;
    if (job.bytes >= limit) {
      stopClock();
      if (limit < job.total) {
        job.state = 'blocked';
        status.textContent = 'Descarga detenida. Organiza el disco y guarda en el pendrive lo que puedas mover.';
      } else {
        job.state = 'done'; setPhase(job.kind === 'download' ? 'archive' : 'extracted');
        if (phase === 'extracted') source.hidden = false;
        if (view === 'downloads') downloads(false);
      }
    }
    paintJob();
  }
  function resume() {
    stopClock(); job.state = 'run'; last = performance.now(); timer = setInterval(tick,160); paintJob();
  }
  function startJob(kind) {
    stopClock(); const download = kind === 'download';
    job = {kind, total:download ? zipSize : expandedSize, bytes:0, speed:download ? 16 : 110, state:'run'};
    setPhase(download ? 'downloading' : 'extracting');
    desktop('downloads'); transfer.hidden = false; resume();
  }
  function moveFolder() {
    if (phase !== 'extracted') return;
    source.hidden = true; cut = dragging = false; setPhase('moved');
    transfer.hidden = true; games();
  }
  function selectApp(app) {
    launcher = app;
    if (app === 'downloads') { downloads(); return; }
    if (app === 'games') { games(); return; }
    if (app === 'source' && phase === 'extracted') {
      setWindow('source','Escritorio / Los Sims',
        tile('cut','Cortar carpeta Los Sims','folder')+tile('early','Los Sims.exe','diamond')); return;
    }
    if (app === 'web') {
      const list = catalogOrder.map(ed => tile('edition-'+ed.id,ed.name,'diamond',ed.info)).join('');
      setWindow('web','Navegador',phase === 'catalog' ? '<p class="pc-catalog-title">Catálogo de Los Sims</p>'+list : tile('downloads','Ver en Descargas','folder'));
    }
  }
  function handle(action) {
    if (action.startsWith('edition-')) {
      if (phase !== 'catalog') return;
      const id = action.slice(8);
      if (id !== 'base') {
        status.textContent = {mac:'Ese archivo es para Mac. Este ordenador usa Windows.',en:'Esa edición está en inglés. La queremos en español.',pets:'Mascotas necesita el juego base. Busca el juego que se pueda abrir solo.'}[id]; return;
      }
      setPhase('torrent'); setWindow('saved','Archivo .torrent guardado','<p>Los Sims.torrent se ha guardado en Descargas.</p>'+tile('downloads','Abrir Descargas','folder')); return;
    }
    switch (action) {
      case 'downloads': downloads(); break;
      case 'torrent':
        if (phase === 'torrent') startJob('download');
        else { status.textContent = phase === 'downloading' ? 'La transferencia ya está abierta debajo del escritorio.' : 'Este .torrent ya se ha descargado.'; }
        break;
      case 'offload': if (phase === 'downloading' && !movedMB) offload(); break;
      case 'zip':
        if (phase !== 'archive') { status.textContent = 'El archivo ya se ha abierto para extraerlo.'; break; }
        setWindow('zip','Extraer Los Sims.zip','<p>El juego ocupa <b>460 MB</b> una vez extraído. Elige dónde descomprimirlo.</p>'+
          tile('toD','Descargas (D:)','folder',(initialSpace + movedMB - zipSize)+' MB libres')+
          tile('toC','Escritorio (C:)','folder','640 MB libres')+
          tile('toUSB','Pendrive (E:)','folder',(usbSpace-movedMB)+' MB libres')); break;
      case 'toD': case 'toUSB': status.textContent = 'Ahí no caben los 460 MB del juego abierto. Comprueba el espacio libre.'; break;
      case 'toC': if (phase === 'archive') startJob('extract'); break;
      case 'cut':
        if (phase === 'extracted') { cut = true; desktop('games'); status.textContent = 'Carpeta cortada. Abre Juegos para pegarla.'; } break;
      case 'paste': if (cut) moveFolder(); break;
      case 'wrongPaste': status.textContent = 'Esta es Descargas. La carpeta sigue cortada para que puedas pegarla en Juegos.'; break;
      case 'early': status.textContent = '«Déjamelo en Juegos, que si no mañana no lo encuentro».';
        break;
      case 'installed': setWindow('installed','Juegos / Los Sims',
        tile('data','Datos','folder')+tile('settings','Configuración.exe')+tile('start','Los Sims.exe','diamond')); break;
      case 'data': status.textContent = 'Son los archivos de las casas y los personajes. Falta abrir el programa del juego.'; break;
      case 'settings': status.textContent = 'Aquí se ajusta la pantalla. Busca el programa que abre la partida.'; break;
      case 'start':
        if (phase !== 'moved') break;
        setPhase('done'); win.hidden = icons.hidden = transfer.hidden = true;
        running.hidden = replay.hidden = false; replay.focus({preventScroll:true}); break;
    }
  }
  function reset() {
    stopClock(); movedMB = 0; cut = dragging = false; selected = new Set(); job = null;
    const sizes = shuffle([[96,56,38],[104,48,36],[88,64,40]][Math.floor(Math.random()*3)]);
    files = shuffle(['Vídeos exportados','Fondos repetidos','Música copiada'].map((name,i)=>({name,size:sizes[i]}))
      .concat([{name:'Fotos del zoo',size:90,keep:true},{name:'Mi partida.save',size:54,keep:true}]));
    catalogOrder = shuffle(editions);
    view = ''; launcher = 'web'; win.hidden = transfer.hidden = running.hidden = replay.hidden = source.hidden = true;
    icons.hidden = icons.inert = false; setPhase('catalog');
  }
  icons.addEventListener('click', e => { const app = e.target.closest('[data-app]')?.dataset.app; if (app) selectApp(app); },listener);
  body.addEventListener('click', e => { const action = e.target.closest('[data-action]')?.dataset.action; if (action) handle(action); },listener);
  body.addEventListener('change', e => {
    if (view !== 'disk' || !e.target.matches('input[type=checkbox]')) return;
    const i = Number(e.target.value); if (e.target.checked) selected.add(i); else selected.delete(i);
    updateSelection();
  },listener);
  close.addEventListener('click', () => { desktop(); status.textContent = tips[phase]; },listener);
  pause.addEventListener('click', () => {
    if (job?.state === 'run') {
      tick();
      if (job.state === 'run') { stopClock(); job.state = 'paused'; paintJob(); status.textContent = 'Descarga en pausa.'; }
    } else if (job?.state === 'paused') { resume(); status.textContent = tips.downloading; }
  },listener);
  manage.addEventListener('click', () => {
    if (job?.state === 'done') {
      if (job.kind === 'download') downloads();
      else if (phase === 'extracted') { desktop('source'); status.textContent = tips.extracted; }
    } else if (phase === 'downloading' && !movedMB) diskView();
  },listener);
  source.addEventListener('dragstart', e => {
    if (phase !== 'extracted') { e.preventDefault(); return; }
    dragging = true; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain','Los Sims');
    icons.classList.add('pc-dragging');
  },listener);
  const gamesIcon = get('[data-app="games"]');
  gamesIcon.addEventListener('dragover', e => { if (dragging) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; } },listener);
  gamesIcon.addEventListener('drop', e => {
    if (dragging) { e.preventDefault(); icons.classList.remove('pc-dragging'); moveFolder(); }
  },listener);
  source.addEventListener('dragend', () => { dragging = false; icons.classList.remove('pc-dragging'); },listener);
  replay.addEventListener('click', () => { reset(); icons.querySelector('button').focus({preventScroll:true}); },listener);
  reset();
  return () => { stopClock(); events.abort(); };
}
