import { describe, expect, it } from 'vitest';
import { getPassive, HEROES, PASSIVES, TEST_ENCOUNTER } from '../content/provisional';
import { ROSTER_HEROES } from '../content/roster';
import { EMBLEMS } from '../art/emblems';
import { HERO_PORTRAITS } from '../art/heroPortraits';
import { checkStat, derivedStat } from '../engine/modifiers';
import { activatableHeroes, apply, attackDamage, createCombatWith, getUnit, heroUnit, priorityCause, withAllyMaxHp, type CombatState } from './combat';
import { createSession, partyUnits, returnFromCombat } from './session';
import type { Attribute } from './types';

const GHOUL = 'mon.test.ghoul', SKEL = 'mon.test.skeleton', RAT = 'mon.test.crypt_rat';
const W = 'hero.test.warrior', R = 'hero.test.rogue', M = 'hero.test.mage';

/** Combate con Heroes sin Attachments (evita duplicar los Attachments de prueba). */
function combat(heroIds: string[], monsters = TEST_ENCOUNTER, seed = 3): CombatState {
  return createCombatWith(seed, withAllyMaxHp(heroIds.map((id) => heroUnit(id, []))), monsters);
}
function setStat(s: CombatState, uid: string, attr: Attribute, n: number, accuracy: number) {
  getUnit(s, uid).base[attr] = { n, accuracy };
}
const zeroMonsters = (s: CombatState) => s.units.filter((u) => u.side === 'monster').forEach((u) => setStat(s, u.uid, 'attack', 0, 0));

describe('Roster', () => {
  it('tiene 65 Heroes únicos con su pasiva y Accuracy en múltiplos de 5', () => {
    expect(ROSTER_HEROES).toHaveLength(65);
    expect(new Set(HEROES.map((h) => h.id)).size).toBe(HEROES.length);
    expect(new Set(HEROES.map((h) => h.name)).size).toBe(HEROES.length);
    for (const h of ROSTER_HEROES) {
      expect(PASSIVES.some((p) => p.id === h.passive)).toBe(true);
      for (const st of Object.values(h.stats)) expect(st.accuracy % 5).toBe(0);
    }
  });

  it('los Mages y Clerics pueden usar su Attachment inicial (Magic / Holiness N ≥ 1)', () => {
    for (const h of ROSTER_HEROES) {
      if (h.heroClass === 'mage') expect(h.stats.magic.n).toBeGreaterThanOrEqual(1);
      if (h.heroClass === 'cleric') expect(h.stats.holiness.n).toBeGreaterThanOrEqual(1);
    }
  });

  it('multiclase: toma la clase de su atributo más alto', () => {
    const cls = (name: string) => HEROES.find((h) => h.name === name)!.heroClass;
    expect(cls('Corvin the Herald')).toBe('warrior'); // Fighter/Rogue: Attack 6×45 > Skill 4×40
    expect(cls('Sorceress Melisande')).toBe('mage'); // Fighter/Wizard: Magic 4×50 > Attack 3×50
    expect(cls('Castor')).toBe('warrior'); // Cleric/Fighter: Attack 4×60 > Holiness 2×50
  });

  it('cada Hero del roster tiene su retrato propio', () => {
    for (const h of ROSTER_HEROES) expect(HERO_PORTRAITS[h.id], h.id).toBeDefined();
    expect(Object.keys(HERO_PORTRAITS)).toHaveLength(ROSTER_HEROES.length);
    const looks = new Set(Object.values(HERO_PORTRAITS).map((p) => JSON.stringify(p)));
    expect(looks.size).toBe(ROSTER_HEROES.length);
  });

  it('cada pasiva tiene su emblema dibujado', () => {
    for (const p of PASSIVES) expect(EMBLEMS[p.icon], p.icon).toBeDefined();
  });

  it('las habilidades sin implementar llevan una nota', () => {
    const p = getPassive('pas.swift_feet');
    expect(p.unimplemented).toMatch(/Move/);
  });
});

