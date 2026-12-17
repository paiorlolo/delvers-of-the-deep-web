// Combate: alternancia Monster/Hero, comandos del jugador y AI provisional.
// Los comandos son puros respecto del estado de entrada: se clona y se devuelve uno nuevo.

import {
  EXTRA_LOADOUT,
  getAttachment,
  HERO_BY_ID,
  MONSTER_BY_ID,
} from '../content/provisional';
import { checkStat } from '../engine/modifiers';
import { emit, flushEvents, isAlive, runActions } from '../engine/resolver';
import { rollCheck } from './checks';
import { createRng, pick, type RngState } from './rng';
import type { Attribute, DomainEvent, Side, TargetKind, Unit } from './types';

export interface CombatState {
  round: number;
  units: Unit[];
  rng: RngState;
  /** XP compartido de la Party. */
  xp: number;
  /** Unidades que ya se activaron esta ronda. */
  acted: string[];
  turn: Side;
  outcome: 'victory' | 'defeat' | null;
  /** Historial completo de Events (para la UI). */
  log: DomainEvent[];
  /** Cola interna de Events pendientes de disparar Triggers. */
  pending: DomainEvent[];
}

export type Command =
  | { type: 'monsterAct' }
  | { type: 'heroAttack'; heroUid: string; targetUid: string }
  | { type: 'heroActivate'; heroUid: string; attachmentId: string; targetUid?: string };

// ---------- Creación ----------

export function createCombat(seed: number, heroIds: string[], monsterIds: string[]): CombatState {
  assertUnique(heroIds, 'Heroes');
  const heroes = heroIds.map((id) => heroUnit(id, [getHeroDef(id).startingAttachment, ...(EXTRA_LOADOUT[id] ?? [])]));
  return createCombatWith(seed, heroes, monsterIds);
}

/** Combate con Heroes ya armados (por ejemplo, la Party de la Session con su HP actual). */
export function createCombatWith(seed: number, heroes: readonly Unit[], monsterIds: string[]): CombatState {
  assertUnique(heroes.map((h) => h.defId), 'Heroes');
  assertUnique(monsterIds, 'Monsters');
  const units: Unit[] = [...heroes.map((h) => structuredClone(h)), ...monsterIds.map(monsterUnit)];
  assertUnique(units.flatMap((u) => u.attachments), 'Attachments');
  const state: CombatState = {
    round: 1, units, rng: createRng(seed), xp: 0, acted: [], turn: 'monster',
    outcome: null, log: [], pending: [],
  };
  emit(state, { type: 'roundStarted', round: 1 });
  flushEvents(state);
  return state;
}

function getHeroDef(id: string) {
  const def = HERO_BY_ID.get(id);
  if (!def) throw new Error(`Hero desconocido: ${id}`);
  return def;
}

/** Instancia runtime de un Hero con HP completo y los Attachments dados. */
export function heroUnit(id: string, attachments: string[]): Unit {
  const def = getHeroDef(id);
  return {
    uid: id, defId: id, side: 'hero', name: def.name, art: def.heroClass,
    maxHp: def.maxHp, hp: def.maxHp, base: structuredClone(def.stats),
    attachments: [...attachments], passive: def.passive, statuses: [], xp: 0,
  };
}

/** Instancia runtime de un Monster: sin Attachments (DESIGN_DECISIONS 2026-12-15). */
export function monsterUnit(id: string): Unit {
  const def = MONSTER_BY_ID.get(id);
  if (!def) throw new Error(`Monster desconocido: ${id}`);
  return {
    uid: id, defId: id, side: 'monster', name: def.name, art: def.art,
    maxHp: def.maxHp, hp: def.maxHp, base: structuredClone(def.stats),
    attachments: [], passive: def.passive, statuses: [], xp: def.xp,
  };
}

/** Regla de diseño: ninguna entidad se repite en la Session. */
function assertUnique(ids: string[], what: string): void {
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) throw new Error(`${what} duplicado: ${id} (las entidades no se repiten)`);
    seen.add(id);
  }
}

// ---------- Consultas ----------

export const getUnit = (s: CombatState, uid: string): Unit => {
  const u = s.units.find((x) => x.uid === uid);
  if (!u) throw new Error(`Unidad desconocida: ${uid}`);
  return u;
};

export const living = (s: CombatState, side: Side) =>
  s.units.filter((u) => u.side === side && isAlive(u));

/** Unidades vivas de un bando que todavía no se activaron esta ronda. */
export const pendingUnits = (s: CombatState, side: Side) =>
  living(s, side).filter((u) => !s.acted.includes(u.uid));

export function legalTargets(s: CombatState, actor: Unit, kind: TargetKind): Unit[] {
  if (kind === 'none') return [];
  const enemySide: Side = actor.side === 'hero' ? 'monster' : 'hero';
  return living(s, kind === 'enemy' ? enemySide : actor.side);
}

