// Contenido PROVISIONAL de Etapa 1 (aprobado 2026-12-15, ver md/CONTENT_DESIGN.md).
// Solo para validar combate y motor de efectos: no es roster ni balance final.

import type { AttachmentDef, HeroDef, MonsterDef, PassiveDef, StatBlock } from '../domain/types';
import { BESTIARY_MONSTERS, BESTIARY_PASSIVES } from './bestiary';
import { DECK_ATTACHMENTS } from './decks';
import { CURSE_BY_ID, CURSES, TRAPS, TREASURE_BY_ID, TREASURES } from './encounters';
import { GENERIC_ZOMBIE, UNDEAD_PASSIVE } from './cryptmaster';
import { ROSTER_HEROES, ROSTER_PASSIVES } from './roster';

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

/** Party fija del combate de prueba de Etapa 1. */
export const TEST_HEROES: HeroDef[] = [
  { id: 'hero.test.warrior', name: 'Warrior', heroClass: 'warrior', maxHp: 8, stats: s([3, 70], [1, 50], [0, 0], [1, 50]), startingAttachment: 'att.test.broadsword', passive: 'pas.test.shield_wall', provisional: true },
  { id: 'hero.test.rogue', name: 'Rogue', heroClass: 'rogue', maxHp: 6, stats: s([2, 70], [3, 75], [0, 0], [1, 40]), startingAttachment: 'att.test.low_blow', passive: 'pas.test.opportunist', provisional: true },
  { id: 'hero.test.mage', name: 'Mage', heroClass: 'mage', maxHp: 5, stats: s([1, 50], [1, 50], [3, 70], [0, 0]), startingAttachment: 'att.test.spark', passive: 'pas.test.arcane_sight', provisional: true },
  { id: 'hero.test.cleric', name: 'Cleric', heroClass: 'cleric', maxHp: 7, stats: s([2, 60], [0, 0], [0, 0], [3, 70]), startingAttachment: 'att.test.mend', passive: 'pas.test.shepherd', provisional: true },
];

const TEST_MONSTERS: MonsterDef[] = [
  { id: 'mon.test.ghoul', name: 'Ghoul', art: 'ghoul', maxHp: 5, stats: s([2, 65], [1, 50], [0, 0], [0, 0]), xp: 2, passive: 'pas.test.ravenous', provisional: true },
  { id: 'mon.test.skeleton', name: 'Skeleton', art: 'skeleton', maxHp: 3, stats: s([2, 50], [0, 0], [0, 0], [0, 0]), xp: 1, passive: 'pas.test.bone_rattle', provisional: true },
  { id: 'mon.test.crypt_rat', name: 'Crypt Rat', art: 'rat', maxHp: 2, stats: s([3, 40], [2, 60], [0, 0], [0, 0]), xp: 1, passive: 'pas.test.skitter', provisional: true },
];

/** Todos los Monsters: los del combate de prueba y el bestiario (Rodrigo, 2026-12-17). */
export const MONSTERS: MonsterDef[] = [...TEST_MONSTERS, ...BESTIARY_MONSTERS];

const TEST_ATTACHMENTS: AttachmentDef[] = [
  {
    id: 'att.test.broadsword', name: 'Broadsword', type: 'item', icon: 'sword', provisional: true,
    text: '+1 Attack N.',
    passives: [{ attribute: 'attack', field: 'n', value: 1 }],
  },
  {
    id: 'att.test.low_blow', name: 'Low Blow', type: 'tactic', icon: 'fist', provisional: true,
    text: 'Skill Check contra un Monster: cada éxito inflige 1 daño.',
    activation: { check: 'skill', target: 'enemy', actions: [{ kind: 'damagePerHit', perHit: 1 }] },
  },
  {
    id: 'att.test.spark', name: 'Spark', type: 'spell', icon: 'spark', provisional: true,
    text: 'Magic Check contra un Monster: cada éxito inflige 1 daño.',
    requirement: { attribute: 'magic', minN: 1 },
    activation: { check: 'magic', target: 'enemy', actions: [{ kind: 'damagePerHit', perHit: 1 }] },
  },
  {
    id: 'att.test.mend', name: 'Mend', type: 'prayer', icon: 'stitched_heart', provisional: true,
    text: 'Holiness Check: cada éxito cura 1 HP a un Hero elegido.',
    requirement: { attribute: 'holiness', minN: 1 },
    activation: { check: 'holiness', target: 'ally', actions: [{ kind: 'healPerHit', perHit: 1 }] },
  },
  {
    id: 'att.test.focus_amulet', name: 'Focus Amulet', type: 'item', icon: 'amulet', provisional: true,
    text: '+10% Accuracy de Magic.',
    passives: [{ attribute: 'magic', field: 'accuracy', value: 10 }],
  },
  {
    id: 'att.test.mark_prey', name: 'Mark Prey', type: 'tactic', icon: 'reticle', provisional: true,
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
    id: 'att.test.vengeful_blessing', name: 'Vengeful Blessing', type: 'prayer', icon: 'halo_blade', provisional: true,
    text: 'Cada vez que muere un Monster, el portador cura 1 HP.',
    requirement: { attribute: 'holiness', minN: 1 },
    triggers: [{ on: 'unitDied', filter: { side: 'monster' }, actions: [{ kind: 'healBearer', amount: 1 }] }],
  },
];

/** Todos los Attachments: los de prueba originales y los mazos de prueba (Rodrigo, 2026-12-17). */
export const ATTACHMENTS: AttachmentDef[] = [...TEST_ATTACHMENTS, ...DECK_ATTACHMENTS];

