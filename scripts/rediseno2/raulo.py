"""Rediseño 2.0: Raulo, el encargado de Perrier. Cabezas en las 5 vistas (el cuerpo es el de Nikola,
más alto y más ancho). Cresta canosa, costados rapados, párpados pesados, barba oscura con canas en el mentón."""

RAULO_PAL = {
    'piel': ('#b07654', '#c48a66', '#9a6646', '#82563a'),
    'nariz': ('#935e40',), 'rubor': ('#b06e5a',), 'ceja': ('#241c1c',),
    'rapado': ('#7a685e', '#8c786c', '#66564e', '#524640'),
    'cresta': ('#b4b0aa', '#dcd8d2', '#8e8a84', '#6e6a66'), 'cresta-brillo': ('#f0ece6',),
    'barba': ('#2e2626', '#463a3a', '#221c1c', '#181414'), 'barba-canas': ('#9c9894', '#c0bcb6', '#7e7a76', '#625e5a'),
    'barba-brillo': ('#5a4c4a',), 'bigote': ('#2a2222', '#40363a', '#1e1818', '#141010'),
    'remera': ('#1e1c22', '#322e38', '#141218', '#0c0a0e'), 'pliegue': ('#0c0a0e',),
    'jean': ('#2c3040', '#40465c', '#20232f', '#15171f'),
    'zapa': ('#1c1618', '#38302f', '#120e10', '#0a0809'), 'suela': ('#3a3438', '#4a444a', '#2a2428', '#1a1418'),
    'cinto': ('#2a1e18', '#46342a', '#1c140f', '#100b08'), 'hebilla': ('#c9ccd2',),
}
PLANOS = {'cresta-brillo', 'barba-brillo', 'hebilla'}

LADO_CRESTA = [(-3.0, 14), (-3.2, 10.2), (-2.2, 7.0), (-0.6, 5.4), (1.0, 5.8), (2.4, 7.6), (3.1, 10.6), (3.0, 14)]


CRESTA = 0.8   # alto de la cresta sobre el cráneo (Rob: un 20% menos)


def _cresta(pts, centro=(0, 21), R=10.6, ancho=1.0, eje=0.0):
    """Baja la cresta: lo que sobresale del cráneo se acerca CRESTA veces; el ancho se achica alrededor de eje."""
    import math
    out = []
    for x, y in pts:
        x = eje + (x - eje) * ancho
        dx, dy = x - centro[0], y - centro[1]
        d = math.hypot(dx, dy)
        if d > R:
            k = (R + (d - R) * CRESTA) / d
            x, y = centro[0] + dx * k, centro[1] + dy * k
        out.append((x, y))
    return out


def _ojo_pesado(c, x, y, rx, ry, gesto, abiertos, mirar, n):
    """Ojo con el párpado de arriba caído: tapa la mitad. El gesto mueve el párpado."""
    mx, my = mirar if isinstance(mirar, tuple) else (mirar, 0.0)
    if not abiertos:
        c.linea([(x - rx, y + 0.2), (x, y + 0.6), (x + rx, y + 0.2)], 0.9, 'parpado')
        return
    c.elipse((x, y), rx, ry, 'ojo-b')
    c.elipse((x + mx * rx / 2.4, y + 0.3 + my * 0.6), min(1.1, rx * 0.5), min(1.2, ry * 0.85), 'iris')
    c.elipse((x + mx * rx / 2.4 - 0.4, y - 0.1 + my * 0.6), 0.3, 0.3, 'brillo')
    caida = {'sorpresa': -1.0, 'enojo': 0.5, 'contenta': 0.1}.get(gesto, 0.0)
    if caida > -0.9:
        borde = y - 0.1 + caida * ry
        c.poligono([(x - rx - 0.4, y - ry - 0.6), (x + rx + 0.4, y - ry - 0.6), (x + rx + 0.4, borde), (x - rx - 0.4, borde + 0.2)], 'piel#parp%d' % n)
        c.linea([(x - rx - 0.2, borde + 0.2), (x + rx + 0.2, borde)], 0.9, 'parpado')
    if gesto == 'contenta':
        c.poligono([(x - rx - 0.4, y + ry + 0.5), (x + rx + 0.4, y + ry + 0.5), (x + rx * 0.9, y + 0.7), (x - rx * 0.9, y + 0.7)], 'piel#parpb%d' % n)
        c.linea([(x - rx * 0.9, y + 0.7), (x + rx * 0.9, y + 0.7)], 0.7, 'parpado')


