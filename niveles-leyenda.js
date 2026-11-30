// niveles-leyenda.js · Slapjam #3 · rama edificio · sección leyenda (10 niveles).
// Mismo formato que niveles.js: figura = el hueco del edificio (col 0–2, dy desde la azotea en u, h = 160, tipo = una forma de formas.js;
// las dos mitades de una pareja comparten celda); masas = los bloques colgados (col, y0 = su borde de arriba al empezar, en u; negativo =
// encima de la pantalla); tiempo = segundos por bloque desde que asoma. Formas de esta sección: todas (■ ◣ ◥ ◢ ◤ ◠ + ∩ arco, ▼ punta, V cuna;
// ⊠ = domo + arco en una celda, ⊡ = cuna + punta). Columnas A, B, C; filas 1 (azotea) a 4. «Toque» = pulsación corta (cambia de carril);
// «sube» = mantener; «cae» = soltar. «Corrida»: tu caja está en otra columna que la de su sitio final, así que lo que coges cae en otra.
// Cada nivel lo gana tools/resolver.mjs en estricto (sin roces), también con el 65 % del tiempo por bloque, y el jugador «goloso»
// (coger siempre lo primero que encaja) pierde. Los segundos de cada cabecera son los de la solución del resolver.
window.NIVELES_SECCIONES = window.NIVELES_SECCIONES || {};
window.NIVELES_SECCIONES.leyenda = [
  // 1 · Catedral · ◢◠◣ / ■■■ / ■■■ / ∩·∩ (10 piezas, 22 s por bloque; resolver 33,6 s).
  //     Idea: presenta el arco (caras arriba y a los lados, ninguna abajo). Las dos puertas no se pueden coger subiendo:
  //     se dejan pasar a dos columnas de distancia (de lado echarían chispas) y al final se les cae encima.
  //     Solución: empiezas en B3. Toque a A y sube: el arco de C pasa de largo; ve a C y sube: el de A pasa igual. Vuelve a B: las
  //     cajas de A y C se pegan a tus lados (A3, C3). Sube recto: B2, A2, C2 y la cornisa ◢ ◠ ◣. Cae sobre el arco de A (A4) y el de C (C4).
  {
    "figura": [{"col": 0, "dy": 0, "h": 160, "tipo": "tri3"}, {"col": 1, "dy": 0, "h": 160, "tipo": "domo"}, {"col": 2, "dy": 0, "h": 160, "tipo": "tri"}, {"col": 0, "dy": 160, "h": 160}, {"col": 1, "dy": 160, "h": 160}, {"col": 2, "dy": 160, "h": 160}, {"col": 0, "dy": 320, "h": 160}, {"col": 1, "dy": 320, "h": 160}, {"col": 2, "dy": 320, "h": 160}, {"col": 0, "dy": 480, "h": 160, "tipo": "arco"}, {"col": 2, "dy": 480, "h": 160, "tipo": "arco"}],
    "masas": [{"col": 2, "h": 160, "y0": 380, "tipo": "arco"}, {"col": 0, "h": 160, "y0": -260, "tipo": "arco"}, {"col": 1, "h": 160, "y0": -1280}, {"col": 0, "h": 160, "y0": -1120}, {"col": 2, "h": 160, "y0": -1120}, {"col": 0, "h": 160, "y0": -1440}, {"col": 2, "h": 160, "y0": -1600}, {"col": 0, "h": 160, "y0": -1920, "tipo": "tri3"}, {"col": 1, "h": 160, "y0": -2080, "tipo": "domo"}, {"col": 2, "h": 160, "y0": -2240, "tipo": "tri"}],
    "tiempo": 22
  },
  // 2 · Clepsidra · ■■■ / ◥⊡◤ / ◢⊡◣ / ■■■ (13 piezas, 32 s por bloque; resolver 34,9 s).
  //     Idea: no cambias de carril; todo se decide por cuándo subes y cuándo esperas. Cada punta tiene que entrar en su cuna antes
  //     de taparla, y los triángulos del cuello (◥ ◤) no tienen cara abajo: solo se pegan de lado.
  //     Solución: empiezas en B4. La caja de C se pega a tu derecha (C4); la cuna se posa encima (B3); la caja de A se pega (A4), el
  //     ◢ se posa sobre ella (A3) y la punta entra en la cuna. Otra cuna (B2), el ◣ sobre C4 (C3) y su punta. Espera junto a ◥ y
  //     ◤ para pegarlos de lado (A2, C2). Arriba, las tres cajas (A1, B1, C1).
  {
    "figura": [{"col": 0, "dy": 0, "h": 160}, {"col": 1, "dy": 0, "h": 160}, {"col": 2, "dy": 0, "h": 160}, {"col": 0, "dy": 160, "h": 160, "tipo": "tri2"}, {"col": 1, "dy": 160, "h": 160, "tipo": "cuna"}, {"col": 1, "dy": 160, "h": 160, "tipo": "punta"}, {"col": 2, "dy": 160, "h": 160, "tipo": "tri4"}, {"col": 0, "dy": 320, "h": 160, "tipo": "tri3"}, {"col": 1, "dy": 320, "h": 160, "tipo": "cuna"}, {"col": 1, "dy": 320, "h": 160, "tipo": "punta"}, {"col": 2, "dy": 320, "h": 160, "tipo": "tri"}, {"col": 0, "dy": 480, "h": 160}, {"col": 1, "dy": 480, "h": 160}, {"col": 2, "dy": 480, "h": 160}],
    "masas": [{"col": 1, "h": 160, "y0": 420, "tipo": "cuna"}, {"col": 0, "h": 160, "y0": 360}, {"col": 2, "h": 160, "y0": 600}, {"col": 1, "h": 160, "y0": 120, "tipo": "punta"}, {"col": 0, "h": 160, "y0": 120, "tipo": "tri3"}, {"col": 2, "h": 160, "y0": -260, "tipo": "tri"}, {"col": 1, "h": 160, "y0": -200, "tipo": "cuna"}, {"col": 1, "h": 160, "y0": -440, "tipo": "punta"}, {"col": 1, "h": 160, "y0": -1640}, {"col": 0, "h": 160, "y0": -740, "tipo": "tri2"}, {"col": 2, "h": 160, "y0": -1300, "tipo": "tri4"}, {"col": 0, "h": 160, "y0": -1540}, {"col": 2, "h": 160, "y0": -2740}],
    "tiempo": 32
  },
  // 3 · Corazón · ◠·◠ / ■V■ / ■■■ / ◥▼◤ (10 piezas, 30 s por bloque; resolver 47,3 s).
  //     Idea: tu caja no es la del centro sino el lado derecho del corazón: la del centro se coge esperando a su lado desde C. Luego
  //     hay que bajar dos veces a recoger lo que se dejó pasar.
  //     Solución: tu caja acabará en C3. Toque a A y sube: el ◤ de C pasa. Ve a C y sube junto a la caja que cuelga en B: se pega a
  //     tu izquierda (B3); la de A se pega a su lado (A3). Cae sobre ◥ (A4) y ▼ (B4). Sube: A2. Cae sobre el ◤ (C4). Sube del todo:
  //     C2, el domo A1, la cuna B2 (la muesca del corazón, sin nada encima) y el domo C1.
  {
    "figura": [{"col": 0, "dy": 0, "h": 160, "tipo": "domo"}, {"col": 2, "dy": 0, "h": 160, "tipo": "domo"}, {"col": 0, "dy": 160, "h": 160}, {"col": 1, "dy": 160, "h": 160, "tipo": "cuna"}, {"col": 2, "dy": 160, "h": 160}, {"col": 0, "dy": 320, "h": 160}, {"col": 1, "dy": 320, "h": 160}, {"col": 2, "dy": 320, "h": 160}, {"col": 0, "dy": 480, "h": 160, "tipo": "tri2"}, {"col": 1, "dy": 480, "h": 160, "tipo": "punta"}, {"col": 2, "dy": 480, "h": 160, "tipo": "tri4"}],
    "masas": [{"col": 0, "h": 160, "y0": -160, "tipo": "tri2"}, {"col": 1, "h": 160, "y0": 440, "tipo": "punta"}, {"col": 2, "h": 160, "y0": 580, "tipo": "tri4"}, {"col": 0, "h": 160, "y0": -600}, {"col": 1, "h": 160, "y0": -780}, {"col": 1, "h": 160, "y0": -1380, "tipo": "cuna"}, {"col": 0, "h": 160, "y0": -1000}, {"col": 2, "h": 160, "y0": -1080}, {"col": 0, "h": 160, "y0": -1400, "tipo": "domo"}, {"col": 2, "h": 160, "y0": -1880, "tipo": "domo"}],
    "tiempo": 30
  },
  // 4 · Nave · ·◠· / ◢⊠◣ / ■⊡■ / ◥▼◤ (11 piezas, 30 s por bloque; resolver 53,1 s).
  //     Idea: dos parejas apiladas en el centro (cuna+punta, domo+arco) se casan subiendo antes de taparlas; luego se baja a
  //     recoger, una tras otra, cuatro piezas que se dejaron pasar, y se sube otra vez por la cúpula.
  //     Solución: tu caja será A3. Toque a A y sube: la ▼ de B y el ◤ de C pasan. Ve a C, deja pasar el ◥ de A y cae sobre él en A
  //     (A4). Sube: ◢ encima (A2); el ◣ de C pasa. La cuna se pega de lado (B3) y su punta entra; el domo se posa (B2) y el arco baja
  //     sobre él. Cae: el ◣ se pega (C2), luego la caja de C (C3), el ◤ (C4) y la ▼ (B4). Sube del todo hasta el domo de la punta (B1).
  {
    "figura": [{"col": 1, "dy": 0, "h": 160, "tipo": "domo"}, {"col": 0, "dy": 160, "h": 160, "tipo": "tri3"}, {"col": 1, "dy": 160, "h": 160, "tipo": "domo"}, {"col": 1, "dy": 160, "h": 160, "tipo": "arco"}, {"col": 2, "dy": 160, "h": 160, "tipo": "tri"}, {"col": 0, "dy": 320, "h": 160}, {"col": 1, "dy": 320, "h": 160, "tipo": "cuna"}, {"col": 1, "dy": 320, "h": 160, "tipo": "punta"}, {"col": 2, "dy": 320, "h": 160}, {"col": 0, "dy": 480, "h": 160, "tipo": "tri2"}, {"col": 1, "dy": 480, "h": 160, "tipo": "punta"}, {"col": 2, "dy": 480, "h": 160, "tipo": "tri4"}],
    "masas": [{"col": 0, "h": 160, "y0": -360, "tipo": "tri2"}, {"col": 1, "h": 160, "y0": 580, "tipo": "punta"}, {"col": 2, "h": 160, "y0": 200, "tipo": "tri4"}, {"col": 0, "h": 160, "y0": -900, "tipo": "tri3"}, {"col": 1, "h": 160, "y0": -1440, "tipo": "cuna"}, {"col": 2, "h": 160, "y0": -840}, {"col": 1, "h": 160, "y0": -1620, "tipo": "punta"}, {"col": 2, "h": 160, "y0": -1260, "tipo": "tri"}, {"col": 1, "h": 160, "y0": -1800, "tipo": "domo"}, {"col": 1, "h": 160, "y0": -2100, "tipo": "arco"}, {"col": 1, "h": 160, "y0": -2700, "tipo": "domo"}],
    "tiempo": 30
  },
  // 5 · Diadema · V⊡V / ■■■ / ◤▼◥ (9 piezas, 26 s por bloque; resolver 38,3 s).
  //     Idea: presenta la punta (solo cara arriba) y la cuna (abajo y lados, sin cara arriba). La joya ▼ entra en su cuna al final,
  //     subiendo con toda la carga, mientras las cunas de los lados se posan a la vez.
  //     Solución: empiezas en B2. Deja pasar la caja de A (sube por C) y la de C (sube por A). En C, sube contra la cuna: se posa sobre
  //     tu caja (B1, carga corrida). Vuelve a B y cae: la caja de C sube por tu derecha (C2); cae sobre la ▼ (B3); la caja de A se pega
  //     (A2); cae sobre ◥ (C3) y ◤ (A3). Sube con todo: las cunas de A y C se posan (A1, C1) y la joya entra en la cuna de B1.
  {
    "figura": [{"col": 0, "dy": 0, "h": 160, "tipo": "cuna"}, {"col": 1, "dy": 0, "h": 160, "tipo": "cuna"}, {"col": 1, "dy": 0, "h": 160, "tipo": "punta"}, {"col": 2, "dy": 0, "h": 160, "tipo": "cuna"}, {"col": 0, "dy": 160, "h": 160}, {"col": 1, "dy": 160, "h": 160}, {"col": 2, "dy": 160, "h": 160}, {"col": 0, "dy": 320, "h": 160, "tipo": "tri4"}, {"col": 1, "dy": 320, "h": 160, "tipo": "punta"}, {"col": 2, "dy": 320, "h": 160, "tipo": "tri2"}],
    "masas": [{"col": 0, "h": 160, "y0": 740, "tipo": "tri4"}, {"col": 2, "h": 160, "y0": 700, "tipo": "tri2"}, {"col": 1, "h": 160, "y0": 140, "tipo": "punta"}, {"col": 0, "h": 160, "y0": 160}, {"col": 2, "h": 160, "y0": -480}, {"col": 2, "h": 160, "y0": -1000, "tipo": "cuna"}, {"col": 1, "h": 160, "y0": -1600, "tipo": "punta"}, {"col": 0, "h": 160, "y0": -1600, "tipo": "cuna"}, {"col": 2, "h": 160, "y0": -1600, "tipo": "cuna"}],
    "tiempo": 26
  },
  // 6 · Escudo · ■■■ / ■⊡■ / ◥⊠◤ / ·▼· (11 piezas, 30 s por bloque; resolver 52 s).
  //     Idea: el eje del escudo se arma con la carga corrida: tu caja va y vuelve entre C (su sitio) y B, y la columna del centro se
  //     coge en A o en B según toque. Lo de abajo se recoge cayendo y por los lados; lo de arriba, subiendo.
  //     Solución: tu caja será C2. Toque a A, sube y deja pasar el ◤; ve a C y cae sobre él (C3). Sube por C: el ◥ de A pasa. Corrida
  //     a B: el arco de A baja por tu izquierda hasta el ◤ (B3). En C, sube: la cuna se posa sobre el arco (B2). Corrida a B: cae y el
  //     domo entra en el arco desde abajo; sube y la punta de A entra en la cuna; cae sobre la ▼ (B4). En C, cae: el ◥ sube por la
  //     izquierda (A3). Sube: A2, B1, A1 y C1.
  {
    "figura": [{"col": 0, "dy": 0, "h": 160}, {"col": 1, "dy": 0, "h": 160}, {"col": 2, "dy": 0, "h": 160}, {"col": 0, "dy": 160, "h": 160}, {"col": 1, "dy": 160, "h": 160, "tipo": "cuna"}, {"col": 1, "dy": 160, "h": 160, "tipo": "punta"}, {"col": 2, "dy": 160, "h": 160}, {"col": 0, "dy": 320, "h": 160, "tipo": "tri2"}, {"col": 1, "dy": 320, "h": 160, "tipo": "domo"}, {"col": 1, "dy": 320, "h": 160, "tipo": "arco"}, {"col": 2, "dy": 320, "h": 160, "tipo": "tri4"}, {"col": 1, "dy": 480, "h": 160, "tipo": "punta"}],
    "masas": [{"col": 2, "h": 160, "y0": 300, "tipo": "tri4"}, {"col": 0, "h": 160, "y0": -800, "tipo": "arco"}, {"col": 0, "h": 160, "y0": -1140, "tipo": "domo"}, {"col": 0, "h": 160, "y0": -400, "tipo": "punta"}, {"col": 0, "h": 160, "y0": -160, "tipo": "tri2"}, {"col": 1, "h": 160, "y0": -1500, "tipo": "cuna"}, {"col": 0, "h": 160, "y0": -1820, "tipo": "punta"}, {"col": 0, "h": 160, "y0": -2100}, {"col": 0, "h": 160, "y0": -2500}, {"col": 1, "h": 160, "y0": -2480}, {"col": 2, "h": 160, "y0": -3180}],
    "tiempo": 30
  },
  // 7 · Fortaleza · ⊠·⊠ / ■■■ / ■⊡■ / ■∩■ (13 piezas, 32 s por bloque; resolver 36,5 s).
  //     Idea: dos torres con almena domo+arco y una cuna bajo el patio: todo se arma subiendo, pero cada mitad tiene que llegar
  //     antes que la pieza que la tapa, y la punta se cuela en la cuna justo antes que la caja de B2.
  //     Solución: tu caja será A4. Toque a A: el arco de B se pega a tu derecha (la puerta, B4) y la caja de C a su lado (C4). Sube recto:
  //     la cuna sobre el arco (B3), A3, A2 y C3, el domo de A (A1), la caja B2 de lado mientras la punta entra en la cuna; C2 y el domo
  //     de C (C1). Sigue subiendo: los dos arcos bajan sobre sus domos; el último cuelga muy alto.
  {
    "figura": [{"col": 0, "dy": 0, "h": 160, "tipo": "domo"}, {"col": 0, "dy": 0, "h": 160, "tipo": "arco"}, {"col": 2, "dy": 0, "h": 160, "tipo": "domo"}, {"col": 2, "dy": 0, "h": 160, "tipo": "arco"}, {"col": 0, "dy": 160, "h": 160}, {"col": 1, "dy": 160, "h": 160}, {"col": 2, "dy": 160, "h": 160}, {"col": 0, "dy": 320, "h": 160}, {"col": 1, "dy": 320, "h": 160, "tipo": "cuna"}, {"col": 1, "dy": 320, "h": 160, "tipo": "punta"}, {"col": 2, "dy": 320, "h": 160}, {"col": 0, "dy": 480, "h": 160}, {"col": 1, "dy": 480, "h": 160, "tipo": "arco"}, {"col": 2, "dy": 480, "h": 160}],
    "masas": [{"col": 0, "h": 160, "y0": 260}, {"col": 1, "h": 160, "y0": 460, "tipo": "arco"}, {"col": 2, "h": 160, "y0": 600}, {"col": 1, "h": 160, "y0": 280, "tipo": "cuna"}, {"col": 0, "h": 160, "y0": -60}, {"col": 1, "h": 160, "y0": -40, "tipo": "punta"}, {"col": 1, "h": 160, "y0": -300}, {"col": 2, "h": 160, "y0": -60}, {"col": 2, "h": 160, "y0": -420}, {"col": 0, "h": 160, "y0": -280, "tipo": "domo"}, {"col": 2, "h": 160, "y0": -800, "tipo": "domo"}, {"col": 0, "h": 160, "y0": -960, "tipo": "arco"}, {"col": 2, "h": 160, "y0": -2580, "tipo": "arco"}],
    "tiempo": 32
  },
  // 8 · Ánfora · ◥■◤ / ◢⊡◣ / ■■■ / ◥⊠◤ (13 piezas, 30 s por bloque; resolver 55,3 s).
  //     Idea: tres viajes. El pie del ánfora se deja atrás y se recoge en dos bajadas distintas, y la punta del cuello entra en su cuna
  //     entre una y otra; el arco del pie se coge con la carga corrida.
  //     Solución: empiezas en B3. Toque a A y sube: el arco y el ◤ de C pasan. Corrida a C, cae: el arco queda bajo tu caja (B4). Sube
  //     por C dejando pasar el ◥ de A y el domo de B. En B: la caja de A se pega (A3); cae y el domo entra en el arco; la de C se pega (C3).
  //     Sube: cuna (B2) y ◢ (A2). Cae hasta abajo: el ◥ sube por tu izquierda (A4). Sube: la punta entra en la cuna, ◣ (C2), B1 y el
  //     labio ◥ ◤ de lado (A1, C1). Cae hasta el fondo: el ◤ sube por tu derecha (C4).
  {
    "figura": [{"col": 0, "dy": 0, "h": 160, "tipo": "tri2"}, {"col": 1, "dy": 0, "h": 160}, {"col": 2, "dy": 0, "h": 160, "tipo": "tri4"}, {"col": 0, "dy": 160, "h": 160, "tipo": "tri3"}, {"col": 1, "dy": 160, "h": 160, "tipo": "cuna"}, {"col": 1, "dy": 160, "h": 160, "tipo": "punta"}, {"col": 2, "dy": 160, "h": 160, "tipo": "tri"}, {"col": 0, "dy": 320, "h": 160}, {"col": 1, "dy": 320, "h": 160}, {"col": 2, "dy": 320, "h": 160}, {"col": 0, "dy": 480, "h": 160, "tipo": "tri2"}, {"col": 1, "dy": 480, "h": 160, "tipo": "arco"}, {"col": 1, "dy": 480, "h": 160, "tipo": "domo"}, {"col": 2, "dy": 480, "h": 160, "tipo": "tri4"}],
    "masas": [{"col": 2, "h": 160, "y0": 360, "tipo": "arco"}, {"col": 2, "h": 160, "y0": 580, "tipo": "tri4"}, {"col": 1, "h": 160, "y0": -760, "tipo": "domo"}, {"col": 0, "h": 160, "y0": -160, "tipo": "tri2"}, {"col": 0, "h": 160, "y0": -1100}, {"col": 2, "h": 160, "y0": -1300}, {"col": 1, "h": 160, "y0": -1700, "tipo": "cuna"}, {"col": 1, "h": 160, "y0": -2260, "tipo": "punta"}, {"col": 0, "h": 160, "y0": -1840, "tipo": "tri3"}, {"col": 2, "h": 160, "y0": -2400, "tipo": "tri"}, {"col": 1, "h": 160, "y0": -2720}, {"col": 0, "h": 160, "y0": -2800, "tipo": "tri2"}, {"col": 2, "h": 160, "y0": -3280, "tipo": "tri4"}],
    "tiempo": 30
  },
  // 9 · Robot · ◠·◠ / ⊠■⊠ / ■⊡■ / ∩▼∩ (13 piezas, 32 s por bloque; resolver 60,9 s).
  //     Idea: los ojos son dos parejas domo+arco que se casan al revés: el izquierdo subiendo (domo y arco encima), el derecho cayendo
  //     (arco de lado y domo desde abajo); entre medias, la boca cuna+punta con la carga corrida. Las piernas, al final, cayendo.
  //     Solución: tu caja será A3. Deja pasar los dos arcos de abajo (el de C subiendo por A, el de A por C). En A: el domo se posa (A2) y
  //     su arco baja encima. La caja de B se pega (B2); cae sobre la ▼ (B3); corrida a B, cae y la cuna sube bajo la punta. En A, el arco
  //     de C se pega de lado (C2) y cae: el domo entra en él. Cae: la caja de C (C3) y los tres de abajo (A4, B4, C4). Sube: las antenas.
  {
    "figura": [{"col": 0, "dy": 0, "h": 160, "tipo": "domo"}, {"col": 2, "dy": 0, "h": 160, "tipo": "domo"}, {"col": 0, "dy": 160, "h": 160, "tipo": "domo"}, {"col": 0, "dy": 160, "h": 160, "tipo": "arco"}, {"col": 1, "dy": 160, "h": 160}, {"col": 2, "dy": 160, "h": 160, "tipo": "domo"}, {"col": 2, "dy": 160, "h": 160, "tipo": "arco"}, {"col": 0, "dy": 320, "h": 160}, {"col": 1, "dy": 320, "h": 160, "tipo": "cuna"}, {"col": 1, "dy": 320, "h": 160, "tipo": "punta"}, {"col": 2, "dy": 320, "h": 160}, {"col": 0, "dy": 480, "h": 160, "tipo": "arco"}, {"col": 1, "dy": 480, "h": 160, "tipo": "punta"}, {"col": 2, "dy": 480, "h": 160, "tipo": "arco"}],
    "masas": [{"col": 0, "h": 160, "y0": -40, "tipo": "arco"}, {"col": 1, "h": 160, "y0": 360, "tipo": "punta"}, {"col": 2, "h": 160, "y0": 580, "tipo": "arco"}, {"col": 0, "h": 160, "y0": -700, "tipo": "domo"}, {"col": 2, "h": 160, "y0": -780, "tipo": "cuna"}, {"col": 0, "h": 160, "y0": -1140, "tipo": "arco"}, {"col": 1, "h": 160, "y0": -960, "tipo": "punta"}, {"col": 0, "h": 160, "y0": -2760, "tipo": "domo"}, {"col": 1, "h": 160, "y0": -1180}, {"col": 2, "h": 160, "y0": -560}, {"col": 2, "h": 160, "y0": -1340, "tipo": "domo"}, {"col": 2, "h": 160, "y0": -1660, "tipo": "arco"}, {"col": 2, "h": 160, "y0": -2860, "tipo": "domo"}],
    "tiempo": 32
  },
  // 10 · Catedral mayor · ◢◠◣ / ⊡■⊡ / ■⊠■ / ∩▼∩ (14 piezas, 34 s por bloque; resolver 71,2 s).
  //     Idea: el examen. Puertas que se dejan pasar, cuna+punta casada subiendo, arco+domo casado cayendo, la carga corrida dos veces y
  //     una torre entera que se deja para el final.
  //     Solución: tu caja será A3. Deja pasar las dos puertas (la de C subiendo por A, la de A por C). En A, sube: la cuna se posa (A2).
  //     Corrida a B, sube: el arco de C baja por tu derecha hasta tu lado (B3) y la punta de B entra en la cuna. En A, sube: la caja de B
  //     sobre el arco (B2), el domo (B1) y ◢ (A1). Cae: el domo de B entra en el arco; corrida a B, cae sobre la ▼ de C (B4); en A, la
  //     caja de C se pega (C3) y caes sobre las dos puertas (A4, C4). Sube del todo: la cuna de C (C2), su punta y ◣ (C1).
  {
    "figura": [{"col": 0, "dy": 0, "h": 160, "tipo": "tri3"}, {"col": 1, "dy": 0, "h": 160, "tipo": "domo"}, {"col": 2, "dy": 0, "h": 160, "tipo": "tri"}, {"col": 0, "dy": 160, "h": 160, "tipo": "cuna"}, {"col": 0, "dy": 160, "h": 160, "tipo": "punta"}, {"col": 1, "dy": 160, "h": 160}, {"col": 2, "dy": 160, "h": 160, "tipo": "cuna"}, {"col": 2, "dy": 160, "h": 160, "tipo": "punta"}, {"col": 0, "dy": 320, "h": 160}, {"col": 1, "dy": 320, "h": 160, "tipo": "domo"}, {"col": 1, "dy": 320, "h": 160, "tipo": "arco"}, {"col": 2, "dy": 320, "h": 160}, {"col": 0, "dy": 480, "h": 160, "tipo": "arco"}, {"col": 1, "dy": 480, "h": 160, "tipo": "punta"}, {"col": 2, "dy": 480, "h": 160, "tipo": "arco"}],
    "masas": [{"col": 0, "h": 160, "y0": -420, "tipo": "arco"}, {"col": 2, "h": 160, "y0": 500, "tipo": "arco"}, {"col": 0, "h": 160, "y0": -2200, "tipo": "cuna"}, {"col": 1, "h": 160, "y0": -2480, "tipo": "punta"}, {"col": 0, "h": 160, "y0": -3180, "tipo": "tri3"}, {"col": 1, "h": 160, "y0": -2680}, {"col": 1, "h": 160, "y0": -3000, "tipo": "domo"}, {"col": 2, "h": 160, "y0": -2460, "tipo": "arco"}, {"col": 1, "h": 160, "y0": -1540, "tipo": "domo"}, {"col": 2, "h": 160, "y0": -1680, "tipo": "punta"}, {"col": 2, "h": 160, "y0": -3400, "tipo": "cuna"}, {"col": 2, "h": 160, "y0": -3720, "tipo": "punta"}, {"col": 2, "h": 160, "y0": -4040, "tipo": "tri"}, {"col": 2, "h": 160, "y0": -1300}],
    "tiempo": 34
  }
];
