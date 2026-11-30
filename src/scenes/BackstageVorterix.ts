import { BACKSTAGE_VORTERIX } from '../data/escenas';
import { MISION_3 } from '../data/misiones/mision3';
import { SHOW_KAINOAS } from '../data/shows';
import { tieneMarca } from '../systems/estado';
import { EscenaJuego } from './EscenaJuego';

/**
 * El backstage de Vorterix: la segunda parte de la misión 3 (la sorpresa). Se llega desde el
 * show de Avtomata, que sigue sonando de fondo. Con el setlist anotado entregado y el machete
 * pegado, arranca el cierre de Kainoas. No tiene salidas por los bordes.
 */
export class BackstageVorterix extends EscenaJuego {
  constructor() {
    super(BACKSTAGE_VORTERIX, [MISION_3]);
  }

  protected alEmpezar() {
    // El juego se cerró durante el cierre de Kainoas: se sigue en la vereda, con la despedida.
    if (tieneMarca(MISION_3.marcaFin)) {
      this.scene.start(SHOW_KAINOAS.siguiente, SHOW_KAINOAS.entrada);
      return;
    }
    this.cameras.main.fadeIn(600, 0, 0, 0);
    super.alEmpezar();
  }

  protected async secuencia(nombre: string) {
    // Paso 13: todo listo, Kainoas sale a cerrar.
    if (nombre === 'show-kainoas') await this.automatico(this.fundirA('ShowKainoas'));
  }
}