def frente(c, gesto='neutra', boca='neutra', abiertos=True, mirar=0.0):
    import personajes2 as P
    c.capsula((0, 35), (0, 38), 4.2, 4.4, 'piel#cuello')
    for lado in (-1, 1):
        c.elipse((10.6 * lado, 26.5), 2.0, 3.1, 'piel#oreja')
    c.elipse((0, 21), 10.6, 10.5, 'piel#craneo')
    c.poligono([(-10.6, 21), (10.6, 21), (10.6, 28), (9.6, 32), (7, 36), (3.4, 38.6), (0, 39.2), (-3.4, 38.6),
                (-7, 36), (-9.6, 32), (-10.6, 28)], 'piel')
    # costados rapados: la sombra gris del pelo cortado al ras
    for lado in (-1, 1):
        c.poligono([(10.6 * lado, 25), (11.0 * lado, 17.4), (9.0 * lado, 12.8), (4.4 * lado, 11.0), (3.8 * lado, 13.6),
                    (7.4 * lado, 15.2), (9.0 * lado, 19.4), (9.4 * lado, 24)], 'rapado#%d' % lado)
    # nariz ancha
    c.poligono([(-1.0, 24.4), (1.8, 24.2), (3.2, 30.2), (1.0, 31.6), (-1.8, 31.0), (-1.2, 29.4)], 'piel#nariz')
    c.poligono([(0.8, 24.4), (2.8, 30.2), (1.0, 31.4), (-0.6, 31.0), (0.6, 29.4)], 'nariz')
    c.elipse((1.8, 30.8), 0.5, 0.4, 'fosa')
    c.elipse((-1.6, 30.8), 0.5, 0.4, 'fosa')
    # barba oscura, canosa en el mentón
    c.poligono([(-10.6, 25.6), (-10.2, 31.4), (-8.2, 37.6), (-4.8, 42.2), (0, 44.0), (4.8, 42.2), (8.2, 37.6), (10.2, 31.4), (10.6, 25.6),
                (9.0, 29.6), (5.8, 31.6), (2, 31.6), (0, 31.0), (-2, 31.6), (-5.8, 31.6), (-9.0, 29.6)], 'barba')
    c.poligono([(-3.6, 38.6), (3.6, 38.6), (3.2, 41.6), (1.6, 43.4), (0, 43.8), (-1.6, 43.4), (-3.2, 41.6)], 'barba-canas')
    c.poligono([(-5.8, 33.2), (-2.6, 31.0), (0, 31.6), (2.6, 31.0), (5.8, 33.2), (4.6, 34.6), (0, 33.6), (-4.6, 34.6)], 'bigote')
    for (x0, y0, x1, y1) in [(-8.6, 32, -7.4, 36.4), (7.6, 31.8, 8.6, 36), (-6.2, 37.2, -5, 40)]:
        c.linea([(x0, y0), (x1, y1)], 0.7, 'barba-brillo')
    if boca == 'neutra':
        c.linea([(-2.4, 35.4), (2.4, 35.4)], 0.9, 'boca')
    else:
        P.boca_frente(c, boca, y=35.4)
    for n, lado in enumerate((-1, 1)):
        _ojo_pesado(c, 4.8 * lado, 25.8, 2.3, 1.5, gesto, abiertos, mirar, n)
    di, do = P.CEJAS.get(gesto, (0, 0))
    for lado in (-1, 1):
        ex = 4.8 * lado
        c.poligono([(ex - 2.8 * lado, 21.8 + di), (ex + 3.4 * lado, 21.4 + do), (ex + 3.4 * lado, 23.0 + do), (ex - 2.8 * lado, 23.4 + di)], 'ceja')
    # cresta canosa, parada en el medio
    c.poligono(_cresta(LADO_CRESTA, ancho=0.85), 'cresta')
    for (x0, y0, x1, y1) in [(-1.0, 8.4, -1.4, 12.6), (0.7, 7.8, 1.0, 12)]:
        c.linea(_cresta([(x0, y0), (x1, y1)], ancho=0.85), 0.6, 'cresta-brillo')


