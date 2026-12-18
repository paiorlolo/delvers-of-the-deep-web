// Combate: alternancia Monster/Hero, comandos del jugador y AI provisional.
// Los comandos son puros respecto del estado de entrada: se clona y se devuelve uno nuevo.

import {
  EXTRA_LOADOUT,
  getAttachment,
  getPassive,
  HERO_BY_ID,
  MONSTER_BY_ID,
} from '../content/provisional';
import { undeadHero, type CmEventId } from '../content/cryptmaster';
import { checkStat, derivedStat } from '../engine/modifiers';
import { cmActive, cmSpend, dealDamage, emit, flushEvents, isAlive, passiveCheck, runActions, undeadUnit, VENGEANCE } from '../engine/resolver';
import { expectedHits, rollCheck } from './checks';
import { createRng, pick, type RngState } from './rng';
import type { Attribute, DomainEvent, Side, StatModifierDef, TargetKind, Unit } from './types';

export interface CombatState {
  round: number;
  units: Unit[];
  rng: RngState;
  /** XP compartido de la Party. */
  xp: number;
  /** Unidades que ya se activaron esta ronda. */
  acted: string[];
  /** Hero que tiene que actuar ahora sí o sí (actúa primero o tiene una acción extra). */
  priority: string | null;
  /** Heroes que ya usaron su acción extra esta ronda. */
  extraUsed: string[];
  turn: Side;
  outcome: 'victory' | 'defeat' | null;
  /** Historial completo de Events (para la UI). */
  log: DomainEvent[];
  /** Cola interna de Events pendientes de disparar Triggers. */
  pending: DomainEvent[];
  /** Cryptmaster Event activo en este combate. */
  cm?: CombatCm;
}

/** Cryptmaster Event de la Crypt dentro del combate (GAME_RULES: Cryptmaster Events). */
export interface CombatCm {
  event: CmEventId;
  /** Eventos que ya se agotaron. */
  spent: CmEventId[];
  /** Hex: Hero que tira Skill antes de cada acción. */
  jinxed?: string;
  /** The Dead Live: Monster revivido que ataca al terminar el comando. */
  reviveAct?: string;
}

/** Cómo arranca un combate con un Cryptmaster Event. */
export interface CombatSetup {
  event?: CmEventId;
  /** Hex: uid del Hero sorteado. */
  jinxed?: string;
  /** Entrapment: uid del Hero atrapado. */
  sidelined?: string;
  /** Equipment / King's Hoard: Attachments de cada Monster (por id). */
  monsterAttachments?: Record<string, string[]>;
  /** Dragon's Strength: id del Monster que suma los dados. */
  dragon?: string;
}

/** Dragon's Strength: 2 dados de cada color. */
const DRAGON_DICE = (['green', 'blue', 'red'] as const).map((color) => ({ color, count: 2, source: "Dragon's Strength" }));

export type Command =
  /** `breathTargetUid`: Hero que recibe Breath Weapon, si hay un Cryptmaster Event así. */
  | { type: 'monsterAct'; monsterUid?: string; breathTargetUid?: string }
  | { type: 'heroAttack'; heroUid: string; targetUid: string }
  | { type: 'heroActivate'; heroUid: string; attachmentId: string; targetUid?: string };

// ---------- Creación ----------

export function createCombat(seed: number, heroIds: string[], monsterIds: string[]): CombatState {
  assertUnique(heroIds, 'Heroes');
  const heroes = heroIds.map((id) => heroUnit(id, [getHeroDef(id).startingAttachment, ...(EXTRA_LOADOUT[id] ?? [])]));
  return createCombatWith(seed, withAllyMaxHp(heroes), monsterIds);
}

