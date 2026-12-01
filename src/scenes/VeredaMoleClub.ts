import { VEREDA_MOLE_CLUB, type Lado } from '../data/escenas';
import { MISION_4 } from '../data/misiones/mision4';
import { marcar, tieneMarca } from '../systems/estado';
import { reglaFinal } from '../systems/misiones';
import { EscenaJuego } from './EscenaJuego';

/**
 * La vereda de Mole Club, a la derecha de Vorterix: la segunda parte de la misión 4 (armar la
 * fecha). Con la alfombra entregada y el cartel pegado, El Peke arranca el show; después se
 * vuelve acá, con su despedida y el panel de misión cumplida.
 */
export class VeredaMoleClub extends EscenaJuego {
  constructor() {
    super(VEREDA_MOLE_CLUB, [MISION_4]);
  }

  protected alEmpezar() {
    // De vuelta del show (o si el juego se cerró antes de ver la despedida).
    if (tieneMarca(MISION_4.marcaFin) && !tieneMarca('mision4-cierre')) {
      void this.cierre();
      return;
    }
    super.alEmpezar();
  }

  /** El Peke se despide y el panel de misión cumplida. */
  private async cierre() {
    this.ocupado = true;
    this.enDialogo = true;
    this.cameras.main.fadeIn(600, 0, 0, 0);
    await new Promise((r) => this.time.delayedCall(700, r));
    await this.dialogo(this.comoDialogo({ dialogo: 'peke-despedida' }));
    marcar('mision4-cierre');
    const regla = reglaFinal(MISION_4);
    if (regla) await this.misionCumplida(MISION_4, regla);
    this.ocupado = false;
    this.enDialogo = false;
  }

  /** Después del show, al irse, El Peke, Nikola y la camioneta ya no están la próxima vez. */
  protected alSalir(_lado?: Lado) {
    if (tieneMarca(MISION_4.marcaFin)) marcar('mole-retirado');
  }

  protected async secuencia(nombre: string) {
    // Paso 10: todo listo, Abismal sale a tocar.
    if (nombre === 'show-abismal') await this.automatico(this.fundirA('ShowMoleClub'));
  }
}
