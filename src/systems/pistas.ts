import { MISIONES_EN_ORDEN, MS_SIN_AVANCE_PARA_TITILAR, PISTA_SIN_PENDIENTES } from '../data/pistas';
import type { Mision, Pista } from '../data/misiones/tipos';
import { cumple, firmaAvance, tieneMarca } from './estado';
import { medirPista } from './medicion';

export type NivelPista = 'suave' | 'concreta';

/** La primera misión sin terminar (de ella salen las pistas), o null si ya están todas. */
export function misionPendiente(): Mision | null {
  return MISIONES_EN_ORDEN.find((m) => !tieneMarca(m.marcaFin)) ?? null;
}

/** La pista que corresponde al avance y a la escena, y de qué misión es. */
export function pistaActual(escena: string): { mision: string; pista: Pista } {
  const mision = misionPendiente();
  if (!mision) return { mision: 'ninguna', pista: PISTA_SIN_PENDIENTES };
  const vale = (p: Pista) => cumple(p.si) && (!p.escenas || p.escenas.includes(escena));
  // La última de cada lista no tiene condición; por las dudas, si ninguna vale, la última.
  const pista = mision.pistas.find(vale) ?? mision.pistas[mision.pistas.length - 1] ?? PISTA_SIN_PENDIENTES;
  return { mision: mision.clave, pista };
}

/** Tiempo sin avance, contado en las escenas de juego (en pausa o en el Phone no corre). */
const sinAvance = { ms: 0, firma: '' };

/** Avance y pista del último pedido: si siguen iguales, toca la concreta. */
let ultimoPedido: string | null = null;

/**
 * Pedir una pista: el primer pedido da la suave; los siguientes, la concreta, hasta que cambie
 * el paso (una marca nueva, otro inventario u otra pista). Sin límite ni castigo. Cada pedido
 * queda medido, anónimo, con la misión y el paso.
 */
export function pedirPista(escena: string): { texto: string; nivel: NivelPista } {
  const { mision, pista } = pistaActual(escena);
  const clave = `${firmaAvance()}#${mision}:${pista.paso}`;
  const nivel: NivelPista = clave === ultimoPedido ? 'concreta' : 'suave';
  ultimoPedido = clave;
  medirPista(mision, pista.paso, nivel);
  sinAvance.ms = 0;
  return { texto: pista[nivel], nivel };
}

/**
 * Suma tiempo sin avance. Devuelve true cuando se cumple un minuto sin que avance nada: la
 * lamparita titila y la cuenta vuelve a cero, así no titila otra vez hasta el minuto siguiente.
 */
export function contarSinAvance(ms: number): boolean {
  const firma = firmaAvance();
  if (firma !== sinAvance.firma) {
    sinAvance.firma = firma;
    sinAvance.ms = 0;
    return false;
  }
  sinAvance.ms += ms;
  if (sinAvance.ms < MS_SIN_AVANCE_PARA_TITILAR) return false;
  sinAvance.ms = 0;
  return true;
}
