"""Rediseño 2.0, segunda vuelta: el jugador y Nikola con cabezas más grandes, cara con facciones
y expresiones, y cuerpos con más forma. Se generan en S=1 (grilla x2) o S=2 (grilla x4)."""
import os
import math
from rig2 import Lienzo, punta, oscuro

PISO = 106
CABEZA = 1.21  # las cabezas: +10% y otro +10% (Rob, 23/12)
ANCHO_CABEZA = 1.1  # y un 10% más anchas, sin crecer a lo alto

# ------------------------------------------------------------------ materiales
COMUN = {
    'ojo-b': ('#f4efe6',), 'iris': ('#2a1a14',), 'parpado': ('#3a2018',), 'boca': ('#6a2a28',),
    'labio': ('#c46a5a',), 'diente': ('#f4efe6',), 'brillo': ('#ffffff',), 'fosa': ('#7a4232',),
}

JUGADOR = dict(COMUN, **{
    'piel': ('#e4ab84', '#f4c6a0', '#d49a76', '#c08664'),
    'nariz': ('#c8896a',), 'rubor': ('#eca08a',), 'ceja': ('#4a2a18',),
    'pelo': ('#4a2c1c', '#684230', '#352015', '#22140c'),
    'pelo-brillo': ('#7c573c',),
    'hilo': ('#cfcad4',), 'roto': ('#d49a76',),
    'tinta': ('#2f4656',), 'tinta-r': ('#9a3a34',),
    'remera': ('#262430', '#3a3646', '#19171f', '#100e14'),
    'chaleco': ('#4a72b0', '#6a92cc', '#36588e', '#26406a'),
    'costura': ('#8ab0e0',),
    'jean': ('#282a3a', '#3c3e56', '#1c1d2a', '#121219'),
    'zapa': ('#ece8e0', '#ffffff', '#c4c0b8', '#9a968e'),
    'suela': ('#8a8690', '#a8a4ae', '#6a6670', '#4a4650'),
    'cinto': ('#1a1418', '#3a3036', '#0e0b0e', '#080608'),
    'parche-r': ('#c8382e',), 'parche-y': ('#e8c46a',), 'parche-b': ('#f4efe6',), 'parche-n': ('#1a1418',),
})
NIKOLA = dict(COMUN, **{
    'piel': ('#d9a07c', '#ebb894', '#c88e6c', '#b47c5c'),
    'nariz': ('#bd8462',), 'rubor': ('#d8927a',), 'ceja': ('#2a2224',),
    'pelo': ('#3a3234', '#5a5052', '#2a2426', '#1a1416'),
    'pelo-brillo': ('#76696a',), 'canas': ('#8e8a86', '#b0aca8', '#726e6a', '#5a5652'),
    'barba': ('#a8a4a0', '#d0ccc6', '#88847f', '#6a6662'),
    'barba-brillo': ('#e2ded8',), 'barba-osc': ('#5e5658', '#766c6e', '#4e4648', '#403a3c'),
    'bigote': ('#4e4a4c', '#666062', '#3e3a3c', '#322e30'),
    'lana': ('#1e1d23', '#34323c', '#141318', '#0b0a0e'), 'lana-brillo': ('#4c4956',), 'lana-hueco': ('#060508',),
    'lente': ('#2a2832',), 'lente-baja': ('#55535f',), 'marco': ('#0e0c10',), 'reflejo': ('#8a96b0',),
    'remera': ('#2a2e3a', '#3e4352', '#1e212b', '#14161d'),
    'pliegue': ('#181a22',),
    'jean': ('#2a2c3c', '#3e4058', '#1e1f2c', '#14141b'),
    'zapa': ('#221c1e', '#3e3438', '#161214', '#0c0a0c'),
    'suela': ('#3a3438', '#4a444a', '#2a2428', '#1a1418'),
    'cinto': ('#1a1418', '#3a3036', '#0e0b0e', '#080608'),
    'munequera': ('#141216', '#2e2a32', '#0c0a0e', '#060508'),
    'tacha': ('#c9ccd2',),
})
PLANOS = {'ojo-b', 'iris', 'parpado', 'boca', 'labio', 'diente', 'brillo', 'fosa', 'nariz', 'rubor', 'ceja',
          'pelo-brillo', 'barba-brillo', 'lente', 'lente-baja', 'marco', 'reflejo', 'costura', 'pliegue', 'tacha',
          'parche-r', 'parche-y', 'parche-b', 'parche-n', 'hilo', 'roto', 'tinta', 'tinta-r', 'lana-brillo', 'lana-hueco', 'cresta-brillo', 'barba-brillo', 'hebilla', 'boton', 'carey-mancha', 'traste', 'cuerda', 'metal', 'pastilla', 'paja-trama', 'reflejo', 'estampa-r', 'estampa-y', 'estampa-a', 'canas', 'sombra-ala'}


def materiales(base):
    m = dict(base)
    for k, v in base.items():
        m[k + '-atras'] = oscuro(v)
    return m


# ------------------------------------------------------------------ expresiones
CEJAS = {'neutra': (0, 0), 'enojo': (1.4, -0.4), 'sorpresa': (-1.4, -1.2), 'triste': (-1.2, 0.6), 'contenta': (-0.4, -0.4)}


def ojos_frente(c, gesto, mirar=0.0, abiertos=True):
    di, do = CEJAS.get(gesto, (0, 0))
    mirar, my = mirar if isinstance(mirar, tuple) else (mirar, 0.0)
    for lado in (-1, 1):
        ex = 4.8 * lado
        if abiertos:
            c.elipse((ex, 25.6), 2.4, 1.6, 'ojo-b')
            c.elipse((ex + mirar, 25.8 + my), 1.2, 1.3, 'iris')
            c.elipse((ex + mirar - 0.5, 25.2 + my), 0.35, 0.35, 'brillo')
            c.linea([(ex - 2.9 * lado * -1 if False else ex - 2.9, 24.2), (ex, 23.6), (ex + 2.9, 24.2)], 0.9, 'parpado')
        else:
            c.linea([(ex - 2.8, 25.8), (ex, 26.4), (ex + 2.8, 25.8)], 0.9, 'parpado')
        adentro, afuera = (ex - 2.6 * lado, 21.4 + di), (ex + 3.0 * lado, 21.2 + do)
        c.poligono([adentro, afuera, (afuera[0], afuera[1] + 1.2), (adentro[0], adentro[1] + 1.4)], 'ceja')


def boca_frente(c, boca, y=33.2):
    if boca == 'abierta':
        c.elipse((0, y + 0.4), 2.6, 1.9, 'boca')
        c.poligono([(-1.8, y - 1.0), (1.8, y - 1.0), (1.6, y - 0.3), (-1.6, y - 0.3)], 'diente')
    elif boca == 'o':
        c.elipse((0, y + 0.3), 1.3, 1.6, 'boca')
    elif boca == 'sonrisa':
        c.linea([(-3.6, y - 0.8), (-1.6, y + 0.4), (1.6, y + 0.4), (3.6, y - 0.8)], 1.0, 'boca')
        c.linea([(-1.4, y + 1.5), (1.4, y + 1.5)], 0.8, 'labio')
    elif boca == 'enojo':
        c.linea([(-3.0, y + 0.6), (-1.0, y), (1.0, y), (3.0, y + 0.6)], 1.0, 'boca')
    else:
        c.linea([(-2.8, y), (2.8, y)], 1.0, 'boca')
        c.linea([(-1.4, y + 1.3), (1.4, y + 1.3)], 0.8, 'labio')


