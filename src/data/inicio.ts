/**
 * Textos del menú de inicio y de la pantalla final (docs/diseno.md, "El menú de inicio" y
 * "La pantalla final y los créditos"). {jugador} es el nombre; {n} y {total}, la misión en
 * curso y cuántas hay; {lugar}, dónde quedó el jugador (el `donde` de data/mapa.ts).
 */

export const TEXTOS_INICIO = {
  lema: 'rock · metal · punk de Mar del Plata',
  comoTeLlamas: '¿Cómo te llamás?',
  placeholder: 'Tu nombre',
  faltaNombre: 'Escribí tu nombre para arrancar.',
  jugar: 'Jugar',
  /** El nombre va en dorado: el saludo se arma con lo de antes y lo de después. */
  saludo: { antes: '¡Hola, ', despues: '!' },
  avance: {
    recienArranca: 'Recién arrancás · {lugar}',
    enMision: 'Misión {n} de {total} · {lugar}',
    terminado: '¡Terminaste las {total} misiones! · {lugar}',
  },
  /** Si la escena guardada no figura en el mapa. */
  lugarDesconocido: 'en Mar del Plata',
  continuar: 'Continuar',
  partidaNueva: 'Partida nueva',
  confirmarPartidaNueva: '¿Seguro? Se borra el avance',
  configuracion: '⚙ Configuración',
  creditos: '★ Créditos',
};

export const TEXTOS_CONFIGURACION = {
  titulo: 'Configuración',
  cerrar: 'Cerrar',
  musica: 'Música (los temas)',
  efectos: 'Efectos (los ruidos)',
  menosMovimiento: 'Menos movimiento',
  si: 'Sí',
  no: 'No',
  nombre: 'Tu nombre',
  cambiar: 'Cambiar',
  cambiado: '¡Listo!',
  ayuda: '"Menos movimiento" frena los flashes, los skaters y el tránsito. Si el celular ya lo pide, arranca en Sí.',
};

export const TEXTOS_FINAL = {
  epigrafe: '{jugador} y la escena under · Mar del Plata',
  gracias: '¡Gracias por jugar, {jugador}!',
  guardarFoto: 'Guardar la foto',
  verCreditos: 'Ver créditos',
  volverAlInicio: 'Volver al inicio',
  /** Nombre del archivo que se baja. */
  archivoFoto: 'under-foto.png',
};
