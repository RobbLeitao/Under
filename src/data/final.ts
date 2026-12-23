/**
 * La foto del final en la Plaza Mitre (docs/estilo-visual.md, "La pantalla final"). Cada uno
 * camina con su hoja `<textura>-camina` hasta su lugar y termina en el cuadro quieto, mirando a
 * cámara. Las x y los pies van en unidades de la escena. El jugador y Loquillo arrancan donde
 * están en la plaza; los demás entran por el costado más cercano.
 */

export interface LugarEnLaFoto {
  clave: string;
  textura: string;
  x: number;
  y: number;
  /** Nunca se espeja, ni al caminar hacia la izquierda (Jota es diestro). */
  sinEspejar?: boolean;
}

/** Los de atrás, en el sendero. */
const ATRAS: LugarEnLaFoto[] = [
  { clave: 'raulo', textura: 'raulo', x: 100, y: 112 },
  { clave: 'nube', textura: 'nube', x: 124, y: 111 },
  { clave: 'fat', textura: 'fat', x: 150, y: 112 },
  { clave: 'el-s', textura: 'el-s', x: 196, y: 111 },
  { clave: 'yakare', textura: 'yakare', x: 220, y: 112 },
  { clave: 'jota', textura: 'jota-publico', x: 246, y: 112, sinEspejar: true },
];

/**
 * Los de adelante, en el pasto. El perro mira a la derecha (como su sprite) y lleva el
 * pasamontañas en la boca, como en el boceto; Nikola, sin él.
 */
const ADELANTE: LugarEnLaFoto[] = [
  { clave: 'perro', textura: 'perro', x: 76, y: 130 },
  { clave: 'nikola', textura: 'nikola', x: 110, y: 129 },
  { clave: 'loquillo', textura: 'loquillo', x: 140, y: 130 },
  { clave: 'jugador', textura: 'jugador', x: 170, y: 131 },
  { clave: 'peke', textura: 'peke', x: 202, y: 130 },
];

export const FOTO_FINAL: LugarEnLaFoto[] = [...ATRAS, ...ADELANTE];

/** Dónde está Loquillo en la plaza (data/escenas.ts): desde ahí camina a la foto. */
export const LOQUILLO_EN_LA_PLAZA = { x: 196, y: 112 };

/** Tiempos y medidas de la secuencia, en ms y píxeles. */
export const TIEMPOS_FINAL = {
  /** Cuánto tardan en juntarse (unos 3 s). */
  juntarse: 3000,
  /** Entre que arranca uno y el siguiente, para que no salgan todos a la vez. */
  escalonado: 90,
  /** Al llegar el último, una pausa antes del flash. */
  antesDelFlash: 500,
  flashSube: 150,
  flashBaja: 500,
  /** La foto congelada con el marco y el epígrafe. */
  foto: 5000,
  oscurece: 1500,
};