def _cara_frente(c, quien, gesto='neutra', boca='neutra', abiertos=True, mirar=0.0):
    if quien == 'raulo':
        import raulo
        return raulo.frente(c, gesto, boca, abiertos, mirar)
    nk = quien == 'nikola'
    if nk and ACC == 'puesto':
        c.capsula((0, 35), (0, 38), 3.8, 4.0, 'piel#cuello')
        pasamontanas(c, 'frente', mirar, abiertos, boca, gesto)
        return
    c.capsula((0, 35), (0, 41 if not nk else 38), 3.2 if not nk else 3.8, 3.4 if not nk else 4.0, 'piel#cuello')
    for lado in (-1, 1):
        c.elipse((10.4 * lado, 26.5), 1.9, 3.0, 'piel#oreja')
    c.elipse((0, 21), 10.6, 10.5, 'piel#craneo')
    c.poligono([(-10.6, 21), (10.6, 21), (10.4, 28), (9.2, 32), (6.6, 36), (3.2, 38.4), (0, 39), (-3.2, 38.4),
                (-6.6, 36), (-9.2, 32), (-10.4, 28)], 'piel')
    # nariz: sombra del lado derecho y la base
    c.poligono([(-0.6, 24.6), (1.6, 24.4), (2.8, 30), (0.8, 31.2), (-1.4, 30.6), (-0.6, 29.4)], 'piel#nariz')
    c.poligono([(0.6, 24.6), (2.4, 30), (0.8, 31), (-0.6, 30.6), (0.4, 29.4)], 'nariz')
    c.elipse((1.6, 30.4), 0.45, 0.4, 'fosa')
    c.elipse((-1.4, 30.4), 0.45, 0.4, 'fosa')
    if not nk:
        c.elipse((-6.6, 30.2), 1.6, 0.9, 'rubor')
        c.elipse((6.6, 30.2), 1.6, 0.9, 'rubor')
    if nk:
        # barba entrecana: canosa a los costados y abajo, oscura alrededor de la boca y el mentón
        c.poligono([(-10.4, 25.4), (-10, 31), (-8, 37), (-4.6, 41.6), (0, 43.2), (4.6, 41.6), (8, 37), (10, 31), (10.4, 25.4),
                    (8.8, 29.4), (5.6, 31.2), (2, 31), (0, 30.4), (-2, 31), (-5.6, 31.2), (-8.8, 29.4)], 'barba')
        c.poligono([(-4.4, 33), (-2.6, 31.6), (2.6, 31.6), (4.4, 33), (4.0, 37.6), (2.4, 40.4), (0, 41), (-2.4, 40.4), (-4.0, 37.6)], 'barba-osc')
        c.poligono([(-5.6, 32.8), (-2.4, 30.6), (0, 31.2), (2.4, 30.6), (5.6, 32.8), (4.4, 34.2), (0, 33.2), (-4.4, 34.2)], 'bigote')
        for (x0, y0, x1, y1) in [(-8.6, 32, -7.4, 36.4), (-6.4, 36.6, -5.4, 40), (5.6, 37, 6.6, 40.2), (7.6, 31.8, 8.6, 36), (-9.6, 27.6, -9.2, 31)]:
            c.linea([(x0, y0), (x1, y1)], 0.7, 'barba-brillo')
        if boca == 'neutra':
            c.linea([(-2.4, 35.0), (2.4, 35.0)], 0.9, 'boca')
        else:
            boca_frente(c, boca, y=35.0)
        # aviadores: gota, marco plateado, cristal oscuro que se aclara abajo
        for lado in (-1, 1):
            ex = 4.9 * lado
            gota = [(ex - 3.8 * lado, 22.4), (ex + 3.6 * lado, 22.2), (ex + 3.4 * lado, 25.6), (ex + 1.8 * lado, 28.4),
                    (ex - 0.6 * lado, 29.0), (ex - 2.8 * lado, 27.6), (ex - 3.8 * lado, 24.8)]
            c.poligono([(x + 0.5 * (1 if x > ex else -1), y + (0.5 if y > 25 else -0.4)) for x, y in gota], 'marco')
            c.poligono(gota, 'lente')
            c.poligono([(ex - 3.4 * lado, 26), (ex + 3.2 * lado, 26), (ex + 1.8 * lado, 28.2), (ex - 0.6 * lado, 28.8), (ex - 2.6 * lado, 27.6)], 'lente-baja')
            c.linea([(ex - 2.4 * lado, 23.4), (ex - 0.8 * lado, 24.2)], 0.7, 'reflejo')
        c.linea([(-1.2, 23.0), (1.2, 23.0)], 0.6, 'marco')
        c.linea([(-8.8, 22.6), (-10.6, 23.6)], 0.6, 'marco')
        c.linea([(8.8, 22.6), (10.6, 23.6)], 0.6, 'marco')
        di, do = CEJAS.get(gesto, (0, 0))
        for lado in (-1, 1):
            ex = 4.8 * lado
            c.poligono([(ex - 2.8 * lado, 19.6 + di), (ex + 3.4 * lado, 19.2 + do), (ex + 3.4 * lado, 20.6 + do), (ex - 2.8 * lado, 21.2 + di)], 'ceja')
        # pelo oscuro peinado para atrás, con volumen arriba y canas a los costados
        for lado in (-1, 1):
            c.poligono([(10.8 * lado, 24), (11.4 * lado, 17), (9.6 * lado, 13.6), (8.6 * lado, 17.4), (9.6 * lado, 22)], 'canas#%d' % lado)
        c.poligono([(-10.2, 17.6), (-10.6, 12.6), (-7.6, 8.4), (-2.6, 6.6), (3, 6.8), (8, 8.6), (10.8, 12.6), (10.2, 17.6),
                    (8.6, 14.2), (5, 12.8), (1, 13.0), (-3, 12.6), (-6.6, 13.4), (-9, 15.2)], 'pelo')
        for (x0, y0, x1, y1) in [(-7, 10.4, -2.4, 8.2), (0.6, 8.0, 6.6, 9.6), (-4.6, 12.0, 0.4, 10.6), (3, 11.4, 7.6, 11.8)]:
            c.linea([(x0, y0), (x1, y1)], 0.7, 'pelo-brillo')
        c.linea([(9.4, 9.6), (11.6, 8.4)], 0.8, 'pelo')
        return
    if quien in ('jota', 'nube'):
        import importlib
        return importlib.import_module(quien).frente(c, gesto, boca, abiertos, mirar)
    ojos_frente(c, gesto, mirar, abiertos)
    boca_frente(c, boca)
    # flequillo partido y mechones a los costados de la cara
    c.poligono([(-10.8, 23), (-11.0, 16), (-7.8, 11.4), (-2, 10.2), (4, 10.4), (8.8, 12.2), (11.0, 16.6), (10.8, 23),
                (9.6, 19), (6, 16.6), (2.6, 15.6), (0.6, 17.6), (-3, 16.4), (-7, 18.4), (-9.6, 22.6)], 'pelo')
    for lado in (-1, 1):
        c.poligono([(11.0 * lado, 18), (11.8 * lado, 30), (11.4 * lado, 40), (10.6 * lado, 44.6), (9.2 * lado, 43), (9.2 * lado, 36),
                    (9.6 * lado, 28), (9.4 * lado, 22)], 'pelo#lado')
    for (x0, y0, x1, y1) in [(-7, 13.6, -3, 11.6), (3, 11.6, 7.4, 13.8), (-11.6, 24, -11.2, 34), (11.4, 26, 11.4, 36)]:
        c.linea([(x0, y0), (x1, y1)], 0.7, 'pelo-brillo')


