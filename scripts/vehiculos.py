"""Vida en pantallas: los vehículos que cruzan la calle.
Todos de costado, mirando a la izquierda (como la camioneta de Nube); hacia la derecha se
espejan, salvo lo que lleva texto (el 523), que tiene su versión para cada lado.
Unidades de la grilla de 320x140; dos cuadros de ruedas por vehículo."""
import math
import os
from grilla import Grilla, texto

# Uso: python3 scripts/vehiculos.py (escribe las hojas en public/assets/transito/)
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'assets', 'transito')

# --------------------------------------------------------------------------------------
# Darío Athernum en su chopper
# --------------------------------------------------------------------------------------
PAL_MOTO = {
    # moto
    'T': '#141418', 'U': '#2a2a32',            # cubiertas
    'h': '#5a5e68', 'H': '#8a8e98',            # llanta
    'c': '#d4d8e0', 'C': '#8a8e98', 'D': '#5a5e68',   # cromo: luz, base, sombra
    'm': '#1c1a22', 'M': '#4a4656', 'N': '#2e2b36',   # pintura negra: base, brillo, sombra
    'y': '#ffd27a',                            # faro
    'r': '#c8382e',                            # luz de atrás
    # Darío
    's': '#e2a27e', 'S': '#b8785a', 'R': '#c98868',   # piel
    'd': '#141016',                            # cejas
    'w': '#f0ece4', 'e': '#1a1420',            # ojos
    'n': '#0c0a10', 'i': '#3a4458',            # lentes negros y su reflejo
    'b': '#150f12', 'B': '#3a2c30', 'z': '#0b0810',            # barba
    'q': '#6e3a34',                            # boca
    'k': '#2c2a36', 'K': '#3e3a4a',            # remera negra
    'L': '#c9ccd2',                            # estampa de la remera
    'j': '#262632', 'J': '#16161c',            # pantalón
    'o': '#2a1e18', 'O': '#4a3628',            # botas
    't': '#c9ccd2',                            # tachas, aro, cadena
    # guitarra a la espalda
    'g': '#3a2418', 'G': '#6a4028', 'f': '#d8d0c0',
}

CABEZA = [
    "....sssssss.....",
    "..ssssssssssS...",
    ".sssssssssssSS..",
    ".ssssssssssssSS.",
    "sssssssssssssSS.",
    "sddsssddssssSSS.",
    "nnnnnnnnnnnnSRS.",
    "ninnnninnsSSRRSt",
    "sssssSssssSSRRS.",
    "ssssSSsssssSSSS.",
    "bsssSSssbbsSSS..",
    "bbbbbbbbbbbsSS..",
    "bbbqqqqbbbbbS...",
    "bbbbbbbbbbbbb...",
    "bBbbbbbbBbbbb...",
    "bbbbbBbbbbbbb...",
    ".bbBbbbbbbBbb...",
    ".bbbbbbbbbbb....",
    "..bbbbBbbbbb....",
    "..bBbbbbbBbb....",
    "..bbbbbbbbb.....",
    "..bbBbbbbbb.....",
    "...bbbbBbb......",
    "...bbbbbbb......",
    "....bBbbb.......",
    ".....bbb........",
]


