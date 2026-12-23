"""Tableros del rediseño 2.0, segunda vuelta: regla, x2 o x4, jugador y Nikola."""
import os
import base64, io, json, re
from PIL import Image
import personajes2 as P
from rediseno_canvas import HEAD, FOOT, CAJA, png_uri, tira

CANVAS = os.environ.get('UNDER_CANVAS', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'salida'))
SPR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'public', 'assets', 'sprites')


def anim(cuadros, x, y, ms, z, espejo=False):
    t = tira(cuadros)
    w, h = cuadros[0].size
    n = len(cuadros)
    est = 'transform:scaleX(-1);' if espejo else ''
    return (f'<div class="an" style="left:{x}px;top:{y}px;width:{w*z}px;height:{h*z}px;'
            f'background-image:url({png_uri(t)});background-size:{w*z*n}px {h*z}px;'
            f'--w:-{w*z*n}px;animation:an{n} {ms*n}ms steps({n}) infinite;{est}"></div>')


def quieto(im, x, y, z):
    return (f'<img src="{png_uri(im)}" alt="" style="position:absolute;left:{x}px;top:{y}px;'
            f'width:{im.width*z}px;height:{im.height*z}px;image-rendering:pixelated">')


EXTRA_CSS = "@keyframes an2{from{background-position:0 0}to{background-position:var(--w) 0}}\n@keyframes an12{from{background-position:0 0}to{background-position:var(--w) 0}}\n"


def head(t):
    return HEAD.format(t=t).replace('.an{', EXTRA_CSS + '.an{')


def regla():
    h = [head('Rediseño 2.0 · la regla nueva')]
    h.append(f'<div style="width:1280px;height:760px;{CAJA}">')
    h.append('<div style="position:absolute;left:40px;top:24px;font-size:34px;font-weight:700;color:#e8c46a">La regla nueva (segunda vuelta)</div>')
    reglas = [
        '<b>Proporción cuerpo-cabeza (aprobada con Nikola, 23/12).</b> Personaje de unos 216 px de alto en la escena de 1280x560 (39% del alto). La cabeza mide unos 78 px: más de un tercio del cuerpo (1 a 2,8) y tan ancha como los hombros (más, con orejas, pelo o barba). Sobresale a propósito: es la que lleva las expresiones. Ojos con blanco, iris y párpado, cejas que se mueven, nariz con sombra, boca con labio, orejas.',
        '<b>Expresiones.</b> Cada cara se arma con piezas que cambian: cejas (neutra, contenta, enojo, sorpresa, triste), boca (cerrada, sonrisa, enojo, o, abierta) y ojos (abiertos, cerrados, hacia dónde miran). Hablar es mover la boca; parpadear, cerrar los ojos un instante.',
        '<b>Cuerpos con forma.</b> Hombros caídos, cintura, cadera, el físico de cada uno según su foto (Nikola: normal, ni musculoso ni panzón), brazos con el codo flojo y manos más grandes. Respiran cuando están quietos.',
        '<b>Ocho direcciones y caminar de verdad.</b> Frente, diagonal adelante, perfil, diagonal atrás y espalda (y espejadas a la izquierda); 6 cuadros de perfil y en diagonal, 4 de frente y de espalda.',
        '<b>Volumen y profundidad.</b> 4 tonos por pieza, luz arriba a la izquierda, lo de atrás más oscuro, contorno de color. El personaje se achica al alejarse en escenas con piso hacia el fondo.',
        '<b>Resolución: x4 (decidido con Rob, 23/12).</b> La escena es de 1280x560 y no se escala. En el generador (personajes2.py): cabeza x1,21 de alto y x1,1 de ancho sobre la base; de perfil no se ensancha.',
    ]
    h.append('<div class="s" style="left:40px;top:90px;width:1200px;color:#d8d0e4;font-size:18px;line-height:25px">'
             + ''.join(f'<p style="margin:0 0 18px">{r}</p>' for r in reglas) + '</div>')
    h.append('</div>' + FOOT)
    return ''.join(h)