def _cara_perfil(c, quien, gesto='neutra', boca='neutra', abiertos=True):
    """Mirando a la derecha."""
    if quien == 'raulo':
        import raulo
        return raulo.perfil(c, gesto, boca, abiertos)
    nk = quien == 'nikola'
    if nk and ACC == 'puesto':
        pasamontanas(c, 'perfil', 0.0, abiertos, boca, gesto)
        return
    c.capsula((-0.4, 34) if nk else (-1.8, 34), (-0.4, 38) if nk else (-0.2, 40), 3.8, 3.4, 'piel#cuello')
    c.elipse((-0.6, 22.6), 10.2, 10.8, 'piel')
    c.poligono([(4, 13.6), (8.6, 16.4), (10, 21.4), (10.4, 24), (12.8, 28.6), (10.6, 30), (11.0, 31.8), (10.4, 33),
                (10.8, 34.2), (10.2, 35.2), (11.0, 36.6), (10.6, 38.4), (9.0, 39.0), (4.0, 38.8), (0.2, 37.2), (-3.4, 32.6), (-6, 22)], 'piel')
    c.elipse((-1.2, 26), 2.2, 3.1, 'piel#oreja')
    c.linea([(-1.6, 24.4), (-2.2, 26.4), (-1.4, 28)], 0.7, 'fosa')
    c.poligono([(10.4, 24.4), (12.8, 28.6), (10.6, 30), (10.2, 28)], 'nariz')
    c.elipse((10.8, 29.6), 0.45, 0.4, 'fosa')
    if nk:
        c.poligono([(9.6, 23.6), (12.0, 26.4), (13.6, 29.6), (12.6, 30.6), (10.6, 30.8)], 'piel#nariz')
        c.poligono([(10.6, 26), (13.0, 29.4), (12.2, 30.4), (10.8, 30)], 'nariz')
        c.poligono([(-3.2, 24.6), (-1.6, 31.6), (2.6, 36), (7.4, 34.6), (8.6, 32.6), (11.2, 32.6), (12.0, 36.4), (11.4, 41.4),
                    (6, 44.2), (-1, 41.4), (-4.2, 33.4), (-4.6, 26)], 'barba')
        c.poligono([(6.6, 34.8), (9.2, 34.2), (11.6, 35), (11.6, 38.6), (9.6, 41.6), (6.8, 40.6)], 'barba-osc')
        c.poligono([(7.0, 32.2), (11.0, 30.8), (12.2, 32.4), (11.6, 34.2), (7.8, 34.4)], 'bigote')
        for (x0, y0, x1, y1) in [(-2, 30, -0.8, 34), (2, 37, 3, 40.6), (-3.6, 27, -3, 30.4)]:
            c.linea([(x0, y0), (x1, y1)], 0.7, 'barba-brillo')
        c.linea([(9.6, 35.4), (11.4, 35.4)], 0.8, 'boca')
        gota = [(4.6, 22.4), (9.8, 22.2), (9.6, 25.8), (8.4, 28.4), (6.4, 28.6), (4.6, 26.6)]
        c.poligono([(x + (0.5 if x > 7 else -0.5), y + (0.5 if y > 25 else -0.4)) for x, y in gota], 'marco')
        c.poligono(gota, 'lente')
        c.poligono([(4.8, 26), (9.6, 26), (8.4, 28.2), (6.4, 28.4), (4.8, 26.8)], 'lente-baja')
        c.linea([(6.2, 23.4), (7.6, 24.2)], 0.7, 'reflejo')
        c.linea([(-1.4, 23.6), (5.0, 23.0)], 0.7, 'marco')
        c.poligono([(5.4, 19.8), (10.2, 19.4), (10.2, 20.8), (5.4, 21.2)], 'ceja')
        c.poligono([(-4.6, 26), (-6.4, 21), (-3.6, 19.6), (-2.6, 24)], 'canas')
        c.poligono([(-9.4, 24), (-5.4, 24), (-4.4, 30), (-5.4, 34.6), (-8.4, 33.4), (-9.8, 28)], 'pelo#nuca')
        c.poligono([(-9.8, 26), (-11.2, 17), (-8, 10.6), (-2.6, 7.2), (3.6, 6.4), (8.4, 8.4), (10.2, 12), (7.4, 12.8),
                    (4, 12.6), (0.6, 14), (-2.6, 17.4), (-6.4, 20.4), (-7.6, 25)], 'pelo')
        for (x0, y0, x1, y1) in [(-7, 11.6, -2.4, 8.6), (0.6, 8.2, 6.4, 8.6), (-8.6, 15.6, -4.6, 12.6)]:
            c.linea([(x0, y0), (x1, y1)], 0.7, 'pelo-brillo')
        return
    if quien in ('jota', 'nube'):
        import importlib
        return importlib.import_module(quien).perfil(c, gesto, boca, abiertos)
    if abiertos:
        c.elipse((7.6, 25.6), 1.3, 1.7, 'ojo-b')
        c.elipse((8.2, 25.8), 0.95, 1.3, 'iris')
        c.linea([(6.2, 24.0), (8.4, 23.6), (9.4, 24.4)], 0.9, 'parpado')
    else:
        c.linea([(6.4, 26.0), (8.8, 26.4)], 0.9, 'parpado')
    di, _ = CEJAS.get(gesto, (0, 0))
    c.poligono([(5.4, 21.6), (9.6, 21.4 + di), (9.6, 22.6 + di), (5.4, 23)], 'ceja')
    if boca == 'abierta':
        c.poligono([(8.4, 32.6), (10.8, 32.2), (10.8, 34.6), (8.6, 34.2)], 'boca')
    elif boca == 'sonrisa':
        c.linea([(8.0, 32.4), (9.4, 33.2), (10.6, 32.8)], 0.9, 'boca')
    else:
        c.linea([(8.6, 33), (10.6, 33)], 0.9, 'boca')
    c.elipse((-5.4, 31.2), 1.4, 0.8, 'rubor')
    c.poligono([(-10, 14), (-2, 12), (-1.4, 22), (-1.8, 30), (-2.6, 38), (-3.6, 44), (-5, 48.6), (-6.8, 46.8), (-8.2, 49.2),
                (-9.8, 46.6), (-11.2, 41), (-11.8, 32), (-11.4, 20)], 'pelo#caida')
    for (x0, y0, x1, y1) in [(-7, 22, -8, 44), (-4, 26, -4.6, 42), (-10.6, 26, -11.2, 40)]:
        c.linea([(x0, y0), (x1, y1)], 0.7, 'pelo-brillo')
    # pelo: casquete, flequillo y la caída hacia atrás
    c.poligono([(-3, 24), (-10.6, 26), (-11.4, 18), (-7, 12), (0, 10), (6, 11), (9.6, 14.6), (10, 18.4), (7, 16.6),
                (3.6, 17.6), (1.2, 21), (-1, 21)], 'pelo')
    for (x0, y0, x1, y1) in [(-6, 13.6, -1, 11.6), (-10.6, 22, -11, 34), (2, 12, 6, 13.4)]:
        c.linea([(x0, y0), (x1, y1)], 0.7, 'pelo-brillo')


