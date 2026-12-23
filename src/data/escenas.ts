import type { Verbo } from './acciones';
import type { ClaveDialogo, ClaveHablante } from './dialogos';
import type { Condicion, Regla } from './misiones/tipos';
import { MISION4_EN_CURSO, MISION4_EN_MOLE, MISION4_EN_VORTERIX } from './misiones/mision4';
import { ESCENA_PROLOGO, MARCA_PROLOGO } from './misiones/prologo';
import type { ClaveNpc } from './npc';

/**
 * Datos de cada escena. Todas las medidas van en unidades de la grilla de 320x140
 * (las mismas del boceto SVG); la escena las multiplica por ESCALA.
 */

/**
 * Un personaje de la escena. Puede haber más de uno con la misma clave (Nikola en la fila de
 * Vorterix y, en la misión 4, junto a El Peke): al entrar a la escena se usa el primero cuyo `si`
 * se cumple (o el primero, si ninguno: por eso va primero el que puede aparecer a mitad de la
 * escena, como Jota cuando sale de Perrier). Si a mitad de la escena deja de cumplirse el elegido
 * y empieza a cumplirse otro, se pasa a ese. Lo mismo con los puntos.
 */
export interface Personaje {
  clave: string;
  textura: string;
  /** Posición de los pies (centro abajo del sprite). */
  x: number;
  y: number;
  /**
   * Si está, el personaje pasea solo de un lado al otro entre xMin y xMax (posición de los
   * pies), a `velocidad` unidades por segundo. Su zona tocable y su punto "acercarse" se
   * mueven con él. Usa la animación <textura>-camina. Mientras el jugador lo tiene elegido o
   * charla con él, se frena y lo mira. Solo entra al llegar a la escena: si a mitad de la visita
   * el avance pide a este paseante en lugar del que estaba, el de antes se queda hasta que el
   * jugador se va (Nikola sigue con el pasamontañas puesto después de la misión 1).
   */
  paseo?: {
    xMin: number;
    xMax: number;
    velocidad: number;
    /**
     * En plena misión (docs/diseno.md, "Los personajes en plena misión"): en cada punta del
     * tramo (o al toparse con alguien) se frena entre estos ms, al azar, en vez de las paradas
     * al azar de los NPC. Al entrar a la escena arranca quieto en su x de siempre. Con Menos
     * movimiento no camina. Antes de una escena automática que lo usa, vuelve a su x.
     */
    pausa?: readonly [number, number];
    /** En cada pausa hace su gesto (la hoja <textura>-habla una vez, sin sonido): FAT en el backstage. */
    gestoEnPausa?: boolean;
  };
  /**
   * El que no se mueve de su lugar, en plena misión: cada tanto (al azar entre estos ms) hace su
   * hoja <textura>-habla una vez, sin balbuceo ni sonido, y vuelve al cuadro quieto. Se corta si
   * el jugador lo elige o charla con él; con Menos movimiento, no lo hace.
   */
  gesto?: readonly [number, number];
  /** El punto con el que se lo toca, si no es su clave (el kiosquero, con el kiosco). */
  punto?: string;
  /**
   * Lo que ocupa en el piso, en unidades: la mitad de su ancho y cuánto se extiende hacia atrás
   * y hacia adelante de sus pies. El jugador no lo puede atravesar: lo rodea por atrás.
   */
  cuerpo?: { mitadAncho: number; mitadFondo: number };
  /** Si está, el personaje solo está en la escena mientras se cumpla. */
  si?: Condicion;
  /** Nunca se espeja, ni al caminar hacia la izquierda. Jota es diestro: espejado quedaría zurdo. */
  sinEspejar?: boolean;
  /**
   * Está de visita (Nube): arranca escondido y la escena lo muestra y lo mueve. Mientras se ve
   * entero se lo puede tocar; su zona tocable y su punto "acercarse" se mueven con él.
   */
  visita?: boolean;
}

/**
 * Algo del fondo que se ordena por profundidad con el jugador, como la parada de colectivo:
 * si los pies del jugador están más atrás que `base`, lo tapa; si están más adelante, no.
 */
export interface Decorado {
  textura: string;
  /** Esquina de arriba a la izquierda, en unidades. */
  x: number;
  y: number;
  /** Línea del piso donde se apoya (en unidades). */
  base: number;
  /** Si está, solo se ve mientras se cumpla (los equipos de Abismal). */
  si?: Condicion;
}

export interface Cartel {
  texto: string;
  /** Centro del texto. */
  x: number;
  y: number;
  /** Tamaño de letra en unidades. */
  tamano: number;
  color: string;
}

/**
 * Una frase que dice el jugador, un diálogo de data/dialogos.ts o lo que dice un personaje
 * después de su misión (data/npc.ts: un agradecimiento al azar y la pista).
 */
export type Respuesta = string | { dialogo: ClaveDialogo } | { npc: ClaveNpc };

/** Algo que se puede tocar en la escena: un personaje o un objeto del fondo. */
export interface PuntoInteres {
  clave: string;
  /** Cómo se nombra en la barra ("Nikola", "el banco"). */
  nombre: string;
  /** Zona que se puede tocar (esquina de arriba a la izquierda, ancho y alto). */
  zona: { x: number; y: number; ancho: number; alto: number };
  /** Adónde camina el jugador para interactuar (pies). */
  acercarse: { x: number; y: number };
  /** Respuesta a cada acción; si falta, se usa la respuesta por defecto. */
  respuestas: Partial<Record<Verbo, Respuesta>>;
  /** Si está, solo se puede tocar mientras se cumpla (el flyer, solo con misión). */
  si?: Condicion;
}

/** Algo dibujado en la escena que aparece o desaparece según el avance (las monedas del piso). */
export interface ObjetoEnEscena {
  textura: string;
  /** Esquina de arriba a la izquierda. */
  x: number;
  y: number;
  /** Se ve mientras se cumpla. */
  si: Condicion;
  /** Un destello de vez en cuando, para que se note. */
  brilla?: boolean;
  /**
   * Si está, se dibuja con ese decorado, por encima, y tapa al jugador igual que él (el cartel
   * pegado en la parada).
   */
  decorado?: string;
}

/**
 * Una superficie clara donde se puede firmar con el fibrón de Nikola (docs/estilo-visual.md,
 * "Firmas con el fibrón"). Se usa el marcador sobre su punto y aparece el nombre del jugador.
 */
export interface Superficie {
  /** Punto de la escena que se toca para firmar: uno propio o uno que ya existe (la puerta). */
  punto: string;
  /** Esquina de arriba a la izquierda de la firma, en unidades. */
  firma: { x: number; y: number };
  /**
   * Dónde se para el jugador para firmar (pies), si no es el `acercarse` del punto: al costado,
   * para no tapar la firma mientras la dice.
   */
  acercarse?: { x: number; y: number };
  /**
   * Si está, la firma se dibuja con ese decorado, por encima (el vidrio de la parada). Si no,
   * va sobre el fondo, detrás de los personajes.
   */
  decorado?: string;
  /** Quién responde la primera vez que se firma, si está en la escena, y qué dice. */
  reaccion?: { quien: string; dialogo: ClaveDialogo };
}

/** Lado de la escena por el que se entra o se sale caminando. */
export type Lado = 'izquierda' | 'derecha';

