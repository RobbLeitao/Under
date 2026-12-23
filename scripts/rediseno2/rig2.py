"""Rediseño 2.0, segunda vuelta: el muñeco se dibuja con formas (no con mapas a mano), así se
puede generar en cualquier resolución: S=1 es la grilla x2 (640x280) y S=2 la grilla x4
(1280x560, sin escalar). Todas las medidas están en la grilla x2 y se multiplican por S.

Cada pieza se pinta con su material (luz, base, sombra, sombra honda) y se sombrea sola como
un volumen con la luz arriba a la izquierda. Contorno de color, como hoy."""
import math
from PIL import Image, ImageDraw

FONDO = (0x0b, 0x08, 0x10)


def hexa(c):
    c = c.lstrip('#')
    return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))


def mezclar(a, b, t):
    return tuple(int(a[i] * (1 - t) + b[i] * t) for i in range(3))


def oscuro(m, t=0.3):
    return tuple('#%02x%02x%02x' % mezclar(hexa(c), FONDO, t) for c in m)


def punta(o, ang, largo):
    a = math.radians(ang)
    return (o[0] + math.sin(a) * largo, o[1] + math.cos(a) * largo)


class _Oculto(Exception):
    pass


class Lienzo:
    def __init__(self, S=1, w=64, h=118, margen=6):
        self.S = S
        self.W, self.H = w * S, h * S
        self.cx = (w // 2) * S
        self.pieza = [[None] * self.W for _ in range(self.H)]
        self.plano = set()   # piezas sin volumen (un solo tono: ojos, boca, detalles)
        self.dy = 0
        self.k, self.piv = 1.0, (0, 0)   # escala de la cabeza alrededor del cuello
        self.kx = 1.0                    # ancho extra de la cabeza
        self.alto = 1.0                  # estira el cuerpo (de los hombros al piso) para los más altos
        self.espejo = False              # dibujar mirando al otro lado (para los que no se espejan, como Jota con el bajo)
        self.warp = None                 # giro 3/4 de la cabeza: f(x, y, pieza) -> x o None (no se ve)
        self.pieza_actual = None
        self.margen = margen            # aire arriba, para las cabezas grandes

    def _p(self, x, y):
        px, py = self.piv
        x, y = px + (x - px) * self.k * self.kx, py + (y - py) * self.k
        if self.alto != 1.0:
            # el piso queda donde está: lo de abajo del cuello se estira y la cabeza sube entera
            y = 106 - (106 - y) * self.alto if y >= 40 else y - (106 - 40) * (self.alto - 1)
        if self.warp:
            x = self.warp(x, y, self.pieza_actual)
            if x is None:
                raise _Oculto
        return (self.cx + (-x if self.espejo else x) * self.S, (y + self.dy + self.margen) * self.S)

    def _aplicar(self, dib, pieza):
        m = Image.new('L', (self.W, self.H), 0)
        dib(ImageDraw.Draw(m))
        px = m.load()
        for y in range(self.H):
            fila = self.pieza[y]
            for x in range(self.W):
                if px[x, y]:
                    fila[x] = pieza

    def poligono(self, pts, pieza):
        self.pieza_actual = pieza
        try:
            return self._poligono(pts, pieza)
        except _Oculto:
            return

    def _poligono(self, pts, pieza):
        q = [self._p(x, y) for x, y in pts]
        self._aplicar(lambda d: d.polygon(q, fill=255), pieza)

    def elipse(self, c, rx, ry, pieza):
        self.pieza_actual = pieza
        try:
            return self._elipse(c, rx, ry, pieza)
        except _Oculto:
            return

    def _elipse(self, c, rx, ry, pieza):
        x, y = self._p(*c)
        if self.warp:
            x0, _ = self._p(c[0] - rx, c[1])
            x1, _ = self._p(c[0] + rx, c[1])
            rx, ry = max(0.5 * self.S, abs(x1 - x0) / 2), ry * self.S * self.k
            x = (x0 + x1) / 2
        else:
            rx, ry = rx * self.S * self.k * self.kx, ry * self.S * self.k
        self._aplicar(lambda d: d.ellipse([x - rx, y - ry, x + rx, y + ry], fill=255), pieza)

    def capsula(self, a, b, r0, r1, pieza):
        self.pieza_actual = pieza
        try:
            return self._capsula(a, b, r0, r1, pieza)
        except _Oculto:
            return

    def _capsula(self, a, b, r0, r1, pieza):
        (x0, y0), (x1, y1) = self._p(*a), self._p(*b)
        r0, r1 = r0 * self.S * self.k, r1 * self.S * self.k
        dx, dy = x1 - x0, y1 - y0
        L = math.hypot(dx, dy) or 1
        nx, ny = -dy / L, dx / L
        q = [(x0 + nx * r0, y0 + ny * r0), (x1 + nx * r1, y1 + ny * r1),
             (x1 - nx * r1, y1 - ny * r1), (x0 - nx * r0, y0 - ny * r0)]

        def dib(d):
            d.polygon(q, fill=255)
            d.ellipse([x0 - r0, y0 - r0, x0 + r0, y0 + r0], fill=255)
            d.ellipse([x1 - r1, y1 - r1, x1 + r1, y1 + r1], fill=255)
        self._aplicar(dib, pieza)

    def linea(self, pts, grosor, pieza):
        self.pieza_actual = pieza
        try:
            return self._linea(pts, grosor, pieza)
        except _Oculto:
            return

    def _linea(self, pts, grosor, pieza):
        q = [self._p(x, y) for x, y in pts]
        g = max(1, round(grosor * self.S * self.k))
        self._aplicar(lambda d: d.line(q, fill=255, width=g), pieza)

    def imagen(self, materiales, luz_desde=None):
        """luz_desde: para cada pieza, el borde que recibe la luz ('izq' por defecto)."""
        W, H, P = self.W, self.H, self.pieza
        col = {}
        for y in range(H):
            x = 0
            while x < W:
                p = P[y][x]
                if p is None:
                    x += 1
                    continue
                mat = p.split('#')[0]
                x2 = x
                while x2 < W and P[y][x2] is not None and P[y][x2].split('#')[0] == mat:
                    x2 += 1
                # el volumen de la pieza sigue por debajo de los detalles planos (ojos, cejas, nariz):
                # la luz y la sombra se calculan sobre todo el ancho, para que no parezcan dos caras
                if mat not in self.plano:
                    fin, j = x2, x2
                    while j < W and P[y][j] is not None:
                        mj = P[y][j].split('#')[0]
                        if mj == mat:
                            fin = j + 1
                        elif mj not in self.plano:
                            break
                        j += 1
                    if fin > x2:
                        x2 = fin
                tonos = [hexa(t) for t in materiales[mat]]
                while len(tonos) < 4:
                    tonos.append(mezclar(tonos[-1], FONDO, 0.35))
                base, luz, sombra, honda = tonos
                n = x2 - x
                plano = mat in self.plano
                for i in range(n):
                    pm = P[y][x + i].split('#')[0]
                    if pm != mat:
                        col[(x + i, y)] = hexa(materiales[pm][0])
                        continue
                    if plano:
                        c = base
                    else:
                        t = (i + 0.5) / n
                        arriba = y == 0 or P[y - 1][x + i] is None
                        if (n >= 3 * self.S and t < 0.2) or (arriba and t < 0.65):
                            c = luz
                        elif n >= 5 * self.S and t > 0.84:
                            c = honda
                        elif t > 0.62:
                            c = sombra
                        else:
                            c = base
                    col[(x + i, y)] = c
                x = x2
        im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        px = im.load()
        for (x, y), c in col.items():
            px[x, y] = c + (255,)
        for y in range(H):
            for x in range(W):
                if (x, y) in col:
                    continue
                for dx, dy in ((0, 1), (1, 0), (-1, 0), (0, -1)):
                    v = col.get((x + dx, y + dy))
                    if v:
                        px[x, y] = mezclar(v, FONDO, 0.72) + (255,)
                        break
        return im
