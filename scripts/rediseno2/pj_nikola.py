"""Rediseño 2.0: Nikola. Grandote, pelo corto oscuro con entradas, anteojos de aviador oscuros,
barba entrecana, remera negra, jean negro, borcegos y muñequera."""
import os
import math
from rig import Lienzo, punta, oscuro, PISO, T

PIEL = {'s': '#e6b08e', 'L': '#f4c8a4', 'S': '#c08466', 'T': '#94604a', 'c': '#e8957c',
        'm': '#7a3430', 'M': '#4a2020'}
PELO = {'g': '#3a363c', 'G': '#5a5660', 'd': '#26222a', 'D': '#141016',
        'b': '#c8c4bc', 'B': '#ece8e0', 'n': '#8a8680', 'N': '#5e5a56',
        'a': '#141218', 'A': '#6a7a9a', 'f': '#c9ccd2'}
PAL_CABEZA = dict(PIEL, **PELO)

MAT = {
    'piel': ('#e2a982', '#f2c39c', '#bf8262', '#a06a50'),
    'remera': ('#262430', '#3a3646', '#19171f', '#100e14'),
    'chaleco': ('#262430', '#3a3646', '#19171f', '#100e14'),
    'jean': ('#282a3a', '#3c3e56', '#1c1d2a', '#121219'),
    'zapa': ('#1e1a1c', '#3a3438', '#141014', '#0a080a'),
    'suela': ('#3a3438', '#4a444a', '#2a2428', '#1a1418'),
    'pelo': ('#c8c4bc', '#ece8e0', '#8a8680', '#5e5a56'),
    'cinto': ('#1a1418', '#3a3036', '#0e0b0e', '#080608'),
}
MAT_ATRAS = {k + '-atras': oscuro(v) for k, v in MAT.items()}
MATERIALES = dict(MAT, **MAT_ATRAS)

CABEZA_FRENTE = [
    "......dggggggd....",
    "....dgGGggggggd...",
    "...dgGGggggggggd..",
    "..dgGgggggggggggd.",
    "..dgsLLLsssssSgd..",
    ".dgsLLssssssssSgd.",
    ".dsLLsssssssssSSd.",
    ".SLLssssssssssSSS.",
    "SLsffffffsffffffSS",
    "SLsfaAAaafaAAaafSS",
    "SLsfaAaaafaAaaafSS",
    "SLssfaaafsfaaafsSS",
    "SLsssffssSsffsssSS",
    "SLssssssSSssssssSS",
    "SLbbsssSSSSsssbbSS",
    "SbbBbbsssssssbbbnS",
    "SbBbbbbbbbbbbbbbnS",
    ".bBbbbbmmmmbbbbbn.",
    ".bbBbbbbbbbbbbbnn.",
    "..bbBbbbbbbbbbnn..",
    "..nbbbBbbbbbbnnN..",
    "...nnbbbbbbbnnN...",
    "....NnnnnnnnNN....",
]
CABEZA_PERFIL = [
    ".....dggggggd.....",
    "...dgGGggggggd....",
    "..dgGGgggggggsd...",
    ".dgGggggggggsLs...",
    ".dgggggggggsLss...",
    "dggggggggsLsss....",
    "dgggggggsLssss....",
    "dggggggsSsssss....",
    "dgggSSsfffffffs...",
    "dggSTTsfaAAaaff...",
    "dggSTTSfaAaaaf....",
    "dggSTTSsfaaaf.s...",
    "dgggSSsssffssLs...",
    ".dggsssssssssssL..",
    ".dgbbssssssssSsL..",
    ".dbbbbbsssssbbbs..",
    ".dbBbbbbbbbbbbbb..",
    "..bbBbbbbbbbbbmm..",
    "..nbbBbbbbbbbbbb..",
    "..nnbbBbbbbbbbbn..",
    "...nnbbbbbbbbbnn..",
    "....nnbbbbbbbnN...",
    ".....NnnnnnnNN....",
]
CABEZA_ESPALDA = [
    "......dggggggd....",
    "....dgGGggggggd...",
    "...dgGGggggggggd..",
    "..dgGggggggggggd..",
    "..dgGgggggggggggd.",
    ".dgGgggggggggggggd",
    ".dggggggggggggggd.",
    ".dgGgggggggggggggd",
    "SdgggggggggggggggS",
    "STdggggggggggggdTS",
    "STdggggggggggggdTS",
    ".SdggggggggggggdS.",
    ".ndgggggggggggggn.",
    "..ndggggggggggdn..",
    "..nnddggggggddnn..",
    "...nnSddddddSnn...",
    "....nnSSSSSSnn....",
    "......SSSSSS......",
]
for m in (CABEZA_FRENTE, CABEZA_PERFIL, CABEZA_ESPALDA):
    m[:] = [r.ljust(18, '.')[:18] for r in m]
    assert all(len(r) == 18 for r in m), [r for r in m if len(r) != 18]

BOCAS = {
    'cerrada': None,
    'media': [".bBbbbmMMMMmbbbbn.", ".bbBbbbmmmmbbbbnn."],
    'abierta': [".bBbbmMMMMMMmbbbn.", ".bbBbbmMMMMmbbbnn."],
}
PARPADO = None


