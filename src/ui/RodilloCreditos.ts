import Phaser from 'phaser';
import { ANCHO, ALTO } from '../config';
import { CREDITOS, TEXTOS_CREDITOS, type LineaCredito } from '../data/creditos';
import { cargarNombre } from '../systems/guardado';
import { sinLigaduras } from '../systems/textos';
import { anchoBoton, crearBoton } from './Boton';

const FUENTE = '"Pixelify Sans"';
/** Velocidad de subida, en píxeles por segundo, y cuánto más rápido mientras se toca o se aprieta una tecla. */
const VELOCIDAD = 55;
const FACTOR_RAPIDO = 6;
/** Cerca de los bordes de arriba y de abajo, el texto se desvanece. */
const MARGEN_DESVANECE = 90;
/** Al llegar el cierre al centro, cuánto queda quieto antes de terminar. */
const MS_CIERRE = 2500;
const ALTO_SALTAR = 56;
const MARGEN = 16;

export interface Rodillo {
  /** Termina ya (como Saltar). */
  saltar(): void;
  destruir(): void;
}

/**
 * Los créditos que suben solos, centrados (docs/estilo-visual.md, "La pantalla final"). Se
 * aceleran mientras se toca la pantalla o se mantiene apretada una tecla, y tienen "Saltar ›"
 * abajo a la derecha (y Esc). Al terminar o saltar, llama a `alTerminar` una sola vez.
 */
export function crearRodilloCreditos(escena: Phaser.Scene, profundidad: number, alTerminar: () => void): Rodillo {
  const contenido = escena.add.container(0, ALTO).setDepth(profundidad);
  const textos: Phaser.GameObjects.Text[] = [];
  const nombre = cargarNombre();
  let y = 0;

  const texto = (x: number, valor: string, tamano: number, color: string, extra: Phaser.Types.GameObjects.Text.TextStyle = {}) => {
    const t = escena.add
      .text(x, y, sinLigaduras(valor), { fontFamily: FUENTE, fontSize: `${tamano}px`, color, ...extra })
      .setOrigin(0.5, 0);
    contenido.add(t);
    textos.push(t);
    return t;
  };

  // Arriba, "UNDER" y el lema.
  texto(ANCHO / 2 + 6, CREDITOS.titulo, 96, '#15131A', { fontStyle: 'bold' });
  y -= 6;
  texto(ANCHO / 2, CREDITOS.titulo, 96, '#E8C46A', { fontStyle: 'bold' });
  y += 118;
  texto(ANCHO / 2, CREDITOS.lema, 30, '#F4EFE6');
  y += 80;

  const linea = (l: LineaCredito) => {
    if (typeof l === 'string') {
      texto(ANCHO / 2, l.replaceAll('{jugador}', nombre ?? ''), 30, '#F4EFE6');
    } else {
      // La banda en dorado y el tema en claro, centrados juntos.
      const banda = texto(0, l.banda, 30, '#E8C46A').setOrigin(0, 0);
      const tema = texto(0, ` · «${l.tema}»`, 30, '#F4EFE6').setOrigin(0, 0);
      const x0 = Math.round((ANCHO - banda.width - tema.width) / 2);
      banda.setX(x0);
      tema.setX(x0 + banda.width);
    }
    y += 40;
  };

  for (const bloque of CREDITOS.bloques) {
    if (bloque.conNombre && !nombre) continue;
    texto(ANCHO / 2, bloque.rubro.toLocaleUpperCase('es-AR'), 24, '#9A8FB0', { letterSpacing: 2 });
    y += 32;
    bloque.lineas.forEach(linea);
    y += 40;
  }
  y += 60;
  const cierre = texto(ANCHO / 2, CREDITOS.cierre, 34, '#E8C46A', { fontStyle: 'bold' });
  /** Hasta dónde sube el contenido: el cierre queda en el centro de la pantalla. */
  const yFinal = ALTO / 2 - (cierre.y + cierre.height / 2);

  const ayuda = escena.add
    .text(28, ALTO - 46, sinLigaduras(TEXTOS_CREDITOS.ayuda), { fontFamily: FUENTE, fontSize: '20px', color: '#9A8FB0' })
    .setAlpha(0.75)
    .setDepth(profundidad + 1);
  const anchoSaltar = anchoBoton(escena, TEXTOS_CREDITOS.saltar);
  const saltarBoton = crearBoton(
    escena,
    ANCHO - MARGEN - anchoSaltar,
    ALTO - MARGEN - ALTO_SALTAR,
    anchoSaltar,
    TEXTOS_CREDITOS.saltar,
    () => terminar(),
    'oscuro',
    ALTO_SALTAR,
  ).setDepth(profundidad + 1);

  // Acelerar: con el dedo apoyado o una tecla apretada (Esc salta).
  const teclas = new Set<string>();
  const alApretar = (e: KeyboardEvent) => {
    if (e.key === 'Escape') terminar();
    else teclas.add(e.code);
  };
  const alSoltar = (e: KeyboardEvent) => teclas.delete(e.code);
  escena.input.keyboard?.on('keydown', alApretar);
  escena.input.keyboard?.on('keyup', alSoltar);

  let terminado = false;
  let quieto = false;
  const actualizar = (_t: number, delta: number) => {
    if (terminado) return;
    const rapido = escena.input.activePointer.isDown || teclas.size > 0;
    if (!quieto) {
      contenido.y = Math.max(yFinal, contenido.y - (VELOCIDAD * (rapido ? FACTOR_RAPIDO : 1) * delta) / 1000);
      if (contenido.y <= yFinal) {
        quieto = true;
        escena.time.delayedCall(MS_CIERRE, () => terminar());
      }
    }
    for (const t of textos) {
      const enPantalla = contenido.y + t.y + t.height / 2;
      const borde = Math.min(enPantalla, ALTO - enPantalla);
      t.setAlpha(Phaser.Math.Clamp(borde / MARGEN_DESVANECE, 0, 1));
    }
  };
  escena.events.on(Phaser.Scenes.Events.UPDATE, actualizar);
  actualizar(0, 0);

  const destruir = () => {
    escena.events.off(Phaser.Scenes.Events.UPDATE, actualizar);
    escena.input.keyboard?.off('keydown', alApretar);
    escena.input.keyboard?.off('keyup', alSoltar);
    contenido.destroy();
    ayuda.destroy();
    saltarBoton.destroy();
  };
  function terminar() {
    if (terminado) return;
    terminado = true;
    destruir();
    alTerminar();
  }
  escena.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    if (!terminado) {
      terminado = true;
      destruir();
    }
  });

  return {
    saltar: terminar,
    destruir: () => {
      if (terminado) return;
      terminado = true;
      destruir();
    },
  };
}
