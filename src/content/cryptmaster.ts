// Cryptmaster Events (Rodrigo, 2026-12-18): la lista de 24 eventos que pasó Rodrigo. Nombres en
// inglés como en su lista; textos en español con las interpretaciones de trabajo de Claude
// (OPEN_QUESTIONS: Cryptmaster Events). Se resuelven en domain/cryptmaster.ts, domain/crypt.ts y
// domain/combat.ts.

import type { MonsterDef, PassiveDef } from '../domain/types';

export const CM_EVENT_IDS = [
  'tail_strike',
  'dead_live',
  'breath_weapon',
  'hidden_treasure',
  'regeneration',
  'reanimation',
  'deadly_snare',
  'kings_hoard',
  'jinx',
  'dwarven_doors',
  'its_a_trap',
  'insult_to_injury',
  'entrapment',
  'dungeon_plans',
  'dragons_strength',
  'darkfates_allegiance',
  'planned_strike',
  'spoils',
  'onslaught',
  'elaborate_trap',
  'equipment',
  'traitor',
  'advanced_tactics',
  'raise_dead',
] as const;

export type CmEventId = (typeof CM_EVENT_IDS)[number];

export interface CmEventDef {
  id: CmEventId;
  /** Número en la lista de Rodrigo. */
  number: number;
  /** ID de entidad en la Bitácora y en lo descubierto de la Session. */
  entityId: string;
  name: string;
  text: string;
  /** Clave del emblema (art/cmEmblems.ts). */
  icon: string;
  provisional: boolean;
}

/** ID de entidad de un Cryptmaster Event (Bitácora). */
export const cmEntityId = (id: CmEventId) => `cm.${id}`;

const e = (id: CmEventId, name: string, text: string): CmEventDef => ({
  id, number: CM_EVENT_IDS.indexOf(id) + 1, entityId: cmEntityId(id), name, text, icon: `cm_${id}`, provisional: true,
});

export const CM_EVENTS: CmEventDef[] = [
  e('tail_strike', 'Tail Strike', 'Después de que un Monster ataca, ese mismo Monster ataca otra vez.'),
  e('dead_live', 'The Dead Live', 'El primer Monster que muere en esta Crypt revive sin heridas y ataca enseguida. No vuelve a dar XP.'),
  e('breath_weapon', 'Breath Weapon', 'En combate, antes de cada ataque de un Monster, el Monster con más Magic tira su Magic y hace ese daño a un Hero que elegís. No cuenta como su acción.'),
  e('hidden_treasure', 'Hidden Treasure', 'Al saquear, el azar decide si cada Treasure se canjea o se equipa, y a qué Hero.'),
  e('regeneration', 'Regeneration', 'La primera vez que un Monster iba a morir, no muere: todos los Monsters de la Crypt se curan del todo. Una sola vez.'),
  e('reanimation', 'Reanimation', 'Cuando un Hero muere en esta Crypt, se levanta como Monster al servicio del Cryptmaster.'),
  e('deadly_snare', 'Deadly Snare', 'Si falla el Check de una Trap, cada participante recibe 2 de daño además de la penalidad.'),
  e('kings_hoard', "King's Hoard", 'Al revelarse los Monsters, los Treasures de la Crypt se reparten entre ellos y les dan su bonus de Stats. Al matarlos, el Treasure vuelve al botín.'),
  e('jinx', 'Hex', 'Se sortea un Hero. En combate, antes de cada acción suya hace un Skill Check contra 3: si falla, recibe 2 de daño.'),
  e('dwarven_doors', 'Dwarven Doors', 'Antes de entrar, la Party fuerza la puerta: Attack Check de toda la Party contra 3 × Heroes. Si falla, vuelve al Inn y pierde 1 Time.'),
  e('its_a_trap', "It's a trap!", 'Si falla el Check de una Trap, toda la Party sufre la penalidad, no solo los participantes.'),
  e('insult_to_injury', 'Insult to Injury', 'Después de que un Monster ataca, otro Monster al azar ataca también.'),
  e('entrapment', 'Entrapment', 'Antes del combate elegís un Hero atrapado: no puede actuar ni ser atacado. Si cae el resto de la Party, vuelve solo al Inn.'),
  e('dungeon_plans', 'Dungeon Plans', 'Al saquear, el Cryptmaster cambia el Treasure más valioso de la Party por el menos valioso de la Crypt. El de la Party se queda en la cripta.'),
  e('dragons_strength', "Dragon's Strength", 'Un Monster al azar suma 2 dados de cada color (verde, azul y rojo) a todas sus tiradas.'),
  e('darkfates_allegiance', "Darkfate's Allegiance", 'Cada vez que un Monster recibe daño, tira 7 dados azules: cada éxito le cura 1 de ese daño.'),
  e('planned_strike', 'Planned Strike', 'En la primera ronda, el Cryptmaster elige el objetivo de cada ataque: todos van al Hero con más Attack.'),
  e('spoils', 'Spoils', 'La Crypt tiene 1 Encounter más.'),
  e('onslaught', 'Onslaught', 'Se roban 5 Encounters extra y se agregan 3, con prioridad Monsters, Curses, Traps y Treasures.'),
  e('elaborate_trap', 'Elaborate Trap', 'Las Traps de esta Crypt piden 3 éxitos más.'),
  e('equipment', 'Equipment', 'Al revelarse los Monsters, cada uno recibe un Item al azar del mazo.'),
  e('traitor', 'Traitor', 'Al empezar cada ronda, un Hero al azar ataca a otro Hero como si fuera un Monster. Gasta su acción de la ronda.'),
  e('advanced_tactics', 'Advanced Tactics', 'En combate, el Cryptmaster decide al azar qué Hero actúa en cada turno de los Heroes.'),
  e('raise_dead', 'Raise from the Dead', 'Un Hero muerto de esta partida vuelve como Monster en esta Crypt. Si no hay ninguno, aparece un Generic Zombie.'),
];