def moto(cuadro):
    g = Grilla(72, 54)
    ox, oy = 1, 1  # margen para el contorno

    def P(x, y, c):
        g.p(ox + x, oy + y, c)

    def L(x0, y0, x1, y1, c, gr=1):
        g.linea(ox + x0, oy + y0, ox + x1, oy + y1, c, gr)

    def Rr(x, y, w, h, c):
        g.rect(ox + x, oy + y, w, h, c)

    # guitarra a la espalda (va detrás de todo): mástil que asoma sobre el hombro
    L(52, 26, 58, 3, 'g', 2)
    L(53, 26, 59, 3, 'G', 1)
    Rr(57, 0, 4, 4, 'g')
    for yy in (0, 2):
        P(56, yy, 't'); P(61, yy + 1, 't')
    Rr(50, 23, 6, 9, 'g')
    Rr(49, 25, 8, 5, 'g')
    Rr(51, 24, 4, 7, 'G')
    P(53, 27, 'f')

    # ruedas
    for (cx, cy, r, ri) in ((12, 43, 8, 5), (56, 42, 9, 5.5)):
        g.disco(ox + cx, oy + cy, r, 'T')
        g.disco(ox + cx, oy + cy, r, 'U', r_in=r - 1)
        g.disco(ox + cx, oy + cy, r - 1.5, 'T', r_in=ri)
        g.disco(ox + cx, oy + cy, ri, 'h')
        g.disco(ox + cx, oy + cy, ri - 1.6, 'D')
        # rayos que giran: dos posiciones
        for k in range(4):
            a = math.radians(k * 45 + (22 if cuadro == 2 else 0))
            for t in range(1, int(ri)):
                P(cx + math.cos(a) * t, cy + math.sin(a) * t, 'H')
                P(cx - math.cos(a) * t, cy - math.sin(a) * t, 'H')
        g.disco(ox + cx, oy + cy, 1.2, 'c')
        # marca en la cubierta para que se note el giro
        a = math.radians(200 if cuadro == 1 else 290)
        P(cx + math.cos(a) * (r - 0.6), cy + math.sin(a) * (r - 0.6), 'U')

    # guardabarros de atrás
    for a in range(190, 330, 4):
        t = math.radians(a)
        P(56 + math.cos(t) * 10.5, 42 + math.sin(t) * 10.5, 'm')
        P(56 + math.cos(t) * 11.2, 42 + math.sin(t) * 11.2, 'm')
    P(66, 37, 'r'); P(67, 37, 'r')

    # horquilla larga (chopper)
    L(12, 43, 24, 20, 'C', 2)
    L(12, 43, 24, 20, 'c', 1)
    # chasis
    L(26, 24, 31, 40, 'm', 2)
    L(31, 41, 56, 42, 'm', 2)
    L(44, 30, 56, 41, 'm', 2)
    # tanque gota
    Rr(25, 23, 12, 6, 'm')
    Rr(27, 22, 9, 1, 'm')
    Rr(37, 24, 2, 5, 'm')
    Rr(27, 23, 7, 1, 'M')
    Rr(26, 28, 12, 1, 'N')
    # motor V
    Rr(31, 33, 11, 8, 'C')
    Rr(32, 34, 9, 6, 'D')
    for xx in range(32, 41, 2):
        Rr(xx, 30, 1, 4, 'c')
    Rr(31, 30, 4, 4, 'C'); Rr(37, 30, 4, 4, 'C')
    Rr(32, 30, 2, 1, 'c'); Rr(38, 30, 2, 1, 'c')
    Rr(34, 36, 4, 3, 'c')
    # escape
    L(40, 41, 67, 45, 'c', 1)
    L(40, 42, 67, 46, 'C', 1)
    Rr(66, 44, 3, 3, 'D')
    # asiento
    Rr(38, 29, 13, 2, 'N')
    # faro y manubrio alto
    g.disco(ox + 21, oy + 24, 2, 'C')
    P(20, 24, 'y'); P(20, 23, 'y'); P(19, 24, 'y')
    L(24, 21, 26, 15, 'C', 1)
    L(25, 21, 27, 15, 'c', 1)
    L(26, 15, 33, 20, 'c', 1)
    L(26, 16, 33, 21, 'C', 1)

    # --- Darío ---
    # pierna: muslo hacia adelante y la bota en el apoyapié adelantado
    Rr(32, 28, 16, 6, 'j')
    Rr(31, 29, 2, 5, 'j')
    L(29, 32, 25, 38, 'j', 4)
    L(30, 33, 27, 37, 'J', 1)
    Rr(21, 37, 8, 4, 'o')
    Rr(20, 39, 2, 2, 'o')
    Rr(22, 37, 5, 1, 'O')
    Rr(21, 41, 9, 1, 'J')
    # cadena que cuelga del cinto
    for i, (xx, yy) in enumerate([(47, 31), (48, 33), (49, 35), (50, 36), (52, 36), (53, 35)]):
        P(xx, yy, 't')
    # remera y panza
    Rr(36, 13, 15, 17, 'k')
    Rr(34, 16, 3, 13, 'k')
    Rr(32, 19, 3, 10, 'k')
    Rr(31, 22, 2, 6, 'k')
    Rr(48, 14, 3, 15, 'K')
    Rr(32, 27, 18, 1, 'K')
    # estampa (sin letras: una mancha de logo metalero)
    for (xx, yy) in [(34, 24), (35, 23), (36, 24), (37, 23), (38, 24), (39, 23), (40, 24), (35, 25), (39, 25)]:
        P(xx, yy, 'L')
    # cabeza con la barba larga sobre el pecho
    g.mapa(ox + 30, oy + 0, CABEZA)
    # borde oscuro entre la barba y la remera
    for y in range(g.h):
        for x in range(g.w):
            if g.get(x, y) in 'bB':
                for dx, dy in ((1, 0), (-1, 0), (0, 1)):
                    if g.get(x + dx, y + dy) in 'kKL':
                        g.p(x + dx, y + dy, 'z')
    # brazo hacia el manubrio, por delante de la barba
    Rr(42, 16, 7, 7, 'K')
    Rr(42, 16, 7, 1, 'k')
    Rr(36, 20, 7, 4, 's')
    Rr(36, 23, 7, 1, 'S')
    Rr(37, 20, 4, 1, 'R')
    # muñequera con tachas
    Rr(34, 19, 2, 6, 'm')
    for (xx, yy) in [(33, 19), (33, 22), (35, 18), (35, 25), (36, 19), (36, 24)]:
        P(xx, yy, 't')
    # puño en el manubrio
    Rr(29, 18, 5, 5, 's')
    Rr(29, 22, 5, 1, 'S')
    P(30, 19, 'R'); P(32, 19, 'R')
    # estampa de la remera en la panza (sin letras)
    for (xx, yy) in [(38, 26), (39, 25), (40, 26), (41, 25), (42, 26), (39, 27), (41, 27)]:
        P(xx, yy, 'L')
    # espalda y panza redondeadas
    for (xx, yy) in [(50, 13), (50, 14), (49, 13), (31, 22), (31, 27), (32, 19), (32, 20)]:
        g.p(ox + xx, oy + yy, '.')
    return g


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for c in (1, 2):
        open(f'{OUT}/moto-dario-{c}.svg', 'w').write(moto(c).svg(PAL_MOTO))
    print('ok')


