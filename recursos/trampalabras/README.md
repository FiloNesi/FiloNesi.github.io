# Trampalabras filosófico

Juego de palabras y filosofía para clase, con 4 equipos. La pantalla muestra el tablero, las cartas y los relojes; las palabras secretas y las trampalabras van en papel.

- Portada: `index.html` → https://filonesi.github.io/recursos/trampalabras/
- Juego: `juego.html`
- Reglas imprimibles: `reglas.html`
- Ayuda de maldiciones y monstruos (con buscador): `ayuda.html`
- Imprimibles: `imprimibles/tarjetas.html` (palabras secretas) e `imprimibles/hoja-trampas.html`
- Diseño del juego: `docs/diseño.md`

## Imágenes

Las imágenes están en `img/` con estos nombres. Si cambias un nombre o añades una imagen, actualiza el campo `img` de la carta en `js/datos.js`.

| Carpeta | Contenido |
|---|---|
| `img/mazmorras/Mazmorra2.jpeg` … `Mazmorra6.jpeg` | Una sala por número de trampalabras. El tablero A usa 2-5 y el B, 3-6. |
| `img/maldiciones/*.jpeg` | Las 10 maldiciones (apaisadas, 3:2) |
| `img/monstruos/*.jpeg` | Los 6 monstruos (verticales, 2:3) |
| `img/equipos/*.png` | Emblemas de los equipos: A lechuza, B linterna, C cicuta, D martillo. El juego usa las copias recortadas de `img/equipos/fichas/` (256 px). |
| `img/portada.jpg` | Carátula de la portada |
| `img/dorso-maldicion.png` | Opcional: dorso de las maldiciones boca abajo. Si no existe, se ve un dorso dibujado. |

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
index.html            portada (imagen de carátula, botones de reglas y partida)
juego.html            juego (inicio, sorteo, tablero, ronda guiada, final)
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
