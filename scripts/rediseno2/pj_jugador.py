"""Rediseño 2.0: el jugador (skin metalero). Chaleco de jean con parches sobre remera negra,
jean negro, zapatillas blancas, pelo largo castaño."""
import os
import math
from rig import Lienzo, punta, oscuro, PISO, T

PIEL = {'s': '#e2a982', 'L': '#f2c39c', 'S': '#bf8262', 'T': '#93583f', 'c': '#e8957c',
        'w': '#f4efe6', 'e': '#2a1a14', 'b': '#5a3420', 'm': '#a8544a', 'M': '#7a3430'}
PELO = {'h': '#6e4128', 'H': '#93623c', 'd': '#4c2a19', 'D': '#2e1a10'}
PAL_CABEZA = dict(PIEL, **PELO)

MAT = {
    'piel': ('#e2a982', '#f2c39c', '#bf8262', '#a06a50'),
    'pelo': ('#6e4128', '#93623c', '#4c2a19', '#2e1a10'),
    'remera': ('#262430', '#3a3646', '#19171f', '#100e14'),
    'chaleco': ('#4a72b0', '#6a92cc', '#36588e', '#26406a'),
    'jean': ('#282a3a', '#3c3e56', '#1c1d2a', '#121219'),
    'zapa': ('#ece8e0', '#ffffff', '#c4c0b8', '#9a968e'),
    'suela': ('#8a8690', '#a8a4ae', '#6a6670', '#4a4650'),
    'cinto': ('#1a1418', '#3a3036', '#0e0b0e', '#080608'),
}
MAT_ATRAS = {k + '-atras': oscuro(v) for k, v in MAT.items()}
MATERIALES = dict(MAT, **MAT_ATRAS)

CABEZA_FRENTE = [
    "......DddddD......",
    "....DdhhHHhhdD....",
    "...DhhHHHHhhhhD...",
    "..DhHHHhhhhhhhhD..",
    ".DhHHhhhhhhhhhhdD.",
    ".dhHhhhhhhhhhhhhd.",
    "DhHhhhhhhhhhhhhhdD",
    "DhhhhhLLLsshhhhhdD",
    "DhhhLLLssssssshhdD",
    "DhhLLsssssssssShdD",
    "DhhLsbbbsssbbbsShD",
    "DhhLswewssswewSShD",
    "DhhLsSeSsssSeSSShD",
    "DhhLsssssSssssSShD",
    "DhhLcssssSSssscShD",
    "DhhLssssssssssSShD",
    "DhhdsssmmmmsssSShD",
    "DhhdssssMMssssSdhD",
    "DhhhdSsssssssSSdhD",
    "DhhhhdSSsssSSSdhhD",
    "DhhhhhdTSSSSTdhhhD",
    "DhhhhhhdTTTTdhhhhD",
]
CABEZA_PERFIL = [
    ".....DddddD.......",
    "...DdhhHHhhdD.....",
    "..DhhHHHHhhhhD....",
    ".DhHHHhhhhhhhhD...",
    "DhHHhhhhhhhhhhhD..",
    "DhHhhhhhhhhhhhhhD.",
    "DhhhhhhhhhhhhhhLs.",
    "DhhhhhhhhhhhhhLsss",
    "DhhhhhhhhhhhhdLsss",
    "DhhhhhhhhhhhhdLsss",
    "DhhhhhhhhhhhhdsbbS",
    "DhhhhhhhhhhhhdsSwe",
    "DhhhhhhhhhhhhdssSs",
    "DhhhhhhhhhhhhdsssL",
    "DhhhhhhhhhhhhdSssL",
    "DhhhhhhhhhhhhdSsSs",
    "DhhhhhhhhhhhhdSsmm",
    "DhhhhhhhhhhhhhdSsM",
    "DhhhhhhhhhhhhhdSss",
    "DhhhhhhhhhhhhhhdTS",
    "DhhhhhhhhhhhhhhdT.",
    "DhhhhhhhhhhhhhdTT.",
]
CABEZA_ESPALDA = [
    "......DddddD......",
    "....DdhhHHhhdD....",
    "...DhhHHHHhhhhD...",
    "..DhHHHhhhhhhhhD..",
    ".DhHHhhhhhhhhhhdD.",
    ".dhHhhhhhhhhhhhhd.",
    "DhHhhhhhhhhhhhhhdD",
    "DhHhhhhhhhhhhhhhdD",
    "DhhHhhhhhhhhhhhddD",
    "DhhHhhhhhhhhhhhddD",
    "DhhhHhhhhhhhhhhddD",
    "DhhhHhhhhhhhhhdddD",
    "DhhhhHhhhhhhhhdddD",
    "DhhhhHhhhhhhhhdddD",
    "DhhhhhHhhhhhhdddD"+"D",
    "DhhhhhHhhhhhhddddD",
    "DhhhhhhHhhhhhddddD",
    "DhhhhhhhHhhhhddddD",
    "DhhhhhhhhhhhdddddD",
    "DhhhhhhhhhhhdddddD",
    "DhhhhhhhhhhhdddddD",
    "DhhhhhhhhhhhdddddD",
]
for m in (CABEZA_FRENTE, CABEZA_PERFIL, CABEZA_ESPALDA):
    assert all(len(r) == 18 for r in m), [r for r in m if len(r) != 18]

