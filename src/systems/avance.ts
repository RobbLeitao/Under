import { TEXTOS_INICIO } from '../data/inicio';
import { DONDE_INTERIORES, LUGARES } from '../data/mapa';
import { MISIONES_EN_ORDEN } from '../data/pistas';
import { escenaGuardada, tieneMarca } from './estado';

/** Hay una partida guardada: el jugador ya entró a alguna escena de juego. */
export function hayPartida(): boolean {
  return escenaGuardada() !== null;
}

/** Cómo se dice dónde quedó el jugador ("en la vereda de Vorterix"), según data/mapa.ts. */
function dondeQuedo(): string {
  const escena = escenaGuardada();
  if (!escena) return TEXTOS_INICIO.lugarDesconocido;
  return LUGARES.find((l) => l.escena === escena)?.donde ?? DONDE_INTERIORES[escena] ?? TEXTOS_INICIO.lugarDesconocido;
}

/** Todas las misiones (sin contar el prólogo) están cumplidas. */
export function todoCumplido(): boolean {
  return MISIONES_EN_ORDEN.every((m) => tieneMarca(m.marcaFin));
}

/**
 * La línea de avance del inicio: "Recién arrancás" (antes de hablar con Loquillo),
 * "Misión 3 de 4" (la primera sin terminar) o "¡Terminaste las 4 misiones!", más dónde quedó.
 */
export function lineaAvance(): string {
  const misiones = MISIONES_EN_ORDEN.filter((m) => !m.prologo);
  const prologo = MISIONES_EN_ORDEN.find((m) => m.prologo);
  const pendiente = misiones.findIndex((m) => !tieneMarca(m.marcaFin));
  const { avance } = TEXTOS_INICIO;
  const plantilla =
    prologo && !tieneMarca(prologo.marcaFin)
      ? avance.recienArranca
      : pendiente === -1
        ? avance.terminado
        : avance.enMision;
  return plantilla
    .replaceAll('{n}', String(pendiente + 1))
    .replaceAll('{total}', String(misiones.length))
    .replaceAll('{lugar}', dondeQuedo());
}
