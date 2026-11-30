// formas.js · Slapjam #3 · rama edificio. El registro de formas: la única fuente de verdad de cada pieza.
// Lo leen juego.js (reglas), pintor.js (dibujo), constructor.html (editor) y tools/resolver.mjs (jugador automático).
// Se carga antes que juego.js en el navegador (window.FORMAS) y con vm o import en Node (globalThis.FORMAS).
//
// Cada forma vive en UNA celda (el frente de un bloque: ANCHO × UNI u). Una celda admite una caja, una forma sola o las dos
// mitades de una pareja (juntas llenan la celda: un cubo).
//   simbolo  cómo se escribe en bitácoras y en la consola
//   caras    qué lados de la celda son una cara recta entera: solo por ahí se une a otra pieza (#59, #60)
//   pareja   la forma que completa su celda
//   entra    cómo se mete en la celda de su pareja: 1 = baja sobre ella (llega desde arriba), −1 = sube bajo ella (desde abajo)
//   puntos   su silueta en la celda unidad (x a la derecha, y hacia ABAJO), en sentido horario en pantalla
//   suave    true: la silueta es una curva aproximada con tramos cortos (no se entinta cada tramo como una arista)
//   tramo    "normal" | "dificil" | "leyenda": la sección donde aparece por primera vez (easy usa caja, tri y tri2)
(function (raiz) {
  const N = 14; // tramos del medio óvalo
  const RX = 0.42, RY = 0.72; // el domo: medio óvalo con la base plana abajo, centrado; deja al arco patas de 0,08 y clave de 0,28
  const ovalo = (k) => { const a = Math.PI * (1 - k / N); return [+(0.5 + RX * Math.cos(a)).toFixed(4), +(1 - RY * Math.sin(a)).toFixed(4)]; };
  const arcoIzqADer = Array.from({ length: N + 1 }, (_, k) => ovalo(k)); // de (0,08; 1) por arriba hasta (0,92; 1)
  const PUNTA_Y = 0.75; // la punta no llega al fondo de la celda: a la cuna le queda un puente de 0,25

  const FORMAS = {
    caja: { simbolo: "■", caras: { arriba: true, abajo: true, izq: true, der: true }, pareja: null, entra: 0,
      puntos: [[0, 0], [1, 0], [1, 1], [0, 1]] },
    // #55, #56: los dos triángulos rectángulos de la diagonal «\»
    tri: { simbolo: "◣", caras: { arriba: false, abajo: true, izq: true, der: false }, pareja: "tri2", entra: -1,
      puntos: [[0, 0], [1, 1], [0, 1]] },
    tri2: { simbolo: "◥", caras: { arriba: true, abajo: false, izq: false, der: true }, pareja: "tri", entra: 1,
      puntos: [[0, 0], [1, 0], [1, 1]] },
    // normal: el espejo del ◣. Con él salen picos (◢◣) y cubos de la otra diagonal «/»
    tri3: { simbolo: "◢", caras: { arriba: false, abajo: true, izq: false, der: true }, pareja: "tri4", entra: -1, tramo: "normal",
      puntos: [[1, 0], [1, 1], [0, 1]] },
    // difícil: la otra mitad del ◢ y el domo, que solo se apoya (una sola cara, abajo)
    tri4: { simbolo: "◤", caras: { arriba: true, abajo: false, izq: true, der: false }, pareja: "tri3", entra: 1, tramo: "dificil",
      puntos: [[0, 0], [1, 0], [0, 1]] },
    domo: { simbolo: "◠", caras: { arriba: false, abajo: true, izq: false, der: false }, pareja: "arco", entra: -1, tramo: "dificil", suave: true,
      puntos: arcoIzqADer },
    // leyenda: el arco (cubre al domo; tres caras), la punta (solo cuelga: una cara, arriba) y la cuna (recibe a la punta; tres caras)
    arco: { simbolo: "∩", caras: { arriba: true, abajo: false, izq: true, der: true }, pareja: "domo", entra: 1, tramo: "leyenda", suave: true,
      puntos: [[0, 0], [1, 0], [1, 1], ...arcoIzqADer.slice().reverse(), [0, 1]] },
    punta: { simbolo: "▼", caras: { arriba: true, abajo: false, izq: false, der: false }, pareja: "cuna", entra: 1, tramo: "leyenda",
      puntos: [[0, 0], [1, 0], [0.5, PUNTA_Y]] },
    cuna: { simbolo: "V", caras: { arriba: false, abajo: true, izq: true, der: true }, pareja: "punta", entra: -1, tramo: "leyenda",
      puntos: [[0, 0], [0.5, PUNTA_Y], [1, 0], [1, 1], [0, 1]] },
  };
  for (const [id, f] of Object.entries(FORMAS)) {
    f.id = id;
    // centro de masa de la silueta (para iconos, agujeros de amarre y flechas de pista)
    let a = 0, cx = 0, cy = 0;
    f.puntos.forEach((p, i) => { const q = f.puntos[(i + 1) % f.puntos.length], w = p[0] * q[1] - q[0] * p[1]; a += w; cx += (p[0] + q[0]) * w; cy += (p[1] + q[1]) * w; });
    f.centro = [+(cx / (3 * a)).toFixed(4), +(cy / (3 * a)).toFixed(4)];
    Object.freeze(f.caras); Object.freeze(f.puntos); Object.freeze(f);
  }
  const de = (t) => FORMAS[t || "caja"] || FORMAS.caja; // el tipo de una caja se guarda sin «tipo»
  const api = {
    FORMAS, IDS: Object.keys(FORMAS), de,
    esCaja: (t) => de(t) === FORMAS.caja,
    pareja: (a, b) => !!a && !!b && de(a).pareja === de(b).id,          // ¿llenan juntas una celda?
    entra: (t) => de(t).entra,                                           // 1: baja sobre su pareja · −1: sube bajo ella
    caraArriba: (t) => de(t).caras.arriba, caraAbajo: (t) => de(t).caras.abajo, caraIzq: (t) => de(t).caras.izq, caraDer: (t) => de(t).caras.der,
    caraVertical: (arriba, abajo) => de(arriba).caras.abajo && de(abajo).caras.arriba, // «arriba» encima de «abajo»
    caraLado: (izq, der) => de(izq).caras.der && de(der).caras.izq,                    // «izq» a la izquierda de «der»
    simbolo: (t) => (api.esCaja(t) ? "" : de(t).simbolo),
    // la silueta en u: celda con la esquina de arriba a la izquierda en (x, y), de w × h
    puntos: (t, x, y, w, h) => de(t).puntos.map(([px, py]) => [x + px * w, y + py * h]),
    trazar: (ctx, t, x, y, w, h) => { const q = api.puntos(t, x, y, w, h); ctx.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) ctx.lineTo(q[i][0], q[i][1]); ctx.closePath(); },
  };
  raiz.FORMAS = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
