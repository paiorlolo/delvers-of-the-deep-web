// Persistencia local versionada del progreso permanente (Bitácora).
// El estado de Session no se guarda: la política de reanudación está pendiente (OPEN_QUESTIONS).

import { emptyBitacora, parseBitacora, type Bitacora } from '../domain/bitacora';

const BITACORA_KEY = 'delvers.bitacora.v1';

type Store = Pick<Storage, 'getItem' | 'setItem'>;

const defaultStore = (): Store | undefined => (typeof localStorage === 'undefined' ? undefined : localStorage);

export function loadBitacora(store = defaultStore()): Bitacora {
  try {
    const raw = store?.getItem(BITACORA_KEY);
    return raw ? parseBitacora(JSON.parse(raw)) : emptyBitacora();
  } catch {
    return emptyBitacora();
  }
}

export function saveBitacora(b: Bitacora, store = defaultStore()): void {
  try {
    store?.setItem(BITACORA_KEY, JSON.stringify(b));
  } catch {
    // Sin almacenamiento disponible: el progreso dura lo que dura la pestaña.
  }
}
