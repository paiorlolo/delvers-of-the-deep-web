// Resolución de una Crypt (Room) del mapa de descenso (Rodrigo, 2026-12-18).
//
// Cada Crypt tiene N Encounters (el número que muestra el mapa). Al entrar se sortea qué es cada uno
// entre Curses, Traps, Monsters y Treasures, y se resuelven siempre en el orden de GAME_RULES
// (Exploration): Curses una a una, Traps una a una, todos los Monsters juntos en un combate y al
// final los Treasures. Al terminar la Crypt sube el Threat (+1) y se abren las salidas del mapa.
//
// Interpretaciones de trabajo (OPEN_QUESTIONS: Crypts con Encounters aleatorios): cada Encounter sale
// de un tipo al azar con la misma probabilidad; ninguna entidad se repite en la Session; cada
// Encounter se revela (Seen) recién cuando le toca.

import { CURSES, TRAPS, TREASURES } from '../content/encounters';
import { HERO_BY_ID, MONSTERS } from '../content/provisional';
import { derivedStat } from '../engine/modifiers';
import { rollCheck, sumHits } from './checks';
import { nextInt, type RngState } from './rng';
import {
  applyCombat,
  BAG_CAPACITY,
  MAX_PARTY_ATTACHMENTS,
  partyAttachmentCount,
  partyUnits,
  raiseThreat,
  type PartyMember,
  type SessionState,
} from './session';
import { resolveNode } from './descentMap';
import type { CombatState } from './combat';
import type { CheckResult, TrapDef } from './types';

export type EncounterKind = 'curse' | 'trap' | 'monster' | 'treasure';

/** Orden obligatorio de resolución (GAME_RULES: Exploration). */
export const ENCOUNTER_ORDER: readonly EncounterKind[] = ['curse', 'trap', 'monster', 'treasure'];

/** Slots de Attachments por Hero (GAME_RULES: Attachments, capacidad inicial 5). */
export const HERO_SLOTS = 5;

export interface CryptEncounter {
  kind: EncounterKind;
  id: string;
}

/** Resultado del último Check de Curse o Trap, visible hasta seguir. */
export interface CheckOutcome {
  kind: 'curse' | 'trap';
  id: string;
  checks: CheckResult[];
  hits: number;
  tn: number;
  success: boolean;
  /** XP ganado (0 si fracasó). */
  xp: number;
  /** Curse fallida: falta elegir qué Hero la recibe. */
  needsAssign?: boolean;
  /** Hero que recibió la Curse. */
  cursed?: string;
  /** Heroes que murieron por la penalidad de una Trap. */
  dead: string[];
}

export interface CryptState {
  nodeId: string;
  /** Encounters ya ordenados (Curses, Traps, Monsters, Treasures). */
  encounters: CryptEncounter[];
  /** Índice del Encounter actual; los Monsters se resuelven todos juntos en un paso. */
  step: number;
  outcome?: CheckOutcome;
}

export interface EncounterPools {
  curse: readonly { id: string }[];
  trap: readonly { id: string }[];
  monster: readonly { id: string }[];
  treasure: readonly { id: string }[];
}

const DEFAULT_POOLS: EncounterPools = { curse: CURSES, trap: TRAPS, monster: MONSTERS, treasure: TREASURES };

/**
 * Sortea `count` Encounters: para cada uno, un tipo al azar entre los que todavía tienen contenido
 * sin usar en la Session, y una entidad al azar de ese tipo. Devuelve los Encounters ordenados.
 * Si no queda contenido de ningún tipo, salen menos.
 */
export function rollEncounters(
  s: SessionState,
  count: number,
  pools: EncounterPools = DEFAULT_POOLS,
): { rng: RngState; encounters: CryptEncounter[] } {
  const rng = { ...s.rng };
  const used = new Set(s.discovered);
  const left = Object.fromEntries(
    ENCOUNTER_ORDER.map((k) => [k, pools[k].map((e) => e.id).filter((id) => !used.has(id))]),
  ) as Record<EncounterKind, string[]>;
  const picked: CryptEncounter[] = [];
  for (let i = 0; i < count; i++) {
    const kinds = ENCOUNTER_ORDER.filter((k) => left[k].length > 0);
    if (kinds.length === 0) break;
    const kind = kinds[nextInt(rng, 0, kinds.length - 1)]!;
    const id = left[kind].splice(nextInt(rng, 0, left[kind].length - 1), 1)[0]!;
    picked.push({ kind, id });
  }
  const encounters = ENCOUNTER_ORDER.flatMap((k) => picked.filter((e) => e.kind === k));
  return { rng, encounters };
}

/** Encounter actual, o undefined si la Crypt terminó. */
export const currentEncounter = (c: CryptState): CryptEncounter | undefined => c.encounters[c.step];

/** Encounters del paso actual: todos los Monsters juntos, o uno solo de los demás tipos. */
export function stepEncounters(c: CryptState): CryptEncounter[] {
  const cur = currentEncounter(c);
  if (!cur) return [];
  return cur.kind === 'monster' ? c.encounters.filter((e) => e.kind === 'monster') : [cur];
}

