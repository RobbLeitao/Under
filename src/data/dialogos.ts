/**
 * Diálogos del juego. Variables: {jugador} es el nombre de quien juega;
 * {plataforma} es la plataforma de la banda del diálogo (ver bandas.ts).
 */

export type ClaveHablante =
  | 'jugador'
  | 'nikola'
  | 'kiosquero'
  | 'raulo'
  | 'jota'
  | 'fat'
  | 'el-s'
  | 'yakare'
  | 'patovica'
  | 'nube'
  | 'peke'
  | 'encargado'
  | 'loquillo';

export interface Hablante {
  nombre: string;
  /** Frecuencia base del balbuceo, en Hz. */
  tono: number;
  /** Color del texto cuando habla (cada personaje tiene el suyo, como en Thimbleweed Park). */
  color: string;
  /** Timbre del balbuceo: por defecto, limpio; rasposa suena áspera (Nube). */
  voz?: 'rasposa';
}

export const HABLANTES: Record<ClaveHablante, Hablante> = {
  jugador: { nombre: '{jugador}', tono: 330, color: '#F4EFE6' },
  nikola: { nombre: 'Nikola', tono: 150, color: '#FF9A4A' },
  kiosquero: { nombre: 'Kiosquero', tono: 220, color: '#8FD9FF' },
  // Raulo: el más alto del juego, voz grave.
  raulo: { nombre: 'Raulo', tono: 110, color: '#FFD45A' },
  // Jota habla rápido y desesperado: tono más agudo.
  jota: { nombre: 'Jota', tono: 260, color: '#C9A0FF' },
  // Misión 3 (Vorterix). FAT es grandote y excéntrico; El S, flaco y risueño.
  fat: { nombre: 'FAT', tono: 140, color: '#FF6B6B' },
  'el-s': { nombre: 'El S', tono: 210, color: '#7FE0B0' },
  yakare: { nombre: 'Yakaré', tono: 170, color: '#A8B8FF' },
  patovica: { nombre: 'Patovica', tono: 95, color: '#C8C8C8' },
  // Nube, el dueño de Perrier: habla como un viejo, grave y rasposo.
  nube: { nombre: 'Nube', tono: 85, color: '#B8E070', voz: 'rasposa' },
  // Misión 4. El Peke (Abismal), tranquilo y piola; el encargado de Mole Club, genérico.
  peke: { nombre: 'El Peke', tono: 190, color: '#FF8FC0' },
  encargado: { nombre: 'Encargado', tono: 125, color: '#C8C8C8' },
  // Loquillo, el amigo punk de la plaza: joven y acelerado.
  loquillo: { nombre: 'Loquillo', tono: 200, color: '#6A9CFF' },
};

export interface Linea {
  quien: ClaveHablante;
  texto: string;
}

export interface Dialogo {
  /** Banda de la que sale {plataforma}, si el diálogo la usa. */
  banda?: string;
  lineas: Linea[];
}