/** Próximo Monster en activarse: orden de aparición. */
export const nextMonster = (s: CombatState): Unit | undefined => pendingUnits(s, 'monster')[0];

/**
 * Los Monsters no activan Attachments activables (DESIGN_DECISIONS 2026-12-15): solo atacan.
 * AI provisional (DESIGN_DECISIONS 2026-12-15): atacar al Hero vivo de menor Current HP.
 * Empate: al azar con el RNG del estado (muta `rng`).
 */
export function chooseMonsterTarget(s: CombatState): Unit {
  const heroes = living(s, 'hero');
  const minHp = Math.min(...heroes.map((h) => h.hp));
  return pick(s.rng, heroes.filter((h) => h.hp === minHp));
}

// ---------- Comandos ----------

export function apply(prev: CombatState, cmd: Command): CombatState {
  if (prev.outcome) throw new Error('El combate terminó.');
  const s = structuredClone(prev);
  switch (cmd.type) {
    case 'monsterAct': {
      if (s.turn !== 'monster') throw new Error('No es turno de los Monsters.');
      const monster = nextMonster(s)!;
      const target = chooseMonsterTarget(s);
      resolveAttack(s, monster, target);
      endActivation(s, monster);
      break;
    }
    case 'heroAttack': {
      const hero = requireActiveHero(s, cmd.heroUid);
      const target = requireTarget(s, hero, 'enemy', cmd.targetUid);
      resolveAttack(s, hero, target);
      endActivation(s, hero);
      break;
    }
    case 'heroActivate': {
      const hero = requireActiveHero(s, cmd.heroUid);
      if (!hero.attachments.includes(cmd.attachmentId)) throw new Error('El Hero no tiene ese Attachment.');
      const def = getAttachment(cmd.attachmentId);
      if (!def.activation) throw new Error(`${def.name} no es activable.`);
      const target =
        def.activation.target === 'none'
          ? undefined
          : requireTarget(s, hero, def.activation.target, cmd.targetUid);
      const check = doCheck(s, hero, def.activation.check, target, def.name);
      runActions({ state: s, bearer: hero, target, check, source: def.name }, def.activation.actions);
      flushEvents(s);
      endActivation(s, hero);
      break;
    }
  }
  return s;
}

function requireActiveHero(s: CombatState, uid: string): Unit {
  if (s.turn !== 'hero') throw new Error('No es turno de los Heroes.');
  const hero = getUnit(s, uid);
  if (hero.side !== 'hero' || !isAlive(hero)) throw new Error('Hero inválido.');
  if (s.acted.includes(uid)) throw new Error(`${hero.name} ya se activó esta ronda.`);
  return hero;
}

function requireTarget(s: CombatState, actor: Unit, kind: TargetKind, uid?: string): Unit {
  const t = legalTargets(s, actor, kind).find((u) => u.uid === uid);
  if (!t) throw new Error('Objetivo inválido.');
  return t;
}

function doCheck(s: CombatState, actor: Unit, attribute: Attribute, target: Unit | undefined, source: string) {
  const stat = checkStat(s.units, actor, attribute, target);
  const check = rollCheck(s.rng, actor.uid, attribute, stat.n, stat.accuracy);
  emit(s, { type: 'checkRolled', check, targetUid: target?.uid, source });
  return check;
}

/** Attack: Attack Check contra el objetivo; cada éxito inflige 1 HP de daño. */
function resolveAttack(s: CombatState, actor: Unit, target: Unit): void {
  const check = doCheck(s, actor, 'attack', target, 'Attack');
  runActions({ state: s, bearer: actor, target, check, source: 'Attack' }, [{ kind: 'damagePerHit', perHit: 1 }]);
  flushEvents(s);
}

/**
 * Alternancia: tras una activación pasa al otro bando si le quedan activaciones;
 * si no, sigue el mismo bando; si ninguno tiene, empieza una ronda nueva (con Monster).
 * Las unidades muertas pierden sus activaciones pendientes.
 */
function endActivation(s: CombatState, actor: Unit): void {
  s.acted.push(actor.uid);
  if (living(s, 'monster').length === 0) return finish(s, 'victory');
  if (living(s, 'hero').length === 0) return finish(s, 'defeat');

  const other: Side = actor.side === 'hero' ? 'monster' : 'hero';
  if (pendingUnits(s, other).length > 0) s.turn = other;
  else if (pendingUnits(s, actor.side).length > 0) s.turn = actor.side;
  else {
    s.round += 1;
    s.acted = [];
    s.turn = 'monster';
    emit(s, { type: 'roundStarted', round: s.round });
    flushEvents(s);
  }
}

function finish(s: CombatState, outcome: 'victory' | 'defeat'): void {
  s.outcome = outcome;
  emit(s, { type: 'combatEnded', outcome });
  s.pending = [];
}
