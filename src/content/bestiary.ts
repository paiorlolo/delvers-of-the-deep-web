// Bestiario de prueba: 30 Monsters (Rodrigo, 2026-12-17: "ahora crea 30 monstruos"). PROVISIONAL.
// Nombres genéricos de fantasía, sin balance. Cada uno tiene su habilidad pasiva hecha solo con
// piezas que el motor ya tiene (modifiers de Checks, auras, dados, daño de Attack, disparadores,
// esquivar la muerte, proteger aliados y venganza). Retratos en art/monsterPortraits.tsx.

import type { MonsterDef, PassiveDef, StatBlock } from '../domain/types';

const s = (attack: [number, number], skill: [number, number], magic: [number, number], holiness: [number, number]): StatBlock => ({
  attack: { n: attack[0], accuracy: attack[1] },
  skill: { n: skill[0], accuracy: skill[1] },
  magic: { n: magic[0], accuracy: magic[1] },
  holiness: { n: holiness[0], accuracy: holiness[1] },
});
const Z: [number, number] = [0, 0];

const m = (slug: string, name: string, maxHp: number, stats: StatBlock, xp: number, passive: string): MonsterDef => ({
  id: `mon.${slug}`, name, art: slug, maxHp, stats, xp, passive: `pas.${passive}`, provisional: true,
});

export const BESTIARY_MONSTERS: MonsterDef[] = [
  m('grave_hound', 'Grave Hound', 3, s([2, 60], [2, 50], Z, Z), 1, 'blood_scent'),
  m('cave_bat', 'Cave Bat', 2, s([2, 40], [3, 60], Z, Z), 1, 'erratic_flight'),
  m('bog_slime', 'Bog Slime', 4, s([1, 60], Z, Z, Z), 1, 'ooze_regrowth'),
  m('goblin', 'Goblin Cutthroat', 3, s([2, 55], [2, 50], Z, Z), 1, 'dirty_blade'),
  m('cave_troll', 'Cave Troll', 8, s([3, 55], Z, Z, Z), 3, 'thick_hide'),
  m('giant_spider', 'Giant Spider', 4, s([2, 65], [3, 60], Z, Z), 2, 'eight_legs'),
  m('wraith', 'Wraith', 3, s([2, 60], Z, [2, 50], Z), 2, 'incorporeal'),
  m('bone_archer', 'Bone Archer', 2, s([3, 45], [1, 50], Z, Z), 1, 'steady_aim'),
  m('crypt_knight', 'Crypt Knight', 6, s([3, 60], Z, Z, Z), 3, 'unyielding'),
  m('necromancer', 'Necromancer', 3, s([1, 50], Z, [3, 60], Z), 2, 'dark_ritual'),
  m('plague_swarm', 'Plague Swarm', 3, s([4, 35], [2, 40], Z, Z), 2, 'swarm'),
  m('mimic', 'Mimic', 5, s([2, 50], Z, Z, Z), 2, 'hidden_teeth'),
  m('gargoyle', 'Gargoyle', 5, s([2, 55], Z, Z, Z), 2, 'stone_skin'),
  m('banshee', 'Banshee', 3, s([2, 50], Z, [2, 60], Z), 2, 'dread_wail'),
  m('orc_berserker', 'Orc Berserker', 6, s([3, 50], Z, Z, Z), 3, 'bloodrage'),
  m('fire_imp', 'Fire Imp', 2, s([2, 60], [1, 50], [2, 55], Z), 1, 'searing_claws'),
  m('ghast', 'Ghast', 5, s([2, 60], Z, Z, Z), 2, 'gorge'),
  m('shadow_stalker', 'Shadow Stalker', 3, s([3, 55], [3, 60], Z, Z), 2, 'lurk'),
  m('cultist', 'Cultist Fanatic', 3, s([2, 55], Z, Z, [2, 50]), 1, 'zealots_ward'),
  m('ogre', 'Ogre Brute', 7, s([4, 45], Z, Z, Z), 3, 'crushing_blow'),
  m('basilisk', 'Basilisk', 5, s([2, 60], Z, Z, Z), 2, 'cold_blood'),
  m('ratling_shaman', 'Ratling Shaman', 3, s([1, 50], Z, [2, 55], Z), 1, 'mend_kin'),
  m('carrion_crow', 'Carrion Crow', 2, s([2, 55], [3, 60], Z, Z), 1, 'pick_the_weak'),
  m('iron_golem', 'Iron Golem', 8, s([3, 50], Z, Z, Z), 3, 'spellproof'),
  m('vampire_thrall', 'Vampire Thrall', 4, s([2, 60], [1, 50], Z, Z), 2, 'thirst'),
  m('bog_hag', 'Bog Hag', 4, s([1, 50], Z, [3, 60], Z), 2, 'witch_curse'),
  m('wyrmling', 'Wyrmling', 6, s([3, 60], Z, [1, 50], Z), 3, 'dragon_scales'),
  m('mushroom_creeper', 'Mushroom Creeper', 4, s([2, 45], Z, Z, Z), 1, 'spore_cloud'),
  m('headless_knight', 'Headless Knight', 6, s([3, 55], Z, Z, Z), 3, 'reckless_charge'),
  m('watcher', 'Watcher', 3, s([2, 50], Z, [3, 55], Z), 2, 'all_seeing'),
];

