import Phaser from 'phaser';
import { ANCHO, ESCALA } from '../config';
import type { Lado } from '../data/escenas';
import { NUBE } from '../data/nube';
import { Vehiculo } from './Vehiculo';

const C = NUBE.camioneta;

/** Cuándo terminó la última pasada (performance.now()), para respetar la espera mínima entre escenas. */
let ultimaPasada = -Infinity;

/** Anota que la camioneta acaba de pasar (o de irse de Perrier). */
export function registrarPasada() {
  ultimaPasada = performance.now();
}

/** Cuánto falta para que la camioneta pueda volver a pasar. */
export function msHastaPoderPasar() {
  return Math.max(0, ultimaPasada + NUBE.pasada.msMinimoEntre - performance.now());
}

/**
 * La camioneta de Nube (data/nube.ts): un vehículo de la calle con las ruedas en y 138. La de
 * Abismal es la misma silueta, con sus dos cuadros (`texturas`).
 */
export class Camioneta extends Vehiculo {
  constructor(escena: Phaser.Scene, texturas: readonly [string, string] = C.texturas) {
    super(escena, { texturas: { izquierda: texturas }, ancho: C.ancho, velocidad: C.velocidad, msCuadro: C.msCuadro, yRuedas: C.yRuedas });
  }

  /** x del borde izquierdo (unidades) con la camioneta entera fuera de la pantalla, del lado indicado. */
  static afuera(lado: Lado) {
    return lado === 'izquierda' ? -C.ancho - 2 : ANCHO / ESCALA + 2;
  }

  /** Cuánto tarda en ir de una x a otra (ms). */
  static duracion(desde: number, hasta: number) {
    return (Math.abs(hasta - desde) / C.velocidad) * 1000;
  }
}
