// Bitácora (GAME_RULES: "Bitácora"): progreso permanente, separado del estado de Session.
// Tres estados por entidad: Unknown (?), Seen (silueta) y Registered (visible). Nunca retroceden.

import { CURSES, TRAPS, TREASURES } from '../content/encounters';
import { CM_EVENTS } from '../content/cryptmaster';
import { ATTACHMENTS, HEROES, MONSTERS } from '../content/provisional';

/** Una pestaña por tipo. Las habilidades pasivas no tienen pestaña propia. */
export const BITACORA_CATEGORIES = ['hero', 'item', 'tactic', 'spell', 'prayer', 'monster', 'trap', 'curse', 'treasure', 'event'] as const;
export type BitacoraCategory = (typeof BITACORA_CATEGORIES)[number];

export type EntryState = 'unknown' | 'seen' | 'registered';

export interface Bitacora {
  version: 1;
  /** Entradas conocidas por ID estable de contenido. Ausente = Unknown. */
  entries: Record<string, Exclude<EntryState, 'unknown'>>;
}

export interface CatalogEntry {
  id: string;
  name: string;
  category: BitacoraCategory;
}

export const emptyBitacora = (): Bitacora => ({ version: 1, entries: {} });

/** Todas las entidades existentes, agrupadas por pestaña y en orden de contenido. */
export function catalog(): Record<BitacoraCategory, CatalogEntry[]> {
  const out = Object.fromEntries(BITACORA_CATEGORIES.map((c) => [c, [] as CatalogEntry[]])) as Record<BitacoraCategory, CatalogEntry[]>;
  for (const h of HEROES) out.hero.push({ id: h.id, name: h.name, category: 'hero' });
  for (const a of ATTACHMENTS) out[a.type].push({ id: a.id, name: a.name, category: a.type });
  for (const m of MONSTERS) out.monster.push({ id: m.id, name: m.name, category: 'monster' });
  for (const t of TRAPS) out.trap.push({ id: t.id, name: t.name, category: 'trap' });
  for (const c of CURSES) out.curse.push({ id: c.id, name: c.name, category: 'curse' });
  for (const t of TREASURES) out.treasure.push({ id: t.id, name: t.name, category: 'treasure' });
  for (const ev of CM_EVENTS) out.event.push({ id: ev.entityId, name: ev.name, category: 'event' });
  return out;
}

/**
 * Debug (Rodrigo, 2026-12-17): vista con todas las entidades registradas. Es solo una vista:
 * no se guarda ni toca el progreso real, así que al apagarla todo vuelve a su estado anterior.
 */
export function revealedBitacora(): Bitacora {
  const ids = BITACORA_CATEGORIES.flatMap((c) => catalog()[c].map((e) => e.id));
  return { version: 1, entries: Object.fromEntries(ids.map((id) => [id, 'registered' as const])) };
}

export const stateOf = (b: Bitacora, id: string): EntryState => b.entries[id] ?? 'unknown';

const RANK: Record<EntryState, number> = { unknown: 0, seen: 1, registered: 2 };

function raise(b: Bitacora, ids: readonly string[], to: Exclude<EntryState, 'unknown'>): Bitacora {
  const entries = { ...b.entries };
  for (const id of ids) if (RANK[to] > RANK[entries[id] ?? 'unknown']) entries[id] = to;
  return { ...b, entries };
}

/** Marca como Seen (silueta). No baja a quien ya está Registered. */
export const markSeen = (b: Bitacora, ids: readonly string[]) => raise(b, ids, 'seen');

/** Registra (contenido visible). Solo tras extracción exitosa (GAME_RULES). */
export const markRegistered = (b: Bitacora, ids: readonly string[]) => raise(b, ids, 'registered');

/** Lee una Bitácora guardada; ante datos inválidos o de otra versión devuelve una vacía. */
export function parseBitacora(raw: unknown): Bitacora {
  if (!raw || typeof raw !== 'object') return emptyBitacora();
  const r = raw as Partial<Bitacora>;
  if (r.version !== 1 || !r.entries || typeof r.entries !== 'object') return emptyBitacora();
  const entries: Bitacora['entries'] = {};
  for (const [id, st] of Object.entries(r.entries)) if (st === 'seen' || st === 'registered') entries[id] = st;
  return { version: 1, entries };
}