export interface DatosEscena {
  /** Clave de la escena de Phaser. */
  clave: string;
  fondo: string;
  /** Otros fondos según el avance: gana el primero que se cumpla; si ninguno, `fondo`. */
  fondoSegun?: { textura: string; si: Condicion }[];
  carteles: Cartel[];
  /** Rectángulo donde pueden estar los pies del jugador. */
  zonaCaminable: { xMin: number; xMax: number; yMin: number; yMax: number };
  inicioJugador: { x: number; y: number };
  personajes: Personaje[];
  decorados: Decorado[];
  objetos: ObjetoEnEscena[];
  puntos: PuntoInteres[];
  /** Dónde se puede firmar con el fibrón. */
  superficies?: Superficie[];
  /** Dónde salen las viñetas de quien habla sin sprite en la escena (arriba de la cabeza). */
  anclas: Partial<Record<ClaveHablante, { x: number; y: number }>>;
  /**
   * Escena a la que se pasa caminando por cada borde. Se sale tocando el piso cerca del borde
   * o llegando a él con el teclado, y se entra por el borde opuesto de la otra escena.
   */
  salidas?: Partial<Record<Lado, string>>;
  /**
   * Salidas que todavía no se pueden usar: mientras se cumpla `si`, al llegar a ese borde el
   * jugador se frena y dice `respuesta` (Mole Club, antes de que Nikola consiga el OK).
   */
  salidasCerradas?: Partial<Record<Lado, { si: Condicion; respuesta: Respuesta }>>;
  /**
   * Respuestas que dependen del avance pero no son de una misión (la vereda sin misión).
   * Se revisan después de las reglas de las misiones; gana la primera que coincide.
   */
  reglas?: Regla[];
  /** Es un lugar cerrado (el backstage): sin el ambiente de calle. */
  interior?: boolean;
  /**
   * La camioneta de Nube (data/nube.ts): en las escenas con calle 'pasa' de un borde al otro
   * cada tanto; en Perrier 'estaciona' (la visita la arma la escena). Sin esto, no aparece.
   */
  camioneta?: 'pasa' | 'estaciona';
  /** Un tema que suena de fondo, bajito y en bucle, mientras el jugador está en la escena (en segundos). */
  musicaFondo?: { tema: string; desde: number; volumen: number };
}

/**
 * Los personajes en plena misión (docs/diseno.md): las pausas en las puntas de su tramo y cada
 * cuánto hace su gesto el que no se mueve, en ms, al azar entre los dos.
 */
const PAUSA_EN_MISION = [2000, 4000] as const;
const GESTO_EN_MISION = [6000, 12000] as const;
/** Velocidad de los que van y vienen en plena misión (FAT, un poco más rápido), en unidades por segundo. */
const PASO_EN_MISION = 6;
const PASO_FAT = 7;

/** La alfombra de El Bunker está en la esquina desde que Nikola avisa hasta que el jugador la agarra. */
const ALFOMBRA_EN_LA_ESQUINA: Condicion = { con: ['nikola-aviso-alfombra'], sin: ['agarro-alfombra'] };

export const ESQUINA_EL_BUNKER: DatosEscena = {
  clave: 'EsquinaBunker',
  fondo: 'fondo-esquina-el-bunker',
  carteles: [
    { texto: 'KIOSCO', x: 177, y: 49, tamano: 7, color: '#F4EFE6' },
    // Sobre la banda roja del logo de El Bunker, en el cartel de la puerta.
    { texto: 'EL BUNKER', x: 215, y: 37.4, tamano: 3.3, color: '#F4EFE6' },
  ],
  zonaCaminable: { xMin: 8, xMax: 312, yMin: 106, yMax: 117 },
  inicioJugador: { x: 124, y: 116 },
  personajes: [
    // El perro pasea entre la parada y el kiosco. El tramo deja su cuerpo (13 unidades a cada
    // lado) y su zona tocable lejos de Nikola (x 187 a 209), del lugar donde el jugador se para
    // para hablarle (x 165 a 185) y del banco (x 10 a 44).
    {
      clave: 'perro',
      textura: 'perro',
      x: 150,
      y: 116,
      paseo: { xMin: 62, xMax: 150, velocidad: 9 },
      cuerpo: { mitadAncho: 11, mitadFondo: 3 },
    },
    // Misión 1: Nikola va y viene buscando el pasamontañas, entre el kiosco y la puerta de El
    // Bunker. Al terminarla se lo pone y sigue así hasta que el jugador se va de la esquina.
    {
      clave: 'nikola',
      textura: 'nikola',
      x: 198,
      y: 116,
      paseo: { xMin: 182, xMax: 222, velocidad: PASO_EN_MISION, pausa: PAUSA_EN_MISION },
      cuerpo: { mitadAncho: 7, mitadFondo: 3 },
      si: { sin: ['mision1-completa'] },
    },
    // Después de la misión 1, de NPC: camina entre la parada y la puerta de El Bunker con el
    // pasamontañas en la mano, sin meterse en el tramo del perro. Está mientras ninguna misión lo
    // necesita en otro lado: no en la fila de Vorterix (misión 3) ni en la misión 4 (Vorterix y
    // Mole Club). Son tres entradas porque las condiciones no tienen "o".
    ...[
      { con: ['mision1-completa'], sin: ['mision2-completa'] },
      { con: ['mision3-completa'], sin: ['vorterix-retirado'] },
      { con: ['mole-retirado'] },
    ].map(
      (si): Personaje => ({
        clave: 'nikola',
        textura: 'nikola-mano',
        x: 198,
        y: 116,
        paseo: { xMin: 156, xMax: 226, velocidad: 9 },
        cuerpo: { mitadAncho: 7, mitadFondo: 3 },
        si,
      }),
    ),
    // El kiosquero: una silueta detrás del mostrador del kiosco (la tapa está en y 84). No camina
    // ni ocupa lugar en la vereda; al hablar gesticula con kiosquero-habla. Se toca con el kiosco.
    // En la misión 1, cada tanto hace su gesto.
    {
      clave: 'kiosquero',
      textura: 'kiosquero',
      x: 177,
      y: 84,
      punto: 'kiosco',
      gesto: GESTO_EN_MISION,
      si: { sin: ['mision1-completa'] },
    },
    { clave: 'kiosquero', textura: 'kiosquero', x: 177, y: 84 },
  ],
  // La parada de colectivo (techo, postes, vidrio, banco y cartel), separada del fondo con
  // scripts/separar-parada.py. Se apoya en la vereda en y 110.
  decorados: [
    { textura: 'parada-colectivo', x: 4, y: 60, base: 110 },
    // La farola está al borde de la vereda, casi sobre el asfalto (el pie, en y 116).
    { textura: 'farola-esquina', x: 231, y: 28, base: 116 },
  ],
  objetos: [
    // Paso 5: las monedas, en el piso abajo del banco de la parada.
    { textura: 'monedas-piso', x: 22, y: 107, si: { sin: ['agarro-monedas'] }, brilla: true },
    // Misión 4: la alfombra vieja de El Bunker, junto a la puerta, desde que Nikola avisa.
    { textura: 'alfombra-enrollada', x: 228, y: 101, si: ALFOMBRA_EN_LA_ESQUINA },
    // Misión 4: el cartel pegado en la parada. Queda para siempre; tapa al jugador igual que la parada.
    { textura: 'cartel-parada', x: 44, y: 72, si: { con: ['cartel-pegado'] }, decorado: 'parada-colectivo' },
  ],
  // Respuestas fijas. Las que dependen del avance están en data/misiones/.
  puntos: [
    {
      clave: 'nikola',
      nombre: 'Nikola',
      zona: { x: 187, y: 65, ancho: 22, alto: 52 },
      acercarse: { x: 175, y: 116 },
      respuestas: {
        mirar: 'Es Nikola, de Orate. Se revisa los bolsillos como loco.',
        agarrar: 'Mejor no.',
        hablar: { dialogo: 'nikola-llegada' },
      },
    },
    {
      clave: 'perro',
      nombre: 'el perro',
      zona: { x: 137, y: 101, ancho: 27, alto: 16 },
      acercarse: { x: 125, y: 116 },
      respuestas: {
        mirar: 'Un perro de la cuadra, con algo negro de lana en la boca.',
        agarrar: 'No lo suelta ni loco.',
        hablar: 'Mueve la cola, pero no larga nada.',
      },
    },
    {
      clave: 'banco',
      nombre: 'el banco de la parada',
      zona: { x: 10, y: 98, ancho: 34, alto: 14 },
      acercarse: { x: 27, y: 114 },
      respuestas: {
        mirar: 'Un banco de la parada del colectivo.',
        agarrar: 'Está atornillado al piso.',
      },
    },
    {
      clave: 'kiosco',
      nombre: 'el kiosco',
      zona: { x: 150, y: 22, ancho: 54, alto: 76 },
      // A un costado de la ventanita, para no tapar al kiosquero mientras habla.
      acercarse: { x: 158, y: 108 },
      respuestas: {
        mirar: 'Golosinas, galletitas y un kiosquero con cara de pocos amigos.',
      },
    },
    {
      clave: 'alfombra',
      nombre: 'la alfombra',
      zona: { x: 228, y: 98, ancho: 28, alto: 12 },
      acercarse: { x: 244, y: 110 },
      respuestas: { mirar: 'Vieja, gastada y con olor a ensayo. Perfecta.' },
      si: ALFOMBRA_EN_LA_ESQUINA,
    },
    {
      clave: 'puerta-bunker',
      nombre: 'la puerta de El Bunker',
      zona: { x: 204, y: 28, ancho: 22, alto: 72 },
      acercarse: { x: 214, y: 108 },
      respuestas: {
        mirar: 'El Bunker, Estudio y Salas de Ensayo. Se escucha un bombo del otro lado.',
        agarrar: 'Está cerrada.',
      },
    },
    // El costado de la parada, donde se pega el cartel de la misión 4.
    {
      clave: 'parada',
      nombre: 'la parada',
      zona: { x: 44, y: 62, ancho: 20, alto: 36 },
      acercarse: { x: 56, y: 113 },
      // Provisoria: no está en el guion.
      respuestas: { mirar: 'La parada del colectivo. Acá para todo el mundo.', agarrar: 'Está amurada.' },
    },
    // Superficies para firmar con el fibrón (abajo, en `superficies`). Van al final: donde se
    // superponen con alguien, gana el otro.
    {
      clave: 'persiana-local',
      nombre: 'la persiana',
      zona: { x: 70, y: 50, ancho: 46, alto: 42 },
      acercarse: { x: 93, y: 108 },
      // Provisoria: no está en el guion.
      respuestas: { mirar: 'Una persiana baja. Clarita, sin una firma.' },
    },
    {
      clave: 'vidrio-parada',
      nombre: 'el vidrio de la parada',
      zona: { x: 10, y: 74, ancho: 36, alto: 24 },
      acercarse: { x: 30, y: 114 },
      // Provisoria: no está en el guion.
      respuestas: { mirar: 'El vidrio de la parada del colectivo.' },
    },
  ],
  superficies: [
    { punto: 'persiana-local', firma: { x: 76, y: 78 }, acercarse: { x: 124, y: 108 } },
    // Va con el decorado de la parada, por encima del vidrio.
    { punto: 'vidrio-parada', firma: { x: 13, y: 80 }, decorado: 'parada-colectivo', acercarse: { x: 58, y: 113 } },
  ],
  // Todos los que hablan tienen sprite; la viñeta sale arriba de su cabeza.
  anclas: {},
  salidas: { izquierda: 'PlazaMitre', derecha: 'VeredaPerrier' },
  camioneta: 'pasa',
  // Después de la misión 1, Nikola habla como NPC. En la esquina solo está cuando ninguna misión
  // lo necesita en otro lado (ver sus entradas en `personajes`).
  reglas: [{ punto: 'nikola', accion: 'hablar', si: { con: ['mision1-completa'] }, respuesta: { npc: 'nikola' } }],
};

