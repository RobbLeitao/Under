import Phaser from 'phaser';
import { CAJA_LOGO, ESCALA } from '../config';
import { ANIMACIONES } from '../data/animaciones';
import { BANDAS } from '../data/bandas';
import { OBJETOS } from '../data/objetos';
import { GENTE } from '../data/gente';
import { VEHICULOS } from '../data/transito';
import { inventario } from '../systems/inventario';
import { iniciarEstado, reiniciarPartida } from '../systems/estado';

/** Sprites en SVG con su tamaño en unidades; se rasterizan ya escalados x4. */
const SPRITES: Record<string, { archivo: string; ancho: number; alto: number }> = {
  jugador: { archivo: 'jugador-metalero.svg', ancho: 20, alto: 49 },
  nikola: { archivo: 'nikola.svg', ancho: 22, alto: 51 },
  'nikola-pasamontanas': { archivo: 'nikola-pasamontanas.svg', ancho: 22, alto: 51 },
  // De NPC, con el pasamontañas en la mano: del tamaño de sus hojas (3 unidades libres a los
  // costados y 2 arriba), así los pies quedan en el mismo lugar.
  'nikola-mano': { archivo: 'nikola-mano.svg', ancho: 28, alto: 53 },
  perro: { archivo: 'perro.svg', ancho: 26, alto: 15 },
  // Silueta del kiosquero, de la cintura para arriba, detrás del mostrador.
  kiosquero: { archivo: 'kiosquero.svg', ancho: 18, alto: 23 },
  'perro-sin-pasamontanas': { archivo: 'perro-sin-pasamontanas.svg', ancho: 26, alto: 15 },
  'monedas-piso': { archivo: 'monedas-piso.svg', ancho: 8, alto: 3 },
  raulo: { archivo: 'raulo.svg', ancho: 26, alto: 59 },
  jota: { archivo: 'jota.svg', ancho: 36, alto: 51 },
  // Misión 3 (Vorterix).
  'jota-publico': { archivo: 'jota-publico.svg', ancho: 20, alto: 51 },
  fat: { archivo: 'fat.svg', ancho: 26, alto: 55 },
  'el-s': { archivo: 'el-s.svg', ancho: 20, alto: 55 },
  yakare: { archivo: 'yakare.svg', ancho: 22, alto: 46 },
  patovica: { archivo: 'patovica.svg', ancho: 26, alto: 50 },
  // Nube, el dueño de Perrier.
  nube: { archivo: 'nube.svg', ancho: 20, alto: 51 },
  // Misión 4: El Peke (Abismal) y el encargado de Mole Club.
  peke: { archivo: 'peke.svg', ancho: 20, alto: 43 },
  'encargado-mole': { archivo: 'encargado-mole.svg', ancho: 22, alto: 44 },
  // Loquillo, el amigo de la plaza.
  loquillo: { archivo: 'loquillo.svg', ancho: 20, alto: 49 },
};

/** Partes de las escenas en SVG que van aparte del fondo (decorados y objetos), con su tamaño en unidades. */
const PIEZAS: Record<string, { archivo: string; ancho: number; alto: number }> = {
  // La parada de colectivo, aparte del fondo.
  'parada-colectivo': { archivo: 'parada-colectivo.svg', ancho: 58, alto: 50 },
  // Las farolas, al borde de la vereda: tapan al jugador cuando pasa por detrás.
  'farola-esquina': { archivo: 'farola-esquina.svg', ancho: 77, alto: 89 },
  'farola-perrier': { archivo: 'farola-perrier.svg', ancho: 22, alto: 89 },
  // El flyer de la pared de Perrier: solo mientras hay misión.
  'flyer-exiliado': { archivo: 'flyer-exiliado.svg', ancho: 39, alto: 40 },
  'farola-vorterix': { archivo: 'farola-vorterix.svg', ancho: 17, alto: 89 },
  // El rollo de cinta sobre la mesa del camarín: desaparece al agarrarlo.
  'cinta-mesa': { archivo: 'cinta-mesa.svg', ancho: 7, alto: 6 },
  // La camioneta de Nube: dos cuadros de ruedas que se alternan mientras anda.
  'camioneta-nube-1': { archivo: 'camioneta-nube-1.svg', ancho: 87, alto: 51 },
  'camioneta-nube-2': { archivo: 'camioneta-nube-2.svg', ancho: 87, alto: 51 },
  // Misión 4: la camioneta y los equipos de Abismal, el flyer del Punk Fest, la alfombra y el
  // cartel de la esquina, y la farola de Mole Club.
  'camioneta-abismal-1': { archivo: 'camioneta-abismal-1.svg', ancho: 87, alto: 51 },
  'camioneta-abismal-2': { archivo: 'camioneta-abismal-2.svg', ancho: 87, alto: 51 },
  'equipos-abismal': { archivo: 'equipos-abismal.svg', ancho: 58, alto: 26 },
  'flyer-punk-fest': { archivo: 'flyer-punk-fest.svg', ancho: 37, alto: 38 },
  'alfombra-enrollada': { archivo: 'alfombra-enrollada.svg', ancho: 28, alto: 9 },
  'cartel-parada': { archivo: 'cartel-parada.svg', ancho: 31, alto: 26 },
  'farola-mole': { archivo: 'farola-mole.svg', ancho: 17, alto: 89 },
  // El cerco de madera del skatepark de la Plaza Mitre: tapa a los skaters.
  'cerco-skate': { archivo: 'cerco-skate.svg', ancho: 132, alto: 12 },
};

