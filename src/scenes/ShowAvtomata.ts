import { SHOW_AVTOMATA } from '../data/shows';
import { ShowVorterix } from './ShowVorterix';

/** La apertura de Avtomata (misión 3, paso 5): El S canta y, al terminar, se pasa al backstage. */
export class ShowAvtomata extends ShowVorterix {
  constructor() {
    super(SHOW_AVTOMATA);
  }
}
