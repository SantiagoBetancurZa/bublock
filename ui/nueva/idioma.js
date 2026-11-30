// ui/nueva/idioma.js · Headache Ball · la pregunta del idioma de la primera vez (capa «idioma»; contrato en ui/nueva/CONTRATO.md).
// Pedido del usuario (29 nov 2026): «al inicio del juego, antes siquiera de comenzar, la primera vez, en la primera ventana,
// preguntar el idioma y mostrar los idiomas con las banderas clásicas». La abre ui.js encima de la bienvenida mientras
// PROGRESO.vistoIdioma sea falso. Seis tarjetas (dos columnas), cada una con su bandera dibujada (SVG, sin emojis: en Windows no
// salen) y el nombre del idioma en su propia lengua; la del idioma detectado sale marcada y con el foco. Tocar una lo pone
// (acción «lengua» de ui.js), apunta la pregunta como hecha y cierra. Esc o el gesto atrás: se queda el idioma marcado.
(function () {
  "use strict";
  const N = window.UI_NUEVA;
  if (!N) return;

  // ---------- banderas (60 × 40) ----------
  const estrella = (cx, cy, r, giro = -90) => {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const a = (giro + i * 36) * Math.PI / 180, rr = i % 2 ? r * 0.382 : r;
      p.push(`${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`);
    }
    return `<polygon points="${p.join(" ")}"/>`;
  };
  const rayos = Array.from({ length: 12 }, (_, i) => {
    const a = i * 15 * Math.PI / 180, x = 5 * Math.cos(a), y = 5 * Math.sin(a);
    return `M${(30 - x).toFixed(2)} ${(20 - y).toFixed(2)} L${(30 + x).toFixed(2)} ${(20 + y).toFixed(2)}`;
  }).join(" ");
  const BANDERAS = {
    es: '<rect width="60" height="40" fill="#AA151B"/><rect y="10" width="60" height="20" fill="#F1BF00"/>',
    en: '<rect width="60" height="40" fill="#012169"/><path d="M0 0 L60 40 M60 0 L0 40" stroke="#FFFFFF" stroke-width="8"/>'
      + '<path d="M0 0 L60 40 M60 0 L0 40" stroke="#C8102E" stroke-width="3"/><path d="M30 0 V40 M0 20 H60" stroke="#FFFFFF" stroke-width="13"/>'
      + '<path d="M30 0 V40 M0 20 H60" stroke="#C8102E" stroke-width="7.5"/>',
    pt: '<rect width="60" height="40" fill="#009C3B"/><polygon points="30,4.5 55,20 30,35.5 5,20" fill="#FFDF00"/><circle cx="30" cy="20" r="9" fill="#002776"/>'
      + '<path d="M21.6 17.4 Q30.5 15.5 38.6 22.4" fill="none" stroke="#FFFFFF" stroke-width="1.9"/>',
    zh: `<rect width="60" height="40" fill="#DE2910"/><g fill="#FFDE00">${estrella(10, 10, 6)}${estrella(20, 4, 2, -60)}${estrella(24, 8, 2, -30)}${estrella(24, 14, 2, 0)}${estrella(20, 18, 2, 30)}</g>`,
    ru: '<rect width="60" height="40" fill="#FFFFFF"/><rect y="13.33" width="60" height="13.34" fill="#0039A6"/><rect y="26.67" width="60" height="13.33" fill="#D52B1E"/>',
    hi: `<rect width="60" height="40" fill="#FFFFFF"/><rect width="60" height="13.33" fill="#FF9933"/><rect y="26.67" width="60" height="13.33" fill="#138808"/>`
      + `<circle cx="30" cy="20" r="5" fill="none" stroke="#000080" stroke-width="1"/><path d="${rayos}" stroke="#000080" stroke-width=".5"/><circle cx="30" cy="20" r="1" fill="#000080"/>`,
  };
  const bandera = (id) => `<svg class="nv-id-bandera" viewBox="0 0 60 40" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${BANDERAS[id] || BANDERAS.en}</svg>`;
  // el globo del título: sin palabras, vale en cualquier idioma
  const GLOBO = '<svg class="nv-id-globo" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" aria-hidden="true" focusable="false">'
    + '<circle cx="24" cy="24" r="19"/><path d="M5 24 H43 M24 5 C14 14 14 34 24 43 M24 5 C34 14 34 34 24 43 M8.5 14 H39.5 M8.5 34 H39.5"/></svg>';

  const abierta = (h) => !!(h.E.capa && h.E.capa.tipo === "idioma");
  function html(h) {
    const I = h.I(), actual = I ? I.idioma : "es";
    const lista = (I && I.IDIOMAS) || [{ id: "es", nombre: "Español" }];
    const titulo = lista.map((x) => x.nombre).join(" · ");
    const tarjetas = lista.map(({ id, nombre }, k) => {
      const on = id === actual, lang = (I && I.LOCALE && I.LOCALE[id]) || id;
      return `<button type="button" class="nv-id-tarjeta${on ? " is-on" : ""}" lang="${h.esc(lang)}" data-escritura="${id === "zh" ? "han" : id === "hi" ? "devanagari" : "latin"}"
          style="left:${40 + (k % 2) * 340}px;top:${300 + Math.floor(k / 2) * 290}px" data-accion="nv-idioma-elegir" data-valor="${h.esc(id)}" data-sonido="pestana"${on ? " data-foco" : ""}>
          ${bandera(id)}<span class="nv-id-nombre">${h.esc(nombre.replace(/\s*\(.*\)$/, ""))}</span></button>`;
    }).join("");
    return `
      <div class="nv-pantalla nv-idioma" data-ui role="dialog" aria-modal="true" aria-label="${h.esc(titulo)}">
        <div class="nv-id-velo" aria-hidden="true"></div>
        <div class="nv-id-titulo" aria-hidden="true">${GLOBO}</div>
        ${tarjetas}
      </div>`;
  }
  function elegir(h, id) {
    const p = h.P();
    try { if (p) p.vistoIdioma = true; } catch (e) { /* sin guardado: da igual */ }
    if (abierta(h)) h.cerrarCapa();
    if (id) h.accion("lengua", id);
  }
  // Esc o el gesto atrás: se queda el idioma que ya estaba
  function atras(h) { elegir(h, null); }

  N.capas.idioma = { html, atras };
  N.acciones["nv-idioma-elegir"] = (valor, el, h) => elegir(h, valor);
})();