/** Marca de avance con la que la vereda de Perrier pasa a tener misión (flyer y ventanal encendido). */
const CON_MISION: Condicion = { con: ['mision1-completa'], sin: ['flyer-exiliado-retirado'] };
const SIN_MISION: Condicion = { sin: ['mision1-completa'] };
/**
 * Después del show, cuando el jugador se fue de la vereda: el flyer ya no está y no hay misión
 * en curso, así que la vereda vuelve a estar sin misión (ventanal apagado).
 */
const DESPUES_DEL_SHOW: Condicion = { con: ['flyer-exiliado-retirado'] };
/**
 * Después de su misión, Raulo habla como NPC, salvo en la misión 4 (el Punk Fest), que pasa por
 * Perrier. Dos condiciones porque no tienen "o".
 */
const RAULO_NPC: Condicion[] = [{ con: ['mision2-completa'], sin: ['vorterix-retirado'] }, { con: ['mision4-completa'] }];
/** Raulo cuida la puerta (va y viene) durante la misión 2. */
const RAULO_EN_MISION: Condicion = { con: ['mision1-completa'], sin: ['mision2-completa'] };
/** Jota está en la vereda desde que sale (paso 3) hasta que vuelve a entrar para el show. */
const JOTA_EN_LA_VEREDA: Condicion = { con: ['jota-salio'], sin: ['jota-entro'] };

/**
 * La vereda de Vinoteca Perrier, a la derecha de la esquina de El Bunker. Sin la misión 1
 * terminada está sin misión: sin flyer, el ventanal apagado y Raulo que todavía no abrió.
 */