BOCAS = {
    'cerrada': None,
    'media': ["DhhdsssmMMmsssSShD", "DhhdssssmmssssSdhD"],
    'abierta': ["DhhdssmMMMMmssSShD", "DhhdsssmMMmsssSdhD"],
}
PARPADO = ["DhhLsSSSsssSSSSShD", "DhhLsssssssssSSShD"]


def cabeza_frente(boca='cerrada', ojos=True):
    filas = list(CABEZA_FRENTE)
    if BOCAS[boca]:
        filas[16:18] = BOCAS[boca]
    if not ojos:
        filas[11:13] = PARPADO
    return filas


PARCHE = {'r': '#c8382e', 'y': '#e8c46a', 'k': '#f4efe6', 'g': '#5a5660', 'n': '#1a1418', 'l': '#8ab0e0'}


def frente(cuadro=0, espalda=False, boca='cerrada', ojos=True):
    """cuadro 0 = quieto; 1..4 = caminar de frente (o de espalda)."""
    c = Lienzo()
    fase = (cuadro - 1) * math.pi / 2 if cuadro else None
    alza_i = alza_d = 0
    if fase is not None:
        alza_i = max(0, round(4 * math.sin(fase)))
        alza_d = max(0, round(-4 * math.sin(fase)))
    if not espalda:   # pelo largo por detrás de los hombros
        c.poligono([(-10, 12), (10, 12), (11, 34), (7, 37), (-7, 37), (-11, 34)], 'pelo#atras')
    # piernas: muslo y pantorrilla, con la rodilla que se adelanta al levantar el pie
    for lado, alza, k in ((-1, alza_i, 'i'), (1, alza_d, 'd')):
        x = 5.5 * lado
        c.capsula((x, 58), (x + lado * 0.4, 80 - alza // 2), 4.6, 4.0, 'jean#m' + k)
        c.capsula((x + lado * 0.4, 80 - alza // 2), (x + lado * 0.6, 99 - alza), 4.0, 3.4, 'jean#p' + k)
        c.poligono([(x - 3, 98 - alza), (x + 3, 98 - alza), (x + 4, 101 - alza), (x + 4, 104 - alza), (x - 4, 104 - alza), (x - 4, 101 - alza)], 'zapa#' + k)
        c.poligono([(x - 4, 104 - alza), (x + 4, 104 - alza), (x + 4, 105 - alza), (x - 4, 105 - alza)], 'suela#' + k)
    c.poligono([(-11, 52), (11, 52), (11, 60), (2, 64), (-2, 64), (-11, 60)], 'jean')
    c.poligono([(-0.5, 63), (0.5, 63), (0.5, 97), (-0.5, 97)], 'jean-atras#entre')
    # torso con hombros caídos
    torso = [(-6, 24), (6, 24), (12, 28), (12, 36), (10, 53), (-10, 53), (-12, 36), (-12, 28)]
    c.poligono(torso, 'remera')
    if espalda:
        c.poligono([(-7, 24), (7, 24), (13, 28), (13, 36), (11, 53), (-11, 53), (-13, 36), (-13, 28)], 'chaleco')
    else:
        c.poligono([(-7, 24), (-4, 25), (-3, 34), (-3, 52), (-11, 53), (-13, 36), (-13, 28)], 'chaleco#i')
        c.poligono([(7, 24), (4, 25), (3, 34), (3, 52), (11, 53), (13, 36), (13, 28)], 'chaleco#d')
    c.poligono([(-10, 52), (10, 52), (10, 55), (-10, 55)], 'cinto')
    # brazos: manga corta negra, antebrazo y mano; en la caminata, se balancean
    vaiven = 0 if fase is None else round(2 * math.sin(fase))
    for lado, v, k in ((-1, vaiven, 'i'), (1, -vaiven, 'd')):
        hombro = (12 * lado, 30)
        codo = (14 * lado, 46 + v)
        muneca = (14 * lado, 61 + v)
        c.capsula(hombro, codo, 3.2, 2.8, 'piel#b' + k)
        c.capsula(codo, muneca, 2.8, 2.3, 'piel#a' + k)
        c.capsula(muneca, (14 * lado, 65 + v), 2.8, 2.5, 'piel#m' + k)
        c.capsula((12 * lado, 29), (13.5 * lado, 37), 4.0, 3.5, 'remera#m' + k)
    # el chaleco tapa los hombros
    c.poligono([(-13, 27), (-7, 24), (-6, 26), (-9, 31), (-13, 32)], 'chaleco#hi')
    c.poligono([(13, 27), (7, 24), (6, 26), (9, 31), (13, 32)], 'chaleco#hd')
    # cuello y cabeza
    c.poligono([(-3, 20), (3, 20), (3, 27), (-3, 27)], 'piel#c')
    if espalda:
        c.mapa(-9, 3, CABEZA_ESPALDA, PAL_CABEZA, 'cabeza')
        c.poligono([(-10, 22), (10, 22), (10, 41), (5, 43), (-5, 43), (-10, 41)], 'pelo')
        c.mapa(-6, 44, ["..gggggggg..", ".gnnnnnnnng.", "gnkknnnnkkng", "gnkkkrrkkkng", "gnnkkkkkknng", ".gnnkkkknng.", "..gggggggg.."], PARCHE, 'parche')
    else:
        c.mapa(-9, 3, cabeza_frente(boca, ojos), PAL_CABEZA, 'cabeza')
        # mechones que caen adelante, sobre los hombros
        c.poligono([(-10, 20), (-7, 20), (-7, 33), (-10, 35)], 'pelo#mi')
        c.poligono([(10, 20), (7, 20), (7, 33), (10, 35)], 'pelo#md')
        c.mapa(-2, 33, [".kkk.", "kkkkk", "knkn"+"k", "kkkkk", ".k.k."], PARCHE, 'calavera')
        c.mapa(-11, 38, ["rrrr", "ryyr", "rrrr"], PARCHE, 'parche1')
        c.mapa(7, 42, ["lll", "lnl", "lll"], PARCHE, 'parche2')
        c.mapa(-1, 53, ["yy"], PARCHE, 'hebilla')
    return c.imagen(MATERIALES)


def perfil(cuadro=0, pose=None):
    """Mirando a la derecha. cuadro 0 = quieto; 1..6 = caminar. pose: 'senala' o 'agarra'."""
    c = Lienzo()
    fase = (cuadro - 1) * 2 * math.pi / 6 if cuadro else None
    baja = 12 if pose == 'agarra' else 0
    inclina = 9 if baja else 0
    cadera, hombro = (0, 57 + baja), (inclina, 30 + baja)

    def pierna(f, atras):
        suf = '-atras' if atras else ''
        if pose == 'agarra':
            a, dobla = (40, 80) if not atras else (20, 60)
        elif f is None:
            a, dobla = (3 if atras else -3), 4
        else:
            a = 26 * math.sin(f)
            dobla = 6 + 34 * max(0, math.cos(f))
        rod = punta(cadera, a, 22)
        tob = punta(rod, a - dobla, 21)
        c.capsula(cadera, rod, 5.4, 4.4, 'jean' + suf + '#m')
        c.capsula(rod, tob, 4.4, 3.5, 'jean' + suf + '#p')
        x, y = tob
        c.poligono([(x - 4, y - 2), (x + 3, y - 1), (x + 9, y + 2), (x + 9, y + 5), (x - 4, y + 5)], 'zapa' + suf)
        c.poligono([(x - 4, y + 5), (x + 9, y + 5), (x + 9, y + 6), (x - 4, y + 6)], 'suela' + suf)
        return y + 6

    def brazo(f, atras):
        suf = '-atras' if atras else ''
        a = 0 if f is None else -22 * math.sin(f)
        dobla = 16
        if pose == 'senala' and not atras:
            a, dobla = 100, 6
        elif pose == 'agarra' and not atras:
            a, dobla = 35, -25
        codo = punta(hombro, a, 16)
        mano = punta(codo, a - dobla, 14)
        c.capsula(hombro, codo, 3.4, 2.8, 'piel' + suf + '#b')
        c.capsula(codo, mano, 2.8, 2.3, 'piel' + suf + '#a')
        c.capsula(mano, punta(mano, a - dobla, 3), 2.8, 2.5, 'piel' + suf + '#m')
        c.capsula(hombro, punta(hombro, a, 8), 4.2, 3.8, 'remera' + suf + '#m')
        c.capsula(hombro, punta(hombro, a, 2), 4.6, 4.6, 'chaleco' + suf + '#h')

    f_atras = None if fase is None else fase + math.pi
    brazo(f_atras, True)
    pies = [pierna(f_atras, True)]
    B = lambda pts: [(x + inclina * max(0, 1 - (y - 22) / 34), y + baja) for x, y in pts]
    c.poligono(B([(-7, 25), (3, 24), (7, 29), (8, 35), (7, 52), (-6, 53), (-8, 42), (-8, 30)]), 'remera')
    c.poligono(B([(-8, 26), (-6, 24), (2, 24), (3, 34), (4, 52), (-6, 53), (-8, 42)]), 'chaleco')
    c.poligono(B([(-7, 52), (7, 52), (7, 61), (-7, 61)]), 'jean')
    c.poligono(B([(-7, 52), (7, 52), (7, 55), (-7, 55)]), 'cinto')
    pies.append(pierna(fase, False))
    c.mapa(-6 + inclina // 3, 40 + baja, ["rrrr", "ryyr", "rrrr"], PARCHE, 'parche1')
    c.poligono(B([(-2, 20), (3, 20), (3, 27), (-2, 27)]), 'piel#c')
    c.mapa(-10 + inclina, 3 + baja, CABEZA_PERFIL, PAL_CABEZA, 'cabeza')
    c.poligono(B([(-10, 20), (-1, 20), (-2, 30), (-4, 37), (-8, 38), (-10, 33)]), 'pelo')
    brazo(fase, False)
    bajar = PISO - T(max(pies))
    return c.imagen(MATERIALES, desplazar_y=round(bajar))


if __name__ == '__main__':
    from PIL import Image
    cuadros = ([frente(0), perfil(0), frente(0, espalda=True)] + [perfil(i) for i in range(1, 7)] + [frente(i) for i in range(1, 5)]
               + [frente(0, boca='media'), frente(0, boca='abierta'), frente(0, ojos=False), perfil(0, 'senala'), perfil(0, 'agarra')])
    hoja = Image.new('RGBA', (64 * len(cuadros), 112), (0x8a, 0x85, 0x7e, 255))
    for i, q in enumerate(cuadros):
        hoja.alpha_composite(q, (i * 64, 0))
    hoja.resize((hoja.width * 4, hoja.height * 4), Image.NEAREST).save(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'salida', 'jugador2.png'))
    hoja.crop((64 * 13, 0, 64 * 18, 112)).resize((64 * 6 * 4, 448), Image.NEAREST).save(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'salida', 'j2a.png'))
    print('ok')
