"""Vida en pantallas, segunda parte: la gente que camina por la vereda y los perros.
Personajes genéricos (inventados), cabezones y de frente como el resto, con el contorno de
color (el tono vecino oscurecido). Cada uno sale con su cuadro quieto y su hoja de caminar
de 4 cuadros con el mismo esquema que generar-caminar.py.

Uso (desde la raíz del repo, con Pillow): python3 scripts/peatones.py
Escribe public/assets/sprites/<nombre>.svg y public/assets/sprites/anim/<nombre>-camina.png."""
import os
from PIL import Image

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ESCALA = 4
FONDO = (0x0b, 0x08, 0x10)


def hexa(c):
    c = c.lstrip('#')
    return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))


def espejar(mitad):
    return [r + r[::-1] for r in mitad]


def poner(filas, cambios):
    g = [list(r) for r in filas]
    for (x, y, ch) in cambios:
        g[y][x] = ch
    return [''.join(r) for r in g]


def imagen(filas, pal, margen=(3, 2)):
    """Mapa de letras -> imagen RGBA con contorno de color y margen (como las hojas de hablar)."""
    w = max(len(r) for r in filas)
    filas = [r.ljust(w, '.') for r in filas]
    mx, my = margen
    W, H = w + 2 * mx, len(filas) + my + 1
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    lleno = {}
    for y, r in enumerate(filas):
        for x, ch in enumerate(r):
            if ch != '.':
                lleno[(x + mx, y + my)] = hexa(pal[ch])
    for (x, y), c in lleno.items():
        im.putpixel((x, y), c + (255,))
    for y in range(H):
        for x in range(W):
            if (x, y) in lleno:
                continue
            vec = [lleno[(x + dx, y + dy)] for dx, dy in ((0, 1), (1, 0), (-1, 0), (0, -1)) if (x + dx, y + dy) in lleno]
            if vec:
                c = vec[0]
                im.putpixel((x, y), tuple(int(c[i] * 0.3 + FONDO[i] * 0.7) for i in range(3)) + (255,))
    return im


# ------------------------------- caminar (como generar-caminar.py) -------------------------------
VACIO = (0, 0, 0, 0)


def mover(im, x0, x1, y0, y1, dx, dy):
    region = im.crop((x0, y0, x1, y1))
    for y in range(y0, y1):
        for x in range(x0, x1):
            im.putpixel((x, y), VACIO)
    for y in range(region.height):
        for x in range(region.width):
            p = region.getpixel((x, y))
            nx, ny = x0 + x + dx, y0 + y + dy
            if p[3] and 0 <= nx < im.width and 0 <= ny < im.height:
                im.putpixel((nx, ny), p)


def hoja_caminar(base, c):
    w, h = base.size

    def largo():
        im = base.copy()
        mover(im, 0, c['centro'], c['separar'], h, -1, 0)
        mover(im, c['centro'], w, c['separar'], h, 1, 0)
        mover(im, 0, c['centro'], c['pies'], h, -1, 0)
        mover(im, c['centro'], w, c['pies'], h, 1, 0)
        if c.get('brazos'):
            y0, y1 = c['brazos']
            if c.get('brazo_izq'):
                mover(im, *c['brazo_izq'], y0, y1, 0, -1)
            if c.get('brazo_der'):
                mover(im, *c['brazo_der'], y0, y1, 0, 1)
        return im

    def aire(derecho):
        im = Image.new('RGBA', base.size, VACIO)
        im.alpha_composite(base.crop((0, 1, w, h)), (0, 0))
        x0, x1 = (c['centro'], w) if derecho else (0, c['centro'])
        mover(im, x0, x1, c['pies'] - 1, h, 0, -2)
        return im

    cuadros = [largo(), aire(True), largo(), aire(False)]
    hoja = Image.new('RGBA', (w * 4, h), VACIO)
    for i, q in enumerate(cuadros):
        hoja.alpha_composite(q, (i * w, 0))
    return hoja


