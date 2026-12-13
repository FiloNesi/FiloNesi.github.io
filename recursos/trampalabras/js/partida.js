/* Trampalabras filosófico · desarrollo de la partida
 * Pantallas: inicio → sorteo → tablero con ronda guiada → final.
 * El estado se guarda en el navegador: si se recarga la página, la partida sigue.
 */
const CLAVE = "trampalabras-partida-v1";
const NOMBRES_DEFECTO = ["Equipo A", "Equipo B", "Equipo C", "Equipo D"];
const COLORES = ["#b5523b", "#3f6e9e", "#4f7f52", "#a8842c"];

const app = document.getElementById("app");
let S = cargar() || estadoNuevo();
let relojActivo = null;

function estadoNuevo() {
  return {
    fase: "inicio", tablero: "A", segTrampas: 75, segPistas: 50,
    equipos: NOMBRES_DEFECTO.map((n, i) => ({ nombre: n, sala: 1, color: COLORES[i] })),
    maldiciones: [], monstruo: null, ronda: 1,
    paso: "trampas", orden: [], turno: 0, salaInicio: [], resultados: {},
    ganador: null, ganadores: [], registro: [], deshacer: []
  };
}
function guardar() { localStorage.setItem(CLAVE, JSON.stringify(S)); }
function cargar() { try { return JSON.parse(localStorage.getItem(CLAVE)); } catch (e) { return null; } }

/* ---------- utilidades ---------- */
const barajar = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const maldicion = (id) => MALDICIONES.find((m) => m.id === id);
const monstruo = () => MONSTRUOS.find((m) => m.id === S.monstruo.id);
const trampasDeSala = (sala) => TABLEROS[S.tablero].trampas[sala - 1];
const quienPone = (i) => (i + S.equipos.length - 1) % S.equipos.length; // rueda A→B→C→D→A
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const emblema = (i, clase = "emblema") => `<img class="${clase}" src="${EMBLEMAS[i].img}" alt="${EMBLEMAS[i].nombre}" title="${EMBLEMAS[i].nombre}">`;
const nombre = (i) => `<span class="ficha-nombre" style="--c:${COLORES[i]}">${emblema(i)}${esc(S.equipos[i].nombre)}</span>`;
/* Ficha grande para el tablero: emblema y nombre debajo. */
const fichaTablero = (i) => `<span class="ficha-tablero" style="--c:${COLORES[i]}" title="${esc(S.equipos[i].nombre)}">${emblema(i, "emblema-grande")}<span>${esc(S.equipos[i].nombre)}</span></span>`;
const mayus = (t) => t.charAt(0).toUpperCase() + t.slice(1);
/* «al oráculo de Delfos», «a Guillermo de Ockham» */
const aMonstruo = () => ("a " + enFrase(monstruo().nombre)).replace(/^a el /, "al ");
function anotar(t) { S.registro.unshift(`Ronda ${S.ronda}: ${mayus(t)}`); }

let relojExtra = null;
function pararReloj() {
  if (relojActivo) { relojActivo.destruir(); relojActivo = null; }
  if (relojExtra) { relojExtra.destruir(); relojExtra = null; }
}

/* ---------- reglas de movimiento ---------- */
function ordenRonda() {
  return S.equipos.map((e, i) => i).sort((a, b) => S.equipos[a].sala - S.equipos[b].sala || a - b);
}

function empezarRonda() {
  S.orden = ordenRonda();
  S.salaInicio = S.equipos.map((e) => e.sala);
  S.turno = 0; S.resultados = {}; S.paso = "trampas";
  /* Genio maligno: cada equipo que lo combate roba una maldición con el botón de su carta. */
  S.genio = {};
}

