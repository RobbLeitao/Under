"""Rediseño 2.0: el perro de la cuadra (esquina de El Bunker), armado en 3D simple y proyectado.

El perro se define con esferas y cápsulas en coordenadas propias (x hacia adelante, y hacia
arriba, z hacia su derecha) y se gira con `phi` (0 = de perfil mirando a la derecha, 90 = de
frente, 180 = a la izquierda, -90 = de espalda). Así salen las 8 direcciones con el mismo muñeco.
Lo de más lejos se dibuja primero y un poco más arriba (el piso se ve desde arriba)."""
import os
import math
from rig2 import Lienzo
import personajes2 as P

PISO = 62
PERRO = dict(P.COMUN, **{
    'pelaje': ('#b9824a', '#d29c60', '#9a6a3a', '#7a522c'),
    'cola': ('#b9824a', '#d29c60', '#9a6a3a', '#7a522c'),
    'cabeza': ('#bd864c', '#d6a064', '#9e6e3c', '#7e562e'),
    'pata': ('#b07a44', '#c8935a', '#936636', '#744e2a'),
    'crema': ('#e8cfa2', '#f6e2bc', '#d2b688', '#b89c70'),
    'hocico': ('#8a5a34', '#a8703f', '#6e4628', '#55361e'),
    'oreja': ('#7a4c2a', '#94603a', '#603a20', '#4a2c18'),
    'trufa': ('#1a1214', '#3a2e30', '#100a0c', '#08050a'),
    'ojo-perro': ('#1c1210',), 'ceja-perro': ('#e8cfa2',), 'boca-perro': ('#3a1418',), 'lengua': ('#e07a84', '#f09aa2', '#c45e6a', '#a84a56'),
    'una': ('#3a2a22',),
    'lana': ('#1e1d23', '#34323c', '#141318', '#0b0a0e'), 'lana-brillo': ('#4c4956',), 'lana-hueco': ('#060508',),
    'babita': ('#cfe4ee',),
    'galletita': ('#d9a04e', '#ecbd6c', '#b8803a', '#94642c'), 'chispa': ('#5a3420',), 'miga': ('#d9a04e',),
})
PLANOS = {'ojo-perro', 'ceja-perro', 'boca-perro', 'brillo', 'lana-brillo', 'lana-hueco', 'babita', 'chispa', 'miga', 'una', 'ojo-b'}


def _rot_y(p, a, piv):
    """giro en el plano x-y (cabeza que baja o sube) alrededor de piv."""
    x, y, z = p[0] - piv[0], p[1] - piv[1], p[2]
    c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
    return (piv[0] + x * c - y * s, piv[1] + x * s + y * c, z)


def _yaw(p, a, piv):
    """giro alrededor del eje vertical (cabeza que mira a un costado)."""
    x, y, z = p[0] - piv[0], p[1], p[2] - piv[2]
    c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
    return (piv[0] + x * c - z * s, y, piv[2] + x * s + z * c)


