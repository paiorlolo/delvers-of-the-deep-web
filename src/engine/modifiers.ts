// Stats derivados: nunca se mutan los Stats base. Se calculan como base + Modifiers,
// con un desglose (breakdown) que la UI muestra para explicar cada número.
//
// Fuentes de Modifiers, en orden:
//  1. Pasivos de Attachments del portador.
//  2. Auras de pasivas de aliados vivos (p. ej. Bone Rattle).
//  3. (solo en un Check concreto) pasivas condicionales del actor según el objetivo.
//  4. (solo en un Check concreto) modifiers entrantes del objetivo: pasiva y estados.

import { getAttachment, getPassive } from '../content/provisional';
import { DICE_ACCURACY, type Attribute, type DiceModifierDef, type Stat, type TargetCondition, type Unit } from '../domain/types';

/**
 * Línea de Modifier. `n` y `accuracy` suman; `dice` agrega `value` intentos con Accuracy `diceAccuracy`
 * (conversión de dados de color, Rodrigo 2026-12-17); `mult` multiplica la N final.
 */
export interface ModifierLine {
  source: string;
  field: keyof Stat | 'dice' | 'mult';
  value: number;
  diceAccuracy?: number;
}

/** Redondeo al múltiplo de 5 más cercano. */
const round5 = (x: number) => 5 * Math.round(x / 5);

export interface DerivedStat extends Stat {
  base: Stat;
  lines: ModifierLine[];
}

/** Clamp aprobado para el prototipo: Accuracy en 0–100 %. N con piso en 0 (propuesta técnica). */
function finalize(base: Stat, lines: ModifierLine[]): DerivedStat {
  let n = base.n;
  let accuracy = base.accuracy;
  for (const l of lines) {
    if (l.field === 'n') n += l.value;
    else if (l.field === 'accuracy') accuracy += l.value;
  }
  n = Math.max(0, n);
  accuracy = Math.min(100, Math.max(0, accuracy));
  // Dados de color: Checks = suma de intentos; Accuracy = promedio ponderado redondeado a 5 %.
  const dice = lines.filter((l) => l.field === 'dice' && l.value > 0);
  if (dice.length > 0) {
    const extra = dice.reduce((k, l) => k + l.value, 0);
    const weighted = accuracy * n + dice.reduce((acc, l) => acc + l.value * (l.diceAccuracy ?? 0), 0);
    n += extra;
    accuracy = Math.min(100, Math.max(0, round5(weighted / n)));
  }
  for (const l of lines) if (l.field === 'mult') n *= l.value;
  return { n, accuracy, base, lines };
}

const DICE_LABEL = { green: 'verde', blue: 'azul', red: 'rojo' } as const;

/** Cantidad de dados que `bearer` da a `recipient` según la definición, o 0 si no aplica. */
function diceCount(units: readonly Unit[], bearer: Unit, recipient: Unit, d: DiceModifierDef): number {
  const self = bearer.uid === recipient.uid;
  if (d.scope === 'self' && !self) return 0;
  if (d.scope === 'others' && self) return 0;
  const allies = units.filter((u) => u.side === bearer.side && u.hp > 0);
  if (d.condition === 'alone' && allies.some((u) => u.uid !== bearer.uid)) return 0;
  switch (d.per) {
    case undefined:
      return d.count;
    case 'missingHp':
      return d.count * Math.max(0, recipient.maxHp - recipient.hp);
    case 'items':
      return d.count * bearer.attachments.filter((id) => getAttachment(id).type === 'item').length;
    case 'otherMages':
      return d.count * allies.filter((u) => u.uid !== bearer.uid && u.side === 'hero' && u.art === 'mage').length;
  }
}

