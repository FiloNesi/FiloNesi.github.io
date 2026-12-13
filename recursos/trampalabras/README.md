# Trampalabras filosófico

Juego de palabras y filosofía para clase, con 4 equipos. La pantalla muestra el tablero, las cartas y los relojes; las palabras secretas y las trampalabras van en papel.

- Juego: `index.html` → https://filonesi.github.io/recursos/trampalabras/
- Reglas imprimibles: `reglas.html`
- Ayuda de maldiciones y monstruos (con buscador): `ayuda.html`
- Imprimibles: `imprimibles/tarjetas.html` (palabras secretas) e `imprimibles/hoja-trampas.html`
- Diseño del juego: `docs/diseño.md`

## Imágenes

Sube las imágenes a la carpeta `img/` con **exactamente** estos nombres (en minúsculas, sin tildes ni espacios). Mientras falte alguna, la app muestra un marcador provisional con el nombre de la carta.

| Archivo | Qué es |
|---|---|
| `img/mazmorra-A.png` | Mazmorra del tablero A (fondo del tablero) |
| `img/mazmorra-B.png` | Mazmorra del tablero B |
| `img/dorso-maldicion.png` | Dorso de las maldiciones (boca abajo) |
| `img/maldiciones/01-heraclito.png` | Río de Heráclito |
| `img/maldiciones/02-enciclopedia.png` | La Enciclopedia |
| `img/maldiciones/03-socrates.png` | Mayéutica de Sócrates |
| `img/maldiciones/04-via-negativa.png` | Vía negativa |
| `img/maldiciones/05-galileo.png` | Retractación de Galileo |
| `img/maldiciones/06-eterno-retorno.png` | Eterno retorno |
| `img/maldiciones/07-aristoteles.png` | Sustancia de Aristóteles |
| `img/maldiciones/08-diogenes.png` | Diógenes el cínico |
| `img/maldiciones/09-epoje.png` | Epojé escéptica |
| `img/maldiciones/10-wittgenstein.png` | Silencio de Wittgenstein |
| `img/monstruos/1-oraculo.png` | Oráculo de Delfos |
| `img/monstruos/2-ockham.png` | Guillermo de Ockham |
| `img/monstruos/3-socrates.png` | Sócrates el tábano |
| `img/monstruos/4-genio-maligno.png` | Genio maligno de Descartes |
| `img/monstruos/5-laplace.png` | Demonio de Laplace |
| `img/monstruos/6-leviatan.png` | Leviatán de Hobbes |

Si prefieres otros nombres, cambia el campo `img` de cada carta en `js/datos.js`.

## Cambiar reglas o dudas de una carta

Todo el texto de las cartas está en `js/datos.js`: `regla` es la regla de la carta y `dudas` es una lista de preguntas y respuestas, por ejemplo:

```js
dudas: [
  { p: "¿Se puede usar un sinónimo?", r: "No, cuenta como la misma palabra." }
]
```

La ayuda y la carta ampliada del juego se actualizan solas.

## Archivos

```
index.html            juego (inicio, sorteo, tablero, ronda guiada, final)
reglas.html           reglas imprimibles
ayuda.html            fichas de cartas con dudas frecuentes y buscador
css/estilos.css
js/datos.js           cartas, tableros y textos
js/partida.js         desarrollo de la partida
js/relojes.js         relojes de trampas y pistas
js/ayuda.js           buscador de la ayuda
imprimibles/          tarjetas y hojas para imprimir
docs/diseño.md        resumen del diseño
img/                  imágenes del juego
```

La partida se guarda en el navegador: si se recarga la página, sigue donde estaba. «Nueva partida» la reinicia.