def _cara_espalda(c, quien):
    if quien == 'raulo':
        import raulo
        return raulo.espalda(c)
    nk = quien == 'nikola'
    if nk and ACC == 'puesto':
        pasamontanas(c, 'espalda')
        return
    c.capsula((0, 35), (0, 41 if not nk else 38), 3.6 if not nk else 3.8, 3.8 if not nk else 4.0, 'piel#cuello')
    for lado in (-1, 1):
        c.elipse((10.4 * lado, 26.5), 1.9, 3.0, 'piel#oreja')
    if nk:
        c.elipse((0, 21), 10.8, 12.0, 'pelo')
        c.elipse((0, 13.6), 9.4, 7.0, 'pelo#volumen')
        for lado in (-1, 1):
            c.poligono([(10.8 * lado, 25), (11.2 * lado, 18), (8.4 * lado, 20), (8 * lado, 27)], 'canas#%d' % lado)
        c.poligono([(-7.6, 29), (7.6, 29), (5.8, 35.2), (0, 36.2), (-5.8, 35.2)], 'pelo#nuca')
        for lado in (-1, 1):
            c.poligono([(7.8 * lado, 29), (5.8 * lado, 35.2), (4.0 * lado, 35.6), (5.2 * lado, 29)], 'canas#n%d' % lado)
        for (x0, y0, x1, y1) in [(-6, 9.6, -1, 7.6), (1.4, 7.8, 6.4, 9.8), (-4, 14, 0, 12.6)]:
            c.linea([(x0, y0), (x1, y1)], 0.7, 'pelo-brillo')
        return
    if quien in ('jota', 'nube'):
        import importlib
        return importlib.import_module(quien).espalda(c)
    c.elipse((0, 22), 11.0, 11.4, 'pelo')
    c.poligono([(-11.6, 22), (11.6, 22), (12.4, 34), (12, 48), (8, 52), (-8, 52), (-12, 48), (-12.4, 34)], 'pelo')
    for (x0, y0, x1, y1) in [(-5, 13, 0, 11.6), (-6, 20, -7, 44), (3, 22, 3.4, 48), (8.6, 26, 9.4, 44)]:
        c.linea([(x0, y0), (x1, y1)], 0.7, 'pelo-brillo')


# ------------------------------------------------------------------ pasamontañas de Nikola
ACC = None   # None, 'puesto' o 'mano'


def _ojos_rendija(c, ojos, mirar, abiertos, gesto='neutra'):
    """ojos: [(x, y, rx, ry)] dentro de la rendija. Sin cejas a la vista, el gesto lo hacen los párpados."""
    mx, my = mirar if isinstance(mirar, tuple) else (mirar, 0.0)
    for n, (x, y, rx, ry) in enumerate(ojos):
        lado = -1 if n == 0 and len(ojos) > 1 else 1
        if gesto == 'sorpresa':
            rx, ry = rx * 1.1, ry * 1.25
        if abiertos:
            c.elipse((x, y), rx, ry, 'ojo-b')
            c.elipse((x + mx * rx / 2.4, y + 0.2 + my), min(1.2, rx * 0.55), min(1.3, ry * 0.85), 'iris')
            c.elipse((x + mx * rx / 2.4 - 0.4, y - 0.4 + my), 0.35, 0.35, 'brillo')
        else:
            c.linea([(x - rx, y + 0.2), (x, y + 0.7), (x + rx, y + 0.2)], 0.9, 'parpado')
        if abiertos and gesto == 'enojo':
            # párpado de arriba caído hacia la nariz
            c.poligono([(x - rx - 0.3, y - ry - 0.3), (x + rx + 0.3, y - ry - 0.3), (x - lado * rx, y - 0.1), (x + lado * rx, y - ry + 0.5)], 'piel#parp%d' % n)
            c.linea([(x - lado * rx * 1.05, y - 0.2), (x + lado * rx * 1.05, y - ry + 0.6)], 0.8, 'parpado')
        elif abiertos and gesto == 'contenta':
            # mejillas arriba: el ojo se achina desde abajo
            c.poligono([(x - rx - 0.3, y + ry + 0.4), (x + rx + 0.3, y + ry + 0.4), (x + rx * 0.9, y + 0.5), (x, y + 0.1), (x - rx * 0.9, y + 0.5)], 'piel#parp%d' % n)
            c.linea([(x - rx * 0.9, y + 0.6), (x, y + 0.1), (x + rx * 0.9, y + 0.6)], 0.7, 'parpado')


def pasamontanas(c, vista, mirar=0.0, abiertos=True, boca='neutra', gesto='neutra'):
    """Lo dibuja puesto, encima de la cabeza ya dibujada. vista: frente, perfil, espalda, 34f, 34e."""
    if vista == 'frente':
        c.elipse((0, 20.0), 11.2, 13.0, 'lana')
        c.poligono([(-11.2, 20), (11.2, 20), (11.0, 30), (9.6, 36), (7.2, 41), (4.6, 43.6), (-4.6, 43.6), (-7.2, 41), (-9.6, 36), (-11.0, 30)], 'lana')
        c.poligono([(-9.4, 23.2), (9.4, 23.2), (9.0, 28.4), (-9.0, 28.4)], 'piel')
        c.poligono([(-1.0, 23.2), (1.0, 23.2), (1.6, 28.4), (-1.6, 28.4)], 'piel#nariz')
        _ojos_rendija(c, [(-4.8, 25.8, 2.3, 1.5), (4.8, 25.8, 2.3, 1.5)], mirar, abiertos, gesto)
        c.elipse((0, 34.8), 3.0, 1.9, 'barba-osc')
        if boca == 'neutra':
            c.linea([(-1.8, 35.0), (1.8, 35.0)], 0.9, 'boca')
        else:
            boca_frente(c, boca, y=35.0)
        for (x0, y0, x1, y1) in [(-6, 10.6, -1.6, 9.0), (-9.6, 16, -10.2, 20.6)]:
            c.linea([(x0, y0), (x1, y1)], 0.7, 'lana-brillo')
    elif vista == 'perfil':
        c.elipse((-0.8, 21.0), 10.8, 13.0, 'lana')
        c.poligono([(4, 11.6), (9, 14.8), (10.8, 20.6), (11.2, 23.8), (13.8, 28.8), (12.0, 30.6), (12.4, 33), (12.8, 37), (11.8, 41.6),
                    (6, 44.6), (-1, 42.4), (-4.6, 40.6), (-6, 36), (-10.4, 30), (-11.4, 22)], 'lana')
        c.poligono([(4.4, 23.2), (11.4, 23.2), (11.8, 25.4), (11.4, 28.4), (4.4, 28.4)], 'piel')
        _ojos_rendija(c, [(8.2, 25.8, 1.4, 1.6)], (0.8, 0) if not isinstance(mirar, tuple) else mirar, abiertos, gesto)
        c.elipse((11.6, 35.2), 1.4, 1.6, 'barba-osc')
        if boca in ('abierta', 'o'):
            c.elipse((11.8, 35.4), 0.7, 0.9, 'boca')
        else:
            c.linea([(10.6, 35.4), (12.2, 35.4)], 0.8, 'boca')
        for (x0, y0, x1, y1) in [(-6, 11.6, -1.6, 9.4), (-9.8, 18, -10.4, 26), (2, 38, 0, 41)]:
            c.linea([(x0, y0), (x1, y1)], 0.7, 'lana-brillo')
    elif vista == 'espalda':
        c.elipse((0, 20.0), 11.4, 13.2, 'lana')
        c.poligono([(-11.2, 22), (11.2, 22), (10.4, 32), (7.4, 38.6), (-7.4, 38.6), (-10.4, 32)], 'lana')
        for (x0, y0, x1, y1) in [(-6, 10.6, -1.6, 9.0), (2, 9.4, 6, 11), (-9.8, 17, -10.4, 24)]:
            c.linea([(x0, y0), (x1, y1)], 0.7, 'lana-brillo')
    elif vista == '34f':
        c.elipse((-0.6, 20.0), 11.0, 13.0, 'lana')
        c.poligono([(-10.6, 22), (10.4, 18), (11.4, 24.6), (12.6, 29.4), (11.2, 31.2), (11.4, 36), (10, 39), (7, 42.4), (3, 43.6),
                    (-1.8, 41.6), (-5.2, 37.6), (-8.8, 31.6)], 'lana')
        c.poligono([(-3.6, 23.2), (10.8, 23.0), (11.2, 28.2), (-3.4, 28.4)], 'piel')
        c.poligono([(8.0, 23.2), (10.0, 23.2), (11.0, 28.2), (8.6, 28.2)], 'piel#nariz')
        _ojos_rendija(c, [(0.4, 25.8, 2.3, 1.5), (6.8, 25.8, 1.6, 1.5)], mirar if mirar else (0.5, 0), abiertos, gesto)
        c.elipse((6.2, 35.0), 2.4, 1.7, 'barba-osc')
        c.linea([(4.8, 35.1), (7.6, 35.0)], 0.9, 'boca')
        for (x0, y0, x1, y1) in [(-6, 10.6, -1.6, 9.0), (-9.6, 17, -10.2, 24)]:
            c.linea([(x0, y0), (x1, y1)], 0.7, 'lana-brillo')
    elif vista == '34e':
        c.elipse((0, 20.0), 11.2, 13.0, 'lana')
        c.poligono([(-10.4, 24), (10.8, 22), (11.6, 29), (11.0, 35), (9.6, 40), (6.6, 42.4), (0, 38.6), (-7, 37.4), (-10, 31)], 'lana')
        for (x0, y0, x1, y1) in [(-6, 10.6, -1.6, 9.0), (2, 9.4, 6, 11), (-9.6, 17, -10.2, 24)]:
            c.linea([(x0, y0), (x1, y1)], 0.7, 'lana-brillo')


