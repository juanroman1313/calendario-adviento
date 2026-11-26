const gameGuides = [
  {
    title: 'Los puestos de Málaga', opening: 'De la mano, hasta el final del mercadillo de nuestra primera cita.',
    moves: [
      ['Salta', 'Toca el dibujo o pulsa <kbd>↑</kbd> justo antes de una caja, un charco o alguien que se pare a mirar un puesto.'],
      ['Al caer', 'En cuanto los dos pisemos el suelo, puedes volver a saltar.'],
    ],
    button: 'Correr de la mano', start: '.runner-action',
  },
  {
    title: '¿Me pasas la toalla?', opening: 'Estoy en la ducha. Sí, me he vuelto a dejar fuera la blanca con la franja amarilla.',
    moves: [
      ['Apunta', 'Al preparar el tiro se mueve la aguja. La franja verde marca la fuerza que necesitas para llegar a mi mano.'],
      ['Lanza', 'Cuando la aguja entre en el verde, pulsa <kbd>Espacio</kbd> o toca el dibujo. Si se queda en la alfombrilla, dale un poco más de fuerza.'],
    ],
    button: 'Preparar el lanzamiento', start: '.throw-button',
  },
  {
    title: 'Completa la letra', opening: 'Vuelve a sonar «Kassandra». Esta vez, la última palabra de cada frase te toca a ti.',
    moves: [
      ['Escucha', 'La voz de Quevedo se corta justo antes del hueco. En la casilla de respuesta, <kbd>↑</kbd> reproduce o para el audio y <kbd>↓</kbd> te da una pista.'],
      ['Completa', 'Escribe la palabra que falta y pulsa <kbd>Intro</kbd> o «Comprobar». Hay cuatro versos. Si aciertas, puedes escuchar la frase entera.'],
    ],
    button: 'Escuchar el primer corte', start: '.lyric-listen', answer: '#lyric-answer',
  },
  {
    title: '¿Me instalas Los Sims?', opening: '«Cariño, ¿me ayudas con el ordenador?» Hay que dejar el juego listo para hacer nuestra casa.',
    moves: [
      ['Descarga', 'Busca el juego base para Windows en español. Abre el .torrent desde Descargas y fíjate en la barra.'],
      ['Haz sitio', 'Pasa al pendrive lo justo para que quepa el juego. Las fotos del zoo y la partida guardada se quedan en el ordenador.'],
      ['Instala', 'Extrae el ZIP donde quepa. Mueve la carpeta Los Sims a Juegos y abre el programa que inicia la partida.'],
    ],
    button: 'Abrir el navegador del juego', start: '[data-app="web"]',
  },
  {
    title: 'Fotos en el zoo', opening: 'Hoy llevas tú la cámara. Nos faltan una jirafa, un lémur y unos flamencos para llenar el álbum.',
    moves: [
      ['Encuadra', 'Mira qué animal toca. Arrastra el paisaje o usa <kbd>←</kbd> y <kbd>→</kbd> para centrarlo en el visor.'],
      ['Dispara', 'Pulsa <kbd>Espacio</kbd> o «Hacer foto». Si solo sale vegetación, lee la pista y mueve un poco más la cámara.'],
    ],
    button: 'Coger la cámara', focus: '.zoo-slider input', image: 'zoo-panorama.webp',
  },
  {
    title: '¡La otra derecha!', opening: 'Vamos al mirador. Yo conduzco y tú me cantas los giros. A veces esa «izquierda» acaba siendo la derecha.',
    moves: [
      ['Adelanta', 'Cambia de carril con <kbd>←</kbd> y <kbd>→</kbd> o con los botones de la carretera. Mantén <kbd>↓</kbd> para frenar mientras buscas un hueco.'],
      ['Mira el cartel', 'Antes del cruce, colócate en el carril que señala «Mirador». Si tu copiloto dice lo contrario, hazle caso al cartel. Al tercer toque con otro coche se acaba el viaje.'],
    ],
    button: 'Arrancar el coche', start: '.arc-start', image: 'sierra-mirador.webp',
  },
  {
    title: 'Hasta la cima', opening: 'Salimos a las ocho. Hay que hacer cima y volver al refugio con luz.',
    moves: [
      ['Mochila y ruta', 'Toca una opción o pulsa <kbd>1</kbd>, <kbd>2</kbd> o <kbd>3</kbd> siguiendo el orden de los botones.'],
      ['Las paradas', 'Comer con <kbd>B</kbd> o rellenar agua con <kbd>F</kbd> cuesta 15 minutos. Con <kbd>M</kbd> cambias de paso. Mira siempre la hora de llegada.'],
      ['El arroyo', 'Memoriza las piedras antes de cruzar. <kbd>1</kbd> para la de arriba y <kbd>2</kbd> para la de abajo.'],
    ],
    button: 'Elegir nuestra mochila', start: '.arc-start', image: 'mapa-sendero.webp',
  },
  {
    title: '¡Que viene el tigre!', opening: 'El tigre del museo de Granada se ha bajado de la vitrina. La puerta verde se abre con tres llaves.',
    moves: [
      ['Corre', 'Toca un pasillo o usa las cuatro flechas del teclado. Rodea las vitrinas para llegar a las llaves.'],
      ['Usa el flash', 'Si el tigre se acerca, pulsa <kbd>F</kbd> o «Flash». Cada llave recarga el flash. Con las tres, ¡a la puerta!'],
    ],
    button: 'Entrar al museo', start: '.arc-start',
  },
  {
    title: '¿Bailamos «Pa ti toa»?', opening: 'Estamos otra vez delante del escenario de Lola Índigo. Tú marcas los pasos de los dos.',
    moves: [
      ['Sigue la flecha', 'Cuando una flecha llegue a su círculo, pulsa esa misma flecha en el teclado o toca su botón bajo la pista.'],
      ['Coge el ritmo', 'Si viene <kbd>←</kbd> y luego <kbd>→</kbd>, haz dos toques, uno por nota. Encadena aciertos hasta que acabe la música.'],
    ],
    button: 'Bailar «Pa ti toa»', start: '.dance-toggle',
  },
  {
    title: 'Una serie juntos', opening: 'Tres repeticiones por ejercicio. Tenemos una ayuda en cada estación y tres fallos para todo el circuito.',
    moves: [
      ['Sentadillas', 'Mantén pulsado el botón o la <kbd>S</kbd> para bajar. Suelta cuando tu pareja llegue al número que te pide.'],
      ['Curl', 'Pulsa <kbd>V</kbd> o «Ver combinación». Mira sus brazos y, cuando leas «Te toca», repite con <kbd>←</kbd> y <kbd>→</kbd>.'],
      ['Press', 'Cada flecha lateral sube una mancuerna. Dale otro empujón al lado que se quede bajo. Puedes pedir ayuda con <kbd>A</kbd>.'],
    ],
    button: 'Empezar la primera serie', start: '.arc-start', image: 'sala-gym.webp',
  },
  {
    title: '¿Dónde está Eli?', opening: 'Eli se ha escondido entre la gente de la plaza. Lleva un lazo rojo y un peto azul.',
    moves: [
      ['Busca el lazo', 'Pulsa «Acercar» para ver las caras de cerca. Usa <kbd>←</kbd> y <kbd>→</kbd> para pasar de un personaje a otro.'],
      ['Señala a Eli', 'Toca su dibujo o pulsa <kbd>Intro</kbd> cuando la tengas seleccionada. En cuanto la encuentres, buscará otro escondite. Son tres rondas.'],
    ],
    button: 'Buscar a Eli', focus: '.plaza-frame', image: 'plaza-eli.webp',
  },
  {
    title: 'Adivina la canción', opening: 'Mi Reina, hoy te he guardado una canción. A ver con cuántas pistas la reconoces.',
    moves: [
      ['Escucha', 'Empiezas con la percusión. Desde la casilla de respuesta, <kbd>↓</kbd> añade otra pista y <kbd>↑</kbd> reproduce o para la mezcla.'],
      ['Prueba un título', 'Escribe cómo crees que se llama y pulsa <kbd>Intro</kbd> o «Probar». Puedes acertarla desde la primera pista para abrir tu regalo.'],
    ],
    button: 'Escuchar la percusión', start: '.audio-toggle', answer: '#guess',
  },
];

function renderGameGuide(host, day, tile, begin) {
  const guide = gameGuides[day - 1];
  const picture = guide.image
    ? `<img src="recuerdos/${guide.image}" alt="">`
    : `<span class="art art--${tile.art}"></span>`;
  host.innerHTML = `<article class="game-guide guide--${tile.paper}">
    <header class="guide-heading">
      <div class="guide-print" aria-hidden="true">${picture}</div>
      <div><p class="door-kicker">${day} de diciembre</p>
        <h2 class="dialog-heading" id="door-title" tabindex="-1">${guide.title}</h2></div>
    </header>
    <p class="guide-opening">${guide.opening}</p>
    <h3 class="guide-how">Cómo se juega</h3>
    <dl class="guide-moves">${guide.moves.map(([verb, text]) =>
      `<div><dt>${verb}</dt><dd>${text}</dd></div>`).join('')}</dl>
    <button class="action guide-begin" type="button">${guide.button}</button>
  </article>`;
  host.querySelector('.guide-begin').addEventListener('click', event => begin(guide, event.detail === 0), { once: true });
}
