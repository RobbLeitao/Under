"""Rediseño 2.0: Jota, el bajista de Exiliado. El cuerpo es el del jugador (estatura media) con la
campera de jean negra de manga larga y botones; la cabeza: pelo castaño ondulado por debajo de los
hombros, raya al medio, y barba tupida. Diestro: su bajo nunca se espeja."""

JOTA_PAL = {
    'piel': ('#dca07a', '#eebb94', '#c88a66', '#b07654'),
    'nariz': ('#bf8160',), 'rubor': ('#e49880',), 'ceja': ('#3a2414',),
    'pelo': ('#4a2c18', '#64402a', '#381f10', '#26140a'), 'pelo-brillo': ('#7a5236',),
    'barba': ('#42281a', '#5a3a26', '#321e12', '#24140c'), 'bigote': ('#382214', '#4e321e', '#2a180e', '#1e1008'),
    'barba-brillo': ('#6e4c32',),
    'chaleco': ('#34343e', '#4a4a58', '#26262e', '#18181e'), 'costura': ('#6a6a7a',), 'boton': ('#c9ccd2',),
    'remera': ('#141216', '#26222a', '#0c0a0e', '#060508'),
    'jean': ('#2a3044', '#3c445e', '#1e2332', '#141722'),
    'zapa': ('#2a1e18', '#46342a', '#1c140f', '#100b08'), 'suela': ('#3a3036', '#4a4046', '#2a2226', '#1a1418'),
}

ONDA = [0.0, 1.0, 0.2, 1.1, 0.3, 1.0, 0.1]   # el borde ondulado del pelo


def _mechon(lado, x_in, x_out, y0, y1, puntas=7):
    """Un mechón largo y ondulado: borde de afuera con ondas, borde de adentro más liso."""
    pts = []
    for k in range(puntas):
        t = k / (puntas - 1)
        y = y0 + (y1 - y0) * t
        pts.append(((x_out + ONDA[k % len(ONDA)] * 0.9) * lado, y))
    pts.append(((x_out - 1.2) * lado, y1 + 1.6))
    pts.append(((x_in + 0.4) * lado, y1 - 0.4))
    for k in range(puntas - 1, -1, -1):
        t = k / (puntas - 1)
        y = y0 + (y1 - y0) * t
        pts.append(((x_in + ONDA[(k + 3) % len(ONDA)] * 0.4) * lado, y))
    return pts


def frente(c, gesto='neutra', boca='neutra', abiertos=True, mirar=0.0):
    import personajes2 as P
    P.ojos_frente(c, gesto, mirar, abiertos)
    # barba tupida que sube por las mejillas, y el bigote
    c.poligono([(-10.6, 26.6), (-10.4, 32), (-8.2, 37.8), (-4.8, 42.2), (0, 44.0), (4.8, 42.2), (8.2, 37.8), (10.4, 32), (10.6, 26.6),
                (9.0, 30.2), (6.2, 32.0), (2.6, 32.2), (0, 31.6), (-2.6, 32.2), (-6.2, 32.0), (-9.0, 30.2)], 'barba')
    c.poligono([(-5.6, 33.4), (-2.6, 31.4), (0, 32.0), (2.6, 31.4), (5.6, 33.4), (4.4, 34.6), (0, 33.6), (-4.4, 34.6)], 'bigote')
    for (x0, y0, x1, y1) in [(-8.4, 32.4, -7.2, 36.6), (7.4, 32.2, 8.4, 36.4), (-3, 39.6, -1.6, 42), (2.4, 39.8, 3.4, 41.6)]:
        c.linea([(x0, y0), (x1, y1)], 0.7, 'barba-brillo')
    if boca == 'neutra':
        c.linea([(-2.2, 35.6), (2.2, 35.6)], 0.9, 'boca')
    else:
        P.boca_frente(c, boca, y=35.6)
    # pelo con raya al medio, ondulado, que cae por debajo de los hombros
    c.poligono([(-10.8, 24), (-11.2, 16), (-8, 11), (-2.4, 9.4), (0, 10.6), (2.4, 9.4), (8, 11), (11.2, 16), (10.8, 24),
                (9.6, 19.6), (6.4, 15.8), (2.6, 13.8), (0, 15.4), (-2.6, 13.8), (-6.4, 15.8), (-9.6, 19.6)], 'pelo')
    for lado in (-1, 1):
        c.poligono(_mechon(lado, 9.2, 11.4, 18, 49), 'pelo#lado%d' % lado)
    for (x0, y0, x1, y1) in [(-6.6, 12.6, -2.6, 11), (2.6, 11, 6.6, 12.6), (-11.4, 24, -11.0, 34), (11.4, 26, 11.6, 36), (-10.6, 38, -10.8, 46), (10.8, 38, 11.0, 46)]:
        c.linea([(x0, y0), (x1, y1)], 0.7, 'pelo-brillo')


