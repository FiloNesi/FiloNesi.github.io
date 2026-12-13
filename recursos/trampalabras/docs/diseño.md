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
- El monstruo avanza una sala si falla al menos la mitad de los equipos. Si entra en una sala con maldición, la empuja a la sala anterior, en cadena si allí hay otra. El monstruo y una maldición nunca comparten sala.
- La maldición se revela cuando un equipo llega a su sala y se aplica solo en la primera ronda en esa sala.
- El equipo que empieza la ronda en la sala del monstruo lo combate con su regla; si acierta, gana.
- Si nadie lo vence en la 5.ª ronda, gana el monstruo.

## Cartas
Maldiciones: 1 Río de Heráclito, 2 La Enciclopedia, 3 Mayéutica de Sócrates, 4 Vía negativa, 5 Retractación de Galileo, 6 Eterno retorno, 7 Sustancia de Aristóteles, 8 Diógenes el cínico, 9 Epojé escéptica, 10 Silencio de Wittgenstein.

Monstruos: 1 Oráculo de Delfos, 2 Guillermo de Ockham, 3 Sócrates el tábano, 4 Genio maligno de Descartes, 5 Demonio de Laplace, 6 Leviatán de Hobbes.

Las reglas de cada carta están transcritas de las imágenes de Inés en `js/datos.js`.

## Reglas confirmadas por Inés (13 dic 2026)
- La palabra secreta la escoge un miembro del equipo que pone trampas y la entrega al guía rival.
- Intento = cada palabra que dice cualquier miembro del equipo que adivina.
- El monstruo avanza con 3 fallos o más; no avanza si ya tiene equipos en su sala; ningún equipo lo adelanta.
- Si dos equipos lo vencen en la misma ronda, ganan los dos.
- Al empezar nunca hay maldición en la sala 1; nunca dos en la misma sala.
- Empuje en cadena: la maldición que tendría que retroceder más allá de la sala 1 se descarta. Una maldición empujada que cae en la sala de un equipo se revela y se le aplica en su siguiente ronda allí.
- Con el genio maligno el equipo aplica la regla del monstruo y la de la maldición robada a la vez.
- La Enciclopedia: reloj extra de 30 s.
- Ockham: 10 palabras como máximo por palabra secreta.
- Genio maligno: una maldición por cada equipo que lo combate.
