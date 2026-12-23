"""Tablero: el metalero moviendo los ojos (primer plano animado y poses fijas)."""
import os
from PIL import Image
import personajes2 as P
from rediseno2_canvas import head, quieto, tira, png_uri, FOOT, CAJA

CANVAS = os.environ.get('UNDER_CANVAS', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'salida'))
# (mirar, ojos abiertos, décimas de segundo)
SEC = [((0, 0), 1, 9), ((-1.1, 0), 1, 12), ((0, 0), 1, 3), ((1.1, 0), 1, 12), ((0, 0), 1, 4), ((0, 0), 0, 1),
       ((0, 0), 1, 6), ((0.7, -0.35), 1, 7), ((-0.7, 0.4), 1, 7), ((0, 0), 1, 4), ((0, 0), 0, 1)]


def cara(m, ab, quien='jugador'):
    f = P.frente(quien, S=2, mirar=m, abiertos=bool(ab))
    w = f.width
    return f.crop((w // 2 - 50, 0, w // 2 + 50, 110))


def anim_libre(cuadros, x, y, z, nombre, ms=100):
    t = tira(cuadros)
    w, h = cuadros[0].size
    n = len(cuadros)
    return (f'<style>@keyframes {nombre}{{from{{background-position:0 0}}to{{background-position:-{w*z*n}px 0}}}}'
            f'@media (prefers-reduced-motion: reduce){{.{nombre}{{animation:none!important}}}}</style>'
            f'<div class="{nombre}" style="position:absolute;left:{x}px;top:{y}px;width:{w*z}px;height:{h*z}px;image-rendering:pixelated;'
            f'background-image:url({png_uri(t)});background-size:{w*z*n}px {h*z}px;animation:{nombre} {ms*n}ms steps({n}) infinite"></div>')


def tablero(quien='jugador', titulo='Metalero'):
    h = [head(f'Rediseño 2.0 · {titulo}: ojos')]
    h.append(f'<div style="width:1840px;height:1190px;{CAJA}">')
    h.append(f'<div style="position:absolute;left:40px;top:24px;font-size:34px;font-weight:700;color:#e8c46a">{titulo}: movimiento de ojos</div>')
    h.append('<div class="s" style="left:40px;top:70px;width:1760px">El iris se mueve dentro del blanco del ojo, a los costados, arriba y abajo, y el personaje parpadea. '
             'Sirve para que mire a quien le habla o a un objeto. A la izquierda, en primer plano; al lado, de cuerpo entero al tamaño de la hoja.</div>')
    caras, cuerpos = [], []
    for m, ab, d in SEC:
        c = cara(m, ab, quien)
        b = P.frente(quien, S=2, mirar=m, abiertos=bool(ab))
        caras += [c] * d
        cuerpos += [b] * d
    h.append(anim_libre(caras, 40, 140, 4, 'ojos-cara'))
    h.append('<div class="s" style="left:40px;top:600px;color:#f4efe6;font-weight:700">Primer plano (x4)</div>')
    h.append(anim_libre(cuerpos, 480, 600 - P.pie(quien) * 4, 2, 'ojos-cuerpo'))
    h.append('<div style="position:absolute;left:440px;top:600px;width:340px;height:10px;background:#3b3b42"></div>')
    h.append('<div class="s" style="left:510px;top:616px;color:#f4efe6;font-weight:700">Cuerpo entero</div>')
    poses = [(((-1.1, 0), 1), 'Mira a su derecha'), (((1.1, 0), 1), 'Mira a su izquierda'), (((0.7, -0.35), 1), 'Mira arriba'),
             (((-0.7, 0.4), 1), 'Mira abajo'), (((0, 0), 0), 'Parpadea')]
    for i, ((m, ab), t) in enumerate(poses):
        x = 40 + i * 350
        h.append(quieto(cara(m, ab, quien), x, 700, 3))
        h.append(f'<div class="s" style="left:{x}px;top:1040px;color:#f4efe6;font-weight:700">{t}</div>')
    h.append('</div>' + FOOT)
    return ''.join(h)


if __name__ == '__main__':
    open(f'{CANVAS}/R2-jugador-ojos.dc.html', 'w').write(tablero())
    print('ok')