const p = (slug: string, name: string, text: string, rest: Partial<PassiveDef>): PassiveDef => ({
  id: `pas.${slug}`, name, icon: `m_${slug}`, text, provisional: true, ...rest,
});

export const BESTIARY_PASSIVES: PassiveDef[] = [
  p('blood_scent', 'Blood Scent', '+1 N en sus Checks contra Heroes que ya perdieron HP.', { outgoing: [{ field: 'n', value: 1, condition: 'damaged' }] }),
  p('erratic_flight', 'Erratic Flight', 'Los Checks dirigidos a este Monster tienen −15% Accuracy.', { incoming: [{ field: 'accuracy', value: -15 }] }),
  p('ooze_regrowth', 'Ooze Regrowth', 'Al empezar cada ronda, cura 1 HP.', { triggers: [{ on: 'roundStarted', actions: [{ kind: 'healBearer', amount: 1 }] }] }),
  p('dirty_blade', 'Dirty Blade', 'Si su Attack tiene al menos 1 éxito, inflige 1 daño extra.', { attackDamage: { bonusIfHit: 1 } }),
  p('thick_hide', 'Thick Hide', 'Los Attack Checks dirigidos a este Monster tienen −1 N.', { incoming: [{ attribute: 'attack', field: 'n', value: -1 }] }),
  p('eight_legs', 'Eight Legs', '+2 dados verdes en Attack.', { dice: [{ attribute: 'attack', color: 'green', count: 2, scope: 'self' }] }),
  p('incorporeal', 'Incorporeal', 'Los Attack Checks dirigidos a este Monster tienen −25% Accuracy.', { incoming: [{ attribute: 'attack', field: 'accuracy', value: -25 }] }),
  p('steady_aim', 'Steady Aim', '+1 dado azul en Attack.', { dice: [{ attribute: 'attack', color: 'blue', count: 1, scope: 'self' }] }),
  p('unyielding', 'Unyielding', 'Al morir, hace un Attack Check contra 3: con éxito no muere y recupera todo su HP.', { cheatDeath: { attribute: 'attack', tn: 3 } }),
  p('dark_ritual', 'Dark Ritual', 'Cada vez que muere un Monster, cura 2 HP al Monster vivo con menos HP (empate: al azar).', {
    triggers: [{ on: 'unitDied', filter: { side: 'monster' }, actions: [{ kind: 'healLowestAlly', amount: 2 }] }],
  }),
  p('swarm', 'Swarm', 'Los Checks dirigidos a este Monster tienen −1 N (mínimo 0).', { incoming: [{ field: 'n', value: -1 }] }),
  p('hidden_teeth', 'Hidden Teeth', 'Cada éxito de su Attack inflige 2 daño.', { attackDamage: { perHit: 2 } }),
  p('stone_skin', 'Stone Skin', 'Los Attack y Skill Checks dirigidos a este Monster tienen −10% Accuracy.', {
    incoming: [{ attribute: 'attack', field: 'accuracy', value: -10 }, { attribute: 'skill', field: 'accuracy', value: -10 }],
  }),
  p('dread_wail', 'Dread Wail', 'Mientras esté vivo, los demás Monsters tienen +10% Accuracy en Attack.', { aura: [{ attribute: 'attack', field: 'accuracy', value: 10 }] }),
  p('bloodrage', 'Bloodrage', 'Cada éxito de su Attack inflige 1 daño más por cada HP que perdió.', { attackDamage: { perHitMissingHp: true } }),
  p('searing_claws', 'Searing Claws', '+1 dado rojo en Attack.', { dice: [{ attribute: 'attack', color: 'red', count: 1, scope: 'self' }] }),
  p('gorge', 'Gorge', 'Cada vez que muere un Hero, cura 3 HP.', {
    triggers: [{ on: 'unitDied', filter: { side: 'hero' }, actions: [{ kind: 'healBearer', amount: 3 }] }],
  }),
  p('lurk', 'Lurk', 'Los Checks dirigidos a este Monster tienen −20% Accuracy.', { incoming: [{ field: 'accuracy', value: -20 }] }),
  p('zealots_ward', "Zealot's Ward", 'Cuando un Monster recibe daño, hace un Holiness Check contra 2: con éxito, ese Monster recibe 1 daño menos.', {
    wardAllies: { attribute: 'holiness', tn: 2, reduce: 1 },
  }),
  p('crushing_blow', 'Crushing Blow', 'Si su Attack tiene al menos 1 éxito, inflige 2 daño extra.', { attackDamage: { bonusIfHit: 2 } }),
  p('cold_blood', 'Cold Blood', 'Cuando un Hero daña a un Monster, el próximo Attack de este Monster tira el doble de N.', { vengeance: true }),
  p('mend_kin', 'Mend Kin', 'Al empezar cada ronda, cura 1 HP al Monster vivo con menos HP (empate: al azar).', {
    triggers: [{ on: 'roundStarted', actions: [{ kind: 'healLowestAlly', amount: 1 }] }],
  }),
  p('pick_the_weak', 'Pick the Weak', '+15% Accuracy en sus Checks contra Heroes que ya perdieron HP.', { outgoing: [{ field: 'accuracy', value: 15, condition: 'damaged' }] }),
  p('spellproof', 'Spellproof', 'Los Magic Checks dirigidos a este Monster tienen −2 N.', { incoming: [{ attribute: 'magic', field: 'n', value: -2 }] }),
  p('thirst', 'Thirst', 'Si su Attack tiene al menos 1 éxito, inflige 1 daño extra. Los Holiness Checks dirigidos a él tienen +1 N.', {
    attackDamage: { bonusIfHit: 1 },
    incoming: [{ attribute: 'holiness', field: 'n', value: 1 }],
  }),
  p('witch_curse', 'Witch Curse', 'Los demás Monsters vivos tienen +1 dado verde en Attack.', { dice: [{ attribute: 'attack', color: 'green', count: 1, scope: 'others' }] }),
  p('dragon_scales', 'Dragon Scales', 'Los Checks dirigidos a este Monster tienen −10% Accuracy. +1 dado rojo en Attack.', {
    incoming: [{ field: 'accuracy', value: -10 }],
    dice: [{ attribute: 'attack', color: 'red', count: 1, scope: 'self' }],
  }),
  p('spore_cloud', 'Spore Cloud', 'Los Skill Checks dirigidos a este Monster tienen −20% Accuracy.', { incoming: [{ attribute: 'skill', field: 'accuracy', value: -20 }] }),
  p('reckless_charge', 'Reckless Charge', '+2 dados rojos en Attack, pero los Checks dirigidos a él tienen +10% Accuracy.', {
    dice: [{ attribute: 'attack', color: 'red', count: 2, scope: 'self' }],
    incoming: [{ field: 'accuracy', value: 10 }],
  }),
  p('all_seeing', 'All-Seeing', 'Mientras esté vivo, los demás Monsters tienen +1 N en Attack.', { aura: [{ attribute: 'attack', field: 'n', value: 1 }] }),
];
