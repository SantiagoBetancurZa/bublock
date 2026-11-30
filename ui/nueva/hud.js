// ui/nueva/hud.js · Headache Ball · el HUD de la partida (mesa ui-nueva/hud.html, las 8 capas aprobadas; contrato en
// ui/nueva/CONTRATO.md). Reemplaza la pantalla «juego» del kit.
// Capa 2 · A «Franja arriba»: nivel, tiempo y puntos en una banda bajo la raya del plazo y la pausa en su esquina (sin vidas
// desde el 29 nov 2026: el casco y su cuenta se fueron); antes del primer toque, mirar arriba y abajo (derecha, cerca del
// pulgar) y la mano de «mantén» (solo nivel 1). Durante el recorrido del mapa de la entrada de cada nivel (capa vistazo), mirar
// se ve encendido (is-recorrido, lo pone ui.js). Jugando, todo se desvanece y quedan la pausa y reiniciar al 30 %.
// Reiniciar (pedido del usuario, 29 nov 2026): a la izquierda de la pausa; al tocarlo pregunta antes (confirmar, ui.js).
// Capas 4–8: cápsulas de tinta con letra blanco cielo, lo quieto a media luz, cifras en Black Ops One en celdas fijas, sombra
// de sol, bisel e iconos planos de un color.
// Sin palabras (#44): los textos van en aria-label. ui.js llena los datos (refsHud/actualizarHud): aquí solo el dibujo.
(function () {
  "use strict";
  const N = window.UI_NUEVA;
  if (!N) return;

  // iconos planos de un color (capa 8 · B «Casco plano»): las formas de ui/iconos.svg sin contorno ni brillos, como en la mesa.
  // Van en línea (sin <use>) para no depender de ids en el documento.
  const FORMAS = {
    pausa: ["0 0 48 48", '<rect x="11" y="9" width="10" height="30" rx="3"/><rect x="27" y="9" width="10" height="30" rx="3"/>'],
    reiniciar: ["0 0 48 48", '<path d="M35.5 16.5 A13.5 13.5 0 1 0 37.5 28 L31.8 28 A7.8 7.8 0 1 1 30.2 19.5 L26.5 23 L40 24 L39 10.5 Z"/>'],
    arriba: ["0 0 48 48", '<path d="M24 3 L39 17 H30 V24 H18 V17 H9 Z"/><path fill-rule="evenodd" d="M6 35 Q24 23 42 35 Q24 47 6 35 Z M24 29.5 A5.5 5.5 0 1 0 24 40.5 A5.5 5.5 0 1 0 24 29.5 Z M24 32.8 A2.2 2.2 0 1 1 24 37.2 A2.2 2.2 0 1 1 24 32.8 Z"/>'],
    abajo: ["0 0 48 48", '<path fill-rule="evenodd" d="M6 13 Q24 1 42 13 Q24 25 6 13 Z M24 7.5 A5.5 5.5 0 1 0 24 18.5 A5.5 5.5 0 1 0 24 7.5 Z M24 10.8 A2.2 2.2 0 1 1 24 15.2 A2.2 2.2 0 1 1 24 10.8 Z"/><path d="M18 24 H30 V31 H39 L24 45 L9 31 H18 Z"/>'],
    mano: ["0 0 48 48", '<path d="M12 37 V21 A3.5 3.5 0 0 1 19 21 V28 H22 A3 3 0 0 1 25 31 V34 C25 36.5 23 38 19.5 38 H14.5 C12.8 38 12 37.5 12 37 Z"/><rect x="5" y="40" width="22" height="3.5" rx="1.75"/><path d="M35 6 L44 16 H38.5 V33 H31.5 V16 H26 Z"/>'],
  };
  const icono = (id, clase = "") => {
    const [vb, d] = FORMAS[id];
    return `<svg class="nv-ico nv-ico-${id}${clase ? " " + clase : ""}" viewBox="${vb}" fill="currentColor" aria-hidden="true" focusable="false">${d}</svg>`;
  };

  // el crono: solo la cifra (el plazo de cada bloque ya va en el lienzo, en su raya)
  function crono(sinLimite, h) {
    return `<span class="nv-num" data-txt></span>`;
  }

  // ui.js escribe las cifras con textContent: aquí se reparten en celdas fijas para que no bailen al cambiar (capa 6), y el
  // «/10» del nivel va chico y a media luz. Se rehace solo cuando ui.js deja un único nodo de texto (es decir, cuando cambió).
  const recienEscrito = (x) => x && x.childNodes.length === 1 && x.firstChild.nodeType === 3;
  function enCeldas(x, h) {
    if (!recienEscrito(x)) return;
    const s = x.textContent;
    x.innerHTML = `<span>${[...s].map((c) => (/\p{Nd}/u.test(c) ? `<span class="nv-cifra">${c}</span>` : h.esc(c))).join("")}</span>`;
  }
  function enNivel(x, h) {
    if (!recienEscrito(x)) return;
    const s = x.textContent, i = s.indexOf("/");
    x.innerHTML = i < 0 ? `<span>${h.esc(s)}</span>` : `<span>${h.esc(s.slice(0, i))}<span class="nv-de">${h.esc(s.slice(i))}</span></span>`;
  }

  N.pantallas.hud = {
    // la raíz no lleva data-ui y no coge toques (pointer-events: none): el lienzo es el botón del juego. Solo reiniciar, la
    // pausa y el grupo de mirar (que sí lleva data-ui) se pulsan.
    html(h) {
      const t = (k, d) => h.esc(h.t(k, d));
      return `
      <div class="nv-pantalla nv-hud">
        <div class="nv-hud-banda">
          <div class="nv-pieza nv-nivel nv-quieto" role="img" data-hud="marcador"><span class="nv-num" data-txt></span></div>
          <div class="nv-pieza nv-crono" role="timer" data-hud="crono">${crono(false, h)}</div>
          <div class="nv-pieza nv-puntos" role="img" data-hud="puntos"><span class="nv-num" data-txt></span></div>
        </div>
        <button type="button" class="nv-pieza nv-boton-reiniciar nv-quieto" data-accion="reiniciar-hud" data-sonido="abrir" aria-label="${t("pausa.reiniciar")}">${icono("reiniciar")}</button>
        <button type="button" class="nv-pieza nv-boton-pausa nv-quieto" data-accion="pausa" data-sonido="abrir" aria-label="${t("hud.pausa")}" aria-keyshortcuts="P Escape">${icono("pausa")}</button>
        <div class="nv-hud-sello" data-hud="sello"></div>
        <span class="nv-pieza nv-mano nv-quieto" role="img" data-hud="gesto" aria-label="${t("como.mantener")}" hidden>${icono("mano")}</span>
        <div class="nv-mirar" data-ui data-hud="mirar" role="group" aria-label="${h.esc(`${h.t("hud.mirar_arriba")} / ${h.t("hud.mirar_abajo")}`)}" hidden>
          <button type="button" class="nv-pieza nv-quieto" data-mirar="1" aria-label="${t("hud.mirar_arriba")}" aria-keyshortcuts="ArrowUp">${icono("arriba")}</button>
          <button type="button" class="nv-pieza nv-quieto" data-mirar="-1" aria-label="${t("hud.mirar_abajo")}" aria-keyshortcuts="ArrowDown">${icono("abajo")}</button>
        </div>
      </div>`;
    },
    crono,
    cuadro(el, h) {
      const q = (s) => el.querySelector(s);
      enCeldas(q('[data-hud="crono"] [data-txt]'), h);
      enCeldas(q('[data-hud="puntos"] [data-txt]'), h);
      enNivel(q('[data-hud="marcador"] [data-txt]'), h);
    },
  };
})();
