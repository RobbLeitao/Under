import type { Respuesta } from './escenas';

/**
 * Objetos del inventario que se combinan entre sí (misiones 3 y 4): se toca uno y después el otro,
 * o se arrastra uno sobre el otro. El orden no importa.
 */
export interface Combinacion {
  /** Los dos objetos que se juntan. */
  objetos: [string, string];
  /** Lo que queda en el inventario. */
  resultado: string;
  /** Los que se gastan (el marcador no se gasta). */
  gasta: string[];
  /** Lo que dice el jugador al combinarlos. */
  respuesta: Respuesta;
}

export const COMBINACIONES: Combinacion[] = [
  { objetos: ['hoja-letra', 'marcador'], resultado: 'letra-grande', gasta: ['hoja-letra'], respuesta: 'La paso en grande.' },
  {
    objetos: ['letra-grande', 'cinta'],
    resultado: 'machete',
    gasta: ['letra-grande', 'cinta'],
    respuesta: 'Listo, para pegar en el piso. Como los setlists.',
  },
  { objetos: ['setlist', 'marcador'], resultado: 'setlist-anotado', gasta: ['setlist'], respuesta: 'Último tema: + EL S.' },
  // Misión 4: el cartel para la parada.
  {
    objetos: ['caja-galletitas', 'marcador'],
    resultado: 'cartel-abismal',
    gasta: ['caja-galletitas'],
    respuesta: 'HOY ABISMAL · MOLE CLUB. Quedó.',
  },
];

/** Cuando dos objetos no se combinan: no se gasta nada. */
export const RESPUESTA_NO_COMBINA = 'Eso no va con eso.';

