import Phaser from 'phaser';
import { ANCHO, ALTO_ESCENA, BOTONES_ARRIBA, ESCALA } from '../config';
import type { DatosEscena, Decorado, Lado, Personaje, PuntoInteres, Respuesta, Superficie } from '../data/escenas';
import { RESPUESTAS_POR_DEFECTO, RESPUESTA_USAR_POR_DEFECTO } from '../data/acciones';
import { DIALOGOS, type ClaveHablante, type Dialogo, type Linea } from '../data/dialogos';
import { OBJETOS } from '../data/objetos';
import { RESPUESTA_NO_COMBINA } from '../data/combinaciones';
import type { Accion, Condicion, Efecto, Mision, Regla } from '../data/misiones/tipos';
import { cumple, firmaEn, guardarEscena, guardarFirma, hayNovedades, marcarVisita } from '../systems/estado';
import { pixelesFirma, type FuenteFibron } from '../systems/firmas';
import { cargarNombre } from '../systems/guardado';
import { contarSinAvance, pedirPista } from '../systems/pistas';
import { dialogoNpc } from '../systems/npc';
import { aplicarEfectos, buscarCombinacion, buscarRegla, misionQueTermina, texturaDe } from '../systems/misiones';
import { inventario } from '../systems/inventario';
import { cortarFragmento, estaSonando, hayFragmento, tocarFragmento } from '../systems/musica';
import { clic } from '../systems/clic';
import { elegirColor, texturaPintada } from '../systems/colores';
import { detenerAmbiente, iniciarAmbiente, pasaUnAuto } from '../systems/ambiente';
import { BarraAcciones } from '../ui/BarraAcciones';
import { reproducirDialogo } from '../ui/Vineta';
import { mostrarMisionCumplida } from '../ui/PanelMision';
import { NUBE } from '../data/nube';
import { TRANSITO, sortearVehiculo, vehiculosDe, type DatosVehiculo } from '../data/transito';
import { menosMovimiento } from '../systems/preferencias';
import { Camioneta, msHastaPoderPasar, registrarPasada } from './Camioneta';
import { Vehiculo } from './Vehiculo';
import { Gente, type Peaton } from './Gente';
import { PASO_GENTE } from '../data/gente';

/** Velocidad del jugador, en píxeles por segundo. */
const VELOCIDAD = 260;
/** Mitad del ancho del cuerpo del jugador en el piso, en unidades (para los choques). */
const MITAD_JUGADOR = 6;
/** Cuántas veces se rodean obstáculos al armar una ruta. */
const RODEOS_MAXIMOS = 4;
/** Cuántas veces se rehace la ruta hacia un mismo destino si alguien se cruza. */
const RECALCULOS_MAXIMOS = 3;
/** El perro se frena cada tanto: cuánto camina entre paradas y cuánto dura cada parada. */
const MS_PASEO_CAMINA = [3000, 8000];
const MS_PASEO_QUIETO = [1500, 4000];
/** Cada cuánto pasa un auto por la avenida (sonido ambiente). */
const MS_ENTRE_AUTOS = [7000, 18000];
/** Con teclado, el movimiento en profundidad (arriba/abajo) es más lento: la vereda es angosta. */
const FACTOR_PROFUNDIDAD = 0.5;
const { lado: LADO_BOTON, margen: MARGEN_BOTONES, separacion: SEPARACION_BOTONES } = BOTONES_ARRIBA;
/** Cada cuánto se cuenta el tiempo sin avance (para que la lamparita titile). */
const MS_CHEQUEO_AVANCE = 1000;
/** Tocar el piso a menos de esto del borde (en unidades) lleva a la escena de al lado. */
const MARGEN_SALIDA = 12;
/** Al entrar o salir por un borde, el jugador arranca o termina fuera de la pantalla, a esta distancia (unidades). */
const AFUERA = 12;
/** Al entrar por un borde, cuánto camina hacia adentro (unidades desde el borde de la zona caminable). */
const PASOS_ENTRADA = 16;
/** Fundido al pasar de una escena a otra. */
const MS_FUNDIDO = 280;
/** Cada cuánto se revisa si la escena quedó libre (sin diálogo, pista ni escena automática). */
const MS_REVISAR_LIBRE = 200;
/** Las firmas que van sobre el fondo: por encima de él y de los carteles, detrás de todo lo demás. */
const PROFUNDIDAD_FIRMA = 0.5;
/** Velocidad de los personajes en las escenas automáticas (Jota, Raulo, El Peke), en unidades por segundo. */
const VELOCIDAD_PERSONAJE = 28;

/**
 * De los que comparten clave (el mismo personaje o punto en otro lugar según el avance), el
 * primero cuya condición se cumple; si ninguna se cumple, el primero. Se elige al entrar.
 */
function elegirVariantes<T extends { clave: string }>(lista: T[], condicion: (item: T) => boolean): T[] {
  const elegido = (clave: string) => {
    const variantes = lista.filter((i) => i.clave === clave);
    return variantes.find(condicion) ?? variantes[0];
  };
  return lista.filter((item) => elegido(item.clave) === item);
}

type Direccion = 'izquierda' | 'derecha' | 'arriba' | 'abajo';

/** Cómo se entra a una escena de juego: por qué borde y a qué altura de la vereda (unidades). */
export interface EntradaEscena {
  entrada?: Lado;
  y?: number;
  /** Sin borde: dónde aparece el jugador (unidades), en lugar del inicio de la escena. */
  x?: number;
  /** Llegó con el mapa: aparece en el inicio de la escena, con un fundido desde negro. */
  viaje?: boolean;
}

/** Un personaje que pasea solo por la vereda (el perro, los NPC). */
interface Paseante {
  sprite: Phaser.GameObjects.Sprite;
  datos: Personaje;
  /** 1 hacia la derecha, -1 hacia la izquierda. */
  sentido: 1 | -1;
  /** Posición en píxeles sin redondear (el sprite se ajusta a la grilla de 4 px). */
  x: number;
  quietoHasta: number;
  proximaParada: number;
  /**
   * Cambió el avance y el personaje que corresponde ya no pasea (Raulo, al terminar la misión 2):
   * vuelve a su lugar en cuanto la escena queda libre y deja de pasear.
   */
  fin: boolean;
}

/** Un gesto en curso (la hoja -habla una vez): hasta cuándo dura y sobre qué textura base. */
interface GestoEnCurso {
  hasta: number;
  base: string;
}

export const entre = ([min, max]: readonly number[]) => min + Math.random() * (max - min);

/** Un punto del piso, en píxeles (posición de los pies). */
export interface Punto {
  x: number;
  y: number;
}

/** Lo que ocupa un personaje en el piso, en píxeles: no se puede atravesar. */
interface Obstaculo extends Punto {
  /** Distancia mínima en x entre su centro y el del jugador (incluye el cuerpo del jugador). */
  mitadAncho: number;
  /** Cuánto ocupa hacia atrás y hacia adelante de sus pies. */
  mitadFondo: number;
}

/**
 * Escena de juego armada a partir de sus datos (data/escenas.ts) y de las misiones que pasan
 * ahí: fondo, decorados, objetos, personajes y puntos para tocar. Se camina tocando el piso
 * o con el teclado (flechas o WASD); al tocar a alguien o algo, el jugador se acerca y se
 * elige una acción en la barra. Esc o P pausan; H (o la lamparita) pide una pista. Por los bordes con `salidas` se pasa
 * caminando a la escena de al lado.
 */
export abstract class EscenaJuego extends Phaser.Scene {
  protected jugador!: Phaser.GameObjects.Sprite;
  /** Posición de los pies del jugador. */
  protected pies = { x: 0, y: 0 };
  /** Puntos que le faltan recorrer al jugador al caminar tocando (esquiva obstáculos). */
  private ruta: Punto[] = [];
  /** Adónde va la ruta actual (para recalcularla si alguien se cruza). */
  private destino: Punto | null = null;
  private recalculada = false;
  private recalculos = 0;
  /** El jugador está caminando (con la animación de caminar puesta). */
  private caminando = false;
  private paseantes: Paseante[] = [];
  /** Zonas tocables de cada punto: las de un paseante se mueven con él. */
  private zonas = new Map<string, Phaser.GameObjects.Zone>();
  protected barra!: BarraAcciones;
  private seleccionado: PuntoInteres | null = null;
  /** Se cumple cuando el jugador termina de caminar (o cuando lo interrumpen). */
  protected llegada: Promise<void> = Promise.resolve();
  private alLlegar?: () => void;
  /** Mientras hay un diálogo o una animación, las acciones nuevas se ignoran. */
  protected ocupado = false;
  private objetosEnEscena: { sprite: Phaser.GameObjects.Image; datos: DatosEscena['objetos'][number] }[] = [];
  /** Hay un diálogo, una animación o un panel en pantalla: el teclado no mueve al jugador. */
  protected enDialogo = false;
  private teclas: Record<Direccion, Phaser.Input.Keyboard.Key[]> = { izquierda: [], derecha: [], arriba: [], abajo: [] };
  private moviendoConTeclado = false;
  private fondo!: Phaser.GameObjects.Image;
  /** Borde hacia el que camina el jugador para irse de la escena (al tocar el piso cerca del borde). */
  private salidaPendiente: Lado | null = null;
  private saliendo = false;
  /** Por dónde entró el jugador a la escena (null si arrancó ahí). */
  protected entrada: EntradaEscena = {};
  /** La escena se apagó (el jugador se fue): lo que estaba esperando se corta. */
  protected apagada = false;
  /**
   * Los personajes y los puntos de esta visita: de los que comparten clave, el que corresponde
   * al avance al entrar (Nikola en la fila de Vorterix o junto a El Peke).
   */
  protected personajes: Personaje[] = [];
  protected puntos: PuntoInteres[] = [];
  private decorados: { imagen: Phaser.GameObjects.Image; datos: Decorado }[] = [];
  /** El jugador ya dijo que no tiene nada que hacer por ese borde (hasta que se aleje o toque de nuevo). */
  private avisoBorde: Lado | null = null;
  /** Quienes hablan en el diálogo que está en pantalla: si pasean, se frenan y miran al jugador. */
  private enCharla = new Set<ClaveHablante>();
  /**
   * Personajes que ya no corresponden al avance pero se quedan hasta que el jugador se va, porque
   * el que los reemplaza pasea y solo entra al llegar a la escena (Nikola, al terminar la misión 1).
   */
  private quedan = new Set<string>();
  /** Quién está en la calle (un vehículo del tránsito o una camioneta): pasan de a uno. */
  private enLaCalle: string | null = null;
  /** La gente y los perros que cruzan por el fondo de la vereda (null donde no pasan). */
  private gente: Gente | null = null;
  /** El que cruza y el jugador tocó: las acciones de la barra van para él (no se camina hacia él). */
  private peatonElegido: Peaton | null = null;
  /** Con Menos movimiento, los personajes en plena misión se quedan quietos y sin gestos. */
  private sinMovimiento = false;
  /** Los gestos en curso, por personaje. */
  private gestos = new Map<string, GestoEnCurso>();
  /** Cuándo hace su próximo gesto cada personaje con `gesto`. */
  private proximoGesto = new Map<string, number>();
  /**
   * Personajes que una escena automática tiene en su lugar (`aSuLugar`): no caminan ni
   * gesticulan hasta que los suelta. Se cuenta: si dos escenas lo retienen a la vez (la visita
   * de Nube y el depósito), sigue retenido hasta que lo suelten las dos.
   */
  private retenidos = new Map<string, number>();