def x2_o_x4():
    h = [head('Rediseño 2.0 · x2 o x4')]
    h.append(f'<div style="width:1600px;height:900px;{CAJA}">')
    h.append('<div style="position:absolute;left:40px;top:24px;font-size:34px;font-weight:700;color:#e8c46a">¿x2 o x4? El mismo dibujo, en las dos resoluciones</div>')
    h.append('<div class="s" style="left:40px;top:70px;width:1520px">Todo al doble del tamaño que tendría en el juego, para ver el detalle. Hoy: el personaje actual. x2: la escena es de 640x280 y cada píxel se ve doble. x4: la escena es de 1280x560 y no se escala; entra el doble de detalle en la cara, pero cada cuadro de animación lleva cuatro veces más píxeles.</div>')
    piso = 820
    h.append(f'<div style="position:absolute;left:0;top:{piso}px;width:1600px;height:10px;background:#3b3b42"></div>')
    x = 60
    for quien, viejo in (('jugador', 'jugador-metalero.svg'), ('nikola', 'nikola.svg')):
        svg = open(f'{SPR}/{viejo}').read()
        vw, vh = map(int, re.search(r'viewBox="0 0 (\d+) (\d+)"', svg[:400]).groups())
        uri = 'data:image/svg+xml;base64,' + base64.b64encode(svg.encode()).decode()
        h.append(f'<img src="{uri}" style="position:absolute;left:{x}px;top:{piso - vh*8}px;width:{vw*8}px;height:{vh*8}px;image-rendering:pixelated">')
        h.append(f'<div class="t" style="left:{x}px;top:{piso + 20}px">Hoy</div>')
        a = P.frente(quien, gesto='contenta', boca='sonrisa', S=1)
        b = P.frente(quien, gesto='contenta', boca='sonrisa', S=2)
        h.append(quieto(a, x + 150, piso - 112 * 4 - 24, 4))
        h.append(f'<div class="t" style="left:{x + 230}px;top:{piso + 20}px">x2</div>')
        h.append(quieto(b, x + 390, piso - 112 * 4 - 24, 2))
        h.append(f'<div class="t" style="left:{x + 470}px;top:{piso + 20}px">x4</div>')
        x += 760
    h.append('</div>' + FOOT)
    return ''.join(h)


def hoja(quien, titulo, desc, S=2):
    z = 4 // S  # en el tablero, todo a x4 de la grilla x2
    # los lienzos más anchos (Jota con el bajo) se corren para que el personaje quede en el mismo lugar
    ox = (P.ancho_lienzo(quien) - 64) * S // 2 * z
    _quieto, _anim = globals()['quieto'], globals()['anim']
    quieto = lambda im, x, y, zz: _quieto(im, x - ox, y, zz)
    anim = lambda cs, x, y, ms, zz, **k: _anim(cs, x - ox, y, ms, zz, **k)
    f = lambda **k: P.frente(quien, S=S, **k)
    p = lambda **k: P.perfil(quien, S=S, **k)
    h = [head(f'Rediseño 2.0 · {titulo}')]
    e = P.FORMAS[quien].get('extra', 0) * 4   # los más altos necesitan más aire arriba de cada fila
    h.append(f'<div style="width:1840px;height:{1190 + 2 * e}px;{CAJA}">')
    h.append(f'<div style="position:absolute;left:40px;top:24px;font-size:34px;font-weight:700;color:#e8c46a">{titulo}</div>')
    h.append(f'<div class="s" style="left:40px;top:70px;width:1760px">{desc} Dibujado en x4 y mostrado al doble del tamaño del juego. Se mueve.</div>')
    pis = 'position:absolute;left:0;width:1840px;height:10px;background:#3b3b42'
    P1, P2 = 590 + e, 1120 + 2 * e
    h.append(f'<div style="{pis};top:{P1}px"></div><div style="{pis};top:{P2}px"></div>')
    y1, y2 = P1 - P.pie(quien) * 4, P2 - P.pie(quien) * 4
    col = 250
    # fila 1: quieto respirando, perfil, espalda, caminar perfil (ida y vuelta), frente, espalda
    h.append(anim([f(), f(), f(respira=1), f(respira=1), f(), f(abiertos=False) if quien != 'nikola' else f(), f(), f()], 10, y1, 260, z))
    h.append(f'<div class="t" style="left:50px;top:{P1+12}px">Quieto (respira)</div>')
    h.append(quieto(p(), 10 + col, y1, z))
    h.append(f'<div class="t" style="left:{50+col}px;top:{P1+12}px">Perfil</div>')
    h.append(quieto(f(espalda=True), 10 + 2 * col, y1, z))
    h.append(f'<div class="t" style="left:{50+2*col}px;top:{P1+12}px">Espalda</div>')
    h.append(anim([p(cuadro=i) for i in range(1, 7)], 10 + 3 * col, y1, 120, z))
    h.append(f'<div class="t" style="left:{50+3*col}px;top:{P1+12}px">Camina (6)</div>')
    if quien == 'jota' and P.ACC == 'bajo':   # diestro: hacia la izquierda se dibuja aparte, sin espejar
        h.append(anim([p(cuadro=i, izq=True) for i in range(1, 7)], 10 + 4 * col, y1, 120, z))
    else:
        h.append(anim([p(cuadro=i) for i in range(1, 7)], 10 + 4 * col, y1, 120, z, espejo=True))
    h.append(f'<div class="t" style="left:{50+4*col}px;top:{P1+12}px">Al otro lado</div>')
    h.append(anim([f(cuadro=i) for i in range(1, 5)], 10 + 5 * col, y1, 170, z))
    h.append(f'<div class="t" style="left:{50+5*col}px;top:{P1+12}px">De frente (4)</div>')
    h.append(anim([f(cuadro=i, espalda=True) for i in range(1, 5)], 10 + 6 * col, y1, 170, z))
    h.append(f'<div class="t" style="left:{50+6*col}px;top:{P1+12}px">De espalda (4)</div>')
    # fila 2: habla, expresiones, perfil hablando, poses
    habla = [f(), f(boca='abierta'), f(boca='o'), f(boca='abierta'), f(), f(boca='sonrisa'), f(boca='abierta'), f()]
    h.append(anim(habla, 10, y2, 150, z))
    h.append(f'<div class="t" style="left:50px;top:{P2+12}px">Habla</div>')
    expr = [(f(gesto='contenta', boca='sonrisa'), 'Contento'), (f(gesto='enojo', boca='enojo'), 'Enojado'), (f(gesto='sorpresa', boca='o'), 'Sorprendido')]
    for i, (im, t) in enumerate(expr):
        h.append(quieto(im, 10 + (i + 1) * col, y2, z))
        h.append(f'<div class="t" style="left:{50 + (i+1)*col}px;top:{P2+12}px">{t}</div>')
    h.append(anim([p(), p(boca='abierta'), p(), p(boca='sonrisa'), p(boca='abierta'), p()], 10 + 4 * col, y2, 170, z))
    h.append(f'<div class="t" style="left:{50+4*col}px;top:{P2+12}px">Habla de perfil</div>')
    h.append(quieto(p(pose='senala'), 10 + 5 * col, y2, z))
    h.append(f'<div class="t" style="left:{50+5*col}px;top:{P2+12}px">Señala</div>')
    h.append(quieto(p(pose='agarra'), 10 + 6 * col, y2, z))
    h.append(f'<div class="t" style="left:{50+6*col}px;top:{P2+12}px">Agarra</div>')
    h.append('</div>' + FOOT)
    return ''.join(h)