# --------------------------------------------------------------------------------------
# El colectivo 523: blanco con el frente y el techo de adelante en bordó, como el de la foto,
# sin el nombre de la empresa. El 523 va en el cartel de LED del costado, y se escribe
# después de espejar para que siempre se lea bien.
# --------------------------------------------------------------------------------------
PAL_BONDI = {
    'w': '#ece8e0', 'W': '#bdb8b0', 'x': '#d8d4cc',    # blanco: base, sombra, medio
    'r': '#a8243a', 'R': '#7a1828', 'q': '#c8405a',    # bordó: base, sombra, luz
    'v': '#26303c', 'V': '#4a5e70', 'u': '#5d6f7e',    # vidrio y reflejos
    'p': '#3a3446', 'P': '#4e465c',                    # pasajeros a contraluz
    'k': '#141418', 'K': '#2a2a32',                    # cubiertas, burletes
    'h': '#6a6e78', 'H': '#9a9ea8', 'c': '#d4d8e0',    # llantas
    'l': '#ff5a3a', 'L': '#3a0e10',                    # cartel de LED: luz y fondo
    'y': '#ffd27a', 'o': '#ff9a3a', 'z': '#c8382e',    # faros, giro, luz de atrás
    'g': '#5a5660',                                    # franja gris de los costados
}
K_BONDI = 1.2
BONDI_W, BONDI_H = 206, 80