/* ---------- Genio maligno de Descartes ---------- */
/* Equipos que combaten al monstruo esta ronda. */
function combatientes() {
  if (S.fase !== "juego") return [];
  return S.equipos.map((e, i) => i).filter((i) => S.salaInicio[i] === S.monstruo.sala);
}
/* Equipo al que le toca robar: el del turno actual si está combatiendo; si no, el primero que aún no ha robado. */
function equipoQueRoba() {
  const cs = combatientes();
  if (S.paso === "turno" && cs.includes(S.orden[S.turno])) return S.orden[S.turno];
  return cs.find((i) => !(S.genio || {})[i]);
}
/* Maldición al azar que no esté ya en juego (en el tablero ni robada esta ronda). */
function robarMaldicionGenio() {
  const enJuego = new Set([...S.maldiciones.map((m) => m.id), ...Object.values(S.genio || {})]);
  const libres = MALDICIONES.filter((m) => !enJuego.has(m.id));
  if (!libres.length) return null;
  const id = barajar(libres)[0].id;
  const i = equipoQueRoba();
  if (i !== undefined) {
    S.genio = S.genio || {};
    S.genio[i] = id;
    anotar(`${S.equipos[i].nombre} roba la maldición «${maldicion(id).nombre}» para combatir al genio maligno.`);
    guardar();
  }
  return { id, i };
}
function htmlRoboGenio(robo) {
  const i = robo ? robo.i : equipoQueRoba();
  const ya = i !== undefined && (S.genio || {})[i];
  if (robo || ya) {
    const id = robo ? robo.id : ya;
    const c = maldicion(id);
    return `<div class="robo-genio">
      <p><strong>Maldición robada${i !== undefined ? ` por ${esc(S.equipos[i].nombre)}` : ""}:</strong> ${esc(c.nombre)}</p>
      ${htmlImagenCarta(c, "maldicion", "carta-grande")}
      <p>${esc(c.regla)}</p>
    </div>`;
  }
  return `<div class="robo-genio">
    <button type="button" class="boton grande" id="btn-robar">🎲 Robar una maldición al azar</button>
    <p class="nota">${i !== undefined ? `La roba ${esc(S.equipos[i].nombre)}. ` : ""}Sale una maldición que no esté ya en juego en esta ronda.</p>
  </div>`;
}
const GENIO_MALIGNO = 4, ORACULO = 1, SOCRATES_TABANO = 3, GALILEO = 5, ENCICLOPEDIA = 2;
/* El monstruo avanza si fallan al menos estos equipos en una ronda. */
const FALLOS_PARA_AVANZAR = 3;

/* Todo lo que afecta al equipo i en esta ronda: maldiciones de su sala, monstruo y maldición del genio. */
function efectos(i) {
  const combate = S.salaInicio[i] === S.monstruo.sala;
  const ms = maldicionesActivas(i).map((m) => m.id);
  if (combate && S.genio && S.genio[i]) ms.push(S.genio[i]);
  return { combate, maldiciones: ms };
}
function intentosMax(i) {
  if (!efectos(i).combate) return "Máximo 5 intentos.";
  if (S.monstruo.id === ORACULO) return "Máximo 3 intentos (Oráculo de Delfos).";
  if (S.monstruo.id === SOCRATES_TABANO) return "Intentos ilimitados, pero cualquier jugador puede activar una trampa (Sócrates el tábano).";
  return "Máximo 5 intentos.";
}

function revelarMaldiciones() {
  const nuevas = [];
  S.maldiciones.forEach((m) => {
    if (!m.revelada && S.equipos.some((e) => e.sala === m.sala)) {
      m.revelada = true; nuevas.push(m.id);
      anotar(`se revela la maldición «${maldicion(m.id).nombre}» en la sala ${m.sala}.`);
    }
  });
  return nuevas;
}

/* Maldiciones que sufre el equipo i este turno: las reveladas de su sala que aún no ha sufrido. */
function maldicionesActivas(i) {
  return S.maldiciones.filter((m) => m.revelada && m.sala === S.salaInicio[i] && !m.sufridaPor.includes(i));
}

