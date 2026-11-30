// ui/nueva/vistazo.js · Headache Ball · la entrada de cada nivel (capa «vistazo»; contrato en ui/nueva/CONTRATO.md).
// Pedido del usuario (29 nov 2026): «hay que obligar literal al jugador a que le eche un vistazo completo al mapa antes de
// empezar». Antes del primer toque de cada nivel, en todas las secciones:
//   1 · el recorrido: la cámara sube suave desde abajo hasta lo más alto del mapa, se queda ~0,6 s arriba y vuelve abajo (de 2
//       a 4 s según la altura). Mientras dura, el ojito del HUD se ve encendido (ui.js, is-recorrido) y la flecha del sentido en
//       amarillo. La primera vez que se entra a un nivel es obligatorio: tocar no hace nada (ni lo salta, ni llega al juego, ni lo
//       acelera). En los reintentos del mismo nivel (capa.saltable) un toque lo salta. Sin movimiento: cortes con fundido abajo,
//       a mitad y arriba (~0,7 s cada uno) y de vuelta abajo, también obligatorio;
//   2 · en Muy fácil, Fácil y Normal (capa.plano), después, el plano de la pausa (N.plano de pausa.js) con la figura y, en
//       naranja, dónde debe quedar tu bloque. Se cierra tocando en cualquier parte, con el botón de jugar, Espacio, Enter o Esc.
// Sin palabras (#44): los textos van en aria-label. El nivel sigue en espera todo el rato (el motor no cuenta tiempo ni plazo
// antes del primer toque) y ningún toque ni tecla le llega: la raíz lleva data-ui y lo de fuera del escenario se para aquí.
(function () {
  "use strict";
  const N = window.UI_NUEVA;
  if (!N) return;

  N.textos({
    es: { "nv.vistazo.mapa": "Recorriendo el mapa del nivel", "nv.vistazo.plano": "El plano: la figura que hay que armar y, en naranja, dónde debe quedar tu bloque", "nv.vistazo.jugar": "Jugar", "nv.vistazo.repetir": "Repetir la animación" },
    en: { "nv.vistazo.mapa": "Touring the level map", "nv.vistazo.plano": "The blueprint: the shape to build and, in orange, where your block must go", "nv.vistazo.jugar": "Play", "nv.vistazo.repetir": "Replay the animation" },
    pt: { "nv.vistazo.mapa": "Percorrendo o mapa da fase", "nv.vistazo.plano": "A planta: a figura a montar e, em laranja, onde seu bloco deve ficar", "nv.vistazo.jugar": "Jogar", "nv.vistazo.repetir": "Repetir a animação" },
    zh: { "nv.vistazo.mapa": "正在浏览本关地图", "nv.vistazo.plano": "图纸：要拼出的图形，橙色是你的方块应放的位置", "nv.vistazo.jugar": "开始", "nv.vistazo.repetir": "重播动画" },
    ru: { "nv.vistazo.mapa": "Осмотр карты уровня", "nv.vistazo.plano": "Чертёж: фигура, которую нужно собрать, и оранжевым — где должен стоять ваш блок", "nv.vistazo.jugar": "Играть", "nv.vistazo.repetir": "Повторить анимацию" },
    hi: { "nv.vistazo.mapa": "लेवल का नक्शा दिखाया जा रहा है", "nv.vistazo.plano": "ब्लूप्रिंट: बनाने वाली आकृति, और नारंगी में वह जगह जहाँ आपका ब्लॉक जाना है", "nv.vistazo.jugar": "खेलें", "nv.vistazo.repetir": "ऐनिमेशन दोबारा चलाएँ" },
  });

  const JUGAR = '<path d="M14 8.5 L39.5 24 L14 39.5 Z"/>';
  const REPETIR = '<path d="M35.5 16.5 A13.5 13.5 0 1 0 37.5 28 L31.8 28 A7.8 7.8 0 1 1 30.2 19.5 L26.5 23 L40 24 L39 10.5 Z"/>';
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const suave = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
  // los tiempos (s): un respiro abajo antes de subir, la subida y la bajada según la altura del mapa, y la espera arriba
  const RESPIRO = 0.25, ARRIBA = 0.6, CORTE = 0.7, FUNDIDO = 0.3, POCO = 40; // POCO (u): con menos, el mapa ya se ve entero
  const subida = (dist) => clamp(0.9 + dist / 2400, 1.0, 1.9);
  const bajada = (dist) => clamp(0.5 + dist / 4800, 0.6, 1.0);
  const GUARDA_PLANO = 350; // ms: el toque que llega justo al salir el plano no lo cierra (doble toque, dedo impaciente)

  const ESTADO = new WeakMap();
  const abierta = (h) => !!(h.E.capa && h.E.capa.tipo === "vistazo");

  function html(h, capa) {
    const t = (k, d) => h.esc(h.t(k, d));
    const plano = capa && capa.plano && N.plano ? `
        <div class="nv-vz-plano" hidden>
          <div class="nv-pausa-velo" aria-hidden="true"></div>
          <div class="nv-pausa-contraluz" aria-hidden="true"></div>
          ${N.plano.html(h)}
          <button type="button" class="nv-vz-repetir" data-accion="nv-vistazo-repetir" data-sonido="ninguno" aria-label="${t("nv.vistazo.repetir")}"><svg class="nv-ico" viewBox="0 0 48 48" fill="currentColor" aria-hidden="true" focusable="false">${REPETIR}</svg></button>
          <button type="button" class="nv-vz-jugar" data-accion="nv-vistazo-jugar" data-sonido="cerrar" aria-label="${t("nv.vistazo.jugar")}" data-foco><svg class="nv-ico" viewBox="0 0 48 48" fill="currentColor" aria-hidden="true" focusable="false">${JUGAR}</svg></button>
        </div>` : "";
    return `
      <div class="nv-pantalla nv-vistazo" data-ui tabindex="-1" role="dialog" aria-modal="true" aria-label="${t("nv.vistazo.mapa")}">
        <div class="nv-vz-fundido" aria-hidden="true"></div>
        ${plano}
      </div>`;
  }

  // la cámara a una altura (dy del motor): J.mirar mueve desde donde esté y respeta los topes
  function ponerVista(h, dy) {
    const J = h.J;
    if (!J || !J.vista || typeof J.mirar !== "function") return;
    const d = dy - J.vista.dy;
    if (Math.abs(d) > 0.01) J.mirar(d);
  }

  function montar(el, h, capa) {
    const c = capa || {};
    const s = { el, h, c, fase: "espera", t: 0, ultimo: null, modo: null, min: 0, max: 0, dist: 0, paradas: null, memo: {}, desde: 0, fundido: el.querySelector(".nv-vz-fundido") };
    ESTADO.set(el, s);
    try { el.focus({ preventScroll: true }); } catch (e) { /* nada */ }
    h.E.recorrido = 0;

    // ningún toque llega al juego: lo de fuera del escenario (márgenes de la ventana) se para aquí, en la captura
    const alPuntero = (e) => {
      if (!el.isConnected) return;
      if (!el.contains(e.target)) { e.stopPropagation(); if (e.cancelable) e.preventDefault(); }
      // repetir la animación del plano (pedido del usuario, 29 nov 2026): no empieza el nivel
      if (e.target && e.target.closest && e.target.closest(".nv-vz-repetir")) { if (s.fase === "plano") repetir(s); return; }
      tocar(s, "puntero");
    };
    // ni una tecla le llega al juego (Espacio y Enter lo empezarían): Espacio, Enter y Esc cuentan como toque; flechas y P, nada
    const alTecla = (e) => {
      if (!el.isConnected || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;
      if (k === " " || k === "Enter" || k === "Escape") {
        e.preventDefault(); e.stopPropagation();
        if (!e.repeat && k !== "Escape" && s.fase === "plano" && document.activeElement && document.activeElement.classList.contains("nv-vz-repetir")) { repetir(s); return; }
        if (!e.repeat) tocar(s, "tecla");
      } else if (k === "ArrowUp" || k === "ArrowDown" || k === "p" || k === "P") { e.preventDefault(); e.stopPropagation(); }
    };
    addEventListener("pointerdown", alPuntero, true);
    addEventListener("keydown", alTecla, true);
    // repintado (idioma) con el plano ya fuera: sigue en el plano
    if (c.nvFase === "plano") mostrarPlano(s, true);
    return () => {
      removeEventListener("pointerdown", alPuntero, true);
      removeEventListener("keydown", alTecla, true);
      ESTADO.delete(el);
      if (!abierta(h)) h.E.recorrido = 0;
    };
  }

  // un toque (o Espacio, Enter, Esc, o el gesto atrás): en el recorrido obligatorio, nada; en el de un reintento, lo salta; con
  // el plano a la vista, empieza el nivel
  function tocar(s, por) {
    const h = s.h;
    if (!abierta(h) || h.ocupado()) return;
    if (s.fase === "plano") {
      if (performance.now() - s.desde < GUARDA_PLANO) return;
      h.sonar("cerrar");
      cerrar(s);
      return;
    }
    if (!s.c.saltable) return; // obligatorio: ni lo salta ni lo acelera
    if (por !== "atras") h.sonar("pulsar");
    terminarRecorrido(s);
  }

  // la animación del plano, otra vez desde tu bloque solo
  function repetir(s) {
    const J = s.h.J;
    try { if (J && typeof J.repetirRuta === "function") J.repetirRuta(); } catch (e) { /* nada */ }
    s.memo = {};
    s.h.sonar("pulsar");
  }

  function empezarRecorrido(s) {
    const h = s.h, J = h.J, v = J && J.vista;
    if (!v || typeof J.mirar !== "function") { terminarRecorrido(s); return; }
    s.min = v.min; s.max = v.max; s.dist = s.max - s.min;
    if (s.dist < POCO) { terminarRecorrido(s); return; } // el mapa ya se ve entero
    ponerVista(h, s.min);
    s.t = 0;
    s.fase = "recorrido";
    s.modo = h.sinMovimiento() ? "cortes" : "paneo";
    if (s.modo === "paneo") { s.Tu = subida(s.dist); s.Td = bajada(s.dist); }
    else {
      const alto = (J.H || 1280) * 0.6; // con poco mapa, sin parada a mitad (sería casi la misma imagen)
      s.paradas = s.dist > alto ? [s.min, (s.min + s.max) / 2, s.max, s.min] : [s.min, s.max, s.min];
    }
  }
  function terminarRecorrido(s) {
    const h = s.h;
    ponerVista(h, s.fase === "espera" ? (h.J && h.J.vista ? h.J.vista.min : 0) : s.min);
    if (s.fundido) s.fundido.style.opacity = "0";
    h.E.recorrido = 0;
    if (s.c.plano && N.plano && s.el.querySelector(".nv-vz-plano")) mostrarPlano(s);
    else cerrar(s);
  }

  function mostrarPlano(s, repintado = false) {
    const h = s.h, caja = s.el.querySelector(".nv-vz-plano");
    if (!caja) { cerrar(s); return; }
    s.fase = "plano";
    s.c.nvFase = "plano";
    s.desde = repintado ? 0 : performance.now();
    h.E.recorrido = 0;
    caja.hidden = false;
    s.el.classList.add("is-plano");
    if (h.sinMovimiento()) s.el.classList.add("is-quieta");
    s.el.setAttribute("aria-label", h.t("nv.vistazo.plano"));
    const b = s.el.querySelector(".nv-vz-jugar");
    if (b) { try { b.focus({ preventScroll: true }); } catch (e) { b.focus(); } }
    if (!repintado) h.decir(h.t("nv.vistazo.plano"));
  }

  function cerrar(s) {
    const h = s.h;
    s.fase = "fin";
    h.E.recorrido = 0;
    if (h.J && h.J.vista) ponerVista(h, h.J.vista.min); // el nivel empieza donde siempre: abajo, con el hueco a la vista
    if (abierta(h)) h.cerrarCapa(); // ui.js devuelve el foco al lienzo
  }

  function cuadro(el, h, ahora) {
    const s = ESTADO.get(el);
    if (!s) return;
    if (s.fase === "plano") {
      if (s.fallo) return;
      try { N.plano.pintar(el.querySelector(".nv-plano-figura"), h, ahora, s.memo); } catch (e) { s.fallo = true; console.error("ui/nueva/vistazo · plano", e); }
      return;
    }
    if (s.fase === "fin") return;
    const dt = s.ultimo == null ? 0 : Math.min(0.05, Math.max(0, (ahora - s.ultimo) / 1000));
    s.ultimo = ahora;
    if (s.fase === "espera") { // la cortina tiene que haber subido: el recorrido se ve entero
      if (h.ocupado()) { s.t = 0; return; }
      s.t += dt;
      if (s.t >= RESPIRO) empezarRecorrido(s);
      return;
    }
    s.t += dt;
    if (s.modo === "paneo") {
      const { Tu, Td } = s, t = s.t;
      let dy, dir;
      if (t < Tu) { dy = s.min + s.dist * suave(t / Tu); dir = 1; }
      else if (t < Tu + ARRIBA) { dy = s.max; dir = 1; }
      else if (t < Tu + ARRIBA + Td) { dy = s.max - s.dist * suave((t - Tu - ARRIBA) / Td); dir = -1; }
      else { terminarRecorrido(s); return; }
      ponerVista(h, dy);
      h.E.recorrido = dir;
      return;
    }
    // sin movimiento: cortes con fundido (cada parada ~0,7 s; entre una y otra, un fundido corto a tinta)
    const P = s.paradas, tramo = CORTE + FUNDIDO, i = Math.floor(s.t / tramo);
    if (i >= P.length - 1) { terminarRecorrido(s); return; }
    const u = s.t - i * tramo;
    let op = 0, parada = P[i];
    if (u > CORTE) {
      const f = (u - CORTE) / FUNDIDO; // 0 → 0,5: se funde a tinta; en la mitad, el corte; 0,5 → 1: vuelve
      op = f < 0.5 ? f * 2 : (1 - f) * 2;
      if (f >= 0.5) parada = P[i + 1];
    }
    ponerVista(h, parada);
    if (s.fundido) s.fundido.style.opacity = op.toFixed(3);
    h.E.recorrido = P[i + 1] >= P[i] ? 1 : -1;
  }

  // Esc y el gesto atrás (ui.js llama a atras): como un toque
  function atras(h) {
    const el = h.capaEl;
    const s = el && ESTADO.get(el);
    if (s) tocar(s, "atras");
  }

  N.capas.vistazo = { html, montar, cuadro, atras };
  // el botón de jugar del plano (con teclado: Enter o Espacio ya lo cierran en alTecla; esto queda para el clic sin puntero)
  N.acciones["nv-vistazo-repetir"] = () => {}; // lo hace el puntero (alPuntero) o la tecla (alTecla): aquí, nada
  N.acciones["nv-vistazo-jugar"] = (valor, el, h) => {
    const raiz = el && el.closest(".nv-vistazo"), s = raiz && ESTADO.get(raiz);
    if (s && s.fase === "plano") cerrar(s);
  };
})();
