"""Rediseño 2.0: vistas en diagonal (3/4) para caminar en profundidad.
'frente' = mirando hacia adelante y a la derecha (45°); 'espalda' = hacia atrás y a la derecha (135°).
Hacia la izquierda se espejan. El cuerpo se proyecta desde el frente y el perfil (cada altura del
torso es una elipse: ancho del frente, profundidad del perfil); la cabeza gira como una esfera."""
import os
import math
from rig2 import Lienzo, punta
import personajes2 as P


def extremos(poly, y):
    xs = []
    n = len(poly)
    for i in range(n):
        (x0, y0), (x1, y1) = poly[i], poly[(i + 1) % n]
        if (y0 <= y < y1) or (y1 <= y < y0):
            xs.append(x0 + (y - y0) * (x1 - x0) / (y1 - y0))
    return (min(xs), max(xs)) if xs else None


def cejas_34(c, gesto, y0=21.3):
    di, do = P.CEJAS.get(gesto, (0, 0))
    c.poligono([(-2.4, y0 + 0.2 + do), (2.8, y0 + di), (2.8, y0 + 1.3 + di), (-2.4, y0 + 1.4 + do)], 'ceja')
    c.poligono([(5.4, y0 + di), (9.0, y0 + 0.4 + do), (9.0, y0 + 1.5 + do), (5.4, y0 + 1.3 + di)], 'ceja')


def boca_34(c, boca, y=33.2, x0=2.8, x1=7.6):
    xm = (x0 + x1) / 2
    if boca == 'abierta':
        c.elipse((xm, y + 0.4), (x1 - x0) / 2 * 0.95, 1.9, 'boca')
        c.poligono([(x0 + 0.8, y - 1.0), (x1 - 0.8, y - 1.0), (x1 - 1, y - 0.3), (x0 + 1, y - 0.3)], 'diente')
    elif boca == 'o':
        c.elipse((xm, y + 0.3), 1.1, 1.6, 'boca')
    elif boca == 'sonrisa':
        c.linea([(x0 - 0.6, y - 0.8), (x0 + 1.2, y + 0.4), (x1 - 1.0, y + 0.4), (x1 + 0.2, y - 0.6)], 1.0, 'boca')
    elif boca == 'enojo':
        c.linea([(x0, y + 0.6), (xm, y), (x1, y + 0.5)], 1.0, 'boca')
    else:
        c.linea([(x0, y), (x1, y - 0.2)], 1.0, 'boca')
        c.linea([(xm - 1.2, y + 1.3), (xm + 1.2, y + 1.2)], 0.8, 'labio')


