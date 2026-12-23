import { ESCALA } from '../config';
import { VEREDA_VORTERIX, type Lado } from '../data/escenas';
import { MISION_3 } from '../data/misiones/mision3';
import { MISION_4, MISION4_EN_CURSO } from '../data/misiones/mision4';
import { cumple, marcar, tieneMarca } from '../systems/estado';
import { reglaFinal } from '../systems/misiones';
import { Camioneta, registrarPasada } from './Camioneta';
import { EscenaJuego } from './EscenaJuego';

/** Hasta dónde caminan El Peke, Nikola y FAT al irse a Mole Club: fuera de la pantalla, por la derecha. */
const X_AFUERA = 340;
/** Van más rápido que al pasear: están apurados. */
const VELOCIDAD_A_MOLE = 40;
/** Salen de a uno, con esta separación. */
const MS_ENTRE_SALIDAS = 350;

/**
 * La vereda de Teatro Vorterix, a la derecha de la de Perrier: la primera parte de la misión 3
 * (entrar). Sin la misión 2 terminada está sin misión. Al darle la credencial al patovica se
 * pasa al show de Avtomata y de ahí al backstage; después del cierre de Kainoas se vuelve acá.
 *
 * En la misión 4 (después de la despedida de la 3) es el punto de encuentro con El Peke, Nikola
 * y FAT. Cuando Nikola consigue el OK, se van a Mole Club, que queda a la derecha.
 */
export class VeredaVorterix extends EscenaJuego {
  constructor() {
    // La misión 4 va primero: en el tributo, Nikola y FAT dicen lo suyo.
    super(VEREDA_VORTERIX, [MISION_4, MISION_3]);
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
    // Misión 4, paso 1: llegar a Vorterix.
    if (cumple(MISION4_EN_CURSO)) marcar(MISION_4.marcaInicio);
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

  /**
   * Después del show, al irse de la vereda, la próxima vez ya no está la despedida: arranca la
   * misión 4 (o, si ya terminó, todo cerrado).
   */
  protected alSalir(_lado?: Lado) {
    if (tieneMarca(MISION_3.marcaFin)) marcar('vorterix-retirado');
  }

  protected async secuencia(nombre: string) {
    // Paso 5: el patovica deja pasar y Avtomata sale a tocar.
    if (nombre === 'show-avtomata') await this.automatico(this.fundirA('ShowAvtomata'));
    // Misión 4, paso 4: con el OK, se van todos a Mole Club.
    else if (nombre === 'a-mole-club') await this.automatico(this.irseAMole());
  }

  /** El Peke, Nikola y FAT se van caminando por la derecha, y la camioneta de Abismal atrás. */
  private async irseAMole() {
    // Primero cada uno vuelve a su lugar (El Peke daba vueltas; Nikola y FAT dejan el gesto).
    await Promise.all(['peke', 'nikola', 'fat'].map((clave) => this.aSuLugar(clave)));
    const caminatas = ['peke', 'nikola', 'fat'].map(async (clave, i) => {
      const sprite = this.sprite(clave);
      const datos = this.personajes.find((p) => p.clave === clave);
      if (!sprite || !datos) return;
      await new Promise((r) => this.time.delayedCall(i * MS_ENTRE_SALIDAS, r));
      await this.caminarPersonaje(sprite, this.texturaPersonaje(datos), X_AFUERA, datos.y, VELOCIDAD_A_MOLE);
      sprite.setVisible(false);
    });
    await Promise.all(caminatas);

    // La camioneta arranca y se va por la derecha, con las ruedas girando.
    const estacionada = this.decorado('camioneta-abismal-1');
    if (!estacionada?.visible) return;
    const camioneta = new Camioneta(this, ['camioneta-abismal-1', 'camioneta-abismal-2']);
    estacionada.setVisible(false);
    this.ocuparCalle('camioneta-abismal');
    registrarPasada();
    await camioneta.andar(estacionada.x / ESCALA, Camioneta.afuera('derecha'), 'Quad.easeIn');
    camioneta.esconder();
    this.liberarCalle();
    registrarPasada();
  }
}