def svg_de(im):
    rects = []
    for y in range(im.height):
        x = 0
        while x < im.width:
            p = im.getpixel((x, y))
            if not p[3]:
                x += 1
                continue
            x2 = x
            while x2 < im.width and im.getpixel((x2, y)) == p:
                x2 += 1
            rects.append(f'<rect x="{x}" y="{y}" width="{x2 - x}" height="1" fill="#{p[0]:02x}{p[1]:02x}{p[2]:02x}"/>')
            x = x2
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{im.width}" height="{im.height}" '
            f'viewBox="0 0 {im.width} {im.height}" shape-rendering="crispEdges">\n' + '\n'.join(rects) + '\n</svg>\n')


# --------------------------------------- la gente ---------------------------------------
PIEL = {'s': '#e2a27e', 'S': '#b8785a', 'e': '#1a1420', 'm': '#8a3a3a'}
PIEL_OSC = {'s': '#a86a48', 'S': '#7e4a32', 'e': '#1a1420', 'm': '#5a2626'}

# El del mate: señor panzón, gorrita, bigote canoso, campera de nylon azul con vivo blanco,
# el termo bajo el brazo y el mate en la mano.
MATE_MITAD = [
    "....ggggg",
    "..gggGggg",
    ".ggggggggg"[:9],
    "GGGGGGGGG",
    "..sssssss",
    ".ssssssss",
    ".ssssssss",
    ".sseessss",
    ".sseessss",
    ".ssssssSS",
    ".ssssssss",
    "..sbbbbbb",
    "..sssmmmm",
    "...ssssss",
    ".....ssss",
    "..ccccccw",
    ".cccccccw",
    "ccccccccw",
    "cCccccccw",
    "cCccccccw",
    "cCcccccccw"[:9],
    "cCccccccw",
    "cCccccccc",
    "cCccccccc",
    "sCccccccc",
    "s.ccccccc",
    "..CCCCCCC",
    "..ppppppp",
    "..pppppp.",
    "..pppppp.",
    "..pppppp.",
    "..pppppp.",
    "..pppppp.",
    "..pppppp.",
    "..pppppp.",
    "..PPPPPP.",
    "..zzzzzz.",
    ".zzzzzzz.",
]
MATE = espejar(MATE_MITAD)
# termo verde bajo el brazo izquierdo (a la izquierda de la imagen) y mate en la mano derecha
MATE = poner(MATE, [(x, y, 't') for y in range(18, 27) for x in (0, 1)] + [(0, 17, 'T'), (1, 17, 'T')]
             + [(16, 24, 'k'), (17, 24, 'k'), (16, 25, 'k'), (17, 25, 'k'), (16, 26, 'k'), (17, 26, 'k'), (17, 22, 'y'), (17, 23, 'y')])
PAL_MATE = dict(PIEL, **{
    'g': '#2a3a5a', 'G': '#1c2840', 'b': '#c8c4be',
    'c': '#3a5a9a', 'C': '#2a4278', 'w': '#e8e4dc',
    'p': '#5a5660', 'P': '#46424c', 'z': '#2a1e18',
    't': '#2a7a4a', 'T': '#c9ccd2', 'k': '#7a4a2a', 'y': '#c9ccd2',
})

