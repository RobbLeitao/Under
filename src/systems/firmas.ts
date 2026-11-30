/**
 * Firmas con el fibrón de Nikola (docs/estilo-visual.md, "Firmas con el fibrón"): cómo se arma
 * el nombre con la letra de public/assets/fuentes/fibron.json. Dónde se guardan: systems/estado.ts.
 */

/** La letra de fibron.json. */
export interface FuenteFibron {
  tinta: string;
  alto: number;
  avance: number;
  /** Cada letra, fila por fila: '1' es tinta. */
  letras: Record<string, string[]>;
}

/** Hasta 16 caracteres, en dos líneas de 8. */
const POR_LINEA = 8;
const LINEAS = 2;
/** Sube 1 unidad cada 4 letras, como escrito a mano. */
const LETRAS_POR_ESCALON = 4;
/** La segunda línea va 7 unidades más abajo y 2 a la derecha. */
const SEGUNDA_LINEA = { x: 2, y: 7 };

/**
 * El nombre como se escribe con el fibrón: en mayúsculas, sin acentos (la Ñ queda), solo con las
 * letras que tiene la fuente, sin espacios de más y hasta 16 caracteres.
 */
export function textoFirma(nombre: string, fuente: FuenteFibron): string {
  return nombre
    .normalize('NFC')
    .toUpperCase()
    .replace(/Ñ/g, '\u0001')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\u0001/g, 'Ñ')
    .split('')
    .map((c) => (c in fuente.letras ? c : /\s/.test(c) ? ' ' : ''))
    .join('')
    .replace(/ +/g, ' ')
    .trim()
    .slice(0, POR_LINEA * LINEAS)
    .trim();
}

/** Si no entra en una línea de 8, se corta en dos: en un espacio, si hay uno que sirva. */
export function lineasFirma(texto: string): string[] {
  if (texto.length <= POR_LINEA) return [texto];
  for (let i = Math.min(POR_LINEA, texto.length - 1); i > 0; i--) {
    if (texto[i] === ' ' && texto.length - i - 1 <= POR_LINEA) return [texto.slice(0, i), texto.slice(i + 1)];
  }
  return [texto.slice(0, POR_LINEA), texto.slice(POR_LINEA).trim()];
}

/** Los puntos de tinta de la firma, en unidades, desde la esquina de arriba a la izquierda de la primera letra. */
export function pixelesFirma(nombre: string, fuente: FuenteFibron): { x: number; y: number }[] {
  const pixeles: { x: number; y: number }[] = [];
  lineasFirma(textoFirma(nombre, fuente)).forEach((linea, l) => {
    [...linea].forEach((letra, i) => {
      const filas = fuente.letras[letra];
      if (!filas) return;
      const x0 = l * SEGUNDA_LINEA.x + i * fuente.avance;
      const y0 = l * SEGUNDA_LINEA.y - Math.floor(i / LETRAS_POR_ESCALON);
      filas.forEach((fila, y) => {
        [...fila].forEach((c, x) => {
          if (c === '1') pixeles.push({ x: x0 + x, y: y0 + y });
        });
      });
    });
  });
  return pixeles;
}