function moverMonstruo() {
  const actual = S.monstruo.sala;
  if (actual <= 1) { anotar("el monstruo ya está en la salida y no puede avanzar más."); return; }
  if (S.equipos.some((e) => e.sala === actual)) { anotar("el monstruo no avanza: ya tiene equipos en su sala."); return; }
  const nueva = actual - 1;
  S.monstruo.sala = nueva;
  anotar(`el monstruo avanza a la sala ${nueva}.`);
  /* Empuja la maldición de su nueva sala a la anterior, en cadena: el monstruo y una maldición
     nunca comparten sala, ni dos maldiciones tampoco. La que tendría que salir de la mazmorra se descarta. */
  empujarMaldicion(nueva);
  revelarMaldiciones();
}

/* ---------- acciones ---------- */
const acciones = {
  sortear() {
    leerAjustes();
    const ms = barajar(MALDICIONES).slice(0, SALAS_MALDICION.length);
    S.maldiciones = ms.map((m, k) => ({ id: m.id, sala: SALAS_MALDICION[k], revelada: false, sufridaPor: [] }));
    S.monstruo = { id: barajar(MONSTRUOS)[0].id, sala: SALA_MONSTRUO };
    S.equipos.forEach((e) => (e.sala = 1));
    S.fase = "sorteo"; S.registro = []; S.ronda = 1; S.ganador = null;
  },
  resortear() { acciones.sortear(); },
  empezar() { S.fase = "juego"; empezarRonda(); anotar("comienza la partida."); },
  aTurnos() { S.paso = "turno"; },
  resultado(acierto, retrocede = false) {
    guardarParaDeshacer();
    const i = S.orden[S.turno];
    const e = S.equipos[i];
    S.resultados[i] = acierto;
    maldicionesActivas(i).forEach((m) => m.sufridaPor.push(i));
    const combate = S.salaInicio[i] === S.monstruo.sala;
    if (combate) {
      if (acierto) {
        /* Si varios equipos vencen al monstruo en la misma ronda, ganan todos. */
        S.ganadores = [...(S.ganadores || []), i];
        anotar(`${e.nombre} vence ${aMonstruo()}.`);
      } else {
        anotar(`${e.nombre} no consigue vencer al monstruo.`);
      }
    } else if (acierto) {
      e.sala = Math.min(e.sala + 1, S.monstruo.sala, NUM_SALAS);
      anotar(`${e.nombre} acierta y pasa a la sala ${e.sala}.`);
      const nuevas = revelarMaldiciones();
      if (nuevas.length) setTimeout(() => abrirCarta("maldicion", nuevas[0], true), 50);
    } else if (!retrocede) {
      anotar(`${e.nombre} no acierta y se queda en la sala ${e.sala}.`);
    }
    if (retrocede && e.sala > 1) {
      e.sala--;
      anotar(`${e.nombre} activa la Palabra Maldita de Galileo y retrocede a la sala ${e.sala}.`);
    }
    S.turno++;
    if (S.turno >= S.orden.length) cerrarRonda();
  },
  deshacerTurno() {
    /* Vuelve al estado exacto de antes del último resultado: posiciones, monstruo y maldiciones. */
    const pila = S.deshacer || [];
    if (!pila.length) return;
    const previo = JSON.parse(pila.pop());
    previo.deshacer = pila;
    S = previo;
  },
  siguienteRonda() {
    S.deshacer = [];
    if ((S.ganadores || []).length) { S.ganador = { tipo: "equipo", idx: S.ganadores }; S.fase = "final"; return; }
    if (S.ronda >= NUM_RONDAS) { S.ganador = { tipo: "monstruo" }; S.fase = "final"; return; }
    S.ronda++; empezarRonda();
  },
  nueva() {
    if (S.fase !== "inicio" && !confirm("¿Empezar una partida nueva? Se perderá la actual.")) return;
    const ajustes = { tablero: S.tablero, segTrampas: S.segTrampas, segPistas: S.segPistas, nombres: S.equipos.map((e) => e.nombre) };
    S = estadoNuevo();
    Object.assign(S, { tablero: ajustes.tablero, segTrampas: ajustes.segTrampas, segPistas: ajustes.segPistas });
    S.equipos.forEach((e, i) => (e.nombre = ajustes.nombres[i]));
  },
  /* Corrección manual de posiciones */
  ajustarEquipo(i, d) { const e = S.equipos[+i]; e.sala = Math.max(1, Math.min(NUM_SALAS, e.sala + d)); revelarMaldiciones(); },
  ajustarMonstruo(d) { S.monstruo.sala = Math.max(1, Math.min(NUM_SALAS, S.monstruo.sala + d)); }
};

