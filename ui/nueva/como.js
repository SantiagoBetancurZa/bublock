// ui/nueva/como.js · Headache Ball · «Cómo se juega» (capa «como»; contrato en ui/nueva/CONTRATO.md). Se abre sola la primera
// vez que se toca Aventura (bienvenida.js, capa.luego = "jugar": «¡Entendido!» sigue a jugar) y se reabre con «?» en la fila de
// arriba de la pausa (nv-como-pausa: se abre encima de la pausa y, al cerrarla, la pausa vuelve con el foco en «?»). Está fuera
// de la partida: lleva frases cortas. Tres páginas de viñetas animadas sobre el plano de la pausa (blueprint #0064D6 con su
// rejilla, tu carga #FF9B29 con contorno blanco, lo que aún no es tuyo a trazos, lo activo en amarillo):
//   1 · Cómo se juega: mantén → sube · suelta → baja · toca a un lado de tu bloque → va hacia ese lado · arma la figura y
//       bájala al hueco; y el plazo de cada bloque en una línea;
//   2 · ¡Es una obra! (la idea central, pedido del usuario del 29 nov 2026): como en una obra de verdad, primero se planea. Antes
//       de cada nivel la cámara recorre el mapa entero; con el ojo se mira el mapa antes de empezar (si se para, no hay más
//       arriba); el plano enseña la figura que hay que armar y, en naranja, dónde debe quedar tu bloque. Y el letrero: piensa
//       el orden antes de mover la grúa;
//   3 · En la partida: arriba nivel, tiempo y puntos, y la pausa en su esquina; la pausa enseña el plano, y pista y solución
//       cuestan puntos; reiniciar es gratis y, para seguir, se toca fuera o la pausa otra vez.
// Sin vidas ni práctica (29 nov 2026). Se pasa de página con el botón grande («Siguiente»; en la última, «¡Entendido!»), con el
// de volver, deslizando en horizontal o con ← →. Esc y el gesto atrás la cierran (atras; la entrada del historial la lleva
// ui.js). Sin movimiento: cada viñeta queda en su cuadro clave y nada entra animado.
(function () {
  "use strict";
  const N = window.UI_NUEVA;
  if (!N) return;

  // ---------- textos nuevos (los seis idiomas; los de la página 1 son los como.* de i18n.js) ----------
  N.textos({
    es: {
      "nv.como.obra": "¡Es una obra!", "nv.como.planea": "Como en una obra de verdad, primero se planea",
      "nv.como.recorrido": "Antes de cada nivel, la cámara recorre el mapa entero",
      "nv.como.ojito": "Con el ojo miras el mapa antes de empezar. Si se para, no hay más arriba",
      "nv.como.plano": "El plano: la figura que hay que armar y, en naranja, dónde debe quedar tu bloque",
      "nv.como.orden": "Piensa el orden antes de mover la grúa",
      "nv.como.partida": "En la partida", "nv.como.hud": "Arriba: nivel, tiempo y puntos. La pausa, en la esquina",
      "nv.como.pausa": "La pausa enseña el plano. Pista y solución cuestan puntos",
      "nv.como.seguir": "Reiniciar es gratis. Para seguir, toca fuera o la pausa otra vez",
      "nv.como.pagina": "Página {n} de {total}",
    },
    en: {
      "nv.como.obra": "It's a build!", "nv.como.planea": "Like on a real building site, you plan first",
      "nv.como.recorrido": "Before each level, the camera tours the whole map",
      "nv.como.ojito": "Use the eye to check the map before you start. If it stops, there's nothing higher",
      "nv.como.plano": "The blueprint: the shape to build and, in orange, where your block must go",
      "nv.como.orden": "Work out the order before you move the crane",
      "nv.como.partida": "In the game", "nv.como.hud": "Up top: level, time and points. Pause sits in the corner",
      "nv.como.pausa": "Pause shows the blueprint. Hints and the solution cost points",
      "nv.como.seguir": "Restarting is free. To resume, tap outside or press pause again",
      "nv.como.pagina": "Page {n} of {total}",
    },
    pt: {
      "nv.como.obra": "É uma obra!", "nv.como.planea": "Como numa obra de verdade, primeiro se planeja",
      "nv.como.recorrido": "Antes de cada fase, a câmera percorre o mapa inteiro",
      "nv.como.ojito": "Com o olho você vê o mapa antes de começar. Se ele parar, não há mais nada acima",
      "nv.como.plano": "A planta: a figura a montar e, em laranja, onde seu bloco deve ficar",
      "nv.como.orden": "Pense na ordem antes de mover o guindaste",
      "nv.como.partida": "Na partida", "nv.como.hud": "No alto: fase, tempo e pontos. A pausa fica no canto",
      "nv.como.pausa": "A pausa mostra a planta. Dica e solução custam pontos",
      "nv.como.seguir": "Recomeçar é grátis. Para continuar, toque fora ou na pausa de novo",
      "nv.como.pagina": "Página {n} de {total}",
    },
    zh: {
      "nv.como.obra": "这是工地！", "nv.como.planea": "就像真正的施工，先做规划",
      "nv.como.recorrido": "每关开始前，镜头会扫过整张地图",
      "nv.como.ojito": "开始前用眼睛按钮看地图。它停住，说明上面没有了",
      "nv.como.plano": "图纸：要拼出的图形，橙色是你的方块应放的位置",
      "nv.como.orden": "移动吊车前，先想好顺序",
      "nv.como.partida": "游戏中", "nv.como.hud": "上方：关卡、时间和分数；暂停键在角落",
      "nv.como.pausa": "暂停时显示图纸。提示和答案要扣分",
      "nv.como.seguir": "重来免费。点空白处或再按暂停即可继续",
      "nv.como.pagina": "第 {n} 页，共 {total} 页",
    },
    ru: {
      "nv.como.obra": "Это стройка!", "nv.como.planea": "Как на настоящей стройке: сначала план",
      "nv.como.recorrido": "Перед каждым уровнем камера показывает всю карту",
      "nv.como.ojito": "Глазом осмотрите карту до старта. Если он остановился, выше ничего нет",
      "nv.como.plano": "Чертёж: фигура, которую нужно собрать, и оранжевым — где должен стоять ваш блок",
      "nv.como.orden": "Продумайте порядок, прежде чем двигать кран",
      "nv.como.partida": "В игре", "nv.como.hud": "Вверху: уровень, время и очки. Пауза — в углу",
      "nv.como.pausa": "В паузе виден чертёж. Подсказка и решение стоят очков",
      "nv.como.seguir": "Перезапуск бесплатный. Чтобы продолжить, коснитесь вне меню или паузы ещё раз",
      "nv.como.pagina": "Страница {n} из {total}",
    },
    hi: {
      "nv.como.obra": "यह निर्माण स्थल है!", "nv.como.planea": "असली निर्माण की तरह, पहले योजना बनाएँ",
      "nv.como.recorrido": "हर लेवल से पहले कैमरा पूरा नक्शा दिखाता है",
      "nv.como.ojito": "शुरू करने से पहले आँख से नक्शा देखें। रुक जाए तो ऊपर कुछ नहीं",
      "nv.como.plano": "ब्लूप्रिंट: बनाने वाली आकृति, और नारंगी में वह जगह जहाँ आपका ब्लॉक जाना है",
      "nv.como.orden": "क्रेन चलाने से पहले क्रम सोच लें",
      "nv.como.partida": "खेल में", "nv.como.hud": "ऊपर: लेवल, समय और अंक। पॉज़ कोने में है",
      "nv.como.pausa": "पॉज़ में ब्लूप्रिंट दिखता है। संकेत और हल के अंक कटते हैं",
      "nv.como.seguir": "फिर से शुरू करना मुफ़्त है। जारी रखने के लिए बाहर या पॉज़ पर फिर टैप करें",
      "nv.como.pagina": "पेज {n} / {total}",
    },
  });

  // ---------- iconos del HTML (SVG de 48 × 48) ----------
  const RELOJ = '<rect x="20" y="4.5" width="8" height="5" rx="1.5"/><path fill-rule="evenodd" d="M8 26 A16 16 0 1 0 40 26 A16 16 0 1 0 8 26 Z M12.5 26 A11.5 11.5 0 1 1 35.5 26 A11.5 11.5 0 1 1 12.5 26 Z"/><path d="M24 18.5 V26 L30 29.8" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>';
  // el cono de obra: tres tramos con las franjas caladas y la base (no el casco: era el icono de las vidas, que ya no existen)
  const CONO = '<path d="M22.5 6 H25.5 L28.65 15 H19.35 Z M17.95 19 H30.05 L32.15 25 H15.85 Z M14.45 29 H33.55 L36 36 H12 Z"/><rect x="7" y="36" width="34" height="5.5" rx="2.2"/>';
  const VOLVER = '<path d="M30.5 8 L14.5 24 L30.5 40 L35.5 35 L24.5 24 L35.5 13 Z"/>';
  const svg = (d, clase = "nv-ico") => `<svg class="${clase}" viewBox="0 0 48 48" fill="currentColor" aria-hidden="true" focusable="false">${d}</svg>`;

  // ---------- utilidades ----------
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const prog = (t, a, b) => clamp((t - a) / (b - a));
  const suave = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
  const salida = (k) => 1 - Math.pow(1 - clamp(k), 3);
  // cuánto está apretado el botón entre a y b (con un borde de 80 ms)
  const apriete = (t, a, b) => clamp((t - a) / 0.08) * (1 - clamp((t - b) / 0.08));

  const C = {
    fondo: "#0064D6", rejilla: "#417BEE", bloque: "#FF9B29", trazo: "#FFFFFF", amarillo: "#FFD753", tinta: "#191C41",
    claro: "#EEF5FC", falta: "rgba(255,255,255,.12)", faltaTrazo: "rgba(255,255,255,.8)", carril: "rgba(255,255,255,.06)",
    apagado: "#585682", quieto: "rgba(25,28,65,.6)",
  };
  function capsula(g, x, y, w, h, r) { // rectángulo redondeado (sin depender de roundRect)
    g.beginPath();
    g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.arcTo(x + w, y, x + w, y + r, r); g.lineTo(x + w, y + h - r);
    g.arcTo(x + w, y + h, x + w - r, y + h, r); g.lineTo(x + r, y + h); g.arcTo(x, y + h, x, y + h - r, r);
    g.lineTo(x, y + r); g.arcTo(x, y, x + r, y, r); g.closePath();
  }
  function fondo(g, w, h, paso) {
    g.fillStyle = C.fondo;
    g.fillRect(0, 0, w, h);
    g.beginPath();
    for (let x = paso; x < w; x += paso) { g.moveTo(x, 0); g.lineTo(x, h); }
    for (let y = paso; y < h; y += paso) { g.moveTo(0, y); g.lineTo(w, y); }
    g.strokeStyle = C.rejilla; g.lineWidth = 1; g.stroke();
  }
  // los iconos del HUD y de la pausa (los mismos trazos de hud.js y pausa.js, en 48 × 48) dibujados en (x, y) con lado s
  const ICO = {
    pausa: "M11 9 H21 V39 H11 Z M27 9 H37 V39 H27 Z",
    arriba: "M24 3 L39 17 H30 V24 H18 V17 H9 Z M6 35 Q24 23 42 35 Q24 47 6 35 Z M24 29.5 A5.5 5.5 0 1 0 24 40.5 A5.5 5.5 0 1 0 24 29.5 Z M24 32.8 A2.2 2.2 0 1 1 24 37.2 A2.2 2.2 0 1 1 24 32.8 Z",
    abajo: "M6 13 Q24 1 42 13 Q24 25 6 13 Z M24 7.5 A5.5 5.5 0 1 0 24 18.5 A5.5 5.5 0 1 0 24 7.5 Z M24 10.8 A2.2 2.2 0 1 1 24 15.2 A2.2 2.2 0 1 1 24 10.8 Z M18 24 H30 V31 H39 L24 45 L9 31 H18 Z",
    pista: "M24 11 C16.8 11 12 16.2 12 22.5 C12 26.8 14.8 30 17.5 32.5 L18 34.5 H30 L30.5 32.5 C33.2 30 36 26.8 36 22.5 C36 16.2 31.2 11 24 11 Z M18 37 H30 V41 H18 Z",
    solucion: "M21.5 22.5 A9.5 9.5 0 1 0 25.5 26.5 L34 18 L37.5 21.5 L41 18 L37.5 14.5 L41 11 L37 7 Z M14 34 A3 3 0 1 1 18.2 29.8 A3 3 0 1 1 14 34 Z",
    reiniciar: "M35.5 16.5 A13.5 13.5 0 1 0 37.5 28 L31.8 28 A7.8 7.8 0 1 1 30.2 19.5 L26.5 23 L40 24 L39 10.5 Z",
    continuar: "M8 10 H15 V38 H8 Z M20 10 L40 24 L20 38 Z",
  };
  const P2D = new Map();
  function icono(g, d, x, y, s, color) {
    let p = P2D.get(d);
    if (!p) { p = new Path2D(d); P2D.set(d, p); }
    g.save(); g.translate(x, y); g.scale(s / 48, s / 48); g.fillStyle = color; g.fill(p, "evenodd"); g.restore();
  }

  // ---------- piezas comunes ----------
  function caja(g, x, y, tuya = true, relleno = 1, lado = 40) {
    g.beginPath(); g.rect(x, y, lado, lado);
    if (tuya) {
      g.fillStyle = C.bloque; g.fill();
      g.setLineDash([]); g.strokeStyle = C.trazo; g.lineWidth = 3; g.stroke();
      return;
    }
    g.fillStyle = C.falta; g.fill();
    if (relleno > 0) { g.save(); g.globalAlpha *= relleno; g.fillStyle = C.bloque; g.fill(); g.restore(); }
    g.setLineDash([6, 5]); g.strokeStyle = C.faltaTrazo; g.lineWidth = 2.5; g.stroke(); g.setLineDash([]);
  }
  // el cable desde la grúa, el motón y las dos eslingas a las esquinas de arriba de la carga
  function gancho(g, cx, ytop, ancho = 15) {
    g.strokeStyle = C.trazo; g.lineWidth = 2; g.lineCap = "round";
    g.beginPath(); g.moveTo(cx, ytop - 420); g.lineTo(cx, ytop - 18); g.stroke();
    g.beginPath(); g.moveTo(cx, ytop - 9); g.lineTo(cx - ancho, ytop); g.moveTo(cx, ytop - 9); g.lineTo(cx + ancho, ytop); g.stroke();
    g.beginPath(); g.rect(cx - 7, ytop - 19, 14, 10); g.fillStyle = C.fondo; g.fill(); g.lineWidth = 2.5; g.stroke();
    g.lineCap = "butt";
  }
  function chevron(g, cx, cy, arriba, alfa) {
    if (alfa <= 0.01) return;
    g.save(); g.globalAlpha *= alfa;
    g.beginPath(); g.moveTo(cx - 9, cy + (arriba ? 5 : -5)); g.lineTo(cx, cy + (arriba ? -5 : 5)); g.lineTo(cx + 9, cy + (arriba ? 5 : -5));
    g.strokeStyle = C.amarillo; g.lineWidth = 4; g.lineCap = "round"; g.lineJoin = "round"; g.stroke();
    g.restore();
  }
  function flechaLado(g, x0, x1, y, alfa) {
    if (alfa <= 0.01) return;
    const d = Math.sign(x1 - x0) || 1;
    g.save(); g.globalAlpha *= alfa; g.strokeStyle = C.amarillo; g.fillStyle = C.amarillo; g.lineWidth = 4; g.lineCap = "round";
    g.beginPath(); g.moveTo(x0, y); g.lineTo(x1 - d * 8, y); g.stroke();
    g.beginPath(); g.moveTo(x1 + d * 2, y); g.lineTo(x1 - d * 10, y - 8); g.lineTo(x1 - d * 10, y + 8); g.closePath(); g.fill();
    g.restore();
  }
  // el dedo: entra en diagonal desde arriba a la derecha (lado = −1: desde arriba a la izquierda); la yema toca (x, y) al
  // apretar (k = 1) y se alza 16 u al soltar
  function dedo(g, x, y, k, s = 1, lado = 1) {
    g.save();
    g.translate(x + 2 * s * lado, y - 2 * s - 16 * s * (1 - k));
    g.rotate(0.5 * lado);
    g.scale(s, s);
    capsula(g, -9, -56, 18, 58, 9);
    g.fillStyle = C.claro; g.fill();
    g.strokeStyle = C.tinta; g.lineWidth = 2.5; g.stroke();
    capsula(g, -5.5, -12, 11, 10, 4); // la uña
    g.fillStyle = "rgba(25,28,65,.16)"; g.fill();
    g.beginPath(); g.moveTo(-5, -30); g.lineTo(5, -30); g.moveTo(-5, -34); g.lineTo(5, -34); // el nudillo
    g.strokeStyle = "rgba(25,28,65,.35)"; g.lineWidth = 1.5; g.stroke();
    g.restore();
  }
  // la onda de un toque (k: 0 … 1 en medio segundo)
  function onda(g, x, y, k, r0, dr) {
    if (k == null || k <= 0 || k >= 1) return;
    g.save(); g.globalAlpha *= 1 - k;
    g.beginPath(); g.arc(x, y, r0 + dr * salida(k), 0, Math.PI * 2);
    g.strokeStyle = C.amarillo; g.lineWidth = 3.5; g.stroke();
    g.restore();
  }
  // un toque completo en (x, y) a los tq s: el dedo aparece, baja, toca (con su onda), se alza y se va
  function toque(g, x, y, t, tq, s = 1, lado = 1) {
    const vis = clamp((t - (tq - 0.4)) / 0.15) * (1 - prog(t, tq + 0.35, tq + 0.5));
    if (vis <= 0.01) return;
    const k = clamp((t - (tq - 0.25)) / 0.25) * (1 - clamp((t - (tq + 0.14)) / 0.12));
    g.save(); g.globalAlpha *= vis;
    if (t >= tq) onda(g, x, y, (t - tq) / 0.5, 8 * s, 22 * s);
    dedo(g, x, y, k, s, lado);
    g.restore();
  }

  // ---------- página 1 · cómo se juega (escenas de 280 × 220, rejilla de 20) ----------
  const W1 = 280, H1 = 220, B = 40;          // un bloque = 2 × 2 celdas
  const COLX = [80, 120, 160];              // x izquierda de la carga en las columnas A, B, C (sobre las líneas)
  function carriles(g, activa) {
    COLX.forEach((x, i) => { g.fillStyle = i === activa ? "rgba(255,255,255,.12)" : C.carril; g.fillRect(x, 0, B, H1); });
  }
  // la pantalla que se toca (abajo a la derecha), con el dedo que la aprieta (k: 0 suelto … 1 apretado)
  const PX = 240, PY = 190, PR = 18;
  function pulsador(g, k) {
    const r = PR * (1 - 0.1 * k);
    g.beginPath(); g.arc(PX, PY, r, 0, Math.PI * 2);
    g.fillStyle = "rgba(255,255,255,.14)"; g.fill();
    if (k > 0) { g.save(); g.globalAlpha *= k; g.fillStyle = C.amarillo; g.fill(); g.restore(); }
    g.strokeStyle = C.trazo; g.lineWidth = 3; g.stroke();
    dedo(g, PX, PY, k);
  }
  function escenaSube(g, t) { // 1 · mantén: la carga sube
    const k = apriete(t, 0.3, 2.3);
    const y = 160 - 230 * suave(prog(t, 0.42, 2.35));
    const mueve = prog(t, 0.42, 0.6) * (1 - prog(t, 2.2, 2.35));
    g.save(); g.globalAlpha = prog(t, 0, 0.25);
    gancho(g, 140, y);
    caja(g, 120, y);
    for (let i = 0; i < 3; i++) chevron(g, 140, y + B + 14 + i * 14 + (1 - ((t * 3) % 1)) * 6, true, mueve * (0.95 - i * 0.3));
    g.restore();
    pulsador(g, k);
  }
  function escenaBaja(g, t) { // 2 · suelta: cae, cada vez más rápido
    const k = apriete(t, -1, 0.55);
    const dt = Math.max(0, t - 0.6), y = 24 + 0.5 * 420 * dt * dt, v = 420 * dt;
    g.save(); g.globalAlpha = prog(t, 0, 0.2);
    gancho(g, 140, y);
    caja(g, 120, y);
    const a = clamp(v / 160);
    for (let i = 0; i < 3; i++) chevron(g, 140, y - 26 - i * 14, false, a * (0.95 - i * 0.3));
    if (a > 0.1) { // líneas de velocidad
      g.save(); g.globalAlpha *= a * 0.7; g.strokeStyle = C.trazo; g.lineWidth = 2; g.lineCap = "round";
      const largo = 10 + 30 * a;
      g.beginPath(); g.moveTo(112, y - 6); g.lineTo(112, y - 6 - largo); g.moveTo(168, y - 6); g.lineTo(168, y - 6 - largo); g.stroke();
      g.restore();
    }
    g.restore();
    pulsador(g, k);
  }
  // 3 · toca a un lado de tu bloque: va hacia ese lado (B → A → B → C → B; el ciclo vuelve a empezar donde acaba). El dedo
  // toca justo al lado de la carga, en la columna a la que va, y entra por ese lado (no tapa la carga)
  const TOQUES = [0.45, 1.25, 2.05, 2.85], SEQ = [1, 0, 1, 2, 1];
  function escenaColumna(g, t, quieto) {
    const y = 84;
    if (quieto) { // el cuadro clave: la carga aún en la B, el dedo tocando a su izquierda y la flecha hacia allí
      const xt = COLX[0] + B / 2, yt = y + B / 2 + 6;
      carriles(g, 1);
      gancho(g, COLX[1] + B / 2, y);
      caja(g, COLX[1], y);
      flechaLado(g, COLX[1] + B / 2, xt, y + B + 18, 1);
      onda(g, xt, yt, 0.35, 8, 22);
      dedo(g, xt, yt, 1, 1, -1);
      return;
    }
    let x = COLX[SEQ[0]], mov = 0, de = 0, a = 0;
    TOQUES.forEach((tq, j) => {
      const p = suave(prog(t, tq + 0.08, tq + 0.34));
      if (p > 0) { x = lerp(COLX[SEQ[j]], COLX[SEQ[j + 1]], p); if (p < 1) { mov = Math.sin(Math.PI * p); de = SEQ[j]; a = SEQ[j + 1]; } }
    });
    const activa = COLX.reduce((m, c, i) => (Math.abs(c - x) < Math.abs(COLX[m] - x) ? i : m), 0);
    carriles(g, activa);
    gancho(g, x + B / 2, y);
    caja(g, x, y);
    if (mov > 0) flechaLado(g, COLX[de] + B / 2, COLX[a] + B / 2, y + B + 18, mov);
    TOQUES.forEach((tq, j) => toque(g, COLX[SEQ[j + 1]] + B / 2, y + B / 2 + 6, t, tq, 1, SEQ[j + 1] < SEQ[j] ? -1 : 1));
  }
  // 4 · engancha antes del plazo y baja la carga al hueco. Edificio con la azotea en y = 124 y el hueco (2 bloques) en la B.
  const AZOTEA = 124;
  function escenaEncaja(g, t) {
    const sube = suave(prog(t, 0.45, 1.05));
    const yCaja0 = lerp(76, 48, sube);                                   // tu carga sube hasta tocar el bloque (y 8–48)
    const cae = Math.max(0, t - 1.7), baja = Math.min(AZOTEA - 8, 0.5 * 790 * cae * cae);
    const encajada = t >= 1.7 && baja >= AZOTEA - 8;
    const yBloque = 8 + baja, yCaja = yCaja0 + baja;
    const unido = prog(t, 1.3, 1.55);                                    // el bloque se funde: ya es tuyo
    const a = prog(t, 0, 0.25) * (1 - prog(t, 3.9, 4.4));
    g.save(); g.globalAlpha = a;
    // el edificio: azotea con el hueco de dos bloques en la columna B (a trazos amarillos: lo que hay que llenar)
    const edificio = () => {
      g.beginPath();
      g.moveTo(64, H1 + 2); g.lineTo(64, AZOTEA); g.lineTo(120, AZOTEA); g.lineTo(120, AZOTEA + 2 * B); g.lineTo(160, AZOTEA + 2 * B);
      g.lineTo(160, AZOTEA); g.lineTo(216, AZOTEA); g.lineTo(216, H1 + 2); g.closePath();
    };
    edificio();
    g.fillStyle = "rgba(255,255,255,.10)"; g.fill();
    g.save(); g.clip(); // el rayado de sección, solo dentro del edificio
    g.beginPath(); for (let d = -H1; d < W1; d += 14) { g.moveTo(d, H1); g.lineTo(d + H1, 0); }
    g.strokeStyle = "rgba(255,255,255,.18)"; g.lineWidth = 1.5; g.stroke();
    g.restore();
    edificio();
    g.strokeStyle = C.trazo; g.lineWidth = 2.5; g.lineJoin = "round"; g.stroke();
    if (!encajada) {
      g.save(); g.setLineDash([6, 5]); g.strokeStyle = C.amarillo; g.lineWidth = 2.5;
      g.strokeRect(121.5, AZOTEA + 1.5, B - 3, 2 * B - 3); g.beginPath(); g.moveTo(121.5, AZOTEA + B); g.lineTo(158.5, AZOTEA + B); g.stroke();
      g.restore();
    }
    // la carga: el cable, tu caja y el bloque colgado (a trazos hasta que se une)
    gancho(g, 140, unido >= 1 ? yBloque : yCaja);
    caja(g, 120, yCaja);
    caja(g, 120, yBloque, unido >= 1, unido);
    if (t > 1.05 && t < 1.6) { // el contacto: la junta brilla mientras se une
      const late = 0.5 + 0.5 * Math.sin((t - 1.05) * Math.PI * 7);
      g.save(); g.globalAlpha *= 0.45 + 0.55 * late; g.strokeStyle = C.amarillo; g.lineWidth = 5; g.lineCap = "round";
      g.beginPath(); g.moveTo(122, 48); g.lineTo(158, 48); g.stroke(); g.restore();
    }
    // el plazo del bloque: un reloj que se vacía; desaparece al engancharlo
    const plazo = 1 - prog(t, 1.4, 1.65);
    if (plazo > 0) {
      const f = 1 - 0.6 * prog(t, 0, 1.4);
      g.save(); g.globalAlpha *= plazo;
      g.beginPath(); g.arc(186, 28, 11, 0, Math.PI * 2); g.fillStyle = "rgba(25,28,65,.55)"; g.fill();
      g.beginPath(); g.moveTo(186, 28); g.arc(186, 28, 11, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * f); g.closePath(); g.fillStyle = C.amarillo; g.fill();
      g.beginPath(); g.arc(186, 28, 11, 0, Math.PI * 2); g.strokeStyle = C.trazo; g.lineWidth = 2.5; g.stroke();
      g.restore();
    }
    if (encajada) { // encaja: destello del hueco, polvo en la azotea y la marca
      const te = t - (1.7 + Math.sqrt((2 * (AZOTEA - 8)) / 790));
      const fl = 1 - prog(te, 0, 0.6);
      if (fl > 0) {
        g.save(); g.globalAlpha *= fl; g.strokeStyle = C.amarillo; g.lineWidth = 8;
        g.strokeRect(118, AZOTEA - 2, B + 4, 2 * B + 4); g.restore();
        g.save(); g.globalAlpha *= fl; g.strokeStyle = C.trazo; g.lineWidth = 2.5; g.lineCap = "round";
        const d = 10 * salida(prog(te, 0, 0.4));
        g.beginPath(); g.moveTo(112 - d, AZOTEA - 4 - d * 0.4); g.lineTo(104 - d, AZOTEA - 8 - d * 0.6); g.moveTo(168 + d, AZOTEA - 4 - d * 0.4); g.lineTo(176 + d, AZOTEA - 8 - d * 0.6); g.stroke();
        g.restore();
      }
      const s = te < 0.18 ? lerp(0, 1.25, salida(te / 0.18)) : lerp(1.25, 1, salida((te - 0.18) / 0.15));
      if (s > 0) {
        g.save(); g.translate(204, 98); g.scale(s, s);
        g.beginPath(); g.arc(0, 0, 14, 0, Math.PI * 2); g.fillStyle = C.amarillo; g.fill(); g.strokeStyle = C.tinta; g.lineWidth = 3; g.stroke();
        g.beginPath(); g.moveTo(-6.5, 0.5); g.lineTo(-2, 5); g.lineTo(7, -5); g.strokeStyle = C.tinta; g.lineWidth = 3.5; g.lineCap = "round"; g.lineJoin = "round"; g.stroke();
        g.restore();
      }
    }
    g.restore();
    pulsador(g, apriete(t, 0.35, 1.62));
  }

  // ---------- páginas 2 y 3 (escenas de 240 × 150, rejilla de 15, bloque de 30) ----------
  const W2 = 240, H2 = 150, b = 30, COL2 = [75, 105, 135];
  // el mapa de un nivel: el edificio abajo con el hueco de dos bloques en la B, tu carga colgada encima y tres bloques más
  // arriba (a trazos: aún no son tuyos). «arriba» es la y del mapa en el borde de arriba de la vista: 0 abajo del todo, CIMA
  // lo más alto
  const COLGADOS = [[0, -60], [2, -170], [1, -290]];
  const CIMA = -330;
  function mundo(g, arriba, bob = 0) {
    g.save(); g.translate(0, -arriba);
    const obra = () => {
      g.beginPath();
      g.moveTo(45, 420); g.lineTo(45, 100); g.lineTo(105, 100); g.lineTo(105, 160); g.lineTo(135, 160); g.lineTo(135, 100);
      g.lineTo(195, 100); g.lineTo(195, 420); g.closePath();
    };
    obra();
    g.fillStyle = "rgba(255,255,255,.10)"; g.fill();
    g.save(); g.clip();
    g.beginPath(); for (let d = -300; d < 220; d += 12) { g.moveTo(d, 420); g.lineTo(d + 320, 100); }
    g.strokeStyle = "rgba(255,255,255,.16)"; g.lineWidth = 1.2; g.stroke();
    g.restore();
    obra();
    g.strokeStyle = C.trazo; g.lineWidth = 2; g.lineJoin = "round"; g.stroke();
    g.save(); g.setLineDash([5, 4]); g.strokeStyle = C.amarillo; g.lineWidth = 2; g.strokeRect(106.5, 101.5, b - 3, 2 * b - 3); g.restore();
    for (const [c, y] of COLGADOS) caja(g, COL2[c], y, false, 0, b);
    const y = 40 + bob;
    gancho(g, COL2[1] + b / 2, y, 11);
    caja(g, COL2[1], y, true, 1, b);
    g.restore();
  }
  // las esquinas del visor de la cámara
  function visor(g, a) {
    if (a <= 0.01) return;
    const m = 7, l = 15;
    g.save(); g.globalAlpha *= a; g.strokeStyle = C.amarillo; g.lineWidth = 3; g.lineCap = "round"; g.lineJoin = "round";
    g.beginPath();
    g.moveTo(m, m + l); g.lineTo(m, m); g.lineTo(m + l, m);
    g.moveTo(W2 - m - l, m); g.lineTo(W2 - m, m); g.lineTo(W2 - m, m + l);
    g.moveTo(W2 - m, H2 - m - l); g.lineTo(W2 - m, H2 - m); g.lineTo(W2 - m - l, H2 - m);
    g.moveTo(m + l, H2 - m); g.lineTo(m, H2 - m); g.lineTo(m, H2 - m - l);
    g.stroke(); g.restore();
  }
  // mirar del HUD (a la derecha): arriba y abajo. activo: 1 / −1, el que luce en amarillo (los dos en tinta llena); apagado:
  // 1 / −1, el que ya no puede ir más allá (lila)
  function mirar(g, x, y, activo, apagado, late = 1) {
    [[1, y, ICO.arriba], [-1, y + 40, ICO.abajo]].forEach(([d, yy, forma]) => {
      capsula(g, x, yy, 30, 34, 6);
      g.fillStyle = activo ? C.tinta : C.quieto; g.fill();
      if (activo === d && apagado !== d) { g.save(); g.globalAlpha *= 0.3 + 0.7 * late; g.strokeStyle = C.amarillo; g.lineWidth = 3; g.stroke(); g.restore(); }
      icono(g, forma, x + 3, yy + 5, 24, apagado === d ? C.apagado : activo === d ? C.amarillo : C.claro);
    });
  }
  function escenaRecorrido(g, t, quieto) { // antes de cada nivel: la cámara sube hasta lo más alto, espera y vuelve abajo
    let arriba = 0, dir = 0;
    if (quieto) { arriba = CIMA * 0.55; dir = 1; }
    else if (t >= 0.4 && t < 2.0) { arriba = CIMA * suave(prog(t, 0.4, 2.0)); dir = 1; }
    else if (t >= 2.0 && t < 2.6) { arriba = CIMA; dir = 1; }
    else if (t >= 2.6 && t < 3.5) { arriba = CIMA * (1 - suave(prog(t, 2.6, 3.5))); dir = -1; }
    mundo(g, arriba);
    visor(g, dir ? 1 : 0.4);
    mirar(g, 196, 48, dir, 0, quieto ? 1 : 0.5 + 0.5 * Math.cos(t * Math.PI * 2 * 1.1));
  }
  function escenaOjito(g, t, quieto) { // mantén el ojo de arriba: la vista sube… y se para: no hay más arriba. Luego, abajo
    const kA = quieto ? 1 : apriete(t, 0.3, 1.9), kB = quieto ? 0 : apriete(t, 2.3, 3.4);
    const arriba = quieto ? CIMA : CIMA * suave(prog(t, 0.4, 1.5)) * (1 - suave(prog(t, 2.4, 3.3)));
    const enCima = arriba <= CIMA + 0.5, enFondo = arriba >= -0.5;
    mundo(g, arriba);
    if (!quieto && t > 1.5 && t < 1.85) { // el tope: un golpe de luz en el borde de arriba
      g.save(); g.globalAlpha = 0.85 * (1 - prog(t, 1.5, 1.85)); g.fillStyle = C.amarillo; g.fillRect(0, 0, W2, 5); g.restore();
    }
    mirar(g, 196, 48, kA > 0.5 ? 1 : kB > 0.5 ? -1 : 0, enCima ? 1 : enFondo ? -1 : 0);
    const enA = quieto || t < 2.1;
    dedo(g, 211, enA ? 66 : 106, enA ? kA : kB, 0.75);
  }
  // el plano: la figura a trazos y, en naranja, dónde debe quedar tu bloque (con su marco que late y la flechita)
  const FIGURA = [[0, 0], [1, 0], [1, 1], [2, 1]], TUYO = [1, 1];
  function escenaPlano(g, t, quieto) {
    const lado = 36, x0 = 66, y0 = 26, late = quieto ? 1 : 0.5 + 0.5 * Math.sin((t * Math.PI * 2) / 1.25);
    for (const [c, f] of FIGURA) {
      const x = x0 + c * lado, y = y0 + f * lado;
      g.beginPath(); g.rect(x, y, lado, lado);
      if (c === TUYO[0] && f === TUYO[1]) { g.fillStyle = C.bloque; g.fill(); g.strokeStyle = C.trazo; g.lineWidth = 3; g.stroke(); }
      else { g.fillStyle = C.falta; g.fill(); g.setLineDash([6, 5]); g.strokeStyle = C.faltaTrazo; g.lineWidth = 2.5; g.stroke(); g.setLineDash([]); }
    }
    const x = x0 + TUYO[0] * lado, y = y0 + TUYO[1] * lado, cx = x + lado / 2;
    g.save(); g.globalAlpha = 0.25 + 0.75 * late; g.strokeStyle = C.amarillo; g.lineWidth = 4; g.strokeRect(x - 5, y - 5, lado + 10, lado + 10); g.restore();
    const fy = y + lado + 16 + (quieto ? 0 : 3 * Math.sin((t * Math.PI * 2) / 1.25));
    g.beginPath(); g.moveTo(cx, fy - 9); g.lineTo(cx - 9, fy + 3); g.lineTo(cx + 9, fy + 3); g.closePath();
    g.fillStyle = C.amarillo; g.fill(); g.strokeStyle = C.tinta; g.lineWidth = 2; g.stroke();
  }
  // la banda del HUD: nivel, tiempo y puntos arriba a la izquierda y la pausa en su esquina. luz: la pieza que luce (0 nivel,
  // 1 tiempo, 2 puntos, 3 pausa, 4 todas, −1 ninguna)
  const PIEZAS = [[12, 34], [52, 40], [98, 50], [204, 24]];
  function banda(g, luz, tiempo, puntos) {
    g.save();
    g.font = '400 13px "Black Ops One", "Russo One", sans-serif'; g.textAlign = "center"; g.textBaseline = "middle";
    ["3/10", tiempo, String(puntos), null].forEach((txt, i) => {
      const [x, w] = PIEZAS[i];
      capsula(g, x, 10, w, 24, 6); g.fillStyle = C.tinta; g.fill();
      if (luz === i || luz === 4) { g.strokeStyle = C.amarillo; g.lineWidth = 2.5; g.stroke(); }
      if (txt) { g.fillStyle = C.claro; g.fillText(txt, x + w / 2, 22.5); }
      else icono(g, ICO.pausa, x + 3, 13, 18, luz === i ? C.amarillo : C.claro);
    });
    g.restore();
  }
  function escenaHud(g, t, quieto) {
    mundo(g, -10);
    const luz = quieto ? 4 : Math.floor((t % 3.2) / 0.8);
    banda(g, luz, `0:${String(42 + Math.floor(t)).padStart(2, "0")}`, 1200);
    if (luz >= 0 && luz < 4) { // la flechita bajo la pieza que luce
      const [x, w] = PIEZAS[luz], cx = x + w / 2, y = 44 + 2 * Math.sin(t * Math.PI * 2 * 1.25);
      g.beginPath(); g.moveTo(cx, y - 6); g.lineTo(cx - 8, y + 5); g.lineTo(cx + 8, y + 5); g.closePath();
      g.fillStyle = C.amarillo; g.fill(); g.strokeStyle = C.tinta; g.lineWidth = 2; g.stroke();
    }
  }
  // la pausa abierta (en chico): el velo, el plano con tu bloque en naranja y la pila: detrás pista y solución, delante
  // reiniciar y continuar. La banda del HUD se pinta después: queda encima del velo, como en la pausa de verdad
  function boton(g, x, y, w, h, forma, color, delante, luz = 0) {
    capsula(g, x, y, w, h, 7); g.fillStyle = delante ? C.tinta : "rgba(25,28,65,.85)"; g.fill();
    if (luz > 0) { g.save(); g.globalAlpha *= luz; g.strokeStyle = C.amarillo; g.lineWidth = 2.5; g.stroke(); g.restore(); }
    const s = h - 10;
    icono(g, forma, x + (w - s) / 2, y + 5, s, color);
  }
  function pausaAbierta(g, a, pista = 0) {
    if (a <= 0.01) return;
    g.save(); g.globalAlpha *= a;
    g.fillStyle = "rgba(25,28,65,.62)"; g.fillRect(0, 0, W2, H2);
    const px = 16, py = 46, lado = 84;
    g.fillStyle = C.fondo; g.fillRect(px, py, lado, lado);
    g.beginPath();
    for (let v = 12; v < lado; v += 12) { g.moveTo(px + v, py); g.lineTo(px + v, py + lado); g.moveTo(px, py + v); g.lineTo(px + lado, py + v); }
    g.strokeStyle = C.rejilla; g.lineWidth = 1; g.stroke();
    g.strokeStyle = C.trazo; g.lineWidth = 2; g.strokeRect(px + 1, py + 1, lado - 2, lado - 2);
    const l = 18, fx = px + (lado - 3 * l) / 2, fy = py + (lado - 2 * l) / 2;
    for (const [c, f] of FIGURA) {
      const x = fx + c * l, y = fy + f * l;
      g.beginPath(); g.rect(x, y, l, l);
      if (c === TUYO[0] && f === TUYO[1]) { g.fillStyle = C.bloque; g.fill(); g.strokeStyle = C.trazo; g.lineWidth = 2; g.stroke(); }
      else { g.fillStyle = C.falta; g.fill(); g.setLineDash([4, 3]); g.strokeStyle = C.faltaTrazo; g.lineWidth = 1.5; g.stroke(); g.setLineDash([]); }
    }
    boton(g, 116, 50, 50, 30, ICO.pista, pista > 0 ? C.amarillo : C.claro, false, pista);
    boton(g, 174, 50, 50, 30, ICO.solucion, C.claro, false);
    boton(g, 108, 88, 56, 40, ICO.reiniciar, C.claro, true);
    boton(g, 170, 88, 62, 40, ICO.continuar, C.claro, true);
    g.restore();
  }
  // la ficha del coste: una pastilla amarilla con lo que se descuenta
  function ficha(g, cx, cy, txt, alfa) {
    if (alfa <= 0.01) return;
    g.save(); g.globalAlpha *= alfa;
    g.font = '400 12px "Black Ops One", "Russo One", sans-serif'; g.textAlign = "center"; g.textBaseline = "middle";
    const w = g.measureText(txt).width + 14;
    capsula(g, cx - w / 2, cy - 9, w, 18, 9); g.fillStyle = C.amarillo; g.fill(); g.strokeStyle = C.tinta; g.lineWidth = 2; g.stroke();
    g.fillStyle = C.tinta; g.fillText(txt, cx, cy + 0.5);
    g.restore();
  }
  function escenaPausa(g, t, quieto) { // tocar la pausa abre el plano; pedir una pista cuesta puntos
    const a = quieto ? 1 : prog(t, 0.5, 0.75) * (1 - prog(t, 3.5, 3.8));
    const pide = quieto ? 1 : prog(t, 1.75, 1.9);
    mundo(g, -10);
    pausaAbierta(g, a, pide);
    banda(g, quieto ? 2 : t < 0.6 ? 3 : pide > 0 && t < 2.8 ? 2 : -1, "0:42", pide >= 1 ? 1050 : 1200);
    if (quieto) { ficha(g, 121, 47, "−150", 1); dedo(g, 141, 66, 1, 0.75); return; }
    if (t > 1.75 && t < 2.8) { const k = salida(prog(t, 1.75, 2.5)); ficha(g, lerp(141, 123, k), lerp(50, 44, k), "−150", 1 - prog(t, 2.45, 2.8)); }
    toque(g, 216, 22, t, 0.35, 0.75);
    toque(g, 141, 66, t, 1.65, 0.75);
  }
  function escenaSeguir(g, t, quieto) { // para seguir: tocar fuera (o la pausa otra vez) y la obra sigue
    // abierta → toque fuera: se cierra → pausa: se abre → pausa otra vez: se cierra → pausa: se abre (y vuelve a empezar)
    const a = quieto ? 1 : clamp(1 - prog(t, 0.5, 0.75) + prog(t, 1.65, 1.9) - prog(t, 2.35, 2.6) + prog(t, 3.25, 3.5));
    const corre = quieto ? 0 : prog(t, 0.75, 0.95) * (1 - prog(t, 1.55, 1.65)) + prog(t, 2.6, 2.8) * (1 - prog(t, 3.15, 3.25));
    mundo(g, -10, -6 * Math.sin((t * Math.PI * 2) / 0.9) * corre);
    pausaAbierta(g, a);
    banda(g, -1, "0:42", 1200);
    // «fuera»: abajo a la derecha, bajo la pila (el dedo entra por ese lado y no tapa el plano)
    if (quieto) { onda(g, 226, 141, 0.35, 6, 16); dedo(g, 226, 141, 1, 0.75); return; }
    toque(g, 226, 141, t, 0.45, 0.75);
    toque(g, 216, 22, t, 1.6, 0.75);
    toque(g, 216, 22, t, 2.3, 0.75);
    toque(g, 216, 22, t, 3.2, 0.75);
  }

  // ---------- las páginas ----------
  const PAGINAS = [
    { titulo: "como.titulo", tipo: "rejilla", nota: "como.plazo", escenas: [
      { L: 2.6, quieto: 1.3, pintar: escenaSube, clave: "como.mantener" },
      { L: 2.0, quieto: 1.25, pintar: escenaBaja, clave: "como.soltar" },
      { L: 3.5, quieto: 0.7, pintar: escenaColumna, clave: "como.toque" },
      { L: 4.4, quieto: 3.0, pintar: escenaEncaja, clave: "como.figura" },
    ] },
    { titulo: "nv.como.obra", tipo: "lista", obra: true, sub: "nv.como.planea", cierre: "nv.como.orden", escenas: [
      { L: 4.2, pintar: escenaRecorrido, clave: "nv.como.recorrido" },
      { L: 3.8, pintar: escenaOjito, clave: "nv.como.ojito" },
      { L: 2.5, pintar: escenaPlano, clave: "nv.como.plano" },
    ] },
    { titulo: "nv.como.partida", tipo: "lista", escenas: [
      { L: 3.2, pintar: escenaHud, clave: "nv.como.hud" },
      { L: 3.8, pintar: escenaPausa, clave: "nv.como.pausa" },
      { L: 3.85, pintar: escenaSeguir, clave: "nv.como.seguir" },
    ] },
  ];
  const ULTIMA = PAGINAS.length - 1;
  const CASILLAS = [[40, 208], [376, 208], [40, 544], [376, 544]];

  function pintarEscena(cv, pag, i, t, memo) {
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.round(r.width * dpr)), alto = Math.max(1, Math.round(r.height * dpr));
    if (cv.width !== w || cv.height !== alto) { cv.width = w; cv.height = alto; memo.clave = ""; }
    if (t == null) { const clave = `${w}x${alto}`; if (memo.clave === clave) return; memo.clave = clave; } // quieta: una vez
    const p = PAGINAS[pag], e = p.escenas[i], grande = p.tipo === "rejilla";
    const EW = grande ? W1 : W2, EH = grande ? H1 : H2;
    const g = cv.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.clearRect(0, 0, w, alto);
    g.setTransform(w / EW, 0, 0, alto / EH, 0, 0);
    fondo(g, EW, EH, grande ? 20 : 15);
    if (grande) e.pintar(g, t == null ? e.quieto : t, t == null);
    else e.pintar(g, t == null ? 0 : t, t == null);
  }

  // ---------- el HTML ----------
  const paginaDe = (capa) => clamp(Math.round(Number(capa && capa.nvPagina) || 0), 0, ULTIMA);
  function html(h, capa) {
    const t = h.t, esc = h.esc, actual = paginaDe(capa), ultima = actual === ULTIMA;
    const vineta = (p, e, i) => { // el número de paso, solo en la página 1 (las demás no son pasos y la cifra taparía el HUD)
      const num = p.tipo === "rejilla" ? `<span class="nv-co-num">${esc(h.num(i + 1))}</span>` : "";
      const plano = `<div class="nv-co-plano" aria-hidden="true"><canvas></canvas><div class="nv-co-atm nv-co-luz"></div><div class="nv-co-atm nv-co-vineta"></div>${num}</div>`;
      const sitio = p.tipo === "rejilla" ? ` style="left:${CASILLAS[i][0]}px; top:${CASILLAS[i][1]}px; --i:${i}"` : ` style="--i:${i}"`;
      return `<li class="${p.tipo === "rejilla" ? "nv-co-paso" : "nv-co-fila"}"${sitio}>${plano}<p class="nv-co-texto">${esc(t(e.clave))}</p></li>`;
    };
    const paginas = PAGINAS.map((p, n) => `
      <section class="nv-co-pagina nv-co-pagina-${n}${p.obra ? " is-obra" : ""}" data-pagina="${n}" aria-labelledby="nv-co-titulo-${n}"${n === actual ? "" : " hidden"}>
        <h2 class="nv-co-titulo" id="nv-co-titulo-${n}">${p.obra ? svg(CONO, "nv-ico nv-co-cono") : ""}<span>${esc(t(p.titulo))}</span></h2>
        ${p.sub ? `<p class="nv-co-sub">${esc(t(p.sub))}</p>` : ""}
        <ol class="${p.tipo === "rejilla" ? "nv-co-pasos" : "nv-co-lista"}">${p.escenas.map((e, i) => vineta(p, e, i)).join("")}</ol>
        ${p.nota ? `<p class="nv-co-nota">${svg(RELOJ)}<span>${esc(t(p.nota))}</span></p>` : ""}
        ${p.cierre ? `<p class="nv-co-orden">${svg(CONO)}<span>${esc(t(p.cierre))}</span></p>` : ""}
      </section>`).join("");
    const puntos = PAGINAS.map((_, n) => `<i${n === actual ? ' class="is-activo"' : ""}></i>`).join("");
    return `
    <div class="nv-pantalla nv-como${actual > 0 ? " con-volver" : ""}" data-ui role="dialog" aria-modal="true" aria-labelledby="nv-co-titulo-${actual}">
      <div class="nv-co-velo" aria-hidden="true"></div>
      ${paginas}
      <div class="nv-co-puntos" role="img" aria-label="${esc(t("nv.como.pagina", { n: actual + 1, total: PAGINAS.length }))}">${puntos}</div>
      <button type="button" class="nv-co-volver" data-accion="nv-como-anterior" data-sonido="pestana" aria-label="${esc(t("comun.volver"))}"${actual > 0 ? "" : " hidden"}>${svg(VOLVER)}</button>
      <button type="button" class="nv-co-listo" data-accion="nv-como-siguiente" data-sonido="${ultima ? "cerrar" : "pestana"}" data-foco><span class="nv-co-listo-texto">${esc(t(ultima ? "como.entendido" : "comun.siguiente"))}</span></button>
    </div>`;
  }

  // ---------- montar: medidas del texto, páginas y gestos ----------
  const ESTADO = new WeakMap();
  const abierta = (h) => !!(h.E.capa && h.E.capa.tipo === "como");
  const memosNuevos = () => PAGINAS.map((p) => p.escenas.map(() => ({})));

  // achica la letra hasta que quepa: en una línea, hasta «ancho»; en un bloque de alto fijo, dentro de su caja. Lo oculto (otra
  // página) no se mide: se mide al enseñarlo
  function encoger(el, { ancho = 0, min = 14 } = {}) {
    if (!el || !el.getClientRects().length) return;
    el.style.fontSize = "";
    let f = parseFloat(getComputedStyle(el).fontSize) || 20;
    const cabe = () => (ancho ? el.scrollWidth <= ancho + 0.5 : el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1);
    while (f > min && !cabe()) { f -= 1; el.style.fontSize = f + "px"; }
  }
  function medir(el, pag) {
    const p = el.isConnected && el.querySelector(`.nv-co-pagina[data-pagina="${pag}"]`);
    if (!p) return;
    encoger(p.querySelector(".nv-co-titulo span"), { ancho: PAGINAS[pag].obra ? 556 : 640, min: 26 });
    encoger(p.querySelector(".nv-co-sub"), { min: 16 });
    p.querySelectorAll(".nv-co-texto").forEach((x) => encoger(x, { min: 14 }));
    encoger(p.querySelector(".nv-co-nota"), { min: 14 });
    encoger(p.querySelector(".nv-co-orden"), { min: 16 });
    encoger(el.querySelector(".nv-co-listo-texto"), { ancho: pag > 0 ? 440 : 560, min: 22 });
  }

  // a otra página: se enseña (sus viñetas entran animadas y empiezan de cero), cambian los puntos, el botón grande y el de volver
  function irPagina(el, h, capa, pag) {
    const s = ESTADO.get(el);
    pag = clamp(pag, 0, ULTIMA);
    if (!s || pag === s.pagina) return false;
    s.pagina = pag; s.t0 = null; s.memos = memosNuevos();
    if (capa) capa.nvPagina = pag;
    const t = h.t, ultima = pag === ULTIMA;
    el.querySelectorAll(".nv-co-pagina").forEach((x) => { x.hidden = Number(x.dataset.pagina) !== pag; });
    el.querySelectorAll(".nv-co-puntos i").forEach((x, i) => x.classList.toggle("is-activo", i === pag));
    const puntos = el.querySelector(".nv-co-puntos");
    if (puntos) puntos.setAttribute("aria-label", t("nv.como.pagina", { n: pag + 1, total: PAGINAS.length }));
    el.setAttribute("aria-labelledby", `nv-co-titulo-${pag}`);
    el.classList.toggle("con-volver", pag > 0);
    const volver = el.querySelector(".nv-co-volver"), listo = el.querySelector(".nv-co-listo");
    const enVolver = !!volver && document.activeElement === volver;
    if (volver) volver.hidden = pag === 0;
    if (listo) {
      listo.dataset.sonido = ultima ? "cerrar" : "pestana";
      const txt = listo.querySelector(".nv-co-listo-texto");
      if (txt) txt.textContent = t(ultima ? "como.entendido" : "comun.siguiente");
    }
    medir(el, pag);
    // el foco sigue en «volver» mientras se pueda volver; si no, va al botón grande
    if (listo && !(enVolver && pag > 0)) { try { listo.focus({ preventScroll: true }); } catch (e) { listo.focus(); } }
    h.decir(t(PAGINAS[pag].titulo));
    return true;
  }

  function montar(el, h, capa) {
    const c = capa || h.E.capa || {};
    const s = { t0: null, pagina: paginaDe(c), memos: memosNuevos(), quieto: h.sinMovimiento() };
    ESTADO.set(el, s);
    if (s.quieto) el.classList.add("is-quieta");
    medir(el, s.pagina);
    // con la letra ya cargada (la del idioma puede llegar después: chino, hindi), se mide otra vez y las viñetas quietas se repintan
    const remedir = () => { if (ESTADO.get(el) !== s) return; medir(el, s.pagina); s.memos = memosNuevos(); };
    const fuentes = document.fonts || null;
    if (fuentes && fuentes.ready) fuentes.ready.then(remedir).catch(() => null);
    if (fuentes && fuentes.addEventListener) fuentes.addEventListener("loadingdone", remedir);
    // deslizar en horizontal pasa de página; ← → también
    let inicio = null;
    const alBajar = (e) => { inicio = e.isPrimary === false ? null : { x: e.clientX, y: e.clientY, id: e.pointerId }; };
    const alSoltar = (e) => {
      if (!inicio || e.pointerId !== inicio.id) return;
      const r = el.getBoundingClientRect(), escala = r.width / 720 || 1;
      const dx = (e.clientX - inicio.x) / escala, dy = (e.clientY - inicio.y) / escala;
      inicio = null;
      if (!abierta(h) || h.ocupado()) return;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.3 && irPagina(el, h, c, s.pagina + (dx < 0 ? 1 : -1))) h.sonar("pestana");
    };
    const alCancelar = () => { inicio = null; };
    const alTecla = (e) => {
      if ((e.key !== "ArrowLeft" && e.key !== "ArrowRight") || e.metaKey || e.ctrlKey || e.altKey || !abierta(h) || h.ocupado() || !el.isConnected) return;
      e.preventDefault();
      if (irPagina(el, h, c, s.pagina + (e.key === "ArrowRight" ? 1 : -1))) h.sonar("pestana");
    };
    el.addEventListener("pointerdown", alBajar);
    el.addEventListener("pointerup", alSoltar);
    el.addEventListener("pointercancel", alCancelar);
    addEventListener("keydown", alTecla);
    return () => {
      el.removeEventListener("pointerdown", alBajar);
      el.removeEventListener("pointerup", alSoltar);
      el.removeEventListener("pointercancel", alCancelar);
      removeEventListener("keydown", alTecla);
      if (fuentes && fuentes.removeEventListener) fuentes.removeEventListener("loadingdone", remedir);
      ESTADO.delete(el);
    };
  }

  function cuadro(el, h, ahora) {
    const s = ESTADO.get(el);
    if (!s) return;
    const quieto = h.sinMovimiento();
    if (quieto !== s.quieto) { s.quieto = quieto; el.classList.toggle("is-quieta", quieto); s.memos = memosNuevos(); }
    if (s.t0 == null) s.t0 = ahora;
    const t = (ahora - s.t0) / 1000, pag = s.pagina, p = PAGINAS[pag];
    const caja = el.querySelector(`.nv-co-pagina[data-pagina="${pag}"]`);
    if (!caja) return;
    caja.querySelectorAll(".nv-co-plano canvas").forEach((cv, i) => {
      const e = p.escenas[i];
      if (!e) return;
      try { pintarEscena(cv, pag, i, quieto ? null : (((t - i * 0.2) % e.L) + e.L) % e.L, s.memos[pag][i]); }
      catch (x) { if (!s.fallo) { s.fallo = true; console.error("ui/nueva/como · escena", x); } }
    });
  }

  // Esc y el gesto atrás (ui.js): se cierra sin seguir a jugar (eso es solo de «¡Entendido!»)
  function atras(h) {
    if (!abierta(h)) return;
    h.sonar("atras");
    h.cerrarCapa();
  }
  // cerrar con «¡Entendido!»: si se abrió desde Aventura la primera vez (capa.luego = "jugar"), sigue a jugar. ui.js iguala el
  // historial al cerrar (su vuelta atrás se espera sola si llega después)
  function entendido(h) {
    const luego = h.E.capa && h.E.capa.luego;
    h.cerrarCapa();
    if (luego) setTimeout(() => h.accion(luego), 0);
  }

  N.capas.como = { html, montar, cuadro, atras };
  // el botón grande: «Siguiente» pasa de página; en la última, «¡Entendido!»
  N.acciones["nv-como-siguiente"] = (valor, el, h) => {
    if (!abierta(h)) return;
    const raiz = el && el.closest(".nv-como"), s = raiz && ESTADO.get(raiz);
    if (s && s.pagina < ULTIMA) { irPagina(raiz, h, h.E.capa, s.pagina + 1); return; }
    entendido(h);
  };
  N.acciones["nv-como-anterior"] = (valor, el, h) => {
    const raiz = el && el.closest(".nv-como"), s = raiz && ESTADO.get(raiz);
    if (abierta(h) && s) irPagina(raiz, h, h.E.capa, s.pagina - 1);
  };
  // «?» de la pausa: el tutorial encima de la pausa (la partida sigue en pausa); al cerrarlo, la pausa vuelve con el foco en «?»
  N.acciones["nv-como-pausa"] = (valor, el, h) => {
    if (!h.E.capa || h.E.capa.tipo !== "pausa" || h.ocupado()) return;
    h.abrirCapa({ tipo: "como", volver: h.E.capa, focoVolver: '[data-accion="nv-como-pausa"]' });
  };
  // el cierre de antes, por si algo aún lo llama
  N.acciones["nv-como-cerrar"] = (valor, el, h) => { if (abierta(h)) entendido(h); };
})();