def pasamontanas_mano(c, mano, suf='', k=1.7):
    """Colgando de la mano, agarrado de arriba: aplastado, del ancho de una cabeza, con la rendija de los ojos y la boca."""
    mx, my = mano
    T = lambda pts: [(mx + x * k, my + y * k) for x, y in pts]
    c.poligono(T([(-1.6, -0.6), (1.6, -0.6), (3.6, 2.6), (4.2, 7.6), (3.6, 12.0), (1.0, 13.8), (-2.4, 13.4), (-4.0, 10.2), (-4.0, 4.4)]), 'lana' + suf)
    c.poligono(T([(-3.2, 5.0), (3.4, 4.6), (3.2, 6.6), (-3.0, 7.0)]), 'lana-brillo' + suf)
    c.poligono(T([(-2.6, 5.5), (2.8, 5.1), (2.6, 6.2), (-2.4, 6.5)]), 'lana-hueco' + suf)
    c.elipse((mx + 0.4 * k, my + 10.4 * k), 1.4 * k, 0.95 * k, 'lana-brillo' + suf)
    c.elipse((mx + 0.4 * k, my + 10.4 * k), 0.9 * k, 0.55 * k, 'lana-hueco' + suf)
    for (x0, y0, x1, y1) in [(-3.2, 2.6, -3.6, 4.0), (-3.6, 8.4, -3.2, 11.0), (2.6, 12.4, 0.4, 13.2), (2.0, 1.4, 3.2, 3.6)]:
        c.linea(T([(x0, y0), (x1, y1)]), 0.5, 'lana-brillo' + suf)


# ------------------------------------------------------------------ cuerpos
FORMAS = {
    # torso de frente (y de espalda) y de perfil; hombros, cadera
    'jugador': dict(
        torso=[(-5, 39), (5, 39), (10, 41), (12, 44.5), (11.4, 52), (9.8, 60), (10.6, 66), (-10.6, 66), (-9.8, 60), (-11.4, 52), (-12, 44.5), (-10, 41)],
        torso_perfil=[(-6.4, 40), (2, 39), (6.4, 42), (7.6, 47), (6.6, 54), (6.8, 60), (7.4, 66), (-6.8, 66), (-6.4, 58), (-7.8, 50), (-7.6, 43)],
        hombro=11.2, hombro_y=43, caderas=5.4, cadera_y=67, brazo=(3.0, 2.5, 2.2), mano=2.6,
        pierna=(4.8, 4.0, 3.3), largo=(16, 13, 19, 16)),
    'nikola': dict(
        torso=[(-6, 39), (6, 39), (10.4, 41.4), (12.4, 45.6), (12.6, 52), (13.2, 58), (12.8, 63), (11.8, 67), (-11.8, 67), (-12.8, 63), (-13.2, 58), (-12.6, 52), (-12.4, 45.6), (-10.4, 41.4)],
        torso_perfil=[(-7.4, 40), (2.4, 39), (7, 42.4), (8.4, 47), (9.4, 53), (10.2, 59), (9.4, 64.6), (7.4, 67.6), (-7.6, 67), (-7.6, 58), (-8.6, 50), (-8.6, 43)],
        hombro=11.4, hombro_y=44.4, caderas=6.0, cadera_y=68, brazo=(3.4, 3.0, 2.6), mano=2.9,
        pierna=(5.4, 4.6, 3.8), largo=(16, 13, 18.4, 16)),
}


# Raulo: el cuerpo de Nikola, más ancho y casi 2 m (el cuerpo se estira de los hombros para abajo)
FORMAS['raulo'] = dict(FORMAS['nikola'])
FORMAS['raulo'].update(
    torso=[(x * 1.49, y) for x, y in FORMAS['nikola']['torso']],
    torso_perfil=[(x * 1.36, y) for x, y in FORMAS['nikola']['torso_perfil']],
    hombro=16.8, brazo=(4.6, 4.0, 3.4), mano=3.6, pierna=(8.1, 6.8, 5.5), caderas=9.4, alto=1.13, extra=12,
    ancho_cabeza=ANCHO_CABEZA * 1.44, fondo_cabeza=1.37)   # cuerpo un 44% más ancho que Nikola, y la cabeza también
BARBUDOS = ('nikola', 'raulo')
FORMAS['jota'] = dict(FORMAS['jugador'])
# Nube: medio alto y flaco
FORMAS['nube'] = dict(FORMAS['jugador'])
FORMAS['nube'].update(torso=[(x * 0.77, y) for x, y in FORMAS['jugador']['torso']],   # Rob: 15% más esbelto
                      torso_perfil=[(x * 0.75, y) for x, y in FORMAS['jugador']['torso_perfil']],
                      hombro=8.2, brazo=(2.3, 2.0, 1.7), pierna=(3.75, 3.15, 2.6), caderas=4.25, alto=1.06, extra=10,
                      ancho_saco=0.77, ancho_saco_perfil=0.75, abre=0.8)


def estampa_jota(c, x, y):
    """La estampa de la remera de Jota: un rombo blanco con un punto, genérico (sin marcas)."""
    c.poligono([(x, y - 2.6), (x + 2.4, y), (x, y + 2.6), (x - 2.4, y)], 'parche-b')
    c.poligono([(x, y - 1.2), (x + 1.1, y), (x, y + 1.2), (x - 1.1, y)], 'parche-n')
    c.elipse((x, y), 0.35, 0.35, 'parche-b')


def ancho_lienzo(quien):
    """Jota con el bajo necesita más lugar a los costados (el mástil sale lejos)."""
    return 88 if (quien == 'jota' and ACC == 'bajo') else 64


def pie(quien):
    """Fila de la imagen donde apoyan los pies (en unidades de la grilla x2)."""
    return PISO + 6 + FORMAS[quien].get('extra', 0)


def paleta(quien):
    if quien == 'jota':
        import jota, bajo
        return dict(JUGADOR, **jota.JOTA_PAL, **bajo.PAL)
    if quien == 'nube':
        import nube
        return dict(JUGADOR, **nube.NUBE_PAL)
    if quien == 'raulo':
        import raulo
        return dict(NIKOLA, **raulo.RAULO_PAL)
    return NIKOLA if quien == 'nikola' else JUGADOR


def rodilla_rota(c, x, y, ancho, suf=''):
    """Jean rasgado en la rodilla: la piel que asoma y los hilos blancos arriba y abajo."""
    c.elipse((x, y), ancho, 1.3, 'roto' + suf)
    c.linea([(x - ancho - 0.4, y - 1.4), (x - ancho * 0.3, y - 1.8), (x + ancho * 0.4, y - 1.5), (x + ancho + 0.4, y - 1.8)], 0.7, 'hilo' + suf)
    c.linea([(x - ancho, y + 1.5), (x - ancho * 0.2, y + 1.2)], 0.6, 'hilo' + suf)
    c.linea([(x + ancho * 0.3, y + 1.4), (x + ancho, y + 1.7)], 0.6, 'hilo' + suf)


