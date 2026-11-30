// ui/nueva/pausa.js · Headache Ball · la pausa (mesa ui-nueva/pausa.html, las 8 capas aprobadas; contrato en
// ui/nueva/CONTRATO.md). Reemplaza la capa «pausa» del kit.
// Capa 2 · B «La pila de los menús» con el plano protagonista y solo iconos: sin título, sin aviso, sin cerrar y sin números
// (Continuar cierra, y el gesto atrás también; las ayudas no anuncian su coste: se ve restar en los puntos del HUD, que queda
// encima del velo). Abajo y nítida, reiniciar y continuar (29 nov 2026); encima, las ayudas (pista con sus puntos de cuántas has
// visto, solución); arriba del todo, «?» («Cómo se juega», encima de la pausa), ajustes y salir. La pila gira: tocar una fila
// difuminada la baja, y también la rueda, deslizar en vertical o las flechas ↑ ↓. Tocar fuera del plano y de la pila cierra la
// pausa y la partida sigue (como Continuar), igual que el botón de pausa del HUD, que es un interruptor. Capas 4–8: velo de tinta difuminado; el plano como blueprint (azul #0064D6, rejilla #417BEE cada 60,
// bloques #FF9B29 con contorno blanco, marcas de registro, luz, viñeta y grano); botones de tinta con iconos blanco cielo,
// bisel, sombra de sol y la franja de peligro al pie de la fila nítida; contraluz detrás del plano y de la fila nítida.
// La figura es la del nivel en curso (JUEGO.figura) y, con pista o solución, cuenta el plan como el menú del lienzo
// (pintor.js, figuraMenu): lo tuyo en naranja, lo que falta punteado, el que toca coger titila y el último paso lleva su flechita.
// Sin ayudas, el plano marca en naranja solo dónde debe quedar tu bloque (el inicio de la solución) y el resto va a trazos; sin
// solución guardada, la figura entera en naranja. El mismo plano sale antes de empezar (ui/nueva/vistazo.js usa N.plano).
(function () {
  "use strict";
  const N = window.UI_NUEVA;
  if (!N) return;

  // ---------- iconos planos de un color (capa 6 · A «Un solo cuerpo»): los de la mesa, sacados de ui/iconos.svg ----------
  const FORMAS_ICO = {
    reiniciar: '<path d="M35.5 16.5 A13.5 13.5 0 1 0 37.5 28 L31.8 28 A7.8 7.8 0 1 1 30.2 19.5 L26.5 23 L40 24 L39 10.5 Z"/>',
    pista: '<path d="M24 11 C16.8 11 12 16.2 12 22.5 C12 26.8 14.8 30 17.5 32.5 L18 34.5 H30 L30.5 32.5 C33.2 30 36 26.8 36 22.5 C36 16.2 31.2 11 24 11 Z"/><rect x="18" y="37" width="12" height="4" rx="1.5"/><path d="M21 43 H27 L25.5 45 H22.5 Z"/><path d="M24 4.5 V7.5 M9 10.5 L11.5 13 M39 10.5 L36.5 13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    solucion: '<path fill-rule="evenodd" d="M21.5 22.5 A9.5 9.5 0 1 0 25.5 26.5 L34 18 L37.5 21.5 L41 18 L37.5 14.5 L41 11 L37 7 Z M14 34 A3 3 0 1 1 18.2 29.8 A3 3 0 1 1 14 34 Z"/>',
    continuar: '<rect x="8" y="10" width="7" height="28" rx="2"/><path d="M20 10 L40 24 L20 38 Z"/>',
    ajustes: '<path fill-rule="evenodd" d="M21 6 H27 L28 10.6 A13.5 13.5 0 0 1 31.8 12.2 L35.6 9.5 L39.8 13.7 L37.1 17.5 A13.5 13.5 0 0 1 38.7 21.3 L42 22.3 V27.7 L38.7 28.7 A13.5 13.5 0 0 1 37.1 32.5 L39.8 36.3 L35.6 40.5 L31.8 37.8 A13.5 13.5 0 0 1 28 39.4 L27 42 H21 L20 39.4 A13.5 13.5 0 0 1 16.2 37.8 L12.4 40.5 L8.2 36.3 L10.9 32.5 A13.5 13.5 0 0 1 9.3 28.7 L6 27.7 V22.3 L9.3 21.3 A13.5 13.5 0 0 1 10.9 17.5 L8.2 13.7 L12.4 9.5 L16.2 12.2 A13.5 13.5 0 0 1 20 10.6 Z M24 18.5 A5.5 5.5 0 1 0 24 29.5 A5.5 5.5 0 1 0 24 18.5 Z"/>',
    inicio: '<path fill-rule="evenodd" d="M24 7 L42 22 H37 V40 H11 V22 H6 Z M20 40 V31 A4 4 0 0 1 28 31 V40 Z"/>',
    // la ayuda de ruta (el amarillo, las flechas, los números y la ruta del plano): una señal de obra con su flecha
    ruta: '<path fill-rule="evenodd" d="M24 3.5 L44.5 24 L24 44.5 L3.5 24 Z M14 21 H26 V15 L36 24 L26 33 V27 H14 Z"/>',
    // «?»: «Cómo se juega» (el tutorial, encima de la pausa)
    como: '<path d="M16.5 17 C16.5 11.8 20 8.5 24.5 8.5 C29 8.5 32.5 11.6 32.5 15.8 C32.5 19.4 30.3 21.3 28 22.9 C26 24.3 25.2 25.5 25.2 28 V29.5" fill="none" stroke="currentColor" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="25.2" cy="38" r="3.6"/>',
  };
  const icono = (id) => `<svg class="nv-ico" viewBox="0 0 48 48" fill="currentColor" aria-hidden="true" focusable="false">${FORMAS_ICO[id]}</svg>`;

  // ---------- la pila: la fila nítida abajo y las otras dos difuminadas encima, en orden (lugares en pausa.css) ----------
  // delante, seguir (reiniciar y continuar); detrás, las ayudas; arriba del todo, la salida («?», ajustes y salir)
  const ORDEN = ["seguir", "ayudas", "salida"];
  const FOCO_FILA = { seguir: "continuar", ayudas: "pista", salida: "ajustes-pausa" }; // dónde cae el foco en cada fila
  const lugarDe = (nitida, grupo) => (ORDEN.indexOf(grupo) - ORDEN.indexOf(nitida) + 3) % 3;
  // en las filas difuminadas el botón no suena al bajar el dedo (tocarlas solo gira la pila): se guarda su sonido de verdad
  function colocar(el, nitida) {
    el.querySelectorAll(".nv-fila").forEach((f) => {
      const lugar = lugarDe(nitida, f.dataset.grupo);
      f.dataset.lugar = String(lugar);
      f.classList.toggle("is-nitida", lugar === 0);
      f.querySelectorAll("button").forEach((b) => { b.dataset.sonido = lugar === 0 ? b.dataset.nvSonido || "pulsar" : "ninguno"; });
    });
  }

  // ---------- el plano (640 × 640): superficie, rejilla de 10 × 10 celdas de 60 dentro del marco, marco y registro ----------
  const LINEAS = [80, 140, 200, 260, 320, 380, 440, 500, 560];
  const REJILLA = LINEAS.map((v) => `M${v} 20 V620 M20 ${v} H620`).join(" ");
  const MARCAS = LINEAS.map((v) => `M${v} 18 V30 M${v} 622 V610 M18 ${v} H30 M622 ${v} H610`).join(" ");
  const ESQUINAS = "M18 66 V18 H66 M574 18 H622 V66 M622 574 V622 H574 M66 622 H18 V574";
  function nombresFigura(h) {
    let fig = [];
    try { fig = typeof h.J.figura === "function" ? h.J.figura() : []; } catch (e) { fig = []; }
    const i = h.I();
    return fig.map((c) => { try { return i && i.forma ? i.forma(c.tipo) : c.tipo || "caja"; } catch (e) { return c.tipo || "caja"; } }).join(", ");
  }
  function htmlPlano(h) {
    return `
      <div class="nv-plano" role="img" aria-label="${h.esc(nombresFigura(h))}">
        <svg class="nv-plano-fondo" viewBox="0 0 640 640" aria-hidden="true" focusable="false">
          <rect class="nv-bp-fondo" x="0" y="0" width="640" height="640"/>
          <path class="nv-bp-rejilla" d="${REJILLA}"/>
          <rect class="nv-bp-marco" x="18" y="18" width="604" height="604"/>
          <path class="nv-bp-esquinas" d="${ESQUINAS}"/>
          <path class="nv-bp-marcas" d="${MARCAS}"/>
        </svg>
        <canvas class="nv-plano-figura" aria-hidden="true"></canvas>
        <div class="nv-bp-atm nv-bp-luz"></div><div class="nv-bp-atm nv-bp-vineta"></div><div class="nv-bp-atm nv-bp-grano"></div>
      </div>`;
  }

  // la figura en blueprint: cada bloque mide 2 × 2 celdas (120) y cae justo sobre las líneas; la figura (3 columnas, 1 a 5
  // filas) queda centrada en el marco sin partir celdas. Con más de 5 filas, 1 × 1 celda por bloque.
  const C = { bloque: "#FF9B29", trazo: "#FFFFFF", falta: "rgba(255,255,255,.10)", faltaTrazo: "rgba(255,255,255,.7)", marca: "#FFD753", tinta: "#191C41" };
  const LADOS = { abajo: [0, -1], arriba: [0, 1], izq: [1, 0], der: [-1, 0] }; // los de pintor.js (de qué lado se coge)
  const suave = (k) => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);
  function flechita(g, x, y, dx, dy, s) { // la punta en (x, y), apuntando hacia (dx, dy): amarilla con filo de tinta
    const px = -dy * s * 0.72, py = dx * s * 0.72, bx = x - dx * s, by = y - dy * s;
    g.save(); g.lineJoin = "round"; g.setLineDash([]);
    g.beginPath(); g.moveTo(x, y); g.lineTo(bx + px, by + py); g.lineTo(bx - px, by - py); g.closePath();
    g.lineWidth = Math.max(4, s * 0.2); g.strokeStyle = C.tinta; g.stroke();
    g.fillStyle = C.marca; g.fill();
    g.restore();
  }
  function flechaLado(g, FO, desde, tipo, x, y, w, alto, s, dentro = 0.3) {
    const d = LADOS[desde];
    if (!d) return;
    const [fx, fy] = FO.de(tipo).centro;
    const ex = d[0] === 0 ? x + w * fx : d[0] > 0 ? x : x + w;
    const ey = d[1] === 0 ? y + alto * fy : d[1] > 0 ? y : y + alto;
    flechita(g, ex + d[0] * s * dentro, ey + d[1] * s * dentro, d[0], d[1], s);
  }
  // devuelve si hace falta seguir repintando (el plan se anima); sin plan, la figura queda quieta y no se repinta
  function pintarFigura(cv, h, ahora, memo) {
    const J = h.J, FO = window.FORMAS;
    if (!cv || !J || typeof J.figura !== "function" || !FO) return;
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(r.width * dpr)), alto = Math.max(1, Math.round(r.height * dpr));
    // la ruta que se pinta (J.ruta: la de la solución con lo que ya se ve o, sin solución guardada, la regalada)
    const a0 = (typeof J.ayuda === "function" && J.ayuda()) || {};
    const a = (typeof J.ruta === "function" && J.ruta()) || a0, sol = a.sol, plan = !!sol && a.vistos > 0;
    // sin ayudas: tu bloque en naranja donde debe quedar (el inicio de la solución) y el resto a trazos
    const tuyo = !!sol && Array.isArray(sol.inicio);
    const fig = J.figura() || [];
    const UNI = J.UNI || 160;
    const llave = (col, fila, tipo) => `${col},${fila},${tipo || "caja"}`;
    // en partida, con el primer bloque ya cogido (pedido del usuario, 29 nov 2026): ya no la ruta, sino lo que llevas (naranja)
    // y lo que te falta (a trazos). Si lo armado no cabe en la figura, lo que diga la ruta de los bloques ya cogidos.
    let llevo = null;
    try {
      const enJuego = J.partida && J.partida.estado !== "espera" && Array.isArray(J.pieza) && J.pieza.length > 1;
      if (enJuego) {
        const tg = typeof J.tengo === "function" ? J.tengo() : null;
        if (tg) llevo = new Set(tg.tengo.map((c) => llave(c.col, c.fila, c.tipo)));
        else if (tuyo) {
          llevo = new Set([llave(...sol.inicio)]);
          sol.pasos.forEach((ps) => { const m = J.masas[ps.m]; if (m && m.fusionada) llevo.add(llave(...ps.celda)); });
        }
      }
    } catch (e) { llevo = null; }
    const clave = `${w}x${alto}|${JSON.stringify(fig)}|${llevo ? "L" + [...llevo].join(";") : plan ? a.vistos + ":" + a.todo + ":" + a.desde + ":" + a.numeros : "-"}`;
    if ((llevo || !plan) && memo.clave === clave) return; // quieta: ya está pintada
    memo.clave = clave;
    if (cv.width !== w || cv.height !== alto) { cv.width = w; cv.height = alto; }
    const g = cv.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, w, alto);
    g.setTransform(w / 640, 0, 0, alto / 640, 0, 0);
    const filas = Math.max(1, ...fig.map((c) => Math.round(c.dy / UNI) + 1));
    const lado = filas <= 5 ? 120 : 60, celdas = lado / 60;
    const x0 = 20 + Math.floor((10 - 3 * celdas) / 2) * 60, y0 = 20 + Math.floor((10 - filas * celdas) / 2) * 60;
    g.lineJoin = "round";
    const trazarCelda = (c, x, y, puesto) => {
      g.beginPath(); FO.trazar(g, c.tipo, x, y, lado, lado);
      if (puesto) {
        g.fillStyle = C.bloque; g.fill();
        g.setLineDash([]); g.strokeStyle = C.trazo; g.lineWidth = 4; g.stroke();
      } else { // lo que falta: a trazos, como lo que aún no se construye
        g.fillStyle = C.falta; g.fill();
        g.setLineDash([10, 8]); g.strokeStyle = C.faltaTrazo; g.lineWidth = 3; g.stroke();
      }
    };
    if (llevo) { // lo que llevas y lo que falta: quieto, sin flechas ni pistas
      for (const c of fig) {
        const x = x0 + c.col * lado, y = y0 + Math.round(c.dy / UNI) * lado;
        g.save(); trazarCelda(c, x, y, llevo.has(llave(c.col, Math.round(c.dy / UNI), c.tipo))); g.restore();
      }
      return;
    }
    // el plan (como figuraMenu de pintor.js): tu bloque solo, luego cada paso enseñado cada 0,7 s y una pausa al final
    const lim = plan ? (a.todo ? sol.pasos.length : a.vistos) : 0;
    let hasta = lim, nuevo = -1, tn = 1;
    if (plan) {
      const PASO = 0.7, t = Math.max(0, (ahora - (a.desde || 0)) / 1000), ciclo = (lim + 3) * PASO, k = Math.floor((t % ciclo) / PASO);
      hasta = Math.min(lim, k); nuevo = hasta - 1; tn = k <= lim ? (t % ciclo) - k * PASO : 1;
    }
    let actual = null;
    try { actual = plan && typeof J.pistaActual === "function" ? J.pistaActual() : null; } catch (e) { actual = null; }
    const quien = new Map(); // celda del hueco → número de paso (−1: tu bloque al empezar)
    if (tuyo) quien.set(llave(...sol.inicio), -1);
    if (plan) sol.pasos.forEach((p, k) => { if (k < lim) quien.set(llave(...p.celda), k); });
    const quieto = h.sinMovimiento(), acc = (J.ajustes && J.ajustes.acc) || {};
    const late = quieto ? 1 : 0.5 + 0.5 * Math.sin(ahora / 1000 * Math.PI * 2 * 1.6);
    const flechas = [], numeros = [];
    for (const c of fig) {
      const x = x0 + c.col * lado, y = y0 + Math.round(c.dy / UNI) * lado;
      const k = tuyo ? quien.get(llave(c.col, Math.round(c.dy / UNI), c.tipo)) : -1;
      const puesto = k === -1 || (k !== undefined && k < hasta);
      g.save();
      if (plan && k === nuevo && tn < 0.35 && !quieto) { // el que acaba de entrar, con un saltito
        const e = 1 + 0.22 * (1 - suave(tn / 0.35));
        g.translate(x + lado / 2, y + lado / 2); g.scale(e, e); g.translate(-x - lado / 2, -y - lado / 2);
      }
      trazarCelda(c, x, y, puesto);
      if (actual && k === actual.k) { // el que toca coger: titila en amarillo (daltónico: además, punteado en tinta)
        g.setLineDash([]); g.strokeStyle = C.marca;
        for (const [ancho, alfa] of [[16, 0.3], [7, 1]]) { g.globalAlpha = alfa * (0.25 + 0.75 * late); g.lineWidth = ancho; g.stroke(); }
        if (acc.daltonico) { g.globalAlpha = 1; g.setLineDash([12, 8]); g.strokeStyle = C.tinta; g.lineWidth = 3.5; g.stroke(); }
      }
      g.restore();
      if (plan && nuevo >= 0 && k === nuevo) flechas.push([k, c.tipo, x, y]);
      if (a.numeros && k !== undefined && k >= 0) numeros.push([k, c.tipo, x, y, puesto]);
    }
    // el orden en que se recoge cada bloque (Muy fácil y Fácil): su número, chico, en el centro de su forma
    for (const [k, tipo, x, y, puesto] of numeros) {
      const [fx, fy] = FO.de(tipo).centro, cx = x + lado * fx, cy = y + lado * fy, tam = lado * 0.26;
      g.save();
      g.font = `400 ${tam}px "Black Ops One", "Russo One", sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
      g.globalAlpha = puesto ? 0.9 : 0.65;
      g.fillStyle = puesto ? C.tinta : C.trazo;
      g.fillText(String(k + 1), cx, cy + tam * 0.06);
      g.restore();
    }
    for (const [k, tipo, x, y] of flechas) // la flechita, encima de todo
      flechaLado(g, FO, sol.pasos[k].desde, tipo, x, y, lado, lado, 28 + 6 * Math.max(0, 1 - tn / 0.35));
  }

  // ---------- las ayudas: botones, puntos de pista y lo que dicen al lector de pantalla (sin texto a la vista) ----------
  function infoAyudas(h) {
    const a = h.ayudaActual(), c = h.costesAyuda();
    return { a, c, clave: [a.hay, a.total, a.vistos, a.todo, c.enRonda, c.gratis, c.pista, c.solucion].join("|") };
  }
  function htmlPuntos(h, a) {
    if (!a.total) return "";
    return `<span class="nv-puntos-pista${a.total > 10 ? " is-muchos" : ""}" aria-hidden="true">${Array.from({ length: a.total }, (_, i) => `<span class="nv-punto${i < a.vistos ? " is-visto" : ""}"></span>`).join("")}</span>`;
  }
  // las etiquetas de siempre (htmlMenuPausa de ui.js): el coste va en la etiqueta, no a la vista (sin práctica desde el
  // 29 nov 2026: «gratis» solo para la pista regalada de PROGRESO.pistaGratis)
  function etiquetas(h, a, c) {
    const t = h.t;
    const pista = !a.hay ? `${t("pausa.pista")}. ${t("pausa.sin_solucion")}`
      : (c.pista ? t("aviso.pista", { n: c.pista }) : c.gratis ? `${t("pausa.pista")}. ${t("pausa.pista_gratis")}` : t("pausa.pista"))
        + (a.total ? ` · ${t("pausa.pista")}: ${h.num(a.vistos)} / ${h.num(a.total)}` : "");
    const solucion = !a.hay ? `${t("pausa.solucion")}. ${t("pausa.sin_solucion")}`
      : c.solucion ? t("aviso.solucion", { n: c.solucion }) : t("pausa.solucion");
    return { pista, solucion };
  }
  // pinta el estado de pista y solución en los botones que ya están (sin rehacerlos: el foco no se pierde)
  function ponerAyudas(el, h, info) {
    const { a, c } = info, et = etiquetas(h, a, c);
    const lugar0 = (b) => b.closest(".nv-fila").dataset.lugar === "0";
    for (const [accion, activo] of [["pista", a.vistos > 0 && !a.todo], ["solucion", a.todo]]) {
      const b = el.querySelector(`[data-accion="${accion}"]`);
      if (!b) continue;
      b.setAttribute("aria-label", et[accion]);
      if (a.hay) b.removeAttribute("aria-disabled"); else b.setAttribute("aria-disabled", "true");
      b.classList.toggle("is-bloqueado", !a.hay);
      b.classList.toggle("is-activo", !!activo);
      b.dataset.nvSonido = a.hay ? "pulsar" : "bloqueado";
      b.dataset.sonido = lugar0(b) ? b.dataset.nvSonido : "ninguno";
    }
    const bp = el.querySelector('[data-accion="pista"]');
    if (bp) { const viejo = bp.querySelector(".nv-puntos-pista"); if (viejo) viejo.remove(); bp.insertAdjacentHTML("beforeend", htmlPuntos(h, a)); }
  }

  // el interruptor de la ayuda de ruta (pedido del usuario, 29 nov 2026: «un botón de activar o desactivar la ayuda»): con ella
  // apagada no sale lo regalado (el amarillo, la flecha, los números ni la ruta del plano); lo pedido con pista o solución, sí
  function ayudaRuta(h) {
    const p = h.P(), on = !(p && p.ajustes && p.ajustes.ayuda === false);
    return { on, aria: `${h.t("nv.pausa.ayuda")}. ${h.t(on ? "comun.activado" : "comun.desactivado")}` };
  }
  N.textos({
    es: { "nv.pausa.ayuda": "Ayuda de ruta" }, en: { "nv.pausa.ayuda": "Route help" }, pt: { "nv.pausa.ayuda": "Ajuda de rota" },
    zh: { "nv.pausa.ayuda": "路线提示" }, ru: { "nv.pausa.ayuda": "Подсказка маршрута" }, hi: { "nv.pausa.ayuda": "रास्ते की मदद" },
  });
  N.acciones["nv-ayuda-ruta"] = (valor, el, h) => {
    const on = !ayudaRuta(h).on;
    h.ajustar({ ayuda: on });
    const b = el && el.closest ? el.closest("[data-accion]") : null, info = ayudaRuta(h);
    if (b) { b.classList.toggle("is-activo", info.on); b.classList.toggle("is-apagado", !info.on); b.setAttribute("aria-pressed", String(info.on)); b.setAttribute("aria-label", info.aria); }
    h.decir(info.aria);
  };

  const ESTADO = new WeakMap(); // por capa montada: clave de ayudas, memo del plano, foco y cómo girar la pila
  // el foco que llega sin dedo (Tab, las flechas, o el que pone ui.js al abrir la pausa o al volver de Ajustes) baja su fila.
  // Se mira en focusin y también en cada cuadro: con la ventana sin foco, focus() no dispara eventos.
  function seguirFoco(el, st) {
    const act = document.activeElement;
    if (act === st.focoVisto) return;
    st.focoVisto = act;
    const f = act && el.contains(act) && act.closest(".nv-fila");
    if (f && f.dataset.lugar !== "0" && performance.now() - st.ultimoPuntero > 600 && st.girarA) st.girarA(f.dataset.grupo, false);
  }

  N.capas.pausa = {
    html(h, capa) {
      const t = (k, d) => h.esc(h.t(k, d));
      const nitida = (capa && ORDEN.includes(capa.nvNitida) && capa.nvNitida) || "seguir";
      const { a, c } = infoAyudas(h), et = etiquetas(h, a, c);
      const boton = (grupo, accion, ico, aria, { sonido = "pulsar", extra = "", clase = "", attrs = "" } = {}) => {
        const lugar0 = lugarDe(nitida, grupo) === 0;
        return `<button type="button" class="nv-boton${clase}" data-accion="${accion}" data-nv-sonido="${sonido}" data-sonido="${lugar0 ? sonido : "ninguno"}" aria-label="${h.esc(aria)}"${FOCO_FILA[nitida] === accion ? " data-foco" : ""}${attrs}>${icono(ico)}${extra}</button>`;
      };
      const fila = (grupo, botones) => {
        const lugar = lugarDe(nitida, grupo);
        return `<div class="nv-fila${lugar === 0 ? " is-nitida" : ""}" data-grupo="${grupo}" data-lugar="${lugar}" role="group">${botones}</div>`;
      };
      const sinAyuda = !a.hay ? ' aria-disabled="true"' : "";
      const bloq = !a.hay ? " is-bloqueado" : "";
      return `
      <div class="nv-pantalla nv-pausa" data-ui role="dialog" aria-modal="true" aria-label="${h.esc(`${h.t("nivel.n", { n: h.E.k + 1 })} · ${h.t("pausa.titulo")}`)}">
        <div class="nv-pausa-velo" aria-hidden="true"></div>
        <div class="nv-pausa-contraluz" aria-hidden="true"></div>
        ${htmlPlano(h)}
        ${fila("seguir",
          boton("seguir", "reiniciar", "reiniciar", h.t("pausa.reiniciar"))
          + boton("seguir", "continuar", "continuar", h.t("pausa.continuar"), { sonido: "cerrar", clase: " is-principal" }))}
        ${fila("ayudas",
          boton("ayudas", "nv-ayuda-ruta", "ruta", ayudaRuta(h).aria, { sonido: "interruptor", clase: ayudaRuta(h).on ? " is-activo" : " is-apagado", attrs: ` aria-pressed="${ayudaRuta(h).on}"` })
          + boton("ayudas", "pista", "pista", et.pista, { sonido: a.hay ? "pulsar" : "bloqueado", extra: htmlPuntos(h, a), clase: bloq + (a.vistos > 0 && !a.todo ? " is-activo" : ""), attrs: sinAyuda })
          + boton("ayudas", "solucion", "solucion", et.solucion, { sonido: a.hay ? "pulsar" : "bloqueado", clase: bloq + (a.todo ? " is-activo" : ""), attrs: sinAyuda }))}
        ${fila("salida",
          boton("salida", "nv-como-pausa", "como", h.t("como.titulo"), { sonido: "abrir" })
          + boton("salida", "ajustes-pausa", "ajustes", h.t("pausa.ajustes"))
          + boton("salida", "salir", "inicio", h.t("pausa.salir"), { sonido: "atras" }))}
      </div>`;
    },

    montar(el, h, capa) {
      const estado = capa || {};
      const st = { clave: infoAyudas(h).clave, memo: {}, ultimoPuntero: -1e9, focoVisto: null, girarA: null };
      ESTADO.set(el, st);
      const nitida = () => (ORDEN.includes(estado.nvNitida) ? estado.nvNitida : "seguir");
      const girarA = (grupo, sonar = true) => {
        if (!ORDEN.includes(grupo) || grupo === nitida()) return false;
        estado.nvNitida = grupo;
        colocar(el, grupo);
        if (sonar) h.sonar("pestana");
        return true;
      };
      // +1 baja la fila de encima (rueda arriba, deslizar hacia abajo, ↑); −1 sube la nítida y baja la de arriba del todo
      const girar = (paso) => girarA(ORDEN[(ORDEN.indexOf(nitida()) + paso + 3) % 3]);
      const enfocarFila = () => {
        const b = el.querySelector(`.nv-fila[data-lugar="0"] [data-accion="${FOCO_FILA[nitida()]}"]`);
        if (b) { try { b.focus({ preventScroll: true }); } catch (e) { b.focus(); } }
      };
      const temblar = (b) => {
        if (h.sinMovimiento()) return;
        b.classList.remove("is-tiembla"); void b.offsetWidth; b.classList.add("is-tiembla");
        setTimeout(() => b.classList.remove("is-tiembla"), 420);
      };
      st.girarA = girarA;
      let arrastre = -1e9, ruedaHasta = 0, inicio = null;
      const alBajar = (e) => { st.ultimoPuntero = performance.now(); inicio = { x: e.clientX, y: e.clientY, id: e.pointerId }; };
      const alSoltar = (e) => { // deslizar en vertical gira la pila
        if (!inicio || e.pointerId !== inicio.id) return;
        const dx = e.clientX - inicio.x, dy = e.clientY - inicio.y;
        inicio = null;
        if (Math.abs(dy) > 40 && Math.abs(dy) > Math.abs(dx) * 1.2) { arrastre = performance.now(); girar(dy > 0 ? 1 : -1); }
      };
      const alCancelar = () => { inicio = null; };
      // va antes que el despacho de ui.js (que escucha en #ui al subir): tocar una fila difuminada solo la baja; con el teclado
      // (detail 0) el foco ya la bajó y el botón hace lo suyo
      const alClic = (e) => {
        if (performance.now() - arrastre < 400) { e.preventDefault(); e.stopPropagation(); return; }
        // fuera del plano y de la pila (el velo): cierra la pausa y la partida sigue, como Continuar (el toque es de la interfaz:
        // la raíz lleva data-ui y el motor no lo cuenta)
        if (e.detail !== 0 && !(e.target.closest && e.target.closest(".nv-plano, .nv-fila"))) {
          e.preventDefault(); e.stopPropagation();
          if (h.ocupado() || !h.E.capa || h.E.capa.tipo !== "pausa") return;
          h.sonar("cerrar");
          h.accion("continuar");
          return;
        }
        const b = e.target.closest && e.target.closest("button"), f = b && b.closest(".nv-fila");
        if (!b || !f) return;
        if (f.dataset.lugar !== "0" && e.detail !== 0) { e.preventDefault(); e.stopPropagation(); girarA(f.dataset.grupo); return; }
        if (b.getAttribute("aria-disabled") === "true") temblar(b);
      };
      const alFoco = () => seguirFoco(el, st); // el foco que llega sin dedo (teclado, o el que pone ui.js) baja su fila
      const alRueda = (e) => {
        e.preventDefault();
        const ahora = performance.now();
        if (ahora < ruedaHasta || Math.abs(e.deltaY) < 8) return;
        ruedaHasta = ahora + 280;
        girar(e.deltaY < 0 ? 1 : -1);
      };
      const alTecla = (e) => {
        if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
        if (e.metaKey || e.ctrlKey || e.altKey || !h.E.capa || h.E.capa.tipo !== "pausa" || !el.isConnected) return;
        e.preventDefault();
        if (girar(e.key === "ArrowUp" ? 1 : -1)) enfocarFila();
      };
      el.addEventListener("pointerdown", alBajar);
      el.addEventListener("pointerup", alSoltar);
      el.addEventListener("pointercancel", alCancelar);
      el.addEventListener("click", alClic, true);
      el.addEventListener("focusin", alFoco);
      el.addEventListener("wheel", alRueda, { passive: false });
      addEventListener("keydown", alTecla);
      // al abrir (o al volver de Ajustes) la pila se pone sin animar
      el.classList.add("is-quieta");
      let raf = requestAnimationFrame(() => { raf = requestAnimationFrame(() => { raf = 0; el.classList.remove("is-quieta"); }); });
      return () => {
        removeEventListener("keydown", alTecla);
        el.removeEventListener("pointerdown", alBajar);
        el.removeEventListener("pointerup", alSoltar);
        el.removeEventListener("pointercancel", alCancelar);
        el.removeEventListener("click", alClic, true);
        el.removeEventListener("focusin", alFoco);
        el.removeEventListener("wheel", alRueda);
        if (raf) cancelAnimationFrame(raf);
        ESTADO.delete(el);
      };
    },

    // cada cuadro: el plano (la pista se anima) y, si cambió, el estado de las ayudas (ui.js no lo repinta: su
    // actualizarPista() busca el [data-menu-pausa] del kit, que aquí no hay)
    cuadro(el, h, ahora) {
      let st = ESTADO.get(el);
      if (!st) { st = { clave: "", memo: {}, ultimoPuntero: -1e9, focoVisto: null, girarA: null }; ESTADO.set(el, st); }
      seguirFoco(el, st);
      const info = infoAyudas(h);
      if (info.clave !== st.clave) { st.clave = info.clave; ponerAyudas(el, h, info); }
      if (st.fallo) return; // si el plano falló una vez, queda el blueprint vacío (sin repetir el error en cada cuadro)
      try { pintarFigura(el.querySelector(".nv-plano-figura"), h, ahora, st.memo); } catch (e) { st.fallo = true; console.error("ui/nueva/pausa · plano", e); }
    },
  };
  // el plano, para la entrada de cada nivel (ui/nueva/vistazo.js): el mismo blueprint y la misma figura
  N.plano = { html: htmlPlano, pintar: pintarFigura };
})();
