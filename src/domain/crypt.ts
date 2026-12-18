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

import { CURSES, TRAPS, TREASURE_BY_ID, TREASURES } from '../content/encounters';
import { ATTACHMENTS, HERO_BY_ID, MONSTERS } from '../content/provisional';
import { CM_EVENT_IDS, cmEntityId, GENERIC_ZOMBIE, isCmSpawn, undeadId, type CmEventId } from '../content/cryptmaster';
import { derivedStat } from '../engine/modifiers';
import { rollCheck, sumHits } from './checks';
import { nextInt, pick, type RngState } from './rng';
import {
  applyCombat,
  BAG_CAPACITY,
  MAX_PARTY_ATTACHMENTS,
  partyAttachmentCount,
  partyUnits,
  raiseThreat,
  returnToInn,
  type PartyMember,
  type SessionState,
} from './session';
import { resolveNode, retreatNode } from './descentMap';
import type { CombatSetup, CombatState } from './combat';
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

/** Cryptmaster Roll antes de abrir la Crypt: d5 contra el Threat (GAME_RULES: Threat y Cryptmaster Roll). */
export interface CmRoll {
  threat: number;
  /** Resultado del d5; se dispara el evento si es menor o igual al Threat. */
  roll: number;
  event?: CmEventId;
}

/** Dwarven Doors: Attack Check de toda la Party para forzar la puerta. */
export interface GateCheck {
  checks: CheckResult[];
  hits: number;
  tn: number;
  success: boolean;
}

