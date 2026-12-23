import Phaser from 'phaser';
import { ANCHO, ESCALA } from '../config';
import { GENTE, PASO_GENTE, sortearPeaton, type DatosPeaton } from '../data/gente';
import { menosMovimiento } from '../systems/preferencias';

/** Cada cuánto se vuelve a fijar si puede salir uno (había dos, o la escena estaba ocupada). */
const MS_REVISAR = 500;

/** Uno que está cruzando la pantalla. */
export interface Peaton {
  datos: DatosPeaton;
  sprite: Phaser.GameObjects.Sprite;
}

interface OpcionesGente {
  /** Línea de los pies, en unidades (el fondo de la vereda: `zonaCaminable.yMin - 1`). */
  yPies: number;
  /** La escena está libre (sin diálogo, pista ni escena automática): puede salir uno nuevo. */
  puedeSalir: () => boolean;
  /** Uno salió de la pantalla (para soltarlo si estaba elegido). */
  alIrse: (peaton: Peaton) => void;
}

/**
 * La gente y los perros que cruzan por el fondo de la vereda (data/gente.ts). Salen de a uno,
 * cada 6 a 15 segundos, hasta dos a la vez y sin repetir al que ya está; cruzan de un borde al
 * otro en un sentido al azar, caminando con su hoja. No son obstáculos ni zonas tocables: la
 * escena pregunta con `tocado` cuando un toque no cayó sobre nada suyo.
 */
export class Gente {
  private enPantalla: Peaton[] = [];

  constructor(
    private readonly escena: Phaser.Scene,
    private readonly opciones: OpcionesGente,
  ) {
    // Solo en desarrollo: ?gente hace salir a uno enseguida; ?gente=peaton-mate, a ese.
    const parametros = import.meta.env.DEV ? new URLSearchParams(location.search) : null;
    const elegido = GENTE.find((p) => p.clave === parametros?.get('gente'));
    const apurado = parametros?.has('gente') ?? false;
    this.programar(apurado ? 500 : undefined, elegido);
  }

  /** El que está debajo de ese punto (píxeles), o null. Gana el de adelante. */
  tocado(x: number, y: number): Peaton | null {
    const debajo = this.enPantalla.filter((p) => p.sprite.getBounds().contains(x, y));
    return debajo.sort((a, b) => b.sprite.depth - a.sprite.depth)[0] ?? null;
  }

  /** Programa la próxima salida; si el elegido (desarrollo) no está en pantalla, sale ese. */
  private programar(ms = entre(PASO_GENTE.msEntre), elegido?: DatosPeaton) {
    this.escena.time.delayedCall(ms, () => this.intentar(elegido));
  }

  private intentar(elegido?: DatosPeaton) {
    // Con Menos movimiento no sale nadie (se revisa cada vez: se puede cambiar en la pausa).
    if (menosMovimiento()) return this.programar();
    if (this.enPantalla.length >= PASO_GENTE.maximo || !this.opciones.puedeSalir()) {
      this.escena.time.delayedCall(MS_REVISAR, () => this.intentar(elegido));
      return;
    }
    const claves = this.enPantalla.map((p) => p.datos.clave);
    const datos = elegido && !claves.includes(elegido.clave) ? elegido : sortearPeaton(claves);
    if (datos) this.cruzar(datos);
    this.programar(undefined, elegido);
  }

  /** Cruza de un borde al otro, en un sentido al azar, caminando con su hoja. */
  private cruzar(datos: DatosPeaton) {
    const haciaDerecha = Math.random() < 0.5;
    // x del centro con el sprite entero fuera de la pantalla.
    const afuera = datos.ancho / 2 + 2;
    const desde = haciaDerecha ? -afuera : ANCHO / ESCALA + afuera;
    const hasta = haciaDerecha ? ANCHO / ESCALA + afuera : -afuera;
    const y = this.opciones.yPies * ESCALA;
    // Miran a la izquierda (los perros) o de frente (la gente): hacia la derecha se espejan.
    const sprite = this.escena.add
      .sprite(Math.round(desde) * ESCALA, y, datos.textura)
      .setOrigin(0.5, 1)
      .setDepth(y)
      .setFlipX(haciaDerecha)
      .play(`${datos.textura}-camina`);
    const peaton: Peaton = { datos, sprite };
    this.enPantalla.push(peaton);

    const pos = { x: desde };
    this.escena.tweens.add({
      targets: pos,
      x: hasta,
      duration: (Math.abs(hasta - desde) / datos.velocidad) * 1000,
      ease: 'Linear',
      // Paso de a una unidad, como todo el pixel art.
      onUpdate: () => sprite.setX(Math.round(pos.x) * ESCALA),
      onComplete: () => {
        this.enPantalla = this.enPantalla.filter((p) => p !== peaton);
        sprite.destroy();
        this.opciones.alIrse(peaton);
      },
    });
  }
}

const entre = ([min, max]: readonly number[]) => min + Math.random() * (max - min);
