/** Medidas del lienzo (ver docs/estilo-visual.md). */
export const ANCHO = 1280;
export const ALTO = 720;
/** La escena ocupa 1280x560 (320x140 unidades a escala x4); abajo, la barra de interfaz. */
export const ESCALA = 4;
export const ALTO_ESCENA = 560;
export const ALTO_BARRA = 160;
/**
 * Botones de arriba a la derecha de las escenas de juego (pistas y pausa): cuadrados de este
 * lado, a este margen del borde y separados entre sí. Las viñetas no se meten debajo.
 */
export const BOTONES_ARRIBA = { lado: 56, margen: 16, separacion: 12 };
/** Desde dónde (x) y hasta dónde (y) ocupan los botones de arriba, en píxeles. */
export const ZONA_BOTONES_ARRIBA = {
  x: ANCHO - BOTONES_ARRIBA.margen - BOTONES_ARRIBA.lado * 2 - BOTONES_ARRIBA.separacion,
  y: BOTONES_ARRIBA.margen + BOTONES_ARRIBA.lado,
};

/** Tamaño máximo del logo de una banda en las figuritas del álbum. */
export const CAJA_LOGO = { ancho: 92, alto: 52 };
