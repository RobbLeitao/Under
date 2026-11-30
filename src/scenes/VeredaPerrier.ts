import Phaser from 'phaser';
import { ESCALA } from '../config';
import { VEREDA_PERRIER, type Lado } from '../data/escenas';
import { MISION_2 } from '../data/misiones/mision2';
import { marcar, tieneMarca } from '../systems/estado';
import { reglaFinal } from '../systems/misiones';
import { NUBE } from '../data/nube';
import { Camioneta, registrarPasada } from './Camioneta';
import { EscenaJuego, entre, type EntradaEscena } from './EscenaJuego';

/** Velocidad de Jota y de Raulo en las escenas automáticas, en unidades por segundo. */
const VELOCIDAD_PERSONAJE = 28;
/** Altura de los pies en el umbral de la puerta de Perrier (unidades). */
const Y_PUERTA = 101;
const X_PUERTA = 164;
const MS_PUERTA = 350;
/** Lo que tarda Raulo adentro, buscando en el depósito. */
const MS_DEPOSITO = 1800;
const MS_FUNDIDO_SHOW = 600;
/** La visita de Nube se cortó porque el jugador se fue de la escena. */
const CORTADA = Symbol('visita cortada');

/**
 * La vereda de Vinoteca Perrier, a la derecha de la esquina de El Bunker: la misión 2.
 * Sin la misión 1 terminada está sin misión (sin flyer, ventanal apagado).
 */
export class VeredaPerrier extends EscenaJuego {
  /** Nube está caminando (para frenarlo mientras el jugador lo tiene elegido). */
  private caminataNube: Phaser.Tweens.Tween | null = null;

  constructor() {
    super(VEREDA_PERRIER, [MISION_2]);
  }

  init(entrada?: EntradaEscena) {
    super.init(entrada);
    this.caminataNube = null;
  }

  create() {
    super.create();
    if (this.datos.camioneta !== 'estaciona') return;
    // Solo en desarrollo: ?nube hace que llegue enseguida, para probarlo.
    const apurado = import.meta.env.DEV && new URLSearchParams(location.search).has('nube');
    this.time.delayedCall(apurado ? 1000 : entre(NUBE.visita.msLlegada), () => {
      this.visitaNube().catch((error: unknown) => {
        if (error !== CORTADA) throw error;
      });
    });
  }

  update(tiempo: number, delta: number) {
    super.update(tiempo, delta);
    // Mientras el jugador lo tiene elegido, Nube se frena para que lo pueda alcanzar.
    const caminata = this.caminataNube;
    const nube = this.sprite('nube');
    if (!caminata || !nube) return;
    const frenar = this.elegido('nube');
    if (frenar && caminata.isPlaying()) {
      caminata.pause();
      nube.stop();
      nube.setTexture('nube');
    } else if (!frenar && caminata.isPaused()) {
      caminata.resume();
      nube.play('nube-camina');
    }
  }

