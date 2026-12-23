"""Tableros de Nube con la plantilla: hoja, ojos y 8 direcciones."""
import os
import rediseno2_canvas as R
import profundidad_canvas as T
import ojos_canvas as O

CANVAS = os.environ.get('UNDER_CANVAS', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'salida'))
DESC = ('El dueño de Vinoteca Perrier. Medio alto y flaco, con sombrero de paja de cinta negra, pelo largo atado en una cola, '
        'anteojos de marco grueso, saco claro de manga larga, remera negra con una estampa de colores (genérica), jean y zapatos marrones. '
        'Habla como un viejo y tiene cara de pocos amigos.')

if __name__ == '__main__':
    open(f'{CANVAS}/R2-nube.dc.html', 'w').write(R.hoja('nube', 'Nube', DESC))
    open(f'{CANVAS}/R2-nube-ojos.dc.html', 'w').write(O.tablero('nube', 'Nube'))
    open(f'{CANVAS}/R2-nube-direcciones.dc.html', 'w').write(T.tablero('nube', 'Nube'))
    print('ok')