def cara_34_frente(c, quien, gesto='neutra', boca='neutra', abiertos=True):
    """Tres cuartos de frente, mirando hacia adelante y a la derecha."""
    if quien == 'raulo':
        import raulo
        return raulo.frente_34(c, gesto, boca, abiertos)
    nk = quien == 'nikola'
    if nk and P.ACC == 'puesto':
        c.capsula((1, 35), (1, 38), 3.8, 4.0, 'piel#cuello')
        P.pasamontanas(c, '34f', 0.0, abiertos, boca, gesto)
        return
    c.capsula((1, 35), (1, 38 if nk else 41), 3.8, 4.0, 'piel#cuello')
    c.elipse((-0.6, 21), 10.6, 10.5, 'piel#craneo')
    c.poligono([(-9, 21), (10.4, 19), (11, 26), (10.2, 30), (8.6, 34), (5.6, 37.6), (2, 39), (-2.4, 38), (-6, 35), (-8.4, 30)], 'piel')
    c.elipse((-7.2, 26.5), 1.7, 3.0, 'piel#oreja')
    c.linea([(-7.4, 25), (-7.8, 27), (-7.2, 28.4)], 0.7, 'fosa')
    c.poligono([(8.4, 23.6), (11.8, 29.4), (10.4, 30.8), (8.4, 30.4)], 'piel#nariz')
    c.poligono([(7.6, 25), (8.8, 29.8), (7.8, 30.8), (6.8, 30.2)], 'nariz')
    c.elipse((9.4, 30.3), 0.45, 0.4, 'fosa')
    if nk:
        c.poligono([(-6.8, 26), (-6.6, 31), (-4.8, 36.4), (-1.6, 40.4), (3, 42.6), (7, 41.4), (9.6, 37.4), (10.6, 32), (10.6, 30),
                    (8.6, 31.4), (5.4, 31.6), (3, 31.2), (1, 31.6), (-2.4, 31), (-5, 29)], 'barba')
        c.poligono([(2.2, 33.4), (8.6, 33), (9.4, 36.8), (7.4, 40.8), (4, 41.4), (2.4, 38.2)], 'barba-osc')
        c.poligono([(1.6, 32.6), (4.4, 31), (7, 31.2), (9.8, 31.8), (10.4, 33.2), (8.4, 33.8), (5, 33.4), (2.4, 34.2)], 'bigote')
        for (x0, y0, x1, y1) in [(-5.6, 31, -4.6, 35.6), (-2.6, 36.4, -1.6, 39.6)]:
            c.linea([(x0, y0), (x1, y1)], 0.7, 'barba-brillo')
        if boca == 'neutra':
            c.linea([(4.0, 35.0), (8.2, 34.8)], 0.9, 'boca')
        else:
            boca_34(c, boca, y=35.0, x0=3.4, x1=8.4)
        for gota in ([(-2.8, 22.6), (3.4, 22.4), (3.2, 25.8), (1.8, 28.4), (-0.4, 28.8), (-2.4, 27.6), (-2.8, 25)],
                     [(5.4, 22.4), (9.6, 22.4), (9.4, 25.8), (8.6, 28.2), (6.8, 28.4), (5.6, 26.6)]):
            cx = sum(p[0] for p in gota) / len(gota)
            c.poligono([(x + (0.5 if x > cx else -0.5), y + (0.5 if y > 25 else -0.4)) for x, y in gota], 'marco')
            c.poligono(gota, 'lente')
            c.poligono([(x, max(y, 26)) for x, y in gota], 'lente-baja')
        c.linea([(-1.4, 23.4), (0.2, 24.2)], 0.7, 'reflejo')
        c.linea([(6.2, 23.4), (7.4, 24.2)], 0.7, 'reflejo')
        c.linea([(3.4, 23.2), (5.4, 23.2)], 0.6, 'marco')
        c.linea([(-2.8, 22.8), (-7.0, 24.0)], 0.6, 'marco')
        cejas_34(c, gesto, 19.6)
        c.poligono([(-7.2, 24), (-10.4, 26), (-10.8, 17.6), (-7.6, 17.6)], 'canas')
        c.poligono([(-10.4, 26), (-11.2, 16), (-8, 10), (-2.6, 7), (3.6, 6.6), (8.4, 8.4), (10.6, 12.4), (8.6, 13.4), (5, 13),
                    (1, 13.4), (-2.6, 13), (-6, 14.6), (-7.6, 18), (-8.2, 22)], 'pelo')
        for (x0, y0, x1, y1) in [(-7, 10.4, -2.4, 8.2), (0.6, 8.0, 6.6, 9.6), (-4.6, 12.0, 0.4, 10.6)]:
            c.linea([(x0, y0), (x1, y1)], 0.7, 'pelo-brillo')
        c.linea([(9.6, 9.4), (11.8, 8.2)], 0.8, 'pelo')
        return
    if quien in ('jota', 'nube'):
        import importlib
        return importlib.import_module(quien).frente_34(c, gesto, boca, abiertos)
    if abiertos:
        c.elipse((0.4, 25.6), 2.3, 1.6, 'ojo-b')
        c.elipse((1.1, 25.8), 1.15, 1.3, 'iris')
        c.elipse((0.6, 25.2), 0.35, 0.35, 'brillo')
        c.linea([(-2.2, 24.2), (0.4, 23.6), (2.8, 24.2)], 0.9, 'parpado')
        c.elipse((7.4, 25.6), 1.5, 1.5, 'ojo-b')
        c.elipse((7.9, 25.8), 0.85, 1.2, 'iris')
        c.linea([(5.8, 24.2), (7.4, 23.6), (9.0, 24.4)], 0.9, 'parpado')
    else:
        c.linea([(-2, 25.8), (0.4, 26.4), (2.8, 25.8)], 0.9, 'parpado')
        c.linea([(6, 25.8), (7.4, 26.2), (8.8, 25.8)], 0.9, 'parpado')
    cejas_34(c, gesto)
    boca_34(c, boca)
    c.elipse((-3.0, 30.2), 1.6, 0.9, 'rubor')
    c.elipse((9.0, 31.4), 0.9, 0.8, 'rubor')
    c.poligono([(-10.6, 26), (-11.4, 16), (-7, 11), (0, 9.6), (6, 10.4), (10, 13.4), (11.2, 18.4), (9.6, 16.8), (6, 15.8),
                (2.6, 15.4), (0.4, 17.4), (-3, 16.6), (-5.6, 18.8), (-7.6, 23.6)], 'pelo')
    c.poligono([(-8.4, 18), (-12, 30), (-11.8, 40), (-10.6, 45), (-8.6, 43), (-7.4, 36), (-6.6, 30), (-6, 22)], 'pelo#lado')
    c.poligono([(10.6, 17), (11.8, 26), (11.4, 36), (10.2, 40), (10.4, 30), (9.8, 22)], 'pelo#lejos')
    for (x0, y0, x1, y1) in [(-6, 13.4, -1, 11.4), (2, 11.4, 7, 12.8), (-10.4, 24, -10.6, 36)]:
        c.linea([(x0, y0), (x1, y1)], 0.7, 'pelo-brillo')


