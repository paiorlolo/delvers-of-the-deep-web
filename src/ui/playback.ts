// Reproducción paso a paso de los Events de un comando (pedido de Rodrigo, 2026-12-15):
// el dominio resuelve todo de una vez; la UI muestra un estado proyectado que avanza
// Event por Event, con pausas para que se entienda quién hace qué y con qué resultado.

import type { CombatState } from '../domain/combat';
import type { DomainEvent } from '../domain/types';

/** Pausa entre tokens de un Check (la animación de CheckDisplay usa el mismo valor). */
export const TOKEN_MS = 380;

export interface Playback {
  /** Estado antes del comando. */
  base: CombatState;
  /** Events generados por el comando, en orden. */
  events: DomainEvent[];
  /** Cantidad de Events ya mostrados. */
  cursor: number;
}

/** Cuánto se espera después de mostrar un Event antes de mostrar el siguiente. */
export function holdAfter(e: DomainEvent): number {
  switch (e.type) {
    case 'checkRolled':
      return 450 + e.check.rolls.length * TOKEN_MS + 650;
    case 'damageDealt':
    case 'healed':
    case 'statusApplied':
    case 'maxHpChanged':
    case 'deathAverted':
    case 'damagePrevented':
      return 950;
    case 'unitDied':
      return 1000;
    case 'xpGained':
    case 'attachmentsLost':
      return 750;
    case 'roundStarted':
      return 1200;
    case 'combatEnded':
      return 300;
    case 'cmTriggered':
      return 1300;
    case 'unitSpawned':
      return 1000;
  }
}

/**
 * Estado que ve el jugador: el estado previo con los primeros `cursor` Events aplicados.
 * `final` aporta lo que los Events no describen por completo (definición de estados).
 */
export function project(p: Playback, final: CombatState): CombatState {
  const s = structuredClone(p.base);
  for (const e of p.events.slice(0, p.cursor)) {
    s.log.push(e);
    const unit = (uid: string) => s.units.find((u) => u.uid === uid);
    switch (e.type) {
      case 'damageDealt': {
        const u = unit(e.targetUid);
        if (u) u.hp = Math.max(0, u.hp - e.amount);
        break;
      }
      case 'healed': {
        const u = unit(e.targetUid);
        if (u) u.hp = Math.min(u.maxHp, u.hp + e.amount);
        break;
      }
      case 'statusApplied': {
        const u = unit(e.targetUid);
        const st = final.units.find((x) => x.uid === e.targetUid)?.statuses.find((x) => x.def.id === e.statusId);
        if (u && st && !u.statuses.some((x) => x.def.id === e.statusId)) u.statuses.push(structuredClone(st));
        break;
      }
      case 'maxHpChanged': {
        const u = unit(e.uid);
        if (u) {
          u.maxHp += e.delta;
          u.hp = Math.min(u.hp, u.maxHp);
        }
        break;
      }
      case 'attachmentsLost': {
        const u = unit(e.uid);
        if (u) u.attachments = [];
        break;
      }
      case 'xpGained':
        s.xp += e.amount;
        break;
      case 'roundStarted':
        s.round = e.round;
        break;
      case 'unitSpawned':
        if (!unit(e.unit.uid)) s.units.push(structuredClone(e.unit));
        break;
      default:
        break;
    }
  }
  return s;
}
