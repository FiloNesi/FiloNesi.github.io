# Trampalabras filosófico · resumen del diseño

Adaptación para clase de un juego de palabras con trampas, con temática filosófica. Arte y nombres propios; no usa material del juego comercial.

## Formato
- 4 equipos (A, B, C, D). Formato híbrido: tablero en pantalla; palabras secretas y hojas de trampalabras en papel, nunca en pantalla.
- Tablero A: salas con 2, 3, 4, 5 trampalabras. Tablero B: 3, 4, 5, 6.
- Sala 1 salida; salas 2 y 3 con una maldición boca abajo (2 de 10 al azar); sala 4 con el monstruo (1 de 6 al azar).
- 5 rondas.

## Ronda
1. Trampas en rueda A→B→C→D→A, reloj de 60-90 s ajustable.
2. Pistas: empieza el equipo más atrasado (empate: orden de la rueda). Reloj de 45-60 s, hasta 5 intentos. Si aciertan, avanzan una sala. El guía rota.

## Monstruo y maldiciones
- El monstruo avanza una sala si falla al menos la mitad de los equipos. Si entra en una sala con maldición, la empuja hacia los equipos.
- La maldición se revela cuando un equipo llega a su sala y se aplica solo en la primera ronda en esa sala.
- El equipo que empieza la ronda en la sala del monstruo lo combate con su regla; si acierta, gana.
- Si nadie lo vence en la 5.ª ronda, gana el monstruo.

## Cartas
Maldiciones: 1 Río de Heráclito, 2 La Enciclopedia, 3 Mayéutica de Sócrates, 4 Vía negativa, 5 Retractación de Galileo, 6 Eterno retorno, 7 Sustancia de Aristóteles, 8 Diógenes el cínico, 9 Epojé escéptica, 10 Silencio de Wittgenstein.

Monstruos: 1 Oráculo de Delfos, 2 Guillermo de Ockham, 3 Sócrates el tábano, 4 Genio maligno de Descartes, 5 Demonio de Laplace, 6 Leviatán de Hobbes.

Las reglas concretas de cada carta están pendientes de copiar del documento de diseño completo a `js/datos.js`.

## Decisiones de la app (por confirmar)
- Un equipo no puede pasar de largo al monstruo.
- Si ya hay equipos en la sala del monstruo, este no avanza.
- Dos maldiciones pueden compartir sala si el monstruo empuja una sobre otra.
- Hay corrección manual de posiciones en el tablero.
