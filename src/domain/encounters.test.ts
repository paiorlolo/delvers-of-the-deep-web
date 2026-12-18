import { describe, expect, it } from 'vitest';
import { EMBLEMS } from '../art/emblems';
import { CURSES, TRAPS, TREASURES } from '../content/encounters';
import { catalog } from './bitacora';

const all = [...TRAPS, ...CURSES, ...TREASURES];

describe('Traps, Curses y Treasures de prueba', () => {
  it('hay 30 de cada uno, con ID, nombre y emblema únicos', () => {
    expect(TRAPS).toHaveLength(30);
    expect(CURSES).toHaveLength(30);
    expect(TREASURES).toHaveLength(30);
    expect(new Set(all.map((e) => e.id)).size).toBe(90);
    expect(new Set(all.map((e) => e.name)).size).toBe(90);
    for (const e of all) expect(EMBLEMS[e.icon], e.icon).toBeDefined();
    expect(new Set(all.map((e) => JSON.stringify(EMBLEMS[e.icon]))).size).toBe(90);
  });

  it('las Traps tienen atributo, participantes, Target Number alcanzable, penalidad y XP', () => {
    for (const t of TRAPS) {
      expect(t.participants).toBeGreaterThan(0);
      expect(t.tn).toBeGreaterThan(0);
      expect(t.penalty.length).toBeGreaterThan(0);
      expect(t.penaltyText).toMatch(/^Si fracasa, /);
      expect(t.xp).toBeGreaterThan(0);
    }
    // Ninguna Trap repite exactamente a otra.
    expect(new Set(TRAPS.map((t) => JSON.stringify([t.attribute, t.participants, t.tn, t.restriction, t.penalty]))).size).toBe(30);
  });

  it('las Curses piden un Holiness Check y siempre perjudican', () => {
    for (const c of CURSES) {
      expect(c.tn).toBeGreaterThan(0);
      expect(c.xp).toBeGreaterThan(0);
      expect((c.passives?.length ?? 0) + (c.maxHp ? 1 : 0)).toBeGreaterThan(0);
      for (const m of c.passives ?? []) expect(m.value).toBeLessThan(0);
      if (c.maxHp) expect(c.maxHp).toBeLessThan(0);
      for (const m of c.passives ?? []) if (m.field === 'accuracy') expect(Math.abs(m.value) % 5).toBe(0);
    }
    expect(new Set(CURSES.map((c) => JSON.stringify([c.passives, c.maxHp]))).size).toBe(30);
  });

  it('los Treasures valen XP y tienen un efecto equipado distinto', () => {
    for (const t of TREASURES) {
      expect(t.xp).toBeGreaterThan(0);
      expect((t.passives?.length ?? 0) + (t.triggers?.length ?? 0)).toBeGreaterThan(0);
      expect(t.text).toContain(`${t.xp} XP`);
    }
    expect(new Set(TREASURES.map((t) => JSON.stringify([t.passives, t.triggers]))).size).toBe(30);
  });

  it('aparecen en la Bitácora', () => {
    const c = catalog();
    expect(c.trap).toHaveLength(30);
    expect(c.curse).toHaveLength(30);
    expect(c.treasure).toHaveLength(30);
  });
});
