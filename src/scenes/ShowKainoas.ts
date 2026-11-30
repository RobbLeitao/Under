import { SHOW_KAINOAS } from '../data/shows';
import { ShowVorterix } from './ShowVorterix';

/** El cierre de Kainoas con El S de invitado (misión 3, paso 13). Después, la vereda y la despedida. */
export class ShowKainoas extends ShowVorterix {
  constructor() {
    super(SHOW_KAINOAS);
  }
}
