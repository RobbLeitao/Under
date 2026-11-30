import type { ClaveDialogo } from './dialogos';

/**
 * Los shows de Vorterix (misión 3): escenas cortas y sin control, con Saltar. Medidas en
 * unidades de la grilla de 320x140 (docs/estilo-visual.md, "Los shows en Vorterix").
 */
export interface Show {
  /** Clave de la escena de Phaser. */
  clave: string;
  fondo: string;
  /** Los cantantes, dibujados con su hoja -salta en bucle. `cuadro` desfasa a uno del otro. */
  cantantes: { clave: string; x: number; y: number; cuadro: number }[];
  /** El fragmento del tema que suena (en segundos). */
  musica: { tema: string; desde: number; duracion: number; volumen: number };
  /**
   * Tempo del tema, para el flash al ritmo: dos destellos por compás de 4 tiempos. Estimado a
   * oído y con un análisis del MP3; se ajusta acá si no cae justo.
   */
  bpm: number;
  /** Color del flash y zona del escenario que ilumina (nunca la pantalla entera). */
  flash: { color: number; zona: { x: number; y: number; ancho: number; alto: number } };
  /** Lo que dice el cantante al arrancar (se va solo) y sobre quién sale la viñeta. */
  saludo?: { dialogo: ClaveDialogo; quien: string };
  /** Escena a la que se pasa al terminar (o al saltarlo). */
  siguiente: string;
  /** Dónde aparece el jugador en esa escena (unidades); si falta, en su punto de inicio. */
  entrada?: { x: number; y: number };
}

/** El escenario de Vorterix, de las lámparas al piso, entre las cortinas laterales. */
const ESCENARIO = { x: 86, y: 22, ancho: 154, alto: 65 };

/** La apertura: Avtomata, con luz roja y violeta. Después se pasa al backstage. */
export const SHOW_AVTOMATA: Show = {
  clave: 'ShowAvtomata',
  fondo: 'fondo-vorterix-show-avtomata',
  cantantes: [{ clave: 'el-s', x: 146, y: 87, cuadro: 0 }],
  musica: { tema: 'avtomata-arruinado', desde: 2, duracion: 10, volumen: 0.6 },
  bpm: 130,
  flash: { color: 0xff4a6a, zona: ESCENARIO },
  siguiente: 'BackstageVorterix',
};

/** El cierre: Kainoas con El S de invitado, con luz cálida. Después, la vereda. */
export const SHOW_KAINOAS: Show = {
  clave: 'ShowKainoas',
  fondo: 'fondo-vorterix-show-kainoas',
  cantantes: [
    { clave: 'fat', x: 120, y: 87, cuadro: 0 },
    // Desfasado medio salto: cuando FAT está arriba, El S está abajo.
    { clave: 'el-s', x: 170, y: 87, cuadro: 2 },
  ],
  musica: { tema: 'kainoas-magnetica', desde: 4, duracion: 10, volumen: 0.6 },
  bpm: 122,
  flash: { color: 0xfff2d0, zona: ESCENARIO },
  saludo: { dialogo: 'show-kainoas-saludo', quien: 'fat' },
  siguiente: 'VeredaVorterix',
  // En la vereda, a la izquierda de El S y FAT, que salen a despedirse.
  entrada: { x: 220, y: 111 },
};
