const gameGuides = [
  {
    title: 'Nuestra primera cita',
    moves: [
      ['El paseo', 'Corremos de la mano por los puestos de Málaga. Toca el dibujo o pulsa <kbd>↑</kbd> un poco antes de cada obstáculo. Espera a tocar el suelo para saltar otra vez. Hay que llegar al último puesto.'],
    ],
    button: 'Correr de la mano', start: '.runner-action',
  },
  {
    title: '¿Me pasas la toalla?', opening: '¿Cuántas veces se me habrá olvidado la toalla? Jeje',
    moves: [
      ['Pásamela cuatro veces', 'Pulsa <kbd>Espacio</kbd> o toca el dibujo cuando la aguja entre en la franja verde. En cada pase tendrás un poco menos de margen.'],
      ['Esquiva la colada', 'A partir del segundo pase, sube o baja los puntos del recorrido con <kbd>↑</kbd> y <kbd>↓</kbd> o con los botones. Si fallas, repites ese pase.'],
    ],
    button: 'Preparar el lanzamiento', start: '.throw-button',
  },
  {
    title: 'Completa la letra', opening: 'A ver si te sabes «Kassandra». Te he dejado cuatro versos a medias.',
    moves: [
      ['Escucha', 'Cada verso suena al aparecer y se corta justo antes de la palabra que falta. Desde la respuesta, pulsa <kbd>↑</kbd> para repetirlo o pararlo y <kbd>↓</kbd> para pedir una pista.'],
      ['Completa', 'Escribe la palabra y pulsa <kbd>Intro</kbd> o «Comprobar». Si aciertas, escucharás el verso entero.'],
    ],
    button: 'Escuchar el primer corte', focus: '.lyric-count', answer: '#lyric-answer',
  },
  {
    title: '¿Me instalas Los Sims?', opening: '¿Me echas una mano con Los Sims? Quiero que hagamos nuestra casa.',
    moves: [
      ['Descarga', 'Busca el juego base para Windows en español. Abre el .torrent desde Descargas.'],
      ['Haz sitio', 'El juego entero no cabe en el disco. Elige qué pasar al pendrive. Las fotos del zoo y la partida se quedan aquí.'],
      ['Instala', 'Cuando termine la descarga, extrae el ZIP donde quepa. Lleva la carpeta Los Sims a Juegos y arranca la partida.'],
    ],
    button: 'Abrir el navegador del juego', start: '[data-app="web"]',
  },
  {
    title: 'Safari de fotos', opening: 'Tú coge la cámara. Para la última foto pongo yo el temporizador.',
    moves: [
      ['El paseo', 'Pasaremos por la sabana, el bosque de lémures y la laguna. En cada zona buscamos dos fotos. El camino avanza solo. Arrastra el paisaje o apunta con las cuatro flechas.'],
      ['La cámara', 'Cambia de objetivo con <kbd>Z</kbd> o «Zoom». Lee el encargo y espera al gesto del animal. Cuando el visor se ponga verde, dispara con <kbd>Espacio</kbd> o «Hacer foto». Puedes parar con <kbd>P</kbd>.'],
      ['El carrete', 'Tienes seis disparos en la sabana, cinco en el bosque y cuatro en la laguna. Si se acaba el carrete o el tiempo, puedes volver a pasar por esa zona y conservar las fotos buenas.'],
    ],
    button: 'Coger la cámara', focus: '.safari-view', image: 'zoo-panorama.webp',
  },
  {
    title: '¡La otra derecha!', opening: 'Cuando conduzco y me dices «¡izquierda!», ya me ves mirando el cartel por si era la otra. Hoy te toca el volante.',
    moves: [
      ['Al volante', 'Hay seis tramos hasta el mirador. Usa <kbd>←</kbd> y <kbd>→</kbd> o los botones para pasar entre coches y vallas. Con tres golpes nos quedamos en el arcén.'],
      ['La otra derecha', 'Cuando tu copiloto grite «¡izquierda!», toca ir a la derecha. Y al revés. Busca la flecha del cartel y métete en ese carril.'],
      ['Las curvas', 'Cuando el cartel marque 45, mantén <kbd>↓</kbd> o «Frenar» hasta entrar a 45 km/h o menos. Si te pasas la salida, toca dar un rodeo.'],
    ],
    button: 'Arrancar el coche', start: '.arc-start', image: 'sierra-mirador.webp',
  },
  {
    title: 'Hasta la cima', opening: 'A las ocho, mochila al hombro. Hay que subir a la cima y estar de vuelta en el refugio antes de que oscurezca.',
    moves: [
      ['Mochila y ruta', 'Elige qué llevar y por dónde subir. Toca la opción o pulsa su número (<kbd>1</kbd>, <kbd>2</kbd> o <kbd>3</kbd>, de izquierda a derecha).'],
      ['Las paradas', 'Comer (<kbd>B</kbd>) o rellenar la cantimplora en la fuente (<kbd>F</kbd>) lleva 15 minutos. Cambia de paso con <kbd>M</kbd> y compara la hora de llegada.'],
      ['El arroyo', 'Memoriza las piedras antes de cruzar. <kbd>1</kbd> para la de arriba y <kbd>2</kbd> para la de abajo.'],
    ],
    button: 'Elegir nuestra mochila', start: '.arc-start', image: 'mapa-sendero.webp',
  },
  {
    title: '¿Y esto qué hace?', opening: 'Lo que más te gustaba del Parque de las Ciencias era poder tocarlo todo. ¿Por qué mesa empezamos, cariño?',
    moves: [
      ['Elige una mesa', 'Hay dos cosas por descubrir en cada aparato. Puedes cambiar de mesa cuando quieras, tocando su nombre o pulsando las teclas del <kbd>1</kbd> al <kbd>4</kbd>.'],
      ['Prueba los mandos', 'Gira la boquilla, enciende los focos, cuelga las pesas y mezcla nuestras caras. Con el teclado, usa <kbd>Tab</kbd> para elegir un mando, las flechas para ajustarlo y <kbd>Espacio</kbd> para pulsar un botón.'],
    ],
    button: 'Entrar a toquetear', focus: '.lab-tab',
  },
  {
    title: '¿Bailamos «Pa ti toa»?', opening: 'Tú con el pelo rojo y yo de platino. En cuanto suene Lola Índigo, bailamos.',
    moves: [
      ['Sigue la flecha', 'Cuando la flecha toque el círculo, pulsa la tecla que corresponda o toca su botón debajo de la pista.'],
      ['Coge el ritmo', 'Si ves <kbd>←</kbd> y después <kbd>→</kbd>, espera a que llegue cada una. Al acabar verás cuántos pasos has dado seguidos.'],
    ],
    button: 'Bailar «Pa ti toa»', start: '.dance-toggle',
  },
  {
    title: 'Una serie juntos', opening: 'Hoy nos tocan sentadillas, curl y press. Son tres repeticiones de cada uno. Al tercer fallo toca descansar.',
    moves: [
      ['Sentadillas', 'Mantén el botón o la <kbd>S</kbd> para bajar. Yo cuento. Suelta cuando veas el número que hemos acordado.'],
      ['Curl', 'Pulsa <kbd>V</kbd> o «Ver combinación». Mira sus brazos y, cuando leas «Te toca», repite con <kbd>←</kbd> y <kbd>→</kbd>.'],
      ['Press', 'Cada flecha lateral sube una mancuerna. Empuja el lado que se quede bajo. Con <kbd>A</kbd> puedes pedir ayuda una vez por ejercicio.'],
    ],
    button: 'Empezar la primera serie', start: '.arc-start',
  },
  {
    title: '¿Dónde está Eli?', opening: 'Esta es Eli, la del lazo rojo y el peto azul. A ver si la encuentras entre la gente de la plaza.',
    moves: [
      ['Busca el lazo', 'Pulsa «Acercar» para mirar entre la gente. Usa <kbd>←</kbd> y <kbd>→</kbd> para pasar de un personaje a otro.'],
      ['Señala a Eli', 'Tócala o pulsa <kbd>Intro</kbd> cuando la tengas seleccionada. Se esconde en tres sitios distintos.'],
    ],
    button: 'Buscar a Eli', focus: '.plaza-frame', portrait: () => plazaChild(plazaChildren[0]),
  },
  {
    title: 'Adivina la canción', opening: 'Mi Reina, para abrir el sobre del día 12 tienes que reconocer una canción. ¿Te bastará con la percusión?',
    moves: [
      ['Escucha', 'Puedes ir añadiendo el bajo, la guitarra y la voz. Desde la respuesta, <kbd>↓</kbd> añade una pista y <kbd>↑</kbd> reproduce o para la mezcla.'],
      ['Prueba un título', 'En cuanto la reconozcas, escribe el título y pulsa <kbd>Intro</kbd> o «Probar».'],
    ],
    button: 'Escuchar la percusión', start: '.audio-toggle', answer: '#guess',
  },
];

function renderGameGuide(host, day, tile, begin) {
  const guide = gameGuides[day - 1];
  const picture = guide.image
    ? `<img src="recuerdos/${guide.image}" alt="">`
    : guide.portrait?.() || `<span class="art art--${tile.art}"></span>`;
  host.innerHTML = `<article class="game-guide guide--${tile.paper}">
    <header class="guide-heading">
      <div class="guide-print" aria-hidden="true">${picture}</div>
      <div><p class="door-kicker">${day} de diciembre</p>
        <h2 class="dialog-heading" id="door-title" tabindex="-1">${guide.title}</h2></div>
    </header>
    ${guide.opening ? `<p class="guide-opening">${guide.opening}</p>` : ''}
    <h3 class="guide-how">Cómo se juega</h3>
    <dl class="guide-moves">${guide.moves.map(([verb, text]) =>
      `<div><dt>${verb}</dt><dd>${text}</dd></div>`).join('')}</dl>
    <button class="action guide-begin" type="button">${guide.button}</button>
  </article>`;
  host.querySelector('.guide-begin').addEventListener('click', event => begin(guide, event.detail === 0), { once: true });
}
