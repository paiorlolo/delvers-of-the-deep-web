// Motor de efectos: operaciones primitivas sobre el estado, registry de Actions
// y cola de Events que dispara Triggers (sinergias) con orden determinista.

import { getAttachment, getPassive, MONSTER_BY_ID } from '../content/provisional';
import { pick } from '../domain/rng';
import type { CombatState } from '../domain/combat';
import type { ActionDef, CheckResult, DomainEvent, TriggerDef, Unit } from '../domain/types';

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

export function dealDamage(state: CombatState, source: Unit, target: Unit, amount: number): void {
  if (!isAlive(target)) return;
  const dealt = Math.min(amount, target.hp);
  target.hp -= dealt;
  emit(state, { type: 'damageDealt', sourceUid: source.uid, targetUid: target.uid, amount: dealt });
  if (target.hp <= 0) killUnit(state, target);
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