export const VEREDA_PERRIER: DatosEscena = {
  clave: 'VeredaPerrier',
  fondo: 'fondo-vereda-perrier',
  fondoSegun: [
    // Misión 4: el Punk Fest, con el ventanal encendido.
    { textura: 'fondo-vereda-perrier', si: MISION4_EN_CURSO },
    { textura: 'fondo-vereda-perrier-sin-mision', si: SIN_MISION },
    { textura: 'fondo-vereda-perrier-sin-mision', si: DESPUES_DEL_SHOW },
  ],
  carteles: [],
  // La fachada se apoya en y 100 y el cordón empieza en y 117. Atrás de Raulo (pies en 108)
  // queda una fila para rodearlo.
  zonaCaminable: { xMin: 8, xMax: 312, yMin: 104, yMax: 117 },
  inicioJugador: { x: 60, y: 114 },
  personajes: [
    // Raulo, en la pared entre el ventanal y la puerta: deja la puerta y la chapa a la vista.
    // En la misión 2 cuida la puerta: da unos pasos y vuelve.
    {
      clave: 'raulo',
      textura: 'raulo',
      x: 145,
      y: 108,
      paseo: { xMin: 132, xMax: 160, velocidad: PASO_EN_MISION, pausa: PAUSA_EN_MISION },
      cuerpo: { mitadAncho: 9, mitadFondo: 3 },
      si: RAULO_EN_MISION,
    },
    { clave: 'raulo', textura: 'raulo', x: 145, y: 108, cuerpo: { mitadAncho: 9, mitadFondo: 3 } },
    // Jota, delante de la parte izquierda del ventanal, lejos de la rejilla y de Raulo, desde que
    // sale a la vereda hasta que vuelve a entrar para el show. Diestro: nunca se espeja.
    {
      clave: 'jota',
      textura: 'jota',
      x: 76,
      y: 113,
      cuerpo: { mitadAncho: 9, mitadFondo: 3 },
      si: JOTA_EN_LA_VEREDA,
      sinEspejar: true,
      // Con el bajo, que es un punto para tocar: no camina, hace su gesto.
      gesto: GESTO_EN_MISION,
    },
    // Misión 4: Jota vino al Punk Fest, de público y sin el bajo. Va después del Jota de la
    // misión 2: ese aparece a mitad de la escena (sale por la puerta) y tiene que ser el elegido
    // cuando todavía no se cumple ninguno. Diestro: nunca se espeja.
    {
      clave: 'jota',
      textura: 'jota-publico',
      x: 96,
      y: 112,
      cuerpo: { mitadAncho: 7, mitadFondo: 3 },
      si: MISION4_EN_CURSO,
      sinEspejar: true,
    },
    // Nube, el dueño, de visita: llega en la camioneta, entra y se va (data/nube.ts). La
    // posición es solo la referencia de su zona tocable y de su punto "acercarse".
    { clave: 'nube', textura: 'nube', x: 100, y: 116, cuerpo: { mitadAncho: 6, mitadFondo: 3 }, visita: true },
  ],
  decorados: [
    // La farola al borde de la vereda (el pie, en y 116): tapa al jugador cuando pasa por detrás.
    { textura: 'farola-perrier', x: 212, y: 28, base: 116 },
  ],
  objetos: [
    // El flyer del show de esa noche, pegado en la pared de ladrillo. Solo con misión.
    { textura: 'flyer-exiliado', x: 186, y: 55, si: CON_MISION },
    // Misión 4: en su lugar, el del Punk Fest.
    { textura: 'flyer-punk-fest', x: 186, y: 55, si: MISION4_EN_CURSO },
  ],
  puntos: [
    // El bajo va antes que Jota: donde se superponen, gana el bajo.
    {
      clave: 'bajo',
      nombre: 'el bajo de Jota',
      zona: { x: 59, y: 88, ancho: 14, alto: 11 },
      // A la izquierda de Jota: a la derecha tiene el mástil del bajo.
      acercarse: { x: 48, y: 113 },
      respuestas: {
        mirar: 'Un bajo de cuatro cuerdas. Bueno, de tres.',
        agarrar: 'Ni se me ocurre. Es su bajo.',
      },
      si: JOTA_EN_LA_VEREDA,
    },
    {
      clave: 'jota',
      nombre: 'Jota',
      zona: { x: 86, y: 61, ancho: 20, alto: 51 },
      acercarse: { x: 80, y: 113 },
      respuestas: {
        // Provisoria: no está en el guion.
        mirar: 'Jota, de Exiliado. Hoy vino al Punk Fest.',
        agarrar: 'Mejor no.',
      },
      si: MISION4_EN_CURSO,
    },
    {
      clave: 'jota',
      nombre: 'Jota',
      zona: { x: 63, y: 62, ancho: 20, alto: 51 },
      acercarse: { x: 48, y: 113 },
      respuestas: {
        mirar: 'Jota, el bajista de Exiliado. Está desesperado.',
        agarrar: 'Mejor no.',
      },
    },
    // Nube, mientras está en la vereda: la zona y el punto "acercarse" se mueven con él (el
    // jugador se para del lado de donde viene).
    {
      clave: 'nube',
      nombre: 'Nube',
      zona: { x: 90, y: 65, ancho: 20, alto: 51 },
      acercarse: { x: 84, y: 116 },
      respuestas: {
        mirar: 'Nube, el dueño de Perrier. Tiene cara de pocos amigos.',
        agarrar: 'Mejor no.',
        hablar: { dialogo: 'nube-te-odio' },
      },
    },
    {
      clave: 'raulo',
      nombre: 'Raulo',
      zona: { x: 136, y: 49, ancho: 18, alto: 59 },
      // A su izquierda: así, cuando Jota sale por la puerta, no lo tapa el jugador.
      acercarse: { x: 128, y: 110 },
      respuestas: {
        mirar: 'Raulo, el encargado. Es enorme, pero tiene cara de buen tipo.',
        agarrar: 'Mejor no.',
        hablar: { dialogo: 'raulo-llegada' },
      },
    },
    {
      clave: 'chapa',
      nombre: 'la chapa',
      zona: { x: 154, y: 50, ancho: 21, alto: 9 },
      acercarse: { x: 166, y: 110 },
      respuestas: { mirar: 'Perrier, 2051. Desde 1992.' },
    },
    {
      clave: 'puerta',
      nombre: 'la puerta',
      zona: { x: 151, y: 58, ancho: 26, alto: 42 },
      acercarse: { x: 166, y: 110 },
      respuestas: { mirar: 'Una puerta de madera de las de antes.' },
    },
    {
      clave: 'flyer',
      nombre: 'el flyer',
      zona: { x: 186, y: 55, ancho: 37, alto: 38 },
      acercarse: { x: 205, y: 110 },
      respuestas: {
        mirar: 'PUNK FEST. Hoy no hay lugar ni para un alfiler.',
        agarrar: 'Mejor lo dejo. Si no, ¿cómo se enteran?',
      },
      si: MISION4_EN_CURSO,
    },
    {
      clave: 'flyer',
      nombre: 'el flyer',
      zona: { x: 186, y: 55, ancho: 39, alto: 40 },
      acercarse: { x: 205, y: 110 },
      respuestas: {
        mirar: 'Hoy toca Exiliado. Está bueno el símbolo.',
        agarrar: 'Mejor lo dejo. Si no, ¿cómo se enteran?',
      },
      si: CON_MISION,
    },
    {
      clave: 'ventanal',
      nombre: 'el ventanal',
      zona: { x: 52, y: 68, ancho: 88, alto: 32 },
      acercarse: { x: 96, y: 110 },
      respuestas: { mirar: 'Exiliado está probando. Se escucha hasta acá afuera.' },
    },
    {
      clave: 'rejilla',
      nombre: 'la rejilla',
      zona: { x: 104, y: 112, ancho: 16, alto: 10 },
      acercarse: { x: 112, y: 116 },
      respuestas: {
        mirar: 'Allá abajo brilla un llavero con una argolla. Con la mano no llego.',
        agarrar: 'No entra ni un dedo.',
      },
    },
    // Superficies para firmar con el fibrón (abajo, en `superficies`); la puerta es la de arriba.
    {
      clave: 'persiana-garaje',
      nombre: 'la persiana del garaje',
      zona: { x: 232, y: 40, ancho: 56, alto: 60 },
      acercarse: { x: 260, y: 108 },
      // Provisoria: no está en el guion.
      respuestas: { mirar: 'La persiana de un garaje.', agarrar: 'Está cerrada.' },
    },
    {
      clave: 'puerta-vecino',
      nombre: 'la puerta del vecino',
      zona: { x: 18, y: 64, ancho: 18, alto: 36 },
      acercarse: { x: 27, y: 108 },
      // Provisoria: no está en el guion.
      respuestas: { mirar: 'La puerta del vecino. Blanca, impecable.', agarrar: 'Está cerrada.' },
    },
  ],
  superficies: [
    {
      punto: 'puerta',
      firma: { x: 153, y: 84 },
      acercarse: { x: 192, y: 110 },
      reaccion: { quien: 'raulo', dialogo: 'firma-raulo' },
    },
    { punto: 'persiana-garaje', firma: { x: 246, y: 82 }, acercarse: { x: 234, y: 108 } },
    { punto: 'puerta-vecino', firma: { x: 19, y: 84 }, acercarse: { x: 60, y: 108 } },
  ],
  anclas: {},
  salidas: { izquierda: 'EsquinaBunker', derecha: 'VeredaVorterix' },
  camioneta: 'estaciona',
  // Se revisan antes que las reglas de las misiones: sin misión, la misión 2 no arranca.
  reglas: [
    // Provisoria: no está en el guion. En la misión 4 el ventanal está encendido (el Punk Fest).
    { punto: 'ventanal', accion: 'mirar', si: MISION4_EN_CURSO, respuesta: 'Adentro no entra un alfiler. Puro punk.' },
    { punto: 'raulo', accion: 'hablar', si: SIN_MISION, respuesta: { dialogo: 'raulo-sin-mision' } },
    ...RAULO_NPC.map((si): Regla => ({ punto: 'raulo', accion: 'hablar', si, respuesta: { npc: 'raulo' } })),
    { punto: 'ventanal', accion: 'mirar', si: SIN_MISION, respuesta: 'Está oscuro. No hay nadie.' },
    { punto: 'ventanal', accion: 'mirar', si: DESPUES_DEL_SHOW, respuesta: 'Está oscuro. No hay nadie.' },
  ],
};