def cara_34_espalda(c, quien):
    """Tres cuartos de espalda, yéndose hacia atrás y a la derecha: se ve la nuca y un poco de la mejilla."""
    if quien == 'raulo':
        import raulo
        return raulo.espalda_34(c)
    nk = quien == 'nikola'
    if nk and P.ACC == 'puesto':
        P.pasamontanas(c, '34e')
        return
    c.capsula((-1, 35), (-1, 38 if nk else 41), 3.8, 4.0, 'piel#cuello')
    c.elipse((0, 21), 10.6, 10.5, 'piel#craneo')
    c.poligono([(6, 24), (10.6, 24), (11.2, 28), (10.2, 33), (7.6, 37), (5, 36)], 'piel')
    oreja = lambda: (c.elipse((7.4, 26.6), 1.8, 3.0, 'piel#oreja'), c.linea([(7.6, 25), (8.0, 27), (7.4, 28.4)], 0.7, 'fosa'))
    if nk:
        c.poligono([(8.6, 29), (10.8, 29.4), (10.8, 34), (9.4, 39.4), (6.6, 41.6), (4.6, 40.4), (6.6, 36), (8.2, 32.6)], 'barba')
        c.linea([(10.8, 23.6), (8.4, 24.4)], 0.6, 'marco')
        c.elipse((0.2, 20.6), 10.9, 11.0, 'pelo')
        c.elipse((-0.4, 13.4), 9.0, 6.6, 'pelo#volumen')
        c.poligono([(6.6, 21), (9.4, 20.4), (9.6, 25), (8.2, 26.6)], 'canas')
        c.poligono([(-9, 26), (6.4, 26), (5.4, 33.4), (0, 35.2), (-6.6, 33.4)], 'pelo#nuca')
        c.poligono([(4.6, 27), (6.6, 26.6), (5.6, 33), (4, 33.6)], 'canas#nuca')
        oreja()
        c.poligono([(-8, 25), (-10.6, 20), (-9.6, 28), (-6, 31)], 'canas#2')
        for (x0, y0, x1, y1) in [(-6, 9.6, -1, 7.6), (1.4, 7.8, 5.6, 9.8), (-4, 14, 0, 12.6)]:
            c.linea([(x0, y0), (x1, y1)], 0.7, 'pelo-brillo')
        return
    oreja()
    if quien in ('jota', 'nube'):
        import importlib
        return importlib.import_module(quien).espalda_34(c)
    c.elipse((-0.6, 21), 11.0, 11.2, 'pelo')
    # la coronilla y la sien tapadas hasta arriba de la oreja: que no se vea la piel del cráneo
    c.poligono([(-2, 9.6), (4, 9.8), (8.6, 12.4), (10.8, 16.6), (11.4, 21), (10.6, 24.2), (8.6, 23.6), (6.2, 23.2), (3, 18)], 'pelo#sien')
    c.poligono([(-11.6, 22), (7.4, 22), (8.8, 34), (8.2, 45), (4, 49.4), (-7, 49.4), (-11.4, 45), (-12.2, 34)], 'pelo')
    for (x0, y0, x1, y1) in [(-5, 13, 0, 11.6), (-7, 20, -7.6, 43), (1, 22, 1.4, 46), (6, 26, 6.4, 42)]:
        c.linea([(x0, y0), (x1, y1)], 0.7, 'pelo-brillo')


