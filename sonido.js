// sonido.js · Slapjam #3 «One Button» · rama edificio · paleta sintetizada en vivo con Web Audio (sin muestras, sin archivos).
// Dos familias: el «hoover» del rave (sierras desafinadas, PWM, coro, glide) para lo grande de la partida, y la familia de obra
// (clic de trinquete, metal, campanita) para lo pequeño y para la interfaz.
// Es un observador: no toca el juego. Si window.JUEGO tiene J.on(...) escucha sus eventos (CONTRATOS.md); si no, en cada cuadro
// lee JUEGO, lo compara con el cuadro anterior y deduce lo que pasó. Lo continuo (subir, caer, zumbido de contacto, plazos,
// velocidad) siempre se observa por cuadro.
// Va después de juego.js. El audio arranca con el primer toque o tecla (política de autoplay). La tecla M silencia y activa.
// index.html?paleta muestra un botón por sonido, para escucharlos sueltos en el celular.
// Salida: efectos → [paso alto, compresor, limitador, recorte] → efectos (vol.) → maestro → mudo; música (musica.js) → maestro.
(() => {
  "use strict";

  // ---------- afinación y umbrales ----------
  const SEMI = (n) => Math.pow(2, n / 12);
  const lim = (x, a, b) => Math.min(b, Math.max(a, x));
  const al = (a = 1) => (Math.random() * 2 - 1) * a; // humanización: ±a
  const LA3 = 220, MI3 = 164.81, MI4 = 329.63, SI4 = 493.88;
  const CARRIL_F = [440, 554.37, 659.26];  // cada carril tiene su nota: A4, C#5, E5
  const CARRIL_PAN = [-0.55, 0, 0.55];
  const PROG = [0, 3, 5, 7, 10, 12];        // cada unión sube un grado, según el peso de la carga
  const UMBRALES = [5, 4, 3, 2, 1.5, 1, 0.75, 0.5, 0.25]; // tics del plazo: segundos que quedan
  const FUF = 600;                          // u/s de caída: desde aquí la imagen tiembla y suena el «¡fuf!»
  const TOPE_V = 60;                        // u/s mínimos para que un frenazo contra una masa suene
  const TRIM_MUSICA = 0.5;                  // la música de archivo viene masterizada fuerte: −6 dB frente a los efectos

  const EVENTOS = {
    pulsar: "Pulsas el botón: clic de trinquete, corto y casi sin tono (suena en cada pulsación: tiene que pasar desapercibido)",
    sube: "Empiezas a subir (evento sube): tres clics de trinquete que aceleran, el torno engrana",
    soltar: "Empiezas a caer (evento cae): el freno se suelta «clac» y un «chiu» que baja una quinta",
    carril: "Toque corto: cambio de columna; glide de la nota de la columna vieja a la nueva, con paneo",
    golpe: "Toque sin espacio (carril con rebote): rebote disonante y sordo hacia el lado del choque",
    subir: "Mientras subes: notas sueltas que avanzan con la altura ganada (5 motivos que rotan sin repetirse, en la tonalidad de las piezas enganchadas) sobre un colchón muy bajo; si mantienes mucho, se espacian",
    caer: "Mientras caes: el tono y el brillo siguen a la velocidad; viento con aleteo",
    fuf: "La caída pasa de 600 u/s (empieza el temblor): golpe de aire «¡fuf!»",
    fuf2: "La caída pasa al nivel 2 (rayas de tinta en las vigas): el aire se rasga, más grave y más largo",
    fuf3: "La caída pasa al nivel 3 (el mástil se desenfoca): rugido, sub que cae y viento que sube",
    impacto2: "Llegar tras una caída de nivel 2: bombo sordo, crujido y una rociada de grava",
    impacto3: "Llegar tras una caída de nivel 3: trueno de sub, crac, metal que vibra y cascotes que caen",
    tope: "Chocas de frente con una masa y frenas: «toc» de woodblock, más fuerte cuanto más rápido ibas",
    chispa: "Un bloque empieza a tocarte (evento toque): chisporroteo corto y un ping, desde su columna",
    roce: "El bloque dejó de tocarte sin unirse: la chispa se apaga con un «fsss» que baja",
    contacto: "Mientras un bloque te toca: zumbido suave que pulsa y sube hasta la unión",
    suelda: "Pasó la espera y empieza el fundido: encendido de soldador",
    union: "Unión: acorde hoover (de frente entra desde abajo; de lado, «chas» con paneo) y un acento según la familia de forma: caja (golpe macizo), triángulos (glide en diagonal), domo/arco (campana redonda), punta/cuna (ping metálico)",
    cubo: "Dos mitades completan su celda: «clic-clac» de pestillo y campana en octava",
    bono: "Enganchar una pieza devuelve tiempo a las demás: brillo que sube",
    halo: "La carga completa queda sobre su hueco: dos campanas que suben una quinta y un brillo que se abre",
    asoma: "Un bloque asoma en pantalla: doble «bip» de radar desde su columna",
    reloj: "El plazo se acaba (5, 4, 3, 2, 1,5, 1… s): tic de reloj que sube, cada vez más fuerte; al final, doble",
    aterriza: "La carga toca el hueco: golpe metálico, según la velocidad",
    encaja: "La carga entra en su hueco: golpe grave y pestillo «clic-clac», antes del arpegio de ganar",
    gana: "¡Encajó!: arpegio mayor y acorde hoover brillante",
    pierde_casar: "Perdiste porque la carga no cabe: crujido y acorde disonante que se hunde con «wah»",
    pierde_tiempo: "Perdiste por plazo: chicharra doble y hoover que se apaga como cinta frenada",
    arranque: "Primer pulso del nivel (evento empieza): el hoover se enciende subiendo dos octavas y remata en un «ping»",
    nivel: "Empieza un nivel nuevo: tantos bips como su número (1–4) y una nota",
    reinicio: "Recomienzas el mismo nivel: cinta que rebobina y clic",
    pausa: "Pausa: dos campanitas que bajan (al quitarla, suben)",
    mirar: "Mirar el mapa: tic del torno, más agudo cuanto más arriba miras (máx. uno cada 50 ms)",
    hover: "El puntero pasa sobre un bloque, el gancho, la carga o el hueco: tic casi imperceptible (máx. uno cada 80 ms)",
  };
  const EVENTOS_UI = {
    hover: "Puntero sobre un control: tic casi imperceptible (máx. uno cada 70 ms)",
    pulsar: "Botón: clic de trinquete y campanita", atras: "Volver: dos clics que bajan", abrir: "Abrir panel: barrido que sube y dos campanitas",
    cerrar: "Cerrar panel: barrido que baja", bloqueado: "Algo con candado: doble golpe sordo", interruptor: "Interruptor: «clic-clac» (valor: encendido o no)",
    deslizar: "Deslizador: tic que sube con el valor 0–1 (máx. uno cada 35 ms)", pestana: "Pestaña: clic y nota corta",
    estrella: "Estrella (valor: cuál, 0–2): campana que sube", punto: "Contar puntos: campanita muy corta (máx. una cada 30 ms)",
    total: "Total: golpe y acorde de campanas", vida: "Una vida: dos campanas que bajan", "sin-vidas": "Sin vidas: tres campanas que bajan y golpe",
    desbloqueo: "Sección desbloqueada: candado que se abre y arpegio", record: "Récord: arpegio brillante y acorde hoover",
    mirar: "Mirar: tic del torno", pista: "Pista: dos campanas que suben una quinta", solucion: "Solución: arpegio de cuatro campanas",
    contar: "Cuenta atrás (valor: 3, 2, 1, 0): tic con campana; el 0, una octava arriba",
  };

  // ---------- utilidades de síntesis ----------
  function azar(semilla) { // pseudoazar fijo: el ruido suena igual en cada carga
    let s = semilla >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // pts: [[dt, valor, modo?, tc?], ...]; modo "e" = rampa exponencial, "t" = setTarget, nada = lineal
  function curva(param, t, pts) {
    for (let i = 0; i < pts.length; i++) {
      const [dt, v, modo, tc] = pts[i], tt = t + dt;
      if (i === 0) param.setValueAtTime(v, tt);
      else if (modo === "e") param.exponentialRampToValueAtTime(Math.max(1e-4, v), tt);
      else if (modo === "t") param.setTargetAtTime(v, tt, tc || 0.1);
      else param.linearRampToValueAtTime(v, tt);
    }
  }
  const RECURSOS = new WeakMap();
  function recursos(ac) {
    let r = RECURSOS.get(ac);
    if (!r) {
      const sr = ac.sampleRate, n = sr * 2, ruido = ac.createBuffer(1, n, sr), d = ruido.getChannelData(0), a = azar(11);
      for (let i = 0; i < n; i++) d[i] = a() * 2 - 1;
      r = { ruido, dist: {}, n: 0 };
      RECURSOS.set(ac, r);
    }
    return r;
  }
  function curvaDist(ac, k) {
    const r = recursos(ac);
    if (!r.dist[k]) {
      const n = 1024, c = new Float32Array(n);
      for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; c[i] = Math.tanh(k * x) / Math.tanh(k); }
      r.dist[k] = c;
    }
    return r.dist[k];
  }
  function curvaRecorte() { // red de seguridad final: lineal hasta 0,6 y luego se curva; nunca pasa de 0,9
    const n = 2048, c = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * 2 - 1, a = Math.abs(x);
      c[i] = Math.sign(x) * (a < 0.6 ? a : 0.6 + 0.37 * Math.tanh((a - 0.6) / 0.37));
    }
    return c;
  }
  function impulso(ac, seg = 1.1) { // sala sintetizada: ruido que decae
    const sr = ac.sampleRate, n = Math.floor(sr * seg), buf = ac.createBuffer(2, n, sr), a = azar(7);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      let lp = 0;
      for (let i = 0; i < n; i++) { lp += (a() * 2 - 1 - lp) * 0.55; d[i] = lp * Math.exp(-i / (sr * 0.28)) * (1 - i / n); }
    }
    return buf;
  }
  // cadena de salida (una por contexto, también en los OfflineAudioContext de prueba)
  // mezcla → paso alto 100 Hz (el parlante del celular no da graves: no gastar margen en ellos) → compresor → limitador →
  // recorte suave → efectos → maestro → mudo. La música entra directo a maestro (no la bombea el compresor de los efectos).
  function cadena(ac) {
    const seco = ac.createGain(), coro = ac.createGain(), sala = ac.createGain();
    [[0.0115, 0.31, -0.6], [0.0172, 0.47, 0.6]].forEach(([d, r, p]) => { // coro de dos líneas, a lo Juno
      const dl = ac.createDelay(0.05); dl.delayTime.value = d;
      lfo(ac, r, 0.0023, dl.delayTime, 0);
      const g = ac.createGain(); g.gain.value = 0.55;
      coro.connect(dl); dl.connect(g);
      if (ac.createStereoPanner) { const pn = ac.createStereoPanner(); pn.pan.value = p; g.connect(pn); pn.connect(seco); } else g.connect(seco);
    });
    const conv = ac.createConvolver(); conv.buffer = impulso(ac);
    const sg = ac.createGain(); sg.gain.value = 0.45;
    sala.connect(conv); conv.connect(sg); sg.connect(seco);
    const hp = ac.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 100; hp.Q.value = 0.7;
    const comp = ac.createDynamicsCompressor();
    ajustes(comp, { threshold: -20, knee: 10, ratio: 3.5, attack: 0.004, release: 0.18 });
    const limi = ac.createDynamicsCompressor();
    ajustes(limi, { threshold: -4, knee: 0, ratio: 20, attack: 0.001, release: 0.08 });
    const vol = ac.createGain(); vol.gain.value = 0.8;
    const rec = ac.createWaveShaper(); rec.curve = curvaRecorte(); rec.oversample = "2x";
    const efectos = ac.createGain(), musica = ac.createGain(), maestro = ac.createGain(), mudo = ac.createGain();
    musica.gain.value = TRIM_MUSICA;
    seco.connect(hp); hp.connect(comp); comp.connect(limi); limi.connect(vol); vol.connect(rec); rec.connect(efectos);
    efectos.connect(maestro); musica.connect(maestro); maestro.connect(mudo); mudo.connect(ac.destination);
    return { seco, coro, sala, efectos, musica, maestro, mudo };
  }
  function ajustes(nodo, v) { for (const k in v) nodo[k].value = v[k]; }
  function lfo(ac, vel, prof, param, t, fin) {
    const l = ac.createOscillator(); l.frequency.value = vel;
    const g = ac.createGain(); g.gain.value = prof;
    l.connect(g); g.connect(param); l.start(t);
    if (fin) l.stop(fin);
    return l;
  }
  function envio(ac, de, a, g) { const e = ac.createGain(); e.gain.value = g; de.connect(e); e.connect(a); }
  function salida(ac, b, nodo, o, t) { // paneo (número o curva) y envíos a coro y sala
    let n = nodo;
    if (o.pan !== undefined && o.pan !== 0 && ac.createStereoPanner) {
      const p = ac.createStereoPanner();
      if (Array.isArray(o.pan)) curva(p.pan, t, o.pan); else p.pan.value = lim(o.pan, -1, 1);
      n.connect(p); n = p;
    }
    n.connect(b.seco);
    if (o.coro) envio(ac, n, b.coro, o.coro);
    if (o.sala) envio(ac, n, b.sala, o.sala);
  }
  // PWM: sierra menos su copia retrasada = pulso; mecer el retardo mece el ancho del pulso
  function pwm(ac, f, mods, destino, g, vel, t, fin) {
    const o = ac.createOscillator(); o.type = "sawtooth"; o.frequency.value = f;
    mods.forEach((m) => m.connect(o.detune));
    const dl = ac.createDelay(0.05); dl.delayTime.value = 0.5 / f;
    const l = lfo(ac, vel, 0.3 / f, dl.delayTime, t, fin);
    const dir = ac.createGain(); dir.gain.value = g;
    const inv = ac.createGain(); inv.gain.value = -g;
    o.connect(dir); dir.connect(destino); o.connect(dl); dl.connect(inv); inv.connect(destino);
    o.start(t);
    if (fin) o.stop(fin);
    return [o, l];
  }
  // voz hoover de un disparo: notas × voces de sierra desafinadas → filtro → (trémolo) → envolvente → paneo y envíos
  // o: f, notas (semitonos), voces, abre (cents), onda, dur, bend (cents), vib [vel, pts], wah [vel, cents], trem [pts vel, prof],
  // filtro, tipo, q, env, pan, coro, sala, pwm (vel), hum (cents de humanización de afinación; 0 = exacto)
  function hoover(ac, b, t, o) {
    const fin = t + o.dur + 0.05;
    const env = ac.createGain(); env.gain.value = 0; curva(env.gain, t, o.env);
    const fil = ac.createBiquadFilter(); fil.type = o.tipo || "lowpass"; fil.Q.value = o.q ?? 2;
    curva(fil.frequency, t, o.filtro || [[0, 4000]]);
    fil.detune.value = al(o.hum === 0 ? 0 : 90); // humanización del brillo: ±90 cents de filtro
    let cola = fil;
    if (o.trem) {
      const tg = ac.createGain(); tg.gain.value = 1 - o.trem[1];
      const l = ac.createOscillator(); curva(l.frequency, t, o.trem[0]);
      const lg = ac.createGain(); lg.gain.value = o.trem[1];
      l.connect(lg); lg.connect(tg.gain); l.start(t); l.stop(fin);
      fil.connect(tg); cola = tg;
    }
    cola.connect(env);
    if (o.wah) lfo(ac, o.wah[0], o.wah[1], fil.detune, t, fin);
    salida(ac, b, env, o, t);
    const bend = ac.createConstantSource(); curva(bend.offset, t, o.bend || [[0, 0]]);
    bend.start(t); bend.stop(fin);
    if (o.vib) {
      const l = ac.createOscillator(); l.frequency.value = o.vib[0];
      const lg = ac.createGain(); lg.gain.value = 0; curva(lg.gain, t, o.vib[1]);
      l.connect(lg); lg.connect(bend.offset); l.start(t); l.stop(fin);
    }
    const notas = o.notas || [0], voces = o.voces || 3, abre = o.abre ?? 18, hum = al(o.hum ?? 6);
    const g = 1 / Math.sqrt(notas.length * (voces + (o.pwm ? 1 : 0)));
    notas.forEach((n, j) => {
      const f = o.f * SEMI(n);
      for (let v = 0; v < voces; v++) {
        const osc = ac.createOscillator(); osc.type = o.onda || "sawtooth"; osc.frequency.value = f;
        osc.detune.value = hum + (voces > 1 ? abre * ((2 * v) / (voces - 1) - 1) : 0);
        bend.connect(osc.detune);
        const og = ac.createGain(); og.gain.value = g;
        osc.connect(og); og.connect(fil);
        osc.start(t + ((v + 0.37 * j) % voces) / voces / f); // fases repartidas: sin chasquido al sumar
        osc.stop(fin);
      }
      if (o.pwm) pwm(ac, f, [bend], fil, g, o.pwm, t, fin);
    });
    return env;
  }
  function ruido(ac, b, t, o) {
    const r = recursos(ac), fin = t + o.dur + 0.05;
    const src = ac.createBufferSource(); src.buffer = r.ruido; src.loop = true;
    const fil = ac.createBiquadFilter(); fil.type = o.tipo || "bandpass"; fil.Q.value = o.q ?? 1;
    curva(fil.frequency, t, o.filtro || [[0, 1000]]);
    const env = ac.createGain(); env.gain.value = 0; curva(env.gain, t, o.env);
    src.connect(fil); fil.connect(env); salida(ac, b, env, o, t);
    src.start(t, (r.n++ * 0.173) % 1.8); src.stop(fin);
    return env;
  }
  function crujido(ac, b, t, g) { // ruido saturado y corto: el «crac» de un golpe fuerte
    const r = recursos(ac), src = ac.createBufferSource(); src.buffer = r.ruido; src.loop = true;
    const fil = ac.createBiquadFilter(); fil.type = "bandpass"; fil.frequency.value = 1100; fil.Q.value = 0.8;
    const pre = ac.createGain(); pre.gain.value = 6;
    const ws = ac.createWaveShaper(); ws.curve = curvaDist(ac, 3);
    const env = ac.createGain(); env.gain.value = 0; curva(env.gain, t, [[0, 0], [0.002, g], [0.03, g * 0.5], [0.09, 0]]);
    src.connect(fil); fil.connect(pre); pre.connect(ws); ws.connect(env); salida(ac, b, env, {}, t);
    src.start(t, (r.n++ * 0.173) % 1.8); src.stop(t + 0.12);
  }
  function tono(ac, b, t, o) {
    const fin = t + o.dur + 0.05;
    const osc = ac.createOscillator(); osc.type = o.onda || "sine"; curva(osc.frequency, t, o.frec);
    osc.detune.value = al(o.hum ?? 4);
    let n = osc;
    if (o.dist) { const ws = ac.createWaveShaper(); ws.curve = curvaDist(ac, o.dist); n.connect(ws); n = ws; }
    if (o.filtro) {
      const fil = ac.createBiquadFilter(); fil.type = o.tipo || "lowpass"; fil.Q.value = o.q ?? 0.7;
      curva(fil.frequency, t, o.filtro); n.connect(fil); n = fil;
    }
    const env = ac.createGain(); env.gain.value = 0; curva(env.gain, t, o.env);
    n.connect(env); salida(ac, b, env, o, t);
    osc.start(t); osc.stop(fin);
    return env;
  }
  // ---------- la familia de obra: clic de trinquete, metal y campanita (efectos pequeños y la interfaz) ----------
  // clic: ráfaga de ruido de banda estrecha (12 ms) con un pellizco de tono resonante; f y g ya humanizados por quien llama
  function clic(ac, b, t, f, g, o = {}) {
    const q = o.q ?? 7, pan = o.pan ?? 0;
    ruido(ac, b, t, { tipo: "bandpass", filtro: [[0, f * (1 + al(0.06))]], q, dur: 0.016, pan, env: [[0, 0], [0.0008, g], [0.012, 0]] });
    tono(ac, b, t, { onda: "triangle", frec: [[0, f * 0.5], [0.02, f * 0.42, "e"]], dur: 0.025, pan, env: [[0, 0], [0.001, g * 0.09], [0.022, 0]] });
  }
  // campanita: fundamental y dos parciales de campana (2,76 y 5,4), que se apagan antes que ella
  function campana(ac, b, t, f, g, o = {}) {
    const dur = o.dur ?? 0.5, pan = o.pan ?? 0, sala = o.sala ?? 0.3;
    tono(ac, b, t, { frec: [[0, f]], dur, pan, sala, env: [[0, 0], [0.003, g], [dur * 0.95, 0.0005, "e"], [dur, 0]] });
    tono(ac, b, t, { frec: [[0, f * 2.76]], dur: dur * 0.4, pan, sala, env: [[0, 0], [0.002, g * 0.3], [dur * 0.38, 0.0005, "e"], [dur * 0.4, 0]] });
    tono(ac, b, t, { frec: [[0, f * 5.4]], dur: dur * 0.15, pan, env: [[0, 0], [0.001, g * 0.1], [dur * 0.14, 0.0005, "e"], [dur * 0.15, 0]] });
  }
  // metal: parciales inarmónicos cortos (el «clank» de una pieza de acero)
  function metal(ac, b, t, f, g, o = {}) {
    const dur = o.dur ?? 0.25, pan = o.pan ?? 0;
    [1, 1.47, 2.09, 2.56].forEach((k, i) => tono(ac, b, t, { frec: [[0, f * k]], dur: dur / (1 + i * 0.4), pan, sala: o.sala ?? 0.2,
      env: [[0, 0], [0.001, g / Math.sqrt(i + 1)], [dur / (1 + i * 0.4) * 0.95, 0.0005, "e"], [dur / (1 + i * 0.4), 0]] }));
  }
  const familia = (tipo) => !tipo || tipo === "caja" ? "caja" : /^tri/.test(tipo) ? "tri" : tipo === "domo" || tipo === "arco" ? "curva"
    : tipo === "punta" || tipo === "cuna" ? "punta" : "caja";
  // familias de forma en la unión: el acorde del hoover y un acento propio
  const FAMILIAS = {
    caja: { acorde: [0, 4, 7, 12], acento(ac, b, t, f, pan) { // golpe macizo: bombo corto y woodblock
      tono(ac, b, t, { frec: [[0, 330], [0.09, 150, "e"]], dur: 0.12, pan, env: [[0, 0], [0.002, 0.3], [0.11, 0.001, "e"], [0.12, 0]] });
      clic(ac, b, t, 1250, 0.9, { q: 9, pan });
    } },
    tri: { acorde: [0, 5, 7, 12], acento(ac, b, t, f, pan) { // la diagonal: glide de cuarta que sube y un clic agudo
      tono(ac, b, t, { onda: "triangle", frec: [[0, f * 2], [0.07, f * 2 * SEMI(5), "e"]], dur: 0.16, pan, env: [[0, 0], [0.003, 0.11], [0.15, 0.001, "e"], [0.16, 0]] });
      clic(ac, b, t + 0.01, 3000, 0.7, { q: 8, pan });
    } },
    curva: { acorde: [0, 7, 14, 16], acento(ac, b, t, f, pan) { // redonda: campana larga con mucha sala
      campana(ac, b, t + 0.02, f * 2, 0.09, { dur: 0.9, pan, sala: 0.55 });
      campana(ac, b, t + 0.09, f * 3, 0.05, { dur: 0.7, pan: -pan, sala: 0.55 });
    } },
    punta: { acorde: [0, 5, 10, 15], acento(ac, b, t, f, pan) { // afilada: ping metálico alto y un clic seco
      metal(ac, b, t, 2350, 0.07, { dur: 0.3, pan });
      clic(ac, b, t, 4200, 0.6, { q: 10, pan });
    } },
  };
  // ---------- sonidos de un disparo: (contexto, bus, tiempo, datos) ----------
  const grado = (peso) => SEMI(PROG[lim(Math.round(peso) - 2, 0, PROG.length - 1)]);
  const panCol = (col, k) => ((col ?? 1) - 1) * k;
  const SONIDOS = {
    pulsar(ac, b, t) { clic(ac, b, t, 2700, 0.55, { q: 5 }); },
    sube(ac, b, t) { // el torno engrana: tres clics que aceleran y suben
      [[0, 1900, 0.5], [0.04, 2150, 0.42], [0.068, 2450, 0.36]].forEach(([dt, f, g]) => clic(ac, b, t + dt, f, g, { q: 8 }));
    },
    soltar(ac, b, t) { // el freno se suelta y la carga empieza a caer
      clic(ac, b, t, 1400, 0.8, { q: 3 });
      hoover(ac, b, t + 0.01, { f: MI4, notas: [0, 7], voces: 2, abre: 14, dur: 0.2, q: 3, coro: 0.3,
        bend: [[0, 0], [0.17, -700]],
        filtro: [[0, 2300], [0.17, 550, "e"]],
        env: [[0, 0], [0.008, 0.13], [0.18, 0.001, "e"], [0.19, 0]] });
    },
    carril(ac, b, t, { de = 1, a = 0 } = {}) {
      const f0 = CARRIL_F[de] || CARRIL_F[1], f1 = CARRIL_F[a] || CARRIL_F[1];
      const pan = [[0, CARRIL_PAN[de] ?? 0], [0.07, CARRIL_PAN[a] ?? 0]];
      hoover(ac, b, t, { f: f1, notas: [0, 12], voces: 2, abre: 10, dur: 0.16, q: 5, coro: 0.25, pan, hum: 10,
        bend: [[0, 1200 * Math.log2(f0 / f1)], [0.06, 0]],
        filtro: [[0, 2300], [0.03, 4600, "e"], [0.15, 1300, "e"]],
        env: [[0, 0], [0.005, 0.14], [0.05, 0.11], [0.15, 0.001, "e"], [0.16, 0]] });
      ruido(ac, b, t, { tipo: "bandpass", filtro: [[0, 2200], [0.07, 4500, "e"]], q: 1.4, dur: 0.09, pan,
        env: [[0, 0], [0.01, 0.07], [0.085, 0]] });
    },
    golpe(ac, b, t, { d = 1 } = {}) {
      const pan = 0.5 * (Math.sign(d) || 1);
      hoover(ac, b, t, { f: 392, notas: [0, 1, 6], voces: 2, abre: 22, dur: 0.22, q: 2, pan,
        bend: [[0, 200], [0.16, -500]],
        filtro: [[0, 3000], [0.16, 900, "e"]],
        env: [[0, 0], [0.003, 0.2], [0.2, 0.001, "e"], [0.21, 0]] });
      tono(ac, b, t, { onda: "triangle", frec: [[0, 620], [0.1, 310, "e"]], dist: 3, dur: 0.1, pan,
        env: [[0, 0], [0.002, 0.12], [0.09, 0]] });
      ruido(ac, b, t, { tipo: "bandpass", filtro: [[0, 1400]], q: 1.2, dur: 0.04, pan, env: [[0, 0], [0.002, 0.24], [0.035, 0]] });
    },
    fuf(ac, b, t) {
      ruido(ac, b, t, { tipo: "bandpass", filtro: [[0, 3000], [0.36, 650, "e"]], q: 1.1, dur: 0.42, sala: 0.3,
        env: [[0, 0], [0.035, 0.3], [0.4, 0]] });
      hoover(ac, b, t, { f: 196, notas: [0, 12], voces: 2, abre: 20, dur: 0.32, q: 1,
        bend: [[0, 300], [0.3, -500]],
        filtro: [[0, 1800], [0.3, 500, "e"]],
        env: [[0, 0], [0.012, 0.2], [0.3, 0]] });
    },
    fuf2(ac, b, t) { // nivel 2 de la caída: el aire se rasga (más grave y más largo que «fuf»)
      ruido(ac, b, t, { tipo: "bandpass", filtro: [[0, 900], [0.5, 2600, "e"]], q: 2.2, dur: 0.6, sala: 0.35,
        env: [[0, 0], [0.06, 0.34], [0.55, 0]] });
      tono(ac, b, t, { onda: "sawtooth", frec: [[0, 220], [0.5, 90, "e"]], dist: 3, dur: 0.55, env: [[0, 0], [0.03, 0.1], [0.5, 0]] });
    },
    fuf3(ac, b, t) { // nivel 3: rugido — sub que cae, viento que sube y un acorde que se abre
      tono(ac, b, t, { onda: "sine", frec: [[0, 140], [0.8, 42, "e"]], dist: 6, dur: 0.9, env: [[0, 0], [0.04, 0.4], [0.85, 0]] });
      ruido(ac, b, t, { tipo: "bandpass", filtro: [[0, 500], [0.8, 4200, "e"]], q: 1.4, dur: 0.9, sala: 0.5,
        env: [[0, 0], [0.1, 0.38], [0.85, 0]] });
      hoover(ac, b, t, { f: 110, notas: [0, 7, 12], voces: 3, abre: 35, dur: 0.8, q: 1.2,
        bend: [[0, 0], [0.75, 700]], filtro: [[0, 600], [0.7, 3000, "e"]], env: [[0, 0], [0.05, 0.15], [0.78, 0]] });
    },
    impacto2(ac, b, t) { // llegar tras el nivel 2: bombo sordo, crujido y grava
      tono(ac, b, t, { onda: "sine", frec: [[0, 120], [0.18, 46, "e"]], dist: 4, dur: 0.3, env: [[0, 0], [0.003, 0.6], [0.28, 0]] });
      crujido(ac, b, t, 0.3);
      ruido(ac, b, t + 0.02, { tipo: "highpass", filtro: [[0, 1800], [0.5, 5200, "e"]], q: 0.6, dur: 0.6, sala: 0.35,
        env: [[0, 0], [0.01, 0.2], [0.15, 0.09], [0.55, 0]] });
    },
    impacto3(ac, b, t) { // llegar tras el nivel 3: trueno de sub, crac, metal que vibra y cascotes
      tono(ac, b, t, { onda: "sine", frec: [[0, 95], [0.5, 30, "e"]], dist: 8, dur: 0.9, env: [[0, 0], [0.003, 0.8], [0.85, 0]] });
      crujido(ac, b, t, 0.55);
      ruido(ac, b, t, { tipo: "lowpass", filtro: [[0, 3000], [0.6, 300, "e"]], q: 0.7, dur: 0.8, sala: 0.6,
        env: [[0, 0], [0.004, 0.5], [0.75, 0]] });
      metal(ac, b, t + 0.03, 196, 0.16, { dur: 1.1, sala: 0.6 });
      for (let i = 0; i < 6; i++) clic(ac, b, t + 0.18 + i * 0.07 + (i % 2) * 0.03, 1400 + 500 * ((i * 7) % 4), Math.max(0.06, 0.25 - i * 0.03));
    },
    tope(ac, b, t, { v = 260 } = {}) { // «toc» de woodblock: corto, seco y medio; si caías rápido, además un crujido
      const k = lim(Math.abs(v) / 1400, 0.55, 1);
      ruido(ac, b, t, { tipo: "bandpass", filtro: [[0, 1250 * (1 + al(0.05))]], q: 9, dur: 0.05, env: [[0, 0], [0.001, 1.3 * k], [0.04, 0]] });
      tono(ac, b, t, { onda: "sine", frec: [[0, 900], [0.03, 600, "e"]], dur: 0.05, env: [[0, 0], [0.001, 0.28 * k], [0.045, 0]] });
      if (v < -700) crujido(ac, b, t, 0.2 * k);
    },
    chispa(ac, b, t, { col = 1, lado = false } = {}) { // chisporroteo: 4 chasquidos de ruido agudo a destiempo y un ping
      const pan = panCol(col, lado ? 0.6 : 0.3);
      let dt = 0;
      for (let i = 0; i < 4; i++) {
        ruido(ac, b, t + dt, { tipo: "highpass", filtro: [[0, 4200 + Math.random() * 2600]], q: 0.8, dur: 0.012, pan,
          env: [[0, 0], [0.0008, 0.14 * (1 - i * 0.18)], [0.01, 0]] });
        dt += 0.014 + Math.random() * 0.018;
      }
      tono(ac, b, t, { frec: [[0, 2637]], dur: 0.09, pan, hum: 20, sala: 0.2, env: [[0, 0], [0.002, 0.035], [0.085, 0.0005, "e"], [0.09, 0]] });
    },
    roce(ac, b, t, { col = 1 } = {}) { // la chispa se apaga
      const pan = panCol(col, 0.4);
      ruido(ac, b, t, { tipo: "bandpass", filtro: [[0, 4200], [0.24, 1200, "e"]], q: 2, dur: 0.26, pan, env: [[0, 0], [0.02, 0.22], [0.25, 0]] });
      tono(ac, b, t, { frec: [[0, 1975.5], [0.2, 1318.5, "e"]], dur: 0.2, pan, env: [[0, 0], [0.005, 0.025], [0.19, 0.0005, "e"], [0.2, 0]] });
    },
    suelda(ac, b, t, { col = 1 } = {}) { // empieza el fundido: el soldador se enciende
      const pan = panCol(col, 0.35);
      clic(ac, b, t, 2200, 0.6, { q: 6, pan });
      ruido(ac, b, t, { tipo: "bandpass", filtro: [[0, 1200], [0.3, 2800, "e"]], q: 1.5, dur: 0.45, pan, sala: 0.15,
        env: [[0, 0], [0.04, 0.32], [0.3, 0.12], [0.44, 0]] });
      tono(ac, b, t, { onda: "triangle", frec: [[0, 330], [0.25, 440, "e"]], dur: 0.35, pan,
        env: [[0, 0], [0.03, 0.07], [0.33, 0.001, "e"], [0.35, 0]] });
    },
    union(ac, b, t, { col = 1, peso = 2, lado = false, familia: fam = "caja" } = {}) {
      const F = FAMILIAS[fam] || FAMILIAS.caja;
      if (lado) { // de lado: «chas» agudo que baja una quinta, con paneo
        const pan = panCol(col, 0.7), f = MI4 * grado(peso);
        hoover(ac, b, t, { f, notas: F.acorde.slice(0, 3), voces: 2, abre: 12, dur: 0.4, q: 5, pan, coro: 0.2, sala: 0.15,
          bend: [[0, 700], [0.06, 0]],
          filtro: [[0, 4600], [0.3, 1600, "e"]],
          env: [[0, 0], [0.003, 0.18], [0.35, 0.001, "e"], [0.37, 0]] });
        F.acento(ac, b, t, f, pan);
      } else { // de frente: el acorde entra desde una octava abajo
        const pan = panCol(col, 0.25), f = LA3 * grado(peso);
        hoover(ac, b, t, { f, notas: F.acorde.map((n) => n + 12), voces: 3, abre: 20, dur: 0.75, q: 3, pan, coro: 0.6, sala: 0.25,
          bend: [[0, -1200], [0.12, 60], [0.3, 0]],
          filtro: [[0, 600], [0.1, 3800, "e"], [0.6, 1200, "e"]],
          env: [[0, 0], [0.02, 0.22], [0.25, 0.15], [0.7, 0.001, "e"], [0.73, 0]] });
        F.acento(ac, b, t, f * 2, pan);
      }
    },
    cubo(ac, b, t, { peso = 2 } = {}) { // pestillo «clic-clac» y campana en octava: la celda quedó llena
      clic(ac, b, t, 2600, 0.8, { q: 9 }); clic(ac, b, t + 0.045, 3400, 0.7, { q: 9 });
      const f = MI4 * 2 * grado(peso);
      campana(ac, b, t + 0.05, f, 0.08, { dur: 0.7, sala: 0.4, pan: -0.15 });
      campana(ac, b, t + 0.1, f * SEMI(7), 0.06, { dur: 0.6, sala: 0.4, pan: 0.15 });
    },
    bono(ac, b, t) { // tiempo devuelto: brillo que sube
      [1318.5, 1661.2, 1975.5].forEach((f, i) => tono(ac, b, t + i * 0.05, { frec: [[0, f]], dur: 0.25, sala: 0.4, pan: (i - 1) * 0.3,
        env: [[0, 0], [0.003, 0.045], [0.24, 0.0005, "e"], [0.25, 0]] }));
      ruido(ac, b, t, { tipo: "highpass", filtro: [[0, 6000]], q: 0.7, dur: 0.2, sala: 0.3, env: [[0, 0], [0.05, 0.05], [0.2, 0]] });
    },
    halo(ac, b, t) { // «¡lista!»: campana La5 y luego Mi6, y un colchón que se abre debajo
      campana(ac, b, t, 880, 0.16, { dur: 0.6, sala: 0.35, pan: -0.15 });
      campana(ac, b, t + 0.075, 1318.51, 0.16, { dur: 0.6, sala: 0.35, pan: 0.15 });
      hoover(ac, b, t, { f: LA3 * 2, notas: [0, 7, 12], voces: 2, abre: 12, dur: 0.55, q: 2, coro: 0.5, sala: 0.3,
        bend: [[0, -500], [0.12, 0]],
        filtro: [[0, 700], [0.18, 3600, "e"], [0.5, 1200, "e"]],
        env: [[0, 0], [0.04, 0.09], [0.5, 0.001, "e"], [0.53, 0]] });
      ruido(ac, b, t + 0.03, { tipo: "highpass", filtro: [[0, 6500]], q: 0.7, dur: 0.3, sala: 0.4,
        env: [[0, 0], [0.02, 0.05], [0.28, 0]] });
    },
    asoma(ac, b, t, { col = 1 } = {}) {
      const pan = panCol(col, 0.7);
      [[0, 739.99], [0.1, 987.77]].forEach(([dt, f]) => hoover(ac, b, t + dt, { f, notas: [0], voces: 2, abre: 10, dur: 0.1, q: 2, pan, coro: 0.3,
        bend: [[0, -200], [0.03, 0]], filtro: [[0, 3000]],
        env: [[0, 0], [0.004, 0.11], [0.09, 0.001, "e"], [0.1, 0]] }));
      tono(ac, b, t + 0.1, { onda: "sine", frec: [[0, 2960]], dur: 0.16, pan, sala: 0.3,
        env: [[0, 0], [0.003, 0.04], [0.15, 0.001, "e"], [0.155, 0]] });
    },
    reloj(ac, b, t, { paso = 0 } = {}) { // urgencia creciente: sube de tono y de nivel; los últimos, «tic-tic» doble
      const u = lim(paso / (UMBRALES.length - 1), 0, 1), f = 880 * SEMI(paso * 1.5), g = 0.35 + 0.65 * u;
      const tic = (dt, ff, gg) => {
        clic(ac, b, t + dt, ff * 2, 0.7 * gg, { q: 10 });
        tono(ac, b, t + dt, { onda: "triangle", frec: [[0, ff]], dur: 0.06, env: [[0, 0], [0.001, 0.13 * gg], [0.055, 0.0005, "e"], [0.06, 0]] });
      };
      tic(0, f, g);
      if (paso >= 5) tic(0.085, f * SEMI(-2), g * 0.8);
      if (paso >= 7) hoover(ac, b, t, { f, notas: [0], voces: 2, abre: 8, onda: "square", dur: 0.05, tipo: "highpass", filtro: [[0, 700]], q: 0.7,
        env: [[0, 0], [0.002, 0.1], [0.045, 0.001, "e"], [0.05, 0]] });
    },
    aterriza(ac, b, t, { v = -1500 } = {}) {
      const k = lim(Math.abs(v) / 1800, 0.45, 1);
      ruido(ac, b, t, { tipo: "bandpass", filtro: [[0, 1900], [0.12, 800, "e"]], q: 0.8, dur: 0.16, sala: 0.3,
        env: [[0, 0], [0.002, 0.5 * k], [0.14, 0]] });
      hoover(ac, b, t, { f: 440, notas: [0, 7], voces: 2, abre: 15, dur: 0.35, q: 1.5,
        bend: [[0, 0], [0.25, -1200]], filtro: [[0, 3200], [0.3, 800, "e"]],
        env: [[0, 0], [0.003, 0.26 * k], [0.32, 0.001, "e"], [0.33, 0]] });
      tono(ac, b, t, { onda: "sine", frec: [[0, 520], [0.15, 260, "e"]], dist: 5, dur: 0.22, env: [[0, 0], [0.002, 0.18 * k], [0.2, 0]] });
      metal(ac, b, t, 523.25, 0.1 * k, { dur: 0.5, sala: 0.4 }); // clank inarmónico
    },
    encaja(ac, b, t) { // el «clunk» de la carga que entra justa y el pestillo que la traba
      tono(ac, b, t, { onda: "sine", frec: [[0, 150], [0.12, 55, "e"]], dur: 0.2, env: [[0, 0], [0.003, 0.5], [0.18, 0.001, "e"], [0.19, 0]] });
      ruido(ac, b, t, { tipo: "lowpass", filtro: [[0, 900]], q: 0.7, dur: 0.08, env: [[0, 0], [0.002, 0.3], [0.07, 0]] });
      clic(ac, b, t + 0.07, 2400, 0.42); clic(ac, b, t + 0.12, 3300, 0.54);
    },
    gana(ac, b, t) {
      [440, 554.37, 659.26, 880].forEach((f, i) => hoover(ac, b, t + i * 0.07, { f, notas: [0, 12], voces: 2, abre: 12, dur: 0.2, q: 2, coro: 0.4,
        bend: [[0, -300], [0.03, 0]], filtro: [[0, 3600]],
        env: [[0, 0], [0.004, 0.14], [0.18, 0.001, "e"], [0.19, 0]] }));
      const t2 = t + 0.3;
      hoover(ac, b, t2, { f: 440, notas: [-12, 0, 4, 7, 12], voces: 3, abre: 20, dur: 1.6, q: 2.5, coro: 0.7, sala: 0.4, pwm: 0.9,
        bend: [[0, -1200], [0.18, 0]], vib: [5.2, [[0, 0], [0.4, 0], [0.8, 12]]],
        filtro: [[0, 800], [0.3, 5000, "e"], [1.3, 2200, "e"]],
        env: [[0, 0], [0.08, 0.24], [0.6, 0.18], [1.5, 0.001, "e"], [1.55, 0]] });
      [1760, 2217.46, 2637.02, 3520].forEach((f, i) => tono(ac, b, t2 + 0.05 + i * 0.06, { onda: "sine", frec: [[0, f]], dur: 0.25, sala: 0.5,
        env: [[0, 0], [0.003, 0.035], [0.24, 0.001, "e"], [0.245, 0]] }));
    },
    pierde_casar(ac, b, t) {
      ruido(ac, b, t, { tipo: "bandpass", filtro: [[0, 2300], [0.2, 900, "e"]], q: 0.7, dur: 0.22, env: [[0, 0], [0.003, 0.26], [0.2, 0]] });
      hoover(ac, b, t + 0.03, { f: 440, notas: [0, 1, 6], voces: 2, abre: 25, dur: 1.25, q: 4, sala: 0.3, coro: 0.3,
        bend: [[0, 0], [1.1, -1200]], vib: [5, [[0, 25]]], wah: [5, 700],
        filtro: [[0, 2600], [1.1, 700, "e"]],
        env: [[0, 0], [0.02, 0.22], [0.6, 0.18], [1.2, 0.001, "e"], [1.22, 0]] });
    },
    pierde_tiempo(ac, b, t) {
      [0, 0.2].forEach((dt) => hoover(ac, b, t + dt, { f: 440, notas: [0, 1], voces: 2, abre: 6, onda: "square", dur: 0.16, q: 1.2,
        filtro: [[0, 1700]], env: [[0, 0], [0.008, 0.12], [0.14, 0.11], [0.16, 0]] }));
      hoover(ac, b, t + 0.36, { f: MI4 * 2, notas: [0, 7], voces: 3, abre: 18, dur: 1.3, q: 3, coro: 0.4, sala: 0.25,
        bend: [[0, 0], [0.02, 0], [0.03, -2400, "t", 0.35]],
        trem: [[[0, 12], [1.2, 2, "e"]], 0.45],
        filtro: [[0, 3000], [1.2, 300, "e"]],
        env: [[0, 0], [0.03, 0.2], [0.9, 0.14], [1.25, 0.001, "e"], [1.27, 0]] });
    },
    arranque(ac, b, t) { // encendido: sube dos octavas en crescendo (hueco, de PWM) y remata en un «ping» al llegar
      hoover(ac, b, t, { f: MI4 * 2, notas: [0, 7], voces: 1, dur: 0.4, q: 5, coro: 0.5, pwm: 1.3,
        bend: [[0, -2400], [0.28, 0]],
        filtro: [[0, 600], [0.28, 4600, "e"], [0.4, 2300, "e"]],
        env: [[0, 0], [0.04, 0.05], [0.28, 0.19], [0.39, 0.001, "e"], [0.4, 0]] });
      ruido(ac, b, t, { tipo: "bandpass", filtro: [[0, 500], [0.28, 6000, "e"]], q: 1.2, dur: 0.32, env: [[0, 0], [0.28, 0.1], [0.32, 0]] });
      tono(ac, b, t + 0.28, { onda: "sine", frec: [[0, 2637]], dur: 0.12, sala: 0.3, env: [[0, 0], [0.002, 0.08], [0.11, 0.001, "e"], [0.115, 0]] });
    },
    nivel(ac, b, t, { nivel = 0, k } = {}) {
      const j = k ?? nivel, i = ((j % 4) + 4) % 4, raiz = 440 * SEMI([0, 2, 4, 7][i]), n = i + 1;
      for (let q = 0; q < n; q++) hoover(ac, b, t + q * 0.085, { f: raiz, notas: [0], voces: 2, abre: 8, onda: "square", dur: 0.06, q: 1.5,
        filtro: [[0, 3000]], env: [[0, 0], [0.003, 0.1], [0.05, 0.001, "e"], [0.055, 0]] });
      hoover(ac, b, t + n * 0.085 + 0.02, { f: raiz, notas: [-12, 0, 7], voces: 3, abre: 18, dur: 0.45, q: 3, coro: 0.5, sala: 0.2,
        bend: [[0, -500], [0.08, 0]], filtro: [[0, 900], [0.1, 3500, "e"], [0.42, 1200, "e"]],
        env: [[0, 0], [0.015, 0.17], [0.4, 0.001, "e"], [0.42, 0]] });
    },
    reinicio(ac, b, t) {
      hoover(ac, b, t, { f: 1318.5, notas: [0, -12], voces: 2, abre: 12, dur: 0.36, q: 2, coro: 0.2,
        bend: [[0, 0], [0.32, -2400]], trem: [[[0, 28]], 0.5],
        filtro: [[0, 4600], [0.32, 1500, "e"]],
        env: [[0, 0], [0.02, 0.1], [0.3, 0.12], [0.33, 0]] });
      clic(ac, b, t + 0.33, 3000, 0.5, { q: 2 });
      tono(ac, b, t + 0.33, { onda: "triangle", frec: [[0, 700], [0.04, 350, "e"]], dur: 0.05, env: [[0, 0], [0.002, 0.12], [0.045, 0]] });
    },
    pausa(ac, b, t, { on = true } = {}) {
      const [f0, f1] = on ? [987.77, 659.26] : [659.26, 987.77];
      clic(ac, b, t, on ? 1800 : 2600, 0.5);
      campana(ac, b, t + 0.01, f0, 0.07, { dur: 0.35 });
      campana(ac, b, t + 0.09, f1, 0.07, { dur: 0.45 });
    },
    mirar(ac, b, t, { dy = 0 } = {}) { clic(ac, b, t, lim(1100 + dy * 0.35, 700, 2600), 0.38, { q: 9 }); },
    hover(ac, b, t, { tipo = "masa", col = 1 } = {}) { // el puntero sobre algo del lienzo: casi nada
      const pan = panCol(col, 0.4);
      if (tipo === "gancho") tono(ac, b, t, { frec: [[0, 2400]], dur: 0.05, pan, env: [[0, 0], [0.001, 0.016], [0.045, 0.0005, "e"], [0.05, 0]] });
      else if (tipo === "hueco") tono(ac, b, t, { onda: "triangle", frec: [[0, 523.25], [0.05, 494, "e"]], dur: 0.06, env: [[0, 0], [0.004, 0.03], [0.055, 0]] });
      else clic(ac, b, t, tipo === "carga" ? 1900 : 1300 + (col ?? 1) * 220, 0.2, { q: 10, pan });
    },
  };
  // ---------- sonidos de la interfaz: (contexto, bus, tiempo, valor) · familia de obra, cortos y discretos ----------
  const UI = {
    hover(ac, b, t) { clic(ac, b, t, 3200, 0.11, { q: 10 }); },
    pulsar(ac, b, t) { clic(ac, b, t, 2400, 0.5); campana(ac, b, t + 0.005, 1318.5, 0.045, { dur: 0.22, sala: 0.15 }); },
    atras(ac, b, t) { clic(ac, b, t, 2100, 0.45); clic(ac, b, t + 0.05, 1600, 0.36); campana(ac, b, t + 0.05, 880, 0.035, { dur: 0.2, sala: 0.15 }); },
    abrir(ac, b, t) {
      ruido(ac, b, t, { tipo: "bandpass", filtro: [[0, 900], [0.12, 3500, "e"]], q: 2, dur: 0.13, env: [[0, 0], [0.04, 0.12], [0.12, 0]] });
      campana(ac, b, t + 0.06, 987.77, 0.04, { dur: 0.25 }); campana(ac, b, t + 0.12, 1318.5, 0.04, { dur: 0.3 });
    },
    cerrar(ac, b, t) {
      ruido(ac, b, t, { tipo: "bandpass", filtro: [[0, 3500], [0.12, 900, "e"]], q: 2, dur: 0.13, env: [[0, 0], [0.03, 0.12], [0.12, 0]] });
      clic(ac, b, t + 0.12, 1700, 0.4);
    },
    bloqueado(ac, b, t) {
      [0, 0.09].forEach((dt) => {
        tono(ac, b, t + dt, { onda: "triangle", frec: [[0, 330], [0.08, 260, "e"]], dist: 2, dur: 0.09, env: [[0, 0], [0.002, 0.12], [0.08, 0]] });
        clic(ac, b, t + dt, 900, 0.4, { q: 4 });
      });
    },
    interruptor(ac, b, t, on = true) { clic(ac, b, t, 2600, 0.5, { q: 9 }); clic(ac, b, t + 0.035, on === false ? 1900 : 3400, 0.45, { q: 9 }); },
    deslizar(ac, b, t, v = 0.5) { clic(ac, b, t, 1500 + 1500 * lim(+v || 0, 0, 1), 0.3, { q: 10 }); },
    pestana(ac, b, t) { clic(ac, b, t, 2200, 0.4); tono(ac, b, t, { frec: [[0, 1760]], dur: 0.06, env: [[0, 0], [0.002, 0.03], [0.055, 0]] }); },
    estrella(ac, b, t, n = 0) {
      const f = 1318.5 * SEMI([0, 4, 7, 12][lim(n | 0, 0, 3)]);
      campana(ac, b, t, f, 0.09, { dur: 0.7, sala: 0.45 });
      ruido(ac, b, t + 0.02, { tipo: "highpass", filtro: [[0, 7000]], q: 0.7, dur: 0.25, sala: 0.4, env: [[0, 0], [0.02, 0.04], [0.24, 0]] });
    },
    punto(ac, b, t) { campana(ac, b, t, 2093, 0.03, { dur: 0.1, sala: 0.1 }); },
    total(ac, b, t) {
      tono(ac, b, t, { frec: [[0, 300], [0.12, 150, "e"]], dur: 0.15, env: [[0, 0], [0.003, 0.25], [0.14, 0.001, "e"], [0.15, 0]] });
      [1046.5, 1318.5, 1568].forEach((f, i) => campana(ac, b, t + 0.02 + i * 0.03, f, 0.05, { dur: 0.8, sala: 0.45, pan: (i - 1) * 0.3 }));
    },
    vida(ac, b, t) { campana(ac, b, t, 659.26, 0.06, { dur: 0.4 }); campana(ac, b, t + 0.09, 523.25, 0.05, { dur: 0.45 }); },
    "sin-vidas"(ac, b, t) {
      [659.26, 587.33, 440].forEach((f, i) => campana(ac, b, t + i * 0.14, f, 0.06, { dur: 0.5 }));
      tono(ac, b, t + 0.42, { onda: "triangle", frec: [[0, 330], [0.2, 165, "e"]], dist: 2, dur: 0.25, env: [[0, 0], [0.004, 0.14], [0.24, 0]] });
    },
    desbloqueo(ac, b, t) {
      clic(ac, b, t, 1800, 0.6); clic(ac, b, t + 0.06, 2600, 0.6);
      [783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => campana(ac, b, t + 0.12 + i * 0.07, f, 0.06, { dur: 0.6, sala: 0.4 }));
    },
    record(ac, b, t) {
      [1046.5, 1318.5, 1568, 2093].forEach((f, i) => campana(ac, b, t + i * 0.06, f, 0.06, { dur: 0.7, sala: 0.45 }));
      hoover(ac, b, t + 0.24, { f: 523.25, notas: [0, 4, 7, 12], voces: 2, abre: 14, dur: 0.9, q: 2, coro: 0.6, sala: 0.35,
        bend: [[0, -700], [0.12, 0]], filtro: [[0, 900], [0.15, 4200, "e"], [0.8, 1400, "e"]],
        env: [[0, 0], [0.04, 0.13], [0.85, 0.001, "e"], [0.9, 0]] });
    },
    mirar(ac, b, t, v = 0.5) { clic(ac, b, t, 900 + 1200 * lim(+v || 0, 0, 1), 0.35, { q: 9 }); },
    pista(ac, b, t) { campana(ac, b, t, 987.77, 0.06, { dur: 0.4 }); campana(ac, b, t + 0.1, 1479.98, 0.06, { dur: 0.5 }); },
    solucion(ac, b, t) { [987.77, 1244.51, 1479.98, 1975.53].forEach((f, i) => campana(ac, b, t + i * 0.07, f, 0.055, { dur: 0.55, sala: 0.35 })); },
    contar(ac, b, t, n = 1) {
      clic(ac, b, t, 2000, 0.5);
      campana(ac, b, t, n === 0 ? 1760 : 880, 0.07, { dur: n === 0 ? 0.6 : 0.25 });
    },
  };
  // tiempo mínimo entre dos disparos del mismo nombre (s): el puntero, el deslizador y los conteos no ametrallan; pista y solución
  // también se piden desde la interfaz y desde el evento del motor: el segundo, si llega enseguida, no suena
  const LIMITE = { hover: 0.07, deslizar: 0.035, punto: 0.03, mirar: 0.05, contar: 0.08, pista: 0.2, solucion: 0.2, "j:hover": 0.08, "j:mirar": 0.05 };

  // ---------- voces continuas: suenan siempre y el observador les mueve los parámetros en cada cuadro ----------
  function seguidor() { // setTargetAtTime solo cuando el valor cambia
    const ult = new Map();
    return (param, v, t, tc) => {
      const u = ult.get(param);
      if (u !== undefined && Math.abs(u - v) <= 1e-4 * Math.max(1, Math.abs(v))) return;
      ult.set(param, v);
      param.setTargetAtTime(v, t, tc);
    };
  }
  function capas(ac, mods, destino, fuentes) { // un oscilador con su ganancia, movido por los moduladores de tono
    return (f, cents, g, onda = "sawtooth") => {
      const og = ac.createGain(); og.gain.value = g; og.connect(destino);
      const o = ac.createOscillator(); o.type = onda; o.frequency.value = f; o.detune.value = cents;
      mods.forEach((m) => m.connect(o.detune));
      o.connect(og); o.start(); fuentes.push(o);
      return og;
    };
  }
  function detener(fuentes, t) { fuentes.forEach((f) => { try { f.stop(t); } catch (e) { /* ya parada */ } }); }

  // subir. Antes era un colchón de sierras sostenido y brillante: cansaba. Ahora el ascenso se cuenta con NOTAS SUELTAS que
  // avanzan con la altura ganada (una cada PASO_U u; si una masa te frena, no avanzan), sobre un colchón de triángulos muy bajo.
  // Cada subida toma otro motivo (timbre + intervalos) de una bolsa barajada: nunca dos seguidas iguales. La raíz sube un grado
  // por pieza enganchada. Afinación, brillo, nivel y paneo se humanizan nota a nota. Si mantienes mucho rato, las notas se
  // espacian (cada 2 y luego cada 4) y el colchón se va apagando: el descanso.
  const PASO_U = 90;
  const RAIZ = [0, 2, 4, 5, 7, 9]; // grado de la raíz según las piezas de la carga (1 a 6+)
  const TIMBRES = {
    marimba(ac, b, t, f, g, pan) {
      tono(ac, b, t, { frec: [[0, f]], dur: 0.32, pan, env: [[0, 0], [0.002, g], [0.3, 0.0005, "e"], [0.32, 0]] });
      tono(ac, b, t, { frec: [[0, f * 3.9]], dur: 0.06, pan, env: [[0, 0], [0.001, g * 0.3], [0.055, 0.0005, "e"], [0.06, 0]] });
    },
    campana(ac, b, t, f, g, pan) { campana(ac, b, t, f, g, { dur: 0.6, pan, sala: 0.3 }); },
    pulso(ac, b, t, f, g, pan) { // tríada en terceras: triángulo filtrado y su tercera mayor debajo, más baja
      tono(ac, b, t, { onda: "triangle", frec: [[0, f]], filtro: [[0, 2600], [0.18, 1100, "e"]], dur: 0.2, pan,
        env: [[0, 0], [0.003, g], [0.19, 0.0005, "e"], [0.2, 0]] });
      tono(ac, b, t + 0.012, { onda: "triangle", frec: [[0, f * SEMI(-4)]], dur: 0.18, pan: -pan,
        env: [[0, 0], [0.003, g * 0.45], [0.17, 0.0005, "e"], [0.18, 0]] });
    },
    cristal(ac, b, t, f, g, pan) {
      tono(ac, b, t, { frec: [[0, f * 2]], dur: 0.35, pan, sala: 0.45, env: [[0, 0], [0.002, g], [0.33, 0.0005, "e"], [0.35, 0]] });
      tono(ac, b, t, { frec: [[0, f * 3]], dur: 0.12, pan, sala: 0.45, env: [[0, 0], [0.001, g * 0.3], [0.11, 0.0005, "e"], [0.12, 0]] });
    },
    hoover(ac, b, t, f, g, pan) {
      hoover(ac, b, t, { f, notas: [0, 12], voces: 2, abre: 9, dur: 0.24, q: 2, pan, coro: 0.3, hum: 8,
        filtro: [[0, 3000], [0.2, 900, "e"]], env: [[0, 0], [0.004, g], [0.22, 0.001, "e"], [0.23, 0]] });
    },
  };
  const MOTIVOS = [
    { timbre: "marimba", notas: [0, 2, 4, 7, 9, 12, 14], g: 0.12 },   // pentatónica que sube
    { timbre: "campana", notas: [0, 7, 5, 12, 9, 14], g: 0.07 },        // quintas y cuartas
    { timbre: "pulso", notas: [4, 7, 5, 9, 7, 12, 11, 14], g: 0.085 },  // terceras quebradas
    { timbre: "cristal", notas: [0, 4, 7, 11, 14], g: 0.06 },           // séptima mayor en arpegio
    { timbre: "hoover", notas: [0, 5, 10, 7, 12, 17], g: 0.065 },       // cuartas: el color rave de la paleta
  ];
  function vozSubir(ac, b) {
    const fuentes = [];
    const sal = ac.createGain(); sal.gain.value = 0;
    const fil = ac.createBiquadFilter(); fil.type = "lowpass"; fil.frequency.value = 1200; fil.Q.value = 0.7;
    fil.connect(sal); salida(ac, b, sal, { coro: 0.5 }, 0);
    const deriva = ac.createConstantSource(), swoop = ac.createConstantSource();
    const capa = capas(ac, [deriva, swoop], fil, fuentes);
    capa(MI4, -6, 0.5, "triangle"); capa(MI4 * 2, 5, 0.18, "triangle"); capa(SI4, 4, 0.3, "triangle");
    [deriva, swoop].forEach((n) => { n.start(); fuentes.push(n); });
    const ir = seguidor();
    let ultimo = 0, bolsa = [], previo = -1, motivo = MOTIVOS[0], raiz = 0, i = 0, dir = 1, escalon = 0, carril = 1, tocadas = 0;
    function siguienteMotivo() {
      if (!bolsa.length) {
        bolsa = MOTIVOS.map((_, k) => k);
        for (let k = bolsa.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [bolsa[k], bolsa[j]] = [bolsa[j], bolsa[k]]; }
        if (bolsa[0] === previo) bolsa.push(bolsa.shift());
      }
      previo = bolsa.shift();
      return MOTIVOS[previo];
    }
    function nota(t, g) { // la nota que toca del motivo, en ida y vuelta
      const n = motivo.notas[i];
      if (motivo.notas.length > 1) {
        i += dir;
        if (i >= motivo.notas.length) { dir = -1; i = motivo.notas.length - 2; } else if (i < 0) { dir = 1; i = 1; }
      }
      const f = MI4 * SEMI(raiz + n + al(0.06)), pan = lim((CARRIL_PAN[carril] ?? 0) * 0.5 + al(0.15), -1, 1);
      TIMBRES[motivo.timbre](ac, b, t, f, motivo.g * g * (0.85 + Math.random() * 0.3), pan);
      tocadas++;
    }
    return {
      get nivel() { return ultimo; },
      get motivo() { return motivo.timbre; },
      get notas() { return tocadas; },
      detener: (t) => detener(fuentes, t),
      // nivel 0–1 (velocidad de subida), inicio (primera vez en esta subida), peso, tiempo (s subiendo), altura (u ganadas), carril,
      // notas: false en la grabación del colchón solo (las notas son disparos y necesitan contexto que corra)
      actualizar(t, { nivel = 0, inicio = false, peso = 1, tiempo = 0, altura = 0, carril: c = 1, notas = true } = {}) {
        carril = c;
        if (inicio) {
          motivo = siguienteMotivo(); i = 0; dir = 1; escalon = 0;
          raiz = RAIZ[lim(Math.round(peso) - 1, 0, RAIZ.length - 1)];
          swoop.offset.cancelScheduledValues(t); swoop.offset.setValueAtTime(-300, t); swoop.offset.setTargetAtTime(0, t, 0.06);
          if (notas) nota(t, 1);
        }
        if (nivel > 0) {
          const e = Math.floor(altura / PASO_U);
          if (e > escalon) { // una nota como mucho por cuadro: si el cuadro se atrasó, no se amontonan
            escalon = e;
            const cada = tiempo < 2.5 ? 1 : tiempo < 6 ? 2 : 4;
            if (notas && e % cada === 0) nota(t, tiempo < 2.5 ? 1 : tiempo < 6 ? 0.8 : 0.6);
          }
        }
        const descanso = tiempo < 3 ? 1 : Math.max(0.25, 1 - (tiempo - 3) / 5);
        ultimo = 0.035 * nivel * descanso;
        ir(sal.gain, ultimo, t, nivel > 0 ? 0.04 : 0.08);
        ir(deriva.offset, 100 * raiz + Math.min(120, 30 * tiempo), t, 0.25);
      },
    };
  }

  // caer: acorde E3-B3-E4 que sube 2,4 octavas y se abre de filtro con la velocidad (log de la velocidad: la caída exponencial
  // se oye como una subida pareja), más viento de banda con aleteo que acelera y temblor de tono arriba. Para que no canse:
  // filtro tope 4,2 kHz y resonancia moderada, y cada caída en otro punto de partida (rota entre 4 transposiciones).
  const CAER_TRANS = [0, -200, 300, -500];
  function vozCaer(ac, b) {
    const fuentes = [];
    const sal = ac.createGain(); sal.gain.value = 0;
    const fil = ac.createBiquadFilter(); fil.type = "lowpass"; fil.frequency.value = 800; fil.Q.value = 1.5;
    fil.connect(sal); salida(ac, b, sal, { coro: 0.45 }, 0);
    const tono = ac.createConstantSource();
    const temb = ac.createOscillator(); temb.frequency.value = 9.5;
    const tg = ac.createGain(); tg.gain.value = 0; temb.connect(tg);
    const capa = capas(ac, [tono, tg], fil, fuentes);
    capa(MI3, -14, 0.3); capa(MI3, 13, 0.3); capa(MI3 * SEMI(7), 0, 0.26); capa(MI4, -8, 0.24); capa(MI4, 9, 0.24);
    const grave = capa(MI3 / 2, 3, 0);
    const src = ac.createBufferSource(); src.buffer = recursos(ac).ruido; src.loop = true;
    const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 450; bp.Q.value = 0.9;
    const ng = ac.createGain(); ng.gain.value = 0;
    const ale = ac.createGain(); ale.gain.value = 1;
    const al_ = ac.createOscillator(); al_.frequency.value = 3;
    const alg = ac.createGain(); alg.gain.value = 0; al_.connect(alg); alg.connect(ale.gain);
    src.connect(bp); bp.connect(ng); ng.connect(ale); salida(ac, b, ale, { sala: 0.12 }, 0);
    [tono, temb, src, al_].forEach((n) => { n.start(); fuentes.push(n); });
    const ir = seguidor();
    let ultimo = 0, vez = 0, trans = 0;
    return {
      get nivel() { return ultimo; },
      detener: (t) => detener(fuentes, t),
      actualizar(t, { s = 0, peso = 1, inicio = false } = {}) {
        if (inicio) trans = CAER_TRANS[vez++ % CAER_TRANS.length];
        const on = lim(s / 140, 0, 1);
        const u = s > 1 ? lim(Math.log(s / 110) / Math.log(2600 / 110), -0.15, 1) : 0, up = Math.max(0, u);
        const fuf = lim((s - 150) / 900, 0, 1); // la misma medida que usa la imagen para las estelas y el temblor
        ir(tono.offset, trans + 1200 * 2.4 * u, t, 0.03);
        ir(fil.frequency, Math.min(4200, 800 * Math.pow(2, 3.1 * up)), t, 0.03);
        ir(fil.Q, 1.5 + 2.5 * up, t, 0.05);
        ultimo = 0.12 * on * (0.55 + 0.45 * up);
        ir(sal.gain, ultimo, t, 0.03);
        ir(bp.frequency, 450 * Math.pow(2, 3.2 * up), t, 0.03);
        ir(ng.gain, on * (0.03 + 0.22 * Math.pow(fuf, 1.3)), t, 0.04);
        ir(al_.frequency, 3 + 13 * up, t, 0.1);
        ir(alg.gain, 0.35 * fuf, t, 0.1);
        ir(tg.gain, 40 * Math.max(0, fuf - 0.5), t, 0.1);
        ir(grave.gain, 0.3 * lim((peso - 1) / 3, 0, 1), t, 0.3);
      },
    };
  }

  // contacto: zumbido que pulsa cada vez más rápido y sube una octava hasta la unión; de lado empieza una quinta más arriba.
  // Dura hasta 2 s (espera + fundido): triángulos en vez de cuadrada, filtro tope 3,5 kHz y nivel más bajo, para que no taladre.
  function vozContacto(ac, b) {
    const fuentes = [];
    const sal = ac.createGain(); sal.gain.value = 0;
    const pan = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain();
    const trem = ac.createGain(); trem.gain.value = 0.7;
    const pl = ac.createOscillator(); pl.frequency.value = 6;
    const plg = ac.createGain(); plg.gain.value = 0.3; pl.connect(plg); plg.connect(trem.gain);
    const fil = ac.createBiquadFilter(); fil.type = "lowpass"; fil.frequency.value = 900; fil.Q.value = 3;
    fil.connect(trem); trem.connect(sal); sal.connect(pan); salida(ac, b, pan, { coro: 0.25 }, 0);
    const tono = ac.createConstantSource();
    const capa = capas(ac, [tono], fil, fuentes);
    capa(SI4, -12, 0.4); capa(SI4, 12, 0.4); capa(SI4 * 2, 0, 0.2, "triangle");
    [tono, pl].forEach((n) => { n.start(); fuentes.push(n); });
    const ir = seguidor();
    let ultimo = 0;
    return {
      get nivel() { return ultimo; },
      detener: (t) => detener(fuentes, t),
      actualizar(t, { k = 0, lado = false, col = 1 } = {}) {
        const on = k > 0.005;
        ir(tono.offset, (lado ? 700 : 0) + 1200 * k, t, 0.03);
        ir(fil.frequency, 900 + 2600 * k, t, 0.03);
        ir(pl.frequency, 5 + 17 * k, t, 0.05);
        ultimo = on ? 0.085 * (0.35 + 0.65 * k) : 0;
        ir(sal.gain, ultimo, t, on ? 0.03 : 0.05);
        if (pan.pan) ir(pan.pan, CARRIL_PAN[col] ?? 0, t, 0.05);
      },
    };
  }
  const crearVoces = (ac, b) => ({ subir: vozSubir(ac, b), caer: vozCaer(ac, b), contacto: vozContacto(ac, b) });

  // demostraciones de las voces continuas (para renderizar y para la paleta): imitan lo que hace el juego
  const DEMOS = {
    subir(ac, b, t0) { // 2,1 s subiendo a 260 u/s, una masa frena 0,3 s y luego sigue (con 2 piezas)
      const v = vozSubir(ac, b);
      let alt = 0;
      for (let i = 0; i <= 156; i++) {
        const sube = i < 126, frenado = i > 60 && i < 78;
        if (sube && !frenado) alt += 260 / 60;
        v.actualizar(t0 + i / 60, { nivel: sube ? Math.min(1, i / 10) : 0, inicio: i === 0, peso: 2, tiempo: i / 60, altura: alt, carril: 1 });
      }
      v.detener(t0 + 2.8);
    },
    caer(ac, b, t0) { // 3,3 s de caída (110 · e^(1,1 t) hasta 2600 u/s) y luego pulsas: frena
      const v = vozCaer(ac, b);
      let vel = 0;
      for (let i = 0; i <= 232; i++) {
        const cae = i < 200, meta = cae ? -Math.min(2600, 110 * Math.exp(1.1 * (i / 60))) : 260;
        vel += (meta - vel) * Math.min(1, (cae ? 4 : 12) / 60);
        v.actualizar(t0 + i / 60, { s: Math.max(0, -vel), peso: 1, inicio: i === 0 });
      }
      v.detener(t0 + 4.2);
    },
    contacto(ac, b, t0) {
      const v = vozContacto(ac, b);
      for (let i = 0; i <= 72; i++) v.actualizar(t0 + i / 60, { k: i < 48 ? i / 48 : 0, lado: false, col: 0 });
      v.detener(t0 + 1.5);
    },
  };
  const DEMO_DATOS = { carril: { de: 1, a: 0 }, golpe: { d: -1 }, tope: { v: -900 }, union: { col: 1, peso: 3, familia: "caja" },
    asoma: { col: 2 }, reloj: { paso: 6 }, aterriza: { v: -1800 }, nivel: { nivel: 1 }, chispa: { col: 0, lado: true }, roce: { col: 0 },
    suelda: { col: 0 }, cubo: { peso: 3 }, pausa: { on: true }, mirar: { dy: 600 }, hover: { tipo: "masa", col: 2 } };
  const DUR = { pulsar: 0.05, sube: 0.12, soltar: 0.22, carril: 0.2, golpe: 0.25, fuf: 0.45, fuf2: 0.6, fuf3: 0.9, impacto2: 0.65, impacto3: 1.2, tope: 0.1, chispa: 0.12, roce: 0.28,
    suelda: 0.46, union: 0.95, cubo: 0.75, bono: 0.36, halo: 0.65, asoma: 0.3, reloj: 0.15, aterriza: 0.55, encaja: 0.2, gana: 1.9,
    pierde_casar: 1.3, pierde_tiempo: 1.7, arranque: 0.42, nivel: 0.9, reinicio: 0.4, pausa: 0.55, mirar: 0.03, hover: 0.07,
    subir: 2.8, caer: 4.2, contacto: 1.5 };

  // ---------- contexto en vivo, volúmenes, silencio y desbloqueo ----------
  let vivo = null, grab = null, silenciado = false, reanudandoDesde = -1e9, pausadoPorOculta = false;
  const VOL = { maestro: 1, efectos: 1, musica: 1 };
  // los volúmenes llegan de un deslizador 0–1: al cuadrado, para que la mitad suene a «la mitad» y no casi igual
  function aplicarVolumen(suave = true) {
    if (!vivo) return;
    const { ac, bus } = vivo, t = ac.currentTime;
    const poner = (p, v) => { if (suave) p.setTargetAtTime(v, t, 0.03); else p.value = v; };
    poner(bus.maestro.gain, VOL.maestro * VOL.maestro);
    poner(bus.efectos.gain, VOL.efectos * VOL.efectos);
    poner(bus.musica.gain, VOL.musica * VOL.musica * TRIM_MUSICA);
  }
  function volumen(v) {
    if (v && typeof v === "object") {
      for (const k of ["maestro", "efectos", "musica"]) if (v[k] !== undefined && Number.isFinite(+v[k])) VOL[k] = lim(+v[k], 0, 1);
      aplicarVolumen();
    }
    return { ...VOL };
  }
  function crearVivo() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC || crearVivo.fallo) return null;
    try {
      const ac = new AC({ latencyHint: "interactive" });
      const bus = cadena(ac);
      bus.mudo.gain.value = silenciado ? 0 : 1;
      vivo = { ac, bus, voces: crearVoces(ac, bus), t: () => ac.currentTime };
      aplicarVolumen(false);
    } catch (e) { // navegador sin ConstantSource o StereoPanner (iOS anterior a 14.5): el juego sigue, sin sonido
      crearVivo.fallo = true;
      vivo = null;
      console.warn("sonido.js: este navegador no puede crear el audio", e);
    }
    return vivo;
  }
  function reanudar() {
    if (!vivo && !crearVivo()) return Promise.resolve("sin audio");
    const ac = vivo.ac;
    if (ac.state === "running") return Promise.resolve("running");
    reanudandoDesde = performance.now();
    try { const s = ac.createBufferSource(); s.buffer = ac.createBuffer(1, 1, ac.sampleRate); s.connect(ac.destination); s.start(); } catch (e) { /* iOS viejo */ }
    try { return ac.resume().then(() => ac.state, () => ac.state); } catch (e) { return Promise.resolve(ac.state); }
  }
  function aplicarMudo() { if (vivo) vivo.bus.mudo.gain.setTargetAtTime(silenciado ? 0 : 1, vivo.ac.currentTime, 0.015); }
  function activar() { silenciado = false; aplicarMudo(); return reanudar(); }
  function silenciar(v = true) { silenciado = !!v; aplicarMudo(); if (!silenciado) reanudar(); return silenciado; }
  // los disparos solo se crean si el contexto corre (o acaba de pedirse en un gesto): nada se amontona para sonar de golpe después
  function salidaDisparo() {
    if (grab) return grab;
    if (!vivo || silenciado) return null;
    return vivo.ac.state === "running" || performance.now() - reanudandoDesde < 250 ? vivo : null;
  }
  const desbloquear = () => { if (!vivo || vivo.ac.state !== "running") reanudar(); };
  // pointerdown y keydown, como pide el autoplay; pointerup y touchend también, porque en el celular el gesto válido es al levantar el dedo
  for (const ev of ["pointerdown", "pointerup", "touchend", "keydown"]) addEventListener(ev, desbloquear, { capture: true, passive: true });
  addEventListener("keydown", (e) => {
    if ((e.key !== "m" && e.key !== "M") || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName || "")) return;
    if (silenciado) activar(); else silenciar(true);
    aviso(silenciado ? "Sonido: no · M" : "Sonido: sí · M");
  });
  function aviso(texto) {
    if (!document.body) return;
    let d = document.getElementById("sonido-aviso");
    if (!d) {
      d = document.createElement("div"); d.id = "sonido-aviso";
      Object.assign(d.style, { position: "fixed", left: "50%", top: "12px", transform: "translateX(-50%)", padding: "6px 12px", borderRadius: "8px",
        background: "rgba(29,28,34,.82)", color: "#fff", font: "600 14px system-ui, sans-serif", pointerEvents: "none", transition: "opacity .3s", zIndex: 30 });
      document.body.appendChild(d);
    }
    d.textContent = texto; d.style.opacity = "1";
    clearTimeout(aviso.t); aviso.t = setTimeout(() => { d.style.opacity = "0"; }, 900);
  }

  // ---------- registro: qué evento llamó a qué sonido ----------
  const registro = [], cuentas = {}, llamadas = {}, ultimaVez = {};
  const reloj = () => (grab ? grab.tiempo : performance.now() / 1000);
  function limitado(clave) { // true: sonó hace muy poco, este no suena
    const l = LIMITE[clave];
    if (!l) return false;
    const ahora = reloj();
    if (ahora - (ultimaVez[clave] ?? -1e9) < l) return true;
    ultimaVez[clave] = ahora;
    return false;
  }
  function emitir(nombre, datos = {}, retraso = 0) {
    cuentas[nombre] = (cuentas[nombre] || 0) + 1;
    const fila = { nombre, ...datos, t: +reloj().toFixed(3) };
    const fn = SONIDOS[nombre];
    if (!fn) fila.continuo = true; // subir, caer y contacto: los hace su voz continua
    const d = fn ? salidaDisparo() : null;
    if (d) {
      try { fn(d.ac, d.bus, d.t() + retraso, datos); llamadas[nombre] = (llamadas[nombre] || 0) + 1; fila.sono = true; }
      catch (e) { if (!emitir.fallos) emitir.fallos = {}; if (!emitir.fallos[nombre]) { emitir.fallos[nombre] = 1; console.error("sonido.js · " + nombre, e); } fila.error = String(e); }
    }
    registro.push(fila);
    if (registro.length > 500) registro.shift();
  }
  // SONIDO.ui(nombre, valor?): los sonidos de la interfaz. Devuelve true si sonó.
  const desconocidos = new Set();
  function ui(nombre, valor) {
    const fn = UI[nombre];
    if (!fn) { if (!desconocidos.has(nombre)) { desconocidos.add(nombre); console.warn("sonido.js: SONIDO.ui no conoce «" + nombre + "»"); } return false; }
    cuentas["ui:" + nombre] = (cuentas["ui:" + nombre] || 0) + 1;
    const d = salidaDisparo();
    if (!d || limitado(nombre)) return false; // el límite solo cuenta lo que de verdad sonó
    try { fn(d.ac, d.bus, d.t(), valor); llamadas["ui:" + nombre] = (llamadas["ui:" + nombre] || 0) + 1; return true; }
    catch (e) { if (!desconocidos.has("!" + nombre)) { desconocidos.add("!" + nombre); console.error("sonido.js · ui " + nombre, e); } return false; }
  }
  const agachar = (nivel, ms) => { try { if (window.MUSICA && typeof MUSICA.agachar === "function") MUSICA.agachar(nivel, ms); } catch (e) { /* sin música */ } };

  // ---------- lo que pasa en la partida (lo llaman los eventos del motor o, sin ellos, el observador) ----------
  const S = { prev: null, tSubir: 0, altura: 0, fufListo: true, subiendo: false, cayendo: false, pegado: false, ultimoPaso: 0, ultimoAhora: 0,
    ultNivel: null, vel: 0, bono: undefined, eventos: false, pausado: false };
  const masaDe = (J, i) => (J && J.masas && J.masas[i]) || null;
  function finPartida(estado, motivo) {
    const v = Math.round(S.vel || -1500);
    { // el golpe de la llegada según el nivel más alto de la caída (2 y 3; el 1 es el «aterriza» de siempre)
      const VN = (window.JUEGO && window.JUEGO.CAIDA_NIVELES) || [1100, 2000], pico = Math.max(S.pico || 0, -v);
      if (motivo !== "plazo" && pico >= VN[0]) emitir(pico >= VN[1] ? "impacto3" : "impacto2");
      S.pico = 0;
    }
    if (estado === "ganado") {
      emitir("aterriza", { v }); emitir("encaja"); emitir("gana", {}, 0.14);
      agachar(0.3, 2600);
    } else {
      if (motivo === "plazo") emitir("pierde_tiempo");
      else { emitir("aterriza", { v }); emitir("pierde_casar", {}, 0.03); }
      agachar(0.25, 1300); // el nivel vuelve a empezar a los 0,65 s: la música no se queda hundida
    }
  }
  function alNivel(n, k) {
    emitir(n !== S.ultNivel ? "nivel" : "reinicio", { nivel: n, k });
    S.ultNivel = n; S.fufListo = true; S.prev = null; // el próximo cuadro empieza de cero: nada de «asoma» falsos
  }
  function alUnion(J, i, tipo, celda) {
    const m = masaDe(J, i) || {}, pieza = (J && J.pieza) || [];
    const peso = typeof J.peso === "function" ? J.peso() : pieza.length || 2;
    const lado = m.lado ?? (m.necesita || 0.8) < 0.5;
    emitir("union", { col: m.col ?? 1, peso, lado: !!lado, familia: familia(tipo ?? m.tipo), tipo: tipo ?? m.tipo });
    // ¿completó su celda? (dos mitades de una pareja en la misma celda de la carga)
    const c = celda || null;
    if (c && pieza.filter((b) => b.dc === c.dc && Math.abs(b.dy - c.dy) < 1).length >= 2) emitir("cubo", { peso }, 0.12);
    else if (!c && tipo && pieza.length >= 2) { // sin celda: la buscamos por el último bloque añadido
      const u = pieza[pieza.length - 1];
      if (u && pieza.some((b) => b !== u && b.dc === u.dc && Math.abs(b.dy - u.dy) < 1)) emitir("cubo", { peso }, 0.12);
    }
  }
  // eventos del motor (CONTRATOS.md · «Eventos»). Cada manejador va protegido: un error aquí no rompe el juego.
  function suscribir() {
    const J = window.JUEGO;
    if (S.eventos || !J || typeof J.on !== "function") return;
    S.eventos = true;
    const on = (n, fn) => {
      try { J.on(n, (d) => { try { fn(d || {}); } catch (e) { if (!suscribir.fallo) { suscribir.fallo = true; console.error("sonido.js · evento " + n, e); } } }); }
      catch (e) { /* el motor no acepta este evento */ }
    };
    on("nivel", (d) => alNivel(d.nivel ?? J.nivel, d.k));
    on("empieza", () => emitir("arranque"));
    on("carril", (d) => {
      if (d.rebote) emitir("golpe", { d: Math.sign((J.jug && J.jug.golpe) || 0) || (J.jug && J.jug.dir) || 1 });
      else emitir("carril", { de: d.de, a: d.a });
    });
    on("sube", () => emitir("sube"));
    on("cae", () => emitir("soltar"));
    on("toque", (d) => { const m = masaDe(J, d.i); emitir("chispa", { col: m ? m.col : 1, lado: !!d.lado }); });
    on("roce", (d) => { const m = masaDe(J, d.i); emitir("roce", { col: m ? m.col : 1 }); });
    on("suelda", (d) => { const m = masaDe(J, d.i); emitir("suelda", { col: m ? m.col : 1 }); });
    on("union", (d) => alUnion(J, d.i, d.tipo, d.celda));
    on("ganado", () => finPartida("ganado"));
    on("perdido", (d) => finPartida("perdido", d.motivo === "plazo" ? "plazo" : "forma"));
    on("pausa", (d) => { emitir("pausa", { on: !!d.on }); if (d.on) callarContinuos(); });
    on("mirar", (d) => { if (!limitado("j:mirar")) emitir("mirar", { dy: d.dy || 0 }); });
    on("pista", (d) => ui(d.todo ? "solucion" : "pista"));
    on("hover", (d) => {
      if (!d.tipo || limitado("j:hover")) return;
      const m = d.tipo === "masa" ? masaDe(J, d.i) : null;
      emitir("hover", { tipo: d.tipo, col: m ? m.col : d.tipo === "carga" || d.tipo === "gancho" ? (J.jug && J.jug.carril) : 1 });
    });
  }

  // ---------- observador: un cuadro ----------
  const formaDe = (cs) => cs.map((c) => `${c.col}:${c.dy}:${c.h}:${c.tipo || "caja"}`).sort().join(" ");
  function casa(J) { // la carga tiene la figura completa y está sobre su hueco: si cayera ahora, encajaría
    try {
      if (J.partida.estado !== "juego" || !J.pieza || typeof J.figura !== "function") return false;
      const pieza = J.pieza, fig = J.figura();
      if (!fig || pieza.length !== fig.length) return false;
      const minDy = Math.min(...pieza.map((b) => b.dy));
      return formaDe(pieza.map((b) => ({ col: J.jug.carril + b.dc, dy: b.dy - minDy, h: b.h, tipo: b.tipo }))) === formaDe(fig);
    } catch (e) { return false; }
  }
  function foto(J) {
    const masas = J.masas || [];
    let hover = "";
    if (!S.eventos && typeof J.bajoPuntero === "function") { try { const h = J.bajoPuntero(); hover = h ? h.tipo + ":" + (h.i ?? "") : ""; } catch (e) { /* sin puntero */ } }
    return {
      estado: J.partida.estado, motivo: J.partida.motivo || "", nivel: J.nivel,
      carril: J.jug.carril, golpe: J.jug.golpe || 0, abajo: !!J.boton.abajo,
      avanzando: !!J.mundo.avanzando, vel: J.mundo.vel || 0, avance: J.mundo.avance || 0,
      ref: masas, masas: masas.map((m) => ({ vista: !!m.vista, fusionada: !!m.fusionada, reloj: m.reloj, toca: !!m.toca, contacto: m.contacto || 0 })),
      peso: typeof J.peso === "function" ? J.peso() : 1,
      casa: casa(J),
      pausado: !!(J.pausado ?? (J.menu && J.menu.abierto)),
      dyVista: (J.vista && J.vista.dy) || 0, hover,
      bono: J.partida.bono,
    };
  }
  function paso(dtSim) {
    const J = window.JUEGO;
    if (!J || !J.partida || !J.jug || !J.mundo || !J.boton) return;
    suscribir();
    const ahora = performance.now();
    const dt = dtSim ?? lim((ahora - S.ultimoAhora) / 1000, 0, 0.05);
    S.ultimoAhora = S.ultimoPaso = ahora;
    if (grab) grab.tiempo += dtSim ?? 1 / 60;
    const a = foto(J), p = S.prev, EV = S.eventos;
    S.prev = a;
    if (!p) { S.bono = a.bono; return continuos(J, a, null, dt, true); }
    a.moviendo = Math.abs(a.avance - p.avance) > 1e-3;
    if (a.estado === "juego") S.vel = a.vel; // la última velocidad en juego: la del aterrizaje (ganar y perder la ponen a 0)
    // reiniciar(): masas nuevas (o se volvió a la espera). Nivel nuevo, o el mismo otra vez.
    if (a.ref !== p.ref || (a.estado === "espera" && p.estado !== "espera")) {
      if (!EV) emitir(a.nivel !== (S.ultNivel ?? p.nivel) ? "nivel" : "reinicio", { nivel: a.nivel });
      S.ultNivel = a.nivel; S.fufListo = true; S.bono = a.bono;
      return continuos(J, a, p, dt, true);
    }
    // pausa: sin eventos, por el estado
    if (!EV && a.pausado !== p.pausado) emitir("pausa", { on: a.pausado });
    if (a.pausado) { S.prev = a; return continuos(J, a, p, dt, true); }
    // fin de partida (va antes que el botón: perder y ganar sueltan el botón solos)
    const fin = p.estado === "juego" && a.estado !== "juego";
    if (fin && !EV && (a.estado === "ganado" || a.estado === "perdido")) {
      const porTiempo = a.ref.some((m) => m.vista && !m.fusionada && m.reloj <= 0) || /tiempo|plazo/i.test(a.motivo);
      finPartida(a.estado, porTiempo ? "plazo" : "forma");
    }
    // botón. Un toque puede pulsar y soltar dentro del mismo cuadro: se reconoce por el cambio de carril o por el golpe.
    if (p.estado === "espera" && a.estado === "juego") { if (!EV) emitir("arranque"); }
    else if (a.abajo && !p.abajo) emitir("pulsar");
    if (!EV) {
      const cambio = a.carril !== p.carril, golpe = Math.abs(a.golpe) > Math.abs(p.golpe) + 0.05;
      if (cambio) emitir("carril", { de: p.carril, a: a.carril });
      if (golpe) emitir("golpe", { d: Math.sign(a.golpe) });
      if (p.abajo && !a.abajo && !cambio && !golpe && !fin) emitir("soltar");
      if (a.dyVista !== p.dyVista && !limitado("j:mirar")) emitir("mirar", { dy: a.dyVista });
      if (a.hover && a.hover !== p.hover && !limitado("j:hover")) {
        const [tipo, i] = a.hover.split(":"), m = tipo === "masa" ? a.ref[+i] : null;
        emitir("hover", { tipo, col: m ? m.col : a.carril });
      }
    }
    // masas: asomar, y sin eventos también tocar, rozar, soldar y unirse
    if (a.estado === "juego" || fin) {
      a.ref.forEach((m, i) => {
        const q = p.masas[i], n = a.masas[i];
        if (!q) return;
        if (n.vista && !q.vista) emitir("asoma", { col: m.col });
        if (EV) return;
        if (n.fusionada && !q.fusionada) alUnion(J, i, m.tipo, null);
        else if (n.toca && !q.toca) emitir("chispa", { col: m.col, lado: !!m.lado });
        else if (!n.toca && q.toca && !n.fusionada) emitir("roce", { col: m.col });
        if (n.contacto > 0 && !(q.contacto > 0) && !n.fusionada) emitir("suelda", { col: m.col });
      });
    }
    if (a.estado === "juego") {
      // bono de tiempo: el motor marca partida.bono al enganchar; solo suena si quedan bloques por enganchar
      if (a.bono !== S.bono && a.bono !== undefined && a.masas.some((m) => !m.fusionada)) emitir("bono", {}, 0.22);
      // se prende el halo: si llega con la última unión, suena justo después de ella
      if (a.casa && !p.casa) emitir("halo", {}, 0.16);
      let u = -1; // plazo de la masa más urgente
      a.masas.forEach((m, i) => { if (m.vista && !m.fusionada && (u < 0 || m.reloj < a.masas[u].reloj)) u = i; });
      if (u >= 0 && p.masas[u]) {
        const r0 = p.masas[u].reloj, r1 = a.masas[u].reloj, k = UMBRALES.findIndex((x) => r0 > x && r1 <= x);
        if (k >= 0) emitir("reloj", { queda: UMBRALES[k], paso: k });
      }
      // el mundo se movía y se detuvo con velocidad: una masa te frenó (de frente al subir, o cayendo encima)
      if (p.moviendo && !a.moviendo && Math.abs(p.vel) > TOPE_V) emitir("tope", { v: Math.round(p.vel) });
      if (S.fufListo && -a.vel >= FUF && -p.vel < FUF) { emitir("fuf", { v: Math.round(a.vel) }); S.fufListo = false; }
      // los otros dos niveles de la caída (J.CAIDA_NIVELES): cada uno, su golpe de aire al pasarlo
      const VN = (J && J.CAIDA_NIVELES) || [1100, 2000];
      if (-a.vel >= VN[0] && -p.vel < VN[0]) emitir("fuf2");
      if (-a.vel >= VN[1] && -p.vel < VN[1]) emitir("fuf3");
      S.pico = Math.max(S.pico || 0, -a.vel);
      // cayó sobre un bloque en plena partida: el golpe de su nivel
      if (p.moviendo && !a.moviendo && -p.vel > 200) { const n = S.pico >= VN[1] ? 3 : S.pico >= VN[0] ? 2 : 1; if (n > 1) emitir("impacto" + n); S.pico = 0; }
      if (-a.vel < 60 && -p.vel < 60) S.pico = 0;
    }
    S.bono = a.bono;
    if (-a.vel < 250) S.fufListo = true;
    continuos(J, a, p, dt, false);
  }
  function continuos(J, a, p, dt, cortar) {
    const juego = a.estado === "juego" && !cortar && !a.pausado;
    const subiendo = juego && a.avanzando && a.vel > 0, inicio = subiendo && !S.subiendo;
    S.subiendo = subiendo;
    S.tSubir = subiendo ? S.tSubir + dt : 0;
    S.altura = subiendo ? S.altura + (p ? Math.max(0, a.avance - p.avance) : 0) : 0;
    if (inicio) { emitir("subir"); if (!S.eventos) emitir("sube"); } // con eventos, «sube» lo dispara el motor
    const s = juego ? Math.max(0, -a.vel) : 0, cae = s > 20, inicioCae = cae && !S.cayendo;
    if (inicioCae) emitir("caer");
    S.cayendo = cae;
    let k = 0, lado = false, col = 1;
    // #68: el zumbido arranca al primer toque (no al empezar el fundido) y sube durante la espera y el fundido, hasta la unión
    const ESP = J.ESPERA || 1.5;
    if (juego) for (const m of a.ref) {
      const e = m.toca ? (m.espera || 0) : 0, c = m.contacto || 0;
      if (m.fusionada || (!(e > 0) && !(c > 0))) continue;
      const kk = Math.min(1, (Math.max(e, c > 0 ? ESP : 0) + c) / (ESP + (m.necesita || 0.8)));
      if (kk > k) { k = kk; lado = m.lado ?? (m.necesita || 0.8) < 0.5; col = m.col; }
    }
    if (k > 0 && !S.pegado) emitir("contacto", { lado, col });
    S.pegado = k > 0;
    const d = grab || vivo;
    if (!d) return;
    const t = d.t(), notas = !!salidaDisparo();
    d.voces.subir.actualizar(t, { nivel: subiendo ? lim(a.vel / 260, 0, 1) : 0, inicio, peso: a.peso, tiempo: S.tSubir, altura: S.altura, carril: a.carril, notas });
    d.voces.caer.actualizar(t, { s, peso: a.peso, inicio: inicioCae });
    d.voces.contacto.actualizar(t, { k, lado, col });
  }
  function callarContinuos() {
    if (!vivo) return;
    const t = vivo.ac.currentTime;
    vivo.voces.subir.actualizar(t, {}); vivo.voces.caer.actualizar(t, {}); vivo.voces.contacto.actualizar(t, {});
    S.subiendo = S.cayendo = S.pegado = false;
  }
  function bucle() {
    if (!grab) { try { paso(); } catch (e) { if (!bucle.error) { bucle.error = true; console.error("sonido.js", e); } } }
    requestAnimationFrame(bucle);
  }
  suscribir();
  requestAnimationFrame(bucle);
  // pestaña oculta: callar lo continuo y suspender el contexto (también pausa la música, que va por él); al volver, seguir
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      callarContinuos();
      if (vivo && vivo.ac.state === "running") { pausadoPorOculta = true; try { vivo.ac.suspend(); } catch (e) { /* nada */ } }
    } else if (pausadoPorOculta && vivo) {
      pausadoPorOculta = false;
      try { vivo.ac.resume(); } catch (e) { /* lo reanudará el próximo gesto */ }
    }
  });
  setInterval(() => { if (!grab && performance.now() - S.ultimoPaso > 400) callarContinuos(); }, 300);

  // ---------- pruebas: renderizar un sonido, o grabar una partida simulada, con OfflineAudioContext ----------
  function hp300(sr) { // paso alto de 2.º orden a 300 Hz: lo que un parlante de celular sí reproduce
    const w = (2 * Math.PI * 300) / sr, al = Math.sin(w) / Math.SQRT2, c = Math.cos(w), a0 = 1 + al;
    const b0 = (1 + c) / 2 / a0, b1 = -(1 + c) / a0, a1 = (-2 * c) / a0, a2 = (1 - al) / a0;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    return (x) => { const y = b0 * x + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; };
  }
  function medir(buf) {
    const sr = buf.sampleRate;
    let pico = 0, e = 0, eA = 0, ultimo = 0;
    for (let c = 0; c < buf.numberOfChannels; c++) {
      const d = buf.getChannelData(c), f1 = hp300(sr), f2 = hp300(sr);
      for (let i = 0; i < d.length; i++) {
        const x = d[i], ax = Math.abs(x), y = f2(f1(x));
        if (ax > pico) pico = ax;
        if (ax > 0.003 && i > ultimo) ultimo = i;
        e += x * x; eA += y * y;
      }
    }
    const n = buf.length * buf.numberOfChannels;
    return { pico: +pico.toFixed(3), rms: +Math.sqrt(e / n).toFixed(4), agudos: +(eA / (e || 1)).toFixed(2), duracion: +(ultimo / sr).toFixed(2) };
  }
  // un nombre, o una lista: todos a la vez (peor caso de mezcla). «ui:pulsar» renderiza un sonido de la interfaz.
  async function renderizar(nombre, opc = {}) {
    const lista = Array.isArray(nombre) ? nombre : [nombre];
    const fn = (n) => (n.startsWith("ui:") ? UI[n.slice(3)] : SONIDOS[n]);
    for (const n of lista) if (!fn(n) && !DEMOS[n]) throw new Error("sonido desconocido: " + n);
    const dur = Math.max(...lista.map((n) => DUR[n] || 1.2));
    const sr = 44100, oc = new OfflineAudioContext(2, Math.ceil(sr * (dur + 0.9)), sr);
    const b = cadena(oc);
    for (const n of lista) {
      if (DEMOS[n]) DEMOS[n](oc, b, 0.02);
      else if (n.startsWith("ui:")) fn(n)(oc, b, 0.02, opc.valor);
      else fn(n)(oc, b, 0.02, opc.datos || DEMO_DATOS[n] || {});
    }
    const buf = await oc.startRendering();
    return { nombre: lista.join("+"), ...medir(buf), ...(opc.buffer ? { buffer: buf } : {}) };
  }
  function grabar(segundos = 20) { // desde aquí, paso(dt) manda todo a un OfflineAudioContext con tiempo simulado
    callarContinuos();
    const sr = 44100, oc = new OfflineAudioContext(2, Math.ceil(sr * segundos), sr), bus = cadena(oc);
    grab = { ac: oc, bus, voces: crearVoces(oc, bus), tiempo: 0.02, t: () => grab.tiempo };
    return true;
  }
  async function detenerGrabacion(opc = {}) {
    const g = grab;
    grab = null;
    if (!g) return null;
    const buf = await g.ac.startRendering();
    return { ...medir(buf), simulado: +g.tiempo.toFixed(2), ...(opc.buffer ? { buffer: buf } : {}) };
  }
  // tocar un sonido suelto en vivo (la paleta y la consola); «ui:nombre» toca uno de la interfaz
  function disparar(nombre, datos) {
    const d = vivo && !silenciado ? vivo : null;
    if (!d) return false;
    const t = d.ac.currentTime + 0.02;
    if (nombre.startsWith("ui:") && UI[nombre.slice(3)]) UI[nombre.slice(3)](d.ac, d.bus, t, datos);
    else if (DEMOS[nombre]) DEMOS[nombre](d.ac, d.bus, t);
    else if (SONIDOS[nombre]) SONIDOS[nombre](d.ac, d.bus, t, datos || DEMO_DATOS[nombre] || {});
    else return false;
    return true;
  }
  if (typeof location !== "undefined" && /[?&]paleta\b/.test(location.search) && document.body) { // ?paleta: un botón por sonido
    const caja = document.createElement("div");
    Object.assign(caja.style, { position: "fixed", left: "8px", right: "8px", bottom: "8px", display: "flex", flexWrap: "wrap", gap: "6px",
      justifyContent: "center", zIndex: 20, maxHeight: "45vh", overflow: "auto" });
    const lista = [...Object.keys(SONIDOS), ...Object.keys(DEMOS), ...Object.keys(UI).map((n) => "ui:" + n)];
    for (const nombre of lista) {
      const bt = document.createElement("button");
      bt.textContent = nombre.replace("_", " "); bt.title = nombre.startsWith("ui:") ? EVENTOS_UI[nombre.slice(3)] || "" : EVENTOS[nombre] || "";
      Object.assign(bt.style, { font: "600 13px system-ui, sans-serif", padding: "8px 10px", border: "0", borderRadius: "8px",
        background: nombre.startsWith("ui:") ? "#3b4a5c" : "#1d1c22", color: "#fff" });
      bt.addEventListener("pointerdown", (e) => e.stopPropagation()); // que el juego no lo tome como su botón
      bt.addEventListener("click", (e) => { e.stopPropagation(); activar().then(() => disparar(nombre)); });
      caja.appendChild(bt);
    }
    document.body.appendChild(caja);
  }

  window.SONIDO = {
    ui, volumen, silenciar, activar,
    // para musica.js: el contexto vivo y su entrada de música (null hasta el primer gesto)
    audio: () => (vivo ? { ac: vivo.ac, musica: vivo.bus.musica } : null),
    paso, eventos: EVENTOS, eventosUi: EVENTOS_UI, nombresUi: Object.keys(UI),
    disparar, renderizar, grabar, detenerGrabacion, registro, cuentas, llamadas,
    sonidos: [...Object.keys(SONIDOS), ...Object.keys(DEMOS)],
    voces: () => { const d = grab || vivo; return d ? { subir: d.voces.subir.nivel, motivo: d.voces.subir.motivo, notas: d.voces.subir.notas, caer: d.voces.caer.nivel, contacto: d.voces.contacto.nivel } : null; },
    get silenciado() { return silenciado; },
    get estado() { return vivo ? vivo.ac.state : "sin crear"; },
  };
})();
