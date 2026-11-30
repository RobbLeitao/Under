import Phaser from 'phaser';
import { ANCHO, ESCALA } from '../config';
import { DIALOGOS } from '../data/dialogos';
import type { Show } from '../data/shows';
import { cortarFragmento, pausarReproductor, tocarFragmento } from '../systems/musica';
import { crearBoton } from '../ui/Boton';
import { reproducirDialogo } from '../ui/Vineta';

/** Cuánto queda en pantalla el saludo antes de irse solo. */
const MS_SALUDO = 3500;
const MS_FUNDIDO = 600;
const ANCHO_SALTAR = 140;
const ALTO_SALTAR = 56;
/** Por fotosensibilidad: nunca más de tres destellos por segundo. */
const MS_MINIMO_ENTRE_DESTELLOS = 1000 / 3;
/** Cada destello sube rápido y se apaga despacio; nunca llega a tapar el escenario. */
const ALFA_DESTELLO = 0.28;
const MS_SUBE = 70;
const MS_BAJA = 220;

/** El dispositivo pide reducir movimiento: sin flash. */
function reducirMovimiento(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

/**
 * Un show en Vorterix (misión 3): escena corta y sin control, armada con los datos de
 * data/shows.ts. Los cantantes saltan en bucle, suena el fragmento del tema con un flash
 * suave al ritmo y, al terminar, se pasa a la escena siguiente. "Saltar" (o Esc) pasa
 * directo; las recompensas no dependen de mirarlo entero.
 */
export abstract class ShowVorterix extends Phaser.Scene {
  private terminando = false;

  protected constructor(private readonly show: Show) {
    super(show.clave);
  }

  init() {
    this.terminando = false;
  }

  create() {
    const show = this.show;
    this.add.image(0, 0, show.fondo).setOrigin(0);
    this.cameras.main.fadeIn(MS_FUNDIDO, 0, 0, 0);

    const cantantes = new Map<string, Phaser.GameObjects.Sprite>();
    for (const c of show.cantantes) {
      const sprite = this.add.sprite(c.x * ESCALA, c.y * ESCALA, `${c.clave}-salta`).setOrigin(0.5, 1);
      sprite.play({ key: `${c.clave}-salta`, startFrame: c.cuadro });
      cantantes.set(c.clave, sprite);
    }

    // Saltar, en el lugar del botón de pausa (y Esc).
    const saltar = crearBoton(this, ANCHO - 16 - ANCHO_SALTAR, 16, ANCHO_SALTAR, 'Saltar', () => this.terminar(), 'oscuro', ALTO_SALTAR);
    saltar.setDepth(21000);
    this.input.keyboard?.on('keydown-ESC', () => this.terminar());

    // El tema del Phone se pausa para que se escuche el show.
    pausarReproductor();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => cortarFragmento());
    void tocarFragmento(this, show.musica.tema, show.musica).then(() => {
      if (this.terminando) return;
      if (!reducirMovimiento()) this.flash();
    });

    void this.saludo(cantantes);
    this.time.delayedCall(show.musica.duracion * 1000, () => this.terminar());
  }

  /** Lo que dice el cantante al arrancar, arriba de su cabeza. Se va solo. */
  private async saludo(cantantes: Map<string, Phaser.GameObjects.Sprite>) {
    const saludo = this.show.saludo;
    if (!saludo) return;
    const sprite = cantantes.get(saludo.quien);
    const ancla = () => (sprite ? { x: sprite.x, y: sprite.y - sprite.height - 8 } : { x: ANCHO / 2, y: 120 });
    await reproducirDialogo(this, DIALOGOS[saludo.dialogo].lineas, ancla, undefined, undefined, MS_SALUDO);
  }

  /**
   * Destellos suaves sobre el escenario, dos por compás de 4 tiempos, mientras suena el tema.
   * Solo la zona del escenario, con poca opacidad y nunca más de tres por segundo.
   */
  private flash() {
    const { color, zona } = this.show.flash;
    const luz = this.add
      .rectangle(zona.x * ESCALA, zona.y * ESCALA, zona.ancho * ESCALA, zona.alto * ESCALA, color)
      .setOrigin(0)
      .setAlpha(0)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(5);
    const cadaCuanto = Math.max((60000 / this.show.bpm) * 2, MS_MINIMO_ENTRE_DESTELLOS);
    // Sube rápido y baja más despacio.
    const destello = () =>
      this.tweens.add({
        targets: luz,
        alpha: ALFA_DESTELLO,
        duration: MS_SUBE,
        onComplete: () => this.tweens.add({ targets: luz, alpha: 0, duration: MS_BAJA }),
      });
    destello();
    this.time.addEvent({ delay: cadaCuanto, loop: true, callback: destello });
  }

  /** Fundido a negro y a la escena siguiente. */
  private terminar() {
    if (this.terminando) return;
    this.terminando = true;
    this.cameras.main.fadeOut(MS_FUNDIDO, 0, 0, 0);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () =>
      this.scene.start(this.show.siguiente, this.show.entrada),
    );
  }
}