/** El paso actual se revela: sus entidades pasan a lo descubierto en la Session (Seen). */
function reveal(s: SessionState): SessionState {
  if (!s.crypt) return s;
  const ids = stepEncounters(s.crypt).map((e) => e.id).filter((id) => !s.discovered.includes(id));
  return ids.length ? { ...s, discovered: [...s.discovered, ...ids] } : s;
}

/**
 * Entra a una Crypt del mapa (el mapa ya está en ese lugar, sin resolver) con `count` Encounters.
 * Si no sale ninguno, la Crypt queda resuelta enseguida.
 */
export function openCrypt(s: SessionState, nodeId: string, count: number, pools?: EncounterPools): SessionState {
  const { rng, encounters } = rollEncounters(s, count, pools);
  return advanceIfDone(reveal({ ...s, rng, crypt: { nodeId, encounters, step: 0 } }));
}

/** Si no quedan Encounters: sube el Threat, se abren las salidas del mapa y se sale de la Crypt. */
function advanceIfDone(s: SessionState): SessionState {
  if (!s.crypt || currentEncounter(s.crypt)) return s;
  const { crypt: _done, ...rest } = s;
  return raiseThreat({ ...rest, map: rest.map && resolveNode(rest.map) });
}

/** Pasa al paso siguiente (los Monsters, todos juntos). */
function nextStep(s: SessionState): SessionState {
  const c = s.crypt!;
  const n = stepEncounters(c).length;
  return advanceIfDone(reveal({ ...s, crypt: { ...c, step: c.step + n, outcome: undefined } }));
}

/** Seguir después de ver el resultado de un Check (una Curse fallida primero tiene que asignarse). */
export function continueCrypt(s: SessionState): SessionState {
  if (!s.crypt?.outcome || s.crypt.outcome.needsAssign) return s;
  return nextStep(s);
}

const rollFor = (s: SessionState, rng: RngState, heroIds: readonly string[], attribute: TrapDef['attribute']): CheckResult[] => {
  const units = partyUnits(s);
  return heroIds.map((id) => {
    const u = units.find((x) => x.defId === id)!;
    const st = derivedStat(units, u, attribute);
    return rollCheck(rng, u.uid, attribute, st.n, st.accuracy);
  });
};

/**
 * Curse (GAME_RULES: Exploration): toda la Party hace un Holiness Check y suma sus éxitos contra el
 * Target Number. Éxito: XP y sin penalidad. Fracaso: hay que asignarla a un Hero (assignCurse).
 */
export function rollCurse(s: SessionState): SessionState {
  const c = s.crypt;
  const cur = c && currentEncounter(c);
  if (!c || c.outcome || cur?.kind !== 'curse') return s;
  const def = CURSES.find((x) => x.id === cur.id)!;
  const rng = { ...s.rng };
  const checks = rollFor(s, rng, s.party.map((m) => m.heroId), 'holiness');
  const hits = sumHits(checks);
  const success = hits >= def.tn;
  const outcome: CheckOutcome = { kind: 'curse', id: def.id, checks, hits, tn: def.tn, success, xp: success ? def.xp : 0, dead: [] };
  if (!success) outcome.needsAssign = true;
  return { ...s, rng, xp: s.xp + outcome.xp, crypt: { ...c, outcome } };
}

/**
 * La Curse fallida pasa a un Hero como Attachment negativo y ocupa un slot. Elige el jugador
 * (interpretación de trabajo). Se asigna aunque el Hero no tenga slots libres (pendiente).
 * Si baja su Max HP, el HP actual no lo supera (mínimo 1).
 */
export function assignCurse(s: SessionState, heroId: string): SessionState {
  const c = s.crypt;
  if (!c?.outcome?.needsAssign || !s.party.some((m) => m.heroId === heroId)) return s;
  const party = s.party.map((m) => (m.heroId === heroId ? { ...m, attachments: [...m.attachments, c.outcome!.id] } : m));
  const next = { ...s, party };
  const units = partyUnits(next);
  return {
    ...next,
    party: party.map((m) => {
      const u = units.find((x) => x.defId === m.heroId)!;
      return { ...m, hp: Math.max(1, Math.min(m.hp, u.maxHp - (u.hpBonus ?? 0))) };
    }),
    crypt: { ...c, outcome: { ...c.outcome, needsAssign: undefined, cursed: heroId } },
  };
}

/** Heroes que pueden participar de una Trap según su restricción de clase. */
export function trapEligible(s: SessionState, trap: TrapDef): string[] {
  return s.party
    .map((m) => m.heroId)
    .filter((id) => {
      const cls = HERO_BY_ID.get(id)!.heroClass;
      if (trap.restriction?.only && !trap.restriction.only.includes(cls)) return false;
      if (trap.restriction?.exclude?.includes(cls)) return false;
      return true;
    });
}

/** Participantes válidos: de 1 a N elegibles (interpretación: "hasta N"); sin elegibles, ninguno. */
export function validTrapParticipants(s: SessionState, trap: TrapDef, heroIds: readonly string[]): boolean {
  const eligible = trapEligible(s, trap);
  if (new Set(heroIds).size !== heroIds.length || heroIds.some((id) => !eligible.includes(id))) return false;
  if (eligible.length === 0) return heroIds.length === 0;
  return heroIds.length >= 1 && heroIds.length <= trap.participants;
}

