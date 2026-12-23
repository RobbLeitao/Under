"""Tableros del rediseño 2.0 (personajes): separador, regla nueva y una hoja por personaje."""
import os
import base64, io, json
from PIL import Image
import pj_jugador as J
import pj_nikola as N

CANVAS = os.environ.get('UNDER_CANVAS', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'salida'))
SPR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'assets', 'sprites')
ESC = 4  # en el canvas, cada píxel nuevo a x4 (en el juego irá a x2)


def png_uri(im):
    b = io.BytesIO(); im.save(b, 'PNG')
    return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()


def tira(cuadros):
    w, h = cuadros[0].size
    t = Image.new('RGBA', (w * len(cuadros), h), (0, 0, 0, 0))
    for i, q in enumerate(cuadros):
        t.alpha_composite(q, (i * w, 0))
    return t


def anim(cuadros, x, y, ms, escala=ESC, espejo=False):
    t = tira(cuadros)
    w, h = cuadros[0].size
    n = len(cuadros)
    est = 'transform:scaleX(-1);' if espejo else ''
    return (f'<div class="an" style="left:{x}px;top:{y}px;width:{w*escala}px;height:{h*escala}px;'
            f'background-image:url({png_uri(t)});background-size:{w*escala*n}px {h*escala}px;'
            f'--w:-{w*escala*n}px;animation:an{n} {ms*n}ms steps({n}) infinite;{est}"></div>')


def quieto(im, x, y, escala=ESC):
    return (f'<img src="{png_uri(im)}" alt="" style="position:absolute;left:{x}px;top:{y}px;'
            f'width:{im.width*escala}px;height:{im.height*escala}px;image-rendering:pixelated">')


HEAD = """<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>{t}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@400;700&amp;display=swap">
<style>body{{margin:0}}
@keyframes an3{{from{{background-position:0 0}}to{{background-position:var(--w) 0}}}}
@keyframes an4{{from{{background-position:0 0}}to{{background-position:var(--w) 0}}}}
@keyframes an6{{from{{background-position:0 0}}to{{background-position:var(--w) 0}}}}
@keyframes an8{{from{{background-position:0 0}}to{{background-position:var(--w) 0}}}}
.an{{position:absolute;image-rendering:pixelated;background-repeat:no-repeat}}
.t{{position:absolute;color:#f4efe6;font-size:20px;font-weight:700;white-space:nowrap}}
.s{{position:absolute;color:#9a8fb0;font-size:16px;line-height:21px}}
@media (prefers-reduced-motion: reduce){{.an{{animation:none!important}}}}
</style>
</helmet>
"""
FOOT = "\n</x-dc>\n</body>\n</html>\n"
CAJA = "position:relative;overflow:hidden;font-family:'Pixelify Sans',monospace;background:#15131a"


def separador():
    h = [HEAD.format(t='Rediseño 2.0')]
    h.append(f'<div style="width:4040px;height:220px;{CAJA}">')
    h.append('<div style="position:absolute;left:0;top:104px;width:4040px;height:6px;background:#e8c46a"></div>')
    h.append('<div style="position:absolute;left:40px;top:30px;font-size:56px;font-weight:700;color:#e8c46a;background:#15131a;padding:0 24px">REDISEÑO 2.0</div>')
    h.append('<div style="position:absolute;left:64px;top:128px;width:3900px;color:#c8bfd8;font-size:24px;line-height:32px">'
             'Más píxeles, más detalle, movimiento y gestos, rumbo Thimbleweed Park. Todo lo de arriba de esta línea es el juego de hoy; '
             'lo de abajo es diseño nuevo, todavía sin desarrollar. Orden: personajes → locaciones → NPC y vehículos.</div>')
    h.append('</div>' + FOOT)
    return ''.join(h)


