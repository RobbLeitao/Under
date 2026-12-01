import type { Accion, Condicion, Efecto, Mision, Regla } from './tipos';

/**
 * Misión 4: El show debe continuar (docs/diseno.md). A Abismal le superpusieron la fecha en
 * Vorterix; con el contacto de Nikola, el show se muda a Mole Club (a la derecha de Vorterix) y
 * el jugador ayuda a armar la fecha: la alfombra para la batería y el cartel en la parada.
 *
 * Arranca con la misión 3 cumplida, cuando el jugador se va de la vereda de Vorterix después de
 * la despedida de FAT y El S (marca vorterix-retirado): así la despedida no se pisa con el tributo.
 *
 * Marcas de avance: mision4-inicio (llegó a Vorterix con la misión en curso), peke-conto,
 * jota-mole, mole-ok (Nikola consiguió el lugar; se habilita Mole Club), peke-pidio,
 * nikola-aviso-alfombra, agarro-alfombra, alfombra-entregada, kiosquero-dio-caja, cartel-pegado,
 * mision4-completa, mision4-cierre (ya se vio la despedida de El Peke) y mole-retirado (el
 * jugador se fue de Mole Club después del show).
 */

/** Toda la misión, de la llegada a Vorterix al show (data/escenas.ts usa estas condiciones). */
export const MISION4_EN_CURSO: Condicion = { con: ['vorterix-retirado'], sin: ['mision4-completa'] };
/** Primera parte: El Peke, Nikola, FAT, los equipos y la camioneta están en la vereda de Vorterix. */
export const MISION4_EN_VORTERIX: Condicion = { con: ['vorterix-retirado'], sin: ['mole-ok'] };
/** Segunda parte y despedida: El Peke, Nikola y la camioneta están en Mole Club hasta que el jugador se va. */
export const MISION4_EN_MOLE: Condicion = { con: ['mole-ok'], sin: ['mole-retirado'] };

/**
 * Lo último que falta (la alfombra o el cartel): la misión se termina y arranca el show. Las
 * recompensas se dan acá, antes del show, así que saltarlo da lo mismo.
 */
const FINAL: Efecto[] = [
  { marcar: 'mision4-completa' },
  { recompensa: 'figurita:peke' },
  { recompensa: 'tema:abismal-la-ceguera-del-engano' },
];

/** Darle la alfombra a El Peke (o hablarle teniéndola). Si el cartel ya está pegado, arranca el show. */
function entregarAlfombra(accion: Accion): Regla[] {
  const efectos: Efecto[] = [{ quitar: 'alfombra' }, { marcar: 'alfombra-entregada' }];
  return [
    {
      punto: 'peke',
      accion,
      si: { tiene: ['alfombra'], con: ['cartel-pegado'] },
      respuesta: { dialogo: 'peke-recibe-alfombra-vamos' },
      efectos: [...efectos, ...FINAL],
      secuencia: 'show-abismal',
    },
    { punto: 'peke', accion, si: { tiene: ['alfombra'] }, respuesta: { dialogo: 'peke-recibe-alfombra' }, efectos },
  ];
}

/** Pegar el cartel en la parada de colectivo (tocando la parada, el vidrio o el banco). */
function pegarCartel(punto: string): Regla {
  return {
    punto,
    accion: { usar: 'cartel-abismal' },
    respuesta: 'Acá lo va a ver todo el que pase.',
    efectos: [{ quitar: 'cartel-abismal' }, { marcar: 'cartel-pegado' }],
  };
}

/** En Vorterix, con lo que dijo Jota, cualquiera de los tres arranca la charla del OK. */
function conseguirLugar(punto: string): Regla {
  return {
    punto,
    accion: 'hablar',
    si: { con: ['jota-mole'], sin: ['mole-ok'] },
    respuesta: { dialogo: 'vorterix-mole-ok' },
    // Se van caminando a Mole Club, y la camioneta atrás. Recién ahí se habilita el borde.
    secuencia: 'a-mole-club',
    despues: { efectos: [{ marcar: 'mole-ok' }] },
  };
}