/** La vereda de Vorterix tiene misión (show esa noche) desde que termina la misión 2 hasta que el jugador se va después del show. */
const VORTERIX_CON_MISION: Condicion = { con: ['mision2-completa'], sin: ['vorterix-retirado'] };
const VORTERIX_SIN_MISION: Condicion = { sin: ['mision2-completa'] };
/**
 * Después de la misión 4: todo cerrado otra vez. (Entre el show de Kainoas y la misión 4 no hay
 * hueco: la misión 4 arranca cuando el jugador se va de la vereda después de la despedida.)
 */
const VORTERIX_DESPUES: Condicion = { con: ['mision4-completa'] };
/**
 * Después del show, en la despedida de FAT y El S: luces prendidas y la puerta abierta, pero sin
 * fila, vallas, patovica, Nikola ni Jota. Al irse de la vereda, todo cerrado (VORTERIX_DESPUES).
 */
const VORTERIX_DESPEDIDA: Condicion = { con: ['mision3-completa'], sin: ['vorterix-retirado'] };
/** Nikola, Jota y el patovica están hasta el show; después, la gente sale y ya no están. */
const EN_LA_FILA: Condicion = { con: ['mision2-completa'], sin: ['mision3-completa'] };
/**
 * FAT y El S, de NPC: desde la despedida, y otra vez después de la misión 4 (durante la 4 manda
 * su armado: FAT con El Peke y Nikola, El S no está). Dos condiciones porque no tienen "o".
 */
const VORTERIX_NPC: Condicion[] = [VORTERIX_DESPEDIDA, { con: ['mision4-completa'] }];

/**
 * La vereda de Teatro Vorterix, a la derecha de la de Perrier (misión 3). Sin la misión 2
 * terminada está sin misión: marquesina apagada, boletería y puertas cerradas, sin fila,
 * sin patovica y sin El S.
 */
