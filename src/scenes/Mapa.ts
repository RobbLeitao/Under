import Phaser from 'phaser';
import { menosMovimiento } from '../systems/preferencias';
import { clic } from '../systems/clic';
import { ANCHO, ALTO, ESCALA } from '../config';
import { LUGARES, MAPA, MS_PAUSA_VEHICULO, TEXTOS_MAPA, VEHICULOS, type LugarMapa, type Vehiculo } from '../data/mapa';
import { lugarCerrado, misionEnCurso, progresoJugador } from '../systems/mapa';
import { medirViaje } from '../systems/medicion';
import { pedirPista } from '../systems/pistas';
import { completarTexto, sinLigaduras } from '../systems/textos';
import { crearBoton } from '../ui/Boton';

const FUENTE = '"Pixelify Sans"';
const COLOR = {
  fondo: 0x15131a,
  tarjeta: 0x1c1924,
  bordeTarjeta: 0x2b2638,
  violeta: 0x2b1d3a,
  dorado: 0xe8c46a,
  claro: 0xf4efe6,
  rojo: 0xc8382e,
  cerrado: 0x3a3348,
  sombra: 0x0e0c14,
  boton: 0x241f2e,
};
const TEXTO = { claro: '#F4EFE6', dorado: '#E8C46A', oscuro: '#15131A', apagado: '#9A8FB0', cerrado: '#6F6880' };

/** El mapa se dibuja a x4 entre x 200 y x 1080; a los costados, dos columnas de 200 px. */
const X_MAPA = 200;
const ANCHO_COLUMNA = 200;
const MARGEN = 12;
const RELLENO = 12;
/** Recuadro central en pantalla y su borde. */
const R = {
  x: X_MAPA + MAPA.recuadro.x * ESCALA,
  y: MAPA.recuadro.y * ESCALA,
  ancho: MAPA.recuadro.ancho * ESCALA,
  alto: MAPA.recuadro.alto * ESCALA,
  borde: 6,
};
/** La foto del lugar, recortada al centro del fondo de su escena (1280x560). */
const FOTO = { ancho: 484, alto: 176 };
const ALTO_BARRA_FICHA = 48;
const MS_FUNDIDO = 400;

/** Orden de las capas: el tránsito pasa por detrás del recuadro, de las etiquetas y de las columnas. */
const CAPA = { fondo: 0, transito: 10, lugares: 20, recuadro: 30, etiquetas: 40, columnas: 50 };


/** Unidades del mapa → píxeles de pantalla. */
const px = (u: number) => X_MAPA + u * ESCALA;
const py = (u: number) => u * ESCALA;

interface EnCalle {
  datos: Vehiculo;
  imagen: Phaser.GameObjects.Image;
  /** Centro, en unidades del mapa (sin redondear). */
  x: number;
  /** Fuera del mapa, esperando para volver a entrar. */
  esperando: boolean;
}

/**
 * El mapa de Mar del Plata (docs/diseno.md y docs/estilo-visual.md, "El mapa"), abierto desde
 * el Phone a pantalla completa. La escena de juego queda en pausa: Cerrar mapa, Esc o la ✕
 * vuelven a ella como estaba; IR lleva a otro lugar con un fundido, como llegar caminando.
 */
export class Mapa extends Phaser.Scene {
  private volverA = '';
  private elegido: LugarMapa | null = null;
  private capaLugares!: Phaser.GameObjects.Container;
  private capaEtiquetas!: Phaser.GameObjects.Container;
  private ficha!: Phaser.GameObjects.Container;
  private textoPista!: Phaser.GameObjects.Text;
  private tarjetaPista!: Phaser.GameObjects.Rectangle;
  /** Hasta dónde puede crecer la tarjeta de la pista (arriba de Cerrar mapa). */
  private limitePista = 0;
  private transito: EnCalle[] = [];
  private yendo = false;

  constructor() {
    super('Mapa');
  }

  init(datos: { volverA: string }) {
    this.volverA = datos.volverA;
    this.elegido = null;
    this.transito = [];
    this.yendo = false;
  }