describe('Dados de color → Checks + Accuracy', () => {
  it('Arcane Font: +1 dado rojo de Magic a los demás (promedio ponderado redondeado a 5)', () => {
    const s = combat(['hero.halvard', M, W]);
    // Mage 3×70 + 1 rojo (70) → 4×70; Warrior 0 + 1 rojo → 1×70.
    expect(derivedStat(s.units, getUnit(s, M), 'magic')).toMatchObject({ n: 4, accuracy: 70 });
    expect(derivedStat(s.units, getUnit(s, W), 'magic')).toMatchObject({ n: 1, accuracy: 70 });
    // No se lo da a sí mismo.
    expect(derivedStat(s.units, getUnit(s, 'hero.halvard'), 'magic').n).toBe(3);
    // 1 intento al 30 % (un dado verde) + 1 rojo → 2 × 50.
    setStat(s, W, 'magic', 1, 30);
    expect(derivedStat(s.units, getUnit(s, W), 'magic')).toMatchObject({ n: 2, accuracy: 50 });
  });

  it('Pain Gives Strength: +1 dado azul por cada HP perdido, para toda la Party', () => {
    const s = combat(['hero.gaunt', W]);
    const w = getUnit(s, W);
    expect(derivedStat(s.units, w, 'attack').n).toBe(3);
    w.hp -= 2;
    // 3×70 + 2×50 → 5 × round5(310/5 = 62) = 60.
    expect(derivedStat(s.units, w, 'attack')).toMatchObject({ n: 5, accuracy: 60 });
  });

  it('Lone Zealot: +6 rojos de Attack solo si es el único Hero vivo', () => {
    const s = combat(['hero.caelum_ardent', W]);
    const c = getUnit(s, 'hero.caelum_ardent');
    expect(derivedStat(s.units, c, 'attack').n).toBe(2);
    getUnit(s, W).hp = 0;
    expect(derivedStat(s.units, c, 'attack').n).toBe(8);
  });

  it("Hoarder's Might: +2 azules de Attack por Item equipado", () => {
    const s = createCombatWith(1, [heroUnit('hero.lady_celestine', ['att.test.broadsword', 'att.test.focus_amulet', 'att.test.spark'])], [GHOUL]);
    // 2/30 base + Broadsword (+1 N) = 3×30, + 4 azules → 7 × round5((90+200)/7 ≈ 41.4) = 40.
    expect(derivedStat(s.units, getUnit(s, 'hero.lady_celestine'), 'attack')).toMatchObject({ n: 7, accuracy: 40 });
  });

  it('Coven: +1 rojo de Magic por cada otro Mage vivo', () => {
    const s = combat(['hero.morvath', M, 'hero.halvard']);
    // 5×30 + 2 rojos de Coven + 1 rojo de Arcane Font → 8 × round5((150+210)/8 = 45).
    expect(derivedStat(s.units, getUnit(s, 'hero.morvath'), 'magic')).toMatchObject({ n: 8, accuracy: 45 });
  });

  it('Trailblazer y Righteous Host suman dados de su atributo a los demás', () => {
    const s = combat(['hero.pip_tallow', 'hero.verity', R]);
    expect(derivedStat(s.units, getUnit(s, R), 'skill').n).toBe(5);
    expect(derivedStat(s.units, getUnit(s, R), 'attack').n).toBe(3);
  });
});

