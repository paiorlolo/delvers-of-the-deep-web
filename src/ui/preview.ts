// Previews analíticos de una acción: nunca mutan el estado ni consumen RNG.

import { getAttachment } from '../content/provisional';
import { chanceAtLeast, expectedHits, hitDistribution } from '../domain/checks';
import type { ActionDef, Attribute, TargetKind, Unit } from '../domain/types';
import { attackDamage } from '../domain/combat';
import { checkStat, type DerivedStat } from '../engine/modifiers';
import { num, pct } from './format';

export type PlannedAction = { kind: 'attack' } | { kind: 'activate'; attachmentId: string };

export interface ActionSpec {
  label: string;
  attribute: Attribute;
  target: TargetKind;
  actions: ActionDef[];
}

export function actionSpec(a: PlannedAction): ActionSpec {
  if (a.kind === 'attack') {
    return { label: 'Attack', attribute: 'attack', target: 'enemy', actions: [{ kind: 'damagePerHit', perHit: 1 }] };
  }
  const def = getAttachment(a.attachmentId);
  if (!def.activation) throw new Error(`${def.name} no es activable`);
  return { label: def.name, attribute: def.activation.check, target: def.activation.target, actions: def.activation.actions };
}

export interface Preview {
  stat: DerivedStat;
  expected: number;
  dist: number[];
  outcome?: { label: string; value: string; badge: string };
}

export function previewAction(units: readonly Unit[], actor: Unit, spec: ActionSpec, target?: Unit): Preview {
  const stat = checkStat(units, actor, spec.attribute, target);
  const dist = hitDistribution(stat.n, stat.accuracy);
  const preview: Preview = { stat, expected: expectedHits(stat.n, stat.accuracy), dist };
  const first = spec.actions[0];
  if (!target || !first) return preview;

  switch (first.kind) {
    case 'damagePerHit': {
      // El Attack puede hacer más daño por éxito según la pasiva del atacante.
      const p = spec.label === 'Attack'
        ? dist.reduce((acc, pk, k) => acc + (attackDamage(actor, k) >= target.hp ? pk : 0), 0)
        : chanceAtLeast(stat.n, stat.accuracy, Math.ceil(target.hp / first.perHit));
      preview.outcome = { label: 'Chance de derribar', value: pct(p), badge: pct(p) };
      break;
    }
    case 'healPerHit': {
      const missing = target.maxHp - target.hp;
      const exp = dist.reduce((acc, pk, k) => acc + pk * Math.min(k * first.perHit, missing), 0);
      preview.outcome = { label: 'Curación esperada', value: `${num(Math.round(exp * 10) / 10)} HP`, badge: `+${num(Math.round(exp * 10) / 10)}` };
      break;
    }
    case 'applyStatus': {
      if (target.statuses.some((s) => s.def.id === first.status.id)) {
        preview.outcome = { label: first.status.name, value: 'ya aplicado', badge: '—' };
      } else {
        const p = chanceAtLeast(stat.n, stat.accuracy, first.minHits);
        preview.outcome = { label: `Chance de ${first.status.name}`, value: pct(p), badge: pct(p) };
      }
      break;
    }
    case 'healBearer':
      break;
  }
  return preview;
}