  create() {
    // Bloquea los toques a la escena de abajo.
    this.add.rectangle(0, 0, ANCHO, ALTO, COLOR.fondo).setOrigin(0).setInteractive();
    // Es una app del Phone: cada toque en algo que se puede tocar (los que tienen la manito:
    // lugares, IR, Pista, cerrar) hace clic. Los fondos que solo frenan toques, no.
    this.input.on('gameobjectdown', (_p: Phaser.Input.Pointer, objeto: Phaser.GameObjects.GameObject) => {
      if (objeto.input?.cursor) clic(this);
    });
    this.add.image(X_MAPA, 0, 'mapa').setOrigin(0).setDepth(CAPA.fondo);

    this.crearTransito();
    this.capaLugares = this.add.container(0, 0).setDepth(CAPA.lugares);
    this.capaEtiquetas = this.add.container(0, 0).setDepth(CAPA.etiquetas);
    this.ficha = this.add.container(0, 0).setDepth(CAPA.recuadro);
    this.crearZonasLugares();
    this.dibujarLugares();
    this.dibujarFicha();
    this.columnaVos();
    this.columnaMision();

    this.input.keyboard?.on('keydown-ESC', () => this.cerrar());
  }

  update(_tiempo: number, delta: number) {
    for (const v of this.transito) {
      if (v.esperando) continue;
      v.x += (v.datos.sentido * v.datos.velocidad * delta) / 1000;
      const mitad = v.datos.ancho / 2;
      const salio = v.datos.sentido === 1 ? v.x - mitad >= MAPA.ancho : v.x + mitad <= 0;
      if (salio) {
        v.esperando = true;
        v.imagen.setVisible(false);
        this.time.delayedCall(Phaser.Math.Between(MS_PAUSA_VEHICULO[0], MS_PAUSA_VEHICULO[1]), () => {
          v.x = v.datos.sentido === 1 ? -mitad : MAPA.ancho + mitad;
          v.esperando = false;
          v.imagen.setVisible(true);
          this.ubicar(v);
        });
        continue;
      }
      this.ubicar(v);
    }
  }

  private cerrar() {
    if (this.yendo) return;
    this.scene.resume(this.volverA);
    this.scene.stop();
  }

  private texto(x: number, y: number, texto: string, tamano: number, color: string, ancho?: number, negrita = false) {
    return this.add.text(x, y, sinLigaduras(texto), {
      fontFamily: FUENTE,
      fontSize: `${tamano}px`,
      fontStyle: negrita ? 'bold' : 'normal',
      color,
      lineSpacing: 4,
      wordWrap: ancho ? { width: ancho, useAdvancedWrap: true } : undefined,
    });
  }

  // ---------- Tránsito ----------

  /**
   * El colectivo, la camioneta de Nube y el auto rojo andan por sus carriles. Arrancan en un
   * lugar al azar para que el mapa no se abra vacío. Con reducir movimiento, quedan quietos.
   */
  private crearTransito() {
    const quietos = menosMovimiento();
    for (const datos of VEHICULOS) {
      const imagen = this.add.image(0, py(datos.y), datos.textura).setDepth(CAPA.transito).setFlipX(datos.sentido === -1);
      const x = quietos ? datos.xQuieto : Phaser.Math.FloatBetween(0, MAPA.ancho);
      const v: EnCalle = { datos, imagen, x, esperando: false };
      this.ubicar(v);
      if (!quietos) this.transito.push(v);
    }
  }

  /** Cada vehículo avanza de a una unidad, sobre la grilla del pixel art. */
  private ubicar(v: EnCalle) {
    v.imagen.x = px(Math.round(v.x - v.datos.ancho / 2)) + (v.datos.ancho * ESCALA) / 2;
  }

  // ---------- Lugares ----------

  private dondeEstas(lugar: LugarMapa) {
    return !!lugar.escena && lugar.escena === this.volverA;
  }

  private cerrado(lugar: LugarMapa) {
    return lugarCerrado(lugar, this.volverA);
  }

  /** Cada lugar se toca en su rectángulo o en su etiqueta. */
  private crearZonasLugares() {
    for (const lugar of LUGARES) {
      const r = lugar.rect;
      const abajo = lugar.yEtiqueta + 7;
      this.add
        .zone(px(r.x) - 4, py(r.y), r.ancho * ESCALA + 8, (abajo - r.y) * ESCALA)
        .setOrigin(0)
        .setDepth(CAPA.etiquetas + 1)
        .setInteractive({ useHandCursor: true })
        .on('pointerup', () => this.elegir(lugar));
    }
  }

