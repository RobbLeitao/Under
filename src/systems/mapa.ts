import { ESCENAS_DE_JUEGO, type Lado } from '../data/escenas';
import { FIGURITAS } from '../data/figuritas';
import { LINEA_MISION, LUGARES, SIN_MISION, type LugarMapa } from '../data/mapa';
import { MISIONES_EN_ORDEN } from '../data/pistas';
import { TEMAS } from '../data/temas';
import { cumple, tieneMarca, tieneRecompensa, visitado } from './estado';

/**
 * El lugar está cerrado si todavía no se puede llegar caminando: no tiene escena (la Plaza
 * Mitre), o todos los bordes que llevan a él están en `salidasCerradas` (Mole Club antes del OK
 * de Nikola). Donde está el jugador nunca está cerrado.
 */
export function lugarCerrado(lugar: LugarMapa, escenaActual: string): boolean {
  if (!lugar.escena) return true;
  if (lugar.escena === escenaActual) return false;
  const bordes = ESCENAS_DE_JUEGO.flatMap((e) =>
    (Object.entries(e.salidas ?? {}) as [Lado, string][])
      .filter(([, destino]) => destino === lugar.escena)
      .map(([lado]) => e.salidasCerradas?.[lado]),
  );
  return !bordes.some((cerrada) => !cerrada || !cumple(cerrada.si));
}

export interface Cuenta {
  tengo: number;
  total: number;
}

/** Lo que lleva el jugador, para la columna VOS del mapa. */
export function progresoJugador(): Record<'misiones' | 'figuritas' | 'temas' | 'lugares', Cuenta> {
  const temas = Object.keys(TEMAS);
  return {
    misiones: { tengo: MISIONES_EN_ORDEN.filter((m) => tieneMarca(m.marcaFin)).length, total: MISIONES_EN_ORDEN.length },
    figuritas: { tengo: FIGURITAS.filter((f) => tieneRecompensa(`figurita:${f.clave}`)).length, total: FIGURITAS.length },
    temas: { tengo: temas.filter((t) => tieneRecompensa(`tema:${t}`)).length, total: temas.length },
    lugares: { tengo: LUGARES.filter((l) => l.escena && visitado(l.escena)).length, total: LUGARES.length },
  };
}

/** La primera misión sin terminar: su nombre y una línea. */
export function misionEnCurso(): { titulo: string; linea: string } {
  const mision = MISIONES_EN_ORDEN.find((m) => !tieneMarca(m.marcaFin));
  if (!mision) return SIN_MISION;
  return { titulo: mision.titulo, linea: LINEA_MISION[mision.clave] ?? '' };
}
