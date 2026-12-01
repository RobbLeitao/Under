import { MISION_1 } from './misiones/mision1';
import { MISION_2 } from './misiones/mision2';
import { MISION_3 } from './misiones/mision3';
import { MISION_4 } from './misiones/mision4';
import { PROLOGO } from './misiones/prologo';
import type { Mision, Pista } from './misiones/tipos';

/**
 * Las misiones en el orden en que se juegan. La pista sale de la primera que no está terminada
 * (cada una tiene su lista en `pistas`, en data/misiones/).
 */
export const MISIONES_EN_ORDEN: Mision[] = [PROLOGO, MISION_1, MISION_2, MISION_3, MISION_4];

/** Cuando ya no quedan misiones (docs/diseno.md, Pistas). */
export const PISTA_SIN_PENDIENTES: Pista = {
  paso: 'sin-misiones-pendientes',
  suave: 'Por ahora no hay más. Puedo escuchar las bandas en el Phone.',
  concreta: 'Tocá Phone, abajo a la derecha.',
};

/** Si pasa este tiempo sin que avance nada, la lamparita titila una vez para recordar que existe. */
export const MS_SIN_AVANCE_PARA_TITILAR = 60_000;