def zapato_frente(c, x, y, ancho):
    c.poligono([(x - ancho + 1, y - 6), (x + ancho - 1, y - 6), (x + ancho, y - 3), (x + ancho, y - 1), (x - ancho, y - 1), (x - ancho, y - 3)], 'zapa')
    c.poligono([(x - ancho, y - 1), (x + ancho, y - 1), (x + ancho, y), (x - ancho, y)], 'suela')


def tatuaje(c, codo, mun, suf=''):
    """Víbora del metalero: baja enroscada por el antebrazo derecho, con la cabeza cerca de la muñeca."""
    dx, dy = mun[0] - codo[0], mun[1] - codo[1]
    L = math.hypot(dx, dy) or 1
    ux, uy = dx / L, dy / L
    nx, ny = -uy, ux
    pts = []
    for k in range(9):
        t = 0.12 + 0.62 * k / 8
        o = 1.3 * math.sin(k * 1.15)
        pts.append((codo[0] + dx * t + nx * o, codo[1] + dy * t + ny * o))
    c.linea(pts, 0.75, 'tinta' + suf)
    cab = (codo[0] + dx * 0.8, codo[1] + dy * 0.8)
    c.elipse(cab, 1.0, 0.9, 'tinta' + suf)
    c.linea([(cab[0] + ux * 0.9, cab[1] + uy * 0.9), (cab[0] + ux * 1.9, cab[1] + uy * 1.9)], 0.5, 'tinta-r' + suf)


def frente(quien, cuadro=0, espalda=False, gesto='neutra', boca='neutra', abiertos=True, S=1, respira=0, mirar=0.0):
    """cuadro 0 = quieto; 1..4 = caminar de frente o de espalda. respira: 0/1 (el pecho sube)."""
    F = FORMAS[quien]
    c = Lienzo(S, w=ancho_lienzo(quien), h=118 + F.get('extra', 0), margen=6 + F.get('extra', 0))
    c.plano = PLANOS
    c.alto = F.get('alto', 1.0)
    fase = (cuadro - 1) * math.pi / 2 if cuadro else None
    alza = [0, 0]
    if fase is not None:
        alza = [max(0, 4 * math.sin(fase)), max(0, -4 * math.sin(fase))]
    nk = quien in BARBUDOS
    if not nk and not espalda and quien != 'nube':
        c.k, c.piv, c.kx = CABEZA, (0, 40), ANCHO_CABEZA
        c.poligono([(-11.4, 15), (11.4, 15), (12.4, 30), (12.0, 40), (9.8, 44), (5, 45.4), (-5, 45.4), (-9.8, 44), (-12.0, 40), (-12.4, 30)], 'pelo-atras#nuca')
        c.k, c.piv, c.kx = 1.0, (0, 0), 1.0
    # piernas
    for i, lado in enumerate((-1, 1)):
        x = F['caderas'] * lado
        rod = (x + 0.3 * lado, 86 - alza[i] * 0.5)
        tob = (x + 0.5 * lado, 100 - alza[i])
        r0, r1, r2 = F['pierna']
        c.capsula((x, F['cadera_y']), rod, r0, r1, 'jean#m%d' % i)
        c.capsula(rod, tob, r1, r2, 'jean#p%d' % i)
        zapato_frente(c, tob[0], PISO - alza[i], r2 + 1.6)
        if quien == 'jugador' and not espalda:
            rodilla_rota(c, rod[0], rod[1] + 0.6, 2.6)
    c.poligono([(-F['caderas'] * 2, 64), (F['caderas'] * 2, 64), (F['caderas'] * 2.04, 71), (1.6, 74), (-1.6, 74), (-F['caderas'] * 2.04, 71)], 'jean')
    if S == 1:
        c.linea([(0, 73), (0, 84)], 0.7, 'jean-atras#entre')
    # torso
    dy = -0.6 * respira
    torso = [(x, y + (dy if y < 56 else 0)) for x, y in F['torso']]
    if quien == 'jota' and ACC == 'bajo' and espalda:
        import bajo
        bajo.dibujar(c, lambda p: (-p[0], p[1]), -1.0, solo_puntas=True)
    c.poligono(torso, 'remera')
    if not nk:
        if espalda:
            c.poligono([(x * 1.06, y) for x, y in torso[:-2]] + [torso[-2], torso[-1]], 'chaleco')
        if espalda and quien == 'jugador':
            c.elipse((0, 57.4), 5.6, 4.4, 'parche-n')
            c.elipse((0, 57.4), 4.5, 3.4, 'parche-b')
            c.elipse((-1.7, 57.0), 1.1, 1.1, 'parche-n')
            c.elipse((1.7, 57.0), 1.1, 1.1, 'parche-n')
            c.poligono([(-0.6, 58.4), (0.6, 58.4), (0, 59.4)], 'parche-n')
            c.linea([(-2.2, 60.4), (2.2, 60.4)], 0.6, 'parche-n')
            for k in (-1.1, 0, 1.1):
                c.linea([(k, 59.8), (k, 61.0)], 0.4, 'parche-n')
        if not espalda:
            for lado in (-1, 1):
                sx_ = F.get('ancho_saco', 1.0)
                c.poligono([(x * sx_, y) for x, y in [(5 * lado, 39), (9.4 * lado, 40.2), (12.0 * lado, 42.2), (13.0 * lado, 45.4), (12.2 * lado, 52), (10.4 * lado, 60),
                            (11 * lado, 65.6), (3.4 * lado, 65.6), (3.2 * lado, 50), (2.6 * lado, 42)]], 'chaleco#%d' % lado)
                c.linea([(3.4 * lado * sx_, 46), (3.4 * lado * sx_, 64)], 0.6, 'costura')
            if quien == 'nube':
                import nube
                nube.estampa(c, 0, 49.4)
                for yb in (58.4, 62.6):
                    c.elipse((4.6, yb), 0.7, 0.7, 'boton')
            elif quien == 'jota':
                estampa_jota(c, 0, 48.6)
                for lado in (-1, 1):
                    for yb in (47, 53, 59):
                        c.elipse((4.4 * lado, yb), 0.6, 0.6, 'boton')
            else:
                c.elipse((0, 48.4), 2.6, 2.2, 'parche-b')
                c.elipse((-0.9, 48.2), 0.6, 0.6, 'parche-n')
                c.elipse((0.9, 48.2), 0.6, 0.6, 'parche-n')
                c.poligono([(-1.4, 50.4), (1.4, 50.4), (1, 51.6), (-1, 51.6)], 'parche-b')
                c.poligono([(-10, 49), (-6.6, 49), (-6.6, 52), (-10, 52)], 'parche-r')
                c.poligono([(-9.2, 50), (-7.4, 50), (-7.4, 51), (-9.2, 51)], 'parche-y')
                c.elipse((7.8, 55), 1.8, 1.8, 'parche-y')
    else:
        # pliegues de la remera sobre la panza
        c.linea([(-9, 60), (-4, 61.6)], 0.7, 'pliegue')
        c.linea([(5, 61.4), (10, 59.6)], 0.7, 'pliegue')
    c.poligono([(-F['caderas'] * 2, 64.6), (F['caderas'] * 2, 64.6), (F['caderas'] * 2, 67), (-F['caderas'] * 2, 67)], 'cinto')
    con_bajo = quien == 'jota' and ACC == 'bajo'
    if con_bajo:
        import bajo
        if espalda:
            # de espaldas: la correa cruza la espalda y asoma el clavijero del otro lado
            c.linea([(-10.4, 42.4), (-2, 52), (9.6, 64.4)], 1.8, 'correa')
        else:
            bajo.correa(c, lambda p: (p[0], p[1]))
            bajo.dibujar(c, lambda p: (p[0], p[1]), 1.0)
    # brazos, un poco abiertos y con el codo flojo; balanceo al caminar
    v = 0 if fase is None or con_bajo else 2.2 * math.sin(fase)
    rb, ra, rm = F['brazo']
    for i, lado in enumerate((-1, 1)):
        vv = v if i == 0 else -v
        hom = (F['hombro'] * lado, F['hombro_y'] + dy)
        codo = (hom[0] + F.get('abre', 2.2) * lado, 56 + vv)
        mun = (hom[0] + F.get('abre', 2.2) * 0.73 * lado, 68 + vv)
        mano = (mun[0], mun[1] + 2.4)
        if con_bajo and not espalda:
            import bajo
            if lado > 0:
                # la mano del mástil (Rob): el codo abajo y afuera, y el antebrazo sube hacia adentro, "a las 11",
                # hasta el punto del mástil que le queda arriba y a la izquierda del codo
                codo = (hom[0] + 10.6, hom[1] + 12.6)
                mano = bajo.punto_mastil_x(codo[0] - 4.2)
            else:
                t = bajo.mano_derecha()
                mano = (t[0], t[1])
                cands = [bajo.ik(hom, mano, 13.2, 14.4, s_) for s_ in (1, -1)]
                codo = max(cands, key=lambda p: p[0] * lado + p[1] * 0.3)
            k_ = 0.82
            mun = (codo[0] + (mano[0] - codo[0]) * k_, codo[1] + (mano[1] - codo[1]) * k_)
        elif con_bajo and espalda:
            codo = (hom[0] + 1.6 * lado, 55)
        c.capsula(hom if nk else (hom[0] + 1.0 * lado, 47.6 + dy), codo, rb, ra, 'piel#b%d' % i)
        if not (con_bajo and espalda):
            c.capsula(codo, mun, ra, rm, 'piel#a%d' % i)
        if quien == 'jugador' and i == (1 if espalda else 0) and not espalda:
            tatuaje(c, codo, mun)
        if not (con_bajo and espalda):
            c.elipse(mano, F['mano'] * 0.9, F['mano'], 'piel#m%d' % i)
        if nk and ACC == 'mano' and i == (1 if espalda else 0):
            pasamontanas_mano(c, (mun[0], mun[1] + 2.6))
            c.elipse((mun[0], mun[1] + 2.4), F['mano'] * 0.9, F['mano'], 'piel#agarra%d' % i)
        if nk:
            c.capsula((hom[0] - 0.4 * lado, hom[1] + 0.2), (hom[0] + 0.9 * lado, 50 + dy), rb + 0.5, rb + 0.5, 'remera#m%d' % i)
        else:
            # manga corta que sale de abajo del chaleco, sin abultar el hombro (Nube: la tapa el saco, no se dibuja)
            if quien != 'nube':
                c.poligono([(hom[0] - 3.0 * lado, hom[1] - 1.0), (hom[0] + 1.6 * lado, hom[1] - 0.4), (hom[0] + 4.2 * lado, hom[1] + 2.0),
                            (hom[0] + 4.6 * lado, 50.4 + dy), (hom[0] - 2.6 * lado, 50.8 + dy), (hom[0] - 2.6 * lado, hom[1] + 3)], 'remera#m%d' % i)
            if quien in ('jota', 'nube'):
                # campera (o saco) de manga larga: tapa todo el brazo hasta la muñeca, con el puño
                c.capsula((hom[0] + 0.2 * lado, hom[1] + 1.2), codo, rb + 0.5, ra + 0.6, 'chaleco#mb%d' % i)
                if not (con_bajo and espalda):
                    c.capsula(codo, mun, ra + 0.6, rm + 0.8, 'chaleco#ma%d' % i)
                if not con_bajo:
                    c.linea([(mun[0] - rm - 0.8, mun[1] - 1.4), (mun[0] + rm + 0.8, mun[1] - 1.4)], 0.6, 'costura')
        if False:  # sin pulseras (Rob, 23/12)
            c.poligono([(mun[0] - 3.2, mun[1] - 3.2), (mun[0] + 3.2, mun[1] - 3.2), (mun[0] + 3.2, mun[1] - 0.4), (mun[0] - 3.2, mun[1] - 0.4)], 'munequera#%d' % i)
            for k in (-1.6, 0, 1.6):
                c.elipse((mun[0] + k, mun[1] - 1.8), 0.5, 0.5, 'tacha')
    c.dy = dy
    if espalda:
        cara_espalda(c, quien)
        if nk:
            c.dy = dy
            c.poligono([(-6.2, 36.4), (6.2, 36.4), (10, 42.6), (-10, 42.6)], 'remera#cuello')
    else:
        cara_frente(c, quien, gesto, boca, abiertos, mirar)
    c.dy = 0
    return c.imagen(materiales(paleta(quien)))