/** Fondos de 1280x560 (el SVG ya mide eso). */
const FONDOS: Record<string, string> = {
  'fondo-esquina-el-bunker': 'esquina-el-bunker.svg',
  'fondo-vereda-perrier': 'vereda-perrier.svg',
  'fondo-vereda-perrier-sin-mision': 'vereda-perrier-sin-mision.svg',
  'fondo-salon-perrier-show': 'salon-perrier-show.svg',
  'fondo-vereda-vorterix': 'vereda-vorterix.svg',
  'fondo-vereda-vorterix-sin-mision': 'vereda-vorterix-sin-mision.svg',
  'fondo-vereda-vorterix-despues-del-show': 'vereda-vorterix-despues-del-show.svg',
  'fondo-vorterix-backstage': 'vorterix-backstage.svg',
  'fondo-vorterix-show-avtomata': 'vorterix-show-avtomata.svg',
  'fondo-vorterix-show-kainoas': 'vorterix-show-kainoas.svg',
  // Misión 4.
  'fondo-vereda-vorterix-mision-4': 'vereda-vorterix-mision-4.svg',
  'fondo-vereda-mole-club': 'vereda-mole-club.svg',
  'fondo-mole-club-show': 'mole-club-show.svg',
  // El arranque.
  'fondo-plaza-mitre': 'plaza-mitre.svg',
};

/** Íconos de la interfaz en pixel art, con su tamaño en unidades (se rasterizan a x4). */
const INTERFAZ: Record<string, { archivo: string; ancho: number; alto: number }> = {
  // La lamparita del botón de pistas.
  lamparita: { archivo: 'lamparita.svg', ancho: 10, alto: 11 },
};

/** El mapa (docs/estilo-visual.md, "El mapa"): fondo, candado y vehículos, en unidades (se rasterizan a x4). */
const MAPA: Record<string, { archivo: string; ancho: number; alto: number }> = {
  mapa: { archivo: 'mapa.svg', ancho: 220, alto: 180 },
  'mapa-candado': { archivo: 'candado.svg', ancho: 8, alto: 7 },
  'mapa-colectivo': { archivo: 'colectivo.svg', ancho: 20, alto: 4 },
  'mapa-camioneta-nube': { archivo: 'camioneta-nube.svg', ancho: 11, alto: 4 },
  'mapa-auto-rojo': { archivo: 'auto-rojo.svg', ancho: 7, alto: 3 },
};

/** El tránsito de la calle (data/transito.ts): los dos cuadros de cada vehículo, en unidades (se rasterizan a x4). */
const TRANSITO: Record<string, { archivo: string; ancho: number; alto: number }> = Object.fromEntries(
  VEHICULOS.flatMap((v) =>
    [...v.texturas.izquierda, ...(v.texturas.derecha ?? [])].map((clave) => [
      clave,
      { archivo: `${clave}.svg`, ancho: v.ancho, alto: v.alto },
    ]),
  ),
);

/** El menú de inicio: la silueta de Mar del Plata (320x44 unidades, se rasteriza a x4). */
const INICIO: Record<string, { archivo: string; ancho: number; alto: number }> = {
  skyline: { archivo: 'skyline.svg', ancho: 320, alto: 44 },
};

/** Los íconos del inventario miden 16x16 unidades. */
const LADO_ICONO = 16;

/** Carga de assets de public/assets/, de la partida guardada, y paso a la pantalla de inicio. */
export class Preload extends Phaser.Scene {
  constructor() {
    super('Preload');
  }

