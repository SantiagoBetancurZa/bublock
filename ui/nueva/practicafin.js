// ui/nueva/practicafin.js · Headache Ball · nivel ganado (capa «practica-fin»; contrato en ui/nueva/CONTRATO.md). Desde el 29 nov
// 2026 no hay práctica: sale al ganar cualquier nivel de una ronda que no sea el último (ese va al fin de ronda), con el reloj
// de la ronda parado. Reemplaza el panel colgado del kit (htmlPracticaFin de ui.js). Está dentro de la partida: ni una palabra a la vista (#44),
// los textos van en aria-label. Sigue el sistema de la pausa y del fin de ronda:
// · arriba, el horómetro de rodillos con tu tiempo (m:ss,d en Black Ops One; el rodillo de las décimas en amarillo). Cuenta
//   de 0 a tu tiempo como un cronómetro que se repite y para de golpe;
// · debajo, las tres estrellas del nivel (las ganadas en amarillo) y la ficha del trofeo con tu mejor tiempo. Si mejoraste,
//   se nota sin palabras: todos los rodillos se vuelven amarillos, la ficha del trofeo se estampa en amarillo con rayos y
//   chispas, y suena el récord;
// · el plano (blueprint #0064D6, rejilla exacta de 30, bloques #FF9B29 con contorno blanco) con la figura que acabas de encajar;
// · abajo, la pila de la pausa con dos filas: nítida, «siguiente nivel» (la ronda sigue); encima, difuminada, «niveles» (salir:
//   la ronda queda guardada). Sin «otra vez». Tocar la fila difuminada (o rueda, deslizar en vertical, ↑ ↓) la baja.
// Se anima una sola vez (la primera vez que se abre); al repintar (idioma) o con «sin movimiento» se ve directo el final.
(function () {
  "use strict";
  const N = window.UI_NUEVA;
  if (!N) return;

  // ---------- iconos planos de un color (los de ui/iconos.svg, aplanados como en la pausa y en el fin de ronda) ----------
  const ESTRELLA = "M24 6 L29.4 17.2 L41.8 18.9 L32.8 27.6 L35 39.9 L24 34 L13 39.9 L15.2 27.6 L6.2 18.9 L18.6 17.2 Z";
  const ICONOS = {
    reiniciar: '<path d="M35.5 16.5 A13.5 13.5 0 1 0 37.5 28 L31.8 28 A7.8 7.8 0 1 1 30.2 19.5 L26.5 23 L40 24 L39 10.5 Z"/>',
    siguiente: '<path d="M15 9 L20 9 L35 24 L20 39 L15 39 L12 35 L23 24 L12 13 Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    atras: '<path d="M18 11 L7 20 L18 29 V23 H26 C30.5 23 33 25 33 28.5 C33 32 30.5 34 26 34 H17 V40 H26 C34.5 40 40 35.5 40 28.5 C40 21.5 34.5 17 26 17 H18 Z"/>',
    estrella: `<path d="${ESTRELLA}" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>`,
    "estrella-vacia": `<path d="${ESTRELLA}" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>`,
    trofeo: '<path d="M14 8 H34 V19 C34 25.5 29.5 29 24 29 C18.5 29 14 25.5 14 19 Z"/><path d="M14 12 H8 C8 20 10.5 23 14.5 23 M34 12 H40 C40 20 37.5 23 33.5 23" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><rect x="21" y="28" width="6" height="8"/><rect x="14" y="35" width="20" height="6" rx="1.5"/>',
  };
  const icono = (id, clase = "") => `<svg class="nv-ico${clase ? " " + clase : ""}" viewBox="0 0 48 48" fill="currentColor" aria-hidden="true" focusable="false">${ICONOS[id] || ""}</svg>`;

  // ---------- utilidades ----------
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const prog = (t, a, b) => clamp((t - a) / (b - a));
  const salida = (k) => 1 - Math.pow(1 - clamp(k), 3);
  const latido = (t, a, d, f) => { const k = prog(t, a, a + d); return k > 0 && k < 1 ? Math.sin(k * Math.PI) * f : 0; };

  // ---------- los datos (los mismos de htmlPracticaFin de ui.js) ----------
  function datos(h, capa) {
    const E = h.E, p = h.P();
    const ms = Math.max(0, Number(capa && capa.ms) || 0);
    let mejor = null, estrellas = 0, sig = false;
    try { const s = p && p.secciones && p.secciones[E.seccion]; mejor = s && Array.isArray(s.niveles) && s.niveles[E.k] != null ? s.niveles[E.k] : null; } catch (e) { mejor = null; }
    try { estrellas = p && p.estrellasNivel ? p.estrellasNivel(E.seccion, E.k) || 0 : 0; } catch (e) { estrellas = 0; }
    sig = true; // la ronda sigue: el último nivel no pasa por aquí (va al fin de ronda)
    const texto = h.reloj(ms, true);
    return { ms, mejora: !!(capa && capa.mejora), mejor, estrellas: clamp(estrellas, 0, 3), sig, texto, partes: partes(texto), T: Math.floor(ms / 100) };
  }

  // el tiempo en rodillos: cada cifra de «m:ss,d» con su peso (en décimas) y su base (las decenas de segundo van de 0 a 5).
  // Las cifras de I18N.tiempo son siempre 0–9; el separador decimal es el del idioma.
  function partes(txt) {
    const chars = [...String(txt)];
    const seps = chars.filter((c) => c < "0" || c > "9");
    const conDecimas = seps.length > 0 && seps[seps.length - 1] !== ":";
    const conHoras = seps.filter((c) => c === ":").length >= 2;
    const PESOS = [1, 10, 100, 600, 6000, 36000, 360000, 3600000];
    const BASES = [10, 10, 6, 10, conHoras ? 6 : 10, 10, 10, 10];
    let k = conDecimas ? 0 : 1;
    const out = [];
    for (let i = chars.length - 1; i >= 0; i--) {
      const c = chars[i];
      if (c >= "0" && c <= "9") { out.unshift({ d: Number(c), r: BASES[k] || 10, w: PESOS[k] || 10 ** k, unidades: out.every((x) => x.s != null) }); k++; }
      else out.unshift({ s: c });
    }
    return out;
  }
  // dónde está cada rodillo para un valor v (décimas, continuo): gira solo cuando el de su derecha pasa de su máximo a 0
  function posicion(pt, v) {
    if (pt.w === 1) return ((v % pt.r) + pt.r) % pt.r;
    const low = v % pt.w;
    return (Math.floor(v / pt.w) % pt.r) + (low > pt.w - 1 ? low - (pt.w - 1) : 0);
  }
  const ALTO = 160; // alto de un rodillo

  function htmlHorometro(h, D) {
    const nd = D.partes.filter((p) => p.s == null).length, ns = D.partes.length - nd;
    const ancho = Math.min(120, Math.floor((640 - ns * 36 - (D.partes.length - 1) * 10) / Math.max(1, nd)));
    const letra = Math.round(Math.min(128, ancho * 1.12));
    return D.partes.map((p) => {
      if (p.s != null) return `<span class="nv-pf-sep">${h.esc(p.s)}</span>`;
      const tira = Array.from({ length: p.r + 1 }, (_, i) => `<span><b>${i % p.r}</b></span>`).join("");
      return `<span class="nv-pf-rodillo${p.unidades ? " is-unidades" : ""}" style="--w:${ancho}px; --f:${letra}px"><span class="nv-pf-tira">${tira}</span></span>`;
    }).join("");
  }

  // ---------- el plano (640 × 400): rejilla de 30 dentro del marco, marco, esquinas y marcas de registro ----------
  const XS = Array.from({ length: 19 }, (_, i) => 50 + i * 30), YS = Array.from({ length: 11 }, (_, i) => 50 + i * 30);
  const REJILLA = XS.map((x) => `M${x} 20 V380`).concat(YS.map((y) => `M20 ${y} H620`)).join(" ");
  const MARCAS = XS.map((x) => `M${x} 18 V28 M${x} 382 V372`).concat(YS.map((y) => `M18 ${y} H28 M622 ${y} H612`)).join(" ");
  const ESQUINAS = "M18 62 V18 H62 M578 18 H622 V62 M622 338 V382 H578 M62 382 H18 V338";
  const SVG_PLANO = `<svg class="nv-pf-plano-fondo" viewBox="0 0 640 400" aria-hidden="true" focusable="false">
          <rect class="nv-bp-fondo" x="0" y="0" width="640" height="400"/>
          <path class="nv-bp-rejilla" d="${REJILLA}"/>
          <rect class="nv-bp-marco" x="18" y="18" width="604" height="364"/>
          <path class="nv-bp-esquinas" d="${ESQUINAS}"/>
          <path class="nv-bp-marcas" d="${MARCAS}"/>
        </svg>`;
  function nombresFigura(h) {
    let fig = [];
    try { fig = typeof h.J.figura === "function" ? h.J.figura() || [] : []; } catch (e) { fig = []; }
    const i = h.I();
    // nombres agrupados: «2 × Bloque, Viga» en vez de repetir cada pieza
    const cuenta = new Map();
    fig.forEach((c) => {
      let n;
      try { n = i && i.forma ? i.forma(c.tipo) : c.tipo || "caja"; } catch (e) { n = c.tipo || "caja"; }
      cuenta.set(n, (cuenta.get(n) || 0) + 1);
    });
    return [...cuenta].map(([n, k]) => (k > 1 ? `${h.num(k)} × ${n}` : n)).join(", ");
  }
  // la figura encajada: toda tuya (naranja con contorno blanco). Hasta 2 filas, cada bloque 4 × 4 celdas (120); con 3 o 4
  // filas, 2 × 2 (60); más, 1 × 1. Siempre centrada sobre las líneas. brillo (0–1): el destello amarillo del golpe.
  function pintarFigura(cv, h, memo, brillo) {
    const J = h.J, FO = window.FORMAS;
    if (!cv || !J || typeof J.figura !== "function") return;
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(r.width * dpr)), alto = Math.max(1, Math.round(r.height * dpr));
    const fig = J.figura() || [];
    const clave = `${w}x${alto}|${JSON.stringify(fig)}|${brillo.toFixed(2)}`;
    if (memo.clave === clave) return;
    memo.clave = clave;
    if (cv.width !== w || cv.height !== alto) { cv.width = w; cv.height = alto; }
    const g = cv.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, w, alto);
    g.setTransform(w / 640, 0, 0, alto / 400, 0, 0);
    const UNI = J.UNI || 160;
    const filas = Math.max(1, ...fig.map((c) => Math.round(c.dy / UNI) + 1));
    const lado = filas <= 2 ? 120 : filas <= 4 ? 60 : 30, celdas = lado / 30;
    const x0 = 20 + Math.floor((20 - 3 * celdas) / 2) * 30, y0 = 20 + Math.max(0, Math.floor((12 - filas * celdas) / 2)) * 30;
    g.lineJoin = "round";
    const trazar = (c, x, y) => { g.beginPath(); if (FO && FO.trazar) FO.trazar(g, c.tipo, x, y, lado, lado); else g.rect(x, y, lado, lado); };
    for (const c of fig) {
      const x = x0 + c.col * lado, y = y0 + Math.round(c.dy / UNI) * lado;
      trazar(c, x, y);
      g.fillStyle = "#FF9B29"; g.fill();
      g.strokeStyle = "#FFFFFF"; g.lineWidth = lado >= 60 ? 4 : 3; g.stroke();
    }
    if (brillo > 0.01) { // el golpe: un contorno amarillo que se apaga
      g.save();
      g.strokeStyle = "#FFD753";
      for (const c of fig) {
        const x = x0 + c.col * lado, y = y0 + Math.round(c.dy / UNI) * lado;
        trazar(c, x, y);
        for (const [ancho, alfa] of [[18, 0.3], [7, 1]]) { g.globalAlpha = alfa * brillo; g.lineWidth = ancho; g.stroke(); }
      }
      g.restore();
    }
  }

  // ---------- la pila: dos filas; la nítida abajo, la otra encima difuminada (lugares de la pausa) ----------
  const ORDEN = ["seguir", "salida"];
  const lugarDe = (nitida, grupo) => (ORDEN.indexOf(grupo) - ORDEN.indexOf(nitida) + ORDEN.length) % ORDEN.length;
  const focoDe = (grupo) => (grupo === "seguir" ? "ronda-siguiente" : "niveles");
  function colocar(el, nitida) {
    el.querySelectorAll(".nv-pf-fila").forEach((f) => {
      const lugar = lugarDe(nitida, f.dataset.grupo);
      f.dataset.lugar = String(lugar);
      f.querySelectorAll("button").forEach((b) => { b.dataset.sonido = lugar === 0 ? b.dataset.nvSonido || "pulsar" : "ninguno"; });
    });
  }

  // ---------- el HTML ----------
  function html(h, capa) {
    const t = h.t, esc = h.esc, E = h.E, D = datos(h, capa);
    const nitida = (capa && ORDEN.includes(capa.nvNitida) && capa.nvNitida) || "seguir";
    const tTxt = t("nivel_fin.tiempo", { t: D.texto });
    const boton = (grupo, accion, ico, aria, { sonido = "pulsar", clase = "" } = {}) => {
      const lugar0 = lugarDe(nitida, grupo) === 0;
      return `<button type="button" class="nv-boton${clase}" data-accion="${accion}" data-nv-sonido="${sonido}" data-sonido="${lugar0 ? sonido : "ninguno"}" aria-label="${esc(aria)}"${focoDe(nitida, D.sig) === accion ? " data-foco" : ""}>${icono(ico)}</button>`;
    };
    const fila = (grupo, botones) => `<div class="nv-pf-fila" data-grupo="${grupo}" data-lugar="${lugarDe(nitida, grupo)}" role="group">${botones}</div>`;
    const estrellas = [0, 1, 2].map((i) => `<span class="nv-pf-estrella${i < D.estrellas ? " is-ganada" : ""}" style="left:${i * 100}px">${icono(i < D.estrellas ? "estrella" : "estrella-vacia")}</span>`).join("");
    const chispas = Array.from({ length: 10 }, (_, i) => `<i style="--a:${i * 36 + 8}deg"></i>`).join("");
    const mejorTxt = D.mejor != null ? h.reloj(D.mejor, true) : D.texto;
    const ariaFicha = D.mejora ? `${t("nivel.mejor_tiempo", { t: D.texto })} · ${t("comun.nuevo")}` : t("nivel.mejor_tiempo", { t: mejorTxt });
    return `
    <div class="nv-pantalla nv-practicafin${D.mejora ? " con-mejora" : ""}" data-ui role="dialog" aria-modal="true" aria-label="${esc(`${t("nivel.n", { n: E.k + 1 })} · ${t("nivel_fin.ganado")}`)}">
      <div class="nv-pf-velo" aria-hidden="true"></div>
      <div class="nv-pf-contraluz" aria-hidden="true"></div>
      <div class="nv-pf-gloria" aria-hidden="true"></div>
      <div class="nv-pf-horometro" role="img" aria-label="${esc(D.mejora ? `${tTxt} · ${t("comun.nuevo")}` : tTxt)}">${htmlHorometro(h, D)}</div>
      <div class="nv-pf-fila-info">
        <div class="nv-pf-estrellas" role="img" aria-label="${esc(t("seccion.estrellas", { n: D.estrellas }))}">${estrellas}</div>
        <div class="nv-pf-ficha${D.mejora ? " is-mejora" : ""}" role="img" aria-label="${esc(ariaFicha)}">
          <span class="nv-pf-rayos" aria-hidden="true"></span>
          <span class="nv-pf-chispas" aria-hidden="true">${chispas}</span>
          <span class="nv-pf-ficha-in">${icono("trofeo")}<b>${esc(mejorTxt)}</b></span>
        </div>
      </div>
      <div class="nv-pf-plano" role="img" aria-label="${esc(nombresFigura(h))}">
        ${SVG_PLANO}
        <canvas class="nv-pf-figura" aria-hidden="true"></canvas>
        <div class="nv-bp-atm nv-bp-luz"></div><div class="nv-bp-atm nv-bp-vineta"></div><div class="nv-bp-atm nv-bp-grano"></div>
      </div>
      <div class="nv-pf-pila">
        ${fila("salida", boton("salida", "niveles", "atras", t("niveles.titulo"), { sonido: "atras" }))}
        ${fila("seguir", boton("seguir", "ronda-siguiente", "siguiente", t("nivel_fin.siguiente"), { clase: " is-principal" }))}
      </div>
    </div>`;
  }

  // ---------- la coreografía (t en segundos) ----------
  // 0–0,35 llegan rodillos, plano y pila · 0,25–1,25 el cronómetro cuenta hasta tu tiempo · 1,3 golpe (con mejora, los
  // rodillos se vuelven amarillos y suena el récord) · 1,35 la ficha del trofeo · 1,55 las estrellas, una a una
  const L = { cuentaIni: 0.25, cuentaFin: 1.25, golpe: 1.3, ficha: 1.35, estrellas: 1.55, dEstrella: 0.16, fin: 2.1 };

  function pintar(s, t) {
    const { q, D } = s;
    q.cosas.forEach((c, k) => {
      const p = salida(prog(t, 0.03 * k, 0.3 + 0.03 * k));
      c.style.opacity = p.toFixed(3);
      c.style.transform = p >= 1 ? "" : `translateY(${(-26 * (1 - p)).toFixed(1)}px)`;
    });
    const v = D.T * salida(prog(t, L.cuentaIni, L.cuentaFin));
    q.tiras.forEach(([tira, pt]) => { tira.style.transform = `translateY(${(-posicion(pt, v) * ALTO).toFixed(2)}px)`; });
    const golpe = latido(t, L.golpe, 0.32, 0.07);
    q.horometro.style.transform = golpe ? `scale(${(1 + golpe).toFixed(4)})` : "";
    q.raiz.classList.toggle("is-mejora", D.mejora && t >= L.golpe);
    // la ficha: con mejora se estampa (grande → su sitio) con rayos y chispas; sin mejora, aparece
    const pf = prog(t, L.ficha, L.ficha + 0.28);
    if (D.mejora) {
      q.ficha.style.opacity = pf > 0 ? "1" : "0";
      q.ficha.style.transform = pf >= 1 ? "" : `scale(${lerp(1.7, 1, salida(pf)).toFixed(3)})`;
      q.ficha.classList.toggle("is-estalla", t >= L.ficha);
    } else {
      q.ficha.style.opacity = salida(pf).toFixed(3);
      q.ficha.style.transform = pf >= 1 ? "" : `translateY(${(12 * (1 - salida(pf))).toFixed(1)}px)`;
    }
    q.estrellas.forEach((e, i) => {
      const a = L.estrellas + i * L.dEstrella, p = prog(t, a, a + 0.22);
      const ganada = i < D.estrellas;
      e.style.opacity = ganada ? (p > 0 ? "1" : "0") : salida(p).toFixed(3);
      e.style.transform = !ganada || p >= 1 ? "" : `scale(${lerp(1.8, 1, salida(p)).toFixed(3)})`;
    });
    const pp = salida(prog(t, 0.08, 0.45));
    q.plano.style.opacity = pp.toFixed(3);
    q.plano.style.transform = pp >= 1 ? "" : `translateY(${(30 * (1 - pp)).toFixed(1)}px)`;
    const pl = salida(prog(t, 0, 0.3));
    q.pila.style.opacity = pl.toFixed(3);
    q.pila.style.transform = pl >= 1 ? "" : `translateY(${(60 * (1 - pl)).toFixed(1)}px)`;
    s.brillo = 1 - prog(t, L.golpe, L.golpe + 0.7);
    if (t < L.golpe) s.brillo = 0;
  }

  const ESTADO = new WeakMap();
  // el foco que llega sin dedo (Tab, ↑ ↓, o el que pone ui.js al abrir) baja su fila; se mira también en cada cuadro
  function seguirFoco(el, s) {
    const act = document.activeElement;
    if (act === s.focoVisto) return;
    s.focoVisto = act;
    const f = act && el.contains(act) && act.closest(".nv-pf-fila");
    if (f && f.dataset.lugar !== "0" && performance.now() - s.ultimoPuntero > 600 && s.girarA) s.girarA(f.dataset.grupo, false);
  }

  function montar(el, h, capa) {
    const estado = capa || {};
    const D = datos(h, estado);
    const q = {
      raiz: el, horometro: el.querySelector(".nv-pf-horometro"), ficha: el.querySelector(".nv-pf-ficha"),
      estrellas: [...el.querySelectorAll(".nv-pf-estrella")], plano: el.querySelector(".nv-pf-plano"), pila: el.querySelector(".nv-pf-pila"),
    };
    q.cosas = [...el.querySelectorAll(".nv-pf-rodillo, .nv-pf-sep")];
    let k = 0;
    q.tiras = [];
    el.querySelectorAll(".nv-pf-rodillo .nv-pf-tira").forEach((tira) => {
      while (k < D.partes.length && D.partes[k].s != null) k++;
      if (k < D.partes.length) q.tiras.push([tira, D.partes[k++]]);
    });
    const primera = !estado.nvVisto;
    estado.nvVisto = true;
    const s = { el, h, D, q, t0: null, hecho: false, ev: [], tic: 0, relojes: [], memo: {}, brillo: 0, ultimoPuntero: -1e9, focoVisto: null, girarA: null };
    ESTADO.set(el, s);

    const anima = primera && !h.sinMovimiento();
    if (anima) {
      if (D.mejora) s.ev.push({ t: L.golpe, fn: () => h.sonar("record") });
      for (let i = 0; i < D.estrellas; i++) s.ev.push({ t: L.estrellas + i * L.dEstrella, fn: () => h.sonar("estrella", i) });
      pintar(s, 0);
    } else {
      s.hecho = true;
      el.classList.add("sin-chispas");
      pintar(s, L.fin + 1);
      s.brillo = 0;
      if (primera) { // sin movimiento, la primera vez: los mismos sonidos, sin coreografía
        const en = (ms, fn) => s.relojes.push(setTimeout(fn, ms));
        if (D.mejora) en(0, () => h.sonar("record"));
        for (let i = 0; i < D.estrellas; i++) en(250 + 150 * i, () => h.sonar("estrella", i));
      }
    }
    // tocar el fondo mientras corre la coreografía la salta al final (sin los sonidos que faltaban)
    const saltar = () => { if (s.hecho) return; s.ev.forEach((e) => { e.hecho = true; }); s.hecho = true; el.classList.add("sin-chispas"); pintar(s, L.fin + 1); s.brillo = 0; };

    // la pila (como en la pausa): tocar la fila difuminada la baja; también la rueda, deslizar en vertical o ↑ ↓
    const nitida = () => (ORDEN.includes(estado.nvNitida) ? estado.nvNitida : "seguir");
    const girarA = (grupo, sonar = true) => {
      if (!ORDEN.includes(grupo) || grupo === nitida()) return false;
      estado.nvNitida = grupo;
      colocar(el, grupo);
      if (sonar) h.sonar("pestana");
      return true;
    };
    const girar = () => girarA(ORDEN[(ORDEN.indexOf(nitida()) + 1) % ORDEN.length]);
    s.girarA = girarA;
    const enfocarFila = () => {
      const b = el.querySelector(`.nv-pf-fila[data-lugar="0"] [data-accion="${focoDe(nitida(), D.sig)}"]`);
      if (b) { try { b.focus({ preventScroll: true }); } catch (e) { b.focus(); } }
    };
    let arrastre = -1e9, ruedaHasta = 0, inicio = null;
    const alBajar = (e) => {
      s.ultimoPuntero = performance.now();
      inicio = { x: e.clientX, y: e.clientY, id: e.pointerId };
      if (!(e.target.closest && e.target.closest("button"))) saltar();
    };
    const alSoltar = (e) => {
      if (!inicio || e.pointerId !== inicio.id) return;
      const dx = e.clientX - inicio.x, dy = e.clientY - inicio.y;
      inicio = null;
      if (Math.abs(dy) > 40 && Math.abs(dy) > Math.abs(dx) * 1.2) { arrastre = performance.now(); girar(); }
    };
    const alCancelar = () => { inicio = null; };
    // antes que el despacho de ui.js: tocar la fila difuminada solo la baja; con teclado (detail 0) el foco ya la bajó
    const alClic = (e) => {
      if (performance.now() - arrastre < 400) { e.preventDefault(); e.stopPropagation(); return; }
      const b = e.target.closest && e.target.closest("button"), f = b && b.closest(".nv-pf-fila");
      if (!b || !f) return;
      if (f.dataset.lugar !== "0" && e.detail !== 0) { e.preventDefault(); e.stopPropagation(); girarA(f.dataset.grupo); }
    };
    const alFoco = () => seguirFoco(el, s);
    const alRueda = (e) => {
      e.preventDefault();
      const ahora = performance.now();
      if (ahora < ruedaHasta || Math.abs(e.deltaY) < 8) return;
      ruedaHasta = ahora + 280;
      girar();
    };
    const alTecla = (e) => {
      if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
      if (e.metaKey || e.ctrlKey || e.altKey || !h.E.capa || h.E.capa.tipo !== "practica-fin" || !el.isConnected) return;
      e.preventDefault();
      saltar();
      if (girar()) enfocarFila();
    };
    el.addEventListener("pointerdown", alBajar);
    el.addEventListener("pointerup", alSoltar);
    el.addEventListener("pointercancel", alCancelar);
    el.addEventListener("click", alClic, true);
    el.addEventListener("focusin", alFoco);
    el.addEventListener("wheel", alRueda, { passive: false });
    addEventListener("keydown", alTecla);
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
      s.relojes.forEach(clearTimeout);
      ESTADO.delete(el);
    };
  }

  function cuadro(el, h, ahora) {
    const s = ESTADO.get(el);
    if (!s) return;
    seguirFoco(el, s);
    if (!s.hecho) {
      if (s.t0 == null) s.t0 = ahora;
      const t = (ahora - s.t0) / 1000;
      pintar(s, Math.min(t, L.fin));
      for (const e of s.ev) if (!e.hecho && t >= e.t) { e.hecho = true; e.fn(); }
      if (s.D.T > 0 && t > L.cuentaIni && t < L.cuentaFin && ahora - s.tic > 70) { s.tic = ahora; h.sonar("punto"); }
      if (t >= L.fin) s.hecho = true;
    }
    if (s.fallo) return; // si el plano falló una vez, queda el blueprint vacío
    try { pintarFigura(el.querySelector(".nv-pf-figura"), h, s.memo, s.brillo || 0); } catch (e) { s.fallo = true; console.error("ui/nueva/practicafin · plano", e); }
  }

  N.capas["practica-fin"] = { html, montar, cuadro };
})();
