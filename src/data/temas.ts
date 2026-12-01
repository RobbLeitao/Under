/**
 * Temas que se desbloquean en la app Música del Phone, con la recompensa "tema:<clave>".
 * Los archivos los pasa cada banda y van en public/assets/audio/.
 */

export interface Tema {
  banda: string;
  titulo: string;
  archivo: string;
}

export const TEMAS: Record<string, Tema> = {
  'orate-psicopata': {
    banda: 'orate',
    titulo: 'Psicopata (El Loco de la Ruta)',
    archivo: 'assets/audio/orate-psicopata.mp3',
  },
  'exiliado-el-hombre-en-el-cuadro': {
    banda: 'exiliado',
    titulo: 'El Hombre en el Cuadro',
    archivo: 'assets/audio/exiliado-el-hombre-en-el-cuadro.mp3',
  },
  // Misión 3: los mismos temas que suenan en los shows de Vorterix.
  'kainoas-magnetica': {
    banda: 'kainoas',
    titulo: 'Magnética',
    archivo: 'assets/audio/kainoas-magnetica.mp3',
  },
  'avtomata-arruinado': {
    banda: 'avtomata',
    titulo: 'Arruinado',
    archivo: 'assets/audio/avtomata-arruinado.mp3',
  },
  // Misión 4: el mismo tema que suena en el show de Mole Club.
  'abismal-la-ceguera-del-engano': {
    banda: 'abismal',
    titulo: 'La ceguera del engaño',
    archivo: 'assets/audio/abismal-la-ceguera-del-engano.mp3',
  },
};
