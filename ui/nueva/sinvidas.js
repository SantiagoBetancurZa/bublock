// ui/nueva/sinvidas.js · Headache Ball · «sin vidas» de la interfaz nueva. Reemplaza la capa «sin-vidas» del kit (contrato en
// ui/nueva/CONTRATO.md). Opción B «La obra de la ronda» de la mesa ui-nueva/sinvidas-masas.html, vestida con el sistema de la
// pausa (sin palabras, #44): velo de tinta difuminado; el plano blueprint (#0064D6, rejilla de 30, marco y marcas de registro)
// con la ronda como una torre de tantos pisos como niveles tenga la sección (13 a 16 hoy: cada piso, una celda de 30). Los que se
// conservan hasta el punto de control, bloques naranja con contorno blanco y su llave amarilla al lado; el del punto de control,
// amarillo con su bandera; los que se rehacen y los que faltan, a trazos; donde caíste, en tinta con su ✕. A la derecha de cada
// piso clave, la ficha con el icono del botón que lleva ahí (bandera, empezar desde el 1, practicar este). Arriba, el casco × 0, el
// motivo y el tiempo de la ronda (sin punto de control la ronda ya se cerró y el HUD, que queda encima del velo, marca 0:00). Abajo, la pila de la pausa: nítida «seguir desde el 6» con su coste (o «empezar de nuevo» si no
// hay punto de control), encima «desde el 1» y «practicar», arriba del todo salir. Los textos van en aria-label.
// Datos: E.capa { motivo, control, seccion, k, ms } (sinVidas() de ui.js), PROGRESO.CONTROL, coste("control") × multiplicador.
(function () {
  "use strict";
  const N = window.UI_NUEVA;
  if (!N) return;

  // ---------- textos nuevos (los seis idiomas) ----------
  N.textos({
    es: { "nv.sinvidas.conservas": "Conservas los niveles del 1 al {n}" },
    en: { "nv.sinvidas.conservas": "You keep levels 1 to {n}" },
    pt: { "nv.sinvidas.conservas": "Você mantém os níveis de 1 a {n}" },
    zh: { "nv.sinvidas.conservas": "保留第 1 至 {n} 关" },
    ru: { "nv.sinvidas.conservas": "Уровни с 1 по {n} сохраняются" },
    hi: { "nv.sinvidas.conservas": "स्तर 1 से {n} तक बने रहते हैं" },
  });

  // ---------- iconos planos de un color (los de ui/iconos.svg aplanados, como en la pausa, el HUD y el fin de ronda) ----------
  const ESTRELLA = "M24 6 L29.4 17.2 L41.8 18.9 L32.8 27.6 L35 39.9 L24 34 L13 39.9 L15.2 27.6 L6.2 18.9 L18.6 17.2 Z";
  const ICONOS = {
    casco: ["5 8 38 30", '<path fill-rule="evenodd" d="M10 28 C10 18 16 11 24 11 C32 11 38 18 38 28 Z M20 15.5 H22 V28 H20 Z M26 15.5 H28 V28 H26 Z"/><rect x="6" y="30.5" width="36" height="6.5" rx="3.25"/>'],
    reiniciar: '<path d="M35.5 16.5 A13.5 13.5 0 1 0 37.5 28 L31.8 28 A7.8 7.8 0 1 1 30.2 19.5 L26.5 23 L40 24 L39 10.5 Z"/>',
    inicio: '<path fill-rule="evenodd" d="M24 7 L42 22 H37 V40 H11 V22 H6 Z M20 40 V31 A4 4 0 0 1 28 31 V40 Z"/>',
    bandera: '<path d="M12 10 H39 L33 18 L39 26 H12 Z"/><path d="M12 8 V41" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><circle cx="12" cy="8" r="3"/>',
    diana: '<path fill-rule="evenodd" d="M6 26.5 A15.5 15.5 0 1 0 37 26.5 A15.5 15.5 0 1 0 6 26.5 Z M11.5 26.5 A10 10 0 1 1 31.5 26.5 A10 10 0 1 1 11.5 26.5 Z"/><circle cx="21.5" cy="26.5" r="5"/><path d="M22 26 L36 12" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/><path d="M33.5 14.5 L34.5 6.5 L38 10 L41.5 13.5 Z"/>',
    reloj: '<rect x="20" y="4.5" width="8" height="5" rx="1.5"/><path fill-rule="evenodd" d="M8 26 A16 16 0 1 0 40 26 A16 16 0 1 0 8 26 Z M12.5 26 A11.5 11.5 0 1 1 35.5 26 A11.5 11.5 0 1 1 12.5 26 Z"/><path d="M24 18.5 V26 L30 29.8" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
    // se acabó el tiempo: el reloj con su barra (el hueco de la barra, del color de la ficha)
    plazo: '<rect x="20" y="4.5" width="8" height="5" rx="1.5"/><path fill-rule="evenodd" d="M8 26 A16 16 0 1 0 40 26 A16 16 0 1 0 8 26 Z M12.5 26 A11.5 11.5 0 1 1 35.5 26 A11.5 11.5 0 1 1 12.5 26 Z"/><path d="M24 18.5 V26 L30 29.8" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 42 L40 8" stroke="#191C41" stroke-width="10" stroke-linecap="round"/><path d="M8 42 L40 8" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
    // la carga no cabe: un ◣ encima de un hueco cuadrado a trazos
    forma: '<path d="M13 4 L33 22 H13 Z"/><rect x="13.5" y="27.5" width="21" height="16" rx="1" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="4.5 3"/>',
    cerrar: '<path d="M14 9 L24 19 L34 9 L39 14 L29 24 L39 34 L34 39 L24 29 L14 39 L9 34 L19 24 L9 14 Z"/>',
    check: '<path d="M7 24.5 L12.5 19 L19.5 26 L35.5 10 L41 15.5 L19.5 37 Z"/>',
    puntos: '<path fill-rule="evenodd" d="M15 9 H33 L42 24 L33 39 H15 L6 24 Z M24 18 A6 6 0 1 0 24 30 A6 6 0 1 0 24 18 Z"/>',
  };
  const icono = (id, clase = "") => {
    const v = ICONOS[id], vb = Array.isArray(v) ? v[0] : "0 0 48 48", d = Array.isArray(v) ? v[1] : v;
    return `<svg class="nv-ico${clase ? " " + clase : ""}" viewBox="${vb}" fill="currentColor" aria-hidden="true" focusable="false">${d || ""}</svg>`;
  };
  // un icono dentro del plano (svg anidado, en coordenadas del plano)
  const iconoEn = (id, x, y, lado, clase = "") => `<svg class="${clase}" x="${x}" y="${y}" width="${lado}" height="${lado}" viewBox="0 0 48 48" fill="currentColor" overflow="visible">${ICONOS[id]}</svg>`;
  // «sin ★★★»: tres estrellas vacías tachadas
  const SIN_ESTRELLAS = `<svg class="nv-sv-sin3" viewBox="0 0 92 32" aria-hidden="true" focusable="false">${[0, 1, 2].map((i) => `<path d="${ESTRELLA}" transform="translate(${2 + i * 30} 1) scale(.62)" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linejoin="round"/>`).join("")}<path d="M4 30 L88 2" stroke="#191C41" stroke-width="9" stroke-linecap="round"/><path d="M4 30 L88 2" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg>`;

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- datos ----------
  function datos(h, capa) {
    const c = capa || {}, E = h.E, p = h.P();
    const seccion = c.seccion || E.seccion;
    const n = Math.max(1, h.infoSeccion(seccion).n || 10);
    const k = clamp(Number(c.k ?? E.k) || 0, 0, n - 1);
    const CONTROL = p && Number.isInteger(p.CONTROL) ? p.CONTROL : 5;
    return {
      seccion, n, k, ms: c.ms || 0, motivo: c.motivo || "", control: !!c.control, CONTROL, bandera: n > CONTROL,
      coste: h.coste("control") * h.multDe(seccion),
    };
  }
  function razon(h, motivo) { return motivo === "plazo" ? h.t("nivel_fin.plazo") : motivo === "forma" ? h.t("nivel_fin.forma") : ""; }

  // ---------- el plano (640 × 640): rejilla de 30, marco, marcas de registro, terreno y la torre ----------
  const R30 = Array.from({ length: 19 }, (_, i) => 50 + i * 30);
  const L60 = [80, 140, 200, 260, 320, 380, 440, 500, 560];
  const REJILLA = R30.map((v) => `M${v} 20 V620 M20 ${v} H620`).join(" ");
  const MARCAS = L60.map((v) => `M${v} 18 V30 M${v} 622 V610 M18 ${v} H30 M622 ${v} H610`).join(" ");
  const ESQUINAS = "M18 66 V18 H66 M574 18 H622 V66 M622 574 V622 H574 M66 622 H18 V574";
  const SUELO = 590, X0 = 200, ANCHO = 240; // la torre: 8 celdas de ancho, apoyada en el terreno
  const TERRENO = Array.from({ length: 34 }, (_, i) => `M${26 + i * 18} 620 L${50 + i * 18} 592`).join(" ");

  // el estado de cada piso: tuyo (se conserva) · control (desde aquí sigues) · perdido (hecho, pero se rehace) · caida · falta
  function estadoPiso(i, D) {
    if (i === D.k) return "caida";
    if (i > D.k) return "falta";
    if (D.control && i < D.CONTROL) return "tuyo";
    if (D.control && i === D.CONTROL) return "control";
    return "perdido";
  }
  function htmlTorre(h, D) {
    const P = D.n <= 16 ? 30 : Math.floor(480 / D.n);
    const arriba = (i) => SUELO - P * (i + 1);
    const fs = Math.round(P * 0.62), lado = Math.max(12, P - 10), ficha = Math.max(14, Math.min(28, P - 2));
    const ORDEN_PINTADO = { falta: 0, perdido: 0, tuyo: 1, control: 2, caida: 3 };
    const pisos = [];
    for (let i = 0; i < D.n; i++) pisos.push({ i, e: estadoPiso(i, D) });
    pisos.sort((a, b) => ORDEN_PINTADO[a.e] - ORDEN_PINTADO[b.e] || a.i - b.i);
    const cuerpo = pisos.map(({ i, e }) => {
      const y = arriba(i), dentro = [];
      if (e === "caida") dentro.push("cerrar");
      if (i === D.CONTROL && D.bandera && (e === "control" || e === "caida" || e === "falta")) dentro.push("bandera");
      const ico = dentro.map((id, j) => iconoEn(id, X0 + 7 + j * (lado + 4), y + (P - lado) / 2, lado, `nv-sv-dentro is-${id}`)).join("");
      return `<g class="nv-sv-piso is-${e}" style="--i:${i}"><rect x="${X0}" y="${y}" width="${ANCHO}" height="${P}"/>${ico}`
        + `<text class="nv-sv-num" x="${X0 + ANCHO / 2}" y="${y + P / 2}" font-size="${fs}">${h.esc(h.num(i + 1))}</text></g>`;
    }).join("");
    // las fichas de la derecha: el icono del botón que lleva a ese piso
    const fichas = new Map();
    const poner = (i, id) => { if (!fichas.has(i)) fichas.set(i, []); fichas.get(i).push(id); };
    if (D.control) poner(D.CONTROL, "bandera");
    poner(0, "reiniciar");
    poner(D.k, "diana");
    let marcas = "";
    for (const [i, ids] of fichas) {
      const cy = arriba(i) + P / 2;
      marcas += `<path class="nv-sv-hilo" d="M${X0 + ANCHO} ${cy} H${X0 + ANCHO + 12}"/>`;
      ids.forEach((id, j) => {
        const x = X0 + ANCHO + 12 + j * (ficha + 6);
        marcas += `<rect class="nv-sv-ficha" x="${x}" y="${cy - ficha / 2}" width="${ficha}" height="${ficha}" rx="7"/>`
          + iconoEn(id, x + ficha * 0.16, cy - ficha * 0.34, ficha * 0.68, "nv-sv-ficha-ico");
      });
    }
    // la llave de lo que se conserva (del 1 al del punto de control), a la izquierda, con su visto bueno
    let llave = "";
    if (D.control && D.CONTROL > 0) {
      const y1 = arriba(D.CONTROL - 1) + 3, y2 = SUELO - 3, cy = (y1 + y2) / 2;
      llave = `<path class="nv-sv-llave" d="M${X0 - 6} ${y1} H${X0 - 16} V${y2} H${X0 - 6}"/>`
        + `<rect class="nv-sv-ficha" x="${X0 - 52}" y="${cy - 14}" width="28" height="28" rx="7"/>${iconoEn("check", X0 - 47.5, cy - 9.5, 19, "nv-sv-ficha-ico")}`;
    }
    return `<g class="nv-sv-torre">${cuerpo}</g><g class="nv-sv-marcas">${llave}${marcas}</g>`;
  }
  function htmlPlano(h, D) {
    const t = h.t, motivo = D.motivo === "plazo" ? "plazo" : D.motivo === "forma" ? "forma" : "";
    const aria = [t("hud.vidas", { n: 0 }), t("hud.nivel", { n: D.k + 1, total: D.n }), razon(h, D.motivo), t("hud.tiempo", { t: h.reloj(D.ms) }),
      D.control ? t("nv.sinvidas.conservas", { n: D.CONTROL }) : ""].filter(Boolean).join(" · ");
    return `
      <div class="nv-sv-plano" role="img" aria-label="${h.esc(aria)}">
        <svg class="nv-sv-dibujo" viewBox="0 0 640 640" aria-hidden="true" focusable="false">
          <defs><clipPath id="nv-sv-terreno"><rect x="20" y="${SUELO}" width="600" height="${620 - SUELO}"/></clipPath></defs>
          <rect class="nv-bp-fondo" x="0" y="0" width="640" height="640"/>
          <path class="nv-bp-rejilla" d="${REJILLA}"/>
          <path class="nv-sv-terreno" d="${TERRENO}" clip-path="url(#nv-sv-terreno)"/>
          <path class="nv-sv-suelo" d="M20 ${SUELO} H620"/>
          <rect class="nv-bp-marco" x="18" y="18" width="604" height="604"/>
          <path class="nv-bp-esquinas" d="${ESQUINAS}"/>
          <path class="nv-bp-marcas" d="${MARCAS}"/>
          ${htmlTorre(h, D)}
        </svg>
        <div class="nv-sv-cabeza" aria-hidden="true">
          <span class="nv-sv-chip nv-sv-vidas">${icono("casco", "nv-sv-casco")}<b><span class="nv-por">×</span>${h.esc(h.num(0))}</b></span>
          ${motivo ? `<span class="nv-sv-chip nv-sv-motivo">${icono(motivo)}</span>` : ""}
          <span class="nv-sv-chip nv-sv-tiempo">${icono("reloj")}<b>${h.esc(h.reloj(D.ms))}</b></span>
        </div>
        <div class="nv-bp-atm nv-bp-luz"></div><div class="nv-bp-atm nv-bp-vineta"></div><div class="nv-bp-atm nv-bp-grano"></div>
      </div>`;
  }

  // ---------- la pila: la fila nítida abajo y las otras dos difuminadas encima (lugares en sinvidas.css) ----------
  const ORDEN = ["principal", "otras", "salida"];
  const lugarDe = (nitida, grupo) => (ORDEN.indexOf(grupo) - ORDEN.indexOf(nitida) + 3) % 3;
  const nitidaDe = (capa) => (capa && ORDEN.includes(capa.nvNitida) ? capa.nvNitida : "principal");
  function colocar(el, nitida) {
    el.querySelectorAll(".nv-fila").forEach((f) => {
      const lugar = lugarDe(nitida, f.dataset.grupo);
      f.dataset.lugar = String(lugar);
      f.classList.toggle("is-nitida", lugar === 0);
      f.querySelectorAll("button").forEach((b) => { b.dataset.sonido = lugar === 0 ? b.dataset.nvSonido || "pulsar" : "ninguno"; });
    });
  }
  function htmlPila(h, D, nitida) {
    const t = h.t, num = (v) => h.esc(h.num(v));
    const boton = (grupo, accion, contenido, aria, { sonido = "pulsar", foco = false } = {}) => {
      const lugar0 = lugarDe(nitida, grupo) === 0;
      return `<button type="button" class="nv-boton" data-accion="${accion}" data-nv-sonido="${sonido}" data-sonido="${lugar0 ? sonido : "ninguno"}" aria-label="${h.esc(aria)}"${foco ? " data-foco" : ""}>${contenido}</button>`;
    };
    const fila = (grupo, botones) => {
      const lugar = lugarDe(nitida, grupo);
      return `<div class="nv-fila${lugar === 0 ? " is-nitida" : ""}" data-grupo="${grupo}" data-lugar="${lugar}" role="group">${botones}</div>`;
    };
    const et = (ico, cifra) => `<span class="nv-sv-et">${icono(ico)}${cifra != null ? `<b>${num(cifra)}</b>` : ""}</span>`;
    const control = boton("principal", "control",
      `${et("bandera", D.CONTROL + 1)}<small class="nv-sv-coste">${icono("puntos")}<span>−${num(D.coste)}</span><i class="nv-sv-punto"></i>${SIN_ESTRELLAS}</small>`,
      `${t("sin_vidas.control", { n: D.CONTROL + 1 })}. ${t("sin_vidas.control_coste", { n: D.coste })}`, { foco: nitida === "principal" });
    const reintentar = (grupo) => boton(grupo, "reintentar", et("reiniciar", 1), t("sin_vidas.reintentar"), { foco: nitida === grupo });
    const practicar = boton("otras", "practicar-aqui", et("diana", D.k + 1), `${t("sin_vidas.practicar")} · ${t("nivel.n", { n: D.k + 1 })}`,
      { foco: nitida === "otras" && D.control === false });
    const salir = boton("salida", "niveles", et("inicio"), t("pausa.salir"), { sonido: "atras", foco: nitida === "salida" });
    return D.control
      ? fila("principal", control) + fila("otras", reintentar("otras") + practicar) + fila("salida", salir)
      : fila("principal", reintentar("principal")) + fila("otras", practicar) + fila("salida", salir);
  }

  // ---------- montaje ----------
  const ESTADO = new WeakMap();
  // el foco que llega sin dedo (Tab, flechas o el que pone ui.js) baja su fila; también se mira en cada cuadro
  function seguirFoco(el, st) {
    const act = document.activeElement;
    if (act === st.focoVisto) return;
    st.focoVisto = act;
    const f = act && el.contains(act) && act.closest(".nv-fila");
    if (f && f.dataset.lugar !== "0" && performance.now() - st.ultimoPuntero > 600 && st.girarA) st.girarA(f.dataset.grupo, false);
  }

  N.capas["sin-vidas"] = {
    html(h, capa) {
      const t = h.t, D = datos(h, capa), nitida = nitidaDe(capa);
      const frase = (s) => (s && !/[.!?。।…]$/.test(s) ? s + "." : s); // «La carga no cabe en el hueco» no trae punto
      const texto = [t("sin_vidas.texto", { n: D.k + 1 }), frase(razon(h, D.motivo)), D.control ? "" : t("sin_vidas.consejo")].filter(Boolean).join(" ");
      return `
      <div class="nv-pantalla nv-sinvidas" data-ui role="alertdialog" aria-modal="true" aria-labelledby="nv-sv-titulo" aria-describedby="nv-sv-texto">
        <h2 class="nv-oculto" id="nv-sv-titulo">${h.esc(`${t("seccion." + D.seccion)} · ${t("sin_vidas.titulo")}`)}</h2>
        <p class="nv-oculto" id="nv-sv-texto">${h.esc(texto)}</p>
        <div class="nv-sv-velo" aria-hidden="true"></div>
        <div class="nv-sv-contraluz" aria-hidden="true"></div>
        ${htmlPlano(h, D)}
        <div class="nv-sv-pila">${htmlPila(h, D, nitida)}</div>
      </div>`;
    },

    montar(el, h, capa) {
      const estado = capa || {};
      const st = { ultimoPuntero: -1e9, focoVisto: null, girarA: null };
      ESTADO.set(el, st);
      // la coreografía (la torre se levanta, el ✕ cae, sube la pila) solo la primera vez y con movimiento
      if (!estado.nvVisto && !h.sinMovimiento()) el.classList.add("is-entrando");
      estado.nvVisto = true;

      const nitida = () => nitidaDe(estado);
      const girarA = (grupo, sonar = true) => {
        if (!ORDEN.includes(grupo) || grupo === nitida()) return false;
        estado.nvNitida = grupo;
        colocar(el, grupo);
        if (sonar) h.sonar("pestana");
        return true;
      };
      const girar = (paso) => girarA(ORDEN[(ORDEN.indexOf(nitida()) + paso + 3) % 3]);
      const enfocarFila = () => {
        const b = el.querySelector('.nv-fila[data-lugar="0"] button');
        if (b) { try { b.focus({ preventScroll: true }); } catch (e) { b.focus(); } }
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
      // antes que el despacho de ui.js: tocar una fila difuminada solo la baja; con el teclado (detail 0) el botón hace lo suyo
      const alClic = (e) => {
        if (performance.now() - arrastre < 400) { e.preventDefault(); e.stopPropagation(); return; }
        const b = e.target.closest && e.target.closest("button"), f = b && b.closest(".nv-fila");
        if (!b || !f) return;
        if (f.dataset.lugar !== "0" && e.detail !== 0) { e.preventDefault(); e.stopPropagation(); girarA(f.dataset.grupo); }
      };
      const alFoco = () => seguirFoco(el, st);
      const alRueda = (e) => {
        e.preventDefault();
        const ahora = performance.now();
        if (ahora < ruedaHasta || Math.abs(e.deltaY) < 8) return;
        ruedaHasta = ahora + 280;
        girar(e.deltaY < 0 ? 1 : -1);
      };
      const alTecla = (e) => {
        if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
        if (e.metaKey || e.ctrlKey || e.altKey || !h.E.capa || h.E.capa.tipo !== "sin-vidas" || !el.isConnected) return;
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
      // la pila se pone sin animar sus lugares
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

    cuadro(el) {
      const st = ESTADO.get(el);
      if (st) seguirFoco(el, st);
    },
  };
})();