/**
 * Trap (GAME_RULES: Exploration): los participantes elegidos hacen el Check del atributo y suman sus
 * éxitos contra el Target Number. Éxito: XP. Fracaso: se aplica la penalidad oculta. Sin Heroes
 * elegibles, fracasa sin participantes (interpretación de trabajo). Perder Time no baja de 1 y perder
 * XP no baja de 0 (interpretaciones de trabajo). Los Heroes que llegan a 0 HP mueren y pierden sus
 * Attachments; las habilidades de combate no actúan fuera del combate.
 */
export function rollTrap(s: SessionState, heroIds: readonly string[]): SessionState {
  const c = s.crypt;
  const cur = c && currentEncounter(c);
  if (!c || c.outcome || cur?.kind !== 'trap') return s;
  const def = TRAPS.find((x) => x.id === cur.id)!;
  if (!validTrapParticipants(s, def, heroIds)) return s;
  const rng = { ...s.rng };
  const checks = rollFor(s, rng, heroIds, def.attribute);
  const hits = sumHits(checks);
  const success = heroIds.length > 0 && hits >= def.tn;
  let next: SessionState = { ...s, rng };
  const dead: string[] = [];
  if (success) next = { ...next, xp: next.xp + def.xp };
  else {
    let party: PartyMember[] = next.party.map((m) => ({ ...m }));
    const hits1 = (m: PartyMember, to: 'participants' | 'party') => to === 'party' || heroIds.includes(m.heroId);
    for (const p of def.penalty) {
      switch (p.kind) {
        case 'damage':
          party = party.map((m) => (hits1(m, p.to) ? { ...m, hp: m.hp - p.amount } : m));
          break;
        case 'statPenalty':
          party = party.map((m) =>
            heroIds.includes(m.heroId) ? { ...m, penalties: [...(m.penalties ?? []), { attribute: p.attribute, field: p.field, value: p.value }] } : m,
          );
          break;
        case 'loseTime':
          next = { ...next, time: Math.max(1, next.time - p.amount) };
          break;
        case 'loseXp':
          next = { ...next, xp: Math.max(0, next.xp - p.amount) };
          break;
      }
    }
    for (const m of party) if (m.hp <= 0) dead.push(m.heroId);
    next = { ...next, party: party.filter((m) => m.hp > 0) };
  }
  const outcome: CheckOutcome = { kind: 'trap', id: def.id, checks, hits, tn: def.tn, success, xp: success ? def.xp : 0, dead };
  return { ...next, crypt: { ...c, outcome } };
}

/** La Party murió entera (por una Trap): la partida termina (GAME_RULES: Muerte total). */
export const partyWiped = (s: SessionState): boolean => s.party.length === 0;

/** Combate de los Monsters de la Crypt ganado: XP, bajas y se sigue con los Treasures. */
export function winMonsters(s: SessionState, combat: CombatState): SessionState {
  if (s.crypt && currentEncounter(s.crypt)?.kind !== 'monster') return s;
  return nextStep(applyCombat(s, combat));
}

export type TreasureChoice = { to: 'bank' } | { to: 'bag' } | { to: 'hero'; heroId: string };

/** Por qué no se puede guardar un Treasure en ese destino, o '' si se puede. */
export function treasureBlocker(s: SessionState, choice: TreasureChoice): string {
  if (choice.to === 'bank') return '';
  if (partyAttachmentCount(s) >= MAX_PARTY_ATTACHMENTS) return `La Party ya lleva ${MAX_PARTY_ATTACHMENTS} Attachments.`;
  if (choice.to === 'bag') return s.bag.length >= BAG_CAPACITY ? `La Bag ya tiene ${BAG_CAPACITY}.` : '';
  const m = s.party.find((x) => x.heroId === choice.heroId);
  if (!m) return 'Ese Hero no está en la Party.';
  return m.attachments.length >= HERO_SLOTS ? `No le quedan slots libres (${HERO_SLOTS}).` : '';
}

/**
 * Treasure (Flujo de descenso: Loot Treasures): canjearlo ya por su XP (Bank), o equiparlo a un Hero
 * o guardarlo en la Bag. Equipado, ocupa un slot y cuenta para el tope de Attachments
 * (interpretación de trabajo).
 */
export function takeTreasure(s: SessionState, choice: TreasureChoice): SessionState {
  const c = s.crypt;
  const cur = c && currentEncounter(c);
  if (!c || cur?.kind !== 'treasure' || treasureBlocker(s, choice)) return s;
  const def = TREASURES.find((x) => x.id === cur.id)!;
  let next: SessionState = s;
  if (choice.to === 'bank') next = { ...s, xp: s.xp + def.xp };
  else if (choice.to === 'bag') next = { ...s, bag: [...s.bag, def.id] };
  else next = { ...s, party: s.party.map((m) => (m.heroId === choice.heroId ? { ...m, attachments: [...m.attachments, def.id] } : m)) };
  return nextStep(next);
}