  protected constructor(
    protected readonly datos: DatosEscena,
    protected readonly misiones: Mision[],
  ) {
    super(datos.clave);
  }

  /** Deja todo como nuevo: la escena se vuelve a crear cada vez que se entra. */
  init(entrada?: EntradaEscena) {
    this.entrada = entrada ?? {};
    this.pies = { x: 0, y: 0 };
    this.ruta = [];
    this.destino = null;
    this.recalculada = false;
    this.caminando = false;
    this.paseantes = [];
    this.zonas = new Map();
    this.seleccionado = null;
    this.llegada = Promise.resolve();
    this.alLlegar = undefined;
    this.ocupado = false;
    this.objetosEnEscena = [];
    this.enDialogo = false;
    this.moviendoConTeclado = false;
    this.salidaPendiente = null;
    this.saliendo = false;
    this.apagada = false;
    this.decorados = [];
    this.avisoBorde = null;
    this.enCharla = new Set();
    this.quedan = new Set();
    this.enLaCalle = null;
    this.gente = null;
    this.peatonElegido = null;
    this.gestos = new Map();
    this.proximoGesto = new Map();
    this.retenidos = new Map();
  }

  create() {
    guardarEscena(this.datos.clave);
    marcarVisita(this.datos.clave);
    this.personajes = elegirVariantes(this.datos.personajes, (p) => cumple(p.si));
    this.puntos = elegirVariantes(this.datos.puntos, (p) => cumple(p.si));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => (this.apagada = true));
    this.sinMovimiento = menosMovimiento();
    this.fondo = this.add.image(0, 0, this.texturaFondo()).setOrigin(0);

    for (const c of this.datos.carteles) {
      this.add
        .text(c.x * ESCALA, c.y * ESCALA, c.texto, {
          fontFamily: '"Pixelify Sans"',
          fontSize: `${Math.round(c.tamano * ESCALA)}px`,
          color: c.color,
        })
        .setOrigin(0.5);
    }

    for (const p of this.personajes) {
      const sprite = this.add
        .sprite(p.x * ESCALA, p.y * ESCALA, this.texturaPersonaje(p))
        .setOrigin(0.5, 1)
        .setDepth(p.y * ESCALA)
        .setName(p.clave);
      // Los de visita (Nube) arrancan escondidos: los muestra la escena.
      if (p.visita) sprite.setVisible(false);
      // Jota es diestro: su sprite nunca se espeja, ni aunque algo lo pida al caminar.
      if (p.sinEspejar) {
        sprite.setFlipX = () => sprite;
        sprite.setFlip = () => sprite;
        sprite.toggleFlipX = () => sprite;
      }
      if (p.paseo) {
        const ahora = this.time.now;
        const pausa = p.paseo.pausa;
        this.paseantes.push({
          sprite,
          datos: p,
          sentido: Math.random() < 0.5 ? 1 : -1,
          x: sprite.x,
          // En plena misión arranca quieto en su lugar y solo se frena en las puntas. Con el
          // reloj del juego, que es el que recibe update().
          quietoHasta: pausa ? this.game.loop.time + entre(pausa) : 0,
          proximaParada: pausa ? Infinity : ahora + entre(MS_PASEO_CAMINA),
          fin: false,
        });
      }
    }

    // Decorados que se ordenan por profundidad con el jugador (la parada de colectivo, las farolas).
    for (const d of this.datos.decorados) {
      const imagen = this.add.image(d.x * ESCALA, d.y * ESCALA, d.textura).setOrigin(0).setDepth(d.base * ESCALA);
      this.decorados.push({ imagen, datos: d });
    }

    for (const datos of this.datos.objetos) {
      // Los que van con un decorado (el cartel en la parada) se ordenan con él, por encima.
      const decorado = this.datos.decorados.find((d) => d.textura === datos.decorado);
      const sprite = this.add
        .image(datos.x * ESCALA, datos.y * ESCALA, datos.textura)
        .setOrigin(0)
        .setDepth(decorado ? decorado.base * ESCALA + 0.2 : datos.y * ESCALA + 1);
      this.objetosEnEscena.push({ sprite, datos });
      if (datos.brilla) this.destello(sprite);
    }

    // Las firmas con el fibrón que ya estaban.
    for (const superficie of this.datos.superficies ?? []) {
      const nombre = firmaEn(this.claveFirma(superficie));
      if (nombre) this.dibujarFirma(superficie, nombre);
    }

    this.colocarJugador();
    this.jugador = this.add.sprite(0, 0, 'jugador').setOrigin(0.5, 1);
    this.actualizarJugador();

    this.barra = new BarraAcciones(this, {
      alElegirVerbo: (verbo) => this.actuar(verbo),
      alTocarPhone: () => this.abrirPhone(),
      alSoltarObjeto: (objeto, x, y) => this.soltarObjeto(objeto, x, y),
      alMirarObjeto: (objeto) => void this.mirarObjeto(objeto),
      alCombinar: (a, b) => void this.combinar(a, b),
    });

