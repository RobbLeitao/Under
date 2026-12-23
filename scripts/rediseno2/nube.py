"""Rediseño 2.0: Nube, el dueño de Vinoteca Perrier. Medio alto y flaco: sombrero de paja con cinta negra,
pelo largo atado (cola de caballo), anteojos de marco grueso, saco claro y remera negra con estampa."""

NUBE_PAL = {
    'piel': ('#d39c76', '#e6b48e', '#be8862', '#a6744f'),
    'nariz': ('#b57c5a',), 'rubor': ('#d88c74',), 'ceja': ('#2e2420',),
    'pelo': ('#3a2c26', '#54423a', '#2a1f1a', '#1c1411'), 'pelo-brillo': ('#7a6a62',), 'canas': ('#8a8480',),
    'paja': ('#d8b46a', '#ecca84', '#bc9850', '#9a7a3c'), 'paja-trama': ('#a8843e',), 'cinta': ('#181418', '#2a2428', '#100c10', '#080608'),
    'marco': ('#18141a',), 'reflejo': ('#cfe6ee',), 'sombra-ala': ('#a8704e',),
    'chaleco': ('#d8ccae', '#ece2c8', '#bfb294', '#a09276'), 'costura': ('#b0a48a',), 'boton': ('#6a5a44',),
    'remera': ('#18161a', '#2a262e', '#100e12', '#08070a'),
    'jean': ('#34405a', '#465478', '#28324a', '#1c2436'),
    'zapa': ('#4a3424', '#644830', '#3a2818', '#281c10'), 'suela': ('#2a2020', '#3a3030', '#1e1818', '#140f0f'),
    'estampa-r': ('#d8483a',), 'estampa-y': ('#e8c050',), 'estampa-a': ('#4a8ad0',),
}


def estampa(c, x, y, k=1.0):
    """La estampa de la remera: tres franjas de colores en escalera, genérica (sin marcas)."""
    for i, (col, dx) in enumerate((('estampa-r', -1.6), ('estampa-y', 0.0), ('estampa-a', 1.6))):
        y0 = y - 2.4 + i * 1.6
        c.poligono([(x + (dx - 1.6) * k, y0), (x + (dx + 1.6) * k, y0), (x + (dx + 1.6) * k, y0 + 1.3), (x + (dx - 1.6) * k, y0 + 1.3)], col)


def _boca(c, boca, ancho=1.4, y=33.4):
    """La boca de Nube, más grande: la misma pieza, más ancha."""
    import personajes2 as P
    kx = c.kx
    c.kx = kx * ancho
    P.boca_frente(c, boca, y=y)
    c.kx = kx


SOMBRERO = 1.1   # Rob: el sombrero un 10% más grande


def _sb(pts, cx, cy=13.8):
    """Agranda el sombrero alrededor de donde se apoya en la cabeza."""
    return [(cx + (x - cx) * SOMBRERO, cy + (y - cy) * SOMBRERO) for x, y in pts]


def _sombrero_frente(c, dx=0.0, ala=16.0):
    k = SOMBRERO
    c.poligono(_sb([(dx - 8.4, 13.6), (dx - 8.0, 7.2), (dx - 6.0, 4.4), (dx, 3.6), (dx + 6.0, 4.4), (dx + 8.0, 7.2), (dx + 8.4, 13.6)], dx), 'paja#copa')
    c.linea(_sb([(dx - 5.4, 5.6), (dx - 2, 4.6)], dx), 0.6, 'paja-trama')
    c.poligono(_sb([(dx - 8.4, 10.6), (dx + 8.4, 10.6), (dx + 8.5, 13.2), (dx - 8.5, 13.2)], dx), 'cinta')
    c.elipse((dx, 14.0), ala * k, 2.6 * k, 'paja#ala')
    for m in range(-3, 4):
        c.linea(_sb([(dx + m * 4.2 - 1.2, 13.4), (dx + m * 4.2 + 1.2, 14.8)], dx), 0.4, 'paja-trama')


def _anteojo(c, x0, x1, y0, y1):
    c.linea([(x0, y0), (x1, y0), (x1, y1), (x0, y1), (x0, y0)], 1.2, 'marco')   # Rob: marco un 20% más grueso
    c.linea([(x0 + 0.9, y0 + 2.6), (x0 + 2.0, y0 + 1.0)], 0.5, 'reflejo')


