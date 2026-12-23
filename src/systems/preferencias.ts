import { escribirJSON, leerJSON } from './guardado';

/**
 * Preferencias de quien juega, guardadas en el dispositivo (aparte de la partida):
 * Música (los temas de las bandas: shows y Phone), Efectos (los ruidos del juego y el ambiente)
 * y Menos movimiento (sin flashes; skaters y tránsito quietos).
 */
interface Preferencias {
  musica: boolean;
  efectos: boolean;
  /** Sin elegir todavía: sigue lo que pide el dispositivo (`prefers-reduced-motion`). */
  menosMovimiento?: boolean;
}

/** Lo que había guardado antes de separar Música y Efectos. */
interface PreferenciasViejas {
  sonido?: boolean;
}

const CLAVE = 'preferencias';

let cache: Preferencias | null = null;

function cargar(): Preferencias {
  if (cache) return cache;
  const guardadas = leerJSON<Partial<Preferencias> & PreferenciasViejas>(CLAVE) ?? {};
  // Una preferencia vieja de sonido apagado arranca con las dos en No.
  const sonido = guardadas.sonido ?? true;
  cache = {
    musica: guardadas.musica ?? sonido,
    efectos: guardadas.efectos ?? sonido,
    menosMovimiento: guardadas.menosMovimiento,
  };
  return cache;
}

function guardar(cambios: Partial<Preferencias>) {
  cache = { ...cargar(), ...cambios };
  escribirJSON(CLAVE, cache);
}

export function musicaActiva(): boolean {
  return cargar().musica;
}

export function efectosActivos(): boolean {
  return cargar().efectos;
}

export function guardarMusica(activa: boolean): void {
  guardar({ musica: activa });
}

export function guardarEfectos(activos: boolean): void {
  guardar({ efectos: activos });
}

/** El dispositivo pide reducir el movimiento. */
function pideElDispositivo(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

/**
 * Menos movimiento: sin flashes, y los skaters y el tránsito quietos. Si quien juega no lo
 * eligió, arranca como lo pida el dispositivo.
 */
export function menosMovimiento(): boolean {
  return cargar().menosMovimiento ?? pideElDispositivo();
}

export function guardarMenosMovimiento(activo: boolean): void {
  guardar({ menosMovimiento: activo });
}
