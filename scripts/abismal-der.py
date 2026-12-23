"""Versión de la camioneta de Abismal mirando a la derecha, con ABISMAL al derecho.
Espeja la carrocería y vuelve a espejar la franja de las letras (filas 27 a 31, x 32 a 61).
Uso (desde la raíz del repo): python3 scripts/abismal-der.py"""
import re

ESC = 'public/assets/escenas'
W, H = 87, 51
LETRAS = (32, 62, 27, 32)  # x0, x1 (sin incluir), y0, y1 (sin incluir)

for n in (1, 2):
    s = open(f'{ESC}/camioneta-abismal-{n}.svg').read()
    g = [[None] * W for _ in range(H)]
    for x, y, w, h, f in re.findall(r'<rect x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)" fill="(#\w+)"/>', s):
        for yy in range(int(y), int(y) + int(h)):
            for xx in range(int(x), int(x) + int(w)):
                g[yy][xx] = f
    e = [fila[::-1] for fila in g]
    x0, x1, y0, y1 = LETRAS
    for y in range(y0, y1):
        tramo = g[y][x0:x1]
        nx0 = W - x1
        e[y][nx0:nx0 + (x1 - x0)] = tramo
    rects = []
    for y in range(H):
        x = 0
        while x < W:
            c = e[y][x]
            if c is None:
                x += 1
                continue
            x2 = x
            while x2 < W and e[y][x2] == c:
                x2 += 1
            rects.append(f'<rect x="{x}" y="{y}" width="{x2 - x}" height="1" fill="{c}"/>')
            x = x2
    # el barro (rects semitransparentes), espejado; el que cae sobre las letras va con ellas
    for x, y, w, h, f, o in re.findall(r'<rect x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)" fill="(#\w+)" opacity="([\d.]+)"/>', s):
        x, y, w = int(x), int(y), int(w)
        if x0 <= x < x1 and y0 <= y < y1:
            nx = (W - x1) + (x - x0)
        else:
            nx = W - x - w
        rects.append(f'<rect x="{nx}" y="{y}" width="{w}" height="{h}" fill="{f}" opacity="{o}"/>')
    open(f'{ESC}/camioneta-abismal-der-{n}.svg', 'w').write(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" shape-rendering="crispEdges">\n'
        + '\n'.join(rects) + '\n</svg>\n')
print('ok')