# La señora del changuito: pelo corto con tintura violeta, saco de lana bordó, pollera gris,
# medias y zapatos chatos. El changuito a cuadros va a su derecha (a la izquierda de la imagen).
SENORA_MITAD = [
    "...vvvvvv",
    ".vvvVvvvv",
    "vvvvvvvvv",
    "vvVvvvvvv",
    "vvsssssss",
    "vssssssss",
    "vssssssss",
    "vsseessss",
    ".sseessss",
    ".sssssSSs",
    ".ssssssss",
    ".sssssmmm",
    "..sssssss",
    "....sssss",
    "...aaaaaa",
    "..aaaaaaw",
    ".aaaaaaaw",
    "aaAaaaaaw",
    "aaAaaaaaw",
    "aaAaaaaaw",
    "aaAaaaaaw",
    "aaAaaaaaw",
    "aaAaaaaaa",
    "ssAaaaaaa",
    "ss.ffffff",
    "...ffffff",
    "..fffffff",
    "..fffffff",
    "..Ffffffff"[:9],
    "...kkkk..",
    "...kkkk..",
    "...kkkk..",
    "...kkkk..",
    "...kkkk..",
    "...KKKK..",
    "..zzzzz..",
]
SENORA = espejar(SENORA_MITAD)
PAL_SENORA = dict(PIEL, **{
    'v': '#8a5aa8', 'V': '#b48ad0', 'a': '#8a2a3a', 'A': '#6a1e2c', 'w': '#c9ccd2',
    'f': '#6a6670', 'F': '#54505a', 'k': '#c8a890', 'K': '#a8887a', 'z': '#2a1e18',
})
CHANGUITO = [
    ".......hhh",
    "........h.",
    "........h.",
    "........h.",
    "........h.",
    "........h.",
    "........h.",
    "........h.",
    "..mmmmmmmm",
    ".mrrRrrRrrm"[:10],
    ".rrrRrrRrr",
    ".RRRRRRRRR",
    ".rrrRrrRrr",
    ".rrrRrrRrr",
    ".RRRRRRRRR",
    ".rrrRrrRrr",
    ".rrrRrrRrr",
    ".RRRRRRRRR",
    ".rrrRrrRrr",
    "..h.....h.",
    ".nnn...nnn",
    ".nNn...nNn",
    ".nnn...nnn",
]
PAL_CHANG = {'m': '#5a5660', 'r': '#c8382e', 'R': '#2a3a6a', 'h': '#8a8e98', 'n': '#1c1a22', 'N': '#8a8e98'}

# El del celular: oficinista de camisa celeste arremangada, mochila, mirando el teléfono.
# La pantalla le ilumina la cara desde abajo.
CEL_MITAD = [
    "...hhhhhh",
    ".hhhhhhhh",
    "hhhHhhhhh",
    "hhhhhhhhh",
    "hhsssssss",
    "hssssssss",
    "hssssssss",
    ".ssssssss",
    ".sseeesss",
    ".sslllsss",
    ".sslllllS",
    ".sssllmmm",
    "..sssssss",
    "....sssss",
    "..qqqqqqq",
    ".qqqqqqqq",
    "qqqqqqqQq",
    "qQqqqqqQq",
    "qQqqqqqQq",
    "sQqqqqqQq",
    "ssqqqqqqq",
    "ssqqqqqqq",
    "ssqqqqqqq",
    "..bbbbbbb",
    "..jjjjjjj",
    "..jjjjjj.",
    "..jjjjjj.",
    "..jjjjjj.",
    "..jjjjjj.",
    "..jjjjjj.",
    "..jjjjjj.",
    "..jjjjjj.",
    "..JJJJJJ.",
    "..wwwwww.",
    ".wwwwwww.",
]
CEL = espejar(CEL_MITAD)
# las dos manos juntas adelante con el celular encendido, mirando hacia abajo (ojos bajos)
CEL = poner(CEL, [(7, 20, 's'), (8, 20, 'o'), (9, 20, 'o'), (10, 20, 'o'), (11, 20, 's'),
                  (8, 19, 'o'), (9, 19, 'O'), (10, 19, 'o'), (7, 21, 's'), (11, 21, 's')]
            + [(x, 17, 'u') for x in (0, 17)] + [(x, 18, 'u') for x in (0, 17)] + [(x, 14, 'u') for x in (3, 14)])
PAL_CEL = dict(PIEL_OSC, **{
    'h': '#1c1418', 'H': '#3a2a2e', 'l': '#c08a64',   # la luz del celular en la cara
    'q': '#9ac0e0', 'Q': '#7298bc', 'b': '#2a2018',
    'j': '#2a2a34', 'J': '#1c1c24', 'w': '#e8e4dc',
    'o': '#bfe8ff', 'O': '#ffffff', 'u': '#3a3644',    # pantalla y tiras de la mochila
})

