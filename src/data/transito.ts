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
  /**
   * Colores de la carrocería (o de la caja de la bici): cada pasada elige uno al azar, distinto
   * del de la pasada anterior de ese vehículo. `original` son los tres tonos que tiene el SVG
   * (base, sombra y luz); cada variante los reemplaza, y la primera es la del SVG.
   */
  colores?: { original: Tonos; variantes: readonly Tonos[] };
}

/** Base, sombra y luz de un color, en hex. */
export type Tonos = readonly [string, string, string];

const ROJO: Tonos = ['#c8382e', '#8a2420', '#e85a48'];
const AZUL_GASTADO: Tonos = ['#4a6a9a', '#34507a', '#6a8aba'];
const VERDE_AGUA: Tonos = ['#2a8a7a', '#1e6a5e', '#4ab0a0'];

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
    colores: {
      original: ROJO,
      variantes: [
        ROJO,
        ['#3a5ea8', '#263f78', '#5a80c8'], // azul
        ['#3a8a4a', '#26603a', '#5aac64'], // verde
        ['#e0b030', '#a87a1c', '#f4cc5a'], // amarillo
        ['#a8acb4', '#74787f', '#c8ccd4'], // gris plata
        ['#3a3644', '#24202c', '#5a5466'], // negro
      ],
    },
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
    // Una de cada tres pasadas en la esquina (la única escena por la que pasa).
    peso: 4,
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
    // Colores gastados, como el azul del SVG.
    colores: {
      original: AZUL_GASTADO,
      variantes: [
        AZUL_GASTADO,
        ['#9a4a42', '#74342e', '#b86a60'], // rojo gastado
        ['#5a7a4a', '#425c36', '#7a9a68'], // verde gastado
        ['#c8c0b0', '#9a9284', '#e0d8c8'], // blanco sucio
        ['#a07a3a', '#7a5a28', '#c09a58'], // ocre
      ],
    },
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
    // La caja térmica: verde agua o roja (y como no repite, se turnan).
    colores: { original: VERDE_AGUA, variantes: [VERDE_AGUA, ROJO] },
  },
  {
    // Darío Athernum en su chopper: cameo, de vez en cuando (una de cada doce pasadas en la
    // esquina, una de cada ocho en las demás).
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
