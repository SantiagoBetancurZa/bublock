# BuBlock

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
