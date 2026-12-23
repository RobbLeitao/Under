"""Tableros del perro de la cuadra (rediseño 2.0), con la plantilla: hoja, ojos y 8 direcciones."""
import os
from PIL import Image
import personajes2 as P
from perro2 import perro
from rediseno2_canvas import head, quieto, FOOT, CAJA
from ojos_canvas import anim_libre

CANVAS = os.environ.get('UNDER_CANVAS', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'salida'))
Z = 2


def espejo(im):
    return im.transpose(Image.FLIP_LEFT_RIGHT)


def celda(h, im_o_lista, x, piso, titulo, nombre=None, ms=100):
    hh = im_o_lista[0].height if isinstance(im_o_lista, list) else im_o_lista.height
    y = piso - (hh - 12) * Z   # las patas apoyan 12 px arriba del borde de la imagen
    if isinstance(im_o_lista, list):
        h.append(anim_libre(im_o_lista, x, y, Z, nombre, ms))
    else:
        h.append(quieto(im_o_lista, x, y, Z))
    h.append(f'<div class="t" style="left:{x + 40}px;top:{piso + 12}px">{titulo}</div>')


def rep(lst, n):
    return [q for q in lst for _ in range(n)]


def hoja():
    h = [head('Rediseño 2.0 · El perro de la cuadra')]
    h.append(f'<div style="width:1840px;height:1190px;{CAJA}">')
    h.append('<div style="position:absolute;left:40px;top:24px;font-size:34px;font-weight:700;color:#e8c46a">El perro de la cuadra (esquina de El Bunker)</div>')
    h.append('<div class="s" style="left:40px;top:70px;width:1760px">Callejero color caramelo, con pecho y hocico claros, trompa oscura y orejas medio paradas. Cabeza grande y "cejas" claras que llevan la expresión, como los personajes. '
             'Pasea con el pasamontañas en la boca; cuando le dan galletitas lo suelta, come y queda contento. Armado en 3D simple, así salen todas las vistas con el mismo muñeco. Dibujado en x4, al doble del tamaño del juego.</div>')
    pis = 'position:absolute;left:0;width:1840px;height:10px;background:#3b3b42'
    P1, P2 = 560, 1110
    h.append(f'<div style="{pis};top:{P1}px"></div><div style="{pis};top:{P2}px"></div>')
    col = 300
    # fila 1: con el pasamontañas
    quieto_f = rep([perro(0, cola=k * 0.25, respira=1 if k in (2, 3, 4) else 0, ojos=k != 6) for k in range(8)], 2)
    celda(h, quieto_f, -40, P1, 'Quieto (respira)', 'pq')
    celda(h, rep([perro(0, i) for i in range(1, 7)], 1), -40 + col, P1, 'Camina (6)', 'pc', 110)
    celda(h, [espejo(perro(0, i)) for i in range(1, 7)], -40 + 2 * col, P1, 'Al otro lado', 'pc2', 110)
    mira = rep([perro(0, mira=a) for a in (0, 20, 40, 55)], 1) + rep([perro(0, mira=55)], 10) + rep([perro(0, mira=55, ojos=False)], 1) + rep([perro(0, mira=55)], 6) + [perro(0, mira=a) for a in (40, 20, 0)] + rep([perro(0)], 8)
    celda(h, mira, -40 + 3 * col, P1, 'Se frena y te mira', 'pm', 90)
    no = [perro(0, mira=m, gesto='enojo' if abs(m) > 10 else 'neutra') for m in (0, 18, 30, 18, 0, -18, -30, -18, 0, 18, 30, 18, 0)] + rep([perro(0, gesto='alerta')], 8)
    celda(h, no, -40 + 4 * col, P1, '"No lo suelta"', 'pn', 70)
    celda(h, rep([perro(0, gesto='hambre', cola=k * 0.1) for k in range(4)], 3) + rep([perro(0, gesto='hambre', ojos=False)], 1) + rep([perro(0, gesto='hambre')], 6), -40 + 5 * col, P1, 'Cara de hambre', 'ph', 110)
    # fila 2: las galletitas y después
    sec = []
    sec += rep([perro(0, gesto='alerta', galletitas=3)], 6)                      # las ve
    sec += [perro(0, boca=None, suelta=s, gesto='alerta', galletitas=3) for s in (0.15, 0.4, 0.7, 1.0)]   # suelta
    suelo = lambda **k: perro(0, boca=None, suelta=1.0, **k)
    sec += [suelo(baja=b, galletitas=3, gesto='contenta') for b in (0.3, 0.6, 0.85, 1.0)]
    for g in (3, 2, 1):                                                         # come de a una
        for a in (0.0, 0.6, 0.1, 0.6, 0.0):
            sec.append(suelo(baja=1.0, abre=a, galletitas=g - (1 if a > 0.5 else 0) if g > 0 else 0, migas=True, gesto='contenta', cola=len(sec) * 0.6))
    sec += [suelo(baja=b, migas=True, gesto='contenta') for b in (0.7, 0.3, 0.0)]
    sec += [suelo(migas=True, gesto='contenta', lengua=True, abre=0.5, cola=k * 0.7) for k in range(8)]   # se relame, mueve la cola
    sec += rep([suelo(migas=True, gesto='contenta', cola=k * 0.7) for k in range(6)], 1)
    h.append(anim_libre(sec, -40, P2 - (sec[0].height - 12) * Z, Z, 'pg', 120))
    h.append(f'<div class="t" style="left:40px;top:{P2 + 12}px;width:500px">Las galletitas: suelta, come y se relame</div>')
    celda(h, [perro(0, boca=None, gesto='contenta', cola=k * 0.8, lengua=True, abre=0.5) for k in range(8)], -40 + 2 * col, P2, 'Contento, sin él', 'ps', 110)
    celda(h, [perro(0, i, boca=None, gesto='contenta') for i in range(1, 7)], -40 + 3 * col + 40, P2, 'Camina sin él', 'pc3', 110)
    # tamaño al lado de Nikola
    nk = P.frente('nikola', S=2)
    x0 = 1420
    h.append(quieto(nk, x0, P2 - 112 * 4, 2))
    celda(h, perro(0, boca=None), x0 + 40, P2, '', None)
    h.append(f'<div class="t" style="left:{x0 + 60}px;top:{P2 + 12}px">Al lado de Nikola</div>')
    h.append('</div>' + FOOT)
    return ''.join(h)


