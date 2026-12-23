import type { ClaveHablante } from './dialogos';

/**
 * Los personajes después de su misión (docs/diseno.md, "Personajes después de su misión (NPC)").
 * Al hablarles dicen una frase al azar de su lista y después la pista hacia lo que sigue. Dónde
 * están y cuándo hablan así va en data/escenas.ts (personajes con `si` y reglas con
 * `respuesta: { npc }`). Las frases son borrador: Rob las revisa más adelante.
 */

export type ClaveNpc = Extract<ClaveHablante, 'nikola' | 'raulo' | 'fat' | 'el-s' | 'peke' | 'loquillo'>;

export interface Npc {
  /** Agradecimientos: se dice uno al azar. */
  frases?: string[];
  /**
   * En lugar del agradecimiento, comenta la última misión cumplida (Loquillo). Clave de la
   * misión (data/misiones/) → lo que dice.
   */
  comentarios?: Record<string, string>;
  /** Con todo cumplido, lo que dice en lugar de la pista (Loquillo, que es a quien hay que ir a ver). */
  sinPendientes?: string;
}

export const NPCS: Record<ClaveNpc, Npc> = {
  nikola: {
    frases: ['¡Gracias, {jugador}! Sin el pasamontañas no salgo al escenario.', 'Esta noche ensayamos, pasá cuando quieras.'],
  },
  raulo: {
    frases: ['¡Qué noche la de Exiliado! Gracias a vos, pibe.', 'El finde tenemos show. Te esperamos.'],
  },
  fat: {
    frases: ['¡Cómo andás, vieja! ¿Viste lo que fue ese cierre?'],
  },
  'el-s': {
    frases: ['Todavía no lo puedo creer, ja.'],
  },
  peke: {
    frases: ['¡Gracias, amigo! El show tenía que seguir.', 'Amigo, la próxima en Mole también.'],
  },
  loquillo: {
    comentarios: {
      mision1: '¿Viste, boludo? Te dije que había bandas.',
      mision2: 'Me contaron lo de Exiliado. ¡Sos un capo!',
      mision3: '¿Estuviste en Vorterix? ¡Qué envidia, chabón!',
      mision4: '¡Lo de Abismal en Mole estuvo tremendo!',
    },
    // El final del juego en la plaza (docs/diseno.md): después, el jugador festeja.
    sinPendientes: '¿Viste la cantidad de bandas que hay?',
  },
};

/**
 * La pista que da un NPC, según la primera misión sin terminar (la misma que usa el botón de
 * pistas). Si falta la misión 1 o el prólogo, no hay: los NPC aparecen recién después.
 */
export const PISTAS_NPC: Record<string, string> = {
  mision2: 'Raulo te estaba buscando en Perrier.',
  mision3: 'Dicen que en Vorterix tocan Avtomata y Kainoas. Pegate una vuelta.',
  mision4: 'Los de Abismal están en la vereda de Vorterix. Algo les pasó.',
};

/** Con todas las misiones cumplidas. */
export const PISTA_NPC_SIN_PENDIENTES = 'Andá a la plaza, que Loquillo te quiere ver.';
