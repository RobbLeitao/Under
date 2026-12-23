/**
 * La gente y los perros que cruzan por el fondo de la vereda (docs/diseno.md y
 * docs/estilo-visual.md, "Vida en pantallas: la gente y los perros"). Para sumar a alguien
 * alcanza con agregarlo acá, con su cuadro quieto en public/assets/sprites/ y su hoja
 * `<textura>-camina` de 4 cuadros en public/assets/sprites/anim/.
 * Medidas en unidades de la grilla de 320x140; tiempos, en milisegundos.
 */

export interface DatosPeaton {
  clave: string;
  /** Cómo se lo nombra en la barra al tocarlo. */
  nombre: string;
  /** Cuadro quieto (`<textura>.svg`) y hoja de caminar (`<textura>-camina.png`). */
  textura: string;
  /** Tamaño del cuadro quieto y de cada cuadro de la hoja: los pies van en la base. */
  ancho: number;
  alto: number;
  /** Unidades por segundo. */
  velocidad: number;
  msCuadro: number;
  /** Peso en el sorteo: cada persona 2, cada perro 1. */
  peso: number;
  /** Lo que dice el jugador al mirarlo: una al azar. */
  frases: readonly string[];
}

export const GENTE: readonly DatosPeaton[] = [
  {
    clave: 'peaton-senora',
    nombre: 'la del changuito',
    textura: 'peaton-senora',
    ancho: 32,
    alto: 49,
    velocidad: 12,
    msCuadro: 190,
    peso: 2,
    frases: [
      'Una señora con su changuito. Seguro viene de la feria.',
      'Lleva el changuito lleno. Mejor no meterse en su camino.',
    ],
  },
  {
    clave: 'peaton-mate',
    nombre: 'el del mate',
    textura: 'peaton-mate',
    ancho: 24,
    alto: 50,
    velocidad: 15,
    msCuadro: 170,
    peso: 2,
    frases: [
      'Un señor con su mate. Ni lo mires, no te va a convidar.',
      'Termo bajo el brazo y mate en la mano. Un clásico.',
    ],
  },
  {
    clave: 'peaton-celular',
    nombre: 'el del celular',
    textura: 'peaton-celular',
    ancho: 24,
    alto: 50,
    velocidad: 11,
    msCuadro: 205,
    peso: 2,
    frases: [
      'Va mirando el celular. Si no levanta la vista, se come la farola.',
      'Ni se dio cuenta de que existo.',
    ],
  },
  {
    clave: 'peaton-metalera',
    nombre: 'la piba metalera',
    textura: 'peaton-metalera',
    ancho: 24,
    alto: 49,
    velocidad: 20,
    msCuadro: 140,
    peso: 2,
    frases: ['Una piba metalera. Buena remera.', 'Seguro va para un show. Capaz que nos cruzamos ahí.'],
  },
  {
    clave: 'perro-negro',
    nombre: 'el perro negro',
    textura: 'perro-negro',
    ancho: 30,
    alto: 16,
    velocidad: 34,
    msCuadro: 85,
    peso: 1,
    frases: ['Un perro negro, trotando como si llegara tarde a algo.', 'Callejero y feliz.'],
  },
  {
    clave: 'perro-salchicha',
    nombre: 'el salchicha',
    textura: 'perro-salchicha',
    ancho: 30,
    alto: 12,
    velocidad: 24,
    msCuadro: 75,
    peso: 1,
    frases: ['Un salchicha. Las patas no le dan, pero le pone onda.', 'Es más largo que el changuito de la señora.'],
  },
];

export const PASO_GENTE = {
  /** Las escenas por cuyo fondo de vereda cruzan (no en interiores ni shows). */
  escenas: ['EsquinaBunker', 'VeredaPerrier', 'VeredaVorterix', 'VeredaMoleClub', 'PlazaMitre'] as readonly string[],
  /** Como mucho, tantos a la vez en pantalla. */
  maximo: 2,
  /** Espera desde que salió el anterior hasta que sale uno nuevo. */
  msEntre: [6_000, 15_000] as [number, number],
  /** Respuestas a Hablar y Agarrar (iguales para todos). */
  hablar: 'Va en la suya, mejor no lo freno.',
  agarrar: 'Ni ahí.',
} as const;

/** Sortea quién sale, según los pesos, entre los que no están en pantalla (null si están todos). */
export function sortearPeaton(enPantalla: readonly string[], azar = Math.random()): DatosPeaton | null {
  const posibles = GENTE.filter((p) => !enPantalla.includes(p.clave));
  const total = posibles.reduce((suma, p) => suma + p.peso, 0);
  let resto = azar * total;
  for (const p of posibles) {
    resto -= p.peso;
    if (resto < 0) return p;
  }
  return posibles[posibles.length - 1] ?? null;
}
