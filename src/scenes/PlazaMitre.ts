import Phaser from 'phaser';
import { ESCALA } from '../config';
import { PLAZA_MITRE } from '../data/escenas';
import { PROLOGO } from '../data/misiones/prologo';
import { poseSkater, SKATERS, type Skater } from '../data/plaza';
import { menosMovimiento } from '../systems/preferencias';
import { EscenaJuego } from './EscenaJuego';

/**
 * Los skaters van detrás del cerco y de los personajes: por encima del fondo y de las firmas,
 * por debajo de todo lo que se ordena por la línea de los pies.
 */
const PROFUNDIDAD_SKATERS = 0.8;

/** El festejo del jugador cuando Loquillo ve que cumplió todas las misiones: salta con los brazos arriba. */
const ANIM_FESTEJO = 'jugador-festeja';
const MS_FESTEJO = 2000;

/**
 * La Plaza Mitre: el arranque del juego (docs/diseno.md). El jugador habla con Loquillo, que lo
 * manda a la esquina de El Bunker. En el skatepark andan dos skaters de fondo, que no se tocan.
 */
export class PlazaMitre extends EscenaJuego {
  private skaters: { sprite: Phaser.GameObjects.Sprite; datos: Skater }[] = [];
  /** Con Menos movimiento (o `prefers-reduced-motion`), los skaters se quedan quietos al principio de su vuelta. */
  private quietos = false;

  constructor() {
    super(PLAZA_MITRE, [PROLOGO]);
  }

  create() {
    super.create();
    this.quietos = menosMovimiento();
    this.skaters = SKATERS.map((datos) => ({
      sprite: this.add.sprite(0, 0, datos.textura, 0).setOrigin(0).setDepth(PROFUNDIDAD_SKATERS),
      datos,
    }));
    this.moverSkaters(0);
  }

  update(tiempo: number, delta: number) {
    super.update(tiempo, delta);
    if (!this.quietos) this.moverSkaters(tiempo);
  }

  /**
   * Con todo cumplido, Loquillo dice el final y el jugador festeja; después, la pantalla final
   * (se puede volver a ver hablándole otra vez).
   */
  protected async secuencia(nombre: string) {
    if (nombre !== 'festejo') return;
    await this.automatico(this.festejar());
    const jugador = { x: Math.round(this.pies.x / ESCALA), y: Math.round(this.pies.y / ESCALA) };
    await this.automatico(this.fundirA('Final', { jugador }));
  }

  /** El jugador festeja un rato y vuelve a quedarse quieto. */
  private festejar(): Promise<void> {
    this.jugador.play(ANIM_FESTEJO);
    return new Promise((resolver) =>
      this.time.delayedCall(MS_FESTEJO, () => {
        this.jugador.stop();
        this.jugador.setTexture('jugador');
        resolver();
      }),
    );
  }

  private moverSkaters(tiempo: number) {
    for (const { sprite, datos } of this.skaters) {
      const pose = poseSkater(datos, (tiempo % datos.msVuelta) / datos.msVuelta);
      sprite
        .setPosition(Math.round(pose.x) * ESCALA, Math.round(pose.y) * ESCALA)
        .setFrame(pose.cuadro)
        .setFlipX(pose.izquierda)
        .setVisible(pose.visible);
    }
  }
}