/** Misión 1 (docs/diseno.md). Los de Nikola se ajustan con él. */
export const DIALOGOS = {
  // El arranque en la Plaza Mitre (docs/diseno.md, "Plaza Mitre: el arranque").
  'loquillo-arranque': {
    lineas: [
      { quien: 'loquillo', texto: '¡Eh, {jugador}! ¿Qué onda, boludo? ¿Qué andás escuchando?' },
      { quien: 'jugador', texto: 'Lo de siempre, bandas de afuera. Acá no hay nada.' },
      { quien: 'loquillo', texto: '¿¡Qué!? ¿Que en Mar del Plata no hay bandas? Ni en pedo, chabón.' },
      { quien: 'loquillo', texto: 'Hay una banda de bandas. Lo que pasa es que vos no salís de tu cueva.' },
      { quien: 'jugador', texto: '¿Y dónde están, a ver?' },
      {
        quien: 'loquillo',
        texto: 'Andá a la esquina de El Bunker, por Independencia. Ahí ensayan todo el tiempo. Seguro te cruzás a alguno.',
      },
      { quien: 'loquillo', texto: 'Y después me contás, gil.' },
    ],
  },
  // Con todas las misiones cumplidas; después, el jugador festeja (secuencia "festejo" de PlazaMitre).
  'loquillo-final': {
    lineas: [{ quien: 'loquillo', texto: '¿Viste la cantidad de bandas que hay?' }],
  },
  // Si se le vuelve a hablar: repite el final de la charla (el guion no tiene otra cosa).
  'loquillo-recordatorio': {
    lineas: [
      {
        quien: 'loquillo',
        texto: 'Andá a la esquina de El Bunker, por Independencia. Ahí ensayan todo el tiempo. Seguro te cruzás a alguno.',
      },
      { quien: 'loquillo', texto: 'Y después me contás, gil.' },
    ],
  },
  'nikola-llegada': {
    lineas: [
      { quien: 'nikola', texto: '¡No, man, no puedo tocar sin mi pasamontañas!' },
      { quien: 'jugador', texto: '¿Tu qué?' },
      {
        quien: 'nikola',
        texto:
          'Mi pasamontañas, loco. En Orate tocamos todos con pasamontañas. Pasé por el kiosco de acá al lado y después ya no lo tenía.',
      },
    ],
  },
  'kiosquero-perro': {
    lineas: [
      { quien: 'kiosquero', texto: 'Un perro de la cuadra pasó con algo negro de lana en la boca. Y no lo larga más.' },
    ],
  },
  'mirar-perro': {
    lineas: [{ quien: 'jugador', texto: 'Tiene el pasamontañas y una cara de hambre tremenda.' }],
  },
  'kiosquero-sin-plata': {
    lineas: [
      { quien: 'jugador', texto: '¿Me fiás unas galletitas?' },
      { quien: 'kiosquero', texto: 'Acá no se fía, pibe.' },
    ],
  },
  'nikola-recibe-pasamontanas': {
    banda: 'orate',
    lineas: [
      {
        quien: 'nikola',
        texto:
          '¡Ahí está! Un poco babeado, pero sirve. Gracias man.. Sos un crack, cracken, TITAN! Che, {jugador}, tomá, escuchanos en {plataforma}.',
      },
    ],
  },

  // Provisorios: no están en el guion; revisar con Nikola.
  'nikola-recordatorio': {
    lineas: [{ quien: 'nikola', texto: 'El pasamontañas, man. Pasé por el kiosco y después ya no lo tenía.' }],
  },
  'nikola-listo': {
    lineas: [{ quien: 'nikola', texto: '¡Ya estoy listo para el ensayo! Gracias, {jugador}.' }],
  },
  'kiosquero-saludo': {
    lineas: [{ quien: 'kiosquero', texto: 'Buenas. ¿Qué vas a llevar?' }],
  },
  'kiosquero-galletitas': {
    lineas: [
      { quien: 'jugador', texto: 'Unas galletitas, por favor.' },
      { quien: 'kiosquero', texto: 'Ahí tenés. Las más baratas que hay.' },
    ],
  },
  'perro-suelta': {
    lineas: [{ quien: 'jugador', texto: '¡Lo soltó! Un poco babeado, pero entero.' }],
  },

  // Vereda de Perrier (misión 2, docs/diseno.md). Los de Raulo se ajustan con él.
  'raulo-sin-mision': {
    lineas: [{ quien: 'raulo', texto: 'El finde tenemos show. Te esperamos, pendejo.' }],
  },
  'raulo-llegada': {
    lineas: [
      { quien: 'jugador', texto: 'Buenas. ¿Se puede pasar?' },
      { quien: 'raulo', texto: 'Todavía no abrimos. Están probando sonido.' },
      { quien: 'raulo', texto: 'Volvé a la noche, que toca Exiliado.' },
    ],
  },
  'jota-sale': {
    lineas: [
      { quien: 'jota', texto: '¡Noooo! ¡Se me cortó la cuarta!' },
      { quien: 'jota', texto: 'Y no traje repuesto… Las casas de música ya cerraron.' },
      { quien: 'jota', texto: 'Sin la cuarta no hay show, Raulo.' },
      { quien: 'raulo', texto: 'Tranquilo. Dejame pensar.' },
    ],
  },
  'jota-ayuda': {
    lineas: [
      { quien: 'jugador', texto: '¿Te puedo ayudar?' },
      { quien: 'jota', texto: 'Si me conseguís una cuerda de bajo, te hago un monumento.' },
      { quien: 'jota', texto: 'Pero a esta hora no la consigue nadie.' },
    ],
  },
  'raulo-deposito': {
    lineas: [
      { quien: 'raulo', texto: 'Hace un mes un bajista se olvidó un estuche en el depósito.' },
      { quien: 'raulo', texto: 'Capaz que tiene cuerdas. Pero la llave del depósito se me cayó por la rejilla.' },
      { quien: 'raulo', texto: 'Si me la sacás, te dejo pasar.' },
      { quien: 'jugador', texto: 'Hecho.' },
    ],
  },
  'jota-da-cuerda': {
    lineas: [
      { quien: 'jugador', texto: 'Necesito algo largo y finito para pescar una llave.' },
      { quien: 'jota', texto: '¿Largo y finito? Tomá la cuarta. Total, ya fue.' },
    ],
  },
  'pescar-llave': {
    lineas: [{ quien: 'jugador', texto: 'Un poquito más… ¡La tengo!' }],
  },
  'raulo-recibe-llave': {
    lineas: [{ quien: 'raulo', texto: 'Mirá vos. Esperá acá.' }],
  },
  'raulo-trae-cuerdas': {
    lineas: [
      { quien: 'raulo', texto: 'Había un juego de cuerdas nuevo. Tomá, dáselo vos.' },
      { quien: 'raulo', texto: 'Y pasá, que te lo ganaste.' },
    ],
  },
  'raulo-pasa': {
    lineas: [{ quien: 'raulo', texto: 'Pasá, pasá.' }],
  },
  'jota-recibe-cuerdas': {
    lineas: [
      { quien: 'jota', texto: '¡Son de bajo! ¡Y nuevas!' },
      { quien: 'jota', texto: 'Dame dos minutos y arrancamos.' },
    ],
  },
  'show-saludo': {
    lineas: [{ quien: 'jota', texto: '¡Buenas noches, Perrier! ¡Somos Exiliado!' }],
  },
  'show-gracias': {
    banda: 'exiliado',
    lineas: [{ quien: 'jota', texto: 'Che, {jugador}, sin vos no tocábamos. Tomá, escuchanos en {plataforma}.' }],
  },
  'raulo-buena-banda': {
    lineas: [{ quien: 'raulo', texto: 'Buena banda, ¿no? Volvé cuando quieras, pendejo.' }],
  },

  // Provisorios: no están en el guion; revisar con Raulo y con Jota.
  'raulo-recordatorio': {
    lineas: [{ quien: 'raulo', texto: 'La llave está ahí abajo, en la rejilla. Sacala y pasás.' }],
  },
  'jota-espera': {
    lineas: [{ quien: 'jota', texto: '¿Y? ¿Pudiste? Dale, que se hace tarde.' }],
  },

  // Vereda de Vorterix (misión 3, docs/diseno.md). Los de FAT, El S y Yakaré se ajustan con ellos.
  'patovica-sin-entrada': {
    lineas: [{ quien: 'patovica', texto: '¿Entrada? Sin entrada no pasás, flaco.' }],
  },
  'jota-fila': {
    lineas: [
      { quien: 'jota', texto: '¡Eh, el de la cuerda! ¿No conseguiste entrada? Se agotó en un día.' },
      { quien: 'jota', texto: 'Andá a la puerta de artistas y decile a El S que vas de mi parte.' },
    ],
  },
  'jota-fila-recordatorio': {
    lineas: [{ quien: 'jota', texto: 'Andá a la puerta de artistas y decile a El S que vas de mi parte.' }],
  },
  'nikola-fila': {
    lineas: [
      { quien: 'nikola', texto: '¡{jugador}! ¿Qué hacés, man?' },
      // Provisoria: el guion no dice cómo se lo pide.
      { quien: 'jugador', texto: '¿Me prestás algo para escribir?' },
      { quien: 'nikola', texto: '¿Un marcador? Tomá, con este firmo pasamontañas.' },
    ],
  },
  'el-s-quien-sos': {
    lineas: [{ quien: 'el-s', texto: 'Jaja, ¿y vos quién sos?' }],
  },
  'el-s-credencial': {
    lineas: [
      { quien: 'el-s', texto: 'Jaja, ¿y vos quién sos?' },
      { quien: 'jugador', texto: 'Vengo de parte de Jota.' },
      { quien: 'el-s', texto: '¡Ah, sos el de Perrier! Jaja. Bueno, escuchá… te cuento algo, pero no se lo digas a nadie.' },
      { quien: 'el-s', texto: 'Kainoas me invitó a cantar el último tema. Es sorpresa.' },
      { quien: 'el-s', texto: 'El problema es que la segunda estrofa no me la sé. Jaja. Bueno, no da risa.' },
      {
        quien: 'el-s',
        texto: 'Yo no puedo andar dando vueltas, me ve todo el mundo. A vos no te conoce nadie. Tomá, con esto pasás.',
      },
    ],
  },
  'patovica-staff': {
    lineas: [{ quien: 'patovica', texto: 'Staff. Pasá.' }],
  },

  // Backstage de Vorterix.
  'fat-letra': {
    lineas: [
      { quien: 'fat', texto: '¿Cómo andás, vieja? ¿Vos sos el cómplice?' },
      { quien: 'fat', texto: 'Tomá la letra. La escribí en el flete, viniendo para acá, con un lápiz que encontré.' },
    ],
  },
  'yakare-setlist': {
    lineas: [
      { quien: 'yakare', texto: "¿Qué hace'?" },
      { quien: 'yakare', texto: '¿Un micrófono más en el último tema? Si no está en la planilla, no existe.' },
      { quien: 'yakare', texto: 'Tomá el setlist de Kainoas. Anotalo y traémelo.' },
    ],
  },
  'yakare-recibe-setlist': {
    lineas: [{ quien: 'yakare', texto: 'Ahora sí. Segundo micrófono, listo.' }],
  },

  // Los shows y la vuelta a la vereda.
  'show-kainoas-saludo': {
    lineas: [{ quien: 'fat', texto: '¡VORTERIX! ¡Para el último tema, suban a El S!' }],
  },
  'vorterix-despedida': {
    banda: 'kainoas',
    lineas: [
      { quien: 'fat', texto: '¡Vieja, sos un genio! Tomá, escuchanos en {plataforma}.' },
      { quien: 'el-s', texto: 'Jaja, me salió la segunda estrofa y todo. Escuchá Avtomata también, eh.' },
    ],
  },

  // Si se les habla después de la despedida, cada uno repite su línea.
  'fat-final': {
    banda: 'kainoas',
    lineas: [{ quien: 'fat', texto: '¡Vieja, sos un genio! Tomá, escuchanos en {plataforma}.' }],
  },
  'el-s-final': {
    lineas: [{ quien: 'el-s', texto: 'Jaja, me salió la segunda estrofa y todo. Escuchá Avtomata también, eh.' }],
  },

  // Provisorios: no están en el guion; revisar con Nikola, El S, FAT y Yakaré.
  'nikola-fila-despues': {
    lineas: [{ quien: 'nikola', texto: '¡Dale, man, que ya arranca Avtomata!' }],
  },
  'el-s-despues': {
    lineas: [{ quien: 'el-s', texto: 'Jaja, dale, andá. Y ni una palabra, eh.' }],
  },
  'fat-despues': {
    lineas: [{ quien: 'fat', texto: '¡Dale, vieja! Que El S tenga la letra a la vista.' }],
  },
  'yakare-recordatorio': {
    lineas: [{ quien: 'yakare', texto: 'Anotalo en el setlist y traémelo. Si no está en la planilla, no existe.' }],
  },
  'yakare-listo': {
    lineas: [{ quien: 'yakare', texto: 'Segundo micrófono, listo. Vos tranquilo.' }],
  },

  // Nube, el dueño de Perrier (data/nube.ts): llega, le habla a Raulo y, al irse, al jugador.
  'nube-raulo': {
    lineas: [{ quien: 'nube', texto: '¡Raulo, a estos los odio!' }],
  },
  'nube-te-odio': {
    lineas: [{ quien: 'nube', texto: '¡Te odio!' }],
  },

  // Firmar con el fibrón de Nikola (docs/diseno.md). La primera vez en cada superficie, y si ya firmó ahí.
  'firma-primera': {
    lineas: [{ quien: 'jugador', texto: '{jugador} estuvo acá.' }],
  },
  'firma-repetida': {
    lineas: [{ quien: 'jugador', texto: 'Ya firmé acá.' }],
  },
  // Los que reaccionan a la firma, si están (borrador del guion).
  'firma-raulo': {
    lineas: [{ quien: 'raulo', texto: 'Eh, pendejo… Bueno, dejala. Quedó linda.' }],
  },
  'firma-el-s': {
    lineas: [{ quien: 'el-s', texto: 'Jaja, ¡quedó buenísima!' }],
  },
  'firma-fat': {
    lineas: [{ quien: 'fat', texto: '¡Vieja, ahora sos parte de la historia de Vorterix!' }],
  },

  // Misión 4 (docs/diseno.md, "El show debe continuar"). En Vorterix.
  'vorterix-sin-lugar': {
    lineas: [
      { quien: 'fat', texto: '¿¡Cómo andás, vieja!? Vi la camioneta de Abismal y frené. ¿Qué pasó acá?' },
      { quien: 'peke', texto: '¡Hola, amigo!' },
      { quien: 'peke', texto: 'No, amigo, no tenemos dónde tocar. Nos superpusieron la fecha con otro show.' },
      { quien: 'peke', texto: 'Tenemos todo: banda, equipos, gente. Nos falta el lugar, amigo.' },
      { quien: 'jugador', texto: 'Voy a preguntar en Perrier.' },
    ],
  },
  'peke-sin-lugar': {
    lineas: [{ quien: 'peke', texto: 'Tenemos todo: banda, equipos, gente. Nos falta el lugar, amigo.' }],
  },

  // En Perrier, el Punk Fest.
  'raulo-punk-fest': {
    lineas: [{ quien: 'raulo', texto: 'Hoy no se puede, pendejo. Tenemos el Punk Fest.' }],
  },
  'nube-punk-fest': {
    lineas: [
      { quien: 'nube', texto: '¿Y encima vienen a pedir lugar? ¡Los odio!' },
      { quien: 'nube', texto: '…Bah. Decile al Peke que otra noche sí.' },
    ],
  },
  'jota-mole': {
    lineas: [{ quien: 'jota', texto: 'Che, ¿y Mole Club? Fui a ver a un amigo tocar ahí. ¡La pasé bien! Pueden intentar.' }],
  },

  // De vuelta en Vorterix: Nikola consigue el lugar.
  'vorterix-mole-ok': {
    lineas: [
      { quien: 'jugador', texto: 'En Perrier está el Punk Fest. Jota dice que prueben en Mole Club.' },
      { quien: 'peke', texto: 'No, amigo… ¿Y ahora?' },
      { quien: 'nikola', texto: 'Man, yo toqué en Mole Club una vez. Estaba bien y me quedó el contacto.' },
      { quien: 'fat', texto: '¡Mole Club, vieja! Llamalo, Niko, llamalo ya.' },
      { quien: 'nikola', texto: '¿Hola? Sí… ¿hoy? … ¡Genial! ¡Gracias, man!' },
      { quien: 'nikola', texto: '¡Tenemos lugar! ¡Vamos todos para Mole Club!' },
      { quien: 'peke', texto: '¡Amigo! ¡Vamos!' },
    ],
  },

  // En Mole Club.
  'mole-dos-cosas': {
    lineas: [
      {
        quien: 'peke',
        texto: 'Amigo, dos cosas: no hay alfombra para la batería, y si no hay alfombra, el bombo se va caminando.',
      },
      { quien: 'peke', texto: 'Y la gente fue a Vorterix. Alguien tiene que avisar que tocamos acá.' },
    ],
  },
  'peke-falta-cartel': {
    lineas: [{ quien: 'peke', texto: 'Y la gente fue a Vorterix. Alguien tiene que avisar que tocamos acá.' }],
  },
  'encargado-alfombra': {
    lineas: [
      { quien: 'encargado', texto: '¿Alfombra? No, eso no tenemos. Somos nuevos.' },
      { quien: 'nikola', texto: 'En la puerta de El Bunker dejaron una alfombra vieja de la sala. Fijate.' },
    ],
  },
  'encargado-sin-alfombra': {
    lineas: [{ quien: 'encargado', texto: '¿Alfombra? No, eso no tenemos. Somos nuevos.' }],
  },
  'nikola-alfombra': {
    lineas: [{ quien: 'nikola', texto: 'En la puerta de El Bunker dejaron una alfombra vieja de la sala. Fijate.' }],
  },
  'peke-recibe-alfombra': {
    lineas: [{ quien: 'peke', texto: '¡Esa, amigo! Ahora el bombo no se mueve.' }],
  },
  'peke-recibe-alfombra-vamos': {
    lineas: [
      { quien: 'peke', texto: '¡Esa, amigo! Ahora el bombo no se mueve.' },
      { quien: 'peke', texto: '¡Vamos, amigo!' },
    ],
  },
  'peke-vamos': {
    lineas: [{ quien: 'peke', texto: '¡Vamos, amigo!' }],
  },

  // En la esquina: el kiosquero da la caja.
  'kiosquero-caja': {
    lineas: [
      // Provisoria: el guion no dice cómo se la pide.
      { quien: 'jugador', texto: '¿No tenés un cartón? Es para un cartel.' },
      { quien: 'kiosquero', texto: '¿Un cartón? Tomá la caja de las galletitas, total ya la vacié.' },
    ],
  },

  // El show y la despedida.
  'show-abismal-saludo': {
    lineas: [{ quien: 'peke', texto: '¡Gracias por venir, amigos! ¡Somos Abismal!' }],
  },
  'peke-despedida': {
    banda: 'abismal',
    lineas: [{ quien: 'peke', texto: '{jugador}, amigo, sin vos no tocábamos. Escuchanos en {plataforma}.' }],
  },

  // Provisorios: no están en el guion; revisar con El Peke, Nikola, FAT y Jota.
  'nikola-sin-lugar': {
    lineas: [{ quien: 'nikola', texto: 'Man, le pisaron la fecha al Peke. Qué bajón.' }],
  },
  'fat-sin-lugar': {
    lineas: [{ quien: 'fat', texto: '¡Vieja, hay que conseguirles un lugar ya!' }],
  },
  'jota-punk-fest': {
    lineas: [{ quien: 'jota', texto: '¡Hoy es el Punk Fest! Adentro no entra nadie más.' }],
  },
  'peke-falta-alfombra': {
    lineas: [{ quien: 'peke', texto: 'Amigo, sin alfombra el bombo se va caminando.' }],
  },
  'encargado-saludo': {
    lineas: [{ quien: 'encargado', texto: 'Bienvenidos a Mole. Pasen, que ya estamos abriendo.' }],
  },
  'encargado-final': {
    lineas: [{ quien: 'encargado', texto: '¡Qué noche! Vuelvan cuando quieran.' }],
  },
  'nikola-mole': {
    lineas: [{ quien: 'nikola', texto: 'Man, qué lindo lugar. Hay que darle una mano al Peke.' }],
  },
  'nikola-mole-final': {
    lineas: [{ quien: 'nikola', texto: '¡Qué show, man! Abismal la rompió toda.' }],
  },
} satisfies Record<string, Dialogo>;

export type ClaveDialogo = keyof typeof DIALOGOS;
