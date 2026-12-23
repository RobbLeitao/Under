import Phaser from 'phaser';
import { ANCHO, ALTO, ESCALA } from '../config';
import { cargarNombre, guardarNombre, limpiarNombre, LARGO_MAXIMO_NOMBRE } from '../systems/guardado';
import { escenaGuardada, reiniciarPartida } from '../systems/estado';
import { hayPartida, lineaAvance } from '../systems/avance';
import { aplicarPreferenciaMusica, detenerMusica } from '../systems/musica';
import { aplicarPreferenciaEfectos } from '../systems/ambiente';
import {
  efectosActivos,
  guardarEfectos,
  guardarMenosMovimiento,
  guardarMusica,
  menosMovimiento,
  musicaActiva,
} from '../systems/preferencias';
import { ESCENA_PROLOGO } from '../data/misiones/prologo';
import { TEXTOS_CONFIGURACION, TEXTOS_INICIO } from '../data/inicio';

/** Franjas planas del cielo al atardecer (docs/estilo-visual.md), de arriba hacia abajo. */
const FRANJAS_CIELO = [0x2b1d3a, 0x4a2a52, 0x7a3b55, 0xc25a4a, 0xe8875a];

/** La silueta de Mar del Plata (320x44 unidades, a x4) y el mar de noche debajo. */
const Y_SILUETA = 224;
const ALTO_SILUETA = 44;
const Y_MAR = 400;
const COLOR_MAR = 0x15131a;
const COLOR_OLAS = 0x2b1d3a;
const COLOR_VENTANA = 0xe8c46a;
/** Los reflejos se apagan hacia abajo. */
const ALFA_REFLEJO = { arriba: 0.22, abajo: 0.04 };

const T = TEXTOS_INICIO;
const C = TEXTOS_CONFIGURACION;

