"""Rediseño 2.0 de los personajes: el doble de píxeles, proporciones menos cabezonas, tres vistas
(frente, perfil y espalda) y caminatas de 6 cuadros de perfil y 4 de frente y de espalda.

Cada personaje es un esqueleto simple (cadera, rodillas, hombros, codos) con piezas de ropa que
se pintan con su material (base, luz y sombra) y se sombrean solas con la luz arriba a la
izquierda. Las cabezas se dibujan a mano, píxel por píxel, en cada vista.
Unidades nuevas: 1 píxel = la mitad de una unidad vieja (la escena pasa de 320x140 a 640x280)."""
import math
from PIL import Image, ImageDraw

W, H = 64, 112          # lienzo de cada cuadro
CX, PISO = 32, 106      # centro y línea de los pies
FONDO = (0x0b, 0x08, 0x10)


def hexa(c):
    c = c.lstrip('#')
    return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))


def mezclar(a, b, t):
    return tuple(int(a[i] * (1 - t) + b[i] * t) for i in range(3))


# Proporciones: el cuerpo (debajo del cuello, y > CUELLO) se achica a CUERPO para que la cabeza
# quede en un cuarto del alto, y todo baja para que los pies sigan en el PISO.
CUELLO, CUERPO = 24, 0.86
BAJA = PISO - (CUELLO + (PISO - CUELLO) * CUERPO)


def T(y):
    return (y if y <= CUELLO else CUELLO + (y - CUELLO) * CUERPO) + BAJA


class Lienzo:
    """Grilla de piezas: cada píxel guarda qué pieza lo pintó (pintor: lo último queda arriba)."""

    def __init__(self):
        self.pieza = [[None] * W for _ in range(H)]
        self.color_fijo = {}   # (x, y) -> color, para las cabezas dibujadas a mano

    def _mascara(self, dibujar):
        m = Image.new('L', (W, H), 0)
        dibujar(ImageDraw.Draw(m))
        return m

    def _aplicar(self, m, pieza):
        px = m.load()
        for y in range(H):
            for x in range(W):
                if px[x, y]:
                    self.pieza[y][x] = pieza
                    self.color_fijo.pop((x, y), None)

    def poligono(self, puntos, pieza):
        pts = [(CX + x, T(y)) for x, y in puntos]
        self._aplicar(self._mascara(lambda d: d.polygon(pts, fill=255)), pieza)

    def capsula(self, a, b, r0, r1, pieza):
        (x0, y0), (x1, y1) = (a[0], T(a[1])), (b[0], T(b[1]))
        dx, dy = x1 - x0, y1 - y0
        L = math.hypot(dx, dy) or 1
        nx, ny = -dy / L, dx / L
        pts = [(x0 + nx * r0, y0 + ny * r0), (x1 + nx * r1, y1 + ny * r1),
               (x1 - nx * r1, y1 - ny * r1), (x0 - nx * r0, y0 - ny * r0)]

        def dib(d):
            d.polygon([(CX + x, y) for x, y in pts], fill=255)
            for (x, y, r) in ((x0, y0, r0), (x1, y1, r1)):
                d.ellipse([CX + x - r, y - r, CX + x + r, y + r], fill=255)
        self._aplicar(self._mascara(dib), pieza)

    def mapa(self, ox, oy, filas, pal, pieza):
        oy = round(T(oy)) if oy > CUELLO else round(oy + BAJA)
        for j, fila in enumerate(filas):
            for i, ch in enumerate(fila):
                if ch == '.':
                    continue
                x, y = CX + ox + i, oy + j
                if 0 <= x < W and 0 <= y < H:
                    self.pieza[y][x] = pieza
                    self.color_fijo[(x, y)] = hexa(pal[ch])

    def imagen(self, materiales, desplazar_y=0):
        """Sombreado de volumen: en cada fila, cada pieza se pinta como un cilindro con la luz
        arriba a la izquierda (luz, base, sombra y sombra honda según dónde cae el píxel)."""
        im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        P = self.pieza
        col = {}
        for y in range(H):
            x = 0
            while x < W:
                p = P[y][x]
                if p is None or (x, y) in self.color_fijo:
                    if p is not None:
                        col[(x, y)] = self.color_fijo[(x, y)]
                    x += 1
                    continue
                x2 = x
                mat = p.split('#')[0]
                while x2 < W and P[y][x2] is not None and P[y][x2].split('#')[0] == mat and (x2, y) not in self.color_fijo:
                    x2 += 1
                tonos = [hexa(t) for t in materiales[p.split('#')[0]]]
                if len(tonos) == 3:
                    tonos.append(mezclar(tonos[2], FONDO, 0.35))
                base, luz, sombra, honda = tonos
                n = x2 - x
                for i in range(n):
                    t = (i + 0.5) / n
                    arriba = y == 0 or P[y - 1][x + i] is None
                    if n >= 4 and t < 0.22 or (arriba and t < 0.7):
                        c = luz
                    elif n >= 5 and t > 0.86:
                        c = honda
                    elif t > 0.66:
                        c = sombra
                    else:
                        c = base
                    col[(x + i, y)] = c
                x = x2
        for (x, y), c in col.items():
            im.putpixel((x, y), c + (255,))
        for y in range(H):
            for x in range(W):
                if (x, y) in col:
                    continue
                vec = [col[(x + dx, y + dy)] for dx, dy in ((0, 1), (1, 0), (-1, 0), (0, -1)) if (x + dx, y + dy) in col]
                if vec:
                    im.putpixel((x, y), mezclar(vec[0], FONDO, 0.72) + (255,))
        if desplazar_y:
            n = Image.new('RGBA', (W, H), (0, 0, 0, 0))
            n.alpha_composite(im, (0, desplazar_y))
            im = n
        return im


def oscuro(m, t=0.3):
    """Material más oscuro para los miembros de atrás (dan profundidad)."""
    return tuple('#%02x%02x%02x' % mezclar(hexa(c), FONDO, t) for c in m)


def punta(origen, angulo, largo):
    a = math.radians(angulo)
    return (origen[0] + math.sin(a) * largo, origen[1] + math.cos(a) * largo)
