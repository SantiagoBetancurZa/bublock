// niveles-muyfacil.js · Slapjam #3 · rama edificio · sección muyfacil. Lo escribe el constructor de niveles (constructor.html, puerto 5253).
// Mismo formato que niveles.js: figura = el hueco del edificio (col 0–2, dy desde la azotea en u, h = 160, tipo = una forma de formas.js; las dos mitades de una pareja comparten celda);
// masas = los bloques colgados (col, y0 = su borde de arriba al empezar, en u; negativo = encima de la pantalla); tiempo = segundos por bloque desde que asoma.
// Formas de esta sección: ■ ◣ ◥. Lo leen juego.js, el constructor y tools/resolver.mjs; se puede editar a mano.
window.NIVELES_SECCIONES = window.NIVELES_SECCIONES || {};
NIVELES_SECCIONES.muyfacil = [
  {
    "figura": [{"col": 0, "dy": 0, "h": 160}, {"col": 1, "dy": 0, "h": 160}],
    "masas": [{"col": 0, "h": 160, "y0": 580}]
  },
  {
    "figura": [{"col": 1, "dy": 0, "h": 160}, {"col": 2, "dy": 0, "h": 160}],
    "masas": [{"col": 2, "h": 160, "y0": 480}]
  },
  {
    "figura": [{"col": 1, "dy": 0, "h": 160}, {"col": 1, "dy": 160, "h": 160}],
    "masas": [{"col": 1, "h": 160, "y0": 480}]
  },
  {
    "figura": [{"col": 1, "dy": 0, "h": 160}, {"col": 1, "dy": 160, "h": 160}, {"col": 1, "dy": 320, "h": 160}],
    "masas": [{"col": 1, "h": 160, "y0": 320}, {"col": 1, "h": 160, "y0": -80}]
  },
  {
    "figura": [{"col": 0, "dy": 0, "h": 160}, {"col": 1, "dy": 0, "h": 160}, {"col": 2, "dy": 0, "h": 160}],
    "masas": [{"col": 0, "h": 160, "y0": 500}, {"col": 2, "h": 160, "y0": -20}]
  },
  {
    "figura": [{"col": 0, "dy": 160, "h": 160}, {"col": 1, "dy": 160, "h": 160}, {"col": 2, "dy": 160, "h": 160}, {"col": 1, "dy": 0, "h": 160}],
    "masas": [{"col": 0, "h": 160, "y0": -500}, {"col": 1, "h": 160, "y0": 0}, {"col": 2, "h": 160, "y0": 520}]
  },
  {
    "figura": [{"col": 0, "dy": 0, "h": 160}, {"col": 1, "dy": 0, "h": 160}, {"col": 2, "dy": 0, "h": 160}, {"col": 1, "dy": 160, "h": 160}, {"col": 1, "dy": 320, "h": 160}],
    "masas": [{"col": 1, "h": 160, "y0": 420}, {"col": 1, "h": 160, "y0": -20}, {"col": 2, "h": 160, "y0": -140}, {"col": 0, "h": 160, "y0": -120}]
  },
  {
    "figura": [{"col": 0, "dy": 0, "h": 160}, {"col": 1, "dy": 0, "h": 160}, {"col": 2, "dy": 0, "h": 160}, {"col": 2, "dy": 160, "h": 160}, {"col": 1, "dy": 160, "h": 160}, {"col": 0, "dy": 160, "h": 160}, {"col": 0, "dy": 320, "h": 160}, {"col": 1, "dy": 320, "h": 160}, {"col": 2, "dy": 320, "h": 160}],
    "masas": [{"col": 0, "h": 160, "y0": 540}, {"col": 2, "h": 160, "y0": 540}, {"col": 2, "h": 160, "y0": 260}, {"col": 1, "h": 160, "y0": 260}, {"col": 0, "h": 160, "y0": 260}, {"col": 2, "h": 160, "y0": -60}, {"col": 1, "h": 160, "y0": -60}, {"col": 0, "h": 160, "y0": -60}]
  },
  {
    "figura": [{"col": 0, "dy": 0, "h": 160}, {"col": 1, "dy": 0, "h": 160}, {"col": 2, "dy": 0, "h": 160}, {"col": 2, "dy": 160, "h": 160}, {"col": 1, "dy": 160, "h": 160}, {"col": 0, "dy": 160, "h": 160}, {"col": 0, "dy": 320, "h": 160}, {"col": 1, "dy": 320, "h": 160}, {"col": 2, "dy": 320, "h": 160}, {"col": 2, "dy": 480, "h": 160}, {"col": 1, "dy": 480, "h": 160}, {"col": 0, "dy": 480, "h": 160}],
    "masas": [{"col": 0, "h": 160, "y0": 500}, {"col": 2, "h": 160, "y0": 500}, {"col": 0, "h": 160, "y0": 280}, {"col": 1, "h": 160, "y0": 280}, {"col": 2, "h": 160, "y0": 280}, {"col": 2, "h": 160, "y0": 80}, {"col": 1, "h": 160, "y0": -120}, {"col": 0, "h": 160, "y0": -360}, {"col": 0, "h": 160, "y0": -620}, {"col": 1, "h": 160, "y0": -880}, {"col": 2, "h": 160, "y0": -1120}]
  },
  {
    "figura": [{"col": 2, "dy": 0, "h": 160}, {"col": 1, "dy": 0, "h": 160}, {"col": 0, "dy": 0, "h": 160}, {"col": 0, "dy": 160, "h": 160}, {"col": 0, "dy": 320, "h": 160}, {"col": 0, "dy": 480, "h": 160}, {"col": 1, "dy": 480, "h": 160}, {"col": 2, "dy": 320, "h": 160}, {"col": 2, "dy": 480, "h": 160}, {"col": 1, "dy": 320, "h": 160, "tipo": "tri"}],
    "masas": [{"col": 2, "h": 160, "y0": -1440}, {"col": 1, "h": 160, "y0": -1440}, {"col": 0, "h": 160, "y0": -1440}, {"col": 0, "h": 160, "y0": -1240}, {"col": 0, "h": 160, "y0": -1060}, {"col": 1, "h": 160, "y0": -800}, {"col": 2, "h": 160, "y0": -800}, {"col": 2, "h": 160, "y0": -1080}, {"col": 1, "h": 160, "y0": -1060, "tipo": "tri"}]
  }
];
