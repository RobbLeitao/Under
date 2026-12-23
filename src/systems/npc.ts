import type { Dialogo, Linea } from '../data/dialogos';
import { MISIONES_EN_ORDEN } from '../data/pistas';
import { NPCS, PISTAS_NPC, PISTA_NPC_SIN_PENDIENTES, type ClaveNpc } from '../data/npc';
import { tieneMarca } from './estado';
import { misionPendiente } from './pistas';

/** La última frase que dijo cada NPC, para no repetir la misma dos veces seguidas. */
const ultima = new Map<ClaveNpc, string>();

function alAzar(npc: ClaveNpc, frases: string[]): string | null {
  if (frases.length === 0) return null;
  const opciones = frases.length > 1 ? frases.filter((f) => f !== ultima.get(npc)) : frases;
  const frase = opciones[Math.floor(Math.random() * opciones.length)];
  ultima.set(npc, frase);
  return frase;
}

/** La última misión cumplida, sin contar el prólogo. */
function ultimaCumplida() {
  return [...MISIONES_EN_ORDEN].reverse().find((m) => !m.prologo && tieneMarca(m.marcaFin)) ?? null;
}

/**
 * Lo que dice un NPC al hablarle (data/npc.ts): un agradecimiento al azar (o, Loquillo, un
 * comentario de la última misión cumplida) y la pista de la primera misión sin terminar.
 * No toca el avance ni las pistas del botón.
 */
export function dialogoNpc(npc: ClaveNpc): Dialogo {
  const datos = NPCS[npc];
  const lineas: Linea[] = [];
  const decir = (texto: string | null | undefined) => texto && lineas.push({ quien: npc, texto });

  const cumplida = ultimaCumplida();
  decir(datos.comentarios && cumplida ? datos.comentarios[cumplida.clave] : alAzar(npc, datos.frases ?? []));

  const pendiente = misionPendiente();
  if (!pendiente) decir(datos.sinPendientes ?? PISTA_NPC_SIN_PENDIENTES);
  else decir(PISTAS_NPC[pendiente.clave]);
  return { lineas };
}
