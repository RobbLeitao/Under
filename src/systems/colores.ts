import Phaser from 'phaser';
import type { Tonos } from '../data/transito';

/** El último color de cada vehículo (por clave), para no repetirlo en la pasada siguiente. */
const ultimo = new Map<string, number>();

/** Elige al azar uno de `cantidad` colores, distinto del último que usó `clave`. */
export function elegirColor(clave: string, cantidad: number): number {
  const antes = ultimo.get(clave);
  let elegido = Math.floor(Math.random() * cantidad);
  if (cantidad > 1 && elegido === antes) elegido = (elegido + 1 + Math.floor(Math.random() * (cantidad - 1))) % cantidad;
  ultimo.set(clave, elegido);
  return elegido;
}

const hex = (color: string) => [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));

/**
 * La textura `clave` con los tonos `de` cambiados por `a` (los mismos píxeles, otro color). Se
 * arma la primera vez que hace falta, a partir de la textura ya cargada, y queda guardada. Con
 * `a` igual a `de`, es la textura original.
 */
export function texturaPintada(escena: Phaser.Scene, clave: string, de: Tonos, a: Tonos): string {
  if (de.every((c, i) => c.toLowerCase() === a[i].toLowerCase())) return clave;
  const nueva = `${clave}~${a[0].slice(1).toLowerCase()}`;
  if (escena.textures.exists(nueva)) return nueva;

  const fuente = escena.textures.get(clave).getSourceImage() as HTMLImageElement | HTMLCanvasElement;
  const lienzo = escena.textures.createCanvas(nueva, fuente.width, fuente.height);
  if (!lienzo) return clave;
  lienzo.draw(0, 0, fuente as HTMLImageElement);
  const datos = lienzo.getContext().getImageData(0, 0, fuente.width, fuente.height);
  const cambios = de.map((c, i) => [hex(c), hex(a[i])] as const);
  const p = datos.data;
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3] === 0) continue;
    for (const [[r, g, b], destino] of cambios) {
      if (p[i] === r && p[i + 1] === g && p[i + 2] === b) {
        p[i] = destino[0];
        p[i + 1] = destino[1];
        p[i + 2] = destino[2];
        break;
      }
    }
  }
  lienzo.putData(datos, 0, 0);
  lienzo.refresh();
  return nueva;
}