export const VEREDA_VORTERIX: DatosEscena = {
  clave: 'VeredaVorterix',
  fondo: 'fondo-vereda-vorterix',
  fondoSegun: [
    { textura: 'fondo-vereda-vorterix-sin-mision', si: VORTERIX_SIN_MISION },
    { textura: 'fondo-vereda-vorterix-sin-mision', si: VORTERIX_DESPUES },
    { textura: 'fondo-vereda-vorterix-despues-del-show', si: VORTERIX_DESPEDIDA },
    // Misión 4: HOY TRIBUTO, la fila del tributo y AGOTADO.
    { textura: 'fondo-vereda-vorterix-mision-4', si: MISION4_EN_CURSO },
  ],
  carteles: [],
  // La fachada se apoya en y 100 y el cordón empieza en y 117.
  zonaCaminable: { xMin: 8, xMax: 312, yMin: 104, yMax: 117 },
  inicioJugador: { x: 100, y: 114 },
  personajes: [
    // Misión 4, primera parte: El Peke, Nikola y FAT junto a ARTISTAS (docs/estilo-visual.md).
    // El Peke da vueltas, nervioso, al lado de los equipos; Nikola y FAT hacen su gesto.
    {
      clave: 'peke',
      textura: 'peke',
      x: 214,
      y: 112,
      paseo: { xMin: 206, xMax: 224, velocidad: PASO_EN_MISION, pausa: PAUSA_EN_MISION },
      cuerpo: { mitadAncho: 6, mitadFondo: 3 },
      si: MISION4_EN_VORTERIX,
    },
    { clave: 'nikola', textura: 'nikola', x: 236, y: 111, cuerpo: { mitadAncho: 7, mitadFondo: 3 }, si: MISION4_EN_VORTERIX, gesto: GESTO_EN_MISION },
    { clave: 'fat', textura: 'fat', x: 256, y: 111, cuerpo: { mitadAncho: 8, mitadFondo: 3 }, si: MISION4_EN_VORTERIX, gesto: GESTO_EN_MISION },
    // Misión 4: el patovica sigue en la puerta (hay un tributo).
    {
      clave: 'patovica',
      textura: 'patovica',
      x: 128,
      y: 108,
      cuerpo: { mitadAncho: 9, mitadFondo: 3 },
      si: MISION4_EN_CURSO,
      gesto: GESTO_EN_MISION,
    },
    // En la fila, a la izquierda (docs/estilo-visual.md). Jota, de público y sin el bajo; diestro igual.
    { clave: 'nikola', textura: 'nikola', x: 30, y: 110, cuerpo: { mitadAncho: 7, mitadFondo: 3 }, si: EN_LA_FILA, gesto: GESTO_EN_MISION },
    {
      clave: 'jota',
      textura: 'jota-publico',
      x: 54,
      y: 110,
      cuerpo: { mitadAncho: 7, mitadFondo: 3 },
      si: EN_LA_FILA,
      sinEspejar: true,
      gesto: GESTO_EN_MISION,
    },
    // El patovica, en la puerta del medio, que es la que está abierta. Después del show ya no está.
    {
      clave: 'patovica',
      textura: 'patovica',
      x: 128,
      y: 108,
      cuerpo: { mitadAncho: 9, mitadFondo: 3 },
      si: EN_LA_FILA,
      gesto: GESTO_EN_MISION,
    },
    // El S, al costado de la puerta de ARTISTAS, hasta el show: nervioso, va y viene.
    {
      clave: 'el-s',
      textura: 'el-s',
      x: 250,
      y: 107,
      paseo: { xMin: 242, xMax: 262, velocidad: PASO_EN_MISION, pausa: PAUSA_EN_MISION },
      cuerpo: { mitadAncho: 6, mitadFondo: 3 },
      si: EN_LA_FILA,
    },
    // FAT sale a la vereda con El S después del cierre, para despedirse, y quedan de NPC: FAT
    // quieto y El S caminando de ida y vuelta al lado.
    ...VORTERIX_NPC.map(
      (si): Personaje => ({
        clave: 'el-s',
        textura: 'el-s',
        x: 250,
        y: 107,
        paseo: { xMin: 232, xMax: 258, velocidad: 7 },
        cuerpo: { mitadAncho: 6, mitadFondo: 3 },
        si,
      }),
    ),
    ...VORTERIX_NPC.map((si): Personaje => ({ clave: 'fat', textura: 'fat', x: 272, y: 108, cuerpo: { mitadAncho: 8, mitadFondo: 3 }, si })),
  ],
  decorados: [
    // La farola al borde de la vereda (el pie, en y 116): tapa al jugador cuando pasa por detrás.
    { textura: 'farola-vorterix', x: 61, y: 28, base: 116 },
    // Misión 4, primera parte: los equipos de Abismal en la vereda (El Peke, adelante) y la
    // camioneta estacionada a la izquierda de la calle, quieta, con las ruedas en y 138.
    { textura: 'equipos-abismal', x: 176, y: 86, base: 111, si: MISION4_EN_VORTERIX },
    { textura: 'camioneta-abismal-1', x: 4, y: 87, base: 138, si: MISION4_EN_VORTERIX },
  ],
  objetos: [],
  puntos: [
    // Misión 4, primera parte.
    {
      clave: 'peke',
      nombre: 'El Peke',
      zona: { x: 204, y: 69, ancho: 20, alto: 43 },
      acercarse: { x: 200, y: 113 },
      respuestas: {
        // Provisoria: no está en el guion.
        mirar: 'El Peke, de Abismal. Tranquilo, pero se le nota la preocupación.',
        agarrar: 'Mejor no.',
      },
      si: MISION4_EN_VORTERIX,
    },
    {
      clave: 'nikola',
      nombre: 'Nikola',
      zona: { x: 225, y: 60, ancho: 22, alto: 51 },
      // Adelante: a los costados están El Peke y FAT.
      acercarse: { x: 238, y: 116 },
      respuestas: {
        // Provisoria: no está en el guion.
        mirar: 'Nikola, de Orate. Vino a darle una mano a Abismal.',
        agarrar: 'Mejor no.',
      },
      si: MISION4_EN_VORTERIX,
    },
    {
      clave: 'fat',
      nombre: 'FAT',
      zona: { x: 243, y: 56, ancho: 26, alto: 55 },
      acercarse: { x: 276, y: 112 },
      respuestas: {
        // Provisoria: no está en el guion.
        mirar: 'FAT, de Kainoas. Frenó al ver la camioneta de Abismal.',
        agarrar: 'Mejor no.',
      },
      si: MISION4_EN_VORTERIX,
    },
    {
      clave: 'equipos',
      nombre: 'los equipos',
      zona: { x: 176, y: 86, ancho: 28, alto: 26 },
      acercarse: { x: 190, y: 114 },
      // Provisorias: no están en el guion.
      respuestas: { mirar: 'Amplis, un bombo y un estuche. Todo Abismal en la vereda.', agarrar: 'Pesa una tonelada.' },
      si: MISION4_EN_VORTERIX,
    },
    {
      clave: 'nikola',
      nombre: 'Nikola',
      zona: { x: 19, y: 59, ancho: 22, alto: 51 },
      // A su izquierda: a la derecha está Jota.
      acercarse: { x: 14, y: 111 },
      respuestas: {
        // Provisoria: no está en el guion.
        mirar: 'Nikola, de Orate, haciendo la fila como uno más.',
        agarrar: 'Mejor no.',
      },
    },
    {
      clave: 'jota',
      nombre: 'Jota',
      zona: { x: 44, y: 59, ancho: 20, alto: 51 },
      acercarse: { x: 69, y: 112 },
      respuestas: {
        // Provisoria: no está en el guion.
        mirar: 'Jota, de Exiliado. Hoy vino de público.',
        agarrar: 'Mejor no.',
      },
    },
    {
      clave: 'patovica',
      nombre: 'el patovica',
      zona: { x: 115, y: 58, ancho: 26, alto: 50 },
      acercarse: { x: 111, y: 110 },
      respuestas: {
        // Provisoria: no está en el guion.
        mirar: 'Un patovica con auricular y los brazos cruzados. No pasa nadie sin entrada.',
        agarrar: 'Ni loco.',
      },
    },
    {
      clave: 'el-s',
      nombre: 'El S',
      zona: { x: 240, y: 52, ancho: 20, alto: 55 },
      acercarse: { x: 237, y: 110 },
      respuestas: {
        // Provisoria: no está en el guion.
        mirar: 'El S, el cantante de Avtomata. Tomando aire en la puerta de artistas.',
        agarrar: 'Mejor no.',
      },
    },
    {
      clave: 'fat',
      nombre: 'FAT',
      zona: { x: 259, y: 53, ancho: 26, alto: 55 },
      acercarse: { x: 289, y: 111 },
      respuestas: {
        // Provisoria: no está en el guion.
        mirar: 'FAT, el cantante de Kainoas. Todavía transpirado del show.',
        agarrar: 'Mejor no.',
      },
    },
    {
      clave: 'boleteria',
      nombre: 'la boletería',
      zona: { x: 80, y: 64, ancho: 30, alto: 32 },
      acercarse: { x: 95, y: 106 },
      respuestas: { mirar: 'AGOTADO. Obvio.' },
      si: VORTERIX_CON_MISION,
    },
    {
      clave: 'boleteria',
      nombre: 'la boletería',
      zona: { x: 80, y: 64, ancho: 30, alto: 32 },
      acercarse: { x: 95, y: 106 },
      // Provisoria: no está en el guion.
      respuestas: { mirar: 'AGOTADO. Hasta el tributo se agotó.' },
      si: MISION4_EN_CURSO,
    },
    {
      clave: 'marquesina',
      nombre: 'la marquesina',
      zona: { x: 85, y: 48, ancho: 115, alto: 11 },
      acercarse: { x: 160, y: 108 },
      // Provisoria: el guion solo dice qué se ve sin misión (en las reglas, abajo).
      respuestas: { mirar: 'HOY AVTOMATA + KAINOAS. Y yo sin entrada.' },
    },
    {
      clave: 'puerta',
      nombre: 'la puerta',
      zona: { x: 117, y: 62, ancho: 48, alto: 38 },
      acercarse: { x: 150, y: 106 },
      // Provisoria: el guion solo dice qué se ve sin misión (en las reglas, abajo).
      respuestas: { mirar: 'Por acá entra la gente con entrada.' },
    },
    {
      clave: 'puerta-artistas',
      nombre: 'la puerta de artistas',
      zona: { x: 222, y: 60, ancho: 26, alto: 40 },
      acercarse: { x: 235, y: 106 },
      // Provisorias: no están en el guion.
      respuestas: { mirar: 'Dice ARTISTAS. Por acá entran las bandas.', agarrar: 'Está cerrada.' },
    },
    // Superficie para firmar con el fibrón (abajo, en `superficies`). Con FAT en la vereda
    // (la despedida), FAT tapa casi toda la zona y gana él.
    {
      clave: 'persiana-garaje',
      nombre: 'la persiana del garaje',
      zona: { x: 260, y: 62, ancho: 28, alto: 38 },
      acercarse: { x: 274, y: 107 },
      // Provisoria: no está en el guion.
      respuestas: { mirar: 'La persiana del garaje del teatro.', agarrar: 'Está cerrada.' },
    },
  ],
  superficies: [
    {
      punto: 'puerta-artistas',
      firma: { x: 225, y: 84 },
      acercarse: { x: 212, y: 106 },
      reaccion: { quien: 'el-s', dialogo: 'firma-el-s' },
    },
    { punto: 'persiana-garaje', firma: { x: 262, y: 86 }, acercarse: { x: 302, y: 106 } },
  ],
  anclas: {},
  // Mole Club, a la derecha: recién cuando Nikola consigue el OK (misión 4, paso 4).
  salidas: { izquierda: 'VeredaPerrier', derecha: 'VeredaMoleClub' },
  salidasCerradas: { derecha: { si: { sin: ['mole-ok'] }, respuesta: 'No tengo nada que hacer por ahí todavía.' } },
  camioneta: 'pasa',
  // Se revisan antes que las reglas de la misión: sin misión, la misión 3 no arranca.
  reglas: [
    // FAT y El S, de NPC (después de la despedida y después de la misión 4).
    ...VORTERIX_NPC.flatMap((si): Regla[] => [
      { punto: 'fat', accion: 'hablar', si, respuesta: { npc: 'fat' } },
      { punto: 'el-s', accion: 'hablar', si, respuesta: { npc: 'el-s' } },
    ]),
    { punto: 'marquesina', accion: 'mirar', si: VORTERIX_SIN_MISION, respuesta: 'Hoy no hay nada. Habrá que volver otra noche.' },
    { punto: 'marquesina', accion: 'mirar', si: VORTERIX_DESPUES, respuesta: 'Hoy no hay nada. Habrá que volver otra noche.' },
    { punto: 'marquesina', accion: 'mirar', si: VORTERIX_DESPEDIDA, respuesta: 'Ya terminó todo. Qué nochecita.' },
    { punto: 'puerta', accion: 'mirar', si: VORTERIX_SIN_MISION, respuesta: 'Cerrado. Con candado.' },
    { punto: 'puerta', accion: 'mirar', si: VORTERIX_DESPUES, respuesta: 'Cerrado. Con candado.' },
  ],
};

