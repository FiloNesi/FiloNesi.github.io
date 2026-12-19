# Ergo en clase

Página web para proyectar en la pizarra digital una partida de **Ergo** jugada con las cartas físicas (Filosofía, 1º de Bachillerato). No hace falta instalar nada: se abre en el navegador.

## Cómo se usa

- 8 equipos: 1 y 5 juegan por **A**, 2 y 6 por **B**, 3 y 7 por **C**, 4 y 8 por **D**. Los puntos son de la variable.
- En su turno, el equipo toca el **montón** de la carta física que juega y después la **posición** del tablero. Se iluminan todas las posiciones; si la elegida es incorrecta, la carta vuelve a la mano, el equipo pierde el turno y la app explica qué regla se ha incumplido.
- **Descartar** baja el contador del montón sin colocar la carta.
- **Deshacer** (o Ctrl+Z) anula la última acción, por si alguien toca mal.
- La ronda termina con **Ergo** o con **Se acabó el mazo**. La app calcula qué variables quedan probadas y muestra la deducción (premisas, reglas aplicadas y líneas).
- **Finalizar partida** declara la variable ganadora.
- La partida se guarda sola en el navegador: si se recarga la página, sigue donde estaba.

## Publicarla en GitHub Pages

1. En GitHub, crea un repositorio nuevo (por ejemplo `ergo-clase`), público.
2. Pulsa **Add file → Upload files** y arrastra los archivos de esta carpeta: `index.html`, `styles.css`, `app.js`, `logic.js` y `README.md`. Pulsa **Commit changes**.
3. Ve a **Settings → Pages**. En *Build and deployment*, elige **Deploy from a branch**, rama `main` y carpeta `/ (root)`. Guarda.
4. En uno o dos minutos la página estará en `https://TU-USUARIO.github.io/ergo-clase/`.

Para probarla sin subirla, basta con abrir `index.html` con doble clic.

## Archivos

- `index.html`: la página.
- `styles.css`: el aspecto (papel crema, colores por variable).
- `app.js`: turnos, montones, cartas especiales y ventanas.
- `logic.js`: reglas de sintaxis, lectura de las premisas con la prioridad de Ergo y cálculo de la prueba.

Ergo es un juego de Catalyst Game Labs. Esta página solo acompaña a las cartas físicas en el aula y no reproduce su diseño.