function guardarParaDeshacer() {
  const copia = { ...S, deshacer: [] };
  S.deshacer = [...(S.deshacer || []), JSON.stringify(copia)].slice(-12);
}

function cerrarRonda() {
  if ((S.ganadores || []).length) { anotar("¡el monstruo ha sido vencido!"); S.paso = "finRonda"; return; }
  const fallos = Object.values(S.resultados).filter((r) => !r).length;
  if (fallos >= FALLOS_PARA_AVANZAR) {
    anotar(`han fallado ${fallos} de ${S.equipos.length} equipos.`);
    moverMonstruo();
  } else {
    anotar(`han fallado ${fallos} de ${S.equipos.length} equipos: el monstruo se queda quieto (avanza con ${FALLOS_PARA_AVANZAR} fallos).`);
  }
  S.paso = "finRonda";
}

const SALA_MINIMA_MALDICION = 1; // las empujadas pueden caer en la sala 1

function empujarMaldicion(sala) {
  const m = S.maldiciones.find((o) => o.sala === sala);
  if (!m) return;
  const destino = sala - 1;
  const nombre = m.revelada ? ` «${enFrase(maldicion(m.id).nombre)}»` : "";
  if (destino < SALA_MINIMA_MALDICION) {
    S.maldiciones = S.maldiciones.filter((o) => o !== m);
    anotar(`la maldición${nombre} no puede retroceder más y se descarta.`);
    return;
  }
  empujarMaldicion(destino); // primero se aparta la que hubiera detrás
  m.sala = destino;
  m.sufridaPor = []; // se aplica a quien esté en su nueva sala, como si hubiera llegado a ella
  anotar(`el monstruo empuja la maldición${nombre} a la sala ${destino}.`);
}

function leerAjustes() {
  const f = document.getElementById("form-inicio");
  if (!f) return;
  S.tablero = f.tablero.value;
  S.segTrampas = +f.segTrampas.value;
  S.segPistas = +f.segPistas.value;
  S.equipos.forEach((e, i) => (e.nombre = f[`equipo${i}`].value.trim() || NOMBRES_DEFECTO[i]));
}

