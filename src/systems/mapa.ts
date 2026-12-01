import { ESCENAS_DE_JUEGO, type Lado } from '../data/escenas';
import { FIGURITAS } from '../data/figuritas';
import { LINEA_MISION, LUGARES, SIN_MISION, type LugarMapa } from '../data/mapa';
import { MISIONES_EN_ORDEN } from '../data/pistas';
import { TEMAS } from '../data/temas';
import { cumple, tieneMarca, tieneRecompensa, visitado } from './estado';

/**
 * Escenas a las que se llega caminando desde `desde`, por bordes que no están en
 * `salidasCerradas` (incluida ella misma).
 */
function alcanzables(desde: string): Set<string> {
  const vistas = new Set([desde]);
  const pendientes = [desde];
  while (pendientes.length > 0) {
    const clave = pendientes.shift();
    const escena = ESCENAS_DE_JUEGO.find((e) => e.clave === clave);
    for (const [lado, destino] of Object.entries(escena?.salidas ?? {}) as [Lado, string][]) {
      const cerrada = escena?.salidasCerradas?.[lado];
      if ((cerrada && cumple(cerrada.si)) || vistas.has(destino)) continue;
      vistas.add(destino);
      pendientes.push(destino);
    }
  }
  return vistas;
}

/**
 * El lugar está cerrado si desde donde está el jugador todavía no se llega caminando: no tiene
 * escena, o todos los caminos pasan por un borde en `salidasCerradas` (Mole Club antes del OK de
 * Nikola; todo lo demás, desde la Plaza Mitre, antes de hablar con Loquillo). Donde está el
 * jugador nunca está cerrado.
 */
export function lugarCerrado(lugar: LugarMapa, escenaActual: string): boolean {
  if (!lugar.escena) return true;
  return !alcanzables(escenaActual).has(lugar.escena);
}

export interface Cuenta {
  tengo: number;
  total: number;
}

/** Lo que lleva el jugador, para la columna VOS del mapa. */
export function progresoJugador(): Record<'misiones' | 'figuritas' | 'temas' | 'lugares', Cuenta> {
  const temas = Object.keys(TEMAS);
  // El prólogo (la charla con Loquillo) no cuenta como misión.
  const misiones = MISIONES_EN_ORDEN.filter((m) => !m.prologo);
  return {
    misiones: { tengo: misiones.filter((m) => tieneMarca(m.marcaFin)).length, total: misiones.length },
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