def bondi(cuadro):
    g = Grilla(BONDI_W, BONDI_H)
    ox, oy = 1, 1
    W, H = 168, 68  # caja útil

    k = K_BONDI

    def Rr(x, y, w, h, c):
        x0, y0 = round(x * k), round(y * k)
        g.rect(ox + x0, oy + y0, max(1, round((x + w) * k) - x0), max(1, round((y + h) * k) - y0), c)

    def P(x, y, c):
        Rr(x, y, 1, 1, c)

    techo, piso = 2, 58
    # carrocería blanca, esquinas redondeadas
    Rr(2, techo, W - 3, piso - techo, 'w')
    Rr(1, techo + 3, 1, piso - techo - 6, 'w')
    Rr(0, techo + 8, 1, piso - techo - 14, 'w')
    for (xx, yy) in [(2, techo), (3, techo), (2, techo + 1), (W - 2, techo), (W - 3, techo), (W - 2, techo + 1)]:
        P(xx, yy, '.')
    # sombra de abajo y paragolpes
    Rr(2, piso - 3, W - 3, 3, 'W')
    Rr(0, piso - 6, 4, 6, 'W')
    Rr(W - 4, piso - 6, 4, 6, 'W')
    # frente y techo de adelante bordó, con el corte en diagonal hacia atrás
    for yy in range(techo, 13):
        largo = 70 - (yy - techo) * 3
        Rr(1 if yy > techo + 2 else 3, yy, largo, 1, 'r')
    Rr(0, 10, 7, piso - 22, 'r')
    Rr(0, 36, 7, 6, 'R')
    Rr(4, techo, 40, 1, 'q')
    # cola: esquina de arriba bordó
    for yy in range(techo, 14):
        ancho = 14 - (yy - techo)
        Rr(W - 1 - ancho, yy, ancho, 1, 'r')
    # parabrisas visto de costado (inclinado) y espejo
    for yy in range(11, 36):
        Rr(1, yy, 3 if yy < 30 else 2, 1, 'v')
    P(2, 13, 'u'); P(2, 14, 'u'); P(1, 15, 'u')
    Rr(-0, 14, 1, 6, 'K')
    # cartel de LED del costado, arriba de la puerta
    Rr(8, 4, 22, 8, 'L')
    # puerta delantera (ascenso)
    Rr(9, 16, 13, 40, 'K')
    Rr(10, 17, 5, 18, 'v'); Rr(16, 17, 5, 18, 'v')
    Rr(10, 37, 5, 17, 'v'); Rr(16, 37, 5, 17, 'v')
    P(11, 18, 'u'); P(11, 19, 'u'); P(17, 38, 'u')
    # ventanillas con pasajeros
    xs = [26, 45, 64, 83, 102, 121, 140]
    for i, x0 in enumerate(xs):
        w = 17 if i < len(xs) - 1 else 12
        Rr(x0, 15, w, 20, 'K')
        Rr(x0 + 1, 16, w - 2, 18, 'v')
        Rr(x0 + 1, 16, w - 2, 1, 'V')
        P(x0 + 2, 18, 'u'); P(x0 + 3, 17, 'u')
        if i in (0, 2, 3, 5):  # cabezas a contraluz
            cx = x0 + (5 if i % 2 else 10)
            Rr(cx, 26, 4, 5, 'p'); Rr(cx - 1, 31, 6, 3, 'P')
        if i == 4:
            Rr(x0 + 6, 25, 3, 4, 'p'); Rr(x0 + 5, 29, 6, 5, 'P')
    # puerta trasera (descenso), detrás de la rueda
    Rr(152, 16, 11, 40, 'K')
    Rr(153, 17, 4, 37, 'v'); Rr(158, 17, 4, 37, 'v')
    # franja gris del costado y la línea de abajo de las ventanillas
    Rr(24, 36, 127, 1, 'W')
    Rr(24, 43, 127, 1, 'g')
    # faros, giro y luz de atrás
    Rr(0, 46, 2, 3, 'y'); P(0, 44, 'o')
    Rr(W - 2, 44, 2, 4, 'z')
    # pasaruedas y ruedas
    for cx in (34, 134):
        Rr(cx - 10, 45, 21, 13, 'K')
        for xx in range(cx - 10, cx + 11):
            if abs(xx - cx) > 7:
                P(xx, 45, 'w'); P(xx, 46, 'w')
            if abs(xx - cx) > 9:
                P(xx, 47, 'w')
        cy = 56
        g.disco(ox + cx * k, oy + cy * k, k * 8, 'k')
        g.disco(ox + cx * k, oy + cy * k, k * 5, 'h')
        g.disco(ox + cx * k, oy + cy * k, k * 3.2, 'H')
        g.disco(ox + cx * k, oy + cy * k, k * 1.2, 'c')
        for n in range(6):
            a = math.radians(n * 60 + (30 if cuadro == 2 else 0))
            P(cx + math.cos(a) * 4, cy + math.sin(a) * 4, 'K')
        a = math.radians(215 if cuadro == 1 else 305)
        P(cx + math.cos(a) * 7.2, cy + math.sin(a) * 7.2, 'K')
    return g


def bondi_svg(cuadro, lado):
    g = bondi(cuadro)
    if lado == 'der':
        g = g.espejada()
        x_cartel = BONDI_W - 37
    else:
        x_cartel = 11
    texto(g, x_cartel + 7, 8, '523', 'l')
    return g.svg(PAL_BONDI)


if __name__ == '__main__':
    for c in (1, 2):
        for lado in ('izq', 'der'):
            open(f'{OUT}/colectivo-523-{lado}-{c}.svg', 'w').write(bondi_svg(c, lado))
    print('bondi ok')