def regla():
    h = [HEAD.format(t='Rediseño 2.0 · la regla nueva')]
    h.append(f'<div style="width:1280px;height:900px;{CAJA}">')
    h.append('<div style="position:absolute;left:40px;top:24px;font-size:34px;font-weight:700;color:#e8c46a">La regla nueva</div>')
    reglas = [
        '<b>El doble de píxeles.</b> La escena pasa de 320x140 a 640x280 y se ve a x2 (hoy, a x4). Un personaje mide unos 100 píxeles en lugar de 50: entra el doble de detalle en la cara, la ropa y las manos.',
        '<b>Menos cabezones.</b> La cabeza pasa de un tercio a un cuarto del cuerpo: más cerca de una persona y de Thimbleweed, pero con cara grande para que se lea.',
        '<b>Tres vistas.</b> Frente, perfil y espalda (el perfil se espeja; Jota sigue siendo diestro y tiene las suyas). Se acabó el "playmobil" que camina de costado mirando a cámara.',
        '<b>Caminar de verdad.</b> 6 cuadros de perfil (piernas y brazos que se cruzan, el cuerpo que sube y baja) y 4 de frente y de espalda.',
        '<b>Gestos.</b> Hablar con la boca (3 bocas), parpadear, señalar, agacharse a agarrar. Cada personaje puede sumar los suyos.',
        '<b>Volumen.</b> Cada pieza de ropa tiene 4 tonos (luz, base, sombra y sombra honda) con la luz arriba a la izquierda; los brazos y piernas de atrás, más oscuros. Contorno de color, como hoy.',
        '<b>Profundidad.</b> Las escenas tienen piso para caminar hacia el fondo y el personaje se achica al alejarse (hasta 70% en el fondo).',
    ]
    for i, r in enumerate(reglas):
        h.append(f'<div class="s" style="left:40px;top:{84 + i*64}px;width:640px;color:#d8d0e4">{r}</div>')
    # comparación: hoy (x4) y nuevo (x2), mismo tamaño en pantalla
    h.append('<div class="t" style="left:740px;top:84px">Hoy (x4) y nuevo (x2), en pantalla</div>')
    h.append('<div style="position:absolute;left:720px;top:470px;width:520px;height:6px;background:#3b3b42"></div>')
    for k, (viejo, nuevo) in enumerate([('jugador-metalero.svg', J.frente(0)), ('nikola.svg', N.frente(0))]):
        x = 740 + k * 260
        uri = 'data:image/svg+xml;base64,' + base64.b64encode(open(f'{SPR}/{viejo}', 'rb').read()).decode()
        svg = open(f'{SPR}/{viejo}').read(400)
        import re
        vw, vh = map(int, re.search(r'viewBox="0 0 (\d+) (\d+)"', svg).groups())
        h.append(f'<img src="{uri}" style="position:absolute;left:{x}px;top:{470 - vh*4}px;width:{vw*4}px;height:{vh*4}px;image-rendering:pixelated">')
        h.append(quieto(nuevo, x + 70, 470 - 106 * 2, 2))
    h.append('<div class="s" style="left:740px;top:486px;width:500px">A la izquierda de cada par, el de hoy; a la derecha, el nuevo.</div>')
    # profundidad
    h.append('<div class="t" style="left:740px;top:560px">Profundidad: se achica al alejarse</div>')
    h.append('<div style="position:absolute;left:720px;top:600px;width:520px;height:280px;background:linear-gradient(#3a3646,#5a5660)"></div>')
    for (x, piso, e) in [(760, 870, 2.0), (960, 790, 1.7), (1120, 720, 1.4)]:
        im = J.perfil(1) if x == 760 else (J.frente(0) if x == 960 else J.frente(0, espalda=True))
        hh = 112 * e
        h.append(f'<img src="{png_uri(im)}" style="position:absolute;left:{x}px;top:{piso - 106*e}px;width:{64*e}px;height:{hh}px;image-rendering:pixelated">')
    h.append('</div>' + FOOT)
    return ''.join(h)