/** Habilidades pasivas (aprobadas 2026-12-15, md/CONTENT_DESIGN.md). */
const TEST_PASSIVES: PassiveDef[] = [
  {
    id: 'pas.test.shield_wall', name: 'Shield Wall', icon: 'shield', provisional: true,
    text: 'Los Attack Checks dirigidos a este Hero tienen −10% Accuracy.',
    incoming: [{ attribute: 'attack', field: 'accuracy', value: -10 }],
  },
  {
    id: 'pas.test.opportunist', name: 'Opportunist', icon: 'blood_drop', provisional: true,
    text: '+1 N en sus Checks contra Monsters que ya perdieron HP.',
    outgoing: [{ field: 'n', value: 1, condition: 'damaged' }],
  },
  {
    id: 'pas.test.arcane_sight', name: 'Arcane Sight', icon: 'star_eye', provisional: true,
    text: '+1 N en sus Checks de Magic contra objetivos con algún estado.',
    outgoing: [{ attribute: 'magic', field: 'n', value: 1, condition: 'hasStatus' }],
  },
  {
    id: 'pas.test.shepherd', name: 'Shepherd', icon: 'crook', provisional: true,
    text: 'Al empezar cada ronda, cura 1 HP al Hero vivo con menos HP (empate: al azar).',
    triggers: [{ on: 'roundStarted', actions: [{ kind: 'healLowestAlly', amount: 1 }] }],
  },
  {
    id: 'pas.test.ravenous', name: 'Ravenous', icon: 'jaws', provisional: true,
    text: 'Cada vez que muere un Hero, el Ghoul cura 2 HP.',
    triggers: [{ on: 'unitDied', filter: { side: 'hero' }, actions: [{ kind: 'healBearer', amount: 2 }] }],
  },
  {
    id: 'pas.test.bone_rattle', name: 'Bone Rattle', icon: 'crossed_bones', provisional: true,
    text: 'Mientras esté vivo, los demás Monsters tienen +10% Accuracy en Attack.',
    aura: [{ attribute: 'attack', field: 'accuracy', value: 10 }],
  },
  {
    id: 'pas.test.skitter', name: 'Skitter', icon: 'paw_prints', provisional: true,
    text: 'Los Checks dirigidos a la Crypt Rat tienen −1 N (mínimo 0).',
    incoming: [{ field: 'n', value: -1 }],
  },
];

/** Pool completo de Heroes: los de prueba y el roster (Rodrigo, 2026-12-17). */
export const HEROES: HeroDef[] = [...TEST_HEROES, ...ROSTER_HEROES];
export const PASSIVES: PassiveDef[] = [...TEST_PASSIVES, ...ROSTER_PASSIVES, ...BESTIARY_PASSIVES, UNDEAD_PASSIVE];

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
/** Incluye al Generic Zombie de Raise from the Dead, que no está en el bestiario. */
export const MONSTER_BY_ID = byId([...MONSTERS, GENERIC_ZOMBIE]);
export const PASSIVE_BY_ID = byId(PASSIVES);

/**
 * Entidades creadas por Claude (no sugeridas por Rodrigo): llevan un distintivo en la esquina de su carta
 * (DESIGN_DECISIONS 2026-12-18). Quedan afuera los Heroes del roster (Excel de Rodrigo) y los Cryptmaster
 * Events (lista de Rodrigo). Los Heroes levantados como Monster tampoco: son Heroes del roster.
 */
export const CLAUDE_MADE: ReadonlySet<string> = new Set(
  [
    ...TEST_HEROES, ...TEST_MONSTERS, ...BESTIARY_MONSTERS, GENERIC_ZOMBIE,
    ...TEST_ATTACHMENTS, ...DECK_ATTACHMENTS, ...TRAPS, ...CURSES, ...TREASURES,
  ].map((x) => x.id),
);
export const isClaudeMade = (id: string) => CLAUDE_MADE.has(id);

export function getPassive(id: string): PassiveDef {
  const def = PASSIVE_BY_ID.get(id);
  if (!def) throw new Error(`Pasiva desconocida: ${id}`);
  return def;
}

/**
 * Curses y Treasures ocupan slots como un Attachment (GAME_RULES: Exploration): se adaptan una vez
 * para que el motor los lea igual (pasivas, Triggers y Max HP).
 */
const SLOT_EXTRAS = new Map<string, AttachmentDef>([
  ...[...CURSE_BY_ID.values()].map((c): [string, AttachmentDef] => [c.id, {
    id: c.id, name: c.name, type: 'curse', icon: c.icon, provisional: c.provisional,
    text: `Mientras la lleva: ${c.text.split(': ').slice(1).join(': ')} Se quita al volver al Inn.`,
    ...(c.passives && { passives: c.passives }),
    ...(c.maxHp && { maxHp: c.maxHp }),
  }]),
  ...[...TREASURE_BY_ID.values()].map((t): [string, AttachmentDef] => [t.id, {
    id: t.id, name: t.name, type: 'treasure', icon: t.icon, provisional: t.provisional, text: t.text,
    ...(t.passives && { passives: t.passives }),
    ...(t.triggers && { triggers: t.triggers }),
  }]),
]);

export function getAttachment(id: string): AttachmentDef {
  const def = ATTACHMENT_BY_ID.get(id) ?? SLOT_EXTRAS.get(id);
  if (!def) throw new Error(`Attachment desconocido: ${id}`);
  return def;
}