# La piba metalera: pelo largo negro lacio, remera negra con estampa, campera de jean
# rota, jean negro y borcegos.
PIBA_MITAD = [
    "...nnnnnn",
    ".nnnnnnnn",
    "nnnnnNnnn",
    "nnnnnnnnn",
    "nnnssssss",
    "nnsssssss",
    "nnsssssss",
    "nnseessss",
    "nnseessss",
    "nnsssssSs",
    "nnsssssss",
    "nnssssmmm",
    "nn.ssssss",
    "nn...ssss",
    "nddddkkkk",
    "ndddddkkk",
    "ddddddkLk",
    "dDdddDkkL",
    "dDdddDkkk",
    "dDdddDkLk",
    "dDddddkkk",
    "dDddddkkk",
    "sDddddkkk",
    "s.bbbbbbb",
    "..jjjjjjj",
    "..jjjjjj.",
    "..jjjjjj.",
    "..jJjjjj.",
    "..jjjjjj.",
    "..jjjjjj.",
    "..jjjjjj.",
    "..zzzzzz.",
    "..zZzzzz.",
    "..zzzzzzz",
    ".ZZZZZZZz"[:9],
]
PIBA = espejar(PIBA_MITAD)
PAL_PIBA = dict(PIEL, **{
    'n': '#16121a', 'N': '#3a3240', 'd': '#4a6a9a', 'D': '#c8d0e0',
    'k': '#1c1a22', 'L': '#d8d4cc', 'b': '#2a2018',
    'j': '#24242e', 'J': '#c89070', 'z': '#121216', 'Z': '#3a3a44',
})

def estirar(filas, fila, veces):
    """Repite una fila (las piernas) para llegar a la altura de los demás personajes."""
    return filas[:fila] + [filas[fila]] * veces + filas[fila:]


# nombre: (filas, paleta, letras de los zapatos, brazos que se balancean)
GENTE = {
    'peaton-mate': (estirar(MATE, 29, 9), PAL_MATE, 'zZ', None),
    'peaton-senora': (estirar(estirar(SENORA, 30, 8), 25, 2), PAL_SENORA, 'z', None),
    'peaton-celular': (estirar(CEL, 26, 12), PAL_CEL, 'w', None),
    'peaton-metalera': (estirar(PIBA, 26, 11), PAL_PIBA, 'zZ', dict(brazos=(18, 26), brazo_izq=(3, 6), brazo_der=(17, 20))),
}


def datos_caminar(filas, zapatos, extra):
    w = len(filas[0])
    medio = w // 2
    pies = next(y for y, r in enumerate(filas) if any(ch in zapatos for ch in r))
    separar = next(y for y in range(20, len(filas)) if filas[y][medio - 1] == '.' and filas[y][medio] == '.')
    c = dict(centro=medio + 3, separar=separar + 2, pies=pies + 2)
    if extra:
        c.update(extra)
    return c


# --------------------------------------- los perros ---------------------------------------
# De costado, mirando a la izquierda (como el perro de la esquina). Cuatro cuadros de trote.
def perro(cuerpo, patas_cuadros, pal):
    ims = []
    for patas in patas_cuadros:
        ims.append(imagen(cuerpo + patas, pal, margen=(3, 1)))
    w = max(i.width for i in ims)
    h = max(i.height for i in ims)
    hoja = Image.new('RGBA', (w * 4, h), VACIO)
    for k, im in enumerate(ims):
        hoja.alpha_composite(im, (k * w, h - im.height))
    return ims[0], hoja