def perfil(quien, cuadro=0, pose=None, gesto='neutra', boca='neutra', abiertos=True, S=1, izq=False):
    """Mirando a la derecha. cuadro 0 = quieto; 1..6 = caminar. pose: 'senala' o 'agarra'."""
    F = FORMAS[quien]
    nk = quien in BARBUDOS
    fase = (cuadro - 1) * 2 * math.pi / 6 if cuadro else None
    baja = 12 if pose == 'agarra' else 0
    inclina = 9 if baja else 0
    l_muslo, l_brazo, l_pierna, l_ante = F['largo'][2], F['largo'][0], 18, F['largo'][1]
    r0, r1, r2 = F['pierna']
    rb, ra, rm = F['brazo']

    def armar(dy_total):
        c = Lienzo(S, w=ancho_lienzo(quien), h=118 + F.get('extra', 0), margen=6 + F.get('extra', 0))
        c.plano = PLANOS
        c.alto = F.get('alto', 1.0)
        c.espejo = izq
        con_bajo = quien == 'jota' and ACC == 'bajo'
        cadera = (0, F['cadera_y'] + baja + dy_total)
        hombro = (inclina + F.get('hombro_x', 1.6), F['hombro_y'] + baja + dy_total)
        pies = []

        def pierna(f, atras):
            suf = '-atras' if atras else ''
            if pose == 'agarra':
                a, dobla = (55, 100) if not atras else (30, 70)
            elif f is None:
                a, dobla = (3 if atras else -3), 3
            else:
                a = 25 * math.sin(f)
                dobla = 5 + 34 * max(0, math.cos(f))
            rod = punta(cadera, a, l_muslo)
            tob = punta(rod, a - dobla, l_pierna)
            c.capsula(cadera, rod, r0, r1, 'jean' + suf + '#m')
            c.capsula(rod, tob, r1, r2, 'jean' + suf + '#p')
            if quien == 'jugador':
                ang = math.radians(a)
                rodilla_rota(c, rod[0] + 2.2 * math.cos(ang), rod[1] - 2.2 * math.sin(ang) + 0.6, 1.6, suf)
            x, y = tob
            c.poligono([(x - 3.6, y - 2.4), (x + 2.4, y - 1.6), (x + 7.6, y + 1.2), (x + 8.4, y + 3.6), (x + 8.4, y + 5), (x - 3.6, y + 5)], 'zapa' + suf)
            c.poligono([(x - 3.6, y + 5), (x + 8.4, y + 5), (x + 8.4, y + 6), (x - 3.6, y + 6)], 'suela' + suf)
            pies.append(y + 6)

        def brazo(f, atras):
            suf = '-atras' if atras else ''
            if f is None:
                a, dobla = (2, 10)
            else:
                a = -24 * math.sin(f)
                dobla = 10 + 22 * max(0, -math.sin(f))   # el codo se dobla cuando el brazo va adelante
                a = -a if False else a
            if pose == 'senala' and not atras:
                a, dobla = 96, 2
            elif pose == 'agarra' and not atras:
                a, dobla = 30, 12
            codo = punta(hombro, a, l_brazo)
            mun = punta(codo, a + dobla, l_ante)
            mano = punta(mun, a + dobla, 2.2)
            if con_bajo:
                import bajo
                # cerca: de perfil a la derecha se ve su brazo derecho (pulsa); a la izquierda, el izquierdo (mástil)
                derecha = (not atras) != izq
                mano = pr_bajo(bajo.mano_derecha() if derecha else bajo.mano_izquierda(13.0))
                cands = [bajo.ik(hombro, mano, l_brazo, l_ante + 2.2, s_) for s_ in (1, -1)]
                codo = max(cands, key=lambda p: p[1] - p[0] * 0.5)
                k_ = l_ante / (l_ante + 2.2)
                mun = (codo[0] + (mano[0] - codo[0]) * k_, codo[1] + (mano[1] - codo[1]) * k_)
            c.capsula(hombro if nk else punta(hombro, a, 5.4), codo, rb, ra, 'piel' + suf + '#b')
            c.capsula(codo, mun, ra, rm, 'piel' + suf + '#a')
            if quien == 'jugador' and not atras:
                tatuaje(c, codo, mun)
            c.elipse(mano, F['mano'] * 0.95, F['mano'] * 0.95, 'piel' + suf + '#m')
            if nk and ACC == 'mano' and not atras:
                pasamontanas_mano(c, punta(mun, a + dobla, 2.4), suf)
                c.elipse(punta(mun, a + dobla, 2.2), F['mano'] * 0.95, F['mano'] * 0.95, 'piel' + suf + '#agarra')
            if nk:
                c.capsula(hombro, punta(hombro, a, 7), rb + 0.5, rb + 0.5, 'remera' + suf + '#m')
            else:
                fin = punta(hombro, a, 7.4)
                ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
                w0, w1 = rb + 0.6, rb + 1.0
                c.poligono([(hombro[0] - w0 * ca - 0.8, hombro[1] - 1.8), (hombro[0] + 0.6, hombro[1] - 0.8), (hombro[0] + w0 * ca + 0.6, hombro[1] + 1.2),
                            (fin[0] + w1 * ca, fin[1] - w1 * sa), (fin[0] - w1 * ca, fin[1] + w1 * sa)], 'remera' + suf + '#m')
                if quien in ('jota', 'nube'):
                    c.capsula(punta(hombro, a, 0.6), codo, rb + 0.9, ra + 0.8, 'chaleco' + suf + '#mb')
                    c.capsula(codo, mun, ra + 0.8, rm + 0.9, 'chaleco' + suf + '#ma')
            if nk:
                pass  # sin pulseras (Rob, 23/12)


        f2 = None if fase is None else fase + math.pi
        B = lambda pts: [(x + inclina * max(0, 1 - (y - 38) / 30), y + baja + dy_total) for x, y in pts]
        # el bajo visto de costado: z (adelante) es la x de la pantalla; X (a su izquierda) lo inclina un poco
        pr_bajo = lambda p: B([(p[2] + p[0] * (0.25 if not izq else -0.25), p[1])])[0]
        brazo(f2, True)
        pierna(f2, True)
        B = lambda pts: [(x + inclina * max(0, 1 - (y - 38) / 30), y + baja + dy_total) for x, y in pts]
        c.poligono(B(F['torso_perfil']), 'remera')
        if not nk:
            c.poligono(B([(x * F.get('ancho_saco_perfil', 1.0), y) for x, y in [(-7.8, 41), (-6, 39.4), (1.8, 39.4), (3, 48), (3.4, 60), (4, 65.6), (-6.8, 65.6), (-6.4, 58), (-7.8, 50)]]), 'chaleco')
            c.linea(B([(3.2, 46), (3.6, 64)]), 0.6, 'costura')
            if quien == 'jota':
                for yb in (47, 53, 59):
                    c.elipse(B([(3.0, yb)])[0], 0.55, 0.6, 'boton')
            elif quien == 'nube':
                c.elipse(B([(3.0, 59)])[0], 0.6, 0.65, 'boton')
            else:
                c.poligono(B([(-6.4, 54), (-3.4, 54), (-3.4, 57), (-6.4, 57)]), 'parche-r')
        else:
            c.linea(B([(6.6, 57), (11, 60)]), 0.7, 'pliegue')
        c.poligono(B([(-7, 64.6), (7.4 if not nk else 8.4, 64.6), (7.4 if not nk else 8.4, 67.2), (-7, 67.2)]), 'cinto')
        c.poligono(B([(-7, 66), (7.4, 66), (7.4, 72), (-7, 72)]) if baja == 0 else [(-7, 66 + baja + dy_total), (7, 66 + baja + dy_total), (7, 72 + baja + dy_total), (-7, 72 + baja + dy_total)], 'jean')
        pierna(fase, False)
        if con_bajo:
            import bajo
            bajo.correa(c, pr_bajo)
            bajo.dibujar(c, pr_bajo, 0.0)
        c.dy = baja + dy_total
        c.cx += round(inclina * S)
        cara_perfil(c, quien, gesto, boca, abiertos)
        c.cx -= round(inclina * S)
        c.dy = 0
        if nk:
            c.poligono(B([(-8.6, 42.6), (-5.8, 36.6), (-2.6, 36.8), (-1.6, 42.6)]), 'remera#cuello')
        brazo(fase, False)
        return c, max(pies)

    c, pie = armar(0)
    if abs(pie - PISO) > 0.3:
        c, _ = armar(PISO - pie)
    return c.imagen(materiales(paleta(quien)))