def perfil(c, gesto='neutra', boca='neutra', abiertos=True):
    import personajes2 as P
    if abiertos:
        c.elipse((7.6, 25.6), 1.3, 1.7, 'ojo-b')
        c.elipse((8.2, 25.8), 0.95, 1.3, 'iris')
        c.linea([(6.2, 24.0), (8.4, 23.6), (9.4, 24.4)], 0.9, 'parpado')
    else:
        c.linea([(6.4, 26.0), (8.8, 26.4)], 0.9, 'parpado')
    di, _ = P.CEJAS.get(gesto, (0, 0))
    c.poligono([(5.4, 21.6), (9.6, 21.4 + di), (9.6, 22.6 + di), (5.4, 23)], 'ceja')
    # barba de perfil: de la patilla al mentón, tapando la mandíbula
    c.poligono([(-3.0, 24.6), (-1.6, 31.4), (2.6, 35.4), (7.4, 34.0), (8.8, 32.4), (11.0, 32.6), (11.6, 36.4), (11.0, 41.2),
                (6, 44.0), (-1, 41.0), (-4.2, 33.0), (-4.6, 26)], 'barba')
    c.poligono([(7.0, 31.8), (10.8, 30.6), (11.8, 32.2), (11.2, 33.8), (7.6, 34.0)], 'bigote')
    c.linea([(-2, 30), (-0.8, 34)], 0.7, 'barba-brillo')
    if boca in ('abierta', 'o'):
        c.poligono([(9.2, 34.6), (11.4, 34.4), (11.4, 36.6), (9.4, 36.2)], 'boca')
    else:
        c.linea([(9.2, 35.2), (11.2, 35.2)], 0.8, 'boca')
    # el pelo cae largo y ondulado por la espalda
    c.poligono([(-10, 14), (-2, 12), (-1.4, 22), (-2.0, 30), (-3.0, 38), (-3.6, 44), (-4.4, 50.6), (-6.4, 48.8), (-7.8, 51.4),
                (-9.6, 48.6), (-11.4, 43), (-12.4, 36), (-11.6, 30), (-12.2, 24), (-11.4, 18)], 'pelo#caida')
    for (x0, y0, x1, y1) in [(-7, 22, -8, 46), (-4, 26, -4.6, 44), (-10.6, 26, -11.2, 42)]:
        c.linea([(x0, y0), (x1, y1)], 0.7, 'pelo-brillo')
    c.poligono([(-3, 24), (-10.6, 26), (-11.4, 18), (-7, 12), (0, 9.8), (6, 10.8), (9.6, 14.6), (10, 18.6), (7, 16.8),
                (3.6, 16.6), (0.4, 19.6), (-1, 21)], 'pelo')
    for (x0, y0, x1, y1) in [(-6, 13.6, -1, 11.6), (2, 12, 6, 13.4)]:
        c.linea([(x0, y0), (x1, y1)], 0.7, 'pelo-brillo')


def espalda(c):
    c.elipse((0, 22), 11.0, 11.4, 'pelo')
    c.poligono([(-11.4, 22), (11.4, 22), (12.4, 28), (11.8, 34), (12.6, 40), (11.8, 46), (12.2, 50), (8, 53), (4, 51.6), (0, 53.4),
                (-4, 51.6), (-8, 53), (-12.2, 50), (-11.8, 46), (-12.6, 40), (-11.8, 34), (-12.4, 28)], 'pelo')
    c.linea([(0, 11.2), (0, 16)], 0.6, 'pelo-atras#raya')
    for (x0, y0, x1, y1) in [(-5, 13, -1, 11.6), (1, 11.6, 5, 13), (-6, 20, -7, 46), (3, 22, 3.4, 48), (8.6, 26, 9.4, 46)]:
        c.linea([(x0, y0), (x1, y1)], 0.7, 'pelo-brillo')


