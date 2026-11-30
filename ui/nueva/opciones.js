// ui/nueva/opciones.js · Headache Ball · Opciones (reemplaza «ajustes» del kit). Es la mesa ui-nueva/opciones.html con sus capas
// aprobadas (2 y 4 a 8; sin la 1 ni la 3): opción A «Pila», Cielo y ciudad, Tarjetas claras, «Día del juego» con Hilo amarillo,
// Russo en frase, la atmósfera común con sombra de sol y el «Taller de grúa». Contrato: ui/nueva/CONTRATO.md.
// Abajo, la pila de grupos (Sonido, Idioma, Ayudas, Progreso); encima, solo los controles del grupo nítido. Los controles son
// los de siempre de ui/ui.js: deslizadores con data-volumen, interruptores con data-ajuste y botones con data-accion (lengua,
// plazo, velocidad, restablecer); aquí solo se dibujan. Lo único propio es girar la pila (acción nv-opciones-grupo).
(function () {
  "use strict";
  const N = window.UI_NUEVA;
  if (!N) return;

  // ---------- textos nuevos (las etiquetas cortas de la mesa) ----------
  N.textos({
    es: {
      "nv.opciones.ayudas": "Ayudas", "nv.opciones.progreso": "Progreso", "nv.opciones.general": "General",
      "nv.opciones.silencio": "Silencio", "nv.opciones.movimiento": "Sin movimiento", "nv.opciones.daltonismo": "Daltonismo",
      "nv.opciones.mas_tiempo": "Más tiempo", "nv.opciones.velocidad": "Velocidad",
      "nv.opciones.aviso": "con ayudas de tiempo o velocidad, la ronda no entra al ranking",
      "nv.opciones.borrar": "Borrar progreso", "nv.opciones.jugado": "Tiempo jugado", "nv.opciones.pendiente": "aún no se cuenta",
      "nv.opciones.estrellas": "★ {n} de {total}",
      "nv.opciones.abiertas": { one: "{n} sección abierta", other: "{n} secciones abiertas" },
    },
    en: {
      "nv.opciones.ayudas": "Assists", "nv.opciones.progreso": "Progress", "nv.opciones.general": "Master",
      "nv.opciones.silencio": "Mute", "nv.opciones.movimiento": "No motion", "nv.opciones.daltonismo": "Colorblind",
      "nv.opciones.mas_tiempo": "More time", "nv.opciones.velocidad": "Speed",
      "nv.opciones.aviso": "with time or speed assists, the run doesn't enter the leaderboard",
      "nv.opciones.borrar": "Erase progress", "nv.opciones.jugado": "Time played", "nv.opciones.pendiente": "not tracked yet",
      "nv.opciones.estrellas": "★ {n} of {total}",
      "nv.opciones.abiertas": { one: "{n} section open", other: "{n} sections open" },
    },
    pt: {
      "nv.opciones.ayudas": "Ajudas", "nv.opciones.progreso": "Progresso", "nv.opciones.general": "Geral",
      "nv.opciones.silencio": "Mudo", "nv.opciones.movimiento": "Sem movimento", "nv.opciones.daltonismo": "Daltonismo",
      "nv.opciones.mas_tiempo": "Mais tempo", "nv.opciones.velocidad": "Velocidade",
      "nv.opciones.aviso": "com ajudas de tempo ou velocidade, a partida não entra no ranking",
      "nv.opciones.borrar": "Apagar progresso", "nv.opciones.jugado": "Tempo jogado", "nv.opciones.pendiente": "ainda não é contado",
      "nv.opciones.estrellas": "★ {n} de {total}",
      "nv.opciones.abiertas": { one: "{n} obra aberta", other: "{n} obras abertas" },
    },
    zh: {
      "nv.opciones.ayudas": "辅助", "nv.opciones.progreso": "进度", "nv.opciones.general": "总音量",
      "nv.opciones.silencio": "静音", "nv.opciones.movimiento": "无动态", "nv.opciones.daltonismo": "色盲",
      "nv.opciones.mas_tiempo": "延长时限", "nv.opciones.velocidad": "速度",
      "nv.opciones.aviso": "使用时间或速度辅助时，本轮不计入排行榜",
      "nv.opciones.borrar": "清除进度", "nv.opciones.jugado": "游戏时长", "nv.opciones.pendiente": "尚未统计",
      "nv.opciones.estrellas": "★ {n}/{total}",
      "nv.opciones.abiertas": "已开放 {n} 个工地",
    },
    ru: {
      "nv.opciones.ayudas": "Помощь", "nv.opciones.progreso": "Прогресс", "nv.opciones.general": "Общая",
      "nv.opciones.silencio": "Без звука", "nv.opciones.movimiento": "Без анимации", "nv.opciones.daltonismo": "Дальтонизм",
      "nv.opciones.mas_tiempo": "Больше времени", "nv.opciones.velocidad": "Скорость",
      "nv.opciones.aviso": "с помощью по времени или скорости забег не попадает в рейтинг",
      "nv.opciones.borrar": "Стереть прогресс", "nv.opciones.jugado": "Время в игре", "nv.opciones.pendiente": "пока не считается",
      "nv.opciones.estrellas": "★ {n} из {total}",
      "nv.opciones.abiertas": { one: "{n} стройка открыта", few: "{n} стройки открыты", many: "{n} строек открыто", other: "{n} стройки открыто" },
    },
    hi: {
      "nv.opciones.ayudas": "सहायता", "nv.opciones.progreso": "प्रगति", "nv.opciones.general": "मुख्य",
      "nv.opciones.silencio": "म्यूट", "nv.opciones.movimiento": "बिना एनिमेशन", "nv.opciones.daltonismo": "कलर-ब्लाइंड",
      "nv.opciones.mas_tiempo": "ज़्यादा समय", "nv.opciones.velocidad": "गति",
      "nv.opciones.aviso": "समय या गति की सहायता से राउंड लीडरबोर्ड में नहीं जाता",
      "nv.opciones.borrar": "प्रगति मिटाएँ", "nv.opciones.jugado": "खेला गया समय", "nv.opciones.pendiente": "अभी गिना नहीं जाता",
      "nv.opciones.estrellas": "★ {total} में से {n}",
      "nv.opciones.abiertas": { one: "{n} साइट खुली", other: "{n} साइटें खुलीं" },
    },
  });

  // ---------- la pila (capa 2): puesto 0 abajo y nítido; 1 y 2 difuminados; 3 espera oculto ----------
  const GRUPOS = ["sonido", "idioma", "ayudas", "progreso"];
  const NOMBRE = { sonido: "ajustes.sonido", idioma: "ajustes.idioma", ayudas: "nv.opciones.ayudas", progreso: "nv.opciones.progreso" };
  const PUESTOS = [
    { x: 40,  y: 1000, w: 640, h: 160, op: 1,   blur: 0, f: 52 },
    { x: 80,  y: 860,  w: 560, h: 120, op: .45, blur: 3, f: 36 },
    { x: 120, y: 740,  w: 480, h: 100, op: .25, blur: 6, f: 30 },
    { x: 160, y: 650,  w: 400, h: 80,  op: 0,   blur: 9, f: 26 },
  ];
  // lo que sobrevive a repintar (idioma, plazo, velocidad rehacen la pantalla): el grupo nítido y a qué entrada pertenece
  const S = { giro: 0, volver: undefined, el: null, reloj: 0, rueda: 0 };

  const puesto = (i, giro) => (i - giro + GRUPOS.length) % GRUPOS.length;
  function estiloPuesto(k) {
    const p = PUESTOS[k];
    return { left: p.x + "px", top: p.y + "px", width: p.w + "px", height: p.h + "px", opacity: String(p.op),
      filter: p.blur ? `blur(${p.blur}px)` : "none", fontSize: `calc(${p.f}px * var(--t-x))`, zIndex: String(10 - k),
      visibility: p.op ? "visible" : "hidden" };
  }
  const enLinea = (o) => Object.entries(o).map(([k, v]) => `${k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase())}:${v}`).join(";");
  const caja = (x, y, w, alto) => `left:${x}px;top:${y}px;width:${w}px;height:${alto}px`;

  // ---------- el fondo y la atmósfera (capas 4, 7 y 8), los mismos de la bienvenida y Aventura ----------
  const FONDO = `
    <div class="nv-op-fondo" aria-hidden="true">
      <div class="nv-op-mastil"></div>
      <img class="nv-op-nube" src="img/nube-4.webp" alt="" style="left:470px;top:40px;width:270px;height:140px">
      <img class="nv-op-nube" src="img/nube-2.webp" alt="" style="left:-60px;top:500px;width:380px;height:203px">
      <div class="nv-op-lejana"></div>
      <div class="nv-op-ciudad">
        <span style="left:0;width:120px;top:720px"></span><span style="left:120px;width:130px;top:690px"></span>
        <span style="left:250px;width:130px;top:735px"></span><span style="left:380px;width:120px;top:700px"></span>
        <span style="left:500px;width:120px;top:725px"></span><span style="left:620px;width:100px;top:695px"></span>
      </div>
    </div>
    <div class="nv-op-atm nv-op-bajo nv-op-sol" aria-hidden="true"></div>
    <div class="nv-op-atm nv-op-bajo nv-op-rayos" aria-hidden="true"></div>
    <div class="nv-op-atm nv-op-bajo nv-op-bruma" aria-hidden="true"></div>
    <div class="nv-op-atm nv-op-bajo nv-op-brillo" aria-hidden="true"></div>`;
  const SOBRE = `
    <div class="nv-op-atm nv-op-sobre nv-op-vineta" aria-hidden="true"></div>
    <div class="nv-op-atm nv-op-sobre nv-op-grano" aria-hidden="true"></div>`;

  // ---------- datos reales ----------
  function ajustesDe(h) {
    const p = h.P();
    return (p && p.ajustes) || { volumen: { maestro: 0.8, efectos: 1, musica: 0.6 }, silencio: false, vibracion: true,
      acc: { contraste: false, movimiento: false, textoGrande: false, daltonismo: false, plazo: 1, velocidad: 1 } };
  }
  // el resumen del progreso: estrellas por nivel (0–3 cada uno), niveles superados y secciones abiertas
  function progresoDe(h) {
    const p = h.P();
    let estrellas = 0, niveles = 0, hechos = 0, abiertas = 0;
    for (const id of h.ORDEN) {
      const n = h.infoSeccion(id).n;
      if (!(n > 0)) continue;
      niveles += n;
      hechos += h.nivelesHechos(id, n);
      const s = p && p.secciones && p.secciones[id];
      if (s && s.desbloqueada) abiertas++;
      if (p && typeof p.estrellasNivel === "function") for (let k = 0; k < n; k++) { try { estrellas += p.estrellasNivel(id, k) || 0; } catch (e) { /* nada */ } }
    }
    // el tiempo total jugado: PROGRESO.jugado (ms, rondas y práctica; se cuenta desde el 29 nov 2026)
    const jugado = p && typeof p.jugado === "number" && isFinite(p.jugado) ? p.jugado : null;
    return { estrellas, max: niveles * 3, niveles, hechos, abiertas, jugado };
  }
  function hms(ms) {
    const s = Math.max(0, Math.floor(ms / 1000)), dos = (x) => String(x).padStart(2, "0");
    return `${Math.floor(s / 3600)}:${dos(Math.floor(s / 60) % 60)}:${dos(s % 60)}`;
  }

  // ---------- los controles de cada grupo (en la zona de arriba, de y 120 a 680, como la rejilla de Aventura) ----------
  function htmlControles(h, grupo, { focoIdioma = false } = {}) {
    const { t, esc } = h, a = ajustesDe(h);
    const deslizador = (y, clave, texto) => {
      const v = Math.round(100 * (a.volumen[clave] ?? 1));
      return `<div class="nv-op-tarjeta nv-op-deslizador" style="${caja(40, y, 640, 120)}">
        <span class="nv-op-etq" aria-hidden="true">${esc(texto)}</span>
        <span class="nv-op-riel"><span class="nv-op-lleno" style="width:${v}%"></span><span class="nv-op-perilla" style="left:${v}%"></span>
          <input type="range" min="0" max="100" step="5" value="${v}" data-volumen="${clave}" aria-label="${esc(texto)}" aria-valuetext="${esc(t("ajustes.porcentaje", { n: v }))}"></span>
      </div>`;
    };
    // interruptor: una tarjeta que es su propia etiqueta; ui.js guarda el cambio por data-ajuste
    const interruptor = (x, y, dato, on, texto) => `<label class="nv-op-tarjeta nv-op-interruptor" style="${caja(x, y, 300, 100)}">
        <input type="checkbox" role="switch" data-ajuste="${dato}"${on ? " checked" : ""}><span class="nv-op-etq">${esc(texto)}</span><i aria-hidden="true"></i></label>`;
    const segmentos = (y, id, texto, accion, lista) => `<div class="nv-op-tarjeta nv-op-segmentos" style="${caja(40, y, 640, 120)}">
        <span class="nv-op-etq" id="nv-op-${id}">${esc(texto)}</span>
        <span class="nv-op-fila" role="radiogroup" aria-labelledby="nv-op-${id}">${lista.map(({ v, txt, on, aria }) =>
          `<button type="button" role="radio" class="nv-op-seg${on ? " is-on" : ""}" aria-checked="${on}" tabindex="${on ? 0 : -1}" data-accion="${accion}" data-valor="${v}" data-sonido="pestana"${aria ? ` aria-label="${esc(aria)}"` : ""}>${esc(txt)}</button>`).join("")}</span>
      </div>`;

    if (grupo === "sonido") {
      return deslizador(140, "maestro", t("nv.opciones.general")) + deslizador(280, "musica", t("ajustes.musica"))
        + deslizador(420, "efectos", t("ajustes.efectos"))
        + interruptor(40, 580, "vibracion", a.vibracion, t("ajustes.vibracion")) + interruptor(380, 580, "silencio", a.silencio, t("nv.opciones.silencio"));
    }
    if (grupo === "idioma") {
      const I = h.I(), actual = I ? I.idioma : "es";
      const lista = (I && I.IDIOMAS) || [{ id: "es", nombre: "Español" }];
      return lista.map(({ id, nombre }, k) => {
        const on = id === actual, lang = (I && I.LOCALE && I.LOCALE[id]) || id;
        return `<button type="button" class="nv-op-tarjeta nv-op-idioma${on ? " is-on" : ""}" lang="${esc(lang)}" data-escritura="${id === "zh" ? "han" : id === "hi" ? "devanagari" : "latin"}" style="${caja(40 + (k % 2) * 340, 140 + Math.floor(k / 2) * 190, 300, 160)}" data-accion="lengua" data-valor="${esc(id)}" data-sonido="pestana" aria-pressed="${on}"${on && focoIdioma ? " data-foco" : ""}><span>${esc(nombre)}${on ? '<span aria-hidden="true">&nbsp;✓</span>' : ""}</span></button>`;
      }).join("");
    }
    if (grupo === "ayudas") {
      const acc = a.acc || {}, p = h.P();
      const plazo = acc.plazo ?? 1, velocidad = acc.velocidad || 1;
      const plazos = [{ v: 1, txt: t("acc.plazo_1") }, { v: 1.5, txt: t("acc.plazo_15") }, { v: 2, txt: t("acc.plazo_2") }, { v: "inf", txt: "∞", aria: t("acc.plazo_inf") }]
        .map((x) => ({ ...x, on: x.v === "inf" ? plazo === Infinity : plazo === x.v }));
      const velocidades = ((p && p.VELOCIDADES) || [1, 0.75, 0.5]).map((v) => ({ v, txt: t("ajustes.porcentaje", { n: Math.round(v * 100) }), on: velocidad === v }));
      return interruptor(40, 120, "acc-contraste", !!acc.contraste, t("acc.contraste")) + interruptor(380, 120, "acc-movimiento", !!acc.movimiento, t("nv.opciones.movimiento"))
        + interruptor(40, 240, "acc-textoGrande", !!acc.textoGrande, t("acc.texto")) + interruptor(380, 240, "acc-daltonismo", !!acc.daltonismo, t("nv.opciones.daltonismo"))
        + segmentos(370, "plazo", t("nv.opciones.mas_tiempo"), "plazo", plazos) + segmentos(510, "velocidad", t("nv.opciones.velocidad"), "velocidad", velocidades)
        // las ayudas de tiempo y velocidad sacan la ronda del ranking: el aviso sale mientras estén puestas
        + (plazo !== 1 || velocidad !== 1 ? `<div class="nv-op-nota" role="note">${esc(t("nv.opciones.aviso"))}</div>` : "");
    }
    // progreso: «Borrar» arriba, lejos del pulgar (y nunca desde la pausa: borraría la ronda en juego)
    const d = progresoDe(h), desdePartida = !!(h.E.volver && h.E.volver.pantalla === "juego");
    const tiempo = d.jugado == null
      ? `<span class="nv-op-cifra is-pendiente" role="img" aria-label="${esc(t("nv.opciones.pendiente"))}">--:--:--</span>`
      : `<span class="nv-op-cifra">${esc(hms(d.jugado))}</span>`;
    return (desdePartida ? "" : `<button type="button" class="nv-op-tarjeta nv-op-peligro" style="${caja(40, 140, 640, 120)}" data-accion="restablecer">${esc(t("nv.opciones.borrar"))}</button>`)
      + `<div class="nv-op-tarjeta nv-op-resumen nv-op-tiempo" style="${caja(40, 296, 640, 104)}"><span class="nv-op-sub"><span aria-hidden="true">⏱ </span>${esc(t("nv.opciones.jugado"))}</span>${tiempo}</div>`
      + `<div class="nv-op-tarjeta nv-op-resumen" style="${caja(40, 424, 640, 256)}"><span class="nv-op-cifra">${esc(t("nv.opciones.estrellas", { n: d.estrellas, total: d.max }))}</span>`
      + `<span class="nv-op-sub">${esc(t("seccion.progreso", { n: d.hechos, total: d.niveles }))} · ${esc(t("nv.opciones.abiertas", { n: d.abiertas }))}</span></div>`;
  }

  // los interruptores van en una línea, como en la mesa; si un idioma no cabe ni comiéndose el margen, la letra baja un poco
  function ajustarEtiquetas(zona) {
    for (const tarjeta of zona.querySelectorAll(".nv-op-interruptor")) {
      const etq = tarjeta.querySelector(".nv-op-etq");
      if (!etq) continue;
      etq.style.fontSize = "";
      const cabe = tarjeta.clientWidth - 72 - 8 - 16; // la pastilla, el hueco y un margen mínimo de 8 por lado
      let tam = parseFloat(getComputedStyle(etq).fontSize) || 22;
      const min = tam * 0.62;
      while (etq.scrollWidth > cabe && tam > min) { tam -= 1; etq.style.fontSize = tam + "px"; }
    }
  }

  // ---------- girar la pila ----------
  function colocar(el, giro, saltan = []) {
    for (const b of el.querySelectorAll(".nv-op-grupo")) {
      const i = Number(b.dataset.valor), k = puesto(i, giro), activa = k === 0;
      b.classList.toggle("salta", saltan.includes(i));
      b.classList.toggle("is-activa", activa);
      b.setAttribute("aria-selected", String(activa));
      b.tabIndex = activa ? 0 : -1;
      Object.assign(b.style, estiloPuesto(k));
    }
  }
  function pintarZona(el, h) {
    const zona = el.querySelector(".nv-op-controles");
    if (!zona) return;
    zona.innerHTML = htmlControles(h, GRUPOS[S.giro]);
    zona.setAttribute("aria-labelledby", "nv-op-tab-" + GRUPOS[S.giro]);
    ajustarEtiquetas(zona);
  }
  // paso > 0 sube la pila (el de arriba baja a nítido); paso < 0 la baja
  function girar(el, h, paso, { enfocar = false } = {}) {
    const n = GRUPOS.length, viejo = S.giro;
    paso = ((paso % n) + n) % n;
    if (!paso) return;
    if (paso > n / 2) paso -= n; // el camino más corto: hacia abajo si el grupo está escondido detrás
    S.giro = (viejo + paso + n) % n;
    // los que dan la vuelta a la pila saltan sin transición, como en la mesa
    const saltan = GRUPOS.map((_, i) => i).filter((i) => (paso > 0 ? puesto(i, S.giro) > puesto(i, viejo) : puesto(i, S.giro) < puesto(i, viejo)));
    colocar(el, S.giro, saltan);
    if (enfocar) { const b = el.querySelector(`.nv-op-grupo[data-valor="${S.giro}"]`); if (b) b.focus({ preventScroll: true }); }
    const zona = el.querySelector(".nv-op-controles");
    clearTimeout(S.reloj);
    if (h.sinMovimiento() || !zona) { pintarZona(el, h); return; }
    zona.classList.add("cambia");
    S.reloj = setTimeout(() => { pintarZona(el, h); zona.classList.remove("cambia"); }, 180);
  }
  N.acciones["nv-opciones-grupo"] = (valor, boton, h) => {
    const el = h.pantallaEl;
    if (!el || !el.classList.contains("nv-opciones")) return;
    const i = Number(valor);
    if (!(i >= 0 && i < GRUPOS.length) || i === S.giro) return;
    girar(el, h, i - S.giro, { enfocar: !!boton });
  };

  N.pantallas.opciones = {
    html(h) {
      const { esc, t } = h;
      // entrada nueva (abrirAjustes crea E.volver) → empieza en Sonido, o en Idioma si se llegó desde el botón de idioma;
      // repintar (idioma, plazo, velocidad, restablecer) conserva el grupo nítido
      const nueva = h.E.volver !== S.volver;
      let focoIdioma = false;
      if (nueva) {
        S.volver = h.E.volver;
        focoIdioma = /data-accion="idioma"/.test(String((h.E.volver && h.E.volver.foco) || ""));
        S.giro = focoIdioma ? GRUPOS.indexOf("idioma") : 0;
      }
      // la pila, en el DOM de arriba abajo (las flechas ↑ ↓ del tablist de ui.js suben y bajan como en la mesa)
      const pila = GRUPOS.map((id, i) => {
        const k = puesto(i, S.giro), activa = k === 0;
        return `<button type="button" role="tab" id="nv-op-tab-${id}" class="nv-op-grupo${activa ? " is-activa" : ""}" aria-selected="${activa}" aria-controls="nv-op-panel" tabindex="${activa ? 0 : -1}" data-accion="nv-opciones-grupo" data-valor="${i}" data-sonido="pestana" style="${enLinea(estiloPuesto(k))}"${activa && !focoIdioma ? " data-foco" : ""}>${esc(t(NOMBRE[id]))}</button>`;
      }).reverse().join("");
      return `<div class="nv-pantalla nv-opciones" data-ui>
        ${FONDO}
        ${N.botonVolver(h)}
        <div class="nv-op-masas">
          <div class="nv-op-pila" role="tablist" aria-label="${esc(t("ajustes.titulo"))}">${pila}</div>
          <div class="nv-op-controles" role="tabpanel" id="nv-op-panel" aria-labelledby="nv-op-tab-${GRUPOS[S.giro]}">${htmlControles(h, GRUPOS[S.giro], { focoIdioma })}</div>
        </div>
        ${SOBRE}
      </div>`;
    },
    montar(el, h) {
      S.el = el;
      ajustarEtiquetas(el.querySelector(".nv-op-controles"));
      // el deslizador: ui.js guarda el volumen (data-volumen); aquí se mueven el cable lleno y el motón
      const alMover = (e) => {
        const i = e.target.closest && e.target.closest("[data-volumen]");
        if (!i) return;
        const riel = i.parentElement, v = Number(i.value);
        riel.querySelector(".nv-op-lleno").style.width = v + "%";
        riel.querySelector(".nv-op-perilla").style.left = v + "%";
      };
      el.addEventListener("input", alMover);
      // la rueda gira la pila, como en la mesa (un giro por gesto: el panel táctil manda muchos eventos)
      const alRodar = (e) => {
        if (h.E.capa || h.ocupado()) return;
        e.preventDefault();
        if (Math.abs(e.deltaY) <= 8 || performance.now() - S.rueda < 380) return;
        S.rueda = performance.now();
        h.sonar("pestana");
        girar(el, h, e.deltaY < 0 ? 1 : -1);
      };
      el.addEventListener("wheel", alRodar, { passive: false });
      // ↑ ↓ fuera de los controles también giran la pila (en el tablist y en los segmentos ya los mueve ui.js)
      const alTecla = (e) => {
        if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
        if (e.metaKey || e.ctrlKey || e.altKey || h.E.capa || h.ocupado() || h.E.pantalla !== "ajustes") return;
        const x = e.target;
        if (x && x.closest && x.closest('input, textarea, select, [role="tab"], [role="radio"]')) return;
        e.preventDefault();
        girar(el, h, e.key === "ArrowUp" ? 1 : -1);
      };
      addEventListener("keydown", alTecla);
      return () => {
        clearTimeout(S.reloj);
        removeEventListener("keydown", alTecla);
        el.removeEventListener("input", alMover);
        el.removeEventListener("wheel", alRodar);
        if (S.el === el) S.el = null;
      };
    },
  };
})();
