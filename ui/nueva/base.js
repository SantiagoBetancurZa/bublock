// ui/nueva/base.js · Headache Ball · la interfaz nueva, diseñada capa por capa en ui-nueva/ (bitácora #82).
// Cada pantalla es un módulo ui/nueva/<nombre>.js (con su ui/nueva/<nombre>.css) que se registra aquí; ui/ui.js lo usa en
// vez de la pantalla del kit cuando existe. Contrato: ui/nueva/CONTRATO.md.
(function () {
  "use strict";
  const N = (window.UI_NUEVA = window.UI_NUEVA || { pantallas: {}, capas: {}, acciones: {} });
  // textos nuevos: { es: { clave: "…" }, en: {…}, pt, zh, ru, hi } (los seis, o I18N.revisar() se queja)
  N.textos = function (dic) {
    const I = window.I18N;
    if (!I || !I.TEXTOS) return;
    for (const [id, tabla] of Object.entries(dic)) if (I.TEXTOS[id]) Object.assign(I.TEXTOS[id], tabla);
  };
  // «Volver» (29 nov 2026): Aventura, Opciones y Ranking no tenían cómo salir sin el gesto atrás (en el celular, dentro de
  // claude.ai, no hay). Arriba a la izquierda, igual en las tres; hace el atrás de siempre (acción «atras» de ui.js).
  N.botonVolver = (h) => `<button type="button" class="nv-volver" data-accion="atras" data-sonido="atras" aria-label="${h.esc(h.t("comun.volver"))}">`
    + '<svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true" focusable="false"><path d="M18 11 L7 20 L18 29 V23 H26 C30.5 23 33 25 33 28.5 C33 32 30.5 34 26 34 H17 V40 H26 C34.5 40 40 35.5 40 28.5 C40 21.5 34.5 17 26 17 H18 Z"/></svg>'
    + `<span>${h.esc(h.t("comun.volver"))}</span></button>`;
  // «Seguir a la sección siguiente» (#102): tras una ronda, si la sección de después ya está abierta. El fin de ronda tiene
  // el suyo; este es el del ranking, a donde lleva la subida del puntaje (ahí se perdía el paso a la sección siguiente).
  N.sigueDe = (h) => {
    const d = h.E.fin;
    if (!d || !d.seccion) return null;
    const nx = h.ORDEN[h.ORDEN.indexOf(d.seccion) + 1], p = h.P(), sx = nx && p && p.secciones && p.secciones[nx];
    return nx && h.infoSeccion(nx).n > 0 && sx && sx.desbloqueada ? nx : null;
  };
  N.botonSigue = (h, id) => `<button type="button" class="nv-sigue" data-accion="seccion-siguiente" data-valor="${h.esc(id)}" data-sonido="pulsar" aria-label="${h.esc(`${h.t("nivel_fin.siguiente")}: ${h.t("seccion." + id)}`)}">`
    + `<span>${h.esc(h.t("seccion." + id))}</span><svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true" focusable="false"><path d="M14 8.5 L39.5 24 L14 39.5 Z"/></svg><i class="cuenta" aria-hidden="true"></i></button>`;
  // el nombre del juego (aprobado por el usuario el 29 nov 2026): igual en todos los idiomas
  N.textos(Object.fromEntries(["es", "en", "pt", "zh", "ru", "hi"].map((id) => [id, { "juego.titulo": "BuBlock" }])));
})();
