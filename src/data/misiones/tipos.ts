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
  si: Condicion;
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
  /** Nombre de la misión, para el panel de "¡Misión cumplida!". */
  titulo: string;
  /** Bandas a las que se invita a escuchar al terminar (un botón de {plataforma} por cada una). */
  bandas: string[];
  /** Lo que viene después, para que el jugador sepa hacia dónde ir. */
  siguiente: string;
  /** Música de fondo de la entrada: un pedazo de un tema de data/temas.ts (en segundos). */
  musicaEntrada?: { tema: string; desde: number; duracion: number; volumen: number };
  /** El fragmento que suena en la escena del show (en segundos). */
  musicaShow?: { tema: string; desde: number; duracion: number; volumen: number };
}
