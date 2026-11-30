import { VEREDA_VORTERIX, type Lado } from '../data/escenas';
import { MISION_3 } from '../data/misiones/mision3';
import { marcar, tieneMarca } from '../systems/estado';
import { reglaFinal } from '../systems/misiones';
import { EscenaJuego } from './EscenaJuego';

/**
 * La vereda de Teatro Vorterix, a la derecha de la de Perrier: la primera parte de la misión 3
 * (entrar). Sin la misión 2 terminada está sin misión. Al darle la credencial al patovica se
 * pasa al show de Avtomata y de ahí al backstage; después del cierre de Kainoas se vuelve acá.
 */
export class VeredaVorterix extends EscenaJuego {
  constructor() {
    super(VEREDA_VORTERIX, [MISION_3]);
  }

  protected alEmpezar() {
    // El juego se cerró durante el show de Avtomata: se sigue en el backstage.
    if (tieneMarca('entro-backstage') && !tieneMarca(MISION_3.marcaFin)) {
      this.scene.start('BackstageVorterix');
      return;
    }
    // De vuelta del cierre (o si el juego se cerró antes de verlo): la despedida y el panel.
    if (tieneMarca(MISION_3.marcaFin) && !tieneMarca('mision3-cierre')) {
      void this.cierre();
      return;
    }
    super.alEmpezar();
  }

  /** FAT y El S se despiden del jugador, y el panel de misión cumplida. */
  private async cierre() {
    this.ocupado = true;
    this.enDialogo = true;
    this.cameras.main.fadeIn(600, 0, 0, 0);
    await new Promise((r) => this.time.delayedCall(700, r));
    await this.dialogo(this.comoDialogo({ dialogo: 'vorterix-despedida' }));
    marcar('mision3-cierre');
    const regla = reglaFinal(MISION_3);
    if (regla) await this.misionCumplida(MISION_3, regla);
    this.ocupado = false;
    this.enDialogo = false;
  }

  /** Después del show, al irse de la vereda, todo vuelve a estar cerrado la próxima vez. */
  protected alSalir(_lado: Lado) {
    if (tieneMarca(MISION_3.marcaFin)) marcar('vorterix-retirado');
  }

  protected async secuencia(nombre: string) {
    // Paso 5: el patovica deja pasar y Avtomata sale a tocar.
    if (nombre === 'show-avtomata') await this.automatico(this.fundirA('ShowAvtomata'));
  }
}