  /**
   * Nube, una vez por visita (data/nube.ts, docs/diseno.md): la camioneta llega y estaciona a la
   * izquierda, Nube se baja, camina hasta la puerta, le habla a Raulo y entra. Al rato sale, le
   * dice al jugador que lo odia, vuelve a la camioneta y se va. Cada paso espera a que no haya
   * un diálogo, una pista ni una escena automática. Si el jugador se va, se corta (CORTADA).
   */
  private async visitaNube() {
    const v = NUBE.visita;
    const nube = this.sprite('nube');
    if (!nube) return;
    const camioneta = new Camioneta(this);

    // Llega y estaciona.
    await this.paso();
    registrarPasada();
    await camioneta.andar(Camioneta.afuera(v.entraPor), v.xEstacionada, 'Quad.easeOut');
    this.seguir();
    await this.esperar(v.msBajarse);

    // Se baja (detrás de la camioneta) y camina hasta la puerta.
    await this.paso();
    nube.setTexture('nube').setFlipX(false).setAlpha(1).setVisible(true);
    nube.setPosition(v.bajada.x * ESCALA, v.bajada.y * ESCALA).setDepth(v.bajada.y * ESCALA);
    this.actualizarApariencias();
    await this.caminarNube(v.vereda.x, v.vereda.y);
    await this.paso();
    await this.caminarNube(v.puerta.x, v.puerta.y);

    // Mira a Raulo (a su izquierda: espejado, señala para ese lado) y le habla.
    await this.paso();
    nube.setFlipX(true);
    await this.automatico(this.dialogo(this.comoDialogo({ dialogo: v.dialogoLlegada }), v.msLinea));
    this.seguir();

    // Entra.
    await this.desvanecerNube(0);
    await this.esperar(entre(v.msAdentro));

    // Sale, se da vuelta hacia el jugador y le habla.
    await this.paso();
    nube.setTexture('nube').setFlipX(false).setPosition(v.puerta.x * ESCALA, v.puerta.y * ESCALA).setDepth(v.puerta.y * ESCALA);
    await this.desvanecerNube(1);
    await this.paso();
    nube.setFlipX(this.jugador.x < nube.x);
    await this.automatico(this.dialogo(this.comoDialogo({ dialogo: v.dialogoSalida }), v.msLinea));
    this.seguir();

    // Vuelve a la camioneta, se sube y se va.
    await this.paso();
    await this.caminarNube(v.vereda.x, v.vereda.y);
    await this.paso();
    await this.caminarNube(v.bajada.x, v.bajada.y);
    await this.desvanecerNube(0);
    await this.esperar(v.msBajarse);
    await this.paso();
    await camioneta.andar(v.xEstacionada, Camioneta.afuera(v.seVaPor), 'Quad.easeIn');
    this.seguir();
    camioneta.esconder();
    registrarPasada();
  }

  /** Si el jugador se fue de la escena, la visita se corta acá. */
  private seguir() {
    if (this.apagada) throw CORTADA;
  }

  /** Antes de cada paso de la visita: espera a que la escena quede libre. */
  private async paso() {
    this.seguir();
    await this.cuandoEsteLibre();
    this.seguir();
  }

  private async esperar(ms: number) {
    await new Promise((r) => this.time.delayedCall(ms, r));
    this.seguir();
  }

  private async caminarNube(x: number, y: number) {
    const nube = this.sprite('nube');
    if (!nube) return;
    await this.caminarPersonaje(nube, 'nube', x, y, NUBE.visita.velocidad, (t) => (this.caminataNube = t));
    this.caminataNube = null;
    this.seguir();
  }

  /** Nube aparece (alpha 1) o se va (alpha 0) por la puerta o detrás de la camioneta. */
  private async desvanecerNube(alpha: 0 | 1) {
    const nube = this.sprite('nube');
    if (!nube) return;
    if (alpha === 0) {
      // Ya no se lo puede tocar: si estaba elegido, se lo suelta.
      nube.setAlpha(0.99);
      this.actualizarApariencias();
      if (this.elegido('nube')) this.soltarSeleccion();
    } else {
      nube.setAlpha(0).setVisible(true);
    }
    await this.tween({ targets: nube, alpha, duration: NUBE.visita.msPuerta });
    this.seguir();
    nube.setVisible(alpha === 1);
    this.actualizarApariencias();
  }

  /** Al volver del show (o si se cortó antes del cierre): Raulo y el panel de misión cumplida. */
  protected alEmpezar() {
    if (!tieneMarca(MISION_2.marcaFin) || tieneMarca('mision2-cierre')) {
      super.alEmpezar();
      return;
    }
    void this.cierre();
  }

  private async cierre() {
    // Si el juego se cerró justo cuando Jota entraba, en la vereda ya no está.
    marcar('jota-entro');
    this.actualizarApariencias();
    this.ocupado = true;
    this.enDialogo = true;
    this.cameras.main.fadeIn(600, 0, 0, 0);
    await new Promise((r) => this.time.delayedCall(700, r));
    await this.dialogo(this.comoDialogo({ dialogo: 'raulo-buena-banda' }));
    marcar('mision2-cierre');
    const regla = reglaFinal(MISION_2);
    if (regla) await this.misionCumplida(MISION_2, regla);
    this.ocupado = false;
    this.enDialogo = false;
  }

  /** El flyer sigue en la pared hasta que el jugador se va después del show; la próxima vez ya no está. */
  protected alSalir(_lado: Lado) {
    if (tieneMarca(MISION_2.marcaFin)) marcar('flyer-exiliado-retirado');
  }

