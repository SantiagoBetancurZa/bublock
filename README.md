# BuBlock

**Play it on itch.io:** https://santiago-betancur.itch.io/bublock

A one-button puzzle game: you are the hook of a crane building with blocks. Hold to rise, release to drop,
tap to switch columns. Pick up the blocks in the right order, build the level's shape and lower it into the gap.
Made in November 2026 for Slapjam #3 and entered in GitHub Game Off 2026 (theme: SHIFT).

---

Juego de un solo botón: eres el gancho de una grúa y armas un edificio con bloques. Mantén para subir, suelta para bajar,
toca para cambiar de columna. Engancha los bloques en el orden justo, arma la figura del nivel y bájala al hueco.

Esta es la versión 42 (30 nov 2026): el nombre BuBlock con su logo en la bienvenida, el bloque inicial con cara
(ojos, cejas y diez emociones) y piecitos, y las secciones que se abren en cadena (Fácil ya no viene abierta).

## Jugar en local

Es una página estática: sírvela desde esta carpeta y abre `index.html`.

```bash
python3 -m http.server 8000
```

Luego abre http://localhost:8000 en el navegador.

## Qué hay

- 53 niveles en cinco secciones: Muy fácil, Fácil, Normal, Difícil y Leyenda.
- Seis idiomas: español, inglés, portugués, chino, ruso e hindi.
- Ranking: fuera de claude.ai usa Firebase (`ranking-config.js`); si no hay configuración, se guarda en el navegador.

## Copyright

© 2026 Gamification Lab. All rights reserved.

The source code is public so it can be read as part of GitHub Game Off. It is not open source: no license is granted
to copy, modify, redistribute or reuse the code, art, music, characters or levels.
