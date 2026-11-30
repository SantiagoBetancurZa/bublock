// ui/nueva/confirmar.js · Headache Ball · la confirmación de la interfaz nueva. Reemplaza la capa «confirmar» del kit (contrato en
// ui/nueva/CONTRATO.md). Los datos son los de confirmar() de ui.js: { titulo, texto, si, icono, alSi, volver, foco, peligro }; los
// botones son los de siempre (confirmar-si, confirmar-no) y el foco empieza en «no», como en el kit.
// · En partida (h.E.pantalla === "juego": solución y salir desde la pausa) no hay palabras (#44): el velo y el plano de la pausa
//   en su sitio, con el icono de lo que se pide en grande y una «?» amarilla, y al lado lo que cuesta: la solución, sus puntos
//   (−500 × multiplicador) y la ronda sin 3 estrellas; salir, la torre de la ronda con lo construido tachado. Abajo, en la fila
//   nítida de la pila, «volver» (la flecha) y «sí» (el mismo icono, con su visto bueno). La banda del HUD queda encima del velo,
//   como en la pausa.
// · Fuera de la partida (restablecer, en Opciones): la tarjeta clara de Opciones con su icono y su título corto (con la cinta de
//   obra en rojo ladrillo si es peligrosa), lo que se borra en cifras (★ y niveles → 0) y los dos botones con su palabra.
// El texto largo queda para el lector de pantalla (aria-describedby).
(function () {
  "use strict";
  const N = window.UI_NUEVA;
  if (!N) return;

  // ---------- iconos planos de un color (los de ui/iconos.svg aplanados, como en la pausa) ----------
  const ESTRELLA = "M24 6 L29.4 17.2 L41.8 18.9 L32.8 27.6 L35 39.9 L24 34 L13 39.9 L15.2 27.6 L6.2 18.9 L18.6 17.2 Z";
  const ICONOS = {
    reiniciar: '<path d="M35.5 16.5 A13.5 13.5 0 1 0 37.5 28 L31.8 28 A7.8 7.8 0 1 1 30.2 19.5 L26.5 23 L40 24 L39 10.5 Z"/>',
    pista: '<path d="M24 11 C16.8 11 12 16.2 12 22.5 C12 26.8 14.8 30 17.5 32.5 L18 34.5 H30 L30.5 32.5 C33.2 30 36 26.8 36 22.5 C36 16.2 31.2 11 24 11 Z"/><rect x="18" y="37" width="12" height="4" rx="1.5"/><path d="M21 43 H27 L25.5 45 H22.5 Z"/><path d="M24 4.5 V7.5 M9 10.5 L11.5 13 M39 10.5 L36.5 13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    solucion: '<path fill-rule="evenodd" d="M21.5 22.5 A9.5 9.5 0 1 0 25.5 26.5 L34 18 L37.5 21.5 L41 18 L37.5 14.5 L41 11 L37 7 Z M14 34 A3 3 0 1 1 18.2 29.8 A3 3 0 1 1 14 34 Z"/>',
    inicio: '<path fill-rule="evenodd" d="M24 7 L42 22 H37 V40 H11 V22 H6 Z M20 40 V31 A4 4 0 0 1 28 31 V40 Z"/>',
    atras: '<path d="M18 11 L7 20 L18 29 V23 H26 C30.5 23 33 25 33 28.5 C33 32 30.5 34 26 34 H17 V40 H26 C34.5 40 40 35.5 40 28.5 C40 21.5 34.5 17 26 17 H18 Z"/>',
    check: '<path d="M7 24.5 L12.5 19 L19.5 26 L35.5 10 L41 15.5 L19.5 37 Z"/>',
    cerrar: '<path d="M14 9 L24 19 L34 9 L39 14 L29 24 L39 34 L34 39 L24 29 L14 39 L9 34 L19 24 L9 14 Z"/>',
    puntos: '<path fill-rule="evenodd" d="M15 9 H33 L42 24 L33 39 H15 L6 24 Z M24 18 A6 6 0 1 0 24 30 A6 6 0 1 0 24 18 Z"/>',
    estrella: `<path d="${ESTRELLA}" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>`,
    bloque: '<path fill-rule="evenodd" d="M9 10 H39 A2 2 0 0 1 41 12 V36 A2 2 0 0 1 39 38 H9 A2 2 0 0 1 7 36 V12 A2 2 0 0 1 9 10 Z M17 17.7 A1.8 1.8 0 1 0 17 21.3 A1.8 1.8 0 1 0 17 17.7 Z M31 17.7 A1.8 1.8 0 1 0 31 21.3 A1.8 1.8 0 1 0 31 17.7 Z M7 30 H41 V33 H7 Z"/>',
    flecha: '<path d="M6 21 H30 V12 L44 24 L30 36 V27 H6 Z"/>',
    ajustes: '<path fill-rule="evenodd" d="M21 6 H27 L28 10.6 A13.5 13.5 0 0 1 31.8 12.2 L35.6 9.5 L39.8 13.7 L37.1 17.5 A13.5 13.5 0 0 1 38.7 21.3 L42 22.3 V27.7 L38.7 28.7 A13.5 13.5 0 0 1 37.1 32.5 L39.8 36.3 L35.6 40.5 L31.8 37.8 A13.5 13.5 0 0 1 28 39.4 L27 42 H21 L20 39.4 A13.5 13.5 0 0 1 16.2 37.8 L12.4 40.5 L8.2 36.3 L10.9 32.5 A13.5 13.5 0 0 1 9.3 28.7 L6 27.7 V22.3 L9.3 21.3 A13.5 13.5 0 0 1 10.9 17.5 L8.2 13.7 L12.4 9.5 L16.2 12.2 A13.5 13.5 0 0 1 20 10.6 Z M24 18.5 A5.5 5.5 0 1 0 24 29.5 A5.5 5.5 0 1 0 24 18.5 Z"/>',
  };
  const id = (x) => (ICONOS[x] ? x : "check");
  const icono = (x, clase = "") => `<svg class="nv-ico${clase ? " " + clase : ""}" viewBox="0 0 48 48" fill="currentColor" aria-hidden="true" focusable="false">${ICONOS[id(x)]}</svg>`;
  const iconoEn = (x, px, py, lado, clase = "") => `<svg class="${clase}" x="${px}" y="${py}" width="${lado}" height="${lado}" viewBox="0 0 48 48" fill="currentColor" overflow="visible">${ICONOS[id(x)]}</svg>`;
  const SIN_ESTRELLAS = `<svg class="nv-cf-sin3" viewBox="0 0 92 32" aria-hidden="true" focusable="false">${[0, 1, 2].map((i) => `<path d="${ESTRELLA}" transform="translate(${2 + i * 30} 1) scale(.62)" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linejoin="round"/>`).join("")}<path d="M4 30 L88 2" stroke="#191C41" stroke-width="9" stroke-linecap="round"/><path d="M4 30 L88 2" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>`;

  // ---------- el plano de la pausa (640 × 640, rejilla de 30, marco y marcas de registro) ----------
  const R30 = Array.from({ length: 19 }, (_, i) => 50 + i * 30);
  const L60 = [80, 140, 200, 260, 320, 380, 440, 500, 560];
  const REJILLA = R30.map((v) => `M${v} 20 V620 M20 ${v} H620`).join(" ");
  const MARCAS = L60.map((v) => `M${v} 18 V30 M${v} 622 V610 M18 ${v} H30 M622 ${v} H610`).join(" ");
  const ESQUINAS = "M18 66 V18 H66 M574 18 H622 V66 M622 574 V622 H574 M66 622 H18 V574";
  const SUELO = 590;
  const TERRENO = Array.from({ length: 34 }, (_, i) => `M${26 + i * 18} 620 L${50 + i * 18} 592`).join(" ");

  // la «?» amarilla con filo de tinta, colgada del icono grande
  const pregunta = (cx, cy) => `<g class="nv-cf-pregunta"><circle cx="${cx}" cy="${cy}" r="38"/><text x="${cx}" y="${cy + 2}">?</text></g>`;

  // salir: la torre de la ronda (un piso por nivel) con lo construido hasta el nivel en curso tachado
  function torreSalir(h) {
    const E = h.E, p = h.P(), r = p && p.ronda;
    const n = Math.max(1, h.infoSeccion((r && r.seccion) || E.seccion).n || 10);
    const k = Math.min(n - 1, Math.max(0, Number(r ? r.k : E.k) || 0));
    const P = n <= 16 ? 30 : Math.floor(480 / n), X = 380, W = 180, fs = Math.round(P * 0.62);
    let pisos = "";
    for (let i = n - 1; i >= 0; i--) { // de arriba abajo: los sólidos al final, encima de los trazos
      const e = i < k ? "hecho" : i === k ? "actual" : "falta", y = SUELO - P * (i + 1);
      pisos += `<g class="nv-cf-piso is-${e}"><rect x="${X}" y="${y}" width="${W}" height="${P}"/><text x="${X + W / 2}" y="${y + P / 2}" font-size="${fs}">${h.esc(h.num(i + 1))}</text></g>`;
    }
    const arriba = SUELO - P * (k + 1) - 10, abajo = SUELO + 8;
    const tache = `M${X - 12} ${arriba} L${X + W + 12} ${abajo} M${X + W + 12} ${arriba} L${X - 12} ${abajo}`;
    return { svg: `<g class="nv-cf-torre">${pisos}</g><path class="nv-cf-tache-fondo" d="${tache}"/><path class="nv-cf-tache" d="${tache}"/>`, n, k };
  }

  // ---------- en partida: solo iconos y dibujo ----------
  function htmlPartida(h, c) {
    const t = h.t, ico = id(c.icono);
    let dibujo = "", lado = "", grande = "", gx = 200, gy = 200;
    if (ico === "solucion" || ico === "inicio") {
      gx = 80; gy = 230;
      grande = iconoEn(ico, 80, 230, 240, "nv-cf-grande") + pregunta(320, 230);
      if (ico === "solucion") {
        const n = h.costesAyuda().solucion;
        lado = `<div class="nv-cf-lado" aria-hidden="true">
            <span class="nv-cf-chip">${icono("puntos")}<b>−${h.esc(h.num(n))}</b></span>
            <span class="nv-cf-chip nv-cf-chip-estrellas">${SIN_ESTRELLAS}</span>
          </div>`;
      } else {
        dibujo = torreSalir(h).svg;
      }
    } else {
      grande = iconoEn(ico, 200, 200, 240, "nv-cf-grande") + pregunta(440, 200);
    }
    return `
      <div class="nv-cf-velo" aria-hidden="true"></div>
      <div class="nv-cf-contraluz" aria-hidden="true"></div>
      <div class="nv-cf-plano" aria-hidden="true">
        <svg class="nv-cf-dibujo" viewBox="0 0 640 640" focusable="false">
          <defs><clipPath id="nv-cf-terreno"><rect x="20" y="${SUELO}" width="600" height="${620 - SUELO}"/></clipPath></defs>
          <rect class="nv-bp-fondo" x="0" y="0" width="640" height="640"/>
          <path class="nv-bp-rejilla" d="${REJILLA}"/>
          ${dibujo ? `<path class="nv-cf-terreno" d="${TERRENO}" clip-path="url(#nv-cf-terreno)"/><path class="nv-cf-suelo" d="M20 ${SUELO} H620"/>` : ""}
          <rect class="nv-bp-marco" x="18" y="18" width="604" height="604"/>
          <path class="nv-bp-esquinas" d="${ESQUINAS}"/>
          <path class="nv-bp-marcas" d="${MARCAS}"/>
          ${dibujo}
          ${grande}
        </svg>
        ${lado}
        <div class="nv-bp-atm nv-bp-luz"></div><div class="nv-bp-atm nv-bp-vineta"></div><div class="nv-bp-atm nv-bp-grano"></div>
        <!-- el icono grande también es el «sí» (pedido del usuario, 29 nov 2026: se tocaba y no hacía nada): un botón encima, con su
             resalte al pasar y al pulsar. Va fuera del orden del teclado: el «sí» de la fila de abajo es el de siempre. -->
        <button type="button" class="nv-cf-toca" tabindex="-1" data-accion="confirmar-si" style="left:${gx - 24}px;top:${gy - 24}px;width:288px;height:288px"></button>
      </div>
      <div class="nv-cf-fila" role="group">
        <button type="button" class="nv-boton" data-accion="confirmar-no" data-sonido="atras" data-foco aria-label="${h.esc(t("comun.cancelar"))}">${icono("atras")}</button>
        <button type="button" class="nv-boton is-si" data-accion="confirmar-si" aria-label="${h.esc(c.si || c.titulo || "")}"><span class="nv-cf-si">${icono(ico)}<span class="nv-cf-visto">${icono("check")}</span></span></button>
      </div>`;
  }

  // ---------- fuera de la partida: título corto, icono y cifras ----------
  // restablecer: lo que vuelve a cero (estrellas por nivel y niveles superados, como el resumen de Opciones)
  function progreso(h) {
    const p = h.P();
    let estrellas = 0, hechos = 0;
    for (const s of h.ORDEN) {
      const n = h.infoSeccion(s).n;
      if (!(n > 0)) continue;
      hechos += h.nivelesHechos(s, n);
      if (p && typeof p.estrellasNivel === "function") for (let k = 0; k < n; k++) { try { estrellas += p.estrellasNivel(s, k) || 0; } catch (e) { /* nada */ } }
    }
    return { estrellas, hechos };
  }
  function htmlFuera(h, c) {
    const t = h.t, esc = h.esc, ico = id(c.icono);
    let efecto = "";
    if (c.peligro) {
      const d = progreso(h);
      const fila = (i, v) => `<span class="nv-cf-cero">${icono(i)}<b>${esc(h.num(v))}</b>${icono("flecha", "nv-cf-flecha")}<b class="is-cero">${esc(h.num(0))}</b></span>`;
      efecto = `<div class="nv-cf-efecto" aria-hidden="true">${fila("estrella", d.estrellas)}${fila("bloque", d.hechos)}</div>`;
    }
    return `
      <div class="nv-cf-velo" aria-hidden="true"></div>
      <div class="nv-cf-tarjeta">
        <span class="nv-cf-icono">${icono(ico)}</span>
        <h2 class="nv-cf-titulo" id="nv-cf-titulo">${esc(c.titulo || "")}</h2>
        ${efecto}
      </div>
      <div class="nv-cf-fila" role="group">
        <button type="button" class="nv-boton is-no" data-accion="confirmar-no" data-sonido="atras" data-foco><span class="nv-cf-et">${icono("atras")}<span class="nv-cf-txt">${esc(t("comun.cancelar"))}</span></span></button>
        <button type="button" class="nv-boton is-si" data-accion="confirmar-si"><span class="nv-cf-et">${icono(ico)}<span class="nv-cf-txt">${esc(c.si || "")}</span></span></button>
      </div>`;
  }

  // las palabras de los botones y el título caben en su sitio en los seis idiomas (encogen un poco si hace falta)
  function encajar(el) {
    try {
      el.querySelectorAll(".nv-cf-txt").forEach((s) => {
        s.style.fontSize = "";
        const b = s.closest(".nv-boton"), ic = b.querySelector(".nv-ico");
        const libre = b.clientWidth - 40 - (ic ? ic.getBoundingClientRect().width / Math.max(0.01, escala(el)) + 12 : 0);
        if (s.scrollWidth > libre && libre > 0) s.style.fontSize = `${Math.max(14, Math.floor(parseFloat(getComputedStyle(s).fontSize) * libre / s.scrollWidth))}px`;
      });
      const tit = el.querySelector(".nv-cf-titulo");
      if (tit) {
        tit.style.fontSize = "";
        let fs = parseFloat(getComputedStyle(tit).fontSize), alto = parseFloat(getComputedStyle(tit).lineHeight) || fs * 1.1;
        for (let i = 0; i < 12 && (tit.scrollHeight > alto * 2 + 2 || tit.scrollWidth > tit.clientWidth + 1) && fs > 24; i++) {
          fs -= 2; tit.style.fontSize = `${fs}px`; alto = parseFloat(getComputedStyle(tit).lineHeight) || fs * 1.1;
        }
      }
    } catch (e) { /* sin medir: quedan a su tamaño */ }
  }
  const escala = (el) => { const r = el.getBoundingClientRect(); return r.width ? r.width / 720 : 1; };

  N.capas.confirmar = {
    html(h, c) {
      const capa = c || {}, partida = h.E.pantalla === "juego";
      const clase = `nv-pantalla nv-confirmar ${partida ? "is-partida" : "is-fuera"}${capa.peligro ? " is-peligro" : ""}`;
      // en partida el título no se ve: nombra el diálogo para el lector de pantalla
      const titulo = partida ? ` aria-label="${h.esc(capa.titulo || "")}"` : ' aria-labelledby="nv-cf-titulo"';
      return `
      <div class="${clase}" data-ui role="alertdialog" aria-modal="true"${titulo} aria-describedby="nv-cf-texto">
        <p class="nv-oculto" id="nv-cf-texto">${h.esc(capa.texto || "")}</p>
        ${partida ? htmlPartida(h, capa) : htmlFuera(h, capa)}
      </div>`;
    },

    montar(el, h, c) {
      const capa = c || {};
      if (!capa.nvVisto && !h.sinMovimiento()) el.classList.add("is-entrando");
      capa.nvVisto = true;
      let vivo = true;
      if (el.classList.contains("is-fuera")) {
        encajar(el);
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (vivo) encajar(el); });
      }
      return () => { vivo = false; };
    },
  };
})();
