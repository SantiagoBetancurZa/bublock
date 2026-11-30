// ranking.js · Slapjam #3 · rama edificio («GANCHO»). Un solo ranking (pedido del usuario, 29 nov 2026, bitácora #86): el
// general, donde cada jugador suma TODO lo que ha ganado en todas sus rondas de todas las secciones. Se actualiza solo.
// (Las tablas por sección siguen guardándose como historial, pero la interfaz ya no las muestra.)
// Se carga después de progreso.js (lo usa si está) y antes de ui/ui.js; funciona solo.
//
// Adaptador local (siempre): las rondas de ESTE navegador en localStorage["gancho:ranking:v1"]. Sin jugadores de relleno.
// Adaptador remoto (opcional): RANKING.remoto = { url }.
//   GET  {url}?seccion=<id>&n=50 → { entradas: [{ nombre, puntos, ms, vidas, estrellas, cuando }] }   (id = easy… o general)
//   POST {url}  { seccion, nombre, puntos, ms, vidas, estrellas, id } → { ok, puesto }
//   «id» (de la ronda) va de más para que el servidor pueda descartar repeticiones; el cliente tampoco reenvía lo ya aceptado.
// Con remoto: refresco cada 30 s mientras la pestaña está visible (y al volver a ella o al recuperar la conexión); los envíos
// sin conexión esperan en una cola con reintentos cada vez más espaciados (30 s · 1 min · 2 min … hasta 10 min).
// Orden: más puntos primero; a igualdad, menos tiempo; luego, quien llegó antes.
//
//   RANKING.enviar(entrada) → Promise<{ ok, puesto, puestoLocal, pendiente, duplicado, error }>
//                             entrada: { seccion, nombre, puntos, ms, vidas, estrellas, id? } o el desglose de PROGRESO.terminarRonda()
//   RANKING.leer(seccion)   → Promise<tabla>     tabla: { seccion, entradas: [{ puesto, nombre, puntos, ms, vidas, estrellas,
//                             cuando, yo, pendiente }], origen: "local" | "remoto", cuando, sinConexion, cargando }
//   RANKING.tabla(seccion)  → la última tabla conocida, sin esperar · RANKING.on(fn) → fn(seccion, tabla); devuelve cómo quitarlo
//   RANKING.sanear(nombre) · RANKING.pendientes() · RANKING.vaciarCola() · RANKING.refrescar() · RANKING.borrarLocal() · RANKING.parar()
(function (raiz) {
  const CLAVE = "gancho:ranking:v1";
  const SECCIONES = ["muyfacil", "easy", "normal", "dificil", "leyenda"];
  const GENERAL = "general";
  const MAX_LOCAL = 50, MAX_NOMBRE = 14, CADA = 30000, ESPERA_MAX = 600000, TIEMPO_RED = 8000, MAX_MIOS = 300;

  // ---------- almacenamiento ----------
  const memoria = {};
  function leerAlm() {
    let txt = null;
    try { txt = raiz.localStorage ? raiz.localStorage.getItem(CLAVE) : null; } catch (e) { txt = null; }
    if (txt == null) txt = memoria[CLAVE] || null;
    let d = null;
    try { d = JSON.parse(txt || "null"); } catch (e) { d = null; }
    const s = { local: {}, acum: {}, cola: [], colaFb: [], mios: [], ids: [] };
    if (d && typeof d === "object") {
      for (const id of SECCIONES) s.local[id] = Array.isArray(d.local && d.local[id]) ? d.local[id].map(limpiarEntrada).filter(Boolean) : [];
      s.cola = Array.isArray(d.cola) ? d.cola.filter((c) => c && c.entrada && limpiarEntrada(c.entrada)) : [];
      s.mios = Array.isArray(d.mios) ? d.mios.filter((x) => typeof x === "string").slice(-MAX_MIOS) : [];
      s.ids = Array.isArray(d.ids) ? d.ids.filter((x) => typeof x === "string").slice(-MAX_MIOS) : [];
      s.colaFb = Array.isArray(d.colaFb) ? d.colaFb.map(limpiarEntrada).filter((e) => e && e.id && e.seccion) : [];
      if (d.acum && typeof d.acum === "object") {
        for (const [k, j] of Object.entries(d.acum)) { const e = limpiarAcum(j); if (e) s.acum[k] = e; }
      } else { // datos de antes del ranking único: lo acumulado sale de las rondas guardadas
        for (const id of SECCIONES) for (const e of s.local[id]) sumar(s.acum, e);
      }
    } else for (const id of SECCIONES) s.local[id] = [];
    return s;
  }
  function guardarAlm() {
    const txt = JSON.stringify(datos);
    memoria[CLAVE] = txt;
    try { if (raiz.localStorage) raiz.localStorage.setItem(CLAVE, txt); return true; } catch (e) { return false; }
  }

  // ---------- saneado ----------
  function sanear(nombre) {
    const P = raiz.PROGRESO;
    if (P && typeof P.sanearNombre === "function") return P.sanearNombre(nombre);
    let s = String(nombre == null ? "" : nombre);
    try { s = s.normalize("NFC"); } catch (e) { /* sin normalize */ }
    s = s.replace(/<[^>]*>?/g, "").replace(/[<>&"'`\\]/g, "").replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, "");
    s = s.replace(/\s+/g, " ").trim();
    let partes;
    try { partes = raiz.Intl && Intl.Segmenter ? [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s)].map((x) => x.segment) : Array.from(s); }
    catch (e) { partes = Array.from(s); }
    return partes.slice(0, MAX_NOMBRE).join("").trim();
  }
  const n0 = (x, max = Infinity) => (typeof x === "number" && isFinite(x) ? Math.min(max, Math.max(0, Math.round(x))) : 0);
  // cualquier entrada (propia, guardada o del servidor) a la forma de siempre; null si no sirve
  function limpiarEntrada(e) {
    if (!e || typeof e !== "object") return null;
    const nombre = sanear(e.nombre);
    const puntos = typeof e.puntos === "number" ? e.puntos : e.total;
    if (!nombre || typeof puntos !== "number" || !isFinite(puntos) || puntos < 0) return null;
    const vidas = e.vidas && typeof e.vidas === "object" ? e.vidas.n : e.vidas;
    const sal = { nombre, puntos: n0(puntos), ms: n0(e.ms), vidas: n0(vidas, 9), estrellas: n0(e.estrellas, 3), cuando: n0(e.cuando) || 0 };
    if (typeof e.id === "string" && e.id.length <= 80) sal.id = e.id;
    if (SECCIONES.includes(e.seccion)) sal.seccion = e.seccion;
    return sal;
  }
  const firma = (seccion, e) => [seccion, e.nombre.toLowerCase(), e.puntos, e.ms].join("|");
  // lo acumulado de un jugador (clave: su nombre sin mayúsculas): puntos y tiempo de todas sus rondas, cuántas y la última
  function limpiarAcum(j) {
    if (!j || typeof j !== "object") return null;
    const nombre = sanear(j.nombre);
    if (!nombre) return null;
    return { nombre, puntos: n0(j.puntos), ms: n0(j.ms), rondas: n0(j.rondas), estrellas: n0(j.estrellas), cuando: n0(j.cuando) };
  }
  function sumar(acum, e) {
    const k = e.nombre.toLowerCase(), j = acum[k] || { nombre: e.nombre, puntos: 0, ms: 0, rondas: 0, estrellas: 0, cuando: 0 };
    j.nombre = e.nombre; // se queda la última forma de escribirlo
    j.puntos += e.puntos; j.ms += e.ms; j.rondas += 1; j.estrellas += e.estrellas || 0;
    j.cuando = Math.max(j.cuando, e.cuando || 0);
    acum[k] = j;
  }

  function ordenar(lista) {
    return lista.slice().sort((a, b) => b.puntos - a.puntos || a.ms - b.ms || (a.cuando || 0) - (b.cuando || 0));
  }
  // tabla general: por jugador (nombre sin mayúsculas), su mejor ronda de cada sección, sumadas
  function general(porSeccion) {
    const jug = new Map();
    for (const id of SECCIONES) {
      for (const e of ordenar(porSeccion[id] || [])) {
        const k = e.nombre.toLowerCase();
        if (!jug.has(k)) jug.set(k, { nombre: e.nombre, puntos: 0, ms: 0, vidas: 0, estrellas: 0, cuando: 0, yo: false, pendiente: false, vistas: new Set() });
        const j = jug.get(k);
        if (j.vistas.has(id)) continue; // ya contó su mejor ronda de esta sección
        j.vistas.add(id);
        j.puntos += e.puntos; j.ms += e.ms; j.vidas += e.vidas; j.estrellas += e.estrellas;
        j.cuando = Math.max(j.cuando, e.cuando || 0);
        j.yo = j.yo || !!e.yo; j.pendiente = j.pendiente || !!e.pendiente;
      }
    }
    return ordenar([...jug.values()].map(({ vistas, ...j }) => ({ ...j, secciones: vistas.size })));
  }
  function conPuestos(lista) { return lista.slice(0, MAX_LOCAL).map((e, i) => ({ puesto: i + 1, ...e })); }

  // ---------- estado ----------
  let datos = leerAlm();
  let remoto = null;
  const cache = {};            // seccion → última tabla remota buena
  const tablas = {};           // seccion → última tabla entregada
  const observadas = new Set([GENERAL]);
  const oyentes = new Set();
  let reloj = null, enCurso = null, sinConexion = false;

  function emitir(seccion, tabla) {
    tablas[seccion] = tabla;
    for (const fn of [...oyentes]) { try { fn(seccion, tabla); } catch (e) { console.error(e); } }
  }
  function on(fn) {
    if (typeof fn !== "function") return () => {};
    oyentes.add(fn);
    arrancar();
    return () => oyentes.delete(fn);
  }

  const esMio = (seccion, e) => datos.mios.includes(firma(seccion, e));
  // en la tabla de este dispositivo todas las filas son tuyas: se resalta solo tu ronda más reciente
  const marcarMia = (lista) => { const ult = Math.max(0, ...lista.map((e) => e.cuando || 0)); return lista.map((e) => ({ ...e, yo: (e.cuando || 0) === ult })); };
  // tú, en la tabla general de este dispositivo: el nombre que guarda PROGRESO; si no hay, quien jugó lo último
  function marcarYo(lista) {
    const P = raiz.PROGRESO, mio = P && P.nombre ? String(P.nombre).toLowerCase() : "";
    if (mio && lista.some((e) => e.nombre.toLowerCase() === mio)) return lista.map((e) => ({ ...e, yo: e.nombre.toLowerCase() === mio }));
    return marcarMia(lista);
  }
  function localDe(seccion) {
    if (seccion === GENERAL) return ordenar(marcarYo(Object.values(datos.acum).map((j) => ({ ...j }))));
    return ordenar(marcarMia(datos.local[seccion] || []));
  }
  function tablaLocal(seccion, extra) {
    return { seccion, entradas: conPuestos(localDe(seccion)), origen: "local", cuando: Date.now(), sinConexion: !!(extra && extra.sinConexion), cargando: false };
  }
  // lo que aún espera en la cola se ve en la tabla remota, marcado como pendiente
  function mezclarPendientes(seccion, lista) {
    const ids = new Set(lista.map((e) => firma(seccion, e)));
    const pend = datos.cola.map((c) => c.entrada).filter((e) => e.seccion === seccion && !ids.has(firma(seccion, e)));
    return ordenar([...lista, ...pend.map((e) => ({ ...e, yo: true, pendiente: true }))]);
  }

  // ---------- red ----------
  async function pedir(metodo, url, cuerpo) {
    const f = raiz.fetch;
    if (typeof f !== "function") throw new Error("sin fetch");
    const ctl = typeof AbortController === "function" ? new AbortController() : null;
    const t = ctl ? setTimeout(() => ctl.abort(), TIEMPO_RED) : null;
    try {
      const res = await f(url, {
        method: metodo, signal: ctl ? ctl.signal : undefined, cache: "no-store",
        headers: cuerpo ? { "Content-Type": "application/json" } : undefined, body: cuerpo ? JSON.stringify(cuerpo) : undefined,
      });
      if (res.status >= 500 || res.status === 429 || res.status === 408) { const e = new Error("servidor " + res.status); e.red = true; throw e; }
      let json = null;
      try { json = await res.json(); } catch (e) { json = null; }
      return { status: res.status, ok: res.ok, json };
    } catch (e) { if (e && e.red === undefined) e.red = true; throw e; }
    finally { if (t) clearTimeout(t); }
  }
  const urlLeer = (seccion) => remoto.url + (remoto.url.includes("?") ? "&" : "?") + "seccion=" + encodeURIComponent(seccion) + "&n=" + MAX_LOCAL;

  function marcarConexion(ok) { sinConexion = !ok; }

  // ---------- leer ----------
  async function leer(seccion = GENERAL, { forzar = true } = {}) {
    if (seccion !== GENERAL && !SECCIONES.includes(seccion)) seccion = GENERAL;
    if (seccion === GENERAL && fbListo()) { const t = tablaFb(); emitir(GENERAL, t); return t; }
    observadas.add(seccion);
    arrancar();
    if (!remoto) { const t = tablaLocal(seccion); emitir(seccion, t); return t; }
    if (!forzar && cache[seccion]) return tablas[seccion] || cache[seccion];
    if (!tablas[seccion]) emitir(seccion, { ...(cache[seccion] || tablaLocal(seccion)), cargando: true });
    let tabla;
    try {
      const r = await pedir("GET", urlLeer(seccion));
      if (!r.ok || !r.json || !Array.isArray(r.json.entradas)) throw Object.assign(new Error("respuesta rara"), { red: true });
      marcarConexion(true);
      const crudas = r.json.entradas.map(limpiarEntrada).filter(Boolean);
      const lista = seccion === GENERAL ? marcarYo(crudas) : crudas.map((e) => ({ ...e, yo: esMio(seccion, e) }));
      tabla = { seccion, entradas: conPuestos(seccion === GENERAL ? ordenar(lista) : mezclarPendientes(seccion, lista)), origen: "remoto", cuando: Date.now(), sinConexion: false, cargando: false };
      cache[seccion] = tabla;
    } catch (e) {
      marcarConexion(false);
      // sin conexión: la última tabla buena (con su hora) o, si nunca hubo, la de este dispositivo
      tabla = cache[seccion] ? { ...cache[seccion], sinConexion: true, cargando: false } : tablaLocal(seccion, { sinConexion: true });
    }
    emitir(seccion, tabla);
    return tabla;
  }
  function tabla(seccion = GENERAL) { if (seccion === GENERAL && fbListo()) return tablaFb(); return tablas[seccion] || cache[seccion] || tablaLocal(seccion); }

  // ---------- enviar ----------
  function nuevoId() { return "r-" + Date.now().toString(36) + "-" + Math.floor(Math.random() * 1e9).toString(36); }

  async function enviar(entrada) {
    if (!entrada || typeof entrada !== "object") return { ok: false, error: "entrada" };
    if (entrada.rankeable === false || entrada.sinLimite === true) return { ok: false, error: "sin-limite" };
    if (entrada.completa === false) return { ok: false, error: "incompleta" };
    const seccion = entrada.seccion;
    if (!SECCIONES.includes(seccion)) return { ok: false, error: "seccion" };
    const P = raiz.PROGRESO;
    const e = limpiarEntrada({ ...entrada, nombre: entrada.nombre != null && entrada.nombre !== "" ? entrada.nombre : P && P.nombre, cuando: entrada.cuando || Date.now() });
    if (!e) return { ok: false, error: sanear(entrada.nombre != null ? entrada.nombre : P && P.nombre) ? "datos" : "nombre" };
    e.seccion = seccion;
    e.id = e.id || nuevoId();
    // sin duplicados: el mismo id (la misma ronda) no entra dos veces
    if (datos.ids.includes(e.id)) {
      const enCola = datos.cola.some((c) => c.entrada.id === e.id);
      return { ok: true, duplicado: true, puestoLocal: puestoLocal(seccion, e.id), pendiente: enCola, puesto: null };
    }
    datos.local[seccion] = ordenar([...datos.local[seccion], e]).slice(0, MAX_LOCAL);
    sumar(datos.acum, e);
    datos.mios = [...datos.mios, firma(seccion, e)].slice(-MAX_MIOS);
    datos.ids = [...datos.ids, e.id].slice(-MAX_MIOS);
    if (remoto) datos.cola.push({ entrada: e, intentos: 0, proximo: 0 });
    if (fb.cfg) datos.colaFb.push(e);
    guardarAlm();
    const pl = puestoLocal(seccion, e.id);
    if (fb.cfg) { // el ranking en línea (Firebase): se sube ya si hay conexión; si no, espera en la cola
      const r = await vaciarFb();
      const mia = r.find((x) => x.id === e.id);
      emitir(GENERAL, tablaLocalOMezcla(GENERAL));
      if (mia && mia.ok) return { ok: true, puesto: mia.puesto, puestoLocal: pl, pendiente: false };
      return { ok: true, puesto: pl, puestoLocal: pl, pendiente: true };
    }
    emitir(seccion, tablaLocalOMezcla(seccion));
    emitir(GENERAL, tablaLocalOMezcla(GENERAL));
    if (!remoto) return { ok: true, puesto: pl, puestoLocal: pl, pendiente: false };
    const res = await vaciarCola({ forzar: true });
    const r = res.find((x) => x.id === e.id);
    if (r && r.ok) { leer(seccion); leer(GENERAL); return { ok: true, puesto: r.puesto, puestoLocal: pl, pendiente: false }; }
    if (r && r.rechazada) return { ok: false, error: "rechazada", puestoLocal: pl, pendiente: false };
    return { ok: true, puesto: null, puestoLocal: pl, pendiente: true };
  }
  // el puesto que cuenta es el de la tabla general (el único ranking): el de quien mandó la ronda
  function puestoLocal(seccion, id) {
    const e = Object.values(datos.local).flat().find((x) => x.id === id);
    if (!e) return null;
    const i = ordenar(Object.values(datos.acum)).findIndex((x) => x.nombre.toLowerCase() === e.nombre.toLowerCase());
    return i < 0 ? null : i + 1;
  }
  function tablaLocalOMezcla(seccion) {
    if (seccion === GENERAL && fbListo()) return tablaFb();
    if (remoto && cache[seccion]) {
      const lista = cache[seccion].entradas.map(({ puesto, ...x }) => x).filter((x) => !x.pendiente);
      return { ...cache[seccion], entradas: conPuestos(seccion === GENERAL ? lista : mezclarPendientes(seccion, lista)) };
    }
    return tablaLocal(seccion);
  }

  // manda lo que espera en la cola (uno tras otro; nunca dos vaciados a la vez, así nada sale repetido)
  function vaciarCola({ forzar = false } = {}) {
    if (enCurso) return enCurso.then(() => vaciarCola({ forzar }));
    enCurso = (async () => {
      const resultados = [];
      if (!remoto || !datos.cola.length) return resultados;
      const ahora = Date.now();
      for (const c of datos.cola.slice()) {
        if (!forzar && c.proximo > ahora) continue;
        const e = c.entrada;
        try {
          const r = await pedir("POST", remoto.url, { seccion: e.seccion, nombre: e.nombre, puntos: e.puntos, ms: e.ms, vidas: e.vidas, estrellas: e.estrellas, id: e.id });
          marcarConexion(true);
          datos.cola = datos.cola.filter((x) => x !== c);
          if (r.ok && r.json && r.json.ok !== false) resultados.push({ id: e.id, ok: true, puesto: typeof r.json.puesto === "number" ? r.json.puesto : null });
          else resultados.push({ id: e.id, ok: false, rechazada: true }); // el servidor dijo que no (4xx u ok:false): no se reintenta
        } catch (err) {
          marcarConexion(false);
          c.intentos++;
          c.proximo = Date.now() + Math.min(CADA * Math.pow(2, c.intentos - 1), ESPERA_MAX);
          resultados.push({ id: e.id, ok: false, red: true });
          break; // sin conexión: los demás esperan también
        }
      }
      guardarAlm();
      return resultados;
    })();
    const p = enCurso;
    p.then(() => { if (enCurso === p) enCurso = null; }, () => { if (enCurso === p) enCurso = null; });
    return p;
  }

  // ---------- refresco periódico ----------
  const visible = () => !raiz.document || !raiz.document.hidden;
  async function refrescar() {
    if (!remoto) { for (const s of observadas) emitir(s, tablaLocal(s)); return; }
    await vaciarCola();
    await Promise.all([...observadas].map((s) => leer(s)));
  }
  function tic() { if (visible()) refrescar().catch((e) => console.error(e)); }
  function arrancar() {
    if (reloj || !remoto) return;
    reloj = setInterval(tic, CADA);
    if (reloj && typeof reloj.unref === "function") reloj.unref(); // en Node (pruebas) no retiene el proceso
  }
  function parar() { if (reloj) clearInterval(reloj); reloj = null; }

  if (raiz.addEventListener) {
    raiz.addEventListener("online", () => tic());
    raiz.addEventListener("storage", (ev) => { if (ev && ev.key === CLAVE) { datos = leerAlm(); for (const s of observadas) emitir(s, tablaLocalOMezcla(s)); } });
  }
  if (raiz.document && raiz.document.addEventListener) raiz.document.addEventListener("visibilitychange", () => { if (visible()) tic(); });

  function borrarLocal() {
    for (const id of SECCIONES) datos.local[id] = [];
    datos.acum = {};
    guardarAlm();
    const vistas = new Set([...observadas, ...Object.keys(tablas)]);
    for (const s of vistas) emitir(s, tablaLocalOMezcla(s));
  }
  // restablecer el progreso también vacía las marcas de este dispositivo (la cola de envíos sigue: ya eran tuyas)
  if (raiz.PROGRESO && typeof raiz.PROGRESO.on === "function") raiz.PROGRESO.on("restablecer", () => borrarLocal());

  // ---------- ranking en línea, en tiempo real: Firebase (Firestore + entrada anónima) ----------
  // Lo crea Gemini en Antigravity (ENCARGO-RANKING-FIREBASE.md); ranking-config.js pone window.RANKING_FIREBASE.
  // jugadores/{uid}: { nombre, puntos, ms, rondas, estrellas, cuando, ultima } (lo acumulado; lectura pública, cada uno el suyo)
  // rondas/{id}: cada ronda, creada en la misma transacción que suma (las reglas comprueban la suma). La tabla general se
  // escucha con onSnapshot: cambia sola cuando alguien sube una ronda. Sin config, sin red o si el sitio no deja cargar el SDK,
  // todo sigue con el ranking de este dispositivo y lo pendiente espera en datos.colaFb.
  const SDK = "https://cdn.jsdelivr.net/npm/firebase@10.14.1/";
  const fb = { cfg: null, estado: "apagado", db: null, uid: null, lista: [], recibida: false, enCurso: null, modo: null, adb: null };
  const fbListo = () => fb.estado === "listo" && fb.recibida;
  function tablaFb() {
    return { seccion: GENERAL, entradas: conPuestos(ordenar(fb.lista)), origen: "remoto", cuando: Date.now(),
      sinConexion: !!(raiz.navigator && raiz.navigator.onLine === false), cargando: false };
  }
  function cargarScript(url) {
    return new Promise((ok, mal) => {
      const d = raiz.document;
      if (!d) return mal(new Error("sin documento"));
      const s = d.createElement("script");
      s.src = url; s.async = false; s.onload = () => ok(); s.onerror = () => mal(new Error("no cargó " + url));
      d.head.appendChild(s);
    });
  }
  async function iniciarFb() {
    fb.cfg = raiz.RANKING_FIREBASE && raiz.RANKING_FIREBASE.projectId ? raiz.RANKING_FIREBASE : null;
    if (!fb.cfg || raiz.DESNUDO || fb.estado === "cargando" || fb.estado === "listo") return;
    fb.estado = "cargando";
    try {
      if (!raiz.firebase || !raiz.firebase.firestore) {
        for (const f of ["firebase-app-compat.js", "firebase-auth-compat.js", "firebase-firestore-compat.js"]) await cargarScript(SDK + f);
      }
      const F = raiz.firebase, app = F.apps && F.apps.length ? F.app() : F.initializeApp(fb.cfg);
      const auth = F.auth(app);
      fb.db = F.firestore(app);
      const cred = auth.currentUser ? null : await auth.signInAnonymously();
      fb.uid = (auth.currentUser || (cred && cred.user) || {}).uid || null;
      if (!fb.uid) throw new Error("sin uid");
      fb.estado = "listo";
      fb.db.collection("jugadores").orderBy("puntos", "desc").limit(MAX_LOCAL).onSnapshot((snap) => {
        fb.lista = snap.docs.map((doc) => {
          const x = doc.data() || {}, c = x.cuando && typeof x.cuando.toMillis === "function" ? x.cuando.toMillis() : n0(x.cuando);
          return { nombre: sanear(x.nombre) || "?", puntos: n0(x.puntos), ms: n0(x.ms), rondas: n0(x.rondas), estrellas: n0(x.estrellas), cuando: c, yo: doc.id === fb.uid };
        });
        fb.recibida = true;
        emitir(GENERAL, tablaFb());
      }, (err) => { console.warn("ranking · Firebase", err && err.code); fb.recibida = false; emitir(GENERAL, tablaLocal(GENERAL, { sinConexion: true })); });
      vaciarFb();
    } catch (err) {
      fb.estado = "error";
      console.warn("ranking · Firebase no disponible; sigue el ranking de este dispositivo", err && (err.code || err.message));
    }
  }
  // ---------- dentro de claude.ai (el artefacto del celular): la base de datos del propio artefacto ----------
  // La página publicada no puede salir a otros servidores (Firebase incluido), pero el artefacto trae su base en tiempo real
  // (capacidad db). Mismo modelo: jugadores/{id de quien juega} = { nombre, puntos, ms, rondas, estrellas, cuando, ultima, ids }.
  // Reglas al publicar: todos leen jugadores; cada quien escribe solo el suyo (jugadores/{self}). Sin db o sin identidad,
  // se queda el ranking de este dispositivo.
  async function iniciarArtefacto() {
    const C = raiz.claude;
    if (!C || typeof C.use !== "function" || raiz.DESNUDO || fb.modo) return !!fb.modo;
    let adb = null, user = null, uid = null;
    try { adb = await C.use("db"); } catch (_) { adb = null; }
    if (!adb) return false;
    try { user = await C.use("user"); uid = user ? await user.id() : null; } catch (_) { uid = null; }
    if (!uid) return false;
    fb.modo = "artefacto"; fb.adb = adb; fb.uid = uid; fb.cfg = fb.cfg || { artefacto: true }; fb.estado = "listo";
    // si en 10 s no llega nada, la tabla dice que no hay conexión (y se queda la de este dispositivo)
    const espera = setTimeout(() => { if (!fb.recibida) emitir(GENERAL, tablaLocal(GENERAL, { sinConexion: true })); }, 10000);
    adb.collection("jugadores").orderBy("puntos", "desc").limit(MAX_LOCAL).onSnapshot((snap) => {
      fb.lista = snap.docs.map((doc) => {
        const x = doc.data() || {};
        return { nombre: sanear(x.nombre) || "?", puntos: n0(x.puntos), ms: n0(x.ms), rondas: n0(x.rondas), estrellas: n0(x.estrellas), cuando: n0(x.cuando), yo: doc.id === uid };
      });
      if (!snap.metadata || !snap.metadata.fromCache) clearTimeout(espera);
      fb.recibida = true;
      emitir(GENERAL, tablaFb());
    }, (err) => { clearTimeout(espera); console.warn("ranking · artefacto", err && err.code); fb.recibida = false; fb.estado = "error"; emitir(GENERAL, tablaLocal(GENERAL, { sinConexion: true })); });
    vaciarFb();
    return true;
  }
  async function subirArtefacto(e) {
    const ref = fb.adb.doc("jugadores/" + fb.uid);
    const d = await ref.get(), p = d.exists ? d.data() || {} : {};
    const ids = Array.isArray(p.ids) ? p.ids.filter((x) => typeof x === "string") : [];
    if (ids.includes(e.id)) return n0(p.puntos); // ya estaba sumada (otro intento o la otra pestaña)
    const nuevo = { nombre: e.nombre, puntos: n0(p.puntos) + e.puntos, ms: n0(p.ms) + e.ms, rondas: n0(p.rondas) + 1,
      estrellas: n0(p.estrellas) + e.estrellas, cuando: Date.now(), ultima: e.id, ids: [...ids, e.id].slice(-40) };
    await ref.set(nuevo);
    return nuevo.puntos;
  }
  // sube lo pendiente, una ronda por transacción: lee lo acumulado, crea la ronda y escribe lo acumulado + la ronda
  function vaciarFb() {
    if (fb.enCurso) return fb.enCurso.then(() => vaciarFb());
    fb.enCurso = (async () => {
      const res = [];
      if (fb.estado !== "listo" || !datos.colaFb.length) return res;
      const art = fb.modo === "artefacto", FV = art ? null : raiz.firebase.firestore.FieldValue;
      for (const e of datos.colaFb.slice()) {
        try {
          if (art) {
            const total = await subirArtefacto(e);
            datos.colaFb = datos.colaFb.filter((x) => x.id !== e.id);
            res.push({ id: e.id, ok: true, puesto: fb.lista.filter((x) => !x.yo && x.puntos > total).length + 1 });
            continue;
          }
          const ref = fb.db.collection("jugadores").doc(fb.uid), rref = fb.db.collection("rondas").doc(e.id);
          const total = await fb.db.runTransaction(async (tx) => {
            const d = await tx.get(ref), p = d.exists ? d.data() : {};
            const nuevo = { nombre: e.nombre, puntos: n0(p.puntos) + e.puntos, ms: n0(p.ms) + e.ms, rondas: n0(p.rondas) + 1,
              estrellas: n0(p.estrellas) + e.estrellas, cuando: FV.serverTimestamp(), ultima: e.id };
            tx.set(rref, { uid: fb.uid, nombre: e.nombre, seccion: e.seccion, puntos: e.puntos, ms: e.ms, vidas: e.vidas, estrellas: e.estrellas, cuando: FV.serverTimestamp() });
            tx.set(ref, nuevo);
            return nuevo.puntos;
          });
          datos.colaFb = datos.colaFb.filter((x) => x.id !== e.id);
          const puesto = fb.lista.filter((x) => !x.yo && x.puntos > total).length + 1;
          res.push({ id: e.id, ok: true, puesto });
        } catch (err) {
          const code = err && err.code;
          if (code === "permission-denied" || code === "invalid-argument" || code === "invalid_argument" || code === "not_granted") { // la regla no la acepta (o ya estaba): no se reintenta
            datos.colaFb = datos.colaFb.filter((x) => x.id !== e.id);
            res.push({ id: e.id, ok: false, rechazada: true });
            console.warn("ranking · Firebase rechazó la ronda", e.id, code);
          } else { res.push({ id: e.id, ok: false, red: true }); break; }
        }
      }
      guardarAlm();
      return res;
    })();
    const p = fb.enCurso;
    p.then(() => { if (fb.enCurso === p) fb.enCurso = null; }, () => { if (fb.enCurso === p) fb.enCurso = null; });
    return p;
  }
  if (raiz.addEventListener) raiz.addEventListener("online", () => {
    if (fb.modo === "artefacto") { vaciarFb(); return; }
    if (fb.estado === "error") fb.estado = "apagado"; iniciarFb().then(() => vaciarFb());
  });
  // en claude.ai, la base del artefacto (window.claude llega cuando la página ya cargó); si no, Firebase si hay config
  async function iniciarEnLinea() {
    if (raiz.claude && typeof raiz.claude.use === "function" && await iniciarArtefacto()) return;
    iniciarFb();
  }
  if (raiz.claude) iniciarEnLinea();
  else if (raiz.addEventListener && raiz.document && raiz.document.readyState !== "complete") raiz.addEventListener("load", () => iniciarEnLinea(), { once: true });
  else setTimeout(iniciarEnLinea, 0);

  raiz.RANKING = {
    SECCIONES, GENERAL, MAX_NOMBRE, CADA,
    get remoto() { return remoto; },
    set remoto(v) {
      parar();
      remoto = v && typeof v.url === "string" && v.url ? { url: v.url } : null;
      for (const k of Object.keys(cache)) delete cache[k];
      if (remoto) { arrancar(); tic(); }
    },
    get sinConexion() { return sinConexion; },
    enviar, leer, tabla, on, sanear, ordenar, general, refrescar, vaciarCola, borrarLocal, parar,
    pendientes: () => datos.cola.length + datos.colaFb.length,
    get enLinea() { return fbListo() ? fb.modo || "firebase" : fb.cfg ? fb.estado : null; },
    iniciarFirebase: () => iniciarFb(),
    acumulado: (nombre) => { const j = datos.acum[String(nombre || "").toLowerCase()]; return j ? { ...j } : null; },
    recargar() { datos = leerAlm(); return datos; },
  };
})(typeof window !== "undefined" ? window : globalThis);