def perro(phi=0, cuadro=0, S=2, boca='pasamontanas', baja=0, abre=0, mira=0, cola=0, gesto='neutra',
          ojos=True, mirar=0.0, galletitas=0, migas=False, lengua=False, respira=0, suelta=None):
    """cuadro 0 = quieto; 1..6 = caminar. boca: 'pasamontanas', None.
    baja: 0..1, cuánto baja la cabeza (1 = hocico en el piso, para comer). abre: 0..1 la mandíbula. mira: giro de la cabeza (grados, + hacia quien mira).
    cola: fase del meneo. galletitas: cuántas quedan en el piso. suelta: 0..1, el pasamontañas cayendo al piso."""
    c = Lienzo(S, w=96, h=70, margen=2)
    c.plano = PLANOS
    pf = math.radians(phi)
    cf, sf = math.cos(pf), math.sin(pf)
    prims = []   # (profundidad, orden, función)
    t = None if cuadro == 0 else 2 * math.pi * (cuadro - 1) / 6
    bob = 0 if t is None else 0.7 * abs(math.sin(t))
    resp = 0.4 * respira

    def proy(p):
        x, y, z = p
        X = x * cf - z * sf
        d = x * sf + z * cf
        return (X, PISO - y - bob * 0 + d * 0.16), d

    def add(prof, fn):
        prims.append((prof, len(prims), fn))

    def esfera(p, r, mat, extra=0.0):
        (X, Y), d = proy(p)
        add(d + extra, lambda: c.elipse((X, Y), r, r, mat))

    def elip(p, rx, ry, mat, extra=0.0):
        (X, Y), d = proy(p)
        add(d + extra, lambda: c.elipse((X, Y), rx, ry, mat))

    def caps(a, b, r0, r1, mat, extra=0.0):
        (A, da), (B, db) = proy(a), proy(b)
        add((da + db) / 2 + extra, lambda: c.capsula(A, B, r0, r1, mat))

    # ---- cuerpo (sube y baja al caminar)
    def B(p):
        return (p[0], p[1] + bob + (resp if p[0] > 0 else resp * 0.5), p[2])
    caps(B((9, 22, 0)), B((-11, 21.4, 0)), 7.8, 7.0, 'pelaje')
    caps(B((6, 17.6, 0)), B((-6, 17.4, 0)), 4.2, 3.6, 'crema', extra=-0.01 if phi == -90 else 0.02)
    esfera(B((13.4, 20.2, 0)), 4.6, 'crema', extra=0.3)

    # ---- patas: delanteras desde el hombro, traseras desde la cadera, en pares cruzados
    def pata(x0, y0, z, delantera, fase):
        sw = 0 if t is None else math.sin(t + fase)
        lev = 0 if t is None else max(0, math.cos(t + fase))
        ang = 20 * sw                       # adelante (+) y atrás
        mat = 'pata-atras' if (x0 * sf + z * cf) < -1.5 else 'pata'
        a = math.radians(ang)
        if delantera:
            rod = (x0 + math.sin(a) * 9, y0 - math.cos(a) * 9 + lev * 1.6, z)
            b2 = math.radians(ang - 30 * lev)
            pie = (rod[0] + math.sin(b2) * 7.6, rod[1] - math.cos(b2) * 7.6 + lev * 0.6, z)
            caps(B((x0, y0, z)), rod, 3.2, 2.4, mat)
            caps(rod, pie, 2.4, 2.1, mat)
        else:
            rod = (x0 + 3 + math.sin(a) * 6.4, y0 - math.cos(a) * 6.4 + lev * 1.2, z)
            b2 = math.radians(ang - 38)
            tal = (rod[0] + math.sin(b2) * 5.6, rod[1] - math.cos(b2) * 5.6 + lev * 1.4, z)
            b3 = math.radians(ang * 0.4 + 6 - 20 * lev)
            pie = (tal[0] + math.sin(b3) * 4.8, max(1.4 + lev * 1.6, tal[1] - math.cos(b3) * 4.8), z)
            caps(B((x0, y0, z)), rod, 4.6, 2.8, mat)
            caps(rod, tal, 2.6, 2.2, mat)
            caps(tal, pie, 2.2, 2.1, mat)
        elip((pie[0] + 1.2, pie[1] - 0.2, z), 2.8, 1.5, mat, extra=0.05)
        (X, Y), d = proy((pie[0] + 3.0, pie[1] - 0.8, z))
        if abs(cf) > 0.5:
            add(d + 0.06, lambda: c.linea([(X - 1.4 * (1 if cf > 0 else -1), Y), (X, Y)], 0.4, 'una'))
    for z, sgn in ((4.4, 1), (-4.4, -1)):
        pata(10, 17, z, True, 0 if sgn > 0 else math.pi)
        pata(-11, 18, z, False, math.pi if sgn > 0 else 0)

    # ---- cola: arriba y meneándose
    men = 0 if t is None else 0.5 * math.sin(2 * t)
    men += cola
    cz = 4.4 * math.sin(men * 3)
    caps(B((-17, 24.6, 0)), B((-21.6, 29.6, cz * 0.5)), 2.4, 1.9, 'cola', extra=-0.2)
    caps(B((-21.6, 29.6, cz * 0.5)), B((-22.4, 35.4, cz)), 1.9, 1.3, 'cola', extra=-0.2)
    esfera(B((-22.4, 35.8, cz)), 1.4, 'crema', extra=-0.19)

    # ---- cabeza: grupo que baja (comer) y gira (mirar)
    piv = (13, 27, 0)

    def Hd(p):
        # baja: 0 (cabeza arriba) a 1 (hocico en el piso): se inclina y el cuello baja
        q = _rot_y(p, -42 * baja, piv)
        q = (q[0] + 1.5 * baja, q[1] - 15.5 * baja, q[2])
        q = _yaw(q, mira, (17, 0, 0))
        return B(q)
    caps(B((12, 25, 0)), Hd((17.4, 31.4, 0)), 5.6, 5.0, 'pelaje', extra=0.1)
    caps(B((14.6, 22.6, 0)), Hd((18.4, 27.6, 0)), 3.0, 2.4, 'crema', extra=0.4)
    esfera(Hd((19.6, 35.0, 0)), 9.4, 'cabeza', extra=0.2)
    elip(Hd((21.6, 31.6, 0)), 6.0, 4.0, 'crema', extra=0.35)
    # orejas: medio paradas, caídas en la punta; para atrás si está triste
    caida = {'triste': 3.4, 'contenta': -0.8, 'alerta': -1.6}.get(gesto, 0)
    for z in (4.6, -4.6):
        sg = 1 if z > 0 else -1
        om = 'oreja-atras' if (18 * sf + z * cf) < -2 else 'oreja'
        caps(Hd((18, 41.6, z)), Hd((15.4 - caida * 0.4, 48.6 - caida, z + sg * 1.8)), 3.6, 1.8, om, extra=-0.3)
        caps(Hd((15.4 - caida * 0.4, 48.6 - caida, z + sg * 1.8)), Hd((13.6 - caida, 47.0 - caida * 1.2, z + sg * 2.8)), 1.8, 1.1, om, extra=-0.3)
    # hocico: arriba la trompa, abajo la mandíbula que se abre
    jp = (23.4, 30.4, 0)
    caps(Hd((24.4, 32.4, 0)), Hd((30.4, 31.6, 0)), 3.8, 3.0, 'hocico', extra=0.6)
    esfera(Hd((31.6, 32.4, 0)), 2.0, 'trufa', extra=0.9)
    if abre > 0.05 or lengua:
        q0, q1 = Hd(_rot_y((24, 29.4, 0), -24 * abre, jp)), Hd(_rot_y((29.0, 29.0, 0), -24 * abre, jp))
        caps(Hd((24.2, 30.2, 0)), Hd((29.0, 29.6, 0)), 2.0, 1.8, 'boca-perro', extra=0.55)
        if lengua:
            caps(Hd((27.4, 29.4, 0)), Hd((30.4, 26.2, 0)), 1.5, 1.4, 'lengua', extra=0.75)
        caps(q0, q1, 2.2, 1.8, 'hocico', extra=0.58)
    else:
        caps(Hd((24, 29.4, 0)), Hd((29.0, 29.0, 0)), 2.2, 1.8, 'hocico', extra=0.58)
    # ojos y "cejas" de color crema: llevan la expresión
    for z in (3.6, -3.6):
        nz = 1 if z > 0 else -1
        nd = 0.55 * sf + 0.83 * nz * cf
        # el giro de la cabeza también cuenta
        m = math.radians(mira)
        nd = 0.75 * math.sin(pf + m) + 0.66 * nz * math.cos(pf + m)
        if nd < 0.0:
            continue
        (X, Y), d = proy(Hd((25.0, 36.6, z * 1.12)))
        (Xc, Yc), _ = proy(Hd((24.2, 40.0, z * 1.1)))
        ry = 2.2
        ce = {'triste': (0.8, -0.6), 'contenta': (-0.5, 0), 'alerta': (-0.8, 0), 'hambre': (0.9, -0.5)}.get(gesto, (0, 0))
        mx, my = mirar if isinstance(mirar, tuple) else (mirar, 0.0)

        def dib(X=X, Y=Y, Xc=Xc, Yc=Yc, nz=nz, ce=ce, mx=mx, my=my):
            if ojos:
                c.elipse((X, Y), 1.9, ry, 'ojo-perro')
                c.elipse((X + 0.3 + mx * 0.6, Y - 0.8 + my * 0.5), 0.65, 0.65, 'brillo')
                if gesto == 'contenta':
                    c.linea([(X - 1.6, Y + 1.0), (X, Y + 0.3), (X + 1.6, Y + 1.0)], 0.8, 'pelaje')
            else:
                c.linea([(X - 1.6, Y + 0.2), (X, Y + 0.8), (X + 1.6, Y + 0.2)], 0.8, 'ojo-perro')
            # la "ceja": la punta de adentro (hacia el hocico) sube o baja
            adentro = 1 if (cf >= 0) else -1
            c.linea([(Xc - 1.8 * adentro, Yc + ce[1]), (Xc + 1.8 * adentro, Yc + ce[0] * -1 + ce[1])], 1.2, 'ceja-perro')
        add(d + 1.2, dib)

    # ---- el pasamontañas en la boca (o cayendo)
    if boca == 'pasamontanas' or suelta is not None:
        (Xm, Ym), dm = proy(Hd((28.0, 28.6, 0)))
        if suelta is not None:
            Xm -= (5 if cf >= 0 else -5) * min(1, suelta)
            Ym += (PISO - 10 - Ym) * min(1, suelta)
        k = 1.0
        add(dm + 1.0, lambda: P.pasamontanas_mano(c, (Xm, Ym - 0.6), '', k))
    # ---- galletitas en el piso, delante del hocico
    if galletitas or migas:
        for i in range(galletitas):
            gx, gz = 31.0 + (i % 2) * 3.6, (-1.6 + (i // 2) * 3.0)
            (X, Y), d = proy((gx, 0.8, gz))
            add(d - 0.5, lambda X=X, Y=Y: (c.elipse((X, Y), 2.8, 1.5, 'galletita'), c.elipse((X - 0.6, Y - 0.2), 0.35, 0.3, 'chispa'), c.elipse((X + 0.8, Y + 0.1), 0.35, 0.3, 'chispa')))
        if migas:
            for (gx, gz) in ((29.6, -1), (34.0, 1.4), (35.6, -2.2), (28.4, 2)):
                (X, Y), d = proy((gx, 0.4, gz))
                add(d - 0.6, lambda X=X, Y=Y: c.elipse((X, Y), 0.5, 0.4, 'miga'))
    for _, _, fn in sorted(prims, key=lambda p: (p[0], p[1])):
        fn()
    return c.imagen(P.materiales(PERRO))


if __name__ == '__main__':
    from PIL import Image
    vistas = [perro(0), perro(45), perro(90), perro(135), perro(-90), perro(-45), perro(0, 2), perro(0, 4),
              perro(0, boca=None, gesto='contenta', lengua=True, abre=0.6), perro(0, boca=None, baja=1, abre=0.5, galletitas=3, gesto='contenta'),
              perro(0, gesto='hambre', mira=40), perro(0, boca=None, suelta=0.6, gesto='alerta')]
    w, h = vistas[0].size
    o = Image.new('RGBA', (w * 6, h * 2), (0x8a, 0x85, 0x7e, 255))
    for i, v in enumerate(vistas):
        o.alpha_composite(v, ((i % 6) * w, (i // 6) * h))
    o.resize((o.width * 2, o.height * 2), Image.NEAREST).save(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'salida', 'perro-prueba.png'))
    print('ok')
