/* Reloj de cuenta atrás con sonido al terminar. */
class Reloj {
  constructor(contenedor, segundos, titulo) {
    this.total = segundos;
    this.restante = segundos;
    this.intervalo = null;
    this.el = contenedor;
    this.el.innerHTML = `
      <div class="reloj">
        <div class="reloj-titulo">${titulo}</div>
        <div class="reloj-cifra" aria-live="polite"></div>
        <div class="reloj-barra"><span></span></div>
        <div class="reloj-botones">
          <button type="button" data-a="iniciar">▶ Empezar</button>
          <button type="button" data-a="reiniciar">↺ Reiniciar</button>
          <button type="button" data-a="menos" title="Quitar 5 s">−5 s</button>
          <button type="button" data-a="mas" title="Añadir 5 s">+5 s</button>
          <button type="button" data-a="sonido" title="Activar o silenciar el pitido">${silencio() ? "🔇" : "🔊"}</button>
        </div>
      </div>`;
    this.cifra = this.el.querySelector(".reloj-cifra");
    this.barra = this.el.querySelector(".reloj-barra span");
    this.btnIniciar = this.el.querySelector('[data-a="iniciar"]');
    this.el.querySelector(".reloj-botones").addEventListener("click", (e) => {
      const a = e.target.dataset.a;
      if (a === "iniciar") this.intervalo ? this.pausar() : this.iniciar();
      if (a === "reiniciar") this.reiniciar();
      if (a === "menos") this.ajustar(-5);
      if (a === "mas") this.ajustar(5);
      if (a === "sonido") { localStorage.setItem("trampalabras-silencio", silencio() ? "" : "1"); e.target.textContent = silencio() ? "🔇" : "🔊"; }
    });
    this.pintar();
  }

  iniciar() {
    if (this.restante <= 0) this.restante = this.total;
    desbloquearAudio();
    this.btnIniciar.textContent = "⏸ Pausa";
    this.intervalo = setInterval(() => {
      this.restante--;
      if (this.restante <= 5 && this.restante > 0) pitido(660, 0.08);
      if (this.restante <= 0) { this.restante = 0; this.parar(); pitido(440, 0.6); }
      this.pintar();
    }, 1000);
  }

  pausar() { this.parar(); this.btnIniciar.textContent = "▶ Seguir"; }

  parar() {
    clearInterval(this.intervalo);
    this.intervalo = null;
    this.btnIniciar.textContent = "▶ Empezar";
  }

  reiniciar() { this.parar(); this.restante = this.total; this.pintar(); }

  ajustar(d) {
    this.restante = Math.max(0, this.restante + d);
    if (this.restante > this.total) this.total = this.restante;
    this.pintar();
  }

  pintar() {
    const m = Math.floor(this.restante / 60), s = this.restante % 60;
    this.cifra.textContent = `${m}:${String(s).padStart(2, "0")}`;
    this.barra.style.width = `${(this.restante / this.total) * 100}%`;
    this.el.classList.toggle("urgente", this.restante <= 10 && this.restante > 0);
    this.el.classList.toggle("agotado", this.restante === 0);
  }

  destruir() { this.parar(); this.el.innerHTML = ""; }
}

let ctxAudio = null;
function desbloquearAudio() {
  if (!ctxAudio) {
    try { ctxAudio = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* sin sonido */ }
  }
}
function silencio() { return localStorage.getItem("trampalabras-silencio") === "1"; }
function pitido(frecuencia, duracion) {
  if (!ctxAudio || silencio()) return;
  const o = ctxAudio.createOscillator(), g = ctxAudio.createGain();
  o.frequency.value = frecuencia;
  o.connect(g); g.connect(ctxAudio.destination);
  g.gain.setValueAtTime(0.25, ctxAudio.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctxAudio.currentTime + duracion);
  o.start(); o.stop(ctxAudio.currentTime + duracion);
}
