// niveles.js · Slapjam #3 · rama edificio. Lo escribe el constructor de niveles (constructor.html, puerto 5253).
// Cada nivel: figura = el hueco del edificio (col 0–2, dy desde la azotea en u, h = 160, tipo "tri" = ◣ (ángulo recto abajo a la izquierda), "tri2" = ◥ (arriba a la derecha); los dos en la misma celda = un cubo);
// masas = los bloques colgados (col, y0 = su borde de arriba al empezar, en u; negativo = encima de la pantalla);
// tiempo = segundos por bloque desde que asoma. Lo leen juego.js y el constructor; se puede editar a mano.
window.NIVELES_EDITADOS = [
  {
    "figura": [{"col": 1, "dy": 0, "h": 160, "tipo": "tri"}, {"col": 1, "dy": 0, "h": 160, "tipo": "tri2"}, {"col": 1, "dy": 160, "h": 160}],
    "masas": [{"col": 1, "h": 160, "y0": 200, "tipo": "tri"}, {"col": 1, "h": 160, "y0": 0, "tipo": "tri2"}]
  },
  {
    "figura": [{"col": 1, "dy": 0, "h": 160}, {"col": 1, "dy": 160, "h": 160, "tipo": "tri"}, {"col": 1, "dy": 160, "h": 160, "tipo": "tri2"}],
    "masas": [{"col": 1, "h": 160, "y0": 0, "tipo": "tri"}, {"col": 1, "h": 160, "y0": -160, "tipo": "tri2"}]
  },
  {
    "figura": [{"col": 2, "dy": 0, "h": 160, "tipo": "tri"}, {"col": 2, "dy": 0, "h": 160, "tipo": "tri2"}, {"col": 1, "dy": 0, "h": 160, "tipo": "tri"}, {"col": 1, "dy": 0, "h": 160, "tipo": "tri2"}, {"col": 0, "dy": 0, "h": 160}],
    "masas": [{"col": 2, "h": 160, "y0": -240, "tipo": "tri2"}, {"col": 2, "h": 160, "y0": -20, "tipo": "tri"}, {"col": 1, "h": 160, "y0": -1120, "tipo": "tri2"}, {"col": 1, "h": 160, "y0": -860, "tipo": "tri"}]
  },
  {
    "figura": [{"col": 2, "dy": 160, "h": 160, "tipo": "tri"}, {"col": 1, "dy": 160, "h": 160}, {"col": 2, "dy": 320, "h": 160}, {"col": 0, "dy": 0, "h": 160, "tipo": "tri"}, {"col": 0, "dy": 160, "h": 160}],
    "masas": [{"col": 0, "h": 160, "y0": -1420, "tipo": "tri"}, {"col": 1, "h": 160, "y0": -940}, {"col": 2, "h": 160, "y0": -400, "tipo": "tri"}, {"col": 2, "h": 160, "y0": 180}]
  },
  {
    "figura": [{"col": 0, "dy": 480, "h": 160, "tipo": "tri"}, {"col": 0, "dy": 480, "h": 160, "tipo": "tri2"}, {"col": 2, "dy": 480, "h": 160, "tipo": "tri"}, {"col": 2, "dy": 480, "h": 160, "tipo": "tri2"}, {"col": 2, "dy": 320, "h": 160, "tipo": "tri"}, {"col": 2, "dy": 320, "h": 160, "tipo": "tri2"}, {"col": 0, "dy": 320, "h": 160, "tipo": "tri"}, {"col": 0, "dy": 320, "h": 160, "tipo": "tri2"}, {"col": 0, "dy": 160, "h": 160, "tipo": "tri"}, {"col": 0, "dy": 160, "h": 160, "tipo": "tri2"}, {"col": 2, "dy": 160, "h": 160, "tipo": "tri"}, {"col": 2, "dy": 160, "h": 160, "tipo": "tri2"}, {"col": 0, "dy": 0, "h": 160, "tipo": "tri"}, {"col": 0, "dy": 0, "h": 160, "tipo": "tri2"}, {"col": 2, "dy": 0, "h": 160, "tipo": "tri"}, {"col": 2, "dy": 0, "h": 160, "tipo": "tri2"}, {"col": 1, "dy": 0, "h": 160}],
    "masas": [{"col": 0, "h": 160, "y0": 560, "tipo": "tri"}, {"col": 2, "h": 160, "y0": 560, "tipo": "tri"}, {"col": 0, "h": 160, "y0": 320, "tipo": "tri2"}, {"col": 2, "h": 160, "y0": 320, "tipo": "tri2"}, {"col": 2, "h": 160, "y0": 0, "tipo": "tri"}, {"col": 0, "h": 160, "y0": 0, "tipo": "tri"}, {"col": 2, "h": 160, "y0": -320, "tipo": "tri2"}, {"col": 0, "h": 160, "y0": -320, "tipo": "tri2"}, {"col": 2, "h": 160, "y0": -800, "tipo": "tri2"}, {"col": 0, "h": 160, "y0": -800, "tipo": "tri2"}, {"col": 0, "h": 160, "y0": -640, "tipo": "tri"}, {"col": 2, "h": 160, "y0": -640, "tipo": "tri"}, {"col": 2, "h": 160, "y0": -1280, "tipo": "tri"}, {"col": 0, "h": 160, "y0": -1280, "tipo": "tri"}, {"col": 2, "h": 160, "y0": -1920, "tipo": "tri2"}, {"col": 0, "h": 160, "y0": -1600, "tipo": "tri2"}]
  },
  {
    "figura": [{"col": 0, "dy": 0, "h": 160}, {"col": 1, "dy": 0, "h": 160}, {"col": 2, "dy": 0, "h": 160}, {"col": 0, "dy": 320, "h": 160}, {"col": 2, "dy": 160, "h": 160}, {"col": 2, "dy": 320, "h": 160}, {"col": 0, "dy": 160, "h": 160, "tipo": "tri"}, {"col": 0, "dy": 160, "h": 160, "tipo": "tri2"}],
    "masas": [{"col": 0, "h": 160, "y0": -260, "tipo": "tri2"}, {"col": 1, "h": 160, "y0": -1060}, {"col": 2, "h": 160, "y0": 460}, {"col": 2, "h": 160, "y0": 140}, {"col": 0, "h": 160, "y0": 100, "tipo": "tri"}, {"col": 0, "h": 160, "y0": -1280}, {"col": 0, "h": 160, "y0": 500}],
    "tiempo": 20
  },
  {
    "figura": [{"col": 0, "dy": 160, "h": 160, "tipo": "tri"}, {"col": 0, "dy": 160, "h": 160, "tipo": "tri2"}, {"col": 0, "dy": 480, "h": 160, "tipo": "tri"}, {"col": 0, "dy": 480, "h": 160, "tipo": "tri2"}, {"col": 2, "dy": 480, "h": 160, "tipo": "tri"}, {"col": 2, "dy": 480, "h": 160, "tipo": "tri2"}, {"col": 1, "dy": 480, "h": 160}, {"col": 0, "dy": 0, "h": 160}, {"col": 0, "dy": 320, "h": 160}],
    "masas": [{"col": 0, "h": 160, "y0": -1960}, {"col": 0, "h": 160, "y0": -1100, "tipo": "tri"}, {"col": 0, "h": 160, "y0": -1500, "tipo": "tri2"}, {"col": 0, "h": 160, "y0": 120, "tipo": "tri2"}, {"col": 0, "h": 160, "y0": 520, "tipo": "tri"}, {"col": 0, "h": 160, "y0": -540}, {"col": 2, "h": 160, "y0": 520, "tipo": "tri"}, {"col": 2, "h": 160, "y0": 120, "tipo": "tri2"}],
    "tiempo": 35
  },
  {
    "figura": [{"col": 0, "dy": 0, "h": 160}, {"col": 0, "dy": 320, "h": 160}, {"col": 2, "dy": 0, "h": 160}, {"col": 2, "dy": 160, "h": 160}, {"col": 2, "dy": 320, "h": 160}, {"col": 0, "dy": 480, "h": 160}, {"col": 1, "dy": 0, "h": 160}, {"col": 2, "dy": 480, "h": 160, "tipo": "tri"}, {"col": 2, "dy": 480, "h": 160, "tipo": "tri2"}, {"col": 1, "dy": 320, "h": 160}, {"col": 0, "dy": 160, "h": 160}],
    "masas": [{"col": 2, "h": 160, "y0": 580, "tipo": "tri"}, {"col": 0, "h": 160, "y0": -60}, {"col": 2, "h": 160, "y0": -320}, {"col": 2, "h": 160, "y0": -760}, {"col": 0, "h": 160, "y0": -1120}, {"col": 0, "h": 160, "y0": -1560}, {"col": 1, "h": 160, "y0": -1560}, {"col": 2, "h": 160, "y0": -1560}, {"col": 2, "h": 160, "y0": 240, "tipo": "tri2"}, {"col": 1, "h": 160, "y0": -60}]
  },
  {
    "figura": [{"col": 2, "dy": 0, "h": 160}, {"col": 1, "dy": 0, "h": 160}, {"col": 0, "dy": 0, "h": 160}, {"col": 0, "dy": 160, "h": 160}, {"col": 0, "dy": 320, "h": 160}, {"col": 1, "dy": 480, "h": 160}, {"col": 2, "dy": 480, "h": 160}, {"col": 0, "dy": 480, "h": 160, "tipo": "tri"}, {"col": 0, "dy": 480, "h": 160, "tipo": "tri2"}],
    "masas": [{"col": 2, "h": 160, "y0": 600}, {"col": 1, "h": 160, "y0": 420}, {"col": 0, "h": 160, "y0": -800}, {"col": 0, "h": 160, "y0": -560}, {"col": 1, "h": 160, "y0": -1220}, {"col": 2, "h": 160, "y0": -1700}, {"col": 0, "h": 160, "y0": -300, "tipo": "tri2"}, {"col": 0, "h": 160, "y0": -120, "tipo": "tri"}],
    "tiempo": 17
  },
  {
    "figura": [{"col": 2, "dy": 160, "h": 160}, {"col": 2, "dy": 480, "h": 160}, {"col": 1, "dy": 480, "h": 160}, {"col": 0, "dy": 480, "h": 160}, {"col": 2, "dy": 320, "h": 160}, {"col": 2, "dy": 0, "h": 160, "tipo": "tri"}, {"col": 2, "dy": 0, "h": 160, "tipo": "tri2"}],
    "masas": [{"col": 0, "h": 160, "y0": 60}, {"col": 2, "h": 160, "y0": 60}, {"col": 2, "h": 160, "y0": -300}, {"col": 2, "h": 160, "y0": -500}, {"col": 2, "h": 160, "y0": -880, "tipo": "tri"}, {"col": 2, "h": 160, "y0": -1100, "tipo": "tri2"}]
  },
  {
    "figura": [{"col": 0, "dy": 480, "h": 160}, {"col": 0, "dy": 320, "h": 160}, {"col": 0, "dy": 160, "h": 160}, {"col": 0, "dy": 0, "h": 160}, {"col": 1, "dy": 0, "h": 160}, {"col": 2, "dy": 0, "h": 160}, {"col": 2, "dy": 320, "h": 160}, {"col": 2, "dy": 160, "h": 160}, {"col": 2, "dy": 480, "h": 160}, {"col": 1, "dy": 320, "h": 160, "tipo": "tri"}, {"col": 1, "dy": 320, "h": 160, "tipo": "tri2"}],
    "masas": [{"col": 1, "h": 160, "y0": 300, "tipo": "tri"}, {"col": 1, "h": 160, "y0": 120, "tipo": "tri2"}, {"col": 0, "h": 160, "y0": 520}, {"col": 2, "h": 160, "y0": 440}, {"col": 0, "h": 160, "y0": -800}, {"col": 2, "h": 160, "y0": -1060}, {"col": 0, "h": 160, "y0": -1260}, {"col": 2, "h": 160, "y0": -1460}, {"col": 1, "h": 160, "y0": -1740}, {"col": 2, "h": 160, "y0": -1980}]
  },
  {
    "figura": [{"col": 1, "dy": 0, "h": 160}, {"col": 0, "dy": 0, "h": 160}, {"col": 0, "dy": 160, "h": 160, "tipo": "tri2"}, {"col": 1, "dy": 160, "h": 160, "tipo": "tri"}, {"col": 1, "dy": 320, "h": 160, "tipo": "tri2"}, {"col": 2, "dy": 0, "h": 160}, {"col": 2, "dy": 320, "h": 160}, {"col": 1, "dy": 480, "h": 160}, {"col": 0, "dy": 480, "h": 160}, {"col": 2, "dy": 480, "h": 160}],
    "masas": [{"col": 0, "h": 160, "y0": -1760}, {"col": 1, "h": 160, "y0": -1760}, {"col": 0, "h": 160, "y0": -1440, "tipo": "tri2"}, {"col": 1, "h": 160, "y0": -1140, "tipo": "tri"}, {"col": 1, "h": 160, "y0": -920, "tipo": "tri2"}, {"col": 2, "h": 160, "y0": -380}, {"col": 2, "h": 160, "y0": -160}, {"col": 1, "h": 160, "y0": 300}, {"col": 0, "h": 160, "y0": 540}],
    "tiempo": 30
  },
  {
    "figura": [{"col": 0, "dy": 160, "h": 160}, {"col": 1, "dy": 160, "h": 160, "tipo": "tri"}, {"col": 1, "dy": 160, "h": 160, "tipo": "tri2"}, {"col": 2, "dy": 160, "h": 160}, {"col": 1, "dy": 320, "h": 160, "tipo": "tri"}, {"col": 1, "dy": 320, "h": 160, "tipo": "tri2"}, {"col": 0, "dy": 0, "h": 160, "tipo": "tri"}, {"col": 2, "dy": 0, "h": 160, "tipo": "tri"}, {"col": 1, "dy": 480, "h": 160, "tipo": "tri2"}, {"col": 0, "dy": 320, "h": 160, "tipo": "tri2"}, {"col": 2, "dy": 320, "h": 160}],
    "masas": [{"col": 0, "h": 160, "y0": -1700, "tipo": "tri"}, {"col": 2, "h": 160, "y0": -1700, "tipo": "tri"}, {"col": 0, "h": 160, "y0": -1340}, {"col": 2, "h": 160, "y0": -1340}, {"col": 1, "h": 160, "y0": -960, "tipo": "tri2"}, {"col": 1, "h": 160, "y0": -760, "tipo": "tri"}, {"col": 0, "h": 160, "y0": -240, "tipo": "tri2"}, {"col": 1, "h": 160, "y0": 200, "tipo": "tri"}, {"col": 1, "h": 160, "y0": 20, "tipo": "tri2"}, {"col": 0, "h": 160, "y0": 480, "tipo": "tri2"}]
  }
];
