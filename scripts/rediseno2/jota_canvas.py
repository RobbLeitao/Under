"""Tableros de Jota con la plantilla: hoja, ojos y 8 direcciones (primero sin el bajo)."""
import os
import rediseno2_canvas as R
import profundidad_canvas as T
import ojos_canvas as O

CANVAS = os.environ.get('UNDER_CANVAS', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'salida'))
DESC = ('El bajista de Exiliado, estatura media. Pelo castaño ondulado por debajo de los hombros con raya al medio, barba tupida, '
        'campera de jean negra de manga larga con botones, remera negra con estampa, jean y botas. Esta primera hoja es sin el bajo '
        '(como en la fila de Vorterix); el bajo va en la próxima.')

DESC_B = ('Jota con su bajo: cuerpo oscuro con golpeador carey, mástil hacia su izquierda y correa al hombro. La mano derecha pulsa '
          'las cuerdas y la izquierda agarra el mástil; al caminar no balancea los brazos. Es diestro: hacia la izquierda se dibuja '
          'aparte, sin espejar, para que el bajo no cambie de mano.')

if __name__ == '__main__':
    open(f'{CANVAS}/R2-jota.dc.html', 'w').write(R.hoja('jota', 'Jota', DESC))
    open(f'{CANVAS}/R2-jota-ojos.dc.html', 'w').write(O.tablero('jota', 'Jota'))
    open(f'{CANVAS}/R2-jota-direcciones.dc.html', 'w').write(T.tablero('jota', 'Jota'))
    import personajes2 as P
    P.ACC = 'bajo'
    open(f'{CANVAS}/R2-jota-bajo.dc.html', 'w').write(R.hoja('jota', 'Jota con el bajo', DESC_B))
    open(f'{CANVAS}/R2-jota-bajo-direcciones.dc.html', 'w').write(T.tablero('jota', 'Jota con el bajo'))
    P.ACC = None
    print('ok')