def ancho_cabeza(quien):
    return FORMAS[quien].get('ancho_cabeza', ANCHO_CABEZA)


def cara_frente(c, quien, gesto='neutra', boca='neutra', abiertos=True, mirar=0.0):
    c.k, c.piv, c.kx = CABEZA, (0, 40), ancho_cabeza(quien)
    _cara_frente(c, quien, gesto, boca, abiertos, mirar)
    c.k, c.piv, c.kx = 1.0, (0, 0), 1.0


def cara_perfil(c, quien, gesto='neutra', boca='neutra', abiertos=True):
    c.k, c.piv, c.kx = CABEZA, (-1.4, 40), FORMAS[quien].get('fondo_cabeza', 1.0)   # de perfil, el ancho es la profundidad
    _cara_perfil(c, quien, gesto, boca, abiertos)
    c.k, c.piv, c.kx = 1.0, (0, 0), 1.0


def cara_espalda(c, quien):
    c.k, c.piv, c.kx = CABEZA, (0, 40), ancho_cabeza(quien)
    _cara_espalda(c, quien)
    c.k, c.piv, c.kx = 1.0, (0, 0), 1.0


if __name__ == '__main__':
    from PIL import Image
    for S in (1, 2):
        cuadros = []
        for q in ('jugador', 'nikola'):
            cuadros += [frente(q, S=S), perfil(q, S=S), frente(q, espalda=True, S=S), perfil(q, 2, S=S),
                        frente(q, gesto='contenta', boca='sonrisa', S=S), frente(q, gesto='enojo', boca='enojo', S=S),
                        frente(q, gesto='sorpresa', boca='o', S=S), frente(q, boca='abierta', S=S)]
        w, h = cuadros[0].size
        hoja = Image.new('RGBA', (w * 8, h * 2), (0x8a, 0x85, 0x7e, 255))
        for i, q in enumerate(cuadros):
            hoja.alpha_composite(q, ((i % 8) * w, (i // 8) * h))
        k = 4 // S
        hoja.resize((hoja.width * k, hoja.height * k), Image.NEAREST).save(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'salida', f'p2_S{S}.png'))
    print('ok')