    this.barra.setNovedad(hayNovedades());
    // Al volver del Phone, el punto de novedades se apaga y vuelve la música de fondo (abrir el
    // Phone la corta). Los eventos de la escena sobreviven a un reinicio, así que se sueltan al apagarla.
    const alVolver = () => {
      this.barra.setNovedad(hayNovedades());
      this.tocarMusicaFondo();
    };
    this.events.on(Phaser.Scenes.Events.RESUME, alVolver);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off(Phaser.Scenes.Events.RESUME, alVolver));

    this.crearBotonPausa();
    this.crearBotonPistas();
    this.crearTeclas();

    // Se crean al revés: en Phaser la última zona queda arriba, y así gana la primera de la
    // lista (los personajes) cuando se superpone con un objeto del fondo, igual que al soltar.
    for (const punto of [...this.puntos].reverse()) {
      const z = punto.zona;
      const zona = this.add
        .zone(z.x * ESCALA, z.y * ESCALA, z.ancho * ESCALA, z.alto * ESCALA)
        .setOrigin(0)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', () => this.tocarPunto(punto));
      this.zonas.set(punto.clave, zona);
    }
    this.actualizarApariencias();

    // Ambiente de calle: rumor de fondo y, cada tanto, un auto que se oye pasar. Adentro (el
    // backstage), no. Donde los autos se ven pasar (el tránsito), suena cada uno al pasar.
    const hayTransito = this.datos.camioneta !== undefined && !menosMovimiento();
    if (!this.datos.interior) iniciarAmbiente(this);
    if (!this.datos.interior && !hayTransito) {
      const programarAuto = () =>
        this.time.delayedCall(entre(MS_ENTRE_AUTOS), () => {
          pasaUnAuto();
          programarAuto();
        });
      programarAuto();
    }
    if (this.datos.camioneta === 'pasa') this.programarCamioneta();
    if (hayTransito) this.programarTransito();
    // La gente y los perros, por el fondo de la vereda (data/gente.ts). No en interiores ni shows.
    if (!this.datos.interior && PASO_GENTE.escenas.includes(this.datos.clave)) {
      this.gente = new Gente(this, {
        yPies: this.datos.zonaCaminable.yMin - 1,
        puedeSalir: () => this.libre(),
        alIrse: (peaton) => {
          if (this.peatonElegido !== peaton) return;
          this.peatonElegido = null;
          if (!this.seleccionado) this.barra.setObjetivo(null);
        },
      });
    }
    this.tocarMusicaFondo();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      detenerAmbiente();
      // Un fragmento de fondo (el riff de la entrada) no sigue sonando en otra escena.
      cortarFragmento();
    });

    this.input.on('pointerdown', (puntero: Phaser.Input.Pointer, tocados: Phaser.GameObjects.GameObject[]) => {
      if (puntero.y >= ALTO_ESCENA || tocados.length > 0 || this.ocupado) return;
      this.avisoBorde = null;
      // Lo de la escena ya ganó (tocados): si el toque cae sobre alguien que cruza, se lo elige.
      const peaton = this.gente?.tocado(puntero.x, puntero.y);
      if (peaton) {
        const objeto = this.barra.objetoElegido;
        this.elegirPeaton(peaton);
        if (objeto) {
          this.barra.elegirObjeto(null);
          void this.actuar({ usar: objeto });
        }
        return;
      }
      this.seleccionado = null;
      this.peatonElegido = null;
      this.barra.elegirObjeto(null);
      this.barra.setObjetivo(null);
      this.caminarHacia(puntero.x, puntero.y);
      const lado = this.ladoDeSalida(puntero.x);
      if (lado) {
        this.salidaPendiente = lado;
        if (this.ruta.length === 0) this.salir(lado);
      }
    });

    if (this.entrada.entrada || this.entrada.viaje) this.cameras.main.fadeIn(MS_FUNDIDO, 0, 0, 0);

    // Solo en desarrollo: ?dialogo=clave muestra ese diálogo al entrar y ?phone abre el Phone.
    const parametros = import.meta.env.DEV ? new URLSearchParams(location.search) : null;
    const atajo = parametros?.get('dialogo');
    if (parametros?.has('phone')) {
      this.time.delayedCall(0, () => this.abrirPhone());
    } else if (atajo && atajo in DIALOGOS) {
      void this.dialogo(DIALOGOS[atajo as keyof typeof DIALOGOS]);
    } else {
      this.alEmpezar();
    }
  }

  /**
   * Lo que pasa al llegar a la escena. Por defecto, si se entró por un borde, el jugador
   * camina unos pasos hacia adentro. Cada escena puede sumar lo suyo (la entrada de Nikola).
   */
  protected alEmpezar() {
    if (this.entrada.entrada) void this.automatico(this.entrarCaminando());
  }

  /**
   * La camioneta de Nube cruza la calle de un borde al otro, en un sentido al azar, cada tanto
   * (data/nube.ts). Entre pasada y pasada hay siempre una espera mínima, aunque el jugador
   * cambie de escena.
   */
  private programarCamioneta() {
    const camioneta = new Camioneta(this);
    // Solo en desarrollo: ?camioneta hace que pase enseguida, para probarla.
    const apurada = import.meta.env.DEV && new URLSearchParams(location.search).has('camioneta');
    const programar = (primera = false) => {
      const ms = apurada && primera ? 1000 : Math.max(entre(NUBE.pasada.msEntre), msHastaPoderPasar());
      this.time.delayedCall(ms, () => void pasar());
    };
    const pasar = async () => {
      if (msHastaPoderPasar() > 0 && !apurada) return programar();
      // Con algo estacionado en la calle (la camioneta de Abismal), no pasa: se la llevaría puesta.
      if (this.hayEstacionado()) return programar();
      // De a uno: si pasa un vehículo, espera a que termine.
      await this.tomarCalle('camioneta-nube', false);
      const deIzquierda = Math.random() < 0.5;
      const desde = Camioneta.afuera(deIzquierda ? 'izquierda' : 'derecha');
      const hasta = Camioneta.afuera(deIzquierda ? 'derecha' : 'izquierda');
      registrarPasada();
      pasaUnAuto({ deIzquierda, duracion: Camioneta.duracion(desde, hasta) / 1000 });
      await camioneta.andar(desde, hasta);
      camioneta.esconder();
      this.liberarCalle();
      registrarPasada();
      programar();
    };
    programar(true);
  }

  /**
   * El tránsito (data/transito.ts): cada tanto pasa un vehículo sorteado de un borde al otro,
   * en un sentido al azar. De a uno, contando la camioneta de Nube; no arranca durante un
   * diálogo, una pista o una escena automática (el que ya pasa, termina), ni con algo
   * estacionado en la calle.
   */
  private programarTransito() {
    // Solo en desarrollo: ?transito hace que pase uno enseguida; ?transito=moto-dario, siempre ese.
    const parametros = import.meta.env.DEV ? new URLSearchParams(location.search) : null;
    const elegido = vehiculosDe(this.datos.clave).find((v) => v.clave === parametros?.get('transito'));
    const apurado = parametros?.has('transito') ?? false;
    const vehiculos = new Map<string, Vehiculo>();
    const programar = (ms = entre(TRANSITO.msEntre)) => this.time.delayedCall(ms, () => void pasar());
    const pasar = async () => {
      if (menosMovimiento()) return programar();
      // Con la calle ocupada (otro vehículo, una camioneta estacionada), se vuelve a sortear la espera.
      if (!this.calleLibre()) return programar();
      await this.tomarCalle('transito', true);
      const datos = elegido ?? sortearVehiculo(this.datos.clave);
      let vehiculo = vehiculos.get(datos.clave);
      if (!vehiculo) {
        vehiculo = new Vehiculo(this, { ...datos, yRuedas: TRANSITO.yRuedas });
        vehiculos.set(datos.clave, vehiculo);
      }
      // Un color al azar, distinto del de su pasada anterior (data/transito.ts).
      const c = datos.colores;
      if (c) {
        const tonos = c.variantes[elegirColor(datos.clave, c.variantes.length)];
        const pintar = (cuadros: readonly [string, string]) =>
          cuadros.map((t) => texturaPintada(this, t, c.original, tonos)) as unknown as readonly [string, string];
        const t = datos.texturas;
        vehiculo.pintar({ izquierda: pintar(t.izquierda), derecha: t.derecha && pintar(t.derecha) });
      }
      await this.pasarVehiculo(datos, vehiculo);
      this.liberarCalle();
      programar();
    };
    programar(apurado ? 1000 : undefined);
  }

  /** Una pasada de un vehículo, con su ruido. El 523 frena en la parada si le toca (data/transito.ts). */
  private async pasarVehiculo(datos: DatosVehiculo, vehiculo: Vehiculo) {
    const haciaDerecha = Math.random() < 0.5;
    const desde = vehiculo.afuera(haciaDerecha ? 'izquierda' : 'derecha');
    const hasta = vehiculo.afuera(haciaDerecha ? 'derecha' : 'izquierda');
    const sonar = (ms: number) => {
      if (datos.suena) pasaUnAuto({ deIzquierda: haciaDerecha, duracion: ms / 1000 });
    };
    const p = datos.parada;
    if (!p || p.escena !== this.datos.clave || p.hacia !== (haciaDerecha ? 'derecha' : 'izquierda')) {
      sonar(vehiculo.duracion(desde, hasta));
      await vehiculo.andar(desde, hasta);
    } else {
      // Frena y arranca en msFrenar, sin saltos: al frenar parejo recorre la mitad que a velocidad plena.
      const sentido = haciaDerecha ? 1 : -1;
      const tramo = (datos.velocidad * p.msFrenar) / 2000;
      const antes = p.x - sentido * tramo;
      const despues = p.x + sentido * tramo;
      sonar(vehiculo.duracion(desde, antes) + p.msFrenar);
      await vehiculo.andar(desde, antes);
      await vehiculo.andar(antes, p.x, 'Quad.easeOut', p.msFrenar);
      await vehiculo.quieto(p.msEspera);
      sonar(p.msFrenar + vehiculo.duracion(despues, hasta));
      await vehiculo.andar(p.x, despues, 'Quad.easeIn', p.msFrenar);
      await vehiculo.andar(despues, hasta);
    }
    vehiculo.esconder();
  }

  /** Hay algo estacionado en la calle (la camioneta de Abismal): no pasa nadie. */
  private hayEstacionado() {
    return this.decorados.some((d) => d.imagen.visible && d.datos.base >= TRANSITO.yRuedas);
  }

  /** Nadie anda por la calle ni hay nada estacionado. */
  protected calleLibre() {
    return this.enLaCalle === null && !this.hayEstacionado();
  }

  /**
   * Se cumple cuando `quien` ya tiene la calle para él: libre y, con `conEscenaLibre`, sin
   * diálogo, pista ni escena automática. La ocupa en el mismo momento en que la ve libre, así
   * dos que esperan no salen juntos. Si el jugador se va antes, no se cumple nunca.
   */
  protected tomarCalle(quien: string, conEscenaLibre: boolean): Promise<void> {
    const puede = () => this.calleLibre() && (!conEscenaLibre || this.libre());
    if (puede()) {
      this.enLaCalle = quien;
      return Promise.resolve();
    }
    return new Promise((resolver) => {
      const revision = this.time.addEvent({
        delay: MS_REVISAR_LIBRE,
        loop: true,
        callback: () => {
          if (!puede()) return;
          revision.remove();
          this.enLaCalle = quien;
          resolver();
        },
      });
    });
  }

  /** Ocupa la calle sin esperar (la camioneta de Abismal, que arranca desde donde estaba estacionada). */
  protected ocuparCalle(quien: string) {
    this.enLaCalle = quien;
  }

  protected liberarCalle() {
    this.enLaCalle = null;
  }

  /**
   * No hay diálogo, pista, escena automática ni panel en pantalla, y el jugador no va camino a
   * hacer algo: lo que pasa solo (la visita de Nube) puede seguir.
   */
  protected libre() {
    return !this.ocupado && !this.enDialogo && !this.saliendo && !this.apagada;
  }

  /**
   * Se cumple cuando la escena queda libre. Si el jugador se va antes, no se cumple nunca: lo
   * que esperaba se corta solo, sin errores.
   */
  protected cuandoEsteLibre(): Promise<void> {
    if (this.libre()) return Promise.resolve();
    return new Promise((resolver) => {
      const revision = this.time.addEvent({
        delay: MS_REVISAR_LIBRE,
        loop: true,
        callback: () => {
          if (!this.libre()) return;
          revision.remove();
          resolver();
        },
      });
    });
  }

  /** El jugador tiene elegido a ese personaje o punto. */
  protected elegido(clave: string) {
    return this.seleccionado?.clave === clave;
  }

  /** La música de fondo de la escena (Avtomata en el backstage), si no suena ya algo en el Phone. */
  private tocarMusicaFondo() {
    const musica = this.datos.musicaFondo;
    if (musica && !hayFragmento() && !estaSonando()) void tocarFragmento(this, musica.tema, musica);
  }

  /** Fundido a negro y a otra escena (un show, el backstage). */
  protected fundirA(clave: string, datos?: object, ms = 600): Promise<void> {
    return new Promise<void>((resolver) => {
      this.cameras.main.fadeOut(ms, 0, 0, 0);
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
        this.scene.start(clave, datos);
        resolver();
      });
    });
  }

  /** Posición inicial de los pies: afuera del borde por el que entra, o el punto de inicio de la escena. */
  private colocarJugador() {
    const z = this.datos.zonaCaminable;
    const lado = this.entrada.entrada;
    const y = Phaser.Math.Clamp(this.entrada.y ?? this.datos.inicioJugador.y, z.yMin, z.yMax);
    if (lado) {
      this.pies = { x: this.xAfuera(lado), y: Math.round(y) * ESCALA };
    } else {
      const x = this.entrada.x ?? this.datos.inicioJugador.x;
      this.pies = { x: x * ESCALA, y: Math.round(y) * ESCALA };
    }
  }

  /** x (píxeles) fuera de la pantalla, del lado indicado. */
  private xAfuera(lado: Lado) {
    return (lado === 'izquierda' ? -AFUERA : ANCHO / ESCALA + AFUERA) * ESCALA;
  }

  /**
   * El jugador entra caminando desde fuera de la pantalla hasta `hastaX` (unidades), o unos
   * pasos adentro del borde por el que entró.
   */
  protected entrarCaminando(lado: Lado | undefined = this.entrada.entrada, hastaX?: number): Promise<void> {
    if (!lado) return Promise.resolve();
    const z = this.datos.zonaCaminable;
    const x = hastaX ?? (lado === 'izquierda' ? z.xMin + PASOS_ENTRADA : z.xMax - PASOS_ENTRADA);
    this.pies.x = this.xAfuera(lado);
    this.actualizarJugador();
    this.caminarHacia(x * ESCALA, this.pies.y, false);
    return this.llegada;
  }

  /** Mientras dura algo automático (una entrada, una escena), el jugador no controla nada. */
  protected async automatico<T>(promesa: Promise<T>): Promise<T> {
    this.ocupado = true;
    this.enDialogo = true;
    try {
      return await promesa;
    } finally {
      this.ocupado = false;
      this.enDialogo = false;
    }
  }

  /** Si tocar el piso en x (píxeles) lleva a otra escena, el borde correspondiente. */
  private ladoDeSalida(x: number): Lado | null {
    const z = this.datos.zonaCaminable;
    const u = x / ESCALA;
    if (u <= z.xMin + MARGEN_SALIDA && this.datos.salidas?.izquierda) return 'izquierda';
    if (u >= z.xMax - MARGEN_SALIDA && this.datos.salidas?.derecha) return 'derecha';
    return null;
  }

  /**
   * Lo que hay que hacer antes de irse de la escena (por ejemplo, marcar algo): por un borde
   * (`lado`) o con el mapa (sin lado).
   */
  protected alSalir(_lado?: Lado) {}

  /**
   * Se puede abrir el mapa: no hay diálogo, pista ni escena automática, el jugador no se está
   * yendo y no es un interior (del backstage no se sale caminando).
   */
  puedeAbrirMapa() {
    return !this.ocupado && !this.enDialogo && !this.saliendo && !this.apagada && !this.datos.interior;
  }

  /** El jugador se va con el mapa: lo mismo que antes de salir caminando por un borde. */
  antesDeViajar() {
    this.alSalir();
  }

  /** El jugador sale caminando por un borde y aparece en la escena de al lado, entrando por el borde opuesto. */
  protected salir(lado: Lado) {
    const destino = this.datos.salidas?.[lado];
    if (!destino || this.saliendo) return;
    const cerrada = this.datos.salidasCerradas?.[lado];
    if (cerrada && cumple(cerrada.si)) {
      void this.avisarCerrada(lado, cerrada.respuesta);
      return;
    }
    this.saliendo = true;
    this.ocupado = true;
    this.enDialogo = true;
    this.salidaPendiente = null;
    this.moviendoConTeclado = false;
    this.seleccionado = null;
    this.barra.elegirObjeto(null);
    this.barra.setObjetivo(null);
    this.alSalir(lado);

    // Sigue caminando hasta salir de la pantalla mientras todo se funde a negro.
    this.alLlegar?.();
    this.alLlegar = undefined;
    this.destino = null;
    this.ruta = [{ x: this.xAfuera(lado), y: this.pies.y }];
    this.iniciarPasos();
    const y = Math.round(this.pies.y / ESCALA);
    this.cameras.main.fadeOut(MS_FUNDIDO, 0, 0, 0);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      const entrada: EntradaEscena = { entrada: lado === 'izquierda' ? 'derecha' : 'izquierda', y };
      this.scene.start(destino, entrada);
    });
  }

  /**
   * Por ese borde todavía no se pasa (Mole Club, antes del OK): el jugador se frena y lo dice
   * una vez. Con el teclado no lo repite mientras siga contra el borde; con otro toque, sí.
   */
  private async avisarCerrada(lado: Lado, respuesta: Respuesta) {
    this.salidaPendiente = null;
    if (this.avisoBorde === lado || this.ocupado) return;
    this.avisoBorde = lado;
    this.ruta = [];
    this.destino = null;
    this.moviendoConTeclado = false;
    this.detener();
    this.ocupado = true;
    await this.dialogo(this.comoDialogo(respuesta));
    this.ocupado = false;
  }

  /** Botón de pausa arriba a la derecha; queda por encima de las viñetas. */
  private crearBotonPausa() {
    const x = ANCHO - MARGEN_BOTONES - LADO_BOTON;
    const y = MARGEN_BOTONES;
    const fondo = this.add
      .rectangle(x, y, LADO_BOTON, LADO_BOTON, 0x241f2e, 0.9)
      .setOrigin(0)
      .setStrokeStyle(4, 0x3a3348)
      .setDepth(21000)
      .setInteractive({ useHandCursor: true });
    this.add
      .graphics()
      .setDepth(21001)
      .fillStyle(0xf4efe6)
      .fillRect(x + 18, y + 16, 8, 24)
      .fillRect(x + 30, y + 16, 8, 24);
    fondo.on('pointerup', () => this.abrirPausa());
  }

  /**
   * Botón de pistas, a la izquierda de la pausa: borde dorado y la lamparita. Si pasa un minuto
   * sin avance, titila una vez, suave (docs/estilo-visual.md, Interfaz).
   */
  private crearBotonPistas() {
    // A la izquierda de la pausa, del mismo tamaño.
    const x = ANCHO - MARGEN_BOTONES - LADO_BOTON * 2 - SEPARACION_BOTONES;
    const y = MARGEN_BOTONES;
    const fondo = this.add
      .rectangle(x, y, LADO_BOTON, LADO_BOTON, 0x241f2e, 0.9)
      .setOrigin(0)
      .setStrokeStyle(4, 0xe8c46a)
      .setDepth(21000)
      .setInteractive({ useHandCursor: true });
    const brillo = this.add
      .rectangle(x, y, LADO_BOTON, LADO_BOTON, 0xe8c46a)
      .setOrigin(0)
      .setDepth(21001)
      .setAlpha(0);
    this.add
      .image(x + LADO_BOTON / 2, y + LADO_BOTON / 2, 'lamparita')
      .setDepth(21002);
    fondo.on('pointerup', () => void this.darPista());

    this.time.addEvent({
      delay: MS_CHEQUEO_AVANCE,
      loop: true,
      callback: () => {
        if (!contarSinAvance(MS_CHEQUEO_AVANCE)) return;
        this.tweens.add({ targets: brillo, alpha: 0.35, duration: 450, yoyo: true, ease: 'Sine.easeInOut' });
      },
    });
  }

  /**
   * El jugador piensa en voz alta la pista que corresponde (data/misiones/, campo `pistas`):
   * sobre su cabeza, en su color, como cualquier diálogo.
   */
  private async darPista() {
    if (this.ocupado || this.saliendo || !this.scene.isActive()) return;
    this.ocupado = true;
    const { texto } = pedirPista(this.datos.clave);
    await this.dialogo({ lineas: [{ quien: 'jugador', texto }] });
    this.ocupado = false;
  }

  private abrirPausa() {
    if (!this.scene.isActive() || this.saliendo) return;
    this.scene.launch('Pausa', { volverA: this.scene.key });
    this.scene.pause();
  }

  /**
   * Flechas y WASD. Sin captura de teclas, para no robarle letras a ningún campo de texto.
   * Las teclas son de esta escena: en la pantalla de inicio no existen.
   */
  private crearTeclas() {
    const teclado = this.input.keyboard;
    if (!teclado) return;
    const K = Phaser.Input.Keyboard.KeyCodes;
    const tecla = (codigo: number) => teclado.addKey(codigo, false);
    this.teclas = {
      izquierda: [tecla(K.LEFT), tecla(K.A)],
      derecha: [tecla(K.RIGHT), tecla(K.D)],
      arriba: [tecla(K.UP), tecla(K.W)],
      abajo: [tecla(K.DOWN), tecla(K.S)],
    };
    teclado.on('keydown-ESC', () => this.abrirPausa());
    teclado.on('keydown-P', () => this.abrirPausa());
    teclado.on('keydown-H', () => void this.darPista());
  }

  update(tiempo: number, delta: number) {
    this.moverConTeclado(delta);
    this.seguirRuta(delta);
    // Lejos del borde cerrado, el aviso se puede volver a decir.
    if (this.avisoBorde) {
      const z = this.datos.zonaCaminable;
      const borde = (this.avisoBorde === 'izquierda' ? z.xMin : z.xMax) * ESCALA;
      if (Math.abs(this.pies.x - borde) > MARGEN_SALIDA * ESCALA) this.avisoBorde = null;
    }
    for (const paseante of [...this.paseantes]) this.pasear(paseante, tiempo, delta);
    for (const p of this.personajes) if (p.visita) this.seguirVisita(p);
    this.animarGestos(tiempo);
  }

  /** El jugador tiene elegido a ese personaje o charla con él: se frena y lo mira. */
  private atento(clave: string) {
    const punto = this.personajes.find((p) => p.clave === clave)?.punto ?? clave;
    return this.seleccionado?.clave === punto || this.enCharla.has(clave as ClaveHablante);
  }

  /**
   * Los que tienen `gesto` (data/escenas.ts) hacen cada tanto su hoja -habla una vez, sin sonido.
   * Solo con la escena libre, quietos y a la vista; si el jugador los elige o charla con ellos,
   * el gesto se corta. Con Menos movimiento, nada.
   */
  private animarGestos(tiempo: number) {
    for (const [clave, gesto] of this.gestos) {
      const terminado = tiempo >= gesto.hasta || !this.sprite(clave)?.anims.isPlaying;
      if (terminado || this.atento(clave) || this.retenidos.has(clave)) this.cortarGesto(clave);
    }
    for (const p of this.personajes) {
      if (!p.gesto) continue;
      const sprite = this.sprite(p.clave);
      const proximo = this.proximoGesto.get(p.clave);
      const esperar = () => this.proximoGesto.set(p.clave, tiempo + entre(p.gesto!));
      if (!sprite || this.sinMovimiento || this.retenidos.has(p.clave) || this.atento(p.clave) || !sprite.visible || !this.presente(p)) {
        this.cortarGesto(p.clave);
        esperar();
        continue;
      }
      if (proximo === undefined) esperar();
      else if (tiempo >= proximo) {
        esperar();
        if (this.libre() && !sprite.anims.isPlaying) this.hacerGesto(p, tiempo);
      }
    }
  }

  /** El personaje hace su hoja -habla una vez y después vuelve al cuadro quieto (sin balbuceo). */
  private hacerGesto(p: Personaje, tiempo: number) {
    const sprite = this.sprite(p.clave);
    const base = this.texturaPersonaje(p);
    const animacion = this.anims.get(`${base}-habla`);
    if (!sprite || !animacion || this.sinMovimiento) return;
    sprite.play({ key: animacion.key, repeat: 0 });
    this.gestos.set(p.clave, { hasta: tiempo + (animacion.frames.length / animacion.frameRate) * 1000, base });
  }

  /**
   * Corta un gesto en curso y deja el cuadro quieto. Si el personaje ya está en un diálogo, el
   * diálogo maneja su animación: no se le toca.
   */
  private cortarGesto(clave: string) {
    const gesto = this.gestos.get(clave);
    if (!gesto) return;
    this.gestos.delete(clave);
    const sprite = this.sprite(clave);
    if (!sprite || this.enCharla.has(clave as ClaveHablante)) return;
    if (sprite.texture.key === `${gesto.base}-habla`) {
      sprite.stop();
      sprite.setTexture(gesto.base);
    }
  }

  /**
   * Antes de una escena automática que lo usa (la entrada de Nikola, Raulo que va al depósito,
   * la salida a Mole Club): el personaje deja de pasear y de gesticular y, si no está en su x de
   * siempre, vuelve caminando. Queda ahí hasta `soltar`.
   */
  protected async aSuLugar(clave: string): Promise<void> {
    this.retenidos.set(clave, (this.retenidos.get(clave) ?? 0) + 1);
    this.cortarGesto(clave);
    const p = this.paseantes.find((q) => q.datos.clave === clave);
    if (!p) return;
    const datos = this.personajes.find((q) => q.clave === clave) ?? p.datos;
    const base = this.texturaPersonaje(datos);
    if (Math.abs(p.sprite.x - datos.x * ESCALA) < ESCALA) {
      // Ya está en su lugar: si venía caminando, se le saca el paso.
      if (p.sprite.anims.isPlaying && p.sprite.anims.currentAnim?.key === `${base}-camina`) {
        p.sprite.stop();
        p.sprite.setTexture(base);
      }
      return;
    }
    await this.caminarPersonaje(p.sprite, base, datos.x, p.sprite.y / ESCALA);
    p.x = p.sprite.x;
  }

  /** Termina lo de `aSuLugar`: vuelve a pasear (después de una pausa) y a gesticular. */
  protected soltar(clave: string) {
    const quedan = (this.retenidos.get(clave) ?? 0) - 1;
    if (quedan > 0) {
      this.retenidos.set(clave, quedan);
      return;
    }
    this.retenidos.delete(clave);
    const p = this.paseantes.find((q) => q.datos.clave === clave);
    if (!p) return;
    p.x = p.sprite.x;
    const pausa = p.datos.paseo?.pausa;
    if (pausa) p.quietoHasta = this.game.loop.time + entre(pausa);
  }

  /** Se frena en una punta del tramo (en plena misión) y, si le toca, hace su gesto. */
  private pausar(p: Paseante, tiempo: number) {
    const paseo = p.datos.paseo;
    if (!paseo?.pausa) return;
    p.quietoHasta = tiempo + entre(paseo.pausa);
    const base = this.texturaPersonaje(p.datos);
    p.sprite.stop();
    p.sprite.setTexture(base);
    if (paseo.gestoEnPausa && this.libre()) this.hacerGesto(p.datos, tiempo);
  }

  /** La zona tocable del paseante lo acompaña siempre, quieto o caminando. */
  private seguirPaseante(p: Paseante) {
    const zona = this.zonas.get(p.datos.clave);
    const punto = this.puntos.find((q) => q.clave === p.datos.clave);
    if (zona && punto) zona.x = p.sprite.x + (punto.zona.x - p.datos.x) * ESCALA;
  }

  /** La zona tocable de un personaje de visita lo acompaña adonde vaya. */
  private seguirVisita(p: Personaje) {
    const sprite = this.sprite(p.clave);
    const zona = this.zonas.get(p.clave);
    const punto = this.puntos.find((q) => q.clave === p.clave);
    if (!sprite || !zona || !punto) return;
    zona.setPosition(sprite.x + (punto.zona.x - p.x) * ESCALA, sprite.y + (punto.zona.y - p.y) * ESCALA);
  }

  /**
   * El perro (y los NPC que caminan) va y viene por su tramo de vereda a paso lento, se da vuelta
   * en los extremos y a veces se frena. Mientras el jugador lo tiene elegido o charla con él, se
   * queda quieto y lo mira.
   */
  private pasear(p: Paseante, tiempo: number, delta: number) {
    const paseo = p.datos.paseo;
    if (!paseo) return;
    const clave = p.datos.clave;
    // Una escena automática lo tiene en su lugar (y lo mueve ella).
    if (this.retenidos.has(clave)) return this.seguirPaseante(p);
    // Ya no le toca pasear: vuelve a su lugar en cuanto se pueda y queda quieto.
    if (p.fin) {
      // Mientras espera, quieto (sin el paso puesto).
      if (p.sprite.anims.isPlaying && p.sprite.anims.currentAnim?.key.endsWith('-camina')) {
        p.sprite.stop();
        p.sprite.setTexture(this.texturaPersonaje(p.datos));
      }
      if (this.libre() && !this.atento(clave)) {
        void this.aSuLugar(clave).then(() => {
          this.paseantes = this.paseantes.filter((q) => q !== p);
          this.soltar(clave);
        });
      }
      return this.seguirPaseante(p);
    }
    // En plena misión, con Menos movimiento, se queda en su lugar.
    if (paseo.pausa && this.sinMovimiento) return this.seguirPaseante(p);
    const base = this.texturaPersonaje(p.datos);
    const camina = `${base}-camina`;
    const atento = this.atento(clave);
    if (!paseo.pausa && !atento && tiempo >= p.proximaParada) {
      p.quietoHasta = tiempo + entre(MS_PASEO_QUIETO);
      p.proximaParada = p.quietoHasta + entre(MS_PASEO_CAMINA);
    }

    if (atento || tiempo < p.quietoHasta) {
      // Quieto: sprite base, en el lugar donde está. Si está hablando, sigue el gesto.
      if (p.sprite.anims.isPlaying && p.sprite.anims.currentAnim?.key === camina) p.sprite.stop();
      if (!p.sprite.anims.isPlaying && p.sprite.texture.key !== base) p.sprite.setTexture(base);
      if (atento) p.sprite.setFlipX(this.jugador.x < p.sprite.x);
    } else {
      // Primero la animación y después el paso: nunca se mueve sin animar.
      p.sprite.play(camina, true);
      p.sprite.setFlipX(p.sentido === -1);
      const siguiente = p.x + p.sentido * paseo.velocidad * ESCALA * (delta / 1000);
      // No atraviesa al jugador ni a nadie con cuerpo (el perro, Nikola, el encargado): si lo va
      // a chocar, se da vuelta (en plena misión, con una pausa, como en las puntas).
      const choca = (x: number) => this.chocaConJugador(p, x) || this.chocaConOtro(p, x);
      let vuelta = false;
      if (choca(siguiente) && !choca(p.x)) {
        vuelta = true;
      } else {
        p.x = siguiente;
      }
      const min = paseo.xMin * ESCALA;
      const max = paseo.xMax * ESCALA;
      if (p.x <= min || p.x >= max) {
        p.x = Phaser.Math.Clamp(p.x, min, max);
        vuelta = true;
      }
      if (vuelta) {
        p.sentido = p.sentido === 1 ? -1 : 1;
        this.pausar(p, tiempo);
      }
      p.sprite.setFlipX(p.sentido === -1);
    }
    p.sprite.x = Math.round(p.x / ESCALA) * ESCALA;
    this.seguirPaseante(p);
  }

  /**
   * Adónde camina el jugador para interactuar. Si el punto es alguien que se mueve (un paseante o
   * una visita), se mueve con él: del lado de donde viene el jugador, a la misma distancia que en
   * los datos (así no lo rodea ni se cruza con otros para llegar).
   */
  private acercarseA(punto: PuntoInteres) {
    const movil =
      this.personajes.find((p) => p.visita && p.clave === punto.clave) ??
      this.paseantes.find((p) => p.datos.clave === punto.clave)?.datos;
    const sprite = movil && this.sprite(movil.clave);
    if (movil && sprite) {
      const dx = Math.abs(punto.acercarse.x - movil.x) * ESCALA;
      const lado = this.pies.x < sprite.x ? -1 : 1;
      return { x: sprite.x + lado * dx, y: sprite.y + (punto.acercarse.y - movil.y) * ESCALA };
    }
    return { x: punto.acercarse.x * ESCALA, y: punto.acercarse.y * ESCALA };
  }

  private apretada(direccion: Direccion) {
    return this.teclas[direccion].some((t) => t.isDown);
  }

  /**
   * Izquierda/derecha caminan por la vereda; arriba/abajo, en profundidad dentro de la franja.
   * Una tecla cancela el destino tocado (y la acción que esperaba la llegada). Llegar a un
   * borde con salida lleva a la escena de al lado.
   */
  private moverConTeclado(delta: number) {
    if (this.enDialogo) return;
    const dx = Number(this.apretada('derecha')) - Number(this.apretada('izquierda'));
    const dy = Number(this.apretada('abajo')) - Number(this.apretada('arriba'));

    if (!dx && !dy) {
      if (this.moviendoConTeclado) {
        this.moviendoConTeclado = false;
        this.detener();
      }
      return;
    }

    if (!this.moviendoConTeclado || this.ruta.length > 0) {
      this.moviendoConTeclado = true;
      this.ruta = [];
      this.destino = null;
      this.salidaPendiente = null;
      this.detener();
      if (this.seleccionado) {
        this.seleccionado = null;
        this.barra.setObjetivo(null);
      }
      this.iniciarPasos();
    }
    if (dx) this.jugador.setFlipX(dx < 0);

    const z = this.datos.zonaCaminable;
    const avance = (VELOCIDAD * delta) / 1000;
    // Eje por eje: contra un obstáculo, el jugador se desliza por el costado en vez de atravesarlo.
    const nx = Phaser.Math.Clamp(this.pies.x + dx * avance, z.xMin * ESCALA, z.xMax * ESCALA);
    if (!this.bloquea(this.pies, { x: nx, y: this.pies.y })) this.pies.x = nx;
    const ny = Phaser.Math.Clamp(this.pies.y + dy * avance * FACTOR_PROFUNDIDAD, z.yMin * ESCALA, z.yMax * ESCALA);
    if (!this.bloquea(this.pies, { x: this.pies.x, y: ny })) this.pies.y = ny;
    this.actualizarJugador();

    if (dx < 0 && this.pies.x <= z.xMin * ESCALA && this.datos.salidas?.izquierda) this.salir('izquierda');
    else if (dx > 0 && this.pies.x >= z.xMax * ESCALA && this.datos.salidas?.derecha) this.salir('derecha');
  }

  // ---------- Choques con los personajes ----------

  /** Lo que ocupan en el piso los personajes con cuerpo que están en la escena, donde están ahora. */
  private obstaculos(): Obstaculo[] {
    const lista: Obstaculo[] = [];
    for (const p of this.personajes) {
      if (!p.cuerpo) continue;
      const sprite = this.children.getByName(p.clave) as Phaser.GameObjects.Sprite | null;
      if (!sprite?.visible) continue;
      lista.push({
        x: sprite.x,
        y: sprite.y,
        mitadAncho: (p.cuerpo.mitadAncho + MITAD_JUGADOR) * ESCALA,
        mitadFondo: p.cuerpo.mitadFondo * ESCALA,
      });
    }
    return lista;
  }

  private dentro(o: Obstaculo, p: Punto) {
    return Math.abs(p.x - o.x) < o.mitadAncho && Math.abs(p.y - o.y) < o.mitadFondo;
  }

  /**
   * Pasar de `desde` a `hasta` choca con alguien. Si ya estaba encima (por ejemplo, el perro
   * se le paró al lado), se lo deja salir: solo se bloquea entrar.
   */
  private bloquea(desde: Punto, hasta: Punto) {
    return this.obstaculos().some((o) => this.dentro(o, hasta) && !this.dentro(o, desde));
  }

  /** El paseante, en la posición x (píxeles), chocaría con el jugador. */
  private chocaConJugador(p: Paseante, x: number) {
    const cuerpo = p.datos.cuerpo;
    if (!cuerpo) return false;
    return (
      Math.abs(x - this.pies.x) < (cuerpo.mitadAncho + MITAD_JUGADOR) * ESCALA &&
      Math.abs(p.sprite.y - this.pies.y) < cuerpo.mitadFondo * ESCALA
    );
  }

  /** El paseante, en la posición x (píxeles), chocaría con otro personaje con cuerpo (pasee o no). */
  private chocaConOtro(p: Paseante, x: number) {
    const cuerpo = p.datos.cuerpo;
    if (!cuerpo) return false;
    return this.personajes.some((o) => {
      const otro = o.cuerpo;
      const sprite = this.sprite(o.clave);
      if (o.clave === p.datos.clave || !otro || !sprite?.visible) return false;
      const ox = this.paseantes.find((q) => q.datos.clave === o.clave)?.x ?? sprite.x;
      return (
        Math.abs(x - ox) < (cuerpo.mitadAncho + otro.mitadAncho) * ESCALA &&
        Math.abs(p.sprite.y - sprite.y) < (cuerpo.mitadFondo + otro.mitadFondo) * ESCALA
      );
    });
  }

  /** Primer obstáculo que corta el tramo de a hasta b (se revisa cada 4 px). */
  private obstaculoEnTramo(a: Punto, b: Punto): Obstaculo | null {
    const pasos = Math.max(1, Math.ceil(Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y) / ESCALA));
    const lista = this.obstaculos().filter((o) => !this.dentro(o, a));
    for (let i = 1; i <= pasos; i++) {
      const q = { x: a.x + ((b.x - a.x) * i) / pasos, y: a.y + ((b.y - a.y) * i) / pasos };
      const o = lista.find((ob) => this.dentro(ob, q));
      if (o) return o;
    }
    return null;
  }

  /**
   * Línea por la que se rodea un obstáculo: por atrás, o por adelante si atrás no entra.
   * Si el destino está delante del obstáculo (la rejilla, delante de Jota), por adelante:
   * por atrás no se llega sin atravesarlo.
   */
  private filaDeRodeo(o: Obstaculo, hasta?: Punto): number | null {
    const z = this.datos.zonaCaminable;
    const atras = o.y - o.mitadFondo - ESCALA;
    const adelante = o.y + o.mitadFondo + ESCALA;
    const entraAtras = atras >= z.yMin * ESCALA;
    const entraAdelante = adelante <= z.yMax * ESCALA;
    if (hasta && hasta.y >= o.y + o.mitadFondo && entraAdelante) return adelante;
    if (entraAtras) return atras;
    if (entraAdelante) return adelante;
    return null;
  }

  private mismo(a: Obstaculo | null, b: Obstaculo) {
    return a !== null && a.x === b.x && a.y === b.y;
  }

  /** Si el destino cae adentro de alguien, se corre al lugar libre más cercano. */
  private liberar(p: Punto): Punto {
    const o = this.obstaculos().find((ob) => this.dentro(ob, p));
    if (!o) return p;
    const fila = this.filaDeRodeo(o);
    if (fila !== null) return { x: p.x, y: fila };
    const lado = p.x < o.x ? -1 : 1;
    return { x: o.x + lado * (o.mitadAncho + ESCALA), y: p.y };
  }

  /** Ruta hasta el destino: en línea recta, o rodeando por atrás a quien esté en el camino. */
  private planificar(desde: Punto, hasta: Punto): Punto[] {
    const z = this.datos.zonaCaminable;
    const enVereda = (q: Punto) => ({
      x: Phaser.Math.Clamp(q.x, z.xMin * ESCALA, z.xMax * ESCALA),
      y: Phaser.Math.Clamp(q.y, z.yMin * ESCALA, z.yMax * ESCALA),
    });
    const ruta: Punto[] = [];
    let actual = desde;
    for (let i = 0; i < RODEOS_MAXIMOS; i++) {
      const o = this.obstaculoEnTramo(actual, hasta);
      if (!o) break;
      const lado = Math.sign(hasta.x - actual.x) || 1;
      const fila = this.filaDeRodeo(o, hasta);
      if (fila === null) {
        // No se puede rodear: se queda antes del obstáculo.
        ruta.push(enVereda({ x: o.x - lado * (o.mitadAncho + ESCALA), y: actual.y }));
        return ruta;
      }
      const entrada = enVereda({ x: o.x - lado * (o.mitadAncho + ESCALA), y: fila });
      const salida = enVereda({ x: o.x + lado * (o.mitadAncho + ESCALA), y: fila });
      // Solo hace falta pasar por la salida si desde la entrada todavía se lo atraviesa.
      ruta.push(entrada);
      if (this.mismo(this.obstaculoEnTramo(entrada, hasta), o)) ruta.push(salida);
      actual = ruta[ruta.length - 1];
    }
    ruta.push(hasta);
    return ruta;
  }

  /** Avanza por la ruta. Si alguien se cruza, la recalcula una vez; si sigue trabado, se queda. */
  private seguirRuta(delta: number) {
    if (this.ruta.length === 0 || this.moviendoConTeclado) return;
    const objetivo = this.ruta[0];
    const paso = (VELOCIDAD * delta) / 1000;
    const dx = objetivo.x - this.pies.x;
    const dy = objetivo.y - this.pies.y;
    const distancia = Math.hypot(dx, dy);
    const llega = distancia <= paso;
    const siguiente = llega ? objetivo : { x: this.pies.x + (dx / distancia) * paso, y: this.pies.y + (dy / distancia) * paso };

    if (!this.saliendo && this.bloquea(this.pies, siguiente)) {
      if (!this.recalculada && this.destino && this.recalculos < RECALCULOS_MAXIMOS) {
        this.recalculada = true;
        this.recalculos++;
        this.ruta = this.planificar(this.pies, this.liberar(this.destino));
        return;
      }
      this.ruta = [];
      this.salidaPendiente = null;
      this.detener();
      return;
    }

    if (Math.abs(dx) >= 1) this.jugador.setFlipX(dx < 0);
    this.pies = { x: siguiente.x, y: siguiente.y };
    this.actualizarJugador();
    if (llega) {
      this.ruta.shift();
      this.recalculada = false;
      if (this.ruta.length === 0 && !this.saliendo) {
        this.detener();
        if (this.salidaPendiente) this.salir(this.salidaPendiente);
      }
    }
  }

  /**
   * Muestra un diálogo; mientras dura, el teclado no mueve al jugador. Con `msAuto`, cada línea
   * pasa sola después de ese tiempo (también con un toque).
   */
  protected async dialogo(d: Dialogo, msAuto?: number) {
    const antes = this.enDialogo;
    const charlaAntes = this.enCharla;
    this.enDialogo = true;
    this.enCharla = new Set([...charlaAntes, ...d.lineas.map((l) => l.quien)]);
    await reproducirDialogo(
      this,
      d.lineas,
      (quien) => this.ancla(quien),
      d.banda,
      (quien, hablando) => this.gesto(quien, hablando),
      msAuto,
    );
    this.enDialogo = antes;
    this.enCharla = charlaAntes;
  }

  /** Textura que le toca a un personaje según el avance de las misiones de la escena. */
  protected texturaPersonaje(p: Personaje) {
    return texturaDe(this.misiones, p.clave, p.textura);
  }

  /** Imagen de un decorado de la escena por su textura (la camioneta de Abismal, para que se vaya). */
  protected decorado(textura: string) {
    return this.decorados.find((d) => d.datos.textura === textura)?.imagen ?? null;
  }

  /**
   * Un personaje camina en línea recta hasta (x, y) en unidades, con su hoja de caminar.
   * Hacia la izquierda se espeja, salvo los que nunca se espejan (Jota).
   */
  protected caminarPersonaje(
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
    return this.tween(
      {
        targets: pos,
        x: hasta.x,
        y: hasta.y,
        duration: (distancia / velocidad) * 1000,
        onUpdate: () => {
          const py = Math.round(pos.y / ESCALA) * ESCALA;
          sprite.setPosition(Math.round(pos.x / ESCALA) * ESCALA, py).setDepth(py);
        },
      },
      alCrear,
    ).then(() => {
      sprite.stop();
      sprite.setTexture(base).setFlipX(false);
    });
  }

  protected tween(config: Phaser.Types.Tweens.TweenBuilderConfig, alCrear?: (tween: Phaser.Tweens.Tween) => void): Promise<void> {
    return new Promise((resolver) => {
      const tween = this.tweens.add({ ...config, onComplete: () => resolver() });
      alCrear?.(tween);
    });
  }

  /** Sprite de un personaje de la escena por su clave. */
  protected sprite(clave: string) {
    return this.children.getByName(clave) as Phaser.GameObjects.Sprite | null;
  }

  /** Sprite y textura base de quien habla (si no tiene sprite en la escena, null). */
  private hablante(quien: ClaveHablante): { sprite: Phaser.GameObjects.Sprite; base: string } | null {
    if (quien === 'jugador') return { sprite: this.jugador, base: 'jugador' };
    const datos = this.personajes.find((p) => p.clave === quien);
    const sprite = this.sprite(quien);
    if (!datos || !sprite) return null;
    return { sprite, base: this.texturaPersonaje(datos) };
  }

  /** Mientras dura el balbuceo de su línea, el que habla gesticula; después vuelve al sprite base. */
  private gesto(quien: ClaveHablante, hablando: boolean) {
    const h = this.hablante(quien);
    if (!h) return;
    const animacion = `${h.base}-habla`;
    if (hablando && this.anims.exists(animacion)) {
      h.sprite.play(animacion);
    } else {
      h.sprite.stop();
      h.sprite.setTexture(h.base);
    }
  }

  /** Abre el Phone encima de la escena, que queda en pausa hasta que se cierre. */
  protected abrirPhone(pantalla?: 'musica' | 'album') {
    if (this.ocupado) return;
    clic(this);
    cortarFragmento();
    this.scene.launch('Phone', { volverA: this.scene.key, pantalla });
    this.scene.pause();
  }

  /** El punto se puede tocar: se cumple su condición y, si es un personaje, está en la escena. */
  private puntoActivo(punto: PuntoInteres) {
    if (!cumple(punto.si)) return false;
    const personaje = this.personajes.find((p) => p.clave === punto.clave);
    if (personaje?.visita) {
      // Solo mientras está afuera y se lo ve entero (no mientras aparece o se va).
      const sprite = this.sprite(personaje.clave);
      return !!sprite?.visible && sprite.alpha === 1;
    }
    return !personaje || this.presente(personaje);
  }

  /** Está en la escena según el avance, o se quedó hasta que el jugador se vaya. */
  private presente(p: Personaje) {
    return cumple(p.si) || this.quedan.has(p.clave);
  }

  /** Soltar un objeto del inventario: si cayó sobre algo, el jugador va y lo usa ahí. */
  private soltarObjeto(objeto: string, x: number, y: number) {
    if (this.ocupado) return;
    const punto = this.puntos.find((q) => this.puntoActivo(q) && this.zonas.get(q.clave)?.getBounds().contains(x, y));
    if (!punto) {
      // Sobre alguien que cruza: lo comenta, sin ir hacia él.
      const peaton = this.gente?.tocado(x, y);
      if (peaton) {
        this.elegirPeaton(peaton);
        void this.actuar({ usar: objeto });
      }
      return;
    }
    this.seleccionar(punto, objeto);
    void this.actuar({ usar: objeto });
  }

  /** Tocar algo en la escena: si hay un objeto del inventario elegido, se usa ahí. */
  private tocarPunto(punto: PuntoInteres) {
    if (this.ocupado) return;
    const objeto = this.barra.objetoElegido;
    this.seleccionar(punto, objeto);
    if (objeto) {
      this.barra.elegirObjeto(null);
      void this.actuar({ usar: objeto });
    }
  }

  /** Elige el punto y camina hasta él (para firmar con el marcador, al costado de la superficie). */
  private seleccionar(punto: PuntoInteres, objeto?: string | null) {
    this.seleccionado = punto;
    this.peatonElegido = null;
    this.barra.setObjetivo(punto.nombre);
    const firma = objeto === 'marcador' ? this.datos.superficies?.find((s) => s.punto === punto.clave)?.acercarse : undefined;
    const destino = firma ? { x: firma.x * ESCALA, y: firma.y * ESCALA } : this.acercarseA(punto);
    this.caminarHacia(destino.x, destino.y, false);
  }

  /** Suelta lo que estaba elegido en la escena (la barra vuelve a "Tocá algo…"). */
  protected soltarSeleccion() {
    this.seleccionado = null;
    this.peatonElegido = null;
    this.barra.setObjetivo(null);
  }

  /**
   * Espera a que el jugador llegue, aplica la regla de la misión que corresponda
   * y muestra la respuesta en viñetas.
   */
  private async actuar(accion: Accion) {
    if (!this.seleccionado && this.peatonElegido) return this.actuarPeaton(this.peatonElegido, accion);
    const punto = this.seleccionado;
    if (!punto || this.ocupado) return;
    this.ocupado = true;
    await this.llegada;
    // Si mientras caminaba tocó otra cosa, la acción ya no corresponde.
    if (this.seleccionado !== punto) {
      this.ocupado = false;
      return;
    }

    // El marcador de Nikola sobre una superficie clara: firma.
    const superficie =
      typeof accion !== 'string' && accion.usar === 'marcador'
        ? this.datos.superficies?.find((s) => s.punto === punto.clave)
        : undefined;
    if (superficie) {
      await this.firmar(superficie);
      this.ocupado = false;
      return;
    }

    const regla = buscarRegla(this.misiones, this.datos.reglas ?? [], punto.clave, accion);
    const respuesta: Respuesta =
      regla?.respuesta ??
      (typeof accion === 'string'
        ? (punto.respuestas[accion] ?? RESPUESTAS_POR_DEFECTO[accion])
        : (OBJETOS[accion.usar]?.usarEnOtraCosa ?? RESPUESTA_USAR_POR_DEFECTO));

    // Los efectos van antes del diálogo: Nikola ya tiene puesto el pasamontañas cuando agradece.
    const termina = misionQueTermina(this.misiones, regla);
    const agregados = this.efectos(regla?.efectos);
    await this.dialogo(this.comoDialogo(respuesta));

    // Una escena automática (Jota sale, Raulo va al depósito, el show) y lo que viene después.
    if (regla?.secuencia) {
      await this.secuencia(regla.secuencia);
      if (!this.scene.isActive()) return;
    }
    if (regla?.despues) {
      agregados.push(...this.efectos(regla.despues.efectos));
      if (regla.despues.respuesta) await this.dialogo(this.comoDialogo(regla.despues.respuesta));
      if (regla.despues.secuencia) {
        await this.secuencia(regla.despues.secuencia);
        if (!this.scene.isActive()) return;
      }
    }

    // El prólogo termina sin panel: Loquillo solo abre el camino a la esquina.
    if (termina && regla && !regla.secuencia && !termina.prologo) {
      await this.misionCumplida(termina, regla);
      return;
    }
    const anda =
      this.paseantes.some((p) => p.datos.clave === punto.clave) ||
      this.personajes.some((p) => p.visita && p.clave === punto.clave);
    if (anda && this.seleccionado === punto) {
      // Terminó la interacción con el perro (o con Nube): se lo suelta y sigue su camino.
      this.soltarSeleccion();
    }
    if (agregados.length) {
      const nombres = agregados.map((o) => OBJETOS[o]?.nombre ?? o).join(' y ');
      this.barra.mostrarMensaje(`Conseguiste ${nombres}. Tocá el objeto abajo y después dónde usarlo.`, 6000);
    }
    this.ocupado = false;
  }

  /** Elige a uno de los que cruzan: la barra lo nombra, pero el jugador no camina hacia él. */
  private elegirPeaton(peaton: Peaton) {
    this.seleccionado = null;
    this.peatonElegido = peaton;
    this.barra.setObjetivo(peaton.datos.nombre);
  }

  /**
   * Una acción sobre alguien que cruza (data/gente.ts): el jugador lo comenta desde donde está y
   * el otro sigue de largo. No toca el avance ni las pistas.
   */
  private async actuarPeaton(peaton: Peaton, accion: Accion) {
    if (this.ocupado) return;
    this.ocupado = true;
    const { frases } = peaton.datos;
    const texto =
      typeof accion !== 'string'
        ? (OBJETOS[accion.usar]?.usarEnOtraCosa ?? RESPUESTA_USAR_POR_DEFECTO)
        : accion === 'mirar'
          ? frases[Math.floor(Math.random() * frases.length)]
          : PASO_GENTE[accion];
    // Si está quieto, se da vuelta para mirarlo.
    if (this.ruta.length === 0) this.jugador.setFlipX(peaton.sprite.x < this.pies.x);
    await this.dialogo(this.comoDialogo(texto));
    this.ocupado = false;
  }

  /** Clave con la que se guarda la firma de una superficie de esta escena. */
  private claveFirma(superficie: Superficie) {
    return `${this.datos.clave}:${superficie.punto}`;
  }

  /**
   * Firma con el fibrón (docs/diseno.md): una sola vez por superficie. La primera vez aparece el
   * nombre, el jugador lo dice y, si está, alguien responde. El marcador no se gasta.
   */
  private async firmar(superficie: Superficie) {
    const clave = this.claveFirma(superficie);
    if (firmaEn(clave)) {
      await this.dialogo(DIALOGOS['firma-repetida']);
      return;
    }
    const nombre = cargarNombre() ?? 'vos';
    guardarFirma(clave, nombre);
    this.dibujarFirma(superficie, nombre);

    const lineas: Linea[] = [...DIALOGOS['firma-primera'].lineas];
    const reaccion = superficie.reaccion;
    if (reaccion && this.estaEnEscena(reaccion.quien)) lineas.push(...DIALOGOS[reaccion.dialogo].lineas);
    await this.dialogo({ lineas });
  }

  /** El personaje está en la escena y se lo ve (El S solo está la noche del show). */
  private estaEnEscena(clave: string) {
    const personaje = this.personajes.find((p) => p.clave === clave);
    const sprite = this.sprite(clave);
    return !!personaje && this.presente(personaje) && !!sprite?.visible && sprite.alpha === 1;
  }

  /**
   * Dibuja el nombre con la letra de fibron.json, a escala, en su superficie: sobre el fondo,
   * detrás de los personajes, o con su decorado, por encima (el vidrio de la parada).
   */
  private dibujarFirma(superficie: Superficie, nombre: string) {
    const fuente = this.cache.json.get('fibron') as FuenteFibron | undefined;
    if (!fuente) return;
    const decorado = this.datos.decorados.find((d) => d.textura === superficie.decorado);
    const tinta = this.add
      .graphics()
      .setDepth(decorado ? decorado.base * ESCALA + 0.1 : PROFUNDIDAD_FIRMA)
      .fillStyle(Phaser.Display.Color.HexStringToColor(fuente.tinta).color);
    for (const p of pixelesFirma(nombre, fuente)) {
      tinta.fillRect((superficie.firma.x + p.x) * ESCALA, (superficie.firma.y + p.y) * ESCALA, ESCALA, ESCALA);
    }
  }

  /** Aplica efectos y pone la escena de acuerdo con el avance. Devuelve los objetos que se agregaron. */
  private efectos(efectos: Efecto[] | undefined) {
    const agregados = aplicarEfectos(efectos);
    this.actualizarApariencias();
    return agregados;
  }

  /**
   * Una frase suelta la dice el jugador; un NPC dice un agradecimiento y la pista (data/npc.ts);
   * si no, es un diálogo de data/dialogos.ts.
   */
  protected comoDialogo(respuesta: Respuesta): Dialogo {
    if (typeof respuesta === 'string') return { lineas: [{ quien: 'jugador', texto: respuesta }] };
    if ('npc' in respuesta) return dialogoNpc(respuesta.npc);
    return DIALOGOS[respuesta.dialogo];
  }

  /**
   * Combinar dos objetos del inventario (data/combinaciones.ts): los que se gastan salen y entra
   * el resultado. Si no se combinan, el jugador lo dice y no se gasta nada.
   */
  private async combinar(a: string, b: string) {
    if (this.ocupado) return;
    this.ocupado = true;
    const combinacion = buscarCombinacion(a, b);
    if (!combinacion) {
      await this.dialogo(this.comoDialogo(RESPUESTA_NO_COMBINA));
      this.ocupado = false;
      return;
    }
    for (const objeto of combinacion.gasta) inventario.quitar(objeto);
    const agregados = this.efectos([{ agregar: combinacion.resultado }]);
    await this.dialogo(this.comoDialogo(combinacion.respuesta));
    if (agregados.length) {
      const nombre = OBJETOS[combinacion.resultado]?.nombre ?? combinacion.resultado;
      this.barra.mostrarMensaje(`Conseguiste ${nombre}.`, 5000);
    }
    this.ocupado = false;
  }

  /** Mirar un objeto del inventario: el jugador dice cómo es. */
  private async mirarObjeto(objeto: string) {
    if (this.ocupado) return;
    this.ocupado = true;
    await this.dialogo(this.comoDialogo(OBJETOS[objeto]?.mirar ?? RESPUESTAS_POR_DEFECTO.mirar));
    this.ocupado = false;
  }

  /**
   * Escena automática de una regla (data/misiones/). Cada escena hace las suyas; mientras dura,
   * el jugador no controla nada.
   */
  protected async secuencia(_nombre: string): Promise<void> {}

  /** Panel de "¡Misión cumplida!" con las recompensas de la regla que la terminó. */
  protected async misionCumplida(mision: Mision, regla: Regla) {
    this.barra.setNovedad(hayNovedades());
    const recompensas = (regla.efectos ?? []).flatMap((e) => ('recompensa' in e ? [e.recompensa] : []));
    this.ocupado = true;
    this.enDialogo = true;
    const salida = await mostrarMisionCumplida(this, mision, recompensas);
    this.enDialogo = false;
    this.ocupado = false;
    if (salida === 'phone') this.abrirPhone('musica');
  }

  private texturaFondo() {
    return this.datos.fondoSegun?.find((f) => cumple(f.si))?.textura ?? this.datos.fondo;
  }

  /** Un pixel claro que titila arriba del objeto cada tanto. */
  private destello(sprite: Phaser.GameObjects.Image) {
    const chispa = this.add
      .rectangle(sprite.x + sprite.width / 2, sprite.y - ESCALA, ESCALA, ESCALA, 0xfff4c8)
      .setOrigin(0)
      .setDepth(sprite.depth)
      .setVisible(false);
    this.time.addEvent({
      delay: 1800,
      loop: true,
      callback: () => {
        if (!sprite.visible) return chispa.setVisible(false);
        chispa.setVisible(true);
        this.time.delayedCall(220, () => chispa.setVisible(false));
      },
    });
  }

  /** Pone fondo, objetos, personajes y zonas tocables de acuerdo con el avance. */
  protected actualizarApariencias() {
    this.cambiarVariantes();
    this.fondo.setTexture(this.texturaFondo());
    for (const { imagen, datos } of this.decorados) imagen.setVisible(cumple(datos.si));
    for (const { sprite, datos } of this.objetosEnEscena) sprite.setVisible(cumple(datos.si));
    for (const p of this.personajes) {
      const sprite = this.sprite(p.clave);
      if (!sprite) continue;
      // A los de visita los muestra y los esconde la escena.
      if (!p.visita) sprite.setVisible(this.presente(p));
      if (!sprite.anims.isPlaying) sprite.setTexture(this.texturaPersonaje(p));
    }
    for (const punto of this.puntos) {
      const zona = this.zonas.get(punto.clave);
      if (zona?.input) zona.input.enabled = this.puntoActivo(punto);
    }
  }

  /**
   * Si el personaje o el punto elegido al entrar ya no corresponde y otro con la misma clave sí
   * (cambió el avance a mitad de la escena), se pasa a ese: el sprite va a su lugar y la zona
   * tocable, a la suya. Un personaje que pasea solo entra al llegar a la escena: mientras tanto
   * se queda el que estaba (Nikola, con el pasamontañas puesto, al terminar la misión 1).
   */
  private cambiarVariantes() {
    const cambiar = <T extends { clave: string; si?: Condicion }>(
      actuales: T[],
      todos: T[],
      alCambiar: (nuevo: T) => void,
      entraAhora: (nuevo: T) => boolean = () => true,
    ) =>
      actuales.map((actual) => {
        if (cumple(actual.si)) return actual;
        const nuevo = todos.find((t) => t.clave === actual.clave && t !== actual && cumple(t.si));
        if (!nuevo) return actual;
        if (!entraAhora(nuevo)) {
          this.quedan.add(actual.clave);
          return actual;
        }
        alCambiar(nuevo);
        return nuevo;
      });
    this.personajes = cambiar(
      this.personajes,
      this.datos.personajes,
      (p) => {
        // El que paseaba en plena misión vuelve caminando a su lugar (no salta).
        const paseante = this.paseantes.find((q) => q.datos.clave === p.clave);
        if (paseante) {
          paseante.fin = true;
          return;
        }
        const sprite = this.sprite(p.clave);
        if (sprite && !sprite.anims.isPlaying) sprite.setPosition(p.x * ESCALA, p.y * ESCALA).setDepth(p.y * ESCALA);
      },
      (p) => !p.paseo,
    );
    this.puntos = cambiar(this.puntos, this.datos.puntos, (p) => {
      const z = p.zona;
      this.zonas.get(p.clave)?.setPosition(z.x * ESCALA, z.y * ESCALA).setSize(z.ancho * ESCALA, z.alto * ESCALA);
    });
  }

  /** Punto arriba de la cabeza de quien habla, en píxeles. */
  private ancla(quien: ClaveHablante) {
    if (quien === 'jugador') return { x: this.jugador.x, y: this.jugador.y - this.jugador.height - 8 };
    const sprite = this.sprite(quien);
    if (sprite?.visible) return { x: sprite.x, y: sprite.y - sprite.height - 8 };
    const fija = this.datos.anclas[quien];
    return fija ? { x: fija.x * ESCALA, y: fija.y * ESCALA } : { x: this.jugador.x, y: 200 };
  }

  protected caminarHacia(x: number, y: number, marcar = true) {
    const z = this.datos.zonaCaminable;
    const destinoX = Phaser.Math.Clamp(x, z.xMin * ESCALA, z.xMax * ESCALA);
    const destinoY = Phaser.Math.Clamp(y, z.yMin * ESCALA, z.yMax * ESCALA);
    // Se ajusta a la grilla de 4 px para no salir del pixel art.
    const fx = Math.round(destinoX / ESCALA) * ESCALA;
    const fy = Math.round(destinoY / ESCALA) * ESCALA;
    this.salidaPendiente = null;

    // Si el destino cae adentro de alguien, se corre al lugar libre más cercano.
    const destino = this.liberar({ x: fx, y: fy });
    const distancia = Phaser.Math.Distance.Between(this.pies.x, this.pies.y, destino.x, destino.y);
    if (distancia < ESCALA) {
      this.ruta = [];
      this.destino = null;
      this.detener();
      this.llegada = Promise.resolve();
      return;
    }

    if (marcar) this.marcarDestino(destino.x, destino.y);
    this.alLlegar?.();
    this.llegada = new Promise((resolver) => (this.alLlegar = resolver));
    this.destino = destino;
    this.recalculada = false;
    this.recalculos = 0;
    this.ruta = this.planificar(this.pies, destino);
    this.iniciarPasos();
  }

  /** Pone la animación de caminar (se mantiene mientras el jugador se mueve). */
  private iniciarPasos() {
    if (this.caminando) return;
    this.caminando = true;
    this.jugador.play('jugador-camina');
  }

  /** Quieto: vuelve al sprite base, de frente. */
  private detener() {
    if (this.caminando) {
      this.caminando = false;
      this.jugador.stop();
      this.jugador.setTexture('jugador').setFlipX(false);
    }
    this.actualizarJugador();
    this.alLlegar?.();
    this.alLlegar = undefined;
  }

  private actualizarJugador() {
    const x = Math.round(this.pies.x / ESCALA) * ESCALA;
    const y = Math.round(this.pies.y / ESCALA) * ESCALA;
    this.jugador.setPosition(x, y).setDepth(y + 0.5);
  }

  /** Cuadradito que marca adónde va el jugador. */
  private marcarDestino(x: number, y: number) {
    const marca = this.add.rectangle(x, y, ESCALA * 2, ESCALA * 2, 0xe8c46a).setDepth(1);
    this.tweens.add({ targets: marca, alpha: 0, duration: 500, onComplete: () => marca.destroy() });
  }
}
