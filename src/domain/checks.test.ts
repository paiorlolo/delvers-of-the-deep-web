import { describe, expect, it } from 'vitest';
import { chanceAtLeast, expectedHits, hitDistribution, rollCheck, sumHits } from './checks';
import { createRng } from './rng';

describe('Checks', () => {
  it('Accuracy 0% nunca acierta y 100% siempre acierta', () => {
    const rng = createRng(1);
    for (let i = 0; i < 50; i++) {
      expect(rollCheck(rng, 'a', 'attack', 4, 0).hits).toBe(0);
      expect(rollCheck(rng, 'a', 'attack', 4, 100).hits).toBe(4);
    }
  });

  it('N = 0 no tira ni acierta', () => {
    const r = rollCheck(createRng(1), 'a', 'magic', 0, 70);
    expect(r.rolls).toEqual([]);
    expect(r.hits).toBe(0);
  });

  it('hace N intentos independientes y cuenta roll <= accuracy', () => {
    const r = rollCheck(createRng(42), 'a', 'attack', 4, 75);
    expect(r.rolls).toHaveLength(4);
    expect(r.hits).toBe(r.rolls.filter((x) => x <= 75).length);
  });

  it('es determinista con la misma semilla', () => {
    const a = rollCheck(createRng(7), 'a', 'skill', 6, 55);
    const b = rollCheck(createRng(7), 'a', 'skill', 6, 55);
    expect(a).toEqual(b);
  });

  it('Party Check suma éxitos individuales (no promedia Accuracy)', () => {
    const rng = createRng(3);
    const r1 = rollCheck(rng, 'a', 'holiness', 2, 100);
    const r2 = rollCheck(rng, 'b', 'holiness', 3, 0);
    expect(sumHits([r1, r2])).toBe(2);
  });

  it('Expected Hits = N × Accuracy / 100', () => {
    expect(expectedHits(4, 75)).toBe(3);
    expect(expectedHits(3, 70)).toBeCloseTo(2.1);
  });

  it('la distribución binomial suma 1 y la frecuencia empírica se acerca', () => {
    const dist = hitDistribution(4, 75);
    expect(dist.reduce((a, b) => a + b, 0)).toBeCloseTo(1);
    expect(chanceAtLeast(4, 75, 0)).toBe(1);
    expect(chanceAtLeast(4, 75, 4)).toBeCloseTo(0.75 ** 4);
    const rng = createRng(99);
    let total = 0;
    const trials = 20000;
    for (let i = 0; i < trials; i++) total += rollCheck(rng, 'a', 'attack', 4, 75).hits;
    expect(total / trials).toBeCloseTo(3, 1);
  });
});