export const CM_EVENT_BY_ID = new Map(CM_EVENTS.map((x) => [x.id, x]));
export const CM_EVENT_BY_ENTITY = new Map(CM_EVENTS.map((x) => [x.entityId, x]));

/** Pasiva neutra de los Heroes levantados como Monster: pierden la suya. */
export const UNDEAD_PASSIVE: PassiveDef = {
  id: 'pas.cm.undead',
  name: 'No-muerto',
  text: 'Un Hero caído que pelea para el Cryptmaster. No conserva su pasiva.',
  icon: 'grave_hand',
  provisional: true,
};

/** Generic Zombie de Raise from the Dead cuando no hay Heroes muertos (fuera del bestiario). */
export const GENERIC_ZOMBIE: MonsterDef = {
  id: 'mon.cm.generic_zombie',
  name: 'Generic Zombie',
  art: 'ghoul',
  maxHp: 4,
  stats: {
    attack: { n: 2, accuracy: 50 },
    skill: { n: 0, accuracy: 0 },
    magic: { n: 0, accuracy: 0 },
    holiness: { n: 0, accuracy: 0 },
  },
  xp: 1,
  passive: UNDEAD_PASSIVE.id,
  provisional: true,
};

/** Prefijo de un Hero muerto levantado como Monster (Reanimation, Raise from the Dead). */
export const UNDEAD_PREFIX = 'undead:';
export const undeadId = (heroId: string) => `${UNDEAD_PREFIX}${heroId}`;
export const undeadHero = (id: string): string | undefined => (id.startsWith(UNDEAD_PREFIX) ? id.slice(UNDEAD_PREFIX.length) : undefined);
/** Monsters que aparecen por un evento: no son entidades de la Bitácora. */
export const isCmSpawn = (id: string) => id.startsWith(UNDEAD_PREFIX) || id === GENERIC_ZOMBIE.id;

/** Eventos que se agotan después de actuar una vez, se elija lo que se elija para el resto. */
export const ONE_SHOT_EVENTS: ReadonlySet<CmEventId> = new Set<CmEventId>(['dead_live', 'regeneration']);
/**
 * Si es true, todos los eventos con disparador ("After...", "When...") actúan una sola vez en la
 * Crypt; si es false, actúan cada vez que se cumple el disparador (interpretación de trabajo).
 */
export const TRIGGERS_ONCE = false;
