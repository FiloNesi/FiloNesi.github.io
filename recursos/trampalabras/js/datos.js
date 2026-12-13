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

const DORSO_MALDICION = "img/dorso-maldicion.png"; /* opcional: si no existe, se ve un dorso dibujado */

const MALDICIONES = [
  { id: 1, nombre: "Río de Heráclito", autor: "Heráclito", img: "img/maldiciones/Rio_Heraclito.jpeg",
    idea: "Todo fluye: no podéis deteneros a mitad de la corriente.",
    regla: "El guía deberá dar las pistas sin respirar (pero podrá tomar tanto aire como quiera antes de empezar a hablar).", dudas: [] },
  { id: 2, nombre: "La Enciclopedia", autor: "Diderot y D'Alembert", img: "img/maldiciones/Enciclopedia.jpeg",
    idea: "Todo el saber del mundo, escrito a toda prisa y a muchas manos.",
    regla: "Vuestros contrincantes pueden incluir hasta 10 trampalabras en su lista, pero deberán hacerlo por turnos y dentro de un límite de tiempo. Girad el reloj de arena en cuanto lean la palabra.", dudas: [] },
  { id: 3, nombre: "Mayéutica de Sócrates", autor: "Sócrates", img: "img/maldiciones/Mayeutica_Socrates.jpeg",
    idea: "Sócrates no afirmaba nada: solo preguntaba.",
    regla: "El guía solo podrá dar pistas en forma de pregunta.", dudas: [] },
  { id: 4, nombre: "Vía negativa", autor: "Pseudo Dionisio", img: "img/maldiciones/Via_negativa.jpeg",
    idea: "De lo más alto, solo podemos decir lo que no es.",
    regla: "El guía solo podrá decir lo que la palabra no es.", dudas: [] },
  { id: 5, nombre: "Retractación de Galileo", autor: "Galileo Galilei", img: "img/maldiciones/Retractacion_Galileo.jpeg",
    idea: "Hay palabras que obligan a dar marcha atrás… y, sin embargo, se mueve.",
    regla: "Cuando vuestros contrincantes hagan su lista, deberán señalar una de sus trampalabras como la Palabra Maldita. Si activáis esa trampa, vuestro equipo deberá retroceder hasta la habitación anterior.", dudas: [] },
  { id: 6, nombre: "Eterno retorno", autor: "Nietzsche", img: "img/maldiciones/Eterno_Retorno.jpeg",
    idea: "Todo lo que decís volverá, una y otra vez.",
    regla: "El guía deberá repetir el final de cada palabra que diga («por -or muy -uy raro -aro que -e parezca -ezca»).", dudas: [] },
  { id: 7, nombre: "Sustancia de Aristóteles", autor: "Aristóteles", img: "img/maldiciones/Sustancia_Aristoteles.jpeg",
    idea: "Solo existe lo que es por sí mismo; los accidentes no cuentan.",
    regla: "El guía solo podrá hablar usando nombres.", dudas: [] },
  { id: 8, nombre: "Diógenes el cínico", autor: "Diógenes de Sinope", img: "img/maldiciones/Diogenes_Cinico.jpeg",
    idea: "«Apártate, que me tapas el sol.»",
    regla: "El guía deberá dar las pistas de espaldas a su equipo.", dudas: [] },
  { id: 9, nombre: "Epojé escéptica", autor: "Pirrón y Sexto Empírico", img: "img/maldiciones/Epoje.jpeg",
    idea: "Ante la duda, suspended el juicio.",
    regla: "Cuando hayáis terminado vuestra lista de trampalabras, el guía del otro equipo deberá decir un número. Tachad la trampalabra que coincida con ese número en vuestra lista.", dudas: [] },
  { id: 10, nombre: "Silencio de Wittgenstein", autor: "Wittgenstein", img: "img/maldiciones/Silencio_Wittgenstein.jpeg",
    idea: "«De lo que no se puede hablar, hay que callar.»",
    regla: "Después del primer intento de vuestro equipo, el guía deberá dejar de hablar.", dudas: [] }
];

const MONSTRUOS = [
  { id: 1, nombre: "Oráculo de Delfos", autor: "Tradición griega", img: "img/monstruos/Oraculo_Delfos.jpeg",
    idea: "La pitonisa solo responde a tres preguntas.",
    regla: "Solo podréis realizar 3 intentos (en vez de 5).", dudas: [] },
  { id: 2, nombre: "Guillermo de Ockham", autor: "Guillermo de Ockham", img: "img/monstruos/Navaja_Ockham.jpeg",
    idea: "No multipliques las palabras sin necesidad.",
    regla: "El guía no puede decir más de 10 palabras.", dudas: [] },
  { id: 3, nombre: "Sócrates el tábano", autor: "Sócrates", img: "img/monstruos/Socrates_tabano.jpeg",
    idea: "Sócrates os deja hablar todo lo que queráis… y os pilla en cada contradicción.",
    regla: "Podréis realizar tantos intentos como queráis, pero cualquier jugador (y no solo el guía) puede activar una trampa.", dudas: [] },
  { id: 4, nombre: "Genio maligno de Descartes", autor: "Descartes", img: "img/monstruos/GenioMaligno_Descartes.jpeg",
    idea: "¿Y si todo lo que creéis saber es un engaño?",
    regla: "Robad una carta de maldición al azar. Aplicad esta carta durante la ronda cuando luchéis contra el genio maligno.", dudas: [] },
  { id: 5, nombre: "Demonio de Laplace", autor: "Laplace", img: "img/monstruos/Demonio_Laplace.jpeg",
    idea: "Conoce cada causa y cada efecto: sabe lo que vais a decir antes de que lo digáis.",
    regla: "Vuestros contrincantes podrán escribir 2 trampalabras en cada línea par.", dudas: [] },
  { id: 6, nombre: "Leviatán de Hobbes", autor: "Hobbes", img: "img/monstruos/Leviatan_Hobbes.jpeg",
    idea: "La multitud entrega su voz a un único soberano.",
    regla: "Antes de leer la palabra, vuestro equipo elegirá a un soberano. Solo él podrá decir los intentos en voz alta. El resto de adivinadores deberá permanecer en silencio.", dudas: [] }
];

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