NEGRO_CUERPO = [
    ".nn.....................",
    "nnnn....................",
    "nnnnnn.................t",
    "nennnnN...............tt",
    "nnnnnnnnnnnnnnnnnnnntt..",
    "rnnnnnnnnnnnnnnnnnnnnn..",
    ".nnnnnnnnnnnnnnnnnnnnnn.",
    "...nnnnNNnnnnnnnnnnnnnn.",
    "....nnnnnnnnnnnnnnnnnnn.",
    "....nnnnnnnnnnnnnnnnnn..",
]
NEGRO_PATAS = [
    ["....nn..nn.......nn..nn.", "...nn....nn.....nn....nn", "...nn....nn.....nn....nn", "..NN......NN...NN......N"],
    [".....nn.nn........nnnn..", ".....nn.nn........nnnn..", ".....nn.nn........nn.nn.", ".....NN.NN........NN..NN"],
    ["....nn..nn.......nn..nn.", "...nn....nn.....nn....nn", "...nn....nn.....nn....nn", "..NN......NN...NN......N"],
    [".....nnnn.......nn..nn..", ".....nnnn.......nn..nn..", "....nn..nn......nn..nn..", "....NN..NN......NN..NN.."],
]
PAL_NEGRO = {'n': '#1e1a22', 'N': '#3a3442', 'e': '#e8c46a', 't': '#1e1a22', 'r': '#c8382e'}

SALCHICHA_CUERPO = [
    ".ss.....................",
    "sSss....................",
    "ssssss..................",
    "sesssss................s",
    "ssssssssssssssssssssssss",
    "nsssssssssssssssssssss..",
    ".sssssssssssssssssssss..",
    "...ssssSSSSSSSSSSsssss..",
]
SALCHICHA_PATAS = [
    ["...ss..............ss..", "..SS..............SS..."],
    ["....ss............ss...", "....SS............SS..."],
    [".....ss..........ss....", ".....SS..........SS...."],
    ["....ss............ss...", "....SS............SS..."],
]
PAL_SALCHICHA = {'s': '#9a5a2a', 'S': '#6e3e1c', 'e': '#1a1420', 'n': '#1a1420'}

PERROS = {
    'perro-negro': (NEGRO_CUERPO, NEGRO_PATAS, PAL_NEGRO),
    'perro-salchicha': (SALCHICHA_CUERPO, SALCHICHA_PATAS, PAL_SALCHICHA),
}


def escribir(nombre, quieto, hoja):
    sprites = os.path.join(RAIZ, 'public', 'assets', 'sprites')
    open(os.path.join(sprites, f'{nombre}.svg'), 'w').write(svg_de(quieto))
    hoja.resize((hoja.width * ESCALA, hoja.height * ESCALA), Image.NEAREST).save(
        os.path.join(sprites, 'anim', f'{nombre}-camina.png'))
    fuente = os.path.join(RAIZ, 'assets', 'sprites', 'anim')
    os.makedirs(fuente, exist_ok=True)
    open(os.path.join(fuente, f'{nombre}-camina.svg'), 'w').write(svg_de(hoja))
    print(f'{nombre}: {quieto.width}x{quieto.height}, hoja de 4 cuadros')


if __name__ == '__main__':
    for nombre, (filas, pal, zapatos, extra) in GENTE.items():
        for r in filas:
            assert len(r) == len(filas[0]), (nombre, r)
        base = imagen(filas, pal)
        hoja = hoja_caminar(base, datos_caminar(filas, zapatos, extra))
        if nombre == 'peaton-senora':
            # el changuito a su derecha (a la izquierda de la imagen), agarrado de la mano;
            # rueda con ella, sin moverse con las piernas
            ch = imagen(CHANGUITO, PAL_CHANG, margen=(1, 1))
            ancho = base.width + ch.width - 4

            def con_changuito(im, dy=0):
                n = Image.new('RGBA', (ancho, base.height), VACIO)
                n.alpha_composite(ch, (0, base.height - ch.height + dy))
                n.alpha_composite(im, (ch.width - 4, 0))
                return n
            base_c = con_changuito(base)
            nueva = Image.new('RGBA', (ancho * 4, base.height), VACIO)
            for k in range(4):
                q = hoja.crop((k * base.width, 0, (k + 1) * base.width, base.height))
                nueva.alpha_composite(con_changuito(q), (k * ancho, 0))
            base, hoja = base_c, nueva
        escribir(nombre, base, hoja)
    for nombre, (cuerpo, patas, pal) in PERROS.items():
        quieto, hoja = perro(cuerpo, patas, pal)
        escribir(nombre, quieto, hoja)