/** Escapa un texto para meterlo en el HTML. */
function html(texto: string): string {
  return texto.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

/** Números al azar pero siempre iguales (los reflejos no cambian de una vez a otra). */
function azarFijo(semilla: number) {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ESTILO = `
<style>
  .menu { position: relative; width: ${ANCHO}px; height: ${ALTO}px; font-family: 'Pixelify Sans', monospace;
    color: #F4EFE6; pointer-events: none;
    /* Pixelify Sans dibuja mal "fi" y "fl" (systems/textos.ts): sin ligaduras. */
    font-variant-ligatures: none; font-feature-settings: "liga" 0, "clig" 0; }
  .menu * { box-sizing: border-box; }
  .menu button, .menu input, .menu .panel { pointer-events: auto; }
  .columna { position: absolute; left: 0; right: 0; top: 420px; display: flex; flex-direction: column;
    align-items: center; }
  .menu button, .menu input { font-family: inherit; font-variant-ligatures: none; font-feature-settings: "liga" 0, "clig" 0; }
  .menu button { cursor: pointer; border-radius: 0; }
  .menu button:active { transform: translate(4px, 4px); box-shadow: none; }
  .dorado { color: #15131A; background: #E8C46A; border: 4px solid #15131A; box-shadow: 4px 4px 0 #15131A;
    font-weight: 700; }
  .oscuro { color: #F4EFE6; background: #241F2E; border: 4px solid #3A3348; box-shadow: 4px 4px 0 #15131A;
    font-weight: 700; }
  .menu input { width: 520px; height: 72px; padding: 0 20px; font-size: 36px; text-align: center;
    color: #F4EFE6; background: #241F2E; border: 4px solid #E8C46A; border-radius: 0; outline: none; }
  .menu input::placeholder { color: #9A8FB0; }
  .etiqueta { font-size: 32px; margin: 0 0 12px; }
  .aviso { min-height: 28px; margin: 4px 0; color: #E8875A; font-size: 24px; }
  .jugar { width: 240px; height: 64px; font-size: 32px; }
  .saludo { font-size: 40px; font-weight: 700; margin: 0; }
  .saludo b { color: #E8C46A; }
  .avance { font-size: 24px; color: #9A8FB0; margin: 8px 0 14px; }
  .grande { width: 360px; height: 64px; font-size: 32px; margin-bottom: 16px; }
  /* La confirmación de Partida nueva es más larga: más chica, en una línea, dentro del botón. */
  .grande.confirmar { font-size: 24px; white-space: nowrap; }
  .esquina { position: absolute; bottom: 28px; height: 52px; padding: 0 22px; font-size: 24px; font-weight: 400; }
  .esquina.izq { left: 32px; }
  .esquina.der { right: 32px; }
  .velo { position: absolute; inset: 0; background: rgba(21, 19, 26, 0.7); pointer-events: auto;
    display: flex; align-items: center; justify-content: center; }
  .panel { position: relative; width: 600px; padding: 26px 32px 24px; background: #1C1924;
    border: 6px solid #E8C46A; box-shadow: 8px 8px 0 #0B0810; }
  .panel h2 { margin: 0 0 18px; font-size: 40px; color: #E8C46A; }
  .cerrar { position: absolute; top: 18px; right: 18px; width: 52px; height: 52px; font-size: 30px;
    color: #9A8FB0; background: none; border: none; }
  .fila { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px;
    font-size: 28px; }
  .interruptor { display: flex; border: 4px solid #15131A; }
  .interruptor button { width: 68px; height: 48px; font-size: 26px; font-weight: 700; border: none;
    color: #9A8FB0; background: #241F2E; }
  .interruptor button[aria-pressed="true"] { color: #15131A; background: #E8C46A; }
  .interruptor button:active { transform: none; }
  .nombre { gap: 12px; }
  .nombre input { width: 210px; height: 56px; font-size: 28px; border-color: #3A3348; padding: 0 8px; }
  .nombre input:focus { border-color: #E8C46A; }
  .cambiar { height: 56px; padding: 0 14px; font-size: 22px; font-weight: 400; }
  .aviso-nombre { min-height: 26px; margin: 0 0 6px; text-align: right; font-size: 20px; color: #E8875A; }
  .aviso-nombre.ok { color: #7FE0B0; }
  .ayuda { margin: 0; font-size: 18px; line-height: 1.3; color: #9A8FB0; }
</style>`;

/**
 * Pantalla de inicio (docs/diseno.md, "El menú de inicio"): el cielo, la silueta de Mar del
 * Plata y el mar con los reflejos; el logo; y la primera vez el nombre y Jugar, o con partida
 * guardada el saludo, el avance, Continuar y Partida nueva. Siempre, Configuración y Créditos.
 */
export class Inicio extends Phaser.Scene {
  private raiz!: HTMLDivElement;

  constructor() {
    super('Inicio');
  }

  create() {
    this.dibujarFondo();
    this.dibujarLogo();
    const dom = this.add.dom(0, 0).createFromHTML(`${ESTILO}<div class="menu"></div>`).setOrigin(0);
    this.raiz = dom.node.querySelector('.menu') as HTMLDivElement;
    this.mostrarMenu();
    this.input.keyboard?.on('keydown-ESC', () => this.cerrarConfiguracion());
  }

  private dibujarFondo() {
    const alto = Y_MAR / FRANJAS_CIELO.length;
    FRANJAS_CIELO.forEach((color, i) => {
      this.add.rectangle(0, i * alto, ANCHO, alto, color).setOrigin(0);
    });
    this.add.image(0, Y_SILUETA, 'skyline').setOrigin(0);
    this.dibujarMar();
  }

  /**
   * El mar de noche: líneas cada 4 unidades y reflejos cortos debajo de las ventanas encendidas
   * de la silueta, que se apagan hacia abajo.
   */
  private dibujarMar() {
    const g = this.add.graphics();
    g.fillStyle(COLOR_MAR).fillRect(0, Y_MAR, ANCHO, ALTO - Y_MAR);
    for (let y = Y_MAR; y < ALTO; y += 4 * ESCALA) g.fillStyle(COLOR_OLAS).fillRect(0, y, ANCHO, ESCALA);

    // Columnas (en unidades) que tienen alguna ventana encendida arriba.
    const ventanas: number[] = [];
    for (let x = 0; x < ANCHO / ESCALA; x++) {
      for (let y = 0; y < ALTO_SILUETA; y++) {
        const p = this.textures.getPixel(x * ESCALA + 2, y * ESCALA + 2, 'skyline');
        if (p && p.alpha > 0 && p.color === COLOR_VENTANA) {
          ventanas.push(x);
          break;
        }
      }
    }
    if (ventanas.length === 0) return;

    const azar = azarFijo(1932);
    const filas = (ALTO - Y_MAR) / (2 * ESCALA);
    for (let fila = 0; fila < filas; fila++) {
      const y = Y_MAR + ESCALA + fila * 2 * ESCALA;
      const f = (y - Y_MAR) / (ALTO - Y_MAR);
      g.fillStyle(COLOR_VENTANA, ALFA_REFLEJO.arriba + (ALFA_REFLEJO.abajo - ALFA_REFLEJO.arriba) * f);
      // Cada fila refleja algunas ventanas, cada vez menos hacia abajo y un poco corridas por las olas.
      const cuantas = Math.round(ventanas.length * (0.35 - 0.2 * f));
      for (let i = 0; i < cuantas; i++) {
        const x = ventanas[Math.floor(azar() * ventanas.length)] + Math.round(azar() * 4 - 2);
        const largo = 2 + Math.floor(azar() * 5);
        g.fillRect((x - Math.floor(largo / 2)) * ESCALA, y, largo * ESCALA, ESCALA);
      }
    }
  }

  private dibujarLogo() {
    const estilo: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: '"Pixelify Sans"',
      fontSize: '176px',
      fontStyle: 'bold',
    };
    // Sombra dura de 8 px, sin difuminado, para que siga siendo pixel art.
    this.add.text(ANCHO / 2 + 8, 168, 'UNDER', { ...estilo, color: '#15131A' }).setOrigin(0.5);
    this.add.text(ANCHO / 2, 160, 'UNDER', { ...estilo, color: '#E8C46A' }).setOrigin(0.5);
    const lema = { fontFamily: '"Pixelify Sans"', fontSize: '32px' };
    this.add.text(ANCHO / 2 + 3, 283, T.lema, { ...lema, color: '#15131A' }).setOrigin(0.5);
    this.add.text(ANCHO / 2, 280, T.lema, { ...lema, color: '#F4EFE6' }).setOrigin(0.5);
  }

  /** La columna del medio y las esquinas, según haya partida guardada o no. */
  private mostrarMenu() {
    const nombre = cargarNombre();
    const conPartida = Boolean(nombre) && hayPartida();
    const columna = conPartida
      ? `<div class="columna">
          <p class="saludo">${html(T.saludo.antes)}<b>${html(nombre ?? '')}</b>${html(T.saludo.despues)}</p>
          <p class="avance">${html(lineaAvance())}</p>
          <button class="dorado grande" data-accion="continuar">${html(T.continuar)}</button>
          <button class="oscuro grande" data-accion="nueva">${html(T.partidaNueva)}</button>
        </div>`
      : `<form class="columna" autocomplete="off">
          <label class="etiqueta" for="nombre-jugador">${html(T.comoTeLlamas)}</label>
          <input id="nombre-jugador" name="nombre" type="text" maxlength="${LARGO_MAXIMO_NOMBRE}"
            autocapitalize="words" spellcheck="false" enterkeyhint="go" placeholder="${html(T.placeholder)}" />
          <p class="aviso" aria-live="polite"></p>
          <button class="dorado jugar" type="submit">${html(T.jugar)}</button>
        </form>`;
    this.raiz.innerHTML = `${columna}
      <button class="oscuro esquina izq" data-accion="configuracion">${html(T.configuracion)}</button>
      <button class="oscuro esquina der" data-accion="creditos">${html(T.creditos)}</button>`;

    this.al('configuracion', () => this.abrirConfiguracion());
    this.al('creditos', () => this.scene.start('Creditos', { volverA: 'Inicio' }));

    if (conPartida) {
      this.al('continuar', () => this.continuar());
      // Partida nueva borra el avance: el primer toque pide confirmación.
      let confirmar = false;
      this.al('nueva', (boton) => {
        if (!confirmar) {
          confirmar = true;
          boton.textContent = T.confirmarPartidaNueva;
          boton.classList.add('confirmar');
          return;
        }
        reiniciarPartida();
        detenerMusica();
        this.scene.start(ESCENA_PROLOGO);
      });
      return;
    }

    const form = this.raiz.querySelector('form') as HTMLFormElement;
    const input = form.querySelector('input') as HTMLInputElement;
    const aviso = form.querySelector('.aviso') as HTMLParagraphElement;
    input.value = nombre ?? '';
    input.addEventListener('input', () => (aviso.textContent = ''));
    form.addEventListener('submit', (evento) => {
      evento.preventDefault();
      const limpio = limpiarNombre(input.value);
      if (!limpio) {
        aviso.textContent = T.faltaNombre;
        input.focus();
        return;
      }
      guardarNombre(limpio);
      input.blur();
      this.continuar();
    });
  }

  /** Engancha un botón del menú por su `data-accion`. */
  private al(accion: string, alTocar: (boton: HTMLButtonElement) => void, raiz: ParentNode = this.raiz) {
    const boton = raiz.querySelector<HTMLButtonElement>(`[data-accion="${accion}"]`);
    boton?.addEventListener('click', () => alTocar(boton));
  }

  /** Sigue en la escena donde quedó el jugador, o arranca en la Plaza Mitre. */
  private continuar() {
    const guardada = escenaGuardada();
    this.scene.start(guardada && this.scene.get(guardada) ? guardada : ESCENA_PROLOGO);
  }

  /** Panel de Configuración sobre el inicio oscurecido. */
  private abrirConfiguracion() {
    if (this.raiz.querySelector('.velo')) return;
    const interruptor = (clave: string, activo: boolean) => `
      <div class="interruptor" role="group">
        <button type="button" data-accion="${clave}-si" aria-pressed="${activo}">${html(C.si)}</button>
        <button type="button" data-accion="${clave}-no" aria-pressed="${!activo}">${html(C.no)}</button>
      </div>`;
    const velo = document.createElement('div');
    velo.className = 'velo';
    velo.innerHTML = `
      <div class="panel" role="dialog" aria-label="${html(C.titulo)}">
        <h2>${html(C.titulo)}</h2>
        <button type="button" class="cerrar" data-accion="cerrar" aria-label="${html(C.cerrar)}">✕</button>
        <div class="fila"><span>${html(C.musica)}</span>${interruptor('musica', musicaActiva())}</div>
        <div class="fila"><span>${html(C.efectos)}</span>${interruptor('efectos', efectosActivos())}</div>
        <div class="fila"><span>${html(C.menosMovimiento)}</span>${interruptor('movimiento', menosMovimiento())}</div>
        <form class="fila nombre" autocomplete="off">
          <label for="nuevo-nombre">${html(C.nombre)}</label>
          <input id="nuevo-nombre" type="text" maxlength="${LARGO_MAXIMO_NOMBRE}" autocapitalize="words"
            spellcheck="false" enterkeyhint="done" placeholder="${html(T.placeholder)}" />
          <button type="submit" class="oscuro cambiar">${html(C.cambiar)}</button>
        </form>
        <p class="aviso-nombre" aria-live="polite"></p>
        <p class="ayuda">${html(C.ayuda)}</p>
      </div>`;
    this.raiz.appendChild(velo);

    // Tocar afuera del panel también cierra.
    velo.addEventListener('click', (e) => e.target === velo && this.cerrarConfiguracion());
    this.al('cerrar', () => this.cerrarConfiguracion(), velo);

    const elegir = (clave: string, guardar: (v: boolean) => void, aplicar: () => void) => {
      for (const valor of [true, false]) {
        this.al(`${clave}-${valor ? 'si' : 'no'}`, () => {
          guardar(valor);
          aplicar();
          velo.querySelector(`[data-accion="${clave}-si"]`)?.setAttribute('aria-pressed', String(valor));
          velo.querySelector(`[data-accion="${clave}-no"]`)?.setAttribute('aria-pressed', String(!valor));
        }, velo);
      }
    };
    elegir('musica', guardarMusica, aplicarPreferenciaMusica);
    elegir('efectos', guardarEfectos, aplicarPreferenciaEfectos);
    elegir('movimiento', guardarMenosMovimiento, () => {});

    // Cambiar el nombre, con la misma limpieza que la primera vez.
    const form = velo.querySelector('form') as HTMLFormElement;
    const input = form.querySelector('input') as HTMLInputElement;
    const aviso = velo.querySelector('.aviso-nombre') as HTMLParagraphElement;
    input.value = cargarNombre() ?? '';
    input.addEventListener('input', () => {
      aviso.textContent = '';
      aviso.classList.remove('ok');
    });
    form.addEventListener('submit', (evento) => {
      evento.preventDefault();
      const limpio = limpiarNombre(input.value);
      if (!limpio) {
        aviso.textContent = T.faltaNombre;
        input.focus();
        return;
      }
      guardarNombre(limpio);
      input.value = limpio;
      input.blur();
      aviso.textContent = C.cambiado;
      aviso.classList.add('ok');
    });
  }

  /** Cierra la Configuración y rearma el menú (por si cambió el nombre). */
  private cerrarConfiguracion() {
    const velo = this.raiz.querySelector('.velo');
    if (!velo) return;
    velo.remove();
    this.mostrarMenu();
  }
}
