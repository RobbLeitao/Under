"""Grilla de pixel art: se pinta con letras, cada letra es un color de la paleta.
Se exporta a SVG con contorno automático (como los personajes: escena.py)."""
import math

OUTLINE = '#140f1c'


class Grilla:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.g = [['.'] * w for _ in range(h)]

    def p(self, x, y, c):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < self.w and 0 <= y < self.h:
            self.g[y][x] = c

    def get(self, x, y):
        if 0 <= x < self.w and 0 <= y < self.h:
            return self.g[y][x]
        return '.'

    def rect(self, x, y, w, h, c):
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                self.p(xx, yy, c)

    def disco(self, cx, cy, r, c, r_in=None):
        for yy in range(int(cy - r - 1), int(cy + r + 2)):
            for xx in range(int(cx - r - 1), int(cx + r + 2)):
                d = math.hypot(xx - cx, yy - cy)
                if d <= r + 0.35 and (r_in is None or d > r_in + 0.35):
                    self.p(xx, yy, c)

    def linea(self, x0, y0, x1, y1, c, grosor=1):
        n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
        for i in range(n + 1):
            t = i / n
            x = x0 + (x1 - x0) * t
            y = y0 + (y1 - y0) * t
            for k in range(grosor):
                self.p(x + k, y, c)

    def mapa(self, ox, oy, filas, transparente='.'):
        for j, fila in enumerate(filas):
            for i, ch in enumerate(fila):
                if ch != transparente:
                    self.p(ox + i, oy + j, ch)

    def espejada(self):
        n = Grilla(self.w, self.h)
        n.g = [fila[::-1] for fila in self.g]
        return n

    def svg(self, pal, contorno=True, sin_contorno=()):
        """sin_contorno: letras que no generan contorno (vidrios, luces sueltas)."""
        out = []
        llenas = {(x, y) for y in range(self.h) for x in range(self.w)
                  if self.g[y][x] != '.' and self.g[y][x] not in sin_contorno}
        if contorno:
            for y in range(self.h):
                for x in range(self.w):
                    if self.g[y][x] != '.':
                        continue
                    if any((x + dx, y + dy) in llenas for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                        out.append(f'<rect x="{x}" y="{y}" width="1" height="1" fill="{OUTLINE}"/>')
        for y in range(self.h):
            x = 0
            while x < self.w:
                ch = self.g[y][x]
                if ch == '.':
                    x += 1
                    continue
                x2 = x
                while x2 < self.w and self.g[y][x2] == ch:
                    x2 += 1
                out.append(f'<rect x="{x}" y="{y}" width="{x2 - x}" height="1" fill="{pal[ch]}"/>')
                x = x2
        return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{self.w}" height="{self.h}" '
                f'viewBox="0 0 {self.w} {self.h}" shape-rendering="crispEdges">\n' + '\n'.join(out) + '\n</svg>\n')


# Dígitos de 3x5 para carteles de LED
DIGITOS = {
    '0': ['###', '#.#', '#.#', '#.#', '###'],
    '1': ['.#.', '##.', '.#.', '.#.', '###'],
    '2': ['###', '..#', '###', '#..', '###'],
    '3': ['###', '..#', '.##', '..#', '###'],
    '5': ['###', '#..', '###', '..#', '###'],
}


def texto(g, x, y, s, c):
    for ch in s:
        for j, fila in enumerate(DIGITOS[ch]):
            for i, v in enumerate(fila):
                if v == '#':
                    g.p(x + i, y + j, c)
        x += 4