/**
 * El backstage de Vorterix (misión 3, segunda parte): a la izquierda el camarín, con FAT y la
 * mesa; a la derecha el costado del escenario, con Yakaré en la consola de monitores. Se llega
 * desde el show de Avtomata y se sale al cierre de Kainoas; mientras tanto, Avtomata suena de fondo.
 */
export const BACKSTAGE_VORTERIX: DatosEscena = {
  clave: 'BackstageVorterix',
  fondo: 'fondo-vorterix-backstage',
  carteles: [],
  // El piso va de y 100 al borde de abajo (y 118); a la derecha, el telón del escenario.
  zonaCaminable: { xMin: 8, xMax: 296, yMin: 104, yMax: 117 },
  inicioJugador: { x: 69, y: 112 },
  personajes: [
    // FAT sale a la vereda con El S después del cierre, para despedirse.
    // Va y viene y, al frenar, gesticula.
    {
      clave: 'fat',
      textura: 'fat',
      x: 128,
      y: 108,
      paseo: { xMin: 112, xMax: 150, velocidad: PASO_FAT, pausa: PAUSA_EN_MISION, gestoEnPausa: true },
      cuerpo: { mitadAncho: 8, mitadFondo: 3 },
    },
    // Yakaré, delante de la consola de monitores, revisando los cables: camina despacio.
    {
      clave: 'yakare',
      textura: 'yakare',
      x: 230,
      y: 104,
      paseo: { xMin: 214, xMax: 250, velocidad: PASO_EN_MISION, pausa: PAUSA_EN_MISION },
      cuerpo: { mitadAncho: 7, mitadFondo: 3 },
    },
  ],
  decorados: [],
  objetos: [
    // El rollo de cinta sobre la mesa del camarín: desaparece al agarrarlo.
    { textura: 'cinta-mesa', x: 62, y: 66, si: { sin: ['agarro-cinta'] } },
  ],
  puntos: [
    {
      clave: 'fat',
      nombre: 'FAT',
      zona: { x: 115, y: 53, ancho: 26, alto: 55 },
      acercarse: { x: 112, y: 111 },
      respuestas: {
        // Provisoria: no está en el guion.
        mirar: 'FAT, el cantante de Kainoas. Gesticula hasta cuando está callado.',
        agarrar: 'Mejor no.',
      },
    },
    {
      clave: 'yakare',
      nombre: 'Yakaré',
      zona: { x: 219, y: 58, ancho: 22, alto: 46 },
      acercarse: { x: 214, y: 109 },
      respuestas: {
        // Provisoria: no está en el guion.
        mirar: 'Yakaré, el sonidista de Vorterix. No se le escapa un cable.',
        agarrar: 'Mejor no.',
      },
    },
    // La cinta va antes que la mesa: donde se superponen, gana la cinta.
    {
      clave: 'cinta',
      nombre: 'la cinta',
      zona: { x: 59, y: 62, ancho: 13, alto: 13 },
      acercarse: { x: 66, y: 106 },
      respuestas: { mirar: 'Un rollo de cinta de embalar.' },
      si: { sin: ['agarro-cinta'] },
    },
    {
      clave: 'mesa',
      nombre: 'la mesa',
      zona: { x: 10, y: 70, ancho: 80, alto: 30 },
      acercarse: { x: 50, y: 106 },
      respuestas: {
        mirar: 'Botellas de agua, púas, toallas y un rollo de cinta de embalar.',
        // Provisoria: no está en el guion.
        agarrar: 'La mesa no. Pesa una tonelada.',
      },
    },
    {
      clave: 'escenario',
      nombre: 'el borde del escenario',
      zona: { x: 284, y: 40, ancho: 36, alto: 78 },
      acercarse: { x: 294, y: 110 },
      // Provisoria: no está en el guion.
      respuestas: { mirar: 'El costado del escenario. Desde acá se ve a Avtomata tocando.' },
    },
    // Superficie para firmar con el fibrón (abajo, en `superficies`).
    {
      clave: 'espejo',
      nombre: 'el espejo',
      zona: { x: 18, y: 22, ancho: 60, alto: 34 },
      acercarse: { x: 48, y: 106 },
      // Provisoria: no está en el guion.
      respuestas: { mirar: 'El espejo del camarín.', agarrar: 'Está amurado.' },
    },
  ],
  superficies: [
    { punto: 'espejo', firma: { x: 22, y: 46 }, reaccion: { quien: 'fat', dialogo: 'firma-fat' } },
  ],
  anclas: {},
  interior: true,
  // "Arruinado", de Avtomata, sigue sonando bajito desde donde terminó el show.
  musicaFondo: { tema: 'avtomata-arruinado', desde: 12, volumen: 0.12 },
};

/**
 * La vereda de Mole Club, a la derecha de Vorterix (misión 4, segunda parte). Se llega cuando
 * Nikola consigue el OK; El Peke, Nikola y la camioneta de Abismal están hasta que el jugador se
 * va después del show. El encargado, siempre en la puerta.
 */
