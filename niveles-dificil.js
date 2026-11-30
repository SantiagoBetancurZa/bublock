// niveles-dificil.js · Slapjam #3 · rama edificio · sección dificil (10 niveles).
// Mismo formato que niveles.js: figura = el hueco del edificio (col 0–2, dy desde la azotea en u, h = 160, tipo = una forma de formas.js;
// las dos mitades de una pareja comparten celda); masas = los bloques colgados (col, y0 = su borde de arriba al empezar, en u; negativo =
// encima de la pantalla); tiempo = segundos por bloque desde que asoma. Formas de esta sección: ■ ◣ ◥ ◢ ◤ ◠.
// Columnas A, B, C; filas 1 (azotea) a 4. «Toque» = pulsación corta (cambia de carril); «sube» = mantener; «cae» = soltar.
// Cada nivel lo gana tools/resolver.mjs en estricto (sin roces) y también con el 60 % del tiempo por bloque.
window.NIVELES_SECCIONES = window.NIVELES_SECCIONES || {};
window.NIVELES_SECCIONES.dificil = [
  // 1 · Velero (7 piezas, 22 s por bloque). Idea: presenta el ◤, el espejo del ◥; los dos se pegan a los lados de tu caja y ofrecen
  //     su cara de arriba para apilar. Sin trampas.
  //     Solución: empiezas en B3. Toque a A: el ◤ que cuelga en B se pega a tu derecha (C3). Toque de vuelta a B: el ◥ de A se pega a tu
  //     izquierda (A3). Sube recto: C2, B2 y A2 se apilan sobre esa fila, luego el mástil B1 y la vela ◣ en C1.
  {
    "figura": [{"col": 1, "dy": 0, "h": 160}, {"col": 2, "dy": 0, "h": 160, "tipo": "tri"}, {"col": 0, "dy": 160, "h": 160}, {"col": 1, "dy": 160, "h": 160}, {"col": 2, "dy": 160, "h": 160}, {"col": 0, "dy": 320, "h": 160, "tipo": "tri2"}, {"col": 1, "dy": 320, "h": 160}, {"col": 2, "dy": 320, "h": 160, "tipo": "tri4"}],
    "masas": [{"col": 1, "h": 160, "y0": 340, "tipo": "tri4"}, {"col": 0, "h": 160, "y0": -200, "tipo": "tri2"}, {"col": 2, "h": 160, "y0": -560}, {"col": 1, "h": 160, "y0": -880}, {"col": 0, "h": 160, "y0": -1200}, {"col": 1, "h": 160, "y0": -1700}, {"col": 2, "h": 160, "y0": -1760, "tipo": "tri"}],
    "tiempo": 22
  },
  // 2 · Faro (7 piezas, 25 s). Idea: presenta el domo: solo tiene cara de abajo, no se pega de lado y corona la torre al final. Sin trampas.
  //     Solución: empiezas en B4 y no cambias de carril, solo subes. Las cajas de A y C se pegan a tus lados (A4, C4), otra se apila encima (B3),
  //     el ◢ se apila sobre A4 (A3) y el ◣ sobre C4 (C3); luego B2 y el domo en B1.
  {
    "figura": [{"col": 1, "dy": 0, "h": 160, "tipo": "domo"}, {"col": 1, "dy": 160, "h": 160}, {"col": 0, "dy": 320, "h": 160, "tipo": "tri3"}, {"col": 1, "dy": 320, "h": 160}, {"col": 2, "dy": 320, "h": 160, "tipo": "tri"}, {"col": 0, "dy": 480, "h": 160}, {"col": 1, "dy": 480, "h": 160}, {"col": 2, "dy": 480, "h": 160}],
    "masas": [{"col": 0, "h": 160, "y0": 520}, {"col": 2, "h": 160, "y0": 220}, {"col": 1, "h": 160, "y0": -300}, {"col": 0, "h": 160, "y0": -600, "tipo": "tri3"}, {"col": 2, "h": 160, "y0": -900, "tipo": "tri"}, {"col": 1, "h": 160, "y0": -1440}, {"col": 1, "h": 160, "y0": -2100, "tipo": "domo"}],
    "tiempo": 25
  },
  // 3 · Portal (8 piezas, 25 s). Idea: los dos cubos del dintel se arman al revés. El de la izquierda subiendo (◢ y luego el ◤ anida
  //     encima); el de la derecha cayendo (primero el ◥ debajo, luego el ◣ sube a casarse con él). Las piezas de C pasan a dos columnas.
  //     Solución: empiezas en A3; toque a A y sube. El ◢ queda en A2 y el ◤ anida con él; una caja encima (A1). Las cajas de B y C se pegan
  //     de lado (B1, C1). Ahora cae: el ◥ de C queda bajo C1, el ◣ sube a cerrar el cubo C2 y la última caja de C queda debajo (C3).
  {
    "figura": [{"col": 0, "dy": 0, "h": 160}, {"col": 1, "dy": 0, "h": 160}, {"col": 2, "dy": 0, "h": 160}, {"col": 0, "dy": 160, "h": 160, "tipo": "tri3"}, {"col": 0, "dy": 160, "h": 160, "tipo": "tri4"}, {"col": 2, "dy": 160, "h": 160, "tipo": "tri"}, {"col": 2, "dy": 160, "h": 160, "tipo": "tri2"}, {"col": 0, "dy": 320, "h": 160}, {"col": 2, "dy": 320, "h": 160}],
    "masas": [{"col": 0, "h": 160, "y0": 400, "tipo": "tri3"}, {"col": 0, "h": 160, "y0": -60, "tipo": "tri4"}, {"col": 0, "h": 160, "y0": -760}, {"col": 1, "h": 160, "y0": -800}, {"col": 2, "h": 160, "y0": -840}, {"col": 2, "h": 160, "y0": -240, "tipo": "tri2"}, {"col": 2, "h": 160, "y0": 200, "tipo": "tri"}, {"col": 2, "h": 160, "y0": 580}],
    "tiempo": 25
  },
  // 4 · Árbol (7 piezas, 30 s). Idea: la pendiente. Un ◢ o un ◣ suelto no tiene cara de arriba: lo que baja por su carril se sienta en él,
  //     una fila más arriba. Por eso la primera rama de cada lado tiene que bajar hasta la fila 3 antes de pegarse (el goloso la pega en la 2).
  //     Solución: empiezas en B4; sube y apila el tronco (B3, B2). Sigue subiendo hasta que el primer ◢ de A quede a la altura de B3 y
  //     mantente ahí: se pega en A3. El segundo ◢ se sienta en su pendiente y se pega en A2. Igual con los ◣ de C (C3 y C2). El domo, en B1.
  {
    "figura": [{"col": 1, "dy": 0, "h": 160, "tipo": "domo"}, {"col": 0, "dy": 160, "h": 160, "tipo": "tri3"}, {"col": 1, "dy": 160, "h": 160}, {"col": 2, "dy": 160, "h": 160, "tipo": "tri"}, {"col": 0, "dy": 320, "h": 160, "tipo": "tri3"}, {"col": 1, "dy": 320, "h": 160}, {"col": 2, "dy": 320, "h": 160, "tipo": "tri"}, {"col": 1, "dy": 480, "h": 160}],
    "masas": [{"col": 1, "h": 160, "y0": 340}, {"col": 1, "h": 160, "y0": -60}, {"col": 0, "h": 160, "y0": -520, "tipo": "tri3"}, {"col": 0, "h": 160, "y0": -1080, "tipo": "tri3"}, {"col": 2, "h": 160, "y0": -1560, "tipo": "tri"}, {"col": 2, "h": 160, "y0": -2100, "tipo": "tri"}, {"col": 1, "h": 160, "y0": -2760, "tipo": "domo"}],
    "tiempo": 30
  },
  // 5 · Copa (8 piezas, 30 s). Idea: correr la carga. Las tres cajas de abajo cuelgan en A: con tu caja en B, la primera va al pie (B4)
  //     y la segunda encima (B3); para que la tercera llegue a A4 hay que correr la carga a la derecha y dejarla bajar hasta la fila 4.
  //     Solución: empiezas en C4 (carril B). Sube: una caja de A se pega a tu izquierda (B4) y la siguiente se apila (B3). Toque: la carga
  //     pasa a B-C. La tercera caja de A baja junto a B3 hasta B4 y se pega (A4). Sube: B2 encima; el ◥ de A se pega a B2 (A2) y el ◣ se
  //     apila sobre él (A1); el ◤ de C se pega a la derecha de B2 (C2) y el ◢ se apila encima (C1).
  {
    "figura": [{"col": 0, "dy": 0, "h": 160, "tipo": "tri"}, {"col": 2, "dy": 0, "h": 160, "tipo": "tri3"}, {"col": 0, "dy": 160, "h": 160, "tipo": "tri2"}, {"col": 1, "dy": 160, "h": 160}, {"col": 2, "dy": 160, "h": 160, "tipo": "tri4"}, {"col": 1, "dy": 320, "h": 160}, {"col": 0, "dy": 480, "h": 160}, {"col": 1, "dy": 480, "h": 160}, {"col": 2, "dy": 480, "h": 160}],
    "masas": [{"col": 0, "h": 160, "y0": 540}, {"col": 0, "h": 160, "y0": 120}, {"col": 0, "h": 160, "y0": -220}, {"col": 1, "h": 160, "y0": -1300}, {"col": 0, "h": 160, "y0": -1360, "tipo": "tri2"}, {"col": 0, "h": 160, "y0": -1900, "tipo": "tri"}, {"col": 2, "h": 160, "y0": -1960, "tipo": "tri4"}, {"col": 2, "h": 160, "y0": -2480, "tipo": "tri3"}],
    "tiempo": 30
  },
  // 6 · Cohete (8 piezas, 30 s). Idea: un lado sin cara deja pasar. La caja del pie derecho pasa junto al ◣ (su derecha no tiene cara) y
  //     después le caes encima; arriba, el cubo ◢◤ se arma subiendo y el domo hace de punta.
  //     Solución: empiezas en A4; toque a A y sube. El ◢ queda en A3, el ◣ de B se pega a su derecha (B3) y el ◥ anida con él. La caja de C
  //     pasa sin tocar; el ◣ de C se pega al cubo (C3). Cae: la caja queda bajo él (C4). Sube por B: ◢ en B2, el ◤ anida y el domo en B1.
  {
    "figura": [{"col": 1, "dy": 0, "h": 160, "tipo": "domo"}, {"col": 1, "dy": 160, "h": 160, "tipo": "tri3"}, {"col": 1, "dy": 160, "h": 160, "tipo": "tri4"}, {"col": 0, "dy": 320, "h": 160, "tipo": "tri3"}, {"col": 1, "dy": 320, "h": 160, "tipo": "tri"}, {"col": 1, "dy": 320, "h": 160, "tipo": "tri2"}, {"col": 2, "dy": 320, "h": 160, "tipo": "tri"}, {"col": 0, "dy": 480, "h": 160}, {"col": 2, "dy": 480, "h": 160}],
    "masas": [{"col": 0, "h": 160, "y0": 120, "tipo": "tri3"}, {"col": 1, "h": 160, "y0": -80, "tipo": "tri"}, {"col": 2, "h": 160, "y0": -140}, {"col": 1, "h": 160, "y0": -320, "tipo": "tri2"}, {"col": 2, "h": 160, "y0": -480, "tipo": "tri"}, {"col": 1, "h": 160, "y0": -1100, "tipo": "tri3"}, {"col": 1, "h": 160, "y0": -1560, "tipo": "tri4"}, {"col": 1, "h": 160, "y0": -2200, "tipo": "domo"}],
    "tiempo": 30
  },
  // 7 · Platillo (9 piezas, 35 s). Idea: dos cubos de diagonales distintas, uno sobre otro, y correr la carga dos veces: el ◥ del ala
  //     izquierda cuelga en B y solo llega a A3 con la carga en C; el ◤ de C tiene que bajar hasta la fila del cubo de abajo.
  //     Solución: empiezas en B4 y subes: ◣ en B3 y el ◥ anida (cubo). Toque a A: el ◢ de A se apila sobre el cubo (B2). Dos toques (A→B→C):
  //     el ◥ de B pasa junto al lado sin cara del ◢ y se pega al cubo (A3); el ◢ de B se apila sobre él (A2). Toque a B: el ◤ de C baja hasta
  //     el cubo de abajo y se pega (C3); el ◤ de B anida con el ◢ (cubo B2), el domo corona (B1) y el ◣ de C se apila sobre el ◤ (C2).
  {
    "figura": [{"col": 1, "dy": 0, "h": 160, "tipo": "domo"}, {"col": 0, "dy": 160, "h": 160, "tipo": "tri3"}, {"col": 1, "dy": 160, "h": 160, "tipo": "tri3"}, {"col": 1, "dy": 160, "h": 160, "tipo": "tri4"}, {"col": 2, "dy": 160, "h": 160, "tipo": "tri"}, {"col": 0, "dy": 320, "h": 160, "tipo": "tri2"}, {"col": 1, "dy": 320, "h": 160, "tipo": "tri"}, {"col": 1, "dy": 320, "h": 160, "tipo": "tri2"}, {"col": 2, "dy": 320, "h": 160, "tipo": "tri4"}, {"col": 1, "dy": 480, "h": 160}],
    "masas": [{"col": 1, "h": 160, "y0": 280, "tipo": "tri"}, {"col": 1, "h": 160, "y0": -120, "tipo": "tri2"}, {"col": 0, "h": 160, "y0": -860, "tipo": "tri3"}, {"col": 1, "h": 160, "y0": -1400, "tipo": "tri2"}, {"col": 1, "h": 160, "y0": -1800, "tipo": "tri3"}, {"col": 2, "h": 160, "y0": -1900, "tipo": "tri4"}, {"col": 1, "h": 160, "y0": -2300, "tipo": "tri4"}, {"col": 1, "h": 160, "y0": -2900, "tipo": "domo"}, {"col": 2, "h": 160, "y0": -3100, "tipo": "tri"}],
    "tiempo": 35
  },
  // 8 · Mezquita (10 piezas, 35 s). Idea: dejar pasar y caer. La caja que irá a A4 cuelga muy abajo: hay que alzar primero el minarete
  //     derecho para que pase a dos columnas, armar el cuerpo y volver a caer hasta ella. Los domos, que solo se apoyan, llegan al final.
  //     Solución: empiezas en C4. Toque a A: una caja se apila (C3). Toque a B: otra encima (C2). Toque a C: la caja baja de A pasa lejos.
  //     La caja de B baja junto al minarete hasta tu fila y se pega (B4); la siguiente se apila (B3). Una caja de A se pega junto a B3 (A3)
  //     y otra encima (A2). Cae hasta la caja que dejaste pasar: queda en A4. Sube: domos en C1, B2 y A1.
  {
    "figura": [{"col": 0, "dy": 0, "h": 160, "tipo": "domo"}, {"col": 2, "dy": 0, "h": 160, "tipo": "domo"}, {"col": 0, "dy": 160, "h": 160}, {"col": 1, "dy": 160, "h": 160, "tipo": "domo"}, {"col": 2, "dy": 160, "h": 160}, {"col": 0, "dy": 320, "h": 160}, {"col": 1, "dy": 320, "h": 160}, {"col": 2, "dy": 320, "h": 160}, {"col": 0, "dy": 480, "h": 160}, {"col": 1, "dy": 480, "h": 160}, {"col": 2, "dy": 480, "h": 160}],
    "masas": [{"col": 0, "h": 160, "y0": 500}, {"col": 1, "h": 160, "y0": -300}, {"col": 0, "h": 160, "y0": -740}, {"col": 1, "h": 160, "y0": -1100}, {"col": 1, "h": 160, "y0": -1360}, {"col": 0, "h": 160, "y0": -1900}, {"col": 0, "h": 160, "y0": -2360}, {"col": 2, "h": 160, "y0": -2640, "tipo": "domo"}, {"col": 1, "h": 160, "y0": -2860, "tipo": "domo"}, {"col": 0, "h": 160, "y0": -3100, "tipo": "domo"}],
    "tiempo": 35
  },
  // 9 · Reloj de arena (12 piezas, 40 s). Examen: corre la carga para que cada ◢ caiga en su columna, deja bajar la caja de C hasta la
  //     fila 4 y usa las pendientes: el ◥ y el ◤ de la cintura se sientan sobre el ◢ y el ◣ de abajo y se pegan al cubo central.
  //     Solución: empiezas en A4. Toque a A: la caja de B se pega a tu derecha (B4). Toque a B: el ◢ de B se apila sobre tu caja (A3) y la
  //     caja de C sobre B4 (B3). Toque a A: el otro ◢ de B se apila sobre B3 (B2). La caja de C baja hasta B4 y se pega (C4); el ◣ se apila
  //     (C3). El ◤ de B anida con el ◢ (cubo B2). El ◥ de A se sienta en la pendiente de A3 y se pega al cubo (A2). Una caja en B1. El ◤ de C
  //     se sienta en la pendiente de C3 (C2). C1 y A1 cierran la azotea.
  {
    "figura": [{"col": 0, "dy": 0, "h": 160}, {"col": 1, "dy": 0, "h": 160}, {"col": 2, "dy": 0, "h": 160}, {"col": 0, "dy": 160, "h": 160, "tipo": "tri2"}, {"col": 1, "dy": 160, "h": 160, "tipo": "tri3"}, {"col": 1, "dy": 160, "h": 160, "tipo": "tri4"}, {"col": 2, "dy": 160, "h": 160, "tipo": "tri4"}, {"col": 0, "dy": 320, "h": 160, "tipo": "tri3"}, {"col": 1, "dy": 320, "h": 160}, {"col": 2, "dy": 320, "h": 160, "tipo": "tri"}, {"col": 0, "dy": 480, "h": 160}, {"col": 1, "dy": 480, "h": 160}, {"col": 2, "dy": 480, "h": 160}],
    "masas": [{"col": 1, "h": 160, "y0": 480}, {"col": 1, "h": 160, "y0": 140, "tipo": "tri3"}, {"col": 2, "h": 160, "y0": -180}, {"col": 1, "h": 160, "y0": -760, "tipo": "tri3"}, {"col": 2, "h": 160, "y0": -1000}, {"col": 2, "h": 160, "y0": -2100, "tipo": "tri"}, {"col": 1, "h": 160, "y0": -2900, "tipo": "tri4"}, {"col": 0, "h": 160, "y0": -3600, "tipo": "tri2"}, {"col": 1, "h": 160, "y0": -4600}, {"col": 2, "h": 160, "y0": -4800, "tipo": "tri4"}, {"col": 2, "h": 160, "y0": -5600}, {"col": 0, "h": 160, "y0": -6100}],
    "tiempo": 40
  },
  // 10 · Corona (11 piezas, 40 s). Idea: cuenta los toques. El ◥ de la base pasa junto a tu caja por su lado sin cara y luego le caes
  //     encima; después la carga se corre de un lado a otro (tres toques seguidos para ir de B a A) y las piezas de B y C bajan hasta su fila.
  //     Solución: empiezas en A3. Toque a A: el ◥ pasa sin tocar. Toque a B y cae sobre él (A4). Tres toques (B→C→B→A): la caja de B baja
  //     hasta el ◥ y se pega (B4); la siguiente se apila (B3). Toque a B: otra caja de B se apila sobre la tuya (A2). Toque a A: el ◤ de C
  //     baja hasta B4 y se pega (C4). Sube recto: ◣ en A1, C3, C2, B2, el ◢ en C1 y el domo en B1.
  {
    "figura": [{"col": 0, "dy": 0, "h": 160, "tipo": "tri"}, {"col": 1, "dy": 0, "h": 160, "tipo": "domo"}, {"col": 2, "dy": 0, "h": 160, "tipo": "tri3"}, {"col": 0, "dy": 160, "h": 160}, {"col": 1, "dy": 160, "h": 160}, {"col": 2, "dy": 160, "h": 160}, {"col": 0, "dy": 320, "h": 160}, {"col": 1, "dy": 320, "h": 160}, {"col": 2, "dy": 320, "h": 160}, {"col": 0, "dy": 480, "h": 160, "tipo": "tri2"}, {"col": 1, "dy": 480, "h": 160}, {"col": 2, "dy": 480, "h": 160, "tipo": "tri4"}],
    "masas": [{"col": 1, "h": 160, "y0": 120, "tipo": "tri2"}, {"col": 1, "h": 160, "y0": -540}, {"col": 1, "h": 160, "y0": -780}, {"col": 1, "h": 160, "y0": -1300}, {"col": 2, "h": 160, "y0": -1900, "tipo": "tri4"}, {"col": 2, "h": 160, "y0": -2360}, {"col": 0, "h": 160, "y0": -2400, "tipo": "tri"}, {"col": 2, "h": 160, "y0": -3100}, {"col": 1, "h": 160, "y0": -3400}, {"col": 2, "h": 160, "y0": -4200, "tipo": "tri3"}, {"col": 1, "h": 160, "y0": -4500, "tipo": "domo"}],
    "tiempo": 40
  }
];