/** Combate con Heroes ya armados (por ejemplo, la Party de la Session con su HP actual). */
export function createCombatWith(seed: number, heroes: readonly Unit[], monsterIds: string[], setup: CombatSetup = {}): CombatState {
  assertUnique(heroes.map((h) => h.defId), 'Heroes');
  assertUnique(monsterIds, 'Monsters');
  const monsters = monsterIds.map((id) => {
    const m = monsterUnit(id);
    const extra = setup.monsterAttachments?.[id];
    if (extra?.length) m.attachments = [...m.attachments, ...extra];
    if (setup.dragon === id) m.bonusDice = DRAGON_DICE.map((d) => ({ ...d }));
    return m;
  });
  const units: Unit[] = [
    ...heroes.map((h) => ({ ...structuredClone(h), ...(setup.sidelined === h.uid && { sidelined: true }) })),
    ...monsters,
  ];
  assertUnique(units.flatMap((u) => u.attachments), 'Attachments');
  const state: CombatState = {
    round: 1, units, rng: createRng(seed), xp: 0, acted: [], turn: 'monster', priority: null, extraUsed: [],
    outcome: null, log: [], pending: [],
    ...(setup.event && { cm: { event: setup.event, spent: [], ...(setup.jinxed && { jinxed: setup.jinxed }) } }),
  };
  emit(state, { type: 'roundStarted', round: 1 });
  flushEvents(state);
  startRound(state);
  return state;
}

/**
 * Pasivas de +Max HP a los demás (p. ej. Sheltering Hand): se aplican al armar la Party.
 * Recibe Heroes con su Max HP de definición y devuelve copias con el bonus sumado.
 * El HP actual sube lo mismo, sin pasar el nuevo máximo.
 */
export function withAllyMaxHp(heroes: readonly Unit[]): Unit[] {
  return heroes.map((h) => {
    const bonus = heroes
      .filter((o) => o.uid !== h.uid && o.hp > 0)
      .reduce((acc, o) => acc + (getPassive(o.passive).allyMaxHp ?? 0), 0);
    if (bonus === 0 || h.hp <= 0) return h;
    return { ...h, hpBonus: bonus, maxHp: h.maxHp + bonus, hp: Math.min(h.hp + bonus, h.maxHp + bonus) };
  });
}

/**
 * Al empezar una ronda: Traitor (un Hero al azar ataca a otro y gasta su acción); después, si un
 * Hero vivo actúa primero (p. ej. First Flame), le toca a él.
 */
function startRound(s: CombatState): void {
  if (cmActive(s, 'traitor')) {
    const heroes = living(s, 'hero');
    if (heroes.length >= 2) {
      const traitor = pick(s.rng, heroes);
      const others = heroes.filter((h) => h.uid !== traitor.uid);
      const minHp = Math.min(...others.map((h) => h.hp));
      const victim = pick(s.rng, others.filter((h) => h.hp === minHp));
      emit(s, { type: 'cmTriggered', event: 'Traitor', text: 'ataca a su propia Party', uid: traitor.uid });
      resolveAttack(s, traitor, victim);
      s.acted.push(traitor.uid);
      cmSpend(s, 'traitor');
      if (checkOutcome(s)) return;
    }
  }
  const first = living(s, 'hero').find((h) => getPassive(h.passive).actsFirst && !s.acted.includes(h.uid));
  if (first && !s.outcome) {
    s.turn = 'hero';
    s.priority = first.uid;
  }
  tacticsPriority(s);
}

/** Advanced Tactics: cuando les toca a los Heroes, el Cryptmaster sortea cuál actúa. */
function tacticsPriority(s: CombatState): void {
  if (!cmActive(s, 'advanced_tactics') || s.outcome || s.turn !== 'hero' || s.priority) return;
  const pending = pendingUnits(s, 'hero');
  if (pending.length > 0) s.priority = pick(s.rng, pending).uid;
}

/** Termina el combate si un bando quedó sin unidades activas. Devuelve true si terminó. */
function checkOutcome(s: CombatState): boolean {
  if (s.outcome) return true;
  if (living(s, 'monster').length === 0) finish(s, 'victory');
  else if (living(s, 'hero').length === 0) finish(s, 'defeat');
  return s.outcome !== null;
}

function getHeroDef(id: string) {
  const def = HERO_BY_ID.get(id);
  if (!def) throw new Error(`Hero desconocido: ${id}`);
  return def;
}

/**
 * Instancia runtime de un Hero con HP completo y los Attachments dados. El Max HP suma lo que den
 * sus slots (una Curse puede restarlo; mínimo 1). `penalties`: Modifiers de Traps hasta el Inn.
 */
export function heroUnit(id: string, attachments: string[], penalties?: readonly StatModifierDef[]): Unit {
  const def = getHeroDef(id);
  const maxHp = Math.max(1, def.maxHp + attachments.reduce((acc, a) => acc + (getAttachment(a).maxHp ?? 0), 0));
  return {
    uid: id, defId: id, side: 'hero', name: def.name, art: def.heroClass,
    maxHp, hp: maxHp, base: structuredClone(def.stats),
    attachments: [...attachments], passive: def.passive, statuses: [], xp: 0,
    ...(penalties?.length && { penalties: [...penalties] }),
  };
}