def frente_34(c, gesto='neutra', boca='neutra', abiertos=True):
    import diagonal as D
    if abiertos:
        c.elipse((0.4, 25.6), 2.3, 1.6, 'ojo-b')
        c.elipse((1.1, 25.8), 1.15, 1.3, 'iris')
        c.elipse((0.6, 25.2), 0.35, 0.35, 'brillo')
        c.linea([(-2.2, 24.2), (0.4, 23.6), (2.8, 24.2)], 0.9, 'parpado')
        c.elipse((7.4, 25.6), 1.5, 1.5, 'ojo-b')
        c.elipse((7.9, 25.8), 0.85, 1.2, 'iris')
        c.linea([(5.8, 24.2), (7.4, 23.6), (9.0, 24.4)], 0.9, 'parpado')
    else:
        c.linea([(-2, 25.8), (0.4, 26.4), (2.8, 25.8)], 0.9, 'parpado')
        c.linea([(6, 25.8), (7.4, 26.2), (8.8, 25.8)], 0.9, 'parpado')
    D.cejas_34(c, gesto)
    c.poligono([(-6.8, 26.4), (-6.6, 31.2), (-4.8, 36.6), (-1.6, 40.6), (3, 43.0), (7, 41.6), (9.6, 37.6), (10.6, 32.2), (10.6, 30.2),
                (8.6, 31.6), (5.4, 31.8), (3, 31.4), (1, 31.8), (-2.4, 31.2), (-5, 29.4)], 'barba')
    c.poligono([(1.6, 32.8), (4.4, 31.2), (7, 31.4), (9.8, 32.0), (10.4, 33.4), (8.4, 34.0), (5, 33.6), (2.4, 34.4)], 'bigote')
    c.linea([(-5.4, 31.2), (-4.4, 35.6)], 0.7, 'barba-brillo')
    if boca == 'neutra':
        c.linea([(4.0, 35.4), (8.2, 35.2)], 0.9, 'boca')
    else:
        D.boca_34(c, boca, y=35.4, x0=3.4, x1=8.4)
    # pelo: raya corrida hacia el lado que mira, y los mechones largos
    c.poligono([(-10.6, 26), (-11.4, 16), (-7, 10.6), (0, 9.4), (2.6, 10.4), (5, 9.6), (10, 12.4), (11.4, 18.4), (9.6, 17.2), (6, 14.6),
                (2.6, 14.0), (0.4, 15.4), (-3, 15.6), (-5.6, 18.6), (-7.6, 23.6)], 'pelo')
    c.poligono(_mechon(-1, 6.8, 11.6, 18, 49), 'pelo#lado')
    c.poligono([(10.6, 17), (11.8, 26), (11.2, 34), (12.0, 40), (10.6, 45), (9.8, 40), (10.4, 32), (9.8, 22)], 'pelo#lejos')
    for (x0, y0, x1, y1) in [(-6, 13.4, -1, 11.4), (2.6, 11.4, 7, 12.6), (-10.4, 24, -10.6, 44)]:
        c.linea([(x0, y0), (x1, y1)], 0.7, 'pelo-brillo')


def espalda_34(c):
    c.elipse((-0.6, 21), 11.0, 11.2, 'pelo')
    c.poligono([(-2, 9.6), (4, 9.8), (8.6, 12.4), (10.8, 16.6), (11.4, 21), (10.6, 24.2), (8.6, 23.6), (6.2, 23.2), (3, 18)], 'pelo#sien')
    c.poligono([(-11.6, 22), (7.4, 22), (8.8, 30), (8.2, 36), (9.0, 42), (8.0, 48), (4, 52.4), (0, 50.6), (-4, 52.6), (-8, 51), (-11.4, 47),
                (-12.4, 40), (-11.6, 34), (-12.2, 28)], 'pelo')
    for (x0, y0, x1, y1) in [(-5, 13, 0, 11.6), (-7, 20, -7.6, 46), (1, 22, 1.4, 48), (6, 26, 6.4, 44)]:
        c.linea([(x0, y0), (x1, y1)], 0.7, 'pelo-brillo')
