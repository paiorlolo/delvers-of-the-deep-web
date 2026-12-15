// Stats derivados: nunca se mutan los Stats base. Se calculan como base + Modifiers,
// con un desglose (breakdown) que la UI muestra para explicar cada número.

import { getAttachment } from '../content/provisional';
import type { Attribute, Stat, Unit } from '../domain/types';

export interface ModifierLine {
  source: string;
  field: keyof Stat;
  value: number;
}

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
    else accuracy += l.value;
  }
  return {
    n: Math.max(0, n),
    accuracy: Math.min(100, Math.max(0, accuracy)),
    base,
    lines,
  };
}

/** Modifiers propios de la unidad: pasivos de sus Attachments. */
function ownModifiers(unit: Unit, attribute: Attribute): ModifierLine[] {
  const lines: ModifierLine[] = [];
  for (const attId of unit.attachments) {
    const def = getAttachment(attId);
    for (const p of def.passives ?? []) {
      if (p.attribute === attribute) lines.push({ source: def.name, field: p.field, value: p.value });
    }
  }
  return lines;
}

export function derivedStat(unit: Unit, attribute: Attribute): DerivedStat {
  return finalize(unit.base[attribute], ownModifiers(unit, attribute));
}

/**
 * Stat efectivo de un Check concreto: Modifiers del actor + interceptores del objetivo
 * (estados como Marked que modifican los Checks dirigidos a él).
 */
export function checkStat(actor: Unit, attribute: Attribute, target?: Unit): DerivedStat {
  const lines = ownModifiers(actor, attribute);
  if (target) {
    for (const st of target.statuses) {
      const m = st.def.incomingCheckModifier;
      if (m) lines.push({ source: `${st.def.name} (${target.name})`, field: m.field, value: m.value });
    }
  }
  return finalize(actor.base[attribute], lines);
}