/* ---------- pantallas ---------- */
function pantallaInicio() {
  return `<section class="panel inicio">
    <div class="franja-portada" role="img" aria-label="Trampalabras filosófico"></div>
    <h2>Preparar la partida</h2>
    <p class="aviso">Las palabras secretas y las trampalabras van <strong>en papel</strong>. La pantalla solo muestra el tablero, las cartas y los relojes.</p>
    <form id="form-inicio" onsubmit="return false">
      <fieldset><legend>Equipos (orden de la rueda)</legend>
        <div class="rejilla-equipos">
        ${S.equipos.map((e, i) => `<label style="--c:${COLORES[i]}">${emblema(i, "emblema-inicio")}
          <input name="equipo${i}" value="${esc(e.nombre)}" maxlength="24"></label>`).join("")}
        </div>
        <p class="nota">Las trampas pasan en rueda: ${S.equipos.map((e) => esc(e.nombre)).join(" → ")} → ${esc(S.equipos[0].nombre)}.</p>
      </fieldset>
      <fieldset><legend>Tablero</legend>
        ${Object.entries(TABLEROS).map(([k, t]) => `<label class="opcion">
          <input type="radio" name="tablero" value="${k}" ${S.tablero === k ? "checked" : ""}>
          <strong>${t.nombre}</strong> · trampalabras por sala: ${t.trampas.join(", ")}</label>`).join("")}
      </fieldset>
      <fieldset><legend>Relojes</legend>
        <label>Trampas: <output id="o-t">${S.segTrampas}</output> s
          <input type="range" name="segTrampas" min="60" max="90" step="5" value="${S.segTrampas}" oninput="document.getElementById('o-t').textContent=this.value"></label>
        <label>Pistas: <output id="o-p">${S.segPistas}</output> s
          <input type="range" name="segPistas" min="45" max="60" step="5" value="${S.segPistas}" oninput="document.getElementById('o-p').textContent=this.value"></label>
      </fieldset>
      <button class="boton grande" data-accion="sortear">🎲 Sortear cartas</button>
    </form>
  </section>`;
}

function pantallaSorteo() {
  const m = monstruo();
  return `<section class="panel sorteo">
    <h2>Sorteo</h2>
    <p>Se han colocado <strong>${S.maldiciones.length} maldiciones boca abajo</strong> y el monstruo de esta partida.</p>
    <div class="fila-cartas">
      ${S.maldiciones.map((x) => `<figure>${htmlDorso()}<figcaption>Sala ${x.sala}</figcaption></figure>`).join("")}
      <figure class="clicable" data-carta="monstruo" data-id="${m.id}">${htmlImagenCarta(m, "monstruo")}<figcaption>Sala ${S.monstruo.sala}: ${esc(m.nombre)}</figcaption></figure>
    </div>
    <div class="botonera">
      <button class="boton secundario" data-accion="resortear">🎲 Volver a sortear</button>
      <button class="boton grande" data-accion="empezar">Empezar la ronda 1 →</button>
    </div>
  </section>`;
}

function htmlTablero() {
  const salas = [];
  for (let s = 1; s <= NUM_SALAS; s++) {
    const ms = S.maldiciones.filter((m) => m.sala === s);
    const equipos = S.equipos.map((e, i) => ({ e, i })).filter((x) => x.e.sala === s);
    const tipo = s === 1 ? "Salida" : s === SALA_MONSTRUO ? "Guarida" : "Sala";
    const n = trampasDeSala(s);
    salas.push(`<div class="sala ${S.monstruo.sala === s ? "con-monstruo" : ""}">
      <div class="sala-cartas">
        ${ms.map((m) => m.revelada
          ? `<div class="clicable" data-carta="maldicion" data-id="${m.id}">${htmlImagenCarta(maldicion(m.id), "maldicion", "carta-mini")}</div>`
          : htmlDorso("carta-mini")).join("")}
        ${s === SALA_MONSTRUO ? `<div class="clicable" data-carta="monstruo" data-id="${S.monstruo.id}">${htmlImagenCarta(monstruo(), "monstruo", "carta-mini")}</div>` : ""}
      </div>
      <div class="sala-imagen">
        <div class="sala-fondo" style="background-image:url('${imgSala(n)}')"></div>
        ${S.monstruo.sala === s ? `<button type="button" class="ficha-monstruo clicable" data-carta="monstruo" data-id="${S.monstruo.id}" title="${esc(monstruo().nombre)}"><img src="${monstruo().ficha}" alt="Ficha del monstruo: ${esc(monstruo().nombre)}"></button>` : ""}
        <div class="sala-equipos">${equipos.map(({ i }) => fichaTablero(i)).join("")}</div>
      </div>
      <div class="sala-pie" title="Trampalabras que recibe un equipo en esta sala">
        <span class="num">${n}</span>
        <span class="txt"><strong>Sala ${s}</strong> · ${tipo}<br>trampalabras</span>
      </div>
    </div>`);
  }
  return `<div class="tablero tablero-${S.tablero}">${salas.join("")}</div>
    <p class="leyenda">El número de cada sala es cuántas trampalabras recibe el equipo que está en ella. Toca una carta para verla en grande.</p>`;
}

