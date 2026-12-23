import Phaser from 'phaser';
import { ANCHO, ALTO, ALTO_ESCENA, ESCALA } from '../config';
import { FOTO_FINAL, LOQUILLO_EN_LA_PLAZA, TIEMPOS_FINAL, type LugarEnLaFoto } from '../data/final';
import { TEXTOS_FINAL } from '../data/inicio';
import { poseSkater, SKATERS } from '../data/plaza';
import { cargarNombre } from '../systems/guardado';
import { medirFinal, medirFotoGuardada } from '../systems/medicion';
import { menosMovimiento } from '../systems/preferencias';
import { sinLigaduras } from '../systems/textos';
import { anchoBoton, crearBoton } from '../ui/Boton';
import { crearRodilloCreditos } from '../ui/RodilloCreditos';

const FUENTE = '"Pixelify Sans"';
/** Fuera de la pantalla, a este margen del borde (unidades), entran los que no estaban en la plaza. */
const AFUERA = 16;
/** El cerco del skatepark tapa a los skaters (como en la Plaza Mitre). */
const CERCO = { textura: 'cerco-skate', x: 186, y: 88, base: 100 };
const PROFUNDIDAD_SKATERS = 0.8;
/** Marco de la foto y epígrafe en la franja de abajo. */
const MARCO = 16;
const COLOR_MARCO = 0xf4efe6;
/** Flash: blanco al 80 %, solo sobre la escena. */
const ALFA_FLASH = 0.8;
/** La foto se oscurece para que suban los créditos. */
const COLOR_OSCURO = 0x0b0810;
const ALFA_OSCURO = 0.78;
/** Por encima de todo lo que se ordena por los pies. */
const ARRIBA = 10000;
/** La polaroid de la pantalla de "¡Gracias por jugar!". */
const POLAROID = { escala: 0.72, y: 346, giro: -1.2, sombra: 8 };
const ALTO_BOTON = 56;
const SEPARACION_BOTONES = 20;
const TEXTURA_FOTO = 'foto-final';

const completar = (texto: string) => sinLigaduras(texto.replaceAll('{jugador}', cargarNombre() ?? 'vos'));

/**
 * La pantalla final (docs/diseno.md, "La pantalla final y los créditos"), después del festejo
 * con Loquillo: se juntan todos en la plaza, flash, foto congelada con el marco y el epígrafe, se
 * oscurece y suben los créditos. Al final, "¡Gracias por jugar!" con la foto en una polaroid y
 * los botones Guardar la foto, Ver créditos y Volver al inicio.
 */
export class Final extends Phaser.Scene {
  private desdeJugador = { x: 170, y: 114 };
  private skaters: { sprite: Phaser.GameObjects.Sprite; datos: (typeof SKATERS)[number] }[] = [];
  private skatersQuietos = false;
  /** La foto con el marco y el epígrafe, como PNG, para bajarla. */
  private fotoPng: string | null = null;

  constructor() {
    super('Final');
  }

  /** `jugador`: dónde estaban sus pies en la plaza (unidades). */
  init(datos: { jugador?: { x: number; y: number } } = {}) {
    if (datos.jugador) this.desdeJugador = datos.jugador;
    this.skaters = [];
    this.fotoPng = null;
  }

  create() {
    medirFinal();
    this.skatersQuietos = menosMovimiento();
    this.add.image(0, 0, 'fondo-plaza-mitre').setOrigin(0);
    this.add.rectangle(0, ALTO_ESCENA, ANCHO, ALTO - ALTO_ESCENA, 0x15131a).setOrigin(0);
    this.add.image(CERCO.x * ESCALA, CERCO.y * ESCALA, CERCO.textura).setOrigin(0).setDepth(CERCO.base * ESCALA);
    this.skaters = SKATERS.map((datos) => ({
      sprite: this.add.sprite(0, 0, datos.textura, 0).setOrigin(0).setDepth(PROFUNDIDAD_SKATERS),
      datos,
    }));
    this.moverSkaters(0);
    this.cameras.main.fadeIn(400, 0, 0, 0);
    void this.secuencia();
  }