/** En Vorterix, la primera vez: El Peke cuenta lo de la fecha (FAT pregunta primero). */
function contarFecha(punto: string): Regla {
  return {
    punto,
    accion: 'hablar',
    si: { ...MISION4_EN_VORTERIX, sin: ['peke-conto', 'mole-ok'] },
    respuesta: { dialogo: 'vorterix-sin-lugar' },
    efectos: [{ marcar: 'peke-conto' }],
  };
}

export const MISION_4: Mision = {
  clave: 'mision4',
  marcaInicio: 'mision4-inicio',
  marcaFin: 'mision4-completa',
  titulo: 'El show debe continuar',
  bandas: ['abismal'],
  siguiente: 'Por ahora, esta fue la última misión de la demo. Lo que sigue es ir a ver a las bandas en vivo.',
  musicaShow: { tema: 'abismal-la-ceguera-del-engano', desde: 32, duracion: 10, volumen: 0.6 },

  reglas: [
    // ---------- Primera parte: sin lugar (Vorterix y Perrier) ----------

    // Paso 1: la marquesina.
    { punto: 'marquesina', accion: 'mirar', si: MISION4_EN_CURSO, respuesta: 'HOY TRIBUTO. Uh, y Abismal acá afuera.' },

    // Paso 2: El Peke cuenta lo de la fecha superpuesta.
    contarFecha('peke'),
    contarFecha('fat'),

    // Paso 4: de vuelta, con lo de Jota, Nikola llama y consigue el OK.
    conseguirLugar('peke'),
    conseguirLugar('nikola'),
    conseguirLugar('fat'),

    // Mientras tanto, en Vorterix. Provisorias las de Nikola y FAT: no están en el guion.
    {
      punto: 'peke',
      accion: 'hablar',
      si: { ...MISION4_EN_VORTERIX, con: ['vorterix-retirado', 'peke-conto'] },
      respuesta: { dialogo: 'peke-sin-lugar' },
    },
    { punto: 'nikola', accion: 'hablar', si: MISION4_EN_VORTERIX, respuesta: { dialogo: 'nikola-sin-lugar' } },
    { punto: 'fat', accion: 'hablar', si: MISION4_EN_VORTERIX, respuesta: { dialogo: 'fat-sin-lugar' } },

    // Paso 3: en Perrier, el Punk Fest. Jota nombra Mole Club si ya se sabe que Abismal no tiene lugar.
    { punto: 'raulo', accion: 'hablar', si: MISION4_EN_CURSO, respuesta: { dialogo: 'raulo-punk-fest' } },
    { punto: 'nube', accion: 'hablar', si: MISION4_EN_CURSO, respuesta: { dialogo: 'nube-punk-fest' } },
    {
      punto: 'jota',
      accion: 'hablar',
      si: { ...MISION4_EN_CURSO, con: ['vorterix-retirado', 'peke-conto'] },
      respuesta: { dialogo: 'jota-mole' },
      efectos: [{ marcar: 'jota-mole' }],
    },
    { punto: 'jota', accion: 'hablar', si: MISION4_EN_CURSO, respuesta: { dialogo: 'jota-punk-fest' } },

    // ---------- Segunda parte: armar la fecha (Mole Club, la esquina) ----------

    // Pasos 7 y 10: la alfombra a El Peke, y con todo listo, el show.
    ...entregarAlfombra({ usar: 'alfombra' }),
    ...entregarAlfombra('hablar'),
    {
      punto: 'peke',
      accion: 'hablar',
      si: { con: ['alfombra-entregada', 'cartel-pegado'], sin: ['mision4-completa'] },
      respuesta: { dialogo: 'peke-vamos' },
      efectos: FINAL,
      secuencia: 'show-abismal',
    },
    // Después del show, El Peke repite su despedida.
    { punto: 'peke', accion: 'hablar', si: { con: ['mision4-completa'] }, respuesta: { dialogo: 'peke-despedida' } },
    // Paso 6: lo que falta.
    {
      punto: 'peke',
      accion: 'hablar',
      si: { con: ['mole-ok'], sin: ['peke-pidio'] },
      respuesta: { dialogo: 'mole-dos-cosas' },
      efectos: [{ marcar: 'peke-pidio' }],
    },
    { punto: 'peke', accion: 'hablar', si: { con: ['mole-ok'], sin: ['alfombra-entregada'] }, respuesta: { dialogo: 'peke-falta-alfombra' } },
    { punto: 'peke', accion: 'hablar', si: { con: ['mole-ok'] }, respuesta: { dialogo: 'peke-falta-cartel' } },

    // Paso 7: el encargado no tiene alfombra; Nikola avisa de la de El Bunker.
    { punto: 'encargado', accion: 'hablar', si: { con: ['mision4-completa'] }, respuesta: { dialogo: 'encargado-final' } },
    {
      punto: 'encargado',
      accion: 'hablar',
      si: { con: ['peke-pidio'], sin: ['nikola-aviso-alfombra'] },
      respuesta: { dialogo: 'encargado-alfombra' },
      efectos: [{ marcar: 'nikola-aviso-alfombra' }],
    },
    { punto: 'encargado', accion: 'hablar', si: { con: ['peke-pidio'] }, respuesta: { dialogo: 'encargado-sin-alfombra' } },
    { punto: 'encargado', accion: 'hablar', respuesta: { dialogo: 'encargado-saludo' } },
    { punto: 'nikola', accion: 'hablar', si: { con: ['mision4-completa'], sin: ['mole-retirado'] }, respuesta: { dialogo: 'nikola-mole-final' } },
    {
      punto: 'nikola',
      accion: 'hablar',
      si: { con: ['peke-pidio', 'mole-ok'], sin: ['agarro-alfombra', 'mole-retirado'] },
      respuesta: { dialogo: 'nikola-alfombra' },
      efectos: [{ marcar: 'nikola-aviso-alfombra' }],
    },
    { punto: 'nikola', accion: 'hablar', si: MISION4_EN_MOLE, respuesta: { dialogo: 'nikola-mole' } },

    // La alfombra enrollada, en la esquina, al lado de la puerta de El Bunker.
    {
      punto: 'alfombra',
      accion: 'agarrar',
      si: { con: ['nikola-aviso-alfombra'], sin: ['agarro-alfombra'] },
      // Provisoria: el guion no dice qué dice el jugador al agarrarla.
      respuesta: 'Me la llevo. Pesa, pero se puede.',
      efectos: [{ agregar: 'alfombra' }, { marcar: 'agarro-alfombra' }],
    },

    // Paso 8: el kiosquero da la caja vacía (el cartel sale de combinarla con el fibrón).
    {
      punto: 'kiosco',
      accion: 'hablar',
      si: { con: ['peke-pidio'], sin: ['kiosquero-dio-caja', 'mision4-completa'] },
      respuesta: { dialogo: 'kiosquero-caja' },
      efectos: [{ agregar: 'caja-galletitas' }, { marcar: 'kiosquero-dio-caja' }],
    },

    // Paso 9: el cartel en la parada.
    pegarCartel('parada'),
    pegarCartel('vidrio-parada'),
    pegarCartel('banco'),
    // Provisoria: el guion no dice qué se ve al mirarlo pegado.
    { punto: 'parada', accion: 'mirar', si: { con: ['cartel-pegado'] }, respuesta: 'HOY ABISMAL EN MOLE. Imposible no verlo.' },
  ],

  apariencias: [],

  // Botón de pistas (docs/diseno.md, Pistas). Primero lo que tiene en la mano, después las charlas.
  pistas: [
    {
      paso: 'todo-listo',
      si: { con: ['alfombra-entregada', 'cartel-pegado'] },
      suave: 'Alfombra y cartel. Ya está todo para que toque Abismal.',
      concreta: 'Hablá con El Peke, en Mole Club.',
    },
    {
      paso: 'con-el-cartel',
      si: { tiene: ['cartel-abismal'] },
      suave: 'Este cartel lo tiene que ver todo el que pase.',
      concreta: 'Usá el cartel en la parada de colectivo, en la esquina de El Bunker.',
    },
    {
      paso: 'con-la-caja',
      si: { tiene: ['caja-galletitas'] },
      suave: 'Con este cartón y el fibrón de Nikola armo un cartel.',
      concreta: 'Combiná la caja con el marcador: tocá uno en el inventario y después el otro.',
    },
    {
      paso: 'con-la-alfombra',
      si: { tiene: ['alfombra'] },
      suave: 'La alfombra es para la batería de Abismal.',
      concreta: 'Dale la alfombra a El Peke, en Mole Club.',
    },
    {
      paso: 'buscar-la-alfombra',
      si: { con: ['nikola-aviso-alfombra'], sin: ['agarro-alfombra'] },
      suave: 'Nikola dijo que en la puerta de El Bunker dejaron una alfombra vieja.',
      concreta: 'Agarrá la alfombra enrollada, al lado de la puerta de El Bunker, en la esquina.',
    },
    {
      paso: 'falta-la-alfombra',
      si: { con: ['peke-pidio'], sin: ['nikola-aviso-alfombra'] },
      suave: 'Falta una alfombra para la batería. ¿Tendrán en Mole?',
      concreta: 'Hablá con el encargado de Mole Club, en la puerta.',
    },
    {
      paso: 'falta-el-cartel',
      si: { con: ['peke-pidio'], sin: ['kiosquero-dio-caja', 'cartel-pegado'] },
      suave: 'Hay que avisar que tocan acá. Para un cartel necesito un cartón.',
      concreta: 'Pedile un cartón al kiosquero, en la esquina de El Bunker.',
    },
    {
      paso: 'ir-a-mole',
      si: { con: ['mole-ok'], sin: ['peke-pidio'] },
      suave: 'Se fueron todos para Mole Club. Queda a la derecha de Vorterix.',
      concreta: 'Caminá hasta el borde derecho de la vereda de Vorterix y hablá con El Peke.',
    },
    {
      paso: 'contarle-a-peke',
      si: { con: ['jota-mole'] },
      suave: 'Jota dijo Mole Club. Se lo tengo que contar a El Peke.',
      concreta: 'Volvé a Vorterix y hablá con El Peke.',
    },
    {
      paso: 'preguntar-en-perrier',
      si: { con: ['peke-conto'] },
      escenas: ['VeredaPerrier'],
      suave: 'Raulo, Nube, Jota… Alguno tiene que saber de un lugar.',
      concreta: 'Hablá con Jota, delante del ventanal.',
    },
    {
      paso: 'hacia-perrier',
      si: { con: ['peke-conto'] },
      suave: 'Le dije a El Peke que iba a preguntar en Perrier.',
      concreta: 'Caminá hasta Perrier, a la izquierda de Vorterix.',
    },
    {
      paso: 'en-vorterix',
      si: { con: ['vorterix-retirado'] },
      escenas: ['VeredaVorterix'],
      suave: 'Los equipos de Abismal en la vereda… ¿Qué les pasó?',
      concreta: 'Hablá con El Peke, al lado de los equipos.',
    },
    {
      paso: 'despues-de-kainoas',
      si: { sin: ['vorterix-retirado'] },
      suave: 'Qué nochecita. Otro día vuelvo a ver qué pasa por Vorterix.',
      concreta: 'Salí de la vereda de Vorterix y volvé a entrar.',
    },
    {
      paso: 'hacia-vorterix',
      suave: 'Voy a pasar por Vorterix, a ver qué hay hoy.',
      concreta: 'Caminá hasta la vereda de Vorterix, a la derecha de Perrier.',
    },
  ],
};
