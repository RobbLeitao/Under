import Phaser from 'phaser';
import { efectosActivos } from './preferencias';

/** Volumen del clic (antes del volumen general). */
const VOLUMEN = 0.12;
/** Duración del clic, en segundos. */
const DURACION = 0.035;

/**
 * El clic de los toques en el Phone: un golpecito corto sintetizado con Web Audio (una onda
 * cuadrada aguda que cae rápido), sin archivos. Es un efecto: se apaga con Efectos.
 */
export function clic(escena: Phaser.Scene): void {
  const sonido = escena.sound;
  if (!(sonido instanceof Phaser.Sound.WebAudioSoundManager) || sonido.locked || sonido.mute || !efectosActivos()) return;

  const contexto = sonido.context;
  const ahora = contexto.currentTime;
  const volumen = contexto.createGain();
  volumen.gain.setValueAtTime(VOLUMEN, ahora);
  volumen.gain.exponentialRampToValueAtTime(0.0001, ahora + DURACION);
  volumen.connect(sonido.destination);

  const oscilador = contexto.createOscillator();
  oscilador.type = 'square';
  oscilador.frequency.setValueAtTime(2200, ahora);
  oscilador.frequency.exponentialRampToValueAtTime(900, ahora + DURACION);
  oscilador.connect(volumen);
  oscilador.start(ahora);
  oscilador.stop(ahora + DURACION + 0.01);
}
