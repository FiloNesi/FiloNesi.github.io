/* Ayuda: fichas de maldiciones y monstruos con buscador. */
const lista = document.getElementById("lista-cartas");
const buscador = document.getElementById("buscador");

const norm = (t) => String(t).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const escH = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function ficha(c, tipo) {
  const dudas = c.dudas.length
    ? `<dl>${c.dudas.map((d) => `<dt>${escH(d.p)}</dt><dd>${escH(d.r)}</dd>`).join("")}</dl>`
    : `<p class="nota">Aún no hay dudas frecuentes para esta carta.</p>`;
  const texto = norm([c.nombre, c.autor, c.idea, c.regla, ...c.dudas.flatMap((d) => [d.p, d.r])].join(" "));
  return `<article class="ficha-ayuda" id="${tipo}-${c.id}" data-texto="${escH(texto)}" data-tipo="${tipo}">
    ${htmlImagenCarta(c, tipo)}
    <div>
      <p class="tipo">${tipo === "monstruo" ? "Monstruo" : "Maldición"} ${c.id} · ${escH(c.autor)}</p>
      <h3>${escH(c.nombre)}</h3>
      <p class="idea"><em>${escH(c.idea)}</em></p>
      <h4>Regla</h4><p>${escH(c.regla)}</p>
      <h4>Dudas frecuentes</h4>${dudas}
    </div>
  </article>`;
}

lista.innerHTML = `
  <h2 id="maldiciones">Maldiciones</h2>${MALDICIONES.map((c) => ficha(c, "maldicion")).join("")}
  <h2 id="monstruos">Monstruos</h2>${MONSTRUOS.map((c) => ficha(c, "monstruo")).join("")}`;

function filtrar() {
  const q = norm(buscador.value.trim());
  const tipo = document.querySelector('input[name="tipo"]:checked').value;
  let visibles = 0;
  lista.querySelectorAll(".ficha-ayuda").forEach((f) => {
    const ok = (!q || f.dataset.texto.includes(q)) && (tipo === "todas" || f.dataset.tipo === tipo);
    f.hidden = !ok; if (ok) visibles++;
  });
  document.getElementById("maldiciones").hidden = tipo === "monstruo";
  document.getElementById("monstruos").hidden = tipo === "maldicion";
  document.getElementById("sin-resultados").hidden = visibles > 0;
}
buscador.addEventListener("input", filtrar);
document.querySelectorAll('input[name="tipo"]').forEach((r) => r.addEventListener("change", filtrar));

if (location.hash) {
  const f = document.querySelector(location.hash);
  if (f) { f.classList.add("destacada"); f.scrollIntoView(); }
}
