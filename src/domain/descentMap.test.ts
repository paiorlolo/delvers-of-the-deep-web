import { describe, expect, it } from 'vitest';
import { createCombatWith } from './combat';
import {
  createDescentMap,
  currentNode,
  encounterRange,
  enterNode,
  findNode,
  FIRST_INN_ROW,
  isReachable,
  isRest,
  mapDepth,
  mapRows,
  MAX_EXITS,
  MAX_ROW,
  MIN_ROW,
  openExits,
  resolveNode,
  type DescentMap,
} from './descentMap';
import { createSession, enterMap, healParty, partyUnits, returnToInn, winCrypt } from './session';

/** Baja `steps` veces eligiendo una salida abierta según `pick`. */
function walk(m: DescentMap, steps: number, pick: (i: number, n: number) => number = () => 0): DescentMap {
  for (let i = 0; i < steps; i++) {
    const ex = openExits(m);
    m = resolveNode(enterNode(m, ex[pick(i, ex.length) % ex.length]!));
  }
  return m;
}

const SEEDS = [1, 2, 3, 5, 42, 999, 12345];

describe('Mapa de descenso', () => {
  it('empieza al pie de la escalera con tres salidas abiertas a Crypts', () => {
    const m = createDescentMap(7);
    expect(currentNode(m).kind).toBe('start');
    expect(openExits(m)).toEqual(['1-0', '1-1', '1-2']);
    expect(openExits(m).map((id) => findNode(m, id).kind)).toEqual(['crypt', 'crypt', 'crypt']);
  });

  it('no crece: filas de 2 a 4 lugares, 1 a 3 salidas, sin cruces y todo lugar con entrada', () => {
    for (const seed of SEEDS) {
      const rows = mapRows(seed, 120);
      for (let r = 0; r < rows.length - 1; r++) {
        const row = rows[r]!;
        const below = rows[r + 1]!;
        if (r > 0) {
          expect(row.length).toBeGreaterThanOrEqual(MIN_ROW);
          expect(row.length).toBeLessThanOrEqual(MAX_ROW);
        }
        const entered = new Set<string>();
        let last = 0;
        for (const n of row) {
          expect(n.exits.length).toBeGreaterThanOrEqual(1);
          expect(n.exits.length).toBeLessThanOrEqual(r === 0 ? 3 : MAX_EXITS);
          const idx = n.exits.map((e) => Number(e.split('-')[1]));
          expect(idx[0]!).toBeGreaterThanOrEqual(last); // sin cruces
          idx.forEach((v, k) => k > 0 && expect(v).toBe(idx[k - 1]! + 1)); // vecinos
          last = idx[idx.length - 1]!;
          n.exits.forEach((e) => entered.add(e));
        }
        expect(entered.size).toBe(below.length);
      }
    }
  });

  it('no es homogéneo: hay filas de distinto ancho, lugares de 1, 2 y 3 salidas y pasadizos', () => {
    const rows = mapRows(42, 150);
    expect(new Set(rows.slice(1).map((r) => r.length)).size).toBeGreaterThanOrEqual(3);
    expect(new Set(rows.slice(1).flat().filter((n) => n.kind !== 'corridor').map((n) => n.exits.length))).toEqual(new Set([1, 2, 3]));
    expect(rows.flat().some((n) => n.kind === 'corridor')).toBe(true);
  });

  it('un pasadizo es un atajo: una sola salida y elegirlo baja dos filas', () => {
    for (const seed of SEEDS) {
      const rows = mapRows(seed, 100);
      for (const c of rows.flat().filter((n) => n.kind === 'corridor')) {
        expect(c.exits).toHaveLength(1);
        expect(c.encounters).toBeUndefined();
        expect(findNode(createDescentMap(seed), c.exits[0]!).kind).not.toBe('corridor');
      }
      // Recorrer buscando un pasadizo y tomarlo.
      let m = createDescentMap(seed);
      for (let k = 0; k < 80; k++) {
        const via = currentNode(m).exits.find((e) => findNode(m, e).kind === 'corridor');
        if (via) {
          const target = findNode(m, via).exits[0]!;
          expect(openExits(m)).toContain(target);
          const after = enterNode(m, target);
          expect(mapDepth(after)).toBe(mapDepth(m) + 2);
          expect(after.path.slice(-2)).toEqual([via, target]);
          break;
        }
        m = walk(m, 1, (i) => k + i);
      }
    }
  });

  it('un punto de descanso siempre lleva a Crypts y el Inn no aparece antes de la fila 3', () => {
    for (const seed of SEEDS) {
      const m = createDescentMap(seed);
      const rows = mapRows(seed, 80);
      const kinds = new Set<string>();
      for (const n of rows.slice(0, -1).flat()) {
        kinds.add(n.kind);
        if (n.kind === 'inn') expect(n.row).toBeGreaterThanOrEqual(FIRST_INN_ROW);
        if (n.row === 1) expect(n.kind).toBe('crypt');
        if (isRest(n.kind)) {
          for (const e of n.exits) {
            const next = findNode(m, e);
            const real = next.kind === 'corridor' ? findNode(m, next.exits[0]!) : next;
            expect(isRest(real.kind)).toBe(false);
          }
        }
      }
      for (const k of ['crypt', 'inn', 'heal', 'levelup']) expect(kinds).toContain(k);
    }
  });

  it('cada Crypt muestra su número de Encounters, con un rango que sube al bajar (2–3, 2–4, 3–4, 3–5…)', () => {
    expect([1, 4, 7, 10, 13].map(encounterRange)).toEqual([[2, 3], [2, 4], [3, 4], [3, 5], [4, 5]]);
    for (const n of mapRows(3, 60).flat()) {
      if (n.kind === 'crypt') {
        const [lo, hi] = encounterRange(n.row);
        expect(n.encounters).toBeGreaterThanOrEqual(lo);
        expect(n.encounters).toBeLessThanOrEqual(hi);
      } else expect(n.encounters).toBeUndefined();
    }
  });

  it('no tiene fin y es determinista', () => {
    const m = walk(createDescentMap(11), 150, (i) => i * 7);
    expect(mapDepth(m)).toBeGreaterThanOrEqual(150);
    expect(JSON.stringify(mapRows(11, 30))).toBe(JSON.stringify(mapRows(11, 30)));
  });

  it('las salidas se abren recién al resolver el lugar y solo se puede entrar a ellas', () => {
    const m = createDescentMap(3);
    const inside = enterNode(m, '1-0');
    expect(inside.current).toBe('1-0');
    expect(openExits(inside)).toEqual([]);
    expect(enterNode(inside, findNode(inside, '1-0').exits[0]!)).toBe(inside);
    const done = resolveNode(inside);
    expect(openExits(done).length).toBeGreaterThan(0);
    expect(enterNode(done, '2-99')).toBe(done);
    expect(isReachable(done, '1-2')).toBe(false);
    expect(isReachable(done, openExits(done)[0]!)).toBe(true);
  });
});