/* Avisos de la fase de trampas: maldiciones y monstruos que cambian cómo se escriben. */
function htmlEfectos(i) {
  const { combate, maldiciones: ms } = efectos(i);
  const chips = ms.map((id) => `<span class="chip maldicion clicable" data-carta="maldicion" data-id="${id}">☠️ ${esc(maldicion(id).nombre)}</span>`);
  if (combate) chips.unshift(`<span class="chip monstruo clicable" data-carta="monstruo" data-id="${S.monstruo.id}">⚔️ ${esc(monstruo().nombre)}</span>`);
  return chips.length ? `<div class="chips">${chips.join("")}</div>` : "";
}

/* Resumen del monstruo al acabar la ronda, sacado del registro de esa ronda. */
function htmlEventoMonstruo() {
  const pre = `Ronda ${S.ronda}: `;
  const lineas = S.registro.filter((t) => t.startsWith(pre) && /monstruo|maldición/i.test(t) && !/vence|no consigue/.test(t))
    .map((t) => t.slice(pre.length)).reverse();
  const avanza = lineas.some((t) => t.includes("avanza a la sala"));
  return `<div class="evento-monstruo ${avanza ? "" : "quieto"}">
    ${htmlImagenCarta(monstruo(), "monstruo")}
    <div>${lineas.map((t) => `<p>${esc(t)}</p>`).join("")}</div>
  </div>`;
}

function htmlPaso() {
  if (S.paso === "trampas") {
    return `<h3>1 · Trampas</h3>
      <p>Todos los equipos escriben a la vez las trampalabras para el equipo siguiente de la rueda.</p>
      <ul class="lista-trampas">
        ${S.equipos.map((e, i) => `<li>${nombre(quienPone(i))} escribe <strong class="num">${trampasDeSala(S.salaInicio[i])}</strong> trampalabras para ${nombre(i)} <small>(sala ${S.salaInicio[i]})</small>${htmlEfectos(i, true)}</li>`).join("")}
      </ul>
      <div id="reloj"></div>
      ${S.equipos.some((e, i) => efectos(i).maldiciones.includes(ENCICLOPEDIA))
        ? `<p class="nota">La Enciclopedia da 30 segundos más al equipo que pone las trampas:</p><div id="reloj-extra"></div>` : ""}
      <button class="boton grande" data-accion="aTurnos">Pasar a las pistas →</button>`;
  }
  if (S.paso === "turno") {
    const i = S.orden[S.turno];
    const { combate, maldiciones: activas } = efectos(i);
    return `<h3>2 · Pistas · turno ${S.turno + 1} de ${S.orden.length}</h3>
      <p class="turno-de">Juega ${nombre(i)} <small>(sala ${S.salaInicio[i]} · ${trampasDeSala(S.salaInicio[i])} trampalabras)</small></p>
      <p class="nota">Cambiad de guía respecto a la ronda anterior. ${intentosMax(i)}</p>
      ${combate ? `<div class="alerta monstruo clicable" data-carta="monstruo" data-id="${S.monstruo.id}">
          ⚔️ <strong>¡Combate contra ${esc(enFrase(monstruo().nombre))}!</strong> ${esc(monstruo().regla)} Si aciertan, ganan la partida.
          <span class="ver">Ver carta</span></div>` : ""}
      ${S.monstruo.id === GENIO_MALIGNO && combate ? ((S.genio || {})[i]
        ? `<p class="nota">Maldición robada para el combate contra el genio maligno:</p>`
        : `<p class="nota"><button type="button" class="boton" data-carta="monstruo" data-id="${GENIO_MALIGNO}">🎲 Robar maldición del genio maligno</button></p>`) : ""}
      ${activas.map((id) => `<div class="alerta maldicion clicable" data-carta="maldicion" data-id="${id}">
          ☠️ <strong>Maldición: ${esc(maldicion(id).nombre)}</strong>. ${esc(maldicion(id).regla)}
          <span class="ver">Ver carta</span></div>`).join("")}
      <div id="reloj"></div>
      <div class="botonera">
        <button class="boton exito grande" data-accion="resultado" data-valor="1">✔ Han acertado</button>
        <button class="boton fallo grande" data-accion="resultado" data-valor="0">✘ No han acertado</button>
        ${activas.includes(GALILEO) ? `<button class="boton fallo grande" data-accion="resultado" data-valor="galileo">↩ Palabra Maldita: retroceden</button>` : ""}
      </div>
      ${(S.deshacer || []).length ? `<button class="enlace" data-accion="deshacerTurno">↶ Volver al turno anterior</button>` : ""}`;
  }
  /* finRonda */
  const res = S.orden.map((i) => `<li>${nombre(i)} ${S.resultados[i] ? "✔ acertó" : "✘ falló"}</li>`).join("");
  return `<h3>Fin de la ronda ${S.ronda}</h3>
    <ul class="lista-resultados">${res}</ul>
    ${htmlEventoMonstruo()}
    <button class="boton grande" data-accion="siguienteRonda">${S.ronda >= NUM_RONDAS ? "Ver el final →" : `Empezar la ronda ${S.ronda + 1} →`}</button>`;
}

