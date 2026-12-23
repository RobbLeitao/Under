/**
 * El tránsito de la calle (docs/diseno.md y docs/estilo-visual.md, "Vida en pantallas: el
 * tránsito"). Pasan de a uno por la calle de las escenas que tienen `camioneta` en
 * data/escenas.ts, contando la camioneta de Nube. Para sumar un vehículo alcanza con agregarlo
 * acá (y sus dos cuadros en public/assets/transito/).
 * Medidas en unidades de la grilla de 320x140; tiempos, en milisegundos.
 */

export interface DatosVehiculo {
  clave: string;
  /**
   * Los dos cuadros que se alternan mientras anda, mirando a la izquierda. Si tiene `derecha`,
   * esos son los de ir hacia la derecha (el 523, para que el número se lea bien); si no, se espejan.
   */
  texturas: { izquierda: readonly [string, string]; derecha?: readonly [string, string] };
  ancho: number;
  alto: number;
  /** Unidades por segundo. */
  velocidad: number;
  msCuadro: number;
  /** Peso en el sorteo de cada pasada. */
  peso: number;
  /** Hace el ruido de un auto al pasar (la bici no). */
  suena: boolean;
  /** Solo pasa por estas escenas (el 523, por avenida Independencia). Sin esto, por todas las de calle. */
  escenas?: readonly string[];
  /** Frena en una parada: en esa escena, yendo hacia ese lado, con la x de la imagen en `x`. */
  parada?: { escena: string; hacia: 'izquierda' | 'derecha'; x: number; msEspera: number; msFrenar: number };
}

export const VEHICULOS: readonly DatosVehiculo[] = [
  {
    clave: 'auto-rojo',
    texturas: { izquierda: ['auto-rojo-1', 'auto-rojo-2'] },
    ancho: 94,
    alto: 45,
    velocidad: 80,
    msCuadro: 130,
    peso: 3,
    suena: true,
  },
  {
    clave: 'colectivo-523',
    texturas: {
      izquierda: ['colectivo-523-izq-1', 'colectivo-523-izq-2'],
      derecha: ['colectivo-523-der-1', 'colectivo-523-der-2'],
    },
    ancho: 206,
    alto: 80,
    velocidad: 60,
    msCuadro: 130,
    peso: 2,
    suena: true,
    // Su recorrido va por avenida Independencia: solo pasa por la esquina de El Bunker.
    escenas: ['EsquinaBunker'],
    // La puerta delantera queda frente a la parada de la esquina.
    parada: { escena: 'EsquinaBunker', hacia: 'izquierda', x: 10, msEspera: 2_500, msFrenar: 500 },
  },
  {
    clave: 'flete',
    texturas: { izquierda: ['flete-1', 'flete-2'] },
    ancho: 135,
    alto: 68,
    velocidad: 55,
    msCuadro: 130,
    peso: 2,
    suena: true,
  },
  {
    clave: 'bici-reparto',
    texturas: { izquierda: ['bici-reparto-1', 'bici-reparto-2'] },
    ancho: 40,
    alto: 50,
    velocidad: 32,
    msCuadro: 220,
    peso: 2,
    suena: false,
  },
  {
    // Darío Athernum en su chopper: cameo, más o menos una de cada diez pasadas.
    clave: 'moto-dario',
    texturas: { izquierda: ['moto-dario-1', 'moto-dario-2'] },
    ancho: 72,
    alto: 54,
    velocidad: 90,
    msCuadro: 100,
    peso: 1,
    suena: true,
  },
];

export const TRANSITO = {
  /** Base de la imagen (las ruedas), en la calle: tapa todo lo que está en la vereda. */
  yRuedas: 138,
  /** Espera entre una pasada y la siguiente, desde que la calle quedó libre. */
  msEntre: [8_000, 18_000] as [number, number],
} as const;

/** Los vehículos que pasan por esa escena. */
export function vehiculosDe(escena: string): DatosVehiculo[] {
  return VEHICULOS.filter((v) => !v.escenas || v.escenas.includes(escena));
}

/** Sortea el vehículo de una pasada por esa escena, según los pesos. */
export function sortearVehiculo(escena: string, azar = Math.random()): DatosVehiculo {
  const posibles = vehiculosDe(escena);
  const total = posibles.reduce((suma, v) => suma + v.peso, 0);
  let resto = azar * total;
  for (const v of posibles) {
    resto -= v.peso;
    if (resto < 0) return v;
  }
  return posibles[posibles.length - 1];
}
