// Motor de efectos: operaciones primitivas sobre el estado, registry de Actions
// y cola de Events que dispara Triggers (sinergias) con orden determinista.

import { getAttachment, getPassive, MONSTER_BY_ID } from '../content/provisional';
import { rollCheck } from '../domain/checks';
import { pick } from '../domain/rng';
import { checkStat } from './modifiers';
import type { CombatState } from '../domain/combat';
import type { ActionDef, Attribute, CheckResult, DomainEvent, StatusDef, TriggerDef, Unit } from '../domain/types';

/** Límite de Events procesados por comando: corta bucles infinitos entre sinergias. */
export const MAX_EVENTS_PER_COMMAND = 256;

export interface EffectContext {
  state: CombatState;
  bearer: Unit;
  target?: Unit;
  check?: CheckResult;
  /** Nombre del Attachment que origina el efecto (para el log). */
  source: string;
}

type HandlerMap = {
  [K in ActionDef['kind']]: (ctx: EffectContext, action: Extract<ActionDef, { kind: K }>) => void;
};

/** Registry de Actions. Un efecto nuevo = un handler nuevo aquí. */
export const ACTION_HANDLERS: HandlerMap = {
  damagePerHit(ctx, a) {
    if (!ctx.target || !ctx.check) return;
    const amount = ctx.check.hits * a.perHit;
    if (amount > 0) dealDamage(ctx.state, ctx.bearer, ctx.target, amount);
  },
  healPerHit(ctx, a) {
    if (!ctx.target || !ctx.check) return;
    const amount = ctx.check.hits * a.perHit;
    if (amount > 0) heal(ctx.state, ctx.bearer, ctx.target, amount);
  },
  applyStatus(ctx, a) {
    if (!ctx.target || !ctx.check || ctx.check.hits < a.minHits || !isAlive(ctx.target)) return;
    // Un mismo estado no se acumula sobre la misma unidad.
    if (ctx.target.statuses.some((s) => s.def.id === a.status.id)) return;
    ctx.target.statuses.push({ def: a.status, sourceUid: ctx.bearer.uid, sourceAttachment: ctx.source });
    emit(ctx.state, { type: 'statusApplied', targetUid: ctx.target.uid, statusId: a.status.id });
  },
  healBearer(ctx, a) {
    if (isAlive(ctx.bearer)) heal(ctx.state, ctx.bearer, ctx.bearer, a.amount);
  },
  healLowestAlly(ctx, a) {
    const allies = ctx.state.units.filter((u) => u.side === ctx.bearer.side && isAlive(u));
    if (allies.length === 0) return;
    const minHp = Math.min(...allies.map((u) => u.hp));
    const target = pick(ctx.state.rng, allies.filter((u) => u.hp === minHp));
    heal(ctx.state, ctx.bearer, target, a.amount);
  },
};

export function runActions(ctx: EffectContext, actions: readonly ActionDef[]): void {
  for (const action of actions) {
    // El cast es seguro: HandlerMap garantiza que el handler de cada kind recibe su tipo.
    (ACTION_HANDLERS[action.kind] as (c: EffectContext, a: ActionDef) => void)(ctx, action);
  }
}

// ---------- Operaciones primitivas ----------

export const isAlive = (u: Unit) => u.hp > 0;

export function emit(state: CombatState, event: DomainEvent): void {
  state.log.push(event);
  state.pending.push(event);
}

/** Estado de Vengeance: el próximo Attack tira el doble de N y se consume. */
export const VENGEANCE: StatusDef = { id: 'vengeance', name: 'Vengeance', duration: 'combat', nextAttackMultiplier: 2 };

/** Check propio de una pasiva (sin objetivo); queda en el log como cualquier Check. */
export function passiveCheck(state: CombatState, unit: Unit, attribute: Attribute, source: string): CheckResult {
  const stat = checkStat(state.units, unit, attribute);
  const check = rollCheck(state.rng, unit.uid, attribute, stat.n, stat.accuracy);
  emit(state, { type: 'checkRolled', check, source });
  return check;
}

/**
 * Inflige daño. `attack` indica que viene del Attack de `source` (topes por Attack de Monster).
 * Orden: tope por Attack (p. ej. Iron Will), reducción de aliados (Ward of Faith), daño, muerte.
 */