  private elegir(lugar: LugarMapa) {
    if (this.yendo) return;
    this.elegido = lugar;
    this.dibujarLugares();
    this.dibujarFicha();
  }

  /** Estado de cada lugar: elegido (borde dorado), cerrado (oscuro, con candado) y su etiqueta. */
  private dibujarLugares() {
    this.capaLugares.removeAll(true);
    this.capaEtiquetas.removeAll(true);
    for (const lugar of LUGARES) {
      const r = lugar.rect;
      const elegido = this.elegido === lugar;
      const cerrado = this.cerrado(lugar);
      const aca = this.dondeEstas(lugar);

      if (cerrado) {
        this.capaLugares.add(this.add.rectangle(px(r.x), py(r.y), r.ancho * ESCALA, r.alto * ESCALA, COLOR.sombra, 0.6).setOrigin(0));
        this.capaLugares.add(this.add.image(px(r.x + r.ancho / 2), py(r.y + r.alto / 2), 'mapa-candado'));
      }
      if (elegido) {
        // Borde de 1 unidad, a 2 unidades del rectángulo, y un halo dorado al 12 %.
        const x = px(r.x - 3);
        const y = py(r.y - 3);
        const ancho = (r.ancho + 6) * ESCALA;
        const alto = (r.alto + 6) * ESCALA;
        this.capaLugares.add(this.add.rectangle(x, y, ancho, alto, COLOR.dorado, 0.12).setOrigin(0));
        this.capaLugares.add(
          this.add.rectangle(x + ESCALA / 2, y + ESCALA / 2, ancho - ESCALA, alto - ESCALA).setOrigin(0).setStrokeStyle(ESCALA, COLOR.dorado),
        );
      }
      this.etiqueta(lugar, { elegido, cerrado, aca });
    }
  }

  /** Placa con el nombre, debajo del lugar: el ancho del lugar más 8 px, centrada. */
  private etiqueta(lugar: LugarMapa, estado: { elegido: boolean; cerrado: boolean; aca: boolean }) {
    const r = lugar.rect;
    const ancho = r.ancho * ESCALA + 8;
    const x = Math.round(px(r.x + r.ancho / 2) - ancho / 2);
    const y = py(lugar.yEtiqueta);
    const alto = estado.aca ? 44 : 26;
    const [fondo, color] = estado.aca
      ? [COLOR.rojo, TEXTO.claro]
      : estado.elegido
        ? [COLOR.dorado, TEXTO.oscuro]
        : estado.cerrado
          ? [COLOR.cerrado, TEXTO.cerrado]
          : [COLOR.claro, TEXTO.oscuro];
    const g = this.add.graphics();
    g.fillStyle(COLOR.fondo).fillRect(x + 6, y + 6, ancho, alto);
    g.fillStyle(COLOR.fondo).fillRect(x, y, ancho, alto);
    g.fillStyle(fondo).fillRect(x + 3, y + 3, ancho - 6, alto - 6);
    this.capaEtiquetas.add(g);
    this.capaEtiquetas.add(this.texto(x + ancho / 2, y + 13, lugar.nombre, 15, color).setOrigin(0.5));
    if (estado.aca) this.capaEtiquetas.add(this.texto(x + ancho / 2, y + 31, TEXTOS_MAPA.aca, 13, color).setOrigin(0.5));
  }

  // ---------- Recuadro central ----------

  /** Sin lugar elegido, UNDER; con uno, su ficha: nombre, ✕, foto, qué es e IR. */
  private dibujarFicha() {
    this.ficha.removeAll(true);
    const g = this.add.graphics();
    g.fillStyle(COLOR.sombra).fillRect(R.x + 8, R.y + 8, R.ancho, R.alto);
    g.fillStyle(COLOR.dorado).fillRect(R.x, R.y, R.ancho, R.alto);
    const lugar = this.elegido;
    g.fillStyle(lugar ? COLOR.tarjeta : COLOR.violeta).fillRect(R.x + R.borde, R.y + R.borde, R.ancho - R.borde * 2, R.alto - R.borde * 2);
    this.ficha.add(g);
    // El recuadro tapa el mapa: los toques no pasan a los lugares de abajo.
    this.ficha.add(this.add.zone(R.x, R.y, R.ancho, R.alto).setOrigin(0).setInteractive());
    if (lugar) this.fichaLugar(lugar);
    else this.fichaUnder();
  }

