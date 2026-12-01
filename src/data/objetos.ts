/** Objetos físicos que entran al inventario. El ícono está en public/assets/objetos/<clave>.svg. */

export interface Objeto {
  /** Cómo se nombra en la barra ("unas monedas"). */
  nombre: string;
  /** Lo que dice el jugador al mirarlo en el inventario (elegido, tocando Mirar). */
  mirar?: string;
  /** Lo que dice al usarlo donde no sirve, en lugar de la respuesta general. */
  usarEnOtraCosa?: string;
}

export const OBJETOS: Record<string, Objeto> = {
  monedas: { nombre: 'unas monedas' },
  galletitas: { nombre: 'un paquete de galletitas' },
  pasamontanas: { nombre: 'el pasamontañas de Nikola' },
  // Misión 2. Cada uno se usa solo: no se combinan objetos.
  'cuerda-cortada': {
    nombre: 'la cuarta cuerda, cortada',
    mirar: 'La punta quedó enrulada. Parece un gancho.',
    usarEnOtraCosa: 'No, eso no.',
  },
  // Provisorio: el guion no dice qué se ve al mirar la llave ni las cuerdas.
  'llave-deposito': { nombre: 'la llave del depósito', mirar: 'Una llave dorada, con su argolla.' },
  'cuerdas-bajo': { nombre: 'un juego de cuerdas de bajo', mirar: 'Cuerdas de bajo nuevas, en su sobre.' },
  // Misión 3. Algunos se combinan entre sí (data/combinaciones.ts). El marcador no se gasta.
  // Provisorios: salvo la hoja, el guion no dice qué se ve al mirarlos.
  // Sirve para firmar en las superficies claras (data/escenas.ts, `superficies`). En lo demás, no.
  marcador: {
    nombre: 'el marcador de Nikola',
    mirar: 'Un marcador negro, grueso. Con este firma pasamontañas.',
    usarEnOtraCosa: 'Ahí no se va a leer.',
  },
  'credencial-staff': { nombre: 'la credencial de staff', mirar: 'Dice STAFF. Con esto paso.' },
  'hoja-letra': {
    nombre: 'la hoja con la letra',
    mirar: 'Letra chiquita, en lápiz. Desde el escenario no se lee ni a palos.',
  },
  'letra-grande': { nombre: 'la letra en grande', mirar: 'La segunda estrofa, bien grande. Esto se lee desde lejos.' },
  cinta: { nombre: 'la cinta de embalar', mirar: 'Un rollo de cinta de embalar.' },
  machete: { nombre: 'el machete', mirar: 'La letra en grande, con cinta en las esquinas. Lista para pegar.' },
  setlist: { nombre: 'el setlist de Kainoas', mirar: 'Los temas de Kainoas, en orden. El último no dice nada de El S.' },
  'setlist-anotado': { nombre: 'el setlist anotado', mirar: 'Último tema: + EL S.' },
  // Misión 4. La caja se combina con el marcador (data/combinaciones.ts).
  // Provisorios: el guion no dice qué se ve al mirarlos.
  alfombra: {
    nombre: 'la alfombra',
    mirar: 'Vieja, gastada y con olor a ensayo. Perfecta.',
    usarEnOtraCosa: 'Esto es para la batería de Abismal.',
  },
  'caja-galletitas': { nombre: 'la caja de galletitas', mirar: 'Vacía. El cartón de atrás está liso: sirve para escribir.' },
  'cartel-abismal': { nombre: 'el cartel', mirar: 'HOY ABISMAL · MOLE CLUB. Se lee de lejos.' },
};
