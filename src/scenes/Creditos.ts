import Phaser from 'phaser';
import { ANCHO, ALTO } from '../config';
import { crearRodilloCreditos } from '../ui/RodilloCreditos';

/**
 * Los créditos solos, desde el inicio (docs/diseno.md, "El menú de inicio"): los mismos de la
 * pantalla final, sin la foto. Al terminar o saltar se vuelve a `volverA` (el inicio).
 */
export class Creditos extends Phaser.Scene {
  private volverA = 'Inicio';

  constructor() {
    super('Creditos');
  }

  init(datos: { volverA?: string } = {}) {
    this.volverA = datos.volverA ?? 'Inicio';
  }

  create() {
    // Fondo: de la noche violeta de arriba al fondo general.
    const g = this.add.graphics();
    g.fillGradientStyle(0x2b1d3a, 0x2b1d3a, 0x15131a, 0x15131a, 1);
    g.fillRect(0, 0, ANCHO, ALTO);
    this.cameras.main.fadeIn(400, 0, 0, 0);
    crearRodilloCreditos(this, 10, () => this.scene.start(this.volverA));
  }
}