export interface CryptState {
  nodeId: string;
  /** Encounters ya ordenados (Curses, Traps, Monsters, Treasures). */
  encounters: CryptEncounter[];
  /** Índice del Encounter actual; los Monsters se resuelven todos juntos en un paso. */
  step: number;
  outcome?: CheckOutcome;
  /** Cryptmaster Roll de esta Crypt (no hay si el Threat era 0). */
  cmRoll?: CmRoll;
  /** Cryptmaster Event que se aplica a esta Crypt. */
  event?: CmEventId;
  /** El jugador ya vio el aviso del evento. */
  announced?: boolean;
  /** Dwarven Doors: 'pending' hasta forzar la puerta; después, el resultado. */
  gate?: 'pending' | GateCheck;
  /** Hex: Hero sorteado. */
  jinxed?: string;
  /** Entrapment: Hero atrapado elegido antes del combate. */
  entrapped?: string;
  /** Avisos de lo que hizo el Cryptmaster fuera del combate. */
  notices?: string[];
  /** Dungeon Plans ya actuó. */
  plansDone?: boolean;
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

/**
 * El paso actual se revela: sus entidades pasan a lo descubierto en la Session (Seen). Los Monsters
 * que trae un Cryptmaster Event no son entidades de la Bitácora.
 */
function reveal(s: SessionState): SessionState {
  if (!s.crypt || s.crypt.gate === 'pending') return s;
  const ids = stepEncounters(s.crypt).map((e) => e.id).filter((id) => !isCmSpawn(id) && !s.discovered.includes(id));
  return ids.length ? { ...s, discovered: [...s.discovered, ...ids] } : s;
}

/** Cantidad de lados del dado de la Cryptmaster Roll: con Threat 5 de 5 el evento es seguro. */
export const CM_DIE = 5;
/** Onslaught: Encounters que se roban y cuántos se agregan, por prioridad de tipo. */
export const ONSLAUGHT_DRAW = 5;
export const ONSLAUGHT_KEEP = 3;
const ONSLAUGHT_PRIORITY: readonly EncounterKind[] = ['monster', 'curse', 'trap', 'treasure'];

/**
 * Cryptmaster Roll (Rodrigo, 2026-12-18): antes de abrir cada Crypt se tira un d5; con Threat T se
 * dispara un Cryptmaster Event si sale T o menos (T/5). Si se dispara, el Threat vuelve a 0. Con
 * Threat 0 no se tira. `force` fija el evento (pruebas).
 */
export function cryptmasterRoll(s: SessionState, force?: CmEventId): { session: SessionState; roll?: CmRoll } {
  if (force) return { session: { ...s, threat: 0 }, roll: { threat: s.threat, roll: 1, event: force } };
  if (s.threat <= 0) return { session: s };
  const rng = { ...s.rng };
  const roll = nextInt(rng, 1, CM_DIE);
  if (roll > s.threat) return { session: { ...s, rng }, roll: { threat: s.threat, roll } };
  const event = pick(rng, CM_EVENT_IDS);
  return { session: { ...s, rng, threat: 0 }, roll: { threat: s.threat, roll, event } };
}

/**
 * Entra a una Crypt del mapa (el mapa ya está en ese lugar, sin resolver) con `count` Encounters.
 * Antes se hace la Cryptmaster Roll; el evento, si sale, cambia la Crypt (Spoils, Onslaught, Raise
 * from the Dead, Hex, Dwarven Doors). Si no sale ningún Encounter, la Crypt queda resuelta enseguida.
 */
export function openCrypt(s: SessionState, nodeId: string, count: number, pools?: EncounterPools, forceEvent?: CmEventId): SessionState {
  const cm = cryptmasterRoll(s, forceEvent);
  let next = cm.session;
  const event = cm.roll?.event;
  const notices: string[] = [];
  const rolled = rollEncounters(next, count + (event === 'spoils' ? 1 : 0), pools);
  const rng = rolled.rng;
  let encounters = rolled.encounters;
  if (event === 'onslaught') {
    const extra = rollEncounters({ ...next, rng, discovered: [...next.discovered, ...encounters.map((e) => e.id)] }, ONSLAUGHT_DRAW, pools);
    Object.assign(rng, extra.rng);
    const kept = [...extra.encounters]
      .sort((a, b) => ONSLAUGHT_PRIORITY.indexOf(a.kind) - ONSLAUGHT_PRIORITY.indexOf(b.kind))
      .slice(0, ONSLAUGHT_KEEP);
    encounters = sortEncounters([...encounters, ...kept]);
  }
  if (event === 'raise_dead') {
    const fallen = (next.fallen ?? []).filter((id) => !encounters.some((e) => e.id === undeadId(id)));
    const id = fallen.length > 0 ? undeadId(pick(rng, fallen)) : GENERIC_ZOMBIE.id;
    encounters = sortEncounters([...encounters, { kind: 'monster', id }]);
  }
  const crypt: CryptState = { nodeId, encounters, step: 0 };
  if (cm.roll) crypt.cmRoll = cm.roll;
  if (event) {
    crypt.event = event;
    crypt.announced = false;
    // El evento queda visto en la Bitácora (se registra al salir con éxito, como el resto).
    if (!next.discovered.includes(cmEntityId(event))) next = { ...next, discovered: [...next.discovered, cmEntityId(event)] };
  }
  if (event === 'jinx' && next.party.length > 0) {
    crypt.jinxed = pick(rng, next.party).heroId;
    notices.push(`Hex cae sobre ${HERO_BY_ID.get(crypt.jinxed)!.name}.`);
  }
  if (event === 'dwarven_doors') crypt.gate = 'pending';
  if (notices.length) crypt.notices = notices;
  next = { ...next, rng, crypt };
  return advanceIfDone(beginStep(reveal(next)));
}

const sortEncounters = (list: CryptEncounter[]) => ENCOUNTER_ORDER.flatMap((k) => list.filter((e) => e.kind === k));

/** El jugador vio el aviso del Cryptmaster Event. */
export const dismissCmEvent = (s: SessionState): SessionState =>
  s.crypt && s.crypt.announced === false ? { ...s, crypt: { ...s.crypt, announced: true } } : s;

/** Si no quedan Encounters: sube el Threat, se abren las salidas del mapa y se sale de la Crypt. */
function advanceIfDone(s: SessionState): SessionState {
  if (!s.crypt || s.crypt.gate === 'pending' || currentEncounter(s.crypt)) return s;
  const { crypt: _done, ...rest } = s;
  return raiseThreat({ ...rest, map: rest.map && resolveNode(rest.map) });
}

/** Pasa al paso siguiente (los Monsters, todos juntos). */
function nextStep(s: SessionState): SessionState {
  const c = s.crypt!;
  const n = stepEncounters(c).length;
  return advanceIfDone(beginStep(reveal({ ...s, crypt: { ...c, step: c.step + n, outcome: undefined } })));
}

/**
 * Al empezar un paso. Dungeon Plans, al llegar al primer Treasure: el Cryptmaster cambia el Treasure
 * más valioso de la Party (equipado o en la Bag) por el menos valioso que queda en la Crypt; el de la
 * Party se queda en la cripta (interpretación de trabajo).
 */
function beginStep(s: SessionState): SessionState {
  const c = s.crypt;
  if (!c || c.event !== 'dungeon_plans' || c.plansDone || c.gate === 'pending' || currentEncounter(c)?.kind !== 'treasure') return s;
  const xpOf = (id: string) => TREASURE_BY_ID.get(id)?.xp ?? 0;
  const carried = [...s.bag, ...s.party.flatMap((m) => m.attachments)].filter((id) => TREASURE_BY_ID.has(id));
  const left = c.encounters.slice(c.step).filter((e) => e.kind === 'treasure');
  if (carried.length === 0) return { ...s, crypt: { ...c, plansDone: true, notices: [...(c.notices ?? []), 'Dungeon Plans: la Party no lleva Treasures, no hay nada que cambiar.'] } };
  const theirs = carried.reduce((a, b) => (xpOf(b) > xpOf(a) ? b : a));
  const mine = left.reduce((a, b) => (xpOf(b.id) < xpOf(a.id) ? b : a));
  const swap = (list: string[]) => list.map((id) => (id === theirs ? mine.id : id));
  const notice = `Dungeon Plans: el Cryptmaster se queda con ${TREASURE_BY_ID.get(theirs)!.name} y deja ${TREASURE_BY_ID.get(mine.id)!.name} en su lugar.`;
  const next: SessionState = {
    ...s,
    bag: swap(s.bag),
    party: s.party.map((m) => ({ ...m, attachments: swap(m.attachments) })),
    discovered: s.discovered.includes(mine.id) ? s.discovered : [...s.discovered, mine.id],
    crypt: { ...c, plansDone: true, encounters: c.encounters.filter((e) => e !== mine), notices: [...(c.notices ?? []), notice] },
  };
  return advanceIfDone(reveal(next));
}

/**
 * Dwarven Doors: Attack Check de toda la Party contra 3 × Heroes. Con éxito se entra; si falla, al
 * seguir la Party vuelve al Inn y pierde 1 Time (continueCrypt).
 */
export const DOORS_TN_PER_HERO = 3;
export const DOORS_TIME_LOSS = 1;

export function rollDoors(s: SessionState): SessionState {
  const c = s.crypt;
  if (!c || c.gate !== 'pending') return s;
  const rng = { ...s.rng };
  const checks = rollFor(s, rng, s.party.map((m) => m.heroId), 'attack');
  const hits = sumHits(checks);
  const tn = DOORS_TN_PER_HERO * s.party.length;
  return { ...s, rng, crypt: { ...c, gate: { checks, hits, tn, success: hits >= tn } } };
}

/** La puerta no cedió: al seguir, la Party vuelve al Inn. */
export const doorsFailed = (c: CryptState | undefined): boolean => !!c && typeof c.gate === 'object' && !c.gate.success;

/**
 * Vuelta al Inn sin terminar la Crypt (Dwarven Doors fallida o Entrapment): la Crypt se abandona, la
 * Party vuelve al lugar anterior del mapa y se aplica el regreso al Inn. El Threat no sube.
 */
function abandonCrypt(s: SessionState, timeLoss = 0): SessionState {
  const { crypt: _gone, ...rest } = s;
  return returnToInn({ ...rest, time: Math.max(1, rest.time - timeLoss), map: rest.map && retreatNode(rest.map) });
}

/**
 * Seguir después de ver el resultado de un Check (una Curse fallida primero tiene que asignarse).
 * Tras Dwarven Doors: si la puerta cedió se entra a la Crypt; si no, la Party vuelve al Inn.
 */
export function continueCrypt(s: SessionState): SessionState {
  const c = s.crypt;
  if (c && typeof c.gate === 'object') {
    if (!c.gate.success) return abandonCrypt(s, DOORS_TIME_LOSS);
    const { gate: _g, ...open } = c;
    return advanceIfDone(beginStep(reveal({ ...s, crypt: open })));
  }
  if (!c?.outcome || c.outcome.needsAssign) return s;
  return nextStep(s);
}

/** Entrapment: el jugador elige qué Hero queda atrapado (solo con más de un Hero en la Party). */
export function chooseEntrapped(s: SessionState, heroId: string): SessionState {
  const c = s.crypt;
  if (!c || !needsEntrapment(s) || !s.party.some((m) => m.heroId === heroId)) return s;
  return { ...s, crypt: { ...c, entrapped: heroId } };
}

/** Entrapment pide elegir un Hero antes del combate (con un solo Hero no tiene efecto). */
export const needsEntrapment = (s: SessionState): boolean =>
  s.crypt?.event === 'entrapment' && currentEncounter(s.crypt)?.kind === 'monster' && s.party.length > 1;

/**
 * Prepara el combate de los Monsters de la Crypt con su Cryptmaster Event: Equipment (un Item al
 * azar del mazo para cada Monster), King's Hoard (los Treasures de la Crypt repartidos entre los
 * Monsters), Dragon's Strength (un Monster al azar), Hex y Entrapment. Lo que se revela queda Seen.
 */
export function cryptCombat(s: SessionState): { session: SessionState; monsters: string[]; setup: CombatSetup } {
  const c = s.crypt!;
  const monsters = stepEncounters(c).map((e) => e.id);
  const event = c.event;
  if (!event) return { session: s, monsters, setup: {} };
  const rng = { ...s.rng };
  const discovered = [...s.discovered];
  const setup: CombatSetup = { event };
  const attach = (id: string, att: string) => {
    setup.monsterAttachments ??= {};
    (setup.monsterAttachments[id] ??= []).push(att);
    if (!discovered.includes(att)) discovered.push(att);
  };
  if (event === 'equipment') {
    const deck = ATTACHMENTS.filter((a) => a.type === 'item' && !discovered.includes(a.id)).map((a) => a.id);
    for (const id of monsters) if (deck.length > 0) attach(id, deck.splice(nextInt(rng, 0, deck.length - 1), 1)[0]!);
  }
  if (event === 'kings_hoard' && monsters.length > 0) {
    const hoard = c.encounters.filter((e) => e.kind === 'treasure').map((e) => e.id);
    let i = nextInt(rng, 0, monsters.length - 1);
    while (hoard.length > 0) attach(monsters[i++ % monsters.length]!, hoard.splice(nextInt(rng, 0, hoard.length - 1), 1)[0]!);
  }
  if (event === 'dragons_strength' && monsters.length > 0) setup.dragon = pick(rng, monsters);
  if (event === 'jinx' && c.jinxed && s.party.some((m) => m.heroId === c.jinxed)) setup.jinxed = c.jinxed;
  if (event === 'entrapment' && c.entrapped) setup.sidelined = c.entrapped;
  return { session: { ...s, rng, discovered }, monsters, setup };
}

/**
 * Entrapment: cayó el resto de la Party y el Hero atrapado vuelve solo al Inn. Se conserva el XP del
 * combate; la Crypt queda abandonada.
 */
export function escapeEntrapment(s: SessionState, combat: CombatState): SessionState {
  return abandonCrypt(applyCombat(s, combat));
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
  const tn = trapTn(c, def);
  const success = heroIds.length > 0 && hits >= tn;
  // It's a trap!: lo que era para los participantes alcanza a toda la Party.
  const victims = c.event === 'its_a_trap' ? s.party.map((m) => m.heroId) : heroIds;
  let next: SessionState = { ...s, rng };
  const dead: string[] = [];
  if (success) next = { ...next, xp: next.xp + def.xp };
  else {
    let party: PartyMember[] = next.party.map((m) => ({ ...m }));
    const hits1 = (m: PartyMember, to: 'participants' | 'party') => to === 'party' || victims.includes(m.heroId);
    for (const p of def.penalty) {
      switch (p.kind) {
        case 'damage':
          party = party.map((m) => (hits1(m, p.to) ? { ...m, hp: m.hp - p.amount } : m));
          break;
        case 'statPenalty':
          party = party.map((m) =>
            victims.includes(m.heroId) ? { ...m, penalties: [...(m.penalties ?? []), { attribute: p.attribute, field: p.field, value: p.value }] } : m,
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
    // Deadly Snare: cada participante recibe además 2 de daño.
    if (c.event === 'deadly_snare') party = party.map((m) => (heroIds.includes(m.heroId) ? { ...m, hp: m.hp - DEADLY_SNARE_DAMAGE } : m));
    for (const m of party) if (m.hp <= 0) dead.push(m.heroId);
    next = { ...next, party: party.filter((m) => m.hp > 0), ...(dead.length && { fallen: [...(next.fallen ?? []), ...dead] }) };
  }
  const outcome: CheckOutcome = { kind: 'trap', id: def.id, checks, hits, tn, success, xp: success ? def.xp : 0, dead };
  let crypt: CryptState = { ...c, outcome };
  // Reanimation: los Heroes muertos por la Trap se suman a los Monsters de esta Crypt.
  if (c.event === 'reanimation' && dead.length > 0 && next.party.length > 0) {
    const undead = dead.map((id): CryptEncounter => ({ kind: 'monster', id: undeadId(id) }));
    const done = c.encounters.slice(0, c.step + 1);
    crypt = {
      ...crypt,
      encounters: [...done, ...sortEncounters([...c.encounters.slice(c.step + 1), ...undead])],
      notices: [...(c.notices ?? []), `Reanimation: ${dead.map((id) => HERO_BY_ID.get(id)!.name).join(', ')} se levanta como Monster.`],
    };
  }
  return { ...next, crypt };
}

export const DEADLY_SNARE_DAMAGE = 2;
/** Elaborate Trap: las Traps de la Crypt piden 3 éxitos más. */
export const ELABORATE_TRAP_TN = 3;

/** Target Number de una Trap en esta Crypt (Elaborate Trap lo sube). */
export const trapTn = (c: CryptState, def: TrapDef): number => def.tn + (c.event === 'elaborate_trap' ? ELABORATE_TRAP_TN : 0);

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
  if (!c || cur?.kind !== 'treasure') return s;
  // Hidden Treasure: el azar decide en lugar del jugador.
  if (c.event === 'hidden_treasure') {
    const rng = { ...s.rng };
    choice = randomTreasureChoice(s, rng);
    s = { ...s, rng };
  }
  if (treasureBlocker(s, choice)) return s;
  const def = TREASURES.find((x) => x.id === cur.id)!;
  let next: SessionState = s;
  if (choice.to === 'bank') next = { ...s, xp: s.xp + def.xp };
  else if (choice.to === 'bag') next = { ...s, bag: [...s.bag, def.id] };
  else next = { ...s, party: s.party.map((m) => (m.heroId === choice.heroId ? { ...m, attachments: [...m.attachments, def.id] } : m)) };
  return nextStep(next);
}

/**
 * Hidden Treasure: 50 % canjear y 50 % equipar a un Hero al azar con slot libre; si no se puede
 * equipar, a la Bag, y si tampoco, se canjea (interpretación de trabajo).
 */
function randomTreasureChoice(s: SessionState, rng: RngState): TreasureChoice {
  if (nextInt(rng, 0, 1) === 0) return { to: 'bank' };
  const heroes = s.party.filter((m) => !treasureBlocker(s, { to: 'hero', heroId: m.heroId }));
  if (heroes.length > 0) return { to: 'hero', heroId: pick(rng, heroes).heroId };
  return treasureBlocker(s, { to: 'bag' }) ? { to: 'bank' } : { to: 'bag' };
}