function diceLines(units: readonly Unit[], unit: Unit, attribute: Attribute): ModifierLine[] {
  const lines: ModifierLine[] = [];
  for (const bearer of units) {
    if (bearer.side !== unit.side || bearer.hp <= 0) continue;
    const passive = getPassive(bearer.passive);
    for (const d of passive.dice ?? []) {
      if (!appliesTo(d, attribute)) continue;
      const count = diceCount(units, bearer, unit, d);
      if (count <= 0) continue;
      const who = bearer.uid === unit.uid ? passive.name : `${passive.name} (${bearer.name})`;
      lines.push({ source: `${who} · dado ${DICE_LABEL[d.color]}`, field: 'dice', value: count, diceAccuracy: DICE_ACCURACY[d.color] });
    }
  }
  // Dados propios de la unidad (p. ej. Dragon's Strength), en todas sus tiradas.
  for (const d of unit.bonusDice ?? []) {
    if (d.count > 0) lines.push({ source: `${d.source} · dado ${DICE_LABEL[d.color]}`, field: 'dice', value: d.count, diceAccuracy: DICE_ACCURACY[d.color] });
  }
  return lines;
}

/** Texto corto de una línea de Modifier para tooltips y previews. */
export function describeLine(l: ModifierLine): string {
  switch (l.field) {
    case 'n':
      return `${l.value > 0 ? '+' : ''}${l.value} N · ${l.source}`;
    case 'accuracy':
      return `${l.value > 0 ? '+' : ''}${l.value}% · ${l.source}`;
    case 'dice':
      return `+${l.value} × ${l.diceAccuracy}% · ${l.source}`;
    case 'mult':
      return `×${l.value} N · ${l.source}`;
  }
}

const appliesTo = (m: { attribute?: Attribute }, attribute: Attribute) => !m.attribute || m.attribute === attribute;

/** Modifiers que no dependen del objetivo: Attachments propios y auras de aliados vivos. */
function standingModifiers(units: readonly Unit[], unit: Unit, attribute: Attribute): ModifierLine[] {
  const lines: ModifierLine[] = [];
  for (const attId of unit.attachments) {
    const def = getAttachment(attId);
    for (const p of def.passives ?? []) {
      if (p.attribute === attribute) lines.push({ source: def.name, field: p.field, value: p.value });
    }
  }
  for (const p of unit.penalties ?? []) {
    if (p.attribute === attribute) lines.push({ source: 'Trap (hasta el Inn)', field: p.field, value: p.value });
  }
  for (const ally of units) {
    if (ally.uid === unit.uid || ally.side !== unit.side || ally.hp <= 0) continue;
    const passive = getPassive(ally.passive);
    for (const a of passive.aura ?? []) {
      if (appliesTo(a, attribute)) lines.push({ source: `${passive.name} (${ally.name})`, field: a.field, value: a.value });
    }
  }
  lines.push(...diceLines(units, unit, attribute));
  return lines;
}

export function derivedStat(units: readonly Unit[], unit: Unit, attribute: Attribute): DerivedStat {
  return finalize(unit.base[attribute], standingModifiers(units, unit, attribute));
}

export function meetsCondition(target: Unit, condition: TargetCondition): boolean {
  switch (condition) {
    case 'damaged':
      return target.hp < target.maxHp;
    case 'hasStatus':
      return target.statuses.length > 0;
  }
}

/** Stat efectivo de un Check concreto contra un objetivo. */
export function checkStat(units: readonly Unit[], actor: Unit, attribute: Attribute, target?: Unit): DerivedStat {
  const lines = standingModifiers(units, actor, attribute);
  if (target) {
    const own = getPassive(actor.passive);
    for (const m of own.outgoing ?? []) {
      if (appliesTo(m, attribute) && meetsCondition(target, m.condition)) {
        lines.push({ source: own.name, field: m.field, value: m.value });
      }
    }
    const theirs = getPassive(target.passive);
    for (const m of theirs.incoming ?? []) {
      if (appliesTo(m, attribute)) lines.push({ source: `${theirs.name} (${target.name})`, field: m.field, value: m.value });
    }
    for (const st of target.statuses) {
      const m = st.def.incomingCheckModifier;
      if (m) lines.push({ source: `${st.def.name} (${target.name})`, field: m.field, value: m.value });
    }
  }
  if (attribute === 'attack') {
    for (const st of actor.statuses) {
      if (st.def.nextAttackMultiplier) lines.push({ source: st.def.name, field: 'mult', value: st.def.nextAttackMultiplier });
    }
  }
  return finalize(actor.base[attribute], lines);
}