export const VEREDA_MOLE_CLUB: DatosEscena = {
  clave: 'VeredaMoleClub',
  fondo: 'fondo-vereda-mole-club',
  carteles: [],
  // La fachada se apoya en y 100 y el cordón empieza en y 117, como en las otras veredas.
  zonaCaminable: { xMin: 8, xMax: 312, yMin: 104, yMax: 117 },
  inicioJugador: { x: 140, y: 114 },
  personajes: [
    // El encargado (genérico), en la puerta: no camina, solo gesticula al hablar.
    // En la misión 4, cada tanto hace su gesto.
    {
      clave: 'encargado',
      textura: 'encargado-mole',
      x: 164,
      y: 108,
      cuerpo: { mitadAncho: 7, mitadFondo: 3 },
      si: MISION4_EN_MOLE,
      gesto: GESTO_EN_MISION,
    },
    { clave: 'encargado', textura: 'encargado-mole', x: 164, y: 108, cuerpo: { mitadAncho: 7, mitadFondo: 3 } },
    // Misión 4: El Peke discute con el encargado, va y viene.
    {
      clave: 'peke',
      textura: 'peke',
      x: 186,
      y: 110,
      paseo: { xMin: 180, xMax: 206, velocidad: PASO_EN_MISION, pausa: PAUSA_EN_MISION },
      cuerpo: { mitadAncho: 6, mitadFondo: 3 },
      si: MISION4_EN_MOLE,
    },
    // Después de la misión 4 (cuando el jugador ya se fue y volvió), El Peke queda de NPC:
    // camina frente a la puerta, con el encargado. Nikola y la camioneta ya no están.
    {
      clave: 'peke',
      textura: 'peke',
      x: 186,
      y: 110,
      paseo: { xMin: 180, xMax: 232, velocidad: 9 },
      cuerpo: { mitadAncho: 6, mitadFondo: 3 },
      si: { con: ['mole-retirado'] },
    },
    // Nikola, delante del primer portón, lejos de la puerta: espera la camioneta y camina un poco.
    {
      clave: 'nikola',
      textura: 'nikola',
      x: 104,
      y: 111,
      paseo: { xMin: 92, xMax: 122, velocidad: PASO_EN_MISION, pausa: PAUSA_EN_MISION },
      cuerpo: { mitadAncho: 7, mitadFondo: 3 },
      si: MISION4_EN_MOLE,
    },
  ],
  decorados: [
    // La farola al borde de la vereda (el pie, en y 116): tapa al jugador cuando pasa por detrás.
    { textura: 'farola-mole', x: 218, y: 28, base: 116 },
    // La camioneta de Abismal, estacionada a la izquierda de la calle.
    { textura: 'camioneta-abismal-1', x: 4, y: 87, base: 138, si: MISION4_EN_MOLE },
  ],
  objetos: [],
  puntos: [
    {
      clave: 'peke',
      nombre: 'El Peke',
      zona: { x: 176, y: 67, ancho: 20, alto: 43 },
      acercarse: { x: 202, y: 112 },
      respuestas: {
        // Provisoria: no está en el guion.
        mirar: 'El Peke, de Abismal. Ya tiene lugar; ahora falta armar.',
        agarrar: 'Mejor no.',
      },
    },
    {
      clave: 'encargado',
      nombre: 'el encargado',
      zona: { x: 153, y: 64, ancho: 22, alto: 44 },
      acercarse: { x: 148, y: 112 },
      respuestas: {
        // Provisoria: no está en el guion.
        mirar: 'El encargado de Mole Club. Gorra, barba y cara de no haber dormido.',
        agarrar: 'Mejor no.',
      },
    },
    {
      clave: 'nikola',
      nombre: 'Nikola',
      zona: { x: 93, y: 60, ancho: 22, alto: 51 },
      acercarse: { x: 120, y: 112 },
      respuestas: {
        // Provisoria: no está en el guion.
        mirar: 'Nikola, de Orate. El del contacto.',
        agarrar: 'Mejor no.',
      },
    },
    {
      clave: 'puerta',
      nombre: 'la puerta',
      zona: { x: 146, y: 60, ancho: 20, alto: 40 },
      acercarse: { x: 140, y: 108 },
      // Provisoria: no está en el guion.
      respuestas: { mirar: 'Sale luz de adentro. Ya están armando.' },
    },
    {
      clave: 'fachada',
      nombre: 'Mole Club',
      zona: { x: 74, y: 22, ancho: 164, alto: 38 },
      acercarse: { x: 170, y: 114 },
      respuestas: { mirar: 'Mole Club. Chiquito, pero hoy es el lugar.' },
    },
    // Superficie para firmar con el fibrón (abajo, en `superficies`).
    {
      clave: 'local-azul',
      nombre: 'el local azul',
      zona: { x: 242, y: 60, ancho: 30, alto: 40 },
      acercarse: { x: 257, y: 108 },
      // Provisoria: no está en el guion.
      respuestas: { mirar: 'Un local cerrado, todo pintado de celeste.', agarrar: 'Está cerrado.' },
    },
  ],
  superficies: [{ punto: 'local-azul', firma: { x: 242, y: 80 }, acercarse: { x: 286, y: 108 } }],
  anclas: {},
  salidas: { izquierda: 'VeredaVorterix' },
  // Pasa recién cuando la de Abismal ya no está estacionada (la calle tiene que estar libre).
  camioneta: 'pasa',
  // Después del show (y de su despedida, que es automática), El Peke habla como NPC.
  reglas: [{ punto: 'peke', accion: 'hablar', si: { con: ['mision4-completa'] }, respuesta: { npc: 'peke' } }],
};

/**
 * La Plaza Mitre, al anochecer: la primera escena del juego, con Loquillo (docs/diseno.md,
 * "Plaza Mitre: el arranque"). Los skaters de fondo están en data/plaza.ts. Por el borde
 * derecho se va a la esquina de El Bunker, después de hablar con Loquillo. Sin calle: no pasa
 * la camioneta de Nube.
 */
export const PLAZA_MITRE: DatosEscena = {
  clave: ESCENA_PROLOGO,
  fondo: 'fondo-plaza-mitre',
  carteles: [],
  // El sendero de baldosas va de y 98 a 122; se camina en el medio.
  zonaCaminable: { xMin: 8, xMax: 312, yMin: 104, yMax: 119 },
  inicioJugador: { x: 120, y: 114 },
  personajes: [{ clave: 'loquillo', textura: 'loquillo', x: 196, y: 112, cuerpo: { mitadAncho: 7, mitadFondo: 3 } }],
  // El cerco de madera del skatepark: tapa a los skaters.
  decorados: [{ textura: 'cerco-skate', x: 186, y: 88, base: 100 }],
  objetos: [],
  // Agarrar y hablar con las cosas usan las respuestas por defecto: el guion no dice otras.
  puntos: [
    {
      clave: 'loquillo',
      nombre: 'Loquillo',
      zona: { x: 185, y: 62, ancho: 22, alto: 50 },
      acercarse: { x: 174, y: 112 },
      respuestas: {
        mirar: 'Loquillo. Punk de ley, cresta azul y cero filtro.',
        hablar: { dialogo: 'loquillo-recordatorio' },
      },
    },
    {
      clave: 'cartel',
      nombre: 'el cartel',
      zona: { x: 13, y: 65, ancho: 49, alto: 33 },
      acercarse: { x: 38, y: 108 },
      respuestas: { mirar: 'Plaza Mitre. Acá arranca todo.' },
    },
    {
      clave: 'calesita',
      nombre: 'la calesita',
      zona: { x: 62, y: 48, ancho: 43, alto: 42 },
      acercarse: { x: 84, y: 108 },
      respuestas: { mirar: 'La calesita. Ya estoy grande para la sortija… ¿o no?' },
    },
    {
      clave: 'monumento',
      nombre: 'el monumento',
      zona: { x: 132, y: 17, ancho: 36, alto: 81 },
      acercarse: { x: 150, y: 108 },
      respuestas: { mirar: 'Mitre, con sombrero y todo.' },
    },
    {
      clave: 'skatepark',
      nombre: 'el skatepark',
      zona: { x: 208, y: 58, ancho: 110, alto: 42 },
      acercarse: { x: 250, y: 108 },
      respuestas: { mirar: 'Rampas, grafitis y unos pibes que se la bancan.' },
    },
  ],
  anclas: {},
  salidas: { derecha: 'EsquinaBunker' },
  salidasCerradas: { derecha: { si: { sin: [MARCA_PROLOGO] }, respuesta: 'Primero hablo con Loquillo.' } },
  // Loquillo, de NPC, comenta la última misión cumplida y da la pista. Con todas cumplidas (la 4
  // es la última), en lugar de la pista dice el final y el jugador festeja.
  reglas: [
    { punto: 'loquillo', accion: 'hablar', si: { con: ['mision4-completa'] }, respuesta: { npc: 'loquillo' }, secuencia: 'festejo' },
    { punto: 'loquillo', accion: 'hablar', si: { con: ['mision1-completa'] }, respuesta: { npc: 'loquillo' } },
  ],
};

/** Todas las escenas de juego (el mapa las usa para saber a qué lugares se llega caminando). */
export const ESCENAS_DE_JUEGO: DatosEscena[] = [
  PLAZA_MITRE,
  ESQUINA_EL_BUNKER,
  VEREDA_PERRIER,
  VEREDA_VORTERIX,
  BACKSTAGE_VORTERIX,
  VEREDA_MOLE_CLUB,
];