def frente(c, gesto='neutra', boca='neutra', abiertos=True, mirar=0.0):
    import personajes2 as P
    # el ala del sombrero hace sombra en la frente
    # el pelo, tirado para atrás, asoma abajo del ala; y la sombra del ala sobre la frente
    c.poligono([(-10.6, 14.6), (10.6, 14.6), (10.4, 17.0), (6, 17.6), (0, 18.0), (-6, 17.6), (-10.4, 17.0)], 'pelo#frente')
    c.poligono([(-8, 17.6), (8, 17.6), (6, 18.8), (-6, 18.8)], 'sombra-ala')
    # mentón recto: la base de la cara plana y con esquinas
    c.poligono([(-8.6, 34), (8.6, 34), (8.2, 36.4), (6.0, 39.0), (-6.0, 39.0), (-8.2, 36.4)], 'piel#menton')
    P.ojos_frente(c, gesto, mirar, abiertos)
    _boca(c, boca)
    # anteojos de marco grueso
    for lado in (-1, 1):
        ex = 4.8 * lado
        _anteojo(c, ex - 3.4, ex + 3.4, 23.2, 28.4)
    c.linea([(-1.4, 24.4), (1.4, 24.4)], 0.96, 'marco')
    for lado in (-1, 1):
        c.linea([(8.2 * lado, 24.0), (10.6 * lado, 24.6)], 0.96, 'marco')
    # el pelo largo, atado: se ve en las sienes y va para atrás
    for lado in (-1, 1):
        c.poligono([(10.8 * lado, 15), (12.6 * lado, 22), (12.6 * lado, 30), (10.4 * lado, 31), (9.6 * lado, 26), (9.4 * lado, 20), (9.0 * lado, 16)], 'pelo#sien%d' % lado)
        c.linea([(10.6 * lado, 18), (10.8 * lado, 25)], 0.5, 'canas')
    _sombrero_frente(c)


def perfil(c, gesto='neutra', boca='neutra', abiertos=True):
    import personajes2 as P
    c.poligono([(3, 15.4), (10.6, 16.4), (10.4, 18.6), (3, 17.6)], 'sombra-ala')
    if abiertos:
        c.elipse((7.6, 25.8), 1.3, 1.7, 'ojo-b')
        c.elipse((8.2, 26.0), 0.95, 1.3, 'iris')
        c.linea([(6.2, 24.2), (8.4, 23.8), (9.4, 24.6)], 0.9, 'parpado')
    else:
        c.linea([(6.4, 26.2), (8.8, 26.6)], 0.9, 'parpado')
    di, _ = P.CEJAS.get(gesto, (0, 0))
    c.poligono([(5.4, 21.4), (9.6, 21.2 + di), (9.6, 22.4 + di), (5.4, 22.8)], 'ceja')
    # mentón recto: el frente baja derecho y la base es plana
    c.poligono([(9.6, 33.4), (11.2, 33.4), (11.2, 38.6), (10.6, 39.2), (4.0, 39.2), (4.0, 35)], 'piel#menton')
    if boca == 'abierta':
        c.poligono([(7.6, 32.4), (11.2, 32.0), (11.2, 35.0), (7.8, 34.4)], 'boca')
    elif boca == 'sonrisa':
        c.linea([(7.2, 32.4), (9.0, 33.4), (11.0, 33.0)], 1.0, 'boca')
    else:
        c.linea([(7.6, 33), (11.0, 33)], 1.1, 'boca')
        c.linea([(8.6, 34.3), (10.6, 34.3)], 0.8, 'labio')
    # anteojos de costado: el marco y la patilla hasta la oreja
    _anteojo(c, 5.4, 10.4, 23.2, 28.4)
    c.linea([(5.4, 24.4), (-0.6, 24.8)], 1.08, 'marco')
    # pelo: debajo del sombrero, para atrás, y la cola de caballo
    c.poligono([(-1, 15), (-10.6, 16), (-11.6, 22), (-10.6, 30), (-8.4, 33), (-4.6, 31.4), (1.4, 29.6), (1.8, 23), (1, 17)], 'pelo')
    c.poligono([(-9.6, 29), (-11.4, 34.44), (-11.6, 43.24), (-10.6, 50.94), (-9.0, 53.14), (-7.8, 49.84), (-8.0, 41.04), (-7.6, 33.34)], 'pelo#cola')
    c.poligono([(-10.6, 29.6), (-7.4, 29.6), (-7.4, 31.6), (-10.8, 31.6)], 'cinta#gomita')
    for (x0, y0, x1, y1) in [(-7, 18, -9, 28), (-10, 35, -10.2, 47)]:
        c.linea([(x0, y0), (x1, y1)], 0.6, 'pelo-brillo')
    c.linea([(-5.6, 19), (-7.4, 27)], 0.5, 'canas')
    # sombrero de costado
    c.poligono(_sb([(-7.4, 13.4), (-7.0, 6.8), (-4.6, 4.0), (1.0, 3.4), (5.6, 4.4), (7.4, 7.0), (7.8, 13.4)], 0.2), 'paja#copa')
    c.poligono(_sb([(-7.4, 10.4), (7.8, 10.4), (7.9, 13.2), (-7.5, 13.2)], 0.2), 'cinta')
    c.elipse((0.6, 13.9), 16.0 * SOMBRERO, 1.9 * SOMBRERO, 'paja#ala')
    c.linea(_sb([(-3.6, 5.4), (0.6, 4.6)], 0.2), 0.6, 'paja-trama')


