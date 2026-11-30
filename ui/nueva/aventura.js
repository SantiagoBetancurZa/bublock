// ui/nueva/aventura.js · Headache Ball · Aventura: elegir sección y nivel en una sola pantalla. Reemplaza «secciones» y «niveles»
// del kit (contrato en ui/nueva/CONTRATO.md). Es la mesa ui-nueva/aventura.html con sus capas aprobadas (2 y 4 a 8) aplanadas:
// opción A «Pila», sin cabecera (ni volver, ni estrellas, ni ranking, ni barra de progreso); el atrás de siempre (gesto o Esc)
// vuelve a la bienvenida.
// Abajo, las secciones en el menú en pila de la bienvenida: la nítida empieza la ronda («empezar-ronda») o la sigue («seguir»,
// si la ronda a medias es de esa sección); cerrada, «seccion-bloqueada». Las difuminadas giran la pila (clic, rueda o flechas
// ↑ ↓) y al girar cambian E.seccion y los niveles. Encima, la rejilla de niveles de la sección nítida, en 4 columnas: ganados
// en lila con sus estrellas, el que sigue en tinta con el número amarillo y resplandor, cerrados como planos punteados.
// Todo sale de PROGRESO: secciones abiertas, estados de nivel, estrellas y la ronda a medias.
(function () {
  "use strict";
  const N = window.UI_NUEVA;
  if (!N) return;

  // textos nuevos (29 nov 2026: sin práctica ni vidas; tocar un nivel abierto empieza una ronda desde ese nivel)
  N.textos({
    es: { "nv.av.jugar": "Jugar desde aquí", "nv.av.sin_superar": "Sin superar" },
    en: { "nv.av.jugar": "Play from here", "nv.av.sin_superar": "Not cleared yet" },
    pt: { "nv.av.jugar": "Jogar a partir daqui", "nv.av.sin_superar": "Ainda não concluída" },
    zh: { "nv.av.jugar": "从这里开始", "nv.av.sin_superar": "尚未通过" },
    ru: { "nv.av.jugar": "Играть отсюда", "nv.av.sin_superar": "Ещё не пройден" },
    hi: { "nv.av.jugar": "यहाँ से खेलें", "nv.av.sin_superar": "अभी पार नहीं" },
  });

  // la pila de secciones (de abajo hacia arriba). Puesto 0 = abajo, nítido; 1 y 2 difuminados; 3 y 4 esperan ocultos.
  const PUESTOS = [
    { x: 40, y: 1000, w: 640, h: 160, op: 1, blur: 0, f: 52 },
    { x: 80, y: 860, w: 560, h: 120, op: 0.45, blur: 3, f: 36 },
    { x: 120, y: 740, w: 480, h: 100, op: 0.25, blur: 6, f: 30 },
    { x: 160, y: 650, w: 400, h: 80, op: 0, blur: 9, f: 26 },
    { x: 160, y: 650, w: 400, h: 80, op: 0, blur: 9, f: 26 },
  ];
  // los niveles: 4 columnas alineadas a las de 160 px; la rejilla se apoya sobre la pila (cerca del pulgar)
  const TAM = { w: 145, h: 130, gap: 20, base: 680 };
  const HUECO = 2 * 28 + 24; // lo que el texto de una sección deja libre a lo ancho: las esquinas cortadas y un respiro
  const CANDADO = `<svg class="nv-av-candado" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="3"/><rect x="4" y="10" width="16" height="12" rx="2" fill="currentColor"/></svg>`;

  let giro = 0;         // el índice (en ORDEN) de la sección que está abajo
  let quedarse = false; // la pantalla se vuelve a montar sin salir de Aventura (repintar por idioma o progreso): no se mueve
  let recien = null;    // la sección recién abierta: entra cerrada y se abre con chispas (celebrarDesbloqueo de ui.js)
  let vivo = null;      // la pantalla puesta: { el, girarA }

  const n5 = (h) => h.ORDEN.length;
  const puesto = (h, i) => (i - giro + n5(h)) % n5(h);
  const tam = (p, ratio) => (ratio ? Math.min(p.f, Math.floor((p.w - HUECO) / ratio)) : p.f);
  function estilo(k, ratio) {
    const p = PUESTOS[k];
    return { left: p.x + "px", top: p.y + "px", width: p.w + "px", height: p.h + "px", opacity: String(p.op),
      filter: p.blur ? `blur(${p.blur}px)` : "none", fontSize: tam(p, ratio) + "px", zIndex: String(10 - k),
      visibility: p.op ? "visible" : "hidden" };
  }
  const enLinea = (o) => Object.entries(o).map(([k, v]) => `${k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase())}:${v}`).join(";");

  // ---------- datos ----------
  // abierta de verdad (y con niveles), salvo la recién abierta mientras espera su celebración
  function abierta(h, id) {
    const p = h.P(), s = p && p.secciones && p.secciones[id];
    return !!(s && s.desbloqueada && h.infoSeccion(id).n > 0) && id !== recien;
  }
  // la sección que sale abajo al entrar: al volver de la partida (o del fin de ronda) la que se jugaba; desde la bienvenida, la
  // de la ronda a medias o, si no hay, la que sugiere PROGRESO (la primera abierta sin terminar)
  function elegir(h) {
    const E = h.E;
    if (E.paso && h.ORDEN.includes(E.paso.seccion)) return E.paso.seccion; // el paso antes de un nivel (ui.js, pasarPorAventura)
    if ((quedarse || E.pantalla === "niveles") && h.ORDEN.includes(E.seccion)) return E.seccion;
    const c = h.continuarRonda();
    if (c && h.ORDEN.includes(c.seccion)) return c.seccion;
    const p = h.P();
    try { if (p && typeof p.sugerida === "function") { const s = p.sugerida(); if (h.ORDEN.includes(s)) return s; } } catch (e) { /* la primera */ }
    return h.primeraSeccion();
  }

  // ---------- secciones ----------
  // lo que hace y dice cada sección según su puesto: la nítida empieza o sigue la ronda (o avisa del candado); las difuminadas giran
  function atributos(h, i, k) {
    const id = h.ORDEN[i], nombre = h.t("seccion." + id);
    if (k !== 0) {
      return { "data-accion": "nv-aventura-girar", "data-valor": String(i), "data-sonido": "pestana",
        "aria-label": abierta(h, id) ? nombre : `${nombre}. ${h.t("seccion.bloqueada")}` };
    }
    if (!abierta(h, id)) {
      const p = h.P(), s = p && p.secciones && p.secciones[id];
      const previa = h.ORDEN[i - 1];
      const motivo = s && s.desbloqueada && id !== recien ? h.t("seccion.proximamente")
        : previa ? h.t("seccion.requisito", { seccion: previa }) : h.t("seccion.bloqueada");
      return { "data-accion": "seccion-bloqueada", "data-valor": id, "data-sonido": "bloqueado", "aria-disabled": "true", "data-foco": "",
        "aria-label": `${nombre}. ${h.t("seccion.bloqueada")}. ${motivo}` };
    }
    const c = h.continuarRonda();
    if (c && c.seccion === id) {
      return { "data-accion": "seguir", "data-foco": "",
        "aria-label": `${nombre}. ${h.t("portada.continuar")} · ${h.t("nivel.n", { n: c.k + 1 })}` };
    }
    const p = h.P(), s = p && p.secciones[id], n = h.infoSeccion(id).n;
    return { "data-accion": "empezar-ronda", "data-foco": "",
      "aria-label": [nombre, h.t("nivel.empezar_ronda"), h.t("seccion.progreso", { n: h.nivelesHechos(id, n), total: n }),
        h.t("seccion.estrellas", { n: (s && s.estrellas) || 0 })].join(". ") };
  }
  const ATRIBUTOS = ["data-accion", "data-valor", "data-sonido", "data-foco", "aria-disabled", "aria-label"];
  function contenido(h, id) {
    const nombre = h.esc(h.t("seccion." + id));
    // en un span: la ficha es grid y separaría el candado
    return abierta(h, id) ? `<span class="nv-av-texto">${nombre} ▶</span>` : `<span class="nv-av-texto">${nombre}${CANDADO}</span>`;
  }
  function ficha(h, i) {
    const id = h.ORDEN[i], k = puesto(h, i);
    const attrs = Object.entries(atributos(h, i, k)).map(([a, v]) => ` ${a}="${h.esc(v)}"`).join("");
    const clase = `nv-av-seccion${k === 0 ? " is-activa" : ""}${abierta(h, id) ? "" : " is-cerrada"}`;
    return `<button type="button" class="${clase}" data-seccion="${id}" style="${enLinea(estilo(k, 0))}"${k > 2 ? ' tabindex="-1" aria-hidden="true"' : ""}${attrs}>${contenido(h, id)}</button>`;
  }

  // ---------- niveles de la sección nítida ----------
  function htmlNiveles(h, id) {
    const p = h.P(), n = h.infoSeccion(id).n;
    if (!n) return "";
    const filas = Math.ceil(n / 4), arriba = TAM.base - filas * TAM.h - (filas - 1) * TAM.gap;
    const abre = abierta(h, id), c = h.continuarRonda(), enRonda = !!(c && c.seccion === id);
    // el que sigue: donde va la ronda a medias; sin ronda, el nivel 1, donde empieza la que abre la nítida
    // el paso antes de un nivel (29 nov 2026): ese nivel es «el que sigue» y titila hasta que ui.js entra solo
    const titila = h.E.paso && h.E.paso.seccion === id ? h.E.paso.k : -1;
    const sigue = titila >= 0 ? titila : abre ? (enRonda ? c.k : 0) : -1;
    let html = "";
    for (let k = 0; k < n; k++) {
      let estado = !abre ? "bloqueado" : p ? p.estadoNivel(id, k) : k === 0 ? "disponible" : "bloqueado";
      // contrato de PROGRESO (29 nov 2026): una ronda solo empieza en un nivel que acepte puedeJugar; los demás, con candado
      if (estado !== "bloqueado" && estado !== "actual" && p && typeof p.puedeJugar === "function" && !p.puedeJugar(id, k)) estado = "bloqueado";
      if (k === titila) estado = "actual";
      const pos = `left:${40 + (k % 4) * (TAM.w + TAM.gap)}px;top:${arriba + Math.floor(k / 4) * (TAM.h + TAM.gap)}px`;
      const nombre = h.t("nivel.n", { n: k + 1 }), numero = h.esc(h.num(k + 1));
      if (estado === "bloqueado") {
        html += `<button type="button" class="nv-av-nivel is-cerrado" style="${pos}" data-accion="nivel-bloqueado" data-valor="${k}" data-sonido="bloqueado" aria-disabled="true" aria-label="${h.esc(`${nombre}. ${h.t("nivel.bloqueado")}`)}"><span class="nv-av-num">${numero}</span></button>`;
        continue;
      }
      // alcanzados: los superados con sus estrellas; los alcanzados sin superar, sin estrellas (☆☆☆). Tocar cualquiera empieza
      // una ronda desde ese nivel (sin práctica, 29 nov 2026). El de la ronda a medias la sigue («seguir», la baldosa «actual»).
      const est = p ? p.estrellasNivel(id, k) : 0;
      const mejor = p && p.secciones[id] && p.secciones[id].niveles[k];
      const etiqueta = { completado: h.t("nivel.completado"), actual: h.t("nivel.actual"), disponible: h.t("nv.av.sin_superar") }[estado] || "";
      const aria = [nombre, etiqueta, h.t("seccion.estrellas", { n: est }), mejor ? h.t("nivel.mejor_tiempo", { t: h.reloj(mejor, true) }) : "",
        estado === "actual" ? h.t("portada.continuar") : h.t("nv.av.jugar")].filter(Boolean).join(". ");
      const accion = estado === "actual" ? `data-accion="seguir"` : `data-accion="nivel" data-valor="${k}"`;
      const esSigue = k === sigue;
      // en el que sigue, las estrellas solo si ya lo superaste (en la mesa nunca lo está)
      const estrellas = esSigue && !est ? "" : `<small aria-hidden="true">${"★".repeat(est)}${"☆".repeat(3 - est)}</small>`;
      html += `<button type="button" class="nv-av-nivel ${esSigue ? "is-actual" : "is-ganado"}${k === titila ? " is-titila" : ""}" style="${pos}" ${accion} aria-label="${h.esc(aria)}"><span class="nv-av-num">${numero}</span>${estrellas}</button>`;
    }
    return html;
  }

  N.pantallas.aventura = {
    html(h) {
      const E = h.E;
      const id = elegir(h);
      quedarse = false;
      giro = Math.max(0, h.ORDEN.indexOf(id));
      E.seccion = h.ORDEN[giro];
      // la sección recién abierta (fin de una ronda que termina la anterior) entra cerrada y se abre al montar
      recien = E.recien && h.ORDEN.includes(E.recien) && h.infoSeccion(E.recien).n > 0 ? E.recien : null;
      return `
    <div class="nv-pantalla nv-aventura" data-ui>
      ${N.botonVolver(h)}
      <div class="nv-av-capa nv-av-fondo" aria-hidden="true">
        <div class="nv-av-mastil"></div>
        <img class="nv-av-nube" src="img/nube-4.webp" alt="" style="left:470px;top:96px;width:270px;height:140px">
        <img class="nv-av-nube" src="img/nube-2.webp" alt="" style="left:-60px;top:500px;width:380px;height:203px">
        <div class="nv-av-lejana"></div>
        <div class="nv-av-ciudad">
          <span style="left:0;width:120px;top:720px"></span><span style="left:120px;width:130px;top:690px"></span>
          <span style="left:250px;width:130px;top:735px"></span><span style="left:380px;width:120px;top:700px"></span>
          <span style="left:500px;width:120px;top:725px"></span><span style="left:620px;width:100px;top:695px"></span>
        </div>
      </div>
      <div class="nv-av-capa nv-av-bajo" aria-hidden="true">
        <div class="nv-av-atm nv-av-sol"></div><div class="nv-av-atm nv-av-rayos"></div>
        <div class="nv-av-atm nv-av-bruma"></div><div class="nv-av-atm nv-av-brillo"></div>
      </div>
      <div class="nv-av-capa nv-av-masas">
        <div class="nv-av-niveles" role="group" aria-label="${h.esc(h.t("seccion." + E.seccion))}">${htmlNiveles(h, E.seccion)}</div>
        <div class="nv-av-pila">${h.ORDEN.map((_, i) => ficha(h, i)).join("")}</div>
      </div>
      <div class="nv-av-capa nv-av-sobre" aria-hidden="true">
        <div class="nv-av-atm nv-av-vineta"></div><div class="nv-av-atm nv-av-grano"></div>
      </div>
    </div>`;
    },

    montar(el, h) {
      const fichas = [...el.querySelectorAll(".nv-av-seccion")];
      const caja = el.querySelector(".nv-av-niveles");
      const ratios = fichas.map(() => 0);
      const quieto = h.sinMovimiento();
      if (quieto) el.classList.add("is-quieto");
      const relojes = new Set();
      const luego = (ms, fn) => { const id = setTimeout(() => { relojes.delete(id); if (el.isConnected) fn(); }, ms); relojes.add(id); };

      function vestir(b, i, k) {
        const id = h.ORDEN[i];
        b.classList.toggle("is-activa", k === 0);
        b.classList.toggle("is-cerrada", !abierta(h, id));
        b.style.cssText = enLinea(estilo(k, ratios[i]));
        for (const a of ATRIBUTOS) b.removeAttribute(a);
        for (const [a, v] of Object.entries(atributos(h, i, k))) b.setAttribute(a, v);
        if (k > 2) { b.tabIndex = -1; b.setAttribute("aria-hidden", "true"); } else { b.removeAttribute("tabindex"); b.removeAttribute("aria-hidden"); }
      }
      // cada sección en su puesto; las que dan la vuelta saltan sin cruzar la pantalla
      function colocar(saltan = []) {
        fichas.forEach((b, i) => { b.classList.toggle("salta", saltan.includes(b)); vestir(b, i, puesto(h, i)); });
      }
      function pintarNiveles() {
        const id = h.ORDEN[giro];
        caja.innerHTML = htmlNiveles(h, id);
        caja.setAttribute("aria-label", h.t("seccion." + id));
      }
      function girar(paso) {
        const n = fichas.length, viejo = giro;
        giro = (giro + (paso % n) + n) % n;
        h.E.seccion = h.ORDEN[giro];
        colocar(fichas.filter((b, i) => {
          const a = (i - viejo + n) % n, d = (i - giro + n) % n;
          return paso > 0 ? d > a : d < a;
        }));
        // los niveles cambian con un fundido corto (sin movimiento, al instante)
        if (quieto) { pintarNiveles(); return; }
        caja.classList.add("cambia");
        for (const r of relojes) clearTimeout(r);
        relojes.clear();
        luego(180, () => { pintarNiveles(); caja.classList.remove("cambia"); });
      }
      function girarSolo(paso) {
        const conFoco = fichas.includes(document.activeElement);
        girar(paso);
        h.sonar("pestana");
        if (conFoco) { try { fichas[giro].focus({ preventScroll: true }); } catch (e) { fichas[giro].focus(); } }
      }
      const libre = () => (h.E.pantalla === "secciones" || h.E.pantalla === "niveles") && !h.E.capa && !h.ocupado() && el.isConnected;

      // el nombre de cada sección, medido en su letra: si en un idioma no cabe en su puesto, se achica
      function medir() {
        if (!el.isConnected) return;
        fichas.forEach((b, i) => {
          const span = b.querySelector(".nv-av-texto"), f = parseFloat(getComputedStyle(b).fontSize) || 1;
          ratios[i] = span ? span.offsetWidth / f : 0;
        });
        fichas.forEach((b) => b.classList.add("salta"));
        colocar(fichas);
        void el.offsetWidth;
        fichas.forEach((b) => b.classList.remove("salta"));
      }
      medir();
      const fuentes = document.fonts;
      if (fuentes && fuentes.load) {
        Promise.all([fuentes.load('400 52px "Russo One"'), fuentes.load('400 64px "Black Ops One"')]).catch(() => null)
          .then(() => fuentes.ready).then(medir).catch(() => null);
      }

      // la sección recién abierta: un momento cerrada, luego se abre y echa chispas 2,5 s, con su sonido y su aviso
      if (recien) {
        const id = recien, b = fichas[h.ORDEN.indexOf(id)];
        if (h.E.recien === id) h.E.recien = null; // ya celebrada aquí (celebrarDesbloqueo de ui.js no encuentra su tarjeta)
        luego(quieto ? 0 : 750, () => {
          recien = null;
          colocar();
          if (h.ORDEN[giro] === id) pintarNiveles();
          if (b) {
            b.insertAdjacentHTML("afterbegin", `<span class="nv-av-chispas" aria-hidden="true">${'<span class="nv-av-chispa"></span>'.repeat(4)}</span>`);
            b.querySelector(".nv-av-texto").outerHTML = contenido(h, id);
            b.classList.add("is-recien");
            luego(2500, () => { b.classList.remove("is-recien"); const c = b.querySelector(".nv-av-chispas"); if (c) c.remove(); });
          }
          h.sonar("desbloqueo");
          h.vibrar([20, 40, 20]);
          h.avisar(h.t("ronda.desbloqueada", { seccion: id }), "bien", "candado-abierto");
        });
      }

      let rueda = 0;
      const alRodar = (e) => {
        e.preventDefault();
        if (!libre() || Math.abs(e.deltaY) <= 8 || e.timeStamp - rueda < 220) return;
        rueda = e.timeStamp;
        girarSolo(e.deltaY < 0 ? 1 : -1);
      };
      const alTeclear = (e) => {
        if (e.metaKey || e.ctrlKey || e.altKey || !libre()) return;
        if (e.target && e.target.closest && e.target.closest("input, textarea, select")) return;
        if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
        e.preventDefault();
        girarSolo(e.key === "ArrowUp" ? 1 : -1);
      };
      el.addEventListener("wheel", alRodar, { passive: false });
      addEventListener("keydown", alTeclear);

      vivo = { el, girarA: (i) => { if (i !== giro && i >= 0 && i < fichas.length) girar((i - giro + fichas.length) % fichas.length); } };
      return () => {
        for (const r of relojes) clearTimeout(r);
        relojes.clear();
        el.removeEventListener("wheel", alRodar);
        removeEventListener("keydown", alTeclear);
        if (vivo && vivo.el === el) vivo = null;
        // mostrar() ya puso la pantalla nueva en E.pantalla: si sigue siendo Aventura, la pila se queda donde estaba
        quedarse = h.E.pantalla === "secciones" || h.E.pantalla === "niveles";
        recien = null;
      };
    },

    // el atrás (botón «Volver» desde el 29 nov 2026, gesto, historial o Esc) lleva a la bienvenida, con el foco en Aventura
    atras(h) { return h.irA("portada", { foco: '[data-accion="jugar"]' }); },
  };

  // una sección difuminada: la pila gira hasta dejarla abajo, nítida, y la rejilla pasa a sus niveles
  N.acciones["nv-aventura-girar"] = (valor, el) => {
    if (!vivo || !vivo.el.contains(el)) return;
    vivo.girarA(Number(valor));
  };
})();
