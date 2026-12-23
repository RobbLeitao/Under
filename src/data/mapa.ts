/**
 * El mapa de Mar del Plata, una app del Phone para viajar rápido entre los lugares
 * (docs/diseno.md y docs/estilo-visual.md, "El mapa"). Las medidas van en unidades del mapa
 * (220x180), que se dibuja a x4 entre x 200 y x 1080.
 *
 * Para sumar un lugar o un vehículo alcanza con agregarlo acá (y su imagen en Preload).
 */

/** Un rectángulo en unidades del mapa. */
export interface Rect {
  x: number;
  y: number;
  ancho: number;
  alto: number;
}

export interface LugarMapa {
  clave: string;
  nombre: string;
  /** Escena del juego a la que lleva IR. Sin escena, el lugar está cerrado (todavía no existe). */
  escena?: string;
  /** Textura del fondo base de la escena, sin personajes ni decorados: la foto de la ficha. */
  foto?: string;
  /** Qué es el lugar, en una línea. */
  linea: string;
  /** Dónde quedó el jugador, para la línea de avance del inicio ("en la Plaza Mitre"). */
  donde: string;
  /** Rectángulo tocable, sobre el dibujo del lugar en el fondo. */
  rect: Rect;
  /** Dónde va el borde de arriba de la etiqueta (unidades). */
  yEtiqueta: number;
}

/** Los lugares, con su rectángulo y su etiqueta (cuadro de estilo-visual.md). Borrador de las líneas: lo revisa Rob. */
export const LUGARES: LugarMapa[] = [
  {
    clave: 'bunker',
    nombre: 'El Bunker',
    donde: 'en la esquina de El Bunker',
    escena: 'EsquinaBunker',
    foto: 'fondo-esquina-el-bunker',
    linea: 'La sala de ensayo de la cuadra, al lado del kiosco.',
    rect: { x: 3, y: 4, ancho: 43, alto: 28 },
    yEtiqueta: 33,
  },
  {
    clave: 'perrier',
    nombre: 'Vinoteca Perrier',
    donde: 'en la vereda de Perrier',
    escena: 'VeredaPerrier',
    foto: 'fondo-vereda-perrier',
    linea: 'La vinoteca y bar de Nube. Al fondo tiene un salón donde tocan bandas.',
    rect: { x: 175, y: 4, ancho: 42, alto: 28 },
    yEtiqueta: 33,
  },
  {
    clave: 'plaza-mitre',
    nombre: 'Plaza Mitre',
    donde: 'en la Plaza Mitre',
    escena: 'PlazaMitre',
    foto: 'fondo-plaza-mitre',
    linea: 'La plaza del centro, con skatepark y calesita.',
    rect: { x: 3, y: 62, ancho: 42, alto: 32 },
    yEtiqueta: 95,
  },
  {
    clave: 'vorterix',
    nombre: 'Vorterix',
    donde: 'en la vereda de Vorterix',
    escena: 'VeredaVorterix',
    foto: 'fondo-vereda-vorterix',
    linea: 'El teatro de la ciudad donde tocan las bandas grandes.',
    rect: { x: 3, y: 108, ancho: 42, alto: 28 },
    yEtiqueta: 137,
  },
  {
    clave: 'mole-club',
    nombre: 'Mole Club',
    donde: 'en Mole Club',
    escena: 'VeredaMoleClub',
    foto: 'fondo-vereda-mole-club',
    linea: 'Un lugar nuevo y chico, al lado de Vorterix.',
    rect: { x: 175, y: 108, ancho: 42, alto: 28 },
    yEtiqueta: 137,
  },
];

/**
 * Escenas que no son un lugar del mapa (los interiores), con cómo se dicen en la línea de
 * avance del inicio.
 */
export const DONDE_INTERIORES: Record<string, string> = {
  BackstageVorterix: 'en el backstage de Vorterix',
};

/** Medidas del mapa y de lo que va encima (unidades del mapa). */
export const MAPA = {
  ancho: 220,
  alto: 180,
  /** Recuadro central: el logo de UNDER o la ficha del lugar elegido. */
  recuadro: { x: 48, y: 44, ancho: 124, alto: 88 },
};

/** Un vehículo que anda por un carril, visto desde arriba y mirando a la derecha. */
export interface Vehiculo {
  textura: string;
  /** Tamaño en unidades. */
  ancho: number;
  alto: number;
  /** Centro del carril (y, en unidades). */
  y: number;
  /** 1 hacia la derecha, -1 hacia la izquierda (se espeja). */
  sentido: 1 | -1;
  /** Unidades por segundo. */
  velocidad: number;
  /** Dónde queda quieto si el dispositivo pide reducir el movimiento (x del centro, en unidades). */
  xQuieto: number;
}

/**
 * Carriles: van por la derecha. Calle de arriba: hacia la derecha en y 41,5 y hacia la izquierda
 * en y 39. Costanera: hacia la izquierda en y 147,5 y hacia la derecha en y 150,5.
 */
export const VEHICULOS: Vehiculo[] = [
  { textura: 'mapa-colectivo', ancho: 20, alto: 4, y: 41.5, sentido: 1, velocidad: 18, xQuieto: 70 },
  { textura: 'mapa-auto-rojo', ancho: 7, alto: 3, y: 39, sentido: -1, velocidad: 36, xQuieto: 150 },
  { textura: 'mapa-camioneta-nube', ancho: 11, alto: 4, y: 147.5, sentido: -1, velocidad: 23, xQuieto: 120 },
];

/** Pausa al azar antes de que un vehículo vuelva a entrar (ms). */
export const MS_PAUSA_VEHICULO = [1000, 4000];

/**
 * La misión en curso, para la columna derecha: la primera oración de su descripción en
 * "Misiones" de docs/diseno.md. El nombre sale del `titulo` de cada misión.
 */
export const LINEA_MISION: Record<string, string> = {
  // Provisoria: el prólogo no está en "Misiones" de docs/diseno.md.
  prologo: 'Loquillo te espera en la Plaza Mitre.',
  mision1: 'En la calle, el jugador se cruza con Nikola, de Orate, que perdió su pasamontañas camino al ensayo.',
  mision2: 'A Jota se le corta la cuarta cuerda del bajo antes del show, y el jugador consigue un repuesto para que Exiliado pueda tocar.',
  mision3: 'Abre Avtomata y cierra Kainoas, que invita a El S a cantar el último tema como sorpresa.',
  mision4: 'A Abismal le superpusieron la fecha en Vorterix y Perrier tiene el Punk Fest.',
};

/** Provisorio (no está en el diseño): cuando ya no queda ninguna misión. */
export const SIN_MISION = { titulo: 'Todo cumplido', linea: 'Por ahora no hay más misiones. Escuchá las bandas en el Phone.' };

/** Textos fijos del mapa. */
export const TEXTOS_MAPA = {
  ciudad: 'Mar del Plata',
  elegir: 'Tocá un lugar del mapa',
  aca: '▲ ESTÁS ACÁ',
  ir: 'IR',
  cerrado: 'Cerrado',
  vos: 'VOS',
  misionEnCurso: 'MISIÓN EN CURSO',
  pista: 'Pista',
  cerrar: 'Cerrar mapa',
  barras: { misiones: 'Misiones', figuritas: 'Figuritas', temas: 'Temas', lugares: 'Lugares' },
};
