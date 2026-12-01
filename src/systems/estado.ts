import { borrar, escribirJSON, leerJSON } from './guardado';
import { inventario } from './inventario';
import type { Condicion } from '../data/misiones/tipos';
import { ESCENA_PROLOGO, MARCA_PROLOGO } from '../data/misiones/prologo';

/** Progreso de la partida, guardado en el dispositivo. */
interface Guardado {
  version: 1;
  /** Marcas de avance de las misiones (ver data/misiones/). */
  marcas: string[];
  inventario: string[];
  /** Lo que se desbloqueó para el Phone: "tema:..." y "figurita:...". */
  recompensas: string[];
  /** Escena donde estaba el jugador, para seguir ahí al volver a jugar. */
  escena?: string;
  /** Firmas con el fibrón: "<escena>:<punto>" → el nombre que se escribió ahí. */
  firmas?: Record<string, string>;
  /** Escenas de lugares donde estuvo el jugador (para el mapa). No es avance de misión. */
  visitados?: string[];
}

const CLAVE = 'partida';

const marcas = new Set<string>();
const recompensas = new Set<string>();
let escena: string | null = null;
const firmas = new Map<string, string>();
const visitados = new Set<string>();

function guardar() {
  const datos: Guardado = {
    version: 1,
    marcas: [...marcas],
    inventario: [...inventario.lista()],
    recompensas: [...recompensas],
    escena: escena ?? undefined,
    firmas: Object.fromEntries(firmas),
    visitados: [...visitados],
  };
  escribirJSON(CLAVE, datos);
}

/** Carga la partida guardada y empieza a guardar cada cambio del inventario. Se llama una vez. */
export function iniciarEstado() {
  const datos = leerJSON<Guardado>(CLAVE);
  if (datos?.version === 1) {
    datos.marcas.forEach((m) => marcas.add(m));
    datos.recompensas.forEach((r) => recompensas.add(r));
    inventario.cargar(datos.inventario);
    escena = datos.escena ?? null;
    for (const [clave, nombre] of Object.entries(datos.firmas ?? {})) firmas.set(clave, nombre);
    (datos.visitados ?? []).forEach((v) => visitados.add(v));
    // Una partida de antes de la Plaza Mitre, con avance en la misión 1 o más (o que quedó en
    // otro lugar): el prólogo cuenta como cumplido y la salida de la plaza queda abierta.
    const avance = datos.marcas.some((m) => m !== MARCA_NOVEDADES && !m.startsWith('prologo'));
    if (!marcas.has(MARCA_PROLOGO) && (avance || (escena && escena !== ESCENA_PROLOGO))) {
      marcas.add(MARCA_PROLOGO);
      guardar();
    }
  }
  inventario.on('cambio', guardar);
}

/** Borra el progreso, las firmas y los lugares visitados (no el nombre del jugador). */
export function reiniciarPartida() {
  marcas.clear();
  firmas.clear();
  visitados.clear();
  recompensas.clear();
  escena = null;
  inventario.cargar([]);
  borrar(CLAVE);
}

/** Escena donde quedó el jugador la última vez, o null si todavía no jugó. */
export function escenaGuardada(): string | null {
  return escena;
}

export function guardarEscena(clave: string) {
  if (escena === clave) return;
  escena = clave;
  guardar();
}

/** Anota que el jugador estuvo en esa escena (para los lugares del mapa). */
export function marcarVisita(clave: string) {
  if (visitados.has(clave)) return;
  visitados.add(clave);
  guardar();
}

export function visitado(clave: string) {
  return visitados.has(clave);
}

/** El nombre que se firmó en esa superficie ("<escena>:<punto>"), o null si todavía no se firmó. */
export function firmaEn(clave: string): string | null {
  return firmas.get(clave) ?? null;
}

/** Guarda una firma. No es avance de misión: no cuenta para las pistas. */
export function guardarFirma(clave: string, nombre: string) {
  firmas.set(clave, nombre);
  guardar();
}

export function tieneMarca(marca: string) {
  return marcas.has(marca);
}

export function marcar(marca: string) {
  if (marcas.has(marca)) return;
  marcas.add(marca);
  guardar();
}

export function tieneRecompensa(clave: string) {
  return recompensas.has(clave);
}

/** Claves de las recompensas de un tipo: listaRecompensas('tema') → ['orate-psicopata']. */
export function listaRecompensas(tipo: 'tema' | 'figurita'): string[] {
  const prefijo = `${tipo}:`;
  return [...recompensas].filter((r) => r.startsWith(prefijo)).map((r) => r.slice(prefijo.length));
}

export function darRecompensa(clave: string) {
  if (recompensas.has(clave)) return;
  recompensas.add(clave);
  marcas.add(MARCA_NOVEDADES);
  guardar();
}

/** Hay recompensas que el jugador todavía no vio en el Phone. */
const MARCA_NOVEDADES = 'novedades-phone';

export function hayNovedades() {
  return marcas.has(MARCA_NOVEDADES);
}

export function novedadesVistas() {
  if (marcas.delete(MARCA_NOVEDADES)) guardar();
}

/**
 * Resumen del avance: las marcas (salvo la de novedades del Phone, que no es avance) y lo que hay
 * en el inventario. Cambia cuando aparece una marca nueva o cambia el inventario.
 */
export function firmaAvance(): string {
  const lista = [...marcas].filter((m) => m !== MARCA_NOVEDADES).sort();
  return `${lista.join(',')}|${[...inventario.lista()].sort().join(',')}`;
}

export function cumple(condicion: Condicion | undefined): boolean {
  if (!condicion) return true;
  return (
    (condicion.con ?? []).every((m) => marcas.has(m)) &&
    (condicion.sin ?? []).every((m) => !marcas.has(m)) &&
    (condicion.tiene ?? []).every((o) => inventario.tiene(o))
  );
}
