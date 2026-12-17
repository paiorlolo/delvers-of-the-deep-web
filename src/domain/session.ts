// Estado de Game Session (GAME_RULES: "Session y Hall"). Por ahora solo el inicio:
// un Hero aleatorio de todo el pool con un Attachment aleatorio de su tipo y Time 5.
// XP inicial 30 (Rodrigo, 2026-12-17). Pendientes (OPEN_QUESTIONS): Level, Depth inicial, guardado/reanudación.

import { ATTACHMENTS, HEROES, TEST_ENCOUNTER } from '../content/provisional';
import { stateOf, type Bitacora } from './bitacora';
import { heroUnit, withAllyMaxHp, type CombatState } from './combat';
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
/** XP con el que empieza cada partida (Rodrigo, 2026-12-17). */
export const STARTING_XP = 30;
/** Máximo de Attachments de la Party, sumando Bag y equipados (Rodrigo, 2026-12-17). */
export const MAX_PARTY_ATTACHMENTS = 10;
/** Máximo base de Heroes en la Party (GAME_RULES: Party). */
export const MAX_PARTY_SIZE = 5;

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
  /** XP compartido. Empieza en STARTING_XP. */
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
    xp: STARTING_XP,
    party: [{ heroId: hero.id, hp: unit.maxHp, attachments: [att.id] }],
    bag: [],
    discovered: [hero.id, att.id],
  };
}

/** Unidades runtime de la Party (para mostrarlas con las mismas cartas del combate). */
export function partyUnits(s: SessionState): Unit[] {
  // El HP guardado no incluye bonus de aliados; se suman al armar las unidades.
  return withAllyMaxHp(s.party.map((m) => ({ ...heroUnit(m.heroId, m.attachments), hp: m.hp })));
}

/** Attachments de la Party: equipados por todos los Heroes más los de la Bag. */
export const partyAttachmentCount = (s: SessionState): number =>
  s.bag.length + s.party.reduce((n, m) => n + m.attachments.length, 0);

/**
 * Descubrimientos nuevos: lo que se registraría en la Bitácora si se saliera ahora con éxito,
 * descontando lo que ya está Registered (Rodrigo, 2026-12-17).
 */
export const newDiscoveries = (s: SessionState, b: Bitacora): string[] =>
  s.discovered.filter((id) => stateOf(b, id) !== 'registered');

/** XP que cuesta 1 Time (GAME_RULES: Session y Hall). */
export const TIME_COST_XP = 5;

/**
 * Se puede canjear XP por Time si alcanza el XP y no se está en el máximo.
 * Canjear en Time 9 queda bloqueado mientras no se decida si se pierde (OPEN_QUESTIONS).
 */
export const canBuyTime = (s: SessionState): boolean => s.xp >= TIME_COST_XP && s.time < MAX_TIME;

/** Manivela de la puerta: 5 XP por 1 Time. Sin efecto si no se puede. */
export const buyTime = (s: SessionState): SessionState =>
  canBuyTime(s) ? { ...s, xp: s.xp - TIME_COST_XP, time: s.time + 1 } : s;

/**
 * Descender (provisional, Rodrigo 2026-12-17): mientras no existan Rooms, lleva directo al
 * combate contra el Encounter de prueba. Los Monsters quedan entre lo descubierto en la Session.
 * Costo en Time de descender: pendiente (OPEN_QUESTIONS); por ahora no consume Time.
 */
export function startDescent(s: SessionState, monsters: readonly string[] = TEST_ENCOUNTER): { session: SessionState; monsters: string[] } {
  const discovered = [...s.discovered, ...monsters.filter((id) => !s.discovered.includes(id))];
  return { session: { ...s, discovered }, monsters: [...monsters] };
}

/**
 * Vuelta a la entrada tras ganar (GAME_RULES: Return): suma el XP del combate, retira a los
 * Heroes muertos con sus Attachments y cura por completo a los sobrevivientes.
 */
export function returnFromCombat(s: SessionState, c: CombatState): SessionState {
  const survivors = c.units.filter((u) => u.side === 'hero' && u.hp > 0);
  return {
    ...s,
    xp: s.xp + c.xp,
    // Curados del todo; se guarda el Max HP sin bonus de aliados (partyUnits los vuelve a sumar).
    party: survivors.map((u) => ({ heroId: u.defId, hp: u.maxHp - (u.hpBonus ?? 0), attachments: [...u.attachments] })),
  };
}
