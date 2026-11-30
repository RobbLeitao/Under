import type { Accion, Condicion, Efecto, Mision, Regla } from './tipos';

/**
 * Misión 3: El invitado (docs/diseno.md), en la vereda y el backstage de Teatro Vorterix.
 * Arranca recién con la misión 2 terminada (antes, la vereda está sin misión: ver
 * VEREDA_VORTERIX en data/escenas.ts). Es la primera que combina objetos (data/combinaciones.ts).
 *
 * Marcas de avance: jota-fila-conto, nikola-presto-marcador, el-s-dio-credencial,
 * entro-backstage (le dio la credencial al patovica), fat-dio-letra, agarro-cinta,
 * yakare-dio-setlist, setlist-entregado, machete-pegado, mision3-completa, mision3-cierre (ya
 * se vio la despedida en la vereda) y vorterix-retirado (el jugador se fue de la vereda
 * después del show).
 */

/**
 * Lo que pasa con lo último que falta (el setlist anotado a Yakaré o el machete en el
 * escenario): la misión se termina y arranca el cierre de Kainoas. Las recompensas se dan acá,
 * antes del show, así que saltarlo da lo mismo.
 */
const FINAL: Efecto[] = [
  { marcar: 'mision3-completa' },
  { recompensa: 'figurita:fat' },
  { recompensa: 'figurita:el-s' },
  { recompensa: 'tema:kainoas-magnetica' },
  { recompensa: 'tema:avtomata-arruinado' },
];

/** Darle el setlist anotado a Yakaré (o hablarle teniéndolo). Si el machete ya está pegado, es lo último. */
function entregarSetlist(accion: Accion): Regla[] {
  const tiene: Condicion = { tiene: ['setlist-anotado'] };
  const efectos: Efecto[] = [{ quitar: 'setlist-anotado' }, { marcar: 'setlist-entregado' }];
  return [
    {
      punto: 'yakare',
      accion,
      si: { ...tiene, con: ['machete-pegado'] },
      respuesta: { dialogo: 'yakare-recibe-setlist' },
      efectos: [...efectos, ...FINAL],
      secuencia: 'show-kainoas',
    },
    { punto: 'yakare', accion, si: tiene, respuesta: { dialogo: 'yakare-recibe-setlist' }, efectos },
  ];
}

/** Darle la credencial al patovica (o hablarle teniéndola): pasa al backstage y Avtomata sale a tocar. */
function darCredencial(accion: Accion): Regla {
  return {
    punto: 'patovica',
    accion,
    si: { tiene: ['credencial-staff'] },
    respuesta: { dialogo: 'patovica-staff' },
    efectos: [{ quitar: 'credencial-staff' }, { marcar: 'entro-backstage' }],
    secuencia: 'show-avtomata',
  };
}

/** Agarrar la cinta, tocando el rollo o la mesa. Desaparece de la escena. */
function agarrarCinta(punto: string): Regla {
  return {
    punto,
    accion: 'agarrar',
    si: { sin: ['agarro-cinta'] },
    // Provisoria: el guion no dice qué dice el jugador al agarrarla.
    respuesta: 'Me llevo la cinta.',
    efectos: [{ agregar: 'cinta' }, { marcar: 'agarro-cinta' }],
  };
}

