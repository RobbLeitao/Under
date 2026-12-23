"""Tableros de Raulo con la plantilla: hoja, ojos y 8 direcciones."""
import os
import rediseno2_canvas as R
import profundidad_canvas as T
import ojos_canvas as O

CANVAS = os.environ.get('UNDER_CANVAS', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'salida'))
DESC = ('El encargado de Perrier, el más alto del juego (casi 2 m) y grandote. Cresta canosa parada, costados rapados, párpados pesados, '
        'barba oscura y tupida con canas en el mentón, remera negra, jean y borcegos. Tranquilo y seco: el gesto de siempre es el de los párpados a media asta.')

if __name__ == '__main__':
    open(f'{CANVAS}/R2-raulo.dc.html', 'w').write(R.hoja('raulo', 'Raulo', DESC))
    open(f'{CANVAS}/R2-raulo-ojos.dc.html', 'w').write(O.tablero('raulo', 'Raulo'))
    open(f'{CANVAS}/R2-raulo-direcciones.dc.html', 'w').write(T.tablero('raulo', 'Raulo'))
    print('ok')
