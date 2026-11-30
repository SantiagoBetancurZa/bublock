// musica.js · Slapjam #3 · rama edificio. La música de archivo (la genera ElevenLabs aparte; aquí solo se reproduce).
// Manifiesto musica/pistas.json:
//   { "tramos": [[0,1],[2,4],[5,7],[8,9]],                      índices de nivel k (dentro de la sección) que comparten pista
//     "secciones": { "easy": ["easy-1.mp3", …], "normal": […], "dificil": […], "leyenda": […] },   una pista por tramo
//     "portada": "portada.mp3" }
// La intensidad sube con el nivel (tramo a tramo) y vuelve a empezar al cambiar de sección.
// MUSICA.poner(seccion, k) funde con la anterior (≈1,2 s, igual potencia); el bucle no corta: cada vuelta es una fuente nueva
// que entra solapada con la cola de la anterior. Va por el contexto de sonido.js (entrada «musica» → maestro → mudo), así que
// obedece a SONIDO.volumen({ musica, maestro }) y a SONIDO.silenciar; sin sonido.js crea su propio contexto.
// Arranca solo tras un gesto del usuario; baja sola (ducking) al ganar o perder (lo pide sonido.js con MUSICA.agachar);
// se pausa con la pestaña oculta. Si falta el manifiesto o un archivo, no falla: avisa una sola vez por archivo y sigue en silencio.
(() => {
  "use strict";

  const BASE = "musica/";
  const FUNDIDO = 1.2;   // s del cruce entre pistas
  const SOLAPE = 2;      // s del cruce de una vuelta del bucle con la siguiente (como mucho, un 20 % de la pista)
  const MAX_BUFFERS = 2; // pistas decodificadas en memoria (una de 3 min en estéreo ocupa ~60 MB): la que suena y la que entra
  const DEFECTO = { // si no hay manifiesto, los nombres que pide el contrato
    tramos: [[0, 1], [2, 4], [5, 7], [8, 9]],
    secciones: Object.fromEntries(["muyfacil", "easy", "normal", "dificil", "leyenda"].map((s) => [s, [1, 2, 3, 4].map((n) => `${s}-${n}.mp3`)])),
    portada: "portada.mp3",
  };
  const lim = (x, a, b) => Math.min(b, Math.max(a, x));
  const avisados = new Set();
  const avisar = (clave, texto) => { if (avisados.has(clave)) return; avisados.add(clave); console.warn("musica.js: " + texto); };

  // ---------- manifiesto ----------
  let pistas = null;
  const manifiesto = (typeof fetch === "function" ? fetch(BASE + "pistas.json", { cache: "no-cache" }) : Promise.reject(new Error("sin fetch")))
    .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then((m) => {
      if (!m || typeof m !== "object" || !m.secciones) throw new Error("forma inesperada");
      pistas = { tramos: Array.isArray(m.tramos) && m.tramos.length ? m.tramos : DEFECTO.tramos, secciones: m.secciones, portada: m.portada || null };
      return pistas;
    })
    .catch((e) => { avisar("manifiesto", `no se pudo leer ${BASE}pistas.json (${e.message}); uso los nombres por defecto`); pistas = DEFECTO; return pistas; });

  // En Muy fácil y Fácil (pedido del usuario, 29 nov 2026: «no se siente la variación de la música en cada nivel») la música
  // cambia en CADA nivel: las pistas de la sección rotan nivel a nivel (1, 2, 3, 4, 1…), cada vuelta completa suena un poco más
  // rápida y más aguda (+3,5 % por vuelta) y cada pista nueva entra abriéndose desde un filtro grave (un barrido de 1,4 s).
  const VARIA = ["muyfacil", "easy"], SUBE = 0.035, BARRIDO = 1.4;
  function colorDe(seccion, k) { // cómo suena la pista de ese nivel: { rate, barrido }
    const m = pistas || DEFECTO, lista = m.secciones && m.secciones[seccion];
    if (!VARIA.includes(seccion) || !Array.isArray(lista) || !lista.length) return { rate: 1, barrido: false };
    const kk = Math.max(0, Math.floor(+k || 0));
    return { rate: 1 + SUBE * Math.min(3, Math.floor(kk / lista.length)), barrido: true };
  }
  function elegir(seccion, k) { // el archivo de la sección y nivel k, o null
    const m = pistas || DEFECTO;
    if (seccion === "portada") return m.portada || null;
    const lista = m.secciones && m.secciones[seccion];
    if (!Array.isArray(lista) || !lista.length) { avisar("sec:" + seccion, `el manifiesto no tiene la sección «${seccion}»`); return null; }
    const kk = Math.max(0, Math.floor(+k || 0));
    if (VARIA.includes(seccion)) return lista[kk % lista.length] || null; // una pista distinta en cada nivel
    let t = m.tramos.findIndex(([a, b]) => kk >= a && kk <= b);
    if (t < 0) t = kk < m.tramos[0][0] ? 0 : m.tramos.length - 1;
    return lista[Math.min(t, lista.length - 1)] || null;
  }

  // ---------- contexto: el de sonido.js si existe; si no, uno propio (siempre después de un gesto) ----------
  let A = null, gesto = false, avisarListo = null;
  const listo = new Promise((r) => { avisarListo = r; });
  function audio() {
    if (A) return A;
    let s = null;
    try { s = window.SONIDO && typeof SONIDO.audio === "function" ? SONIDO.audio() : null; } catch (e) { s = null; }
    if (s && s.ac && s.musica) A = { ac: s.ac, destino: s.musica, propio: false };
    else if (gesto) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { avisar("ctx", "este navegador no tiene Web Audio: sin música"); return null; }
      try {
        const ac = new AC();
        const vol = ac.createGain(); vol.gain.value = volPropio; vol.connect(ac.destination);
        A = { ac, destino: vol, propio: true };
      } catch (e) { avisar("ctx", "no se pudo crear el audio: " + e.message); return null; }
    }
    if (A) {
      A.agache = A.ac.createGain(); A.agache.connect(A.destino);
      avisarListo(A);
    }
    return A;
  }
  function alGesto() {
    gesto = true;
    const a = audio();
    if (a && a.propio && a.ac.state !== "running") { try { a.ac.resume(); } catch (e) { /* el siguiente gesto */ } }
  }
  // en captura, después de los de sonido.js (que se registraron antes): para entonces su contexto ya existe
  for (const ev of ["pointerdown", "pointerup", "touchend", "keydown"]) addEventListener(ev, alGesto, { capture: true, passive: true });

  // ---------- carga: bytes en cuanto se piden (antes del gesto) y decodificación cuando hay contexto ----------
  const cache = new Map(); // archivo → Promise<{ buf, ini, fin } | null>
  function decodificar(ac, bytes) {
    return new Promise((ok, mal) => {
      try { const p = ac.decodeAudioData(bytes, ok, mal); if (p && typeof p.then === "function") p.then(ok, mal); } catch (e) { mal(e); }
    });
  }
  function recorte(buf) { // silencio del codificador al principio y al final (los mp3 lo traen): el bucle no lo repite
    const sr = buf.sampleRate, n = buf.length, um = 0.0015;
    const chs = Array.from({ length: buf.numberOfChannels }, (_, c) => buf.getChannelData(c));
    const fuerte = (i) => chs.some((d) => Math.abs(d[i]) > um);
    let a = 0, b = n - 1;
    const tope = Math.min(n, sr * 3);
    while (a < tope && !fuerte(a)) a++;
    while (b > n - sr * 5 && b > a && !fuerte(b)) b--;
    if (a >= tope) a = 0;
    return { ini: a / sr, fin: Math.max(a + 1, b + 1) / sr };
  }
  function cargar(archivo) {
    if (cache.has(archivo)) return cache.get(archivo);
    const p = (typeof fetch === "function" ? fetch(BASE + encodeURI(archivo)) : Promise.reject(new Error("sin fetch")))
      .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.arrayBuffer(); })
      .then((bytes) => listo.then((a) => decodificar(a.ac, bytes)))
      .then((buf) => ({ buf, ...recorte(buf) }))
      .catch((e) => { avisar("archivo:" + archivo, `falta o no se puede leer ${BASE}${archivo} (${e && e.message ? e.message : e})`); return null; });
    cache.set(archivo, p);
    return p;
  }
  function podar() { // deja en memoria solo lo que suena, lo que entra y los que faltan (null, para no volver a pedirlos)
    const vivas = new Set([actual && actual.archivo, deseo && deseo.archivo].filter(Boolean));
    let n = 0;
    for (const [archivo] of [...cache.entries()].reverse()) {
      if (vivas.has(archivo)) { n++; continue; }
      if (avisados.has("archivo:" + archivo)) continue;
      if (++n > MAX_BUFFERS) cache.delete(archivo);
    }
  }

  // ---------- reproducción ----------
  // una pista sonando: { archivo, buf, ini, fin, salida (ganancia del cruce entre pistas), vueltas: [{ src, g, t, off }], prox }
  let actual = null, deseo = null, pausada = false, volPropio = 0.5;
  const salientes = new Set();
  function curvaIP(desde, hasta, entra) { // igual potencia: el seno sube, el coseno baja
    const n = 32, c = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = i / (n - 1), w = entra ? Math.sin((x * Math.PI) / 2) : Math.cos(((1 - x) * Math.PI) / 2); c[i] = desde + (hasta - desde) * w; }
    return c;
  }
  // fundido de las ganancias que se reprograman a mitad de camino (cruce entre pistas, pausa): solo setTarget, que nunca choca
  // con lo ya programado (una curva encima de otra lanza excepción). Llega al 98 % en «dur».
  function fundir(param, hasta, t, dur) {
    const desde = param.value;
    try { if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(t); else { param.cancelScheduledValues(t); param.setValueAtTime(desde, t); } }
    catch (e) { /* nada */ }
    if (dur <= 0.01) param.setValueAtTime(hasta, t); else param.setTargetAtTime(hasta, t, dur / 4);
  }
  function solapeDe(r) { return Math.min(SOLAPE, (r.fin - r.ini) * 0.2); }
  function vuelta(r, t, off, entrada) { // una pasada de la pista desde off; la siguiente entra antes de que esta acabe
    const { ac } = A, s = solapeDe(r);
    const src = ac.createBufferSource(); src.buffer = r.buf;
    const rate = r.rate || 1;
    if (rate !== 1) src.playbackRate.value = rate; // más rápida y más aguda: la pasada dura largo / rate
    const g = ac.createGain(); g.gain.value = entrada > 0.01 ? 0 : 1;
    src.connect(g); g.connect(r.salida);
    const largoBuf = Math.max(0.05, r.fin - off), largo = largoBuf / rate, fin = t + largo;
    const e2 = Math.min(entrada, largo / 2);
    if (e2 > 0.01) g.gain.setValueCurveAtTime(curvaIP(0, 1, true), t, e2);
    const s2 = Math.min(s, largo / 2), tSale = Math.max(t + e2 + 0.01, fin - s2);
    g.gain.setValueCurveAtTime(curvaIP(1, 0, false), tSale, Math.max(0.02, fin - tSale));
    src.start(t, off, largoBuf + 0.01);
    const v = { src, g, t, off };
    r.vueltas.push(v);
    src.onended = () => { const i = r.vueltas.indexOf(v); if (i >= 0) r.vueltas.splice(i, 1); try { g.disconnect(); } catch (e) { /* nada */ } };
    r.prox = tSale; // la próxima vuelta entra cuando esta empieza a salir
  }
  function planificar() { // programa la vuelta siguiente con 3 s de adelanto (el temporizador puede retrasarse)
    if (!A || !actual || pausada || actual.prox == null) return;
    const ahora = A.ac.currentTime;
    if (ahora > actual.prox - 3) vuelta(actual, Math.max(actual.prox, ahora + 0.02), actual.ini, solapeDe(actual));
  }
  setInterval(planificar, 400);
  function posicion(r) {
    const ahora = A.ac.currentTime;
    let v = null;
    for (const x of r.vueltas) if (x.t <= ahora && (!v || x.t > v.t)) v = x;
    return v ? lim(v.off + (ahora - v.t) * (r.rate || 1), r.ini, r.fin - 0.05) : r.ini;
  }
  function soltar(r, dur) { // funde una pista hacia el silencio y la desmonta
    if (!r || !A) return;
    const t = A.ac.currentTime;
    r.prox = null;
    fundir(r.salida.gain, 0, t, dur);
    for (const v of r.vueltas) { try { v.src.stop(t + dur + 0.05); } catch (e) { /* ya parada */ } }
    salientes.add(r);
    setTimeout(() => { salientes.delete(r); try { r.salida.disconnect(); if (r.filtro) r.filtro.disconnect(); } catch (e) { /* nada */ } }, (dur + 0.3) * 1000);
  }
  function arrancar(r, off, entrada) {
    const t = A.ac.currentTime + 0.03;
    if (r.filtro) { // el barrido de entrada: de grave a abierto
      try {
        r.filtro.frequency.cancelScheduledValues(t);
        if (r.barrido) { r.filtro.frequency.setValueAtTime(420, t); r.filtro.frequency.exponentialRampToValueAtTime(20000, t + BARRIDO); r.barrido = false; } // solo al entrar
        else r.filtro.frequency.setValueAtTime(20000, t);
      } catch (e) { /* nada */ }
    }
    fundir(r.salida.gain, 1, t, entrada);
    vuelta(r, t, off, 0);
  }
  function montar(archivo, pista, color = { rate: 1, barrido: false }) {
    const salida = A.ac.createGain(); salida.gain.value = 0;
    let filtro = null;
    if (color.barrido) { // solo donde hace falta: la pista pasa por un pasabajos que se abre al entrar
      try { filtro = A.ac.createBiquadFilter(); filtro.type = "lowpass"; filtro.Q.value = 0.9; filtro.frequency.value = 20000; salida.connect(filtro); filtro.connect(A.agache); }
      catch (e) { filtro = null; }
    }
    if (!filtro) salida.connect(A.agache);
    return { archivo, clave: archivo + "@" + color.rate, rate: color.rate || 1, barrido: !!color.barrido, filtro, buf: pista.buf, ini: pista.ini, fin: pista.fin, salida, vueltas: [], prox: null, pos: pista.ini };
  }

  // ---------- API ----------
  function poner(seccion, k) {
    const archivo = elegir(seccion, k), color = colorDe(seccion, k), clave = archivo + "@" + color.rate;
    MUSICA.seccion = seccion; MUSICA.k = k;
    if (!archivo) return false;
    if (actual && actual.clave === clave) { deseo = null; return true; } // ya suena: sigue sin cortar
    if (deseo && deseo.clave === clave) return true; // ya está entrando
    const este = (deseo = { archivo, clave });
    cargar(archivo).then((pista) => {
      if (deseo !== este) return; // mientras cargaba se pidió otra cosa
      deseo = null;
      if (!pista || !A) return;
      const antes = actual;
      actual = montar(archivo, pista, color);
      if (antes) soltar(antes, FUNDIDO);
      if (!pausada) arrancar(actual, actual.ini, antes ? FUNDIDO : 0.6);
      podar();
    });
    return true;
  }
  // poner sin manifiesto todavía: espera a que llegue (una sola vez, la última petición manda)
  let pedido = null;
  function ponerSeguro(seccion, k) {
    if (pistas) return poner(seccion, k);
    pedido = [seccion, k];
    manifiesto.then(() => { if (pedido) { const [s, kk] = pedido; pedido = null; poner(s, kk); } });
    return true;
  }
  function parar(ms = 800) {
    deseo = null; pedido = null;
    if (actual) { soltar(actual, Math.max(0, ms) / 1000); actual = null; }
  }
  function pausa(on = true) {
    on = !!on;
    if (on === pausada) return pausada;
    pausada = on;
    if (!A || !actual) return pausada;
    const t = A.ac.currentTime;
    if (on) {
      actual.pos = posicion(actual);
      actual.prox = null;
      fundir(actual.salida.gain, 0, t, 0.25);
      for (const v of actual.vueltas) { try { v.src.stop(t + 0.3); } catch (e) { /* nada */ } }
    } else {
      const r = actual;
      r.vueltas = r.vueltas.filter((v) => v.t + (r.fin - v.off) > t + 0.35); // las que se estaban apagando, fuera
      arrancar(r, r.pos ?? r.ini, 0.4);
    }
    return pausada;
  }
  // agacharse: baja a «nivel» (0–1) enseguida y vuelve a 1 pasados «ms»
  function agachar(nivel = 0.3, ms = 2500) {
    if (!A) return;
    const g = A.agache.gain, t = A.ac.currentTime;
    try { g.cancelScheduledValues(t); } catch (e) { /* nada */ }
    g.setValueAtTime(g.value, t);
    g.setTargetAtTime(lim(nivel, 0, 1), t, 0.08);
    g.setTargetAtTime(1, t + Math.max(0, ms) / 1000, 0.6);
  }
  function volumen(v) { // atajo: con sonido.js, es SONIDO.volumen({ musica: v }); sin él, el volumen del contexto propio
    if (window.SONIDO && typeof SONIDO.volumen === "function") return SONIDO.volumen({ musica: v }).musica;
    volPropio = lim(+v || 0, 0, 1) ** 2 * 0.5;
    if (A && A.propio) A.destino.gain.setTargetAtTime(volPropio, A.ac.currentTime, 0.03);
    return v;
  }

  // pestaña oculta: con contexto propio lo suspende (con el de sonido.js, ya lo hace sonido.js)
  let ocultaPauso = false;
  document.addEventListener("visibilitychange", () => {
    if (!A || !A.propio) return;
    if (document.hidden && A.ac.state === "running") { ocultaPauso = true; try { A.ac.suspend(); } catch (e) { /* nada */ } }
    else if (!document.hidden && ocultaPauso) { ocultaPauso = false; try { A.ac.resume(); } catch (e) { /* nada */ } }
  });

  const MUSICA = window.MUSICA = {
    poner: ponerSeguro, parar, pausa, agachar, volumen,
    get pistas() { return pistas; },
    listo: manifiesto,
    auto: undefined, // undefined: sigue al motor solo si no hay JUEGO.director; true / false lo fuerza
    seccion: null, k: null,
    estado: () => ({ archivo: actual ? actual.archivo : null, entrando: deseo ? deseo.archivo : null, pausada,
      posicion: actual && A ? +posicion(actual).toFixed(2) : null, contexto: A ? A.ac.state : "sin crear",
      enMemoria: [...cache.keys()], faltan: [...avisados].filter((x) => x.startsWith("archivo:")).map((x) => x.slice(8)) }),
  };

  // modo automático: sin director (la interfaz aún no manda), la música sigue al nivel del motor
  const auto = () => MUSICA.auto === true || (MUSICA.auto !== false && !(window.JUEGO && window.JUEGO.director));
  function seccionDe(J, i) {
    try { if (typeof J.seccionDe === "function") { const s = J.seccionDe(i); if (s && s.id) return [s.id, s.k]; } } catch (e) { /* nada */ }
    return ["easy", i];
  }
  (function seguirAlMotor() {
    const J = window.JUEGO;
    if (!J) return;
    if (typeof J.on === "function") {
      try { J.on("nivel", (d) => { if (!auto() || !d) return; const [s, k] = d.seccion ? [d.seccion, d.k] : seccionDe(J, d.nivel ?? J.nivel); ponerSeguro(s, k); }); }
      catch (e) { /* nada */ }
      if (auto()) { const [s, k] = seccionDe(J, J.nivel || 0); ponerSeguro(s, k); }
    } else { // juego.js sin eventos: mirar el nivel cada 300 ms
      let ult = null;
      setInterval(() => { if (!auto() || J.nivel === ult) return; ult = J.nivel; const [s, k] = seccionDe(J, ult || 0); ponerSeguro(s, k); }, 300);
    }
  })();
})();
