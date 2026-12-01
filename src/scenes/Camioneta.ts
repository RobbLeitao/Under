import Phaser from 'phaser';
import { ANCHO, ESCALA } from '../config';
import type { Lado } from '../data/escenas';
import { NUBE } from '../data/nube';

const C = NUBE.camioneta;

/** Cuándo terminó la última pasada (performance.now()), para respetar la espera mínima entre escenas. */
let ultimaPasada = -Infinity;

/** Anota que la camioneta acaba de pasar (o de irse de Perrier). */
export function registrarPasada() {
  ultimaPasada = performance.now();
}

/** Cuánto falta para que la camioneta pueda volver a pasar. */
export function msHastaPoderPasar() {
  return Math.max(0, ultimaPasada + NUBE.pasada.msMinimoEntre - performance.now());
}

/**
 * La camioneta de Nube (data/nube.ts): anda por la calle con las ruedas en y 138, alternando
 * los dos cuadros de ruedas. Va por delante de todo lo de la vereda y no se puede tocar. La de
 * Abismal es la misma silueta, con sus dos cuadros (`texturas`).
 */
export class Camioneta {
  readonly sprite: Phaser.GameObjects.Image;
  private ruedas?: Phaser.Time.TimerEvent;

  constructor(
    private readonly escena: Phaser.Scene,
    private readonly texturas: readonly [string, string] = C.texturas,
  ) {
    this.sprite = escena.add
      .image(0, C.yRuedas * ESCALA, texturas[0])
      .setOrigin(0, 1)
      .setDepth(C.yRuedas * ESCALA)
      .setVisible(false);
  }

  /** x del borde izquierdo (unidades) con la camioneta entera fuera de la pantalla, del lado indicado. */
  static afuera(lado: Lado) {
    return lado === 'izquierda' ? -C.ancho - 2 : ANCHO / ESCALA + 2;
  }

  /** Cuánto tarda en ir de una x a otra (ms). */
  static duracion(desde: number, hasta: number) {
    return (Math.abs(hasta - desde) / C.velocidad) * 1000;
  }

  /**
   * Anda de `desde` a `hasta` (x del borde izquierdo, en unidades). Mira a la izquierda: hacia
   * la derecha va espejada. Las ruedas giran mientras anda.
   */
  andar(desde: number, hasta: number, ease = 'Linear'): Promise<void> {
    const s = this.sprite;
    s.setVisible(true).setFlipX(hasta > desde).setX(Math.round(desde) * ESCALA);
    let cuadro = 0;
    this.ruedas?.remove();
    this.ruedas = this.escena.time.addEvent({
      delay: C.msCuadro,
      loop: true,
      callback: () => {
        cuadro = 1 - cuadro;
        s.setTexture(this.texturas[cuadro]);
      },
    });
    const pos = { x: desde * ESCALA };
    return new Promise((resolver) =>
      this.escena.tweens.add({
        targets: pos,
        x: hasta * ESCALA,
        duration: Camioneta.duracion(desde, hasta),
        ease,
        onUpdate: () => s.setX(Math.round(pos.x / ESCALA) * ESCALA),
        onComplete: () => {
          this.ruedas?.remove();
          this.ruedas = undefined;
          resolver();
        },
      }),
    );
  }

  esconder() {
    this.sprite.setVisible(false);
  }
}