  private fichaUnder() {
    const cx = R.x + R.ancho / 2;
    // Sombra dura, como en la pantalla de inicio.
    this.ficha.add(this.texto(cx + 6, 302, 'UNDER', 112, TEXTO.oscuro, undefined, true).setOrigin(0.5));
    this.ficha.add(this.texto(cx, 296, 'UNDER', 112, TEXTO.dorado, undefined, true).setOrigin(0.5));
    this.ficha.add(this.texto(cx, 392, TEXTOS_MAPA.ciudad, 28, TEXTO.claro).setOrigin(0.5));
    this.ficha.add(this.texto(cx, 448, TEXTOS_MAPA.elegir, 20, TEXTO.apagado).setOrigin(0.5));
  }

  private fichaLugar(lugar: LugarMapa) {
    const x0 = R.x + R.borde;
    const y0 = R.y + R.borde;
    const ancho = R.ancho - R.borde * 2;

    // Barra con el nombre y la ✕ (cierra el mapa).
    this.ficha.add(this.add.rectangle(x0, y0, ancho, ALTO_BARRA_FICHA, COLOR.fondo).setOrigin(0));
    this.ficha.add(this.texto(x0 + 16, y0 + ALTO_BARRA_FICHA / 2, lugar.nombre, 22, TEXTO.claro).setOrigin(0, 0.5));
    const cruz = this.add
      .rectangle(x0 + ancho - ALTO_BARRA_FICHA, y0, ALTO_BARRA_FICHA, ALTO_BARRA_FICHA, COLOR.boton)
      .setOrigin(0)
      .setStrokeStyle(4, COLOR.cerrado)
      .setInteractive({ useHandCursor: true })
      .on('pointerup', () => this.cerrar());
    this.ficha.add(cruz);
    this.ficha.add(this.texto(cruz.x + ALTO_BARRA_FICHA / 2, y0 + ALTO_BARRA_FICHA / 2, '✕', 24, TEXTO.claro).setOrigin(0.5));

    // La foto: el fondo base de la escena, recortado al centro.
    const yFoto = y0 + ALTO_BARRA_FICHA;
    if (lugar.foto && this.textures.exists(lugar.foto)) {
      const fondo = this.textures.get(lugar.foto).getSourceImage();
      const cx = Math.round((fondo.width - FOTO.ancho) / 2);
      const cy = Math.round((fondo.height - FOTO.alto) / 2);
      this.ficha.add(this.add.image(x0 - cx, yFoto - cy, lugar.foto).setOrigin(0).setCrop(cx, cy, FOTO.ancho, FOTO.alto));
    } else {
      this.ficha.add(this.add.rectangle(x0, yFoto, FOTO.ancho, FOTO.alto, COLOR.fondo).setOrigin(0));
      this.ficha.add(this.add.image(x0 + FOTO.ancho / 2, yFoto + FOTO.alto / 2, 'mapa-candado').setScale(2));
    }

    // Qué es y, abajo a la derecha, IR (o Cerrado). Donde estás, sin IR.
    const yAbajo = yFoto + FOTO.alto;
    const altoAbajo = R.y + R.alto - R.borde - yAbajo;
    const BOTON = { ancho: 136, alto: 52 };
    const xBoton = x0 + ancho - 16 - BOTON.ancho;
    const yBoton = yAbajo + Math.round((altoAbajo - BOTON.alto) / 2);
    const conBoton = !this.dondeEstas(lugar);
    const anchoLinea = (conBoton ? xBoton - 16 : x0 + ancho - 16) - (x0 + 16);
    const linea = this.texto(x0 + 16, 0, lugar.linea, 18, TEXTO.claro, anchoLinea);
    linea.y = yAbajo + Math.round((altoAbajo - linea.height) / 2);
    this.ficha.add(linea);
    if (!conBoton) return;

    if (this.cerrado(lugar)) {
      // No hace nada.
      this.ficha.add(this.add.rectangle(xBoton, yBoton, BOTON.ancho, BOTON.alto, COLOR.boton).setOrigin(0).setStrokeStyle(4, COLOR.cerrado));
      this.ficha.add(this.add.image(xBoton + 28, yBoton + BOTON.alto / 2, 'mapa-candado'));
      this.ficha.add(this.texto(xBoton + 50, yBoton + BOTON.alto / 2, TEXTOS_MAPA.cerrado, 20, TEXTO.cerrado).setOrigin(0, 0.5));
      return;
    }
    // IR: dorado, con borde claro y sombra dura.
    this.ficha.add(this.add.rectangle(xBoton + 4, yBoton + 4, BOTON.ancho, BOTON.alto, COLOR.sombra).setOrigin(0));
    const ir = this.add
      .rectangle(xBoton, yBoton, BOTON.ancho, BOTON.alto, COLOR.dorado)
      .setOrigin(0)
      .setStrokeStyle(4, COLOR.claro)
      .setInteractive({ useHandCursor: true });
    const textoIr = this.texto(xBoton + BOTON.ancho / 2, yBoton + BOTON.alto / 2, TEXTOS_MAPA.ir, 24, TEXTO.oscuro).setOrigin(0.5);
    ir.on('pointerdown', () => {
      ir.setPosition(xBoton + 4, yBoton + 4);
      textoIr.setPosition(xBoton + 4 + BOTON.ancho / 2, yBoton + 4 + BOTON.alto / 2);
    });
    const soltar = () => {
      ir.setPosition(xBoton, yBoton);
      textoIr.setPosition(xBoton + BOTON.ancho / 2, yBoton + BOTON.alto / 2);
    };
    ir.on('pointerout', soltar);
    ir.on('pointerup', () => {
      soltar();
      this.ir(lugar);
    });
    this.ficha.add([ir, textoIr]);
  }