function pantallaJuego() {
  return `<section class="juego">
    <div class="juego-tablero">
      <div class="marcador-ronda">Ronda <strong>${S.ronda}</strong> de ${NUM_RONDAS}</div>
      ${htmlTablero()}
      <aside class="lateral">
        <details><summary>Corregir posiciones</summary>
          <p class="nota">Por si hay que arreglar algo a mano.</p>
          ${S.equipos.map((e, i) => `<div class="ajuste">${nombre(i)} sala ${e.sala}
            <button data-accion="ajustarEquipo" data-i="${i}" data-valor="-1">−</button>
            <button data-accion="ajustarEquipo" data-i="${i}" data-valor="1">+</button></div>`).join("")}
          <div class="ajuste">Monstruo sala ${S.monstruo.sala}
            <button data-accion="ajustarMonstruo" data-valor="-1">−</button>
            <button data-accion="ajustarMonstruo" data-valor="1">+</button></div>
        </details>
        <details><summary>Registro</summary><ol class="registro" reversed>${S.registro.map((t) => `<li>${esc(t)}</li>`).join("")}</ol></details>
      </aside>
    </div>
    <div class="panel paso">${htmlPaso()}</div>
  </section>`;
}

function pantallaFinal() {
  const m = monstruo();
  const gana = S.ganador.tipo === "equipo";
  const ids = gana ? [].concat(S.ganador.idx) : [];
  const nombres = ids.map((i) => esc(S.equipos[i].nombre));
  const lista = nombres.length > 1 ? nombres.slice(0, -1).join(", ") + " y " + nombres.at(-1) : nombres[0];
  return `<section class="panel final">
    ${gana
      ? `<div class="emblemas-ganadores">${ids.map((i) => `<figure>${emblema(i, "emblema-final")}<figcaption>${esc(S.equipos[i].nombre)}</figcaption></figure>`).join("")}</div>`
      : htmlImagenCarta(m, "monstruo")}
    <h2>${gana ? `🏆 ¡${nombres.length > 1 ? `Ganan ${lista}` : `Gana ${lista}`}!` : `👹 Gana ${esc(enFrase(m.nombre))}`}</h2>
    <p>${gana ? `Han vencido ${esc(aMonstruo())} en la ronda ${S.ronda}.` : `Ningún equipo ha vencido al monstruo en ${NUM_RONDAS} rondas.`}</p>
    <button class="boton grande" data-accion="nueva">Jugar otra partida</button>
    <details><summary>Registro de la partida</summary><ol class="registro" reversed>${S.registro.map((t) => `<li>${esc(t)}</li>`).join("")}</ol></details>
  </section>`;
}