if __name__ == '__main__':
    open(f'{CANVAS}/R2-regla.dc.html', 'w').write(regla())
    open(f'{CANVAS}/R2-x2-o-x4.dc.html', 'w').write(x2_o_x4())
    open(f'{CANVAS}/R2-jugador.dc.html', 'w').write(hoja('jugador', 'Jugador (skin metalero)', 'Metalero vieja escuela: pelo largo castaño oscuro, suelto, con flequillo partido; chaleco de jean con parches y costura clara, remera negra con calavera y mangas cortas, jean negro rasgado en las rodillas, zapatillas blancas.'))
    open(f'{CANVAS}/R2-nikola.dc.html', 'w').write(hoja('nikola', 'Nikola', 'Según su foto: pelo oscuro peinado para atrás con volumen y canas a los costados, aviadores de marco negro con cristal oscuro, bigote oscuro, barba canosa a los costados y más oscura en el mentón, remera azul oscuro, jean y borcegos, sin pulseras. Cuerpo normal, ni musculoso ni panzón.'))
    d = json.load(open(f'{CANVAS}/canvas.json'))
    Y = 17560
    tableros = {
        'R2-regla.dc.html': (0, Y + 320, 1280, 760, 'Rediseño 2.0 · la regla nueva'),
        'R2-x2-o-x4.dc.html': (1360, Y + 320, 1600, 900, 'Rediseño 2.0 · x2 o x4 (decidido: x4)'),
        'R2-jugador.dc.html': (0, Y + 1320, 1840, 1190, 'Rediseño 2.0 · jugador'),
        'R2-nikola.dc.html': (0, Y + 2610, 1840, 1190, 'Rediseño 2.0 · Nikola'),
    }
    for k, (x, y, w, hh, t) in tableros.items():
        d['boards'][k] = {'x': x, 'y': y, 'w': w, 'h': hh, 'title': t, **({'is_interactive': True} if k in ('R2-jugador.dc.html', 'R2-nikola.dc.html') else {})}
        if k not in d['order']:
            d['order'].append(k)
    json.dump(d, open(f'{CANVAS}/canvas.json', 'w'), ensure_ascii=False)
    print('ok')