  protected async secuencia(nombre: string) {
    if (nombre === 'jota-sale') await this.automatico(this.jotaSale());
    else if (nombre === 'deposito') await this.automatico(this.rauloVaAlDeposito());
    else if (nombre === 'jota-entra') await this.automatico(this.jotaEntra());
    else if (nombre === 'show') await this.automatico(this.irAlShow());
  }

  /** Paso 3: Jota sale por la puerta y camina, por detrás de Raulo, hasta delante del ventanal. */
  private async jotaSale() {
    const jota = this.sprite('jota');
    const datos = this.datos.personajes.find((p) => p.clave === 'jota');
    if (!jota || !datos) return;
    jota.setTexture('jota').setPosition(X_PUERTA * ESCALA, Y_PUERTA * ESCALA).setDepth(Y_PUERTA * ESCALA);
    jota.setAlpha(0).setVisible(true);
    await this.tween({ targets: jota, alpha: 1, duration: MS_PUERTA });
    await this.caminarPersonaje(jota, 'jota', datos.x, datos.y);
  }

  /** Paso 10: con las cuerdas nuevas, Jota camina hasta la puerta y entra a cambiar la cuarta. */
  private async jotaEntra() {
    const jota = this.sprite('jota');
    if (!jota) return;
    await this.caminarPersonaje(jota, 'jota', X_PUERTA, Y_PUERTA);
    await this.tween({ targets: jota, alpha: 0, duration: MS_PUERTA });
  }

  /** Paso 9: Raulo entra al depósito por la puerta y vuelve. */
  private async rauloVaAlDeposito() {
    const raulo = this.sprite('raulo');
    const datos = this.datos.personajes.find((p) => p.clave === 'raulo');
    if (!raulo || !datos) return;
    await this.caminarPersonaje(raulo, 'raulo', X_PUERTA, Y_PUERTA);
    await this.tween({ targets: raulo, alpha: 0, duration: MS_PUERTA });
    await new Promise((r) => this.time.delayedCall(MS_DEPOSITO, r));
    await this.tween({ targets: raulo, alpha: 1, duration: MS_PUERTA });
    await this.caminarPersonaje(raulo, 'raulo', datos.x, datos.y);
  }

  /** Paso 10: fundido y al salón, al show. */
  private irAlShow() {
    return new Promise<void>((resolver) => {
      this.cameras.main.fadeOut(MS_FUNDIDO_SHOW, 0, 0, 0);
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
        this.scene.start('ShowPerrier');
        resolver();
      });
    });
  }

  /**
   * Un personaje camina en línea recta hasta (x, y) en unidades, con su hoja de caminar.
   * Hacia la izquierda se espeja, salvo los que nunca se espejan (Jota).
   */
  private caminarPersonaje(
    sprite: Phaser.GameObjects.Sprite,
    base: string,
    x: number,
    y: number,
    velocidad = VELOCIDAD_PERSONAJE,
    alCrear?: (tween: Phaser.Tweens.Tween) => void,
  ): Promise<void> {
    const desde = { x: sprite.x, y: sprite.y };
    const hasta = { x: x * ESCALA, y: y * ESCALA };
    const distancia = Phaser.Math.Distance.Between(desde.x, desde.y, hasta.x, hasta.y) / ESCALA;
    if (distancia < 1) return Promise.resolve();
    sprite.setFlipX(hasta.x < desde.x).play(`${base}-camina`);
    const pos = { ...desde };
    return this.tween({
      targets: pos,
      x: hasta.x,
      y: hasta.y,
      duration: (distancia / velocidad) * 1000,
      onUpdate: () => {
        const py = Math.round(pos.y / ESCALA) * ESCALA;
        sprite.setPosition(Math.round(pos.x / ESCALA) * ESCALA, py).setDepth(py);
      },
    }, alCrear).then(() => {
      sprite.stop();
      sprite.setTexture(base).setFlipX(false);
    });
  }

  private tween(config: Phaser.Types.Tweens.TweenBuilderConfig, alCrear?: (tween: Phaser.Tweens.Tween) => void): Promise<void> {
    return new Promise((resolver) => {
      const tween = this.tweens.add({ ...config, onComplete: () => resolver() });
      alCrear?.(tween);
    });
  }
}
