/**
 * Los dos skaters de fondo de la Plaza Mitre (docs/estilo-visual.md, "Escena: Plaza Mitre").
 * Hojas de 4 cuadros de 12x21 unidades: 0 anda, 1 empuja, 2 en el aire y 3 cae. Miran a la
 * derecha; hacia la izquierda se espejan. Las posiciones son de la esquina de arriba a la
 * izquierda del cuadro, en unidades de la escena; los momentos van de 0 a 1 de la vuelta.
 */

export const CUADRO_SKATER = { anda: 0, empuja: 1, aire: 2, cae: 3 } as const;

export interface Skater {
  textura: string;
  /** Cuánto dura una vuelta, en ms. */
  msVuelta: number;
  /** Por dónde pasa: entre un punto y el siguiente se mueve en línea recta. */
  recorrido: { t: number; x: number; y: number }[];
  /** Cuadros que no son "anda", con el tramo de la vuelta en que se ven. */
  cuadros: { desde: number; hasta: number; cuadro: number }[];
  /** Tramo de la vuelta en que no se ve (B se va por la derecha y vuelve a aparecer). */
  oculto?: { desde: number; hasta: number };
}

const { empuja, aire, cae } = CUADRO_SKATER;

export const SKATERS: Skater[] = [
  // A, buzo rojo: anda hacia la derecha, hace un ollie, sube la rampa, gira y vuelve.
  {
    textura: 'skater-a-anda',
    msVuelta: 8000,
    recorrido: [
      { t: 0, x: 196, y: 73 },
      { t: 0.6, x: 276, y: 73 },
      { t: 0.77, x: 294, y: 58 },
      // Baja la rampa (el diseño no dice cuándo: al terminar el salto) y vuelve al arranque.
      { t: 0.86, x: 276, y: 73 },
      { t: 1, x: 196, y: 73 },
    ],
    cuadros: [
      { desde: 0.1, hasta: 0.14, cuadro: empuja },
      { desde: 0.28, hasta: 0.32, cuadro: empuja },
      // Ollie: arriba hasta el 45 % y cae.
      { desde: 0.34, hasta: 0.45, cuadro: aire },
      { desde: 0.45, hasta: 0.48, cuadro: cae },
      { desde: 0.74, hasta: 0.86, cuadro: aire },
      { desde: 0.86, hasta: 0.89, cuadro: cae },
    ],
  },
  // B, remera amarilla: salta a la baranda, hace grind, baja y se va por la derecha.
  {
    textura: 'skater-b-anda',
    msVuelta: 6000,
    recorrido: [
      { t: 0, x: 218, y: 73 },
      { t: 0.18, x: 228, y: 73 },
      { t: 0.28, x: 236, y: 59 },
      { t: 0.68, x: 266, y: 59 },
      { t: 0.78, x: 278, y: 73 },
      { t: 0.92, x: 292, y: 73 },
    ],
    // El diseño no dice los cuadros de B: empuja, salta, hace grind andando y cae al bajar.
    cuadros: [
      { desde: 0.06, hasta: 0.12, cuadro: empuja },
      { desde: 0.18, hasta: 0.28, cuadro: aire },
      { desde: 0.68, hasta: 0.76, cuadro: aire },
      { desde: 0.76, hasta: 0.8, cuadro: cae },
    ],
    // Desaparece en x 292 y vuelve a aparecer en x 218 al empezar la vuelta.
    oculto: { desde: 0.92, hasta: 1 },
  },
];

/** Dónde está y cómo se ve un skater en un momento de la vuelta (0 a 1). */
export function poseSkater(s: Skater, t: number): { x: number; y: number; cuadro: number; izquierda: boolean; visible: boolean } {
  const r = s.recorrido;
  let i = r.findIndex((p, j) => j < r.length - 1 && t >= p.t && t < r[j + 1].t);
  // Pasado el último punto, se queda ahí.
  if (i === -1) i = r.length - 2;
  const a = r[i];
  const b = r[i + 1];
  const f = Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)));
  const cuadro = s.cuadros.find((c) => t >= c.desde && t < c.hasta)?.cuadro ?? CUADRO_SKATER.anda;
  const visible = !s.oculto || t < s.oculto.desde || t >= s.oculto.hasta;
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, cuadro, izquierda: b.x < a.x, visible };
}
