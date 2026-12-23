import Phaser from 'phaser';
import { TEMAS } from '../data/temas';
import { musicaActiva } from './preferencias';

/**
 * Reproductor de la app Música. Usa el sonido global del juego, así que el tema
 * sigue sonando aunque se cierre el Phone. Los MP3 se cargan recién cuando se tocan.
 *
 * Todo lo que suena acá son temas de las bandas: respeta la preferencia Música (los ruidos
 * del juego van por Efectos, en ambiente.ts y voz.ts).
 */
let actual: { clave: string; sonido: Phaser.Sound.BaseSound } | null = null;

const claveAudio = (tema: string) => `tema-${tema}`;

export function temaActual() {
  return actual?.clave ?? null;
}

export function estaSonando() {
  return actual?.sonido.isPlaying ?? false;
}

/** Segundos reproducidos y duración total del tema actual (0 si no hay). */
export function progreso(): { segundos: number; duracion: number } {
  if (!actual) return { segundos: 0, duracion: 0 };
  const sonido = actual.sonido as Phaser.Sound.WebAudioSound | Phaser.Sound.HTML5AudioSound;
  return { segundos: sonido.seek ?? 0, duracion: sonido.duration ?? 0 };
}

/** Carga el MP3 de un tema si todavía no está. Se cumple con true si quedó listo. */
export function cargarTema(escena: Phaser.Scene, tema: string): Promise<boolean> {
  const clave = claveAudio(tema);
  if (escena.cache.audio.exists(clave)) return Promise.resolve(true);
  return new Promise((resolver) => {
    escena.load.audio(clave, TEMAS[tema].archivo);
    escena.load.once(Phaser.Loader.Events.COMPLETE, () => resolver(escena.cache.audio.exists(clave)));
    escena.load.start();
  });
}

/** Reproduce, pausa o retoma un tema. Devuelve una promesa que se cumple cuando empieza a sonar. */
export async function alternar(escena: Phaser.Scene, tema: string): Promise<void> {
  cortarFragmento();
  if (actual?.clave === tema) {
    if (actual.sonido.isPlaying) actual.sonido.pause();
    else if (actual.sonido.isPaused) actual.sonido.resume();
    else actual.sonido.play();
    return;
  }

  actual?.sonido.stop();
  actual?.sonido.destroy();
  actual = null;

  if (!(await cargarTema(escena, tema))) return;
  const sonido = escena.sound.add(claveAudio(tema), { mute: !musicaActiva() });
  sonido.once(Phaser.Sound.Events.COMPLETE, () => sonido.stop());
  actual = { clave: tema, sonido };
  sonido.play();
}

/** Un fragmento de fondo (como el riff del inicio de una misión), aparte del reproductor. */
let fragmento: { sonido: Phaser.Sound.BaseSound; fundido?: Phaser.Tweens.Tween } | null = null;

const MS_FUNDIDO = 1500;

/**
 * Toca un pedazo de un tema con fundido de entrada y de salida.
 * No suena si el reproductor del Phone ya está sonando. Sin `duracion`, suena en bucle
 * (la música de fondo de una escena) hasta que se corte.
 */
export async function tocarFragmento(
  escena: Phaser.Scene,
  tema: string,
  opciones: { desde: number; duracion?: number; volumen: number },
): Promise<void> {
  if (estaSonando() || !(await cargarTema(escena, tema)) || !escena.scene.isActive()) return;
  cortarFragmento();

  const duracion = opciones.duracion;
  const bucle = duracion === undefined;
  const sonido = escena.sound.add(claveAudio(tema), { volume: 0, loop: bucle, mute: !musicaActiva() }) as Phaser.Sound.WebAudioSound;
  fragmento = { sonido };
  sonido.play({ seek: opciones.desde, volume: 0, loop: bucle, mute: !musicaActiva() });
  fragmento.fundido = escena.tweens.add({ targets: sonido, volume: opciones.volumen, duration: MS_FUNDIDO });
  if (duracion === undefined) return;
  escena.time.delayedCall(Math.max(0, duracion * 1000 - MS_FUNDIDO), () => {
    if (fragmento?.sonido !== sonido) return;
    fragmento.fundido = escena.tweens.add({
      targets: sonido,
      volume: 0,
      duration: MS_FUNDIDO,
      onComplete: () => cortarFragmento(),
    });
  });
}

/** Hay un fragmento sonando (la música de fondo, por ejemplo). */
export function hayFragmento() {
  return fragmento !== null;
}

/** Corta el fragmento de fondo, si hay uno sonando. */
export function cortarFragmento() {
  if (!fragmento) return;
  fragmento.fundido?.remove();
  fragmento.sonido.stop();
  fragmento.sonido.destroy();
  fragmento = null;
}

/** Aplica la preferencia Música a lo que esté sonando (se llama al cambiarla). */
export function aplicarPreferenciaMusica() {
  const mute = !musicaActiva();
  for (const s of [actual?.sonido, fragmento?.sonido]) {
    if (s && 'setMute' in s) (s as Phaser.Sound.WebAudioSound).setMute(mute);
  }
}

/** Pausa el tema del Phone si está sonando (por ejemplo, para que se escuche el show). */
export function pausarReproductor() {
  if (actual?.sonido.isPlaying) actual.sonido.pause();
}

/** Corta todo lo que suene (tema del Phone y fragmento), por ejemplo al reiniciar la partida. */
export function detenerMusica() {
  cortarFragmento();
  actual?.sonido.stop();
  actual?.sonido.destroy();
  actual = null;
}

export function formatoTiempo(segundos: number) {
  const s = Math.max(0, Math.floor(segundos));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
