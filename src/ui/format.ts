// Textos de UI derivados de Events del dominio.

import type { CombatState } from '../domain/combat';
import type { Attribute, DomainEvent } from '../domain/types';

export const ATTR_LABEL: Record<Attribute, string> = {
  attack: 'Attack',
  skill: 'Skill',
  magic: 'Magic',
  holiness: 'Holiness',
};

export const pct = (p: number) => `${Math.round(p * 100)}%`;
export const num = (x: number) => (Number.isInteger(x) ? String(x) : x.toFixed(1));

export function describeEvent(s: CombatState, e: DomainEvent): string | null {
  const name = (uid: string) => s.units.find((u) => u.uid === uid)?.name ?? uid;
  switch (e.type) {
    case 'roundStarted':
      return `— Ronda ${e.round} —`;
    case 'checkRolled': {
      const c = e.check;
      const target = e.targetUid ? ` → ${name(e.targetUid)}` : '';
      return `${name(c.actorUid)} · ${e.source}${target}: ${ATTR_LABEL[c.attribute]} ${c.n}×${c.accuracy}% = ${c.hits} ${c.hits === 1 ? 'éxito' : 'éxitos'}`;
    }
    case 'damageDealt':
      return `${name(e.targetUid)} recibe ${e.amount} de daño`;
    case 'healed':
      return `${name(e.targetUid)} recupera ${e.amount} HP`;
    case 'statusApplied':
      return `${name(e.targetUid)} queda ${e.statusId === 'marked' ? 'Marked' : e.statusId}`;
    case 'unitDied':
      return `${name(e.uid)} cae`;
    case 'xpGained':
      return `+${e.amount} XP`;
    case 'attachmentsLost':
      return `${name(e.uid)} pierde sus Attachments`;
    case 'combatEnded':
      return e.outcome === 'victory' ? 'Victoria' : 'Derrota';
  }
}