def hoja(mod, nombre, descripcion, gestos):
    h = [HEAD.format(t=f'Rediseño 2.0 · {nombre}')]
    h.append(f'<div style="width:1600px;height:1060px;{CAJA}">')
    h.append(f'<div style="position:absolute;left:40px;top:24px;font-size:34px;font-weight:700;color:#e8c46a">{nombre}</div>')
    h.append(f'<div class="s" style="left:40px;top:70px;width:1500px">{descripcion} A x4 en el tablero (en el juego, a x2). Se mueven.</div>')
    piso = 'position:absolute;left:0;width:1600px;height:10px;background:#3b3b42'
    h.append(f'<div style="{piso};top:556px"></div><div style="{piso};top:1010px"></div>')
    y1, y2 = 556 - 106 * ESC, 1010 - 106 * ESC
    # fila 1: tres vistas quietas + caminar de perfil
    for i, (im, t) in enumerate([(mod.frente(0), 'Frente'), (mod.perfil(0), 'Perfil'), (mod.frente(0, espalda=True), 'Espalda')]):
        h.append(quieto(im, 20 + i * 250, y1))
        h.append(f'<div class="t" style="left:{70 + i*250}px;top:566px">{t}</div>')
    h.append(anim([mod.perfil(i) for i in range(1, 7)], 790, y1, 120))
    h.append('<div class="t" style="left:820px;top:566px">Camina de perfil (6)</div>')
    h.append(anim([mod.perfil(i) for i in range(1, 7)], 1100, y1, 120, espejo=True))
    h.append('<div class="t" style="left:1130px;top:566px">Hacia el otro lado</div>')
    # fila 2: caminar de frente y de espalda, hablar, gestos
    h.append(anim([mod.frente(i) for i in range(1, 5)], 20, y2, 160))
    h.append('<div class="t" style="left:40px;top:1020px">Camina de frente (4)</div>')
    h.append(anim([mod.frente(i, espalda=True) for i in range(1, 5)], 270, y2, 160))
    h.append('<div class="t" style="left:290px;top:1020px">De espalda (4)</div>')
    h.append(anim(gestos['habla'], 520, y2, 140))
    h.append('<div class="t" style="left:560px;top:1020px">Habla</div>')
    x = 770
    for im, t in gestos['poses']:
        h.append(quieto(im, x, y2))
        h.append(f'<div class="t" style="left:{x + 40}px;top:1020px">{t}</div>')
        x += 270
    h.append('</div>' + FOOT)
    return ''.join(h)


if __name__ == '__main__':
    open(f'{CANVAS}/R2-separador.dc.html', 'w').write(separador())
    open(f'{CANVAS}/R2-regla.dc.html', 'w').write(regla())
    hj = {'habla': [J.frente(0), J.frente(0, boca='media'), J.frente(0, boca='abierta'), J.frente(0, boca='media'),
                    J.frente(0), J.frente(0, ojos=False), J.frente(0, boca='abierta'), J.frente(0)],
          'poses': [(J.perfil(0, 'senala'), 'Señala'), (J.perfil(0, 'agarra'), 'Se agacha a agarrar')]}
    open(f'{CANVAS}/R2-jugador.dc.html', 'w').write(hoja(J, 'Jugador (skin metalero)', 'Chaleco de jean con parches, remera negra con calavera, jean negro, zapatillas blancas, pelo largo castaño que cae sobre los hombros. Atrás, el parche grande del chaleco.', hj))
    hn = {'habla': [N.frente(0), N.frente(0, boca='media'), N.frente(0, boca='abierta'), N.frente(0, boca='media'),
                    N.frente(0), N.frente(0, boca='abierta'), N.frente(0, boca='media'), N.frente(0)],
          'poses': [(N.perfil(0, 'senala'), 'Señala'), (N.perfil(0, 'agarra'), 'Se agacha a agarrar')]}
    open(f'{CANVAS}/R2-nikola.dc.html', 'w').write(hoja(N, 'Nikola', 'Grandote, pelo corto con entradas, anteojos de aviador, barba entrecana, remera negra, jean, borcegos y muñequera.', hn))
    d = json.load(open(f'{CANVAS}/canvas.json'))
    Y = 17560
    tableros = {
        'R2-separador.dc.html': (0, Y, 4040, 220, 'REDISEÑO 2.0 · de acá para abajo, el diseño nuevo'),
        'R2-regla.dc.html': (0, Y + 320, 1280, 900, 'Rediseño 2.0 · la regla nueva'),
        'R2-jugador.dc.html': (1360, Y + 320, 1600, 1060, 'Rediseño 2.0 · jugador'),
        'R2-nikola.dc.html': (0, Y + 1480, 1600, 1060, 'Rediseño 2.0 · Nikola'),
    }
    for k, (x, y, w, hh, t) in tableros.items():
        d['boards'][k] = {'x': x, 'y': y, 'w': w, 'h': hh, 'title': t, **({'is_interactive': True} if 'jugador' in k or 'nikola' in k else {})}
        if k not in d['order']:
            d['order'].append(k)
    json.dump(d, open(f'{CANVAS}/canvas.json', 'w'), ensure_ascii=False)
    print('ok')