  preload() {
    // La letra de las firmas con el fibrón (systems/firmas.ts).
    this.load.json('fibron', 'assets/fuentes/fibron.json');
    for (const [clave, archivo] of Object.entries(FONDOS)) this.load.svg(clave, `assets/escenas/${archivo}`);
    for (const [clave, p] of Object.entries(PIEZAS)) {
      this.load.svg(clave, `assets/escenas/${p.archivo}`, { width: p.ancho * ESCALA, height: p.alto * ESCALA });
    }
    for (const [clave, i] of Object.entries(INTERFAZ)) {
      this.load.svg(clave, `assets/ui/${i.archivo}`, { width: i.ancho * ESCALA, height: i.alto * ESCALA });
    }
    for (const [clave, i] of Object.entries(INICIO)) {
      this.load.svg(clave, `assets/inicio/${i.archivo}`, { width: i.ancho * ESCALA, height: i.alto * ESCALA });
    }
    for (const [clave, t] of Object.entries(TRANSITO)) {
      this.load.svg(clave, `assets/transito/${t.archivo}`, { width: t.ancho * ESCALA, height: t.alto * ESCALA });
    }
    for (const [clave, m] of Object.entries(MAPA)) {
      this.load.svg(clave, `assets/mapa/${m.archivo}`, { width: m.ancho * ESCALA, height: m.alto * ESCALA });
    }
    for (const [clave, s] of Object.entries(SPRITES)) {
      this.load.svg(clave, `assets/sprites/${s.archivo}`, {
        width: s.ancho * ESCALA,
        height: s.alto * ESCALA,
      });
    }
    for (const a of ANIMACIONES) {
      this.load.spritesheet(a.clave, `assets/sprites/anim/${a.clave}.png`, {
        frameWidth: a.ancho * ESCALA,
        frameHeight: a.alto * ESCALA,
      });
    }
    // La gente y los perros (data/gente.ts): el cuadro quieto y la hoja de caminar, del mismo tamaño.
    for (const p of GENTE) {
      this.load.svg(p.textura, `assets/sprites/${p.textura}.svg`, { width: p.ancho * ESCALA, height: p.alto * ESCALA });
      this.load.spritesheet(`${p.textura}-camina`, `assets/sprites/anim/${p.textura}-camina.png`, {
        frameWidth: p.ancho * ESCALA,
        frameHeight: p.alto * ESCALA,
      });
    }
    for (const banda of Object.values(BANDAS)) {
      if (banda.logo) this.load.image(`logo-original-${banda.clave}`, `assets/logos/${banda.logo}`);
    }
    for (const clave of Object.keys(OBJETOS)) {
      this.load.svg(`objeto-${clave}`, `assets/objetos/${clave}.svg`, {
        width: LADO_ICONO * ESCALA,
        height: LADO_ICONO * ESCALA,
      });
    }
  }

  create() {
    this.achicarLogos();
    for (const a of ANIMACIONES) {
      if (this.anims.exists(a.clave)) continue;
      this.anims.create({
        key: a.clave,
        frames: this.anims.generateFrameNumbers(a.clave, { start: 0, end: a.cuadros - 1 }),
        frameRate: a.fps,
        repeat: -1,
      });
    }
    for (const p of GENTE) {
      const clave = `${p.textura}-camina`;
      if (this.anims.exists(clave)) continue;
      this.anims.create({
        key: clave,
        frames: this.anims.generateFrameNumbers(clave, { start: 0, end: 3 }),
        frameRate: 1000 / p.msCuadro,
        repeat: -1,
      });
    }
    iniciarEstado();

    // Solo en desarrollo: ?reiniciar borra el progreso, ?objetos=a,b carga esos objetos
    // en el inventario y ?escena=Clave arranca directo en esa escena.
    const parametros = import.meta.env.DEV ? new URLSearchParams(location.search) : null;
    if (parametros?.has('reiniciar')) reiniciarPartida();
    parametros?.get('objetos')?.split(',').forEach((o) => o && inventario.agregar(o));
    const atajo = parametros?.get('escena');
    this.scene.start(atajo && this.scene.get(atajo) ? atajo : 'Inicio');
  }

  /**
   * Los logos llegan grandes y no son pixel art. Con pixelArt: true, Phaser los achicaría
   * sin suavizar y quedarían serruchados, así que se hace una copia chica una sola vez
   * con el escalado suave del navegador: la textura logo-<banda>, que entra en CAJA_LOGO.
   */
  private achicarLogos() {
    for (const banda of Object.values(BANDAS)) {
      const original = `logo-original-${banda.clave}`;
      if (!this.textures.exists(original)) continue;
      const imagen = this.textures.get(original).getSourceImage() as HTMLImageElement;
      const escala = Math.min(CAJA_LOGO.ancho / imagen.width, CAJA_LOGO.alto / imagen.height);
      const ancho = Math.round(imagen.width * escala);
      const alto = Math.round(imagen.height * escala);
      const lienzo = this.textures.createCanvas(`logo-${banda.clave}`, ancho, alto);
      if (!lienzo) continue;
      const ctx = lienzo.getContext();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(imagen, 0, 0, ancho, alto);
      lienzo.refresh();
      this.textures.remove(original);
    }
  }
}
