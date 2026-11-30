// niveles-normal.js · Slapjam #3 · rama edificio · sección NORMAL: 10 niveles (mismo formato que niveles.js).
// Formas: caja, ◣ tri, ◥ tri2 y la nueva ◢ tri3 (caras abajo y derecha): nada se apoya encima de ella y solo se pega
// de lado cuando cuelga a tu izquierda; ◢◣ juntas forman una cumbre unida por sus caras verticales, y ◣◥ un cubo (6).
// Columnas: A = izquierda, B = centro, C = derecha. «Tú» = tu caja, que empieza en B. «Toque» = cambio de columna.
// Cada nivel lo gana tools/resolver.mjs en estricto (sin roces), también con el tiempo × 0,6, y ninguna decisión de su
// solución pide más de ~0,5 s de precisión: llegar tarde a una se corrige sobre la marcha (segunda pasada, 29 nov).
// Curva: de 5 bloques y una idea suelta (1–2 sin trampas: presentan ◢) a 10 bloques y dos ideas encadenadas (el examen).
window.NIVELES_SECCIONES = window.NIVELES_SECCIONES || {};
window.NIVELES_SECCIONES.normal = [
  // 1 · Casita (5 bloques, sin toques). Presenta ◢: es el faldón izquierdo del tejado y cae sobre una caja como cualquier bloque.
  // Solución: sube por B sin cambiar de columna. Las cajas de A y C se te pegan a los lados; luego ◢ cae sobre la caja de la
  // izquierda y ◣ sobre la de la derecha, y la última caja baja entre las dos y cierra el tejado sobre ti.
  {
    "figura": [{"col": 0, "dy": 0, "h": 160, "tipo": "tri3"}, {"col": 1, "dy": 0, "h": 160}, {"col": 2, "dy": 0, "h": 160, "tipo": "tri"}, {"col": 0, "dy": 160, "h": 160}, {"col": 1, "dy": 160, "h": 160}, {"col": 2, "dy": 160, "h": 160}],
    "masas": [{"col": 0, "h": 160, "y0": -300}, {"col": 2, "h": 160, "y0": -300}, {"col": 0, "h": 160, "y0": -1000, "tipo": "tri3"}, {"col": 2, "h": 160, "y0": -1000, "tipo": "tri"}, {"col": 1, "h": 160, "y0": -1400}],
    "tiempo": 20
  },
  // 2 · Escalera (5, sin toques). ◢ también se pega de lado, por su cara recta: solo cuando cuelga a tu izquierda.
  // Solución: sube por B. El ◢ de A se te pega a la izquierda (primer peldaño) y la caja de C a la derecha; la otra caja cae
  // sobre ella, el ◢ de B cae sobre ti y el último ◢ remata la columna de la derecha: tres peldaños.
  {
    "figura": [{"col": 2, "dy": 0, "h": 160, "tipo": "tri3"}, {"col": 1, "dy": 160, "h": 160, "tipo": "tri3"}, {"col": 2, "dy": 160, "h": 160}, {"col": 0, "dy": 320, "h": 160, "tipo": "tri3"}, {"col": 1, "dy": 320, "h": 160}, {"col": 2, "dy": 320, "h": 160}],
    "masas": [{"col": 0, "h": 160, "y0": -300, "tipo": "tri3"}, {"col": 2, "h": 160, "y0": -300}, {"col": 2, "h": 160, "y0": -900}, {"col": 1, "h": 160, "y0": -1200, "tipo": "tri3"}, {"col": 2, "h": 160, "y0": -1500, "tipo": "tri3"}],
    "tiempo": 20
  },
  // 3 · Cohete (5, dos toques). El orden: la caja que cuelga junto a la aleta no es otra aleta, es el cuerpo y va sobre tu cabeza.
  // Solución: un toque a A y sube: la caja de A cae sobre ti. Suelta un instante y toca para volver a B: la ◣ de C se te pega
  // a la derecha y, al subir, el ◢ de A a la izquierda (las aletas). Sigue subiendo: la caja y la punta ◢ se apilan encima.
  // Si subes por B desde el principio, la caja de A llega a tu lado justo detrás de la ◣ y se queda con el sitio de la aleta ◢.
  {
    "figura": [{"col": 1, "dy": 0, "h": 160, "tipo": "tri3"}, {"col": 1, "dy": 160, "h": 160}, {"col": 1, "dy": 320, "h": 160}, {"col": 0, "dy": 480, "h": 160, "tipo": "tri3"}, {"col": 1, "dy": 480, "h": 160}, {"col": 2, "dy": 480, "h": 160, "tipo": "tri"}],
    "masas": [{"col": 0, "h": 160, "y0": -680, "tipo": "tri3"}, {"col": 2, "h": 160, "y0": -280, "tipo": "tri"}, {"col": 1, "h": 160, "y0": -1580}, {"col": 0, "h": 160, "y0": -400}, {"col": 1, "h": 160, "y0": -1960, "tipo": "tri3"}],
    "tiempo": 25
  },
  // 4 · Velero (6, dos toques). Un bloque que no te da la cara te deja pasar; luego caes encima de él.
  // Solución: un toque a A y sube: la quilla ◥ de B pasa por tu derecha (su lado inclinado) y la caja baja de C, a dos
  // columnas. Toca para volver a B y sube hasta tener la proa ◥ de A a tu izquierda y la otra caja de C a tu derecha; quédate
  // ahí hasta que se peguen. Déjate caer: la caja baja de C se pega bajo la otra y aterrizas sobre la quilla (arriba es
  // recta). Sube: la vela ◢◣ cae encima.
  {
    "figura": [{"col": 1, "dy": 0, "h": 160, "tipo": "tri3"}, {"col": 2, "dy": 0, "h": 160, "tipo": "tri"}, {"col": 0, "dy": 160, "h": 160, "tipo": "tri2"}, {"col": 1, "dy": 160, "h": 160}, {"col": 2, "dy": 160, "h": 160}, {"col": 1, "dy": 320, "h": 160, "tipo": "tri2"}, {"col": 2, "dy": 320, "h": 160}],
    "masas": [{"col": 1, "h": 160, "y0": 100, "tipo": "tri2"}, {"col": 2, "h": 160, "y0": 20}, {"col": 0, "h": 160, "y0": -400, "tipo": "tri2"}, {"col": 2, "h": 160, "y0": -360}, {"col": 1, "h": 160, "y0": -1480, "tipo": "tri3"}, {"col": 2, "h": 160, "y0": -1280, "tipo": "tri"}],
    "tiempo": 25
  },
  // 5 · Abeto (6, seis toques). Esquivar un triángulo por su lado inclinado y volver a buscarlo por su lado recto.
  // Solución: tres toques hasta C y sube: la ◣ que cuelga sobre B pasa por tu izquierda sin tocarte y el tronco (la caja de A),
  // a dos columnas. Dos toques hasta A y déjate caer: la ◣ se te pega a la derecha y aterrizas sobre el tronco. Un toque a B
  // y sube: el ◢ de A se te pega a la izquierda, la caja cae sobre ti y la ◣ de C y el último ◢ de A cierran la copa.
  {
    "figura": [{"col": 0, "dy": 0, "h": 160, "tipo": "tri3"}, {"col": 1, "dy": 0, "h": 160}, {"col": 2, "dy": 0, "h": 160, "tipo": "tri"}, {"col": 0, "dy": 160, "h": 160, "tipo": "tri3"}, {"col": 1, "dy": 160, "h": 160}, {"col": 2, "dy": 160, "h": 160, "tipo": "tri"}, {"col": 1, "dy": 320, "h": 160}],
    "masas": [{"col": 0, "h": 160, "y0": 160}, {"col": 0, "h": 160, "y0": -740, "tipo": "tri3"}, {"col": 2, "h": 160, "y0": -1040, "tipo": "tri"}, {"col": 1, "h": 160, "y0": -1020}, {"col": 0, "h": 160, "y0": -1400, "tipo": "tri3"}, {"col": 1, "h": 160, "y0": -80, "tipo": "tri"}],
    "tiempo": 25
  },
  // 6 · Pirámide (7, un toque). Correr la carga: no eres el centro de la base, eres su esquina derecha. Y la cumbre es un
  // cubo ◣◥: la ◥ baja y encaja sobre la ◣, en la misma celda.
  // Solución: sube por B y deja que la caja de A se te pegue a la izquierda. Un toque: la carga se corre a B y C. Sube: la ◣
  // de C cae sobre ti, una caja cae sobre la del centro y la otra caja de A se pega a la izquierda de la base; la ◣ de B
  // corona el centro, el ◢ de A se pega a la izquierda de la caja del centro y, al final, la ◥ baja sobre la ◣: el cubo.
  {
    "figura": [{"col": 1, "dy": 0, "h": 160, "tipo": "tri"}, {"col": 1, "dy": 0, "h": 160, "tipo": "tri2"}, {"col": 0, "dy": 160, "h": 160, "tipo": "tri3"}, {"col": 1, "dy": 160, "h": 160}, {"col": 2, "dy": 160, "h": 160, "tipo": "tri"}, {"col": 0, "dy": 320, "h": 160}, {"col": 1, "dy": 320, "h": 160}, {"col": 2, "dy": 320, "h": 160}],
    "masas": [{"col": 1, "h": 160, "y0": -1320}, {"col": 1, "h": 160, "y0": -1500, "tipo": "tri"}, {"col": 0, "h": 160, "y0": -1780, "tipo": "tri3"}, {"col": 0, "h": 160, "y0": -1240}, {"col": 2, "h": 160, "y0": -1080, "tipo": "tri"}, {"col": 0, "h": 160, "y0": -880}, {"col": 1, "h": 160, "y0": -2000, "tipo": "tri2"}],
    "tiempo": 25
  },
  // 7 · Torre (7, dos toques). Levantar una columna lejos de la otra y luego bajar pegado a ella.
  // Solución: un toque a A y sube: las dos cajas de A caen sobre ti, el ◢ remata la columna y la ◣ de B se pega a su derecha
  // (la cumbre), mientras las tres cajas de C pasan a dos columnas. Toca para ir a B y déjate caer: las tres cajas de C se te
  // pegan a la derecha, una tras otra, y la torre baja entera a su sitio.
  {
    "figura": [{"col": 1, "dy": 0, "h": 160, "tipo": "tri3"}, {"col": 2, "dy": 0, "h": 160, "tipo": "tri"}, {"col": 1, "dy": 160, "h": 160}, {"col": 2, "dy": 160, "h": 160}, {"col": 1, "dy": 320, "h": 160}, {"col": 2, "dy": 320, "h": 160}, {"col": 1, "dy": 480, "h": 160}, {"col": 2, "dy": 480, "h": 160}],
    "masas": [{"col": 0, "h": 160, "y0": -1280}, {"col": 2, "h": 160, "y0": -1120}, {"col": 2, "h": 160, "y0": -640}, {"col": 2, "h": 160, "y0": -940}, {"col": 0, "h": 160, "y0": -940}, {"col": 0, "h": 160, "y0": -1540, "tipo": "tri3"}, {"col": 1, "h": 160, "y0": -1940, "tipo": "tri"}],
    "tiempo": 25
  },
  // 8 · Montaña (7, ocho toques). Dos ideas: caer sobre una caja que ya pasaste y dejar la caja más baja para el final.
  // Solución: tres toques hasta C y sube hasta quedar justo bajo la caja baja de C; las cajas de A pasan lejos. Dos toques
  // hasta A y déjate caer sobre la más alta: será el centro de la base. Sube hasta dejar atrás la caja baja de C, dos toques
  // hasta C y sube: el ◢ de C cae sobre ti. Un toque a B y sube: la caja alta de C se te pega a la derecha, el ◢ de A a la
  // izquierda y la ◣ cierra la cumbre; quédate ahí hasta que se peguen. Suelta: al bajar, la caja baja de C se pega a la
  // derecha de la base y, al final, la más baja, la de A, a la izquierda.
  {
    "figura": [{"col": 1, "dy": 0, "h": 160, "tipo": "tri3"}, {"col": 2, "dy": 0, "h": 160, "tipo": "tri"}, {"col": 0, "dy": 160, "h": 160, "tipo": "tri3"}, {"col": 1, "dy": 160, "h": 160}, {"col": 2, "dy": 160, "h": 160}, {"col": 0, "dy": 320, "h": 160}, {"col": 1, "dy": 320, "h": 160}, {"col": 2, "dy": 320, "h": 160}],
    "masas": [{"col": 2, "h": 160, "y0": -440}, {"col": 0, "h": 160, "y0": 340}, {"col": 2, "h": 160, "y0": -1260, "tipo": "tri3"}, {"col": 0, "h": 160, "y0": -60}, {"col": 2, "h": 160, "y0": -1460}, {"col": 0, "h": 160, "y0": -1460, "tipo": "tri3"}, {"col": 2, "h": 160, "y0": -1640, "tipo": "tri"}],
    "tiempo": 28
  },
  // 9 · Zigurat (9, cuatro toques). El truco de la torre al revés y de vuelta arriba: deja pasar la columna de A, recógela
  // bajando y vuelve a subir a por la derecha y la corona.
  // Solución: tres toques hasta C y sube: la caja de C cae sobre ti y las dos de A pasan a dos columnas. Suelta y toca para
  // ir a B: al bajar, las dos cajas de A se pegan a la izquierda, una tras otra. Sube: las dos de C se pegan a la derecha, una
  // caja cae en el centro, el ◢ y la ◣ caen sobre los lados y la última caja corona el zigurat.
  {
    "figura": [{"col": 1, "dy": 0, "h": 160}, {"col": 0, "dy": 160, "h": 160, "tipo": "tri3"}, {"col": 1, "dy": 160, "h": 160}, {"col": 2, "dy": 160, "h": 160, "tipo": "tri"}, {"col": 0, "dy": 320, "h": 160}, {"col": 1, "dy": 320, "h": 160}, {"col": 2, "dy": 320, "h": 160}, {"col": 0, "dy": 480, "h": 160}, {"col": 1, "dy": 480, "h": 160}, {"col": 2, "dy": 480, "h": 160}],
    "masas": [{"col": 1, "h": 160, "y0": -1160}, {"col": 2, "h": 160, "y0": -800}, {"col": 2, "h": 160, "y0": -580}, {"col": 0, "h": 160, "y0": -600}, {"col": 1, "h": 160, "y0": -1700}, {"col": 0, "h": 160, "y0": -1220, "tipo": "tri3"}, {"col": 0, "h": 160, "y0": 0}, {"col": 2, "h": 160, "y0": -1360, "tipo": "tri"}, {"col": 2, "h": 160, "y0": -1100}],
    "tiempo": 30
  },
  // 10 · Casa grande (10, tres toques). Examen, dos ideas encadenadas: eres el pie derecho de la casa (empiezas en C) y la
  // pared izquierda se recoge al final, bajando la casa entera junto a ella.
  // Solución: tres toques hasta C y sube: las dos cajas de A pasan lejos. La caja de C cae sobre ti y la de B se le pega a la
  // izquierda (el dintel de la puerta); crecen el centro y la derecha; la caja de A se pega a la izquierda mientras la ◣
  // cierra el alero derecho; el ◢ cae sobre la caja de A y la última caja cierra el tejado. Luego déjate caer: la caja de A
  // se pega a la pared izquierda y aterrizas sobre la otra, el pie izquierdo. La puerta queda libre.
  {
    "figura": [{"col": 0, "dy": 0, "h": 160, "tipo": "tri3"}, {"col": 1, "dy": 0, "h": 160}, {"col": 2, "dy": 0, "h": 160, "tipo": "tri"}, {"col": 0, "dy": 160, "h": 160}, {"col": 1, "dy": 160, "h": 160}, {"col": 2, "dy": 160, "h": 160}, {"col": 0, "dy": 320, "h": 160}, {"col": 1, "dy": 320, "h": 160}, {"col": 2, "dy": 320, "h": 160}, {"col": 0, "dy": 480, "h": 160}, {"col": 2, "dy": 480, "h": 160}],
    "masas": [{"col": 1, "h": 160, "y0": -1000}, {"col": 2, "h": 160, "y0": -920}, {"col": 1, "h": 160, "y0": -1780}, {"col": 0, "h": 160, "y0": -260}, {"col": 0, "h": 160, "y0": 80}, {"col": 2, "h": 160, "y0": -560}, {"col": 1, "h": 160, "y0": -740}, {"col": 0, "h": 160, "y0": -1600, "tipo": "tri3"}, {"col": 0, "h": 160, "y0": -1320}, {"col": 2, "h": 160, "y0": -1380, "tipo": "tri"}],
    "tiempo": 30
  }
];
