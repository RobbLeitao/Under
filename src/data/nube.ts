import type { Lado } from './escenas';

/**
 * Nube, el dueño de Vinoteca Perrier, y su camioneta (docs/diseno.md, Nube; docs/estilo-visual.md).
 * Todas las medidas van en unidades de la grilla de 320x140; los tiempos, en milisegundos.
 */
export const NUBE = {
  camioneta: {
    /** Dos cuadros de ruedas que se alternan mientras anda. Mira a la izquierda; hacia la derecha va espejada. */
    texturas: ['camioneta-nube-1', 'camioneta-nube-2'] as const,
    ancho: 87,
    alto: 51,
    msCuadro: 130,
    /** Línea donde se apoyan las ruedas, en la calle: tapa todo lo que está en la vereda. */
    yRuedas: 138,
    /** Unidades por segundo. */
    velocidad: 70,
  },

  /** En las escenas con calle (salvo Perrier), la camioneta cruza de un borde al otro. */
  pasada: {
    /** Espera hasta la próxima pasada, contada desde que terminó la anterior. */
    msEntre: [20_000, 45_000] as [number, number],
    /** Nunca pasa antes de esto desde la última pasada, aunque el jugador cambie de escena. */
    msMinimoEntre: 20_000,
  },

  /** En Perrier, una vez por visita: estaciona, Nube entra, sale y se va. */
  visita: {
    /** Cuánto después de llegar a la vereda aparece la camioneta. */
    msLlegada: [5_000, 15_000] as [number, number],
    entraPor: 'derecha' as Lado,
    seVaPor: 'izquierda' as Lado,
    /** Estacionada a la izquierda, frente al edificio vecino: no tapa la puerta ni la rejilla. */
    xEstacionada: 4,
    /** Lo que tarda en bajarse (y en subirse antes de arrancar). */
    msBajarse: 700,
    /** Donde se baja, detrás de la camioneta (pies). */
    bajada: { x: 66, y: 116 },
    /** El primer paso fuera de la camioneta, ya a la vista. */
    vereda: { x: 100, y: 116 },
    /** El umbral de la puerta de Perrier. */
    puerta: { x: 164, y: 101 },
    /** Lo que se queda adentro antes de salir. */
    msAdentro: [6_000, 10_000] as [number, number],
    msPuerta: 350,
    /** Unidades por segundo al caminar. */
    velocidad: 26,
    /** Le habla a Raulo al llegar a la puerta, y al jugador al salir. */
    dialogoLlegada: 'nube-raulo',
    dialogoSalida: 'nube-te-odio',
    /** Sus frases pasan solas después de esto (o con un toque): llega sin que nadie lo llame. */
    msLinea: 2_200,
  },
} as const;