def espalda(c):
    c.poligono([(-10.6, 15), (10.6, 15), (12.6, 24), (12.2, 30), (9.6, 32), (5, 35.4), (-5, 35.4), (-9.6, 32), (-12.2, 30), (-12.6, 24)], 'pelo')
    c.poligono([(-2.4, 30.04), (2.4, 30.04), (2.8, 38.84), (2.4, 47.64), (0.4, 53.14), (-1.8, 49.84), (-2.6, 41.04)], 'pelo#cola')
    c.poligono([(-2.8, 29.6), (2.8, 29.6), (2.8, 31.8), (-2.8, 31.8)], 'cinta#gomita')
    for (x0, y0, x1, y1) in [(-6, 18, -7, 30), (5, 18, 6, 30), (0.6, 34, 0.8, 47)]:
        c.linea([(x0, y0), (x1, y1)], 0.6, 'pelo-brillo')
    c.linea([(-8.6, 20), (-8.8, 28)], 0.5, 'canas')
    for lado in (-1, 1):
        c.linea([(10.4 * lado, 24.6), (9.4 * lado, 24.6)], 0.96, 'marco')
    _sombrero_frente(c)


def frente_34(c, gesto='neutra', boca='neutra', abiertos=True):
    import diagonal as D
    c.poligono([(-9.8, 14.6), (11.2, 14.2), (11.0, 16.6), (6, 17.4), (0, 17.8), (-6, 17.6), (-9.6, 16.8)], 'pelo#frente')
    c.poligono([(-6, 17.4), (9, 17.0), (7, 18.6), (-5, 18.8)], 'sombra-ala')
    if abiertos:
        c.elipse((0.4, 25.8), 2.3, 1.6, 'ojo-b')
        c.elipse((1.1, 26.0), 1.15, 1.3, 'iris')
        c.elipse((0.6, 25.4), 0.35, 0.35, 'brillo')
        c.linea([(-2.2, 24.4), (0.4, 23.8), (2.8, 24.4)], 0.9, 'parpado')
        c.elipse((7.4, 25.8), 1.5, 1.5, 'ojo-b')
        c.elipse((7.9, 26.0), 0.85, 1.2, 'iris')
        c.linea([(5.8, 24.4), (7.4, 23.8), (9.0, 24.6)], 0.9, 'parpado')
    else:
        c.linea([(-2, 26.0), (0.4, 26.6), (2.8, 26.0)], 0.9, 'parpado')
        c.linea([(6, 26.0), (7.4, 26.4), (8.8, 26.0)], 0.9, 'parpado')
    D.cejas_34(c, gesto, 21.4)
    c.poligono([(-6.4, 34), (9.6, 33.6), (8.6, 36.6), (6.6, 39.0), (-2.6, 39.2), (-5.6, 36.6)], 'piel#menton')
    D.boca_34(c, boca, x0=1.6, x1=8.6)
    _anteojo(c, -3.0, 3.6, 23.2, 28.4)
    _anteojo(c, 5.2, 9.6, 23.2, 28.4)
    c.linea([(3.6, 24.4), (5.2, 24.4)], 0.96, 'marco')
    c.linea([(-3.0, 24.2), (-7.0, 24.8)], 0.96, 'marco')
    # el pelo tapa todo el costado de atrás de la cabeza, abajo del ala, y pasa por arriba de la oreja
    c.poligono([(-11.2, 15), (-3.4, 14.6), (-4.8, 17.8), (-5.6, 22), (-5.8, 26), (-6.6, 30), (-10.4, 31), (-11.8, 22)], 'pelo#sien')
    c.poligono([(10.4, 15.6), (11.4, 21), (10.6, 24), (9.8, 19)], 'pelo#lejos')
    _sombrero_frente(c, dx=1.2, ala=15.6)


def espalda_34(c):
    # el pelo tirado para atrás tapa la mandíbula: que la mejilla no sobresalga como otra cara
    c.poligono([(4.6, 25), (11.4, 24), (11.2, 30), (8.4, 36), (4.4, 36)], 'pelo#mejilla')
    c.poligono([(-11.0, 15), (10.6, 14.6), (11.8, 19.6), (11.4, 25.4), (8.6, 30), (4, 35.0), (-5, 35.0), (-9.6, 32), (-11.4, 24)], 'pelo')
    c.poligono([(-3.6, 30.04), (1.2, 30.04), (1.6, 38.84), (1.2, 47.64), (-0.8, 53.14), (-3.0, 49.84), (-3.8, 41.04)], 'pelo#cola')
    c.poligono([(-4.0, 29.6), (1.6, 29.6), (1.6, 31.8), (-4.0, 31.8)], 'cinta#gomita')
    c.linea([(-6, 18), (-7, 30)], 0.6, 'pelo-brillo')
    c.linea([(9.6, 24.2), (7.0, 24.6)], 0.96, 'marco')
    _sombrero_frente(c, dx=-0.8, ala=15.6)