export const MISION_3: Mision = {
  clave: 'mision3',
  marcaInicio: 'jota-fila-conto',
  marcaFin: 'mision3-completa',
  titulo: 'El invitado',
  bandas: ['kainoas', 'avtomata'],
  siguiente: 'Por ahora, esta fue la última misión de la demo. Lo que sigue es ir a ver a las bandas en vivo.',

  reglas: [
    // ---------- Primera parte: entrar (vereda) ----------

    // Paso 5: la credencial al patovica.
    darCredencial({ usar: 'credencial-staff' }),
    darCredencial('hablar'),
    // Paso 1: sin entrada no se pasa.
    { punto: 'patovica', accion: 'hablar', respuesta: { dialogo: 'patovica-sin-entrada' } },

    // Paso 2: Jota, en la fila, manda al jugador a la puerta de artistas.
    {
      punto: 'jota',
      accion: 'hablar',
      si: { sin: ['jota-fila-conto'] },
      respuesta: { dialogo: 'jota-fila' },
      efectos: [{ marcar: 'jota-fila-conto' }],
    },
    { punto: 'jota', accion: 'hablar', respuesta: { dialogo: 'jota-fila-recordatorio' } },

    // Paso 3: Nikola presta el marcador.
    {
      punto: 'nikola',
      accion: 'hablar',
      si: { sin: ['nikola-presto-marcador'] },
      respuesta: { dialogo: 'nikola-fila' },
      efectos: [{ agregar: 'marcador' }, { marcar: 'nikola-presto-marcador' }],
    },
    { punto: 'nikola', accion: 'hablar', respuesta: { dialogo: 'nikola-fila-despues' } },

    // Paso 4: El S da la credencial, pero solo a quien viene de parte de Jota.
    { punto: 'el-s', accion: 'hablar', si: { con: ['mision3-completa'] }, respuesta: { dialogo: 'el-s-final' } },
    {
      punto: 'el-s',
      accion: 'hablar',
      si: { con: ['jota-fila-conto'], sin: ['el-s-dio-credencial'] },
      respuesta: { dialogo: 'el-s-credencial' },
      efectos: [{ agregar: 'credencial-staff' }, { marcar: 'el-s-dio-credencial' }],
    },
    { punto: 'el-s', accion: 'hablar', si: { sin: ['jota-fila-conto'] }, respuesta: { dialogo: 'el-s-quien-sos' } },
    { punto: 'el-s', accion: 'hablar', respuesta: { dialogo: 'el-s-despues' } },

    // Después del show, FAT está en la vereda y repite su línea.
    { punto: 'fat', accion: 'hablar', si: { con: ['mision3-completa'] }, respuesta: { dialogo: 'fat-final' } },

    // ---------- Segunda parte: la sorpresa (backstage) ----------

    // Paso 6: FAT da la hoja con la letra.
    {
      punto: 'fat',
      accion: 'hablar',
      si: { sin: ['fat-dio-letra'] },
      respuesta: { dialogo: 'fat-letra' },
      efectos: [{ agregar: 'hoja-letra' }, { marcar: 'fat-dio-letra' }],
    },
    { punto: 'fat', accion: 'hablar', respuesta: { dialogo: 'fat-despues' } },

    // Paso 8: la cinta de la mesa.
    agarrarCinta('cinta'),
    agarrarCinta('mesa'),
    // Provisoria: la mesa, ya sin la cinta.
    { punto: 'mesa', accion: 'mirar', si: { con: ['agarro-cinta'] }, respuesta: 'Botellas de agua, púas y toallas.' },

    // Pasos 10 y 12: Yakaré da el setlist y recibe el setlist anotado.
    ...entregarSetlist({ usar: 'setlist-anotado' }),
    ...entregarSetlist('hablar'),
    {
      punto: 'yakare',
      accion: 'hablar',
      si: { sin: ['yakare-dio-setlist'] },
      respuesta: { dialogo: 'yakare-setlist' },
      efectos: [{ agregar: 'setlist' }, { marcar: 'yakare-dio-setlist' }],
    },
    // Provisorias: con el setlist sin anotar, y con todo listo.
    { punto: 'yakare', accion: { usar: 'setlist' }, respuesta: { dialogo: 'yakare-recordatorio' } },
    { punto: 'yakare', accion: 'hablar', si: { con: ['setlist-entregado'] }, respuesta: { dialogo: 'yakare-listo' } },
    { punto: 'yakare', accion: 'hablar', respuesta: { dialogo: 'yakare-recordatorio' } },

    // Paso 12: el machete, pegado en el borde del escenario. Si el setlist ya está entregado, es lo último.
    {
      punto: 'escenario',
      accion: { usar: 'machete' },
      si: { con: ['setlist-entregado'] },
      respuesta: 'Pegado. Que no lo pise nadie.',
      efectos: [{ quitar: 'machete' }, { marcar: 'machete-pegado' }, ...FINAL],
      secuencia: 'show-kainoas',
    },
    {
      punto: 'escenario',
      accion: { usar: 'machete' },
      respuesta: 'Pegado. Que no lo pise nadie.',
      efectos: [{ quitar: 'machete' }, { marcar: 'machete-pegado' }],
    },
    // Provisoria: el escenario con el machete ya pegado.
    {
      punto: 'escenario',
      accion: 'mirar',
      si: { con: ['machete-pegado'] },
      respuesta: 'El machete está pegado en el piso. Desde el micrófono se lee bien.',
    },
  ],

  apariencias: [],

  // Botón de pistas (docs/diseno.md, Pistas). Primero lo que tiene en la mano, después las charlas.
  pistas: [
    {
      paso: 'con-el-setlist-anotado',
      si: { tiene: ['setlist-anotado'] },
      suave: 'Ahora sí, que lo tenga Yakaré.',
      concreta: 'Dale el setlist anotado a Yakaré.',
    },
    {
      paso: 'con-el-machete',
      si: { tiene: ['machete'] },
      suave: 'El machete va donde El S lo pueda leer.',
      concreta: 'Usá el machete en el borde del escenario, a la derecha.',
    },
    {
      paso: 'con-la-letra-y-la-cinta',
      si: { tiene: ['letra-grande', 'cinta'] },
      suave: 'Ya tengo todo para pegarla.',
      concreta: 'Combiná la letra en grande con la cinta.',
    },
    {
      paso: 'con-la-letra-sin-cinta',
      si: { tiene: ['letra-grande'] },
      suave: 'Ahora hay que pegarla en el piso del escenario. ¿Con qué?',
      concreta: 'Mirá la mesa del camarín.',
    },
    {
      paso: 'con-la-hoja-y-el-marcador',
      si: { tiene: ['hoja-letra', 'marcador'] },
      suave: 'Así no se lee desde el escenario. Tengo con qué pasarla en grande.',
      concreta: 'Combiná la hoja con el marcador: tocá uno en el inventario y después el otro.',
    },
    {
      paso: 'con-la-hoja-sin-marcador',
      si: { tiene: ['hoja-letra'] },
      suave: 'Así no se lee desde el escenario. Nikola tenía un marcador…',
      concreta: 'Pedile el marcador a Nikola, en la fila.',
    },
    {
      paso: 'con-el-setlist',
      si: { tiene: ['setlist'] },
      suave: 'Yakaré quiere que anote a El S en el setlist.',
      concreta: 'Combiná el setlist con el marcador.',
    },
    {
      paso: 'backstage-sin-la-letra',
      si: { con: ['entro-backstage'], sin: ['fat-dio-letra'] },
      suave: 'FAT tiene la letra que El S no se sabe.',
      concreta: 'Hablá con FAT, en el camarín.',
    },
    {
      paso: 'sin-el-setlist',
      si: { con: ['entro-backstage'], sin: ['yakare-dio-setlist'] },
      suave: 'Para un micrófono más, el sonidista tiene que saber.',
      concreta: 'Hablá con Yakaré, en la consola.',
    },
    {
      paso: 'con-la-credencial',
      si: { tiene: ['credencial-staff'] },
      suave: 'Con esta credencial puedo pasar.',
      concreta: 'Dale la credencial al patovica.',
    },
    {
      paso: 'despues-de-jota',
      si: { con: ['jota-fila-conto'] },
      suave: 'Jota dijo que fuera a la puerta de artistas de parte de él.',
      concreta: 'Hablá con El S, en la puerta de ARTISTAS.',
    },
    {
      paso: 'en-vorterix',
      escenas: ['VeredaVorterix'],
      suave: 'Está agotado… Pero esa cara de la fila la conozco.',
      concreta: 'Hablá con Jota, en la fila.',
    },
    {
      paso: 'hacia-vorterix',
      suave: 'Esta noche tocan Avtomata y Kainoas en Vorterix. Queda pasando Perrier.',
      concreta: 'Caminá hasta el borde derecho de la vereda de Perrier.',
    },
  ],
};