def diagonal(quien, cuadro=0, hacia='frente', gesto='neutra', boca='neutra', abiertos=True, S=2, izq=False):
    F = P.FORMAS[quien]
    nk = quien in P.BARBUDOS
    th = math.radians(45 if hacia == 'frente' else 135)
    co, si = math.cos(th), math.sin(th)
    proj = lambda X, Z: X * co + Z * si
    prof = lambda X, Z: -X * si + Z * co
    fase = (cuadro - 1) * 2 * math.pi / 6 if cuadro else None
    rb, ra, rm = F['brazo']
    r0, r1, r2 = F['pierna']
    l_muslo, l_brazo, l_pierna, l_ante = F['largo'][2], F['largo'][0], 18, F['largo'][1]

    YMAX = min(max(p[1] for p in F['torso']), max(p[1] for p in F['torso_perfil'])) - 0.4

    def armar(dy):
        c = Lienzo(S, w=P.ancho_lienzo(quien), h=118 + F.get('extra', 0), margen=6 + F.get('extra', 0))
        c.plano = P.PLANOS
        c.alto = F.get('alto', 1.0)
        c.espejo = izq
        con_bajo = quien == 'jota' and P.ACC == 'bajo'
        pies = []
        Y = lambda y: y + dy
        # el bajo: si se dibuja espejado, se le da vuelta el X para que siga en su lado (diestro)
        sx = -1 if izq else 1
        pr_bajo = lambda p: (proj(p[0] * sx, p[2]), Y(p[1]))

        def seccion(y, ancho=None):
            y = min(max(y, 40.0), YMAX)
            a = ancho if ancho is not None else extremos(F['torso'], y)[1]
            zb, zf = extremos(F['torso_perfil'], y)
            zc, b = (zf + zb) / 2, (zf - zb) / 2
            mitad = math.sqrt((a * co) ** 2 + (b * si) ** 2)
            return zc * si - mitad, zc * si + mitad, zf, zb

        def banda(y0, y1, pieza, ancho=None):
            ys = [y0 + i * 0.5 for i in range(int((y1 - y0) / 0.5) + 1)]
            izq, der = [], []
            for y in ys:
                l, r, _, _ = seccion(y, ancho)
                izq.append((l, Y(y)))
                der.append((r, Y(y)))
            c.poligono(izq + der[::-1], pieza)

        def pierna(X, f, atras):
            suf = '-atras' if atras else ''
            if f is None:
                a, dobla = 0, 3
            else:
                a = 25 * math.sin(f)
                dobla = 5 + 34 * max(0, math.cos(f))
            y0 = Y(F['cadera_y'])
            rod_y, rod_z = y0 + l_muslo * math.cos(math.radians(a)), l_muslo * math.sin(math.radians(a))
            tob_y = rod_y + l_pierna * math.cos(math.radians(a - dobla))
            tob_z = rod_z + l_pierna * math.sin(math.radians(a - dobla))
            c.capsula((proj(X, 0), y0), (proj(X, rod_z), rod_y), r0, r1, 'jean' + suf + '#m')
            c.capsula((proj(X, rod_z), rod_y), (proj(X, tob_z), tob_y), r1, r2, 'jean' + suf + '#p')
            if quien == 'jugador' and hacia == 'frente':
                P.rodilla_rota(c, proj(X, rod_z + r1 * 0.7), rod_y + 0.6, 2.0, suf)
            w = r2 + 1.2
            talon = [proj(X + d, tob_z - 3.4) for d in (-w, w)]
            punta_ = [proj(X + d, tob_z + 8.0) for d in (-w, w)]
            xs_t, xs_p = sorted(talon), sorted(punta_)
            xa = proj(X, tob_z)
            yt = tob_y
            c.poligono([(min(xs_t), yt - 2.4), (xa + 2.4, yt - 2), (max(xs_p) - 1, yt + 1.6), (max(xs_p), yt + 5), (min(xs_t), yt + 5)], 'zapa' + suf)
            c.poligono([(min(xs_t), yt + 5), (max(xs_p), yt + 5), (max(xs_p), yt + 6), (min(xs_t), yt + 6)], 'suela' + suf)
            pies.append(yt + 6)

        def brazo(X, f, atras):
            suf = '-atras' if atras else ''
            if f is None:
                a, dobla = 2, 10
            else:
                a = -24 * math.sin(f)
                dobla = 10 + 22 * max(0, -math.sin(f))
            hy = Y(F['hombro_y'])
            Xb = X * 1.08
            codo_y, codo_z = hy + l_brazo * math.cos(math.radians(a)), l_brazo * math.sin(math.radians(a))
            mun_y = codo_y + l_ante * math.cos(math.radians(a + dobla))
            mun_z = codo_z + l_ante * math.sin(math.radians(a + dobla))
            mano_y = mun_y + 2.2 * math.cos(math.radians(a + dobla))
            mano_z = mun_z + 2.2 * math.sin(math.radians(a + dobla))
            hom_p = (proj(Xb, 0), hy + (0 if nk else 2.4))
            codo_p, mun_p, mano_p = (proj(Xb, codo_z), codo_y), (proj(Xb, mun_z), mun_y), (proj(Xb, mano_z), mano_y)
            if con_bajo:
                import bajo
                # cada brazo va a la mano del bajo que queda de su lado
                objetivo = bajo.mano_izquierda(13.0) if (X > 0) == (sx > 0) else bajo.mano_derecha()
                if hacia == 'frente':
                    mano_p = pr_bajo(objetivo)
                    cands = [bajo.ik(hom_p, mano_p, l_brazo, l_ante + 2.2, s_) for s_ in (1, -1)]
                    lado = 1 if proj(Xb, 0) > 0 else -1
                    mastil_ = objetivo is bajo.mano_izquierda.__call__ if False else (objetivo == bajo.mano_izquierda(13.0))
                    codo_p = max(cands, key=(lambda p: p[1]) if mastil_ else (lambda p: p[0] * lado + p[1] * 0.3))
                    k_ = l_ante / (l_ante + 2.2)
                    mun_p = (codo_p[0] + (mano_p[0] - codo_p[0]) * k_, codo_p[1] + (mano_p[1] - codo_p[1]) * k_)
                else:
                    codo_p = (hom_p[0] + (1.4 if proj(Xb, 0) > 0 else -1.4), hy + l_brazo * 0.9)
            c.capsula(hom_p, codo_p, rb, ra, 'piel' + suf + '#b')
            atras_tapa = con_bajo and hacia != 'frente'
            if not atras_tapa:
                c.capsula(codo_p, mun_p, ra, rm, 'piel' + suf + '#a')
            if quien == 'jugador' and X < 0 and hacia == 'frente':
                P.tatuaje(c, (proj(Xb, codo_z), codo_y), (proj(Xb, mun_z), mun_y), suf)
            if not atras_tapa:
                c.elipse(mano_p, F['mano'] * 0.9, F['mano'] * 0.95, 'piel' + suf + '#m')
            if nk and P.ACC == 'mano' and X < 0:
                P.pasamontanas_mano(c, (proj(Xb, mano_z), mano_y + 0.2), suf)
                c.elipse((proj(Xb, mano_z), mano_y), F['mano'] * 0.9, F['mano'] * 0.95, 'piel' + suf + '#agarra')
            m_y, m_z = hy + 6.5 * math.cos(math.radians(a)), 6.5 * math.sin(math.radians(a))
            if nk:
                c.capsula((proj(Xb * 0.96, 0), hy), (proj(Xb, m_z), m_y), rb + 0.5, rb + 0.5, 'remera' + suf + '#m')
            else:
                x0, x1 = proj(Xb * 0.96, 0), proj(Xb, m_z)
                c.poligono([(x0 - rb - 0.6, hy - 0.4), (x0 + rb + 0.4, hy - 0.8), (x1 + rb + 0.5, m_y), (x1 - rb - 0.5, m_y)], 'remera' + suf + '#m')
                if quien in ('jota', 'nube'):
                    c.capsula((proj(Xb * 0.98, 0), hy + 0.6), codo_p, rb + 0.9, ra + 0.8, 'chaleco' + suf + '#mb')
                    if not atras_tapa:
                        c.capsula(codo_p, mun_p, ra + 0.8, rm + 0.9, 'chaleco' + suf + '#ma')


        hx, cx = F['hombro'], F['caderas']
        f_lejos = None if fase is None else fase + math.pi
        if not nk and hacia == 'frente' and quien != 'nube':
            c.dy = dy
            c.k, c.piv, c.kx = P.CABEZA, (0, 40), P.ANCHO_CABEZA
            c.poligono([(-11, 15), (2, 11), (-12.6, 30), (-12.2, 45), (-6, 49), (-1, 47), (-3.6, 36), (-1, 26)], 'pelo#atras')
            c.k, c.piv, c.kx = 1.0, (0, 0), 1.0
            c.dy = 0
        # lo de atrás: el lado izquierdo del personaje (X > 0) queda lejos cuando mira a la derecha
        brazo(hx, f_lejos, True)
        pierna(cx, f_lejos, True)
        if con_bajo and hacia != 'frente':
            import bajo
            bajo.dibujar(c, pr_bajo, -1.0, solo_puntas=True)
        # torso, cadera y cinto
        banda(39, 67.4, 'remera')
        if not nk:
            banda(39.4, 65.6, 'chaleco', None)
            if hacia == 'frente':
                tira = []
                for y in range(40, 66):
                    _, _, zf, _ = seccion(y)
                    tira.append(((proj(-3.2, zf), Y(y)), (proj(3.2, zf), Y(y))))
                c.poligono([p[0] for p in tira] + [p[1] for p in tira][::-1], 'remera#tira')
                _, _, zf, _ = seccion(48)
                if quien == 'nube':
                    import nube
                    nube.estampa(c, proj(0, zf), Y(49.4), 0.8)
                elif quien == 'jota':
                    x0 = proj(0, zf)
                    c.poligono([(x0, Y(46.2)), (x0 + 1.8, Y(48.6)), (x0, Y(51.0)), (x0 - 1.8, Y(48.6))], 'parche-b')
                    c.poligono([(x0, Y(47.4)), (x0 + 0.8, Y(48.6)), (x0, Y(49.8)), (x0 - 0.8, Y(48.6))], 'parche-n')
                    for yb in (47, 53, 59):
                        _, _, zb, _ = seccion(yb)
                        c.elipse((proj(-4.2, zb), Y(yb)), 0.55, 0.6, 'boton')
                        c.elipse((proj(4.2, zb), Y(yb)), 0.55, 0.6, 'boton')
                else:
                  c.elipse((proj(0, zf), Y(48.4)), 2.4, 2.2, 'parche-b')
                  c.elipse((proj(-0.9, zf), Y(48.2)), 0.55, 0.6, 'parche-n')
                  c.elipse((proj(0.9, zf), Y(48.2)), 0.55, 0.6, 'parche-n')
                  c.poligono([(proj(-1.3, zf), Y(50.2)), (proj(1.3, zf), Y(50.2)), (proj(1.0, zf), Y(51.6)), (proj(-1.0, zf), Y(51.6))], 'parche-b')
                  c.linea([(proj(-0.4, zf), Y(50.6)), (proj(-0.4, zf), Y(51.4))], 0.3, 'parche-n')
                  c.linea([(proj(0.4, zf), Y(50.6)), (proj(0.4, zf), Y(51.4))], 0.3, 'parche-n')
                  _, _, zf, _ = seccion(50)
                  c.poligono([(proj(-9.4, zf - 2), Y(49)), (proj(-6.4, zf - 1), Y(49)), (proj(-6.4, zf - 1), Y(52)), (proj(-9.4, zf - 2), Y(52))], 'parche-r')
            else:
                pass  # el parche de la espalda no se ve bien en escorzo: solo en la vista de espalda
        banda(64.6, 67.2, 'cinto', F['caderas'] * 2)
        banda(66, 72, 'jean', F['caderas'] * 2)
        pierna(-cx, fase, False)
        if con_bajo:
            import bajo
            if hacia == 'frente':
                bajo.correa(c, pr_bajo)
                bajo.dibujar(c, pr_bajo, 0.7)
            else:
                _, _, _, zb = seccion(44)
                a_ = (proj(10.4 * sx, zb + 1), Y(42.6))
                b_ = (proj(-9.6 * sx, zb + 1), Y(64.4))
                c.linea([a_, b_], 1.8, 'correa')
        c.dy = dy
        c.k, c.piv, c.kx = P.CABEZA, (0, 40), (P.ancho_cabeza(quien) + F.get('fondo_cabeza', 1.0)) / 2
        if hacia == 'frente':
            cara_34_frente(c, quien, gesto, boca, abiertos)
        else:
            cara_34_espalda(c, quien)
        c.k, c.piv, c.kx = 1.0, (0, 0), 1.0
        c.dy = 0
        if nk:
            # el cuello de la remera tapa la nuca
            _, _, _, zb = seccion(40)
            c.poligono([(-6.8, Y(36.0)), (3.0, Y(35.6)), (5.8, Y(42.6)), (-7.8, Y(42.8))] if hacia != 'frente' else
                       [(proj(-6, -6), Y(37)), (proj(-2, -7), Y(36.6)), (proj(-2, -7), Y(41)), (proj(-7, -6), Y(41))], 'remera#cuello')
        brazo(-hx, fase, False)
        return c, max(pies)

    c, pie = armar(0)
    if abs(pie - P.PISO) > 0.3:
        c, _ = armar(P.PISO - pie)
    return c.imagen(P.materiales(P.paleta(quien)))


if __name__ == '__main__':
    from PIL import Image
    cs = []
    for q in ('nikola', 'jugador'):
        cs += [diagonal(q), diagonal(q, hacia='espalda'), diagonal(q, 2), diagonal(q, 5, hacia='espalda')]
    w, h = cs[0].size
    im = Image.new('RGBA', (w * 4, h * 2), (0x8a, 0x85, 0x7e, 255))
    for i, q in enumerate(cs):
        im.alpha_composite(q, ((i % 4) * w, (i // 4) * h))
    im.resize((im.width * 2, im.height * 2), Image.NEAREST).save(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'salida', 'diag.png'))
    print('ok')
