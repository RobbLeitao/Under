import type { Verbo } from '../acciones';
import type { Respuesta } from '../escenas';

/** Lo que hace el jugador sobre un punto: una de las tres acciones o soltarle un objeto encima. */
export type Accion = Verbo | { usar: string };

/** Se cumple si se cumplen todas las partes que tenga. */
export interface Condicion {
  /** Marcas de avance que tienen que estar. */
  con?: string[];
  /** Marcas de avance que no tienen que estar. */
  sin?: string[];
  /** Objetos que tiene que tener en el inventario. */
  tiene?: string[];
}

export type Efecto = { marcar: string } | { agregar: string } | { quitar: string } | { recompensa: string };

export interface Regla {
  punto: string;
  accion: Accion;
  si?: Condicion;
  respuesta: Respuesta;
  efectos?: Efecto[];
  /**
   * Escena automática que hace la escena de juego después de la respuesta (Jota sale a la
   * vereda, Raulo va al depósito, el show). La escena la reconoce por este nombre.
   */
  secuencia?: string;
  /** Lo que pasa después de la secuencia: más efectos, más diálogo y otra secuencia. */
  despues?: { efectos?: Efecto[]; respuesta?: Respuesta; secuencia?: string };
}

/** Cambia el sprite de un personaje según el avance. */
export interface Apariencia {
  personaje: string;
  textura: string;
  /** Si está, solo cambia al personaje que tiene esta textura en la escena (no a otra variante suya). */
  reemplaza?: string;
  si: Condicion;
}

/**
 * Lo que piensa en voz alta el jugador al pedir una pista (docs/diseno.md, Pistas). Se cumple si
 * se cumple su condición y, si tiene `escenas`, el jugador está en una de ellas.
 */
export interface Pista {
  /** Nombre corto del paso, para medir en qué parte se traba la gente. */
  paso: string;
  si?: Condicion;
  /** Claves de las escenas donde vale (data/escenas.ts). Sin esto, vale en todas. */
  escenas?: string[];
  /** Primer toque: qué hay que hacer, dicho como un pensamiento. */
  suave: string;
  /** Segundo toque y los siguientes: cómo hacerlo; puede nombrar los botones. */
  concreta: string;
}

export interface Mision {
  clave: string;
  /** Marca que se pone cuando termina la entrada de la misión. */
  marcaInicio: string;
  /** Marca que se pone al terminarla. */
  marcaFin: string;
  /** Se revisan en orden: gana la primera que coincide. */
  reglas: Regla[];
  apariencias: Apariencia[];
  /**
   * Pistas mientras la misión no está terminada, de la más avanzada a la primera: gana la
   * primera que se cumple. La última no tiene condición, así siempre hay una.
   */
  pistas: Pista[];
  /** Nombre de la misión, para el panel de "¡Misión cumplida!". */
  titulo: string;
  /** Bandas a las que se invita a escuchar al terminar (un botón de {plataforma} por cada una). */
  bandas: string[];
  /** Lo que viene después, para que el jugador sepa hacia dónde ir. */
  siguiente: string;
  /** Música de fondo de la entrada: un pedazo de un tema de data/temas.ts (en segundos). */
  musicaEntrada?: { tema: string; desde: number; duracion: number; volumen: number };
  /**
   * Es el prólogo (la charla con Loquillo): termina sin el panel de "¡Misión cumplida!" y no
   * cuenta entre las misiones del mapa.
   */
  prologo?: boolean;
  /** El fragmento que suena en la escena del show (en segundos). */
  musicaShow?: { tema: string; desde: number; duracion: number; volumen: number };
}
