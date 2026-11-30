// ui/ui.js · Slapjam #3 · rama edificio («Arriba el gancho»). La interfaz HTML encima del lienzo, y el director del juego.
// Aquí no se diseña nada: cada pantalla es el HTML de ui/kit.html con sus clases tal cual (el kit de Antigravity: ui/kit.css,
// ui/iconos.svg y ui/arte/), llenado con los textos de I18N y los datos de PROGRESO y RANKING. ui/montaje.css solo coloca.
// Es JUEGO.director (CONTRATOS.md): el motor solo avisa y aquí se lleva el flujo: pantallas, rondas con vidas, práctica, paso
// de nivel con la cortina del kit, pausa, pistas y solución, fin de ronda, ranking, ajustes, música y accesibilidad.
// El único botón del juego sigue siendo cualquier toque en el lienzo (o Espacio / Intro con el foco en él): juego.js no cuenta
// lo que cae en botones, campos o dentro de [data-ui], y las pantallas y paneles de aquí llevan [data-ui].
// La partida va sin palabras (regla #44): HUD, gesto, sellos y mirar son piezas del kit con icono; los textos quedan en
// aria-label y en la región viva para el lector de pantalla.
// Con ?constructor=1 o ?desnudo=1 (window.DESNUDO, lo pone index.html) no monta nada: queda el juego de siempre.
(() => {
  "use strict";

  const raiz = document.getElementById("ui");
  if (!raiz) return;
  if (window.DESNUDO) { raiz.remove(); return; }
  const J = window.JUEGO;
  const lienzo = document.getElementById("juego");
  if (!J || !lienzo || typeof J.on !== "function") {
    console.error("ui/ui.js: hace falta juego.js con eventos (JUEGO.on); el juego queda sin interfaz");
    raiz.remove();
    return;
  }

  // ---------- los demás módulos (cualquiera puede faltar) ----------
  const P = () => window.PROGRESO || null;
  const I = () => window.I18N || null;
  const R = () => window.RANKING || null;
  const NV = () => window.UI_NUEVA || null; // la interfaz nueva (ui/nueva/, contrato en ui/nueva/CONTRATO.md)
  const ORDEN = ["muyfacil", "easy", "normal", "dificil", "leyenda"];
  const RESPALDO = { // CONTRATOS.md, «Puntos y vidas», por si falta progreso.js
    vidas: { muyfacil: 5, easy: 5, normal: 4, dificil: 3, leyenda: 3 }, mult: { muyfacil: 0.5, easy: 1, normal: 2, dificil: 3, leyenda: 5 },
    puntos: { nivel: 1000, vida: 400, tiempo: 3000, pista: 150, solucion: 500, control: 1000 },
  };
  const vidasDe = (id) => ((P() && P().VIDAS) || RESPALDO.vidas)[id] || 3;
  const multDe = (id) => ((P() && P().MULT) || RESPALDO.mult)[id] || 1;
  const coste = (k) => ((P() && P().PUNTOS) || RESPALDO.puntos)[k] || 0;
  const MAX_NOMBRE = () => (R() && R().MAX_NOMBRE) || (P() && P().MAX_NOMBRE) || 14;

  function t(clave, datos) { const i = I(); try { return i ? i.t(clave, datos) : clave; } catch (e) { return clave; } }
  function num(n) { const i = I(); try { return i ? i.numero(n) : String(n); } catch (e) { return String(n); } }
  function reloj(ms, decimas = false) { // m:ss (con décimas si se pide), con el separador del idioma
    const i = I();
    if (i && typeof i.tiempo === "function") return i.tiempo(ms, { decimas });
    const s = Math.max(0, Math.floor((ms || 0) / 1000));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  }
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  function frase(s) { // «ARRIBA EL GANCHO» → «Arriba el gancho»: así lo lee el lector de pantalla y así va en la pestaña
    const i = I(), loc = (i && i.locale) || "es";
    if (String(s) !== String(s).toLocaleUpperCase(loc)) return String(s); // «Headache Ball» ya viene escrito como va
    try { const m = String(s).toLocaleLowerCase(loc); return m.charAt(0).toLocaleUpperCase(loc) + m.slice(1); } catch (e) { return String(s); }
  }
  // un icono de la hoja de Antigravity (clase y estilo, cuando el kit los pone así)
  const ico = (id, clase = "", estilo = "") =>
    `<svg class="ui-icono${clase ? " " + clase : ""}"${estilo ? ` style="${estilo}"` : ""} aria-hidden="true"><use href="ui/iconos.svg#i-${id}"/></svg>`;
  const arte = (nombre) => `ui/arte/${nombre}.svg`;
  function sonar(nombre, valor) {
    const s = window.SONIDO;
    if (!s || typeof s.ui !== "function") return false;
    try { return s.ui(nombre, valor); } catch (e) { return false; }
  }
  function vibrar(patron) { const p = P(); try { return p ? p.vibrar(patron) : false; } catch (e) { return false; } }
  function musica(seccion, k) {
    const m = window.MUSICA;
    if (m && typeof m.poner === "function") { try { m.poner(seccion, k); } catch (e) { console.error("ui.js · música", e); } }
  }
  function infoSeccion(id) {
    const p = P();
    if (p && typeof p.infoSeccion === "function") return p.infoSeccion(id);
    const s = (J.SECCIONES || []).find((x) => x.id === id);
    return s ? { id, desde: s.desde, n: s.n } : { id, desde: -1, n: 0 };
  }
  const sinMovimiento = () => raiz.classList.contains("acc-sin-movimiento")
    || !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

  // ---------- estado de la interfaz ----------
  const E = {
    pantalla: null,   // portada · secciones · niveles · juego · fin · ajustes · ranking
    capa: null,       // encima de la pantalla: { tipo: pausa | confirmar | practica-fin (nivel ganado) | vistazo | como, … }
    seccion: "easy",  // la sección que se mira o se juega
    modo: null,       // en partida: "ronda" (ya no hay práctica: todo nivel se juega en ronda, 29 nov 2026)
    recorrido: 0,     // el recorrido del mapa antes de cada nivel (capa vistazo): 1 subiendo, −1 bajando, 0 quieto
    k: 0,             // el nivel dentro de la sección
    fase: "espera",   // de la partida: espera (antes del primer pulso) · juego · fin (ganó o perdió: espera la cortina)
    volver: null,     // a dónde vuelven Ajustes y Ranking: { pantalla, foco }
    pestana: "general",
    fin: null,        // el desglose de PROGRESO.terminarRonda()
    finSonado: false, // los sonidos del fin de ronda suenan una vez (repintar por idioma no los repite)
    enviado: null,    // tras subir al ranking: { puesto, pendiente }
    verComo: false,   // la portada enseña «Cómo se juega» (la primera vez, siempre)
    recien: null,     // sección recién abierta: chispas al volver a Secciones
    paso: null,       // el paso por Aventura antes de un nivel: { seccion, k } (pasarPorAventura)
    mirar: 0,         // 1 mirando arriba, −1 abajo, 0 quieto
    mirarPor: null,   // "puntero" | "teclado"
    focoCapa: null,   // dónde estaba el foco al abrir una capa
    gestoAprendido: false, // el gesto de «mantén» deja de salir tras el primer acierto (una unión o un nivel ganado)
  };

  // ---------- fuera del escenario: el aviso de girar el móvil y la sonda de las zonas seguras ----------
  // ui-girar cubre toda la ventana (no solo el lienzo, que apaisado queda diminuto): va en su propia capa .ui, escalada para
  // que la tarjeta del kit quepa en el lado corto. Su CSS solo la muestra con el móvil apaisado (pointer: coarse).
  const girar = crear(`<div class="ui mo-girar" data-ui></div>`);
  const sonda = crear(`<div class="mo-sonda-segura" aria-hidden="true"></div>`);
  document.body.append(girar, sonda);
  for (const c of document.documentElement.classList) if (c.startsWith("acc-")) girar.classList.add(c);

  // ---------- el escenario: 720 × 1280 encima del lienzo, a su misma escala (ajustar() de juego.js) ----------
  // y los márgenes de env(safe-area-inset-*): solo lo que la muesca o la barra del sistema tapan del lienzo, en unidades del
  // escenario (en casi todos los móviles el lienzo ya queda dentro y no hace falta nada)
  function escalar() {
    const r = lienzo.getBoundingClientRect(), e = (r.width || 720) / 720;
    raiz.style.setProperty("--ui-escala", String(e));
    const cs = getComputedStyle(sonda), px = (v) => parseFloat(v) || 0;
    const seg = {
      arr: Math.max(0, px(cs.paddingTop) - r.top), aba: Math.max(0, px(cs.paddingBottom) - (innerHeight - r.bottom)),
      izq: Math.max(0, px(cs.paddingLeft) - r.left), der: Math.max(0, px(cs.paddingRight) - (innerWidth - r.right)),
    };
    let alguno = false;
    for (const [k, v] of Object.entries(seg)) { raiz.style.setProperty(`--mo-seg-${k}`, `${Math.ceil(v / e)}px`); if (v > 0) alguno = true; }
    raiz.classList.toggle("mo-seguro", alguno);
    const eg = Math.max(0.25, Math.min(innerWidth, innerHeight) / 720);
    girar.style.setProperty("--mo-girar-escala", String(eg));
    girar.style.width = `${innerWidth / eg}px`;
    girar.style.height = `${innerHeight / eg}px`;
  }
  addEventListener("resize", escalar);
  if (window.ResizeObserver) new ResizeObserver(escalar).observe(lienzo);

  raiz.innerHTML = `
    <div class="mo-avisos" role="status" aria-live="polite"></div>
    <div class="mo-oculto" aria-live="assertive" data-voz></div>
    <div class="ui-cortina-transicion" data-ui aria-hidden="true"></div>`;
  const cajaAvisos = raiz.querySelector(".mo-avisos");
  const voz = raiz.querySelector("[data-voz]");
  const cortina = raiz.querySelector(".ui-cortina-transicion");
  let pantallaEl = null, capaEl = null;

  // una imagen de ui/arte/ que no carga deja ver su respaldo (el icono), como en ui/kit.html
  raiz.addEventListener("error", (e) => { if (e.target && e.target.tagName === "IMG") e.target.classList.add("is-ausente"); }, true);

  function crear(html) { const tpl = document.createElement("template"); tpl.innerHTML = html.trim(); return tpl.content.firstElementChild; }

  // ---------- piezas del kit (el HTML de ui/kit.html con los textos de I18N) ----------
  const attrs = (o) => Object.entries(o).filter(([, v]) => v != null && v !== false).map(([k, v]) => (v === true ? ` ${k}` : ` ${k}="${esc(v)}"`)).join("");
  // ui-boton: clase = variante y tamaño del kit (--primario --g --ancho, --secundario --m, --peligro, --fantasma --p)
  const boton = ({ accion, valor, texto, icono, clase = "ui-boton--secundario ui-boton--m", estilo, aria, sonido, foco, extra = {} }) =>
    `<button type="button" class="ui-boton ${clase}"${attrs({ style: estilo, "data-accion": accion, "data-valor": valor, "aria-label": aria, "data-sonido": sonido, "data-foco": foco, ...extra })}>${icono ? ico(icono) : ""}<span class="ui-boton__texto">${esc(texto)}</span></button>`;
  const botonIcono = ({ accion, valor, icono, aria, clase = "ui-boton-icono--m", sonido, foco, extra = {} }) =>
    `<button type="button" class="ui-boton-icono ${clase}"${attrs({ "data-accion": accion, "data-valor": valor, "aria-label": aria, "data-sonido": sonido, "data-foco": foco, ...extra })}>${ico(icono)}</button>`;
  const cabecera = (centro, derecha = "", estilo) => `
      <header class="ui-cabecera-pantalla"${estilo ? ` style="${estilo}"` : ""}>
        ${botonIcono({ accion: "atras", icono: "atras", aria: t("comun.volver"), sonido: "atras" })}
        <div class="ui-cabecera-pantalla__centro">${centro}</div>
        ${derecha}
      </header>`;
  const tituloPantalla = (texto) => `<h2 class="ui-titulo ui-titulo--pantalla">${esc(texto)}</h2>`;
  function htmlEstrellas(n, { g = false, aria = true } = {}) {
    let h = "";
    for (let i = 0; i < 3; i++) {
      const ganada = i < n, orden = g ? ` style="--orden:${i}"` : "";
      h += `<span class="ui-estrella ${ganada ? "is-ganada" : "is-vacia"}"${orden}>${ico(ganada ? "estrella" : "estrella-vacia")}</span>`;
    }
    const etiqueta = aria ? ` role="img" aria-label="${esc(t("seccion.estrellas", { n }))}"` : ' aria-hidden="true"';
    return g ? `<div class="ui-estrellas ui-estrellas--g${E.finSonado ? "" : " is-estampando"}"${etiqueta}>${h}</div>`
      : `<span class="ui-estrellas ui-estrellas--p"${etiqueta}>${h}</span>`;
  }
  const cables = `<div class="ui-panel-cables" aria-hidden="true"><span class="ui-cable"></span><span class="ui-cable"></span></div>`;
  const remache = `<span class="ui-remache" aria-hidden="true"></span>`;
  const estrellasTexto = (n) => `${num(n)} / ${num(3)} ★`; // como en kit.html («11 / 30 ★»)
  function htmlVidas(vidas, total, romper = -1) { // romper: la vida que se rompe al pintarse (la que se cobró al recargar)
    let h = "";
    for (let i = 0; i < total; i++) {
      h += i < vidas ? `<span class="ui-vida">${ico("vida")}</span>`
        : i === romper ? `<span class="ui-vida is-perdida">${ico("vida")}</span>`
          : `<span class="ui-vida is-vacia">${ico("vida-vacia")}</span>`;
    }
    return h;
  }
  // ui-vidas del kit fuera de la partida (al ofrecer «Continuar»): sin vidas (29 nov 2026) no se enseñan en ninguna parte
  // (PROGRESO deja ronda.vidas fija en vidasIni); con un progreso.js viejo (hayVidas sin false) sigue como antes
  const piezaVidas = (vidas, total, romper = -1) => (!P() || P().hayVidas === false ? "" :
    `<div class="ui-vidas${vidas === 1 && total > 1 ? " is-aviso" : ""}" role="img" aria-label="${esc(t("hud.vidas", { n: vidas }))}" data-vidas>${htmlVidas(vidas, total, romper)}</div>`);
  const ariaVidas = (n) => (!P() || P().hayVidas === false ? "" : ` · ${t("hud.vidas", { n })}`);

  // ---------- datos ----------
  function estrellasTotales() {
    const p = P();
    let n = 0, max = 0;
    for (const id of ORDEN) {
      if (infoSeccion(id).n <= 0) continue;
      max += 3;
      n += (p && p.secciones[id] && p.secciones[id].estrellas) || 0;
    }
    return { n, max: max || 3 };
  }
  function nivelesHechos(id, n) {
    const p = P(), s = p && p.secciones[id];
    if (!s) return 0;
    let c = 0;
    for (let k = 0; k < n; k++) if (s.niveles[k] != null) c++;
    return Math.max(c, s.completada ? n : 0);
  }
  const continuarRonda = () => { const p = P(); try { return p && p.continuar ? p.continuar() : null; } catch (e) { return null; } };
  // la primera sección con niveles (Muy fácil; mientras esté vacía, Fácil): ahí empieza quien juega por primera vez
  const primeraSeccion = () => ORDEN.find((id) => infoSeccion(id).n > 0) || "easy";
  // sin nada guardado (ni ronda a medias, ni niveles superados, ni rondas): «Jugar» lleva directo a su nivel 1
  function sinProgreso() {
    const p = P();
    if (!p || p.ronda) return false;
    return ORDEN.every((id) => {
      const s = p.secciones[id];
      return !s || (!s.completada && !s.rondas && !(s.alcanzado > 0) && !(s.niveles || []).some((x) => x != null));
    });
  }
  // sin vidas (pedido del usuario, 29 nov 2026: «retiremos las vidas del juego»): la interfaz no las enseña nunca. Con el motor
  // nuevo (PROGRESO.hayVidas === false) cada fallo se apunta en PROGRESO (cuenta para las estrellas); con el de antes no se le
  // avisa, para que no cobre vidas que ya no se ven
  const apuntaFallos = () => { const p = P(); return !!(p && p.hayVidas === false && typeof p.nivelPerdido === "function"); };
  // la vida cobrada al recargar con un nivel en juego (PROGRESO.abandono): se ve romperse una vez, en la portada (sin vidas, nunca)
  let vidaPorRomper = !!(P() && P().abandono && P().hayVidas !== false);

  // =====================================================================================================================
  // PANTALLAS (las 9 de ui/kit.html: portada, secciones, niveles, partida, pausa, fin de ronda, sin vidas, ajustes, ranking)
  // =====================================================================================================================

  // ---------- 1 · portada ----------
  function htmlComo() {
    const v = (n, icono, clave) => `
          <article class="ui-vineta" role="listitem">
            <span class="ui-vineta__paso">${num(n)}</span>
            <div class="ui-vineta__dibujo">${ico(icono)}</div>
            <div class="ui-vineta__titulo">${esc(t(clave))}</div>
          </article>`;
    return `
        <div class="ui-como-jugar" role="list" aria-label="${esc(t("como.titulo"))}">
          ${v(1, "mantener", "como.mantener")}${v(2, "soltar", "como.soltar")}${v(3, "toque", "como.toque")}
        </div>`;
  }
  // el título del kit en dos líneas; el lector de pantalla lo oye entero, como frase y con la voz del español (es el nombre)
  function htmlTitulo() {
    const titulo = t("juego.titulo"), i = titulo.indexOf(" ");
    const visible = i > 0 ? `${esc(titulo.slice(0, i))}<br>${esc(titulo.slice(i + 1))}` : esc(titulo);
    const es = I() && I().TEXTOS && I().TEXTOS.es && I().TEXTOS.es["juego.titulo"] === titulo;
    return `<h1 class="ui-titulo ui-titulo--portada"><span aria-hidden="true">${visible}</span><span class="mo-oculto"${es ? ' lang="es"' : ""}>${esc(frase(titulo))}</span></h1>`;
  }
  function htmlPortada() {
    const p = P(), est = estrellasTotales(), cont = continuarRonda();
    const silencio = !!(p && p.ajustes.silencio);
    const primera = !!(p && !p.vistoComo);
    const verComo = primera || E.verComo;
    const detalle = cont ? t("portada.continuar_detalle", { seccion: cont.seccion, n: cont.k + 1 }) : "";
    // al ofrecer «Continuar», las vidas que quedan a la vista (sin sorpresas si se cobró una al recargar)
    const vidas = cont ? piezaVidas(cont.vidas, Math.max(cont.vidas, vidasDe(cont.seccion)), vidaPorRomper ? cont.vidas : -1) : "";
    return `
    <div class="ui-pantalla ui-pantalla--cielo" data-ui style="justify-content: space-between; align-items: center;">
      <img class="ui-decor-nube ui-decor-nube--1" src="${arte("nube-1")}" alt="">
      <img class="ui-decor-nube ui-decor-nube--2" src="${arte("nube-2")}" alt="">
      <img class="ui-decor-silueta" src="${arte("grua-silueta")}" alt="">

      <div class="ui-fila ui-fila--entre" style="width:100%;">
        <span class="ui-chip ui-chip--marca" role="img" aria-label="${esc(`${t("ronda.estrellas")}: ${num(est.n)} / ${num(est.max)}`)}">${ico("estrella")} ${num(est.n)} / ${num(est.max)}</span>
        <div class="ui-fila">
          ${botonIcono({ accion: "sonido", icono: silencio ? "sonido-off" : "sonido", aria: t("ajustes.sonido"), clase: `ui-boton-icono--p ${silencio ? "is-apagado" : "is-activo"}`, sonido: "interruptor", extra: { "aria-pressed": String(!silencio) } })}
          ${botonIcono({ accion: "idioma", icono: "idioma", aria: t("ajustes.idioma"), clase: "ui-boton-icono--p" })}
        </div>
      </div>

      <div class="ui-pila" style="align-items: center; text-align: center; gap: 14px;">
        <div class="ui-emblema-caja">
          <img class="ui-arte-emblema" src="${arte("emblema")}" alt="">
          <div class="ui-emblema-respaldo">${ico("gancho", "", "font-size:120px;--i-relleno:var(--c-franja);")}</div>
        </div>
        ${htmlTitulo()}
        <p class="ui-subtitulo ui-subtitulo--placa">${esc(t("juego.lema"))}</p>
      </div>
      ${verComo ? htmlComo() : ""}
      <div class="ui-pila" style="width:100%; padding-bottom: 18px;">
        ${cont ? `<div class="ui-fila ui-fila--centro"><span class="ui-chip ui-chip--tema">${ico("bandera")} ${esc(detalle)}</span>${vidas}</div>` : ""}
        ${cont
          ? boton({ accion: "seguir", texto: t("portada.continuar"), icono: "continuar", clase: "ui-boton--primario ui-boton--g ui-boton--ancho", aria: `${t("portada.continuar")} · ${detalle}${ariaVidas(cont.vidas)}`, foco: true })
          : boton({ accion: "jugar", texto: t("portada.jugar"), icono: "jugar", clase: "ui-boton--primario ui-boton--g ui-boton--ancho", foco: true })}
        ${cont ? boton({ accion: "jugar", texto: t("portada.secciones"), icono: "grua", clase: "ui-boton--secundario ui-boton--m ui-boton--ancho" }) : ""}
        <div class="ui-fila">
          ${boton({ accion: "ranking", texto: t("portada.ranking"), icono: "ranking", estilo: "flex:1 1 auto" })}
          ${boton({ accion: "ajustes", texto: t("portada.ajustes"), icono: "ajustes", estilo: "flex:1 1 auto" })}
        </div>
        <div class="ui-fila ui-fila--centro">
          ${boton({ accion: "como", texto: verComo ? t("como.entendido") : t("portada.como"), icono: verComo ? "check" : "info", clase: "ui-boton--fantasma ui-boton--p", extra: { "aria-expanded": String(verComo) } })}
        </div>
      </div>
    </div>`;
  }

  // ---------- 2 · secciones ----------
  const RESPALDO_SECCION = { muyfacil: "estrella", easy: "vida", normal: "grua", dificil: "bloque", leyenda: "trofeo" };
  function tarjetaSeccion(id, foco = false) {
    const p = P(), s = p && p.secciones[id], info = infoSeccion(id), n = info.n;
    const abierta = !!(s && s.desbloqueada && n > 0);
    const nombre = t("seccion." + id);
    const emblema = `
          <span class="ui-tarjeta-seccion__emblema ui-emblema-caja">
            <img src="${arte("seccion-" + id)}" alt="">
            <span class="ui-emblema-respaldo">${ico(RESPALDO_SECCION[id])}</span>
          </span>`;
    if (!abierta && s && s.desbloqueada) {
      // abierta en el progreso pero sin niveles cargados (falta su niveles-*.js): el estado «próximamente» del kit, sin candado
      // (no hay clave «Próximamente» en i18n: el chip dice «Bloqueada» y debajo va el lema de la sección)
      return `
        <button type="button" class="ui-tarjeta-seccion is-proximamente" data-seccion="${id}" aria-disabled="true" data-accion="seccion-bloqueada" data-valor="${id}" data-sonido="bloqueado" aria-label="${esc(`${nombre}. ${t("seccion.proximamente")}. ${t(`seccion.${id}.lema`)}`)}">
          ${emblema}
          <span class="ui-tarjeta-seccion__info">
            <span class="ui-tarjeta-seccion__cabecera">
              <span class="ui-tarjeta-seccion__nombre">${esc(nombre)}</span>
              <span class="ui-chip ui-chip--concreto">${esc(t("seccion.proximamente"))}</span>
            </span>
            <span class="ui-tarjeta-seccion__meta"><span>${esc(t(`seccion.${id}.lema`))}</span></span>
          </span>
          <span class="ui-tarjeta-seccion__estado">${ico(RESPALDO_SECCION[id])}</span>
        </button>`;
    }
    if (!abierta) {
      const previa = ORDEN[ORDEN.indexOf(id) - 1];
      const req = previa ? t("seccion.requisito", { seccion: previa }) : t("seccion.bloqueada");
      return `
        <button type="button" class="ui-tarjeta-seccion is-bloqueada" data-seccion="${id}" aria-disabled="true" data-accion="seccion-bloqueada" data-valor="${id}" data-sonido="bloqueado" aria-label="${esc(`${nombre}. ${t("seccion.bloqueada")}. ${req}`)}">
          ${emblema}
          <span class="ui-tarjeta-seccion__info">
            <span class="ui-tarjeta-seccion__cabecera">
              <span class="ui-tarjeta-seccion__nombre">${esc(nombre)}</span>
              <span class="ui-chip ui-chip--concreto">${esc(t("seccion.bloqueada"))}</span>
            </span>
            <span class="ui-tarjeta-seccion__requisito">${ico("candado", "ui-candado")} ${esc(req)}</span>
          </span>
          <span class="ui-tarjeta-seccion__estado">${ico("candado", "ui-candado")}</span>
        </button>`;
    }
    const completa = !!s.completada, hechos = nivelesHechos(id, n), avance = n ? Math.round((100 * hechos) / n) : 0;
    // PULIDO.md 2.3: la recién abierta entra un momento con .is-bloqueada; celebrarDesbloqueo() la abre con chispas
    const recien = E.recien === id;
    const marca = s.mejor ? t("seccion.mejor", { puntos: s.mejor.puntos }) : t("seccion.sin_marca");
    const estado = completa ? t("seccion.completada") : t("seccion.disponible");
    return `
        <button type="button" class="ui-tarjeta-seccion ${recien ? "is-bloqueada" : completa ? "is-completada" : "is-disponible"}" data-seccion="${id}" data-accion="seccion" data-valor="${id}"${foco ? " data-foco" : ""} aria-label="${esc(`${nombre}. ${estado}. ${t("seccion.progreso", { n: hechos, total: n })}. ${marca}. ${t("seccion.estrellas", { n: s.estrellas || 0 })}`)}">
          ${emblema}
          <span class="ui-tarjeta-seccion__info">
            <span class="ui-tarjeta-seccion__cabecera">
              <span class="ui-tarjeta-seccion__nombre">${esc(nombre)}</span>
              <span class="ui-chip ${completa ? "ui-chip--bien" : "ui-chip--tema"}">${esc(estado)}</span>
            </span>
            <span class="ui-progreso"><span class="ui-progreso__barra${completa ? " ui-progreso__barra--bien" : ""}" style="--avance:${avance}%"></span><span class="ui-progreso__etiqueta">${esc(t("seccion.progreso", { n: hechos, total: n }))}</span></span>
            <span class="ui-tarjeta-seccion__meta">
              <span class="ui-tarjeta-seccion__puntaje">${ico("trofeo")} ${esc(marca)}</span>
              <span>${estrellasTexto(s.estrellas || 0)}</span>
            </span>
          </span>
          <span class="ui-tarjeta-seccion__estado">${recien ? ico("candado", "ui-candado") : ico(completa ? "check" : "jugar")}</span>
        </button>`;
  }
  function htmlSecciones() {
    const est = estrellasTotales();
    // el foco entra en la última sección abierta (la que toca jugar), no en «volver»
    const p = P(), frente = [...ORDEN].reverse().find((id) => p && p.secciones[id] && p.secciones[id].desbloqueada && infoSeccion(id).n > 0);
    return `
    <div class="ui-pantalla ui-pantalla--cielo" data-ui>
      <img class="ui-decor-silueta" src="${arte("grua-silueta")}" alt="">
      ${cabecera(tituloPantalla(t("secciones.titulo")), `<span class="ui-chip ui-chip--marca" role="img" aria-label="${esc(`${t("ronda.estrellas")}: ${num(est.n)} / ${num(est.max)}`)}">${ico("estrella")} ${num(est.n)}</span>`)}
      <div class="ui-pila" style="gap:18px;">
        ${ORDEN.map((id) => tarjetaSeccion(id, id === frente)).join("")}
      </div>
    </div>`;
  }

  // ---------- 3 · niveles de una sección ----------
  function baldosa(id, k) {
    const p = P();
    const estado = p ? p.estadoNivel(id, k) : (k === 0 ? "disponible" : "bloqueado");
    const nombre = t("nivel.n", { n: k + 1 });
    if (estado === "bloqueado") {
      return `<button type="button" class="ui-nivel is-bloqueado" aria-disabled="true" data-accion="nivel-bloqueado" data-valor="${k}" data-sonido="bloqueado" aria-label="${esc(`${nombre}. ${t("nivel.bloqueado")}`)}"><span class="ui-nivel__etiqueta">${esc(t("nivel.bloqueado"))}</span><span class="ui-nivel__numero">${num(k + 1)}</span>${ico("candado", "ui-candado")}</button>`;
    }
    const clase = { completado: "is-completado", actual: "is-actual", disponible: "is-disponible" }[estado] || "is-disponible";
    const etiqueta = { completado: t("nivel.completado"), actual: t("nivel.actual"), disponible: t("nv.av.sin_superar") }[estado] || "";
    const n = p ? p.estrellasNivel(id, k) : 0;
    const mejor = p && p.secciones[id] && p.secciones[id].niveles[k];
    const aria = [nombre, etiqueta, t("seccion.estrellas", { n }), mejor ? t("nivel.mejor_tiempo", { t: reloj(mejor, true) }) : "",
      estado === "actual" ? t("portada.continuar") : t("nv.av.jugar")].filter(Boolean).join(". ");
    return `<button type="button" class="ui-nivel ${clase}" data-accion="${estado === "actual" ? "seguir" : "nivel"}" data-valor="${k}" aria-label="${esc(aria)}"><span class="ui-nivel__etiqueta">${esc(etiqueta)}</span><span class="ui-nivel__numero">${num(k + 1)}</span>${htmlEstrellas(n, { aria: false })}</button>`;
  }
  function htmlNiveles() {
    const id = E.seccion, p = P(), s = p && p.secciones[id], n = infoSeccion(id).n;
    const cont = continuarRonda(), enCurso = !!(cont && cont.seccion === id);
    const hechos = nivelesHechos(id, n), avance = n ? Math.round((100 * hechos) / n) : 0;
    const marca = s && s.mejor ? t("seccion.mejor", { puntos: s.mejor.puntos }) : t("seccion.sin_marca");
    return `
    <div class="ui-pantalla ui-pantalla--cielo" data-ui>
      <img class="ui-decor-silueta" src="${arte("grua-silueta")}" alt="">
      ${cabecera(`<span class="ui-chip ui-chip--tema" style="margin-bottom:6px;">${esc(t("seccion.multiplicador", { n: multDe(id) }))}</span>
        ${tituloPantalla(t("seccion." + id))}`,
        botonIcono({ accion: "ranking", valor: id, icono: "ranking", aria: t("portada.ranking") }))}
      <div class="ui-panel">
        <div class="ui-panel__franja ui-franja ui-franja--tema"></div>
        <div class="ui-panel__cuerpo" style="gap:12px;">
          <div class="ui-fila ui-fila--entre">
            <strong>${esc(marca)}</strong>
            <span class="ui-chip ui-chip--marca" role="img" aria-label="${esc(t("seccion.estrellas", { n: (s && s.estrellas) || 0 }))}">${estrellasTexto((s && s.estrellas) || 0)}</span>
          </div>
          <div class="ui-progreso"><div class="ui-progreso__barra" style="--avance:${avance}%"></div><span class="ui-progreso__etiqueta">${esc(t("seccion.progreso", { n: hechos, total: n }))}</span></div>
        </div>
      </div>
      <div class="ui-rejilla-niveles">
        ${Array.from({ length: n }, (_, k) => baldosa(id, k)).join("")}
      </div>
      <div class="ui-relleno"></div>
      ${P() && P().hayVidas === false ? "" : `<div class="ui-fila ui-fila--centro"><p class="ui-subtitulo">${esc(t("nivel.ronda_info", { n: vidasDe(id), total: n }))}</p></div>`}
      ${enCurso ? `<div class="ui-fila ui-fila--centro"><span class="ui-chip ui-chip--tema">${ico("bandera")} ${esc(t("nivel.n", { n: cont.k + 1 }))}</span>${piezaVidas(cont.vidas, Math.max(cont.vidas, vidasDe(id)))}</div>` : ""}
      ${enCurso
        ? boton({ accion: "seguir", texto: t("portada.continuar"), icono: "continuar", clase: "ui-boton--primario ui-boton--g ui-boton--ancho", foco: true, aria: `${t("portada.continuar")} · ${t("nivel.n", { n: cont.k + 1 })}${ariaVidas(cont.vidas)}` })
          + boton({ accion: "empezar-ronda", texto: t("nivel.empezar_ronda"), icono: "reiniciar", clase: "ui-boton--secundario ui-boton--m ui-boton--ancho" })
        : boton({ accion: "empezar-ronda", texto: t("nivel.empezar_ronda"), icono: "jugar", clase: "ui-boton--primario ui-boton--g ui-boton--ancho", foco: true })}
    </div>`;
  }

  // ---------- 4 · partida, sin palabras (regla #44): HUD con su botón de pausa, gesto, sellos y mirar con iconos ----------
  // Como el «Partida» de kit.html: la pausa es ui-pausa-boton en la esquina del HUD; ui-gesto a la izquierda y ui-mirar--iconos
  // a la derecha en la zona media; los sellos (ui-sello) salen arriba de esa zona, bajo el HUD.
  function htmlJuego() {
    return `
    <div class="ui-pantalla ui-pantalla--juego">
      <header class="ui-hud">
        <div class="ui-vidas" role="img" data-hud="vidas"></div>
        <div class="ui-crono ui-crono--ronda" role="timer" data-hud="crono">${ico("reloj")} <span></span></div>
        <div class="ui-marcador" role="img" data-hud="marcador">${ico("bloque")} <span></span></div>
        <div class="ui-puntos" role="img" data-hud="puntos">${ico("puntos")} <span></span></div>
        <button type="button" class="ui-pausa-boton" data-accion="pausa" data-sonido="abrir" aria-label="${esc(t("hud.pausa"))}" aria-keyshortcuts="P Escape">${ico("pausa")}</button>
      </header>
      <div class="ui-zona-juego-media">
        <div class="mo-sello" data-hud="sello"></div>
        <span class="ui-gesto ui-gesto--mantener" role="img" data-hud="gesto" aria-label="${esc(t("como.mantener"))}" hidden>${ico("mantener")}</span>
        <div class="ui-mirar ui-mirar--iconos" data-ui data-hud="mirar" role="group" aria-label="${esc(`${t("hud.mirar_arriba")} / ${t("hud.mirar_abajo")}`)}" hidden>
          <button type="button" class="ui-mirar__boton" data-mirar="1" aria-label="${esc(t("hud.mirar_arriba"))}" aria-keyshortcuts="ArrowUp">${ico("mirar-arriba")}<span>${esc(t("hud.mirar_arriba"))}</span></button>
          <button type="button" class="ui-mirar__boton" data-mirar="-1" aria-label="${esc(t("hud.mirar_abajo"))}" aria-keyshortcuts="ArrowDown">${ico("mirar-abajo")}<span>${esc(t("hud.mirar_abajo"))}</span></button>
        </div>
      </div>
    </div>`;
  }

  // ---------- 6 · fin de ronda ----------
  function htmlFinAcciones() {
    const d = E.fin;
    if (!d) return "";
    const puedeEnviar = d.rankeable && !E.enviado;
    const sig = d.desbloqueada && infoSeccion(d.desbloqueada).n > 0 ? d.desbloqueada : null;
    const irSig = (clase, estilo) => boton({ accion: "seccion", valor: sig, texto: t("ronda.siguiente_seccion", { seccion: sig }), icono: "siguiente", clase, estilo });
    const otra = (clase, estilo, foco) => boton({ accion: "otra-ronda", texto: t("ronda.otra"), icono: "reiniciar", clase, estilo, foco });
    const niveles = (clase, estilo) => boton({ accion: "niveles", texto: t("niveles.titulo"), icono: "atras", clase, estilo, sonido: "atras" });
    const G = "ui-boton--primario ui-boton--g ui-boton--ancho", M = "ui-boton--secundario ui-boton--m";
    let aviso = "";
    if (E.enviado) aviso = `<div class="ui-aviso ui-aviso--bien">${ico("ranking")}<span>${esc(E.enviado.pendiente || !E.enviado.puesto ? t("ronda.pendiente") : t("ronda.enviado", { n: E.enviado.puesto }))}</span></div>`;
    else if (!d.rankeable && (d.sinLimite || d.asistida)) aviso = `<div class="ui-aviso ui-aviso--marca">${ico("info")}<span>${esc(t("ronda.sin_ranking"))}</span></div>`;
    if (puedeEnviar) {
      const p = P();
      return `
            <label class="ui-campo">
              <span class="ui-campo__etiqueta">${esc(t("ronda.nombre"))}</span>
              <span class="ui-campo__caja">
                ${ico("usuario")}
                <input type="text" class="ui-campo__entrada" value="${esc((p && p.nombre) || "")}" maxlength="${MAX_NOMBRE()}" placeholder="${esc(t("ronda.nombre_ejemplo"))}" autocomplete="nickname" enterkeyhint="send" spellcheck="false" aria-describedby="mo-nombre-ayuda">
              </span>
              <span class="ui-campo__ayuda" id="mo-nombre-ayuda">${esc(t("ronda.nombre_ayuda", { n: MAX_NOMBRE() }))}</span>
            </label>
            ${boton({ accion: "enviar", texto: t("ronda.enviar"), icono: "ranking", clase: G, foco: true })}
            <div class="ui-fila">
              ${otra(M, "flex:1 1 auto")}
              ${sig ? irSig(M, "flex:1 1 auto") : niveles(M, "flex:1 1 auto")}
            </div>`;
    }
    // «Ranking» va como botón de icono del kit (como en Niveles): dentro del panel colgado la palabra larga se partía
    return `
            ${aviso}
            ${sig ? irSig(G) : otra(G, null, true)}
            <div class="ui-fila">
              ${sig ? otra(M, "flex:1 1 auto") : niveles(M, "flex:1 1 auto")}
              ${botonIcono({ accion: "ranking", valor: d.seccion, icono: "ranking", aria: t("portada.ranking") })}
            </div>`;
  }
  function htmlFin() {
    const d = E.fin;
    if (!d) return htmlPortada();
    const signo = (v) => (v < 0 ? `−${num(-v)}` : `+${num(v)}`);
    const fila = (texto, valor) => `<div class="ui-resultado__fila"><span>${esc(texto)}</span><span class="ui-resultado__valor">${valor}</span></div>`;
    const filas = [
      fila(`${t("ronda.niveles")} · ${num(d.niveles.n)}`, signo(d.niveles.puntos)),
      // sin vidas (29 nov 2026): en su lugar, los fallos («forma» y «plazo»; no restan puntos, cuentan para las estrellas)
      d.fallos ? fila(`${t("ronda.fallos")} · ${num(d.fallos.n || 0)}`, num(0)) : "",
      fila(t("ronda.tiempo"), signo(d.tiempo.puntos)),
      d.pistas.n ? fila(`${t("ronda.pistas")} · ${num(d.pistas.n)}`, signo(d.pistas.puntos)) : "",
      d.soluciones.n ? fila(`${t("ronda.soluciones")} · ${num(d.soluciones.n)}`, signo(d.soluciones.puntos)) : "",
      d.control && d.control.n ? fila(`${t("ronda.control")} · ${num(d.control.n)}`, signo(d.control.puntos)) : "",
      fila(t("ronda.tiempo_total"), esc(reloj(d.ms, true))),
    ].join("");
    const confeti = sinMovimiento() ? "" : `<div class="ui-confeti" aria-hidden="true">${'<span class="ui-confeti__pieza"></span>'.repeat(8)}</div>`;
    return `
    <div class="ui-pantalla ui-pantalla--cielo" data-ui style="justify-content: safe center; gap: 18px;">
      ${confeti}
      <div class="ui-pila" style="align-items: center; text-align: center; gap: 10px;">
        ${d.record ? `<span class="ui-insignia">${ico("trofeo")} ${esc(t("ronda.record"))}</span>` : ""}
        <h2 class="ui-titulo ui-titulo--portada" style="font-size:62px;">${esc(t("ronda.titulo"))}</h2>
        ${htmlEstrellas(d.estrellas, { g: true })}
      </div>
      <div class="ui-panel-colgado-envoltura">
        ${cables}
        <section class="ui-panel ui-panel--colgado" aria-labelledby="mo-fin-titulo">
          <div class="ui-panel__franja ui-franja"></div>
          <div class="ui-panel__cabecera">
            ${remache}
            <h3 class="ui-panel__titulo" id="mo-fin-titulo">${esc(`${t("seccion." + d.seccion)} · ${t("seccion.completada")}`)}</h3>
            ${remache}
          </div>
          <div class="ui-panel__cuerpo">
            <div class="ui-resultado">
              ${filas}
              <div class="ui-resultado__total${E.finSonado ? "" : " is-animando"}">
                <span>${esc(t("ronda.total"))}</span>
                <span class="ui-resultado__valor"><span class="ui-contador" role="img" aria-label="${esc(t("hud.puntos", { n: d.total }))}">${num(Math.round(d.total))}</span></span>
              </div>
            </div>
            <div class="ui-pila" data-fin-acciones>${htmlFinAcciones()}</div>
          </div>
        </section>
      </div>
    </div>`;
  }

  // ---------- 8 · ajustes ----------
  function htmlAjustes() {
    const p = P(), a = p ? p.ajustes : { volumen: { maestro: 0.8, efectos: 1, musica: 0.6 }, silencio: false, vibracion: true, acc: { plazo: 1, velocidad: 1 } };
    // desde la pausa no se puede restablecer: borraría la ronda en juego y la partida quedaría sin salida (P0)
    const desdePartida = !!(E.volver && E.volver.pantalla === "juego");
    const pct = (k) => Math.round(100 * (a.volumen[k] ?? 1));
    const fila = (icono, texto, control) => `
          <div class="ui-fila-ajuste">
            <span class="ui-fila-ajuste__etiqueta">${ico(icono)}<span>${esc(texto)}</span></span>
            ${control}
          </div>`;
    const deslizador = (clave, texto) => {
      const v = pct(clave);
      return `<div class="ui-fila-ajuste__control"><input type="range" class="ui-deslizador" min="0" max="100" step="5" value="${v}" style="--val:${v}%" data-volumen="${clave}" aria-label="${esc(texto)}" aria-valuetext="${esc(t("ajustes.porcentaje", { n: v }))}"></div>`;
    };
    const interruptor = (dato, on, texto) => `<label class="ui-interruptor"><input type="checkbox" class="ui-interruptor__input" role="switch" data-ajuste="${dato}" aria-label="${esc(texto)}"${on ? " checked" : ""}><span class="ui-interruptor__pista"><span class="ui-interruptor__perilla"></span></span></label>`;
    const acc = (dato, icono, clave) => `
            <div class="ui-fila-ajuste">
              <span class="ui-fila-ajuste__etiqueta">${ico(icono)} ${esc(t(clave))}</span>
              ${interruptor(dato, !!(a.acc && a.acc[dato.slice(4)]), t(clave))}
            </div>`;
    const idiomas = ((I() && I().IDIOMAS) || [{ id: "es", nombre: "Español" }]).map(({ id, nombre }) => {
      const activo = (I() ? I().idioma : "es") === id, lang = (I() && I().LOCALE && I().LOCALE[id]) || id;
      return `<li><button type="button" class="ui-idioma__opcion${activo ? " is-activo" : ""}" lang="${esc(lang)}" data-accion="lengua" data-valor="${id}" data-sonido="pestana" aria-pressed="${activo}"><span class="ui-idioma__nombre">${esc(nombre)}</span>${activo ? ico("check") : `<span class="ui-idioma__codigo">${esc(id.toUpperCase())}</span>`}</button></li>`;
    }).join("");
    const plazo = a.acc ? a.acc.plazo : 1, velocidad = (a.acc && a.acc.velocidad) || 1;
    const segmentos = (accion, lista, activoSi) => lista.map(([v, texto]) => {
      const activo = activoSi(v);
      return `<button type="button" class="ui-segmento${activo ? " is-activo" : ""}" role="radio" aria-checked="${activo}" tabindex="${activo ? 0 : -1}" data-accion="${accion}" data-valor="${v}" data-sonido="pestana">${esc(texto)}</button>`;
    }).join("");
    const opciones = segmentos("plazo", [[1, t("acc.plazo_1")], [1.5, t("acc.plazo_15")], [2, t("acc.plazo_2")], ["inf", t("acc.plazo_inf")]],
      (v) => (v === "inf" ? plazo === Infinity : plazo === v));
    const velocidades = segmentos("velocidad", ((p && p.VELOCIDADES) || [1, 0.75, 0.5]).map((v) => [v, t("ajustes.porcentaje", { n: Math.round(v * 100) })]),
      (v) => velocidad === v);
    // cualquier ayuda de tiempo o de velocidad saca las rondas del ranking: cada control lleva su aviso mientras está puesto
    const avisoAyuda = (clave) => `<div class="ui-aviso ui-aviso--alerta">${ico("info")}<span>${esc(t(clave))}</span></div>`;
    const seg = (lado, base) => `calc(${base}px + var(--mo-seg-${lado}, 0px))`;
    return `
    <div class="ui-pantalla ui-pantalla--cielo" data-ui style="padding: ${seg("arr", 26)} ${seg("der", 28)} ${seg("aba", 26)} ${seg("izq", 28)}; gap: 14px;">
      ${cabecera(tituloPantalla(t("ajustes.titulo")), "", "min-height: 88px;")}

      <section class="ui-panel" aria-label="${esc(t("ajustes.sonido"))}">
        <div class="ui-panel__franja ui-franja"></div>
        <div class="ui-panel__cuerpo" style="padding: 14px 18px; gap: 10px;">
          ${fila("sonido", t("ajustes.sonido"), deslizador("maestro", t("ajustes.sonido")))}
          ${fila("musica", t("ajustes.musica"), deslizador("musica", t("ajustes.musica")))}
          ${fila("efectos", t("ajustes.efectos"), deslizador("efectos", t("ajustes.efectos")))}
          <div class="ui-rejilla-ajustes">
            ${fila("vibracion", t("ajustes.vibracion"), interruptor("vibracion", a.vibracion, t("ajustes.vibracion")))}
            ${fila("sonido-off", t("ajustes.silencio"), interruptor("silencio", a.silencio, t("ajustes.silencio")))}
          </div>
        </div>
      </section>

      <section class="ui-panel" aria-labelledby="mo-aj-idioma">
        <div class="ui-panel__cabecera" style="padding: 12px 20px;">
          ${ico("idioma", "", "font-size:30px;--i-relleno:var(--c-tema);")}
          <h3 class="ui-panel__titulo" id="mo-aj-idioma" style="font-size: calc(24px * var(--escala-texto));">${esc(t("ajustes.idioma"))}</h3>
        </div>
        <div class="ui-panel__cuerpo" style="padding: 14px 18px;">
          <ul class="ui-idioma" style="gap: 10px;">${idiomas}</ul>
        </div>
      </section>

      <section class="ui-panel" aria-labelledby="mo-aj-acc">
        <div class="ui-panel__cabecera" style="padding: 12px 20px;">
          ${ico("accesibilidad", "", "font-size:30px;--i-relleno:var(--c-carga);")}
          <h3 class="ui-panel__titulo" id="mo-aj-acc" style="font-size: calc(24px * var(--escala-texto));">${esc(t("ajustes.accesibilidad"))}</h3>
        </div>
        <div class="ui-panel__cuerpo" style="padding: 14px 18px;">
          <div class="ui-rejilla-ajustes">
            ${acc("acc-contraste", "contraste", "acc.contraste")}
            ${acc("acc-movimiento", "movimiento", "acc.movimiento")}
            ${acc("acc-textoGrande", "texto-grande", "acc.texto")}
            ${acc("acc-daltonismo", "daltonismo", "acc.daltonismo")}
          </div>
          <div class="ui-fila-ajuste">
            <span class="ui-fila-ajuste__etiqueta" id="mo-aj-plazo">${ico("reloj")} ${esc(t("acc.plazo"))}</span>
            <div class="ui-segmentos mo-linea" role="radiogroup" aria-labelledby="mo-aj-plazo">${opciones}</div>
          </div>
          ${plazo !== 1 ? avisoAyuda("acc.plazo_aviso") : ""}
          <div class="ui-fila-ajuste">
            <span class="ui-fila-ajuste__etiqueta" id="mo-aj-velocidad">${ico("jugar")} ${esc(t("acc.velocidad"))}</span>
            <div class="ui-segmentos mo-linea" role="radiogroup" aria-labelledby="mo-aj-velocidad">${velocidades}</div>
          </div>
          ${velocidad !== 1 ? avisoAyuda("acc.velocidad_aviso") : ""}
        </div>
      </section>

      ${desdePartida ? "" : boton({ accion: "restablecer", texto: t("ajustes.restablecer"), icono: "reiniciar", clase: "ui-boton--peligro ui-boton--m ui-boton--ancho" })}
    </div>`;
  }

  // ---------- 9 · ranking ----------
  const PESTANAS = ["general"]; // un solo ranking: lo acumulado de cada jugador en todas las secciones (#86)
  function tablaRanking() { const rk = R(); try { return rk ? rk.tabla(E.pestana) : null; } catch (e) { return null; } }
  function esYo(e, tabla) { // con el ranking local todas las marcas son de este navegador: «tú» es tu nombre
    if (!e || !e.yo) return false;
    if (tabla && tabla.origen === "remoto") return true;
    const nombre = (P() && P().nombre) || "";
    return !!nombre && String(e.nombre).toLowerCase() === nombre.toLowerCase();
  }
  function htmlListaRanking(tb) {
    const cargando = `
          <div class="ui-lista-ranking is-cargando">
            <div class="ui-lista-ranking__estado ui-lista-ranking__estado--cargando">
              <div class="ui-cargando">
                <div class="ui-cargando__aparejo" aria-hidden="true">
                  <div class="ui-cargando__polea"></div>
                  <div class="ui-cargando__gancho"><div class="ui-cargando__cable"></div><div class="ui-cargando__bloque"></div></div>
                </div>
                <span class="ui-cargando__texto">${esc(t("ranking.cargando"))}</span>
              </div>
            </div>
          </div>`;
    if (!tb) return cargando;
    const lista = tb.entradas || [];
    if (!lista.length) {
      if (tb.cargando) return cargando;
      return `
          <div class="ui-lista-ranking is-vacio">
            <div class="ui-lista-ranking__estado ui-lista-ranking__estado--vacio">
              ${ico("ranking", "", "font-size:48px;--i-relleno:var(--c-concreto-sombra);")}
              <strong>${esc(t("ranking.vacio"))}</strong>
              ${boton({ accion: "jugar", texto: t("portada.jugar"), clase: "ui-boton--primario ui-boton--p" })}
            </div>
          </div>`;
    }
    let yoVisto = false;
    const filas = lista.map((e) => {
      const yo = !yoVisto && esYo(e, tb);
      if (yo) yoVisto = true;
      const top = e.puesto <= 3 ? ` ui-fila-ranking--top${e.puesto}` : "";
      const medalla = ["medalla-oro", "medalla-plata", "medalla-bronce"][e.puesto - 1];
      const puesto = medalla ? `<span class="ui-fila-ranking__puesto" role="img" aria-label="${esc(`${t("ranking.puesto")} ${num(e.puesto)}`)}">${ico(medalla)}</span>` : `<span class="ui-fila-ranking__puesto">${num(e.puesto)}</span>`;
      const tu = yo ? ` <span class="ui-chip ui-chip--marca" style="min-height:30px;padding:2px 10px;font-size:14px;">${esc(t("ranking.tu"))}</span>` : "";
      return `
            <li class="ui-fila-ranking${top}${yo ? " ui-fila-ranking--yo" : ""}"${yo ? ' aria-current="true"' : ""}>
              ${puesto}
              <span class="ui-fila-ranking__nombre">${esc(e.nombre)}${tu}</span>
              <span class="ui-fila-ranking__datos">
                <span class="ui-fila-ranking__puntos" aria-label="${esc(t("hud.puntos", { n: e.puntos }))}">${num(e.puntos)}</span>
                <span class="ui-fila-ranking__tiempo" aria-label="${esc(t("hud.tiempo", { t: reloj(e.ms) }))}">${esc(reloj(e.ms))}</span>
              </span>
            </li>`;
    }).join("");
    return `<ol class="ui-lista-ranking">${filas}</ol>`;
  }
  function htmlInfoRanking(tb) {
    if (!tb) return "";
    const i = I();
    const yo = (tb.entradas || []).find((e) => esYo(e, tb));
    const hace = tb.origen === "remoto" && tb.cuando && i ? i.hace(Date.now() - tb.cuando) : ""; // la local siempre es de ahora
    return `
        <span class="ui-chip ui-chip--concreto">${ico(tb.origen === "remoto" ? "bandera" : "usuario")} ${esc(t(tb.origen === "remoto" ? "ranking.mundial" : "ranking.local"))}</span>
        ${hace ? `<span class="ui-chip">${ico("reloj")} ${esc(t("ranking.actualizado", { hace }))}</span>` : ""}
        ${yo ? `<span class="ui-chip ui-chip--marca">${ico("usuario")} ${esc(`${t("ranking.puesto")} ${num(yo.puesto)}`)}</span>` : ""}
        ${tb.sinConexion ? `<div class="ui-aviso ui-aviso--alerta">${ico("info")}<span>${esc(t("ranking.sin_conexion"))}</span></div>` : ""}`;
  }
  function htmlRanking() {
    const tb = tablaRanking();
    const pestanas = PESTANAS.map((id) => {
      const activa = id === E.pestana;
      return `<button type="button" class="ui-segmento${activa ? " is-activo" : ""}" role="tab" id="mo-tab-${id}" aria-selected="${activa}" aria-controls="mo-ranking-panel" tabindex="${activa ? 0 : -1}" data-accion="pestana" data-valor="${id}" data-sonido="pestana"${activa ? " data-foco" : ""}>${esc(id === "general" ? t("ranking.general") : t("seccion." + id))}</button>`;
    }).join("");
    return `
    <div class="ui-pantalla ui-pantalla--cielo" data-ui>
      <img class="ui-decor-silueta" src="${arte("grua-silueta")}" alt="">
      ${cabecera(tituloPantalla(t("ranking.titulo")), `
        <div class="ui-emblema-caja">
          <img class="ui-arte-trofeo" src="${arte("trofeo-grande")}" alt="">
          <span class="ui-emblema-respaldo">${ico("trofeo", "", "font-size:56px;--i-relleno:var(--c-oro);")}</span>
        </div>`)}
      <div class="ui-segmentos ui-segmentos--muchos" role="tablist" aria-label="${esc(t("ranking.titulo"))}">${pestanas}</div>
      <div class="ui-fila" data-ranking-info>${htmlInfoRanking(tb)}</div>
      <section class="ui-panel ui-panel--llenar" style="flex:1 1 auto;" role="tabpanel" id="mo-ranking-panel" aria-labelledby="mo-tab-${E.pestana}">
        <div class="ui-panel__franja ui-franja"></div>
        <div class="ui-panel__cuerpo" data-ranking-lista>${htmlListaRanking(tb)}</div>
      </section>
    </div>`;
  }
  function pintarRanking(tb) {
    if (E.pantalla !== "ranking" || !pantallaEl) return;
    const mr = modPantalla("ranking");
    if (mr && mr.repintar) { correr(mr.repintar, pantallaEl, h, tb); return; }
    const lista = pantallaEl.querySelector("[data-ranking-lista]"), info = pantallaEl.querySelector("[data-ranking-info]");
    const conFoco = lista && lista.contains(document.activeElement);
    if (lista) lista.innerHTML = htmlListaRanking(tb);
    if (info) info.innerHTML = htmlInfoRanking(tb);
    if (conFoco) enfocarEn(lista);
  }
  function leerRanking() {
    const rk = R();
    if (!rk) return;
    try { const pr = rk.leer(E.pestana); if (pr && pr.catch) pr.catch((e) => console.error("ui.js · ranking", e)); } catch (e) { console.error("ui.js · ranking", e); }
  }

  const PANTALLAS = { portada: htmlPortada, secciones: htmlSecciones, niveles: htmlNiveles, juego: htmlJuego, fin: htmlFin, ajustes: htmlAjustes, ranking: htmlRanking };

  // ---------- la interfaz nueva (ui/nueva/: diseñada capa por capa en ui-nueva/, bitácora #82) ----------
  // Si un módulo de ui/nueva/ registra la pantalla (o la capa), se usa ese; si no, queda la del kit. Contrato: ui/nueva/CONTRATO.md
  const MODULO = { portada: "bienvenida", secciones: "aventura", niveles: "aventura", ajustes: "opciones", ranking: "ranking", juego: "hud", fin: "finronda", subida: "subida" };
  const modPantalla = (nombre) => { const n = NV(); return (n && MODULO[nombre] && n.pantallas[MODULO[nombre]]) || null; };
  const modCapa = (tipo) => { const n = NV(); return (n && n.capas[tipo]) || null; };
  const correr = (fn, ...a) => { try { return fn(...a); } catch (e) { console.error("ui/nueva", e); return null; } };
  let limpiarPantalla = null, limpiarCapa = null;
  // lo que los módulos pueden usar (h): textos, datos, piezas y pasos del director
  const h = {
    t, num, reloj, esc, ico, arte, frase, sonar, vibrar, decir: (x) => decir(x), avisar: (...a) => avisar(...a),
    get E() { return E; }, P, R, I, J, lienzo, raiz,
    ORDEN, PESTANAS, MAX_NOMBRE, infoSeccion, nivelesHechos, estrellasTotales, sinProgreso, continuarRonda, primeraSeccion, vidasDe, multDe, coste,
    sinMovimiento, ocupado: () => ocupado(), mirarPosible: () => mirarPosible(), costesAyuda: () => costesAyuda(), ayudaActual: () => ayudaActual(),
    tablaRanking: () => tablaRanking(), esYo: (e, tb) => esYo(e, tb), ajustar: (c) => ajustar(c),
    accion: (nombre, valor, el) => { const fn = ACCIONES[nombre]; if (fn) return fn(valor, el); const n = NV(), f2 = n && n.acciones[nombre]; return f2 ? f2(valor, el, h) : null; },
    irA: (...a) => irA(...a), mostrar: (...a) => mostrar(...a), transicion: (fn) => transicion(fn), enfocarEn: (...a) => enfocarEn(...a),
    abrirRanking: (s) => abrirRanking(s), abrirAjustes: (o) => abrirAjustes(o), pintarCapa: (o) => pintarCapa(o), cerrarCapa: () => cerrarCapa(), abrirCapa: (c) => abrirCapa(c),
    get pantallaEl() { return pantallaEl; }, get capaEl() { return capaEl; },
  };

  // =====================================================================================================================
  // CAPAS (paneles colgados del kit encima de la pantalla: pausa, sin vidas, confirmar, fin de una práctica)
  // =====================================================================================================================
  function ayudaActual() {
    let a = null;
    try { a = typeof J.ayuda === "function" ? J.ayuda() : null; } catch (e) { a = null; }
    const total = a && a.sol && Array.isArray(a.sol.pasos) ? a.sol.pasos.length : 0;
    return { hay: total > 0, total, vistos: a ? Math.min(total, a.vistos || 0) : 0, todo: !!(a && a.todo) };
  }
  const planDisponible = () => !!(window.PINTOR && typeof window.PINTOR.pintarPlan === "function");
  function htmlSilueta() { // sin PINTOR.pintarPlan: la figura con la silueta del kit (una celda por bloque, 3 columnas)
    let fig = [];
    try { fig = typeof J.figura === "function" ? J.figura() : []; } catch (e) { fig = []; }
    const UNI = J.UNI || 160, filas = Math.max(1, ...fig.map((c) => Math.round(c.dy / UNI) + 1));
    let celdas = "";
    for (let f = 0; f < filas; f++) {
      for (let col = 0; col < 3; col++) {
        const aqui = fig.filter((c) => c.col === col && Math.round(c.dy / UNI) === f);
        celdas += `<div class="ui-silueta-meta__celda">${aqui.map((c) => ico("forma-" + (c.tipo || "caja"))).join("")}</div>`;
      }
    }
    const i = I(), nombres = fig.map((c) => (i && i.forma ? i.forma(c.tipo) : c.tipo || "caja")).join(", ");
    return `<div class="ui-silueta-meta" role="img" aria-label="${esc(nombres)}">${celdas}</div>`;
  }
  const puntosPista = (a) => (a.total ? `<div class="ui-pista-puntos" data-pista-puntos role="img" aria-label="${esc(`${t("pausa.pista")}: ${num(a.vistos)} / ${num(a.total)}`)}">${Array.from({ length: a.total }, (_, i) => `<span class="ui-pista-punto${i < a.vistos ? " is-usado" : ""}"></span>`).join("")}</div>` : "");
  function itemPausa(accion, icono, clase, texto, extra = "", { bloqueado = false, activo = false, sonido, costeHtml = "", aria } = {}) {
    return `
              <div class="ui-menu-pausa__item">
                <button type="button" class="ui-boton-icono ui-boton-icono--m ${clase}${activo ? " is-activo" : ""}${bloqueado ? " is-bloqueado" : ""}"${attrs({ "data-accion": accion, "aria-label": aria || texto, "aria-disabled": bloqueado ? "true" : null, "data-sonido": bloqueado ? "bloqueado" : sonido })}>${ico(icono)}</button>
                ${costeHtml}
                <span class="ui-menu-pausa__etiqueta" aria-hidden="true">${esc(texto)}</span>
                ${extra}
              </div>`;
  }
  // lo que cuestan ahora la pista y la solución: PUNTOS × multiplicador de la sección; gratis en práctica, y la primera pista
  // de un nivel tras dos fallos (PROGRESO.pistaGratis)
  function costesAyuda() {
    const p = P(), enRonda = E.modo === "ronda", m = multDe(E.seccion);
    const gratis = !!(enRonda && p && typeof p.pistaGratis === "function" && p.pistaGratis());
    return { enRonda, gratis, pista: enRonda && !gratis ? coste("pista") * m : 0, solucion: enRonda ? coste("solucion") * m : 0 };
  }
  // ui-coste del kit colgado del botón («−150», «−500»; verde con «0» cuando es gratis: no hay clave corta «Gratis» en i18n)
  const etiquetaCoste = (n, marca) => n
    ? `<span class="ui-coste${marca ? " ui-coste--marca" : ""} ui-coste--flotante" aria-hidden="true">−${num(n)}</span>`
    : `<span class="ui-coste ui-coste--gratis ui-coste--flotante" aria-hidden="true">${num(0)}</span>`;
  function infoPausa(a, c) {
    if (!a.hay) return t("pausa.sin_solucion");
    if (!c.enRonda) return t("pausa.gratis");
    return c.gratis ? t("pausa.pista_gratis") : t("pausa.pista_coste", { n: c.pista });
  }
  function htmlMenuPausa() {
    const a = ayudaActual(), c = costesAyuda();
    const ariaPista = !a.hay ? t("pausa.pista") : c.pista ? t("aviso.pista", { n: c.pista }) : `${t("pausa.pista")}. ${c.enRonda ? t("pausa.pista_gratis") : t("pausa.gratis")}`;
    const ariaSol = !a.hay ? t("pausa.solucion") : c.solucion ? t("aviso.solucion", { n: c.solucion }) : `${t("pausa.solucion")}. ${t("pausa.gratis")}`;
    return `
            <div class="ui-menu-pausa">
              ${itemPausa("reiniciar", "reiniciar", "ui-boton-icono--marca", t("pausa.reiniciar"))}
              ${itemPausa("pista", "pista", "ui-boton-icono--oscuro", t("pausa.pista"), puntosPista(a), { bloqueado: !a.hay, activo: a.vistos > 0 && !a.todo, aria: ariaPista, costeHtml: a.hay && !a.todo ? etiquetaCoste(c.pista, true) : "" })}
              ${itemPausa("solucion", "solucion", "ui-boton-icono--oscuro", t("pausa.solucion"), "", { bloqueado: !a.hay, activo: a.todo, aria: ariaSol, costeHtml: a.hay && !a.todo ? etiquetaCoste(c.solucion, false) : "" })}
              ${itemPausa("ajustes-pausa", "ajustes", "ui-boton-icono--oscuro", t("pausa.ajustes"))}
              ${itemPausa("salir", "inicio", "ui-boton-icono--peligro", t("pausa.salir"), "", { sonido: "atras" })}
            </div>
            <div class="ui-aviso ui-aviso--marca" data-pausa-info>${ico("info")}<span>${esc(infoPausa(a, c))}</span></div>`;
  }
  function htmlPausa() {
    const plan = planDisponible()
      ? `<div class="ui-silueta-meta mo-plan" aria-hidden="true"><canvas data-plan></canvas></div>`
      : htmlSilueta();
    return `
    <div class="ui-cortina" data-ui style="justify-content: flex-end; padding-bottom: calc(42px + var(--mo-seg-aba, 0px));">
      <div class="ui-panel-colgado-envoltura">
        ${cables}
        <section class="ui-panel ui-panel--oscuro ui-panel--colgado" role="dialog" aria-modal="true" aria-labelledby="mo-pausa-titulo">
          <div class="ui-panel__franja ui-franja"></div>
          <div class="ui-panel__cabecera">
            ${remache}
            <h2 class="ui-panel__titulo" id="mo-pausa-titulo">${esc(`${t("nivel.n", { n: E.k + 1 })} · ${t("pausa.titulo")}`)}</h2>
            ${botonIcono({ accion: "continuar", icono: "flecha-abajo", aria: t("comun.cerrar"), clase: "ui-boton-icono--p ui-boton-icono--oscuro", sonido: "cerrar" })}
          </div>
          <div class="ui-panel__cuerpo" style="gap: 24px;">
            ${plan}
            ${boton({ accion: "continuar", texto: t("pausa.continuar"), icono: "continuar", clase: "ui-boton--primario ui-boton--g ui-boton--ancho", sonido: "cerrar", foco: true })}
            <div class="ui-pila" data-menu-pausa style="gap: 24px;">${htmlMenuPausa()}</div>
          </div>
        </section>
      </div>
    </div>`;
  }
  // sin vidas: si la ronda llegó al nivel 6 (PROGRESO.puedeControl), lo primero es seguir desde ese punto de control, con su
  // coste a la vista; empezar de nuevo, practicar y salir siguen ahí
  function htmlSinVidas(c) {
    const k = c.k ?? E.k, seccion = c.seccion || E.seccion, ms = c.ms || 0;
    const razon = c.motivo === "plazo" ? t("nivel_fin.plazo") : c.motivo === "forma" ? t("nivel_fin.forma") : "";
    const p = P(), nControl = ((p && p.CONTROL) ?? 5) + 1;
    const acciones = c.control ? `
            ${boton({ accion: "control", texto: t("sin_vidas.control", { n: nControl }), icono: "bandera", clase: "ui-boton--primario ui-boton--g ui-boton--ancho", foco: true, extra: { "aria-describedby": "mo-sv-coste" } })}
            <div class="ui-aviso ui-aviso--marca" style="text-align:left;" id="mo-sv-coste">${ico("puntos")}<span>${esc(t("sin_vidas.control_coste", { n: coste("control") * multDe(seccion) }))}</span></div>
            <div class="ui-fila" style="width:100%;">
              ${boton({ accion: "reintentar", texto: t("sin_vidas.reintentar"), icono: "reiniciar", estilo: "flex:1 1 auto" })}
              ${boton({ accion: "practicar-aqui", texto: t("sin_vidas.practicar"), icono: "jugar", estilo: "flex:1 1 auto" })}
              ${boton({ accion: "niveles", texto: t("pausa.salir"), icono: "inicio", clase: "ui-boton--peligro ui-boton--m", estilo: "flex:1 1 auto", sonido: "atras" })}
            </div>` : `
            <div class="ui-aviso ui-aviso--marca" style="text-align:left;">${ico("pista")}<span>${esc(t("sin_vidas.consejo"))}</span></div>
            ${boton({ accion: "reintentar", texto: t("sin_vidas.reintentar"), icono: "reiniciar", clase: "ui-boton--primario ui-boton--g ui-boton--ancho", foco: true })}
            <div class="ui-fila" style="width:100%;">
              ${boton({ accion: "practicar-aqui", texto: t("sin_vidas.practicar"), icono: "jugar", estilo: "flex:1 1 auto" })}
              ${boton({ accion: "niveles", texto: t("pausa.salir"), icono: "inicio", clase: "ui-boton--peligro ui-boton--m", estilo: "flex:1 1 auto", sonido: "atras" })}
            </div>`;
    return `
    <div class="ui-cortina" data-ui>
      <div class="ui-panel-colgado-envoltura">
        ${cables}
        <section class="ui-panel ui-panel--colgado" role="alertdialog" aria-modal="true" aria-labelledby="mo-sv-titulo" aria-describedby="mo-sv-texto">
          <div class="ui-panel__franja ui-franja ui-franja--peligro"></div>
          <div class="ui-panel__cabecera">
            ${remache}
            <h2 class="ui-panel__titulo">${esc(t("seccion." + seccion))}</h2>
            ${remache}
          </div>
          <div class="ui-panel__cuerpo" style="align-items: center; text-align: center; gap: 20px;">
            <div class="ui-emblema-caja">
              <img class="ui-arte-vida" src="${arte("vida-rota")}" alt="">
              <div class="ui-emblema-respaldo">${ico("vida-vacia", "", "font-size:88px;--i-relleno:var(--c-alerta);")}</div>
            </div>
            <h3 class="ui-titulo ui-titulo--alerta" id="mo-sv-titulo">${esc(t("sin_vidas.titulo"))}</h3>
            <p style="margin:0;font-weight:700;" id="mo-sv-texto">${esc(`${t("sin_vidas.texto", { n: k + 1 })} ${razon}`.trim())}</p>
            <div class="ui-fila ui-fila--centro">
              <span class="ui-chip ui-chip--concreto">${ico("bloque")} ${esc(t("nivel.n", { n: k + 1 }))}</span>
              <span class="ui-chip ui-chip--marca" role="img" aria-label="${esc(t("hud.tiempo", { t: reloj(ms) }))}">${ico("reloj")} ${esc(reloj(ms))}</span>
            </div>
            ${acciones}
          </div>
        </section>
      </div>
    </div>`;
  }
  // confirmaciones con el ui-dialogo del kit (--peligro para restablecer); el foco empieza en «Cancelar»
  function htmlConfirmar(c) {
    return `
    <div class="ui-cortina" data-ui>
      <div class="ui-panel-colgado-envoltura">
        ${cables}
        <section class="ui-dialogo${c.peligro ? " ui-dialogo--peligro" : ""} ui-panel--colgado" role="alertdialog" aria-modal="true" aria-labelledby="mo-conf-titulo" aria-describedby="mo-conf-texto">
          <div class="ui-panel__franja ui-franja"></div>
          <div class="ui-dialogo__cabecera">
            ${remache}
            <h2 class="ui-dialogo__titulo" id="mo-conf-titulo">${esc(c.titulo)}</h2>
            ${remache}
          </div>
          <div class="ui-dialogo__cuerpo">
            <p class="ui-dialogo__texto" id="mo-conf-texto">${esc(c.texto)}</p>
            <div class="ui-dialogo__acciones">
              ${boton({ accion: "confirmar-si", texto: c.si, icono: c.icono || "check", clase: "ui-boton--peligro ui-boton--p" })}
              ${boton({ accion: "confirmar-no", texto: t("comun.cancelar"), clase: "ui-boton--secundario ui-boton--p", sonido: "atras", foco: true })}
            </div>
          </div>
        </section>
      </div>
    </div>`;
  }
  function htmlPracticaFin(c) { // el respaldo del kit para «nivel ganado» de la ronda (sin práctica desde el 29 nov 2026)
    const p = P(), sig = true;
    const n = p ? p.estrellasNivel(E.seccion, E.k) : 0;
    return `
    <div class="ui-cortina" data-ui>
      <div class="ui-panel-colgado-envoltura">
        ${cables}
        <section class="ui-panel ui-panel--colgado" role="dialog" aria-modal="true" aria-labelledby="mo-pf-titulo">
          <div class="ui-panel__franja ui-franja"></div>
          <div class="ui-panel__cabecera">
            ${remache}
            <h2 class="ui-panel__titulo">${esc(t("nivel.n", { n: E.k + 1 }))}</h2>
            ${remache}
          </div>
          <div class="ui-panel__cuerpo" style="align-items: center; text-align: center; gap: 20px;">
            <h3 class="ui-titulo ui-titulo--pantalla" id="mo-pf-titulo">${esc(t("nivel_fin.ganado"))}</h3>
            ${n ? htmlEstrellas(n) : ""}
            <div class="ui-fila ui-fila--centro">
              <span class="ui-chip ui-chip--marca">${ico("reloj")} ${esc(t("nivel_fin.tiempo", { t: reloj(c.ms || 0, true) }))}</span>
              ${c.mejora ? `<span class="ui-insignia">${ico("trofeo")} ${esc(t("comun.nuevo"))}</span>` : ""}
            </div>
            ${sig ? boton({ accion: "ronda-siguiente", texto: t("nivel_fin.siguiente"), icono: "siguiente", clase: "ui-boton--primario ui-boton--g ui-boton--ancho", foco: true }) : ""}
            <div class="ui-fila" style="width:100%;">
              ${boton({ accion: "niveles", texto: t("niveles.titulo"), icono: "atras", estilo: "flex:1 1 auto", sonido: "atras" })}
            </div>
          </div>
        </section>
      </div>
    </div>`;
  }
  const CAPAS = { pausa: htmlPausa, "sin-vidas": htmlSinVidas, confirmar: htmlConfirmar, "practica-fin": htmlPracticaFin };

  // =====================================================================================================================
  // MONTAJE: mostrar pantallas y capas, foco, cortina, avisos
  // =====================================================================================================================
  function selectorDe(el) { // para devolver el foco al mismo control tras repintar
    if (!el || !raiz.contains(el)) return null;
    for (const a of ["data-accion", "data-volumen", "data-ajuste", "data-mirar"]) {
      if (!el.hasAttribute(a)) continue;
      const v = el.getAttribute("data-valor");
      return `[${a}="${CSS.escape(el.getAttribute(a))}"]${v != null ? `[data-valor="${CSS.escape(v)}"]` : ""}`;
    }
    if (el.matches(".ui-campo__entrada")) return ".ui-campo__entrada";
    return null;
  }
  // el control enfocado, a la vista dentro de lo que se desplaza en el escenario (la pantalla, la cortina o el cuerpo de un
  // panel), sin mover la página: con Texto grande el foco quedaba fuera de vista
  function revelar(el) {
    if (!el || !raiz.contains(el)) return;
    const e = (lienzo.getBoundingClientRect().width || 720) / 720, m = 24 * e;
    for (let c = el.parentElement; c && c !== raiz; c = c.parentElement) {
      if (c.scrollHeight <= c.clientHeight + 1) continue;
      const oy = getComputedStyle(c).overflowY;
      if (oy !== "auto" && oy !== "scroll") continue;
      const rc = c.getBoundingClientRect(), re = el.getBoundingClientRect();
      if (re.top < rc.top + m) c.scrollTop -= (rc.top + m - re.top) / e;
      else if (re.bottom > rc.bottom - m) c.scrollTop += Math.min(re.top - rc.top - m, re.bottom - rc.bottom + m) / e;
    }
  }
  function enfocarEn(cont, foco) {
    if (!cont) return;
    let el = null;
    if (cont === pantallaEl && E.pantalla === "juego" && !E.capa) el = lienzo;
    if (!el && foco) { try { el = cont.querySelector(foco); } catch (e) { el = null; } }
    if (!el) el = cont.querySelector("[data-foco]");
    if (!el) el = cont.querySelector('button:not([disabled]), input:not([disabled]), [tabindex="0"]');
    if (!el) return;
    try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
    if (el !== lienzo) revelar(el);
  }
  // en partida (sin capa encima) el cuerpo no deja gestos: ni desplazar ni ampliar; fuera de ella se amplía con dos dedos
  function marcarPartida() { // el recorrido del mapa de la entrada cuenta como partida (sin gestos del cuerpo)
    document.documentElement.classList.toggle("mo-partida", E.pantalla === "juego" && (!E.capa || E.capa.tipo === "vistazo"));
  }
  function mostrar(nombre, { foco = null, conservarScroll = false } = {}) {
    const scroll = conservarScroll && pantallaEl ? pantallaEl.scrollTop : 0;
    const antes = E.pantalla;
    E.pantalla = nombre;
    if (antes === "ranking" && nombre !== "ranking") { const rk = R(); try { if (rk && typeof rk.parar === "function") rk.parar(); } catch (e) { /* nada */ } }
    if (nombre !== "juego") { cancelarEspera(); pararMirar(); }
    if (nombre !== "secciones") E.paso = null; // salir de Aventura (Volver, gesto) cancela el paso antes de un nivel
    if (limpiarPantalla) { correr(limpiarPantalla); limpiarPantalla = null; }
    const mod = modPantalla(nombre);
    const nuevo = crear(mod ? mod.html(h) : PANTALLAS[nombre]());
    if (pantallaEl) pantallaEl.replaceWith(nuevo); else raiz.prepend(nuevo);
    pantallaEl = nuevo;
    if (scroll) pantallaEl.scrollTop = scroll;
    if (mod && mod.montar) { const l = correr(mod.montar, pantallaEl, h); if (typeof l === "function") limpiarPantalla = l; }
    if (nombre === "portada" || nombre === "secciones") raiz.removeAttribute("data-seccion");
    else raiz.dataset.seccion = nombre === "ranking" && ORDEN.includes(E.pestana) ? E.pestana : ((nombre === "fin" || nombre === "subida") && E.fin ? E.fin.seccion : E.seccion);
    const enJuego = nombre === "juego";
    lienzo.tabIndex = enJuego ? 0 : -1;
    lienzo.setAttribute("aria-hidden", String(!enJuego));
    if (!enJuego) {
      J.pausar(true);
      if (!(nombre === "ajustes" && E.volver && E.volver.pantalla === "juego") && !(nombre === "secciones" && E.paso)) musica("portada");
    }
    if (enJuego) refsHud();
    pintarCapa({ enfocar: false });
    if (nombre === "ranking") leerRanking();
    if (nombre === "secciones" && E.recien) celebrarDesbloqueo();
    if (nombre === "fin" && !E.finSonado) sonidosFin();
    if (nombre === "portada" && vidaPorRomper) romperVidaCobrada();
    enfocarEn(capaEl || pantallaEl, foco);
    sincronizarHistoria();
  }
  function pintarCapa({ enfocar = true, foco = null } = {}) {
    if (limpiarCapa) { correr(limpiarCapa); limpiarCapa = null; }
    if (capaEl) { capaEl.remove(); capaEl = null; }
    // con la pausa abierta el HUD sigue vivo: su botón de pausa es un interruptor y la cierra (pedido del usuario)
    if (pantallaEl) pantallaEl.inert = !!E.capa && E.capa.tipo !== "pausa";
    if (E.pantalla === "juego") lienzo.tabIndex = E.capa ? -1 : 0;
    marcarBotonPausa();
    marcarPartida();
    avisarUi();
    if (!E.capa) { if (enfocar) enfocarEn(pantallaEl, foco); return; }
    const modc = modCapa(E.capa.tipo);
    capaEl = crear(modc ? modc.html(h, E.capa) : CAPAS[E.capa.tipo](E.capa));
    if (pantallaEl) pantallaEl.after(capaEl); else raiz.prepend(capaEl);
    if (modc && modc.montar) { const l = correr(modc.montar, capaEl, h, E.capa); if (typeof l === "function") limpiarCapa = l; }
    if (enfocar) enfocarEn(capaEl, foco);
  }
  // qué pantalla y qué capa se ven (#98): lo oye telemetria.js para medir la atención; nadie más depende de esto
  function avisarUi() {
    const d = { pantalla: E.pantalla, capa: E.capa ? E.capa.tipo : null, seccion: E.seccion, k: E.k };
    window.BB_UI = d;
    try { document.dispatchEvent(new CustomEvent("bb:ui", { detail: d })); } catch (e) { /* navegador viejo: sin aviso */ }
  }
  // el botón de pausa del HUD: con la pausa abierta suena a cerrar y se lee «Continuar» (la cierra al pulsarlo otra vez)
  function marcarBotonPausa() {
    const b = E.pantalla === "juego" && pantallaEl && pantallaEl.querySelector('[data-accion="pausa"]');
    if (!b) return;
    const abierta = !!(E.capa && E.capa.tipo === "pausa");
    b.dataset.sonido = abierta ? "cerrar" : "abrir";
    b.setAttribute("aria-label", t(abierta ? "pausa.continuar" : "hud.pausa"));
    b.setAttribute("aria-expanded", String(abierta));
  }
  // «Cómo se juega» lleva su propia entrada en el historial (el gesto atrás la cierra): al abrirla o cerrarla se iguala
  const esComo = (c) => !!(c && c.tipo === "como");
  function abrirCapa(c) {
    if (!E.capa) E.focoCapa = selectorDe(document.activeElement);
    const antes = E.capa;
    E.capa = c;
    pintarCapa();
    if (esComo(c) || esComo(antes)) sincronizarHistoria();
  }
  // una capa abierta encima de otra (c.volver: «Cómo se juega» desde la pausa) vuelve a la de debajo, con el foco en c.focoVolver
  function cerrarCapa() {
    const c = E.capa;
    if (c && c.volver) {
      E.capa = c.volver;
      pintarCapa({ foco: c.focoVolver || null });
    } else {
      const foco = E.focoCapa;
      E.capa = null; E.focoCapa = null;
      pintarCapa({ foco });
    }
    if (esComo(c)) sincronizarHistoria();
  }
  // repintar todo con el idioma nuevo (o tras restablecer): la misma pantalla, el mismo desplazamiento y el mismo foco
  function repintar() {
    if (!E.pantalla) return;
    const foco = selectorDe(document.activeElement);
    mostrar(E.pantalla, { foco, conservarScroll: true });
    if (capaEl && foco) enfocarEn(capaEl, foco);
  }

  // la cortina del kit (.ui-cortina-transicion): baja, cambia lo de detrás y sube. Sin movimiento, el cambio es directo.
  let transiciones = 0, cadena = Promise.resolve();
  const ocupado = () => transiciones > 0;
  function esperarAnimacion(el, maximo) {
    return new Promise((listo) => {
      let hecho = false, reloj = 0;
      const fin = () => { if (hecho) return; hecho = true; el.removeEventListener("animationend", alFin); clearTimeout(reloj); listo(); };
      const alFin = (e) => { if (e.target === el) fin(); };
      el.addEventListener("animationend", alFin);
      reloj = setTimeout(fin, maximo);
    });
  }
  function transicion(fn) {
    const hacer = () => { try { fn(); } catch (e) { console.error("ui.js · transición", e); } };
    if (sinMovimiento()) { hacer(); return Promise.resolve(); }
    transiciones++;
    cadena = cadena.then(async () => {
      cortina.classList.remove("is-abriendo");
      void cortina.offsetWidth;
      cortina.classList.add("is-cerrando");
      await esperarAnimacion(cortina, 480);
      hacer();
      cortina.classList.remove("is-cerrando");
      cortina.classList.add("is-abriendo");
      await esperarAnimacion(cortina, 520);
      cortina.classList.remove("is-abriendo");
    }).finally(() => { transiciones--; });
    return cadena;
  }
  function irA(nombre, { foco = null, capa = null } = {}) {
    return transicion(() => { E.capa = capa; mostrar(nombre, { foco }); });
  }

  // avisos (ui-aviso) bajo la barra de arriba; los lee el lector de pantalla (role=status). Con ratón, un clic los cierra.
  function avisar(texto, tipo = "marca", icono = "info", ms = 2800) {
    const el = crear(`<div class="ui-aviso${tipo ? " ui-aviso--" + tipo : ""}">${ico(icono)}<span>${esc(texto)}</span></div>`);
    cajaAvisos.appendChild(el);
    while (cajaAvisos.children.length > 3) cajaAvisos.firstElementChild.remove();
    setTimeout(() => el.remove(), ms);
  }
  cajaAvisos.addEventListener("click", (e) => { const a = e.target.closest(".ui-aviso"); if (a) a.remove(); });
  function decir(texto) { voz.textContent = ""; requestAnimationFrame(() => { voz.textContent = texto; }); }

  // ---------- historial: «atrás» del navegador o del móvil = «Volver» de la pantalla (en partida, abre la pausa) ----------
  // Cada pantalla tiene su hondura (portada 0, secciones 1, niveles 2, partida y fin 3, ajustes y ranking una más que la de
  // origen). Tras cada cambio la pila del historial se iguala a la de la pantalla: pushState al ir hacia dentro, replaceState
  // al cambiar de lado y history.go(−n) al volver por un botón de la interfaz (ese popstate se ignora).
  const HONDURA = { portada: 0, secciones: 1, niveles: 2, juego: 3, fin: 3, subida: 3 };
  const HIST = { pila: [0], ignorar: 0, pendiente: false };
  // al recargar, las entradas de antes siguen en el historial: su pila viaja en history.state y la portada vuelve a la base
  try {
    const previo = window.history && history.state;
    if (previo && Array.isArray(previo.pila) && previo.pila.length > 1 && previo.pila.every(Number.isFinite)) HIST.pila = previo.pila.slice();
  } catch (e) { /* nada */ }
  function hondura() {
    const como = esComo(E.capa) ? 1 : 0; // «Cómo se juega» abierta: una entrada más (el gesto atrás la cierra)
    if (E.pantalla === "ajustes" || E.pantalla === "ranking") return ((E.volver && HONDURA[E.volver.pantalla]) || 0) + 1 + como;
    return (HONDURA[E.pantalla] || 0) + como;
  }
  function sincronizarHistoria() {
    if (!window.history || typeof history.pushState !== "function") return;
    if (HIST.ignorar) { HIST.pendiente = true; return; } // hay un history.go en camino: se iguala cuando llegue
    const d = hondura(), pila = HIST.pila;
    let quitar = 0;
    while (pila.length - quitar > 1 && pila[pila.length - 1 - quitar] > d) quitar++;
    try {
      if (quitar) { pila.length -= quitar; HIST.ignorar++; HIST.pendiente = true; history.go(-quitar); return; }
      if (pila[pila.length - 1] < d) { pila.push(d); history.pushState({ mo: E.pantalla, pila: pila.slice() }, ""); }
      else history.replaceState({ mo: E.pantalla, pila: pila.slice() }, "");
    } catch (e) { /* sin historial (sandbox): nada */ }
  }
  addEventListener("popstate", () => {
    if (HIST.ignorar) {
      HIST.ignorar--;
      if (!HIST.ignorar && HIST.pendiente) { HIST.pendiente = false; sincronizarHistoria(); }
      return;
    }
    if (HIST.pila.length > 1) HIST.pila.pop();
    if (ocupado()) { cadena.then(() => sincronizarHistoria()); return; }
    volverPorHistoria();
  });
  function volverPorHistoria() {
    if (E.capa) {
      const mc = modCapa(E.capa.tipo);
      if (E.capa.tipo === "pausa") cerrarPausa(true);
      else if (E.capa.tipo === "confirmar") { sonar("atras"); ACCIONES["confirmar-no"](); }
      else if (mc && typeof mc.atras === "function") correr(mc.atras, h, E.capa); // «Cómo se juega», el recorrido del mapa
      // nivel ganado: hay que elegir; la entrada vuelve a su sitio
      sincronizarHistoria();
      return;
    }
    if (E.pantalla === "juego") { abrirPausa(true); sincronizarHistoria(); return; }
    if (E.pantalla === "fin") { sonar("atras"); ACCIONES.niveles(); return; }
    if (E.pantalla !== "portada") { sonar("atras"); atras(); }
  }

  // =====================================================================================================================
  // EL FLUJO DEL JUEGO (director)
  // =====================================================================================================================
  let esperaId = 0;
  function despues(ms, fn) { clearTimeout(esperaId); esperaId = setTimeout(() => { try { fn(); } catch (e) { console.error("ui.js", e); } }, ms); }
  function cancelarEspera() { clearTimeout(esperaId); }

  function entrarJuego(i) {
    E.paso = null;
    E.fase = "espera";
    VISTAZO.clave = null; // se entra desde fuera: el recorrido del mapa es obligatorio
    const p = P();
    if (p && !p.vistoComo) p.vistoComo = true;
    return transicion(() => {
      E.capa = null;
      mostrar("juego");
      J.irNivel(i);   // → «nivel»: HUD, mirar, consejo y música
      J.pausar(false);
    });
  }
  // el paso por Aventura (pedido del usuario, 29 nov 2026: «antes de empezar cada nivel muestras rápidamente esa pantalla para
  // dar sensación de avance»): la rejilla de la sección un momento, con el nivel que viene titilando (aventura.js, is-titila),
  // y se entra solo. Lo usan la primera entrada (tras el tutorial), «siguiente» del nivel ganado y «otra ronda». Si en ese
  // momento se toca el nivel, se entra igual (entrarJuego borra el paso); con Volver se sale y el paso se cancela.
  const PASO_MS = 1300;
  function pasarPorAventura(seccion, k, entrar) {
    const paso = { seccion, k };
    E.paso = paso;
    E.seccion = seccion;
    E.capa = null; E.focoCapa = null;
    irA("secciones").then(() => {
      if (E.paso !== paso || E.pantalla !== "secciones") return;
      despues(PASO_MS, () => {
        if (E.paso !== paso || E.pantalla !== "secciones" || E.capa) return;
        entrar();
      });
    });
  }
  // ya no hay práctica (29 nov 2026): tocar un nivel abierto de Aventura empieza una ronda desde ese nivel
  // (PROGRESO.empezarRonda(seccion, { desde: k })). La partida entra en el nivel que diga PROGRESO (r.k).
  function empezarRonda(id, desde = 0) {
    const p = P();
    let r = null;
    try { r = p && typeof p.empezarRonda === "function" ? p.empezarRonda(id, { desde: Math.max(0, Number(desde) || 0) }) : null; } catch (e) { console.error("ui.js · empezarRonda", e); r = null; }
    if (!r) { sonar("bloqueado"); avisar(t("aviso.bloqueado"), "alerta", "candado"); return; }
    const k = Number.isInteger(r.k) ? r.k : 0;
    Object.assign(E, { seccion: id, modo: "ronda", k });
    entrarJuego(infoSeccion(id).desde + k);
  }
  function seguirRonda() {
    const c = continuarRonda();
    if (!c) { empezarRonda(E.seccion); return; }
    Object.assign(E, { seccion: c.seccion, modo: "ronda", k: c.k });
    entrarJuego(infoSeccion(c.seccion).desde + c.k);
  }

  // --- sellos del kit (ui-sello): el resultado de un nivel sin palabras; entran y salen solos (1,5 s) ---
  const MARCA_SELLO = { encaja: "check", "no-encaja": "cerrar", plazo: "reloj" };
  function sello(tipo, cifra, texto, { anunciar = true } = {}) {
    const caja = H.el.sello;
    if (!caja || !caja.isConnected) return;
    caja.innerHTML = `<div class="ui-sello ui-sello--${tipo}" role="img" aria-label="${esc(texto)}"><span class="ui-sello__marca">${ico(MARCA_SELLO[tipo])}</span>${cifra ? `<span class="ui-sello__cifra">${esc(cifra)}</span>` : ""}</div>`;
    const el = caja.firstElementChild;
    esperarAnimacion(el, 1700).then(() => { if (el.isConnected) el.remove(); });
    if (anunciar) decir(texto);
  }

  // --- la entrada de cada nivel (pedido del usuario, 29 nov 2026: «hay que obligar al jugador a echarle un vistazo completo al
  // mapa antes de empezar»): antes del primer toque la cámara recorre el mapa de abajo arriba y vuelve (ui/nueva/vistazo.js,
  // capa «vistazo»). La primera vez que se entra a un nivel es obligatorio; en los reintentos del mismo nivel un toque lo salta.
  // En Muy fácil, Fácil y Normal, después, el plano con el lugar de tu bloque en naranja. El reloj y el plazo no corren: el
  // nivel sigue en espera (el motor no cuenta nada antes del primer toque) y los toques no le llegan.
  const CON_PLANO = ["muyfacil", "easy", "normal", "dificil"]; // Difícil desde el 29 nov 2026: su plano enseña el primer paso regalado
  const VISTAZO = { clave: null, pedido: false };
  function pedirVistazo() {
    if (!modCapa("vistazo")) return;
    const clave = `${E.seccion}:${E.k}`, reintento = VISTAZO.clave === clave;
    VISTAZO.clave = clave;
    if (VISTAZO.pedido) return;
    VISTAZO.pedido = true;
    // después de lo que esté haciendo quien cambió de nivel (la cortina, cerrar la pausa…): la capa se pone encima
    queueMicrotask(() => {
      VISTAZO.pedido = false;
      if (E.pantalla !== "juego" || E.fase !== "espera" || (E.capa && E.capa.tipo !== "vistazo")) return;
      const plano = CON_PLANO.includes(E.seccion);
      if (!plano && !mirarPosible()) return; // el mapa cabe entero en pantalla y no hay plano: nada que enseñar
      abrirCapa({ tipo: "vistazo", clave, saltable: reintento, plano });
    });
  }

  // --- eventos del motor ---
  J.on("nivel", (d) => {
    if (E.pantalla !== "juego") return;
    let s = null;
    try { s = typeof J.seccionDe === "function" ? J.seccionDe(d.nivel) : null; } catch (e) { s = null; }
    E.seccion = d.seccion || (s && s.id) || E.seccion;
    E.k = d.k ?? (s ? s.k : E.k);
    E.fase = "espera";
    pararMirar();
    tocado();
    raiz.dataset.seccion = E.seccion;
    musica(E.seccion, E.k);
    pedirVistazo();
  });
  J.on("empieza", () => { if (E.pantalla === "juego") { E.fase = "juego"; pararMirar(); } });
  J.on("union", () => { vibrar(15); E.gestoAprendido = true; });
  J.on("ganado", (d) => {
    if (E.pantalla !== "juego" || E.fase === "fin") return;
    E.fase = "fin";
    E.gestoAprendido = true;
    pararMirar();
    const p = P();
    // sin sello al ganar (lo pidió el usuario): el encaje lo dicen la carga, el sonido y la imagen; el texto, solo al lector
    const selloGanado = (ms) => decir(`${t("nivel_fin.ganado")} ${t("nivel_fin.tiempo", { t: reloj(ms, true) })}`);
    if (!p) { selloGanado(d.ms); despues(1300, () => transicion(() => J.irNivel(J.nivel + 1))); return; }
    const res = p.nivelGanado(d.ms);
    // sin ronda en juego (se cerró o se borró por otro lado) la partida no se queda colgada: a Niveles (P0)
    if (!res) { selloGanado(d.ms); despues(1300, () => irA("niveles")); return; }
    selloGanado(res.ms);
    // el último nivel de la ronda sigue como siempre: fin de ronda → subida → ranking
    if (res.fin) { despues(1300, terminarRonda); return; }
    // cualquier otro: la pantalla de nivel ganado (capa practica-fin): delante, el siguiente nivel (la ronda sigue); detrás,
    // salir a Niveles (la ronda queda guardada). El reloj de la ronda no corre con ella abierta: PROGRESO lo paró al ganar y no
    // vuelve hasta el primer toque del nivel siguiente
    despues(1200, () => {
      if (E.pantalla !== "juego") return;
      J.pausar(true);
      abrirCapa({ tipo: "practica-fin", ronda: true, ms: res.ms || d.ms, mejora: !!res.mejora, siguiente: res.siguiente });
    });
  });
  const REINICIO_MS = 650; // del fallo al nivel otra vez: el destello rojo y el golpe del sonido caben, la espera no
  J.on("perdido", (d) => {
    if (E.pantalla !== "juego" || E.fase === "fin") return;
    E.fase = "fin";
    pararMirar();
    const motivo = d && d.motivo === "plazo" ? "plazo" : "forma";
    const texto = motivo === "plazo" ? t("nivel_fin.plazo") : `${t("nivel_fin.perdido")} ${t("nivel_fin.forma")}`;
    // sin sello ni cortina (lo pidió el usuario): el lienzo se tiñe de rojo (pintor.js), suena el fallo (sonido.js) y el
    // nivel vuelve a empezar enseguida, para que perder se sienta ágil. El texto queda para el lector de pantalla.
    // Sin vidas (29 nov 2026): fallar no cuesta nada a la vista y la capa sin-vidas no sale nunca; PROGRESO apunta el fallo.
    decir(texto);
    if (apuntaFallos()) {
      const p = P();
      let res = null;
      try { res = p.nivelPerdido(motivo); } catch (e) { console.error("ui.js · nivelPerdido", e); }
      if (!res && !p.ronda) { despues(1000, () => irA("niveles")); return; } // sin ronda: a Niveles, nunca sin salida (P0)
    }
    // al no encajar, la escena se queda congelada con lo que no casó en rojo (J.noEncaja, pintor.js) J.NO_ENCAJA_MS antes de
    // reiniciar sola; un toque pasado J.NO_ENCAJA_TOQUE_MS (evento «seguir») la salta. El plazo vence y reinicia enseguida
    despues(motivo === "forma" ? J.NO_ENCAJA_MS : REINICIO_MS, () => J.reiniciar());
  });
  J.on("seguir", () => { if (E.pantalla === "juego" && E.fase === "fin") despues(0, () => J.reiniciar()); });
  J.on("pista", () => { if (E.capa && E.capa.tipo === "pausa") actualizarPista(); });

  // la vida cobrada al recargar (PROGRESO.abandono) se rompe a la vista en la portada, una sola vez
  function romperVidaCobrada() {
    vidaPorRomper = false;
    const el = pantallaEl && pantallaEl.querySelector("[data-vidas] .ui-vida.is-perdida");
    const cont = continuarRonda();
    if (cont) decir(t("aviso.vidas", { n: cont.vidas }));
    if (!el) return;
    setTimeout(() => { if (el.isConnected) { sonar("vida"); } }, sinMovimiento() ? 0 : 450);
    setTimeout(() => { if (el.isConnected) { el.className = "ui-vida is-vacia"; el.innerHTML = ico("vida-vacia"); } }, sinMovimiento() ? 0 : 1000);
  }
  // sin vidas: si se puede seguir desde el punto de control, la ronda queda abierta (PROGRESO.terminarRonda la borraría);
  // si no, se cierra como siempre
  function sinVidas(motivo) {
    const p = P(), r = p && p.ronda;
    const control = !!(p && typeof p.puedeControl === "function" && p.puedeControl());
    const capa = { tipo: "sin-vidas", motivo, control, seccion: (r && r.seccion) || E.seccion, k: r ? Math.min(r.k, r.n - 1) : E.k, ms: r ? r.ms : 0 };
    E.fin = null;
    if (!control && p) {
      E.fin = p.terminarRonda();
      if (E.fin) Object.assign(capa, { seccion: E.fin.seccion, k: E.fin.kFinal, ms: E.fin.ms });
    }
    E.finSonado = true; // no hay fin de ronda que celebrar
    J.pausar(true);
    abrirCapa(capa);
    sonar("sin-vidas");
    vibrar([80, 50, 140]);
  }
  // quien no acepta el punto de control cierra la ronda (sin puntos, como al perder antes)
  function cerrarRondaPendiente() {
    const p = P();
    if (!p || !p.ronda || p.ronda.estado !== "sin-vidas") return;
    const d = p.terminarRonda();
    if (!E.fin) E.fin = d;
  }
  function seguirDesdeControl() {
    const p = P(), r = p && typeof p.volverAlControl === "function" ? p.volverAlControl() : null;
    if (!r) { cerrarRondaPendiente(); avisar(t("aviso.bloqueado"), "alerta", "candado"); return; }
    E.capa = null; E.fin = null;
    Object.assign(E, { seccion: r.seccion, modo: "ronda", k: r.k });
    entrarJuego(infoSeccion(r.seccion).desde + r.k);
  }
  function terminarRonda() {
    const p = P();
    E.fin = p ? p.terminarRonda() : null;
    E.finSonado = false;
    E.enviado = null;
    if (E.fin && E.fin.desbloqueada && infoSeccion(E.fin.desbloqueada).n > 0) E.recien = E.fin.desbloqueada;
    irA(E.fin ? "fin" : "niveles");
  }
  function sonidosFin() { // estrellas al estamparse, tic del contador, total, récord y sección abierta
    const d = E.fin;
    E.finSonado = true;
    if (!d || !pantallaEl) return;
    const quieto = sinMovimiento();
    pantallaEl.querySelectorAll(".ui-estrella.is-ganada").forEach((el, i) => {
      if (quieto) setTimeout(() => sonar("estrella", i), 150 * i);
      else el.addEventListener("animationstart", () => sonar("estrella", i), { once: true });
    });
    let ticks = 0;
    const cuenta = quieto ? 0 : setInterval(() => { if (++ticks > 9) clearInterval(cuenta); else sonar("punto"); }, 90);
    setTimeout(() => { clearInterval(cuenta); sonar("total"); }, quieto ? 450 : 950);
    if (d.record) setTimeout(() => sonar("record"), 1500);
    if (d.desbloqueada && infoSeccion(d.desbloqueada).n > 0) setTimeout(() => { sonar("desbloqueo"); avisar(t("ronda.desbloqueada", { seccion: d.desbloqueada }), "bien", "candado-abierto", 3200); }, 2100);
  }
  function celebrarDesbloqueo() { // PULIDO.md 2.3: bloqueada un momento, luego se abre y echa chispas 2,5 s, con su aviso
    const id = E.recien;
    E.recien = null;
    const el = pantallaEl && pantallaEl.querySelector(`.ui-tarjeta-seccion.is-bloqueada[data-seccion="${id}"][data-accion="seccion"]`);
    if (!el) return;
    setTimeout(() => {
      if (!el.isConnected) return;
      el.classList.remove("is-bloqueada");
      el.classList.add("is-disponible", "is-recien-desbloqueada");
      const estado = el.querySelector(".ui-tarjeta-seccion__estado");
      if (estado) estado.innerHTML = ico("jugar");
      el.insertAdjacentHTML("afterbegin", `<span class="ui-chispas" aria-hidden="true">${'<span class="ui-chispa"></span>'.repeat(4)}</span>`);
      sonar("desbloqueo");
      vibrar([20, 40, 20]);
      avisar(t("ronda.desbloqueada", { seccion: id }), "bien", "candado-abierto");
      setTimeout(() => { el.classList.remove("is-recien-desbloqueada"); const c = el.querySelector(".ui-chispas"); if (c) c.remove(); }, 2500);
    }, sinMovimiento() ? 0 : 750);
  }

  // --- pausa ---
  function abrirPausa(sonido = false) {
    if (E.pantalla !== "juego" || E.capa || E.fase === "fin" || ocupado()) return;
    pararMirar();
    J.pausar(true);
    abrirCapa({ tipo: "pausa" });
    if (sonido) sonar("abrir");
  }
  function cerrarPausa(sonido = false) {
    if (!E.capa || E.capa.tipo !== "pausa") return;
    E.capa = null; E.focoCapa = null;
    pintarCapa();
    J.pausar(false);
    if (sonido) sonar("cerrar");
  }
  // tras una pista o la solución: puntos de pista, botones activos, costes y la línea de ayuda, con el foco donde estaba
  function actualizarPista() {
    if (!capaEl || !E.capa || E.capa.tipo !== "pausa") return;
    const caja = capaEl.querySelector("[data-menu-pausa]");
    if (!caja) return;
    const foco = caja.contains(document.activeElement) ? selectorDe(document.activeElement) : null;
    caja.innerHTML = htmlMenuPausa();
    if (foco) { const el = caja.querySelector(foco); if (el) { try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } } }
  }
  // alNo: lo que se hace además al cancelar (reiniciar desde el HUD: soltar la pausa del juego)
  function confirmar({ titulo, texto, si, icono, alSi, alNo = null, peligro = false }) {
    const volver = E.capa, foco = selectorDe(document.activeElement); // al cancelar, el foco vuelve al botón que la abrió
    if (!E.capa) E.focoCapa = foco;
    E.capa = { tipo: "confirmar", titulo, texto, si, icono, alSi, alNo, volver, foco, peligro };
    pintarCapa();
  }
  // reiniciar es gratis (sin vidas, 29 nov 2026): ni coste ni aviso, reinicia directo. Con el nivel ya empezado, PROGRESO apunta
  // el intento como «reinicio» (él decide si cuenta para las estrellas)
  function pedirReinicio() {
    const empezado = !!(J.partida && J.partida.estado !== "espera");
    E.capa = null;
    pintarCapa();
    if (empezado && E.modo === "ronda" && apuntaFallos()) {
      try { P().nivelPerdido("reinicio"); } catch (e) { console.error("ui.js · reinicio", e); }
    }
    transicion(() => { J.reiniciar(); J.pausar(false); });
  }
  // el botón de reiniciar del HUD (pedido del usuario, 29 nov 2026): congela el juego y pregunta; «sí» reinicia como el de la
  // pausa, «no» suelta la pausa y sigue. Con la pausa abierta, la pregunta vuelve a ella al cancelar.
  function pedirReinicioHud() {
    if (E.pantalla !== "juego" || E.fase === "fin" || ocupado()) return;
    if (E.capa && E.capa.tipo !== "pausa") return;
    const desdePausa = !!E.capa;
    if (!desdePausa) { pararMirar(); J.pausar(true); }
    confirmar({
      titulo: t("pausa.reiniciar"), texto: t("pausa.reiniciar_confirma"), si: t("pausa.reiniciar"), icono: "reiniciar",
      alSi: () => { E.focoCapa = null; pedirReinicio(); },
      alNo: desdePausa ? null : () => J.pausar(false),
    });
  }
  function pedirPista() {
    const a = ayudaActual();
    if (!a.hay) { avisar(t("pausa.sin_solucion"), "marca", "info"); return; }
    if (a.todo || a.vistos >= a.total) { avisar(t("aviso.sin_pistas"), "marca", "pista"); return; }
    if (!J.pedirPista()) { avisar(t("pausa.sin_solucion"), "marca", "info"); return; }
    sonar("pista");
    const p = P(), gratis = E.modo === "ronda" && costesAyuda().gratis, resta = p ? p.usarPista() : 0;
    if (resta) avisar(t("aviso.pista", { n: resta }), "marca", "pista");
    else if (gratis) avisar(t("pausa.pista_gratis"), "bien", "pista");
    actualizarPista();
  }
  function pedirSolucion() {
    const a = ayudaActual();
    if (!a.hay) { avisar(t("pausa.sin_solucion"), "marca", "info"); return; }
    if (a.todo) return;
    const dar = () => {
      if (!J.pedirSolucion()) { avisar(t("pausa.sin_solucion"), "marca", "info"); return; }
      sonar("solucion");
      const p = P(), resta = p ? p.usarSolucion() : 0;
      if (resta) avisar(t("aviso.solucion", { n: resta }), "alerta", "solucion");
      actualizarPista();
    };
    if (E.modo !== "ronda") { dar(); return; }
    confirmar({
      titulo: t("pausa.solucion"), texto: t("pausa.solucion_coste", { n: costesAyuda().solucion }), si: t("pausa.solucion"), icono: "solucion",
      alSi: () => { E.capa = { tipo: "pausa" }; pintarCapa({ foco: '[data-accion="solucion"]' }); dar(); },
    });
  }
  function pedirSalida() {
    const salir = () => { const p = P(); if (p) p.salir(); irA("niveles"); };
    if (E.modo !== "ronda") { salir(); return; }
    confirmar({ titulo: t("pausa.salir"), texto: t("pausa.salir_confirma"), si: t("pausa.salir"), icono: "inicio", alSi: salir });
  }

  // --- navegación ---
  function abrirAjustes({ desdePausa = false, foco = null } = {}) {
    E.volver = desdePausa ? { pantalla: "juego" } : { pantalla: E.pantalla, foco: selectorDe(document.activeElement) };
    irA("ajustes", { foco });
  }
  function abrirRanking(seccion) {
    E.volver = { pantalla: E.pantalla, foco: selectorDe(document.activeElement) };
    E.pestana = PESTANAS.includes(seccion) ? seccion : "general";
    irA("ranking");
  }
  function atras() {
    const m = modPantalla(E.pantalla);
    if (m && m.atras) return m.atras(h);
    switch (E.pantalla) {
      case "secciones": return irA("portada", { foco: '[data-accion="jugar"]' });
      case "niveles": return irA("secciones", { foco: `[data-accion="seccion"][data-valor="${E.seccion}"]` });
      case "ajustes": case "ranking": {
        const v = E.volver || { pantalla: "portada" };
        E.volver = null;
        if (v.pantalla === "juego") return irA("juego", { capa: { tipo: "pausa" }, foco: '[data-accion="ajustes-pausa"]' });
        return irA(v.pantalla, { foco: v.foco });
      }
      case "fin": return ACCIONES.niveles();
      default: return null;
    }
  }

  // --- ajustes ---
  function ajustar(cambios) { const p = P(); if (!p) return null; try { return p.ajustar(cambios); } catch (e) { console.error("ui.js · ajustes", e); return null; } }
  function alternarSilencio(boton) {
    const p = P();
    if (!p) return;
    const silencio = !p.ajustes.silencio;
    ajustar({ silencio });
    if (!silencio) sonar("interruptor", true);
    if (boton) {
      boton.classList.toggle("is-activo", !silencio);
      boton.classList.toggle("is-apagado", silencio);
      boton.setAttribute("aria-pressed", String(!silencio));
      boton.innerHTML = ico(silencio ? "sonido-off" : "sonido");
    }
  }
  function ponerIdioma(id) {
    const i = I();
    if (!i || i.idioma === id) return;
    try { i.cargarFuentes(id); } catch (e) { /* sin red: quedan las de respaldo */ }
    i.poner(id); // → I18N.on: repintar
    const nombre = (i.IDIOMAS.find((x) => x.id === id) || {}).nombre || id;
    avisar(t("aviso.idioma", { idioma: nombre }), "bien", "idioma");
  }
  function ponerPlazo(v) {
    ajustar({ acc: { plazo: v === "inf" ? "inf" : Number(v) } });
    repintar();
  }
  function ponerVelocidad(v) {
    ajustar({ acc: { velocidad: Number(v) } });
    repintar();
  }
  function pedirRestablecer() {
    if (E.volver && E.volver.pantalla === "juego") return; // desde la pausa no (P0): el botón ni se pinta
    confirmar({
      titulo: t("ajustes.restablecer"), texto: t("ajustes.restablecer_confirma"), si: t("ajustes.restablecer_si"), icono: "reiniciar", peligro: true,
      alSi: () => {
        const p = P();
        if (p) p.restablecer();
        E.recien = null;
        E.capa = null; E.focoCapa = null;
        repintar();
        enfocarEn(pantallaEl, '[data-accion="restablecer"]');
        avisar(t("ajustes.restablecido"), "bien", "check");
      },
    });
  }

  // --- ranking ---
  async function enviarRanking() {
    const d = E.fin, rk = R(), p = P();
    if (!d || !d.rankeable || E.enviado || E.enviando || !pantallaEl) return;
    const entrada = pantallaEl.querySelector("[data-nombre], .ui-campo__entrada");
    const mf = modPantalla("fin");
    const nombre = rk && rk.sanear ? rk.sanear(entrada ? entrada.value : "") : String(entrada ? entrada.value : "").trim();
    if (!nombre && mf && mf.errorNombre) { correr(mf.errorNombre, pantallaEl, h); sonar("bloqueado"); if (entrada) entrada.focus(); return; }
    if (!nombre) { // el estado de error del kit: .is-error pone en rojo su ui-campo__ayuda, que dice qué falta
      const campo = entrada && entrada.closest(".ui-campo"), ayuda = campo && campo.querySelector(".ui-campo__ayuda");
      if (campo && !campo.classList.contains("is-error")) {
        campo.classList.add("is-error");
        if (ayuda) { ayuda.textContent = t("aviso.nombre"); ayuda.setAttribute("role", "alert"); }
        if (entrada) entrada.setAttribute("aria-invalid", "true");
      }
      sonar("bloqueado");
      if (entrada) entrada.focus();
      return;
    }
    if (p) p.nombre = nombre;
    if (!rk) return;
    E.enviando = true;
    let res = null;
    try { res = await rk.enviar({ ...d, nombre }); } catch (e) { res = null; }
    E.enviando = false;
    if (res && res.ok) {
      E.enviado = { puesto: res.puesto || res.puestoLocal || null, pendiente: !!res.pendiente };
      sonar("total");
      decir(E.enviado.pendiente || !E.enviado.puesto ? t("ronda.pendiente") : t("ronda.enviado", { n: E.enviado.puesto }));
    } else {
      avisar(t(res && res.error === "nombre" ? "aviso.nombre" : "ranking.sin_conexion"), "alerta", "info");
      return;
    }
    if (E.pantalla === "fin" && modPantalla("subida")) { E.subida = { nombre, total: d.total, ms: d.ms, seccion: d.seccion, puesto: E.enviado.puesto }; mostrar("subida"); return; }
    if (E.pantalla === "fin" && mf && mf.enviado) { correr(mf.enviado, pantallaEl, h); return; }
    const caja = E.pantalla === "fin" && pantallaEl.querySelector("[data-fin-acciones]");
    if (caja) { caja.innerHTML = htmlFinAcciones(); enfocarEn(caja); }
  }
  function ponerPestana(id) {
    if (!PESTANAS.includes(id)) return;
    E.pestana = id;
    mostrar("ranking", { foco: `[data-accion="pestana"][data-valor="${id}"]` });
  }

  // --- acciones de los botones (data-accion) ---
  const ACCIONES = {
    // la primera vez (nada guardado) «Jugar» abre directamente la ronda de Fácil en su nivel 1
    // la primera vez (tras el tutorial): la rejilla con el nivel 1 titilando y se entra solo (pasarPorAventura)
    jugar: () => { if (!sinProgreso()) { irA("secciones"); return; } const s = primeraSeccion(); pasarPorAventura(s, 0, () => empezarRonda(s)); },
    seguir: () => seguirRonda(),
    ranking: (v) => abrirRanking(v),
    ajustes: () => abrirAjustes(),
    idioma: () => abrirAjustes({ foco: ".ui-idioma__opcion.is-activo" }),
    sonido: (v, el) => alternarSilencio(el),
    como: () => {
      const p = P();
      if (p && !p.vistoComo) { p.vistoComo = true; E.verComo = false; } else E.verComo = !E.verComo;
      mostrar("portada", { foco: '[data-accion="como"]' });
    },
    atras: () => atras(),
    seccion: (id) => { E.seccion = id; irA("niveles"); },
    "seccion-bloqueada": () => { avisar(t("aviso.bloqueado"), "marca", "candado"); vibrar(20); },
    "empezar-ronda": () => empezarRonda(E.seccion),
    nivel: (k) => empezarRonda(E.seccion, Number(k)), // sin práctica: una ronda desde ese nivel
    "nivel-bloqueado": () => { avisar(t("nivel.requisito"), "marca", "candado"); vibrar(20); },
    pausa: () => (E.capa && E.capa.tipo === "pausa" ? cerrarPausa() : abrirPausa()), // el botón del HUD es un interruptor
    continuar: () => cerrarPausa(),
    reiniciar: () => pedirReinicio(),
    "reiniciar-hud": () => pedirReinicioHud(),
    pista: () => pedirPista(),
    solucion: () => pedirSolucion(),
    "ajustes-pausa": () => abrirAjustes({ desdePausa: true }),
    salir: () => pedirSalida(),
    "confirmar-si": () => { const c = E.capa; if (c && typeof c.alSi === "function") c.alSi(); },
    "confirmar-no": () => {
      const c = E.capa;
      E.capa = c && c.volver ? c.volver : null;
      if (!E.capa) { const foco = E.focoCapa; E.focoCapa = null; pintarCapa({ foco }); } else pintarCapa({ foco: c && c.foco });
      if (c && typeof c.alNo === "function") c.alNo();
    },
    control: () => seguirDesdeControl(),
    reintentar: () => {
      const c = E.capa || {};
      cerrarRondaPendiente();
      E.capa = null;
      empezarRonda(c.seccion || (E.fin && E.fin.seccion) || E.seccion);
    },
    niveles: () => {
      cerrarRondaPendiente();
      if (E.fin && E.pantalla === "fin") E.seccion = E.fin.seccion;
      irA("niveles");
    },
    // nivel ganado (capa practica-fin): el siguiente nivel de la ronda, donde diga PROGRESO
    "ronda-siguiente": () => {
      const c = continuarRonda(), capa = E.capa || {};
      const k = c && c.seccion === E.seccion ? c.k : capa.siguiente;
      E.capa = null; E.focoCapa = null;
      pintarCapa({ enfocar: false });
      if (!Number.isInteger(k)) { irA("niveles"); return; }
      // antes del nivel siguiente, un momento en Aventura con él titilando (pasarPorAventura); la ronda sigue donde iba
      const seccion = E.seccion;
      Object.assign(E, { modo: "ronda", k });
      pasarPorAventura(seccion, k, () => { Object.assign(E, { seccion, modo: "ronda", k }); entrarJuego(infoSeccion(seccion).desde + k); });
    },
    enviar: () => enviarRanking(),
    // del fin de una sección a la siguiente (finronda.js: su botón de arriba a la derecha y la entrada sola a los segundos)
    "seccion-siguiente": (id) => { if (!ORDEN.includes(id)) return; cerrarRondaPendiente(); pasarPorAventura(id, 0, () => empezarRonda(id)); },
    "otra-ronda": () => { const s = (E.fin && E.fin.seccion) || E.seccion; pasarPorAventura(s, 0, () => empezarRonda(s)); },
    lengua: (id) => ponerIdioma(id),
    plazo: (v) => ponerPlazo(v),
    velocidad: (v) => ponerVelocidad(v),
    restablecer: () => pedirRestablecer(),
    pestana: (id) => ponerPestana(id),
  };

  // =====================================================================================================================
  // HUD DE LA PARTIDA (se actualiza en cada cuadro, tocando solo lo que cambia)
  // =====================================================================================================================
  const H = { el: {} };
  function refsHud() {
    const q = (s) => pantallaEl.querySelector(s);
    H.el = {
      vidas: q('[data-hud="vidas"]'), crono: q('[data-hud="crono"]'), marcador: q('[data-hud="marcador"]'), puntos: q('[data-hud="puntos"]'),
      mirar: q('[data-hud="mirar"]'), arriba: q('[data-mirar="1"]'), abajo: q('[data-mirar="-1"]'), gesto: q('[data-hud="gesto"]'), sello: q('[data-hud="sello"]'),
    };
    const txt = (x) => x.querySelector("[data-txt]") || x.querySelector("span");
    H.el.cronoTxt = txt(H.el.crono);
    H.el.marcadorTxt = txt(H.el.marcador);
    H.el.puntosTxt = txt(H.el.puntos);
    Object.assign(H, { puntos: null, crono: "", sinLimite: null, urge: false, marcador: "", mirar: null, recorrido: undefined, gesto: null });
    if (H.el.vidas) H.el.vidas.hidden = true; // sin vidas (29 nov 2026): si el HUD aún trae su pieza, no se ve
    clearTimeout(H.mirarSale);
  }
  const mirarPosible = () => !!(J.vista && (J.vista.max > 1 || J.vista.min < -1));

  // el gesto de «mantén» (ui-gesto): solo en el nivel 1 de Fácil, tras 3 s sin tocar, y nunca más tras el primer acierto
  let ultimoToque = performance.now();
  const tocado = () => { ultimoToque = performance.now(); };
  addEventListener("pointerdown", tocado, true);
  addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") tocado(); }, true);
  function gestoPosible() {
    if (E.gestoAprendido || E.seccion !== primeraSeccion() || E.k !== 0) return false;
    const p = P(), s = p && p.secciones && p.secciones[E.seccion];
    return !(s && (s.completada || s.alcanzado > 0 || (s.niveles || []).some((x) => x != null)));
  }

  function actualizarHud() {
    const el = H.el;
    if (!el.crono || !el.crono.isConnected) return;
    // la fase va en la raíz: montaje.css esconde el HUD mientras se juega y lo enseña antes del primer pulso y al terminar
    if (raiz.dataset.fase !== E.fase) raiz.dataset.fase = E.fase;
    // sin vidas ni práctica (29 nov 2026): la banda lleva nivel, tiempo y puntos; todo nivel se juega en ronda
    const p = P();
    const r = p ? p.ronda : null;
    if (r) {
      // los puntos que lleva la ronda con los costes reales (PUNTOS × multiplicador): niveles − pistas − soluciones − controles
      const pts = Math.max(0, multDe(r.seccion) * (r.k * coste("nivel") - r.pistas * coste("pista") - r.soluciones * coste("solucion") - (r.controles || 0) * coste("control")));
      if (pts !== H.puntos) {
        const sube = H.puntos != null && pts > H.puntos;
        H.puntos = pts;
        el.puntosTxt.textContent = num(pts);
        el.puntos.setAttribute("aria-label", t("hud.puntos", { n: pts }));
        if (sube && !sinMovimiento()) { el.puntos.classList.remove("is-subiendo"); void el.puntos.offsetWidth; el.puntos.classList.add("is-subiendo"); }
      }
    }
    // el cronómetro del HUD (ui-crono--ronda) sube con el tiempo de la ronda. El plazo de cada bloque
    // ya va en el lienzo; con plazo sin límite el crono va en calma (is-sin-limite) con el icono de infinito.
    let plazo = 15;
    try { plazo = typeof J.tiempo === "function" ? J.tiempo() : plazo; } catch (e) { /* el de siempre */ }
    const sinLimite = !Number.isFinite(plazo);
    if (sinLimite !== H.sinLimite) {
      H.sinLimite = sinLimite; H.crono = "";
      el.crono.classList.toggle("is-sin-limite", sinLimite);
      const mh = modPantalla("juego");
      el.crono.innerHTML = mh && mh.crono ? mh.crono(sinLimite, h) : `${ico(sinLimite ? "infinito" : "reloj")} <span></span>`;
      el.cronoTxt = el.crono.querySelector("[data-txt]") || el.crono.querySelector("span");
    }
    const ms = r ? r.ms : 0;
    const txt = reloj(ms);
    if (txt !== H.crono) {
      H.crono = txt;
      el.cronoTxt.textContent = txt;
      el.crono.setAttribute("aria-label", sinLimite ? `${t("hud.tiempo", { t: txt })} · ${t("acc.plazo_inf")}` : t("hud.tiempo", { t: txt }));
    }
    // cuando el bloque más urgente entra en su último 20 %, el lector de pantalla oye lo que le queda (la barra no se oye)
    let urge = false, resta = 0;
    if (!sinLimite && J.partida && J.partida.estado === "juego" && !E.capa) {
      const vivas = (J.masas || []).filter((m) => m.vista && !m.fusionada);
      if (vivas.length) { resta = Math.min(...vivas.map((m) => m.reloj)); urge = resta / plazo < 0.2; }
    }
    if (urge && !H.urge) decir(t("hud.restante", { t: reloj(Math.ceil(Math.max(0, resta)) * 1000) }));
    H.urge = urge;
    const n = infoSeccion(E.seccion).n || 10, marcador = `${num(E.k + 1)}/${num(n)}`;
    if (marcador !== H.marcador) { H.marcador = marcador; el.marcadorTxt.textContent = marcador; el.marcador.setAttribute("aria-label", t("hud.nivel", { n: E.k + 1, total: n })); }
    // mirar el mapa: solo antes del primer pulso; al empezar se va con su salida del kit (is-saliendo). Durante el recorrido del
    // mapa (capa vistazo) se ve encendido, con la flecha hacia donde va la cámara: es el juego el que está mirando
    const enVistazo = !!(E.capa && E.capa.tipo === "vistazo");
    const verMirar = E.fase === "espera" && (!E.capa || enVistazo) && mirarPosible();
    if (verMirar !== H.mirar) {
      const conFoco = !verMirar && el.mirar.contains(document.activeElement);
      const antes = H.mirar;
      H.mirar = verMirar;
      clearTimeout(H.mirarSale);
      if (verMirar) { el.mirar.classList.remove("is-saliendo"); el.mirar.hidden = false; }
      else if (antes && !sinMovimiento() && !E.capa) {
        el.mirar.classList.add("is-saliendo");
        H.mirarSale = setTimeout(() => { el.mirar.hidden = true; el.mirar.classList.remove("is-saliendo"); }, 280);
      } else { el.mirar.hidden = true; el.mirar.classList.remove("is-saliendo"); }
      if (!verMirar) { pararMirar(); el.mirar.classList.remove("is-recorrido"); H.recorrido = undefined; }
      if (conFoco && !E.capa) lienzo.focus({ preventScroll: true }); // el foco no se pierde con los botones de mirar
    }
    if (verMirar) {
      // con el plano del vistazo fuera (nvFase «plano») la cámara ya volvió abajo: el ojito vuelve a su estado normal
      const v = J.vista, rec = enVistazo && E.capa.nvFase !== "plano" ? E.recorrido || 0 : null;
      if (rec != null) { // el recorrido: el ojito encendido (is-recorrido) y la flecha del sentido en amarillo, sin topes
        el.mirar.classList.add("is-recorrido");
        el.arriba.classList.toggle("is-activo", rec > 0);
        el.abajo.classList.toggle("is-activo", rec < 0);
        if (el.arriba.disabled) el.arriba.disabled = false;
        if (el.abajo.disabled) el.abajo.disabled = false;
      } else {
        if (H.recorrido != null) {
          el.mirar.classList.remove("is-recorrido");
          if (!E.mirar) { el.arriba.classList.remove("is-activo"); el.abajo.classList.remove("is-activo"); }
        }
        const tope = (b, lleno) => { if (b.disabled !== lleno && !(lleno && E.mirar && b.classList.contains("is-activo"))) b.disabled = lleno; };
        tope(el.arriba, v.dy >= v.max - 0.5);
        tope(el.abajo, v.dy <= v.min + 0.5);
      }
      H.recorrido = rec;
    }
    const abajo = !!(J.boton && J.boton.abajo);
    if (abajo) tocado();
    const gesto = E.fase !== "fin" && !E.capa && !abajo && gestoPosible() && performance.now() - ultimoToque > 3000;
    if (gesto !== H.gesto) {
      H.gesto = gesto;
      el.gesto.hidden = !gesto;
      if (gesto) decir(t("como.mantener"));
    }
  }

  // --- mirar el mapa (mantener «Arriba» / «Abajo», o las flechas del teclado) ---
  const MIRA = { t: 0 };
  function empezarMirar(dir, por) {
    if (E.pantalla !== "juego" || E.fase !== "espera" || E.capa) return;
    const b = H.el[dir > 0 ? "arriba" : "abajo"];
    if (b && b.disabled) return;
    E.mirar = dir; E.mirarPor = por; MIRA.t = 0;
    if (H.el.arriba) H.el.arriba.classList.toggle("is-activo", dir > 0);
    if (H.el.abajo) H.el.abajo.classList.toggle("is-activo", dir < 0);
    const v = J.vista || { dy: 0, min: 0, max: 0 };
    sonar("mirar", v.max - v.min > 0 ? (v.dy - v.min) / (v.max - v.min) : 0.5);
  }
  function pararMirar() {
    E.mirar = 0; E.mirarPor = null;
    if (H.el.arriba) H.el.arriba.classList.remove("is-activo");
    if (H.el.abajo) H.el.abajo.classList.remove("is-activo");
  }
  function moverVista(dt) {
    if (!E.mirar || typeof J.mirar !== "function") return;
    MIRA.t += dt;
    const vel = 300 + 900 * Math.min(1, MIRA.t / 0.35); // u/s: arranca suave y se acelera
    const antes = J.vista ? J.vista.dy : 0, dy = J.mirar(E.mirar * vel * dt);
    if (dy === antes && MIRA.t > 0.08) pararMirar(); // llegó al tope
  }

  // --- el plan de la pausa: PINTOR.pintarPlan(ctx, ancho, alto, ahora) dibuja la figura con su pista o su solución en el
  // <canvas> de la caja de la silueta (no borra antes: se limpia aquí y queda el fondo del kit) ---
  let planFallo = false;
  function dibujarPlan(ahora) {
    const c = capaEl && capaEl.querySelector("canvas[data-plan]");
    const PI = window.PINTOR;
    if (!c || !PI || typeof PI.pintarPlan !== "function" || planFallo) return;
    const r = c.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const g = c.getContext("2d");
    try {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, w, h);
      PI.pintarPlan(g, w, h, ahora);
    } catch (e) { planFallo = true; console.error("ui.js · PINTOR.pintarPlan", e); const caja = c.parentElement; if (caja) caja.outerHTML = htmlSilueta(); }
  }

  let ultimo = performance.now();
  function cuadro(ahora) {
    const dt = Math.min(0.05, Math.max(0, (ahora - ultimo) / 1000));
    ultimo = ahora;
    if (E.pantalla === "juego") { actualizarHud(); moverVista(dt); }
    if (E.capa && E.capa.tipo === "pausa") dibujarPlan(ahora);
    const mp = pantallaEl && modPantalla(E.pantalla);
    if (mp && mp.cuadro) correr(mp.cuadro, pantallaEl, h, ahora);
    const mc = capaEl && E.capa && modCapa(E.capa.tipo);
    if (mc && mc.cuadro) correr(mc.cuadro, capaEl, h, ahora);
    requestAnimationFrame(cuadro);
  }

  // =====================================================================================================================
  // ENTRADAS: botones, hover y pulsado con sonido, teclado, foco atrapado en los paneles
  // =====================================================================================================================
  const INTERACTIVOS = 'button, input, label.ui-interruptor, [role="tab"], [role="radio"]';
  // lo que no se pulsa pero tiene hover en el kit (chips, piezas del HUD, estrellas ganadas, avisos, filas del ranking):
  // también suena, con el mismo tic casi imperceptible
  const CON_HOVER = ".ui-chip, .ui-vidas, .ui-crono, .ui-marcador, .ui-puntos, .ui-estrella.is-ganada, .ui-aviso, .ui-fila-ranking";
  let hoverEl = null, presionado = null, teclado = false;
  raiz.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse") return;
    const el = e.target.closest(INTERACTIVOS) || e.target.closest(CON_HOVER);
    if (el === hoverEl) return;
    hoverEl = el;
    if (el && !el.disabled && raiz.contains(el)) sonar("hover");
  });
  raiz.addEventListener("pointerout", (e) => { if (!e.relatedTarget || !raiz.contains(e.relatedTarget)) hoverEl = null; });
  raiz.addEventListener("pointerdown", (e) => {
    teclado = false;
    const m = e.target.closest("[data-mirar]");
    if (m && raiz.contains(m)) {
      if (!m.disabled) { try { m.setPointerCapture(e.pointerId); } catch (x) { /* nada */ } empezarMirar(Number(m.dataset.mirar), "puntero"); }
      return;
    }
    const b = e.target.closest("button");
    if (!b || !raiz.contains(b) || b.disabled || ocupado()) return;
    b.classList.add("is-presionado");
    presionado = b;
    if (b.dataset.sonido !== "ninguno") sonar(b.dataset.sonido || "pulsar");
    vibrar(8);
  });
  const soltarPresionado = () => { if (presionado) { presionado.classList.remove("is-presionado"); presionado = null; } };
  const soltarMirar = () => { if (E.mirarPor === "puntero") pararMirar(); };
  for (const ev of ["pointerup", "pointercancel"]) addEventListener(ev, () => { soltarPresionado(); soltarMirar(); }, true);
  raiz.addEventListener("lostpointercapture", soltarMirar);
  addEventListener("blur", () => { soltarPresionado(); pararMirar(); });

  raiz.addEventListener("click", (e) => {
    const el = e.target.closest("[data-accion]");
    if (!el || !raiz.contains(el) || ocupado()) return;
    if (e.detail === 0 && el.dataset.sonido !== "ninguno") sonar(el.dataset.sonido || "pulsar"); // con teclado
    const nv = NV(), extra = nv && nv.acciones[el.dataset.accion];
    const fn = ACCIONES[el.dataset.accion] || (extra ? (v, x, ev) => extra(v, x, h, ev) : null);
    if (fn) { try { fn(el.dataset.valor, el, e); } catch (x) { console.error("ui.js · " + el.dataset.accion, x); } }
  });
  raiz.addEventListener("focusin", (e) => { if (teclado && e.target.matches && e.target.matches(INTERACTIVOS)) sonar("hover"); });

  raiz.addEventListener("input", (e) => {
    const el = e.target;
    if (el.matches("[data-volumen]")) {
      const v = Number(el.value);
      el.style.setProperty("--val", v + "%");
      el.setAttribute("aria-valuetext", t("ajustes.porcentaje", { n: v }));
      ajustar({ volumen: { [el.dataset.volumen]: v / 100 } });
      sonar("deslizar", v / 100);
    } else if (el.matches(".ui-campo__entrada")) {
      const campo = el.closest(".ui-campo");
      if (campo && campo.classList.contains("is-error")) {
        campo.classList.remove("is-error");
        const ayuda = campo.querySelector(".ui-campo__ayuda");
        if (ayuda) { ayuda.textContent = t("ronda.nombre_ayuda", { n: MAX_NOMBRE() }); ayuda.removeAttribute("role"); }
        el.removeAttribute("aria-invalid");
      }
    }
  });
  raiz.addEventListener("change", (e) => {
    const el = e.target;
    if (!el.matches("[data-ajuste]")) return;
    const on = el.checked, dato = el.dataset.ajuste;
    if (dato.startsWith("acc-")) ajustar({ acc: { [dato.slice(4)]: on } });
    else ajustar({ [dato]: on });
    sonar("interruptor", on);
    if (dato === "vibracion" && on) vibrar(30);
    // el texto grande y el contraste cambian el alto de todo: la fila que se acaba de tocar sigue a la vista
    if (dato.startsWith("acc-")) requestAnimationFrame(() => (el.closest(".ui-fila-ajuste") || el).scrollIntoView({ block: "nearest" }));
  });

  function moverEnGrupo(e) { // flechas en pestañas (tablist) y en «más tiempo por bloque» (radiogroup)
    const grupo = e.target.closest('[role="tablist"], [role="radiogroup"]');
    if (!grupo) return false;
    const items = [...grupo.querySelectorAll('[role="tab"], [role="radio"]')];
    const i = items.indexOf(e.target);
    if (i < 0) return false;
    const destino = { ArrowLeft: i - 1, ArrowUp: i - 1, ArrowRight: i + 1, ArrowDown: i + 1, Home: 0, End: items.length - 1 }[e.key];
    if (destino == null) return false;
    e.preventDefault();
    const sig = items[(destino + items.length) % items.length];
    sig.focus();
    sig.click();
    return true;
  }
  function atrapar(e) { // Tab no sale del panel abierto
    const f = [...capaEl.querySelectorAll('button:not([disabled]), input:not([disabled]), [tabindex="0"]')].filter((x) => x.getClientRects().length);
    if (!f.length) return;
    const i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && (i === f.length - 1 || i < 0)) { e.preventDefault(); f[0].focus(); }
  }
  function escape() {
    if (ocupado()) return;
    if (E.capa) {
      if (E.capa.tipo === "pausa") return cerrarPausa(true);
      if (E.capa.tipo === "confirmar") { sonar("atras"); return ACCIONES["confirmar-no"](); }
      const mc = modCapa(E.capa.tipo);
      if (mc && typeof mc.atras === "function") return correr(mc.atras, h, E.capa); // «Cómo se juega», el recorrido del mapa
      return; // nivel ganado: hay que elegir
    }
    if (E.pantalla === "juego") return abrirPausa(true);
    if (["secciones", "niveles", "ajustes", "ranking", "subida"].includes(E.pantalla)) { sonar("atras"); atras(); }
  }
  addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    teclado = true;
    if (e.key === "Tab" && E.capa && capaEl) { atrapar(e); return; }
    if (e.key === "Escape") { e.preventDefault(); escape(); return; }
    const t0 = e.target;
    const enCampo = t0 && t0.closest && t0.closest("input, textarea, select");
    if (enCampo) {
      if (e.key === "Enter" && t0.matches(".ui-campo__entrada")) { e.preventDefault(); enviarRanking(); }
      return;
    }
    if (t0 && t0.getAttribute && /^(tab|radio)$/.test(t0.getAttribute("role") || "") && moverEnGrupo(e)) return;
    if ((e.key === " " || e.key === "Enter") && t0 && t0.dataset && t0.dataset.mirar) {
      e.preventDefault();
      if (!e.repeat) empezarMirar(Number(t0.dataset.mirar), "teclado");
      return;
    }
    if ((e.key === " " || e.key === "Enter") && t0 && t0.matches && t0.matches("#ui button")) t0.classList.add("is-presionado");
    // P también es interruptor: con la pausa abierta la cierra y la partida sigue
    if ((e.key === "p" || e.key === "P") && !e.repeat && E.pantalla === "juego" && E.capa && E.capa.tipo === "pausa" && !ocupado()) { cerrarPausa(true); return; }
    if (E.pantalla === "juego" && !E.capa) {
      if ((e.key === "p" || e.key === "P") && !e.repeat) { abrirPausa(true); return; }
      if ((e.key === "ArrowUp" || e.key === "ArrowDown") && E.fase === "espera") {
        e.preventDefault();
        if (!e.repeat) empezarMirar(e.key === "ArrowUp" ? 1 : -1, "teclado");
      }
    }
  });
  addEventListener("keyup", (e) => {
    if (E.mirarPor === "teclado" && ["ArrowUp", "ArrowDown", " ", "Enter"].includes(e.key)) pararMirar();
    if (e.target && e.target.classList) e.target.classList.remove("is-presionado");
  });
  // con la pestaña oculta a mitad de partida, se abre la pausa; también al poner el móvil apaisado (sale ui-girar encima)
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && E.pantalla === "juego" && !E.capa && E.fase === "juego") abrirPausa();
  });
  if (window.matchMedia) {
    const apaisado = matchMedia("(orientation: landscape) and (pointer: coarse)");
    const alGirar = () => { if (apaisado.matches && E.pantalla === "juego" && !E.capa && E.fase === "juego") abrirPausa(); };
    if (apaisado.addEventListener) apaisado.addEventListener("change", alGirar); else if (apaisado.addListener) apaisado.addListener(alGirar);
  }

  // =====================================================================================================================
  // ARRANQUE
  // =====================================================================================================================
  function aplicarIdioma() {
    const i = I(), lang = i ? i.locale || i.idioma : "es";
    if (i) {
      raiz.setAttribute("lang", lang);
      girar.setAttribute("lang", lang);
      const f = i.fuentes ? i.fuentes() : null;
      if (f && f.escritura !== "latin") { try { i.cargarFuentes(); } catch (e) { /* respaldo del sistema */ } }
    }
    document.title = frase(t("juego.titulo"));
    // el lienzo es el botón del juego (role="application" en index.html): su nombre y lo que se ve en él
    lienzo.setAttribute("aria-label", t("hud.boton"));
    const desc = document.getElementById("mo-lienzo-desc");
    if (desc) desc.textContent = t("hud.lienzo");
    girar.innerHTML = `
      <div class="ui-girar ui-girar--solo-paisaje" role="alertdialog" aria-modal="true" aria-labelledby="mo-girar-texto">
        <div class="ui-girar__tarjeta">
          <div class="ui-girar__escena" aria-hidden="true"><div class="ui-girar__telefono"></div><span class="ui-girar__flecha">${ico("reiniciar")}</span></div>
          <p class="ui-girar__texto" id="mo-girar-texto">${esc(t("aviso.girar"))}</p>
        </div>
      </div>`;
  }
  J.director = { interfaz: "ui/ui.js" }; // el motor solo avisa: el flujo es de aquí
  J.pausar(true);
  escalar();
  aplicarIdioma();
  if (I() && typeof I().on === "function") I().on(() => { aplicarIdioma(); repintar(); });
  if (P() && typeof P().on === "function") {
    P().on("sin-guardado", () => avisar(t("aviso.sin_guardado"), "alerta", "info", 5000));
    P().on("restablecer", () => { if (E.pantalla !== "ajustes") repintar(); });
    P().on("externo", () => { if (E.pantalla !== "juego" && !E.capa) repintar(); }); // otra pestaña cambió el progreso
  }
  if (R() && typeof R().on === "function") R().on((seccion, tabla) => { if (E.pantalla === "ranking" && seccion === E.pestana) pintarRanking(tabla); });
  mostrar("portada");
  // la primera vez, antes de nada: el idioma, con sus banderas (ui/nueva/idioma.js; pedido del usuario, 29 nov 2026)
  { const p0 = P(); if (p0 && !p0.vistoIdioma && modCapa("idioma")) abrirCapa({ tipo: "idioma" }); }
  requestAnimationFrame(cuadro);

  // para probar desde la consola (y para tools/): el estado y los pasos de la interfaz
  window.INTERFAZ = { get estado() { return E; }, mostrar, irA, avisar, transicion, abrirPausa, cerrarPausa, h };
})();
