"""Tablero: Nikola en 8 direcciones, caminando en diagonal y una prueba de profundidad."""
import os
import json
from PIL import Image
import personajes2 as P
from diagonal import diagonal
from rediseno2_canvas import head, anim, quieto, tira, png_uri, FOOT, CAJA

CANVAS = os.environ.get('UNDER_CANVAS', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'salida'))


def espejo(im):
    return im.transpose(Image.FLIP_LEFT_RIGHT)


def tablero(quien, titulo):
    S, z = 2, 2
    # los lienzos más anchos (Jota con el bajo) se corren para que el personaje quede en el mismo lugar
    ox = (P.ancho_lienzo(quien) - 64) * S // 2 * z
    _quieto, _anim = globals()['quieto'], globals()['anim']
    quieto = lambda im, x, y, zz: _quieto(im, x - ox, y, zz)
    anim = lambda cs, x, y, ms, zz, **k: _anim(cs, x - ox, y, ms, zz, **k)
    diestro = quien == 'jota' and P.ACC == 'bajo'   # no se espeja: las vistas a la izquierda se dibujan aparte
    h = [head(f'Rediseño 2.0 · {titulo}: 8 direcciones y profundidad')]
    e = P.FORMAS[quien].get('extra', 0) * 4
    h.append(f'<div style="width:1840px;height:{1640 + 2 * e}px;{CAJA}">')
    h.append(f'<div style="position:absolute;left:40px;top:24px;font-size:34px;font-weight:700;color:#e8c46a">{titulo}: 8 direcciones y profundidad</div>')
    h.append('<div class="s" style="left:40px;top:70px;width:1760px">Para caminar en 2D con profundidad: frente, diagonal hacia adelante, perfil, diagonal hacia atrás y espalda, '
             'y las mismas espejadas hacia la izquierda. Las diagonales caminan con 6 cuadros, como el perfil. Abajo, la prueba: se aleja en diagonal (y se achica) y vuelve.</div>')
    P1 = 600 + e
    h.append(f'<div style="position:absolute;left:0;top:{P1}px;width:1840px;height:10px;background:#3b3b42"></div>')
    y1 = P1 - P.pie(quien) * 4
    vistas = [
        (P.frente(quien, S=S), 'Frente'),
        (diagonal(quien, S=S), 'Diagonal adelante'),
        (P.perfil(quien, S=S), 'Perfil'),
        (diagonal(quien, hacia='espalda', S=S), 'Diagonal atrás'),
        (P.frente(quien, espalda=True, S=S), 'Espalda'),
        (diagonal(quien, hacia='espalda', S=S, izq=True) if diestro else espejo(diagonal(quien, hacia='espalda', S=S)), 'Diagonal atrás (izq.)'),
        (P.perfil(quien, S=S, izq=True) if diestro else espejo(P.perfil(quien, S=S)), 'Perfil (izq.)'),
        (diagonal(quien, S=S, izq=True) if diestro else espejo(diagonal(quien, S=S)), 'Diagonal adelante (izq.)'),
    ]
    for i, (im, t) in enumerate(vistas):
        x = 10 + i * 228
        h.append(quieto(im, x, y1, z))
        h.append(f'<div class="s" style="left:{x + 30}px;top:{P1 + 14}px;color:#f4efe6;font-weight:700">{t}</div>')
    # caminatas en diagonal
    P2 = 1110 + 2 * e
    h.append(f'<div style="position:absolute;left:0;top:{P2}px;width:900px;height:10px;background:#3b3b42"></div>')
    y2 = P2 - P.pie(quien) * 4
    adelante = [diagonal(quien, i, S=S) for i in range(1, 7)]
    atras = [diagonal(quien, i, hacia='espalda', S=S) for i in range(1, 7)]
    for i, (cuadros, t) in enumerate([(adelante, 'Camina hacia adelante'), (atras, 'Camina hacia atrás'),
                                      ([diagonal(quien, i, S=S, izq=True) for i in range(1, 7)] if diestro else [espejo(q) for q in adelante], 'Adelante, a la izquierda')]):
        h.append(anim(cuadros, 10 + i * 290, y2, 120, z))
        h.append(f'<div class="s" style="left:{40 + i*290}px;top:{P2 + 14}px;color:#f4efe6;font-weight:700">{t}</div>')
    # prueba de profundidad: piso en perspectiva
    X0, Y0, W, Hh = 920, 660 + e, 900, 940 + e
    h.append(f'<div style="position:absolute;left:{X0}px;top:{Y0}px;width:{W}px;height:{Hh}px;overflow:hidden;background:#1d1a24;border:2px solid #2b2638">')
    h.append(f'<div style="position:absolute;left:0;top:0;width:{W}px;height:330px;background:linear-gradient(#2a2638,#3a3446)"></div>')
    h.append(f'<div style="position:absolute;left:0;top:330px;width:{W}px;height:{Hh-330}px;background:linear-gradient(#4a4650,#6a6670)"></div>')
    for k in range(1, 7):
        yy = 330 + (Hh - 330) * (k / 6) ** 1.6
        h.append(f'<div style="position:absolute;left:0;top:{yy:.0f}px;width:{W}px;height:2px;background:#5a5662"></div>')
    lejos, cerca = adelante, atras
    t_lejos = tira(atras)
    t_cerca = tira([espejo(q) for q in adelante])
    w0, h0 = atras[0].size
    css = f"""<style>
@keyframes recorrido{{0%{{transform:translate(60px,0) scale(1)}}45%{{transform:translate(560px,-430px) scale(.62)}}50%{{transform:translate(560px,-430px) scale(.62)}}95%{{transform:translate(60px,0) scale(1)}}100%{{transform:translate(60px,0) scale(1)}}}}
@keyframes ida{{0%,47.4%{{opacity:1}}47.5%,97.4%{{opacity:0}}97.5%,100%{{opacity:1}}}}
@keyframes vuelta{{0%,47.4%{{opacity:0}}47.5%,97.4%{{opacity:1}}97.5%,100%{{opacity:0}}}}
.prof{{position:absolute;left:0;top:{Hh - 30 - h0*z}px;width:{w0*z}px;height:{h0*z}px;transform-origin:50% 100%;animation:recorrido 9s linear infinite}}
@media (prefers-reduced-motion: reduce){{.prof,.prof *{{animation:none!important}}}}
</style>"""
    h.append(css)
    h.append('<div class="prof">')
    h.append(anim(atras, 0, 0, 120, z).replace('class="an" style="', 'class="an" style="animation-name:an6;'))
    h[-1] = h[-1].replace('infinite;', 'infinite, ida 9s steps(1) infinite;')
    h.append(anim([diagonal(quien, i, S=S, izq=True) for i in range(1, 7)] if diestro else [espejo(q) for q in adelante], 0, 0, 120, z))
    h[-1] = h[-1].replace('infinite;', 'infinite, vuelta 9s steps(1) infinite;')
    h.append('</div>')
    h.append('<div class="s" style="left:20px;top:16px;color:#f4efe6;font-weight:700">Prueba: se aleja en diagonal y vuelve (al 62% en el fondo)</div>')
    h.append('</div>')
    h.append('</div>' + FOOT)
    return ''.join(h)


if __name__ == '__main__':
    open(f'{CANVAS}/R2-nikola-direcciones.dc.html', 'w').write(tablero('nikola', 'Nikola'))
    d = json.load(open(f'{CANVAS}/canvas.json'))
    k = 'R2-nikola-direcciones.dc.html'
    d['boards'][k] = {'x': 1920, 'y': 17560 + 2610, 'w': 1840, 'h': 1640, 'title': 'Rediseño 2.0 · Nikola: 8 direcciones y profundidad', 'is_interactive': True}
    if k not in d['order']:
        d['order'].append(k)
    json.dump(d, open(f'{CANVAS}/canvas.json', 'w'), ensure_ascii=False)
    print('ok')
