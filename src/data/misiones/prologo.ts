import type { Mision } from './tipos';

/** Escena donde arranca una partida nueva: la Plaza Mitre, con Loquillo. */
export const ESCENA_PROLOGO = 'PlazaMitre';

/** Marca que se pone al terminar la charla con Loquillo: se abre la salida a la esquina. */
export const MARCA_PROLOGO = 'prologo-completo';

/**
 * El arranque en la Plaza Mitre (docs/diseno.md, "Plaza Mitre: el arranque"). Una misión
 * corta: hablar con Loquillo, que manda al jugador a la esquina de El Bunker.
 *
 * Marca de avance: prologo-completo. Una partida guardada de antes, con avance en la misión 1
 * o más, la recibe sola al cargarse (systems/estado.ts).
 */
export const PROLOGO: Mision = {
  clave: 'prologo',
  // No hay entrada: la escena arranca con el jugador y Loquillo en el sendero.
  marcaInicio: 'prologo-inicio',
  marcaFin: MARCA_PROLOGO,
  titulo: 'El arranque',
  bandas: [],
  siguiente: '',
  prologo: true,

  reglas: [
    {
      punto: 'loquillo',
      accion: 'hablar',
      si: { sin: [MARCA_PROLOGO] },
      respuesta: { dialogo: 'loquillo-arranque' },
      efectos: [{ marcar: MARCA_PROLOGO }],
    },
  ],

  apariencias: [],

  pistas: [
    {
      paso: 'hablar-con-loquillo',
      suave: 'Loquillo te está esperando.',
      concreta: 'Hablá con Loquillo, el de la cresta azul.',
    },
  ],
};
