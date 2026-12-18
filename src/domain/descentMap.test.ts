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
  it('empieza al pie de la escalera con tres salidas abiertas a Crypts', () => {
    const m = createDescentMap(7);
    expect(currentNode(m).kind).toBe('start');
    expect(openExits(m)).toEqual(['1-0', '1-1', '1-2']);
    expect(openExits(m).map((id) => findNode(m, id).kind)).toEqual(['crypt', 'crypt', 'crypt']);
  });

  it('el ancho no crece: 3 lugares por fila y 2 o 3 opciones por paso (Rodrigo, 2026-12-18)', () => {
    for (let r = 1; r < 30; r++) {
      expect(nodeAt(3, r, 0).exits).toEqual([`${r + 1}-0`, `${r + 1}-1`]);
      expect(nodeAt(3, r, 1).exits).toEqual([`${r + 1}-0`, `${r + 1}-1`, `${r + 1}-2`]);
      expect(nodeAt(3, r, 2).exits).toEqual([`${r + 1}-1`, `${r + 1}-2`]);
    }
  });

  it('un punto de descanso siempre lleva a Crypts y el Inn no aparece antes de la fila 3', () => {
    for (const seed of [1, 5, 42]) {
      const kinds = new Set<string>();
      for (let r = 0; r < 40; r++) {
        for (let i = r === 0 ? 1 : 0; i < (r === 0 ? 2 : 3); i++) {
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
    expect(m.current.split('-')[1]).toMatch(/[012]/);
    expect(mapDepth(m)).toBe(200);
    expect(m.path).toHaveLength(201);
    expect(nodeAt(11, 150, 2)).toEqual(nodeAt(11, 150, 2));
  });

  it('las salidas se abren recién al resolver el nodo y solo se puede entrar a ellas', () => {
    const m = createDescentMap(3);
    const inside = enterNode(m, '1-0');
    expect(inside.current).toBe('1-0');
    expect(openExits(inside)).toEqual([]);
    expect(enterNode(inside, '2-0')).toBe(inside);
    const done = resolveNode(inside);
    expect(openExits(done)).toEqual(['2-0', '2-1']);
    expect(enterNode(done, '2-2')).toBe(done);
    expect(isReachable(done, '1-2')).toBe(false);
    expect(isReachable(done, '2-2')).toBe(false);
    expect(isReachable(done, '3-2')).toBe(true);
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