def perfil(c, gesto='neutra', boca='neutra', abiertos=True):
    c.capsula((-0.6, 34), (-0.6, 38), 4.2, 4.0, 'piel#cuello')
    c.elipse((-0.6, 22.6), 10.2, 10.8, 'piel')
    c.poligono([(4, 13.6), (8.6, 16.4), (10, 21.4), (10.4, 24), (13.2, 29), (10.8, 30.4), (11.0, 31.8), (10.4, 33),
                (10.8, 34.2), (10.6, 36.4), (9.0, 39.0), (4.0, 38.8), (0.2, 37.2), (-3.4, 32.6), (-6, 22)], 'piel')
    # costado rapado y la oreja a la vista
    c.poligono([(-10.8, 24), (-11.2, 16), (-8.6, 10.4), (-3, 8.4), (3, 9.6), (6, 12.6), (4.6, 15.6), (0, 14.4), (-3.6, 15.4),
                (-5, 21), (-6.4, 25.6), (-9.4, 30), (-10.6, 28)], 'rapado')
    c.poligono([(9.6, 23.6), (12.4, 26.4), (14.0, 29.8), (12.8, 30.8), (10.6, 30.8)], 'piel#nariz')
    c.poligono([(10.6, 26), (13.4, 29.6), (12.4, 30.6), (10.8, 30)], 'nariz')
    c.elipse((11.4, 30.0), 0.45, 0.4, 'fosa')
    c.poligono([(-3.2, 24.6), (-1.6, 31.6), (2.6, 36), (7.4, 34.6), (8.6, 32.6), (11.4, 32.8), (12.2, 36.6), (11.4, 41.6),
                (6, 44.6), (-1, 41.6), (-4.2, 33.4), (-4.6, 26)], 'barba')
    c.poligono([(6.6, 38.6), (11.6, 38.2), (11.0, 41.8), (8, 43.8), (5.4, 43.2)], 'barba-canas')
    c.poligono([(7.0, 32.2), (11.2, 30.8), (12.4, 32.4), (11.8, 34.2), (7.8, 34.4)], 'bigote')
    c.linea([(-2, 30), (-0.8, 34)], 0.7, 'barba-brillo')
    c.elipse((-1.2, 26), 2.3, 3.2, 'piel#oreja')
    c.linea([(-1.6, 24.4), (-2.2, 26.4), (-1.4, 28)], 0.7, 'fosa')
    if boca in ('abierta', 'o'):
        c.poligono([(9.4, 35.0), (11.8, 34.8), (11.8, 37.0), (9.6, 36.6)], 'boca')
    else:
        c.linea([(9.4, 35.6), (11.6, 35.6)], 0.8, 'boca')
    _ojo_pesado(c, 7.8, 25.8, 1.4, 1.6, gesto, abiertos, (0.8, 0), 0)
    c.poligono([(5.4, 21.6), (10.0, 21.2), (10.0, 22.8), (5.4, 23.2)], 'ceja')
    # cresta: de la frente a la nuca, alta arriba
    P_ = dict(centro=(-0.6, 22.6), R=10.4)
    c.poligono(_cresta([(5.2, 12.4), (4.2, 8.6), (1.4, 5.6), (-2.8, 4.6), (-7.0, 6.0), (-9.8, 9.0), (-11.2, 12.8), (-10.6, 14.6),
                        (-9.2, 13.4), (-7.6, 11.0), (-4.2, 9.4), (0, 9.4), (2.8, 10.6), (4.0, 12.8)], **P_), 'cresta')
    for (x0, y0, x1, y1) in [(-5.6, 6.6, -1.4, 5.8), (-9.2, 9.4, -10.2, 12.4), (1.6, 6.8, 3.4, 9)]:
        c.linea(_cresta([(x0, y0), (x1, y1)], **P_), 0.6, 'cresta-brillo')


def espalda(c):
    c.capsula((0, 35), (0, 38), 4.2, 4.4, 'piel#cuello')
    for lado in (-1, 1):
        c.elipse((10.6 * lado, 26.5), 2.0, 3.1, 'piel#oreja')
    c.elipse((0, 21), 10.8, 11.4, 'rapado')
    c.poligono([(-8.6, 26), (8.6, 26), (7.4, 32.6), (4, 35.6), (-4, 35.6), (-7.4, 32.6)], 'rapado#nuca')
    c.poligono(_cresta([(-3.0, 6.4), (-0.8, 5.0), (0.8, 5.0), (3.0, 6.4), (3.2, 13), (2.8, 22), (1.8, 30), (0, 32.0), (-1.8, 30), (-2.8, 22), (-3.2, 13)], ancho=0.8), 'cresta')
    for (x0, y0, x1, y1) in [(-1.4, 7, -1.6, 15), (1.0, 7.6, 1.2, 20)]:
        c.linea([(x0, y0), (x1, y1)], 0.6, 'cresta-brillo')


