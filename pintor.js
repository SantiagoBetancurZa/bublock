// Slapjam #3 · rama edificio · pintor hecho desde cero sobre los assets de Neon (estilo manga).
// juego.js lleva las reglas; este archivo dibuja todo. Se cuelga de JUEGO.st.pintor.
//
// Reparto: el código pone la geometría exacta (volumen en falso 3D, contornos de tinta, cables, eslingas, franjas de
// seguridad, agujeros de amarre, marca punteada del hueco) y las imágenes ponen la pintura (cielo, nubes, ciudad,
// materiales, caras de bloque, fachada, varillas, motón, mástil y efectos).
// Unidades: todo en u (el lienzo mide 720 × 1280 u). Las imágenes vienen a 1, 1,5 o 2 px por u y se escalan al dibujar.
// Proyección oblicua: el fondo de cada volumen se corre PX a la derecha y PY hacia arriba. Luz de arriba a la izquierda.
// Capas, de atrás hacia adelante: cielo · nubes · ciudad · mástil · líneas de caída · fondo del edificio (huecos) ·
// aparejos · bloques colgados · tu carga · frente del edificio · bloques que quedan encima · efectos · rótulos.
// Formas (29 nov): cada pieza sale del registro de formas.js (window.FORMAS): su silueta en la celda unidad, sus caras
// rectas, su pareja y su centro. Una caja, una forma sola o las dos mitades de una pareja (un cubo con su costura).
// Mirar el mapa: J.vista.dy corre todo el mundo hacia abajo (dy > 0 = mirar hacia arriba); el cielo, con parallax.
// Con J.director (la interfaz HTML manda) no se pinta la flecha de pausa ni el menú del lienzo: PINTOR.pintarPlan()
// dibuja la figura con su pista en el lienzo que la interfaz quiera.
// Accesibilidad (auditoría del 29 nov): J.ajustes.acc se lee en cada cuadro (ver leerAcc). Ningún destello grande (el éxito,
// el marco del plazo) pasa de 2,5 por segundo; solo titilan chispas chicas, y sin movimiento ni eso.
// Rendimiento: el edificio vive en dos lienzos aparte (fondo y frente) que solo se rehacen al cambiar de nivel, de
// vista, de tamaño o de banderas; los bloques colgados, las redes y tu carga guardan sus trazados mientras no cambian.
(() => {
  const J = window.JUEGO;
  if (!J) return;
  const { W, H, COL, UNI, MARGEN, SEGURA, CARRIL_X } = J;
  let ctx = J.ctx; // pintarPlan() lo cambia un momento para dibujar en otro lienzo
  const TODAS = { arriba: true, abajo: true, izq: true, der: true }; // las caras de una caja (y de un cubo de dos mitades)
  const FO = J.FORMAS || window.FORMAS || formasMinimas(); // el registro de formas
  const esCaja = (t) => FO.esCaja(t), forma = (t) => FO.de(t);
  const vistaDy = () => (J.vista && Number.isFinite(J.vista.dy) ? J.vista.dy : 0);
  // por si falta formas.js: la caja, el ◣ y el ◥, con los mismos datos del registro
  function formasMinimas() {
    const F = {
      caja: { id: "caja", caras: TODAS, pareja: null, entra: 0, puntos: [[0, 0], [1, 0], [1, 1], [0, 1]], centro: [0.5, 0.5] },
      tri: { id: "tri", caras: { arriba: false, abajo: true, izq: true, der: false }, pareja: "tri2", entra: -1, puntos: [[0, 0], [1, 1], [0, 1]], centro: [1 / 3, 2 / 3] },
      tri2: { id: "tri2", caras: { arriba: true, abajo: false, izq: false, der: true }, pareja: "tri", entra: 1, puntos: [[0, 0], [1, 0], [1, 1]], centro: [2 / 3, 1 / 3] },
    };
    const de = (t) => F[t || "caja"] || F.caja;
    return {
      FORMAS: F, de, esCaja: (t) => de(t) === F.caja, pareja: (a, b) => !!a && !!b && de(a).pareja === de(b).id, entra: (t) => de(t).entra,
      caraVertical: (a, b) => de(a).caras.abajo && de(b).caras.arriba, caraLado: (a, b) => de(a).caras.der && de(b).caras.izq,
      puntos: (t, x, y, w, h) => de(t).puntos.map(([px, py]) => [x + px * w, y + py * h]),
    };
  }

  const PX = 20, PY = -30;   // corrimiento del fondo de cada volumen (antes 12, −18: se veía plano)
  const HONDO = 1.4;         // el hueco es más hondo que un bloque: detrás queda su pared del fondo
  const EPS = 0.5;
  const FUSION = 0.8;        // juego.js no lo expone: es el «necesita» por defecto de una masa
  const TINTA = 3;           // grosor del contorno de tinta, en u
  const ANCHO = COL - 2 * MARGEN; // frente de un bloque: 212 u
  // accesibilidad (CONTRATOS: J.ajustes.acc, la pone la interfaz desde PROGRESO), leída al empezar cada cuadro:
  //   sinMovimiento  sin temblor ni golpes, sin latidos ni parpadeos (el éxito es un brillo fijo), sin líneas de caída,
  //                  nubes quietas y pocas chispas, sin destellos grandes
  //   daltonico      ninguna señal depende solo del color: la raya del plazo lleva trama (y esquinas de alerta), la pista
  //                  va punteada en tinta y el halo de «encaja» lleva un filo de tinta; en la figura, lo tuyo lleva franja
  //   contraste      tinta y marcas punteadas más gruesas; la pista, más viva
  const SIN_ACC = Object.freeze({ sinMovimiento: false, daltonico: false, contraste: false });
  let A = SIN_ACC;
  const leerAcc = () => { A = (J.ajustes && J.ajustes.acc) || SIN_ACC; };
  const grueso = () => (A.contraste ? 1.6 : 1); // cuánto engorda la tinta con contraste

  // paleta por papeles (decisión #35 de la bitácora)
  const C = {
    tinta: "#14162E",
    carga: "#FF7F11", cargaLuz: "#FFC46E", cargaSombra: "#A8420A", franja: "#FFD81F",
    suelto: "#D8D3C8", sueltoLuz: "#FFFDF6", sueltoSombra: "#8C877B",
    edificio: "#6A6CA8", edificioLuz: "#AEB0EA", edificioSombra: "#47497E", // azotea más clara: antes #9799D2 (#45)
    piso: "#7678B8", pared: "#2A2C5C",       // suelo (le da la luz) y pared izquierda (en sombra) de los huecos
    hueco: "#171A3A", marca: "#FFE44D",
    cableSuelto: "#3F4570", alerta: "#FF4D3D",
  };
  const MAT = {
    suelto: { base: C.suelto, luz: C.sueltoLuz, sombra: C.sueltoSombra, tex: "texSuelto", cara: "suelto", agujero: "#7D776B", labio: "rgba(255,255,255,.55)", franja: false },
    carga: { base: C.carga, luz: C.cargaLuz, sombra: C.cargaSombra, tex: "texCarga", cara: "carga", agujero: "#9A3D05", labio: "rgba(255,214,150,.6)", franja: true },
  };

  // ---------- imágenes ----------
  const RUTA = "img/";
  const ARCHIVOS = {
    cielo: "cielo.jpg", nube1: "nube-1.webp", nube2: "nube-2.webp", nube3: "nube-3.webp", nube4: "nube-4.webp", ciudad: "ciudad.webp",
    texSuelto: "tex-suelto.jpg", texCarga: "tex-carga.jpg", texEdificio: "tex-edificio.jpg", texHueco: "tex-hueco.jpg",
    suelto1: "suelto-1.jpg", suelto2: "suelto-2.jpg", suelto3: "suelto-3.jpg", suelto4: "suelto-4.jpg",
    carga1: "carga-1.jpg", carga2: "carga-2.jpg", carga3: "carga-3.jpg", carga4: "carga-4.jpg",
    fachada: "fachada.jpg", fachadaLisa: "fachada-lisa.jpg", varillas: "varillas.png",
    moton: "moton.png", motonGris: "moton-gris.png", mastil: "mastil.png",
    polvo: "polvo.webp", chispa: "chispa.webp", lineas: "lineas-caida.webp", impacto: "impacto.webp",
  };
  const img = {}, pat = {};
  let pendientes = Object.keys(ARCHIVOS).length;
  const total = pendientes;
  for (const [k, archivo] of Object.entries(ARCHIVOS)) {
    const im = new Image();
    const fin = () => { pendientes--; };
    im.onload = fin;
    im.onerror = () => { console.error("No cargó la imagen", archivo); fin(); };
    im.src = RUTA + archivo;
    img[k] = im;
  }
  const hay = (k) => img[k] && img[k].complete && img[k].naturalWidth > 0;
  function patron(k) { // las texturas vienen a 1 px por u: se repiten tal cual
    if (!pat[k] && hay(k)) pat[k] = ctx.createPattern(img[k], "repeat");
    return pat[k];
  }
  // rellena un camino con una textura clavada en (ax, ay): la pintura se mueve con su pieza, no con la pantalla
  const MATRIZ = new DOMMatrix(); // una sola para todas las texturas: setTransform copia sus valores
  function texturar(path, k, ax, ay, fuerza = 1, regla = "nonzero") {
    const p = patron(k);
    if (!p) return;
    MATRIZ.e = ax; MATRIZ.f = ay;
    p.setTransform(MATRIZ);
    ctx.save();
    ctx.globalAlpha *= fuerza;
    ctx.fillStyle = p;
    ctx.fill(path, regla);
    ctx.restore();
  }

  // ---------- color ----------
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  function mezcla(a, b, k) { const p = rgb(a), q = rgb(b); return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * k)).join(",")})`; }

  // ---------- geometría: uniones de cajas y triángulos ----------
  const caja = (x0, y0, x1, y1) => ({ x0, y0, x1, y1 });
  function restar(iv, a, b) {
    const out = [];
    for (const [p, q] of iv) {
      if (b <= p || a >= q) { out.push([p, q]); continue; }
      if (a > p) out.push([p, a]);
      if (b < q) out.push([b, q]);
    }
    return out;
  }
  function fundir(lista) { // une tramos colineales que se tocan: una sola cara, sin costuras
    lista.sort((p, q) => p.k - q.k || p.a - q.a);
    const out = [];
    for (const e of lista) {
      const u = out[out.length - 1];
      if (u && Math.abs(u.k - e.k) < EPS && e.a <= u.b + EPS) u.b = Math.max(u.b, e.b);
      else out.push({ ...e });
    }
    return out;
  }
  // los lados rectos (horizontales o verticales) de un polígono en sentido horario, con los nombres de los bordes de una
  // caja: «top» deja la pieza debajo, «bottom» encima, «right» a su izquierda y «left» a su derecha
  function ladosRectos(q) {
    const out = { top: [], right: [], bottom: [], left: [] };
    q.forEach((p, i) => {
      const r = q[(i + 1) % q.length];
      if (Math.abs(p[1] - r[1]) < EPS && Math.abs(p[0] - r[0]) > EPS) (r[0] > p[0] ? out.top : out.bottom).push({ k: p[1], a: Math.min(p[0], r[0]), b: Math.max(p[0], r[0]) });
      else if (Math.abs(p[0] - r[0]) < EPS && Math.abs(p[1] - r[1]) > EPS) (r[1] > p[1] ? out.right : out.left).push({ k: p[0], a: Math.min(p[1], r[1]), b: Math.max(p[1], r[1]) });
    });
    return out;
  }
  // bordes exteriores de una unión de cajas y formas: lo que no tapa otra pieza pegada. De las formas ({ q }: su silueta)
  // cuentan sus lados rectos; las diagonales y las curvas nunca se tapan (una celda con las dos mitades es una caja).
  function bordes(rects, polys = []) {
    const top = [], right = [], bottom = [], left = [];
    const pl = polys.map((f) => ladosRectos(f.q));
    const tapan = (iv, lado, k, salvo = -1) => { // lo que tapan los lados de las formas sobre la misma recta
      pl.forEach((l, j) => { if (j !== salvo) for (const e of l[lado]) if (Math.abs(e.k - k) < EPS) iv = restar(iv, e.a, e.b); });
      return iv;
    };
    const guardar = (lista, k, iv) => { for (const [a, c] of iv) if (c - a > EPS) lista.push({ k, a, b: c }); };
    for (const r of rects) {
      let t = [[r.x0, r.x1]], b = [[r.x0, r.x1]], d = [[r.y0, r.y1]], l = [[r.y0, r.y1]];
      for (const s of rects) {
        if (s === r) continue;
        if (s.y0 < r.y0 - EPS && s.y1 >= r.y0 - EPS) t = restar(t, s.x0, s.x1);
        if (s.y1 > r.y1 + EPS && s.y0 <= r.y1 + EPS) b = restar(b, s.x0, s.x1);
        if (s.x1 > r.x1 + EPS && s.x0 <= r.x1 + EPS) d = restar(d, s.y0, s.y1);
        if (s.x0 < r.x0 - EPS && s.x1 >= r.x0 - EPS) l = restar(l, s.y0, s.y1);
      }
      guardar(top, r.y0, tapan(t, "bottom", r.y0)); guardar(bottom, r.y1, tapan(b, "top", r.y1));
      guardar(right, r.x1, tapan(d, "left", r.x1)); guardar(left, r.x0, tapan(l, "right", r.x0));
    }
    pl.forEach((l, j) => { // los lados rectos de cada forma, menos lo que tapan las cajas y las otras formas
      for (const e of l.top) { let iv = [[e.a, e.b]]; for (const s of rects) if (s.y0 < e.k - EPS && s.y1 >= e.k - EPS) iv = restar(iv, s.x0, s.x1); guardar(top, e.k, tapan(iv, "bottom", e.k, j)); }
      for (const e of l.bottom) { let iv = [[e.a, e.b]]; for (const s of rects) if (s.y1 > e.k + EPS && s.y0 <= e.k + EPS) iv = restar(iv, s.x0, s.x1); guardar(bottom, e.k, tapan(iv, "top", e.k, j)); }
      for (const e of l.right) { let iv = [[e.a, e.b]]; for (const s of rects) if (s.x1 > e.k + EPS && s.x0 <= e.k + EPS) iv = restar(iv, s.y0, s.y1); guardar(right, e.k, tapan(iv, "left", e.k, j)); }
      for (const e of l.left) { let iv = [[e.a, e.b]]; for (const s of rects) if (s.x0 < e.k - EPS && s.x1 >= e.k - EPS) iv = restar(iv, s.y0, s.y1); guardar(left, e.k, tapan(iv, "right", e.k, j)); }
    });
    return { top: fundir(top), right: fundir(right), bottom: fundir(bottom), left: fundir(left) };
  }
  // caras extruidas entre dos hondos (h0, h1, en múltiplos del corrimiento PX, PY)
  function caraH(p, e, h0 = 0, h1 = 1) { // de un borde horizontal sale una cara que mira arriba
    p.moveTo(e.a + PX * h0, e.k + PY * h0); p.lineTo(e.b + PX * h0, e.k + PY * h0);
    p.lineTo(e.b + PX * h1, e.k + PY * h1); p.lineTo(e.a + PX * h1, e.k + PY * h1); p.closePath();
  }
  function caraV(p, e, h0 = 0, h1 = 1) { // de un borde vertical sale una cara que mira a la derecha
    p.moveTo(e.k + PX * h0, e.a + PY * h0); p.lineTo(e.k + PX * h1, e.a + PY * h1);
    p.lineTo(e.k + PX * h1, e.b + PY * h1); p.lineTo(e.k + PX * h0, e.b + PY * h0); p.closePath();
  }
  function caraSeg(p, a, b, h0 = 0, h1 = 1) {
    p.moveTo(a[0] + PX * h0, a[1] + PY * h0); p.lineTo(b[0] + PX * h0, b[1] + PY * h0);
    p.lineTo(b[0] + PX * h1, b[1] + PY * h1); p.lineTo(a[0] + PX * h1, a[1] + PY * h1); p.closePath();
  }
  function poligono(p, q) { p.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) p.lineTo(q[i][0], q[i][1]); p.closePath(); }
  const recto = (p, r) => Math.abs(p[0] - r[0]) < EPS || Math.abs(p[1] - r[1]) < EPS;
  const enCelda = (pts, x, y, w, h) => pts.map(([px, py]) => [x + px * w, y + py * h]); // de la celda unidad a u
  // el lado p→q de un polígono (sentido horario: la normal (dy, −dx) mira afuera), visto en hondo: null si queda de canto
  // o de espaldas. w: cuánto mira hacia arriba (1) frente a la derecha (0), para darle su tono entre la luz y la sombra.
  function caraVista(p, q) {
    const dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy);
    if (len < EPS) return null;
    const nx = dy / len, ny = -dx / len;
    if (nx * PX + ny * PY < 1) return null;
    const arriba = Math.max(0, -ny), der = Math.max(0, nx), w = arriba / (arriba + der || 1);
    return { p, q, w: w * w };
  }
  // las caras en hondo de los lados que no son rectos (diagonales y curvas) de un polígono. hueco: el polígono es un
  // vacío y sus caras miran hacia dentro. En las formas suaves (domo, arco) los tramos seguidos de la curva son una sola
  // cara: se rellenan juntos y la tinta va solo por fuera (el filo de atrás y las dos rectas de los extremos).
  function carasLibres(q, suave, hueco = false) {
    const sesgadas = [], curvas = [], filos = [];
    let tramo = null;
    q.forEach((p, i) => {
      const r = q[(i + 1) % q.length];
      if (recto(p, r)) { tramo = null; return; }
      filos.push([p, r]);
      const c = hueco ? caraVista(r, p) : caraVista(p, r);
      if (!c) { tramo = null; return; }
      const path = new Path2D(); caraSeg(path, c.p, c.q);
      const cara = { path, ...c };
      if (!suave) { sesgadas.push(cara); return; }
      if (!tramo) { tramo = { caras: [], puntos: [p] }; curvas.push(tramo); }
      tramo.caras.push(cara); tramo.puntos.push(r);
    });
    for (const c of curvas) {
      const pts = c.puntos, n = pts.length, reg = new Path2D(), tinta = new Path2D();
      reg.moveTo(...pts[0]); for (let i = 1; i < n; i++) reg.lineTo(...pts[i]);
      for (let i = n - 1; i >= 0; i--) reg.lineTo(pts[i][0] + PX, pts[i][1] + PY);
      reg.closePath();
      tinta.moveTo(...pts[0]); for (let i = 0; i < n; i++) tinta.lineTo(pts[i][0] + PX, pts[i][1] + PY);
      tinta.lineTo(...pts[n - 1]);
      c.region = reg; c.tinta = tinta;
    }
    return { sesgadas, curvas, filos };
  }
  function lados(puntos) { const out = []; puntos.forEach((p, i) => { const c = caraVista(p, puntos[(i + 1) % puntos.length]); if (c) out.push(c); }); return out; }
  // la frontera común de una pareja casada, en la celda unidad: la cadena de lados de la mitad de abajo (la de entra = −1,
  // ◣ ◢ ◠ V) que no van por el borde de la celda: diagonal «\», diagonal «/», arco o V. Va en sentido horario de esa mitad,
  // así que su normal hacia dentro, (−dy, dx), mira a ella.
  const COSTURAS = {};
  function costura(a, b) {
    const f = forma(FO.entra(a) < 0 ? a : b);
    if (COSTURAS[f.id]) return COSTURAS[f.id];
    const q = f.puntos, n = q.length;
    const borde = (p, r) => [0, 1].some((v) => (p[0] === v && r[0] === v) || (p[1] === v && r[1] === v));
    let i0 = 0;
    while (i0 < n && !borde(q[i0], q[(i0 + 1) % n])) i0++;
    const out = [];
    for (let k = 1; k <= n; k++) {
      const i = (i0 + k) % n, p = q[i], r = q[(i + 1) % n];
      if (borde(p, r)) { if (out.length) break; continue; }
      if (!out.length) out.push(p);
      out.push(r);
    }
    return (COSTURAS[f.id] = out);
  }
  // un sólido extruido: unión de cajas y formas del registro ({ x, y, w, h, t }). juntas: costuras de parejas casadas (en u).
  function solido(rects, polys, juntas = []) {
    for (const f of polys) f.q = FO.puntos(f.t, f.x, f.y, f.w, f.h);
    const bd = bordes(rects, polys);
    const frente = new Path2D(), arriba = new Path2D(), lado = new Path2D();
    for (const r of rects) frente.rect(r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0);
    for (const f of polys) poligono(frente, f.q);
    for (const e of bd.top) caraH(arriba, e);
    for (const e of bd.right) caraV(lado, e);
    const sesgadas = [], curvas = [], filos = [];
    for (const f of polys) {
      const c = carasLibres(f.q, !!forma(f.t).suave);
      sesgadas.push(...c.sesgadas); curvas.push(...c.curvas); filos.push(...c.filos);
    }
    return { rects, polys, bd, frente, arriba, lado, sesgadas, curvas, filos, juntas };
  }

  // ---------- pintar un sólido de concreto ----------
  // s: sólido; mat: material; ancla: dónde se clava su textura; variantes: qué cara de Neon lleva cada bloque entero
  function pintarSolido(s, mat, ancla, variantes) {
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    // cara derecha (sombra), caras inclinadas y curvas, y cara de arriba (luz)
    ctx.fillStyle = mat.sombra; ctx.fill(s.lado); texturar(s.lado, mat.tex, ancla.x, ancla.y, 0.16);
    for (const q of s.sesgadas) { ctx.fillStyle = mezcla(mat.sombra, mat.luz, q.w); ctx.fill(q.path); texturar(q.path, mat.tex, ancla.x, ancla.y, 0.16); }
    for (const c of s.curvas) pintarCurva(c, mat.sombra, mat.luz, mat.tex, ancla.x, ancla.y);
    ctx.fillStyle = mat.luz; ctx.fill(s.arriba); texturar(s.arriba, mat.tex, ancla.x, ancla.y, 0.16);
    // sombra propia: el fondo de la cara de la derecha se oscurece (planos de color, como en el cel de manga)
    ctx.save(); ctx.clip(s.lado); ctx.fillStyle = "rgba(20,22,46,.22)";
    ctx.beginPath(); for (const e of s.bd.right) ctx.rect(e.k + PX * 0.55, e.a + PY, PX, e.b - e.a); ctx.fill(); ctx.restore();
    frenteSolido(s, mat, ancla, variantes);
    for (const j of s.juntas) pintarCostura(j, mat); // cubos de dos mitades: su costura
    // filo de luz: el borde de arriba del frente agarra la luz (recortado al frente: hay formas que terminan en punta; una
    // caja sola no lo necesita, el filo le queda adentro)
    ctx.save(); if (s.rects.length !== 1 || s.polys.length) ctx.clip(s.frente);
    ctx.strokeStyle = mat.luz; ctx.lineWidth = 4; ctx.beginPath();
    for (const e of s.bd.top) { ctx.moveTo(e.a + 3, e.k + 3.5); ctx.lineTo(e.b - 3, e.k + 3.5); }
    ctx.stroke(); ctx.restore();
    entintar(s);
  }
  // una cara curva (domo, arco) en planos de luz como en el cel: cada tramo con su tono (de tres), sin tinta entre tramos
  const tono = (w) => (w > 0.55 ? 1 : w > 0.15 ? 0.45 : 0);
  function pintarCurva(c, sombra, luz, tex, ax, ay, fuerza = 0.16) {
    ctx.fillStyle = mezcla(sombra, luz, 0.45); ctx.fill(c.region); // debajo, para que no asome nada entre tramo y tramo
    ctx.lineWidth = 1.2; ctx.lineJoin = "round";
    for (const q of c.caras) { ctx.fillStyle = ctx.strokeStyle = mezcla(sombra, luz, tono(q.w)); ctx.fill(q.path); ctx.stroke(q.path); }
    texturar(c.region, tex, ax, ay, fuerza);
  }
  // la costura de un cubo de dos mitades: una ranura fina de tinta y, del lado de la mitad de abajo, su filo de luz
  const trazoPts = (pts) => { const p = new Path2D(); p.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) p.lineTo(...pts[i]); return p; };
  const trazosCostura = new WeakMap(); // los dos trazados de cada costura (la línea de puntos no cambia mientras la pieza no cambie)
  function pintarCostura(pts, mat) {
    let t = trazosCostura.get(pts);
    if (!t) trazosCostura.set(pts, (t = [trazoPts(paralela(pts, 1.4, 3)), trazoPts(pts)]));
    ctx.strokeStyle = mat.luz; ctx.lineWidth = 3; ctx.stroke(t[0]);
    ctx.strokeStyle = C.tinta; ctx.lineWidth = TINTA * 0.6 * grueso(); ctx.stroke(t[1]);
  }
  // la línea quebrada pts corrida d u hacia su lado de dentro, (−dy, dx), y recortada «corte» u en cada punta
  function paralela(pts, d, corte = 0) {
    const n = pts.length, nor = [];
    for (let i = 0; i < n - 1; i++) { const dx = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1], L = Math.hypot(dx, dy) || 1; nor.push([-dy / L, dx / L]); }
    const out = pts.map((p, i) => {
      const a = nor[Math.max(0, i - 1)], b = nor[Math.min(n - 2, i)];
      let nx = a[0] + b[0], ny = a[1] + b[1];
      const L = Math.hypot(nx, ny) || 1, c = Math.max(0.5, (nx * b[0] + ny * b[1]) / L);
      return [p[0] + nx / L * d / c, p[1] + ny / L * d / c];
    });
    if (corte > 0) for (const [i, j] of [[0, 1], [n - 1, n - 2]]) {
      const a = out[i], b = out[j], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L > corte) out[i] = [a[0] + (b[0] - a[0]) * corte / L, a[1] + (b[1] - a[1]) * corte / L];
    }
    return out;
  }
  // dónde lleva cada forma sus agujeros de amarre, en la celda unidad (la que no esté: uno en su centro)
  const AGUJEROS = {
    caja: [[0.25, 0.27], [0.75, 0.27], [0.25, 0.54], [0.75, 0.54]],
    tri: [[0.28, 0.68]], tri2: [[0.72, 0.32]], tri3: [[0.72, 0.68]], tri4: [[0.28, 0.32]],
    domo: [[0.35, 0.56], [0.65, 0.56]], arco: [[0.25, 0.27], [0.75, 0.27]], punta: [[0.5, 0.24]], cuna: [[0.25, 0.56], [0.75, 0.56]],
  };
  const agujerosDe = (t) => AGUJEROS[forma(t).id] || [forma(t).centro];
  function apartar(p, pts, d = 13) { // un agujero no cae sobre la costura de un cubo: a menos de d u, se aparta
    let mejor = null;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
      const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (L * L))), c = [a[0] + dx * t, a[1] + dy * t];
      const dd = Math.hypot(p[0] - c[0], p[1] - c[1]);
      if (!mejor || dd < mejor.dd) mejor = { dd, c, n: [-dy / L, dx / L] };
    }
    if (!mejor || mejor.dd >= d) return p;
    const u = mejor.dd < 0.5 ? mejor.n : [(p[0] - mejor.c[0]) / mejor.dd, (p[1] - mejor.c[1]) / mejor.dd];
    return [mejor.c[0] + u[0] * d, mejor.c[1] + u[1] * d];
  }
  // ---------- la cara del bloque inicial (ojos y cejas; hecha en ramas/experimental, 29 nov 2026) ----------
  // Calcada de la referencia del usuario (29 nov 2026) y medida en u sobre el frente de 212 × 160 de un bloque:
  // ojos a 42 u del centro y 77,5 u bajo el borde de arriba; los dos miran a la derecha. Cejas gruesas y arqueadas, más
  // bajas por fuera. window.SIN_CARA = true la apaga.
  const CARA = {
    ojo: { dx: 42, y: 77.5, r: 13.9, borde: 1.6 },             // r: radio exterior (con su contorno)
    pupila: { dx: 9.2, dy: 0, r: 8.4 },                          // desde el centro del ojo
    brillo: { dx: -5.3, dy: -4.2, r: 1.9 },                      // desde el centro de la pupila (se mueve con ella)
    // la ceja izquierda, desde el centro de su ojo: una losa arqueada (arriba en arco, abajo casi recta) con las puntas
    // cuadradas de esquinas suaves y la de afuera más baja. Tramos: [x, y] = línea; [cx, cy, x, y] = curva.
    ceja: [[-17.5, -14], [-17.5, -20, -15, -21], [0, -29.5, 15.5, -25.2], [17.8, -24.8, 17.8, -22], [17.8, -18],
      [17.8, -15.2, 15.5, -15.3], [2, -20, -14, -10.6], [-17.5, -10, -17.5, -14]],
    blanco: "#FDFCFF",
  };
  let caraCaja = null; // el frente del bloque con cara (x0, y0, x1, y1) mientras se pinta tu carga
  // el retrato (pintarPersonaje, más abajo): el personaje fuera de la partida, en otro lienzo. Mientras está vivo, tu carga
  // del juego (tapada por la interfaz) no lleva cara: así no hay dos que muevan los mismos ojos.
  const RETRATO = { t: -1e9, pintando: false, emocion: "neutra", en: null, carga: null, piernas: null, cadera: null };
  const retratoVivo = () => performance.now() - RETRATO.t < 300;
  function enEscenario(x, y) { // un punto del dibujo, en u del escenario (720 × 1280), pase lo que pase con la vista o el temblor
    const q = ctx.getTransform().transformPoint(new DOMPoint(x, y));
    if (RETRATO.pintando && RETRATO.en) return RETRATO.en(q.x, q.y);
    const e = ctx.canvas.width / W;
    return { x: q.x / e, y: q.y / e };
  }
  const enCara = (p) => !!caraCaja && p[0] > caraCaja.x0 && p[0] < caraCaja.x1 && p[1] > caraCaja.y0 && p[1] < caraCaja.y1;
  function frenteConCara(carga) { // el bloque inicial: la primera celda de tu carga, si es un cubo
    if (window.SIN_CARA || !carga.celdas.length) return null;
    const c = carga.celdas.find((o) => o.i === 0) || carga.celdas[0];
    if (!c.cubo) return null;
    const x0 = CARRIL_X(c.col) + carga.ox + MARGEN;
    const pies = !carga.celdas.some((o) => o !== c && o.col === c.col && Math.abs(o.top - c.bot) < 2); // nada pegado debajo
    return { x0, y0: c.top, x1: x0 + ANCHO, y1: c.bot, pies };
  }
  // la mirada: cada tanto los ojos saltan rápido (un movimiento sacádico de 70–190 ms) a otro punto y se quedan ahí un
  // rato; a veces vuelven al frente, a veces echan un vistazo corto y vuelven a moverse. Nunca repite el mismo lado.
  // Cada emoción puede pedir hacia dónde mirar (mira) y si mira nerviosa (nervio).
  // Sin movimiento (accesibilidad): miran quietos a la derecha, como en la referencia.
  const MIRADA = { radio: 8.2, achata: 0.75 }; // hasta dónde llega la pupila; en vertical, un poco menos
  const mirada = { x: CARA.pupila.dx, y: 0, de: [CARA.pupila.dx, 0], a: [CARA.pupila.dx, 0], t0: 0, dur: 1, hasta: 0, ang: 0 };
  const alAzar = (a, b) => a + Math.random() * (b - a);
  const acotar = (v, a, b) => Math.max(a, Math.min(b, v));
  function nuevaMirada(ahora) {
    let x, y;
    const e = EMOCIONES[emo.nombre] || {};
    if (e.mira && Math.random() < 0.7) { x = e.mira[0] + alAzar(-2, 2); y = e.mira[1] + alAzar(-1.5, 1.5); }
    else if (Math.random() < 0.22) { x = alAzar(-1.5, 1.5); y = alAzar(-1, 1.5); } // al frente
    else {
      let ang;
      do ang = Math.random() * Math.PI * 2; while (Math.abs(Math.atan2(Math.sin(ang - mirada.ang), Math.cos(ang - mirada.ang))) < 1);
      mirada.ang = ang;
      const r = MIRADA.radio * alAzar(0.65, 1.12);
      x = Math.cos(ang) * r; y = Math.sin(ang) * r * MIRADA.achata;
    }
    mirada.de = [mirada.x, mirada.y]; mirada.a = [x, y]; mirada.t0 = ahora;
    mirada.dur = 70 + Math.hypot(x - mirada.x, y - mirada.y) * 7;
    let pausa = Math.random() < 0.25 ? alAzar(260, 520) : alAzar(900, 2900); // vistazo corto o quedarse mirando
    if (e.nervio) pausa *= 0.3;
    mirada.hasta = ahora + mirada.dur + pausa;
  }
  // seguir al cursor: mientras el puntero se haya movido hace poco sobre el lienzo, las pupilas lo miran (las dos en la
  // misma dirección, desde el centro de la cara; de cerca miran menos de lado). Al quedarse quieto, vuelven a pasear.
  const SEGUIR = { ms: 2500, alcance: 170, rapidez: 22 }; // cuánto dura tras el último movimiento; a qué distancia mira de lleno
  let movioPuntero = -1e9;
  addEventListener("pointermove", () => { movioPuntero = performance.now(); });
  addEventListener("pointerdown", () => { movioPuntero = performance.now(); });
  function moverMirada(ahora, centro) {
    const dt = Math.min(0.05, Math.max(0, (ahora - (mirada.ult || ahora)) / 1000)); mirada.ult = ahora;
    if (A.sinMovimiento) { mirada.x = CARA.pupila.dx; mirada.y = CARA.pupila.dy; return; }
    const P = J.puntero;
    if (centro && P && P.dentro && ahora - movioPuntero < SEGUIR.ms) {
      const dx = P.x - centro.x, dy = P.y - centro.y, d = Math.hypot(dx, dy) || 1;
      const m = (MIRADA.radio * Math.min(1, d / SEGUIR.alcance)) / d;
      const k = 1 - Math.exp(-dt * SEGUIR.rapidez); // lo alcanza en una fracción de segundo, sin saltos
      mirada.x += (dx * m - mirada.x) * k; mirada.y += (dy * m * MIRADA.achata - mirada.y) * k;
      mirada.siguiendo = true;
      mirada.hasta = ahora + alAzar(400, 1100); // al soltarlo, un momento quieto antes de volver a pasear
      return;
    }
    if (mirada.siguiendo) { // deja el cursor: sigue desde donde quedó
      mirada.siguiendo = false;
      mirada.de = [mirada.x, mirada.y]; mirada.a = [mirada.x, mirada.y]; mirada.t0 = ahora; mirada.dur = 1;
    }
    if (ahora < mirada.t0) { mirada.t0 = ahora; mirada.hasta = Math.min(mirada.hasta, ahora); } // el reloj volvió atrás
    if (ahora >= mirada.hasta) nuevaMirada(ahora);
    const k = acotar((ahora - mirada.t0) / mirada.dur, 0, 1), e = 1 - Math.pow(1 - k, 3); // arranca rápido y frena suave
    mirada.x = mirada.de[0] + (mirada.a[0] - mirada.de[0]) * e;
    mirada.y = mirada.de[1] + (mirada.a[1] - mirada.de[1]) * e;
  }

  // parpadeo: cada 2,5–6 s (a veces dos seguidos) el párpado, del color del bloque, baja y sube en unos 200 ms
  const PARPADO = { cierra: 70, cerrado: 40, abre: 100, color: "#F27510" };
  const parpadeo = { t0: -1e9, prox: performance.now() + alAzar(1500, 4000) };
  function cierre(ahora) { // de 0 (abierto) a 1 (cerrado)
    if (A.sinMovimiento) return 0;
    if (parpadeo.prox - ahora > 10000) parpadeo.prox = ahora + alAzar(1500, 4000); // el reloj volvió atrás
    if (ahora >= parpadeo.prox) {
      parpadeo.t0 = ahora;
      parpadeo.prox = ahora + (Math.random() < 0.18 ? alAzar(240, 320) : alAzar(2500, 6000)); // a veces, doble
    }
    const t = ahora - parpadeo.t0, { cierra, cerrado, abre } = PARPADO;
    if (t < 0 || t > cierra + cerrado + abre) return 0;
    if (t < cierra) return Math.pow(t / cierra, 2);           // baja acelerando
    if (t < cierra + cerrado) return 1;
    return 1 - Math.pow((t - cierra - cerrado) / abre, 0.7);   // sube frenando
  }

  // ---------- emociones (banco de emociones del usuario, referencias/banco-emociones.webp) ----------
  // Cada emoción mueve, en cada ojo: la ceja (cejaDy: baja +, cejaAng: grados, + = la punta de adentro baja, cejaArco:
  // más arco +), el ojo (ojo: tamaño, pupila: tamaño de la pupila), los párpados (sup: cuánto baja el de arriba, supAng:
  // su inclinación, + = más bajo por dentro; inf: cuánto sube el de abajo) y el ojo cerrado (cierre 1 con linea: 1 = ∩
  // feliz, −1 = ‿ tranquilo). «ambos» vale para los dos; «izq» y «der» (el ojo de la izquierda o de la derecha en
  // pantalla) cambian lo suyo. mira: hacia dónde suele mirar; nervio: mira a saltos; marcas: rayitas amarillas o «?».
  // Se pasa de una a otra con suavidad (unos 150 ms).
  // #104 (30 nov 2026): veinte expresiones más. Además de lo de antes, cada ojo puede llevar: brillo (tamaño del brillo de
  // la pupila) y brillo2 (un segundo brillo: ojos húmedos), junta (las pupilas se acercan), agua (el borde de abajo, mojado),
  // rubor y ojera (bajo el ojo), tiembla (toda la cara) y cejaTiembla. Por emoción: pupila ("corazon", "estrella",
  // "espiral": la forma de la pupila) y cerrado ("equis", "apretado": cómo se ve el ojo cerrado; si no, el arco de linea).
  const NEUTRA = Object.freeze({ cejaDy: 0, cejaAng: 0, cejaArco: 0, ojo: 1, pupila: 1, sup: 0, supAng: 0, inf: 0, cierre: 0, linea: 0,
    brillo: 1, brillo2: 0, junta: 0, agua: 0, rubor: 0, ojera: 0, tiembla: 0, cejaTiembla: 0 });
  const EMOCIONES = {
    neutra: {},
    curiosidad: { ambos: { cejaDy: -3, cejaAng: -4, cejaArco: 2, ojo: 1.05 }, der: { cejaDy: -5, cejaArco: 3 }, mira: [6, -3] },
    sorpresa: { ambos: { cejaDy: -8, cejaAng: -4, cejaArco: 4, ojo: 1.15, pupila: 0.72 }, marcas: [{ t: "chispa", lado: 1, alto: "arriba" }] },
    alegria: { ambos: { cejaDy: -5, cejaAng: -5, cejaArco: 5, cierre: 1, linea: 1 },
      marcas: [{ t: "chispa", lado: -1, alto: "medio" }, { t: "chispa", lado: 1, alto: "medio" }] },
    duda: { izq: { cejaDy: 4, cejaAng: 14, cejaArco: -2, sup: 0.3, supAng: 0.2 }, der: { cejaDy: -7, cejaAng: -6, cejaArco: 4 }, mira: [5, -1] },
    enojo: { ambos: { cejaDy: 4, cejaAng: 22, cejaArco: -3, sup: 0.36, supAng: 0.45, ojo: 0.96 }, mira: [0, 1] },
    determinacion: { ambos: { cejaDy: 4, cejaAng: 15, cejaArco: -2, sup: 0.3, supAng: 0.3, inf: 0.2 }, mira: [0, 0] },
    tristeza: { ambos: { cejaDy: -2, cejaAng: -18, cejaArco: 1, sup: 0.34, supAng: -0.35 }, mira: [0, 5] },
    calma: { ambos: { cejaDy: -2, cejaAng: -3, cejaArco: 2, cierre: 1, linea: -1 } },
    miedo: { ambos: { cejaDy: -6, cejaAng: -16, cejaArco: 2, ojo: 1.1, pupila: 0.6 }, nervio: true, marcas: [{ t: "chispa", lado: -1, alto: "arriba" }] },
    confusion: { izq: { cejaDy: 3, cejaAng: 12, cejaArco: -1, sup: 0.18, supAng: 0.15 }, der: { cejaDy: -7, cejaAng: -8, cejaArco: 4 },
      mira: [-4, -5], marcas: [{ t: "pregunta" }] },
    // ---- las veinte de #104 ----
    guino: { izq: { cierre: 1, linea: 1, cejaDy: 2, cejaAng: 6, cejaArco: 1 }, der: { cejaDy: -7, cejaAng: -6, cejaArco: 4, ojo: 1.06, brillo: 1.3 }, mira: [4, -1],
      marcas: [{ t: "destello", lado: -1 }] },
    amor: { ambos: { cejaDy: -6, cejaAng: -8, cejaArco: 4, ojo: 1.12, rubor: 1, brillo: 1.2 }, pupila: "corazon", mira: [0, 0], marcas: [{ t: "corazones" }] },
    asombro: { ambos: { cejaDy: -9, cejaAng: -5, cejaArco: 5, ojo: 1.18, brillo: 1.2 }, pupila: "estrella", mira: [0, -1],
      marcas: [{ t: "destello", lado: -1 }, { t: "destello", lado: 1 }] },
    mareo: { ambos: { cejaDy: -2, cejaAng: -10, cejaArco: 1, ojo: 1.08, cejaTiembla: 1 }, izq: { cejaAng: 9 }, pupila: "espiral", mira: [0, 0], marcas: [{ t: "orbita" }] },
    sueno: { ambos: { cejaDy: 3, cejaAng: -6, cejaArco: -1, sup: 0.62, supAng: -0.05, ojera: 0.85, pupila: 0.95 }, mira: [1, 4], marcas: [{ t: "burbujas" }] },
    aburrimiento: { ambos: { cejaDy: 4, cejaAng: 0, cejaArco: -3, sup: 0.46, inf: 0.08, ojera: 0.4 }, mira: [7, 1] },
    picardia: { ambos: { sup: 0.38, inf: 0.14, supAng: 0.12 }, izq: { cejaDy: 3, cejaAng: 10, cejaArco: -1 }, der: { cejaDy: -8, cejaAng: -10, cejaArco: 4 }, mira: [7, 0],
      marcas: [{ t: "destello", lado: 1 }] },
    sospecha: { ambos: { cejaDy: 6, cejaAng: 8, cejaArco: -3, sup: 0.44, inf: 0.34 }, mira: [-8, 0] },
    verguenza: { ambos: { cejaDy: -3, cejaAng: -16, cejaArco: 1, sup: 0.2, rubor: 1, pupila: 0.9 }, mira: [-5, 5], marcas: [{ t: "sudor", lado: 1 }] },
    llanto: { ambos: { cejaDy: -3, cejaAng: -20, cejaArco: 2, cierre: 1, linea: 0.3, rubor: 0.5 }, marcas: [{ t: "lagrima", lado: -1 }, { t: "lagrima", lado: 1 }] },
    nervios: { ambos: { cejaDy: -4, cejaAng: -12, cejaArco: 1, ojo: 1.05, pupila: 0.8, cejaTiembla: 0.6, tiembla: 0.4 }, nervio: true, marcas: [{ t: "sudor", lado: 1 }] },
    furia: { ambos: { cejaDy: 7, cejaAng: 30, cejaArco: -4, sup: 0.42, supAng: 0.55, inf: 0.18, pupila: 0.7, ojo: 0.98, tiembla: 0.8 }, mira: [0, 1],
      marcas: [{ t: "vena", lado: 1 }, { t: "vapor" }] },
    orgullo: { ambos: { cejaDy: -4, cejaAng: 8, cejaArco: 3, cierre: 1, linea: -1 }, marcas: [{ t: "destello", lado: -1 }, { t: "destello", lado: 1 }] },
    esfuerzo: { ambos: { cejaDy: 5, cejaAng: 20, cejaArco: -3, cierre: 1, linea: 0, tiembla: 0.5, rubor: 0.4 }, cerrado: "apretado",
      marcas: [{ t: "sudor", lado: -1 }, { t: "sudor", lado: 1 }] },
    alivio: { ambos: { cejaDy: -5, cejaAng: -12, cejaArco: 3, cierre: 1, linea: -1 }, marcas: [{ t: "soplo" }] },
    ternura: { ambos: { cejaDy: -5, cejaAng: -18, cejaArco: 3, ojo: 1.16, pupila: 1.22, brillo: 1.7, brillo2: 1, agua: 1, inf: 0.06 }, mira: [0, -2] },
    concentracion: { ambos: { cejaDy: 5, cejaAng: 14, cejaArco: -3, sup: 0.22, inf: 0.26, pupila: 0.82 }, izq: { inf: 0.36 }, mira: [0, 2] },
    panico: { ambos: { cejaDy: -10, cejaAng: -20, cejaArco: 3, ojo: 1.2, pupila: 0.42, brillo: 0.7, tiembla: 1, cejaTiembla: 1 }, nervio: true,
      marcas: [{ t: "rayos" }, { t: "sudor", lado: -1 }] },
    fastidio: { ambos: { sup: 0.4, cejaDy: 4, cejaArco: -2 }, izq: { cejaAng: 16 }, der: { cejaAng: 2, cejaDy: 1 }, mira: [3, -7] },
    noqueado: { ambos: { cejaDy: -2, cejaAng: -14, cejaArco: 0, cierre: 1, linea: 0 }, cerrado: "equis", marcas: [{ t: "orbita" }] },
  };
  const emo = { nombre: "neutra", izq: { ...NEUTRA }, der: { ...NEUTRA }, marcas: {}, fija: null, breve: null, ult: 0, forma: null, formaVieja: null, formaT: 0, cerrado: null };
  const ladoEmo = (e, lado) => ({ ...NEUTRA, ...(e.ambos || {}), ...((lado < 0 ? e.izq : e.der) || {}) });
  const claveMarca = (m) => `${m.t}:${m.lado || 0}:${m.alto || ""}`;
  function breve(nombre, ms) { emo.breve = { nombre, hasta: performance.now() + ms }; }
  // en la partida: lo que pasa manda un momento (breve) y si no, el estado
  // en la partida: lo que pasa manda un momento (breve) y si no, el estado. VIDA lleva la cuenta de lo reciente.
  const VIDA = { espera0: 0, pausa0: 0, gesto0: 0, perdio: -1e9, gana: "alegria", roces: [], rebotes: [], carriles: [], uniones: 0, caia: 0 };
  const recientes = (l, ms, ahora) => { while (l.length && ahora - l[0] > ms) l.shift(); return l.length; };
  // ¿ya llevas la figura entera? (J.tengo() recorre la figura: se pregunta cuatro veces por segundo, no en cada cuadro)
  const LISTA = { t: -1e9, v: false };
  function figuraLista(ahora) {
    if (ahora - LISTA.t > 250) { LISTA.t = ahora; const g = typeof J.tengo === "function" ? J.tengo() : null; LISTA.v = !!(g && g.total && g.tengo && g.tengo.length >= g.total); }
    return LISTA.v;
  }
  function emocionDelJuego() {
    const p = J.partida, ahora = performance.now();
    if (J.pausado) return ahora - VIDA.pausa0 > 9000 ? "sueno" : "calma";
    if (p.estado === "ganado") return VIDA.gana;
    if (p.estado === "perdido") return p.causa === "plazo" ? "llanto" : "noqueado";
    if (p.estado === "espera") { // recién perdió: pide cariño; si tardas mucho en empezar, se aburre
      if (!VIDA.espera0) VIDA.espera0 = ahora;
      return ahora - VIDA.perdio < 4500 ? "ternura" : ahora - VIDA.espera0 > 14000 ? "aburrimiento" : "curiosidad";
    }
    const t = typeof J.tiempo === "function" ? J.tiempo() : 0;
    let menor = 1;
    if (t > 0) for (const m of J.masas) if (m.vista && !m.fusionada) menor = Math.min(menor, m.reloj / t);
    // la caída: al aterrizar de una fuerte queda mareado; de una media, aliviado
    const cae = typeof J.nivelCaida === "function" ? J.nivelCaida() : 0;
    if (cae < VIDA.caia && cae === 0) breve(VIDA.caia >= 3 ? "mareo" : "alivio", VIDA.caia >= 3 ? 1700 : 1000);
    VIDA.caia = cae;
    if (cae >= 3 || menor < 0.12) return "panico";
    if (menor < 0.3) return "miedo";
    const lista = figuraLista(ahora);
    if (J.boton && J.boton.abajo) {
      VIDA.gesto0 = ahora;
      if (lista) return "determinacion";
      return ahora - J.boton.desde > 1500 || (J.pieza && J.pieza.length >= 5) ? "esfuerzo" : "determinacion";
    }
    if (cae === 2) return "nervios";
    if (lista) return "concentracion";                 // con la figura completa, bajando a encajarla
    if (menor < 0.5) return "nervios";
    if (ahora - VIDA.gesto0 > 8000) return "aburrimiento";
    return "neutra";
  }
  if (typeof J.on === "function") {
    const al = (...l) => l[Math.floor(Math.random() * l.length)];
    J.on("toque", () => breve("sorpresa", 900));        // un bloque te toca
    J.on("roce", () => {                                // se soltó sin unirse: duda, luego fastidio, luego ya sospecha
      const ahora = performance.now(); VIDA.roces.push(ahora);
      const n = recientes(VIDA.roces, 9000, ahora);
      breve(n >= 3 ? "sospecha" : n === 2 ? "fastidio" : "duda", 1500);
    });
    J.on("union", (d) => {                              // quedó unido
      VIDA.uniones++;
      const t = typeof J.tiempo === "function" ? J.tiempo() : 0, m = d && J.masas[d.i];
      LISTA.t = -1e9;
      if (figuraLista(performance.now())) return breve("orgullo", 1900);                       // la figura está completa
      if (m && t > 0 && m.reloj / t < 0.3) return breve("alivio", 1500); // se le acababa el tiempo
      if (d && d.tipo && d.tipo !== "caja") return breve("asombro", 1400); // una forma rara
      breve(al("alegria", "alegria", "guino", "picardia"), 1300);
    });
    J.on("carril", (d) => {
      const ahora = performance.now();
      if (d && d.rebote) {                              // chocó con el borde: enojo; si insiste, furia
        VIDA.rebotes.push(ahora);
        return breve(recientes(VIDA.rebotes, 3000, ahora) >= 3 ? "furia" : "enojo", 1100);
      }
      VIDA.carriles.push(ahora);
      if (recientes(VIDA.carriles, 2200, ahora) >= 6) breve("mareo", 1700); // de lado a lado sin parar
    });
    J.on("pista", (d) => breve(d && d.todo ? "verguenza" : "confusion", 1700)); // pidió la solución entera, o una pista
    J.on("empieza", () => { VIDA.gesto0 = performance.now(); breve(Math.random() < 0.3 ? "guino" : "determinacion", 1100); });
    J.on("nivel", () => { emo.breve = null; const a = performance.now(); Object.assign(VIDA, { espera0: a, gesto0: a, uniones: 0, caia: 0 }); VIDA.roces.length = VIDA.rebotes.length = VIDA.carriles.length = 0; });
    J.on("ganado", () => { VIDA.gana = al("alegria", "alegria", "orgullo", "amor", "asombro"); });
    J.on("perdido", () => { VIDA.perdio = VIDA.espera0 = performance.now(); });
    J.on("pausa", (d) => { if (d && d.on) VIDA.pausa0 = performance.now(); });
    J.on("hover", (d) => { if (d && d.tipo === "carga" && J.partida.estado === "juego" && !emo.breve) breve("sospecha", 1200); }); // el cursor encima: te mira de reojo
  }
  function moverEmocion(ahora) {
    const dt = Math.min(0.05, Math.max(0, (ahora - (emo.ult || ahora)) / 1000)); emo.ult = ahora;
    const nombre = emo.fija || (emo.breve && ahora < emo.breve.hasta ? emo.breve.nombre : RETRATO.pintando ? RETRATO.emocion : emocionDelJuego());
    if (nombre !== emo.nombre) { emo.nombre = nombre; mirada.hasta = Math.min(mirada.hasta, ahora + 90); } // mira enseguida a lo suyo
    const e = EMOCIONES[nombre] || {}, k = A.sinMovimiento ? 1 : 1 - Math.exp(-dt * 13);
    if ((e.pupila || null) !== emo.forma) { emo.formaVieja = e.pupila ? null : emo.forma; emo.forma = e.pupila || null; emo.formaT = ahora; }
    emo.cerrado = e.cerrado || null;
    for (const [lado, P] of [[-1, emo.izq], [1, emo.der]]) {
      const T = ladoEmo(e, lado);
      for (const c in T) P[c] += (T[c] - P[c]) * k;
    }
    const quiero = new Set((e.marcas || []).map(claveMarca));
    for (const m of e.marcas || []) if (!emo.marcas[claveMarca(m)]) emo.marcas[claveMarca(m)] = { m, a: 0, t0: ahora };
    for (const [c, o] of Object.entries(emo.marcas)) {
      const meta = quiero.has(c) ? 1 : 0;
      o.a += (meta - o.a) * (A.sinMovimiento ? 1 : 1 - Math.exp(-dt * 10));
      if (!meta && o.a < 0.02) delete emo.marcas[c];
    }
  }

  J.cara = {
    mirada, parpadeo, PARPADO, SEGUIR, CARA, EMOCIONES, emo,
    get emociones() { return Object.keys(EMOCIONES); },
    // emocion("enojo"): la deja puesta; emocion("enojo", 1200): un momento; emocion(null): vuelve a la del juego
    emocion(nombre, ms) { if (nombre && !EMOCIONES[nombre]) return false; if (ms) breve(nombre, ms); else emo.fija = nombre || null; return true; },
  }; // también para pruebas desde la consola

  const CARMIN = "#E5354B", CELESTE = "#8FD3FF";
  function corazon(x, y, r) { // un corazón centrado en (x, y)
    ctx.beginPath(); ctx.moveTo(x, y + r * 0.95);
    ctx.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.75, y - r * 1.15, x, y - r * 0.4);
    ctx.bezierCurveTo(x + r * 0.75, y - r * 1.15, x + r * 1.5, y - r * 0.1, x, y + r * 0.95); ctx.closePath();
  }
  function estrellaN(x, y, r, n = 5, dentro = 0.45, giro = -Math.PI / 2) {
    ctx.beginPath();
    for (let i = 0; i < n * 2; i++) { const a = giro + (i * Math.PI) / n, rr = i % 2 ? r * dentro : r; ctx[i ? "lineTo" : "moveTo"](x + rr * Math.cos(a), y + rr * Math.sin(a)); }
    ctx.closePath();
  }
  function nube(bolas) { // una nubecita: el contorno de tinta por debajo y las bolas blancas encima, con su sombra
    ctx.fillStyle = C.tinta; for (const [x, y, r] of bolas) { ctx.beginPath(); ctx.arc(x, y, r + 1.5 * grueso(), 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = "#FFFFFF"; for (const [x, y, r] of bolas) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = "rgba(143,160,200,.45)"; for (const [x, y, r] of bolas) { ctx.beginPath(); ctx.arc(x, y + r * 0.45, r * 0.62, 0.15 * Math.PI, 0.85 * Math.PI); ctx.fill(); }
  }
  function gota(x, y, r) { // una gota con la punta arriba
    ctx.beginPath(); ctx.moveTo(x, y - r * 1.7);
    ctx.bezierCurveTo(x + r * 0.2, y - r * 0.9, x + r, y - r * 0.3, x + r, y + r * 0.25);
    ctx.arc(x, y + r * 0.25, r, 0, Math.PI); ctx.bezierCurveTo(x - r, y - r * 0.3, x - r * 0.2, y - r * 0.9, x, y - r * 1.7); ctx.closePath();
  }
  function ojo(cx, cy, lado, P, c) {
    const o = CARA.ojo, b = CARA.brillo, s = -lado, X = (x) => cx + s * x, ahora = performance.now();
    const ri = (o.r - o.borde / 2) * P.ojo, fundido = acotar((P.cierre - 0.55) / 0.4, 0, 1);
    const top = Math.max(P.cierre, P.sup + (1 - P.sup) * c), ang = P.supAng * (1 - c) * (1 - P.cierre);
    const linea = o.borde * grueso();
    if (fundido < 1) {
      ctx.save();
      ctx.globalAlpha *= 1 - fundido;
      ctx.fillStyle = CARA.blanco;
      ctx.beginPath(); ctx.arc(cx, cy, ri, 0, Math.PI * 2); ctx.fill();
      ctx.save();
      ctx.clip(); // pupila y párpados quedan dentro del ojo
      const forma = emo.forma || emo.formaVieja, uf = A.sinMovimiento ? 1 : acotar((ahora - emo.formaT) / 160, 0, 1);
      const fa = !forma ? 0 : emo.forma ? uf : 1 - uf, salta = 1 + 0.25 * Math.sin(fa * Math.PI); // la pupila especial entra con un saltito y se va con fundido
      const pz = P.pupila * P.ojo, pr = CARA.pupila.r * pz, quieta = 1 - 0.7 * fa; // la de forma casi no se mueve del centro
      const px = cx + mirada.x * P.ojo * quieta - s * P.junta * 4.5;
      // entre los párpados de la emoción (no los del parpadeo) siempre se ve: si el hueco es angosto, la pupila se queda en él
      const hueco0 = cy - ri + 2 * ri * P.sup, hueco1 = cy + ri - 2 * ri * P.inf, holg = pr * 0.3;
      let py = cy + mirada.y * P.ojo * quieta;
      if (P.cierre < 0.5) py = hueco1 - hueco0 > 2 * holg ? acotar(py, hueco0 + holg, hueco1 - holg) : (hueco0 + hueco1) / 2;
      if (fa < 1) {
        ctx.save(); ctx.globalAlpha *= 1 - fa;
        ctx.fillStyle = C.tinta;
        ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = CARA.blanco;
        ctx.beginPath(); ctx.arc(px + b.dx * pz, py + b.dy * pz, b.r * Math.max(0.8, pz) * P.brillo, 0, Math.PI * 2); ctx.fill();
        if (P.brillo2 > 0.02) { ctx.globalAlpha *= Math.min(1, P.brillo2); ctx.beginPath(); ctx.arc(px - b.dx * pz * 0.9, py - b.dy * pz * 1.3, b.r * 0.62 * Math.max(0.8, pz), 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
      }
      if (fa > 0) {
        ctx.save(); ctx.globalAlpha *= fa; ctx.lineJoin = "round";
        if (forma === "corazon") {
          const r = pr * 1.22 * salta * (A.sinMovimiento ? 1 : 1 + 0.07 * Math.sin(ahora / 150));
          corazon(px, py + r * 0.1, r); ctx.fillStyle = CARMIN; ctx.fill(); ctx.strokeStyle = C.tinta; ctx.lineWidth = 1.4 * grueso(); ctx.stroke();
          ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.beginPath(); ctx.ellipse(px - r * 0.45, py - r * 0.3, r * 0.24, r * 0.15, -0.6, 0, Math.PI * 2); ctx.fill();
        } else if (forma === "estrella") {
          const r = pr * 1.32 * salta;
          estrellaN(px, py, r, 5, 0.46, -Math.PI / 2 + (A.sinMovimiento ? 0 : 0.12 * Math.sin(ahora / 240)));
          ctx.fillStyle = C.franja; ctx.fill(); ctx.strokeStyle = C.tinta; ctx.lineWidth = 1.5 * grueso(); ctx.stroke();
          ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.beginPath(); ctx.arc(px - r * 0.22, py - r * 0.24, r * 0.15, 0, Math.PI * 2); ctx.fill();
        } else if (forma === "espiral") {
          const giro = (A.sinMovimiento ? 0 : ahora / 170) * s, R = ri * 0.78 * salta;
          ctx.strokeStyle = C.tinta; ctx.lineWidth = 2.5 * grueso(); ctx.lineCap = "round"; ctx.beginPath();
          for (let i = 0; i <= 46; i++) { const u = i / 46, a = giro + u * Math.PI * 5, r = R * u; ctx[i ? "lineTo" : "moveTo"](cx + r * Math.cos(a), cy + r * Math.sin(a)); }
          ctx.stroke();
        }
        ctx.restore();
      }
      if (P.agua > 0.02) { // el borde de abajo, mojado: una media luna celeste y su destello
        ctx.save(); ctx.globalAlpha *= Math.min(1, P.agua) * 0.6;
        ctx.fillStyle = CELESTE; ctx.beginPath(); ctx.arc(cx, cy + ri * 1.15, ri * 1.05, Math.PI * 1.12, Math.PI * 1.88); ctx.arc(cx, cy + ri * 0.2, ri * 0.98, Math.PI * 0.82, Math.PI * 0.18, true); ctx.closePath(); ctx.fill();
        ctx.globalAlpha *= 1.4; ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(cx - ri * 0.35, cy + ri * 0.72, 1.3, 0, Math.PI * 2); ctx.arc(cx + ri * 0.2, cy + ri * 0.8, 0.9, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      if (top > 0.01) { // el de arriba: baja con el borde un poco curvo e inclinado, y su filo de tinta
        const w = ri + 2, tg = Math.tan(ang), y0 = cy - ri + 2 * ri * top, curva = 1 + 3 * (1 - Math.abs(top - 0.5) * 2);
        const yl = y0 - tg * w, yr = y0 + tg * w; // afuera (x local −) y adentro (x local +)
        ctx.beginPath();
        ctx.moveTo(X(-w), cy - ri - 2); ctx.lineTo(X(w), cy - ri - 2); ctx.lineTo(X(w), yr);
        ctx.quadraticCurveTo(X(0), y0 + curva, X(-w), yl); ctx.closePath();
        ctx.fillStyle = PARPADO.color; ctx.fill();
        ctx.beginPath(); ctx.moveTo(X(w), yr); ctx.quadraticCurveTo(X(0), y0 + curva, X(-w), yl);
        ctx.strokeStyle = C.tinta; ctx.lineWidth = linea; ctx.stroke();
      }
      if (P.inf > 0.01) { // el de abajo: sube un poco (ojos entornados)
        const w = ri + 2, yi = cy + ri - 2 * ri * P.inf;
        ctx.beginPath();
        ctx.moveTo(X(-w), cy + ri + 2); ctx.lineTo(X(w), cy + ri + 2); ctx.lineTo(X(w), yi);
        ctx.quadraticCurveTo(X(0), yi - 2.5, X(-w), yi); ctx.closePath();
        ctx.fillStyle = PARPADO.color; ctx.fill();
        ctx.beginPath(); ctx.moveTo(X(w), yi); ctx.quadraticCurveTo(X(0), yi - 2.5, X(-w), yi);
        ctx.strokeStyle = C.tinta; ctx.lineWidth = linea; ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = C.tinta; ctx.lineWidth = linea;
      ctx.beginPath(); ctx.arc(cx, cy, ri, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    if (fundido > 0) { // ojo cerrado: un arco de tinta (∩ feliz, ‿ tranquilo), una equis (noqueado) o un pico apretado (> <)
      const l = P.linea, w = ri * 0.95;
      ctx.save();
      ctx.globalAlpha *= fundido;
      ctx.strokeStyle = C.tinta; ctx.lineWidth = 3.4 * grueso(); ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.beginPath();
      if (emo.cerrado === "equis") { const k = w * 0.72; ctx.moveTo(cx - k, cy - k); ctx.lineTo(cx + k, cy + k); ctx.moveTo(cx + k, cy - k); ctx.lineTo(cx - k, cy + k); }
      else if (emo.cerrado === "apretado") { ctx.moveTo(X(-w * 0.85), cy - w * 0.62); ctx.lineTo(X(w * 0.55), cy); ctx.lineTo(X(-w * 0.85), cy + w * 0.62); }
      else { ctx.moveTo(cx - w, cy + 3 * l); ctx.quadraticCurveTo(cx, cy - 10 * l, cx + w, cy + 3 * l); }
      ctx.stroke();
      ctx.restore();
    }
  }
  function ceja(cx, cy, lado, P, c) { // lado −1: la izquierda (tal cual); 1: la derecha (en espejo); c: cierre del párpado
    const alza = Math.max(0, -mirada.y / MIRADA.radio) * 2.2 * (1 - P.cierre) - c * 1.2; // al mirar arriba suben; al parpadear bajan un pelo
    const a = (P.cejaAng * Math.PI) / 180, cs = Math.cos(a), sn = Math.sin(a), s = -lado, gy = -21; // gira en torno a su centro
    const tiemblo = A.sinMovimiento ? 0 : P.cejaTiembla * 1.3 * Math.sin(performance.now() / 42 + lado * 1.7);
    const T = (x, y) => {
      y -= P.cejaArco * (1 - (x / 18) ** 2);
      const dy = y - gy;
      return [cx + s * (x * cs - dy * sn), cy + gy + x * sn + dy * cs + P.cejaDy - alza + tiemblo];
    };
    ctx.fillStyle = C.tinta;
    ctx.beginPath();
    for (const [i, t] of CARA.ceja.entries()) {
      const [x, y] = T(t[t.length - 2], t[t.length - 1]);
      if (i === 0) ctx.moveTo(x, y);
      else if (t.length === 2) ctx.lineTo(x, y);
      else { const [qx, qy] = T(t[0], t[1]); ctx.quadraticCurveTo(qx, qy, x, y); }
    }
    ctx.closePath(); ctx.fill();
  }
  // marcas de la emoción: rayitas amarillas junto a un ojo (sorpresa, alegría, miedo) o un «?» (confusión); saltan al salir
  // marcas de la emoción: lo que acompaña a los ojos sin ser letra (la «?» de la confusión es la única). Saltan al salir.
  function pintarMarcas(mx, y, ahora) {
    const quieto = A.sinMovimiento, T = ahora / 1000, tinta = (w) => { ctx.strokeStyle = C.tinta; ctx.lineWidth = w * grueso(); };
    for (const o of Object.values(emo.marcas)) {
      if (o.a < 0.02) continue;
      const m = o.m, k = acotar((ahora - o.t0) / 260, 0, 1), pop = 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2); // sale con rebote
      const esc = (0.35 + 0.65 * pop) * (0.6 + 0.4 * o.a), mueve = quieto ? 0 : Math.sin(ahora / 110) * 0.8;
      const lado = m.lado || 1, P = lado < 0 ? emo.izq : emo.der, ri = 13 * P.ojo, ex = mx + lado * CARA.ojo.dx;
      ctx.save();
      ctx.globalAlpha *= Math.min(1, o.a * 1.4);
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      if (m.t === "chispa") {
        ctx.translate(ex + lado * (ri + 6), y + (m.alto === "arriba" ? -ri - 3 : 2));
        ctx.scale(esc, esc);
        const dirs = m.alto === "arriba" ? [[0.3, -1], [0.8, -0.6], [1, -0.1]] : [[0.85, -0.7], [1, 0], [0.85, 0.7]];
        for (const [w, col] of [[5, C.tinta], [2.6, C.franja]]) {
          ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
          for (const [dx, dy] of dirs) { ctx.moveTo(lado * dx * 3, dy * 3); ctx.lineTo(lado * dx * (10 + mueve), dy * (10 + mueve)); }
          ctx.stroke();
        }
      } else if (m.t === "pregunta") {
        ctx.translate(mx + CARA.ojo.dx + 20, y - 31);
        ctx.rotate(quieto ? 0 : Math.sin(ahora / 320) * 0.14);
        ctx.scale(esc, esc);
        ctx.font = "900 26px Rubik, 'Arial Black', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.strokeStyle = C.tinta; ctx.lineWidth = 5; ctx.strokeText("?", 0, 0);
        ctx.fillStyle = C.franja; ctx.fillText("?", 0, 0);
      } else if (m.t === "destello") { // un brillo de cuatro puntas junto al ojo, que late; y uno chico a su lado
        const late = quieto ? 1 : 0.82 + 0.18 * Math.sin(T * 6 + lado);
        ctx.translate(ex + lado * (ri + 9), y - ri - 4); ctx.scale(esc, esc);
        for (const [dx, dy, r] of [[0, 0, 7.5 * late], [lado * 9, 8, 3.6 * (2 - late)]]) {
          estrellaN(dx, dy, r, 4, 0.3, 0); ctx.fillStyle = "#FFFFFF"; ctx.fill(); tinta(1.3); ctx.stroke();
        }
      } else if (m.t === "lagrima") { // una cinta de lágrimas que baja por la cara, con brillos que corren, y gotas que saltan abajo
        const corre = quieto ? 0.3 : (T * 1.4 + (lado > 0 ? 0.5 : 0)) % 1, largo = 44, onda = (v) => (quieto ? 0 : Math.sin(v * 0.22 + T * 7 + lado) * 1.1);
        ctx.translate(ex + lado * 4, y + 4); ctx.scale(esc, esc);
        ctx.beginPath(); ctx.moveTo(-3.4, 0);
        for (let v = 4; v <= largo; v += 4) ctx.lineTo(-3.4 - v * 0.02 + onda(v), v);
        ctx.quadraticCurveTo(onda(largo), largo + 6, 3.4 + largo * 0.02 + onda(largo), largo);
        for (let v = largo - 4; v >= 0; v -= 4) ctx.lineTo(3.4 + v * 0.02 + onda(v), v);
        ctx.closePath(); ctx.fillStyle = CELESTE; ctx.fill(); tinta(1.3); ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 1.5; ctx.beginPath();
        for (const d of [0, 0.5]) { const v = ((corre + d) % 1) * (largo - 8); ctx.moveTo(-1 + onda(v), v + 1); ctx.lineTo(-1 + onda(v + 6), v + 7); }
        ctx.stroke();
        for (const d of [0, 0.5]) { // las gotas que saltan hacia afuera
          const u = (corre + d) % 1, gx = lado * (4 + u * 13), gy = largo + 2 - Math.sin(u * Math.PI) * 9 + u * 9;
          ctx.save(); ctx.globalAlpha *= 1 - u * u; gota(gx, gy, 2.6); ctx.fillStyle = CELESTE; ctx.fill(); tinta(1.1); ctx.stroke(); ctx.restore();
        }
      } else if (m.t === "sudor") { // una gota que resbala por la sien
        const baja = quieto ? 0.3 : (T * 0.7 + (lado > 0 ? 0 : 0.4)) % 1;
        ctx.translate(ex + lado * (ri + 12), y - ri - 6 + baja * 16); ctx.scale(esc, esc);
        ctx.globalAlpha *= 1 - Math.pow(baja, 3);
        gota(0, 0, 4.4); ctx.fillStyle = CELESTE; ctx.fill(); tinta(1.3); ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.beginPath(); ctx.arc(-1.4, 0.5, 1.2, 0, Math.PI * 2); ctx.fill();
      } else if (m.t === "vena") { // la marca de la rabia: cuatro ganchos rojos que laten
        const late = quieto ? 1 : 1 + 0.14 * Math.sin(T * 14);
        ctx.translate(ex + lado * (ri + 9), y - ri - 13); ctx.scale(esc * late, esc * late);
        for (const [w, col] of [[5.2, C.tinta], [2.8, CARMIN]]) {
          ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
          for (const a of [0, 1, 2, 3]) { const c0 = Math.cos((a * Math.PI) / 2), s0 = Math.sin((a * Math.PI) / 2), q = (x, yy) => [x * c0 - yy * s0, x * s0 + yy * c0];
            const [x1, y1] = q(2.2, 7.5), [x2, y2] = q(2.2, 2.2), [x3, y3] = q(7.5, 2.2); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(x2, y2, x3, y3); }
          ctx.stroke();
        }
      } else if (m.t === "orbita") { // tres estrellas dando vueltas sobre la cabeza
        ctx.translate(mx, y - 40); ctx.scale(esc, esc);
        const est = [0, 1, 2].map((i) => { const a = (quieto ? 0.4 : T * 3.1) + (i * Math.PI * 2) / 3; return { x: Math.cos(a) * 44, z: Math.sin(a), y: Math.sin(a) * 8 }; }).sort((p, q) => p.z - q.z);
        for (const e of est) { const r = 6.4 + 2.2 * e.z; estrellaN(e.x, e.y, r, 5, 0.46); ctx.fillStyle = C.franja; ctx.globalAlpha = Math.min(1, o.a * 1.4) * (0.7 + 0.3 * (e.z + 1) / 2); ctx.fill(); tinta(1.3); ctx.stroke(); }
      } else if (m.t === "burbujas") { // el sueño: burbujas que suben y crecen
        ctx.translate(mx + CARA.ojo.dx + 22, y - 22); ctx.scale(esc, esc);
        for (const i of [0, 1, 2]) {
          const u = quieto ? i / 3 + 0.15 : (T * 0.35 + i / 3) % 1, r = 2.6 + u * 6.5;
          ctx.globalAlpha = Math.min(1, o.a * 1.4) * (1 - Math.pow(u, 2.2));
          ctx.beginPath(); ctx.arc(u * 12 + Math.sin(u * 6 + i) * 2.5, -u * 34, r, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(226,243,255,.88)"; ctx.fill(); tinta(1.3); ctx.stroke();
          ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(u * 12 - r * 0.35, -u * 34 - r * 0.35, r * 0.2, 0, Math.PI * 2); ctx.fill();
        }
      } else if (m.t === "corazones") { // corazoncitos que suben
        ctx.translate(mx, y - 30); ctx.scale(esc, esc);
        for (const i of [0, 1, 2]) {
          const u = quieto ? 0.25 + i * 0.25 : (T * 0.5 + i / 3) % 1, lx = (i - 1) * 38 + Math.sin(u * 5 + i * 2) * 5, r = 4.2 + (i % 2) * 1.6;
          ctx.globalAlpha = Math.min(1, o.a * 1.4) * Math.sin(u * Math.PI);
          corazon(lx, -u * 30, r); ctx.fillStyle = CARMIN; ctx.fill(); tinta(1.2); ctx.stroke();
        }
      } else if (m.t === "vapor") { // dos resoplidos que salen por arriba, a los lados
        for (const sx of [-1, 1]) {
          const u = quieto ? 0.4 : (T * 1.1 + (sx > 0 ? 0.5 : 0)) % 1;
          ctx.save(); ctx.translate(mx + sx * (CARA.ojo.dx + 30 + u * 16), y - 24 - u * 20); ctx.scale(sx * esc * (0.75 + u * 0.7), esc * (0.75 + u * 0.7));
          ctx.globalAlpha = Math.min(1, o.a * 1.4) * (1 - Math.pow(u, 4));
          nube([[-5, 0, 5], [2, -3.5, 6.2], [8.5, 0.5, 4.6]]);
          ctx.restore();
        }
      } else if (m.t === "rayos") { // el susto: rayas que saltan hacia arriba
        ctx.translate(mx, y - 30); ctx.scale(esc, esc);
        const largo = 11 + (quieto ? 0 : 3 * Math.sin(T * 22));
        for (const [w, col] of [[5, C.tinta], [2.6, C.franja]]) {
          ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
          for (const a of [-1.15, -0.6, 0, 0.6, 1.15]) { const dx = Math.sin(a), dy = -Math.cos(a); ctx.moveTo(dx * 30, dy * 8 - 2); ctx.lineTo(dx * (30 + largo), dy * (8 + largo) - 2); }
          ctx.stroke();
        }
      } else if (m.t === "soplo") { // el alivio: un suspiro que se aleja
        const u = quieto ? 0.4 : (T * 0.8) % 1;
        ctx.translate(mx + CARA.ojo.dx - 6 + u * 16, y + 24 - u * 7); ctx.scale(esc * (0.75 + u * 0.7), esc * (0.75 + u * 0.7));
        ctx.globalAlpha *= 1 - Math.pow(u, 3);
        nube([[0, 0, 5.4], [7.5, -2.2, 4.4], [13, 0.8, 3.2]]);
      }
      ctx.restore();
    }
  }
  // lo que va bajo el ojo: la ojera (sueño, aburrimiento) y el rubor (amor, vergüenza, esfuerzo)
  function bajoOjo(cx, cy, lado, P) {
    const ri = 13 * P.ojo;
    if (P.ojera > 0.02) {
      ctx.save(); ctx.globalAlpha *= Math.min(1, P.ojera) * 0.5; ctx.strokeStyle = C.tinta; ctx.lineWidth = 1.5 * grueso(); ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(cx, cy + 2, ri + 3.5, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy + 3, ri + 6.5, Math.PI * 0.32, Math.PI * 0.68); ctx.stroke();
      ctx.restore();
    }
    if (P.rubor > 0.02) {
      const bx = cx + lado * 7, by = cy + ri + 7;
      ctx.save(); ctx.globalAlpha *= Math.min(1, P.rubor);
      ctx.fillStyle = "rgba(229,53,75,.42)"; ctx.beginPath(); ctx.ellipse(bx, by, 10, 4.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(160,20,45,.55)"; ctx.lineWidth = 1.2; ctx.lineCap = "round"; ctx.beginPath();
      for (const dx of [-4.5, 0, 4.5]) { ctx.moveTo(bx + dx + 1.4, by - 2.4); ctx.lineTo(bx + dx - 1.4, by + 2.4); }
      ctx.stroke(); ctx.restore();
    }
  }
  function pintarCara(f) {
    if (!f) return;
    const mx = (f.x0 + f.x1) / 2, y = f.y0 + CARA.ojo.y, ahora = performance.now();
    moverEmocion(ahora);
    moverMirada(ahora, enEscenario(mx, y));
    const c = cierre(ahora) * (1 - Math.max(emo.izq.cierre, emo.der.cierre)); // con los ojos cerrados no parpadea
    ctx.save();
    const tb = A.sinMovimiento ? 0 : Math.max(emo.izq.tiembla, emo.der.tiembla); // la cara entera tiembla (pánico, furia, esfuerzo)
    if (tb > 0.02) ctx.translate(Math.sin(ahora / 31) * 1.3 * tb, Math.cos(ahora / 27) * 1.0 * tb);
    for (const lado of [-1, 1]) bajoOjo(mx + lado * CARA.ojo.dx, y, lado, lado < 0 ? emo.izq : emo.der);
    for (const lado of [-1, 1]) ojo(mx + lado * CARA.ojo.dx, y, lado, lado < 0 ? emo.izq : emo.der, c);
    for (const lado of [-1, 1]) ceja(mx + lado * CARA.ojo.dx, y, lado, lado < 0 ? emo.izq : emo.der, c); // encima: el enojo las baja sobre el ojo
    pintarMarcas(mx, y, ahora);
    ctx.restore();
  }

  // ---------- los piecitos ----------
  // Dos patitas cortas con zapatos amarillos cuelgan del bloque inicial (referencia del usuario: no tocan el suelo). Cada
  // una es un péndulo: el vaivén del cable, lo que se mueve tu carga (cambiar de carril, subir, caer) y la emoción del
  // momento la mecen. Sin movimiento (accesibilidad): cuelgan quietas.
  const PIES = { sep: 34, largo: 26, oculto: 7, grosor: 10, g: 2600, freno: 4, vaiven: { a: 330, periodo: 2.6 }, zapato: 1.15,
    color: "#FFC21C", luz: "#FFE58A", suela: "#D98A00", pierna: "#3A3D57" };
  const nuevasPiernas = () => [-1, 1].map((lado, i) => ({ lado, th: 0, w: 0, fase: i * 0.6 }));
  const nuevaCadera = () => ({ x: null, y: 0, vx: 0, vy: 0, t: 0 });
  let piernas = nuevasPiernas(), cadera = nuevaCadera(); // las de tu carga; pintarPersonaje() pone un momento las del retrato
  function impulso(e, t, p) { // lo que cada emoción le hace a una pierna: par (tau), postura (bias, + = abierta), vaivén y freno
    const r = { tau: 0, bias: 0, vaiven: 1, freno: 1, lento: 1 }, der = p.lado > 0, TAU = Math.PI * 2;
    switch (e) {
      case "alegria": r.tau = 16 * Math.sin(TAU * 1.7 * t + (der ? Math.PI : 0)); r.vaiven = 0.6; break; // pataditas alternadas
      case "miedo": r.tau = 150 * Math.sin(TAU * 8.5 * t + p.fase * 3); r.bias = -0.08; r.vaiven = 0.3; break; // tiemblan juntas
      case "enojo": { const n = Math.floor(t / 0.9), f = (t % 0.9) / 0.9; if ((n % 2 === 0) === der && f < 0.07) r.tau = 210; r.vaiven = 0.5; break; } // patadas
      case "determinacion": r.vaiven = 0.25; r.freno = 1.6; r.bias = -0.05; break; // firmes
      case "calma": r.vaiven = 0.8; r.lento = 1.6; r.freno = 0.7; break; // se mecen despacio
      case "sorpresa": r.bias = 0.35; r.vaiven = 0.4; break; // se abren
      case "curiosidad": if (der) r.tau = 10 * Math.sin(TAU * 1.1 * t); break;
      case "tristeza": r.vaiven = 0.35; r.freno = 1.5; r.bias = -0.06; break; // cuelgan flojas
      case "duda": if (!der) r.tau = 18 * Math.sin(TAU * 2.2 * t); r.vaiven = 0.6; break; // una golpetea
      case "confusion": if (der) r.tau = 14 * Math.sin(TAU * 1.3 * t); r.vaiven = 0.7; break;
    }
    switch (e) { // #104: las veinte nuevas, por familias
      case "amor": case "asombro": case "orgullo": r.tau = 13 * Math.sin(TAU * 1.5 * t + (der ? Math.PI : 0)); r.vaiven = 0.6; break;   // pataditas contentas
      case "guino": case "picardia": if (der) r.tau = 14 * Math.sin(TAU * 1.6 * t); r.vaiven = 0.7; break;                          // una se mece, confiada
      case "mareo": r.tau = 26 * Math.sin(TAU * 0.9 * t + p.fase * 2.5); r.vaiven = 1.4; r.freno = 0.5; break;                        // dan vueltas flojas
      case "noqueado": r.vaiven = 0.2; r.freno = 2.2; r.bias = 0.22; break;                                                          // cuelgan abiertas, sin fuerza
      case "sueno": case "alivio": case "ternura": r.vaiven = 0.7; r.lento = 1.8; r.freno = 0.8; break;                               // se mecen despacio
      case "aburrimiento": case "fastidio": case "sospecha": if (!der) r.tau = 17 * Math.sin(TAU * 2.1 * t); r.vaiven = 0.5; break;   // una golpetea
      case "verguenza": case "llanto": r.vaiven = 0.3; r.freno = 1.6; r.bias = -0.12; break;                                          // juntas, encogidas
      case "nervios": r.tau = 70 * Math.sin(TAU * 7 * t + p.fase * 3); r.bias = -0.05; r.vaiven = 0.4; break;                         // tiemblan un poco
      case "panico": r.tau = 190 * Math.sin(TAU * 9.5 * t + p.fase * 3); r.bias = 0.1; r.vaiven = 0.3; break;                         // patalean
      case "furia": { const n = Math.floor(t / 0.55), f = (t % 0.55) / 0.55; if ((n % 2 === 0) === der && f < 0.09) r.tau = 240 * p.lado; r.vaiven = 0.5; break; } // patadas seguidas
      case "esfuerzo": case "concentracion": r.vaiven = 0.2; r.freno = 1.9; r.bias = e === "esfuerzo" ? 0.14 : -0.05; if (e === "esfuerzo") r.tau = 40 * Math.sin(TAU * 11 * t + p.fase); break; // tiesas
    }
    if (e === "enojo") r.tau *= p.lado; // la patada va hacia afuera
    return r;
  }
  function moverPies(ahora, x, y) { // x, y: la cadera en u del lienzo (para saber cómo se mueve tu carga)
    const dt = acotar((ahora - (cadera.t || ahora - 16)) / 1000, 0.001, 0.05); cadera.t = ahora;
    let ax = 0, ay = 0;
    if (cadera.x !== null) {
      const vx = (x - cadera.x) / dt, vy = (y - cadera.y) / dt;
      ax = acotar((vx - cadera.vx) / dt, -9000, 9000); ay = acotar((vy - cadera.vy) / dt, -2000, 2000);
      cadera.vx = vx; cadera.vy = vy;
    }
    cadera.x = x; cadera.y = y;
    if (A.sinMovimiento) { for (const p of piernas) { p.th = 0; p.w = 0; } return; }
    const t = ahora / 1000, L = PIES.largo, n = Math.ceil(dt / 0.004), h = dt / n;
    for (const p of piernas) {
      const im = impulso(emo.nombre, t, p);
      const cable = PIES.vaiven.a * im.vaiven * Math.sin((Math.PI * 2 * t) / (PIES.vaiven.periodo * im.lento) + p.fase); // el cable va y viene
      for (let i = 0; i < n; i++) {
        const g = Math.max(300, PIES.g + ay);
        const acc = -(g / L) * Math.sin(p.th - im.bias * p.lado) - ((ax + cable) / L) * Math.cos(p.th) - PIES.freno * im.freno * p.w + im.tau;
        p.w += acc * h; p.th += p.w * h;
      }
      p.th = acotar(p.th, -1.1, 1.1);
    }
  }
  function zapato() { // la punta hacia +x; el tobillo en (0, 0)
    ctx.beginPath();
    ctx.moveTo(-13, 11); ctx.lineTo(17, 11); ctx.quadraticCurveTo(24, 11, 23, 4);
    ctx.bezierCurveTo(22, -4, 12, -7, 3, -7); ctx.bezierCurveTo(-8, -7, -15, -3, -15, 4);
    ctx.quadraticCurveTo(-15, 11, -13, 11); ctx.closePath();
  }
  function pintarPies(f) {
    if (!f || !f.pies) return;
    const mx = (f.x0 + f.x1) / 2, hy = f.y1 - PIES.oculto, L = PIES.largo;
    const q = enEscenario(mx, hy);
    moverPies(performance.now(), q.x, q.y);
    for (const p of piernas) {
      const hx = mx + p.lado * PIES.sep, fx = hx + Math.sin(p.th) * L, fy = hy + Math.cos(p.th) * L;
      ctx.save();
      ctx.lineCap = "round";
      ctx.strokeStyle = C.tinta; ctx.lineWidth = PIES.grosor + 2 * TINTA * 0.8 * grueso();
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(fx, fy); ctx.stroke();
      ctx.strokeStyle = PIES.pierna; ctx.lineWidth = PIES.grosor;
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(fx, fy); ctx.stroke();
      ctx.translate(fx, fy);
      ctx.rotate(acotar(p.th * 0.8 - p.w * 0.03, -0.6, 0.6)); // el zapato sigue a la pierna, con un poco de retraso
      ctx.scale(p.lado * PIES.zapato, PIES.zapato); // la punta, hacia afuera
      zapato(); ctx.fillStyle = PIES.color; ctx.fill();
      ctx.save(); ctx.clip();
      ctx.fillStyle = PIES.suela; ctx.fillRect(-16, 7.5, 42, 5);
      ctx.fillStyle = PIES.luz; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.ellipse(5, -2.5, 9, 2.6, -0.1, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      zapato(); ctx.strokeStyle = C.tinta; ctx.lineWidth = (TINTA * 0.8 * grueso()) / PIES.zapato; ctx.lineJoin = "round"; ctx.stroke();
      ctx.restore();
    }
  }

  function frenteSolido(s, mat, ancla, variantes) {
    ctx.fillStyle = mat.base;
    ctx.fill(s.frente);
    texturar(s.frente, mat.tex, ancla.x, ancla.y);
    ctx.save();
    ctx.clip(s.frente);
    let n = 0;
    const cara = (x, y, w, h) => { const k = mat.cara + (((variantes && variantes[n]) || 0) % 4 + 1); if (hay(k)) ctx.drawImage(img[k], x, y, w, h); n++; };
    for (const r of s.rects) { // cada bloque entero lleva su cara pintada; los puentes se quedan con la textura, algo más oscura
      if (r.x1 - r.x0 > 100) cara(r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0);
      else { ctx.fillStyle = "rgba(20,22,46,.14)"; ctx.fillRect(r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0); }
    }
    for (const f of s.polys) cara(f.x, f.y, f.w, f.h); // la cara de una forma: su celda, recortada a su silueta
    if (mat.franja) franjas(s, ancla);
    for (const r of s.rects) if (r.x1 - r.x0 > 100) for (const [fx, fy] of AGUJEROS.caja) {
      const p = [r.x0 + (r.x1 - r.x0) * fx, r.y0 + (r.y1 - r.y0) * fy];
      if (enCara(p)) continue; // el bloque con cara no lleva agujeros
      agujero(...(r.costura ? apartar(p, r.costura) : p), mat);
    }
    for (const f of s.polys) for (const [fx, fy] of agujerosDe(f.t)) agujero(f.x + f.w * fx, f.y + f.h * fy, mat);
    ctx.restore();
  }
  // franjas de seguridad: una banda por fila de bloques (de 112 a 144 u bajo el borde de arriba de cada bloque), con
  // rayas a 45° de 15 u, amarillas y de tinta. Van clavadas a la pieza: al unir dos bloques, las rayas siguen de largo.
  function franjas(s, ancla) {
    const dibujar = (x0, x1, y0, y1) => {
      for (let n = Math.floor((y0 - ancla.y) / UNI); ; n++) {
        const b0 = ancla.y + n * UNI + 112, b1 = b0 + 32;
        if (b0 >= y1) break;
        if (b1 <= y0) continue;
        ctx.save();
        ctx.beginPath(); ctx.rect(x0, Math.max(b0, y0), x1 - x0, Math.min(b1, y1) - Math.max(b0, y0)); ctx.clip();
        ctx.fillStyle = C.franja; ctx.fillRect(x0, b0, x1 - x0, 32);
        ctx.fillStyle = C.tinta;
        ctx.beginPath();
        for (let x = ancla.x + Math.floor((x0 - ancla.x - 40) / 30) * 30; x < x1 + 8; x += 30) {
          ctx.moveTo(x, b1); ctx.lineTo(x + 15, b1); ctx.lineTo(x + 47, b0); ctx.lineTo(x + 32, b0); ctx.closePath();
        }
        ctx.fill();
        ctx.fillRect(x0, b0 - 1, x1 - x0, 2.5); ctx.fillRect(x0, b1 - 1.5, x1 - x0, 2.5);
        ctx.restore();
      }
    };
    for (const r of s.rects) dibujar(r.x0, r.x1, r.y0, r.y1);
    for (const f of s.polys) dibujar(f.x, f.x + f.w, f.y, f.y + f.h);
  }
  // agujero de amarre del encofrado: hueco oscuro con el labio de abajo iluminado
  function agujero(x, y, mat) {
    ctx.fillStyle = mat.labio; ctx.beginPath(); ctx.ellipse(x + 0.8, y + 1.6, 6, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = mat.agujero; ctx.beginPath(); ctx.ellipse(x, y, 5.5, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  }
  // contorno de tinta: las aristas de las caras y el borde exterior del frente (sin las uniones entre bloques)
  function entintar(s, grosor = TINTA * grueso()) {
    ctx.strokeStyle = C.tinta;
    ctx.lineWidth = grosor;
    // las aristas de las caras, menos lo que tapa el frente de la misma pieza (la cara de arriba de un bloque que queda
    // detrás de otro más alto no asoma por encima de su frente); el borde del frente va entero después
    ctx.save();
    if (!s.fuera) { s.fuera = new Path2D(); s.fuera.rect(-1e4, -1e4, 2e4, 2e4); s.fuera.addPath(s.frente); } // se guarda con la pieza
    ctx.clip(s.fuera, "evenodd");
    ctx.stroke(s.lado); ctx.stroke(s.arriba);
    for (const q of s.sesgadas) ctx.stroke(q.path);
    for (const c of s.curvas) ctx.stroke(c.tinta); // la cara curva: solo por fuera
    ctx.restore();
    ctx.beginPath();
    for (const e of s.bd.top) { ctx.moveTo(e.a, e.k); ctx.lineTo(e.b, e.k); }
    for (const e of s.bd.bottom) { ctx.moveTo(e.a, e.k); ctx.lineTo(e.b, e.k); }
    for (const e of s.bd.left) { ctx.moveTo(e.k, e.a); ctx.lineTo(e.k, e.b); }
    for (const e of s.bd.right) { ctx.moveTo(e.k, e.a); ctx.lineTo(e.k, e.b); }
    for (const [p, q] of s.filos) { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); } // diagonales y curvas del frente
    ctx.stroke();
  }

  // ---------- piezas ----------
  let variantesCarga = [0];      // qué cara lleva cada bloque de tu carga, en el orden en que se engancharon
  const numeros = new WeakMap(); // cada bloque colgado tiene su número: decide su cara y el corrimiento de su textura
  let cuenta = 0;
  function numero(m) { if (!numeros.has(m)) numeros.set(m, ++cuenta); return numeros.get(m); }

  let cargaGuardada = null; // tu carga armada: se rehace solo cuando cambia (se une un bloque, cambias de carril, el golpe)
  function armarCarga() {
    const bs = J.bloques();
    const ox = J.jug.x - CARRIL_X(J.jug.carril) + (A.sinMovimiento ? 0 : J.jug.golpe * 18); // sin movimiento: sin el golpe de lado
    let clave = `${ox}|${J.jug.carril}|${variantesCarga.join(",")}`;
    for (const b of bs) clave += `|${b.col}:${b.top}:${b.bot}:${b.tipo || ""}`;
    if (cargaGuardada && cargaGuardada.clave === clave) { cargaGuardada.bs = bs; return cargaGuardada; }
    const celdas = []; // cada celda de tu carga: un bloque, o las dos mitades de una pareja ya casadas (un cubo)
    bs.forEach((b, i) => {
      const c = celdas.find((o) => o.col === b.col && Math.abs(o.top - b.top) < 1 && o.tipos.length === 1 && FO.pareja(o.tipos[0], b.tipo));
      if (c) c.tipos.push(b.tipo); else celdas.push({ col: b.col, top: b.top, bot: b.bot, tipos: [b.tipo], i });
    });
    const rects = [], polys = [], juntas = [], vR = [], vP = [];
    for (const c of celdas) {
      const x0 = CARRIL_X(c.col) + ox + MARGEN, v = variantesCarga[c.i] || 0;
      c.cubo = c.tipos.length === 2 || esCaja(c.tipos[0]);
      if (!c.cubo) { polys.push({ x: x0, y: c.top, w: ANCHO, h: c.bot - c.top, t: c.tipos[0] }); vP.push(v); continue; }
      const r = caja(x0, c.top, x0 + ANCHO, c.bot);
      if (c.tipos.length === 2) { r.costura = enCelda(costura(...c.tipos), x0, c.top, ANCHO, c.bot - c.top); juntas.push(r.costura); }
      rects.push(r); vR.push(v);
    }
    // puentes entre celdas vecinas: tu carga es una sola pieza, pero solo se pega por caras laterales enteras
    const der = (c) => c.cubo || forma(c.tipos[0]).caras.der, izq = (c) => c.cubo || forma(c.tipos[0]).caras.izq;
    for (const a of celdas) for (const b of celdas) {
      if (b.col !== a.col + 1 || !der(a) || !izq(b)) continue;
      const s0 = Math.max(a.top, b.top), s1 = Math.min(a.bot, b.bot);
      if (s1 > s0) rects.push(caja(CARRIL_X(b.col) + ox - MARGEN, s0, CARRIL_X(b.col) + ox + MARGEN, s1));
    }
    return (cargaGuardada = { clave, bs, celdas, ox, variantes: [...vR, ...vP], ancla: { x: CARRIL_X(J.jug.carril) + ox, y: J.jugY() }, ...solido(rects, polys, juntas) });
  }

  // ---------- halo: tu carga ya tiene la figura completa y está justo sobre su hueco ----------
  // Misma prueba que aterrizar() en juego.js: si cayeras ahora, encajaría.
  const formaDe = (cs) => cs.map((c) => `${c.col}:${c.dy}:${c.h}:${c.tipo || "caja"}`).sort().join(" ");
  function casaAhora() {
    if (J.partida.estado !== "juego") return false;
    const pieza = J.pieza, fig = J.figura();
    if (pieza.length !== fig.length) return false;
    const minDy = Math.min(...pieza.map((b) => b.dy));
    return formaDe(pieza.map((b) => ({ col: J.jug.carril + b.dc, dy: b.dy - minDy, h: b.h, tipo: b.tipo }))) === formaDe(fig);
  }
  function silueta(carga) { // un solo trazado con todas las caras: donde se cruzan, el brillo no se duplica (se guarda con la pieza)
    if (carga.sil) return carga.sil;
    const p = new Path2D();
    for (const q of [carga.frente, carga.arriba, carga.lado, ...carga.sesgadas.map((x) => x.path), ...carga.curvas.map((c) => c.region)]) p.addPath(q);
    return (carga.sil = p);
  }
  // encajó: la carga se enciende en amarillo (encima de la fachada, para que se vea dentro del hueco) con dos pulsos por
  // segundo durante 1 s y queda brillando. WCAG 2.3.1: nunca más de 3 destellos por segundo (antes titilaba a 3,6).
  // Sin movimiento: un brillo fijo que entra suave, sin pulsos ni blanco.
  function exito(carga, ahora) {
    if (J.partida.estado !== "ganado") return;
    const t = (ahora - J.partida.desde) / 1000;
    let brillo, blanco = 0;
    if (A.sinMovimiento) brillo = 0.8 * Math.min(1, t / 0.3);
    else if (t < 1) { const pulso = 0.5 + 0.5 * Math.cos(t * Math.PI * 2 * 2); brillo = 0.3 + 0.7 * pulso; blanco = 0.32 * pulso; } // 2 por segundo
    else brillo = 0.55 + 0.2 * Math.cos((t - 1) * 5); // luego respira despacio (0,8 por segundo)
    const p = silueta(carga);
    ctx.save();
    ctx.lineJoin = "round";
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = C.marca;
    for (const [ancho, alfa] of [[34, 0.25], [20, 0.5], [8, 1]]) { ctx.globalAlpha = alfa * brillo; ctx.lineWidth = ancho; ctx.stroke(p); }
    if (blanco > 0.01) { ctx.globalAlpha = blanco; ctx.fillStyle = "#ffffff"; ctx.fill(carga.frente); }
    ctx.restore();
  }
  let haloDesde = 0; // cuándo se prendió (0: apagado)
  function halo(carga, ahora) {
    if (!casaAhora()) { haloDesde = 0; return; }
    if (!haloDesde) haloDesde = ahora;
    const t = (ahora - haloDesde) / 1000;
    const entra = Math.min(1, t / 0.22), quieto = A.sinMovimiento;           // sin movimiento: entra suave y se queda quieto
    const rebote = quieto ? 1 : 1 + 0.45 * Math.sin(entra * Math.PI);       // al prenderse crece de más y vuelve
    const late = quieto ? 1 : 1 + 0.12 * Math.sin(t * 2 * Math.PI * 1.4);   // luego late despacio
    const contorno = silueta(carga);
    ctx.save();
    ctx.lineJoin = "round";
    for (const [ancho, alfa] of [[30, 0.2], [20, 0.4], [11, 1]]) { // resplandor suave y, por dentro, la banda amarilla
      if (ancho === 11 && A.daltonico) { // daltónico: un filo de tinta por fuera de la banda (la pista va punteada; esto, entero)
        ctx.globalAlpha = entra; ctx.strokeStyle = C.tinta; ctx.lineWidth = 2 * ancho * rebote * late + 9; ctx.stroke(contorno);
      }
      ctx.strokeStyle = C.marca;
      ctx.globalAlpha = alfa * entra;
      ctx.lineWidth = 2 * ancho * rebote * late;
      ctx.stroke(contorno);
    }
    ctx.restore();
  }
  // un bloque colgado, en su celda: la esquina de arriba a la izquierda de su frente en (0, 0). Se arma una vez por forma y
  // alto (con sus trazados de tinta y su silueta) y se pinta corrido a su sitio: no se rehace en cada cuadro.
  const MOLDES = {};
  function masaLocal(m) {
    const k = `${forma(m.tipo).id}:${m.h}`;
    return MOLDES[k] || (MOLDES[k] = esCaja(m.tipo) ? solido([caja(0, 0, ANCHO, m.h)], []) : solido([], [{ x: 0, y: 0, w: ANCHO, h: m.h, t: m.tipo }]));
  }
  const esquinaMasa = (m) => [CARRIL_X(m.col) + MARGEN, Math.round(m.y)];
  // un bloque colgado: concreto crudo. Mientras se engancha, se va pintando de naranja encima.
  function pintarMasa(m) {
    const s = masaLocal(m), n = numero(m), [x0, y] = esquinaMasa(m);
    ctx.save();
    ctx.translate(x0, y);
    pintarSolido(s, MAT.suelto, { x: -((n * 97) % 512), y: -((n * 61) % 512) }, [n]);
    const k = Math.min(1, m.contacto / (m.necesita || FUSION));
    if (k > 0.001) {
      ctx.save();
      ctx.globalAlpha = 0.3 + 0.7 * k;
      pintarSolido(s, MAT.carga, { x: -MARGEN, y: 0 }, [n]);
      ctx.restore();
    }
    ctx.restore();
    red(x0, x0 + ANCHO, y, amarre(m.tipo), false, 0, s, x0, y, desvios.get(m) || 0);
  }

  // ---------- soldadura: lo que pasa ENTRE tu carga y un bloque colgado mientras se unen ----------
  // La junta se suelda de un extremo al otro al ritmo de la fusión (tras 1,5 s de espera: 0,5 s de frente, 0,35 s de lado), hecha de
  // partículas (#48): motas de luz que salen de las dos caras y vuelan a la junta, brasas que flotan de lo ya soldado y
  // unas pocas chispas en la punta. Al quedar unidos: estallido de motas a lo largo de la junta y un golpe seco.
  const costuras = new WeakMap(); // la última junta de cada bloque colgado: ahí va el fogonazo cuando se une
  const chispas = [];             // { x, yM, vx, vy, t0, vida }
  const uniones = [];             // { c, t0 }
  let golpeUnion = -1e9, antesSold = 0;
  // la junta entre el bloque colgado m y tu carga: una línea quebrada (pts, en u) que va de a = 0 a b = su largo. Recta si se
  // tocan por una cara (de frente o de lado); si son las dos mitades de una pareja, su frontera común (diagonal, arco o V).
  const juntaDe = (pts) => { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return { pts, a: 0, b: L }; };
  function anidaCon(k, m, bs) { // como J.anida: ¿m es la otra mitad de la celda de k? 1: baja sobre ella · −1: sube bajo ella
    if (J.FORMAS && J.anida) return J.anida(k, m); // el motor ya sabe de todas las parejas
    if (k.col !== m.col || !FO.pareja(k.tipo, m.tipo)) return 0;
    if (bs.some((o) => o.b !== k.b && o.col === k.col && Math.abs(o.top - k.top) < 1)) return 0; // su celda ya está llena
    return FO.entra(m.tipo);
  }
  function junta(m, ox) { // #60: solo por una cara recta entera (FORMAS.caraVertical, caraLado), como en juego.js
    const x0 = CARRIL_X(m.col) + MARGEN;
    const bs = J.bloques();
    for (const k of bs) if (anidaCon(k, m, bs) && Math.abs(m.y - k.top) < 2) // las dos mitades ya casan: la junta es su frontera
      return juntaDe(enCelda(costura(k.tipo, m.tipo), x0 + ox, k.top, ANCHO, k.bot - k.top));
    for (const k of bs) {
      const an = anidaCon(k, m, bs), rel = m.y - k.top;
      if ((an === 1 && rel <= 1.5) || (an === -1 && rel >= -1.5)) continue; // la otra mitad entra por su lado: aún no se tocan
      if (k.col === m.col && Math.abs(k.top - (m.y + m.h)) < 2 && FO.caraVertical(m.tipo, k.tipo)) // te acercas por debajo
        return juntaDe([[x0, k.top], [x0 + ANCHO, k.top]]);
      if (k.col === m.col && Math.abs(m.y - k.bot) < 2 && FO.caraVertical(k.tipo, m.tipo)) // caes encima
        return juntaDe([[x0, k.bot], [x0 + ANCHO, k.bot]]);
      if (Math.abs(k.col - m.col) === 1 && FO.caraLado(k.col < m.col ? k.tipo : m.tipo, k.col < m.col ? m.tipo : k.tipo)) {
        const s0 = Math.max(k.top, m.y), s1 = Math.min(k.bot, m.y + m.h); // de lado: la ranura entre las dos columnas
        const x = CARRIL_X(Math.max(k.col, m.col)) + ox;
        if (s1 - s0 > 1) return juntaDe([[x, s0], [x, s1]]);
      }
    }
    return null;
  }
  // el punto de la junta a s u de su principio y su rumbo (vector unitario); c.dy: lo que se movió el mundo desde que se midió
  function enJunta(c, s) {
    const pts = c.pts, dy = c.dy || 0;
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1], q = pts[i], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      if (s <= L || i === pts.length - 1) { const t = Math.max(0, Math.min(1, s / L)); return { x: p[0] + (q[0] - p[0]) * t, y: p[1] + (q[1] - p[1]) * t + dy, ux: (q[0] - p[0]) / L, uy: (q[1] - p[1]) / L }; }
      s -= L;
    }
    return { x: pts[0][0], y: pts[0][1] + dy, ux: 1, uy: 0 };
  }
  const punto = (c, s) => { const e = enJunta(c, s); return [e.x, e.y]; };
  function linea(c, s0, s1) { // el trozo de la junta entre s0 y s1, con sus quiebres
    ctx.beginPath(); ctx.moveTo(...punto(c, s0));
    let acc = 0;
    for (let i = 1; i < c.pts.length; i++) {
      acc += Math.hypot(c.pts[i][0] - c.pts[i - 1][0], c.pts[i][1] - c.pts[i - 1][1]);
      if (acc > s0 && acc < s1) ctx.lineTo(c.pts[i][0], c.pts[i][1] + (c.dy || 0));
    }
    ctx.lineTo(...punto(c, s1)); ctx.stroke();
  }
  // de dónde sale una mota que vuela a la junta: «lejos» u a un lado de su rumbo y «corre» u a lo largo
  function deLado(c, s, lado, lejos, corre) { const e = enJunta(c, s); return [e.x + e.ux * corre - e.uy * lado * lejos, e.y + e.uy * corre + e.ux * lado * lejos, e.x, e.y]; }
  function chispa(x, y, fuerza = 1, g = 1) { // g: grosor (las del primer toque y la espera van más gruesas)
    if (chispas.length > 260) return;
    const ang = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.25, v = (220 + Math.random() * 420) * fuerza;
    chispas.push({ x, yM: y - J.mundo.avance, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, t0: performance.now(), vida: 0.22 + Math.random() * 0.34, g });
  }
  function soldaduras(carga, ahora) {
    const dt = Math.min(0.05, Math.max(0, (ahora - antesSold) / 1000));
    antesSold = ahora;
    if (J.partida.estado !== "juego") return;
    for (const m of J.masas) {
      if (m.fusionada) continue;
      const c = junta(m, carga.ox);
      if (c) costuras.set(m, { ...c, av: J.mundo.avance });
      const k = Math.min(1, m.contacto / (m.necesita || FUSION));
      const toca = !!(c && m.toca), nuevo = toca && !tocaba.get(m);
      tocaba.set(m, toca);
      if (c && k > 0.001) soldar(c, k, ahora, dt);
      else if (toca) chisporrotear(c, Math.min(1, (m.espera || 0) / J.ESPERA), ahora, dt, nuevo);
    }
  }
  // #68: desde que se tocan, durante la espera (1,5 s antes del fundido), la junta ya chisporrotea: un chispazo al primer
  // toque, luego chispas sueltas, motas que vuelan a la junta y un brillo que salta a lo largo de ella, cada vez más vivos.
  // Si se apartan, se apaga. El hilo de luz que avanza es solo del fundido.
  const tocaba = new WeakMap();
  function destello(x, y, r, alfa) { // una estrellita de cuatro puntas, amarilla con borde de tinta
    ctx.save(); ctx.globalAlpha = alfa; ctx.lineJoin = "round";
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.3, rr = i % 2 ? r * 0.3 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath();
    ctx.lineWidth = 4; ctx.strokeStyle = C.tinta; ctx.stroke();
    ctx.fillStyle = "#FFF6B0"; ctx.fill();
    ctx.restore();
  }
  function chisporrotear(c, e, ahora, dt, nuevo) {
    const largo = c.b - c.a, en = (s) => punto(c, c.a + largo * s);
    if (A.sinMovimiento) { // sin movimiento: una luz quieta y chica en el medio de la junta y unas pocas chispas, sin el arco que salta
      const [mx, my] = en(0.5);
      ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.55 + 0.3 * e;
      ctx.drawImage(LUZ, mx - 12, my - 12, 24, 24); ctx.restore();
      if (nuevo) for (let i = 0; i < 4; i++) chispa(...en(Math.random()), 0.6, 1.4);
      for (let n = dt * (6 + 10 * e); n > 0; n--) if (n >= 1 || Math.random() < n) chispa(...en(Math.random()), 0.45, 1.3);
      return;
    }
    const [hx, hy] = en(0.5 + 0.42 * Math.sin(ahora / 140) * Math.cos(ahora / 330));
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    const r = (13 + 19 * e) * (0.75 + 0.5 * Math.random());
    ctx.globalAlpha = 0.45 + 0.4 * e; ctx.drawImage(LUZ, hx - r, hy - r, 2 * r, 2 * r);
    ctx.restore();
    destello(hx, hy, (nuevo ? 30 : 15 + 15 * e) * (0.75 + 0.5 * Math.random()), 0.8 + 0.2 * e); // el arco que salta, con tinta
    if (nuevo) for (let i = 0; i < 12; i++) chispa(...en(Math.random()), 0.8, 1.6); // el primer toque: un chispazo
    for (let n = dt * (24 + 50 * e); n > 0; n--) if (n >= 1 || Math.random() < n) chispa(...en(Math.random()), 0.5 + 0.4 * e, 1.5);
    for (let n = dt * (10 + 40 * e); n > 0; n--) {
      if (n < 1 && Math.random() > n) break;
      const [x0, y0, tx, ty] = deLado(c, c.a + largo * Math.random(), Math.random() < 0.5 ? -1 : 1, azar(20, 60), azar(-18, 18));
      mota({ tipo: "atrae", x0, y0, x: tx, y: ty, vida: azar(0.22, 0.4), tam: azar(6, 11) });
    }
  }
  // ---------- partículas (#48) ----------
  // Cada mota es un punto de luz suave ya dibujado (un sprite), que se estampa con mezcla aditiva: barato aun con cientos.
  function sprite(c0, c1) {
    const s = document.createElement("canvas"); s.width = s.height = 64;
    const x = s.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.22, c0); g.addColorStop(0.55, c1); g.addColorStop(1, "rgba(255,120,0,0)");
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return s;
  }
  const LUZ = sprite("rgba(255,242,180,.95)", "rgba(255,200,70,.32)");   // blanca amarilla
  const BRASA = sprite("rgba(255,170,70,.9)", "rgba(255,90,20,.28)");    // naranja
  const motas = []; // { tipo: atrae | brasa | estallido, ... } en coordenadas del mundo (yM)
  const azar = (a, b) => a + Math.random() * (b - a);
  function mota(o) { if (motas.length < 420) motas.push({ t0: performance.now(), ...o, yM: o.y - J.mundo.avance, y0M: (o.y0 ?? o.y) - J.mundo.avance }); }

  // mientras se unen: motas que salen de las dos caras y vuelan hacia la junta (se están juntando); lo ya soldado queda
  // como un hilo de luz fino que suelta brasas que flotan; en la punta, un brillo suave y unas pocas chispas
  function soldar(c, k, ahora, dt) {
    const cab = c.a + (c.b - c.a) * k, [hx, hy] = punto(c, cab);
    const quieto = A.sinMovimiento; // sin movimiento: el hilo que avanza (dice cuánto falta), una luz chica y quieta y pocas chispas
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    if (cab - c.a > 1) { ctx.globalAlpha = 0.7; ctx.strokeStyle = "rgb(255,196,90)"; ctx.lineWidth = 2.5; linea(c, c.a, cab); }
    const r = quieto ? 14 + 6 * k : (26 + 16 * k) * (0.9 + 0.1 * Math.sin(ahora / 31));
    ctx.globalAlpha = quieto ? 0.7 : 0.85; ctx.drawImage(LUZ, hx - r, hy - r, 2 * r, 2 * r);
    ctx.restore();
    if (quieto) { for (let n = dt * (4 + 6 * k); n > 0; n--) if (n >= 1 || Math.random() < n) chispa(hx, hy, 0.5); return; }
    const largo = c.b - c.a;
    for (let n = dt * (90 + 160 * k); n > 0; n--) { // atraídas hacia la junta, más cerca de la punta
      if (n < 1 && Math.random() > n) break;
      const sobre = Math.random() < 0.6 ? Math.max(c.a, Math.min(c.b, cab + azar(-1, 1) * 40)) : c.a + Math.random() * largo;
      const [x0, y0, tx, ty] = deLado(c, sobre, Math.random() < 0.5 ? -1 : 1, azar(28, 90), azar(-24, 24));
      mota({ tipo: "atrae", x0, y0, x: tx, y: ty, vida: azar(0.28, 0.5), tam: azar(9, 16) });
    }
    for (let n = dt * 26 * k; n > 0; n--) { // brasas que suben de lo ya soldado
      if (n < 1 && Math.random() > n) break;
      const [bx, by] = punto(c, c.a + Math.random() * (cab - c.a));
      mota({ tipo: "brasa", x: bx, y: by, vx: azar(-28, 28), vy: azar(-95, -40), vida: azar(0.6, 1.1), tam: azar(6, 11), fase: azar(0, 6) });
    }
    for (let n = dt * (10 + 22 * k); n > 0; n--) if (n >= 1 || Math.random() < n) chispa(hx, hy, 0.75);
  }
  function unir(c) { // quedaron unidos: la junta entera se abre en un estallido de motas, con brasas y chispas
    const ahora = performance.now();
    uniones.push({ c, t0: ahora });
    golpeUnion = ahora;
    const d = J.mundo.avance - c.av;
    if (A.sinMovimiento) { // sin movimiento: unas pocas motas chicas que se apagan cerca y unas chispas, sin estallido
      for (let i = 0; i < 10; i++) {
        const [x, y] = punto(c, c.a + (c.b - c.a) * Math.random()), ang = Math.random() * Math.PI * 2, v = azar(30, 90);
        mota({ tipo: "estallido", x, y: y + d, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, vida: azar(0.3, 0.5), tam: azar(5, 9) });
      }
      for (let i = 0; i < 4; i++) { const [x, y] = punto(c, c.a + (c.b - c.a) * Math.random()); chispa(x, y + d, 0.6); }
      return;
    }
    for (let i = 0; i < 64; i++) {
      const [x, y] = punto(c, c.a + (c.b - c.a) * Math.random()), ang = Math.random() * Math.PI * 2, v = azar(140, 460);
      mota({ tipo: "estallido", x, y: y + d, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, vida: azar(0.38, 0.7), tam: azar(8, 18) });
    }
    for (let i = 0; i < 18; i++) {
      const [x, y] = punto(c, c.a + (c.b - c.a) * Math.random());
      mota({ tipo: "brasa", x, y: y + d, vx: azar(-40, 40), vy: azar(-140, -60), vida: azar(0.7, 1.2), tam: azar(7, 12), fase: azar(0, 6) });
    }
    for (let i = 0; i < 14; i++) { const [x, y] = punto(c, c.a + (c.b - c.a) * Math.random()); chispa(x, y + d, 1.1); }
  }
  function pintarUniones(ahora) { // el destello de la unión: puntos de luz a lo largo de la junta que se abren y se apagan
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = uniones.length - 1; i >= 0; i--) {
      const u = uniones[i], t = (ahora - u.t0) / 1000;
      if (t > 0.3) { uniones.splice(i, 1); continue; }
      const q = t / 0.3, d = J.mundo.avance - u.c.av;
      const c = { ...u.c, dy: d };
      const r = (A.sinMovimiento ? 0.4 : 1) * (16 + 46 * Math.sin(Math.min(1, q * 1.6) * Math.PI / 2)), paso = 26; // sin destellos grandes
      ctx.globalAlpha = (1 - q) * (A.sinMovimiento ? 0.5 : 0.8);
      for (let sv = c.a; sv <= c.b + 0.1; sv += Math.max(1, Math.min(paso, c.b - c.a))) {
        const [x, y] = punto(c, sv); ctx.drawImage(LUZ, x - r, y - r, 2 * r, 2 * r);
      }
    }
    ctx.restore();
  }
  function pintarChispas(ahora) {
    if (!chispas.length && !motas.length) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    const av = J.mundo.avance;
    for (let i = motas.length - 1; i >= 0; i--) {
      const p = motas[i], t = (ahora - p.t0) / 1000, q = t / p.vida;
      if (q >= 1) { motas.splice(i, 1); continue; }
      let x, y, tam, a, im = LUZ;
      if (p.tipo === "atrae") { // acelera hacia la junta, se achica y se enciende al llegar
        const e = q * q;
        x = p.x0 + (p.x - p.x0) * e; y = p.y0M + (p.yM - p.y0M) * e + av;
        tam = p.tam * (1 - 0.55 * q); a = Math.min(1, q * 4) * (0.55 + 0.45 * q);
      } else if (p.tipo === "brasa") { // flota hacia arriba, titila y se enfría
        x = p.x + p.vx * t + Math.sin(t * 9 + p.fase) * 5; y = p.yM + av + p.vy * t;
        tam = p.tam * (1 - 0.6 * q); a = (1 - q) * (0.75 + 0.25 * Math.sin(t * 30 + p.fase)); im = BRASA;
      } else { // estallido: sale disparada y frena
        const f = (1 - Math.exp(-4.5 * t)) / 4.5;
        x = p.x + p.vx * f; y = p.yM + av + p.vy * f + 120 * t * t;
        tam = p.tam * (1 - 0.8 * q); a = 1 - q * q; im = q < 0.4 ? LUZ : BRASA;
      }
      ctx.globalAlpha = a;
      ctx.drawImage(im, x - tam, y - tam, 2 * tam, 2 * tam);
    }
    // #68: las chispas llevan borde de tinta y van sin mezcla aditiva: con luz sola desaparecían sobre las nubes blancas
    ctx.globalCompositeOperation = "source-over";
    for (let i = chispas.length - 1; i >= 0; i--) {
      const p = chispas[i], t = (ahora - p.t0) / 1000;
      if (t > p.vida) { chispas.splice(i, 1); continue; }
      const q = t / p.vida, vy = p.vy + 1500 * t;
      const g = p.g || 1, largo = 0.026 * (0.6 + 0.4 * g);
      const x = p.x + p.vx * t, y = p.yM + av + p.vy * t + 750 * t * t, x1 = x - p.vx * largo, y1 = y - vy * largo;
      ctx.globalAlpha = 1 - q * q;
      ctx.strokeStyle = C.tinta; ctx.lineWidth = (5.4 - 2 * q) * g;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.strokeStyle = q < 0.3 ? "#ffffff" : q < 0.65 ? C.marca : "#FF8A1F"; ctx.lineWidth = (2.6 - q) * g;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x1, y1); ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- el edificio (el molde) ----------
  // abajo: cuánto más hay que pintar por debajo del borde de la pantalla (al mirar hacia abajo el mundo sube)
  function armarEdificio(my, abajo = 0) {
    const fig = [];
    for (const c of J.figura()) { // #56: las dos mitades de una pareja en la misma celda = un hueco de cubo
      const otra = fig.find((o) => o.col === c.col && o.dy === c.dy && !o.cubo && FO.pareja(o.tipo, c.tipo));
      if (otra) { otra.costura = costura(otra.tipo, c.tipo); delete otra.tipo; otra.cubo = true; } else fig.push({ ...c });
    }
    const celda = (c) => caja(CARRIL_X(c.col) + MARGEN, my + c.dy, CARRIL_X(c.col) + COL - MARGEN, my + c.dy + c.h);
    const aire = []; // si el hueco de una columna empieza más abajo, lo de encima está abierto
    for (let col = 0; col < 3; col++) {
      const cs = fig.filter((c) => c.col === col);
      const tope = cs.length ? Math.min(...cs.map((c) => c.dy)) : 0;
      if (tope > 0) aire.push({ col, dy: 0, h: tope, aire: true });
    }
    const pasante = aire.map(celda); // el aire: abierto de lado a lado, se ve el cielo
    const bolsillo = [];             // las celdas de la figura: cavidades con su pared al fondo
    const celdas = [], polys = [];   // polys: los huecos con forma (una forma sola en su celda)
    for (const c of fig) {
      const r = celda(c);
      if (!esCaja(c.tipo)) polys.push({ x: r.x0, y: r.y0, w: r.x1 - r.x0, h: r.y1 - r.y0, t: c.tipo });
      else { r.cubo = !!c.cubo; if (c.costura) r.unidad = c.costura; bolsillo.push(r); celdas.push(r); } // unidad: su costura en la celda unidad
    }
    for (const f of polys) f.q = FO.puntos(f.t, f.x, f.y, f.w, f.h);
    const caras = (c) => (c.aire || esCaja(c.tipo) ? TODAS : forma(c.tipo).caras);
    const abierto = [...aire, ...fig];
    for (const a of abierto) for (const b of abierto) { // puentes entre lo abierto de columnas vecinas, solo entre caras enteras
      if (b.col !== a.col + 1 || !caras(a).der || !caras(b).izq) continue;
      const s0 = Math.max(a.dy, b.dy), s1 = Math.min(a.dy + a.h, b.dy + b.h);
      if (s1 <= s0) continue;
      (a.aire || b.aire ? pasante : bolsillo).push(caja(CARRIL_X(b.col) - MARGEN, my + s0, CARRIL_X(b.col) + MARGEN, my + s1));
    }
    const hueco = [...pasante, ...bolsillo];
    const M = caja(-40, my, W + 40, H + 80 + abajo);
    const bordeArriba = (rs) => { // el borde de arriba del edificio, menos lo que corta la figura
      let iv = [[M.x0, M.x1]];
      for (const r of rs) if (r.y0 <= my + EPS) iv = restar(iv, r.x0, r.x1);
      return iv.filter(([a, b]) => b - a > EPS).map(([a, b]) => ({ k: my, a, b }));
    };
    // capa de atrás: la pared del fondo (solo le falta el aire)
    const bdP = bordes(pasante);
    const atrasFrente = new Path2D();
    atrasFrente.rect(M.x0 + PX, M.y0 + PY, M.x1 - M.x0, M.y1 - M.y0);
    for (const r of pasante) atrasFrente.rect(r.x0 + PX, r.y0 + PY, r.x1 - r.x0, r.y1 - r.y0);
    const atrasArriba = new Path2D(), atrasLado = new Path2D();
    for (const e of [...bordeArriba(pasante), ...bdP.bottom]) caraH(atrasArriba, e, 1, HONDO);
    for (const e of bdP.left) caraV(atrasLado, e, 1, HONDO);
    // capa de delante: la fachada con la figura y el aire cortados
    const bdH = bordes(hueco, polys);
    const frente = new Path2D(), boca = new Path2D();
    frente.rect(M.x0, M.y0, M.x1 - M.x0, M.y1 - M.y0);
    for (const r of hueco) { frente.rect(r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0); boca.rect(r.x0, r.y0, r.x1 - r.x0, r.y1 - r.y0); }
    for (const f of polys) { poligono(frente, f.q); poligono(boca, f.q); }
    // la azotea: menos lo que abren los huecos que llegan arriba (cajas, o formas con su lado de arriba en el borde)
    let ivA = [[M.x0, M.x1]];
    for (const e of bdH.top) if (Math.abs(e.k - my) < EPS) ivA = restar(ivA, e.a, e.b);
    const fuera = ivA.filter(([a, b]) => b - a > EPS).map(([a, b]) => ({ k: my, a, b }));
    const pisos = new Path2D(), azotea = new Path2D(), paredes = new Path2D();
    for (const e of fuera) caraH(azotea, e);
    for (const e of bdH.bottom) caraH(pisos, e);     // suelos de los huecos
    for (const e of bdH.left) caraV(paredes, e);     // paredes izquierdas de los huecos
    const huecoCaras = { sesgadas: [], curvas: [], filos: [] }; // las caras de los huecos con forma que se ven desde fuera
    for (const f of polys) {
      const c = carasLibres(f.q, !!forma(f.t).suave, true);
      huecoCaras.sesgadas.push(...c.sesgadas); huecoCaras.curvas.push(...c.curvas); huecoCaras.filos.push(...c.filos);
      f.marca = marcaForma(f.q);
      // el arco: su clave es tan baja que la marca de atrás no cabe sobre la curva (se cruza con la de arriba y se recorta);
      // su curva se marca aparte, sobre el suelo curvo del hueco (ver pintarEdificioFondo)
      if (forma(f.t).id === "arco") f.curva = enCelda(costura("arco", "domo"), f.x, f.y, f.w, f.h);
    }
    const sombras = []; // la pared izquierda de cada hueco le da sombra a su fondo
    for (const r of bolsillo) {
      let iv = [[r.y0, r.y1]];
      for (const s of hueco) if (s !== r && s.x0 < r.x0 - EPS && s.x1 >= r.x0 - EPS) iv = restar(iv, s.y0, s.y1);
      for (const [a, b] of iv) sombras.push({ k: r.x0, a, b });
    }
    // la tinta del contorno de los huecos (también sirve para resaltarlos bajo el puntero)
    const contorno = new Path2D();
    for (const e of bdH.bottom) { contorno.moveTo(e.a, e.k); contorno.lineTo(e.b, e.k); }
    for (const e of bdH.top) if (e.k > my + EPS) { contorno.moveTo(e.a, e.k); contorno.lineTo(e.b, e.k); } // bajo un alero
    for (const e of [...bdH.left, ...bdH.right]) { contorno.moveTo(e.k, e.a); contorno.lineTo(e.k, e.b); }
    for (const [p, q] of huecoCaras.filos) { contorno.moveTo(p[0], p[1]); contorno.lineTo(q[0], q[1]); }
    return { my, abajo, celdas, polys, atrasFrente, atrasArriba, atrasLado, frente, boca, contorno, pisos, azotea, paredes, huecoCaras, sombras, fuera, bdH };
  }
  // la marca punteada de un hueco con forma (q: su silueta, en sentido horario): cada lado corrido hacia dentro 14 u, o lo
  // que mida la cara que se ve de ese lado (el suelo, la pared) más 12. Donde no cabe (partes finas, rincones), lo que
  // se cruza queda en las franjas pegadas a los lados («recorte») y se tapa.
  function marcaForma(q) {
    const n = q.length;
    const L = q.map((p, i) => {
      const r = q[(i + 1) % n], dx = r[0] - p[0], dy = r[1] - p[1], len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
      return { p, r, dx, dy, nx, ny, d: 12 + Math.max(2, PX * nx + PY * ny) };
    });
    const pts = L.map((a, i) => { // cada vértice: donde se cruzan el lado anterior y el suyo, ya corridos
      const b = L[(i + n - 1) % n];
      const Ax = a.p[0] + a.nx * a.d, Ay = a.p[1] + a.ny * a.d, Bx = b.p[0] + b.nx * b.d, By = b.p[1] + b.ny * b.d;
      const den = b.dx * a.dy - b.dy * a.dx;
      if (Math.abs(den) < 0.02 * Math.hypot(a.dx, a.dy) * Math.hypot(b.dx, b.dy)) return [Ax, Ay]; // casi en línea (una curva)
      const t = ((Ax - Bx) * a.dy - (Ay - By) * a.dx) / den;
      return [Bx + b.dx * t, By + b.dy * t];
    });
    const recortes = L.map((a) => {
      const e = a.d - 2, r = new Path2D();
      r.rect(-1e4, -1e4, 2e4, 2e4);
      r.moveTo(...a.p); r.lineTo(...a.r); r.lineTo(a.r[0] + a.nx * e, a.r[1] + a.ny * e); r.lineTo(a.p[0] + a.nx * e, a.p[1] + a.ny * e); r.closePath();
      return r;
    });
    return { pts, recortes };
  }
  // la azotea (la cara de arriba del edificio) con sus varillas: se pinta también como retoque sobre la carga
  function pintarAzotea(m) {
    ctx.fillStyle = C.edificioLuz; ctx.fill(m.azotea); texturar(m.azotea, "texEdificio", 0, m.my, 0.14);
    ctx.save(); ctx.clip(m.azotea);
    // el fondo de la azotea se oscurece y el filo de delante agarra la luz: así se lee como un plano con hondo
    const g = ctx.createLinearGradient(0, m.my + PY, 0, m.my);
    g.addColorStop(0, "rgba(20,22,46,.32)"); g.addColorStop(0.5, "rgba(20,22,46,0)");
    ctx.fillStyle = g; ctx.fillRect(-60, m.my + PY - 2, W + 120, -PY + 4);
    ctx.strokeStyle = "#DCDDFF"; ctx.lineWidth = 5; ctx.beginPath();
    for (const e of m.fuera) { ctx.moveTo(e.a - 10, e.k - 3.5); ctx.lineTo(e.b + 10, e.k - 3.5); }
    ctx.stroke(); ctx.restore();
    ctx.strokeStyle = C.tinta; ctx.lineWidth = TINTA * grueso(); ctx.lineJoin = "round"; ctx.stroke(m.azotea);
  }
  function marcaPunteada() { // el trazo de la marca del hueco (más grueso con contraste)
    ctx.setLineDash(A.contraste ? [16, 10] : [13, 9]); ctx.lineWidth = A.contraste ? 6 : 3.5; ctx.strokeStyle = C.marca; ctx.lineCap = "butt";
  }
  function pintarEdificioFondo(m) {
    ctx.lineJoin = "round";
    // el interior del hueco: oscuro, con su malla apenas insinuada
    ctx.fillStyle = C.hueco; ctx.fill(m.atrasFrente, "evenodd");
    texturar(m.atrasFrente, "texHueco", 0, m.my, 1, "evenodd");
    for (const s of m.sombras) {
      const x = s.k + PX, g = ctx.createLinearGradient(x, 0, x + 26, 0);
      g.addColorStop(0, "rgba(0,0,0,.34)"); g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g; ctx.fillRect(x, s.a + PY, 26, s.b - s.a);
    }
    // la marca del hueco: cada bloque que falta, punteado en amarillo
    ctx.save();
    marcaPunteada();
    for (const r of m.celdas) {
      const x = r.x0 + PX + 9, y = r.y0 + PY + 12, w = r.x1 - r.x0 - PX - 18, h = r.y1 - r.y0 - 20;
      ctx.beginPath(); ctx.rect(x, y, w, h);
      if (r.unidad) { const c = enCelda(r.unidad, x, y, w, h); ctx.moveTo(...c[0]); for (const p of c.slice(1)) ctx.lineTo(...p); } // pide dos mitades: su costura
      ctx.stroke();
    }
    for (const f of m.polys) { // fuera de la pared y del suelo del hueco
      ctx.save();
      for (const r of f.marca.recortes) ctx.clip(r, "evenodd");
      ctx.beginPath(); ctx.moveTo(...f.marca.pts[0]); for (const p of f.marca.pts.slice(1)) ctx.lineTo(...p); ctx.closePath(); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
    // paredes y suelos de los huecos, y la azotea
    for (const [path, color] of [[m.atrasLado, C.pared], [m.paredes, C.pared], [m.atrasArriba, C.edificioLuz], [m.pisos, C.piso]]) {
      ctx.fillStyle = color; ctx.fill(path); texturar(path, "texEdificio", 0, m.my, 0.14);
    }
    const hc = m.huecoCaras; // los lados en diagonal o en curva de los huecos con forma: entre la pared y el suelo, según miren
    for (const q of hc.sesgadas) { ctx.fillStyle = mezcla(C.pared, C.piso, q.w); ctx.fill(q.path); texturar(q.path, "texEdificio", 0, m.my, 0.14); }
    for (const c of hc.curvas) pintarCurva(c, C.pared, C.piso, "texEdificio", 0, m.my, 0.14);
    ctx.strokeStyle = C.tinta; ctx.lineWidth = 2 * grueso(); ctx.stroke(m.pisos); ctx.stroke(m.paredes);
    for (const q of hc.sesgadas) ctx.stroke(q.path);
    for (const c of hc.curvas) ctx.stroke(c.tinta);
    // la curva del arco, punteada a media hondura de su suelo (lo que cae fuera del hueco lo tapa la fachada)
    const arcos = m.polys.filter((f) => f.curva);
    if (arcos.length) {
      ctx.save(); marcaPunteada(); ctx.beginPath();
      for (const { curva } of arcos) curva.forEach(([x, y], i) => ctx[i ? "lineTo" : "moveTo"](x + PX / 2, y + PY / 2));
      ctx.stroke(); ctx.restore();
    }
    pintarAzotea(m);
    // varillas que asoman donde el piso de arriba está entero
    if (hay("varillas")) for (const e of m.fuera) for (let c = 0; c < 3; c++) {
      if (!(e.a <= CARRIL_X(c) + 1 && e.b >= CARRIL_X(c) + COL - 1)) continue;
      const vx = CARRIL_X(c) + PX / 2, vy = m.my + PY / 2 - 38;
      ctx.save(); ctx.globalAlpha = 0.3; ctx.drawImage(img.varillas, vx + 7, vy + 5, COL, 38); ctx.restore(); // su sombra sobre la azotea
      ctx.drawImage(img.varillas, vx, vy, COL, 38);
    }
  }
  function pintarEdificioFrente(m) {
    ctx.save();
    ctx.clip(m.frente, "evenodd");
    ctx.fillStyle = C.edificio; ctx.fillRect(-40, m.my, W + 80, H - m.my + 80 + m.abajo);
    // fachada: un módulo por carril y por piso; donde hay un hueco con forma (no una caja), el módulo sin ventanas
    const sinVentana = new Set(J.figura().filter((c) => !esCaja(c.tipo)).map((c) => `${c.col}:${Math.round(c.dy / UNI)}`));
    for (let yf = m.my, piso = 0; yf < H + m.abajo; yf += UNI, piso++) for (let c = 0; c < 3; c++) {
      const k = sinVentana.has(`${c}:${piso}`) ? "fachadaLisa" : "fachada";
      if (hay(k)) ctx.drawImage(img[k], CARRIL_X(c), yf, COL, UNI + 0.5);
    }
    // cornisa: bajo el filo de la azotea, una moldura clara y su sombra sobre la fachada
    ctx.fillStyle = "#8F91D2"; ctx.fillRect(-40, m.my, W + 80, 10);
    const sc = ctx.createLinearGradient(0, m.my + 10, 0, m.my + 36);
    sc.addColorStop(0, "rgba(20,22,46,.38)"); sc.addColorStop(1, "rgba(20,22,46,0)");
    ctx.fillStyle = sc; ctx.fillRect(-40, m.my + 10, W + 80, 26);
    ctx.restore();
    // tinta: el borde de la azotea y el contorno de los huecos
    ctx.strokeStyle = C.tinta; ctx.lineWidth = TINTA * grueso(); ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.beginPath();
    for (const e of m.fuera) { ctx.moveTo(e.a, e.k); ctx.lineTo(e.b, e.k); }
    ctx.stroke();
    ctx.stroke(m.contorno);
  }
  // caso fino: la parte de las caras de tu carga que ya quedó por debajo de la azotea va detrás de ella (está contra la
  // pared del hueco). Se repinta la azotea solo sobre esa parte, y luego el frente de la carga que sigue por encima.
  // m: el edificio en sus coordenadas (el guardado); my: dónde está su azotea en el mundo
  function retocarBorde(m, my, f) {
    let clip = null; // solo se arma si hace falta
    const recorte = () => clip || (clip = new Path2D());
    for (const e of f.bd.top) if (e.k > my + EPS) caraH(recorte(), e);
    for (const e of f.bd.right) if (e.b > my + EPS) {
      const parte = { k: e.k, a: Math.max(e.a, my), b: e.b };
      caraV(recorte(), parte);
      caraV(recorte(), { ...parte, k: parte.k + 2 }); // y lo que se sale por el grosor de la tinta
    }
    for (const q of f.sesgadas.concat(...f.curvas.map((c) => c.caras))) {
      const [p, r] = q.p[1] < q.q[1] ? [q.p, q.q] : [q.q, q.p];
      if (r[1] <= my + EPS) continue;
      const k = Math.max(0, (my - p[1]) / (r[1] - p[1]));
      caraSeg(recorte(), [p[0] + (r[0] - p[0]) * k, p[1] + (r[1] - p[1]) * k], r);
    }
    if (!clip) return;
    ctx.save(); ctx.clip(clip); ctx.translate(0, my); pintarAzotea(m); ctx.restore();
    ctx.save();
    ctx.beginPath(); ctx.rect(-50, -1e4, W + 100, my + 1e4); ctx.clip();
    frenteSolido(f, MAT.carga, f.ancla, f.variantes);
    entintar(f);
    ctx.restore();
  }
  // el edificio guardado: armarEdificio y sus dos capas se pintan una vez en dos lienzos aparte, en las coordenadas del
  // edificio (y = 0 en el filo de la azotea) y a la escala del lienzo del juego, y en cada cuadro se ponen con un drawImage
  // cada una, en píxeles enteros (sin remuestreo). Se rehacen al cambiar la figura (el nivel), la escala, la tinta
  // (contraste) o las imágenes que faltaban, o cuando hay que ver más hondo de lo guardado (mirar el mapa hacia abajo, un
  // hueco hondo): de dos pisos en dos pisos, y nunca menos de una pantalla. x: de −8 a W + 8 (lo que asoma al temblar);
  // y: desde −64 (las varillas y el fondo de la azotea) hasta «hondo».
  const OBRA = { clave: "", hondo: 0, x0: -8, y0: -64, m: null, fondo: null, frente: null, veces: 0 };
  function obraLista(my, abajo, e) {
    const hace = H + 80 + abajo - my; // hasta dónde hay que ver (en coordenadas del edificio)
    const clave = `${formaDe(J.figura())}|${e}|${A.contraste ? 1 : 0}|${pendientes}`;
    if (clave === OBRA.clave && hace <= OBRA.hondo) return OBRA;
    OBRA.hondo = Math.ceil(Math.max(hace, H + 80, clave === OBRA.clave ? OBRA.hondo : 0) / (2 * UNI)) * 2 * UNI;
    OBRA.clave = clave; OBRA.veces++;
    OBRA.m = armarEdificio(0, OBRA.hondo - H - 80);
    const ancho = Math.ceil((W - 2 * OBRA.x0) * e), alto = Math.ceil((OBRA.hondo - OBRA.y0) * e);
    const antes = ctx;
    try {
      for (const capa of ["fondo", "frente"]) {
        const lz = OBRA[capa] || (OBRA[capa] = document.createElement("canvas"));
        lz.width = ancho; lz.height = alto; // también lo borra y le deja el estado de fábrica
        ctx = lz.getContext("2d");
        ctx.setTransform(e, 0, 0, e, -OBRA.x0 * e, -OBRA.y0 * e);
        (capa === "fondo" ? pintarEdificioFondo : pintarEdificioFrente)(OBRA.m);
      }
    } finally { ctx = antes; }
    return OBRA;
  }
  function ponerObra(lz, T, my) { // T: la transformación del cuadro (escala, temblor y vista)
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(lz, Math.round(T.a * OBRA.x0 + T.e), Math.round(T.d * (OBRA.y0 + my) + T.f));
    ctx.restore();
  }

  // ---------- la grúa ----------
  // el mástil: una celosía pálida al fondo, a la izquierda, que corre con el mundo
  function mastil(vdy = 0) {
    if (!hay("mastil")) return;
    const av = J.mundo.avance + vdy, paso = 80, y0 = (((av % paso) + paso) % paso) - paso;
    for (let y = y0; y < H; y += paso) ctx.drawImage(img.mastil, 4, y, paso, paso + 0.5);
  }
  // el aparejo de una carga (#52): cable desde lo alto, motón con su gancho, una argolla y los ramales; los de atrás van
  // detrás de la carga (aquí) y la red, las fajas, los de delante y los grilletes, encima (red()). Cada forma, a su manera:
  //   red     tiene cara de arriba entera (caja ◥ ◤ ∩ ▼): la red la abraza y cuatro ramales van a las esquinas de arriba
  //   faja    arriba termina en una punta de esquina (◣ ◢): una faja abraza la punta y otro ramal va a la esquina de abajo
  //   anclas  las demás (◠ V): cuatro grilletes en sus hombros, dos delante y dos detrás
  // Tu carga, si su fila de arriba tiene varias celdas: una sola red sobre su cara de arriba (la de las cajas, de punta a
  // punta) o, si esa fila no tiene cara (picos y valles), cada punta con su faja: un pico ◢◣ con una que lo abraza entero.
  // x0..x1: el frente de la carga; top: el borde de arriba de su celda. propio: tu gancho (amarillo, cuerda de tinta).
  // suelto: de 0 a 1, ya soltó la carga y sube sin ramales.
  const RED = { alto: 54, paso: 22, nudo: 1.9 };
  const AMARRES = {};
  function amarre(t) {
    const f = forma(t);
    if (AMARRES[f.id]) return AMARRES[f.id];
    const ymin = Math.min(...f.puntos.map((p) => p[1])), cima = f.puntos.filter((p) => p[1] - ymin < 1e-6);
    let a;
    if (f.caras.arriba) a = { modo: "red", lado: f.caras.der, cx: 0.5, top: 0 };
    else if (cima.length === 1 && (cima[0][0] === 0 || cima[0][0] === 1)) a = { modo: "faja", punta: cima[0][0] === 0 ? -1 : 1, cx: f.centro[0], top: ymin };
    else {
      const hombros = cima.some((p) => p[0] === 0) && cima.some((p) => p[0] === 1); // la V: arriba tiene dos puntas, en las esquinas
      a = { modo: "anclas", cx: 0.5, top: ymin, anclas: (hombros ? [0.08, 0.92] : [0.25, 0.75]).map((x) => [x, techo(f.puntos, x)]) };
    }
    return (AMARRES[f.id] = a);
  }
  function techo(q, x) { // dónde empieza la pieza por arriba en la vertical x (celda unidad)
    let y = Infinity;
    q.forEach((p, i) => { const r = q[(i + 1) % q.length]; if (p[0] !== r[0] && (p[0] - x) * (r[0] - x) <= 0) y = Math.min(y, p[1] + (r[1] - p[1]) * (x - p[0]) / (r[0] - p[0])); });
    return y;
  }
  // la fila de arriba de tu carga, cuando tiene varias celdas
  function amarreFila(carga, fila, tope, x0, x1) {
    const caras = carga.bd.top.filter((e) => Math.abs(e.k - tope) < 1 && e.b - e.a >= 100);
    if (caras.length) { // una sola red, de punta a punta de su cara de arriba
      const a = Math.min(...caras.map((e) => e.a)), b = Math.max(...caras.map((e) => e.b));
      return { x0: a, x1: b, am: { ...amarre("caja"), lado: carga.bd.right.some((e) => Math.abs(e.k - b) < 1 && e.a < tope + 1) } };
    }
    const partes = [], celda = (c) => CARRIL_X(c.col) + carga.ox + MARGEN;
    for (let i = 0; i < fila.length; i++) {
      const c = fila[i], d = fila[i + 1], a = celda(c), am = amarre(c.cubo ? "caja" : c.tipos[0]);
      const otra = d && !d.cubo && d.col === c.col + 1 ? amarre(d.tipos[0]) : null;
      if (am.modo === "faja" && am.punta > 0 && otra && otra.modo === "faja" && otra.punta < 0) { // ◢◣
        partes.push({ modo: "pico", xl: a + ANCHO, xr: celda(d) }); i++; continue;
      }
      partes.push({ ...am, x0: a, x1: a + ANCHO });
    }
    if (partes.length === 1 && partes[0].modo === "faja") partes[0].esquina = true;
    return { x0, x1, am: { modo: "varias", cx: 0.5, top: Math.min(...partes.map((p) => p.top || 0)), partes } };
  }
  const partesDe = (am, x0, x1) => am.partes || [{ ...am, x0, x1, esquina: true }];
  const anclasEn = (p, top) => p.anclas.map(([ax, ay]) => [p.x0 + (p.x1 - p.x0) * ax, top + UNI * ay + 3]);
  function atras(am, x0, x1, top) { // los amarres de atrás: las esquinas de atrás de la cara de arriba, o los grilletes de atrás
    const out = [];
    for (const p of partesDe(am, x0, x1)) {
      if (p.modo === "red") out.push([p.x0 + PX + 12, top + PY + 2], [p.x1 + PX - 12, top + PY + 2]);
      if (p.modo === "anclas") out.push(...anclasEn(p, top).map(([x, y]) => [x + PX, y + PY]));
    }
    return out;
  }
  // dx: corrimiento de lado del motón (un bloque que casa en la celda de tu carga aparta su gancho del tuyo)
  function gancho(x0, x1, top, propio, suelto, am = amarre(), dx = 0) {
    const cx = x0 + (x1 - x0) * am.cx + PX / 2 + dx, cy = top + UNI * am.top + PY / 2; // sobre el centro de su cara de arriba, o de su masa
    const e = propio ? 0.82 : 0.62;                              // el motón mide 64 × 96 u; el fondo del gancho está en (32, 88)
    const gy = cy - (propio ? 70 : 60) - (suelto > 0 ? (cy + vistaDy() + 80) * suelto : 0);
    return { cx, cy, e, gy, argolla: gy + 6, cuerda: propio ? C.tinta : C.cableSuelto, luz: propio ? "rgba(170,178,255,.6)" : "rgba(235,238,255,.55)" };
  }
  function ramal(g, x, y, ancho) { // una cuerda tensa de la argolla a un amarre, con su brillo
    ctx.strokeStyle = g.cuerda; ctx.lineWidth = ancho;
    ctx.beginPath(); ctx.moveTo(g.cx, g.argolla + 5); ctx.lineTo(x, y); ctx.stroke();
    ctx.strokeStyle = g.luz; ctx.lineWidth = ancho * 0.3;
    ctx.beginPath(); ctx.moveTo(g.cx - 0.6, g.argolla + 6); ctx.lineTo(x - 0.6, y); ctx.stroke();
  }
  function aparejo(x0, x1, top, am, propio, suelto = 0, dx = 0) {
    const g = gancho(x0, x1, top, propio, suelto, am, dx);
    ctx.save();
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.strokeStyle = g.cuerda;
    ctx.lineWidth = propio ? 3 : 2.2;
    ctx.beginPath(); ctx.moveTo(g.cx, -20 - vistaDy()); ctx.lineTo(g.cx, g.gy - 86 * g.e); ctx.stroke(); // desde el borde de la pantalla
    if (suelto <= 0) { const w = propio ? 2.8 : 2.2; for (const [x, y] of atras(am, x0, x1, top)) ramal(g, x, y, w); } // los de atrás
    const k = propio ? "moton" : "motonGris";
    if (hay(k)) ctx.drawImage(img[k], g.cx - 32 * g.e, g.gy - 88 * g.e, 64 * g.e, 96 * g.e);
    ctx.restore();
  }
  // la red: abraza la cara de arriba y la parte alta del frente y del costado; malla en rombos con nudos, borde
  // festoneado de cuerda más gruesa, y encima los dos ramales de delante y la argolla. s: el sólido que abraza (la malla
  // se recorta a sus caras: en tu carga, solo donde hay pieza). Las fajas y los grilletes de las otras formas, igual.
  // s: el sólido que abraza, con su esquina (0, 0) en (sx, sy) del mundo (un bloque colgado se arma en su celda); dx: su motón corrido
  function red(x0, x1, top, am, propio, suelto = 0, s = null, sx = 0, sy = 0, dx = 0) {
    if (suelto > 0) return;
    const g = gancho(x0, x1, top, propio, 0, am, dx);
    const herraje = propio ? C.franja : "#B9BDD6", w = propio ? 3 : 2.4;
    const grillete = (x, y, r = 4.2) => { ctx.fillStyle = herraje; ctx.strokeStyle = C.tinta; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); };
    const grilletes = (pts, r) => { // varios de una vez: un relleno y un trazo (no se tocan entre sí)
      ctx.fillStyle = herraje; ctx.strokeStyle = C.tinta; ctx.lineWidth = 1.6; ctx.beginPath();
      for (const [x, y] of pts) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2); }
      ctx.fill(); ctx.stroke();
    };
    const cinta = () => { // una faja (el camino ya trazado): cinta del color del herraje con borde de tinta
      ctx.strokeStyle = C.tinta; ctx.lineWidth = propio ? 7 : 6; ctx.stroke();
      ctx.strokeStyle = herraje; ctx.lineWidth = propio ? 3.6 : 3; ctx.stroke();
    };
    ctx.save();
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (const p of partesDe(am, x0, x1)) {
      const v = 34, y = top + v, hw = (p.modo === "pico" ? ANCHO : p.x1 - p.x0) * v / UNI; // a v u de la punta, la forma mide hw de ancho
      if (p.modo === "faja") { // una faja que abraza la punta y, si va sola, otro ramal a la esquina de abajo del otro lado
        const izq = p.punta < 0, xd = izq ? p.x0 + hw : p.x1 - hw; // donde la faja cruza la diagonal
        ctx.beginPath();
        if (izq) { ctx.moveTo(p.x0 - 3, y); ctx.quadraticCurveTo(p.x0 + hw / 2, y + 6, xd, y); ctx.lineTo(xd + PX, y + PY); }
        else { ctx.moveTo(xd + PX, y + PY); ctx.lineTo(xd, y); ctx.quadraticCurveTo(p.x1 - hw / 2, y + 6, p.x1, y); ctx.lineTo(p.x1 + PX, y + PY); }
        cinta();
        const enFaja = [izq ? p.x0 + hw * 0.45 : p.x1 - hw * 0.45, y + 2];
        ramal(g, ...enFaja, w); grillete(...enFaja, 4.6);
        if (p.esquina) { const esquina = [izq ? p.x1 - 7 : p.x0 + 7, top + UNI - 5]; ramal(g, ...esquina, w); grillete(...esquina, 4.6); }
      } else if (p.modo === "pico") { // ◢◣: una faja que abraza el pico entero, con un ramal a cada lado
        const xa = p.xl - hw, xb = p.xr + hw; // donde la faja cruza las dos diagonales
        ctx.beginPath(); ctx.moveTo(xa + PX, y + PY); ctx.lineTo(xa, y); ctx.quadraticCurveTo((xa + xb) / 2, y + 7, xb, y); ctx.lineTo(xb + PX, y + PY);
        cinta();
        for (const k of [0.24, 0.76]) { const q = [xa + (xb - xa) * k, y + 4]; ramal(g, ...q, w); grillete(...q, 4.6); }
      } else if (p.modo === "anclas") { // los ramales de delante a sus grilletes, y los cuatro grilletes
        const delante = anclasEn(p, top);
        for (const [x, yy] of delante) ramal(g, x, yy, w);
        grilletes([...delante, ...delante.map(([x, yy]) => [x + PX, yy + PY])], 4.6);
      } else redMalla(p, top, g, propio, s, w, grilletes, sx, sy);
    }
    // la argolla donde se juntan los ramales
    ctx.strokeStyle = C.tinta; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.ellipse(g.cx, g.argolla, 6.5, 8.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = herraje; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(g.cx, g.argolla, 6.5, 8.5, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  // la red en coordenadas de su esquina (x0, top): se arma una vez por ancho y se reusa en cada cuadro
  const MALLAS = new Map();
  function mallaDe(w) {
    const clave = Math.round(w * 100) / 100;
    if (MALLAS.has(clave)) return MALLAS.get(clave);
    const D = Math.hypot(PX, PY), A = RED.alto, d = RED.paso, r = RED.nudo;
    // borde festoneado del frente: la red cuelga entre nudo y nudo
    const tramos = Math.max(2, Math.round(w / 53)), paso = w / tramos;
    const festón = (q) => { for (let i = tramos - 1; i >= 0; i--) q.quadraticCurveTo((i + 0.5) * paso, A + 8, i * paso, A - 6); };
    const borde = new Path2D(); borde.moveTo(w, A - 6); festón(borde);
    const frente = new Path2D(); frente.moveTo(0, 0); frente.lineTo(w, 0); frente.lineTo(w, A - 6); festón(frente); frente.closePath();
    const arriba = new Path2D(); arriba.moveTo(0, 0); arriba.lineTo(w, 0); arriba.lineTo(w + PX, PY); arriba.lineTo(PX, PY); arriba.closePath();
    const lado = new Path2D(); lado.moveTo(w, 0); lado.lineTo(w + PX, PY); lado.lineTo(w + PX, PY + A - 8); lado.lineTo(w, A - 6); lado.closePath();
    // malla del frente en rombos a 45° y sus nudos en los cruces, todos en un solo camino (no se tocan entre sí)
    const malla = new Path2D(), nudos = new Path2D(), mallaArriba = new Path2D(), mallaLado = new Path2D();
    for (let c = -A; c < w + A; c += d) {
      malla.moveTo(c, 0); malla.lineTo(c + A + 10, A + 10); malla.moveTo(c, 0); malla.lineTo(c - A - 10, A + 10);
      for (let v = d / 2; v < A + 8; v += d / 2) { nudos.moveTo(c + v + r, v); nudos.arc(c + v, v, r, 0, Math.PI * 2); }
    }
    for (let c = -D; c < w + D; c += d) { mallaArriba.moveTo(c, 0); mallaArriba.lineTo(c + D + PX, PY); mallaArriba.moveTo(c, 0); mallaArriba.lineTo(c - D + PX, PY); }
    for (let v = -D; v < A + D; v += d * 0.7) {
      mallaLado.moveTo(w, v); mallaLado.lineTo(w + PX, v + PY - D * 0.6);
      mallaLado.moveTo(w, v); mallaLado.lineTo(w + PX, v + PY + D * 0.6);
    }
    const M = { borde, frente, arriba, lado, malla, nudos, mallaArriba, mallaLado };
    MALLAS.set(clave, M);
    return M;
  }
  function redMalla(p, top, g, propio, s, w, grilletes, sx = 0, sy = 0) {
    const { x0, x1 } = p, A = RED.alto, M = mallaDe(x1 - x0);
    // un bloque que es una caja sola y la red justo sobre ella: su frente y su cara de arriba ya contienen las de la malla,
    // y recortar a ellas no cambia nada (dos recortes menos por red; el borde sí se recorta: sus puntas redondas asoman)
    const r = s && s.rects.length === 1 && !s.polys.length ? s.rects[0] : null;
    const sobra = !!r && Math.abs(sx + r.x0 - x0) < 0.01 && Math.abs(sx + r.x1 - x1) < 0.01 && Math.abs(sy + r.y0 - top) < 0.01 && r.y1 - r.y0 >= A + 8;
    const enRed = (cara, siempre = false) => { // recorta a la cara del sólido (en su sitio, si hay sólido) y pasa a la esquina de la red
      if (s && cara && (siempre || !sobra)) { ctx.translate(sx, sy); ctx.clip(cara); ctx.translate(x0 - sx, top - sy); } else ctx.translate(x0, top);
    };
    ctx.strokeStyle = g.cuerda; ctx.fillStyle = g.cuerda;
    // malla del frente y sus nudos (el recorte deja solo los de dentro)
    ctx.save(); enRed(s && s.frente); ctx.clip(M.frente); ctx.globalAlpha = 0.72; ctx.lineWidth = propio ? 1.6 : 1.4;
    ctx.stroke(M.malla); ctx.fill(M.nudos); ctx.restore();
    // malla de arriba: rombos en la cara de arriba (en perspectiva)
    ctx.save(); enRed(s && s.arriba); ctx.clip(M.arriba); ctx.globalAlpha = 0.75; ctx.lineWidth = 1.4; ctx.stroke(M.mallaArriba); ctx.restore();
    if (p.lado) { ctx.save(); enRed(null); ctx.clip(M.lado); ctx.globalAlpha = 0.8; ctx.lineWidth = 1.4; ctx.stroke(M.mallaLado); ctx.restore(); } // malla del costado
    // el borde de la red: cuerda más gruesa en el filo de arriba y festoneada abajo
    ctx.lineWidth = propio ? 2.6 : 2.1;
    ctx.save(); enRed(s && s.frente, true); ctx.stroke(M.borde); ctx.restore();
    if (p.lado) { ctx.beginPath(); ctx.moveTo(x1, top + A - 6); ctx.lineTo(x1 + PX, top + PY + A - 8); ctx.stroke(); }
    // los ramales de delante, a las dos esquinas del frente, y los cuatro grilletes
    ramal(g, x0 + 10, top + 2, w);
    ramal(g, x1 - 10, top + 2, w);
    grilletes([[x0 + 10, top + 2], [x1 - 10, top + 2], [x0 + PX + 12, top + PY + 2], [x1 + PX - 12, top + PY + 2]], 4.2);
  }
  const soltadas = new WeakMap(); // al engancharse un bloque, su gancho gris se suelta y sube (0,4 s)
  const desvios = new WeakMap();  // cuánto se hace a un lado el gancho de un bloque que entra en la celda de tu carga
  let ganchoCarga = null;         // tu gancho, para resaltarlo bajo el puntero
  // dos ganchos que casan en la misma celda se pisaban: el gris se aparta hasta quedar a SEPARA u del tuyo, de a poco
  // según se acerca de arriba (del todo a 70 u de alto o menos, nada a 140 u o más). Hacia el lado en que ya estaba.
  const SEPARA = 56;
  function desvio(gm, gc) {
    if (!gc) return 0;
    const dx = gm.cx - gc.cx, dy = Math.abs(gm.gy - gc.gy);
    if (Math.abs(dx) >= SEPARA || dy >= 140) return 0;
    const t = Math.min(1, (140 - dy) / 70), suave = t * t * (3 - 2 * t);
    return (dx < 0 ? -1 : 1) * (SEPARA - Math.abs(dx)) * suave;
  }
  function aparejos(carga, ahora) {
    const vdy = vistaDy();
    // tu carga primero (sin pintarla aún): su gancho dice si el de algún bloque tiene que apartarse
    // si su fila más alta es una sola celda, a la manera de su forma; si son varias, amarreFila()
    let gc = null;
    if (!carga.celdas.length) { redCarga = null; ganchoCarga = null; }
    else {
      const tope = Math.min(...carga.celdas.map((c) => c.top));
      const fila = carga.celdas.filter((c) => c.top < tope + 1).sort((a, b) => a.col - b.col), ultima = fila[fila.length - 1];
      let x0 = CARRIL_X(fila[0].col) + carga.ox + MARGEN, x1 = CARRIL_X(ultima.col) + carga.ox + MARGEN + ANCHO, am;
      if (fila.length === 1) am = amarre(ultima.cubo ? "caja" : ultima.tipos[0]);
      else ({ x0, x1, am } = amarreFila(carga, fila, tope, x0, x1));
      const p = J.partida;
      const k = p.estado === "ganado" ? Math.min(1, Math.max(0, (ahora - p.desde - 250) / 700)) : 0; // al encajar, suelta y sube
      const suelto = k > 0 ? Math.max(0.001, k * k) : 0;
      redCarga = [x0, x1, tope, am, true, suelto, carga];
      ganchoCarga = gancho(x0, x1, tope, true, suelto, am);
      if (!suelto) gc = ganchoCarga;
    }
    for (const m of J.masas) {
      const x0 = CARRIL_X(m.col) + MARGEN, am = amarre(m.tipo);
      if (m.fusionada) { // se suelta y sube desde donde estaba, con su desvío
        if (!soltadas.has(m)) soltadas.set(m, { t: ahora, top: Math.round(m.y), dx: desvios.get(m) || 0 });
        const s = soltadas.get(m), k = (ahora - s.t) / 400;
        if (k < 1) aparejo(x0, x0 + ANCHO, s.top, am, false, Math.max(0.001, k * k), s.dx);
        continue;
      }
      if (m.y + vdy > H + 20 || m.y + m.h + vdy < -160) { desvios.delete(m); continue; }
      const top = Math.round(m.y), dx = desvio(gancho(x0, x0 + ANCHO, top, false, 0, am), gc);
      if (dx) desvios.set(m, dx); else desvios.delete(m);
      aparejo(x0, x0 + ANCHO, top, am, false, 0, dx);
    }
    if (redCarga) aparejo(...redCarga.slice(0, 6)); // (el séptimo, tu carga, es para red(); aparejo() no lleva desvío)
  }
  let redCarga = null;

  // ---------- el fondo ----------
  // ciclo del día (#84): cada nivel cambia la hora, mañana → mediodía → atardecer → noche, y vuelve a empezar.
  // Nivel n de la lista plana (desde 0): momento n % 4, variante ⌊n / 4⌋ % 3 + 1 → los 12 fondos salen antes de repetirse.
  // Cielo y ciudad de img/ciclo/ (Antigravity, assets/fondo/ciclo/); se cargan a demanda, el de este nivel y el siguiente.
  // Mientras el nuevo no ha llegado se queda el que se veía (y al principio, cielo.jpg y ciudad.webp).
  const MOMENTOS = ["manana", "dia", "atardecer", "noche"];
  // las nubes vienen en luz de día: se multiplican por el tono de la hora (null = tal cual)
  const TINTE = { manana: "#FFD9C8", dia: null, atardecer: "#EFA6C2", noche: "#7484C6" };
  const aDemanda = {};
  function cargar(archivo) {
    let im = aDemanda[archivo];
    if (!im) {
      im = aDemanda[archivo] = new Image();
      im.onerror = () => console.error("No cargó la imagen", archivo);
      im.src = RUTA + archivo;
    }
    return im;
  }
  const lista = (im) => !!im && im.complete && im.naturalWidth > 0;
  const horaDe = (n) => { n = Math.max(0, n | 0); return { momento: MOMENTOS[n % 4], v: (Math.floor(n / 4) % 3) + 1 }; };
  const archivosHora = (h) => [`ciclo/cielo-${h.momento}-${h.v}.jpg`, `ciclo/ciudad-${h.momento}-${h.v}.webp`];
  // las nubes: las 4 de siempre y las 12 nuevas (nube-5 a nube-16)
  const NUBE_ARCHIVOS = [1, 2, 3, 4].map((i) => `nube-${i}.webp`).concat(Array.from({ length: 12 }, (_, i) => `nubes/nube-${i + 5}.webp`));
  const hora = { nivel: -1, momento: "manana", v: 1, cielo: null, ciudad: null, vistoCielo: null, vistaCiudad: null };
  function ponerHora() {
    const n = Number.isFinite(J.nivel) ? J.nivel : 0;
    if (n === hora.nivel) return;
    const h = horaDe(n), [c, k] = archivosHora(h);
    Object.assign(hora, { nivel: n, momento: h.momento, v: h.v, cielo: cargar(c), ciudad: cargar(k) });
    archivosHora(horaDe(n + 1)).forEach(cargar); // el siguiente, ya en camino
    // cada nivel reparte otras nubes en los mismos sitios (7 distintas de 16: 7 y 16 no tienen divisores comunes)
    NUBES.forEach((s, i) => { s.im = cargar(NUBE_ARCHIVOS[(n * 5 + i * 7) % NUBE_ARCHIVOS.length]); });
  }
  // nube teñida con la hora: un lienzo por nube y ancho; se vacían al cambiar de momento
  const tenidas = new Map();
  let momentoTenido = null;
  function nubeTenida(im, w, h) {
    const tinte = TINTE[hora.momento];
    if (!tinte) return im;
    if (momentoTenido !== hora.momento) { tenidas.clear(); momentoTenido = hora.momento; }
    const clave = im.src + "|" + w;
    let c = tenidas.get(clave);
    if (!c) {
      const px = Math.min(2, Math.max(1, ctx.canvas.width / W || 1));
      c = document.createElement("canvas");
      c.width = Math.ceil(w * px); c.height = Math.ceil(h * px);
      const x = c.getContext("2d");
      x.drawImage(im, 0, 0, c.width, c.height);
      x.globalCompositeOperation = "multiply"; x.fillStyle = tinte; x.fillRect(0, 0, c.width, c.height);
      x.globalCompositeOperation = "destination-in"; x.drawImage(im, 0, 0, c.width, c.height); // vuelve a la silueta
      tenidas.set(clave, c);
    }
    return c;
  }
  // el cielo mide dos pantallas de alto (720 × 2560 u): al subir el gancho, la ventana sube despacio (30 %)
  function cielo(vdy = 0) {
    ponerHora();
    if (lista(hora.cielo)) hora.vistoCielo = hora.cielo;
    const im = hora.vistoCielo || (hay("cielo") ? img.cielo : null);
    if (!im) {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#2F9BFF"); g.addColorStop(1, "#D4F4FF");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      return;
    }
    const e = im.naturalHeight / 2560;
    const sy = Math.max(0, Math.min(1280, 1280 - 0.3 * (J.mundo.avance + vdy)));
    ctx.drawImage(im, 0, sy * e, im.naturalWidth, 1280 * e, 0, 0, W, H);
  }
  // nubes sueltas: cada una a su distancia (f: cuánto la arrastra el mundo) y con su deriva (v, en u por segundo)
  const NUBES = [
    { k: "nube4", w: 250, h: 130, x: 60, y: 150, f: 0.36, v: 7 },
    { k: "nube2", w: 450, h: 240, x: 430, y: 520, f: 0.46, v: 4 },
    { k: "nube4", w: 250, h: 130, x: 520, y: -300, f: 0.4, v: 8 },
    { k: "nube1", w: 600, h: 320, x: 230, y: -480, f: 0.5, v: 5 },
    { k: "nube3", w: 350, h: 190, x: -90, y: -960, f: 0.55, v: 6 },
    { k: "nube2", w: 450, h: 240, x: 380, y: -1560, f: 0.6, v: 3 },
    { k: "nube1", w: 600, h: 320, x: -200, y: -2300, f: 0.62, v: 4 },
  ];
  function nubes(ahora, vdy = 0) {
    for (const n of NUBES) {
      const im = lista(n.im) ? n.im : hay(n.k) ? img[n.k] : null; // la nube del nivel; si no ha llegado, la de siempre
      if (!im) continue;
      const alto = Math.round(n.w * im.naturalHeight / im.naturalWidth); // cada nube con su proporción
      const y = n.y + n.f * (J.mundo.avance + vdy);
      if (y > H || y + alto < 0) continue;
      const deriva = A.sinMovimiento ? 0 : n.v * ahora / 1000; // sin movimiento: las nubes no se van de lado
      const ancho = W + n.w, x = ((((n.x + deriva + n.w) % ancho) + ancho) % ancho) - n.w;
      ctx.drawImage(nubeTenida(im, n.w, alto), x, y, n.w, alto);
    }
  }
  // la ciudad lejana, en bruma, detrás del edificio (con la luz de la hora)
  function ciudad(vdy = 0) {
    if (lista(hora.ciudad)) hora.vistaCiudad = hora.ciudad;
    const im = hora.vistaCiudad || (hay("ciudad") ? img.ciudad : null);
    if (!im) return;
    const y = 650 + 0.55 * (J.mundo.avance + vdy);
    if (y < H) ctx.drawImage(im, 0, y, W, 450);
  }
  // líneas de velocidad de manga cuando caes rápido: densas a los lados, el centro queda limpio
  // ---------- los tres niveles de caída (pedido del usuario, 29 nov 2026) ----------
  // 1 · la de siempre (las estelas de lineasCaida y el temblor); al llegar, un rebote leve.
  // 2 · desde J.CAIDA_NIVELES[0]: rayas de tinta finas y afiladas pegadas a las vigas del mástil (rayasVigas); al llegar, polvo.
  // 3 · desde J.CAIDA_NIVELES[1]: el mástil se desenfoca (copias corridas), ráfagas blancas a todo lo alto y los bordes se
  //     oscurecen; al llegar, el golpe grande: destello, líneas de enfoque, onda en el suelo, cascotes, mucho polvo y sacudida.
  // Sin movimiento: nada de esto se anima (queda el polvo al llegar).
  const CAIDA = { pico: 0, antes: 0, golpe: null }; // pico: el nivel más alto de esta caída · golpe: { t0, nivel, x, yM }
  const VN = J.CAIDA_NIVELES || [1100, 2000];
  const nivelDe = (s) => (s >= VN[1] ? 3 : s >= VN[0] ? 2 : s > 150 ? 1 : 0);
  const entre = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));
  // las rayas del nivel 2: en los dos largueros del mástil (x ≈ 8 y 80), en su eje y en el cable de tu gancho; cada una es una
  // cuña de tinta que sube rápido, con su pelo fino al lado
  const RAYAS = Array.from({ length: 36 }, (_, i) => {
    const r = (n) => { const x = Math.sin((i + 1) * 12.9898 * n) * 43758.5453; return x - Math.floor(x); };
    const donde = i % 4; // 0 y 1: largueros · 2: eje y diagonales · 3: junto al mástil, por fuera
    const x = donde === 0 ? 6 + r(1) * 7 : donde === 1 ? 76 + r(2) * 8 : donde === 2 ? 30 + r(3) * 28 : 92 + r(4) * 26;
    return { x, largo: 110 + r(5) * 300, ancho: 2.6 + r(6) * (donde === 3 ? 2.6 : 5.4), fase: r(7), vel: 1.9 + r(8) * 1.6, pelo: r(9) > 0.35 };
  });
  function rayasVigas(k, ahora) {
    if (k <= 0.01) return;
    ctx.save();
    ctx.fillStyle = C.tinta;
    for (const r of RAYAS) {
      const tramo = H + r.largo, y = H - ((ahora * r.vel + r.fase * tramo) % tramo); // suben: tú caes
      ctx.globalAlpha = Math.min(1, k * 1.25) * 0.94;
      ctx.beginPath(); ctx.moveTo(r.x, y); ctx.lineTo(r.x + r.ancho / 2, y + r.largo); ctx.lineTo(r.x - r.ancho / 2, y + r.largo); ctx.closePath(); ctx.fill();
      if (r.pelo) { ctx.globalAlpha = k * 0.7; ctx.fillRect(r.x + r.ancho + 2.5, y + r.largo * 0.25, 1.4, r.largo * 0.55); ctx.fillRect(r.x - r.ancho - 3, y + r.largo * 0.5, 1, r.largo * 0.3); }
    }
    // el cable de tu gancho también deja su raya
    const cx = J.jug.x + COL / 2;
    ctx.globalAlpha = k * 0.5;
    for (let i = 0; i < 3; i++) { const y = H - ((ahora * (2.2 + i * 0.5) + i * 331) % (H + 200)); ctx.fillRect(cx + (i - 1) * 9, y, 1.6, 150); }
    ctx.restore();
  }
  // el nivel 3: ráfagas blancas a todo lo alto y los bordes más oscuros (túnel)
  const RAFAGAS = Array.from({ length: 16 }, (_, i) => { const r = (n) => { const x = Math.sin((i + 3) * 78.233 * n) * 43758.5453; return x - Math.floor(x); }; return { x: 100 + r(1) * (W - 120), largo: 220 + r(2) * 420, ancho: 2 + r(3) * 5, fase: r(4), vel: 3.2 + r(5) * 2.2 }; });
  function rafagas(k, ahora) {
    if (k <= 0.01) return;
    ctx.save();
    const borde = ctx.createLinearGradient(0, 0, W, 0);
    borde.addColorStop(0, `rgba(20,22,46,${(0.5 * k).toFixed(3)})`); borde.addColorStop(0.22, "rgba(20,22,46,0)");
    borde.addColorStop(0.78, "rgba(20,22,46,0)"); borde.addColorStop(1, `rgba(20,22,46,${(0.5 * k).toFixed(3)})`);
    ctx.fillStyle = borde; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#ffffff";
    for (const r of RAFAGAS) {
      const tramo = H + r.largo, y = H - ((ahora * r.vel + r.fase * tramo) % tramo);
      ctx.globalAlpha = 0.5 * k;
      ctx.beginPath(); ctx.moveTo(r.x, y); ctx.lineTo(r.x + r.ancho / 2, y + r.largo); ctx.lineTo(r.x - r.ancho / 2, y + r.largo); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  // el golpe al llegar, según el nivel más alto de la caída. x0..x1: el frente de la carga; fondo: su base (pantalla)
  function impactoCaida(nivel, ahora) {
    if (nivel < 1) return;
    const bs = J.bloques(), fondo = Math.max(...bs.map((k) => k.bot)), base = bs.filter((k) => k.bot > fondo - 1);
    const xs = base.map((k) => CARRIL_X(k.col)), x0 = Math.min(...xs), x1 = Math.max(...xs) + COL, cx = (x0 + x1) / 2;
    CAIDA.golpe = { t0: ahora, nivel, x: cx, yM: fondo - J.mundo.avance };
    if (nivel >= 2) base.forEach((k, i) => { // polvo donde la carga tocó
      const tam = nivel === 3 ? 230 : 140, dur = nivel === 3 ? 760 : 540;
      efecto("polvo", CARRIL_X(k.col) + 40, fondo, dur, tam, i * 40);
      efecto("polvo", CARRIL_X(k.col) + COL - 40, fondo, dur, tam, 60 + i * 40);
      if (nivel === 3) efecto("polvo", CARRIL_X(k.col) + COL / 2, fondo + 6, 900, 300, 120 + i * 40);
    });
    if (nivel === 3 && !A.sinMovimiento) {
      efectos.push({ tipo: "onda", x: cx, yM: fondo - J.mundo.avance, t0: ahora, dur: 520, tam: (x1 - x0) * 0.9 + 160 });
      efectos.push({ tipo: "onda", x: cx, yM: fondo - J.mundo.avance, t0: ahora + 110, dur: 620, tam: (x1 - x0) * 1.25 + 260 });
      for (let i = 0; i < 18; i++) { // cascotes: salen hacia arriba y a los lados y caen
        const lado = i % 2 ? 1 : -1, r = Math.random();
        efectos.push({ tipo: "casco", x: (lado > 0 ? x1 : x0) - lado * r * 60, yM: fondo - J.mundo.avance - 6, t0: ahora + i * 8, dur: 700 + r * 400,
          tam: 9 + Math.random() * 13, vx: lado * (160 + Math.random() * 520), vy: -(520 + Math.random() * 760), giro: (Math.random() - 0.5) * 16,
          color: i % 3 === 0 ? C.marca : i % 3 === 1 ? "#C9CDD6" : "#8A90A6" });
      }
    }
  }
  // la sacudida del golpe (toda la escena): 1 un rebote leve, 2 más marcado, 3 la grande
  function sacudidaCaida(ahora) {
    const g = CAIDA.golpe;
    if (!g || A.sinMovimiento) return;
    const t = (ahora - g.t0) / 1000, dur = [0, 0.26, 0.34, 0.6][g.nivel], amp = [0, 8, 15, 30][g.nivel];
    if (t < 0 || t >= dur) return;
    const cae = 1 - t / dur;
    ctx.translate(g.nivel === 3 ? (Math.random() - 0.5) * 16 * cae : 0, amp * cae * cae * Math.cos(t * (g.nivel === 3 ? 46 : 34)));
  }
  // nivel 3, encima del mundo: el destello y las líneas de enfoque desde donde cayó la carga
  function destelloCaida(ahora) {
    const g = CAIDA.golpe;
    if (!g || g.nivel < 3 || A.sinMovimiento) return;
    const t = (ahora - g.t0) / 1000, y = g.yM + J.mundo.avance;
    ctx.save();
    if (hay("impacto") && t < 0.55) { ctx.globalAlpha = 0.9 * (1 - t / 0.55); const s = 1500 + 500 * t; ctx.drawImage(img.impacto, g.x - s / 2, y - s / 2, s, s); }
    if (t < 0.11) { ctx.globalAlpha = 0.34 * (1 - t / 0.11); ctx.fillStyle = "#ffffff"; ctx.fillRect(-60, -H, W + 120, H * 3); } // un solo destello
    ctx.restore();
  }
  function lineasCaida(fuf, ahora) {
    if (fuf <= 0.02 || !hay("lineas")) return;
    const corre = (ahora * 2.4) % H;
    ctx.save();
    ctx.globalAlpha = Math.min(1, fuf * 1.15);
    ctx.drawImage(img.lineas, 0, -corre, W, H);
    ctx.drawImage(img.lineas, 0, H - corre, W, H);
    ctx.restore();
  }

  // ---------- efectos: chispas, polvo, estallido ----------
  const efectos = [];
  // x, y en pantalla en el momento de nacer; se guardan en el mundo para que sigan a lo que señalan
  function efecto(tipo, x, y, dur, tam, espera = 0) { efectos.push({ tipo, x, yM: y - J.mundo.avance, t0: performance.now() + espera, dur, tam }); }
  function pintarEfectos(ahora) {
    for (let i = efectos.length - 1; i >= 0; i--) {
      const e = efectos[i], k = (ahora - e.t0) / e.dur;
      if (k >= 1) { efectos.splice(i, 1); continue; }
      if (k < 0) continue;
      const y = e.yM + J.mundo.avance, cuadro = Math.min(3, Math.floor(k * 4));
      if (e.tipo === "chispa" && hay("chispa")) ctx.drawImage(img.chispa, cuadro * 128, 0, 128, 128, e.x - e.tam / 2, y - e.tam / 2, e.tam, e.tam);
      if (e.tipo === "polvo" && hay("polvo")) ctx.drawImage(img.polvo, cuadro * 256, 0, 256, 256, e.x - e.tam / 2, y - e.tam * 0.62 - k * 14, e.tam, e.tam);
      if (e.tipo === "onda") { // la onda del golpe grande: un aro blanco con filo de tinta que se abre a ras del suelo
        const r = e.tam * (0.15 + 0.85 * suave(k));
        ctx.save();
        ctx.globalAlpha = 0.9 * (1 - k); ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3 + 12 * (1 - k);
        ctx.beginPath(); ctx.ellipse(e.x, y, r, r * 0.2, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 0.6 * (1 - k); ctx.strokeStyle = C.tinta; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(e.x, y, r * 1.07, r * 0.22, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
      if (e.tipo === "casco") { // un cascote: sale disparado, gira y cae
        const t = k * e.dur / 1000, px = e.x + e.vx * t, py = y + e.vy * t + 1300 * t * t;
        ctx.save();
        ctx.globalAlpha = 1 - k * k; ctx.translate(px, py); ctx.rotate(e.giro * t);
        ctx.fillStyle = e.color; ctx.fillRect(-e.tam / 2, -e.tam * 0.35, e.tam, e.tam * 0.7);
        ctx.strokeStyle = C.tinta; ctx.lineWidth = 2; ctx.strokeRect(-e.tam / 2, -e.tam * 0.35, e.tam, e.tam * 0.7);
        ctx.restore();
      }
    }
  }
  // lo que cambió desde el cuadro anterior: de ahí salen los efectos
  const visto = { masas: null, fusionadas: new WeakSet(), estado: "espera" };
  function observar() {
    const p = J.partida;
    if (J.masas !== visto.masas) { // reiniciar(): nivel nuevo, o el mismo otra vez
      visto.masas = J.masas; visto.fusionadas = new WeakSet(); visto.estado = p.estado;
      variantesCarga = [0]; efectos.length = 0; chispas.length = 0; uniones.length = 0; motas.length = 0;
      CAIDA.pico = 0; CAIDA.antes = 0; CAIDA.golpe = null;
    }
    for (const m of J.masas) if (m.fusionada && !visto.fusionadas.has(m)) {
      visto.fusionadas.add(m);
      variantesCarga.push(numero(m));
      const c = costuras.get(m);
      if (c) unir(c);
    }
    if (p.estado !== visto.estado) {
      const bs = J.bloques(), fondo = Math.max(...bs.map((k) => k.bot));
      if (p.estado === "ganado" || (p.estado === "perdido" && !/plazo|tiempo/i.test(p.motivo))) {
        // el golpe de la llegada, según el nivel más alto de la caída (1 rebote · 2 polvo · 3 el grande); sin caída, el polvo de siempre
        if (CAIDA.pico >= 1) impactoCaida(CAIDA.pico, performance.now());
        else bs.filter((k) => k.bot > fondo - 1).forEach((k, i) => {
          efecto("polvo", CARRIL_X(k.col) + 40, fondo, 520, 130, i * 40);
          efecto("polvo", CARRIL_X(k.col) + COL - 40, fondo, 520, 130, 60 + i * 40);
        });
        CAIDA.pico = 0; CAIDA.antes = 0;
      }
      visto.estado = p.estado;
    }
  }

  // ---------- rótulos (sin letras: #44, el texto vive en la interfaz HTML) ----------
  // el plazo del bloque más urgente: una luz translúcida que baja desde el borde de arriba. Empieza verde y, mientras se
  // agota, pasa por amarillo a rojo; un filo en el borde se encoge hacia el centro con lo que queda. Bajo el 20 %, todo el
  // marco del juego se tiñe de rojo y late, más rápido cuanto menos queda.
  const VERDE = [61, 220, 120], AMARILLO = [255, 214, 40], ROJO = [255, 59, 48];
  const tono3 = (k) => { // k: lo que queda (1 → 0)
    const [a, b, q] = k > 0.5 ? [AMARILLO, VERDE, (k - 0.5) / 0.5] : [ROJO, AMARILLO, k / 0.5];
    return a.map((v, i) => Math.round(v + (b[i] - v) * q)).join(",");
  };
  let plazoVisto = 0; // para que la luz entre y salga suave
  let kVisto = 1;     // lo que muestra la barra: baja al instante y, cuando ganas tiempo, sube en un momento
  function reloj(ahora) {
    const T = J.tiempo(), hayPlazo = J.partida.estado === "juego" && Number.isFinite(T) && T > 0; // sin plazo (accesibilidad): sin raya
    const urgente = hayPlazo ? J.masas.filter((m) => m.vista && !m.fusionada && Number.isFinite(m.reloj)).sort((a, b) => a.reloj - b.reloj)[0] : null;
    plazoVisto += ((urgente ? 1 : 0) - plazoVisto) * 0.12;
    if (!urgente && plazoVisto < 0.01) return;
    const real = urgente ? Math.max(0, Math.min(1, urgente.reloj / T)) : 1;
    kVisto = real < kVisto ? real : kVisto + (real - kVisto) * 0.16;
    const k = kVisto, col = tono3(k), v = plazoVisto;
    ctx.save();
    // sin la luz translúcida que bajaba del borde (#49): queda solo la raya de color, centrada, con lo que queda
    const tb = (ahora - (J.partida.bono || -1e9)) / 1000, bono = tb < 0.6 ? 1 - tb / 0.6 : 0; // al enganchar una pieza (+20 %)
    // daltónico: la raya es más alta y su trama dice la urgencia sin el color (lisa con más de la mitad, rayas
    // abiertas hasta el 20 %, cerradas por debajo), con un filo de tinta abajo
    const dalt = A.daltonico, largo = W * k, alto = (dalt ? 16 : 10) + 8 * bono, x = (W - largo) / 2;
    ctx.fillStyle = `rgba(${col},${0.95 * v})`; ctx.fillRect(x, 0, largo, alto);
    if (bono > 0) { // destello blanco que se apaga
      ctx.fillStyle = `rgba(255,255,255,${0.85 * bono * v})`; ctx.fillRect(x, 0, largo, alto);
    }
    if (dalt && largo > 1) {
      ctx.globalAlpha = v;
      if (k <= 0.5) {
        const paso = k <= 0.2 ? 11 : 24;
        ctx.save(); ctx.beginPath(); ctx.rect(x, 0, largo, alto); ctx.clip();
        ctx.strokeStyle = C.tinta; ctx.lineWidth = 3.5; ctx.beginPath();
        for (let xr = Math.floor((x - alto) / paso) * paso; xr < x + largo + alto; xr += paso) { ctx.moveTo(xr, alto); ctx.lineTo(xr + alto, 0); }
        ctx.stroke(); ctx.restore();
      }
      ctx.fillStyle = C.tinta; ctx.fillRect(x, alto, largo, 3);
      ctx.globalAlpha = 1;
    }
    if (k < 0.2 && urgente) { // urgencia: el marco rojo late (a lo sumo 2,5 veces por segundo; sin movimiento, quieto)
      const late = A.sinMovimiento ? 0.6 : 0.5 + 0.5 * Math.sin(ahora / 1000 * Math.PI * 2 * (1.6 + 0.9 * (0.2 - k) / 0.2));
      const entra = Math.min(1, (0.2 - k) / 0.04), a = (0.14 + 0.16 * late) * entra, ancho = 90; // ligero
      const lados = [[0, 0, W, ancho, 0, 0, 0, ancho], [0, H - ancho, W, ancho, 0, H, 0, H - ancho],
        [0, 0, ancho, H, 0, 0, ancho, 0], [W - ancho, 0, ancho, H, W, 0, W - ancho, 0]];
      for (const [x, y, w, h, x0, y0, x1, y1] of lados) {
        const lg = ctx.createLinearGradient(x0, y0, x1, y1);
        lg.addColorStop(0, `rgba(255,40,30,${a})`); lg.addColorStop(1, "rgba(255,40,30,0)");
        ctx.fillStyle = lg; ctx.fillRect(x, y, w, h);
      }
      if (dalt) { // y cuatro escuadras gruesas en las esquinas: la alerta se ve por su forma
        const L = 74, d = 22;
        ctx.globalAlpha = entra; ctx.lineCap = "square"; ctx.lineJoin = "miter";
        for (const [color, grosor] of [[C.tinta, 15], [C.alerta, 7]]) {
          ctx.strokeStyle = color; ctx.lineWidth = grosor; ctx.beginPath();
          for (const [cx, cy, sx, sy] of [[d, d, 1, 1], [W - d, d, -1, 1], [d, H - d, 1, -1], [W - d, H - d, -1, -1]]) {
            ctx.moveTo(cx + sx * L, cy); ctx.lineTo(cx, cy); ctx.lineTo(cx, cy + sy * L);
          }
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }
  // sin texto de apoyo (#44): ni «Piso», ni instrucciones, ni «Perdiste», ni «¡Encajó!», ni «Toca para…». Solo imagen.
  function rotulos(ahora) {
    const p = J.partida;
    if (p.estado === "perdido") { // un velo rojo que entra de golpe y se queda tenue hasta que el nivel vuelve a empezar
      const t = (ahora - p.desde) / 1000;
      // al no encajar (29 nov 2026) el velo queda más leve: el rojo que importa es el de lo que no casa (marcarNoEncaja)
      const base = J.noEncaja && J.noEncaja() ? 0.1 : 0.24;
      const a = A.sinMovimiento ? base : base + 0.22 * Math.max(0, 1 - t / 0.4); // un solo destello (WCAG 2.3.1)
      ctx.save();
      ctx.fillStyle = `rgba(225,38,48,${a.toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
      const borde = ctx.createRadialGradient(W / 2, H / 2, H * 0.28, W / 2, H / 2, H * 0.72); // los bordes, más rojos
      borde.addColorStop(0, "rgba(200,20,36,0)");
      borde.addColorStop(1, `rgba(200,20,36,${(a * 1.1).toFixed(3)})`);
      ctx.fillStyle = borde;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    else if (p.estado === "ganado") {
      const t = (ahora - p.desde) / 1000;
      const CY = 410; // centro de las líneas de enfoque
      if (hay("impacto") && t < 0.8 && !A.sinMovimiento) { // líneas de enfoque que se apagan (sin movimiento, no salen)
        ctx.save(); ctx.globalAlpha = 0.85 * (1 - t / 0.8);
        ctx.drawImage(img.impacto, W / 2 - 720, CY - 720, 1440, 1440);
        ctx.restore();
      }
      // sin estrella (#47): el encaje lo dicen el parpadeo de la carga, las líneas de enfoque y el sonido
    }
    if (pendientes > 0) { // cargando: una raya fina abajo, sin números
      ctx.fillStyle = "rgba(20,22,46,.5)"; ctx.fillRect(W * 0.2, H - 72, W * 0.6, 6);
      ctx.fillStyle = C.marca; ctx.fillRect(W * 0.2, H - 72, W * 0.6 * (1 - pendientes / total), 6);
    }
  }

  // ---------- el cuadro ----------
  function pintor() {
    const { partida, mundo } = J;
    const ahora = performance.now();
    const vdy = Math.round(vistaDy()); // mirar el mapa: el mundo entero se corre vdy hacia abajo; el cielo, menos
    leerAcc();
    observar();
    ctx.save();
    const fuf = partida.estado === "juego" ? Math.max(0, Math.min(1, (-mundo.vel - 150) / 900)) : 0;
    // los niveles de la caída: k2 y k3 entran suaves al pasar cada umbral; al frenar en seco en plena partida, el golpe
    const cae = partida.estado === "juego" ? Math.max(0, -mundo.vel) : 0;
    const k2 = A.sinMovimiento ? 0 : entre(cae, VN[0] - 150, VN[0] + 250), k3 = A.sinMovimiento ? 0 : entre(cae, VN[1] - 150, VN[1] + 300);
    if (partida.estado === "juego") {
      if (cae > 150) CAIDA.pico = Math.max(CAIDA.pico, nivelDe(cae));
      else if (CAIDA.antes > 260 && cae < 60 && CAIDA.pico >= 1) { impactoCaida(CAIDA.pico, ahora); CAIDA.pico = 0; } // cayó sobre un bloque
      else if (cae < 60) CAIDA.pico = 0;
      CAIDA.antes = cae;
    }
    if (CAIDA.golpe && ahora - CAIDA.golpe.t0 > 1200) CAIDA.golpe = null;
    cielo(vdy);
    nubes(ahora, vdy);
    ciudad(vdy);
    if (!A.sinMovimiento) { // sin movimiento: ni temblor al caer rápido ni golpe al quedar unidos
      if (fuf > 0.5) ctx.translate((Math.random() - 0.5) * (6 * fuf + 9 * k3), (Math.random() - 0.5) * (4 * fuf + 6 * k3)); // temblor
      sacudidaCaida(ahora);
      const tg = (ahora - golpeUnion) / 1000;
      if (tg < 0.2) ctx.translate(0, 7 * (1 - tg / 0.2) * Math.sin(tg * 75)); // golpe seco al quedar unidos
    }
    mastil(vdy);
    if (k3 > 0.01 && hay("mastil")) { // nivel 3: el mástil desenfocado (copias corridas hacia arriba y hacia abajo)
      ctx.save();
      for (let i = 1; i <= 5; i++) { ctx.globalAlpha = 0.3 * k3 * (1 - i / 6); mastil(vdy + i * 22); mastil(vdy - i * 22); }
      ctx.restore();
    }
    if (!A.sinMovimiento) { lineasCaida(fuf, ahora); rayasVigas(k2, ahora); rafagas(k3, ahora); }
    ctx.translate(0, vdy);

    const my = Math.round(J.moldeY());
    const T = my + vdy < H + 40 ? ctx.getTransform() : null; // el edificio, guardado aparte (obraLista)
    const obra = T ? obraLista(my, Math.max(0, -vdy), T.a) : null;
    if (obra) ponerObra(obra.fondo, T, my);

    const carga = armarCarga();
    aparejos(carga, ahora);
    // bloques colgados: los que están encima de tu carga, en su columna, van después (su frente tapa la cara de
    // arriba de la carga), y también la mitad que baja sobre su pareja (◥ ◤ ∩ ▼: tapa la diagonal, el domo o la V de la
    // otra mitad mientras casan); los demás, antes. Entre ellos, de abajo hacia arriba.
    const antes = [], despues = [];
    const casa = (k, m) => FO.pareja(k.tipo, m.tipo) && FO.entra(m.tipo) > 0 && m.y < k.bot - 1 && m.y + m.h > k.top + 1;
    for (const m of J.masas) {
      if (m.fusionada || m.y + vdy > H + 20 || m.y + m.h + vdy < -40) continue;
      const encima = carga.bs.some((k) => k.col === m.col && (m.y + m.h <= k.top + 1 || casa(k, m)));
      (encima ? despues : antes).push(m);
    }
    antes.sort((a, b) => b.y - a.y).forEach(pintarMasa);
    halo(carga, ahora); // detrás de la carga: solo asoma el borde
    caraCaja = retratoVivo() ? null : frenteConCara(carga); // con el retrato en pantalla (la bienvenida), la cara es suya
    pintarPies(caraCaja); // detrás del bloque: la cadera queda tapada
    pintarSolido(carga, MAT.carga, carga.ancla, carga.variantes);
    if (redCarga) red(...redCarga);
    pintarCara(caraCaja); caraCaja = null;
    if (J.jug.destello > 0) { // al enganchar un bloque, tu carga da un destello (sin movimiento, apenas un brillo)
      ctx.save(); ctx.globalAlpha = (A.sinMovimiento ? 0.2 : 0.55) * Math.min(1, J.jug.destello / 0.3); ctx.fillStyle = "#ffffff"; ctx.fill(carga.frente); ctx.restore();
    }
    if (obra) { retocarBorde(obra.m, my, carga); ponerObra(obra.frente, T, my); }
    exito(carga, ahora);
    despues.sort((a, b) => b.y - a.y).forEach(pintarMasa);
    soldaduras(carga, ahora); // la luz entre los bloques que se están uniendo
    pintarEfectos(ahora);
    destelloCaida(ahora);
    pintarChispas(ahora);
    pintarUniones(ahora);
    if (partida.estado === "perdido") marcarNoEncaja(ahora, carga); // lo que no casó, en rojo, con la escena quieta
    const menuAbierto = !J.director && !!(J.menu && J.menu.abierto);
    if (!menuAbierto) { numerarRuta(vdy); marcarPista(ahora, vdy); } // #64: el bloque que toca coger (con el menú abierto lo pinta el menú)
    resaltar(carga, obra && obra.m, my, ahora);
    ctx.restore();

    reloj(ahora);
    rotulos(ahora);
    if (!J.director && J.menu) menu(ahora); // con director, la pausa y su menú son de la interfaz HTML
  }
  // lo que hay bajo el puntero (J.bajoPuntero) late con un filo de luz suave: un bloque colgado, tu carga, tu gancho o el hueco
  // obra: el edificio guardado (en sus coordenadas; su azotea va en my del mundo). Sin movimiento, el filo no late.
  function resaltar(carga, obra, my, ahora) {
    const b = J.bajoPuntero ? J.bajoPuntero() : null;
    if (!b) return;
    const k = A.sinMovimiento ? 0.8 : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(ahora / 1000 * Math.PI * 2 * 1.1));
    let trazo = null, relleno = null, ox = 0, oy = 0; // (ox, oy): dónde va el (0, 0) de lo resaltado
    if (b.tipo === "masa" && J.masas[b.i]) {
      const m = J.masas[b.i], s = m.fusionada ? carga : masaLocal(m);
      if (!m.fusionada) [ox, oy] = esquinaMasa(m);
      trazo = silueta(s); relleno = s.frente;
    } else if (b.tipo === "carga") { trazo = silueta(carga); relleno = carga.frente; }
    else if (b.tipo === "gancho" && ganchoCarga) {
      const g = ganchoCarga;
      trazo = new Path2D(); trazo.ellipse(g.cx, g.gy - 40 * g.e, 42 * g.e, 60 * g.e, 0, 0, Math.PI * 2);
    } else if (b.tipo === "hueco" && obra) {
      if (!obra.resalte) { // el contorno y la boca de arriba, una vez por edificio
        obra.resalte = new Path2D(obra.contorno);
        for (const e of obra.bdH.top) if (Math.abs(e.k) < EPS) { obra.resalte.moveTo(e.a, e.k); obra.resalte.lineTo(e.b, e.k); }
      }
      trazo = obra.resalte; relleno = obra.boca; oy = my;
    }
    if (!trazo) return;
    ctx.save();
    ctx.translate(ox, oy);
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.globalCompositeOperation = "lighter";
    if (relleno) { ctx.globalAlpha = 0.07 * k; ctx.fillStyle = "#FFFFFF"; ctx.fill(relleno); }
    ctx.strokeStyle = "#FFF1C2";
    for (const [ancho, alfa] of [[15, 0.1], [6, 0.26]]) { ctx.globalAlpha = alfa * k; ctx.lineWidth = ancho; ctx.stroke(trazo); }
    ctx.restore();
  }
  // ---------- #57: la flechita de pausa y su menú (sin texto: la figura y un botón de recomenzar) ----------
  const suave = (k) => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);
  function chevron(x, y, abajo, alfa) {
    const d = abajo ? 1 : -1;
    ctx.save(); ctx.globalAlpha = alfa; ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (const [color, ancho] of [[C.tinta, 13], ["#FFFFFF", 6]]) {
      ctx.strokeStyle = color; ctx.lineWidth = ancho;
      ctx.beginPath(); ctx.moveTo(x - 22, y - 7 * d); ctx.lineTo(x, y + 9 * d); ctx.lineTo(x + 22, y - 7 * d); ctx.stroke();
    }
    ctx.restore();
  }
  // la forma que hay que armar: tus bloques en naranja, sobre las tres columnas.
  // #64: con pistas, la figura cuenta el plan: naranja lo que ya cuelga de ti (tu bloque y los pasos enseñados), gris lo que
  // falta, y cada paso enseñado lleva la flechita del lado por donde se coge. El que toca coger titila; la solución los va
  // poniendo uno a uno, en orden, y vuelve a empezar.
  const latido = (ahora) => 0.5 + 0.5 * Math.sin(ahora / 1000 * Math.PI * 2 * 1.6);
  function medidaFigura(alto = 290) { // cabe en «alto» u de alto (cada celda, a lo sumo 112 u de ancho)
    const fig = J.figura(), filas = Math.max(1, ...fig.map((c) => c.dy / UNI + 1));
    const g = 10, h = Math.min(Math.round(112 * UNI / ANCHO), (alto - (filas - 1) * g) / filas), w = h * ANCHO / UNI;
    return { fig, filas, g, h, w };
  }
  function figuraMenu(cx, cy, ahora, alto = 290) {
    const { fig, filas, g, h, w } = medidaFigura(alto);
    const x0 = cx - (3 * w + 2 * g) / 2;
    const y0 = cy - (filas * h + (filas - 1) * g) / 2;
    for (let f = 0; f < filas; f++) for (let c = 0; c < 3; c++) { // las celdas posibles, apenas marcadas
      ctx.fillStyle = "rgba(255,255,255,.06)"; ctx.fillRect(x0 + c * (w + g), y0 + f * (h + g), w, h);
    }
    // la secuencia se repite: tu bloque solo, luego cada paso enseñado (cada 0,7 s, con su flechita) y una pausa al final.
    // Solo lleva flechita el último que entró: con todas a la vez, los niveles grandes no se leen.
    const a = (J.ruta && J.ruta()) || (J.ayuda && J.ayuda()) || {}, sol = a.sol, plan = !!sol && a.vistos > 0, lim = plan ? (a.todo ? sol.pasos.length : a.vistos) : 0;
    let hasta = lim, nuevo = -1, tn = 1; // pasos puestos · el último que entró · hace cuánto entró (s)
    if (plan) {
      const PASO = 0.7, t = (ahora - a.desde) / 1000, ciclo = (lim + 3) * PASO, k = Math.floor((t % ciclo) / PASO);
      hasta = Math.min(lim, k); nuevo = hasta - 1; tn = k <= lim ? (t % ciclo) - k * PASO : 1;
    }
    const actual = plan && J.pistaActual ? J.pistaActual() : null;
    const llave = (col, fila, tipo) => `${col},${fila},${tipo || "caja"}`;
    const quien = new Map(); // celda del hueco → número de paso (−1: tu bloque al empezar)
    if (plan) { quien.set(llave(...sol.inicio), -1); sol.pasos.forEach((p, k) => quien.set(llave(...p.celda), k)); }
    const late = A.sinMovimiento ? 1 : latido(ahora), flechas = []; // sin movimiento: ni titila ni salta
    ctx.lineJoin = "round";
    for (const c of fig) {
      const x = x0 + c.col * (w + g), y = y0 + (c.dy / UNI) * (h + g);
      const k = plan ? quien.get(llave(c.col, c.dy / UNI, c.tipo)) : -1;
      const puesto = k === -1 || (k !== undefined && k < hasta);
      ctx.save();
      if (plan && k === nuevo && tn < 0.35 && !A.sinMovimiento) { // el que acaba de entrar, con un saltito
        const e = 1 + 0.22 * (1 - suave(tn / 0.35));
        ctx.translate(x + w / 2, y + h / 2); ctx.scale(e, e); ctx.translate(-x - w / 2, -y - h / 2);
      }
      ctx.beginPath(); poligono(ctx, FO.puntos(c.tipo, x, y, w, h)); // su silueta, del registro
      ctx.globalAlpha = puesto ? 1 : 0.4;
      ctx.fillStyle = puesto ? C.carga : C.suelto; ctx.fill();
      ctx.globalAlpha = 1;
      if (puesto && A.daltonico) { // daltónico: lo tuyo lleva su franja de seguridad, como tu carga (no solo el naranja)
        const b0 = y + h * 0.6, b1 = y + h * 0.82, paso = Math.max(10, h * 0.2);
        ctx.save(); ctx.clip();
        ctx.fillStyle = C.franja; ctx.fillRect(x, b0, w, b1 - b0);
        ctx.fillStyle = C.tinta; ctx.beginPath();
        for (let xr = x - (b1 - b0); xr < x + w; xr += paso) { ctx.moveTo(xr, b1); ctx.lineTo(xr + paso / 2, b1); ctx.lineTo(xr + paso / 2 + (b1 - b0), b0); ctx.lineTo(xr + (b1 - b0), b0); ctx.closePath(); }
        ctx.fill(); ctx.restore();
        ctx.beginPath(); poligono(ctx, FO.puntos(c.tipo, x, y, w, h));
      }
      ctx.strokeStyle = C.tinta; ctx.lineWidth = 4 * grueso(); ctx.stroke();
      if (actual && k === actual.k) { // el que toca coger: titila (con daltónico, además punteado en tinta, como en el mundo)
        ctx.strokeStyle = C.marca;
        for (const [ancho, alfa] of [[18, 0.25], [8, 1]]) { ctx.globalAlpha = alfa * (0.25 + 0.75 * late); ctx.lineWidth = ancho; ctx.stroke(); }
        if (A.daltonico) { ctx.globalAlpha = 1; ctx.setLineDash([12, 8]); ctx.strokeStyle = C.tinta; ctx.lineWidth = 3.5; ctx.stroke(); }
      }
      ctx.restore();
      if (plan && nuevo >= 0 && k === nuevo) flechas.push([k, c.tipo, x, y]);
    }
    for (const [k, tipo, x, y] of flechas) // la flechita, encima de todo
      flechaLado(sol.pasos[k].desde, tipo, x, y, w, h, 26 + 6 * Math.max(0, 1 - tn / 0.35), 1);
  }
  // una flechita amarilla con borde de tinta: la punta en (x, y), apuntando hacia (dx, dy)
  function flechita(x, y, dx, dy, s, alfa = 1) {
    const px = -dy * s * 0.72, py = dx * s * 0.72, bx = x - dx * s, by = y - dy * s;
    ctx.save(); ctx.globalAlpha = alfa; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(bx + px, by + py); ctx.lineTo(bx - px, by - py); ctx.closePath();
    ctx.lineWidth = Math.max(4, s * 0.2); ctx.strokeStyle = C.tinta; ctx.stroke();
    ctx.fillStyle = C.marca; ctx.fill();
    ctx.restore();
  }
  // de qué lado se coge (desde = dónde queda tu carga): abajo → subes hacia él; arriba → caes sobre él; izq / der → pasas a su lado
  const LADOS = { abajo: [0, -1], arriba: [0, 1], izq: [1, 0], der: [-1, 0] };
  // la flechita en el borde de la caja (x, y, w, h) por el lado «desde», apuntando hacia dentro (entra «dentro» × s; si es
  // negativo, se queda afuera). Va a la altura (o al través) del centro de su forma: las dos mitades de un cubo no se tapan.
  function flechaLado(desde, tipo, x, y, w, h, s, alfa, dentro = 0.3) {
    const d = LADOS[desde];
    if (!d) return;
    const [fx, fy] = forma(tipo).centro;
    const ex = d[0] === 0 ? x + w * fx : d[0] > 0 ? x : x + w;
    const ey = d[1] === 0 ? y + h * fy : d[1] > 0 ? y : y + h;
    flechita(ex + d[0] * s * dentro, ey + d[1] * s * dentro, d[0], d[1], s, alfa);
  }
  // ---------- al no encajar: lo que no casa, en rojo (pedido del usuario, 29 nov 2026) ----------
  // J.noEncaja() dice, con la escena quieta, cada bloque de tu carga donde cayó (ok: ocupa una celda del hueco con su misma
  // forma) y cada celda del hueco (ok: quedó llena). Lo que sobra o quedó mal: relleno rojo, borde rojo con filo de tinta y
  // una ✕ blanca; lo que faltó llenar: trama roja en diagonal y borde rojo punteado. Lo que sí casó se queda como está.
  // Daltónico o contraste: trazos más gruesos y trama más tupida (la ✕ y la trama lo dicen sin el color). Entra en 0,15 s
  // (sin movimiento, de una vez) y se queda quieto, sin parpadeos.
  function marcarNoEncaja(ahora, carga) {
    const d = J.noEncaja ? J.noEncaja() : null;
    if (!d) return;
    const t = (ahora - J.partida.desde) / 1000, g = grueso() * (A.daltonico ? 1.25 : 1);
    const camino = (q) => { const c = new Path2D(); c.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) c.lineTo(q[i][0], q[i][1]); c.closePath(); return c; };
    ctx.save();
    ctx.globalAlpha = A.sinMovimiento ? 1 : Math.min(1, t / 0.15);
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    for (const c of d.huecos) { // lo que faltó llenar
      if (c.ok) continue;
      const x = CARRIL_X(c.col) + MARGEN, y = c.y, sil = camino(FO.puntos(c.tipo, x, y, ANCHO, c.h));
      ctx.save(); ctx.clip(sil);
      ctx.fillStyle = "rgba(255,77,61,0.24)"; ctx.fillRect(x, y, ANCHO, c.h);
      ctx.strokeStyle = C.alerta; ctx.lineWidth = 5 * g; ctx.beginPath();
      const paso = A.daltonico || A.contraste ? 22 : 30;
      for (let s = -c.h; s < ANCHO + c.h; s += paso) { ctx.moveTo(x + s, y + c.h); ctx.lineTo(x + s + c.h, y); }
      ctx.stroke(); ctx.restore();
      ctx.setLineDash([18 * g, 11 * g]); ctx.strokeStyle = C.alerta; ctx.lineWidth = 7 * g; ctx.stroke(sil); ctx.setLineDash([]);
    }
    for (const b of d.bloques) { // lo que sobra o quedó mal
      if (b.ok) continue;
      const x = CARRIL_X(b.col) + carga.ox + MARGEN, y = b.top, h = b.bot - b.top, sil = camino(FO.puntos(b.tipo, x, y, ANCHO, h));
      ctx.fillStyle = "rgba(255,59,48,0.5)"; ctx.fill(sil);
      ctx.strokeStyle = C.tinta; ctx.lineWidth = 12 * g; ctx.stroke(sil);
      ctx.strokeStyle = C.alerta; ctx.lineWidth = 6 * g; ctx.stroke(sil);
      const f = (FO.de && FO.de(b.tipo).centro) || [0.5, 0.5], cx = x + ANCHO * f[0], cy = y + h * f[1], r = Math.min(ANCHO, h) * 0.18;
      for (const [color, ancho] of [[C.tinta, 17 * g], ["#ffffff", 8 * g]]) { // la ✕
        ctx.strokeStyle = color; ctx.lineWidth = ancho; ctx.beginPath();
        ctx.moveTo(cx - r, cy - r); ctx.lineTo(cx + r, cy + r); ctx.moveTo(cx + r, cy - r); ctx.lineTo(cx - r, cy + r);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  // en el mundo: el bloque que toca coger titila y una flechita, del lado por donde se coge, va y viene. Si no está a la
  // vista, una flecha en el borde de la pantalla, sobre su columna, dice por dónde viene.
  // vdy: la vista corrida (el contexto ya viene corrido; las flechas del borde se quedan en el borde de la pantalla)
  // Accesibilidad: sin movimiento, ni titila ni la flechita va y viene; con daltónico, un punteado de tinta encima (el halo
  // de «encaja» va entero: se distinguen por el trazo); con contraste, más ancha, más viva y con su filo de tinta.
  // el orden en que se recoge cada bloque (pedido del usuario, 29 nov 2026; solo Muy fácil y Fácil, J.ruta().numeros): su número,
  // chico y sutil, en una chapa de tinta en el centro de su forma. Ni al ganar ni al perder, ni fuera de la pantalla.
  function numerarRuta(vdy = 0) {
    const r = J.ruta ? J.ruta() : null;
    if (!r || !r.numeros || !r.sol || J.partida.estado === "ganado" || J.partida.estado === "perdido") return;
    ctx.save();
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    r.sol.pasos.forEach((paso, k) => {
      const m = J.masas[paso.m];
      if (!m || m.fusionada) return;
      const [x0, y] = esquinaMasa(m);
      if (y + m.h + vdy < 0 || y + vdy > H) return;
      const f = (FO.de && FO.de(m.tipo).centro) || [0.5, 0.5], cx = x0 + ANCHO * f[0], cy = y + m.h * f[1];
      const rad = A.contraste ? 30 : 25, txt = String(k + 1);
      ctx.globalAlpha = A.contraste ? 0.95 : 0.8;
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fillStyle = C.tinta; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = C.marca; ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.font = `400 ${txt.length > 1 ? 26 : 32}px "Black Ops One", "Russo One", sans-serif`;
      ctx.fillStyle = C.marca; ctx.fillText(txt, cx, cy + 2);
    });
    ctx.restore();
  }
  function marcarPista(ahora, vdy = 0) {
    const p = J.pistaActual ? J.pistaActual() : null;
    // ni al ganar ni al perder: sobre el fallo queda solo el rojo de lo que no casó; al recomenzar vuelve (en Muy fácil,
    // con el paso que el fallo enseñó gratis)
    if (!p || !p.m || J.partida.estado === "ganado" || J.partida.estado === "perdido") return;
    const m = p.m, late = A.sinMovimiento ? 1 : latido(ahora), [x0, y] = esquinaMasa(m);
    // el «cómo» de la pista (auditoría de diseño): si tu caja no está en la columna desde la que se coge este bloque, una flechita
    // junto a tu carga señala hacia ella. En los pasos de «caer encima» solo cuando el bloque ya quedó por debajo (antes hay que
    // dejarlo pasar por otra columna).
    const cs = p.paso.carril, deArriba = p.paso.como === "abajo" || p.paso.como === "anidarAbajo";
    if (Number.isInteger(cs) && cs !== J.jug.carril && J.partida.estado !== "perdido"
      && (!deArriba || m.y >= J.jugY() + Math.max(...J.pieza.map((b) => b.dy + b.h)) - 1)) {
      const d = cs > J.jug.carril ? 1 : -1, ox = J.jug.x - CARRIL_X(J.jug.carril), xs = J.bloques().map((k) => CARRIL_X(k.col) + ox);
      const borde = d > 0 ? Math.max(...xs) + COL : Math.min(...xs), vaiven = A.sinMovimiento ? 0 : 9 * Math.sin(ahora / 160);
      flechita(borde + d * (40 + vaiven), J.jugY() + UNI / 2, d, 0, A.contraste ? 40 : 34, 0.55 + 0.45 * late);
    }
    if (y + m.h + vdy < 40 || y + vdy > H - 90) {
      const arriba = y + m.h + vdy < 40;
      flechita(CARRIL_X(m.col) + COL / 2, (arriba ? 46 : H - 104) - vdy, 0, arriba ? -1 : 1, A.contraste ? 40 : 34, 0.35 + 0.65 * late);
      return;
    }
    const sil = silueta(masaLocal(m)); // toda la pieza: frente, caras rectas, sesgadas y curvas
    const vivo = A.contraste ? 0.6 + 0.4 * late : 0.25 + 0.75 * late;
    ctx.save(); ctx.translate(x0, y); ctx.lineJoin = "round";
    for (const [ancho, alfa] of A.contraste ? [[38, 0.24], [24, 0.45], [11, 1]] : [[28, 0.16], [17, 0.3], [8, 1]]) {
      if (ancho === 11) { ctx.globalAlpha = vivo; ctx.strokeStyle = C.tinta; ctx.lineWidth = 17; ctx.stroke(sil); } // contraste: filo de tinta
      ctx.strokeStyle = C.marca; ctx.globalAlpha = alfa * vivo; ctx.lineWidth = ancho;
      ctx.stroke(sil);
    }
    if (A.daltonico) { ctx.globalAlpha = 1; ctx.setLineDash([18, 12]); ctx.strokeStyle = C.tinta; ctx.lineWidth = 4; ctx.stroke(sil); }
    ctx.restore();
    if (m.toca) return; // ya se tocan: la flechita se quita y quedan las chispas
    const va = A.sinMovimiento ? -0.3 : -0.3 + 0.14 * Math.sin(ahora / 150);
    flechaLado(p.paso.desde, m.tipo, x0, y + PY, ANCHO + PX, m.h - PY, A.contraste ? 46 : 40, 0.55 + 0.45 * late, va);
  }
  function iconoPista(x, y, prendida) { // un bombillo: se prende cuando ya pediste alguna pista
    ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = C.marca; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(x, y - 7, 17, Math.PI * 0.78, Math.PI * 2.22); ctx.lineTo(x + 7, y + 13); ctx.lineTo(x - 7, y + 13); ctx.closePath();
    if (prendida) { ctx.fillStyle = C.marca; ctx.fill(); }
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 8, y + 22); ctx.lineTo(x + 8, y + 22); ctx.stroke(); // la rosca
    ctx.restore();
  }
  function iconoLlave(x, y) { // una llave: la solución
    ctx.save(); ctx.translate(x, y); ctx.rotate(-Math.PI / 4); ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.strokeStyle = C.marca; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(-13, 0, 11, 0, Math.PI * 2); ctx.stroke(); // el ojo
    ctx.beginPath(); ctx.moveTo(-2, 0); ctx.lineTo(25, 0); ctx.moveTo(15, 0); ctx.lineTo(15, 10); ctx.moveTo(24, 0); ctx.lineTo(24, 10); ctx.stroke(); // la caña y los dientes
    ctx.restore();
  }
  function botonAyuda(b, hay, nada, ahora, icono) { // sin solución guardada para este nivel queda apagado y, si lo tocas, tiembla
    const tn = (ahora - nada) / 1000, tiembla = tn < 0.4 && !A.sinMovimiento ? Math.sin(tn * 60) * 8 * (1 - tn / 0.4) : 0;
    ctx.save(); ctx.globalAlpha = hay ? 1 : 0.3; ctx.translate(tiembla, 0);
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fillStyle = "#2E3374"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "#5158AE"; ctx.stroke();
    icono(b.x, b.y);
    ctx.restore();
  }
  function iconoReinicio(x, y, r) {
    ctx.save(); ctx.lineCap = "round";
    ctx.strokeStyle = C.tinta; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(x, y, r, -Math.PI * 0.35, Math.PI * 1.45); ctx.stroke();
    const a = -Math.PI * 0.35, px = x + r * Math.cos(a), py = y + r * Math.sin(a); // la punta de la flecha, al final del arco
    ctx.fillStyle = C.tinta; ctx.beginPath();
    ctx.moveTo(px + 15, py - 4); ctx.lineTo(px - 9, py - 14); ctx.lineTo(px - 2, py + 13); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function menu(ahora) {
    const M = J.menu, t = (ahora - M.desde) / 1000;
    const k = M.abierto ? suave(t / 0.24) : 1 - suave(t / 0.18); // cuánto asoma el menú
    if (k <= 0.001) { // cerrado: la flechita titila al empezar y después casi no se nota
      const tc = (ahora - M.carga) / 1000, quieto = A.sinMovimiento; // sin movimiento: ni titila ni va y viene
      const alfa = tc < 3.2 ? (quieto ? 0.8 : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(tc * Math.PI * 2 * 1.6))) : 0.24 + 0.4 * Math.max(0, 1 - (tc - 3.2) / 0.6);
      chevron(J.FLECHA.x, J.FLECHA.y + (quieto || tc >= 3.2 ? 0 : 4 * Math.sin(ahora / 260)), false, alfa);
      return;
    }
    ctx.save();
    ctx.fillStyle = `rgba(14,16,38,${0.55 * k})`; ctx.fillRect(0, 0, W, H); // el juego queda detrás, en pausa
    const vdy = Math.round(vistaDy()); // la pista también se ve en pausa, por encima de la sombra
    ctx.save(); ctx.translate(0, vdy); marcarPista(ahora, vdy); ctx.restore();
    const top = H - M.alto * k, x0 = 26, ancho = W - 52;
    ctx.beginPath(); ctx.roundRect(x0, top, ancho, M.alto + 40, 40);
    ctx.fillStyle = "#1D2050"; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = "#3A3F86"; ctx.stroke();
    ctx.translate(0, top - (H - M.alto)); // lo de dentro sube con el panel
    chevron(J.flechaAbierta().x, J.flechaAbierta().y, true, 0.9);
    figuraMenu(W / 2, H - M.alto + 235, ahora);
    const b = J.BOTON_REINICIO;
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fillStyle = C.marca; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.tinta; ctx.stroke();
    iconoReinicio(b.x, b.y, 30);
    // #64: a los lados, la pista (bombillo) y la solución (llave); bajo la pista, un punto por paso y los ya enseñados en amarillo
    const a = J.ayuda(), bp = J.BOTON_PISTA;
    botonAyuda(bp, !!a.sol, a.nada, ahora, (x, y) => iconoPista(x, y, a.vistos > 0));
    botonAyuda(J.BOTON_SOLUCION, !!a.sol, a.nada, ahora, iconoLlave);
    if (a.sol) {
      const n = a.sol.pasos.length, paso = 13, px = bp.x - (n - 1) * paso / 2, py = bp.y + bp.r + 24;
      for (let k = 0; k < n; k++) {
        ctx.beginPath(); ctx.arc(px + k * paso, py, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = k < a.vistos ? C.marca : "rgba(255,255,255,.2)"; ctx.fill();
      }
    }
    ctx.restore();
  }

  // la figura del nivel con su pista o su solución (lo que el menú del lienzo enseña), en cualquier contexto 2D: la
  // interfaz la pone en su panel. Ocupa el rectángulo (0, 0, ancho, alto) del contexto, centrada y a escala, sin borrarlo
  // antes (quien llama limpia o pinta su fondo). ahora: el reloj de las animaciones (ms, como performance.now()).
  function pintarPlan(c2, ancho, alto, ahora = performance.now()) {
    if (!c2 || !(ancho > 0) || !(alto > 0) || !J.figura) return;
    leerAcc(); // la interfaz puede llamarla fuera del cuadro
    const antes = ctx;
    ctx = c2;
    try {
      const { filas, g, h, w } = medidaFigura(Infinity), borde = 32; // lo que asoman la flechita y el titilar
      const e = Math.min(ancho / (3 * w + 2 * g + 2 * borde), alto / (filas * h + (filas - 1) * g + 2 * borde));
      ctx.save();
      ctx.translate(ancho / 2, alto / 2); ctx.scale(e, e);
      figuraMenu(0, 0, ahora, Infinity);
      ctx.restore();
    } finally { ctx = antes; }
  }


  // ---------- el personaje fuera de la partida (la bienvenida) ----------
  // Tu bloque inicial con su gancho amarillo, su red, la cara y los piecitos, en cualquier contexto 2D: ocupa el rectángulo
  // (0, 0, ancho, alto) del contexto, centrado y a escala, con el cable saliendo por arriba; no borra antes (quien llama
  // limpia). Cuelga y se mece como un péndulo (sin movimiento: quieto). o.x, o.y: dónde está la esquina del lienzo en el
  // escenario y o.k: cuántas u del escenario mide un píxel suyo (para que los ojos sigan al puntero); o.emocion: la que
  // lleva mientras nada la cambie (J.cara.emocion(nombre, ms) le da otra un momento).
  const PERSONAJE = { ancho: ANCHO + PX + 48, arriba: 165, abajo: 200, vaiven: { a: 0.02, periodo: 3600, eje: 900 } };
  function cargaRetrato() {
    if (RETRATO.carga) return RETRATO.carga;
    const c = { col: 0, top: 0, bot: UNI, tipos: ["caja"], i: 0, cubo: true };
    return (RETRATO.carga = { celdas: [c], ox: -CARRIL_X(0) - MARGEN, variantes: [0], ancla: { x: -MARGEN, y: 0 }, ...solido([caja(0, 0, ANCHO, UNI)], [], []) });
  }
  function pintarPersonaje(c2, ancho, alto, o = {}) {
    if (!c2 || !(ancho > 0) || !(alto > 0)) return;
    leerAcc(); // la interfaz la llama fuera del cuadro
    const ahora = performance.now(), antes = ctx, susPiernas = piernas, suCadera = cadera;
    ctx = c2;
    piernas = RETRATO.piernas || (RETRATO.piernas = nuevasPiernas());
    cadera = RETRATO.cadera || (RETRATO.cadera = nuevaCadera());
    RETRATO.t = ahora; RETRATO.pintando = true; RETRATO.emocion = o.emocion || "neutra";
    RETRATO.en = Number.isFinite(o.k) ? (px, py) => ({ x: (o.x || 0) + px * o.k, y: (o.y || 0) + py * o.k }) : () => ({ x: -1e6, y: -1e6 });
    try {
      const carga = cargaRetrato(), am = amarre("caja"), g = gancho(0, ANCHO, 0, true, 0, am), V = PERSONAJE.vaiven;
      const e = Math.min(ancho / PERSONAJE.ancho, alto / (PERSONAJE.arriba + PERSONAJE.abajo));
      ctx.save();
      ctx.translate(ancho / 2, 0); ctx.scale(e, e); ctx.translate(-(ANCHO + PX) / 2, PERSONAJE.arriba);
      if (!A.sinMovimiento) { // el péndulo: gira en torno a un punto del cable, muy arriba
        ctx.translate(g.cx, -V.eje); ctx.rotate(V.a * Math.sin((ahora / V.periodo) * Math.PI * 2)); ctx.translate(-g.cx, V.eje);
      }
      ctx.strokeStyle = g.cuerda; ctx.lineWidth = 3; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(g.cx, -V.eje); ctx.lineTo(g.cx, g.gy - 86 * g.e); ctx.stroke(); // el cable, hasta fuera del lienzo
      aparejo(0, ANCHO, 0, am, true, 0);
      caraCaja = frenteConCara(carga);
      pintarPies(caraCaja);
      pintarSolido(carga, MAT.carga, carga.ancla, carga.variantes);
      red(0, ANCHO, 0, am, true, 0, carga);
      pintarCara(caraCaja);
      ctx.restore();
    } finally { caraCaja = null; RETRATO.pintando = false; ctx = antes; piernas = susPiernas; cadera = suCadera; }
  }
  if (J.cara) J.cara.retrato = pintarPersonaje;
  // los ojos sueltos (el logo de la bienvenida): solo la mirada y el parpadeo, pintados encima de los ojos dibujados de una
  // imagen para que el personaje del logo esté vivo. ojos: [{ x, y, r }] en píxeles del lienzo (r: radio exterior, con su
  // contorno); o.x, o.y, o.k: como en pintarPersonaje; o.parpado: el color del párpado (el del bloque de la imagen).
  function pintarOjos(c2, ojos, o = {}) {
    if (!c2 || !ojos || !ojos.length) return;
    leerAcc();
    const ahora = performance.now(), antes = ctx, color = PARPADO.color;
    ctx = c2;
    RETRATO.t = ahora; RETRATO.pintando = true; RETRATO.emocion = "neutra";
    RETRATO.en = Number.isFinite(o.k) ? (px, py) => ({ x: (o.x || 0) + px * o.k, y: (o.y || 0) + py * o.k }) : () => ({ x: -1e6, y: -1e6 });
    try {
      if (o.parpado) PARPADO.color = o.parpado;
      moverEmocion(ahora);
      moverMirada(ahora, enEscenario(ojos.reduce((s, p) => s + p.x, 0) / ojos.length, ojos.reduce((s, p) => s + p.y, 0) / ojos.length));
      const c = cierre(ahora);
      ojos.forEach((p, i) => {
        const k = p.r / CARA.ojo.r;
        ctx.save(); ctx.translate(p.x, p.y); ctx.scale(k, k);
        ojo(0, 0, i ? 1 : -1, NEUTRA, c);
        ctx.restore();
      });
    } finally { PARPADO.color = color; RETRATO.pintando = false; ctx = antes; }
  }
  if (J.cara) J.cara.ojos = pintarOjos;

  J.st.pintor = pintor;
  // gancho: tu gancho tal como salió en el último cuadro, en u del mundo (sin J.vista.dy): x del cable, y del fondo del gancho
  // y del amarre. Sirve al Motor para que el hover del gancho caiga donde se ve (con un ◢ solo, el cable va a 2/3 de la celda).
  window.PINTOR = {
    pintor, img, C, get pendientes() { return pendientes; }, efectos, pintarPlan, pintarPersonaje, pintarOjos, FORMAS: FO,
    get gancho() { return ganchoCarga ? { x: ganchoCarga.cx, y: ganchoCarga.gy, amarre: ganchoCarga.cy } : null; },
    get obras() { return OBRA.veces; }, // cuántas veces se ha rehecho el edificio guardado (para medir)
  };
})();
