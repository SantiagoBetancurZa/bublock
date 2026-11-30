// telemetria.js · BuBlock · medición anónima del uso (#98, 30 nov 2026). Pedido del usuario: saber cuántas personas juegan,
// cuánto tiempo, dónde tocan y a qué prestan atención. Solo corre si la página trae window.BB_T = { url, v } (lo pone el
// armado de Vercel): en el artefacto de claude.ai, en local y en el constructor no hace nada ni llama a nadie.
//
// Qué mide (sin nombres, sin identificador que dure de una visita a otra, sin posición exacta ni huella del aparato):
//   · la visita: idioma, tamaño de pantalla, táctil o ratón, de dónde viene (el host), si va dentro de un marco (itch), hora
//     local, y dos contadores que viven en este navegador: cuántas visitas lleva y hace cuántos días fue la primera;
//   · el tiempo: visible (pestaña a la vista) y activo (a la vista y con algún gesto en los últimos 30 s), en total y por
//     pantalla (bienvenida, aventura, juego, pausa, plano…): eso es la atención;
//   · los toques: en qué celda del escenario caen (rejilla de 18 × 32 sobre 720 × 1280) por pantalla, y qué botón (data-accion);
//   · los niveles: empezar, ganar, perder (y por qué) o dejarlo a medias, con su tiempo, toques, uniones, roces y pistas;
//   · el rendimiento (cuadros por segundo en partida) y los errores de JavaScript.
// El servidor (api/t) añade el país (lo da Vercel), el tipo de aparato y un resumen de un día de la visita; no guarda la IP.
// Con «No rastrear» o Global Privacy Control activos no se mide nada. Envía cada 45 s y al ocultarse la página (sendBeacon).
(function () {
  "use strict";
  const CFG = window.BB_T;
  if (!CFG || !CFG.url || window.DESNUDO) return;
  const nav = navigator;
  if (nav.globalPrivacyControl === true || nav.doNotTrack === "1" || window.doNotTrack === "1") return;
  const J = window.JUEGO;
  const COLS = 18, FILAS = 32, PERIODO = 45000, OCIO = 30000, MAX_ERRORES = 5;
  const ahora = () => Date.now();

  // ---------- la visita ----------
  const azar = () => { const a = new Uint8Array(9); (window.crypto || window.msCrypto).getRandomValues(a); return Array.from(a, (b) => (b % 36).toString(36)).join(""); };
  let sid; try { sid = azar(); } catch (e) { sid = Math.random().toString(36).slice(2, 11).padEnd(9, "0"); }
  // contadores de este navegador (no salen de aquí más que como «visita n.º» y «días desde la primera»)
  const uso = { n: 1, dias: 0 };
  try {
    const hoy = Math.floor(ahora() / 864e5), g = JSON.parse(localStorage.getItem("bb.uso") || "null") || {};
    uso.n = (g.n | 0) + 1; uso.dias = g.d ? Math.max(0, hoy - g.d) : 0;
    localStorage.setItem("bb.uso", JSON.stringify({ n: uso.n, d: g.d || hoy }));
  } catch (e) { /* sin almacenamiento: cuenta como primera */ }
  const hostDe = (u) => { try { return u ? new URL(u).hostname.slice(0, 60) : ""; } catch (e) { return ""; } };
  let enMarco = false; try { enMarco = window.top !== window.self; } catch (e) { enMarco = true; }
  const idioma = () => (window.I18N && window.I18N.idioma) || "";
  const ajustes = () => {
    const P = window.PROGRESO, a = (P && P.ajustes) || {}, o = {};
    for (const k in a) { const v = a[k]; if (typeof v === "boolean" || typeof v === "number" || (typeof v === "string" && v.length < 20)) o[k] = v; }
    return o;
  };

  // ---------- lo acumulado desde el último envío ----------
  let n = 0;
  const nuevo = () => ({ act: 0, vis: 0, p: {}, c: {}, b: {}, nv: [], e: [], f: 0, ft: 0 });
  let d = nuevo();
  const Z = { act: 0, vis: 0, e: 0, g: 0, p: 0, a: 0, max: "", ult: "" }; // el resumen de la visita, entero en cada envío
  const UI0 = window.BB_UI; // ui.js ya puso la primera pantalla antes de cargar este archivo
  let pantalla = UI0 && UI0.pantalla ? String(UI0.pantalla) + (UI0.capa ? "+" + UI0.capa : "") : "carga", errores = 0, ultimoGesto = ahora(), ajAntes = "";
  Z.ult = pantalla;
  const suma = (o, k, v = 1) => { o[k] = (o[k] || 0) + v; };

  // ---------- el tiempo y la atención: un tic por segundo ----------
  let tic = ahora();
  setInterval(() => {
    const t = ahora(), dt = Math.min(5000, t - tic); tic = t;
    if (document.visibilityState !== "visible") return;
    d.vis += dt; Z.vis += dt;
    const P = d.p[pantalla] || (d.p[pantalla] = [0, 0, 0]); // [ms visible, ms activo, veces]
    P[0] += dt;
    if (t - ultimoGesto < OCIO) { d.act += dt; Z.act += dt; P[1] += dt; }
  }, 1000);
  function cambiar(clave) {
    if (!clave || clave === pantalla) return;
    pantalla = clave; Z.ult = clave;
    (d.p[clave] || (d.p[clave] = [0, 0, 0]))[2]++;
  }
  document.addEventListener("bb:ui", (ev) => {
    const u = ev.detail || {};
    cambiar(String(u.pantalla || "?") + (u.capa ? "+" + u.capa : ""));
  });

  // ---------- los toques: dónde y en qué ----------
  const escena = () => document.getElementById("escena") || document.getElementById("juego");
  const CON_VALOR = { lengua: 1, "nv-idioma-elegir": 1, seccion: 1, "nv-bienvenida-girar": 1 };
  addEventListener("pointerdown", (ev) => {
    ultimoGesto = ahora();
    const el = escena(), r = el && el.getBoundingClientRect();
    if (r && r.width > 0) {
      const x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
      if (x >= 0 && x < 1 && y >= 0 && y < 1) suma(d.c[pantalla] || (d.c[pantalla] = {}), Math.floor(x * COLS) + COLS * Math.floor(y * FILAS));
    }
    const b = ev.target && ev.target.closest ? ev.target.closest("[data-accion]") : null;
    if (b) { const a = b.dataset.accion, v = CON_VALOR[a] ? b.dataset.valor : ""; suma(d.b, (a + (v ? ":" + v : "")).slice(0, 48)); }
    else if (pantalla === "juego" && nivel) nivel.toques++;
  }, true);
  for (const tipo of ["keydown", "pointermove", "wheel", "touchstart"]) addEventListener(tipo, () => { ultimoGesto = ahora(); }, { capture: true, passive: true });

  // ---------- los niveles ----------
  let nivel = null; // { s, k, t0, toques, uniones, roces, pistas }
  const cerrar = (t, extra) => {
    if (!nivel || !nivel.t0) return;
    d.nv.push(Object.assign({ t, s: nivel.s, k: nivel.k, ms: ahora() - nivel.t0, tq: nivel.toques, un: nivel.uniones, ro: nivel.roces, pi: nivel.pistas }, extra || {}));
    Z[t]++; nivel.t0 = 0;
  };
  if (J && typeof J.on === "function") {
    J.on("nivel", (e) => {
      cerrar("a"); // cargar otro nivel (o reiniciar) con uno a medias: lo dejó
      nivel = { s: String((e && e.seccion) || "?"), k: (e && e.k) | 0, t0: 0, toques: 0, uniones: 0, roces: 0, pistas: 0 };
    });
    J.on("empieza", () => {
      if (!nivel) return;
      nivel.t0 = ahora(); Z.e++;
      d.nv.push({ t: "e", s: nivel.s, k: nivel.k });
      const orden = ["muyfacil", "easy", "normal", "dificil", "leyenda"], pos = (c) => { const [s, k] = c.split(":"); return orden.indexOf(s) * 100 + (k | 0); };
      const c = nivel.s + ":" + nivel.k;
      if (!Z.max || pos(c) > pos(Z.max)) Z.max = c;
    });
    J.on("union", () => { if (nivel) nivel.uniones++; });
    J.on("roce", () => { if (nivel) nivel.roces++; });
    J.on("pista", () => { if (nivel) nivel.pistas++; });
    J.on("ganado", () => cerrar("g"));
    J.on("perdido", (e) => cerrar("p", { ca: String((e && e.motivo) || "").slice(0, 12) }));
  }

  // ---------- el rendimiento: cuadros en partida ----------
  let cuadroAntes = 0;
  const cuadro = (t) => {
    if (pantalla === "juego" && cuadroAntes && document.visibilityState === "visible") { const dt = t - cuadroAntes; if (dt < 250) { d.f++; d.ft += dt; } }
    cuadroAntes = t;
    requestAnimationFrame(cuadro);
  };
  requestAnimationFrame(cuadro);

  // ---------- los errores ----------
  const error = (m, donde) => {
    if (errores >= MAX_ERRORES) return;
    errores++;
    d.e.push((String(m || "?").slice(0, 120) + (donde ? " @" + donde : "")).slice(0, 180));
  };
  addEventListener("error", (ev) => error(ev.message, ev.filename ? ev.filename.split("/").pop().split("?")[0] + ":" + ev.lineno + ":" + ev.colno : ""));
  addEventListener("unhandledrejection", (ev) => error("promesa: " + (ev.reason && (ev.reason.message || ev.reason)), ""));

  // ---------- el envío ----------
  function paquete(fin) {
    const o = { s: sid, n, v: String(CFG.v || ""), z: Object.assign({}, Z) };
    if (n === 0) {
      const sc = window.screen || {};
      o.ini = { l: idioma(), ln: String(nav.language || "").slice(0, 12), w: window.innerWidth, h: window.innerHeight, sw: sc.width | 0, sh: sc.height | 0,
        d: Math.round((window.devicePixelRatio || 1) * 100) / 100, t: (nav.maxTouchPoints | 0) > 0 ? 1 : 0, r: hostDe(document.referrer), m: enMarco ? 1 : 0,
        ns: uso.n, dd: uso.dias, hl: new Date().getHours(), aj: ajustes() };
      ajAntes = JSON.stringify(o.ini.aj) + "|" + o.ini.l;
    } else {
      const aj = ajustes(), firma = JSON.stringify(aj) + "|" + idioma();
      if (firma !== ajAntes) { ajAntes = firma; o.aj = aj; o.l = idioma(); }
    }
    if (d.act || d.vis) o.t = [Math.round(d.act), Math.round(d.vis)];
    for (const k in d.p) { const P = d.p[k]; if (P[0] || P[2]) (o.p || (o.p = {}))[k] = [Math.round(P[0]), Math.round(P[1]), P[2]]; }
    if (Object.keys(d.c).length) o.c = d.c;
    if (Object.keys(d.b).length) o.b = d.b;
    if (d.nv.length) o.nv = d.nv;
    if (d.e.length) o.e = d.e;
    if (d.f > 30) o.f = [d.f, Math.round(d.ft)];
    if (fin) o.fin = 1;
    return o;
  }
  function enviar(fin) {
    if (fin) cerrarAMedias();
    const vacio = !d.vis && !d.nv.length && !Object.keys(d.b).length && !d.e.length;
    if (n > 0 && vacio) return; // el primero va siempre (es la visita); los demás, solo si hay algo nuevo
    const cuerpo = JSON.stringify(paquete(fin));
    n++; d = nuevo();
    (d.p[pantalla] = [0, 0, 0]);
    try {
      if (nav.sendBeacon && nav.sendBeacon(CFG.url, new Blob([cuerpo], { type: "text/plain" }))) return;
    } catch (e) { /* sigue con fetch */ }
    try { fetch(CFG.url, { method: "POST", body: cuerpo, keepalive: true, headers: { "Content-Type": "text/plain" } }).catch(() => null); } catch (e) { /* sin red */ }
  }
  // al irse con un nivel a medias: lo cuenta como dejado, una sola vez por nivel (si vuelve y sigue, no se repite)
  function cerrarAMedias() {
    if (!nivel || !nivel.t0 || nivel.dejado) return;
    nivel.dejado = true;
    d.nv.push({ t: "a", s: nivel.s, k: nivel.k, ms: ahora() - nivel.t0, tq: nivel.toques, un: nivel.uniones, ro: nivel.roces, pi: nivel.pistas, sal: 1 });
    Z.a++;
  }
  setTimeout(() => enviar(false), 4000); // la visita, en cuanto arranca
  setInterval(() => { if (document.visibilityState === "visible") enviar(false); }, PERIODO);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") enviar(true); });
  addEventListener("pagehide", () => enviar(true));
})();