describe('Session y mapa', () => {
  it('el mapa se crea al bajar por primera vez y se conserva al volver al Inn', () => {
    const s = enterMap(createSession(4));
    expect(s.map).toBeDefined();
    const moved = { ...s, map: walk(s.map!, 2) };
    const back = returnToInn(moved);
    expect(back.map).toBe(moved.map);
    expect(enterMap(back).map).toBe(moved.map);
    expect(back.exitBlocked).toBe(false);
    expect(back.rockGoneNotice).toBe(true);
  });

  it('ganar una Crypt no cura; curar la Party o volver al Inn sí', () => {
    const s = createSession(2);
    const c = createCombatWith(1, partyUnits(s), ['mon.test.ghoul']);
    const hurt = { ...c, units: c.units.map((u) => (u.side === 'hero' ? { ...u, hp: 1 } : u)), xp: 4 };
    const after = winCrypt(s, hurt);
    expect(after.party[0]!.hp).toBe(1);
    expect(after.xp).toBe(s.xp + 4);
    expect(after.threat).toBe(1);
    expect(healParty(after).party[0]!.hp).toBe(partyUnits(s)[0]!.maxHp);
    expect(returnToInn(after).party[0]!.hp).toBe(partyUnits(s)[0]!.maxHp);
  });
});