def ojos():
    h = [head('Rediseño 2.0 · El perro: ojos y expresiones')]
    h.append(f'<div style="width:1840px;height:1190px;{CAJA}">')
    h.append('<div style="position:absolute;left:40px;top:24px;font-size:34px;font-weight:700;color:#e8c46a">El perro: ojos y expresiones</div>')
    h.append('<div class="s" style="left:40px;top:70px;width:1760px">Ojos grandes y oscuros con brillo, que miran a los costados, arriba y abajo, y parpadean. La expresión la hacen las "cejas" claras y las orejas: alerta, contento, hambre (la punta de adentro sube) y enojo cuando no quiere soltar.</div>')

    def cara(**k):
        im = perro(35, **k)
        return im.crop((84, 14, 194, 94))
    sec = []
    for m, d in (((0, 0), 8), ((-1.2, 0), 10), ((0, 0), 3), ((1.2, 0), 10), ((0, 0), 4)):
        sec += [cara(mirar=m)] * d
    sec += [cara(ojos=False)] + [cara()] * 6 + [cara(mirar=(0.4, -1.2))] * 8 + [cara(mirar=(0, 1.2))] * 8 + [cara()] * 3 + [cara(ojos=False)]
    h.append(anim_libre(sec, 40, 130, 4, 'po', 100))
    h.append('<div class="t" style="left:40px;top:460px">Primer plano (x4): mira y parpadea</div>')
    exprs = [('neutra', 'Neutro'), ('alerta', 'Alerta'), ('contenta', 'Contento'), ('hambre', 'Hambre'), ('enojo', 'No lo suelta'), ('triste', 'Triste')]
    for i, (g, t) in enumerate(exprs):
        x = 40 + i * 300
        h.append(quieto(cara(gesto=g, boca=None if g == 'contenta' else 'pasamontanas', lengua=g == 'contenta', abre=0.5 if g == 'contenta' else 0), x, 560, 2.5))
        h.append(f'<div class="t" style="left:{x}px;top:{560 + 200 + 12}px">{t}</div>')
    h.append('<div class="s" style="left:40px;top:860px;width:1760px">Con el pasamontañas en la boca no puede abrirla: el gesto queda en los ojos, las cejas, las orejas y la cola. Sin él, abre la boca y saca la lengua.</div>')
    h.append('</div>' + FOOT)
    return ''.join(h)