def frente_34(c, gesto='neutra', boca='neutra', abiertos=True):
    import personajes2 as P
    import diagonal as D
    c.capsula((1, 35), (1, 38), 4.2, 4.4, 'piel#cuello')
    # una sola cara: el cráneo y la cara forman un contorno continuo del lado que mira
    c.elipse((-0.6, 21), 10.6, 10.5, 'piel#craneo')
    c.poligono([(-9.6, 16), (-4, 11), (3, 10.2), (8.4, 12.2), (10.6, 16.6), (11.0, 22), (11, 26), (10.2, 30), (8.6, 34), (5.6, 37.6),
                (2, 39), (-2.4, 38), (-6, 35), (-8.4, 30), (-9.8, 24)], 'piel')
    c.poligono([(-11.0, 25), (-11.2, 16.6), (-8.4, 11.6), (-2, 9.6), (-0.6, 12.4), (-5.4, 14.4), (-7.6, 18.6), (-8.2, 24)], 'rapado')
    c.elipse((-7.4, 26.5), 1.9, 3.1, 'piel#oreja')
    c.linea([(-7.6, 25), (-8.0, 27), (-7.4, 28.4)], 0.7, 'fosa')
    c.poligono([(8.4, 23.6), (12.2, 29.6), (10.6, 31.0), (8.4, 30.6)], 'piel#nariz')
    c.poligono([(7.6, 25), (9.0, 30.0), (7.8, 31.0), (6.8, 30.4)], 'nariz')
    c.elipse((9.6, 30.5), 0.45, 0.4, 'fosa')
    c.poligono([(-6.8, 26), (-6.6, 31), (-4.8, 36.8), (-1.6, 41), (3, 43.4), (7, 42), (9.8, 37.8), (10.8, 32), (10.8, 30),
                (8.6, 31.6), (5.4, 31.8), (3, 31.4), (1, 31.8), (-2.4, 31.2), (-5, 29.2)], 'barba')
    c.poligono([(1.8, 38.8), (8.0, 38.6), (7.6, 41.6), (4.6, 43.2), (2.2, 42.0)], 'barba-canas')
    c.poligono([(1.6, 32.8), (4.4, 31.2), (7, 31.4), (9.8, 32.0), (10.4, 33.4), (8.4, 34.0), (5, 33.6), (2.4, 34.4)], 'bigote')
    c.linea([(-5.6, 31, ), (-4.6, 35.6)], 0.7, 'barba-brillo')
    if boca == 'neutra':
        c.linea([(4.0, 35.4), (8.2, 35.2)], 0.9, 'boca')
    else:
        D.boca_34(c, boca, y=35.4, x0=3.4, x1=8.4)
    _ojo_pesado(c, 0.4, 25.8, 2.2, 1.5, gesto, abiertos, (0.5, 0), 0)
    _ojo_pesado(c, 7.2, 25.8, 1.5, 1.5, gesto, abiertos, (0.5, 0), 1)
    D.cejas_34(c, gesto, 21.8)
    # la cresta, corrida hacia el lado que mira
    c.poligono(_cresta([(-0.4, 13.8), (-0.8, 9.6), (0.2, 6.6), (1.8, 5.0), (3.4, 5.6), (4.6, 7.6), (5.0, 10.4), (4.6, 13.6)], centro=(-0.6, 21), ancho=0.85, eje=2.2), 'cresta')
    c.linea([(1.4, 7.2), (1.0, 12.4)], 0.6, 'cresta-brillo')


def espalda_34(c):
    c.capsula((-1, 35), (-1, 38), 4.2, 4.4, 'piel#cuello')
    c.elipse((0, 21), 10.8, 11.0, 'rapado')
    c.poligono([(-8.6, 26), (9.8, 24.6), (9.4, 30), (6, 34), (0, 35.6), (-6.6, 33.4)], 'rapado#bajo')
    # la mejilla y la oreja quedan dentro del contorno del cráneo (si no, parece otra cara)
    c.poligono([(4.6, 25), (8.4, 24.2), (8.8, 28), (6.8, 29.4), (4.6, 29.2)], 'piel')
    c.poligono([(4.6, 29.0), (6.8, 29.2), (8.8, 28), (8.2, 32.4), (6.2, 35.4), (4.2, 35.0)], 'barba')
    c.poligono([(-8.6, 26), (6.4, 26), (5.4, 33.4), (0, 35.6), (-6.6, 33.4)], 'rapado#nuca')
    c.elipse((6.0, 26.4), 1.5, 2.6, 'piel#oreja')
    c.linea([(6.2, 25.2), (6.5, 26.8), (6.0, 27.9)], 0.6, 'fosa')
    c.poligono(_cresta([(-1.4, 6.4), (0.6, 5.0), (2.8, 5.6), (3.8, 7.6), (3.2, 15), (1.8, 24), (0.2, 31.0), (-1.4, 29.4), (-2.2, 20), (-2.6, 11)], ancho=0.8, eje=0.8), 'cresta')
    c.linea([(0.8, 7.4), (0.4, 16)], 0.6, 'cresta-brillo')