export function dealDamage(state: CombatState, source: Unit, target: Unit, amount: number, attack = false): void {
  if (!isAlive(target)) return;
  const tp = getPassive(target.passive);
  if (attack && source.side === 'monster' && tp.monsterAttackCap !== undefined && amount > tp.monsterAttackCap) {
    emit(state, { type: 'damagePrevented', uid: target.uid, amount: amount - tp.monsterAttackCap, source: tp.name });
    amount = tp.monsterAttackCap;
  }
  for (const ward of state.units) {
    if (amount <= 0) break;
    if (ward.side !== target.side || !isAlive(ward)) continue;
    const wp = getPassive(ward.passive);
    if (!wp.wardAllies) continue;
    const check = passiveCheck(state, ward, wp.wardAllies.attribute, wp.name);
    if (check.hits >= wp.wardAllies.tn) {
      const reduced = Math.min(amount, wp.wardAllies.reduce);
      amount -= reduced;
      emit(state, { type: 'damagePrevented', uid: target.uid, amount: reduced, source: wp.name });
    }
  }
  if (amount <= 0) return;
  const dealt = Math.min(amount, target.hp);
  target.hp -= dealt;
  emit(state, { type: 'damageDealt', sourceUid: source.uid, targetUid: target.uid, amount: dealt });
  // Vengeance: si un Monster daña a un Hero, los aliados con la pasiva preparan su próximo Attack.
  if (source.side !== target.side) {
    for (const u of state.units) {
      if (u.side !== target.side || !isAlive(u) || !getPassive(u.passive).vengeance) continue;
      if (u.statuses.some((st) => st.def.id === VENGEANCE.id)) continue;
      u.statuses.push({ def: VENGEANCE, sourceUid: u.uid, sourceAttachment: getPassive(u.passive).name });
      emit(state, { type: 'statusApplied', targetUid: u.uid, statusId: VENGEANCE.id });
    }
  }
  if (target.hp <= 0) {
    const cd = tp.cheatDeath;
    if (cd && passiveCheck(state, target, cd.attribute, tp.name).hits >= cd.tn) {
      target.hp = target.maxHp;
      emit(state, { type: 'deathAverted', uid: target.uid, source: tp.name });
      emit(state, { type: 'healed', sourceUid: target.uid, targetUid: target.uid, amount: target.maxHp });
      return;
    }
    killUnit(state, target);
  }
}

export function heal(state: CombatState, source: Unit, target: Unit, amount: number): void {
  if (!isAlive(target)) return;
  const healed = Math.min(amount, target.maxHp - target.hp);
  if (healed <= 0) return;
  target.hp += healed;
  emit(state, { type: 'healed', sourceUid: source.uid, targetUid: target.uid, amount: healed });
}

function killUnit(state: CombatState, unit: Unit): void {
  emit(state, { type: 'unitDied', uid: unit.uid, side: unit.side });
  // Pasivas de +Max HP a los aliados: dejan de aplicar al morir quien las da.
  const bonus = getPassive(unit.passive).allyMaxHp ?? 0;
  if (bonus > 0) {
    for (const ally of state.units) {
      if (ally.uid === unit.uid || ally.side !== unit.side || !isAlive(ally) || !ally.hpBonus) continue;
      const delta = -Math.min(bonus, ally.hpBonus);
      ally.hpBonus += delta;
      ally.maxHp += delta;
      ally.hp = Math.min(ally.hp, ally.maxHp);
      emit(state, { type: 'maxHpChanged', uid: ally.uid, delta });
    }
  }
  if (unit.side === 'monster') {
    // El Monster muerto otorga XP inmediatamente.
    const xp = MONSTER_BY_ID.get(unit.defId)?.xp ?? 0;
    state.xp += xp;
    emit(state, { type: 'xpGained', amount: xp, fromUid: unit.uid });
  }
  if (unit.attachments.length > 0) {
    // HP 0: Heroes y Monsters pierden todos sus Attachments (sin botín, DESIGN_DECISIONS 2026-12-15).
    const lost = unit.attachments;
    unit.attachments = [];
    emit(state, { type: 'attachmentsLost', uid: unit.uid, attachments: lost });
  }
}

/**
 * Procesa la cola de Events en orden FIFO. Para cada Event, los Triggers se evalúan
 * en orden estable: unidades en orden de estado; en cada una, primero su pasiva
 * y después sus Attachments en orden de equipamiento.
 */
export function flushEvents(state: CombatState): void {
  let processed = 0;
  while (state.pending.length > 0) {
    if (++processed > MAX_EVENTS_PER_COMMAND) {
      throw new Error('Cadena de efectos demasiado larga: posible bucle entre sinergias.');
    }
    const event = state.pending.shift()!;
    for (const unit of state.units) {
      if (!isAlive(unit)) continue;
      const passive = getPassive(unit.passive);
      fireTriggers(state, unit, passive.name, passive.triggers, event);
      for (const attId of unit.attachments) {
        const def = getAttachment(attId);
        fireTriggers(state, unit, def.name, def.triggers, event);
      }
    }
  }
}

function fireTriggers(state: CombatState, bearer: Unit, source: string, triggers: TriggerDef[] | undefined, event: DomainEvent): void {
  for (const trig of triggers ?? []) {
    if (trig.on !== event.type) continue;
    if (trig.filter?.side && (!('side' in event) || event.side !== trig.filter.side)) continue;
    if (!isAlive(bearer)) return;
    runActions({ state, bearer, source }, trig.actions);
  }
}
