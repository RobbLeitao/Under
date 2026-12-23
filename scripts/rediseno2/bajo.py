"""El bajo de Jota (rediseño 2.0): definido en 3D en las coordenadas del cuerpo (X: hacia su izquierda,
que de frente es la derecha de la pantalla; y: hacia abajo; z: hacia adelante) y proyectado en cada vista.
Cuerpo oscuro con golpeador carey, mástil hacia su izquierda. Diestro: nunca se espeja."""
import math

PAL = {
    'bajo': ('#2c1c22', '#46303a', '#201418', '#140c10'), 'bajo-canto': ('#1a1014', '#2a1c22', '#120a0e', '#0a0608'),
    'carey': ('#8a4a22', '#a8642e', '#6e3818', '#522810'), 'carey-mancha': ('#3e1c0c',),
    'mastil': ('#5a3a22', '#74502e', '#462c18', '#321e10'), 'traste': ('#c8c0b0',), 'cuerda': ('#e0dcd4',),
    'metal': ('#a8acb4',), 'pastilla': ('#141014',), 'correa': ('#2a1e1a', '#40302a', '#1c1412', '#120c0a'),
}
PLANOS = {'carey-mancha', 'traste', 'cuerda', 'metal', 'pastilla'}

ANG = math.radians(40)
L = 31.0                                       # largo del mástil (Rob: más largo)
K = 1.6                                        # tamaño: un bajo de verdad, casi de hombro a rodilla
C = (-5.0, 63.0, 12.0)
U = (math.cos(ANG), -math.sin(ANG), 0.18)     # a lo largo del mástil
V = (math.sin(ANG), math.cos(ANG), 0.0)       # a lo ancho

CUERPO = [(-7.4, 0), (-6.6, -4), (-3.6, -6), (0.4, -5), (3.4, -4.6), (7.6, -6.4), (6.6, -3.2), (4.6, -2), (4.4, 2), (6.6, 4.8),
          (5.2, 6.0), (1.6, 4.6), (-2.6, 6.2), (-6.4, 4.2)]
GOLPEADOR = [(-2.4, -4.0), (2.4, -3.8), (5.0, -2.4), (4.0, 2.2), (2.2, 3.4), (-1.2, 3.0), (-2.0, 1.6)]


def punto(u, v, dz=0.0):
    u, v = u * K, v * K
    return (C[0] + u * U[0] + v * V[0], C[1] + u * U[1] + v * V[1], C[2] + u * U[2] + v * V[2] + dz)


def mano_derecha():
    """Donde pulsa la mano derecha: sobre las cuerdas, delante de la pastilla."""
    return punto(0.6, 0.2, 1.4)


def mano_izquierda(desde_punta=4.0):
    """Donde agarra la mano izquierda: sobre el mástil. De frente, cerca del clavijero; de costado y en
    diagonal, más cerca del cuerpo, para que el brazo no suba por delante de la cara."""
    return punto(L - desde_punta, 0.0, 1.4)


def punto_mastil_x(x):
    """El punto del mástil (de frente) que cae en esa x de la pantalla, donde agarra la mano."""
    u = (x - C[0]) / (K * U[0])
    p = punto(u, 0.0, 1.4)
    return (p[0], p[1])


def hombro_correa():
    return (10.6, 42.6, 2.0)


def dibujar(c, pr, cara=1.0, suf='', solo_puntas=False):
    """pr(p3) -> (x, y) en la pantalla. cara: cuánto mira la tapa del bajo hacia quien mira (1 de frente,
    0 de canto, negativo de espaldas). solo_puntas: de espaldas solo asoma el clavijero."""
    P2 = lambda pts, dz=0.0: [pr(punto(u, v, dz)) for u, v in pts]
    mastil = [(4.0, -1.0), (L, -0.85), (L, 0.85), (4.0, 1.0)]
    clavijero = [(L - 0.4, -1.3), (L + 4.2, -1.6), (L + 4.6, 0.4), (L + 2.6, 1.8), (L - 0.4, 1.3)]
    if solo_puntas:
        c.poligono(P2(mastil, -0.6), 'mastil' + suf + '#m')
        c.poligono(P2(clavijero, -0.6), 'bajo' + suf + '#cl')
        return
    # el canto (el grosor) primero, después la tapa
    c.poligono(P2(CUERPO, -1.4), 'bajo-canto' + suf)
    c.poligono(P2(mastil, -0.6), 'mastil' + suf + '#m')
    c.poligono(P2(clavijero, -0.6), 'bajo' + suf + '#cl')
    if cara <= 0.15:
        return
    c.poligono(P2(CUERPO), 'bajo' + suf)
    c.poligono(P2(GOLPEADOR, 0.1), 'carey' + suf)
    for (u, v) in ((-1.2, -2.4), (1.6, -2.8), (3.4, -1.0), (0.4, 1.8), (2.6, 1.0)):
        x, y = pr(punto(u, v, 0.15))
        c.elipse((x, y), 0.45, 0.35, 'carey-mancha')
    c.poligono(P2([(-3.4, -1.9), (-2.2, -1.9), (-2.2, 1.9), (-3.4, 1.9)], 0.2), 'pastilla')
    c.poligono(P2([(-5.8, -1.5), (-5.0, -1.5), (-5.0, 1.5), (-5.8, 1.5)], 0.2), 'metal')
    for k in range(9):
        u = 6.0 + k * (L - 6.0) / 9
        c.linea(P2([(u, -0.9), (u, 0.9)], 0.0), 0.3, 'traste')
    for v in (-0.6, -0.2, 0.2, 0.6):
        c.linea(P2([(-5.4, v), (L, v)], 0.25), 0.25, 'cuerda')
    for u in (L + 0.8, L + 2.2, L + 3.4):
        x, y = pr(punto(u, -1.9, 0.0))
        c.elipse((x, y), 0.5, 0.5, 'metal')
    for (u, v) in ((-4.6, 3.6), (-6.0, 2.4)):
        x, y = pr(punto(u, v, 0.2))
        c.elipse((x, y), 0.55, 0.55, 'metal')


def correa(c, pr, suf=''):
    """De la punta de arriba del cuerpo al hombro izquierdo."""
    a, b = pr(punto(7.6, -6.4, -0.4)), pr(hombro_correa())
    c.capsula(a, b, 0.9, 0.9, 'correa' + suf)


def ik(hombro, mano, l1, l2, codo_afuera=1.0):
    """Codo para que la mano llegue al punto pedido (dos huesos). codo_afuera: de qué lado dobla."""
    dx, dy = mano[0] - hombro[0], mano[1] - hombro[1]
    d = max(0.01, math.hypot(dx, dy))
    d2 = min(d, l1 + l2 - 0.01)
    a = (l1 * l1 - l2 * l2 + d2 * d2) / (2 * d2)
    h = math.sqrt(max(0.0, l1 * l1 - a * a))
    mx, my = hombro[0] + dx * a / d, hombro[1] + dy * a / d
    nx, ny = -dy / d, dx / d
    return (mx + nx * h * codo_afuera, my + ny * h * codo_afuera)