  /**
   * IR: fundido a negro y el lugar arranca con el jugador en su inicio, como si hubiera llegado
   * (la escena de antes hace lo suyo al irse, y la nueva guarda dónde quedó el jugador).
   */
  private ir(lugar: LugarMapa) {
    const destino = lugar.escena;
    if (this.yendo || !destino || this.cerrado(lugar) || this.dondeEstas(lugar)) return;
    this.yendo = true;
    medirViaje(this.volverA, destino);
    this.cameras.main.fadeOut(MS_FUNDIDO, 0, 0, 0);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      const juego = this.scene.get(this.volverA) as Partial<{ antesDeViajar: () => void }> | null;
      juego?.antesDeViajar?.();
      this.scene.stop(this.volverA);
      this.scene.start(destino, { viaje: true });
    });
  }

  // ---------- Columnas ----------

  private columna(x: number) {
    this.add.rectangle(x, 0, ANCHO_COLUMNA, ALTO, COLOR.fondo).setOrigin(0).setDepth(CAPA.columnas).setInteractive();
  }

  private tarjeta(x: number, y: number, alto: number) {
    return this.add
      .rectangle(x + MARGEN, y, ANCHO_COLUMNA - MARGEN * 2, alto, COLOR.tarjeta)
      .setOrigin(0)
      .setStrokeStyle(2, COLOR.bordeTarjeta)
      .setDepth(CAPA.columnas);
  }

  /** Izquierda: VOS, el nombre del jugador y cuánto lleva. */
  private columnaVos() {
    this.columna(0);
    const x = MARGEN + RELLENO;
    const anchoTexto = ANCHO_COLUMNA - (MARGEN + RELLENO) * 2;
    const d = CAPA.columnas + 1;
    let y = MARGEN + RELLENO;
    this.texto(x, y, TEXTOS_MAPA.vos, 16, TEXTO.dorado).setDepth(d);
    y += 28;
    const nombre = this.texto(x, y, completarTexto('{jugador}'), 22, TEXTO.claro, anchoTexto).setDepth(d);
    y += nombre.height + 20;

    const progreso = progresoJugador();
    for (const clave of ['misiones', 'figuritas', 'temas', 'lugares'] as const) {
      const { tengo, total } = progreso[clave];
      this.texto(x, y, TEXTOS_MAPA.barras[clave], 16, TEXTO.claro).setDepth(d);
      this.texto(x + anchoTexto, y, `${tengo}/${total}`, 16, TEXTO.apagado).setOrigin(1, 0).setDepth(d);
      y += 24;
      this.add.rectangle(x, y, anchoTexto, 8, COLOR.bordeTarjeta).setOrigin(0).setDepth(d);
      const lleno = total ? Math.round((anchoTexto * Math.min(tengo, total)) / total / ESCALA) * ESCALA : 0;
      if (lleno) this.add.rectangle(x, y, lleno, 8, COLOR.dorado).setOrigin(0).setDepth(d);
      y += 24;
    }
    this.tarjeta(0, MARGEN, y - MARGEN);
  }

  /** Derecha: la misión en curso, Pista (la misma que la lamparita) y Cerrar mapa. */
  private columnaMision() {
    const x0 = ANCHO - ANCHO_COLUMNA;
    this.columna(x0);
    const x = x0 + MARGEN + RELLENO;
    const anchoTexto = ANCHO_COLUMNA - (MARGEN + RELLENO) * 2;
    const d = CAPA.columnas + 1;
    const mision = misionEnCurso();

    let y = MARGEN + RELLENO;
    this.texto(x, y, TEXTOS_MAPA.misionEnCurso, 14, TEXTO.dorado).setDepth(d);
    y += 26;
    const titulo = this.texto(x, y, mision.titulo, 20, TEXTO.claro, anchoTexto).setDepth(d);
    y += titulo.height + 8;
    const linea = this.texto(x, y, completarTexto(mision.linea), 16, TEXTO.apagado, anchoTexto).setDepth(d);
    y += linea.height + RELLENO;
    this.tarjeta(x0, MARGEN, y - MARGEN);

    // Pista: violeta con borde dorado y la lamparita.
    y += 16;
    const xBoton = x0 + MARGEN;
    const anchoBoton = ANCHO_COLUMNA - MARGEN * 2;
    const pista = this.add
      .rectangle(xBoton, y, anchoBoton, 52, COLOR.violeta)
      .setOrigin(0)
      .setStrokeStyle(4, COLOR.dorado)
      .setDepth(d)
      .setInteractive({ useHandCursor: true })
      .on('pointerup', () => this.darPista());
    this.add.image(xBoton + 32, y + 26, 'lamparita').setDepth(d);
    this.texto(xBoton + 60, y + 26, TEXTOS_MAPA.pista, 22, TEXTO.claro).setOrigin(0, 0.5).setDepth(d);
    pista.on('pointerdown', () => pista.setFillStyle(COLOR.cerrado));
    pista.on('pointerout', () => pista.setFillStyle(COLOR.violeta));
    y += 52 + 16;

    // Lo que piensa el jugador al pedir la pista.
    const yCerrar = ALTO - MARGEN - 16 - 52;
    this.limitePista = yCerrar - 16;
    this.tarjetaPista = this.tarjeta(x0, y, 0).setVisible(false);
    this.textoPista = this.texto(x, y + RELLENO, '', 16, TEXTO.claro, anchoTexto).setDepth(d);

    crearBoton(this, xBoton, yCerrar, anchoBoton, TEXTOS_MAPA.cerrar, () => this.cerrar(), 'oscuro').setDepth(d);
  }

  /** La misma pista que la lamparita (la suave y después la concreta), medida igual. */
  private darPista() {
    if (this.yendo) return;
    const { texto } = pedirPista(this.volverA);
    this.textoPista.setFontSize(16).setText(completarTexto(texto));
    // Si no entra, más chica.
    if (this.textoPista.y + this.textoPista.height > this.limitePista - RELLENO) this.textoPista.setFontSize(14);
    // La tarjeta se ajusta al texto.
    const { x, y } = this.tarjetaPista;
    this.tarjetaPista.destroy();
    const alto = Math.min(this.textoPista.y + this.textoPista.height + RELLENO, this.limitePista) - y;
    this.tarjetaPista = this.tarjeta(x - MARGEN, y, alto);
  }
}
