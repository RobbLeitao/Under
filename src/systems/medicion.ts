/**
 * Medición anónima (docs/diseno.md, Medición). Nunca lleva el nombre del jugador ni datos
 * personales: solo qué pasó y dónde.
 *
 * TODO: mandar los eventos a PostHog cuando se sume la medición. Por ahora, en desarrollo,
 * se muestran en la consola para poder probarlos.
 */
export function registrarEvento(nombre: string, propiedades: Record<string, string | number> = {}) {
  if (import.meta.env.DEV) console.debug('[medición]', nombre, propiedades);
}

/** Se pidió una pista: en qué misión y en qué paso, y si fue la suave o la concreta. */
export function medirPista(mision: string, paso: string, nivel: 'suave' | 'concreta') {
  registrarEvento('pista_pedida', { mision, paso, nivel });
}

/** Un viaje con el mapa: de qué escena a qué escena. */
export function medirViaje(desde: string, hasta: string) {
  registrarEvento('viaje', { desde, hasta });
}

/** Arrancó la pantalla final (el jugador terminó el juego, o la vuelve a ver con Loquillo). */
export function medirFinal() {
  registrarEvento('final');
}

/** Se guardó la foto del final. */
export function medirFotoGuardada() {
  registrarEvento('foto_guardada');
}
