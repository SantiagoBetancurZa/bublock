// progreso.js · Slapjam #3 · rama edificio («GANCHO»). Estado y reglas del jugador: ajustes, secciones, rondas con vidas,
// reloj de juego, pistas y soluciones, puntaje al terminar la ronda, estrellas, desbloqueo en cadena, práctica y récords.
// Lógica pura (sin dibujar nada): la interfaz la consulta y se entera de los cambios con PROGRESO.on(fn).
// Se carga después de juego.js, sonido.js, musica.js e i18n.js (los usa si están) y antes de ranking.js y ui/ui.js.
// Las reglas están en CONTRATOS.md, «Puntos y vidas»; las pruebas, en tools/prueba-progreso.mjs.
//
// Guardado: localStorage["gancho:progreso:v1"] (JSON). Si el almacenamiento falta o está bloqueado, todo sigue en memoria
// y se avisa una vez con el evento "sin-guardado". Un JSON roto se aparta en "gancho:progreso:v1:roto" y se empieza de cero.
//
// Ronda: empezarRonda(seccion, { desde: k }) → { seccion, desde, k, ms, pistas, soluciones, fallos, intentos, … }. Por nivel la
// interfaz llama nivelGanado(ms) o nivelPerdido(motivo). Tras el último nivel llama terminarRonda() → el desglose de puntos.
// Sin vidas (pedido del usuario, 29 nov 2026: «retiremos las vidas del juego»): fallar nunca resta ni devuelve; se reintenta
// el mismo nivel y la ronda solo termina al pasar el último. No hay punto de control, ni vida cobrada al recargar o reiniciar.
// ronda.vidas se queda en vidasIni solo porque el ranking (y las reglas de Firebase) lo envían. Sin modo práctica: un nivel
// suelto de la rejilla empieza una ronda desde ese nivel (la API de práctica sigue por compatibilidad).
// El reloj de la ronda (ronda.ms) corre solo mientras se juega: si existe JUEGO.on se engancha solo a los eventos del motor
// («empieza» lo arranca; «pausa», «ganado», «perdido» y «nivel» lo paran); si no, la interfaz usa PROGRESO.correr(bool).
(function (raiz) {
  const CLAVE = "gancho:progreso:v1";
  const VERSION = 1;
  const ORDEN = ["muyfacil", "easy", "normal", "dificil", "leyenda"];
  const ABIERTAS = ["muyfacil"]; // abierta desde el principio; las demás se abren en cadena al terminar la anterior (#102: Fácil ya no viene abierta)
  const VIDAS = { muyfacil: 5, easy: 5, normal: 4, dificil: 3, leyenda: 3 };
  const MULT = { muyfacil: 0.5, easy: 1, normal: 2, dificil: 3, leyenda: 5 };
  const PUNTOS = { nivel: 1000, vida: 400, tiempo: 3000, pista: 150, solucion: 500, control: 1000 };
  const FACTOR_REF = 2.2;        // tiempo de referencia = 2,2 × la suma de los tiempos del resolver
  const SEG_DEFECTO = { muyfacil: 18, easy: 23, normal: 28, dificil: 34, leyenda: 40 }; // s por nivel si falta su solución (easy ≈ media del resolver)
  const VELOCIDADES = [1, 0.75, 0.5]; // «velocidad del juego» (accesibilidad): multiplica el paso del motor (J.ajustes.velocidad)
  const CONTROL = 5;                 // punto de control: el índice del nivel 6 de cada ronda
  const PLAZOS = [1, 1.5, 2, Infinity]; // «más tiempo por bloque»: multiplica el plazo del motor (J.ajustes.plazo)
  const MAX_NOMBRE = 14;
  const HAY_VIDAS = false;           // 29 nov 2026: el juego ya no tiene vidas (VIDAS queda solo como dato para el ranking)
  const infinitas = () => true;      // compatibilidad: todas las secciones tienen «vidas infinitas»
  // estrellas de la ronda (sin vidas): por los fallos de la ronda, con tolerancia según los niveles jugados (N):
  // ★★★ sin soluciones y como mucho ⌊N/5⌋ fallos · ★★ como mucho ⌊N/2⌋ fallos · ★ terminarla. Reiniciar no es fallo.
  const ESTRELLAS = Object.freeze({ tres: 5, dos: 2 }); // un fallo por cada 5 niveles (★★★) o por cada 2 (★★)
  const tolerancia = (jugados) => ({ tres: Math.floor(Math.max(0, jugados) / ESTRELLAS.tres), dos: Math.floor(Math.max(0, jugados) / ESTRELLAS.dos) });

  // ---------- almacenamiento tolerante ----------
  const memoria = {};
  let almacenOk = true, avisadoSinGuardado = false;
  function alm() { try { return raiz.localStorage || null; } catch (e) { return null; } }
  function leerCrudo(clave) {
    const a = alm();
    if (a) { try { const v = a.getItem(clave); return v != null ? v : (clave in memoria ? memoria[clave] : null); } catch (e) { almacenOk = false; } }
    else almacenOk = false;
    return clave in memoria ? memoria[clave] : null;
  }
  function escribirCrudo(clave, valor) {
    memoria[clave] = valor;
    const a = alm();
    if (a) { try { a.setItem(clave, valor); almacenOk = true; return true; } catch (e) { /* bloqueado o lleno */ } }
    almacenOk = false;
    if (!avisadoSinGuardado) { avisadoSinGuardado = true; emitir("sin-guardado", {}); }
    return false;
  }

  // ---------- valores por defecto y migración ----------
  function prefiereQuieto() {
    try { return !!(raiz.matchMedia && raiz.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; }
  }
  function ajustesPorDefecto() {
    return {
      idioma: null, // null = automático (lo decide I18N con el idioma del navegador)
      volumen: { maestro: 0.8, efectos: 1, musica: 0.6 },
      silencio: false,
      vibracion: true,
      ayuda: true,   // la ruta regalada (el amarillo, la flecha, los números y el plano); el interruptor de ayuda la apaga
      acc: { contraste: false, movimiento: prefiereQuieto(), textoGrande: false, daltonismo: false, plazo: 1, velocidad: 1 },
    };
  }
  function seccionPorDefecto(id) {
    // alcanzado: el índice (0–n−1) más alto al que llegaste en una ronda; niveles[k]: tu mejor tiempo en ese nivel (ms) o null
    return { desbloqueada: ABIERTAS.includes(id), completada: false, alcanzado: 0, mejor: null, estrellas: 0, rondas: 0, niveles: [] };
  }
  function porDefecto() {
    const secciones = {};
    for (const id of ORDEN) secciones[id] = seccionPorDefecto(id);
    return { v: VERSION, nombre: "", visto: { como: false, idioma: false }, ajustes: ajustesPorDefecto(), secciones, ronda: null, jugado: 0 };
  }

  const esObj = (x) => x && typeof x === "object" && !Array.isArray(x);
  const num = (x, def, min = -Infinity, max = Infinity) => (typeof x === "number" && isFinite(x) ? Math.min(max, Math.max(min, x)) : def);
  const ent = (x, def, min, max) => Math.round(num(x, def, min, max));
  const bool = (x, def) => (typeof x === "boolean" ? x : def);
  const plazoDe = (x) => {
    if (x === "inf" || x === Infinity) return Infinity;
    return PLAZOS.includes(x) ? x : 1;
  };

  function sanearNombre(nombre) {
    let s = String(nombre == null ? "" : nombre);
    try { s = s.normalize("NFC"); } catch (e) { /* sin normalize */ }
    s = s.replace(/<[^>]*>?/g, "").replace(/[<>&"'`\\]/g, "").replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, "");
    s = s.replace(/\s+/g, " ").trim();
    let partes;
    try { partes = raiz.Intl && Intl.Segmenter ? [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s)].map((x) => x.segment) : Array.from(s); }
    catch (e) { partes = Array.from(s); }
    return partes.slice(0, MAX_NOMBRE).join("").trim();
  }

  function migrarMejor(m) {
    if (!esObj(m) || typeof m.puntos !== "number") return null;
    return { puntos: ent(m.puntos, 0, 0), ms: ent(m.ms, 0, 0), vidas: ent(m.vidas, 0, 0, 9), estrellas: ent(m.estrellas, 0, 0, 3), cuando: num(m.cuando, 0) };
  }
  function migrarRonda(r) {
    if (!esObj(r) || !ORDEN.includes(r.seccion)) return null;
    const vidasIni = ent(r.vidasIni, VIDAS[r.seccion], 1, 9);
    // sin vidas: una ronda guardada «sin-vidas» (de antes del cambio) sigue en juego, con las vidas de siempre
    const estado = r.estado === "completa" ? "completa" : "jugando";
    const k = ent(r.k, 0, 0, 99);
    return {
      id: typeof r.id === "string" ? r.id : nuevoId(), seccion: r.seccion, n: ent(r.n, 10, 1, 99), k, desde: ent(r.desde, 0, 0, k),
      vidas: vidasIni, vidasIni, ms: num(r.ms, 0, 0), msIntento: 0, fallos: ent(r.fallos, 0, 0),
      pistas: ent(r.pistas, 0, 0), soluciones: ent(r.soluciones, 0, 0), intentos: ent(r.intentos, 1, 1), perdidos: ent(r.perdidos, 0, 0),
      tiempos: Array.isArray(r.tiempos) ? r.tiempos.map((x) => num(x, null, 0)) : [],
      sinLimite: !!r.sinLimite, plazo: plazoDe(r.plazo), estado, empezada: num(r.empezada, Date.now()), enJuego: !!r.enJuego,
      asistida: !!r.asistida, controles: ent(r.controles, 0, 0), fallosNivel: ent(r.fallosNivel, 0, 0), gratisUsada: !!r.gratisUsada,
    };
  }

  // de cualquier cosa guardada (versión 0 sin «v», a medias o de una versión futura) a un estado válido de la versión 1
  function migrar(crudo) {
    const e = porDefecto();
    if (!esObj(crudo)) return e;
    const d = crudo;
    // versión 0 (borradores previos): idioma y volumen sueltos en la raíz
    if (d.v == null) {
      if (typeof d.idioma === "string") d.ajustes = { ...(d.ajustes || {}), idioma: d.idioma };
      if (typeof d.volumen === "number") d.ajustes = { ...(d.ajustes || {}), volumen: { maestro: d.volumen } };
    }
    e.nombre = sanearNombre(d.nombre);
    e.jugado = num(d.jugado, 0, 0); // ms jugados en total (rondas y práctica), para «Tiempo jugado» en Opciones
    e.visto.como = !!(esObj(d.visto) && d.visto.como);
    e.visto.idioma = !!(esObj(d.visto) && d.visto.idioma); // la pregunta del idioma de la primera vez (ui/nueva/idioma.js)
    const a = esObj(d.ajustes) ? d.ajustes : {};
    e.ajustes.idioma = typeof a.idioma === "string" ? a.idioma : null;
    const vol = typeof a.volumen === "number" ? { maestro: a.volumen } : esObj(a.volumen) ? a.volumen : {};
    for (const k of ["maestro", "efectos", "musica"]) e.ajustes.volumen[k] = num(vol[k], e.ajustes.volumen[k], 0, 1);
    e.ajustes.silencio = bool(a.silencio, false);
    e.ajustes.vibracion = bool(a.vibracion, true);
    e.ajustes.ayuda = bool(a.ayuda, true);
    const acc = esObj(a.acc) ? a.acc : {};
    for (const k of ["contraste", "movimiento", "textoGrande", "daltonismo"]) e.ajustes.acc[k] = bool(acc[k], e.ajustes.acc[k]);
    if ("plazo" in acc) e.ajustes.acc.plazo = plazoDe(acc.plazo);
    if (VELOCIDADES.includes(acc.velocidad)) e.ajustes.acc.velocidad = acc.velocidad;
    const ss = esObj(d.secciones) ? d.secciones : {};
    for (const id of ORDEN) {
      const s = esObj(ss[id]) ? ss[id] : {}, o = e.secciones[id];
      o.completada = bool(s.completada, false);
      o.desbloqueada = ABIERTAS.includes(id) || bool(s.desbloqueada, false) || o.completada;
      o.alcanzado = ent(s.alcanzado, 0, 0, 99);
      o.mejor = migrarMejor(s.mejor);
      o.estrellas = Math.max(ent(s.estrellas, 0, 0, 3), o.mejor ? o.mejor.estrellas : 0);
      o.rondas = ent(s.rondas, 0, 0);
      o.niveles = Array.isArray(s.niveles) ? s.niveles.map((x) => (typeof x === "number" && isFinite(x) && x > 0 ? Math.round(x) : null)) : [];
    }
    // la cadena: terminar una sección abre la siguiente
    for (let i = 0; i + 1 < ORDEN.length; i++) if (e.secciones[ORDEN[i]].completada) e.secciones[ORDEN[i + 1]].desbloqueada = true;
    // #102: una sección guardada como abierta de cuando Fácil venía abierta se vuelve a cerrar si la anterior no está
    // terminada y en ella no hay nada jugado (lo ya jugado no se le quita a nadie)
    for (let i = 1; i < ORDEN.length; i++) {
      const o = e.secciones[ORDEN[i]], antes = e.secciones[ORDEN[i - 1]];
      const jugada = o.completada || o.alcanzado > 0 || o.rondas > 0 || !!o.mejor;
      if (!ABIERTAS.includes(ORDEN[i]) && !antes.completada && !jugada) o.desbloqueada = false;
    }
    e.ronda = migrarRonda(d.ronda);
    if (e.ronda && !e.secciones[e.ronda.seccion].desbloqueada) e.ronda = null;
    return e;
  }

  function serializar(e) {
    return JSON.stringify(e, (k, v) => (v === Infinity ? "inf" : k === "msIntento" ? 0 : v));
  }

  // ---------- estado ----------
  let contador = 0;
  const oyentes = new Set();
  let estado = cargar();
  // si la página se cerró o se recargó con un nivel de la ronda en juego, ese intento se apunta como perdido. Sin vidas
  // (29 nov 2026) recargar es gratis, como reiniciar: no resta nada ni cuenta como fallo. Devuelve si cobró una vida (nunca).
  function cobrarAbandono() {
    const r = estado.ronda;
    if (!r || r.estado !== "jugando" || !r.enJuego) return false;
    r.enJuego = false; r.perdidos++; r.intentos++;
    escribirCrudo(CLAVE, serializar(estado));
    return false;
  }
  const abandono = cobrarAbandono();
  let practica = null; // { seccion, k, msIntento, intentos, pistas, soluciones } mientras practicas un nivel suelto
  const reloj = { corriendo: false, desde: 0, porVisibilidad: false };

  function cargar() {
    const txt = leerCrudo(CLAVE);
    if (txt == null) return porDefecto();
    try { return migrar(JSON.parse(txt)); }
    catch (e) { escribirCrudoSeguro(CLAVE + ":roto", txt); return porDefecto(); }
  }
  function escribirCrudoSeguro(clave, valor) { const a = alm(); try { if (a) a.setItem(clave, valor); } catch (e) { /* nada */ } }
  function guardar() { acumular(); return escribirCrudo(CLAVE, serializar(estado)); }

  function emitir(tipo, datos) {
    for (const o of [...oyentes]) {
      if (o.tipo && o.tipo !== tipo) continue;
      try { o.fn(tipo, datos); } catch (e) { console.error(e); }
    }
  }
  // on(fn) → fn(tipo, datos) para todos los eventos; on("fin", fn) solo para uno. Devuelve la función para quitarlo.
  // Eventos: ajustes · ronda (empieza) · nivel (ganado) · fallo (nivel perdido; antes «vida») · pista · solucion · fin ·
  //          desbloqueo · record · practica · salir · restablecer · nombre · sin-guardado
  function on(a, b) {
    const o = typeof a === "function" ? { fn: a } : { tipo: a, fn: b };
    if (typeof o.fn !== "function") return () => {};
    oyentes.add(o);
    return () => oyentes.delete(o);
  }

  function nuevoId() { return Date.now().toString(36) + "-" + Math.floor(Math.random() * 1e9).toString(36) + "-" + (contador++).toString(36); }

  // ---------- secciones y niveles (lo que diga el motor; si falta, lo que haya en las listas de niveles) ----------
  function infoSeccion(id) {
    const J = raiz.JUEGO;
    if (J && Array.isArray(J.SECCIONES)) {
      const s = J.SECCIONES.find((x) => x.id === id);
      if (!s) return { id, desde: -1, n: 0, niveles: [] };
      const lista = Array.isArray(J.niveles) ? J.niveles.slice(s.desde, s.desde + s.n) : null;
      return { id, desde: s.desde, n: s.n, niveles: lista };
    }
    // motor de hoy (sin secciones): JUEGO.niveles son los fáciles
    if (id === "easy") {
      const lista = (J && Array.isArray(J.niveles) && J.niveles) || (Array.isArray(raiz.NIVELES_EDITADOS) && raiz.NIVELES_EDITADOS) || null;
      return { id, desde: 0, n: lista ? lista.length : 10, niveles: lista };
    }
    const lista = raiz.NIVELES_SECCIONES && Array.isArray(raiz.NIVELES_SECCIONES[id]) ? raiz.NIVELES_SECCIONES[id] : null;
    return { id, desde: -1, n: lista ? lista.length : 0, niveles: lista };
  }
  function disponibles() { return ORDEN.filter((id) => infoSeccion(id).n > 0); }

  // la firma de un nivel: la misma de juego.js y tools/resolver.mjs (si el motor la expone, se usa la suya)
  function firmaNivel(n) {
    const J = raiz.JUEGO;
    if (J && typeof J.firmaNivel === "function") return J.firmaNivel(n);
    const TIEMPO = (J && J.TIEMPO) || 15;
    const s = JSON.stringify([n.figura.map((c) => [c.col, c.dy, c.tipo || "caja"]).sort(), n.masas.map((m) => [m.col, m.y0, m.tipo || "caja"]), n.tiempo || TIEMPO]);
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
    return (h >>> 0).toString(36);
  }

  // tiempos de referencia de una sección: por nivel el del resolver (cuadros / 60 s); si falta, SEG_DEFECTO. Con desde = k,
  // par y ref suman solo los niveles de k al final (una ronda que empezó en el nivel k); porNivel sigue con todos
  function referencia(id, desde = 0) {
    const info = infoSeccion(id), sol = raiz.SOLUCIONES || {};
    const n = info.n || 10;
    const porNivel = [], deResolver = [];
    // sin objetos de nivel no se puede firmar: se buscan por número (las fáciles: nivel 1–10; las demás, si traen «seccion»)
    const porNumero = Object.values(sol).filter((s) => s && typeof s.cuadros === "number" && (s.seccion ? s.seccion === id : id === "easy"));
    for (let k = 0; k < n; k++) {
      let s = null;
      if (info.niveles && info.niveles[k]) { try { s = sol[firmaNivel(info.niveles[k])] || null; } catch (e) { s = null; } }
      else s = porNumero.find((x) => x.nivel === k + 1 + (x.seccion ? 0 : Math.max(0, info.desde))) || null;
      const ok = s && typeof s.cuadros === "number" && s.cuadros > 0;
      porNivel.push(ok ? (s.cuadros / 60) * 1000 : SEG_DEFECTO[id] * 1000);
      deResolver.push(!!ok);
    }
    const d0 = Math.max(0, Math.min(n, Math.round(desde) || 0));
    const par = porNivel.slice(d0).reduce((a, b) => a + b, 0);
    return { par, ref: par * FACTOR_REF, porNivel, completa: deResolver.slice(d0).every(Boolean), deResolver, desde: d0 };
  }

  // ---------- puntaje (función pura) ----------
  // datos: { seccion, n, desde, ms, pistas, soluciones, fallos, completa, vidas?, vidasIni? } · ref: { par, ref } (por defecto,
  // referencia(seccion, desde)). n = niveles de la sección; la ronda juega N = n − desde (desde = 0: la ronda entera).
  // Sin vidas (29 nov 2026): total = N × 1000 × mult + bono de tiempo − pistas − soluciones (sin bono por vidas ni punto de
  // control). Bono de tiempo: lineal; completo si tardas lo mismo que el resolver (par) o menos, cero al llegar al tiempo de
  // referencia (2,2 × par), y proporcional a la parte de la sección jugada (N / n). Las filas vidas y control quedan a 0 por
  // compatibilidad (vidas.n lo envía el ranking). Estrellas: ver ESTRELLAS; los fallos no restan puntos (ya cuestan tiempo).
  function calcular(datos, ref) {
    const id = datos.seccion, m = MULT[id] || 1;
    const completa = !!datos.completa;
    const n = ent(datos.n, 10, 0), desde = ent(datos.desde, 0, 0, n), jugados = Math.max(0, n - desde);
    const r = ref || referencia(id, desde);
    const vidasIni = ent(datos.vidasIni, VIDAS[id] || 3, 1), vidas = ent(datos.vidas, vidasIni, 0, 9);
    const pistas = ent(datos.pistas, 0, 0), soluciones = ent(datos.soluciones, 0, 0), ms = num(datos.ms, 0, 0), fallos = ent(datos.fallos, 0, 0);
    const fr = r.ref > r.par ? Math.min(1, Math.max(0, (r.ref - ms) / (r.ref - r.par))) : 0;
    const parte = n > 0 ? jugados / n : 0;
    const tol = tolerancia(jugados);
    const filas = {
      niveles: { n: jugados, puntos: completa ? jugados * PUNTOS.nivel * m : 0 },
      vidas: { n: vidas, puntos: 0 },
      tiempo: { ms, par: Math.round(r.par), ref: Math.round(r.ref), fraccion: fr, parte, puntos: completa ? Math.round(PUNTOS.tiempo * m * fr * parte) : 0 },
      pistas: { n: pistas, puntos: completa ? -pistas * PUNTOS.pista * m : 0 },
      soluciones: { n: soluciones, puntos: completa ? -soluciones * PUNTOS.solucion * m : 0 },
      control: { n: 0, puntos: 0 },
      fallos: { n: fallos, puntos: 0, tres: tol.tres, dos: tol.dos },
    };
    const suma = Object.values(filas).reduce((a, f) => a + f.puntos, 0);
    const estrellas = !completa ? 0 : soluciones === 0 && fallos <= tol.tres ? 3 : fallos <= tol.dos ? 2 : 1;
    return { seccion: id, completa, mult: m, ...filas, total: completa ? Math.max(0, suma) : 0, estrellas, vidasIni, ms, n, desde, jugados };
  }
  // el máximo de una ronda entera de la sección (sin pistas ni soluciones, en el tiempo del resolver o menos)
  function maximo(id) {
    const n = infoSeccion(id).n || 0, m = MULT[id] || 1;
    return n * PUNTOS.nivel * m + PUNTOS.tiempo * m;
  }

  // ---------- reloj de juego ----------
  function ahora() { return PROGRESO.ahora(); }
  function activo() { return practica || (estado.ronda && estado.ronda.estado === "jugando" ? estado.ronda : null); }
  function acumular() {
    if (!reloj.corriendo) return;
    const t = ahora(), dt = Math.max(0, t - reloj.desde);
    reloj.desde = t;
    const a = activo();
    if (!a) { reloj.corriendo = false; return; }
    a.msIntento += dt;
    if (a === estado.ronda) a.ms += dt;
    estado.jugado = (estado.jugado || 0) + dt;
  }
  // corre (true) o se para (false); solo cuenta si hay una ronda en juego o una práctica
  function correr(on) {
    acumular();
    on = !!on && !!activo();
    if (on && !reloj.corriendo) { reloj.corriendo = true; reloj.desde = ahora(); reloj.porVisibilidad = false; }
    if (!on) reloj.corriendo = false;
    return reloj.corriendo;
  }

  // ---------- rondas ----------
  // empezarRonda(seccion) o empezarRonda(seccion, { desde: k }): una ronda de juego desde el nivel k (0 por defecto) hasta el
  // final de la sección, con puntos, tiempo y ranking normales. k > 0 pide haber llegado a ese nivel (puedeJugar). → ronda o null
  function empezarRonda(id, opciones) {
    const s = estado.secciones[id], info = infoSeccion(id);
    if (!s || !s.desbloqueada || !info.n) return null;
    const desde = esObj(opciones) && opciones.desde != null ? opciones.desde : 0;
    if (desde !== 0 && !puedeJugar(id, desde)) return null;
    correr(false);
    practica = null;
    estado.ronda = {
      id: nuevoId(), seccion: id, n: info.n, k: desde, desde, vidas: VIDAS[id], vidasIni: VIDAS[id], ms: 0, msIntento: 0,
      pistas: 0, soluciones: 0, intentos: 1, perdidos: 0, fallos: 0, tiempos: [],
      sinLimite: estado.ajustes.acc.plazo === Infinity, plazo: estado.ajustes.acc.plazo, estado: "jugando", empezada: Date.now(),
      asistida: estado.ajustes.acc.plazo !== 1 || estado.ajustes.acc.velocidad !== 1, controles: 0, fallosNivel: 0, gratisUsada: false,
    };
    guardar();
    emitir("ronda", { seccion: id, ronda: estado.ronda });
    return estado.ronda;
  }

  function registrarTiempoNivel(id, k, ms) {
    const s = estado.secciones[id];
    if (!s || !(ms > 0)) return false;
    const antes = s.niveles[k];
    if (antes == null || ms < antes) { while (s.niveles.length < k) s.niveles.push(null); s.niveles[k] = Math.round(ms); return true; }
    return false;
  }

  // ganaste el nivel actual; ms = el tiempo que mide el motor (evento «ganado»)
  function nivelGanado(ms) {
    acumular();
    correr(false);
    const msOk = typeof ms === "number" && isFinite(ms) && ms > 0 ? ms : 0;
    if (practica) {
      const p = practica, t = msOk || p.msIntento;
      const mejora = registrarTiempoNivel(p.seccion, p.k, t);
      p.msIntento = 0; p.intentos = 1;
      guardar();
      emitir("practica", { ganado: true, seccion: p.seccion, k: p.k, ms: t, mejora });
      return { practica: true, seccion: p.seccion, k: p.k, ms: t, mejora, fin: false };
    }
    const r = estado.ronda;
    if (!r || r.estado !== "jugando") return null;
    if (!(r.msIntento > 0) && msOk) r.ms += msOk; // sin reloj enganchado, cuenta el tiempo del motor
    const t = msOk || r.msIntento;
    const kGanado = r.k;
    r.tiempos[kGanado] = Math.round(t);
    const mejora = registrarTiempoNivel(r.seccion, kGanado, t);
    r.msIntento = 0; r.intentos = 1; r.k++;
    r.fallosNivel = 0; r.gratisUsada = false;
    const s = estado.secciones[r.seccion];
    s.alcanzado = Math.max(s.alcanzado, Math.min(r.k, r.n - 1));
    if (r.k >= r.n) r.estado = "completa";
    guardar();
    const datos = { seccion: r.seccion, k: kGanado, siguiente: r.k, ms: t, mejora, vidas: r.vidas, fin: r.estado === "completa" };
    emitir("nivel", datos);
    return datos;
  }

  // perdiste el nivel actual (motivo: "forma" | "plazo" | "reinicio"…): sin vidas (29 nov 2026) no cuesta nada; el nivel se
  // repite. "forma" y "plazo" son fallos (cuentan para las estrellas y para la pista gratis); "reinicio" es gratis y no cuenta
  function nivelPerdido(motivo) {
    acumular();
    correr(false);
    if (practica) {
      practica.intentos++; practica.msIntento = 0;
      emitir("practica", { ganado: false, seccion: practica.seccion, k: practica.k, motivo });
      return { practica: true, fin: false, vidas: Infinity };
    }
    const r = estado.ronda;
    if (!r || r.estado !== "jugando") return null;
    const fallo = esFallo(motivo);
    r.vidas = r.vidasIni;
    r.perdidos++; r.intentos++; r.msIntento = 0;
    if (fallo) { r.fallos = (r.fallos || 0) + 1; r.fallosNivel = (r.fallosNivel || 0) + 1; }
    guardar();
    const datos = { seccion: r.seccion, k: r.k, vidas: r.vidas, motivo: motivo || null, fallo, fallos: r.fallos || 0, fallosNivel: r.fallosNivel || 0, fin: false, control: false };
    emitir("fallo", datos);
    return datos;
  }
  const esFallo = (motivo) => motivo !== "reinicio" && motivo !== "abandono";

  // pistas y soluciones: devuelven lo que restan (0 en práctica o fuera de ronda)
  // punto de control: sin vidas (29 nov 2026) ya no hay; quedan por compatibilidad (nunca se puede volver a él)
  function puedeControl() { return false; }
  function volverAlControl() { return null; }
  // la primera pista de un nivel es gratis si ya fallaste dos veces en él (pistas por capas)
  const pistaGratis = () => { const r = estado.ronda; return !!(r && r.estado === "jugando" && !practica && (r.fallosNivel || 0) >= 2 && !r.gratisUsada); };
  function usarPista() {
    if (practica) { practica.pistas++; emitir("pista", { practica: true, coste: 0 }); return 0; }
    const r = estado.ronda;
    if (!r || r.estado !== "jugando") return 0;
    if (pistaGratis()) { r.gratisUsada = true; guardar(); emitir("pista", { n: r.pistas, coste: 0, gratis: true }); return 0; }
    r.pistas++; guardar();
    const coste = PUNTOS.pista * (MULT[r.seccion] || 1); // el coste escala con la sección, como los puntos
    emitir("pista", { n: r.pistas, coste });
    return coste;
  }
  function usarSolucion() {
    if (practica) { practica.soluciones++; emitir("solucion", { practica: true, coste: 0 }); return 0; }
    const r = estado.ronda;
    if (!r || r.estado !== "jugando") return 0;
    r.soluciones++; guardar();
    const coste = PUNTOS.solucion * (MULT[r.seccion] || 1);
    emitir("solucion", { n: r.soluciones, coste });
    return coste;
  }

  // cierra la ronda: puntaje (solo si se completó), récord, estrellas y desbloqueo. Devuelve el desglose.
  function terminarRonda() {
    acumular();
    correr(false);
    const r = estado.ronda;
    if (!r) return null;
    const completa = r.estado === "completa";
    const desde = r.desde || 0, entera = desde === 0;
    const d = calcular({ seccion: r.seccion, n: r.n, desde, vidas: r.vidas, vidasIni: r.vidasIni, ms: r.ms, pistas: r.pistas, soluciones: r.soluciones, fallos: r.fallos || 0, completa });
    const s = estado.secciones[r.seccion];
    Object.assign(d, {
      id: r.id, rankeable: completa && !r.sinLimite && !r.asistida, sinLimite: !!r.sinLimite, asistida: !!r.asistida, plazo: r.plazo, record: false, primera: false,
      desbloqueada: null, kFinal: Math.min(r.k, r.n - 1), tiempos: r.tiempos.slice(), nombre: estado.nombre, cuando: Date.now(), entera, intentos: r.perdidos || 0,
    });
    if (completa) {
      d.primera = !s.completada;
      s.completada = true;
      s.rondas++;
      s.alcanzado = r.n - 1;
      // una ronda desde el nivel k > 0 completa la sección (a k ya se había llegado) y entra al ranking, pero las estrellas y
      // el récord de la sección piden la ronda entera
      if (entera) s.estrellas = Math.max(s.estrellas, d.estrellas);
      const sig = ORDEN[ORDEN.indexOf(r.seccion) + 1];
      if (sig && !estado.secciones[sig].desbloqueada) { estado.secciones[sig].desbloqueada = true; d.desbloqueada = sig; }
      // «sin límite de tiempo» abre secciones pero no fija récords (ni entra al ranking)
      if (d.rankeable && entera) {
        const m = s.mejor;
        if (!m || d.total > m.puntos || (d.total === m.puntos && d.ms < m.ms)) {
          s.mejor = { puntos: d.total, ms: Math.round(d.ms), vidas: r.vidas, estrellas: d.estrellas, cuando: d.cuando };
          d.record = true;
        }
      }
    }
    estado.ronda = null;
    guardar();
    emitir("fin", d);
    if (d.desbloqueada) emitir("desbloqueo", { seccion: d.desbloqueada });
    if (d.record) emitir("record", { seccion: d.seccion, mejor: s.mejor });
    return d;
  }

  // deja la ronda a medias (sin puntaje; lo alcanzado se queda) o sale de la práctica
  function salir() {
    correr(false);
    if (practica) { const p = practica; practica = null; emitir("salir", { practica: true, seccion: p.seccion, k: p.k }); return true; }
    if (!estado.ronda) return false;
    const r = estado.ronda;
    estado.ronda = null;
    guardar();
    emitir("salir", { practica: false, seccion: r.seccion, k: r.k });
    return true;
  }

  // ---------- jugar desde un nivel (y la práctica de antes, por compatibilidad) ----------
  // un nivel se puede jugar suelto (ronda desde k) si la sección está abierta y ya llegaste a él (o la terminaste)
  function puedeJugar(id, k) {
    const s = estado.secciones[id];
    if (!s || !s.desbloqueada) return false;
    const n = infoSeccion(id).n;
    return Number.isInteger(k) && k >= 0 && k < n && (k <= s.alcanzado || s.completada);
  }
  const puedePracticar = puedeJugar;
  function practicar(id, k) {
    if (!puedePracticar(id, k)) return null;
    correr(false);
    practica = { seccion: id, k, msIntento: 0, intentos: 1, pistas: 0, soluciones: 0 };
    emitir("practica", { empieza: true, seccion: id, k });
    return practica;
  }

  // ---------- consultas para la interfaz ----------
  // "bloqueado" | "disponible" | "actual" | "completado"
  function estadoNivel(id, k) {
    const s = estado.secciones[id];
    if (!s || !s.desbloqueada || k >= infoSeccion(id).n) return "bloqueado";
    const r = estado.ronda;
    if (r && r.seccion === id && r.k === k && r.estado === "jugando") return "actual";
    if (s.niveles[k] != null) return "completado";
    return k <= s.alcanzado ? "disponible" : "bloqueado";
  }
  // estrellas de un nivel suelto (0–3) según tu mejor tiempo: 1 superado, 2 dentro del tiempo de referencia (2,2 × resolver),
  // 3 en 1,5 × el del resolver o menos
  function estrellasNivel(id, k) {
    const s = estado.secciones[id];
    const ms = s && s.niveles[k];
    if (ms == null) return 0;
    const base = referencia(id).porNivel[k] || SEG_DEFECTO[id] * 1000;
    return ms <= base * 1.5 ? 3 : ms <= base * FACTOR_REF ? 2 : 1;
  }
  // la sección para «Jugar»: la primera abierta sin terminar (o la última abierta)
  function sugerida() {
    const ids = disponibles();
    const abiertas = ids.filter((id) => estado.secciones[id].desbloqueada);
    return abiertas.find((id) => !estado.secciones[id].completada) || abiertas[abiertas.length - 1] || ORDEN[0];
  }
  // la ronda guardada a medias, para «Continuar» (tras recargar la página el reloj espera parado)
  function continuar() {
    const r = estado.ronda;
    return r && r.estado === "jugando" ? { seccion: r.seccion, k: r.k, desde: r.desde || 0, vidas: r.vidas, ms: r.ms } : null;
  }

  // ---------- ajustes ----------
  function ajustar(cambios) {
    if (!esObj(cambios)) return estado.ajustes;
    const a = estado.ajustes;
    if ("idioma" in cambios) {
      const I = raiz.I18N;
      const ok = cambios.idioma === null || (I ? I.IDIOMAS.some((x) => x.id === cambios.idioma) : typeof cambios.idioma === "string");
      if (ok) a.idioma = cambios.idioma;
    }
    if (esObj(cambios.volumen)) for (const k of ["maestro", "efectos", "musica"]) a.volumen[k] = num(cambios.volumen[k], a.volumen[k], 0, 1);
    if ("silencio" in cambios) a.silencio = !!cambios.silencio;
    if ("vibracion" in cambios) a.vibracion = !!cambios.vibracion;
    if ("ayuda" in cambios) a.ayuda = !!cambios.ayuda;
    if (esObj(cambios.acc)) {
      for (const k of ["contraste", "movimiento", "textoGrande", "daltonismo"]) if (k in cambios.acc) a.acc[k] = !!cambios.acc[k];
      if ("plazo" in cambios.acc && (PLAZOS.includes(cambios.acc.plazo) || cambios.acc.plazo === "inf")) a.acc.plazo = plazoDe(cambios.acc.plazo);
      if (VELOCIDADES.includes(cambios.acc.velocidad)) a.acc.velocidad = cambios.acc.velocidad;
    }
    // pasar a «sin límite» a mitad de ronda la saca del ranking; cualquier ayuda de tiempo o de velocidad, también
    if (a.acc.plazo === Infinity && estado.ronda && estado.ronda.estado === "jugando") estado.ronda.sinLimite = true;
    if ((a.acc.plazo !== 1 || a.acc.velocidad !== 1) && estado.ronda && estado.ronda.estado === "jugando") estado.ronda.asistida = true;
    guardar();
    aplicar();
    emitir("ajustes", a);
    return a;
  }

  function clasesAcc() {
    const acc = estado.ajustes.acc, c = [];
    if (acc.contraste) c.push("acc-contraste");
    if (acc.movimiento) c.push("acc-sin-movimiento");
    if (acc.textoGrande) c.push("acc-texto-grande");
    if (acc.daltonismo) c.push("acc-daltonico");
    return c;
  }

  // lleva los ajustes a los demás módulos (si están) y al documento
  let aplicando = false;
  function aplicar() {
    if (aplicando) return;
    aplicando = true;
    try {
      const a = estado.ajustes, S = raiz.SONIDO, J = raiz.JUEGO, I = raiz.I18N;
      if (S) {
        try { if (typeof S.volumen === "function") S.volumen({ ...a.volumen }); } catch (e) { console.error(e); }
        try { if (typeof S.silenciar === "function") S.silenciar(a.silencio); } catch (e) { console.error(e); }
      }
      if (J && J.ajustes && typeof J.ajustes === "object") {
        J.ajustes.plazo = a.acc.plazo;
        J.ajustes.velocidad = a.acc.velocidad;
        J.ajustes.plazoSeccion = true; // en el juego, Muy fácil y Fácil tienen el doble de plazo (juego.js, PLAZO_SECCION)
        J.ajustes.ayuda = a.ayuda !== false; // la ruta regalada de cada sección (juego.js, REGALO_SECCIONES)
        J.ajustes.acc = { sinMovimiento: !!a.acc.movimiento, daltonico: !!a.acc.daltonismo, contraste: !!a.acc.contraste }; // lo lee el pintor
      }
      if (I && a.idioma && I.idioma !== a.idioma) I.poner(a.idioma);
      const doc = raiz.document;
      if (doc && doc.documentElement && doc.documentElement.classList) {
        const todas = ["acc-contraste", "acc-sin-movimiento", "acc-texto-grande", "acc-daltonico"], activas = clasesAcc();
        const nodos = [doc.documentElement, ...(doc.querySelectorAll ? doc.querySelectorAll(".ui") : [])];
        for (const el of nodos) for (const c of todas) el.classList.toggle(c, activas.includes(c));
      }
    } finally { aplicando = false; }
  }

  function vibrar(patron) {
    if (!estado.ajustes.vibracion) return false;
    try { return !!(raiz.navigator && raiz.navigator.vibrate && raiz.navigator.vibrate(patron || 20)); } catch (e) { return false; }
  }

  // ---------- restablecer ----------
  // borra secciones, récords, estrellas y la ronda; conserva ajustes y nombre salvo que pidas { todo: true }
  function restablecer({ todo = false } = {}) {
    correr(false);
    practica = null;
    const nuevo = porDefecto();
    if (!todo) { nuevo.ajustes = estado.ajustes; nuevo.nombre = estado.nombre; nuevo.visto = estado.visto; }
    estado = nuevo;
    guardar();
    aplicar();
    emitir("restablecer", { todo });
    return true;
  }

  // ---------- enganche con el motor ----------
  let enlazadoA = null, enJuego = false;
  function enlazar(J = raiz.JUEGO) {
    if (!J || typeof J.on !== "function" || enlazadoA === J) return false;
    enlazadoA = J;
    const marcar = (v) => { const r = estado.ronda; if (r && r.estado === "jugando" && !practica && !!r.enJuego !== v) { r.enJuego = v; guardar(); } };
    J.on("nivel", () => { enJuego = false; marcar(false); correr(false); });
    J.on("empieza", () => { enJuego = true; marcar(true); correr(true); });
    J.on("pausa", (d) => { correr(!(d && d.on) && enJuego); });
    J.on("ganado", () => { enJuego = false; marcar(false); correr(false); });
    J.on("perdido", () => { enJuego = false; marcar(false); correr(false); });
    if (J.ajustes && typeof J.ajustes === "object") { J.ajustes.plazo = estado.ajustes.acc.plazo; J.ajustes.plazoSeccion = true; }
    return true;
  }
  // con la pestaña oculta el reloj espera; vuelve a correr al volver si se paró por eso
  if (raiz.document && raiz.addEventListener) {
    raiz.document.addEventListener("visibilitychange", () => {
      if (raiz.document.hidden) { if (reloj.corriendo) { correr(false); reloj.porVisibilidad = true; } }
      else if (reloj.porVisibilidad) { reloj.porVisibilidad = false; const J = enlazadoA; if (!J || (enJuego && !J.pausado)) correr(true); }
    });
    raiz.addEventListener("pagehide", () => guardar());
    raiz.addEventListener("storage", (e) => {
      if (e.key !== CLAVE || e.newValue == null) return;
      let otro; try { otro = migrar(JSON.parse(e.newValue)); } catch (err) { return; }
      let cambio = false;
      for (const id of ORDEN) {
        const a = estado.secciones[id], b = otro.secciones[id];
        if (!a || !b) continue;
        if (b.desbloqueada && !a.desbloqueada) { a.desbloqueada = true; cambio = true; }
        if (b.completada && !a.completada) { a.completada = true; cambio = true; }
        if (b.alcanzado > a.alcanzado) { a.alcanzado = b.alcanzado; cambio = true; }
        if (b.estrellas > a.estrellas) { a.estrellas = b.estrellas; cambio = true; }
        if (b.rondas > a.rondas) { a.rondas = b.rondas; cambio = true; }
        if (b.mejor && (!a.mejor || b.mejor.puntos > a.mejor.puntos || (b.mejor.puntos === a.mejor.puntos && b.mejor.ms < a.mejor.ms))) { a.mejor = b.mejor; cambio = true; }
        (b.niveles || []).forEach((ms, k) => { if (ms != null && (a.niveles[k] == null || ms < a.niveles[k])) { while (a.niveles.length < k) a.niveles.push(null); a.niveles[k] = ms; cambio = true; } });
      }
      if (cambio) { guardar(); emitir("externo", {}); emitir("ajustes", estado.ajustes); }
    });
  }

  // ---------- idioma: PROGRESO.ajustes.idioma e I18N van de la mano ----------
  function enlazarIdioma() {
    const I = raiz.I18N;
    if (!I || typeof I.on !== "function") return;
    if (estado.ajustes.idioma && I.idioma !== estado.ajustes.idioma) I.poner(estado.ajustes.idioma);
    else if (!estado.ajustes.idioma && I.preferido) estado.ajustes.idioma = I.preferido;
    I.on((id) => { if (estado.ajustes.idioma !== id) { estado.ajustes.idioma = id; guardar(); emitir("ajustes", estado.ajustes); } });
  }

  const PROGRESO = {
    CLAVE, VERSION, ORDEN, VIDAS, MULT, PUNTOS, FACTOR_REF, SEG_DEFECTO, PLAZOS, MAX_NOMBRE,
    ahora: () => (raiz.performance && typeof raiz.performance.now === "function" ? raiz.performance.now() : Date.now()),
    get estado() { acumular(); return estado; },
    get ajustes() { return estado.ajustes; },
    get secciones() { return estado.secciones; },
    get ronda() { acumular(); return estado.ronda; },
    get practica() { acumular(); return practica; },
    get modo() { return practica ? "practica" : estado.ronda && estado.ronda.estado === "jugando" ? "ronda" : null; },
    get corriendo() { return reloj.corriendo; },
    get guardable() { return almacenOk; },
    get nombre() { return estado.nombre; },
    get jugado() { acumular(); return Math.round(estado.jugado || 0); }, // ms jugados en total (rondas y práctica)
    set nombre(v) { const s = sanearNombre(v); if (s !== estado.nombre) { estado.nombre = s; guardar(); emitir("nombre", { nombre: s }); } },
    get vistoComo() { return estado.visto.como; },
    set vistoComo(v) { estado.visto.como = !!v; guardar(); },
    get vistoIdioma() { return !!estado.visto.idioma; },
    set vistoIdioma(v) { estado.visto.idioma = !!v; guardar(); },
    on, emitir, guardar, migrar, sanearNombre, calcular, referencia, firmaNivel, infoSeccion, disponibles,
    empezarRonda, nivelGanado, nivelPerdido, usarPista, usarSolucion, terminarRonda, salir, correr,
    puedeControl, volverAlControl, pistaGratis, CONTROL, VELOCIDADES, abandono,
    hayVidas: HAY_VIDAS, infinitas, ESTRELLAS, tolerancia, maximo, puedeJugar,
    practicar, puedePracticar, estadoNivel, estrellasNivel, sugerida, continuar,
    ajustar, aplicar, clasesAcc, vibrar, restablecer, enlazar,
    // vuelve a leer el almacenamiento (otra pestaña, pruebas)
    recargar() { correr(false); practica = null; estado = cargar(); aplicar(); emitir("ajustes", estado.ajustes); return estado; },
  };
  raiz.PROGRESO = PROGRESO;

  enlazarIdioma();
  enlazar();
  aplicar();
})(typeof window !== "undefined" ? window : globalThis);