def direcciones():
    h = [head('Rediseño 2.0 · El perro: 8 direcciones y profundidad')]
    h.append(f'<div style="width:1840px;height:1640px;{CAJA}">')
    h.append('<div style="position:absolute;left:40px;top:24px;font-size:34px;font-weight:700;color:#e8c46a">El perro: 8 direcciones y profundidad</div>')
    h.append('<div class="s" style="left:40px;top:70px;width:1760px">Las 8 vistas salen del mismo muñeco girado (no hace falta espejar). Caminan con 6 cuadros en todas las direcciones. Abajo, la prueba: se aleja en diagonal (y se achica) y vuelve.</div>')
    P1 = 520
    h.append(f'<div style="position:absolute;left:0;top:{P1}px;width:1840px;height:10px;background:#3b3b42"></div>')
    vistas = [(90, 'Frente'), (45, 'Diagonal adelante'), (0, 'Perfil'), (-45, 'Diagonal atrás'), (-90, 'Espalda'), (-135, 'Diagonal atrás (izq.)'), (180, 'Perfil (izq.)'), (135, 'Diagonal adelante (izq.)')]
    for i, (phi, t) in enumerate(vistas):
        x = -70 + i * 228
        y = P1 - (perro(0).height - 12) * Z
        h.append(quieto(perro(phi), x, y, Z))
        h.append(f'<div class="s" style="left:{x + 100}px;top:{P1 + 14}px;color:#f4efe6;font-weight:700;width:200px">{t}</div>')
    P2 = 1000
    h.append(f'<div style="position:absolute;left:0;top:{P2}px;width:900px;height:10px;background:#3b3b42"></div>')
    for i, (phi, t) in enumerate(((45, 'Camina hacia adelante'), (-45, 'Camina hacia atrás'), (135, 'Adelante, a la izquierda'))):
        celda(h, [perro(phi, k) for k in range(1, 7)], -20 + i * 300, P2, t, f'pd{i}', 110)
    # prueba de profundidad
    X0, Y0, W, Hh = 920, 620, 900, 980
    h.append(f'<div style="position:absolute;left:{X0}px;top:{Y0}px;width:{W}px;height:{Hh}px;overflow:hidden;background:#1d1a24;border:2px solid #2b2638">')
    h.append(f'<div style="position:absolute;left:0;top:0;width:{W}px;height:330px;background:linear-gradient(#2a2638,#3a3446)"></div>')
    h.append(f'<div style="position:absolute;left:0;top:330px;width:{W}px;height:{Hh-330}px;background:linear-gradient(#4a4650,#6a6670)"></div>')
    for k in range(1, 7):
        yy = 330 + (Hh - 330) * (k / 6) ** 1.6
        h.append(f'<div style="position:absolute;left:0;top:{yy:.0f}px;width:{W}px;height:2px;background:#5a5662"></div>')
    ida = [perro(-45, k) for k in range(1, 7)]
    vuelta = [perro(135, k) for k in range(1, 7)]
    w0, h0 = ida[0].size
    h.append(f"""<style>
@keyframes precorrido{{0%{{transform:translate(40px,0) scale(1)}}45%{{transform:translate(520px,-420px) scale(.62)}}50%{{transform:translate(520px,-420px) scale(.62)}}95%{{transform:translate(40px,0) scale(1)}}100%{{transform:translate(40px,0) scale(1)}}}}
@keyframes pida{{0%,47.4%{{opacity:1}}47.5%,97.4%{{opacity:0}}97.5%,100%{{opacity:1}}}}
@keyframes pvuelta{{0%,47.4%{{opacity:0}}47.5%,97.4%{{opacity:1}}97.5%,100%{{opacity:0}}}}
.pprof{{position:absolute;left:0;top:{Hh - 40 - h0*Z}px;width:{w0*Z}px;height:{h0*Z}px;transform-origin:50% 88%;animation:precorrido 9s linear infinite}}
.pprof .a{{animation:pida 9s steps(1) infinite}} .pprof .b{{animation:pvuelta 9s steps(1) infinite}}
@media (prefers-reduced-motion: reduce){{.pprof,.pprof *{{animation:none!important}}}}
</style>""")
    h.append('<div class="pprof"><div class="a" style="position:absolute;inset:0">' + anim_libre(ida, 0, 0, Z, 'pda', 110) + '</div>')
    h.append('<div class="b" style="position:absolute;inset:0">' + anim_libre(vuelta, 0, 0, Z, 'pdb', 110) + '</div></div>')
    h.append('<div class="s" style="left:20px;top:16px;color:#f4efe6;font-weight:700">Prueba: se aleja en diagonal y vuelve (al 62% en el fondo)</div>')
    h.append('</div></div>' + FOOT)
    return ''.join(h)


if __name__ == '__main__':
    open(f'{CANVAS}/R2-perro.dc.html', 'w').write(hoja())
    open(f'{CANVAS}/R2-perro-ojos.dc.html', 'w').write(ojos())
    open(f'{CANVAS}/R2-perro-direcciones.dc.html', 'w').write(direcciones())
    print('ok')
