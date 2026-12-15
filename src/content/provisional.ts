// Contenido PROVISIONAL de Etapa 1 (aprobado 2026-12-15, ver md/CONTENT_DESIGN.md).
// Solo para validar combate y motor de efectos: no es roster ni balance final.

import type { AttachmentDef, HeroDef, MonsterDef, StatBlock } from '../domain/types';

const s = (
  attack: [number, number],
  skill: [number, number],
  magic: [number, number],
  holiness: [number, number],
): StatBlock => ({
  attack: { n: attack[0], accuracy: attack[1] },
  skill: { n: skill[0], accuracy: skill[1] },
  magic: { n: magic[0], accuracy: magic[1] },
  holiness: { n: holiness[0], accuracy: holiness[1] },
});

export const HEROES: HeroDef[] = [
  { id: 'hero.test.warrior', name: 'Warrior', heroClass: 'warrior', maxHp: 8, stats: s([3, 70], [1, 50], [0, 0], [1, 50]), startingAttachment: 'att.test.broadsword', provisional: true },
  { id: 'hero.test.rogue', name: 'Rogue', heroClass: 'rogue', maxHp: 6, stats: s([2, 70], [3, 75], [0, 0], [1, 40]), startingAttachment: 'att.test.low_blow', provisional: true },
  { id: 'hero.test.mage', name: 'Mage', heroClass: 'mage', maxHp: 5, stats: s([1, 50], [1, 50], [3, 70], [0, 0]), startingAttachment: 'att.test.spark', provisional: true },
  { id: 'hero.test.cleric', name: 'Cleric', heroClass: 'cleric', maxHp: 7, stats: s([2, 60], [0, 0], [0, 0], [3, 70]), startingAttachment: 'att.test.mend', provisional: true },
];

export const MONSTERS: MonsterDef[] = [
  { id: 'mon.test.ghoul', name: 'Ghoul', art: 'ghoul', maxHp: 5, stats: s([2, 65], [1, 50], [0, 0], [0, 0]), xp: 2, provisional: true },
  { id: 'mon.test.skeleton', name: 'Skeleton', art: 'skeleton', maxHp: 3, stats: s([2, 50], [0, 0], [0, 0], [0, 0]), xp: 1, provisional: true },
  { id: 'mon.test.crypt_rat', name: 'Crypt Rat', art: 'rat', maxHp: 2, stats: s([3, 40], [2, 60], [0, 0], [0, 0]), xp: 1, provisional: true },
];

export const ATTACHMENTS: AttachmentDef[] = [
  {
    id: 'att.test.broadsword', name: 'Broadsword', type: 'item', provisional: true,
    text: '+1 Attack N.',
    passives: [{ attribute: 'attack', field: 'n', value: 1 }],
  },
  {
    id: 'att.test.low_blow', name: 'Low Blow', type: 'tactic', provisional: true,
    text: 'Skill Check contra un Monster: cada éxito inflige 1 daño.',
    activation: { check: 'skill', target: 'enemy', actions: [{ kind: 'damagePerHit', perHit: 1 }] },
  },
  {
    id: 'att.test.spark', name: 'Spark', type: 'spell', provisional: true,
    text: 'Magic Check contra un Monster: cada éxito inflige 1 daño.',
    requirement: { attribute: 'magic', minN: 1 },
    activation: { check: 'magic', target: 'enemy', actions: [{ kind: 'damagePerHit', perHit: 1 }] },
  },
  {
    id: 'att.test.mend', name: 'Mend', type: 'prayer', provisional: true,
    text: 'Holiness Check: cada éxito cura 1 HP a un Hero elegido.',
    requirement: { attribute: 'holiness', minN: 1 },
    activation: { check: 'holiness', target: 'ally', actions: [{ kind: 'healPerHit', perHit: 1 }] },
  },
  {
    id: 'att.test.focus_amulet', name: 'Focus Amulet', type: 'item', provisional: true,
    text: '+10% Accuracy de Magic.',
    passives: [{ attribute: 'magic', field: 'accuracy', value: 10 }],
  },
  {
    id: 'att.test.mark_prey', name: 'Mark Prey', type: 'tactic', provisional: true,
    text: 'Skill Check contra un Monster: con 1+ éxito queda Marked. Todo Check contra él gana +10% Accuracy.',
    activation: {
      check: 'skill', target: 'enemy',
      actions: [{
        kind: 'applyStatus', minHits: 1,
        status: { id: 'marked', name: 'Marked', duration: 'combat', incomingCheckModifier: { field: 'accuracy', value: 10 } },
      }],
    },
  },
  {
    id: 'att.test.vengeful_blessing', name: 'Vengeful Blessing', type: 'prayer', provisional: true,
    text: 'Cada vez que muere un Monster, el portador cura 1 HP.',
    requirement: { attribute: 'holiness', minN: 1 },
    triggers: [{ on: 'unitDied', filter: { side: 'monster' }, actions: [{ kind: 'healBearer', amount: 1 }] }],
  },
];

/** Equipamiento inicial de la Party de prueba (además del Starting Attachment). */
export const EXTRA_LOADOUT: Record<string, string[]> = {
  'hero.test.mage': ['att.test.focus_amulet'],
  'hero.test.rogue': ['att.test.mark_prey'],
  'hero.test.cleric': ['att.test.vengeful_blessing'],
};

export const TEST_ENCOUNTER = ['mon.test.ghoul', 'mon.test.skeleton', 'mon.test.crypt_rat'];

const byId = <T extends { id: string }>(list: T[]) => new Map(list.map((x) => [x.id, x]));
export const ATTACHMENT_BY_ID = byId(ATTACHMENTS);
export const HERO_BY_ID = byId(HEROES);
export const MONSTER_BY_ID = byId(MONSTERS);

export function getAttachment(id: string): AttachmentDef {
  const def = ATTACHMENT_BY_ID.get(id);
  if (!def) throw new Error(`Attachment desconocido: ${id}`);
  return def;
}
