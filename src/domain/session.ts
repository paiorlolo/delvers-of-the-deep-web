// Estado de Game Session (GAME_RULES: "Session y Hall"). Por ahora solo el inicio:
// un Hero aleatorio de todo el pool con un Attachment aleatorio de su tipo y Time 5.
// Pendientes (OPEN_QUESTIONS): XP inicial, Level, Depth inicial, guardado/reanudación.

import { ATTACHMENTS, HEROES } from '../content/provisional';
import { heroUnit } from './combat';
import { createRng, pick, type RngState } from './rng';
import type { AttachmentDef, AttachmentType, HeroClass, HeroDef, Unit } from './types';

/** Tipo de Attachment inicial de cada clase (GAME_RULES: Session y Hall). */
export const STARTING_TYPE: Record<HeroClass, AttachmentType> = {
  warrior: 'item',
  rogue: 'tactic',
  mage: 'spell',
  cleric: 'prayer',
};

export const STARTING_TIME = 5;
export const MAX_TIME = 9;
/** Capacidad de la Bag compartida (GAME_RULES: Attachments). */
export const BAG_CAPACITY = 3;

export interface PartyMember {
  heroId: string;
  hp: number;
  /** Attachments equipados, en orden de equipamiento. */
  attachments: string[];
}

export interface SessionState {
  seed: number;
  rng: RngState;
  time: number;
  /** XP compartido. XP inicial: pendiente (OPEN_QUESTIONS); provisionalmente 0. */
  xp: number;
  party: PartyMember[];
  bag: string[];
  /** Entidades encontradas en esta Session (candidatas a Seen/Registered en la Bitácora). */
  discovered: string[];
}

/**
 * Nueva partida (GAME_RULES): Hero aleatorio de todo el pool y un Attachment aleatorio
 * del tipo de su clase (Rodrigo, 2026-12-15). Ambos sorteos usan el RNG seedable.
 */
export function createSession(
  seed: number,
  heroes: readonly HeroDef[] = HEROES,
  attachments: readonly AttachmentDef[] = ATTACHMENTS,
): SessionState {
  const rng = createRng(seed);
  const hero = pick(rng, heroes);
  const att = pick(rng, attachments.filter((a) => a.type === STARTING_TYPE[hero.heroClass]));
  const unit = heroUnit(hero.id, [att.id]);
  return {
    seed,
    rng,
    time: STARTING_TIME,
    xp: 0,
    party: [{ heroId: hero.id, hp: unit.maxHp, attachments: [att.id] }],
    bag: [],
    discovered: [hero.id, att.id],
  };
}

/** Unidades runtime de la Party (para mostrarlas con las mismas cartas del combate). */
export function partyUnits(s: SessionState): Unit[] {
  return s.party.map((m) => ({ ...heroUnit(m.heroId, m.attachments), hp: m.hp }));
}
