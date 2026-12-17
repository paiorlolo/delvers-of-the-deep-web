import { describe, expect, it } from 'vitest';
import { EMBLEMS } from '../art/emblems';
import { MONSTER_ART } from '../art/monsterPortraits';
import { BESTIARY_MONSTERS, BESTIARY_PASSIVES } from '../content/bestiary';
import { MONSTERS, PASSIVES, TEST_HEROES, getPassive } from '../content/provisional';
import { apply, createCombat, living, type CombatState } from './combat';

describe('Bestiario de prueba', () => {
  it('tiene 30 Monsters únicos, cada uno con retrato, pasiva propia y emblema', () => {
    expect(BESTIARY_MONSTERS).toHaveLength(30);
    expect(new Set(MONSTERS.map((m) => m.id)).size).toBe(MONSTERS.length);
    expect(new Set(MONSTERS.map((m) => m.name)).size).toBe(MONSTERS.length);
    expect(new Set(BESTIARY_MONSTERS.map((m) => m.passive)).size).toBe(30);
    for (const m of BESTIARY_MONSTERS) {
      expect(MONSTER_ART[m.art], m.art).toBeDefined();
      expect(EMBLEMS[getPassive(m.passive).icon], m.passive).toBeDefined();
      expect(m.maxHp).toBeGreaterThan(0);
      expect(m.xp).toBeGreaterThan(0);
      for (const st of Object.values(m.stats)) expect(st.accuracy % 5).toBe(0);
    }
    expect(new Set(PASSIVES.map((p) => p.name)).size).toBe(PASSIVES.length);
    expect(new Set(PASSIVES.map((p) => p.icon)).size).toBe(PASSIVES.length);
    expect(new Set(BESTIARY_PASSIVES.map((p) => JSON.stringify(EMBLEMS[p.icon]))).size).toBe(30);
  });

  it('cada Monster puede pelear: combates completos sin errores', () => {
    const heroes = TEST_HEROES.map((h) => h.id);
    for (let i = 0; i < BESTIARY_MONSTERS.length; i += 3) {
      const group = BESTIARY_MONSTERS.slice(i, i + 3).map((m) => m.id);
      let s: CombatState = createCombat(i, heroes, group);
      for (let step = 0; step < 400 && !s.outcome; step++) {
        if (s.turn === 'monster') s = apply(s, { type: 'monsterAct' });
        else {
          const hero = living(s, 'hero').find((h) => !s.acted.includes(h.uid) && (!s.priority || h.uid === s.priority))!;
          const target = living(s, 'monster')[0]!;
          s = apply(s, { type: 'heroAttack', heroUid: hero.uid, targetUid: target.uid });
        }
      }
      expect(s.outcome, group.join()).toBeDefined();
    }
  });
});
