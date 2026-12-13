/* Trampalabras filosófico · datos del juego
 * Aquí están las cartas y los tableros. Para cambiar una regla, edita el
 * campo «regla» (y «dudas») de la carta correspondiente.
 * Las imágenes se buscan en las rutas de «img»; si no existen, la app
 * muestra un marcador provisional con el nombre de la carta.
 */

const TABLEROS = {
  A: { nombre: "Tablero A", trampas: [2, 3, 4, 5] },
  B: { nombre: "Tablero B", trampas: [3, 4, 5, 6] }
};
/* Imagen de cada sala según su número de trampalabras (2 a 6). */
const imgSala = (n) => `img/mazmorras/Mazmorra${n}.jpeg`;

/* Salas: 1 salida · 2 y 3 maldición boca abajo · 4 monstruo */
const NUM_SALAS = 4;
const SALAS_MALDICION = [2, 3];
const SALA_MONSTRUO = 4;
const NUM_RONDAS = 5;

/* Emblema de cada equipo, en el orden de la rueda (A, B, C, D).
 * Los originales están en img/equipos/; aquí se usan copias recortadas de 256 px. */
const EMBLEMAS = [
  { nombre: "Lechuza de Minerva", img: "img/equipos/fichas/lechuza.png" },
  { nombre: "Linterna de Diógenes", img: "img/equipos/fichas/linterna.png" },
  { nombre: "Copa de cicuta de Sócrates", img: "img/equipos/fichas/cicuta.png" },
  { nombre: "Martillo de Nietzsche", img: "img/equipos/fichas/martillo.png" }
];

const DORSO_MALDICION = "img/dorso-maldicion.svg"; /* dorso de las maldiciones boca abajo */

