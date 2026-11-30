// Slapjam #3 · tema «One Button». Lienzo vertical 720 × 1280, en el navegador del móvil.
// RAMA EDIFICIO (copia de la versión 1): eres el gancho de una grúa. Mantener sube el gancho, soltar suelta el freno,
// el toque mueve el carro de carril, las masas son bloques colgados que enganchas y el molde es el hueco del edificio.
// Dirección de arte por capas (como en el Lab): cada capa se enciende y apaga con su número.
//   1 Formato y retícula: 18 × 32 celdas de 40 px, tres columnas de 6 celdas, área segura y zona del pulgar.
//   2 Masas: la ficha del jugador (columna B, filas 26–29), la arquitectura (juntas del piso) y las masas del nivel.
// Botón (toque, clic, espacio o Enter): mantener = avanzar; toque corto = cambiar de carril;
// soltar = la corriente te devuelve, cada vez más rápido (caída exponencial): hay que pulsar a tiempo para frenar.
// Tester (29 nov 2026): un toque corto a la izquierda o a la derecha de tu carga (o ← → en el teclado) te lleva un carril
// hacia ese lado; sobre tu carga (o con espacio / Enter) el carril va y vuelve como siempre. Mantener no cambia.
// Correcciones del motor (29 nov 2026): ninguna masa atraviesa a otra, a tu carga ni al molde (ni al alinearse de lado, ni
// al fundirse, ni al correr tu carga de carril); la caída arranca más lenta; plazo doble en Muy fácil y Fácil; en Muy fácil
// cada fallo enseña gratis un paso más de la solución (evento «revela»); al no encajar, la escena se congela y
// J.noEncaja() dice qué casó y qué no (el pintor lo marca en rojo); con director, un toque pasado 1,5 s emite «seguir».
// Idea B: si tu ficha queda pegada a otra masa (1,5 s de espera y luego 0,5 s de fundido de frente o 0,35 s de lado), se fusionan. Cada nivel pide armar una figura: 1 línea, 2 L, 3 U, 4 línea con triángulo.
// Formas: las caras, las parejas y cómo entra cada mitad salen de formas.js (window.FORMAS: caja, ◣ ◥ ◢ ◤, ◠ ∩, ▼ V).
// Niveles: easy (niveles.js) y las secciones de niveles-<id>.js, en una sola lista plana (SECCIONES dice dónde empieza cada una).
// Lo que este motor promete a la interfaz, al pintor y al sonido (eventos, director, pausa, mirar el mapa, puntero, pistas)
// está en CONTRATOS.md. Sin director, todo funciona como antes (el constructor y tools/grabar.html dependen de eso).
(() => {
  const W = 720, H = 1280, CELDA = 40, COLS = W / CELDA, FILAS = H / CELDA, COL = W / 3;
  const lienzo = document.getElementById("juego");
  const ctx = lienzo.getContext("2d");
  let esc = 1;

  function ajustar() {
    const s = Math.min(innerWidth / W, innerHeight / H);
    const cw = Math.floor(W * s), ch = Math.floor(H * s);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    lienzo.style.width = cw + "px";
    lienzo.style.height = ch + "px";
    lienzo.width = Math.round(cw * dpr);
    lienzo.height = Math.round(ch * dpr);
    esc = lienzo.width / W;
  }
  addEventListener("resize", ajustar);
  ajustar();

  const st = {
    capas: { 1: true, 2: true }, // capas de dirección de arte encendidas
  };

  // ---------- capa 1 · formato y retícula ----------
  const SEGURA = { x: W * 0.05, y: H * 0.05 }; // área segura: 90 % del cuadro
  const PULGAR = { x: W / 2, y: H * 0.86, rx: W * 0.34, ry: H * 0.13 }; // donde descansa el pulgar al tocar

  function capaReticula() {
    ctx.save();
    // celdas de 40 px
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(74,128,206,.16)";
    ctx.beginPath();
    for (let c = 1; c < COLS; c++) { ctx.moveTo(c * CELDA, 0); ctx.lineTo(c * CELDA, H); }
    for (let f = 1; f < FILAS; f++) { ctx.moveTo(0, f * CELDA); ctx.lineTo(W, f * CELDA); }
    ctx.stroke();
    // tres columnas de 6 celdas
    ctx.lineWidth = 2;
    ctx.setLineDash([14, 10]);
    ctx.strokeStyle = "rgba(74,128,206,.55)";
    ctx.beginPath();
    for (let i = 1; i < 3; i++) { ctx.moveTo(COL * i, 0); ctx.lineTo(COL * i, H); }
    ctx.stroke();
    // área segura (90 %)
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = "rgba(196,68,60,.55)";
    ctx.strokeRect(SEGURA.x, SEGURA.y, W - 2 * SEGURA.x, H - 2 * SEGURA.y);
    ctx.setLineDash([]);
    // zona del pulgar: lo que el dedo tapa mientras juega
    ctx.fillStyle = "rgba(214,158,58,.13)";
    ctx.beginPath();
    ctx.ellipse(PULGAR.x, PULGAR.y, PULGAR.rx, PULGAR.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    // números de celda: columnas arriba, filas a la izquierda
    ctx.fillStyle = "rgba(74,128,206,.7)";
    ctx.font = "600 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let c = 0; c < COLS; c++) ctx.fillText(String(c + 1), c * CELDA + CELDA / 2, 12);
    for (let f = 1; f < FILAS; f++) ctx.fillText(String(f + 1), 12, f * CELDA + CELDA / 2);
    // rótulos
    ctx.font = "600 15px system-ui, sans-serif";
    ctx.fillStyle = "rgba(74,128,206,.75)";
    ["Columna A", "Columna B", "Columna C"].forEach((t, i) => ctx.fillText(t, COL * i + COL / 2, 52));
    ctx.fillStyle = "rgba(196,68,60,.7)";
    ctx.textAlign = "left";
    ctx.fillText("Área segura · 90 %", SEGURA.x + 8, H - SEGURA.y - 14);
    ctx.fillStyle = "rgba(170,120,30,.85)";
    ctx.textAlign = "center";
    ctx.fillText("Zona del pulgar", PULGAR.x, PULGAR.y);
    ctx.restore();
  }

  // ---------- formas (formas.js) ----------
  // Cada pieza ocupa una celda. Sus caras rectas (solo por ahí se une, #59 y #60), su pareja (la otra mitad de su celda) y
  // cómo entra en ella (1: baja sobre su pareja; −1: sube bajo ella) salen del registro de formas.js. Si una página todavía
  // no carga formas.js, vale este respaldo con las formas de easy (caja, ◣ y ◥: las mismas reglas de siempre) y formas.js
  // se pide por detrás (pedirFormas, al final): en cuanto llega, manda el registro completo.
  function respaldoFormas() {
    const T = {
      caja: { id: "caja", simbolo: "■", caras: { arriba: true, abajo: true, izq: true, der: true }, pareja: null, entra: 0, puntos: [[0, 0], [1, 0], [1, 1], [0, 1]], centro: [0.5, 0.5] },
      tri: { id: "tri", simbolo: "◣", caras: { arriba: false, abajo: true, izq: true, der: false }, pareja: "tri2", entra: -1, puntos: [[0, 0], [1, 1], [0, 1]], centro: [0.3333, 0.6667] },
      tri2: { id: "tri2", simbolo: "◥", caras: { arriba: true, abajo: false, izq: false, der: true }, pareja: "tri", entra: 1, puntos: [[0, 0], [1, 0], [1, 1]], centro: [0.6667, 0.3333] },
    };
    const de = (t) => T[t || "caja"] || T.caja;
    const api = {
      FORMAS: T, IDS: Object.keys(T), de, respaldo: true,
      esCaja: (t) => de(t) === T.caja,
      pareja: (a, b) => !!a && !!b && de(a).pareja === de(b).id,
      entra: (t) => de(t).entra,
      caraArriba: (t) => de(t).caras.arriba, caraAbajo: (t) => de(t).caras.abajo, caraIzq: (t) => de(t).caras.izq, caraDer: (t) => de(t).caras.der,
      caraVertical: (arriba, abajo) => de(arriba).caras.abajo && de(abajo).caras.arriba,
      caraLado: (izq, der) => de(izq).caras.der && de(der).caras.izq,
      simbolo: (t) => (api.esCaja(t) ? "" : de(t).simbolo),
      puntos: (t, x, y, w, h) => de(t).puntos.map(([px, py]) => [x + px * w, y + py * h]),
      trazar: (c, t, x, y, w, h) => { const q = api.puntos(t, x, y, w, h); c.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) c.lineTo(q[i][0], q[i][1]); c.closePath(); },
    };
    return api;
  }
  let F = window.FORMAS || respaldoFormas();
  function pedirFormas() {
    try {
      const s = document.createElement("script");
      s.src = new URL("formas.js", (document.currentScript && document.currentScript.src) || location.href).href;
      s.onload = () => { if (window.FORMAS) F = window.FORMAS; };
      document.head.appendChild(s);
    } catch (e) { /* sin formas.js: valen caja, ◣ y ◥ */ }
  }

  // ---------- eventos (CONTRATOS.md) ----------
  // J.on(nombre, fn) devuelve la función que lo quita; J.emitir(nombre, datos) avisa a quien escuche. Con "*" se escuchan
  // todos (fn recibe los datos y el nombre). Lo que pasa dentro de actualizar() se avisa al terminar el cuadro: un oyente
  // nunca corre a mitad de la física, y un error en un oyente no rompe el juego.
  const oyentes = new Map(), cola = [];
  let enPaso = false;
  function on(nombre, fn) {
    if (typeof fn !== "function") return () => {};
    if (!oyentes.has(nombre)) oyentes.set(nombre, []);
    oyentes.get(nombre).push(fn);
    return () => { const l = oyentes.get(nombre), k = l ? l.indexOf(fn) : -1; if (k >= 0) l.splice(k, 1); };
  }
  function avisar(nombre, datos) {
    for (const fn of [...(oyentes.get(nombre) || []), ...(nombre === "*" ? [] : oyentes.get("*") || [])]) {
      try { fn(datos, nombre); } catch (e) { console.error(`juego.js · oyente de «${nombre}»`, e); }
    }
  }
  function emitir(nombre, datos = {}) {
    if (!oyentes.has(nombre) && !oyentes.has("*")) return;
    if (enPaso) cola.push([nombre, datos]); else avisar(nombre, datos);
  }
  function soltarCola() { while (cola.length) { const [nombre, datos] = cola.shift(); avisar(nombre, datos); } }

  // ---------- lo que manda la interfaz ----------
  // director: si es un objeto, la interfaz lleva el flujo (no se pasa solo de nivel, no se reinicia al pulsar tras ganar o
  // perder, no se abre el menú del lienzo); el motor solo avisa. pausa: congela actualizar() y suelta el botón.
  let director = null, pausa = false;
  // ajustes: plazo multiplica el tiempo por bloque (accesibilidad: 1, 1,5, 2 o Infinity) y vale desde el próximo
  // reiniciar(), así un nivel no cambia de reglas a medias. asistencia la guarda la interfaz; el motor no la usa.
  // plazoSeccion: true = en Muy fácil y Fácil el plazo es el doble (PLAZO_SECCION). Lo enciende progreso.js en el juego; sin
  // él (el constructor, tools/grabar.html, las pruebas y el resolvedor) cada nivel usa su propio plazo, el más estricto
  const ajustes = { plazo: 1, asistencia: false, velocidad: 1, plazoSeccion: false, ayuda: true, acc: { sinMovimiento: false, daltonico: false, contraste: false } }; // acc: lo lee el pintor
  let plazoNivel = 1;
  const plazoValido = () => { const p = Number(ajustes.plazo); return p > 0 ? p : 1; };
  // pedido del usuario (29 nov 2026): en Muy fácil y Fácil cada bloque tiene el doble de plazo (con ajustes.plazoSeccion,
  // que pone progreso.js). El ajuste de accesibilidad (ajustes.plazo: 1,5, 2 o sin límite) multiplica encima. La firma de los
  // niveles no cambia y soluciones.js sigue valiendo: el resolvedor las busca con el plazo del nivel, la mitad del de la partida.
  const PLAZO_SECCION = Object.freeze({ muyfacil: 2, easy: 2 });
  // tester (29 nov 2026): en estas secciones cada fallo enseña gratis un paso más de la solución (revelarPaso)
  const REVELA_SECCIONES = Object.freeze(["muyfacil"]);
  // pedido del usuario (29 nov 2026): lo que se regala desde el inicio de cada nivel, el bloque en amarillo y la flecha de cada
  // paso: en Muy fácil y Fácil TODOS los pasos (como la solución, sin coste), en Normal los dos primeros, en Difícil el primero y
  // en Leyenda nada. No en el constructor. Se apaga con ajustes.ayuda = false (el interruptor de ayuda de la interfaz).
  const REGALO_SECCIONES = Object.freeze({ muyfacil: "todo", easy: "todo", normal: 2, dificil: 1 });
  // en estas secciones cada bloque colgado lleva además el número del orden en que se recoge (pintor.js, numerarRuta)
  const NUMEROS_SECCIONES = Object.freeze(["muyfacil", "easy"]);
  // al no encajar (pedido del usuario, 29 nov 2026) la escena se queda quieta con lo que no casa en rojo: un toque puede
  // seguir pasado NO_ENCAJA_TOQUE_MS (antes no cuenta); la interfaz espera NO_ENCAJA_MS antes de reiniciar sola
  const NO_ENCAJA_TOQUE_MS = 1500, NO_ENCAJA_MS = 3000;
  // mirar el mapa antes de empezar (o en pausa): dy > 0 mira hacia arriba (el mundo se dibuja corrido dy hacia abajo).
  // min y max se calculan con lo que hay: el fondo del hueco con MIRA_FONDO de aire y el bloque colgado más alto con MIRA_ALTO.
  const MIRA_FONDO = 40, MIRA_ALTO = 140; // u, u
  const CAMARA = 7; // 1/s: lo rápido que la cámara de la partida se recentra (casi del todo en ~0,4 s)
  const vista = {
    dy: 0,
    get min() { return Math.min(0, H - MIRA_FONDO - (moldeY() + Math.max(0, ...figura().map((c) => c.dy + c.h)))); },
    get max() { return Math.max(0, MIRA_ALTO - Math.min(Infinity, ...masas.filter((m) => !m.fusionada).map((m) => m.y))); },
  };
  let subiendo = false; // para avisar sube / cae
  // el puntero sobre el lienzo (en u) y lo que hay debajo (hover)
  const puntero = { x: 0, y: 0, dentro: false };
  let hover = "";

  // ---------- capa 2 · masas (bloques grises, sin detalle) ----------
  // Idea B: tu masa es una ficha. Si queda pegada a otra masa el tiempo justo, se fusionan y siguen juntas.
  // El botón: mantener = subir (avanzar); soltar = la corriente te deja caer; toque corto = cambiar de carril.
  // Los carriles son las columnas A, B, C. El cambio va y vuelve (B → A → B → C → B…), empezando hacia la izquierda.
  const TOQUE_MS = 200;            // más corto que esto es un toque; más largo, mantener
  const VEL = 260;                 // px por segundo al avanzar
  const ATRAS = 65;                // px por segundo con que empiezas a caer al soltar (antes 110)
  // caída exponencial (pedido del usuario, 29 nov 2026: «al principio debería caer más lento»): al soltar, la velocidad
  // crece como 65 · e^(1,4 · t): 130 px/s a los 0,5 s, 260 al segundo, 530 a los 1,5 s, 1070 a los 2 s y el tope de
  // 2700 px/s hacia los 2,6 s (antes 110 · e^(1,1 · t): 190, 330, 570, 990 y 2600 a los 2,9 s). En el primer medio segundo
  // recorre 47 u (antes 73) y en el primero, 142 (antes 200); a los 2,5 s, lo mismo que antes. Pulsar, o quedar frenado
  // sobre una masa, la vuelve a empezar. (45 · e^(1,6 · t) arrancaba aún más lento, pero el resolvedor perdía 3 niveles más.)
  const CAIDA_K = 1.4;             // antes 1,1
  const CAIDA_MAX = 2700;          // antes 2600
  // #62: antes de que empiece el fundido hay que seguir tocándose ESPERA segundos (de frente, de lado o al casar un cubo);
  // en esa espera no se suelda nada y puedes irte. Después, el fundido dura FUSION de frente y FUSION_LADO de lado.
  const ESPERA = 1.5;
  // #63: la espera no frena nada ni se ve; si te apartas, se va gastando despacio (ESPERA_BAJA por segundo), así que
  // pasar de largo una vez no pega, pero pasar junto al bloque y volver (subir y bajar a su lado) sí.
  const ESPERA_BAJA = 0.5;
  const FUSION = 0.5;              // segundos del fundido de frente (empujando o cayendo encima)
  const FUSION_LADO = 0.35;        // segundos del fundido de lado; mientras dura, la grúa acerca el bloque a tu fila
  const ALINEA = 520;              // u/s con que el bloque se alinea con tu carga durante el fundido de lado
  const TIEMPO = 15;               // segundos para fusionarte con una masa desde que asoma; si no, pierdes
  const BONO_PIEZA = 0.2;          // al enganchar una pieza, cada masa que falta recupera un 20 % de su plazo (hasta el 100 %)
  const UNI = 4 * CELDA;           // alto de una masa básica: 4 filas (160 px)
  const MARGEN = 14;
  const CARRIL_X = (i) => COL * i;
  const JUG_FILA = 20;             // la ficha arranca en las filas 20–23 de la columna B: abajo (25–32) está el molde
  const jugY = () => (JUG_FILA - 1) * CELDA;

  // la ficha: bloques relativos al bloque ancla (columna jug.carril, altura jugY)
  const jug = { carril: 1, dir: -1, x: CARRIL_X(1), golpe: 0, destello: 0 };
  let pieza = [{ dc: 0, dy: 0, h: UNI }];
  const mundo = { avance: 0, avanzando: false, vel: 0, caidaT: 0 }; // caidaT: segundos cayendo sin pulsar
  // tipos de masa: la caja (sin «tipo») y las formas de formas.js. #55: el ◣ (ángulo recto abajo a la izquierda);
  // #56: el ◥, su otra mitad: juntos en una celda, un cubo. Los nombres TRI y TRI2 se quedan por los que ya los usan.
  const TRI = "tri";
  const TRI2 = "tri2";
  const esTri = (t) => !F.esCaja(t);           // «no es caja» (el nombre viene de cuando solo había triángulos)
  const pareja = (a, b) => F.pareja(a, b);     // ¿las dos mitades de una celda? (◣◥, ◢◤, ◠∩, ▼V)
  function trazo(x, y, w, h, tipo) { ctx.beginPath(); F.trazar(ctx, tipo, x, y, w, h); }
  // niveles: la figura que hay que casar en el molde de abajo y las masas que salen al subir
  const NIVELES_BASE = [
    { // 1 · línea horizontal: una masa a la izquierda y otra a la derecha de la tuya
      figura: [{ col: 0, dy: 0, h: UNI }, { col: 1, dy: 0, h: UNI }, { col: 2, dy: 0, h: UNI }],
      masas: [{ col: 0, h: UNI, y0: -UNI - 100 }, { col: 2, h: UNI, y0: -UNI - 900 }],
    },
    { // 2 · L: la columna A con dos de alto y el pie en B. Se arma con una masa de lado (cayendo) y otra de frente (subiendo).
      figura: [{ col: 0, dy: 0, h: UNI }, { col: 0, dy: UNI, h: UNI }, { col: 1, dy: UNI, h: UNI }],
      masas: [{ col: 0, h: UNI, y0: -UNI - 100 }, { col: 0, h: UNI, y0: -UNI - 900 }],
    },
    { // 3 · U (boceto del usuario): dos pares, en A y en C, a la misma altura. Los de abajo se pegan de lado a la vez
      // al caer (← →); los de arriba, de frente al subir (↑). Si subes de más, se pegan primero los de arriba y sale una ∩.
      figura: [{ col: 0, dy: 0, h: UNI }, { col: 0, dy: UNI, h: UNI }, { col: 1, dy: UNI, h: UNI }, { col: 2, dy: UNI, h: UNI }, { col: 2, dy: 0, h: UNI }],
      masas: [
        { col: 0, h: UNI, y0: -UNI - 100 }, { col: 2, h: UNI, y0: -UNI - 100 },
        { col: 0, h: UNI, y0: -2 * UNI - 500 }, { col: 2, h: UNI, y0: -2 * UNI - 500 },
      ],
    },
    { // 4 · línea con un triángulo bajo A (boceto del usuario). La variación: una masa triangular.
      // Subes pasando el triángulo y la masa de A; al caer, A se pega de lado (←) y luego caes encima del triángulo (↓).
      // C está más arriba (→): vuelves a subir y la pegas de lado al caer. Si sueltas antes de pasar A, el triángulo se te pega de lado.
      // Es un ◥ (#60): la caja de A solo se le une por su cara de arriba; a la punta de un ◣ no se uniría nada.
      figura: [{ col: 0, dy: 0, h: UNI }, { col: 1, dy: 0, h: UNI }, { col: 2, dy: 0, h: UNI }, { col: 0, dy: UNI, h: UNI, tipo: TRI2 }],
      masas: [
        { col: 0, h: UNI, y0: -UNI - 100, tipo: TRI2 },
        { col: 0, h: UNI, y0: -2 * UNI - 340 },
        { col: 2, h: UNI, y0: -3 * UNI - 580 },
      ],
      tiempo: 20, // tres masas y dos subidas: 15 s por masa quedaba justo
    },
  ];
  // ---------- niveles y secciones ----------
  // Una sola lista plana: muyfacil (niveles-muyfacil.js), easy (niveles.js, que escribe el constructor; si no está, los de aquí arriba) y después las
  // secciones de niveles-<id>.js (window.NIVELES_SECCIONES), en este orden. SECCIONES = [{ id, desde, n }].
  const ORDEN_SECCIONES = ["muyfacil", "easy", "normal", "dificil", "leyenda"];
  const NIVELES = [], SECCIONES = [];
  let nivel = 0;
  function ponerNiveles(porSeccion) { // { easy: [...], normal: [...] }: rehace la lista (el constructor prueba así una sección suelta)
    NIVELES.length = 0;
    SECCIONES.length = 0;
    for (const id of ORDEN_SECCIONES) {
      const l = porSeccion && porSeccion[id];
      if (!Array.isArray(l) || !l.length) continue;
      SECCIONES.push({ id, desde: NIVELES.length, n: l.length });
      NIVELES.push(...l);
    }
    if (!NIVELES.length) { SECCIONES.push({ id: "easy", desde: 0, n: NIVELES_BASE.length }); NIVELES.push(...NIVELES_BASE); }
    if (nivel >= NIVELES.length) nivel = 0;
    return SECCIONES;
  }
  // en qué sección cae el nivel i de la lista plana: { id, k (su índice dentro de la sección), n, desde }
  function seccionDe(i = nivel) {
    const s = SECCIONES.find((x) => i >= x.desde && i < x.desde + x.n) || { id: "easy", desde: 0, n: NIVELES.length };
    return { id: s.id, k: i - s.desde, n: s.n, desde: s.desde };
  }
  const SUELTAS = window.NIVELES_SECCIONES && typeof window.NIVELES_SECCIONES === "object" ? window.NIVELES_SECCIONES : {};
  for (const id of Object.keys(SUELTAS)) {
    if (id === "easy") console.warn("juego.js: easy se lee de niveles.js (NIVELES_EDITADOS), no de NIVELES_SECCIONES.easy");
    else if (!ORDEN_SECCIONES.includes(id)) console.warn(`juego.js: NIVELES_SECCIONES.${id} no es una sección (${ORDEN_SECCIONES.filter((s) => s !== "easy").join(", ")}): no se juega`);
  }
  ponerNiveles({ ...SUELTAS, easy: Array.isArray(window.NIVELES_EDITADOS) && window.NIVELES_EDITADOS.length ? window.NIVELES_EDITADOS : NIVELES_BASE });
  let masas = [];
  // lado: hacia dónde va el toque corto que empezó con este pulso (−1 izquierda, 1 derecha, 0 el de siempre: va y vuelve)
  const boton = { abajo: false, desde: 0, lado: 0 };
  // el molde: lo que hay detrás del principio (filas 25–32). Tiene hueca la figura del nivel.
  // Si caes y tu ficha casa exacto con el hueco, ganas; si toca el molde sin casar, pierdes.
  // La otra forma de perder: se acaba el tiempo con una masa.
  // ms: tiempo de partida (solo en «juego»: sin la espera ni las pausas); causa: "forma" | "plazo" al perder
  const partida = { estado: "espera", motivo: "", causa: "", desde: 0, corriente: false, ms: 0 }; // espera → juego → perdido | ganado
  const MOLDE_Y0 = 24 * CELDA; // borde de arriba del molde al empezar: fila 25
  const moldeY = () => MOLDE_Y0 + mundo.avance;
  const figura = () => NIVELES[nivel].figura;
  const tiempo = () => (NIVELES[nivel].tiempo || TIEMPO) * plazoNivel; // segundos por masa; un nivel largo puede dar más
  // dónde empieza lo macizo del molde en cada columna (el fondo del hueco, o el borde si la columna no tiene hueco)
  const superficie = (col) => moldeY() + Math.max(0, ...figura().filter((c) => c.col === col).map((c) => c.dy + c.h));
  const forma = (celdas) => celdas.map((c) => `${c.col}:${c.dy}:${c.h}:${c.tipo || "caja"}`).sort().join(" ");

  const bloques = () => pieza.map((b) => ({ b, tipo: b.tipo, col: jug.carril + b.dc, top: jugY() + b.dy, bot: jugY() + b.dy + b.h }));
  const solapa = (a0, a1, b0, b1) => Math.min(a1, b1) - Math.max(a0, b0);
  // ¿la masa m puede meterse en la celda del bloque k de tu carga? La mitad con entra = 1 (◥ ◤ ∩ ▼) baja sobre su pareja
  // (1: entra por arriba) y la de entra = −1 (◣ ◢ ◠ V) sube bajo ella (−1: entra por abajo), siempre que esa celda no tenga
  // ya sus dos mitades. 0: no se meten.
  const lleno = (k) => pieza.some((o) => o !== k.b && o.dc === k.b.dc && Math.abs(o.dy - k.b.dy) < 1);
  function anida(k, m) {
    if (k.col !== m.col || !pareja(k.tipo, m.tipo) || lleno(k)) return 0;
    return F.entra(m.tipo);
  }
  // #59 y #60: dos piezas solo se unen por una cara recta entera, nunca por una esquina ni por una curva. La caja tiene
  // las cuatro; cada forma, las suyas (formas.js). Las dos mitades de una pareja se unen al casar en su celda: anida.
  const caraVertical = (arriba, abajo) => F.caraVertical(arriba, abajo);
  const caraLado = (izq, der) => F.caraLado(izq, der);
  // ¿hay un bloque suelto a tu lado, con cara recta contra la tuya y frente a frente (al menos 20 u)? (#63: antes, media altura)
  const deLadoCon = (k, m) => !m.fusionada && Math.abs(k.col - m.col) === 1
    && caraLado(k.col < m.col ? k.tipo : m.tipo, k.col < m.col ? m.tipo : k.tipo)
    && solapa(k.top, k.bot, m.y, m.y + m.h) >= 20;
  // peso: cuántas masas básicas carga la ficha (ya no cambia la caída; sirve al sonido y a la imagen)
  const peso = () => pieza.reduce((s, b) => s + b.h, 0) / UNI;
  const caida = () => Math.min(CAIDA_MAX, ATRAS * Math.exp(CAIDA_K * mundo.caidaT));
  // los tres niveles de caída (pedido del usuario, 29 nov 2026): 1 la de siempre; 2 desde CAIDA_NIVELES[0] u/s (unos 2 s cayendo):
  // rayas de tinta en las vigas del mástil y, al llegar, polvo; 3 desde CAIDA_NIVELES[1] (unos 2,45 s): el mástil se desenfoca y
  // el golpe es el grande. Los leen el pintor y el sonido (nivelCaida(vel)).
  const CAIDA_NIVELES = Object.freeze([1100, 2000]);
  const nivelCaida = (vel = mundo.vel) => { const s = -vel; return s >= CAIDA_NIVELES[1] ? 3 : s >= CAIDA_NIVELES[0] ? 2 : s > 150 ? 1 : 0; };
  // estelas de velocidad: rayas que suben por la pantalla cuando caes rápido («¡fuf!»)
  const estelas = Array.from({ length: 32 }, () => ({ x: Math.random() * W, y: Math.random() * H, largo: 80 + Math.random() * 180, ancho: 3 + Math.random() * 4 }));

  function reiniciar() {
    // el ajuste de plazo vale desde aquí hasta el próximo reinicio; en Muy fácil y Fácil, el doble (PLAZO_SECCION)
    plazoNivel = plazoValido() * ((ajustes.plazoSeccion && PLAZO_SECCION[seccionDe(nivel).id]) || 1);
    Object.assign(mundo, { avance: 0, avanzando: false, vel: 0, caidaT: 0 });
    Object.assign(jug, { carril: 1, dir: -1, x: CARRIL_X(1), golpe: 0, destello: 0 });
    pieza = [{ dc: 0, dy: 0, h: UNI }];
    masas = NIVELES[nivel].masas.map((m) => ({ col: m.col, h: m.h, tipo: m.tipo, y: m.y0, vista: false, fusionada: false, espera: 0, contacto: 0, reloj: tiempo() }));
    Object.assign(partida, { estado: "espera", motivo: "", causa: "", desde: performance.now(), corriente: false, ms: 0, noEncaja: null, seguir: false });
    boton.lado = 0;
    subiendo = false;
    // pedido del usuario (29 nov 2026): cada nivel empieza con la cámara lo más abajo posible, para ver primero el puzzle
    // (el hueco); al primer toque la vista vuelve sola a la grúa (volverVista)
    const abajo = vista.min;
    if (vista.dy !== abajo) { vista.dy = abajo; emitir("mirar", { dy: abajo }); }
    const s = seccionDe(nivel);
    emitir("nivel", { nivel, seccion: s.id, k: s.k });
  }
  // motivo: el texto de siempre (lo leen el pintor y el sonido); causa: "forma" | "plazo" (va en el evento perdido)
  function perder(motivo, causa) {
    Object.assign(partida, { estado: "perdido", motivo, causa, desde: performance.now(), seguir: false });
    mundo.avanzando = false;
    mundo.vel = 0;
    boton.abajo = false;
    emitir("perdido", { nivel, motivo: causa }); // al no encajar, la interfaz espera J.NO_ENCAJA_MS (o el evento «seguir»)
    if (REVELA_SECCIONES.includes(seccionDe(nivel).id)) revelarPaso();
  }
  function ganar() {
    Object.assign(partida, { estado: "ganado", motivo: "", desde: performance.now() });
    mundo.avanzando = false;
    mundo.vel = 0;
    boton.abajo = false;
    jug.destello = 0.6;
    emitir("ganado", { nivel, ms: Math.round(partida.ms) });
  }
  // la ficha tocó el molde: casa si tiene exactamente la forma de la figura, en las mismas columnas
  function aterrizar() {
    const minDy = Math.min(...pieza.map((b) => b.dy));
    const mia = pieza.map((b) => ({ col: jug.carril + b.dc, dy: b.dy - minDy, h: b.h, tipo: b.tipo }));
    if (forma(mia) === forma(figura())) return ganar();
    partida.noEncaja = encaje();
    perder("Esa carga no cabe en el hueco.", "forma");
  }
  // al no encajar: cada bloque de tu carga, donde cayó, ¿ocupa una celda del hueco con su misma forma? y cada celda del
  // hueco, ¿quedó llena? (cada celda casa con un bloque como mucho). top / bot / y en u del mundo, como bloques() y masas.
  function encaje() {
    const my = moldeY(), usadas = new Set(), cs = figura();
    const tipoDe = (t) => t || "caja";
    const bloquesEn = bloques().map((k, i) => {
      const dy = k.top - my;
      const j = cs.findIndex((c, jj) => !usadas.has(jj) && c.col === k.col && Math.abs(c.dy - dy) < 1 && Math.abs(c.h - (k.bot - k.top)) < 1 && tipoDe(c.tipo) === tipoDe(k.tipo));
      if (j >= 0) usadas.add(j);
      return { i, col: k.col, top: k.top, bot: k.bot, tipo: tipoDe(k.tipo), ok: j >= 0 };
    });
    const huecos = cs.map((c, j) => ({ col: c.col, dy: c.dy, h: c.h, y: my + c.dy, tipo: tipoDe(c.tipo), ok: usadas.has(j) }));
    return { bloques: bloquesEn, huecos, moldeY: my };
  }

  // lado: −1 / 1 si el toque cayó a la izquierda / derecha de tu carga (ladoDe); 0 sobre ella, o espacio / Enter
  function pulsar(lado = 0) {
    if (pausado()) return; // en pausa el botón no cuenta
    if (partida.estado === "perdido" || partida.estado === "ganado") {
      // un respiro para no reiniciar sin querer; al no encajar, más largo: hay que ver qué no casó
      const respiro = partida.estado === "perdido" && partida.causa === "forma" ? NO_ENCAJA_TOQUE_MS : 700;
      if (performance.now() - partida.desde < respiro) return;
      if (director) { // con director, lo que sigue lo decide la interfaz: solo se le avisa que el jugador quiere seguir
        if (partida.estado === "perdido" && !partida.seguir) { partida.seguir = true; emitir("seguir", { nivel, causa: partida.causa }); }
        return;
      }
      if (partida.estado === "ganado") nivel = (nivel + 1) % NIVELES.length; // al casar, pasas al siguiente
      reiniciar();
      return;
    }
    if (boton.abajo) return;
    const empieza = partida.estado === "espera";
    if (empieza) partida.estado = "juego";
    boton.abajo = true;
    boton.desde = performance.now();
    boton.lado = lado === -1 || lado === 1 ? lado : 0;
    if (empieza) emitir("empieza", {});
  }
  function soltar() {
    if (!boton.abajo) return;
    boton.abajo = false;
    mundo.avanzando = false;
    if (performance.now() - boton.desde < TOQUE_MS) cambiarCarril(boton.lado);
    boton.lado = 0;
  }
  // ¿a qué lado de tu carga cae la x de un toque (u del lienzo, 0–720)? −1 izquierda, 1 derecha, 0 sobre ella: lo que se ve
  // de tu carga de lado a lado, con su fondo 3D (el pintor lo corre FONDO_3D a la derecha)
  const FONDO_3D = 20;
  function ladoDe(x) {
    if (!Number.isFinite(x)) return 0;
    const ox = jug.x - CARRIL_X(jug.carril), cols = bloques().map((k) => k.col);
    const x0 = CARRIL_X(Math.min(...cols)) + ox + MARGEN, x1 = CARRIL_X(Math.max(...cols)) + ox + COL - MARGEN + FONDO_3D;
    return x < x0 ? -1 : x > x1 ? 1 : 0;
  }
  // un toque corto hacia un lado (← → del teclado, o la interfaz): como tocar a ese lado de tu carga. true si lo intentó
  function tocarLado(d) {
    if (pausado() || boton.abajo || (d !== -1 && d !== 1)) return false;
    if (partida.estado !== "juego" && partida.estado !== "espera") { pulsar(d); return false; } // perdido / ganado: seguir
    pulsar(d);
    soltar();
    return true;
  }
  // ¿la mitad k de una pareja, al correrse d de carril, pasaría a través de su otra mitad m (metida a medias en su celda)?
  // Se prueba la silueta de k corrida un poco cada vez contra la de m (en la celda unidad, con el desfase vertical real)
  const MUESTRA = Array.from({ length: 81 }, (_, i) => [((i % 9) + 0.5) / 9, (Math.floor(i / 9) + 0.5) / 9]);
  function cruzaAlCorrer(k, m, d) {
    const h = k.bot - k.top, ev = (k.top - m.y) / m.h;
    const pts = MUESTRA.filter(([u, v]) => enForma(k.tipo, u, v));
    for (const s of [0.04, 0.15, 0.3, 0.5, 0.7, 0.9]) {
      for (const [u, v] of pts) {
        const u2 = u + s * d, v2 = v * (h / m.h) + ev;
        if (u2 > 0 && u2 < 1 && v2 > 0 && v2 < 1 && enForma(m.tipo, u2, v2)) return true;
      }
    }
    return false;
  }
  // ¿cabe tu carga corrida d carriles? Ni fuera de las tres columnas, ni dentro de lo macizo del molde, ni sobre una masa
  // suelta (aunque sea la otra mitad de una pareja), ni a través de la otra mitad de una pareja metida a medias en su celda
  function cabe(d) {
    return bloques().every((k) => {
      const c = k.col + d;
      if (c < 0 || c > 2) return false;
      if (k.bot > superficie(c) + 0.5) return false;
      if (masas.some((m) => !m.fusionada && m.col === c && solapa(k.top, k.bot, m.y, m.y + m.h) > 0.5)) return false;
      return !masas.some((m) => !m.fusionada && m.col === k.col && anida(k, m) && solapa(k.top, k.bot, m.y, m.y + m.h) > 0.5 && cruzaAlCorrer(k, m, d));
    });
  }
  // lado: 0 = el de siempre (va y vuelve: B → A → B → C…); −1 / 1 = hacia ese lado (si no se puede, choca y rebota)
  function cambiarCarril(lado = 0) {
    const fuera = (dd) => bloques().some(({ col }) => col + dd < 0 || col + dd > 2);
    let d;
    if (lado === -1 || lado === 1) d = lado;
    else { d = jug.dir; if (fuera(d)) d = jug.dir = -jug.dir; }
    if (fuera(d) || !cabe(d)) { // no cabe: rebota sin pasar (a: el carril al que iba)
      jug.golpe = d;
      emitir("carril", { de: jug.carril, a: jug.carril + d, rebote: true, ...(lado ? { lado } : {}) });
      return;
    }
    const de = jug.carril;
    jug.carril += d;
    if (lado) jug.dir = d; // el siguiente toque sobre la carga sigue hacia ese lado (y vuelve al llegar al borde)
    emitir("carril", { de, a: jug.carril, rebote: false, ...(lado ? { lado } : {}) }); // lado: solo si fue un toque a un lado
  }
  // lo que frena a la masa m en su columna cuando se mueve por su cuenta (al alinearse de lado): las otras masas sueltas,
  // los bloques de tu carga (la otra mitad de su pareja, solo hasta casar y por su lado) y el molde. mov > 0 baja,
  // mov < 0 sube. Devuelve el movimiento recortado para no meterse en nada (tarea 4: se soltaban y atravesaban todo)
  function limitarMovimiento(m, mov) {
    if (!mov) return 0;
    const y0 = m.y, y1 = m.y + m.h;
    const tope = (a0, a1) => {
      if (mov > 0 && a0 >= y1 - 0.5) mov = Math.min(mov, Math.max(0, a0 - y1));
      else if (mov < 0 && a1 <= y0 + 0.5) mov = Math.max(mov, Math.min(0, a1 - y0));
    };
    for (const o of masas) if (o !== m && !o.fusionada && o.col === m.col) tope(o.y, o.y + o.h);
    for (const k of bloques()) {
      if (k.col !== m.col) continue;
      const an = anida(k, m);
      tope(an === 1 ? k.bot : k.top, an === -1 ? k.top : k.bot);
    }
    if (mov > 0) mov = Math.min(mov, Math.max(0, superficie(m.col) - y1));
    return mov;
  }

  function fusionar(m, toque, i) {
    const dc = m.col - jug.carril;
    // si la masa ya está metida en la celda de su otra mitad (una pareja), se une ahí, la haya tocado quien la haya tocado
    const mitad = pieza.find((b) => b.dc === dc && pareja(b.tipo, m.tipo) && Math.abs(jugY() + b.dy - m.y) < 1.5
      && !pieza.some((o) => o !== b && o.dc === dc && Math.abs(o.dy - b.dy) < 1));
    let y = m.y;
    if (mitad) y = jugY() + mitad.dy;
    else if (toque.lado) y = toque.top; // de lado: encaja alineada con el bloque que la tocó
    // siempre en la retícula: al alinearse de lado, un bloque podía quedar a 1,3 u de otro y soldarse de frente con dy −161,
    // y esa carga ya no casaba con el hueco (auditoría de diseño, 29 nov)
    const dy = Math.round((y - jugY()) / UNI) * UNI;
    // si al encajar pisara un bloque propio, todavía no (salvo la otra mitad de su celda)
    if (pieza.some((b) => b !== mitad && b.dc === dc && solapa(b.dy, b.dy + b.h, dy, dy + m.h) > 0.5)) return;
    // ni si pisara otra masa suelta de su columna (al redondear a la retícula podía meterse en la de al lado)
    const yy = jugY() + dy;
    if (masas.some((o) => o !== m && !o.fusionada && o.col === m.col && solapa(o.y, o.y + o.h, yy, yy + m.h) > 0.5)) return;
    pieza.push({ dc, dy, h: m.h, tipo: m.tipo });
    m.fusionada = true;
    jug.destello = 0.3;
    const extra = BONO_PIEZA * tiempo();
    for (const o of masas) if (!o.fusionada) o.reloj = Math.min(tiempo(), o.reloj + extra);
    partida.bono = performance.now(); // el pintor hace crecer la barra con un destello
    emitir("union", { i, tipo: m.tipo || "caja", celda: { dc, dy } });
  }

  function actualizarMasas(dt) {
    jug.x += (CARRIL_X(jug.carril) - jug.x) * Math.min(1, dt * 18);
    jug.golpe *= Math.pow(0.002, dt);
    jug.destello = Math.max(0, jug.destello - dt);
    if (partida.estado !== "juego") return; // en espera no corre la corriente; al perder, todo se congela
    partida.ms += dt * 1000;
    if (boton.abajo && performance.now() - boton.desde >= TOQUE_MS) mundo.avanzando = true;
    if (mundo.avanzando) partida.corriente = true; // la corriente arranca con el primer avance, no con un toque suelto
    mundo.caidaT = mundo.avanzando || !partida.corriente ? 0 : mundo.caidaT + dt;
    const meta = mundo.avanzando ? VEL : partida.corriente ? -caida() : 0;
    mundo.vel += (meta - mundo.vel) * Math.min(1, dt * (mundo.avanzando ? 12 : 4));
    let paso = mundo.vel * dt;
    // ninguna masa suelta se atraviesa: ni de frente al subir ni por detrás al caer
    for (const k of bloques()) {
      const { col, top, bot } = k;
      for (const m of masas) {
        if (m.fusionada || m.col !== col) continue;
        const an = anida(k, m), t = an === 1 ? bot : top, b = an === -1 ? top : bot; // la otra mitad entra hasta casar
        if (paso > 0 && m.y + m.h <= t + 0.5) paso = Math.min(paso, t - (m.y + m.h));
        if (paso < 0 && m.y >= b - 0.5) paso = Math.max(paso, b - m.y);
      }
      if (paso < 0) paso = Math.max(paso, bot - superficie(col)); // al caer, el molde te recibe sin atravesarlo
    }
    if (Math.abs(paso) < 1e-6 && !mundo.avanzando) { mundo.vel = 0; mundo.caidaT = 0; } // frenado sobre algo: la caída empieza de nuevo
    mundo.avance += paso;
    for (const m of masas) m.y += paso; // las masas viven en el mundo
    for (const e of estelas) { // corren más que el mundo (parallax) y se reciclan al salir
      e.y += paso * 1.8;
      if (e.y + e.largo * 2 < 0) Object.assign(e, { y: H + Math.random() * 200, x: Math.random() * W });
      else if (e.y > H + 200) Object.assign(e, { y: -e.largo * 2 - Math.random() * 200, x: Math.random() * W });
    }

    // caer en el molde: si casa con la figura, ganas; si no, pierdes (perder 1)
    if (bloques().some((k) => k.bot >= superficie(k.col) - 0.5)) return aterrizar();

    // contacto y fusión
    for (let i = 0; i < masas.length; i++) {
      const m = masas[i];
      if (m.fusionada) continue;
      if (!m.vista && m.y + m.h + vista.dy > 0) m.vista = true; // asoma en pantalla (con la cámara)
      let toque = null;
      const bs = bloques();
      for (const k of bs) if (anida(k, m) && Math.abs(m.y - k.top) < 1.5) { toque = { anida: true, top: k.top }; break; } // dos mitades que ya casan: manda
      if (!toque) for (const k of bs) {
        const an = anida(k, m), rel = m.y - k.top;
        if ((an === 1 && rel <= 1.5) || (an === -1 && rel >= -1.5)) continue; // la otra mitad entra por su lado: aún no se tocan
        const deFrente = k.col === m.col && ((Math.abs(k.top - (m.y + m.h)) < 1.5 && caraVertical(m.tipo, k.tipo)) // m encima de k
          || (Math.abs(m.y - k.bot) < 1.5 && caraVertical(k.tipo, m.tipo)));                                        // m debajo de k
        if (deFrente) { toque = { lado: false, top: k.top }; break; }
        if (deLadoCon(k, m)) { toque = { lado: true, top: k.top }; break; } // se alinea con ese bloque (sin atravesar nada: limitarMovimiento)
      }
      if (toque) { m.necesita = toque.lado ? FUSION_LADO : FUSION; m.lado = !!toque.lado; }
      const tocaba = !!m.toca;
      m.toca = !!toque; // #68: el pintor y el sonido arrancan las chispas y el zumbido desde este primer toque
      if (m.toca && !tocaba) emitir("toque", { i, lado: !!toque.lado });
      else if (tocaba && !m.toca) emitir("roce", { i }); // dejó de tocarte sin unirse
      m.espera = toque ? Math.min(ESPERA, (m.espera || 0) + dt) : Math.max(0, (m.espera || 0) - ESPERA_BAJA * dt); // #62: primero, esperar
      const soldando = toque && m.espera >= ESPERA;
      if (soldando && !m.soldando) emitir("suelda", { i }); // pasó la espera: empieza el fundido
      m.soldando = !!soldando;
      m.contacto = soldando ? m.contacto + dt : Math.max(0, m.contacto - 3 * dt);
      if (soldando && toque.lado) { const d = toque.top - m.y; m.y += limitarMovimiento(m, Math.sign(d) * Math.min(Math.abs(d), ALINEA * dt)); } // la grúa la acerca a tu fila, sin atravesar nada
      if (soldando && m.contacto >= m.necesita) fusionar(m, toque, i);
      // perder 2: la masa asomó y no te fusionaste a tiempo
      if (m.vista && !m.fusionada) {
        m.reloj -= dt;
        if (m.reloj <= 0) return perder("Se acabó el plazo para enganchar un bloque.", "plazo");
      }
    }
  }

  // un polígono (horario en pantalla) metido d hacia dentro: cada lado se corre d en paralelo y las esquinas van a inglete.
  // Sirve también para las formas cóncavas (arco, cuna), que encogidas hacia su centro se saldrían por la parte vacía.
  function encoger(q, d) {
    const n = q.length, lados = q.map(([x1, y1], i) => {
      const [x2, y2] = q[(i + 1) % n], L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L * d, ny = (x2 - x1) / L * d;
      return [x1 + nx, y1 + ny, x2 + nx, y2 + ny];
    });
    return lados.map((a, i) => {
      const b = lados[(i + n - 1) % n], ax = a[2] - a[0], ay = a[3] - a[1], bx = b[2] - b[0], by = b[3] - b[1], den = bx * ay - by * ax;
      if (Math.abs(den) < 1e-9) return [a[0], a[1]]; // dos lados seguidos en línea
      const s = ((a[0] - b[0]) * ay - (a[1] - b[1]) * ax) / den;
      return [b[0] + s * bx, b[1] + s * by];
    });
  }
  // el contorno punteado de una celda del hueco, metido hacia dentro: caja, ◣ y ◥ como siempre (◢ y ◤, su espejo); las
  // demás, su silueta corrida 10 u (las patas del arco, menos: son finas)
  function contorno(t, x, y, w, h) {
    const tipo = F.esCaja(t) ? "caja" : t;
    if (tipo === "caja") return trazo(x + 8, y + 8, w - 16, h - 16);
    if (tipo === "tri") return trazo(x + 10, y + 24, w - 44, h - 34, t);
    if (tipo === "tri2") return trazo(x + 34, y + 10, w - 44, h - 34, t);
    if (tipo === "tri3") return trazo(x + 34, y + 24, w - 44, h - 34, t);
    if (tipo === "tri4") return trazo(x + 10, y + 10, w - 44, h - 34, t);
    ctx.beginPath();
    encoger(F.puntos(t, x, y, w, h), tipo === "arco" ? 0.35 * 0.08 * w : 10).forEach(([px, py], k) => (k ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    ctx.closePath();
  }
  function capaMasas() {
    ctx.save();
    // caída rápida: cuánto «¡fuf!» hay (0 cayendo a 110 px/s o menos, 1 desde unos 330 px/s)
    const fuf = partida.estado === "juego" ? Math.max(0, Math.min(1, (-mundo.vel - 150) / 900)) : 0;
    if (fuf > 0.5) ctx.translate((Math.random() - 0.5) * 6 * fuf, (Math.random() - 0.5) * 4 * fuf); // temblor
    const dyV = Math.round(vista.dy); // mirar el mapa: el mundo se dibuja corrido dyV hacia abajo
    // arquitectura: juntas del piso que corren hacia abajo al avanzar; al caer rápido dejan un rastro hacia abajo
    const junta = 4 * CELDA;
    const rastro = fuf * 70;
    ctx.save();
    ctx.translate(0, dyV);
    let y0 = (mundo.avance % junta) - junta;
    if (dyV > 0) y0 -= Math.ceil(dyV / junta) * junta;
    for (let y = y0; y < H - dyV; y += junta) {
      if (rastro > 1) {
        const g = ctx.createLinearGradient(0, y, 0, y + 6 + rastro);
        g.addColorStop(0, "rgba(214,214,214,.9)");
        g.addColorStop(1, "rgba(214,214,214,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, y, W, 6 + rastro);
      }
      ctx.fillStyle = "#e4e4e4";
      ctx.fillRect(0, y, W, 6);
    }
    ctx.restore();
    // estelas de velocidad (en la pantalla, no en el mundo)
    if (fuf > 0) {
      ctx.fillStyle = `rgba(140,140,140,${0.75 * fuf})`;
      for (const e of estelas) ctx.fillRect(e.x, e.y, e.ancho, e.largo * (0.6 + fuf * 1.4));
    }
    ctx.save();
    ctx.translate(0, dyV);
    // masas sueltas: se oscurecen hacia el gris de la ficha mientras están pegadas
    for (const m of masas) {
      if (m.fusionada || m.y + dyV > H || m.y + m.h + dyV < 0) continue;
      const k = Math.min(1, m.contacto / (m.necesita || FUSION));
      const g = Math.round(156 + (74 - 156) * k);
      ctx.fillStyle = `rgb(${g},${g},${g})`;
      trazo(CARRIL_X(m.col) + MARGEN, Math.round(m.y), COL - 2 * MARGEN, m.h, m.tipo);
      ctx.fill();
    }
    // el molde: macizo oscuro con la figura hueca arriba (cada celda del hueco, con su contorno punteado)
    const my = Math.round(moldeY());
    if (my + dyV < H) {
      ctx.fillStyle = "#2a2a2a";
      ctx.fillRect(0, my, W, H - dyV - my);
      const fig = figura();
      // aire: si el hueco de una columna empieza más abajo del borde (el pie de la L), lo de encima está abierto
      const aire = [];
      for (let col = 0; col < 3; col++) {
        const cs = fig.filter((c) => c.col === col);
        const tope = cs.length ? Math.min(...cs.map((c) => c.dy)) : 0;
        if (tope > 0) aire.push({ col, dy: 0, h: tope });
      }
      ctx.fillStyle = "#ffffff";
      for (const c of aire) ctx.fillRect(CARRIL_X(c.col) + MARGEN, my + c.dy, COL - 2 * MARGEN, c.h);
      const abierto = [...aire, ...fig];
      for (const a of abierto) for (const b of abierto) { // puentes entre lo abierto de columnas vecinas (solo cara contra cara)
        if (b.col !== a.col + 1 || (!aire.includes(a) && !aire.includes(b)) || !caraLado(a.tipo, b.tipo)) continue;
        const s0 = Math.max(a.dy, b.dy), s1 = Math.min(a.dy + a.h, b.dy + b.h);
        if (s1 > s0) ctx.fillRect(CARRIL_X(b.col) - MARGEN, my + s0, 2 * MARGEN, s1 - s0);
      }
      ctx.fillStyle = "#f6f6f6";
      for (const c of fig) { trazo(CARRIL_X(c.col) + MARGEN, my + c.dy, COL - 2 * MARGEN, c.h, c.tipo); ctx.fill(); }
      for (const a of fig) for (const b of fig) {
        if (b.col !== a.col + 1 || !caraLado(a.tipo, b.tipo)) continue;
        const s0 = Math.max(a.dy, b.dy), s1 = Math.min(a.dy + a.h, b.dy + b.h);
        if (s1 > s0) ctx.fillRect(CARRIL_X(b.col) - MARGEN, my + s0, 2 * MARGEN, s1 - s0);
      }
      ctx.save();
      ctx.setLineDash([10, 8]);
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#9c9c9c";
      for (const c of fig) { contorno(c.tipo, CARRIL_X(c.col) + MARGEN, my + c.dy, COL - 2 * MARGEN, c.h); ctx.stroke(); }
      ctx.restore();
    }
    // la ficha: sus bloques y los puentes entre bloques vecinos (cara contra cara), para que se lea como una sola pieza
    const ox = jug.x - CARRIL_X(jug.carril) + jug.golpe * 18;
    ctx.fillStyle = "#4a4a4a";
    const bs = bloques();
    for (const { col, top, bot, tipo } of bs) { trazo(CARRIL_X(col) + ox + MARGEN, top, COL - 2 * MARGEN, bot - top, tipo); ctx.fill(); }
    for (const a of bs) for (const b of bs) {
      if (b.col !== a.col + 1 || !caraLado(a.tipo, b.tipo)) continue;
      const s0 = Math.max(a.top, b.top), s1 = Math.min(a.bot, b.bot);
      if (s1 > s0) ctx.fillRect(CARRIL_X(b.col) + ox - MARGEN, s0, 2 * MARGEN, s1 - s0);
    }
    if (jug.destello > 0) { // encaje: un contorno breve alrededor de la ficha
      ctx.strokeStyle = `rgba(29,28,34,${jug.destello / 0.3})`;
      ctx.lineWidth = 6;
      for (const { col, top, bot, tipo } of bs) { trazo(CARRIL_X(col) + ox + MARGEN - 3, top - 3, COL - 2 * MARGEN + 6, bot - top + 6, tipo); ctx.stroke(); }
    }
    ctx.restore();
    // el tiempo que queda con la masa más urgente (barra arriba, dentro del área segura; sin plazo, no hay barra)
    const urgente = masas.filter((m) => m.vista && !m.fusionada).sort((a, b) => a.reloj - b.reloj)[0];
    if (urgente && Number.isFinite(tiempo())) {
      const x = SEGURA.x, y = 3 * CELDA + 14, w = W - 2 * SEGURA.x, h = 12;
      ctx.fillStyle = "#e4e4e4";
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#4a4a4a";
      ctx.fillRect(x, y, w * Math.max(0, urgente.reloj / tiempo()), h);
    }
    // carteles provisionales (la tipografía de verdad llega en la capa 6)
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const sec = seccionDe(nivel);
    if (partida.estado === "espera") {
      ctx.fillStyle = "#4a4a4a";
      ctx.font = "700 34px system-ui, sans-serif";
      ctx.fillText(`${sec.id === "easy" ? "" : sec.id + " · "}Piso ${sec.k + 1}`, W / 2, 12.5 * CELDA);
      ctx.font = "600 26px system-ui, sans-serif";
      ctx.fillText("Mantén pulsado para subir el gancho", W / 2, 14 * CELDA);
    } else if (partida.estado === "perdido") {
      ctx.fillStyle = "rgba(255,255,255,.86)";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#1d1c22";
      ctx.font = "700 48px system-ui, sans-serif";
      ctx.fillText("Perdiste", W / 2, 13 * CELDA);
      ctx.font = "500 24px system-ui, sans-serif";
      ctx.fillText(partida.motivo, W / 2, 14.5 * CELDA);
      if (!director) {
        ctx.fillStyle = "#6b6a72";
        ctx.font = "500 22px system-ui, sans-serif";
        ctx.fillText("Toca para volver a empezar", W / 2, 16.5 * CELDA);
      }
    } else if (partida.estado === "ganado") {
      ctx.fillStyle = "#1d1c22";
      ctx.font = "700 48px system-ui, sans-serif";
      ctx.fillText("¡Encajó!", W / 2, 13 * CELDA);
      if (!director) {
        ctx.fillStyle = "#6b6a72";
        ctx.font = "500 22px system-ui, sans-serif";
        ctx.fillText(nivel + 1 < NIVELES.length ? `Toca para el piso ${nivel + 2}` : "Edificio terminado · toca para empezar otro", W / 2, 14.5 * CELDA);
      }
    }
    ctx.restore();
  }
  reiniciar();

  // #57: la flechita de pausa, abajo al centro. Al tocarla sube un menú y el juego se pausa: muestra la figura que hay que
  // armar y un botón para recomenzar el nivel. Se cierra tocando la flecha otra vez o fuera del menú (o con Esc).
  // Con director, la flecha y Esc no lo abren (la interfaz tiene su propia pausa: J.pausar).
  const MENU = { abierto: false, desde: 0, alto: 620, carga: performance.now() };
  const FLECHA = { x: W / 2, y: H - 46 };                  // cerrada: abajo al centro
  const flechaAbierta = () => ({ x: W / 2, y: H - MENU.alto + 50 });
  const BOTON_REINICIO = { x: W / 2, y: H - 150, r: 64 };
  // #64: pista y solución, a los lados de recomenzar. soluciones.js (lo escribe tools/resolver.mjs jugando con este mismo
  // motor) trae por nivel el orden en que se cogen los bloques y desde qué lado. Cada toque de la pista enseña un paso más
  // (el que toca coger titila en la figura del menú y colgado en el mundo); la solución los enseña todos, en orden. Sin texto (#44).
  const BOTON_PISTA = { x: W / 2 - 200, y: H - 150, r: 50 };
  const BOTON_SOLUCION = { x: W / 2 + 200, y: H - 150, r: 50 };
  function firmaNivel(n) { // la misma de tools/resolver.mjs: si el nivel cambia en el constructor, su solución deja de valer
    const s = JSON.stringify([n.figura.map((c) => [c.col, c.dy, c.tipo || "caja"]).sort(), n.masas.map((m) => [m.col, m.y0, m.tipo || "caja"]), n.tiempo || TIEMPO]);
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
    return (h >>> 0).toString(36);
  }
  // AYUDA: sol = la solución guardada (la de la pista y la solución); regalo = la ruta de primeros-pasos.js cuando no hay sol
  // (solo se pinta); base = lo que regala la sección (un número de pasos o «todo»); extra = pistas pedidas más pasos enseñados por
  // un fallo; pedido = se pidió la solución; gratis = cuántos de los extra enseñó un fallo. vistos y todo se calculan en cada
  // lectura: con la ayuda apagada (ajustes.ayuda === false) lo regalado no cuenta, lo pedido sí.
  const AYUDA = { de: null, sol: null, regalo: null, base: 0, extra: 0, pedido: false, vistos: 0, todo: false, desde: 0, nada: 0, gratis: 0 };
  const ayudaOn = () => ajustes.ayuda !== false;
  function ayuda() { // al cambiar de nivel (o al editarlo en el constructor) las pistas vuelven a cero; al recomenzar, no
    const n = NIVELES[nivel];
    if (AYUDA.de !== n) {
      const firma = firmaNivel(n), sol = (window.SOLUCIONES || {})[firma] || null;
      const base = window.DESNUDO ? 0 : REGALO_SECCIONES[seccionDe(nivel).id] || 0;
      const r = !sol && base ? (window.PRIMEROS_PASOS || {})[firma] : null;
      Object.assign(AYUDA, { de: n, sol, regalo: r && Array.isArray(r.pasos) && r.pasos.length ? r : null, base, extra: 0, pedido: false,
        desde: performance.now(), nada: 0, gratis: 0 });
    }
    const total = AYUDA.sol ? AYUDA.sol.pasos.length : 0, on = ayudaOn();
    const base = !on ? 0 : AYUDA.base === "todo" ? total : Math.min(total, AYUDA.base || 0);
    AYUDA.todo = total > 0 && (AYUDA.pedido || (on && AYUDA.base === "todo"));
    AYUDA.vistos = AYUDA.todo ? total : Math.min(total, base + AYUDA.extra);
    return AYUDA;
  }
  // la ruta que se pinta (el amarillo y la flecha en el mundo, los números de orden y el plano): la de la solución con lo que
  // ya se ve o, sin solución guardada, la regalada de primeros-pasos.js. numeros: cada bloque lleva su número de orden.
  function ruta() {
    const a = ayuda(), on = ayudaOn(), conNumeros = (r) => on && r.vistos > 0 && r.vistos >= r.sol.pasos.length && NUMEROS_SECCIONES.includes(seccionDe(nivel).id);
    let r = { sol: null, vistos: 0, todo: false, desde: a.desde, numeros: false, regalada: false };
    if (a.sol) r = { sol: a.sol, vistos: a.vistos, todo: a.todo, desde: a.desde, numeros: false, regalada: false };
    else if (a.regalo && on) {
      const total = a.regalo.pasos.length;
      r = { sol: a.regalo, vistos: a.base === "todo" ? total : Math.min(total, a.base || 0), todo: a.base === "todo", desde: a.desde, numeros: false, regalada: true };
    }
    if (r.sol) r.numeros = conNumeros(r);
    return r;
  }
  function repetirRuta() { ayuda().desde = performance.now(); } // la animación del plano, desde el principio
  // lo que ya llevas (pedido del usuario, 29 nov 2026: con el primer bloque cogido, el plano enseña lo que tienes y lo que te
  // falta): las celdas de la figura que ocupa tu carga. Tu bloque se ancla donde dice la ruta (su inicio) si tu carga cabe ahí;
  // si no, en la primera celda de la figura donde cabe entera. null: aún no llevas nada más que tu bloque, o lo que armaste no
  // cabe en la figura. Devuelve { tengo: [{ col, fila, tipo }], total }.
  function tengo() {
    if (pieza.length < 2) return null;
    const fig = figura(), llave = (col, fila, tipo) => `${col},${fila},${tipo || "caja"}`;
    const celdas = new Set(fig.map((c) => llave(c.col, Math.round(c.dy / UNI), c.tipo)));
    const mio = pieza[0].tipo || "caja";
    const en = (col0, fila0) => pieza.map((b) => ({ col: col0 + b.dc, fila: fila0 + Math.round(b.dy / UNI), tipo: b.tipo || "caja" }));
    const cabeEn = (l) => l.every((c) => celdas.has(llave(c.col, c.fila, c.tipo))) && new Set(l.map((c) => llave(c.col, c.fila, c.tipo))).size === l.length;
    const r = ruta(), candidatos = [];
    if (r.sol && Array.isArray(r.sol.inicio)) candidatos.push([r.sol.inicio[0], r.sol.inicio[1]]);
    for (const c of fig) if ((c.tipo || "caja") === mio) candidatos.push([c.col, Math.round(c.dy / UNI)]);
    for (const [col0, fila0] of candidatos) { const l = en(col0, fila0); if (cabeEn(l)) return { tengo: l, total: fig.length }; }
    return null;
  }
  // tester (29 nov 2026), solo en REVELA_SECCIONES: cada fallo (no encaja o plazo) enseña gratis un paso más de la solución,
  // como una pista pero sin coste (no emite «pista»: ni la interfaz la cobra ni suena). Sigue entre reintentos del mismo
  // nivel (reiniciar no borra AYUDA) y se borra al ir a otro nivel. Emite «revela» { vistos, total, gratis }.
  function revelarPaso() {
    const a = ayuda();
    if (!a.sol || a.vistos >= a.sol.pasos.length) return false;
    Object.assign(a, { extra: a.extra + 1, desde: performance.now(), gratis: a.gratis + 1 });
    ayuda();
    emitir("revela", { vistos: a.vistos, total: a.sol.pasos.length, gratis: a.gratis });
    return true;
  }
  function pistaActual() { // el paso que toca: el primero de los que ya se ven cuyo bloque sigue colgado
    const r = ruta();
    if (!r.sol) return null;
    for (let k = 0; k < r.vistos; k++) { const paso = r.sol.pasos[k], m = masas[paso.m]; if (m && !m.fusionada) return { k, paso, m }; }
    return null;
  }
  // la solución guardada de cualquier nivel de la lista (para el tiempo de referencia de una sección, por ejemplo)
  function solucionDe(i = nivel) { const n = NIVELES[i]; return n ? (window.SOLUCIONES || {})[firmaNivel(n)] || null : null; }
  // lo que hacen los botones del menú (y lo que llama la interfaz): false si el nivel no tiene solución guardada
  function pedirPista() { // un paso más del plan
    const a = ayuda(), ahora = performance.now();
    if (!a.sol) { a.nada = ahora; return false; } // este nivel no tiene solución guardada: el botón tiembla
    Object.assign(a, { extra: a.extra + 1, desde: ahora });
    ayuda();
    emitir("pista", { vistos: a.vistos, todo: a.todo });
    return true;
  }
  function pedirSolucion() { // todos los pasos, en orden
    const a = ayuda(), ahora = performance.now();
    if (!a.sol) { a.nada = ahora; return false; }
    Object.assign(a, { pedido: true, desde: ahora });
    ayuda();
    emitir("pista", { vistos: a.vistos, todo: true });
    return true;
  }
  const pausado = () => pausa || MENU.abierto;
  function pausar(on = true) { // la pausa de la interfaz (aparte del menú del lienzo): congela actualizar y suelta el botón
    const antes = pausado();
    pausa = !!on;
    if (pausa) { boton.abajo = false; mundo.avanzando = false; }
    if (pausado() !== antes) emitir("pausa", { on: pausado() });
    return pausado();
  }
  function abrirMenu() {
    if (MENU.abierto) return;
    const antes = pausado();
    Object.assign(MENU, { abierto: true, desde: performance.now() }); boton.abajo = false; mundo.avanzando = false;
    if (!antes) emitir("pausa", { on: true });
  }
  function cerrarMenu() {
    if (!MENU.abierto) return;
    Object.assign(MENU, { abierto: false, desde: performance.now() });
    if (!pausado()) emitir("pausa", { on: false });
  }
  function aLogico(e) { const r = lienzo.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
  const cerca = (p, c, rx, ry = rx) => Math.abs(p.x - c.x) <= rx && Math.abs(p.y - c.y) <= ry;
  function tocarMenu(p) { // true: el toque era del menú y no llega al juego
    if (!MENU.abierto) { if (cerca(p, FLECHA, 64, 46)) { abrirMenu(); return true; } return false; }
    const toca = (b) => Math.hypot(p.x - b.x, p.y - b.y) <= b.r + 14;
    if (toca(BOTON_REINICIO)) { reiniciar(); cerrarMenu(); return true; }
    if (toca(BOTON_PISTA)) { pedirPista(); return true; }
    if (toca(BOTON_SOLUCION)) { pedirSolucion(); return true; }
    if (cerca(p, flechaAbierta(), 70, 46) || p.y < H - MENU.alto) cerrarMenu();
    return true;
  }

  // ---------- mirar el mapa y el puntero ----------
  function mirar(delta) { // solo antes de empezar o en pausa; dy > 0 mira hacia arriba
    if (partida.estado !== "espera" && !pausado()) return vista.dy;
    const dy = Math.max(vista.min, Math.min(vista.max, vista.dy + (Number(delta) || 0)));
    if (dy !== vista.dy) { vista.dy = dy; emitir("mirar", { dy }); }
    return vista.dy;
  }
  // la cámara de la partida (pedido del usuario, 29 nov 2026): siempre centra tu carga en la pantalla y, si la carga crece
  // (un bloque se suelda arriba o abajo), se recentra. Antes de empezar manda mirar(); en pausa la vista se queda donde está.
  function centroCamara() {
    let top = Infinity, bot = -Infinity;
    for (const b of pieza) { top = Math.min(top, b.dy); bot = Math.max(bot, b.dy + b.h); }
    return Math.round(H / 2 - (jugY() + (top + bot) / 2));
  }
  function volverVista(dt) { // solo mueve el dibujo: la física no sabe de la cámara
    if (partida.estado === "espera") return;
    const meta = centroCamara();
    if (Math.abs(meta - vista.dy) < 0.5) { vista.dy = meta; return; }
    vista.dy += (meta - vista.dy) * Math.min(1, dt * CAMARA);
  }
  function observarSubida() { // sube / cae: cuando el gancho empieza a subir o a caer (mantener más de un toque, soltar)
    if (mundo.avanzando === subiendo) return;
    subiendo = mundo.avanzando;
    if (partida.estado === "juego") emitir(subiendo ? "sube" : "cae", {});
  }
  function enForma(t, u, v) { // ¿el punto (u, v) de la celda unidad cae dentro de la silueta de la forma t? (par-impar)
    const q = F.de(t).puntos;
    let dentro = false;
    for (let a = 0, b = q.length - 1; a < q.length; b = a++) {
      if ((q[a][1] > v) !== (q[b][1] > v) && u < (q[b][0] - q[a][0]) * (v - q[a][1]) / (q[b][1] - q[a][1]) + q[a][0]) dentro = !dentro;
    }
    return dentro;
  }
  function bajoPuntero() { // qué hay bajo el puntero: un bloque colgado, tu carga, tu gancho o el hueco
    if (!puntero.dentro) return null;
    const x = puntero.x, y = puntero.y - vista.dy, ancho = COL - 2 * MARGEN; // en el mundo
    const en = (t, x0, y0, h) => x >= x0 && x <= x0 + ancho && y >= y0 && y <= y0 + h && enForma(t, (x - x0) / ancho, (y - y0) / h);
    for (let i = masas.length - 1; i >= 0; i--) { const m = masas[i]; if (!m.fusionada && en(m.tipo, CARRIL_X(m.col) + MARGEN, m.y, m.h)) return { tipo: "masa", i }; }
    const ox = jug.x - CARRIL_X(jug.carril), bs = bloques();
    for (const k of bs) if (en(k.tipo, CARRIL_X(k.col) + ox + MARGEN, k.top, k.bot - k.top)) return { tipo: "carga" };
    // el gancho: el cable y el motón sobre la fila más alta de tu carga, de lado a lado
    const tope = Math.min(...bs.map((k) => k.top)), fila = bs.filter((k) => k.top < tope + 1).map((k) => CARRIL_X(k.col));
    const pg = window.PINTOR && window.PINTOR.gancho; // el pintor sabe dónde dibujó el gancho (según la silueta de la fila de arriba)
    const gx = pg && Number.isFinite(pg.x) ? pg.x : (Math.min(...fila) + Math.max(...fila) + COL) / 2 + ox;
    if (y < tope && Math.abs(x - gx) <= 36) return { tipo: "gancho" };
    const my = moldeY();
    for (const c of figura()) if (en(c.tipo, CARRIL_X(c.col) + MARGEN, my + c.dy, c.h)) return { tipo: "hueco" };
    return null;
  }
  function revisarHover() {
    const b = bajoPuntero(), clave = b ? `${b.tipo}:${b.i ?? -1}` : "";
    if (clave === hover) return;
    hover = clave;
    emitir("hover", { tipo: b ? b.tipo : null, i: b && b.tipo === "masa" ? b.i : -1 });
  }
  function ponerPuntero(p) {
    puntero.x = p.x; puntero.y = p.y;
    puntero.dentro = p.x >= 0 && p.x <= W && p.y >= 0 && p.y <= H;
    revisarHover();
  }

  // ---------- entradas ----------
  // con director, un toque o una tecla sobre la interfaz (botones, enlaces, campos o lo que esté dentro de [data-ui]) no es
  // el botón del juego; escribir en un campo nunca lo es
  const deUI = (e) => !!(e.target && typeof e.target.closest === "function" && e.target.closest("button, a, input, textarea, select, label, [contenteditable], [data-ui]"));
  let dedo = null; // el puntero que tiene pulsado el botón: un segundo dedo ni pulsa ni suelta
  const soltarSinToque = () => { dedo = null; if (!boton.abajo) return; boton.desde = -1e9; soltar(); }; // se canceló: suelta, pero no cambia de carril
  addEventListener("pointerdown", (e) => {
    if (director && deUI(e)) return;
    e.preventDefault();
    const p = aLogico(e);
    ponerPuntero(p);
    if ((!director || MENU.abierto) && tocarMenu(p)) return;
    if (dedo !== null && e.pointerId !== dedo && boton.abajo) return;
    dedo = e.pointerId;
    pulsar(ladoDe(p.x)); // a un lado de tu carga, el toque corto va hacia ese lado
  });
  addEventListener("pointermove", (e) => ponerPuntero(aLogico(e)));
  addEventListener("pointerout", (e) => { if (!e.relatedTarget) { puntero.dentro = false; revisarHover(); } });
  addEventListener("pointerup", (e) => { if (dedo !== null && e.pointerId !== dedo) return; dedo = null; soltar(); });
  addEventListener("pointercancel", (e) => { if (dedo === null || e.pointerId === dedo) soltarSinToque(); });
  addEventListener("blur", soltarSinToque);
  addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") soltar(); });
  addEventListener("contextmenu", (e) => e.preventDefault());

  // al encajar, el siguiente nivel empieza solo apenas termina el parpadeo de la carga (#50); tocar antes lo adelanta
  // (sin director: con director, el paso de nivel lo decide la interfaz)
  const PASO_NIVEL_MS = 1150;
  function actualizar(dt) {
    if (ajustes.velocidad > 0 && ajustes.velocidad < 1) dt *= ajustes.velocidad; // accesibilidad: el mundo va más despacio (1, 0,75 o 0,5)
    if (pausado()) return; // en pausa no corre nada: ni la corriente, ni los plazos, ni el paso de nivel
    enPaso = true;
    try {
      actualizarMasas(dt);
      observarSubida();
      volverVista(dt);
    } finally { enPaso = false; }
    soltarCola();
    if (!director && partida.estado === "ganado" && performance.now() - partida.desde >= PASO_NIVEL_MS) irNivel(nivel + 1);
  }

  function pintar() {
    ctx.setTransform(esc, 0, 0, esc, 0, 0);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);
    if (st.capas[2]) (st.pintor || capaMasas)(); // st.pintor: otro dibujante de la capa 2 (pruebas de falso 3D)
    if (st.capas[1]) capaReticula();
  }

  let antes = performance.now();
  let falloPintar = ""; // el último error del pintor, para no repetirlo en cada cuadro
  function cuadro(ahora) {
    const dt = Math.min(0.05, (ahora - antes) / 1000);
    antes = ahora;
    actualizar(dt);
    if (puntero.dentro) revisarHover(); // el mundo se mueve bajo un puntero quieto
    try { pintar(); } catch (e) { if (falloPintar !== String(e)) { falloPintar = String(e); console.error("El pintor falló (el juego sigue):", e); } }
    requestAnimationFrame(cuadro);
  }
  requestAnimationFrame(cuadro);

  addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (deUI(e)) return; // escribir en la interfaz (un nombre, un ajuste) no toca el juego
    const esBoton = (e.key === " " || e.key === "Enter") && !e.repeat;
    const lado = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0; // ← →: un carril hacia ese lado (↑ ↓: mirar)
    if (lado) { e.preventDefault(); if (!e.repeat) tocarLado(lado); return; }
    if (director) { if (esBoton) { e.preventDefault(); pulsar(); } return; } // con director solo cuenta el botón (y ← →)
    if (e.key >= "1" && e.key <= "8") st.capas[e.key] = !st.capas[e.key];
    else if (e.key === "n" || e.key === "N") irNivel(nivel + 1); // atajo de prueba: saltar al siguiente nivel
    else if (e.key === "Escape") MENU.abierto ? cerrarMenu() : abrirMenu();
    else if (esBoton) { e.preventDefault(); if (!MENU.abierto) pulsar(); }
  });

  function irNivel(i) { nivel = ((i % NIVELES.length) + NIVELES.length) % NIVELES.length; AYUDA.de = null; reiniciar(); }

  window.JUEGO = {
    W, H, CELDA, COL, UNI, MARGEN, ESPERA, TRI, TRI2, esTri, pareja, anida, caraVertical, caraLado, SEGURA, TIEMPO, CARRIL_X, jugY, ctx, st, jug, mundo, boton, partida, estelas,
    pulsar, soltar, cambiarCarril, actualizar, reiniciar, irNivel, pintar, pintarPlano: capaMasas, trazo,
    get nivel() { return nivel; }, get niveles() { return NIVELES; }, get pieza() { return pieza; }, get masas() { return masas; },
    figura, tiempo, bloques, peso, caida, moldeY, superficie,
    menu: MENU, FLECHA, flechaAbierta, BOTON_REINICIO, abrirMenu, cerrarMenu, tocarMenu,
    BOTON_PISTA, BOTON_SOLUCION, firmaNivel, ayuda, pistaActual, ruta, repetirRuta, tengo, NUMEROS_SECCIONES,
    // CONTRATOS.md (29 nov): formas, secciones, eventos, director, pausa, ajustes, mirar el mapa, puntero y pistas
    get FORMAS() { return F; }, SECCIONES, seccionDe, ponerNiveles, solucionDe,
    on, emitir,
    get director() { return director; }, set director(v) { director = v || null; if (director && MENU.abierto) cerrarMenu(); },
    pausar, get pausado() { return pausado(); },
    get ajustes() { return ajustes; }, set ajustes(v) { Object.assign(ajustes, v); },
    vista, mirar, puntero, bajoPuntero, pedirPista, pedirSolucion,
    // 29 nov 2026: toque a un lado, encaje al perder, paso gratis por fallo, plazo por sección y espera del rojo
    ladoDe, tocarLado, revelarPaso, noEncaja: () => (partida.estado === "perdido" ? partida.noEncaja || null : null),
    PLAZO_SECCION, REVELA_SECCIONES, REGALO_SECCIONES, CAIDA_NIVELES, nivelCaida, NO_ENCAJA_MS, NO_ENCAJA_TOQUE_MS, cabe, limitarMovimiento,
  };
  if (F.respaldo) pedirFormas();
})();
