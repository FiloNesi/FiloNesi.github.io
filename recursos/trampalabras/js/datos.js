/* Trampalabras filosófico · datos del juego
 * Aquí están las cartas y los tableros. Para cambiar una regla, edita el
 * campo «regla» (y «dudas») de la carta correspondiente.
 * Las imágenes se buscan en las rutas de «img»; si no existen, la app
 * muestra un marcador provisional con el nombre de la carta.
 */
const PENDIENTE = "Pendiente: copiar aquí la regla exacta del documento de diseño.";

const TABLEROS = {
  A: { nombre: "Tablero A", trampas: [2, 3, 4, 5], img: "img/mazmorra-A.png" },
  B: { nombre: "Tablero B", trampas: [3, 4, 5, 6], img: "img/mazmorra-B.png" }
};

/* Salas: 1 salida · 2 y 3 maldición boca abajo · 4 monstruo */
const NUM_SALAS = 4;
const SALAS_MALDICION = [2, 3];
const SALA_MONSTRUO = 4;
const NUM_RONDAS = 5;

const DORSO_MALDICION = "img/dorso-maldicion.png";

const MALDICIONES = [
  { id: 1, nombre: "Río de Heráclito", autor: "Heráclito", img: "img/maldiciones/01-heraclito.png",
    idea: "Todo fluye: nadie se baña dos veces en el mismo río.", regla: PENDIENTE, dudas: [] },
  { id: 2, nombre: "La Enciclopedia", autor: "Diderot y D'Alembert", img: "img/maldiciones/02-enciclopedia.png",
    idea: "El proyecto ilustrado de reunir todo el saber humano de forma ordenada.", regla: PENDIENTE, dudas: [] },
  { id: 3, nombre: "Mayéutica de Sócrates", autor: "Sócrates", img: "img/maldiciones/03-socrates.png",
    idea: "El arte de hacer preguntas para que el otro «dé a luz» la verdad por sí mismo.", regla: PENDIENTE, dudas: [] },
  { id: 4, nombre: "Vía negativa", autor: "Pseudo Dionisio", img: "img/maldiciones/04-via-negativa.png",
    idea: "De lo divino solo podemos decir lo que no es.", regla: PENDIENTE, dudas: [] },
  { id: 5, nombre: "Retractación de Galileo", autor: "Galileo Galilei", img: "img/maldiciones/05-galileo.png",
    idea: "Galileo tuvo que negar en público lo que defendía: «y sin embargo, se mueve».", regla: PENDIENTE, dudas: [] },
  { id: 6, nombre: "Eterno retorno", autor: "Nietzsche", img: "img/maldiciones/06-eterno-retorno.png",
    idea: "¿Y si tuvieras que vivir esta misma vida una y otra vez, eternamente?", regla: PENDIENTE, dudas: [] },
  { id: 7, nombre: "Sustancia de Aristóteles", autor: "Aristóteles", img: "img/maldiciones/07-aristoteles.png",
    idea: "La sustancia es lo que una cosa es; los accidentes, lo que le ocurre.", regla: PENDIENTE, dudas: [] },
  { id: 8, nombre: "Diógenes el cínico", autor: "Diógenes de Sinope", img: "img/maldiciones/08-diogenes.png",
    idea: "Vivir con lo mínimo y burlarse de las convenciones sociales.", regla: PENDIENTE, dudas: [] },
  { id: 9, nombre: "Epojé escéptica", autor: "Pirrón y Sexto Empírico", img: "img/maldiciones/09-epoje.png",
    idea: "Suspender el juicio: ni afirmar ni negar.", regla: PENDIENTE, dudas: [] },
  { id: 10, nombre: "Silencio de Wittgenstein", autor: "Wittgenstein", img: "img/maldiciones/10-wittgenstein.png",
    idea: "«De lo que no se puede hablar, hay que callar».", regla: PENDIENTE, dudas: [] }
];

const MONSTRUOS = [
  { id: 1, nombre: "Oráculo de Delfos", autor: "Tradición griega", img: "img/monstruos/1-oraculo.png",
    idea: "«Conócete a ti mismo»: el oráculo responde con enigmas.", regla: PENDIENTE, dudas: [] },
  { id: 2, nombre: "Guillermo de Ockham", autor: "Guillermo de Ockham", img: "img/monstruos/2-ockham.png",
    idea: "La navaja de Ockham: no hay que multiplicar los entes sin necesidad.", regla: PENDIENTE, dudas: [] },
  { id: 3, nombre: "Sócrates el tábano", autor: "Sócrates", img: "img/monstruos/3-socrates.png",
    idea: "Sócrates se comparaba con un tábano que pica a Atenas para que no se duerma.", regla: PENDIENTE, dudas: [] },
  { id: 4, nombre: "Genio maligno de Descartes", autor: "Descartes", img: "img/monstruos/4-genio-maligno.png",
    idea: "¿Y si un genio engañador hiciera que todo lo que creo fuera falso?", regla: PENDIENTE, dudas: [] },
  { id: 5, nombre: "Demonio de Laplace", autor: "Laplace", img: "img/monstruos/5-laplace.png",
    idea: "Una inteligencia que conociera todo el presente podría predecir todo el futuro.", regla: PENDIENTE, dudas: [] },
  { id: 6, nombre: "Leviatán de Hobbes", autor: "Hobbes", img: "img/monstruos/6-leviatan.png",
    idea: "El Estado como monstruo poderoso que evita la guerra de todos contra todos.", regla: PENDIENTE, dudas: [] }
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
