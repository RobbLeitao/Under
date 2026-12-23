import Phaser from 'phaser';
import type { Hablante } from '../data/dialogos';
import { efectosActivos } from './preferencias';

/**
 * Balbuceo de los diálogos: blips cortos sintetizados con Web Audio,
 * con un tono base por personaje. No usa archivos de audio. Es un efecto: se apaga con Efectos.
 *
 * La voz rasposa (Nube) suma a la onda cuadrada una de sierra apenas desafinada, que la
 * hace áspera, y cae un poco de tono en cada blip, como un carraspeo.
 */
export function balbucear(escena: Phaser.Scene, tono: number, voz?: Hablante['voz']): void {
  const sonido = escena.sound;
  if (!(sonido instanceof Phaser.Sound.WebAudioSoundManager) || sonido.locked || sonido.mute || !efectosActivos()) return;

  const contexto = sonido.context;
  const ahora = contexto.currentTime;
  const frecuencia = tono * (0.85 + Math.random() * 0.3);
  const rasposa = voz === 'rasposa';
  const duracion = rasposa ? 0.09 : 0.07;
  const volumen = contexto.createGain();
  volumen.gain.setValueAtTime(0.0001, ahora);
  volumen.gain.exponentialRampToValueAtTime(rasposa ? 0.035 : 0.04, ahora + 0.01);
  volumen.gain.exponentialRampToValueAtTime(0.0001, ahora + duracion);
  volumen.connect(sonido.destination);

  const osciladores: [OscillatorType, number][] = rasposa
    ? [
        ['square', frecuencia],
        ['sawtooth', frecuencia * 1.03],
      ]
    : [['square', frecuencia]];
  for (const [tipo, f] of osciladores) {
    const oscilador = contexto.createOscillator();
    oscilador.type = tipo;
    oscilador.frequency.setValueAtTime(f, ahora);
    if (rasposa) oscilador.frequency.exponentialRampToValueAtTime(f * 0.85, ahora + duracion);
    oscilador.connect(volumen);
    oscilador.start(ahora);
    oscilador.stop(ahora + duracion + 0.01);
  }
}
