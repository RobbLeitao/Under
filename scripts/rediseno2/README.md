# Rediseño 2.0: generador de personajes

Herramientas de arte del rediseño 2.0 (diseño, todavía sin usar en el juego). Los personajes no se dibujan a mano píxel por píxel: se arman con formas (polígonos, elipses y cápsulas) y el generador las pinta con volumen. Así salen en cualquier resolución y todas las vistas usan el mismo muñeco.

Requisitos: Python 3 con Pillow. Para las capturas (`shot_t.py`), Playwright.

## Cómo se usa

Cada `*_canvas.py` arma los tableros de un personaje (los `.dc.html` del canvas de Claude Design) en `salida/`, o en la carpeta que indique `UNDER_CANVAS`:

```
python3 raulo_canvas.py
UNDER_CANVAS=/ruta/al/canvas python3 nube_canvas.py
```

## La plantilla de cada personaje

Una fila por personaje (o por variante), con tres tableros:

1. **Hoja** (`R2-<id>`): quieto respirando, perfil, espalda, caminatas (6 cuadros de perfil, 4 de frente y de espalda), habla, expresiones, señala y agarra.
2. **Ojos** (`R2-<id>-ojos`): mira a los costados, arriba y abajo, y parpadea. No va si los ojos no se ven (Nikola con los aviadores).
3. **8 direcciones y profundidad** (`R2-<id>-direcciones`): las 8 vistas, las caminatas en diagonal y la prueba de profundidad (se aleja al 62% y vuelve).

## Archivos

- `rig2.py`: el lienzo. Primitivas, sombreado por material (luz arriba a la izquierda), contorno de color, escala de la cabeza, `alto` (estira el cuerpo para los más altos) y `espejo` (para los que no se espejan).
- `personajes2.py`: paletas, cuerpos (`FORMAS`), caras del jugador y de Nikola, y las vistas de frente, espalda y perfil. Variantes con `ACC`: `'puesto'` y `'mano'` (el pasamontañas de Nikola), `'bajo'` (Jota con el bajo).
- `diagonal.py`: las vistas de tres cuartos (adelante y atrás).
- `raulo.py`, `jota.py`, `nube.py`: las cabezas y paletas de cada uno.
- `bajo.py`: el bajo de Jota, en 3D simple y proyectado en cada vista. Jota es diestro: hacia la izquierda se dibuja aparte, sin espejar.
- `perro2.py`: el perro de la cuadra, armado en 3D simple y girado para las 8 direcciones.
- `rediseno2_canvas.py`, `profundidad_canvas.py`, `ojos_canvas.py`: los tres tableros de la plantilla.
- `rediseno_canvas.py`, `rig.py`, `pj_jugador.py`, `pj_nikola.py`: la primera vuelta del rediseño (la regla y la comparación x2 o x4).
- `medir.py`: mide alto total, alto y ancho de la cabeza, y ancho de hombros (la regla cuerpo-cabeza).
- `shot_t.py`: captura un tablero con Playwright en distintos momentos de la animación.
