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

const STATUS_LABEL: Record<string, string> = { marked: 'Marked', vengeance: 'en Vengeance (próximo Attack: doble N)' };

/** Fragmento de una línea del registro: texto plano o el nombre de una unidad. */
export type LogPart = string | { uid: string; name: string };

/** Línea del registro en fragmentos, para resaltar los nombres de las entidades. */
export function describeEventParts(s: CombatState, e: DomainEvent): LogPart[] | null {
  const name = (uid: string): LogPart => ({ uid, name: s.units.find((u) => u.uid === uid)?.name ?? uid });
  switch (e.type) {
    case 'roundStarted':
      return [`— Ronda ${e.round} —`];
    case 'checkRolled': {
      const c = e.check;
      const target = e.targetUid ? [' → ', name(e.targetUid)] : [];
      return [name(c.actorUid), ` · ${e.source}`, ...target, `: ${ATTR_LABEL[c.attribute]} ${c.n}×${c.accuracy}% = ${c.hits} ${c.hits === 1 ? 'éxito' : 'éxitos'}`];
    }
    case 'damageDealt':
      return [name(e.targetUid), ` recibe ${e.amount} de daño`];
    case 'healed':
      return [name(e.targetUid), ` recupera ${e.amount} HP`];
    case 'statusApplied':
      return [name(e.targetUid), ` queda ${STATUS_LABEL[e.statusId] ?? e.statusId}`];
    case 'maxHpChanged':
      return [name(e.uid), ` ${e.delta > 0 ? 'gana' : 'pierde'} ${Math.abs(e.delta)} de Max HP`];
    case 'deathAverted':
      return [`${e.source}: `, name(e.uid), ' no cae y recupera todo su HP'];
    case 'damagePrevented':
      return [`${e.source}: `, name(e.uid), ` evita ${e.amount} de daño`];
    case 'unitDied':
      return [name(e.uid), ' cae'];
    case 'xpGained':
      return [`+${e.amount} XP`];
    case 'attachmentsLost':
      return [name(e.uid), ' pierde sus Attachments'];
    case 'combatEnded':
      return [e.outcome === 'victory' ? 'Victoria' : 'Derrota'];
    case 'cmTriggered':
      return [`Cryptmaster · ${e.event}: `, ...(e.uid ? [name(e.uid), ' '] : []), e.text];
    case 'unitSpawned':
      return [name(e.unit.uid), ' entra al combate del lado de los Monsters'];
  }
}

export function describeEvent(s: CombatState, e: DomainEvent): string | null {
  const parts = describeEventParts(s, e);
  return parts && parts.map((p) => (typeof p === 'string' ? p : p.name)).join('');
}