# --------------------------------------------------------------------------------------
# Genéricos: el auto rojo, la bici de reparto y el flete con un colchón. Sin marcas.
# --------------------------------------------------------------------------------------
PAL_GEN = {
    'r': '#c8382e', 'R': '#8a2420', 'q': '#e85a48',    # rojo
    'a': '#4a6a9a', 'A': '#34507a', 'Q': '#6a8aba',    # azul gastado del flete
    'v': '#26303c', 'V': '#4a5e70', 'u': '#7a9ab4',    # vidrios
    'k': '#141418', 'K': '#2a2a32',
    'h': '#6a6e78', 'H': '#9a9ea8', 'c': '#d4d8e0',
    'y': '#ffd27a', 'z': '#ff4a3a', 'o': '#ff9a3a',
    'x': '#8a6a3a',                                    # óxido
    'm': '#e8e0d0', 'M': '#8ab0d8', 'n': '#b8b0a0',    # colchón a rayas
    't': '#c8a060',                                    # soga
    'f': '#2a8a7a', 'F': '#1e6a5e', 'G': '#4ab0a0',    # caja de la bici (verde agua, sin logo)
    's': '#e2a27e', 'S': '#b8785a',                    # piel
    'j': '#2a3a5a', 'J': '#1c2840',                    # jean
    'g': '#3a3644', 'w': '#e8e4dc', 'e': '#1a1420',    # gorra, zapatillas, ojo
    'b': '#5a5e68',                                    # cuadro de la bici
}


K_GEN = 1.44


def rueda(g, ox, oy, cx, cy, r, cuadro, fina=False):
    if fina:
        g.disco(ox + cx, oy + cy, r, 'k', r_in=r - 1.2)
        for k in range(4):
            a = math.radians(k * 45 + (22 if cuadro == 2 else 0))
            for t in range(1, int(r)):
                g.p(ox + cx + math.cos(a) * t, oy + cy + math.sin(a) * t, 'h')
                g.p(ox + cx - math.cos(a) * t, oy + cy - math.sin(a) * t, 'h')
        g.disco(ox + cx, oy + cy, 1, 'H')
        return
    g.disco(ox + cx, oy + cy, r, 'k')
    g.disco(ox + cx, oy + cy, r - 2.4, 'h')
    g.disco(ox + cx, oy + cy, 1.2, 'c')
    for k in range(3):
        a = math.radians(k * 120 + (60 if cuadro == 2 else 0))
        g.p(ox + cx + math.cos(a) * (r - 3.5), oy + cy + math.sin(a) * (r - 3.5), 'H')


def auto(cuadro):
    g = Grilla(94, 45)
    ox, oy = 1, 1
    k = K_GEN

    def R(x, y, w, h, c):
        x0, y0 = round(x * k), round(y * k)
        g.rect(ox + x0, oy + y0, max(1, round((x + w) * k) - x0), max(1, round((y + h) * k) - y0), c)
    # techo y vidrios
    R(18, 1, 22, 1, 'r'); R(16, 2, 27, 1, 'r'); R(14, 3, 31, 9, 'r')
    R(16, 4, 12, 7, 'v'); R(30, 4, 12, 7, 'v')
    R(13, 6, 2, 6, 'r'); R(12, 8, 2, 4, 'r')
    g.linea(ox + 14 * k, oy + 4 * k, ox + 14 * k, oy + 11 * k, 'v', 2)
    R(17, 5, 3, 1, 'u'); R(31, 5, 3, 1, 'u')
    R(28, 4, 2, 8, 'R')
    # carrocería
    R(2, 12, 58, 11, 'r'); R(1, 14, 1, 8, 'r'); R(60, 13, 1, 9, 'r')
    R(2, 12, 58, 1, 'q'); R(2, 21, 58, 2, 'R')
    R(28, 13, 1, 8, 'R'); R(44, 13, 1, 8, 'R')
    R(25, 15, 2, 1, 'k'); R(41, 15, 2, 1, 'k')
    R(0, 15, 2, 2, 'y'); R(60, 14, 1, 3, 'z')
    R(0, 20, 4, 3, 'K'); R(57, 20, 4, 3, 'K')
    for cx in (13, 49):
        R(cx - 7, 17, 15, 6, 'K')
        rueda(g, ox, oy, cx * k, 22 * k, 6 * k, cuadro)
    return g


