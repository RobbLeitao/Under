import Phaser from 'phaser';
import { ANCHO, ESCALA } from '../config';
import type { Lado } from '../data/escenas';

/** Lo que hace falta para mover un vehículo por la calle (data/transito.ts, data/nube.ts). */
export interface FormaVehiculo {
  /** Dos cuadros mirando a la izquierda; `derecha`, si la hay, para ir hacia la derecha sin espejar. */
  texturas: { izquierda: readonly [string, string]; derecha?: readonly [string, string] };
  ancho: number;
  /** Unidades por segundo. */
  velocidad: number;
  msCuadro: number;
  /** Línea donde se apoyan las ruedas: tapa todo lo que está en la vereda. */
  yRuedas: number;
}

/**
 * Un vehículo de la calle: anda con las ruedas en `yRuedas`, alternando sus dos cuadros
 * mientras se mueve. Va por delante de todo lo de la vereda y no se puede tocar (no es
 * interactivo: los toques pasan de largo).
 */
export class Vehiculo {
  readonly sprite: Phaser.GameObjects.Image;
  private ruedas?: Phaser.Time.TimerEvent;
  private cuadro = 0;
  private texturasActuales: readonly [string, string];
  /** Los cuadros de esta pasada (los de la forma, o pintados de otro color). */
  private texturas: FormaVehiculo['texturas'];

  constructor(
    protected readonly escena: Phaser.Scene,
    protected readonly forma: FormaVehiculo,
  ) {
    this.texturas = forma.texturas;
    this.texturasActuales = forma.texturas.izquierda;
    this.sprite = escena.add
      .image(0, forma.yRuedas * ESCALA, this.texturasActuales[0])
      .setOrigin(0, 1)
      .setDepth(forma.yRuedas * ESCALA)
      .setVisible(false);
  }

  /** x del borde izquierdo (unidades) con el vehículo entero fuera de la pantalla, del lado indicado. */
  afuera(lado: Lado) {
    return lado === 'izquierda' ? -this.forma.ancho - 2 : ANCHO / ESCALA + 2;
  }

  /** Cuánto tarda en ir de una x a otra a su velocidad (ms). */
  duracion(desde: number, hasta: number) {
    return (Math.abs(hasta - desde) / this.forma.velocidad) * 1000;
  }

  /**
   * Anda de `desde` a `hasta` (x del borde izquierdo, en unidades), en `ms` (por defecto, a su
   * velocidad). Mira a la izquierda: hacia la derecha usa sus cuadros de la derecha o se espeja.
   * Las ruedas giran mientras anda.
   */
  andar(desde: number, hasta: number, ease = 'Linear', ms = this.duracion(desde, hasta)): Promise<void> {
    const s = this.sprite;
    const derecha = hasta > desde;
    const propias = derecha ? this.texturas.derecha : undefined;
    this.texturasActuales = propias ?? this.texturas.izquierda;
    s.setVisible(true)
      .setFlipX(derecha && !propias)
      .setTexture(this.texturasActuales[this.cuadro])
      .setX(Math.round(desde) * ESCALA);
    this.ruedas?.remove();
    this.ruedas = this.escena.time.addEvent({
      delay: this.forma.msCuadro,
      loop: true,
      callback: () => {
        this.cuadro = 1 - this.cuadro;
        s.setTexture(this.texturasActuales[this.cuadro]);
      },
    });
    const pos = { x: desde * ESCALA };
    return new Promise((resolver) =>
      this.escena.tweens.add({
        targets: pos,
        x: hasta * ESCALA,
        duration: ms,
        ease,
        onUpdate: () => s.setX(Math.round(pos.x / ESCALA) * ESCALA),
        onComplete: () => {
          this.frenarRuedas();
          resolver();
        },
      }),
    );
  }

  /** Cambia los cuadros para las próximas pasadas (otro color de carrocería). */
  pintar(texturas: FormaVehiculo['texturas']) {
    this.texturas = texturas;
  }

  /** Se queda quieto, con las ruedas sin girar (el 523 en la parada). */
  quieto(ms: number): Promise<void> {
    this.frenarRuedas();
    return new Promise((resolver) => this.escena.time.delayedCall(ms, resolver));
  }

  esconder() {
    this.frenarRuedas();
    this.sprite.setVisible(false);
  }

  private frenarRuedas() {
    this.ruedas?.remove();
    this.ruedas = undefined;
  }
}