function render() {
  pararReloj();
  const p = { inicio: pantallaInicio, sorteo: pantallaSorteo, juego: pantallaJuego, final: pantallaFinal }[S.fase];
  app.innerHTML = p();
  const r = document.getElementById("reloj");
  if (r) relojActivo = S.paso === "trampas" ? new Reloj(r, S.segTrampas, "Reloj de trampas") : new Reloj(r, S.segPistas, "Reloj de pistas");
  const rx = document.getElementById("reloj-extra");
  if (rx) relojExtra = new Reloj(rx, 30, "Reloj extra de La Enciclopedia");
  guardar();
}

/* ---------- carta ampliada ---------- */
function abrirCarta(tipo, id, recienRevelada = false) {
  const c = tipo === "monstruo" ? MONSTRUOS.find((m) => m.id === +id) : maldicion(+id);
  const dudas = c.dudas.length
    ? `<h4>Dudas frecuentes</h4><dl>${c.dudas.map((d) => `<dt>${esc(d.p)}</dt><dd>${esc(d.r)}</dd>`).join("")}</dl>` : "";
  document.getElementById("modal-contenido").innerHTML = `
    ${recienRevelada ? `<p class="revelada">¡Se revela una maldición!</p>` : ""}
    <div class="carta-ampliada ${tipo}">
      ${htmlImagenCarta(c, tipo, "carta-grande")}
      <div>
        <p class="tipo">${tipo === "monstruo" ? "Monstruo" : "Maldición"} ${c.id}</p>
        <h3>${esc(c.nombre)}</h3>
        <p class="idea"><em>${esc(c.idea)}</em></p>
        <h4>Regla</h4><p>${esc(c.regla)}</p>
        ${dudas}
        <p><a href="ayuda.html#${tipo}-${c.id}" target="_blank" rel="noopener">Abrir en la ayuda →</a></p>
      </div>
    </div>
    ${tipo === "monstruo" && c.id === GENIO_MALIGNO ? `<div id="zona-robo">${htmlRoboGenio()}</div>` : ""}`;
  const dlg = document.getElementById("modal-carta");
  if (!dlg.open) dlg.showModal();
}

document.getElementById("modal-contenido").addEventListener("click", (ev) => {
  if (ev.target.closest("#btn-robar")) {
    const robo = robarMaldicionGenio();
    document.getElementById("zona-robo").innerHTML = robo
      ? htmlRoboGenio(robo) : `<p>No quedan maldiciones libres.</p>`;
    hayQueRepintar = true;
  }
});
/* Al cerrar la carta, el turno muestra la maldición robada. */
let hayQueRepintar = false;
document.getElementById("modal-carta").addEventListener("close", () => {
  if (hayQueRepintar) { hayQueRepintar = false; render(); }
});

/* ---------- eventos ---------- */
app.addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-accion]");
  if (b) {
    const a = b.dataset.accion;
    if (a === "resultado") acciones.resultado(b.dataset.valor === "1", b.dataset.valor === "galileo");
    else if (a === "ajustarEquipo") acciones.ajustarEquipo(b.dataset.i, +b.dataset.valor);
    else if (a === "ajustarMonstruo") acciones.ajustarMonstruo(+b.dataset.valor);
    else acciones[a]();
    render();
    return;
  }
  const c = ev.target.closest("[data-carta]");
  if (c) abrirCarta(c.dataset.carta, c.dataset.id);
});
document.getElementById("btn-nueva").addEventListener("click", () => { acciones.nueva(); render(); });

render();
