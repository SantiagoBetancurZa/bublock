// ui/nueva/bienvenida.js · Headache Ball · la bienvenida: reemplaza la portada del kit (contrato en ui/nueva/CONTRATO.md).
// Es la mesa ui-nueva/bienvenida.html con sus capas aprobadas (2 y 4 a 8) aplanadas: el cielo y la ciudad del juego, el logo
// del juego colgado de su gancho (se mece muy sutil; #97: el juego se llama BuBlock y su logo, con el bloque del personaje
// como la «o», reemplaza al bloque de concreto gris con el título) y el menú en pila. Solo la opción de abajo es nítida y es
// la que actúa (Aventura → «jugar», Opciones → «ajustes», Ranking → «ranking»); las difuminadas de arriba giran la pila (clic,
// rueda o flechas ↑ ↓), como en la mesa. «Cómo se juega» no está en el menú (#82): la capa «como» (ui/nueva/como.js) sale sola
// la primera vez que se toca Aventura, y al pulsar «¡Entendido!» sigue a jugar (#88).
// Con una ronda a medias, Aventura sigue siendo «jugar» (según la mesa de Aventura): lleva a Aventura con la sección de la ronda
// abajo, y esa nítida, que sale en el mismo sitio donde se tocó Aventura, sigue la ronda.
(function () {
  "use strict";
  const N = window.UI_NUEVA;
  if (!N) return;

  // textos nuevos (los de la mesa): Ranking ya existe en i18n.js (portada.ranking)
  N.textos({
    es: { "nv.bienvenida.aventura": "Aventura", "nv.bienvenida.opciones": "Opciones" },
    en: { "nv.bienvenida.aventura": "Adventure", "nv.bienvenida.opciones": "Options" },
    pt: { "nv.bienvenida.aventura": "Aventura", "nv.bienvenida.opciones": "Opções" },
    zh: { "nv.bienvenida.aventura": "冒险", "nv.bienvenida.opciones": "选项" },
    ru: { "nv.bienvenida.aventura": "Приключение", "nv.bienvenida.opciones": "Настройки" },
    hi: { "nv.bienvenida.aventura": "एडवेंचर", "nv.bienvenida.opciones": "विकल्प" },
  });

  // la pila: puesto 0 = abajo, nítido, en la zona del pulgar; los de arriba se alejan, más pequeños y difuminados
  const PUESTOS = [
    { x: 40, y: 1000, w: 640, h: 160, op: 1, blur: 0, f: 52 },
    { x: 80, y: 860, w: 560, h: 120, op: 0.45, blur: 3, f: 36 },
    { x: 120, y: 740, w: 480, h: 100, op: 0.25, blur: 6, f: 30 },
  ];
  // el orden del usuario, de abajo hacia arriba, con la acción que dispara cada una cuando es la nítida
  const TODAS = [
    { accion: "jugar", clave: "nv.bienvenida.aventura" },
    { accion: "ajustes", clave: "nv.bienvenida.opciones" },
    { accion: "ranking", clave: "portada.ranking" },
  ];
  let OPCIONES = TODAS;
  let primeraVez = false; // nadie ha visto «Cómo se juega»: Aventura lo abre antes de jugar
  const HUECO = 2 * 28 + 24; // lo que el texto deja libre a lo ancho: las dos esquinas cortadas y un respiro
  let giro = 0; // qué opción está abajo; se recuerda en la sesión (al volver de Opciones o Ranking, la pila sigue igual)
  let vivo = null; // la pantalla puesta: { el, girar }
  // el logo (#97): assets/logo/bublock.webp (1902 × 602 px, sin fondo; el original del usuario en assets/logo/fuente/).
  // x, y, w: dónde va en el escenario, en u. cable: los px de la imagen por donde sale el cable (se alarga hasta el borde de
  // la pantalla). ojos: centro y radio, en px de la imagen, de los ojos del bloque del logo: encima se pintan unos vivos
  // (PINTOR.pintarOjos: siguen al cursor y parpadean) en un lienzo pequeño; parpado: el naranja del bloque junto a ellos.
  const LOGO = { x: 8, y: 350, w: 704, px: [1902, 602], cable: [1248, 1270], ojos: [[1165, 436.6], [1278.5, 436.8]], radio: 28.5, margen: 14, parpado: "#FA8603" };
  LOGO.e = LOGO.w / LOGO.px[0]; LOGO.h = LOGO.px[1] * LOGO.e;
  LOGO.lienzo = { x: (LOGO.ojos[0][0] - LOGO.radio - LOGO.margen) * LOGO.e, y: (LOGO.ojos[0][1] - LOGO.radio - LOGO.margen) * LOGO.e,
    w: (LOGO.ojos[1][0] - LOGO.ojos[0][0] + 2 * (LOGO.radio + LOGO.margen)) * LOGO.e, h: 2 * (LOGO.radio + LOGO.margen) * LOGO.e };

  const puesto = (i, g) => (i - g + OPCIONES.length) % OPCIONES.length;
  // el tamaño de letra del puesto, reducido si el texto (en su idioma) no cabe; ratio = ancho del texto / tamaño de letra
  const tam = (p, ratio) => (ratio ? Math.min(p.f, Math.floor((p.w - HUECO) / ratio)) : p.f);
  function estilo(k, ratio) {
    const p = PUESTOS[k];
    return { left: p.x + "px", top: p.y + "px", width: p.w + "px", height: p.h + "px", opacity: String(p.op),
      filter: p.blur ? `blur(${p.blur}px)` : "none", fontSize: tam(p, ratio) + "px", zIndex: String(10 - k) };
  }
  const enLinea = (o) => Object.entries(o).map(([k, v]) => `${k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase())}:${v}`).join(";");
  // los atributos de una opción según su puesto: la nítida lleva su acción; las difuminadas, girar la pila
  function atributos(i, k) {
    return k === 0
      ? { "data-accion": OPCIONES[i].accion === "jugar" && primeraVez ? "nv-aventura" : OPCIONES[i].accion, "data-foco": "", ...(OPCIONES[i].sonido ? { "data-sonido": OPCIONES[i].sonido } : {}) }
      : { "data-accion": "nv-bienvenida-girar", "data-valor": String(i), "data-sonido": "pestana" };
  }

  // el fondo de la obra (capas 4 y 8): cielo, mástil, nubes, la ciudad lejana y las fachadas de cerca
  const FONDO = `
      <div class="nv-bi-capa nv-bi-fondo" aria-hidden="true">
        <div class="nv-bi-mastil"></div>
        <img class="nv-bi-nube" src="img/nube-4.webp" alt="" style="left:470px;top:96px;width:270px;height:140px">
        <img class="nv-bi-nube" src="img/nube-2.webp" alt="" style="left:-60px;top:500px;width:380px;height:203px">
        <div class="nv-bi-lejana"></div>
        <div class="nv-bi-ciudad">
          <span style="left:0;width:120px;top:720px"></span><span style="left:120px;width:130px;top:690px"></span>
          <span style="left:250px;width:130px;top:735px"></span><span style="left:380px;width:120px;top:700px"></span>
          <span style="left:500px;width:120px;top:725px"></span><span style="left:620px;width:100px;top:695px"></span>
        </div>
      </div>`;

  // el título: el logo colgado de su cable; el lector de pantalla oye el nombre
  function titulo(h) {
    const nombre = h.t("juego.titulo"), L = LOGO, c = L.lienzo;
    return `<h1 class="nv-bi-logo" style="left:${L.x}px;top:${L.y}px;width:${L.w}px;height:${L.h.toFixed(2)}px;transform-origin:${(((L.cable[0] + L.cable[1]) / 2) * L.e).toFixed(2)}px ${-240 - L.y}px">
          <span class="nv-bi-cable" aria-hidden="true" style="left:${(L.cable[0] * L.e).toFixed(2)}px;width:${((L.cable[1] - L.cable[0]) * L.e).toFixed(2)}px;height:${L.y + 40}px"></span>
          <img class="nv-bi-marca" src="assets/logo/bublock.webp" alt="" draggable="false">
          <canvas class="nv-bi-ojos" aria-hidden="true" style="left:${c.x.toFixed(2)}px;top:${c.y.toFixed(2)}px;width:${c.w.toFixed(2)}px;height:${c.h.toFixed(2)}px"></canvas>
          <span class="mo-oculto" lang="en">${h.esc(nombre)}</span>
        </h1>`;
  }

  function opcion(h, i) {
    const k = puesto(i, giro), texto = h.t(OPCIONES[i].clave);
    const attrs = Object.entries(atributos(i, k)).map(([a, v]) => ` ${a}="${h.esc(v)}"`).join("");
    return `<button type="button" class="nv-bi-opcion${k === 0 ? " is-activa" : ""}" style="${enLinea(estilo(k, 0))}" aria-label="${h.esc(texto)}"${attrs}><span class="nv-bi-texto">${h.esc(texto)}</span></button>`;
  }

  N.pantallas.bienvenida = {
    html(h) {
      OPCIONES = TODAS.filter((o) => !o.capa || N.capas[o.capa]);
      giro %= OPCIONES.length;
      const p = h.P();
      primeraVez = !!(N.capas.como && p && !p.vistoComo);
      return `
    <div class="nv-pantalla nv-bienvenida" data-ui>
      ${FONDO}
      <div class="nv-bi-capa nv-bi-bajo" aria-hidden="true">
        <div class="nv-bi-atm nv-bi-sol"></div><div class="nv-bi-atm nv-bi-rayos"></div>
        <div class="nv-bi-atm nv-bi-bruma"></div><div class="nv-bi-atm nv-bi-brillo"></div>
      </div>
      <div class="nv-bi-capa nv-bi-masas">
        ${titulo(h)}
        <div class="nv-bi-menu">${OPCIONES.map((_, i) => opcion(h, i)).join("")}</div>
      </div>
      <div class="nv-bi-capa nv-bi-sobre" aria-hidden="true">
        <div class="nv-bi-atm nv-bi-vineta"></div><div class="nv-bi-atm nv-bi-grano"></div>
      </div>
    </div>`;
    },

    montar(el, h) {
      const fichas = [...el.querySelectorAll(".nv-bi-opcion")];
      const ratios = fichas.map(() => 0);
      if (h.sinMovimiento()) el.classList.add("is-quieto");

      // cada opción en su puesto; las que dan la vuelta (la que sale por abajo reaparece arriba, y al revés) saltan sin cruzar
      function colocar(saltan = []) {
        fichas.forEach((b, i) => {
          const k = puesto(i, giro);
          b.classList.toggle("salta", saltan.includes(b));
          b.classList.toggle("is-activa", k === 0);
          Object.assign(b.style, estilo(k, ratios[i]));
          for (const a of ["data-accion", "data-valor", "data-sonido", "data-foco"]) b.removeAttribute(a);
          for (const [a, v] of Object.entries(atributos(i, k))) b.setAttribute(a, v);
        });
      }
      function girar(paso) {
        const n = fichas.length, viejo = giro;
        giro = (giro + (paso % n) + n) % n;
        colocar(fichas.filter((b, i) => (paso > 0 ? puesto(i, giro) > puesto(i, viejo) : puesto(i, giro) < puesto(i, viejo))));
      }
      // girar con rueda o flechas: si el foco estaba en la pila, pasa a la nítida nueva
      function girarSolo(paso) {
        const conFoco = fichas.includes(document.activeElement);
        girar(paso);
        h.sonar("pestana");
        if (conFoco) { try { fichas[giro].focus({ preventScroll: true }); } catch (e) { fichas[giro].focus(); } }
      }
      const libre = () => h.E.pantalla === "portada" && !h.E.capa && !h.ocupado() && el.isConnected;

      // el texto de cada opción, medido en su letra: si en un idioma no cabe en su puesto, se achica
      function medir() {
        if (!el.isConnected) return;
        fichas.forEach((b, i) => {
          const span = b.querySelector(".nv-bi-texto"), f = parseFloat(getComputedStyle(b).fontSize) || 1;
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
        Promise.all([fuentes.load('400 52px "Russo One"')]).catch(() => null)
          .then(() => fuentes.ready).then(() => { medir(); }).catch(() => null);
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

      // los ojos del logo: un lienzo pequeño encima de los ojos dibujados, a la nitidez de la pantalla; siguen al cursor y
      // parpadean (sin movimiento: quietos). Tocar el bloque del logo lo hace parpadear.
      const lienzo = el.querySelector(".nv-bi-ojos"), c2 = lienzo && lienzo.getContext ? lienzo.getContext("2d") : null;
      const marca = el.querySelector(".nv-bi-marca");
      const cara = () => (window.JUEGO && window.JUEGO.cara) || null;
      function medirLienzo() {
        if (!lienzo || !el.isConnected) return;
        const r = lienzo.getBoundingClientRect(), L = LOGO.lienzo;
        const k = Math.min(6, Math.max(2, ((r.width || L.w) / L.w) * (window.devicePixelRatio || 1)));
        const w = Math.round(L.w * k), a = Math.round(L.h * k);
        if (lienzo.width !== w || lienzo.height !== a) { lienzo.width = w; lienzo.height = a; }
      }
      function ojos() {
        const P = window.PINTOR;
        if (!c2 || !P || typeof P.pintarOjos !== "function" || !marca || !marca.complete || !marca.naturalWidth) return;
        const L = LOGO, k = lienzo.width / L.lienzo.w, r = L.radio * L.e * k, m = (L.radio + L.margen) * L.e * k;
        c2.setTransform(1, 0, 0, 1, 0, 0);
        c2.clearRect(0, 0, lienzo.width, lienzo.height);
        P.pintarOjos(c2, L.ojos.map(([x, y]) => ({ x: m + (x - L.ojos[0][0]) * L.e * k, y: m + (y - L.ojos[0][1]) * L.e * k, r })),
          { x: L.x + L.lienzo.x, y: L.y + L.lienzo.y, k: 1 / k, parpado: L.parpado });
      }
      const alTocarlo = (e) => { // sobre el bloque del logo (la «o»): parpadea
        const C = cara(), r = marca ? marca.getBoundingClientRect() : null;
        if (!C || !r || !r.width || !libre()) return;
        const x = ((e.clientX - r.left) / r.width) * LOGO.px[0], y = ((e.clientY - r.top) / r.height) * LOGO.px[1];
        if (x > 1090 && x < 1385 && y > 290 && y < 570) C.parpadeo.t0 = performance.now();
      };
      el.addEventListener("pointerdown", alTocarlo);
      medirLienzo();
      addEventListener("resize", medirLienzo);

      vivo = { el, ojos, girarA: (i) => { if (i !== giro && i >= 0 && i < fichas.length) girar(puesto(i, giro)); } };
      return () => {
        el.removeEventListener("wheel", alRodar);
        removeEventListener("keydown", alTeclear);
        removeEventListener("resize", medirLienzo);
        el.removeEventListener("pointerdown", alTocarlo);
        if (vivo && vivo.el === el) vivo = null;
      };
    },

    // el vaivén del logo colgado: ±0,4° cada 5,2 s (a 790 px del eje son unos 5 px de lado a lado); todo lo colgado gira junto
    // como un péndulo desde la grúa, fuera de cuadro en (360, −240). Sin movimiento, quieto.
    cuadro(el, h, ahora) {
      const g = h.sinMovimiento() ? 0 : 0.4 * Math.sin(((ahora || 0) / 5200) * 2 * Math.PI);
      el.style.setProperty("--nv-giro", g.toFixed(4) + "deg");
      if (vivo && vivo.el === el && vivo.ojos) vivo.ojos();
    },
  };

  // una opción difuminada: la pila gira hasta dejarla abajo, nítida (la acción la da el siguiente toque, como en la mesa)
  N.acciones["nv-bienvenida-girar"] = (valor, el) => {
    if (!vivo || !vivo.el.contains(el)) return;
    vivo.girarA(Number(valor));
  };
  // Aventura la primera vez: «Cómo se juega» encima de la bienvenida (cuenta como visto) y, con «¡Entendido!», a jugar
  N.acciones["nv-aventura"] = (valor, el, h) => {
    if (h.E.capa) return;
    const p = h.P();
    if (N.capas.como && p && !p.vistoComo) {
      try { p.vistoComo = true; } catch (e) { /* sin guardado: da igual */ }
      primeraVez = false;
      h.abrirCapa({ tipo: "como", luego: "jugar" });
    } else h.accion("jugar");
  };
  // «Cómo se juega» a mano (ya no está en el menú, pero la acción sigue por si otra pantalla la ofrece)
  N.acciones["nv-como"] = (valor, el, h) => {
    if (!N.capas.como || h.E.capa) return;
    const p = h.P();
    try { if (p && !p.vistoComo) p.vistoComo = true; } catch (e) { /* sin guardado: da igual */ }
    h.abrirCapa({ tipo: "como" });
  };
})();