  update(tiempo: number) {
    if (!this.skatersQuietos) this.moverSkaters(tiempo);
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

  private async secuencia() {
    await this.juntarse();
    await this.esperar(TIEMPOS_FINAL.antesDelFlash);
    // La foto: se frena todo (los skaters también).
    this.skatersQuietos = true;
    await this.flash();
    await this.esperar(TIEMPOS_FINAL.foto);
    await this.oscurecer();
    crearRodilloCreditos(this, ARRIBA + 2, () => this.mostrarGracias());
  }

  private esperar(ms: number): Promise<void> {
    return new Promise((resolver) => this.time.delayedCall(ms, resolver));
  }

  /** Todos caminan hasta su lugar en la foto y terminan quietos, mirando a cámara. */
  private juntarse(): Promise<void> {
    const caminatas = FOTO_FINAL.map((lugar, i) => {
      const desde = this.desdeDonde(lugar);
      const sprite = this.add.sprite(desde.x * ESCALA, desde.y * ESCALA, lugar.textura).setOrigin(0.5, 1);
      sprite.setDepth(sprite.y);
      const demora = i * TIEMPOS_FINAL.escalonado;
      return this.esperar(demora).then(() => this.caminar(sprite, lugar, TIEMPOS_FINAL.juntarse - demora));
    });
    return Promise.all(caminatas).then(() => undefined);
  }

  /** El jugador y Loquillo arrancan donde estaban; los demás, afuera por el costado más cercano. */
  private desdeDonde(lugar: LugarEnLaFoto): { x: number; y: number } {
    if (lugar.clave === 'jugador') return this.desdeJugador;
    if (lugar.clave === 'loquillo') return LOQUILLO_EN_LA_PLAZA;
    const anchoEscena = ANCHO / ESCALA;
    return { x: lugar.x < anchoEscena / 2 ? -AFUERA : anchoEscena + AFUERA, y: lugar.y };
  }

  private caminar(sprite: Phaser.GameObjects.Sprite, lugar: LugarEnLaFoto, ms: number): Promise<void> {
    const hasta = { x: lugar.x * ESCALA, y: lugar.y * ESCALA };
    const quieto = () => sprite.stop().setTexture(lugar.textura).setFlipX(false).setPosition(hasta.x, hasta.y).setDepth(hasta.y);
    if (Phaser.Math.Distance.Between(sprite.x, sprite.y, hasta.x, hasta.y) < ESCALA) {
      quieto();
      return Promise.resolve();
    }
    sprite.setFlipX(!lugar.sinEspejar && hasta.x < sprite.x).play(`${lugar.textura}-camina`);
    const pos = { x: sprite.x, y: sprite.y };
    return new Promise((resolver) =>
      this.tweens.add({
        targets: pos,
        x: hasta.x,
        y: hasta.y,
        duration: ms,
        onUpdate: () => {
          const y = Math.round(pos.y / ESCALA) * ESCALA;
          sprite.setPosition(Math.round(pos.x / ESCALA) * ESCALA, y).setDepth(y);
        },
        onComplete: () => {
          quieto();
          resolver();
        },
      }),
    );
  }

  /**
   * Un solo destello (sube en 0,15 s y baja en 0,5 s, sin llegar al blanco), solo sobre la
   * escena. En el pico aparece el marco con el epígrafe. Con Menos movimiento no hay destello.
   */
  private async flash() {
    if (menosMovimiento()) {
      this.ponerMarco();
    } else {
      const luz = this.add.rectangle(0, 0, ANCHO, ALTO_ESCENA, 0xffffff).setOrigin(0).setAlpha(0).setDepth(ARRIBA + 1);
      await this.tween({ targets: luz, alpha: ALFA_FLASH, duration: TIEMPOS_FINAL.flashSube });
      this.ponerMarco();
      await this.tween({ targets: luz, alpha: 0, duration: TIEMPOS_FINAL.flashBaja, ease: 'Quad.easeOut' });
      luz.destroy();
    }
    await this.sacarFoto();
  }

  private tween(config: Phaser.Types.Tweens.TweenBuilderConfig): Promise<void> {
    return new Promise((resolver) => this.tweens.add({ ...config, onComplete: () => resolver() }));
  }

  /** Marco claro de 16 px alrededor de la escena y, en la franja de abajo, el epígrafe. */
  private ponerMarco() {
    const g = this.add.graphics().setDepth(ARRIBA);
    g.fillStyle(COLOR_MARCO);
    g.fillRect(0, 0, ANCHO, MARCO);
    g.fillRect(0, 0, MARCO, ALTO);
    g.fillRect(ANCHO - MARCO, 0, MARCO, ALTO);
    g.fillRect(0, ALTO_ESCENA - MARCO, ANCHO, ALTO - ALTO_ESCENA + MARCO);
    this.add
      .text(ANCHO / 2, (ALTO_ESCENA + ALTO) / 2, completar(TEXTOS_FINAL.epigrafe), {
        fontFamily: FUENTE,
        fontSize: '36px',
        color: '#2B1D3A',
      })
      .setOrigin(0.5)
      .setDepth(ARRIBA);
  }

  /** Copia la pantalla (la foto con el marco y el epígrafe): para la polaroid y para bajarla. */
  private sacarFoto(): Promise<void> {
    return new Promise((resolver) => {
      this.game.renderer.snapshot((imagen) => {
        if (imagen instanceof HTMLImageElement) {
          this.fotoPng = imagen.src;
          if (this.textures.exists(TEXTURA_FOTO)) this.textures.remove(TEXTURA_FOTO);
          const textura = this.textures.addImage(TEXTURA_FOTO, imagen);
          // Se achica para la polaroid: mejor suave que serruchado.
          textura?.setFilter(Phaser.Textures.FilterMode.LINEAR);
        }
        resolver();
      });
    });
  }

  private oscurecer(): Promise<void> {
    const velo = this.add.rectangle(0, 0, ANCHO, ALTO, COLOR_OSCURO).setOrigin(0).setAlpha(0).setDepth(ARRIBA + 1);
    return this.tween({ targets: velo, alpha: ALFA_OSCURO, duration: TIEMPOS_FINAL.oscurece });
  }

  /** "¡Gracias por jugar!", la foto en la polaroid y los botones. */
  private mostrarGracias() {
    this.children.removeAll(true);
    this.skaters = [];
    this.add.rectangle(0, 0, ANCHO, ALTO, 0x15131a).setOrigin(0);

    const gracias = { fontFamily: FUENTE, fontSize: '44px', fontStyle: 'bold' };
    const texto = completar(TEXTOS_FINAL.gracias);
    this.add.text(ANCHO / 2 + 4, 50, texto, { ...gracias, color: '#15131A' }).setOrigin(0.5);
    this.add.text(ANCHO / 2, 46, texto, { ...gracias, color: '#E8C46A' }).setOrigin(0.5);

    if (this.textures.exists(TEXTURA_FOTO)) {
      const { escala, y, giro, sombra } = POLAROID;
      const giroRad = Phaser.Math.DegToRad(giro);
      this.add
        .rectangle(ANCHO / 2 + sombra, y + sombra, ANCHO * escala, ALTO * escala, 0x0b0810)
        .setRotation(giroRad);
      this.add.image(ANCHO / 2, y, TEXTURA_FOTO).setScale(escala).setRotation(giroRad);
    }

    const botones: [string, () => void, 'acento' | 'oscuro'][] = [
      [TEXTOS_FINAL.guardarFoto, () => this.guardarFoto(), 'acento'],
      [TEXTOS_FINAL.verCreditos, () => this.verCreditos(), 'oscuro'],
      [TEXTOS_FINAL.volverAlInicio, () => this.scene.start('Inicio'), 'oscuro'],
    ];
    const anchos = botones.map(([etiqueta]) => anchoBoton(this, etiqueta));
    const total = anchos.reduce((a, b) => a + b, 0) + SEPARACION_BOTONES * (botones.length - 1);
    let x = Math.round((ANCHO - total) / 2);
    botones.forEach(([etiqueta, alTocar, estilo], i) => {
      crearBoton(this, x, ALTO - 28 - ALTO_BOTON, anchos[i], etiqueta, alTocar, estilo, ALTO_BOTON);
      x += anchos[i] + SEPARACION_BOTONES;
    });
  }

  /** Los créditos otra vez, sobre la foto oscurecida; al terminar, de vuelta a la pantalla de gracias. */
  private verCreditos() {
    this.children.removeAll(true);
    if (this.textures.exists(TEXTURA_FOTO)) this.add.image(0, 0, TEXTURA_FOTO).setOrigin(0);
    this.add.rectangle(0, 0, ANCHO, ALTO, COLOR_OSCURO, ALFA_OSCURO).setOrigin(0);
    crearRodilloCreditos(this, ARRIBA + 2, () => this.mostrarGracias());
  }

  /** Baja la foto con el epígrafe como PNG, sin servidor. */
  private guardarFoto() {
    if (!this.fotoPng) return;
    const enlace = document.createElement('a');
    enlace.href = this.fotoPng;
    enlace.download = TEXTOS_FINAL.archivoFoto;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    medirFotoGuardada();
  }
}