const MALDICIONES = [
  { id: 1, nombre: "El río de Heráclito", autor: "Heráclito", img: "img/maldiciones/Rio_Heraclito.jpeg",
    idea: "Todo fluye: no podéis deteneros a mitad de la corriente.",
    regla: "El guía deberá dar las pistas sin respirar (pero podrá tomar tanto aire como quiera antes de empezar a hablar).", dudas: [
      { p: "¿Qué cuenta como respirar?", r: "Cualquier pausa para coger aire. El guía puede tomar todo el aire que quiera antes de empezar, pero una vez que habla no puede parar a respirar." }
    ] },
  { id: 2, nombre: "La Enciclopedia", autor: "Diderot y D'Alembert", img: "img/maldiciones/Enciclopedia.jpeg",
    idea: "Todo el saber del mundo, escrito a toda prisa y a muchas manos.",
    regla: "Vuestros contrincantes pueden incluir hasta 10 trampalabras en su lista, pero deberán hacerlo por turnos y dentro de un límite de tiempo. Girad el reloj de arena en cuanto lean la palabra.", dudas: [
      { p: "¿Cuánto tiempo hay para escribir las trampalabras?", r: "El reloj de trampas normal más un reloj adicional de 30 segundos, que la app muestra en la fase de trampas." },
      { p: "¿Hacen falta más líneas en la hoja?", r: "No. Se escriben en la misma hoja de trampalabras." }
    ] },
  { id: 3, nombre: "La mayéutica de Sócrates", autor: "Sócrates", img: "img/maldiciones/Mayeutica_Socrates.jpeg",
    idea: "Sócrates no afirmaba nada: solo preguntaba.",
    regla: "El guía solo podrá dar pistas en forma de pregunta.", dudas: [
      { p: "¿Vale una pista con entonación de pregunta pero que en realidad afirma algo?", r: "No. Cada pista tiene que ser una pregunta de verdad, como haría Sócrates." }
    ] },
  { id: 4, nombre: "La vía negativa", autor: "Pseudo Dionisio", img: "img/maldiciones/Via_negativa.jpeg",
    idea: "De lo más alto, solo podemos decir lo que no es.",
    regla: "El guía solo podrá decir lo que la palabra no es.", dudas: [
      { p: "¿Puede el guía decir «no es un animal, no es un objeto…»?", r: "Sí. Todas las pistas tienen que decir lo que la palabra no es." }
    ] },
  { id: 5, nombre: "La retractación de Galileo", autor: "Galileo Galilei", img: "img/maldiciones/Retractacion_Galileo.jpeg",
    idea: "Hay palabras que obligan a dar marcha atrás… y, sin embargo, se mueve.",
    regla: "Cuando vuestros contrincantes hagan su lista, deberán señalar una de sus trampalabras como la Palabra Maldita. Si activáis esa trampa, vuestro equipo deberá retroceder hasta la habitación anterior.", dudas: [
      { p: "¿Quién elige la Palabra Maldita?", r: "El equipo que pone las trampas, al escribir su lista. La señala en su hoja." },
      { p: "¿Qué pasa si se activa?", r: "El turno termina sin acierto y el equipo retrocede a la sala anterior. En la app se usa el botón «Palabra Maldita: retroceden»." }
    ] },
  { id: 6, nombre: "El eterno retorno", autor: "Nietzsche", img: "img/maldiciones/Eterno_Retorno.jpeg",
    idea: "Todo lo que decís volverá, una y otra vez.",
    regla: "El guía deberá repetir el final de cada palabra que diga («por -or muy -uy raro -aro que -e parezca -ezca»).", dudas: [
      { p: "¿Hay que repetir el final de todas las palabras?", r: "Sí, de todas las que diga el guía, también las cortas como «que» o «muy»." }
    ] },
  { id: 7, nombre: "La sustancia de Aristóteles", autor: "Aristóteles", img: "img/maldiciones/Sustancia_Aristoteles.jpeg",
    idea: "Solo existe lo que es por sí mismo; los accidentes no cuentan.",
    regla: "El guía solo podrá hablar usando nombres.", dudas: [
      { p: "¿Qué palabras puede usar el guía?", r: "Solo nombres (sustantivos). Nada de adjetivos, verbos ni adverbios." }
    ] },
  { id: 8, nombre: "Diógenes el cínico", autor: "Diógenes de Sinope", img: "img/maldiciones/Diogenes_Cinico.jpeg",
    idea: "«Apártate, que me tapas el sol.»",
    regla: "El guía deberá dar las pistas de espaldas a su equipo.", dudas: [
      { p: "¿El guía puede girarse para ver al equipo?", r: "No. Da todas las pistas de espaldas, sin ver a su equipo." }
    ] },
  { id: 9, nombre: "La epojé escéptica", autor: "Pirrón y Sexto Empírico", img: "img/maldiciones/Epoje.jpeg",
    idea: "Ante la duda, suspended el juicio.",
    regla: "Cuando hayáis terminado vuestra lista de trampalabras, el guía del otro equipo deberá decir un número. Tachad la trampalabra que coincida con ese número en vuestra lista.", dudas: [
      { p: "¿Quién tacha la trampalabra?", r: "El equipo que ha escrito la lista, en el número que diga el guía del otro equipo." }
    ] },
  { id: 10, nombre: "El silencio de Wittgenstein", autor: "Wittgenstein", img: "img/maldiciones/Silencio_Wittgenstein.jpeg",
    idea: "«De lo que no se puede hablar, hay que callar.»",
    regla: "Después del primer intento de vuestro equipo, el guía deberá dejar de hablar.", dudas: [
      { p: "¿Qué es un intento?", r: "Cada palabra que dice cualquier miembro del equipo que adivina. Después del primero, el guía ya no puede hablar." },
      { p: "¿Puede el guía hacer gestos?", r: "Sí, solo tiene prohibido hablar." }
    ] }
];

