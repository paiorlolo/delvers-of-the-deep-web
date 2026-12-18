import { describe, expect, it } from 'vitest';
import { createCombatWith } from './combat';
import {
  createDescentMap,
  currentNode,
  enterNode,
  findNode,
  FIRST_INN_ROW,
  isReachable,
  isRest,
  mapDepth,
  nodeAt,
  openExits,
  resolveNode,
  type DescentMap,
} from './descentMap';
import { createSession, enterMap, healParty, partyUnits, returnToInn, winCrypt } from './session';

/** Baja `steps` filas eligiendo siempre la salida `pick` (0 o 1). */
function walk(m: DescentMap, steps: number, pick: (i: number) => 0 | 1 = () => 0): DescentMap {
  for (let i = 0; i < steps; i++) m = resolveNode(enterNode(m, openExits(m)[pick(i)]!));
  return m;
}

describe('Mapa de descenso', () => {
  it('empieza al pie de la escalera con dos salidas abiertas a Crypts', () => {
    const m = createDescentMap(7);
    expect(currentNode(m).kind).toBe('start');
    expect(openExits(m)).toEqual(['1-0', '1-1']);
    expect(openExits(m).map((id) => findNode(m, id).kind)).toEqual(['crypt', 'crypt']);
  });

  it('cada nodo bifurca en dos salidas vecinas, sin cruces, y caminos vecinos se juntan', () => {
    const m = createDescentMap(3);
    for (let r = 0; r < 20; r++) {
      for (let i = 0; i <= r; i++) {
        const n = nodeAt(m.seed, r, i);
        expect(n.exits).toEqual([`${r + 1}-${i}`, `${r + 1}-${i + 1}`]);
      }
    }
    // El nodo 1 de la fila 2 tiene dos entradas.
    expect(nodeAt(1, 1, 0).exits[1]).toBe(nodeAt(1, 1, 1).exits[0]);
  });

  it('un punto de descanso siempre lleva a Crypts y el Inn no aparece antes de la fila 3', () => {
    for (const seed of [1, 5, 42]) {
      const kinds = new Set<string>();
      for (let r = 0; r < 40; r++) {
        for (let i = 0; i <= r; i++) {
          const n = nodeAt(seed, r, i);
          kinds.add(n.kind);
          if (n.kind === 'inn') expect(r).toBeGreaterThanOrEqual(FIRST_INN_ROW);
          if (r < 2) expect(['start', 'crypt']).toContain(n.kind);
          if (isRest(n.kind)) n.exits.forEach((e) => expect(isRest(findNode({ ...createDescentMap(seed) }, e).kind)).toBe(false));
        }
      }
      expect(kinds).toEqual(new Set(['start', 'crypt', 'inn', 'heal', 'levelup']));
    }
  });

  it('no tiene fin y es determinista: el mismo nodo es igual para la misma semilla', () => {
    const m = walk(createDescentMap(11), 200, (i) => (i % 3 ? 1 : 0));
    expect(mapDepth(m)).toBe(200);
    expect(m.path).toHaveLength(201);
    expect(nodeAt(11, 150, 40)).toEqual(nodeAt(11, 150, 40));
  });

  it('las salidas se abren recién al resolver el nodo y solo se puede entrar a ellas', () => {
    const m = createDescentMap(3);
    const [left, right] = openExits(m);
    const inside = enterNode(m, left!);
    expect(inside.current).toBe(left);
    expect(openExits(inside)).toEqual([]);
    expect(enterNode(inside, findNode(inside, left!).exits[0])).toBe(inside);
    const done = resolveNode(inside);
    expect(openExits(done)).toEqual(findNode(done, left!).exits);
    expect(enterNode(done, right!)).toBe(done);
    expect(isReachable(done, right!)).toBe(false);
    expect(isReachable(done, '5-0')).toBe(true);
    expect(isReachable(done, '5-5')).toBe(false);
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