/**
 * Instancia runtime de un Monster: sin Attachments (DESIGN_DECISIONS 2026-12-15). Un id `undead:`
 * es un Hero muerto levantado como Monster (Reanimation, Raise from the Dead).
 */
export function monsterUnit(id: string): Unit {
  const heroId = undeadHero(id);
  if (heroId) return undeadUnit(heroId);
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

/** Unidades vivas y en juego de un bando (un Hero atrapado por Entrapment no cuenta). */
export const living = (s: CombatState, side: Side) =>
  s.units.filter((u) => u.side === side && isAlive(u) && !u.sidelined);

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

/** Si un Hero vivo tiene una pasiva como Command, el jugador elige qué Monster actúa. */
export const playerOrdersMonsters = (s: CombatState): boolean =>
  living(s, 'hero').some((h) => getPassive(h.passive).ordersMonsters);

/** Heroes que pueden activarse ahora (si hay prioridad, solo ese). */
export const activatableHeroes = (s: CombatState): Unit[] =>
  s.turn !== 'hero' ? [] : s.priority ? living(s, 'hero').filter((h) => h.uid === s.priority) : pendingUnits(s, 'hero');

/**
 * Por qué un Hero tiene prioridad ahora (para explicarlo en la UI): acción extra (Quickcast), sorteo
 * del Cryptmaster (Advanced Tactics) o pasiva que actúa primero (First Flame).
 */
export function priorityCause(s: CombatState): 'extraAction' | 'tactics' | 'actsFirst' | null {
  if (s.turn !== 'hero' || !s.priority) return null;
  if (s.extraUsed.includes(s.priority)) return 'extraAction';
  if (cmActive(s, 'advanced_tactics')) return 'tactics';
  return 'actsFirst';
}

/**
 * Los Monsters no activan Attachments activables (DESIGN_DECISIONS 2026-12-15): solo atacan.
 * AI provisional (DESIGN_DECISIONS 2026-12-15): atacar al Hero vivo de menor Current HP.
 * Empate: al azar con el RNG del estado (muta `rng`).
 */
export function chooseMonsterTarget(s: CombatState): Unit {
  const heroes = living(s, 'hero');
  // Planned Strike: en la primera ronda el Cryptmaster manda todos los ataques al Hero con más Attack.
  if (s.round === 1 && cmActive(s, 'planned_strike')) {
    const power = (h: Unit) => { const st = derivedStat(s.units, h, 'attack'); return expectedHits(st.n, st.accuracy); };
    const best = Math.max(...heroes.map(power));
    return pick(s.rng, heroes.filter((h) => power(h) === best));
  }
  const minHp = Math.min(...heroes.map((h) => h.hp));
  return pick(s.rng, heroes.filter((h) => h.hp === minHp));
}

/** Breath Weapon: el Monster vivo con más Magic (Expected Hits) tira su Magic; ninguno si nadie tiene. */
export function breathMonster(s: CombatState): Unit | undefined {
  if (!cmActive(s, 'breath_weapon')) return undefined;
  let best: Unit | undefined;
  let bestHits = 0;
  for (const m of living(s, 'monster')) {
    const st = derivedStat(s.units, m, 'magic');
    const h = expectedHits(st.n, st.accuracy);
    if (h > bestHits) { best = m; bestHits = h; }
  }
  return best;
}

/** Antes del próximo ataque de un Monster, el jugador tiene que elegir quién recibe Breath Weapon. */
export const needsBreathTarget = (s: CombatState): boolean =>
  !s.outcome && s.turn === 'monster' && breathMonster(s) !== undefined;

// ---------- Comandos ----------

export function apply(prev: CombatState, cmd: Command): CombatState {
  if (prev.outcome) throw new Error('El combate terminó.');
  const s = structuredClone(prev);
  switch (cmd.type) {
    case 'monsterAct': {
      if (s.turn !== 'monster') throw new Error('No es turno de los Monsters.');
      let monster = nextMonster(s)!;
      if (cmd.monsterUid) {
        if (!playerOrdersMonsters(s)) throw new Error('El orden de los Monsters no lo elige el jugador.');
        const chosen = pendingUnits(s, 'monster').find((m) => m.uid === cmd.monsterUid);
        if (!chosen) throw new Error('Ese Monster no puede actuar.');
        monster = chosen;
      }
      const breather = breathMonster(s);
      if (breather) {
        const victim = living(s, 'hero').find((h) => h.uid === cmd.breathTargetUid);
        if (!victim) throw new Error('Elegí qué Hero recibe Breath Weapon.');
        emit(s, { type: 'cmTriggered', event: 'Breath Weapon', text: 'escupe su aliento', uid: breather.uid });
        const check = doCheck(s, breather, 'magic', victim, 'Breath Weapon');
        if (check.hits > 0) dealDamage(s, breather, victim, check.hits);
        flushEvents(s);
        cmSpend(s, 'breath_weapon');
      }
      if (isAlive(monster) && living(s, 'hero').length > 0) resolveAttack(s, monster, chooseMonsterTarget(s));
      // Tail Strike: el mismo Monster ataca otra vez.
      if (cmActive(s, 'tail_strike') && isAlive(monster) && living(s, 'hero').length > 0) {
        emit(s, { type: 'cmTriggered', event: 'Tail Strike', text: 'ataca otra vez', uid: monster.uid });
        resolveAttack(s, monster, chooseMonsterTarget(s));
        cmSpend(s, 'tail_strike');
      }
      // Insult to Injury: otro Monster al azar ataca también.
      const others = living(s, 'monster').filter((m) => m.uid !== monster.uid);
      if (cmActive(s, 'insult_to_injury') && others.length > 0 && living(s, 'hero').length > 0) {
        const other = pick(s.rng, others);
        emit(s, { type: 'cmTriggered', event: 'Insult to Injury', text: 'ataca también', uid: other.uid });
        resolveAttack(s, other, chooseMonsterTarget(s));
        cmSpend(s, 'insult_to_injury');
      }
      endActivation(s, monster);
      break;
    }
    case 'heroAttack': {
      const hero = requireActiveHero(s, cmd.heroUid);
      const target = requireTarget(s, hero, 'enemy', cmd.targetUid);
      if (hexCheck(s, hero)) {
        endActivation(s, hero);
        break;
      }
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
      if (hexCheck(s, hero)) {
        endActivation(s, hero);
        break;
      }
      const check = doCheck(s, hero, def.activation.check, target, def.name);
      runActions({ state: s, bearer: hero, target, check, source: def.name }, def.activation.actions);
      flushEvents(s);
      // Quickcast: si su acción fue un Spell, actúa otra vez enseguida (una vez por ronda).
      if (def.type === 'spell' && getPassive(hero.passive).extraActionAfterSpell && !s.extraUsed.includes(hero.uid)
        && isAlive(hero) && living(s, 'monster').length > 0) {
        s.extraUsed.push(hero.uid);
        s.priority = hero.uid;
        s.turn = 'hero';
        break;
      }
      endActivation(s, hero);
      break;
    }
  }
  reviveAttack(s);
  return s;
}

/**
 * Hex: antes de cada acción del Hero sorteado, Skill Check contra 3; si falla, recibe 2 de daño.
 * Devuelve true si el Hero cayó (pierde la acción).
 */
function hexCheck(s: CombatState, hero: Unit): boolean {
  if (!cmActive(s, 'jinx') || s.cm?.jinxed !== hero.uid) return false;
  const check = passiveCheck(s, hero, 'skill', 'Hex');
  if (check.hits < HEX_TN) {
    emit(s, { type: 'cmTriggered', event: 'Hex', text: `falla el Skill Check (${check.hits} de ${HEX_TN}) y recibe ${HEX_DAMAGE} de daño`, uid: hero.uid });
    dealDamage(s, hero, hero, HEX_DAMAGE);
  }
  flushEvents(s);
  cmSpend(s, 'jinx');
  return !isAlive(hero);
}

export const HEX_TN = 3;
export const HEX_DAMAGE = 2;

/** The Dead Live: el Monster revivido ataca enseguida, fuera del orden de la ronda. */
function reviveAttack(s: CombatState): void {
  const uid = s.cm?.reviveAct;
  if (!uid) return;
  s.cm!.reviveAct = undefined;
  const m = getUnit(s, uid);
  if (s.outcome || !isAlive(m) || living(s, 'hero').length === 0) return;
  resolveAttack(s, m, chooseMonsterTarget(s));
  checkOutcome(s);
}

function requireActiveHero(s: CombatState, uid: string): Unit {
  if (s.turn !== 'hero') throw new Error('No es turno de los Heroes.');
  const hero = getUnit(s, uid);
  if (hero.side !== 'hero' || !isAlive(hero)) throw new Error('Hero inválido.');
  if (s.priority) {
    if (s.priority !== uid) throw new Error('Ahora tiene que actuar otro Hero.');
    return hero;
  }
  if (s.acted.includes(uid)) throw new Error(`${hero.name} ya se activó esta ronda.`);
  return hero;
}

function requireTarget(s: CombatState, actor: Unit, kind: TargetKind, uid?: string): Unit {
  const t = legalTargets(s, actor, kind).find((u) => u.uid === uid);
  if (!t) throw new Error('Objetivo inválido.');
  return t;
}

/**
 * Check de una acción. Los aliados con `assist` en ese atributo (p. ej. Helping Hand) tiran su
 * propio Check y suman sus éxitos: el resultado devuelto trae el total para resolver la acción.
 */
function doCheck(s: CombatState, actor: Unit, attribute: Attribute, target: Unit | undefined, source: string) {
  const stat = checkStat(s.units, actor, attribute, target);
  const check = rollCheck(s.rng, actor.uid, attribute, stat.n, stat.accuracy);
  emit(s, { type: 'checkRolled', check, targetUid: target?.uid, source });
  let hits = check.hits;
  for (const ally of living(s, actor.side)) {
    const p = getPassive(ally.passive);
    if (ally.uid === actor.uid || p.assist !== attribute) continue;
    const st = checkStat(s.units, ally, attribute, target);
    const help = rollCheck(s.rng, ally.uid, attribute, st.n, st.accuracy);
    emit(s, { type: 'checkRolled', check: help, targetUid: target?.uid, source: p.name });
    hits += help.hits;
  }
  return { ...check, hits };
}

/** Daño de un Attack según los éxitos y la pasiva del atacante (por defecto, 1 por éxito). */
export function attackDamage(actor: Unit, hits: number): number {
  if (hits <= 0) return 0;
  const a = getPassive(actor.passive).attackDamage;
  if (!a) return hits;
  const perHit = (a.perHit ?? 1) + (a.perHitMissingHp ? Math.max(0, actor.maxHp - actor.hp) : 0);
  return hits * perHit + (a.bonusIfHit ?? 0);
}

/** Attack: Attack Check contra el objetivo; cada éxito inflige 1 HP de daño (salvo pasivas). */
function resolveAttack(s: CombatState, actor: Unit, target: Unit): void {
  const check = doCheck(s, actor, 'attack', target, 'Attack');
  // Vengeance se consume con el Attack, haya acertado o no.
  actor.statuses = actor.statuses.filter((st) => st.def.id !== VENGEANCE.id);
  const amount = attackDamage(actor, check.hits);
  if (amount > 0) dealDamage(s, actor, target, amount, true);
  flushEvents(s);
}

/**
 * Alternancia: tras una activación pasa al otro bando si le quedan activaciones;
 * si no, sigue el mismo bando; si ninguno tiene, empieza una ronda nueva (con Monster).
 * Las unidades muertas pierden sus activaciones pendientes.
 */
function endActivation(s: CombatState, actor: Unit): void {
  if (!s.acted.includes(actor.uid)) s.acted.push(actor.uid);
  s.priority = null;
  if (living(s, 'monster').length === 0) return finish(s, 'victory');
  if (living(s, 'hero').length === 0) return finish(s, 'defeat');

  const other: Side = actor.side === 'hero' ? 'monster' : 'hero';
  if (pendingUnits(s, other).length > 0) s.turn = other;
  else if (pendingUnits(s, actor.side).length > 0) s.turn = actor.side;
  else {
    s.round += 1;
    s.acted = [];
    s.extraUsed = [];
    s.turn = 'monster';
    emit(s, { type: 'roundStarted', round: s.round });
    flushEvents(s);
    startRound(s);
    return;
  }
  tacticsPriority(s);
}

function finish(s: CombatState, outcome: 'victory' | 'defeat'): void {
  s.outcome = outcome;
  emit(s, { type: 'combatEnded', outcome });
  s.pending = [];
}