const MONSTRUOS = [
  { id: 1, nombre: "El oráculo de Delfos", autor: "Tradición griega", img: "img/monstruos/Oraculo_Delfos.jpeg", ficha: "img/fichas_monstruos/web/oraculo.png",
    idea: "La pitonisa solo responde a tres preguntas.",
    regla: "Solo podréis realizar 3 intentos (en vez de 5).", dudas: [
      { p: "¿Qué cuenta como intento?", r: "Cada palabra que dice cualquier miembro del equipo que adivina. Contra el oráculo solo hay 3." }
    ] },
  { id: 2, nombre: "Guillermo de Ockham", autor: "Guillermo de Ockham", img: "img/monstruos/Navaja_Ockham.jpeg", ficha: "img/fichas_monstruos/web/ockham.png",
    idea: "No multipliques las palabras sin necesidad.",
    regla: "El guía no puede decir más de 10 palabras.", dudas: [
      { p: "¿Las 10 palabras son para todo el combate?", r: "Son para cada palabra secreta. Si la adivinan, ganan." }
    ] },
  { id: 3, nombre: "Sócrates, el tábano de Atenas", autor: "Sócrates", img: "img/monstruos/Socrates_tabano.jpeg", ficha: "img/fichas_monstruos/web/socrates.png",
    idea: "Sócrates os deja hablar todo lo que queráis… y os pilla en cada contradicción.",
    regla: "Podréis realizar tantos intentos como queráis, pero cualquier jugador (y no solo el guía) puede activar una trampa.", dudas: [
      { p: "¿El reloj sigue contando?", r: "Sí. Hay intentos ilimitados, pero solo mientras dura el reloj de pistas." },
      { p: "¿Quién puede activar una trampa?", r: "Cualquier jugador del equipo, no solo el guía." }
    ] },
  { id: 4, nombre: "El genio maligno de Descartes", autor: "Descartes", img: "img/monstruos/GenioMaligno_Descartes.jpeg", ficha: "img/fichas_monstruos/web/genio.png",
    idea: "¿Y si todo lo que creéis saber es un engaño?",
    regla: "Robad una carta de maldición al azar. Aplicad esta carta durante la ronda cuando luchéis contra el genio maligno.", dudas: [
      { p: "¿Cuántas maldiciones se roban?", r: "Una por cada equipo que combate al genio. Se roba con el botón de su carta y nunca sale una que ya esté en juego." },
      { p: "¿Y la regla del monstruo?", r: "Se aplican las dos a la vez: la del genio maligno y la de la maldición robada. Es el único monstruo con el que pasa." }
    ] },
  { id: 5, nombre: "El demonio de Laplace", autor: "Laplace", img: "img/monstruos/Demonio_Laplace.jpeg", ficha: "img/fichas_monstruos/web/laplace.png",
    idea: "Conoce cada causa y cada efecto: sabe lo que vais a decir antes de que lo digáis.",
    regla: "Vuestros contrincantes podrán escribir 2 trampalabras en cada línea par.", dudas: [
      { p: "¿Qué es una línea par?", r: "Las líneas 2, 4 y 6 de la hoja de trampalabras. En cada una se pueden escribir dos." }
    ] },
  { id: 6, nombre: "El Leviatán de Hobbes", autor: "Hobbes", img: "img/monstruos/Leviatan_Hobbes.jpeg", ficha: "img/fichas_monstruos/web/leviatan.png",
    idea: "La multitud entrega su voz a un único soberano.",
    regla: "Antes de leer la palabra, vuestro equipo elegirá a un soberano. Solo él podrá decir los intentos en voz alta. El resto de adivinadores deberá permanecer en silencio.", dudas: [
      { p: "¿Pueden hablar los demás?", r: "Solo el soberano dice los intentos en voz alta. El resto del equipo tiene que estar en silencio." }
    ] }
];

/* Nombre de una carta dentro de una frase: «contra el genio maligno», no «contra El genio maligno». */
const enFrase = (nombre) => nombre.replace(/^(El|La) /, (m, art) => art.toLowerCase() + " ");

/* Utilidad común: pinta una imagen o, si no existe, un marcador provisional. */
function htmlImagenCarta(carta, tipo, clase = "carta-img") {
  const etiqueta = tipo === "monstruo" ? "Monstruo" : "Maldición";
  return `<div class="${clase} ${tipo}">
    <img src="${carta.img}" alt="${carta.nombre}"
      onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'marcador',innerHTML:'<small>${etiqueta} ${carta.id}</small><strong>${carta.nombre}</strong>'}))">
  </div>`;
}

function htmlDorso(clase = "carta-img") {
  return `<div class="${clase} dorso">
    <img src="${DORSO_MALDICION}" alt="Maldición boca abajo"
      onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'marcador dorso',innerHTML:'<strong>?</strong><small>Maldición</small>'}))">
  </div>`;
}