def bici(cuadro):
    g = Grilla(40, 50)
    ox, oy = 1, 1
    R = lambda x, y, w, h, c: g.rect(ox + x, oy + y, w, h, c)
    L = lambda x0, y0, x1, y1, c, gr=1: g.linea(ox + x0, oy + y0, ox + x1, oy + y1, c, gr)
    # caja térmica en la espalda (detrás)
    R(21, 9, 15, 15, 'f'); R(21, 9, 15, 2, 'G'); R(34, 11, 2, 13, 'F'); R(21, 22, 15, 2, 'F')
    R(25, 14, 7, 1, 'F')
    # ruedas
    rueda(g, ox, oy, 7, 40, 7, cuadro, fina=True)
    rueda(g, ox, oy, 30, 40, 7, cuadro, fina=True)
    # cuadro
    L(7, 40, 13, 28, 'b'); L(13, 28, 25, 30, 'b'); L(18, 40, 25, 30, 'b')
    L(18, 40, 30, 40, 'b'); L(25, 30, 30, 40, 'b'); L(13, 28, 18, 40, 'b')
    R(11, 25, 4, 1, 'K'); R(23, 28, 5, 1, 'K')
    # ciclista: cabeza con gorra, buzo, jean
    R(12, 2, 8, 8, 's'); R(11, 1, 10, 3, 'g'); R(9, 3, 4, 1, 'g')
    R(13, 5, 1, 2, 'e'); R(18, 4, 2, 5, 'S')
    R(14, 10, 10, 11, 'F'); R(13, 11, 2, 8, 'F'); R(15, 10, 8, 1, 'G')
    L(15, 13, 11, 22, 'F', 2); R(10, 22, 3, 3, 's')   # brazo al manubrio
    R(17, 20, 8, 5, 'j')
    p = (0 if cuadro == 1 else 1)
    pedal_a, pedal_b = ((14, 36), (22, 44)) if p == 0 else ((22, 36), (14, 44))
    L(20, 24, pedal_a[0], pedal_a[1], 'j', 2); R(pedal_a[0] - 2, pedal_a[1], 4, 2, 'w')
    L(22, 24, pedal_b[0], pedal_b[1] - 1, 'J', 2); R(pedal_b[0] - 2, pedal_b[1] - 1, 4, 2, 'w')
    return g


def flete(cuadro):
    g = Grilla(135, 68)
    ox, oy = 1, 1
    k = K_GEN

    def R(x, y, w, h, c):
        x0, y0 = round(x * k), round(y * k)
        g.rect(ox + x0, oy + y0, max(1, round((x + w) * k) - x0), max(1, round((y + h) * k) - y0), c)
    # carga: un colchón parado y atado, y una lámpara de pie
    R(40, 2, 44, 20, 'm')
    for xx in range(42, 84, 5):
        R(xx, 2, 2, 20, 'M')
    R(40, 2, 44, 1, 'n'); R(82, 2, 2, 20, 'n')
    for xx in (50, 72):
        R(xx, 1, 1, 22, 't')
    R(86, 3, 1, 19, 'K'); R(84, 0, 5, 4, 'x')
    # cabina
    R(8, 6, 26, 2, 'a'); R(6, 8, 30, 14, 'a')
    R(10, 9, 10, 9, 'v'); R(22, 9, 11, 9, 'v')
    R(11, 10, 3, 1, 'u'); R(23, 10, 3, 1, 'u')
    g.linea(ox + 7 * k, oy + 9 * k, ox + 9 * k, oy + 17 * k, 'v', 2)
    R(8, 6, 26, 1, 'Q')
    # caja y trompa
    R(36, 22, 52, 12, 'a'); R(36, 22, 52, 1, 'Q'); R(86, 22, 2, 12, 'A')
    R(0, 22, 36, 12, 'a'); R(0, 22, 36, 1, 'Q'); R(1, 21, 6, 1, 'a')
    R(0, 31, 88, 3, 'A')
    R(20, 25, 2, 1, 'k')
    R(60, 27, 6, 3, 'x'); R(12, 29, 4, 2, 'x')     # óxido
    R(0, 24, 2, 3, 'y'); R(87, 24, 1, 3, 'z')
    R(0, 32, 4, 3, 'K'); R(85, 32, 4, 3, 'K')
    for cx in (16, 70):
        R(cx - 8, 28, 17, 7, 'K')
        rueda(g, ox, oy, cx * k, 36 * k, 7 * k, cuadro)
    return g


if __name__ == '__main__':
    for nombre, f in (('auto-rojo', auto), ('bici-reparto', bici), ('flete', flete)):
        for c in (1, 2):
            open(f'{OUT}/{nombre}-{c}.svg', 'w').write(f(c).svg(PAL_GEN))
    print('genéricos ok')
