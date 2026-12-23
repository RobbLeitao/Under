"""Tableros de Nikola con el pasamontañas: puesto (hoja, ojos, direcciones) y en la mano (hoja, direcciones)."""
import os
import personajes2 as P
import rediseno2_canvas as R
import profundidad_canvas as T
import ojos_canvas as O

CANVAS = os.environ.get('UNDER_CANVAS', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'salida'))
DESC_P = ('Nikola con el pasamontañas puesto, como queda después de la misión 1: lana negra que tapa la cabeza, el pelo y la barba, '
          'con la rendija de los ojos y el agujero de la boca. Sin anteojos: se le ven los ojos, así que el gesto lo hacen los párpados.')
DESC_M = ('Nikola con el pasamontañas en la mano, como NPC después de la misión 1: lo lleva colgando de la mano derecha, '
          'agarrado de arriba, con la rendija de los ojos a la vista. El resto, igual que Nikola.')

if __name__ == '__main__':
    P.ACC = 'puesto'
    open(f'{CANVAS}/R2-nikola-pasamontanas.dc.html', 'w').write(R.hoja('nikola', 'Nikola con el pasamontañas puesto', DESC_P))
    open(f'{CANVAS}/R2-nikola-pasamontanas-ojos.dc.html', 'w').write(O.tablero('nikola', 'Nikola con pasamontañas'))
    open(f'{CANVAS}/R2-nikola-pasamontanas-direcciones.dc.html', 'w').write(T.tablero('nikola', 'Nikola con pasamontañas'))
    P.ACC = 'mano'
    open(f'{CANVAS}/R2-nikola-mano.dc.html', 'w').write(R.hoja('nikola', 'Nikola con el pasamontañas en la mano', DESC_M))
    open(f'{CANVAS}/R2-nikola-mano-direcciones.dc.html', 'w').write(T.tablero('nikola', 'Nikola con el pasamontañas en la mano'))
    P.ACC = None
    print('ok')
