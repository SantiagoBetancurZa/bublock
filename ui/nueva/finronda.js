// ui/nueva/finronda.js · Headache Ball · el fin de ronda de la interfaz nueva (mesa ui-nueva/finronda.html, bitácora #82).
// Arriba, el horómetro de 5 rodillos (el total); debajo, el plano de cada nivel en el tablero de 12 cubos con su cartela
// («SECCIÓN · n/10») y sus puntos; después los bonos (tiempo, ayudas en negativo y los fallos, que no restan; sin vidas, ni
// casco, ni punto de control desde el 29 nov 2026), las tres estrellas, el aviso del momento (récord, puesto o «no entra al
// ranking») y la pila con dos huecos. Coreografía: cada nivel que pasa por el plano sube el contador, luego cada bono; golpe del total, estrellas, aviso y sube la pila. Suena y se mueve una sola vez (la
// primera vez que se muestra); al repintar (idioma, vuelta del ranking) o con «sin movimiento» se ve directo el final.
// Datos: E.fin (PROGRESO.terminarRonda), las figuras de JUEGO.niveles. Contrato: ui/nueva/CONTRATO.md.
(function () {
  "use strict";
  const N = window.UI_NUEVA;
  if (!N) return;

  // ---------- textos nuevos (los seis idiomas) ----------
  N.textos({
    es: { "nv.finronda.subir": "Subir", "nv.finronda.al_ranking": "al ranking", "nv.finronda.letras": "hasta {n} letras",
      "nv.finronda.sin_ranking": "No entra al ranking", "nv.finronda.sin_ranking_por": "con ayudas de tiempo o de velocidad",
      "nv.finronda.pendiente": "Sin conexión", "nv.finronda.pendiente_por": "se subirá más tarde",
      "nv.finronda.desde": "Desde el nivel {n}", "nv.finronda.desde_por": "las estrellas cuentan con la ronda entera",
      "nv.finronda.fallos_regla": "Máximo de fallos para tres estrellas: {tres}, sin soluciones; para dos: {dos}. Fallar no resta puntos" },
    en: { "nv.finronda.subir": "Post", "nv.finronda.al_ranking": "your score", "nv.finronda.letras": "up to {n} characters",
      "nv.finronda.sin_ranking": "Not ranked", "nv.finronda.sin_ranking_por": "time or speed assists were on",
      "nv.finronda.pendiente": "Offline", "nv.finronda.pendiente_por": "it'll be posted later",
      "nv.finronda.desde": "From level {n}", "nv.finronda.desde_por": "stars count only for a full round",
      "nv.finronda.fallos_regla": "Max fails for three stars: {tres}, with no solutions; for two: {dos}. Failing costs no points" },
    pt: { "nv.finronda.subir": "Enviar", "nv.finronda.al_ranking": "ao ranking", "nv.finronda.letras": "até {n} letras",
      "nv.finronda.sin_ranking": "Fora do ranking", "nv.finronda.sin_ranking_por": "com ajudas de tempo ou de velocidade",
      "nv.finronda.pendiente": "Sem conexão", "nv.finronda.pendiente_por": "enviaremos depois",
      "nv.finronda.desde": "Desde a fase {n}", "nv.finronda.desde_por": "as estrelas só contam na rodada inteira",
      "nv.finronda.fallos_regla": "Máximo de falhas para três estrelas: {tres}, sem soluções; para duas: {dos}. Falhar não tira pontos" },
    zh: { "nv.finronda.subir": "上传", "nv.finronda.al_ranking": "到排行榜", "nv.finronda.letras": "最多 {n} 个字",
      "nv.finronda.sin_ranking": "不计入排行榜", "nv.finronda.sin_ranking_por": "使用了时间或速度辅助",
      "nv.finronda.pendiente": "离线中", "nv.finronda.pendiente_por": "稍后自动上传",
      "nv.finronda.desde": "从第 {n} 关开始", "nv.finronda.desde_por": "完整一轮才计入星星",
      "nv.finronda.fallos_regla": "三星最多失败 {tres} 次且未用答案；两星最多 {dos} 次。失败不扣分" },
    ru: { "nv.finronda.subir": "Отправить", "nv.finronda.al_ranking": "в рейтинг", "nv.finronda.letras": "до {n} символов",
      "nv.finronda.sin_ranking": "Вне рейтинга", "nv.finronda.sin_ranking_por": "с помощью по времени или скорости",
      "nv.finronda.pendiente": "Нет сети", "nv.finronda.pendiente_por": "отправим позже",
      "nv.finronda.desde": "С уровня {n}", "nv.finronda.desde_por": "звёзды идут в зачёт только за полный раунд",
      "nv.finronda.fallos_regla": "Максимум неудач для трёх звёзд: {tres}, без решений; для двух: {dos}. За неудачи очки не снимаются" },
    hi: { "nv.finronda.subir": "भेजें", "nv.finronda.al_ranking": "लीडरबोर्ड पर", "nv.finronda.letras": "अधिकतम {n} अक्षर",
      "nv.finronda.sin_ranking": "रैंकिंग से बाहर", "nv.finronda.sin_ranking_por": "समय या गति की मदद के साथ",
      "nv.finronda.pendiente": "ऑफ़लाइन", "nv.finronda.pendiente_por": "बाद में भेजा जाएगा",
      "nv.finronda.desde": "लेवल {n} से", "nv.finronda.desde_por": "सितारे सिर्फ़ पूरे राउंड पर गिने जाते हैं",
      "nv.finronda.fallos_regla": "तीन सितारों के लिए अधिकतम असफल प्रयास: {tres}, बिना हल के; दो के लिए: {dos}। असफल होने पर अंक नहीं कटते" },
  });

  // ---------- iconos planos y de un color (los de ui/iconos.svg, aplanados como en la mesa y en la pausa) ----------
  const ESTRELLA = "M24 6 L29.4 17.2 L41.8 18.9 L32.8 27.6 L35 39.9 L24 34 L13 39.9 L15.2 27.6 L6.2 18.9 L18.6 17.2 Z";
  const ICONOS = {
    reiniciar: '<path d="M35.5 16.5 A13.5 13.5 0 1 0 37.5 28 L31.8 28 A7.8 7.8 0 1 1 30.2 19.5 L26.5 23 L40 24 L39 10.5 Z"/>',
    pista: '<path d="M24 11 C16.8 11 12 16.2 12 22.5 C12 26.8 14.8 30 17.5 32.5 L18 34.5 H30 L30.5 32.5 C33.2 30 36 26.8 36 22.5 C36 16.2 31.2 11 24 11 Z"/><rect x="18" y="37" width="12" height="4" rx="1.5"/><path d="M21 43 H27 L25.5 45 H22.5 Z"/><path d="M24 4.5 V7.5 M9 10.5 L11.5 13 M39 10.5 L36.5 13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    solucion: '<path fill-rule="evenodd" d="M21.5 22.5 A9.5 9.5 0 1 0 25.5 26.5 L34 18 L37.5 21.5 L41 18 L37.5 14.5 L41 11 L37 7 Z M14 34 A3 3 0 1 1 18.2 29.8 A3 3 0 1 1 14 34 Z"/>',
    fallo: '<path fill-rule="evenodd" d="M7 10 H41 V38 H7 Z M18.5 15.75 L24 21.25 L29.5 15.75 L32.25 18.5 L26.75 24 L32.25 29.5 L29.5 32.25 L24 26.75 L18.5 32.25 L15.75 29.5 L21.25 24 L15.75 18.5 Z"/>',
    reloj: '<rect x="20" y="4.5" width="8" height="5" rx="1.5"/><path fill-rule="evenodd" d="M8 26 A16 16 0 1 0 40 26 A16 16 0 1 0 8 26 Z M12.5 26 A11.5 11.5 0 1 1 35.5 26 A11.5 11.5 0 1 1 12.5 26 Z"/><path d="M24 18.5 V26 L30 29.8" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
    estrella: `<path d="${ESTRELLA}" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>`,
    "estrella-vacia": `<path d="${ESTRELLA}" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>`,
    siguiente: '<path d="M15 9 L20 9 L35 24 L20 39 L15 39 L12 35 L23 24 L12 13 Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    ranking: '<path d="M24 4.5 L26 8.8 L30.6 9.4 L27.3 12.6 L28.1 17.2 L24 15 L19.9 17.2 L20.7 12.6 L17.4 9.4 L22 8.8 Z"/><rect x="5" y="25" width="12" height="17" rx="1.5"/><rect x="18.5" y="20" width="11" height="22" rx="1.5"/><rect x="31" y="29" width="12" height="13" rx="1.5"/>',
    usuario: '<circle cx="24" cy="15" r="8.5"/><path d="M9 41 C9 30.5 15 25.5 24 25.5 C33 25.5 39 30.5 39 41 Z"/>',
    bandera: '<path d="M12 10 H39 L33 18 L39 26 H12 Z"/><path d="M12 8 V41" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><circle cx="12" cy="8" r="3"/>',
    atras: '<path d="M18 11 L7 20 L18 29 V23 H26 C30.5 23 33 25 33 28.5 C33 32 30.5 34 26 34 H17 V40 H26 C34.5 40 40 35.5 40 28.5 C40 21.5 34.5 17 26 17 H18 Z"/>',
  };
  const icono = (id, clase = "") => `<svg class="nv-ico${clase ? " " + clase : ""}" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${ICONOS[id] || ""}</svg>`;

  // ---------- utilidades ----------
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const prog = (t, a, b) => clamp((t - a) / (b - a));
  const salida = (k) => 1 - Math.pow(1 - k, 3);
  const latido = (t, a, d, f) => { const k = prog(t, a, a + d); return k > 0 && k < 1 ? Math.sin(k * Math.PI) * f : 0; };
  const signo = (h, v) => (v < 0 ? `−${h.num(-v)}` : v > 0 ? `+${h.num(v)}` : h.num(0));

  // ---------- el plano (blueprint de la pausa): rejilla de 30, marco, marcas de registro y el tablero de 3 × 4 cubos de 60 ----------
  const XS = Array.from({ length: 19 }, (_, i) => 50 + i * 30), YS = Array.from({ length: 7 }, (_, i) => 70 + i * 30);
  const X0 = 230, Y0 = 40, C = 60;
  const SVG_PLANO = `<svg viewBox="0 0 640 320" aria-hidden="true" focusable="false">
      <rect x="0" y="0" width="640" height="320" fill="#0064D6"/>
      <path d="${XS.map((x) => `M${x} 40 V280`).join(" ")} ${YS.map((y) => `M20 ${y} H620`).join(" ")}" fill="none" stroke="#417BEE" stroke-width="1"/>
      <rect x="18" y="38" width="604" height="244" fill="none" stroke="#417BEE" stroke-width="4"/>
      <path d="M18 86 V38 H66 M574 38 H622 V86 M622 234 V282 H574 M66 282 H18 V234" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="square"/>
      <path d="${XS.map((x) => `M${x} 38 V50 M${x} 282 V270`).join(" ")} ${YS.map((y) => `M18 ${y} H30 M622 ${y} H610`).join(" ")}" fill="none" stroke="#FFFFFF" stroke-width="2" opacity=".6"/>
      <path d="${[0, 1, 2].map((c) => [0, 1, 2, 3].map((f) => `M${X0 + c * C} ${Y0 + f * C} h60 v60 h-60 Z`).join(" ")).join(" ")}" fill="rgba(255,255,255,.04)" stroke="#FFFFFF" stroke-width="2" opacity=".45"/>
      <g class="figura" fill="#FF9B29" stroke="#FFFFFF" stroke-width="4" stroke-linejoin="round"></g>
    </svg>`;
  // la figura de un nivel: cada celda (col 0–2, dy en pasos de 160) con su forma de formas.js
  function figuraSvg(fig) {
    const F = window.FORMAS;
    return (fig || []).map((f) => {
      const x = X0 + f.col * C, y = Y0 + Math.round((f.dy || 0) / 160) * C;
      if (F && typeof F.puntos === "function") return `<polygon points="${F.puntos(f.tipo, x, y, C, C).map((p) => p.map((v) => +v.toFixed(2)).join(",")).join(" ")}"/>`;
      if (f.tipo === "tri") return `<path d="M${x} ${y} L${x} ${y + C} L${x + C} ${y + C} Z"/>`;
      if (f.tipo === "tri2") return `<path d="M${x} ${y} L${x + C} ${y} L${x + C} ${y + C} Z"/>`;
      return `<rect x="${x}" y="${y}" width="${C}" height="${C}"/>`;
    }).join("");
  }
  function figuraDe(h, id, k) {
    try {
      const info = h.infoSeccion(id), lista = h.J && h.J.niveles;
      const nv = lista && info && info.desde >= 0 ? lista[info.desde + k] : null;
      return (nv && nv.figura) || [];
    } catch (e) { return []; }
  }

  // ---------- el fondo y el aire de los menús (capas 4, 7 y 8, como el ranking) ----------
  const FONDO = `
    <div class="fondo" aria-hidden="true">
      <div class="cielo"></div><div class="mastil"></div>
      <img class="nube" src="img/nube-4.webp" alt="" style="left:470px; top:40px; width:270px; height:140px;">
      <img class="nube" src="img/nube-2.webp" alt="" style="left:-60px; top:500px; width:380px; height:203px;">
      <div class="lejana"></div>
      <div class="ciudad"><span style="left:0; width:120px; top:720px;"></span><span style="left:120px; width:130px; top:690px;"></span><span style="left:250px; width:130px; top:735px;"></span><span style="left:380px; width:120px; top:700px;"></span><span style="left:500px; width:120px; top:725px;"></span><span style="left:620px; width:100px; top:695px;"></span></div>
    </div>
    <div class="aire bajo" aria-hidden="true"><div class="sol"></div><div class="rayos"></div><div class="bruma"></div><div class="brillo"></div></div>`;
  const AIRE_SOBRE = `<div class="aire sobre" aria-hidden="true"><div class="vineta"></div><div class="grano"></div></div>`;

  // ---------- datos del fin ----------
  function datos(h) {
    const d = h.E.fin;
    const n = Math.max(1, (d.niveles && d.niveles.n) || h.infoSeccion(d.seccion).n || 1); // los jugados
    // una ronda desde el nivel k > 0 (PROGRESO: desde, jugados, entera) juega del k + 1 al último: el plano enseña esos
    const desde = Math.max(0, d.desde || 0), total = Math.max(n + desde, d.n || h.infoSeccion(d.seccion).n || 0);
    const porNivel = d.niveles && d.niveles.n ? d.niveles.puntos / d.niveles.n : 0; // 1000 × multiplicador (CONTRATOS)
    const ayudas = ((d.pistas && d.pistas.puntos) || 0) + ((d.soluciones && d.soluciones.puntos) || 0) + ((d.control && d.control.puntos) || 0);
    const sig = d.desbloqueada && h.infoSeccion(d.desbloqueada).n > 0 ? d.desbloqueada : null;
    // sin vidas (29 nov 2026): ya no hay bono de vidas; los puntos de controles viejos, si los hubiera, van con las ayudas. El
    // tercero son los fallos (PROGRESO: solo «forma» y «plazo»): no restan, pero deciden las estrellas (★★★ sin soluciones y con
    // fallos ≤ tres, ★★ con fallos ≤ dos); un desglose viejo sin fallos los da por 0
    const f = d.fallos || {}, fallos = { n: f.n || 0, tres: f.tres ?? 0, dos: f.dos ?? 0, puntos: f.puntos || 0 };
    // la sección que sigue (pedido del usuario, 29 nov 2026: tras el récord de Muy fácil, a los segundos, empieza Fácil): la
    // de después en el orden, si ya está abierta
    const nx = h.ORDEN[h.ORDEN.indexOf(d.seccion) + 1], p = h.P(), sx = nx && p && p.secciones && p.secciones[nx];
    const sigue = nx && h.infoSeccion(nx).n > 0 && sx && sx.desbloqueada ? nx : null;
    return { d, n, desde, total, porNivel, bonos: [(d.tiempo && d.tiempo.puntos) || 0, ayudas, fallos.puntos], fallos, sig, sigue };
  }

  // el aviso del momento: tras subir, tu puesto; si no, el récord; si no entra al ranking, por qué. Sin nada, no está.
  function avisoDe(h) {
    const { t, num } = h, E = h.E, d = E.fin;
    if (E.enviado) {
      if (E.enviado.pendiente || !E.enviado.puesto) return [t("nv.finronda.pendiente"), t("nv.finronda.pendiente_por")];
      return [`${t("ranking.puesto")} ${num(E.enviado.puesto)}`, d.record ? t("ronda.record") : t("ranking.titulo")];
    }
    if (!d.rankeable && (d.sinLimite || d.asistida)) return [t("nv.finronda.sin_ranking"), t("nv.finronda.sin_ranking_por")];
    if (d.record) return [t("ronda.record"), ""];
    if (d.completa && d.entera === false) return [t("nv.finronda.desde", { n: (d.desde || 0) + 1 }), t("nv.finronda.desde_por")];
    return null;
  }
  function htmlAviso(h) {
    const a = avisoDe(h);
    return `<div class="aviso" data-aviso${a ? "" : " hidden"}>${a ? `<span class="et">${h.esc(a[0])}</span>${a[1] ? `<small>${h.esc(a[1])}</small>` : ""}` : ""}</div>`;
  }

  // la pila (ui.js, htmlFinAcciones): con ranking, delante «Tu nombre» y «Subir» y detrás «Otra ronda» e «Ir a…» (o Niveles);
  // sin ranking (o ya subida), delante «Ir a…» (u «Otra ronda») y detrás «Otra ronda» (o Niveles) y el ranking
  function filasPila(h) {
    const { t } = h, E = h.E, { d, sig } = datos(h);
    const otra = { accion: "otra-ronda", icono: "reiniciar", texto: t("ronda.otra") };
    const irSig = sig ? { accion: "seccion", valor: sig, icono: "siguiente", texto: t("ronda.siguiente_seccion", { seccion: sig }) } : null;
    const niveles = { accion: "niveles", icono: "atras", texto: t("niveles.titulo"), sonido: "atras" };
    if (d.rankeable && !E.enviado) {
      return [[{ campo: true }, { accion: "enviar", icono: "ranking", texto: t("nv.finronda.subir"), small: t("nv.finronda.al_ranking"), aria: t("ronda.enviar"), foco: true }],
        [otra, irSig || niveles]];
    }
    return [[{ ...(irSig || otra), foco: true }], [irSig ? otra : niveles, { accion: "ranking", valor: d.seccion, icono: "ranking", texto: t("portada.ranking") }]];
  }
  function htmlPila(h) {
    const { t, esc } = h, p = h.P(), max = h.MAX_NOMBRE();
    const pieza = (it) => {
      if (it.campo) {
        return `<label class="campo">
            <span class="et">${icono("usuario")}<input type="text" data-nombre value="${esc((p && p.nombre) || "")}" maxlength="${max}" placeholder="${esc(t("ronda.nombre"))}" aria-label="${esc(t("ronda.nombre"))}" aria-describedby="nv-fr-nombre-ayuda" autocomplete="nickname" enterkeyhint="send" spellcheck="false"></span>
            <small id="nv-fr-nombre-ayuda">${esc(t("nv.finronda.letras", { n: max }))}</small>
          </label>`;
      }
      const sonido = it.sonido || "pulsar";
      return `<button type="button" class="boton" data-accion="${it.accion}"${it.valor != null ? ` data-valor="${esc(it.valor)}"` : ""} data-sonido="${sonido}" data-sonido-propio="${sonido}" aria-label="${esc(it.aria || it.texto)}"${it.foco ? " data-foco" : ""}>`
        + `<span class="et">${icono(it.icono)}<span class="texto">${esc(it.texto)}</span></span>${it.small ? `<small>${esc(it.small)}</small>` : ""}</button>`;
    };
    const [delante, detras] = filasPila(h);
    return `<div class="fila-pila" data-lugar="1">${detras.map(pieza).join("")}</div><div class="fila-pila" data-lugar="0">${delante.map(pieza).join("")}</div>`;
  }

  // ---------- el HTML ----------
  function html(h) {
    if (!h.E.fin) return `<div class="nv-pantalla nv-finronda" data-ui>${FONDO}${AIRE_SOBRE}</div>`;
    const { t, num, esc } = h, { d, n, porNivel, bonos, fallos, sigue } = datos(h);
    // seguir a la sección siguiente: arriba a la derecha; a los AUTO_S segundos de terminar la cuenta entra sola (la barra se
    // vacía) salvo que se toque la pantalla
    const botonSigue = sigue ? `<button type="button" class="sigue" data-accion="seccion-siguiente" data-valor="${esc(sigue)}" aria-label="${esc(`${t("nivel_fin.siguiente")}: ${t("seccion." + sigue)}`)}"><span>${esc(t("seccion." + sigue))}</span><svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true" focusable="false"><path d="M14 8.5 L39.5 24 L14 39.5 Z"/></svg><i class="cuenta" aria-hidden="true"></i></button>` : "";
    const cifras = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((c) => `<span><b>${c}</b></span>`).join("");
    const rodillos = [0, 1, 2, 3, 4].map((k) => `<div class="rodillo${k === 4 ? " unidades" : ""}" style="left:${k * 130}px; --dx:${-130 * k}px;"><div class="tira">${cifras}</div></div>`).join("");
    const pis = (d.pistas && d.pistas.n) || 0, sol = (d.soluciones && d.soluciones.n) || 0;
    const ariaAyudas = [`${t("ronda.pistas")} ${num(pis)}`, `${t("ronda.soluciones")} ${num(sol)}`].join(" · ");
    const estrellas = [0, 1, 2].map((i) => `<span class="estrella${i < d.estrellas ? " ganada" : ""}" style="left:${40 + i * 100}px;">${icono(i < d.estrellas ? "estrella" : "estrella-vacia")}</span>`).join("");
    return `
    <div class="nv-pantalla nv-finronda" data-ui>
      ${FONDO}
      <h2 class="nv-oculto">${esc(`${t("ronda.titulo")} ${t("seccion." + d.seccion)} · ${t("seccion.completada")}`)}</h2>
      <div class="contador" role="img" aria-label="${esc(`${t("ronda.total")}: ${t("hud.puntos", { n: d.total })}`)}">${rodillos}</div>
      <div class="plano" role="img" aria-label="${esc(`${t("ronda.niveles")} · ${num(d.niveles ? d.niveles.n : n)}: ${signo(h, d.niveles ? d.niveles.puntos : 0)}`)}">
        ${SVG_PLANO}
        <span class="cartela"></span><span class="chip-puntos">${esc(signo(h, porNivel))}</span>
        <div class="bp-atm bp-luz"></div><div class="bp-atm bp-vineta"></div><div class="bp-atm bp-grano"></div>
      </div>
      <div class="bono" style="left:40px;" role="img" aria-label="${esc(`${t("ronda.tiempo_total")} ${h.reloj(d.ms)} · ${t("ronda.tiempo")}: ${signo(h, bonos[0])}`)}"><span class="et">${icono("reloj")}<b>${esc(h.reloj(d.ms))}</b></span><small>${esc(signo(h, bonos[0]))}</small></div>
      <div class="bono" style="left:260px;" role="img" aria-label="${esc(`${ariaAyudas}: ${signo(h, bonos[1])}`)}"><span class="et">${icono("pista")}<b>${esc(num(pis))}</b>${icono("solucion", "sep")}<b>${esc(num(sol))}</b></span><small>${esc(signo(h, bonos[1]))}</small></div>
      <div class="bono fallos" style="left:480px;" role="img" aria-label="${esc(`${t("ronda.fallos")}: ${num(fallos.n)} · ${t("nv.finronda.fallos_regla", { tres: num(fallos.tres), dos: num(fallos.dos) })}`)}"><span class="et">${icono("fallo")}<b>${esc(num(fallos.n))}</b></span><small>${esc(signo(h, bonos[2]))}</small></div>
      <div class="estrellas" role="img" aria-label="${esc(t("seccion.estrellas", { n: d.estrellas }))}">${estrellas}</div>
      ${htmlAviso(h)}
      <div class="pila" data-pila>${htmlPila(h)}</div>
      ${botonSigue}
      ${AIRE_SOBRE}
    </div>`;
  }

  // ---------- la coreografía (t en segundos) ----------
  // 0–0,45 llegan el contador y el plano · cada nivel pasa por el plano y sube el contador · cada bono, igual · golpe del
  // total · se estampan las estrellas · el aviso · sube la pila (y se puede tocar)
  function linea(n, nb = 3) { // nb: cuántos bonos (tiempo, ayudas y fallos)
    const dn = Math.min(0.42, 3 / n), nivIni = 0.45, nivFin = nivIni + n * dn;
    const bonoIni = nivFin + 0.15, db = 0.45, bonoFin = bonoIni + nb * db;
    const golpe = bonoFin, estrellas = golpe + 0.15, aviso = estrellas + 0.5, pila = aviso + 0.12, fin = pila + 0.5;
    return { dn, nivIni, nivFin, bonoIni, db, bonoFin, golpe, estrellas, aviso, pila, fin };
  }
  // los tramos en que el contador sube (o baja): de, hasta, y cuándo
  function tramos(L, D) {
    const r = [];
    let s = 0;
    for (let k = 0; k < D.n; k++) {
      const a = L.nivIni + k * L.dn;
      r.push({ a: a + 0.3 * L.dn, b: a + 0.95 * L.dn, de: s, hasta: s + D.porNivel });
      s += D.porNivel;
    }
    D.bonos.forEach((pts, j) => {
      const a = L.bonoIni + j * L.db;
      r.push({ a: a + 0.25 * L.db, b: a + 0.95 * L.db, de: s, hasta: s + pts });
      s += pts;
    });
    return r;
  }
  function valor(s, t) {
    if (t >= s.L.bonoFin) return s.D.d.total;
    let v = 0;
    for (const p of s.tramos) {
      if (t >= p.b) { v = p.hasta; continue; }
      if (t >= p.a) v = lerp(p.de, p.hasta, salida(prog(t, p.a, p.b)));
      break;
    }
    return clamp(v, 0, 99999);
  }
  // cada rodillo arrastra al de su izquierda al pasar de 9 a 0 (el contador de máquina de la subida)
  function pintarRodillos(tiras, v) {
    tiras.forEach((tira, k) => {
      const pot = 10 ** (4 - k);
      let pos;
      if (pot === 1) pos = v % 10;
      else { const low = v % pot; pos = (Math.floor(v / pot) % 10) + (low > pot - 1 ? low - (pot - 1) : 0); }
      tira.style.transform = `translateY(${(-pos * 200).toFixed(2)}px)`;
    });
  }

  function pintar(s, t) {
    const { L, D, q, h } = s;
    // 1 · llegada: los rodillos caen a su sitio (escalonados) y el plano sube
    q.rodillos.forEach((r, k) => {
      const p = salida(prog(t, 0.04 * k, 0.3 + 0.04 * k));
      r.style.opacity = p; r.style.transform = `translateY(${(-30 * (1 - p)).toFixed(1)}px)`;
    });
    pintarRodillos(q.tiras, valor(s, t));
    q.contador.style.transform = `scale(${1 + latido(t, L.golpe, 0.3, 0.06)})`;
    const pp = salida(prog(t, 0.1, 0.45));
    q.plano.style.opacity = pp; q.plano.style.transform = `translateY(${(30 * (1 - pp)).toFixed(1)}px)`;
    // 2 · niveles: el plano de cada uno, su cartela y sus puntos; los puntos suben al contador
    const k = clamp(Math.floor((t - L.nivIni) / L.dn), 0, D.n - 1);
    if (k !== s.k) {
      s.k = k;
      q.figura.innerHTML = figuraSvg(figuraDe(h, D.d.seccion, D.desde + k));
      q.cartela.textContent = `${h.t("seccion." + D.d.seccion)} · ${h.num(D.desde + k + 1)}/${h.num(D.total)}`;
    }
    const u = (t - L.nivIni - k * L.dn) / L.dn;
    const enNiveles = t >= L.nivIni;
    const fp = enNiveles ? salida(prog(u, 0, 0.4)) : 1;
    q.figura.style.transform = `scale(${(1.06 - 0.06 * fp).toFixed(4)})`;
    q.figura.style.opacity = enNiveles ? 0.35 + 0.65 * salida(prog(u, 0, 0.25)) : 1;
    const cp = enNiveles ? salida(prog(u, 0.08, 0.45)) : 0;
    q.chip.style.opacity = enNiveles ? prog(u, 0.05, 0.2) : 0;
    q.chip.style.transform = `scale(${(1 + 0.35 * (1 - cp)).toFixed(4)})`;
    // 3 · bonos: entran uno a uno y mueven el contador
    q.bonos.forEach((b, j) => {
      const p = salida(prog(t, L.bonoIni + j * L.db, L.bonoIni + j * L.db + 0.25));
      b.style.opacity = p; b.style.transform = `translateY(${(24 * (1 - p)).toFixed(1)}px) scale(${(0.92 + 0.08 * p).toFixed(4)})`;
    });
    // 4 · estrellas: las ganadas se estampan; las vacías aparecen
    q.estrellas.forEach((e, i) => {
      const a = L.estrellas + 0.18 * i, p = prog(t, a, a + 0.3);
      e.style.opacity = e.classList.contains("ganada") ? prog(p, 0, 0.4) : p;
      e.style.transform = e.classList.contains("ganada") ? `scale(${lerp(1.6, 1, salida(p)).toFixed(4)})` : "none";
    });
    // 5 · el aviso y la pila (con el brillo amarillo detrás de la fila nítida)
    const ap = salida(prog(t, L.aviso, L.aviso + 0.3));
    q.aviso.style.opacity = ap; q.aviso.style.transform = `translateY(${(10 * (1 - ap)).toFixed(1)}px)`;
    const pi = salida(prog(t, L.pila, L.pila + 0.5));
    q.pila.style.opacity = pi; q.pila.style.transform = `translateY(${(260 * (1 - pi)).toFixed(1)}px)`;
    q.brillo.style.opacity = 0.667 * pi;
  }

  // sonidos: un tic por nivel y por bono (y más mientras gira), el total, cada estrella, el récord y la sección abierta
  function eventos(s) {
    const { L, D, h } = s, d = D.d, ev = [];
    s.tramos.forEach((p) => { if (p.hasta !== p.de) ev.push({ t: p.a, fn: () => h.sonar("punto") }); });
    ev.push({ t: L.golpe, fn: () => h.sonar("total") });
    for (let i = 0; i < d.estrellas; i++) ev.push({ t: L.estrellas + 0.18 * i, fn: () => h.sonar("estrella", i) });
    if (d.record) ev.push({ t: L.aviso, fn: () => h.sonar("record") });
    if (D.sig) ev.push({ t: L.fin + 0.3, fn: () => desbloqueo(h, D.sig) });
    return ev;
  }
  function desbloqueo(h, id) {
    h.sonar("desbloqueo");
    h.avisar(h.t("ronda.desbloqueada", { seccion: id }), "bien", "candado-abierto", 3200);
  }

  // ---------- la pila: la fila de atrás, al tocarla, pasa delante (como en la pausa) ----------
  function girar(el) {
    const filas = [...el.querySelectorAll(".fila-pila")];
    if (filas.length < 2) return;
    filas.forEach((f) => {
      const lugar = f.dataset.lugar === "0" ? "1" : "0";
      f.dataset.lugar = lugar;
      f.querySelectorAll("button").forEach((b) => { b.dataset.sonido = lugar === "0" ? b.dataset.sonidoPropio || "pulsar" : "pestana"; });
    });
    encajar(el);
  }
  // las palabras de los botones caben en su sitio, delante (30 px) y detrás (18 px), en los seis idiomas
  let lienzoMedir = null;
  function encajar(el) {
    try {
      lienzoMedir = lienzoMedir || document.createElement("canvas").getContext("2d");
      const lang = (document.documentElement.lang || "es");
      el.querySelectorAll(".fila-pila").forEach((f) => {
        const piezas = [...f.children], m = piezas.length;
        const reparto = piezas.map((p) => (p.classList.contains("campo") ? 1.6 : 1)), suma = reparto.reduce((a, b) => a + b, 0);
        piezas.forEach((p, i) => {
          const txt = p.querySelector(".texto");
          if (!txt) return;
          const fuente = getComputedStyle(txt).fontFamily;
          lienzoMedir.font = `400 30px ${fuente}`;
          if ("letterSpacing" in lienzoMedir) lienzoMedir.letterSpacing = "1.8px";
          const w = lienzoMedir.measureText(String(txt.textContent).toLocaleUpperCase(lang)).width;
          const libreDelante = ((640 - 16 * (m - 1)) * reparto[i]) / suma - 24 - 54;
          const libreDetras = (((544 - 16 * (m - 1)) * reparto[i]) / suma - 24 - 36) / 0.6;
          p.style.setProperty("--k", String(clamp(Math.min(libreDelante, libreDetras) / Math.max(1, w), 0.5, 1).toFixed(3)));
        });
      });
      // y el aviso (24 px, en mayúsculas) en su ficha de 320
      const av = el.querySelector("[data-aviso] .et");
      if (av) {
        lienzoMedir.font = `400 24px ${getComputedStyle(av).fontFamily}`;
        if ("letterSpacing" in lienzoMedir) lienzoMedir.letterSpacing = "1.44px";
        const w = lienzoMedir.measureText(String(av.textContent).toLocaleUpperCase(lang)).width;
        av.parentElement.style.setProperty("--k", String(clamp(286 / Math.max(1, w), 0.55, 1).toFixed(3)));
      }
    } catch (e) { /* sin medir: quedan a su tamaño */ }
  }

  // ---------- el montaje ----------
  let vivo = null;
  function montar(el, h) {
    const E = h.E;
    if (!E.fin) return null;
    const primera = !E.finSonado;
    E.finSonado = true; // los sonidos del fin los lleva esta pantalla, al ritmo de la coreografía (ui.js no los repite)
    const D = datos(h), L = linea(D.n, D.bonos.length);
    const q = {
      contador: el.querySelector(".contador"), rodillos: [...el.querySelectorAll(".rodillo")], plano: el.querySelector(".plano"),
      figura: el.querySelector(".plano .figura"), cartela: el.querySelector(".cartela"), chip: el.querySelector(".chip-puntos"),
      bonos: [...el.querySelectorAll(".bono")], estrellas: [...el.querySelectorAll(".estrella")], aviso: el.querySelector("[data-aviso]"),
      pila: el.querySelector("[data-pila]"), brillo: el.querySelector(".aire .brillo"),
    };
    q.tiras = q.rodillos.map((r) => r.querySelector(".tira"));
    const s = { el, h, D, L, q, k: -1, desde: null, hecho: false, ev: [], tic: 0, relojes: [] };
    // el paso automático a la sección siguiente: se cancela con cualquier toque o tecla en la pantalla (menos en su botón)
    s.auto = { activo: !!D.sigue, t0: null, boton: el.querySelector(".sigue") };
    const cancelarAuto = (e) => {
      if (!s.auto.activo || (e && e.target && e.target.closest && e.target.closest(".sigue"))) return;
      s.auto.activo = false;
      if (s.auto.boton) s.auto.boton.classList.add("is-quieto");
    };
    el.addEventListener("pointerdown", cancelarAuto, true);
    el.addEventListener("keydown", cancelarAuto, true);
    el.addEventListener("input", cancelarAuto, true);
    s.tramos = tramos(L, D);
    vivo = s;
    encajar(el);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (vivo === s) encajar(el); });

    const anima = primera && !h.sinMovimiento();
    if (anima) {
      s.ev = eventos(s);
      q.pila.inert = true;
      pintar(s, 0);
    } else {
      s.hecho = true;
      pintar(s, L.fin + 1);
      if (primera) { // sin movimiento, la primera vez: los mismos sonidos, sin esperar a nadie
        const d = D.d, en = (ms, fn) => s.relojes.push(setTimeout(fn, ms));
        en(0, () => h.sonar("total"));
        for (let i = 0; i < d.estrellas; i++) en(150 + 150 * i, () => h.sonar("estrella", i));
        if (d.record) en(700, () => h.sonar("record"));
        if (D.sig) en(1000, () => desbloqueo(h, D.sig));
      }
    }

    // la pila: la fila de atrás pasa delante al tocarla; rueda y flechas ↑ ↓ también la giran
    const alClic = (e) => {
      const f = e.target.closest(".fila-pila");
      if (!f || f.dataset.lugar === "0") return;
      e.preventDefault(); e.stopPropagation();
      girar(el);
    };
    q.pila.addEventListener("click", alClic);
    let ultimaRueda = 0;
    const alRueda = (e) => {
      if (!s.hecho || Math.abs(e.deltaY) < 8 || performance.now() - ultimaRueda < 380) return;
      ultimaRueda = performance.now(); h.sonar("pestana"); girar(el);
    };
    el.addEventListener("wheel", alRueda, { passive: true });
    const alTecla = (e) => {
      if (h.E.pantalla !== "fin" || !s.hecho || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
      if (e.target && e.target.closest && e.target.closest("input, textarea, select")) return;
      e.preventDefault(); h.sonar("pestana"); girar(el);
      const delante = el.querySelector('.fila-pila[data-lugar="0"] button, .fila-pila[data-lugar="0"] input');
      if (delante) delante.focus({ preventScroll: true });
    };
    addEventListener("keydown", alTecla);
    // el nombre: Intro sube; al escribir se quita la marca de error
    const entrada = el.querySelector("[data-nombre]");
    const alEscribir = () => limpiarError(el, h);
    const alIntro = (e) => { if (e.key === "Enter") { e.preventDefault(); h.accion("enviar", null, entrada); } };
    if (entrada) { entrada.addEventListener("input", alEscribir); entrada.addEventListener("keydown", alIntro); }

    return () => {
      if (vivo === s) vivo = null;
      s.relojes.forEach(clearTimeout);
      removeEventListener("keydown", alTecla);
    };
  }
  const AUTO_S = 7; // segundos de espera antes de entrar sola a la sección siguiente
  function terminar(s) {
    s.hecho = true;
    s.el.classList.add("is-hecho");
    s.q.pila.inert = false;
    const a = document.activeElement;
    if (!a || a === document.body || !s.el.contains(a)) s.h.enfocarEn(s.el, "[data-foco]");
  }
  function cuadro(el, h, ahora) {
    const s = vivo;
    if (s && s.el === el && s.hecho && s.auto && s.auto.activo && s.auto.boton) { // la cuenta atrás de «seguir»
      if (h.ocupado() || h.E.capa) return;
      if (s.auto.t0 == null) s.auto.t0 = ahora;
      const resta = 1 - (ahora - s.auto.t0) / (AUTO_S * 1000);
      s.auto.boton.style.setProperty("--resta", Math.max(0, resta).toFixed(3));
      if (resta <= 0) { s.auto.activo = false; h.sonar("pulsar"); h.accion("seccion-siguiente", D_sigue(s)); }
      return;
    }
    if (!s || s.el !== el || s.hecho) return;
    if (s.desde == null) { if (h.ocupado()) return; s.desde = ahora; } // empieza cuando la cortina ya se abrió
    const t = (ahora - s.desde) / 1000;
    pintar(s, Math.min(t, s.L.fin));
    for (const e of s.ev) if (!e.hecho && t >= e.t) { e.hecho = true; e.fn(); }
    if (s.tramos.some((p) => p.hasta !== p.de && t > p.a && t < p.b) && ahora - s.tic > 70) { s.tic = ahora; h.sonar("punto"); }
    if (t >= s.L.fin) {
      terminar(s);
      if (s.ev.some((e) => !e.hecho)) { // lo que queda (la sección abierta) suena después
        const quedan = s.ev.filter((e) => !e.hecho);
        quedan.forEach((e) => { e.hecho = true; s.relojes.push(setTimeout(e.fn, Math.max(0, (e.t - t) * 1000))); });
      }
    }
  }

  const D_sigue = (s) => s.D.sigue;

  // ---------- ganchos de ui.js: nombre vacío y envío sin pantalla de subida ----------
  function errorNombre(el, h) {
    const campo = el.querySelector(".campo");
    if (!campo) return;
    const fila = campo.closest(".fila-pila");
    if (fila && fila.dataset.lugar !== "0") girar(el);
    campo.classList.add("is-error");
    const ayuda = campo.querySelector("small"), entrada = campo.querySelector("input");
    if (ayuda) { ayuda.textContent = h.t("aviso.nombre"); ayuda.setAttribute("role", "alert"); }
    if (entrada) entrada.setAttribute("aria-invalid", "true");
  }
  function limpiarError(el, h) {
    const campo = el.querySelector(".campo.is-error");
    if (!campo) return;
    campo.classList.remove("is-error");
    const ayuda = campo.querySelector("small"), entrada = campo.querySelector("input");
    if (ayuda) { ayuda.textContent = h.t("nv.finronda.letras", { n: h.MAX_NOMBRE() }); ayuda.removeAttribute("role"); }
    if (entrada) entrada.removeAttribute("aria-invalid");
  }
  function enviado(el, h) { // solo si no hubiera pantalla de subida: el aviso con tu puesto y la pila sin el nombre
    const aviso = el.querySelector("[data-aviso]"), pila = el.querySelector("[data-pila]");
    if (aviso) aviso.outerHTML = htmlAviso(h);
    if (pila) { pila.innerHTML = htmlPila(h); pila.inert = false; encajar(el); h.enfocarEn(pila, "[data-foco]"); }
    const nuevo = el.querySelector("[data-aviso]");
    if (nuevo) { nuevo.style.opacity = 1; nuevo.style.transform = "none"; }
  }

  N.pantallas.finronda = { html, montar, cuadro, errorNombre, enviado };
})();
