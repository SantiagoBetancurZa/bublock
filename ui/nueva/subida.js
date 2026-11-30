// ui/nueva/subida.js · Headache Ball · la subida al ranking (mesa ui-nueva/subida.html, bitácora #82). Pantalla nueva entre el
// fin de ronda y el ranking: sale cuando la ronda entra al ranking y el envío sale bien (ui.js pone E.subida = { nombre,
// total, ms, seccion, puesto } y llama mostrar("subida")). Solo el nombre (arriba) y el horómetro (abajo): el contador
// cuenta como uno de máquina, los dos chocan (A · Choque) y quedan fundidos en tu fila, que sube adelantando hasta tu
// puesto en la tabla real de la sección (o se queda fija bajo «⋮» si vas fuera de los seis) y llega la pila de pestañas
// del ranking con tu sección nítida. Ese último cuadro es el ranking: al llegar, la pantalla pasa al ranking de verdad
// (pestaña de tu sección; su «atrás» vuelve al fin de ronda). Tocar en cualquier parte salta al final; con «sin
// movimiento», directo al final. «Atrás» vuelve al fin de ronda. Contrato: ui/nueva/CONTRATO.md.
(function () {
  "use strict";
  const N = window.UI_NUEVA;
  if (!N) return;

  // ---------- tiempos (s) y sitios de la mesa ----------
  const T = { llega: 0.6, contIni: 0.8, contFin: 3.8, golpe: 0.3, fusIni: 4.2, fusFin: 6.2, filasIni: 6.3, subeIni: 6.9, subeFin: 8.7, cuentaFin: 8.3, pilaIni: 9.0, fin: 9.8 };
  const ESPERA = 0.6, ESPERA_QUIETA = 1.2;              // el cuadro final, antes de pasar al ranking
  const P0 = { x: 360, y: 615 };                        // centro de tu fila fija: ahí se funden
  const N0 = { x: 40, y: 440, w: 640, h: 120 };         // la masa del nombre
  const CY = 600;                                       // arriba del contador
  const BARRA = { x: 40, y: 578, w: 640, h: 74 };       // tu fila fija del ranking
  const FILA_Y = (i) => 140 + i * 68;                   // filas de la tabla (60 de alto)
  const SEIS = 6;
  const PILA = [{ x: 40, y: 1000, w: 640, h: 160, op: 1, blur: 0, f: 52 }, { x: 80, y: 860, w: 560, h: 120, op: 0.45, blur: 3, f: 36 },
    { x: 120, y: 740, w: 480, h: 100, op: 0.25, blur: 6, f: 30 }];
  const NCH = 16;
  const D = T.fusFin - T.fusIni, FI = 0.4;              // el choque, a 0,4 de la fusión (5,0 s)

  // ---------- utilidades ----------
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const prog = (t, a, b) => clamp((t - a) / (b - a));
  const salida = (k) => 1 - Math.pow(1 - k, 3);
  const vaiven = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const suave = (k) => k * k * (3 - 2 * k);
  const latido = (t, a, d, f) => { const k = prog(t, a, a + d); return k > 0 && k < 1 ? Math.sin(k * Math.PI) * f : 0; };
  const rebote = (x) => Math.exp(-7 * x) * Math.cos(x * 30);  // resorte que se apaga
  const azar = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
  const px = (v) => `${Math.round(v * 100) / 100}px`;
  const caja = (d, x, y, w, h) => { const s = d.style; s.left = px(x); s.top = px(y); s.width = px(w); s.height = px(h); };
  const cajaC = (d, cx, cy, w, h) => caja(d, cx - w / 2, cy - h / 2, w, h);
  const escritura = (n) => (/\p{Script=Han}/u.test(n) ? ' lang="zh"' : /\p{Script=Devanagari}/u.test(n) ? ' lang="hi"' : "");

  // ---------- los datos: tu ronda, lo que llevas acumulado y el ranking único (#86), sin tu fila ----------
  // El contador cuenta los puntos de esta ronda; al chocar se funden en tu fila, que ya muestra todo lo acumulado.
  function datos(h) {
    const E = h.E, s = E.subida || {};
    const nombre = String(s.nombre || ""), total = Math.max(0, Math.round(Number(s.total) || 0));
    const seccion = s.seccion || (E.fin && E.fin.seccion) || "easy";
    let lista = [];
    try { const rk = h.R(), tb = rk && rk.tabla("general"); lista = (tb && tb.entradas) || []; } catch (e) { lista = []; }
    const yo = nombre.toLowerCase();
    let mia = lista.findIndex((e) => String(e.nombre).toLowerCase() === yo);
    if (mia < 0) mia = lista.findIndex((e) => e.yo);
    const fila = mia >= 0 ? lista[mia] : null;
    const acum = fila ? fila.puntos : total, ms = fila ? fila.ms : Number(s.ms) || 0;
    const otras = lista.filter((e, i) => i !== mia);
    let puesto = Number(s.puesto) || (fila ? fila.puesto || mia + 1 : 0);
    if (!puesto) puesto = otras.filter((e) => e.puntos > acum || (e.puntos === acum && e.ms < ms)).length + 1;
    const filas = otras.slice(0, SEIS), dentro = puesto <= SEIS;
    // el sitio de tu fila entre las seis (si la tabla local tiene menos filas que tu puesto, justo debajo de la última)
    return { nombre, total, acum, ms, seccion, puesto, dentro, filas, lugar: Math.min(puesto, filas.length + 1) };
  }
  // la pila del ranking girada hasta tu sección: delante la tuya, detrás las dos que siguen
  function pestanas(h, seccion) {
    const P = h.PESTANAS || ["general", ...h.ORDEN], i0 = Math.max(0, P.indexOf(seccion));
    return [0, 1, 2].slice(0, Math.min(3, P.length)).map((j) => P[(i0 + j) % P.length]); // con un solo ranking, una sola
  }

  // ---------- el fondo y el aire (los de los menús; la ciudad empieza baja y sube con la pila) ----------
  const FONDO = `
    <div class="fondo" aria-hidden="true">
      <div class="cielo"></div><div class="mastil"></div>
      <img class="nube" src="img/nube-4.webp" alt="" style="left:470px; top:40px; width:270px; height:140px;">
      <img class="nube" src="img/nube-2.webp" alt="" style="left:-60px; top:500px; width:380px; height:203px;">
      <div class="lejana"></div>
      <div class="ciudad"><span style="left:0; width:120px; top:720px;"></span><span style="left:120px; width:130px; top:690px;"></span><span style="left:250px; width:130px; top:735px;"></span><span style="left:380px; width:120px; top:700px;"></span><span style="left:500px; width:120px; top:725px;"></span><span style="left:620px; width:100px; top:695px;"></span></div>
    </div>
    <div class="aire bajo" aria-hidden="true"><div class="sol"></div><div class="rayos"></div><div class="bruma"></div><div class="brillo"></div></div>`;
  const AIRE_SOBRE = `<div class="aire sobre" aria-hidden="true"><div class="luz-choque"></div><div class="vineta"></div><div class="grano"></div></div>`;

  // ---------- el HTML ----------
  function html(h) {
    if (!h.E.subida) return `<div class="nv-pantalla nv-subida" data-ui>${FONDO}${AIRE_SOBRE}</div>`;
    const { t, num, esc } = h, d = datos(h);
    const filas = d.filas.map((e) => `<div class="fila"><span class="puesto"></span><span class="nombre"${escritura(e.nombre)}>${esc(e.nombre)}</span><span class="puntos">${esc(num(e.puntos))}</span><span class="tiempo">${esc(h.reloj(e.ms))}</span></div>`).join("");
    const grupos = pestanas(h, d.seccion).map((id, j) => `<div class="grupo${j === 0 ? " activa" : ""}">${esc(id === "general" ? t("ranking.titulo") : t("seccion." + id))}</div>`).join("");
    const puntos = [...String(num(d.acum))].map((c) => (/\p{Nd}/u.test(c) ? `<span class="dig">${esc(c)}</span>` : `<span>${esc(c)}</span>`)).join("");
    const cifras = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((c) => `<span><b>${c}</b></span>`).join("");
    const rodillos = [0, 1, 2, 3, 4].map((k) => `<div class="rodillo${k === 4 ? " unidades" : ""}" style="left:${k * 130}px; --dx:${-130 * k}px;"><div class="tira">${cifras}</div></div>`).join("");
    const resumen = `${d.nombre} · ${t("hud.puntos", { n: d.total })} · ${t("ranking.titulo")}: ${num(d.acum)} · ${t("ranking.puesto")} ${num(d.puesto)}`;
    return `
    <div class="nv-pantalla nv-subida" data-ui>
      ${FONDO}
      <p class="nv-oculto">${esc(resumen)}</p>
      <div class="escena" aria-hidden="true">
        ${filas}
        <div class="tres">⋮</div>
        ${grupos}
        <div class="estela vel arriba"></div><div class="estela vel abajo"></div><div class="estela fila-luz"></div>
        <div class="barra"><span class="b-puesto"></span><span class="b-nombre"${escritura(d.nombre)}>${esc(d.nombre)}<span class="tu">${esc(t("ranking.tu"))}</span></span><span class="b-puntos">${puntos}</span><span class="b-tiempo">${esc(h.reloj(d.ms))}</span></div>
        <div class="contador">${rodillos}</div>
        <div class="onda"></div><div class="onda"></div>
        <div class="destello"></div>
        ${'<div class="chispa"></div>'.repeat(NCH)}
      </div>
      ${AIRE_SOBRE}
    </div>`;
  }

  // ---------- la coreografía ----------
  // chispas: τ = segundos desde el choque; salen de los bordes de arriba y de abajo de la barra
  const rafaga = (tau, cy) => Array.from({ length: NCH }, (_, i) => {
    if (tau <= 0) return null;
    const r1 = azar(i, 1), r2 = azar(i, 2), r3 = azar(i, 3), arriba = i % 2 === 0, g = 1600;
    const ox = 60 + (i / (NCH - 1)) * 600, oy = cy + (arriba ? -37 : 37);
    const vx = (ox - 360) * (1 + r1) * 0.9, vy = (arriba ? -1 : 1) * (260 + r2 * 420);
    const k = clamp(tau / (0.55 + r3 * 0.3));
    return { x: ox + vx * tau, y: oy + vy * tau + 0.5 * g * tau * tau, s: (10 + r3 * 12) * (1 - 0.5 * k), rot: (r1 - 0.5) * 720 * tau, op: 1 - k * k };
  });
  // 3 · fusión, A · Choque: todo lo que cambia en f (0–1); acaba en tu fila fija
  function fusion(f, t, a) {
    const st = {
      bar: { cx: 360, cy: N0.y + 60 - 60 * (1 - a), w: 640, h: 120 }, bsx: 1, bsy: 1,
      nf: 0, nx: 0, cont: { cx: 360, cy: CY + 100 + 60 * (1 - a), sx: 1, sy: 1, op: a },
      pts: { op: 0, s: 1 }, extras: 0, sac: [0, 0], zoom: 1, destello: null, ondas: [], chispas: null,
    };
    if (f <= 0) return st;
    const fin = { cy: P0.y, h: BARRA.h };
    const w = suave(prog(f, 0, 0.25));                       // toman impulso
    const r = Math.pow(prog(f, 0.25, FI), 2.6);              // se lanzan, cada vez más rápido
    const i = prog(f, FI, 1), tau = t - T.fusIni - FI * D;   // τ en segundos reales (sigue después de la fusión)
    if (f < FI) {
      st.bar.cy = lerp(500 - 46 * w, fin.cy, r); st.bar.h = lerp(120, fin.h, r);
      st.bsx = 1 + 0.03 * w - 0.03 * r; st.bsy = 1 - 0.08 * w + 0.1 * Math.sin(Math.PI * r);
      st.nf = 0.45 * r;
      st.cont.cy = lerp(CY + 100 + 40 * w, fin.cy, r);
      st.cont.sx = st.cont.sy = lerp(1 - 0.06 * w, 0.37, r);
      st.sac = [Math.sin(t * 95) * 3 * w * (1 - r), 0];
      st.zoom = 1 + 0.025 * r;
    } else {
      const rb = rebote(i);
      st.bar.cy = fin.cy; st.bar.h = fin.h;
      st.bsx = 1 + 0.1 * rb; st.bsy = 1 - 0.38 * rb;
      st.nf = 0.45 + 0.55 * salida(prog(i, 0, 0.4)); st.nx = salida(prog(i, 0, 0.4));   // nombre a la izquierda y cifra a la derecha
      const m = salida(prog(i, 0, 0.35));
      st.cont.cx = lerp(360, 560 - 320 * 0.16, m); st.cont.cy = fin.cy;
      st.cont.sx = st.cont.sy = lerp(0.37, 0.16, m); st.cont.op = 1 - prog(i, 0.3, 0.4);
      st.pts = { op: prog(i, 0.3, 0.4), s: 1 + 0.5 * (1 - salida(prog(i, 0.3, 0.55))) };
      st.extras = prog(i, 0.45, 0.65);
      const amp = 16 * Math.exp(-9 * i);
      st.sac = [Math.sin(tau * 70) * amp, Math.cos(tau * 83) * amp * 0.6];
      st.zoom = 1 + 0.035 * Math.exp(-7 * tau);
      const fl = prog(i, 0, 0.3);
      st.destello = { cx: 360, cy: fin.cy, w: 640 + 260 * salida(fl), h: 74 + 240 * salida(fl), op: Math.pow(1 - fl, 1.6) };
      st.ondas = [0, 0.07].map((dd) => { const q = prog(i, dd, dd + 0.5);
        return q <= 0 || q >= 1 ? null : { cx: 360, cy: fin.cy, w: 640 + 320 * salida(q), h: 74 + 300 * salida(q), op: 0.9 * (1 - q), r: 12 + 40 * q }; });
      st.chispas = rafaga(tau, fin.cy);
    }
    return st;
  }
  function pintarRodillos(tiras, v) { // cada rodillo arrastra al de su izquierda al pasar de 9 a 0
    tiras.forEach((tira, k) => {
      const pot = 10 ** (4 - k);
      let pos;
      if (pot === 1) pos = v % 10;
      else { const low = v % pot; pos = (Math.floor(v / pot) % 10) + (low > pot - 1 ? low - (pot - 1) : 0); }
      tira.style.transform = `translateY(${(-pos * 200).toFixed(2)}px)`;
    });
  }

  function pintar(s, t) {
    const { q, d, h } = s, dentro = d.dentro;
    const a = salida(prog(t, 0, T.llega));                                         // 1 · llegada
    // 2 · conteo: arranca lento, se dispara y frena largo
    const u = prog(t, T.contIni, T.contFin);
    pintarRodillos(q.tiras, d.total * (1 - Math.pow(1 - u, 4)) * suave(prog(u, 0, 0.25)));
    const golpe = latido(t, T.contFin, T.golpe, 0.06);
    // 3 · fusión
    const f = prog(t, T.fusIni, T.fusFin), st = fusion(f, t, a);
    // 4 · lugar: tu fila sube adelantando (si entras entre las seis) o se queda fija
    const sv = dentro ? vaiven(prog(t, T.subeIni, T.subeFin)) : 0;
    const bcy = lerp(st.bar.cy, FILA_Y(d.lugar - 1) + 30, sv), bh = lerp(st.bar.h, 60, sv), by = bcy - bh / 2;
    const finLugar = dentro ? T.subeFin : T.cuentaFin;
    const pulso = 1 + golpe * 0.4 + latido(t, finLugar, 0.3, 0.04);
    caja(q.barra, st.bar.cx - st.bar.w / 2, by, st.bar.w, bh);
    q.barra.style.opacity = a;
    q.barra.style.transform = `scale(${(st.bsx * pulso).toFixed(4)}, ${(st.bsy * pulso).toFixed(4)})`;
    q.bNombre.style.fontSize = px(lerp(56, 24, st.nf));
    q.bNombre.style.left = `calc(${(st.nx * 92).toFixed(2)}px + ${((1 - st.nx) * 50).toFixed(2)}%)`;
    q.bNombre.style.transform = `translate(${(-(1 - st.nx) * 50).toFixed(2)}%, -50%)`;
    q.bTu.style.opacity = prog(t, finLugar, finLugar + 0.3);
    q.bTu.style.display = t < finLugar ? "none" : "inline-block";
    q.bPuntos.style.opacity = st.pts.op;
    q.bPuntos.style.transform = `translateY(-50%) scale(${st.pts.s.toFixed(4)})`;
    q.bTiempo.style.opacity = st.extras * 0.8; q.bPuesto.style.opacity = st.extras;
    // el contador, por su centro; el golpe lo hace latir en su sitio
    const cs = st.cont, gs = 1 + golpe;
    q.contador.style.transform = `translate(${px(cs.cx - 320 * cs.sx * gs)}, ${px(cs.cy - 100 * cs.sy * gs)}) scale(${(cs.sx * gs).toFixed(4)}, ${(cs.sy * gs).toFixed(4)})`;
    q.contador.style.opacity = cs.op;
    q.rodillos.forEach((r, i) => { r.style.opacity = i < s.ceros ? 1 - prog(f, 0, 0.2) : 1; });
    // efectos: sacudida y empujón de cámara, destello, ondas y chispas
    q.escena.style.transform = `translate(${px(st.sac[0])}, ${px(st.sac[1])}) scale(${st.zoom.toFixed(4)})`;
    const dl = st.destello;
    q.destello.style.display = dl && dl.op > 0.002 ? "block" : "none";
    if (dl) { cajaC(q.destello, dl.cx, dl.cy, dl.w, dl.h); q.destello.style.opacity = dl.op; }
    q.ondas.forEach((o, j) => { const w = st.ondas[j];
      o.style.display = w ? "block" : "none";
      if (w) { cajaC(o, w.cx, w.cy, w.w, w.h); o.style.opacity = w.op; o.style.borderRadius = px(w.r); } });
    q.chispas.forEach((ch, j) => { const w = st.chispas && st.chispas[j];
      ch.style.display = w && w.op > 0.01 ? "block" : "none";
      if (w) { cajaC(ch, w.x, w.y, w.s, w.s); ch.style.opacity = w.op; ch.style.transform = `rotate(${w.rot.toFixed(1)}deg)`; } });
    // las filas de la tabla: aparecen escalonadas; si subes, cada una que pasas baja un lugar (la que sale de las seis se cae)
    let arriba = 0;
    q.filas.forEach((fe, i) => {
      const ap = salida(prog(t, T.filasIni + i * 0.06, T.filasIni + i * 0.06 + 0.35));
      let baja = 0;
      if (dentro && i >= d.lugar - 1) baja = salida(clamp((FILA_Y(i) + 30 - by) / 50));
      if (dentro && i >= d.lugar - 1 && baja < 0.5) arriba++;
      caja(fe, 40, FILA_Y(i) - 20 * (1 - ap) + 68 * baja, 640, 60);
      fe.style.opacity = ap * (dentro && i + 1 >= SEIS ? 1 - baja : 1);
      const p = i + 1 + (baja >= 0.5 ? 1 : 0);
      if (fe._p !== p) {
        fe._p = p;
        const pe = fe.firstElementChild;
        pe.textContent = h.num(p); pe.classList.toggle("medalla", p <= 3);
        fe.classList.toggle("podio", p <= 3); [1, 2, 3].forEach((n) => fe.classList.toggle("p" + n, p === n));
      }
    });
    // tu puesto: cuenta hacia atrás mientras subes (o hasta el tuyo, si quedas fuera)
    const puesto = dentro ? d.puesto + arriba : Math.round(lerp(d.puesto + 28, d.puesto, salida(prog(t, T.subeIni, T.cuentaFin))));
    if (s.puestoVisto !== puesto) { if (s.puestoVisto != null && t > T.filasIni && dentro) h.sonar("punto"); s.puestoVisto = puesto; q.bPuesto.textContent = h.num(puesto); }
    q.bPuesto.classList.toggle("medalla", t >= finLugar && d.puesto <= 3);
    q.tres.style.opacity = dentro ? 0 : prog(t, T.filasIni + 0.3, T.filasIni + 0.6);
    // 5 · la pila del ranking sube desde abajo
    q.grupos.forEach((g, j) => {
      const pp = salida(prog(t, T.pilaIni + j * 0.08, T.pilaIni + j * 0.08 + 0.5)), P = PILA[j];
      caja(g, P.x, P.y + 240 * (1 - pp), P.w, P.h);
      g.style.opacity = P.op * pp;
    });
    // en el choque, el nombre toma la letra de la fila; la ciudad sube con la pila
    q.barra.classList.toggle("en-fila", t >= T.fusIni + FI * D);
    const subeCiudad = `translateY(${px(220 * (1 - vaiven(prog(t, T.pilaIni - 0.2, T.pilaIni + 0.6))))})`;
    q.ciudad.style.transform = subeCiudad; q.bruma.style.transform = subeCiudad; q.lejana.style.transform = subeCiudad;
    // el brillo de la pila se enciende con ella; la luz del choque; las estelas
    q.brillo.style.opacity = 0.667 * salida(prog(t, T.pilaIni, T.pilaIni + 0.6));
    const rr = Math.pow(prog(f, 0.25, FI), 2.6), ii = prog(f, FI, 1);
    q.luz.style.opacity = f <= 0 || f >= 1 ? 0 : f < FI ? 0.3 * rr : Math.pow(1 - prog(ii, 0, 0.35), 1.5);
    const corre = f > 0.25 && f < FI ? 260 * rr : 0, nTop = st.bar.cy - st.bar.h / 2, cBot = st.cont.cy + 100 * st.cont.sy;
    caja(q.estelaN, 40, nTop - corre, 640, corre); caja(q.estelaC, 40 + 320 * (1 - st.cont.sx), cBot, 640 * st.cont.sx, corre);
    caja(q.estelaF, 40, by + bh, 640, dentro && sv > 0 && sv < 1 ? 200 * Math.sin(Math.PI * sv) : 0);
  }

  // sonidos (no están en la mesa; los de la interfaz): tic al contar, golpe al llegar, el choque, la llegada a tu sitio, la pila
  function eventos(s) {
    const { h, d } = s;
    return [
      { t: T.contFin, fn: () => h.sonar("contar", 0) },
      { t: T.fusIni + FI * D, fn: () => { h.sonar("total"); h.vibrar([30, 40, 70]); } },
      { t: d.dentro ? T.subeFin : T.cuentaFin, fn: () => h.sonar("estrella", 2) },
      { t: T.pilaIni, fn: () => h.sonar("abrir") },
    ];
  }

  // ---------- el montaje ----------
  let vivo = null;
  function alRanking(s) { // el último cuadro ya es el ranking: se pasa al de verdad, en la pestaña de tu sección
    const h = s.h, E = h.E;
    s.hecho = true;
    E.volver = { pantalla: "fin", foco: null };
    E.pestana = "general"; // el único ranking
    h.mostrar("ranking");
  }
  function saltar(s) {
    if (!s || s.hecho) return;
    if (s.finEn != null) { if (!s.h.ocupado()) alRanking(s); return; }
    s.salto = true;
    s.ev.forEach((e) => { e.hecho = true; });
  }
  function montar(el, h) {
    if (!h.E.subida) return null;
    const q = {
      escena: el.querySelector(".escena"), barra: el.querySelector(".barra"), contador: el.querySelector(".contador"),
      rodillos: [...el.querySelectorAll(".rodillo")], filas: [...el.querySelectorAll(".fila")], grupos: [...el.querySelectorAll(".grupo")],
      tres: el.querySelector(".tres"), destello: el.querySelector(".destello"), ondas: [...el.querySelectorAll(".onda")], chispas: [...el.querySelectorAll(".chispa")],
      estelaN: el.querySelector(".estela.vel.arriba"), estelaC: el.querySelector(".estela.vel.abajo"), estelaF: el.querySelector(".estela.fila-luz"),
      ciudad: el.querySelector(".ciudad"), bruma: el.querySelector(".bruma"), lejana: el.querySelector(".lejana"), brillo: el.querySelector(".brillo"),
      luz: el.querySelector(".luz-choque"),
    };
    q.tiras = q.rodillos.map((r) => r.querySelector(".tira"));
    q.bPuesto = q.barra.querySelector(".b-puesto"); q.bNombre = q.barra.querySelector(".b-nombre"); q.bTu = q.barra.querySelector(".tu");
    q.bPuntos = q.barra.querySelector(".b-puntos"); q.bTiempo = q.barra.querySelector(".b-tiempo");
    q.grupos.forEach((g, j) => { g.style.fontSize = `calc(${PILA[j].f}px * var(--t-x))`; g.style.filter = PILA[j].blur ? `blur(${PILA[j].blur}px)` : "none"; g.style.zIndex = String(10 - j); });
    const d = datos(h);
    const s = { el, h, d, q, desde: null, salto: false, finEn: null, hecho: false, tic: 0, puestoVisto: null, quieto: h.sinMovimiento() };
    s.ceros = String(Math.min(99999, d.total)).padStart(5, "0").search(/[1-9]/);
    if (s.ceros < 0) s.ceros = 5;
    s.ev = s.quieto ? [{ t: 0, fn: () => h.sonar("total") }] : eventos(s);
    vivo = s;
    if (s.quieto) { s.salto = true; el.classList.add("quieta"); pintar(s, T.fin); } else pintar(s, 0);
    // tocar en cualquier parte (o Intro / Espacio) salta al final; en el final, pasa ya al ranking
    const alTocar = () => saltar(s);
    el.addEventListener("click", alTocar);
    const puestaEn = performance.now();
    const alTecla = (e) => {
      if (e.timeStamp < puestaEn) return; // el mismo Intro que envió el nombre sigue subiendo hasta window
      if (h.E.pantalla !== "subida" || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); saltar(s); }
    };
    addEventListener("keydown", alTecla);
    return () => { s.hecho = true; if (vivo === s) vivo = null; removeEventListener("keydown", alTecla); };
  }
  function cuadro(el, h, ahora) {
    const s = vivo;
    if (!s || s.el !== el || s.hecho) return;
    if (s.desde == null) { if (h.ocupado()) return; s.desde = ahora; }
    const t = s.salto ? T.fin : Math.min(T.fin, (ahora - s.desde) / 1000);
    if (!s.pintadoFin) { pintar(s, t); if (t >= T.fin) s.pintadoFin = true; }
    for (const e of s.ev) if (!e.hecho && t >= e.t) { e.hecho = true; e.fn(); }
    if (!s.salto && t > T.contIni && t < T.contFin && ahora - s.tic > 70) { s.tic = ahora; h.sonar("punto"); }
    if (t >= T.fin && s.finEn == null) s.finEn = ahora;
    if (s.finEn != null && ahora - s.finEn >= (s.quieto ? ESPERA_QUIETA : ESPERA) * 1000 && !h.ocupado()) alRanking(s);
  }
  // «atrás» (gesto o botón del sistema): de vuelta al fin de ronda, que ya muestra tu puesto
  function atras(h) {
    if (vivo) vivo.hecho = true;
    return h.irA("fin");
  }

  N.pantallas.subida = { html, montar, cuadro, atras };
})();