describe('Habilidades de combate', () => {
  it('daño del Attack: Crushing Blows, Cleave y Wounded Fury', () => {
    const s = combat(['hero.the_granite_earl', 'hero.lady_hartwell', 'hero.sir_edric_of_valmont']);
    expect(attackDamage(getUnit(s, 'hero.the_granite_earl'), 3)).toBe(6);
    expect(attackDamage(getUnit(s, 'hero.lady_hartwell'), 2)).toBe(3);
    expect(attackDamage(getUnit(s, 'hero.lady_hartwell'), 0)).toBe(0);
    const edric = getUnit(s, 'hero.sir_edric_of_valmont');
    edric.hp -= 2;
    expect(attackDamage(edric, 2)).toBe(6);
  });

  it('Crushing Blows en un Attack real', () => {
    let s = combat(['hero.the_granite_earl'], [GHOUL]);
    zeroMonsters(s);
    setStat(s, 'hero.the_granite_earl', 'attack', 2, 100);
    s = apply(s, { type: 'monsterAct' });
    s = apply(s, { type: 'heroAttack', heroUid: 'hero.the_granite_earl', targetUid: GHOUL });
    expect(getUnit(s, GHOUL).hp).toBe(1);
  });

  it('Iron Will: no recibe más de 2 de daño por Attack de un Monster', () => {
    let s = combat(['hero.lady_ashcombe'], [GHOUL]);
    setStat(s, GHOUL, 'attack', 3, 100);
    s = apply(s, { type: 'monsterAct' });
    expect(getUnit(s, 'hero.lady_ashcombe').hp).toBe(1);
    expect(s.log.some((e) => e.type === 'damagePrevented')).toBe(true);
  });

  it('Second Breath: con TN 3 superado no cae y recupera todo su HP', () => {
    let s = combat(['hero.elowen'], [GHOUL]);
    setStat(s, GHOUL, 'attack', 5, 100);
    setStat(s, 'hero.elowen', 'holiness', 3, 100);
    s = apply(s, { type: 'monsterAct' });
    const e = getUnit(s, 'hero.elowen');
    expect(e.hp).toBe(e.maxHp);
    expect(s.log.some((x) => x.type === 'unitDied')).toBe(false);
    // Sin éxitos suficientes, cae.
    let t = combat(['hero.elowen'], [GHOUL]);
    setStat(t, GHOUL, 'attack', 5, 100);
    setStat(t, 'hero.elowen', 'holiness', 2, 100);
    t = apply(t, { type: 'monsterAct' });
    expect(t.outcome).toBe('defeat');
  });

  it('Ward of Faith: con TN 3 superado el Hero recibe 1 de daño menos', () => {
    let s = combat(['hero.ansel_lightbearer', W], [GHOUL]);
    setStat(s, GHOUL, 'attack', 2, 100);
    setStat(s, 'hero.ansel_lightbearer', 'holiness', 3, 100);
    const before = s.units.filter((u) => u.side === 'hero').reduce((a, u) => a + u.hp, 0);
    s = apply(s, { type: 'monsterAct' });
    const after = s.units.filter((u) => u.side === 'hero').reduce((a, u) => a + u.hp, 0);
    expect(before - after).toBe(1);
  });

  it('First Flame: actúa antes que el primer Monster en cada ronda', () => {
    let s = combat(['hero.ormund_emberward', W], [GHOUL]);
    zeroMonsters(s);
    for (const h of ['hero.ormund_emberward', W]) setStat(s, h, 'attack', 0, 0);
    expect(s.turn).toBe('hero');
    expect(activatableHeroes(s).map((h) => h.uid)).toEqual(['hero.ormund_emberward']);
    expect(priorityCause(s)).toBe('actsFirst');
    expect(() => apply(s, { type: 'heroAttack', heroUid: W, targetUid: GHOUL })).toThrow();
    s = apply(s, { type: 'heroAttack', heroUid: 'hero.ormund_emberward', targetUid: GHOUL });
    expect(s.turn).toBe('monster');
    s = apply(s, { type: 'monsterAct' });
    s = apply(s, { type: 'heroAttack', heroUid: W, targetUid: GHOUL });
    expect(s.round).toBe(2);
    expect(s.turn).toBe('hero');
    expect(activatableHeroes(s).map((h) => h.uid)).toEqual(['hero.ormund_emberward']);
  });

  it('Quickcast: tras usar un Spell actúa otra vez, una vez por ronda', () => {
    const mel = 'hero.sorceress_melisande';
    let s = createCombatWith(2, [heroUnit(mel, ['att.test.spark'])], [GHOUL]);
    zeroMonsters(s);
    setStat(s, mel, 'magic', 1, 0);
    setStat(s, mel, 'attack', 0, 0);
    s = apply(s, { type: 'monsterAct' });
    s = apply(s, { type: 'heroActivate', heroUid: mel, attachmentId: 'att.test.spark', targetUid: GHOUL });
    expect(s.turn).toBe('hero');
    expect(activatableHeroes(s).map((h) => h.uid)).toEqual([mel]);
    s = apply(s, { type: 'heroActivate', heroUid: mel, attachmentId: 'att.test.spark', targetUid: GHOUL });
    // Segunda vez en la ronda: no hay otra acción extra; empieza la ronda 2.
    expect(s.round).toBe(2);
    expect(s.turn).toBe('monster');
  });

  it('Vengeance: si un Monster daña a un aliado, su próximo Attack tira el doble de N', () => {
    let s = combat(['hero.sabine_thorne', W], [GHOUL]);
    setStat(s, GHOUL, 'attack', 1, 100);
    s = apply(s, { type: 'monsterAct' });
    const sab = getUnit(s, 'hero.sabine_thorne');
    expect(checkStat(s.units, sab, 'attack', getUnit(s, GHOUL)).n).toBe(8);
    setStat(s, 'hero.sabine_thorne', 'attack', 1, 0);
    s = apply(s, { type: 'heroAttack', heroUid: 'hero.sabine_thorne', targetUid: GHOUL });
    expect(getUnit(s, 'hero.sabine_thorne').statuses).toEqual([]);
  });

  it('Sheltering Hand: +1 Max HP a los demás; se pierde si cae Elias', () => {
    let s = combat(['hero.elias_greywood', W], [GHOUL]);
    expect(getUnit(s, W).maxHp).toBe(9);
    expect(getUnit(s, 'hero.elias_greywood').maxHp).toBe(3);
    getUnit(s, W).hp = 99; // fuerza que el Ghoul ataque a Elias (menor HP)
    setStat(s, GHOUL, 'attack', 5, 100);
    s = apply(s, { type: 'monsterAct' });
    expect(getUnit(s, W).maxHp).toBe(8);
    expect(getUnit(s, W).hp).toBe(8);
  });

  it('Sheltering Hand en la Session: el bonus no se acumula al volver del combate', () => {
    const base = createSession(1);
    const session = { ...base, party: [{ heroId: 'hero.elias_greywood', hp: 3, attachments: [] }, { heroId: W, hp: 8, attachments: [] }] };
    const units = partyUnits(session);
    expect(units.find((u) => u.uid === W)!.maxHp).toBe(9);
    const c = createCombatWith(1, units, [GHOUL]);
    const back = returnFromCombat(session, c);
    expect(partyUnits(back).find((u) => u.uid === W)!).toMatchObject({ maxHp: 9, hp: 9 });
  });

  it('Helping Hand: Maren suma su Skill a los Skill Checks de los demás', () => {
    const maren = 'hero.maren_quickwhistle';
    let s = createCombatWith(4, [heroUnit(maren, []), heroUnit(R, ['att.test.low_blow'])], [GHOUL]);
    zeroMonsters(s);
    setStat(s, R, 'skill', 1, 100);
    setStat(s, maren, 'skill', 2, 100);
    s = apply(s, { type: 'monsterAct' });
    s = apply(s, { type: 'heroActivate', heroUid: R, attachmentId: 'att.test.low_blow', targetUid: GHOUL });
    expect(getUnit(s, GHOUL).hp).toBe(2);
    expect(s.log.filter((e) => e.type === 'checkRolled' && e.source === 'Helping Hand')).toHaveLength(1);
  });

  it('Command: el jugador elige qué Monster actúa', () => {
    let s = combat(['hero.corbin_duskwood'], [GHOUL, SKEL, RAT]);
    zeroMonsters(s);
    s = apply(s, { type: 'monsterAct', monsterUid: RAT });
    expect(s.acted).toEqual([RAT]);
    const plain = combat([W], [GHOUL, SKEL]);
    expect(() => apply(plain, { type: 'monsterAct', monsterUid: SKEL })).toThrow();
  });
});
