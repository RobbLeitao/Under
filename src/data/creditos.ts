/**
 * Los créditos (docs/diseno.md, "La pantalla final y los créditos"). Se ven desde el inicio y
 * al final del juego, encima de la foto. Borrador: lo revisa Rob.
 *
 * Cada línea es un texto o una banda con su tema (la banda va en dorado). {jugador} se
 * reemplaza por el nombre; un bloque con `conNombre` no aparece si no hay nombre guardado.
 */

export type LineaCredito = string | { banda: string; tema: string };

export interface BloqueCreditos {
  rubro: string;
  lineas: LineaCredito[];
  /** Solo aparece si quien juega tiene nombre (la línea "Y vos"). */
  conNombre?: boolean;
}

export const CREDITOS: { titulo: string; lema: string; bloques: BloqueCreditos[]; cierre: string } = {
  titulo: 'UNDER',
  lema: 'Una aventura de la escena under de Mar del Plata',
  bloques: [
    { rubro: 'Idea y dirección', lineas: ['Rob Leitao'] },
    { rubro: 'Diseño, arte y guion', lineas: ['Rob Leitao, con Claude'] },
    { rubro: 'Desarrollo', lineas: ['Rob Leitao, con Claude Code'] },
    {
      rubro: 'Las bandas',
      lineas: [
        { banda: 'Orate', tema: 'Psicopata (El Loco de la Ruta)' },
        { banda: 'Exiliado', tema: 'El Hombre en el Cuadro' },
        { banda: 'Avtomata', tema: 'Arruinado' },
        { banda: 'Kainoas', tema: 'Magnética' },
        { banda: 'Abismal', tema: 'La ceguera del engaño' },
      ],
    },
    {
      rubro: 'Los lugares',
      lineas: [
        'Vinoteca Perrier',
        'Teatro Vorterix Mar del Plata',
        'Mole Club',
        'El Bunker · Estudio y Salas de Ensayo',
        'Plaza Mitre',
      ],
    },
    {
      rubro: 'La gente de la escena',
      lineas: [
        'Nikola (Orate)',
        'Jota (Exiliado)',
        'El S (Avtomata)',
        'FAT (Kainoas)',
        'El Peke (Abismal)',
        'Raulo y Nube (Vinoteca Perrier)',
        'Yakaré (Vorterix)',
      ],
    },
    { rubro: 'Y vos', lineas: ['{jugador}'], conNombre: true },
  ],
  cierre: 'Las bandas existen. Andá a verlas en vivo.',
};

/** Textos fijos de la pantalla de créditos. */
export const TEXTOS_CREDITOS = {
  saltar: 'Saltar ›',
  ayuda: 'Los créditos suben solos · tocá para acelerar',
};
