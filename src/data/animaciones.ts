/**
 * Hojas de cuadros de public/assets/sprites/anim/ (PNG ya a escala x4, cuadros en fila;
 * el SVG fuente está en assets/sprites/anim/). Cada cuadro deja 3 unidades libres a cada
 * lado y 2 arriba, así que con origen (0.5, 1) los pies quedan donde estaba el sprite base.
 *
 * La clave sigue la convención <sprite base>-<acción>: "nikola-pasamontanas-habla" es la
 * animación de hablar de la textura "nikola-pasamontanas". Así cada escena encuentra la
 * animación que le toca al personaje según su textura actual.
 */

export interface Animacion {
  clave: string;
  /** Tamaño de cada cuadro, en unidades. */
  ancho: number;
  alto: number;
  cuadros: number;
  fps: number;
}

export const ANIMACIONES: Animacion[] = [
  { clave: 'jugador-camina', ancho: 26, alto: 51, cuadros: 4, fps: 7 },
  { clave: 'jugador-habla', ancho: 26, alto: 51, cuadros: 3, fps: 4 },
  // El festejo del final de la plaza: salta con los brazos arriba. Como las hojas -salta, tiene
  // 10 filas libres arriba (y ninguna abajo), así que los pies quedan donde los del cuadro quieto.
  { clave: 'jugador-festeja', ancho: 26, alto: 59, cuadros: 4, fps: 6 },
  // nikola-camina y nikola-pasamontanas-camina salen de scripts/generar-caminar.py, con el
  // mismo movimiento que jugador-camina.
  { clave: 'nikola-camina', ancho: 28, alto: 53, cuadros: 4, fps: 7 },
  { clave: 'nikola-pasamontanas-camina', ancho: 28, alto: 53, cuadros: 4, fps: 7 },
  { clave: 'nikola-habla', ancho: 28, alto: 53, cuadros: 3, fps: 4 },
  { clave: 'nikola-pasamontanas-habla', ancho: 28, alto: 53, cuadros: 3, fps: 4 },
  // Nikola de NPC, después de la misión 1: con el pasamontañas en la mano.
  { clave: 'nikola-mano-camina', ancho: 28, alto: 53, cuadros: 4, fps: 7 },
  { clave: 'nikola-mano-habla', ancho: 28, alto: 53, cuadros: 3, fps: 4 },
  { clave: 'kiosquero-habla', ancho: 24, alto: 25, cuadros: 3, fps: 4 },
  { clave: 'perro-camina', ancho: 32, alto: 17, cuadros: 4, fps: 8 },
  { clave: 'perro-sin-pasamontanas-camina', ancho: 32, alto: 17, cuadros: 4, fps: 8 },
  // Misión 2: Raulo (encargado de Perrier).
  { clave: 'raulo-camina', ancho: 32, alto: 61, cuadros: 4, fps: 7 },
  { clave: 'raulo-habla', ancho: 32, alto: 61, cuadros: 3, fps: 4 },
  // Jota (Exiliado): camina sin balancear los brazos porque sostiene el bajo. Nunca se espeja.
  { clave: 'jota-camina', ancho: 42, alto: 53, cuadros: 4, fps: 7 },
  { clave: 'jota-habla', ancho: 42, alto: 53, cuadros: 3, fps: 4 },
  // Misión 3. Jota, de público en la fila de Vorterix (sin el bajo). Camina recién en la foto
  // del final (hoja de scripts/generar-caminar.py).
  { clave: 'jota-publico-habla', ancho: 26, alto: 53, cuadros: 3, fps: 4 },
  { clave: 'jota-publico-camina', ancho: 26, alto: 53, cuadros: 4, fps: 7 },
  // FAT (Kainoas) y El S (Avtomata). Las hojas -salta tienen 10 filas más arriba para el salto:
  // los pies quedan en la misma línea que en el sprite base. Se usan en bucle en los shows.
  { clave: 'fat-camina', ancho: 32, alto: 57, cuadros: 4, fps: 7 },
  { clave: 'fat-habla', ancho: 32, alto: 57, cuadros: 3, fps: 4 },
  { clave: 'fat-salta', ancho: 32, alto: 65, cuadros: 4, fps: 6 },
  { clave: 'el-s-camina', ancho: 26, alto: 57, cuadros: 4, fps: 7 },
  { clave: 'el-s-habla', ancho: 26, alto: 57, cuadros: 3, fps: 4 },
  { clave: 'el-s-salta', ancho: 26, alto: 65, cuadros: 4, fps: 6 },
  // Yakaré (sonidista de Vorterix) y el patovica, que no camina (solo mueve la cabeza al hablar).
  { clave: 'yakare-camina', ancho: 28, alto: 48, cuadros: 4, fps: 7 },
  { clave: 'yakare-habla', ancho: 28, alto: 48, cuadros: 3, fps: 4 },
  { clave: 'patovica-habla', ancho: 32, alto: 52, cuadros: 3, fps: 4 },
  // Nube, el dueño de Perrier: al hablar mueve la cabeza y señala (hacia la derecha; espejado, a la izquierda).
  { clave: 'nube-camina', ancho: 26, alto: 53, cuadros: 4, fps: 7 },
  { clave: 'nube-habla', ancho: 26, alto: 53, cuadros: 3, fps: 4 },
  // Misión 4. El Peke (Abismal): al hablar cabecea y levanta la mano; salta en el show de Mole Club.
  { clave: 'peke-camina', ancho: 26, alto: 45, cuadros: 4, fps: 7 },
  { clave: 'peke-habla', ancho: 26, alto: 45, cuadros: 3, fps: 4 },
  { clave: 'peke-salta', ancho: 26, alto: 53, cuadros: 4, fps: 6 },
  // El encargado de Mole Club no camina: al hablar asiente y abre las manos.
  { clave: 'encargado-mole-habla', ancho: 28, alto: 46, cuadros: 3, fps: 4 },
  // Loquillo, el amigo de la plaza: al hablar cabecea y levanta el puño.
  { clave: 'loquillo-camina', ancho: 26, alto: 51, cuadros: 4, fps: 7 },
  { clave: 'loquillo-habla', ancho: 26, alto: 51, cuadros: 3, fps: 4 },
  // Los skaters de fondo de la plaza: la escena elige el cuadro (data/plaza.ts), no se animan solos.
  { clave: 'skater-a-anda', ancho: 12, alto: 21, cuadros: 4, fps: 4 },
  { clave: 'skater-b-anda', ancho: 12, alto: 21, cuadros: 4, fps: 4 },
];