def cabeza_frente(boca='cerrada', ojos=True):
    filas = list(CABEZA_FRENTE)
    if BOCAS[boca]:
        filas[17:19] = BOCAS[boca]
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
    # piernas: muslo y pantorrilla, con la rodilla que se adelanta al levantar el pie
    for lado, alza, k in ((-1, alza_i, 'i'), (1, alza_d, 'd')):
        x = 6 * lado
        c.capsula((x, 58), (x + lado * 0.4, 80 - alza // 2), 4.6, 4.0, 'jean#m' + k)
        c.capsula((x + lado * 0.4, 80 - alza // 2), (x + lado * 0.6, 99 - alza), 4.0, 3.4, 'jean#p' + k)
        c.poligono([(x - 3, 98 - alza), (x + 3, 98 - alza), (x + 4, 101 - alza), (x + 4, 104 - alza), (x - 4, 104 - alza), (x - 4, 101 - alza)], 'zapa#' + k)
        c.poligono([(x - 4, 104 - alza), (x + 4, 104 - alza), (x + 4, 105 - alza), (x - 4, 105 - alza)], 'suela#' + k)
    c.poligono([(-12, 52), (12, 52), (12, 60), (2, 64), (-2, 64), (-12, 60)], 'jean')
    c.poligono([(-0.5, 63), (0.5, 63), (0.5, 97), (-0.5, 97)], 'jean-atras#entre')
    # torso con hombros caídos
    torso = [(-7, 24), (7, 24), (14, 28), (15, 36), (14, 46), (12, 53), (-12, 53), (-14, 46), (-15, 36), (-14, 28)]
    c.poligono(torso, 'remera')
    c.poligono([(-12, 52), (12, 52), (12, 55), (-12, 55)], 'cinto')
    # brazos: manga corta negra, antebrazo y mano; en la caminata, se balancean
    vaiven = 0 if fase is None else round(2 * math.sin(fase))
    for lado, v, k in ((-1, vaiven, 'i'), (1, -vaiven, 'd')):
        hombro = (14 * lado, 30)
        codo = (17 * lado, 46 + v)
        muneca = (17 * lado, 61 + v)
        c.capsula(hombro, codo, 3.8, 3.3, 'piel#b' + k)
        c.capsula(codo, muneca, 3.3, 2.8, 'piel#a' + k)
        c.capsula(muneca, (17 * lado, 65 + v), 3.0, 2.8, 'piel#m' + k)
        c.capsula((14 * lado, 29), (16 * lado, 38), 4.6, 4.2, 'remera#m' + k)
        c.poligono([(17 * lado - 3.5, 57 + v), (17 * lado + 3.5, 57 + v), (17 * lado + 3.5, 60 + v), (17 * lado - 3.5, 60 + v)], 'cinto#mu' + k)
    # cuello y cabeza
    c.poligono([(-3, 20), (3, 20), (3, 27), (-3, 27)], 'piel#c')
    if espalda:
        c.mapa(-9, 2, CABEZA_ESPALDA, PAL_CABEZA, 'cabeza')

    else:
        c.mapa(-9, 2, cabeza_frente(boca, ojos), PAL_CABEZA, 'cabeza')
        c.mapa(-1, 53, ["gg"], PARCHE, 'hebilla')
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
        mu = punta(codo, a - dobla, 9)
        c.capsula(hombro, codo, 3.4, 2.8, 'piel' + suf + '#b')
        c.capsula(codo, mano, 2.8, 2.3, 'piel' + suf + '#a')
        c.capsula(mano, punta(mano, a - dobla, 3), 2.8, 2.5, 'piel' + suf + '#m')
        c.capsula(hombro, punta(hombro, a, 8), 4.2, 3.8, 'remera' + suf + '#m')
        c.poligono([(m[0] - 3.5, m[1] - 1.5) for m in [mu]] + [(mu[0] + 3.5, mu[1] - 1.5), (mu[0] + 3.5, mu[1] + 1.5), (mu[0] - 3.5, mu[1] + 1.5)], 'cinto' + suf + '#mu')

    f_atras = None if fase is None else fase + math.pi
    brazo(f_atras, True)
    pies = [pierna(f_atras, True)]
    B = lambda pts: [(x + inclina * max(0, 1 - (y - 22) / 34), y + baja) for x, y in pts]
    c.poligono(B([(-8, 25), (4, 24), (9, 30), (11, 38), (12, 45), (10, 52), (-7, 53), (-9, 42), (-9, 30)]), 'remera')
    c.poligono(B([(-7, 52), (7, 52), (7, 61), (-7, 61)]), 'jean')
    c.poligono(B([(-7, 52), (7, 52), (7, 55), (-7, 55)]), 'cinto')
    pies.append(pierna(fase, False))
    c.poligono(B([(-2, 20), (3, 20), (3, 27), (-2, 27)]), 'piel#c')
    c.mapa(-9 + inclina, 2 + baja, CABEZA_PERFIL, PAL_CABEZA, 'cabeza')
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
    hoja.resize((hoja.width * 4, hoja.height * 4), Image.NEAREST).save(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'salida', 'nikola2.png'))
    hoja.crop((0, 0, 64 * 6, 112)).resize((64 * 6 * 4, 448), Image.NEAREST).save(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'salida', 'n2a.png'))
    print('ok')
