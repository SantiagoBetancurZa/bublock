// ui/nueva/ranking.js · Headache Ball · Ranking (reemplaza el ranking del kit). Es la mesa ui-nueva/ranking.html con sus capas
// aprobadas (2 y 4 a 8; sin la 1 ni la 3): opción A «Lista», Cielo y ciudad, Podio medio, Hilo amarillo con el podio en metales,
// nombres en frase, la atmósfera común con sombra de sol (el 1 resplandece) y el detalle sobrio con bisel suave.
// Abajo, la pila de pestañas (General y las 5 secciones, acción «pestana» de ui.js); encima, la tabla de la nítida: seis filas
// a la vista (la lista se desplaza, hasta 50 marcas) con medalla del 1 al 3 y tu fila fija junto a la pila, o en su sitio si
// vas entre los seis. Sin chips. Sin marcas, un aviso que invita a jugar. Los datos son los de RANKING (h.tablaRanking());
// cuando llegan datos nuevos ui.js llama a repintar(el, h, tabla). Contrato: ui/nueva/CONTRATO.md.
(function () {
  "use strict";
  const N = window.UI_NUEVA;
  if (!N) return;

  N.textos({
    es: { "nv.ranking.vacio": "Aún no hay marcas", "nv.ranking.invita": "juega {seccion} y sé el primero", "nv.ranking.invita_general": "juega una ronda y sé el primero" },
    en: { "nv.ranking.vacio": "No scores yet", "nv.ranking.invita": "play {seccion} and be the first", "nv.ranking.invita_general": "play a run and be the first" },
    pt: { "nv.ranking.vacio": "Nenhum recorde ainda", "nv.ranking.invita": "jogue {seccion} e seja o primeiro", "nv.ranking.invita_general": "jogue uma partida e seja o primeiro" },
    zh: { "nv.ranking.vacio": "还没有成绩", "nv.ranking.invita": "来玩{seccion}，拿下第一", "nv.ranking.invita_general": "玩一局，拿下第一" },
    ru: { "nv.ranking.vacio": "Рекордов пока нет", "nv.ranking.invita": "сыграйте «{seccion}» и станьте первым", "nv.ranking.invita_general": "сыграйте забег и станьте первым" },
    hi: { "nv.ranking.vacio": "अभी कोई स्कोर नहीं", "nv.ranking.invita": "{seccion} खेलें और पहले बनें", "nv.ranking.invita_general": "एक राउंड खेलें और पहले बनें" },
  });

  // ---------- la pila de pestañas (capa 2): puesto 0 abajo y nítido; 1 y 2 difuminados; las demás esperan ocultas ----------
  const OCULTO = { x: 160, y: 650, w: 400, h: 80, op: 0, blur: 9, f: 26 };
  const PUESTOS = [
    { x: 40,  y: 1000, w: 640, h: 160, op: 1,   blur: 0, f: 52 },
    { x: 80,  y: 860,  w: 560, h: 120, op: .45, blur: 3, f: 36 },
    { x: 120, y: 740,  w: 480, h: 100, op: .25, blur: 6, f: 30 },
  ];
  const VISIBLES = 6; // filas a la vista; tu fila fija sale si vas más abajo
  // lo que sobrevive al rehacer la pantalla (cambiar de pestaña la rehace): desde qué pestaña se giró, para animar la pila
  const S = { giro: null, volver: undefined, animar: null, reloj: 0, rueda: 0, sigue: null, autoDe: null };
  const AUTO_S = 7; // segundos antes de entrar sola a la sección siguiente (como en el fin de ronda)

  const puesto = (i, giro, n) => (i - giro + n) % n;
  function estiloPuesto(k) {
    const p = PUESTOS[k] || OCULTO;
    return { left: p.x + "px", top: p.y + "px", width: p.w + "px", height: p.h + "px", opacity: String(p.op),
      filter: p.blur ? `blur(${p.blur}px)` : "none", fontSize: `calc(${p.f}px * var(--t-x))`, zIndex: String(10 - k),
      visibility: p.op ? "visible" : "hidden" };
  }
  const enLinea = (o) => Object.entries(o).map(([k, v]) => `${k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase())}:${v}`).join(";");
  const nombrePestana = (h, id) => (id === "general" ? h.t("ranking.titulo") : h.t("seccion." + id)); // el único ranking (#86)

  // ---------- el fondo y la atmósfera (capas 4, 7 y 8), los mismos de la bienvenida, Aventura y Opciones ----------
  const FONDO = `
    <div class="nv-rk-fondo" aria-hidden="true">
      <div class="nv-rk-mastil"></div>
      <img class="nv-rk-nube" src="img/nube-4.webp" alt="" style="left:470px;top:40px;width:270px;height:140px">
      <img class="nv-rk-nube" src="img/nube-2.webp" alt="" style="left:-60px;top:500px;width:380px;height:203px">
      <div class="nv-rk-lejana"></div>
      <div class="nv-rk-ciudad">
        <span style="left:0;width:120px;top:720px"></span><span style="left:120px;width:130px;top:690px"></span>
        <span style="left:250px;width:130px;top:735px"></span><span style="left:380px;width:120px;top:700px"></span>
        <span style="left:500px;width:120px;top:725px"></span><span style="left:620px;width:100px;top:695px"></span>
      </div>
    </div>
    <div class="nv-rk-atm nv-rk-bajo nv-rk-sol" aria-hidden="true"></div>
    <div class="nv-rk-atm nv-rk-bajo nv-rk-rayos" aria-hidden="true"></div>
    <div class="nv-rk-atm nv-rk-bajo nv-rk-bruma" aria-hidden="true"></div>
    <div class="nv-rk-atm nv-rk-bajo nv-rk-brillo" aria-hidden="true"></div>`;
  const SOBRE = `
    <div class="nv-rk-atm nv-rk-sobre nv-rk-vineta" aria-hidden="true"></div>
    <div class="nv-rk-atm nv-rk-sobre nv-rk-grano" aria-hidden="true"></div>`;

  // ---------- la tabla ----------
  // la escritura del nombre (cada jugador lo escribe en su idioma): chino y devanagari llevan su letra y un tamaño a la par
  function escritura(nombre) {
    try {
      if (/\p{Script=Han}/u.test(nombre)) return "han";
      if (/\p{Script=Devanagari}/u.test(nombre)) return "devanagari";
    } catch (e) { /* sin \p{}: queda la pila de fuentes */ }
    return "latin";
  }
  function htmlFila(h, e, yo, clase = "", etiqueta = "li") {
    const { t, esc, num, reloj } = h, p = e.puesto;
    const clases = `nv-rk-fila${yo ? " yo" : ""}${p <= 3 ? ` podio p${p}` : ""}${clase ? " " + clase : ""}`;
    return `<${etiqueta} class="${clases}"${yo ? ' aria-current="true"' : ""}>
        <span class="nv-rk-puesto${p <= 3 ? ` medalla m${p}` : ""}" role="img" aria-label="${esc(`${t("ranking.puesto")} ${num(p)}`)}">${esc(num(p))}</span>
        <span class="nv-rk-nombre" data-escritura="${escritura(String(e.nombre || ""))}"><span class="nv-rk-texto">${esc(e.nombre)}</span>${yo ? `<span class="nv-rk-tu">${esc(t("ranking.tu"))}</span>` : ""}</span>
        <span class="nv-rk-puntos" aria-label="${esc(t("hud.puntos", { n: e.puntos }))}">${esc(num(e.puntos))}</span>
        <span class="nv-rk-tiempo" aria-label="${esc(t("hud.tiempo", { t: reloj(e.ms) }))}">${esc(reloj(e.ms))}</span>
      </${etiqueta}>`;
  }
  function htmlTabla(h, tb) {
    const { t, esc } = h, id = h.E.pestana, lista = (tb && tb.entradas) || [];
    // el aviso «sin conexión» sale solo cuando hace falta
    const sinRed = tb && tb.sinConexion ? `<div class="nv-rk-nota nv-rk-sinred" role="status">${esc(t("ranking.sin_conexion"))}</div>` : "";
    if (!lista.length) {
      // sin marcas (o aún cargando la primera vez): el aviso ocupa el lugar de la tabla
      const cargando = !tb || tb.cargando;
      const invita = id === "general" ? t("nv.ranking.invita_general") : t("nv.ranking.invita", { seccion: id });
      return sinRed + `<div class="nv-rk-vacio" role="status"><span>${esc(cargando ? t("ranking.cargando") : t("nv.ranking.vacio"))}${cargando ? "" : `<small>${esc(invita)}</small>`}</span></div>`;
    }
    // tu marca: la primera tuya (con el ranking local, la última ronda con tu nombre)
    let yo = null;
    const filas = lista.map((e) => {
      const mia = !yo && h.esYo(e, tb);
      if (mia) yo = e;
      return htmlFila(h, e, mia);
    }).join("");
    const larga = lista.length > VISIBLES;
    let html = sinRed + `<ol class="nv-rk-lista${larga ? " es-larga" : ""}"${larga ? ` tabindex="0"` : ""} aria-label="${esc(nombrePestana(h, id))}">${filas}</ol>`;
    // vas por debajo de los seis: tu fila queda fija junto a la pila, cerca del pulgar
    if (yo && yo.puesto > VISIBLES) html += `<div class="nv-rk-nota nv-rk-salto" aria-hidden="true">⋮</div>` + htmlFila(h, yo, true, "fija", "div");
    return html;
  }

  // ---------- la pila: girar es cambiar de pestaña (ui.js rehace la pantalla; aquí se anima desde la de antes) ----------
  function colocar(el, giro, saltan = []) {
    const n = el.querySelectorAll(".nv-rk-pestana").length;
    for (const b of el.querySelectorAll(".nv-rk-pestana")) {
      const i = Number(b.dataset.indice), k = puesto(i, giro, n), activa = k === 0;
      b.classList.toggle("salta", saltan.includes(i));
      b.classList.toggle("is-activa", activa);
      b.setAttribute("aria-selected", String(activa));
      b.tabIndex = activa ? 0 : -1;
      Object.assign(b.style, estiloPuesto(k));
    }
  }
  function girar(h, paso) {
    const P = h.PESTANAS, n = P.length, giro = Math.max(0, P.indexOf(h.E.pestana));
    h.sonar("pestana");
    h.accion("pestana", P[(giro + paso + n) % n]);
  }

  N.pantallas.ranking = {
    html(h) {
      const { esc, t } = h, P = h.PESTANAS, n = P.length;
      const giro = Math.max(0, P.indexOf(h.E.pestana));
      // misma visita (E.volver no cambió) y otra pestaña: la pila se pinta donde estaba y montar() la gira a la nueva
      S.animar = null;
      if (h.E.volver === S.volver && S.giro != null && S.giro !== giro && !h.sinMovimiento()) {
        let paso = (giro - S.giro + n) % n;
        if (paso > n / 2) paso -= n; // el camino más corto
        S.animar = { desde: S.giro, hasta: giro, paso };
      }
      const desde = S.animar ? S.animar.desde : giro;
      S.volver = h.E.volver; S.giro = giro;
      const pila = P.map((id, i) => {
        const k = puesto(i, desde, n), activa = i === giro;
        return `<button type="button" role="tab" id="nv-rk-tab-${id}" class="nv-rk-pestana${k === 0 ? " is-activa" : ""}" aria-selected="${activa}" aria-controls="nv-rk-panel" tabindex="${activa ? 0 : -1}" data-accion="pestana" data-valor="${id}" data-indice="${i}" data-sonido="pestana" style="${enLinea(estiloPuesto(k))}"${activa ? " data-foco" : ""}>${esc(nombrePestana(h, id))}</button>`;
      }).reverse().join(""); // de arriba abajo en el DOM: las flechas ↑ ↓ del tablist de ui.js suben y bajan como en la mesa
      return `<div class="nv-pantalla nv-ranking" data-ui>
        ${FONDO}
        ${N.botonVolver(h)}
        ${(S.sigue = N.sigueDe ? N.sigueDe(h) : null) ? N.botonSigue(h, S.sigue) : ""}
        <div class="nv-rk-masas">
          <div class="nv-rk-pila" role="tablist" aria-label="${esc(t("ranking.titulo"))}">${pila}</div>
          <div class="nv-rk-tabla${S.animar ? " cambia" : ""}" role="tabpanel" id="nv-rk-panel" aria-labelledby="nv-rk-tab-${P[giro]}">${htmlTabla(h, h.tablaRanking())}</div>
        </div>
        ${SOBRE}
      </div>`;
    },
    montar(el, h) {
      const quitar = [];
      // la pila gira desde la pestaña de antes (los que dan la vuelta saltan sin transición, como en la mesa)
      if (S.animar) {
        const { desde, hasta, paso } = S.animar, n = h.PESTANAS.length;
        S.animar = null;
        const saltan = h.PESTANAS.map((_, i) => i).filter((i) => (paso > 0 ? puesto(i, hasta, n) > puesto(i, desde, n) : puesto(i, hasta, n) < puesto(i, desde, n)));
        let r1 = requestAnimationFrame(() => {
          r1 = requestAnimationFrame(() => {
            colocar(el, hasta, saltan);
            const tabla = el.querySelector(".nv-rk-tabla");
            if (tabla) tabla.classList.remove("cambia");
            // si la pestaña venía de esconderse detrás, ui.js no pudo enfocarla: ahora ya se ve
            if (!el.contains(document.activeElement)) { const b = el.querySelector(".nv-rk-pestana.is-activa"); if (b) b.focus({ preventScroll: true }); }
          });
        });
        quitar.push(() => cancelAnimationFrame(r1));
      }
      // la rueda gira la pila (sobre la lista que se desplaza, la desplaza)
      const alRodar = (e) => {
        if (h.E.capa || h.ocupado()) return;
        const lista = e.target.closest && e.target.closest(".nv-rk-lista");
        if (lista && lista.scrollHeight > lista.clientHeight + 1) return;
        e.preventDefault();
        if (Math.abs(e.deltaY) <= 8 || performance.now() - S.rueda < 420) return;
        S.rueda = performance.now();
        girar(h, e.deltaY < 0 ? 1 : -1);
      };
      el.addEventListener("wheel", alRodar, { passive: false });
      quitar.push(() => el.removeEventListener("wheel", alRodar));
      // ↑ ↓ fuera de la pila y de la lista también la giran (en el tablist ya los mueve ui.js)
      const alTecla = (e) => {
        if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
        if (e.metaKey || e.ctrlKey || e.altKey || e.repeat || h.E.capa || h.ocupado() || h.E.pantalla !== "ranking") return;
        const x = e.target;
        if (x && x.closest && x.closest('input, textarea, select, [role="tab"], [role="radio"], .nv-rk-lista')) return;
        e.preventDefault();
        girar(h, e.key === "ArrowUp" ? 1 : -1);
      };
      addEventListener("keydown", alTecla);
      quitar.push(() => removeEventListener("keydown", alTecla));
      // #102: tras subir el puntaje de una ronda, el ranking ofrece la sección siguiente arriba a la derecha y, si no se
      // toca nada, entra sola a los AUTO_S segundos (una sola vez por ronda; cambiar de pestaña no la reinicia)
      const bs = el.querySelector(".nv-sigue");
      if (bs) {
        const id = S.sigue, auto = S.autoDe !== h.E.fin;
        S.autoDe = h.E.fin;
        let vivo = auto;
        const t0 = performance.now() + 1500; // primero se ve la tabla
        if (!vivo) bs.classList.add("is-quieto");
        const parar = (e) => {
          if (!vivo || (e && e.target && e.target.closest && e.target.closest(".nv-sigue"))) return;
          vivo = false; bs.classList.add("is-quieto");
        };
        const reloj = setInterval(() => {
          if (!vivo) return;
          if (h.E.pantalla !== "ranking" || !el.isConnected) { vivo = false; return; }
          if (h.E.capa || h.ocupado()) return;
          const resta = 1 - (performance.now() - t0) / (AUTO_S * 1000);
          bs.style.setProperty("--resta", Math.max(0, Math.min(1, resta)).toFixed(3));
          if (resta <= 0) { vivo = false; h.sonar("pulsar"); h.accion("seccion-siguiente", id); }
        }, 100);
        for (const ev of ["pointerdown", "wheel"]) el.addEventListener(ev, parar, { passive: true });
        addEventListener("keydown", parar);
        quitar.push(() => { clearInterval(reloj); removeEventListener("keydown", parar); });
      }
      return () => quitar.forEach((f) => f());
    },
    // datos nuevos de RANKING para la pestaña puesta: solo cambia la tabla (la lista conserva su desplazamiento)
    repintar(el, h, tb) {
      const tabla = el && el.querySelector(".nv-rk-tabla");
      if (!tabla) return;
      const antes = tabla.querySelector(".nv-rk-lista"), y = antes ? antes.scrollTop : 0;
      const conFoco = antes && antes === document.activeElement;
      tabla.innerHTML = htmlTabla(h, tb);
      const ahora = tabla.querySelector(".nv-rk-lista");
      if (ahora) { ahora.scrollTop = y; if (conFoco && ahora.tabIndex === 0) ahora.focus({ preventScroll: true }); }
    },
  };
})();
