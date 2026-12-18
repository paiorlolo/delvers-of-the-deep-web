import { describe, expect, it } from 'vitest';
import { CURSES, TRAPS, TREASURES } from '../content/encounters';
import { MONSTERS } from '../content/provisional';
import { derivedStat } from '../engine/modifiers';
import { createCombatWith } from './combat';
import {
  assignCurse,
  continueCrypt,
  currentEncounter,
  ENCOUNTER_ORDER,
  openCrypt,
  partyWiped,
  rollCurse,
  rollEncounters,
  rollTrap,
  stepEncounters,
  takeTreasure,
  trapEligible,
  treasureBlocker,
  winMonsters,
  type EncounterPools,
} from './crypt';
import { enterNode, openExits } from './descentMap';
import { createSession, enterMap, partyUnits, returnToInn, type SessionState } from './session';

/** Session ya en una Crypt del mapa (sin resolver). */
function atCrypt(seed: number): SessionState {
  const s = enterMap(createSession(seed));
  return { ...s, map: enterNode(s.map!, openExits(s.map!)[0]!) };
}

const only = (k: keyof EncounterPools, list: readonly { id: string }[]): EncounterPools => ({
  curse: [], trap: [], monster: [], treasure: [], [k]: list,
});

describe('Encounters aleatorios de una Crypt', () => {
  it('sortea N Encounters sin repetir, en el orden Curses, Traps, Monsters, Treasures', () => {
    for (let seed = 0; seed < 40; seed++) {
      const s = createSession(seed);
      const { encounters } = rollEncounters(s, 6);
      expect(encounters).toHaveLength(6);
      expect(new Set(encounters.map((e) => e.id)).size).toBe(6);
      const order = encounters.map((e) => ENCOUNTER_ORDER.indexOf(e.kind));
      expect(order).toEqual([...order].sort((a, b) => a - b));
      expect(encounters.some((e) => s.discovered.includes(e.id))).toBe(false);
      expect(rollEncounters(s, 6)).toEqual(rollEncounters(s, 6));
    }
  });

  it('salen los cuatro tipos', () => {
    const kinds = new Set<string>();
    for (let seed = 0; seed < 20; seed++) rollEncounters(createSession(seed), 4).encounters.forEach((e) => kinds.add(e.kind));
    expect([...kinds].sort()).toEqual(['curse', 'monster', 'trap', 'treasure']);
  });

  it('si no queda contenido sin usar, salen menos', () => {
    const s = createSession(1);
    expect(rollEncounters(s, 5, only('treasure', TREASURES.slice(0, 2))).encounters).toHaveLength(2);
  });

  it('cada Encounter se revela recién cuando le toca; los Monsters, todos juntos', () => {
    const pools: EncounterPools = { curse: [], trap: [], monster: MONSTERS.slice(0, 3), treasure: TREASURES.slice(0, 3) };
    const s = openCrypt(atCrypt(2), 'x', 4, pools);
    const step = stepEncounters(s.crypt!);
    expect(step.every((e) => e.kind === 'monster')).toBe(true);
    for (const e of s.crypt!.encounters) expect(s.discovered.includes(e.id)).toBe(step.includes(e));
  });
});

describe('Resolución de una Crypt', () => {
  it('al terminar la Crypt sube el Threat 1 y se abren las salidas del mapa', () => {
    const s = openCrypt(atCrypt(3), 'x', 2, only('treasure', TREASURES));
    expect(s.map!.resolved).toBe(false);
    const a = takeTreasure(s, { to: 'bank' });
    expect(a.crypt).toBeDefined();
    const b = takeTreasure(a, { to: 'bank' });
    expect(b.crypt).toBeUndefined();
    expect(b.threat).toBe(s.threat + 1);
    expect(b.map!.resolved).toBe(true);
    const banked = s.crypt!.encounters.reduce((acc, e) => acc + TREASURES.find((t) => t.id === e.id)!.xp, 0);
    expect(b.xp).toBe(s.xp + banked);
  });

  it('una Crypt sin Encounters queda resuelta y también sube el Threat', () => {
    const s = atCrypt(3);
    const done = openCrypt(s, 'x', 3, only('treasure', []));
    expect(done.crypt).toBeUndefined();
    expect(done.threat).toBe(1);
    expect(done.map!.resolved).toBe(true);
  });

  it('Treasure equipado: ocupa un slot y su efecto cuenta; la Bag tiene tope', () => {
    const golden = TREASURES.find((t) => t.id === 'treasure.ruby_ring')!;
    const s = openCrypt(atCrypt(5), 'x', 1, only('treasure', [golden]));
    const hero = s.party[0]!.heroId;
    const before = derivedStat(partyUnits(s), partyUnits(s)[0]!, 'attack').n;
    const after = takeTreasure(s, { to: 'hero', heroId: hero });
    expect(after.party[0]!.attachments).toContain(golden.id);
    expect(derivedStat(partyUnits(after), partyUnits(after)[0]!, 'attack').n).toBe(before + 1);
    expect(treasureBlocker({ ...s, bag: ['a', 'b', 'c'] }, { to: 'bag' })).not.toBe('');
  });

  it('Curse: Holiness Check de toda la Party; si fracasa, un Hero la recibe y se quita en el Inn', () => {
    let failed = false;
    let passed = false;
    for (let seed = 0; seed < 60 && !(failed && passed); seed++) {
      const s = openCrypt(atCrypt(seed), 'x', 1, only('curse', CURSES.filter((c) => c.maxHp)));
      const curse = CURSES.find((c) => c.id === currentEncounter(s.crypt!)!.id)!;
      const r = rollCurse(s);
      const o = r.crypt!.outcome!;
      expect(o.checks).toHaveLength(s.party.length);
      expect(o.success).toBe(o.hits >= curse.tn);
      if (o.success) {
        passed = true;
        expect(r.xp).toBe(s.xp + curse.xp);
        expect(continueCrypt(r).crypt).toBeUndefined();
        continue;
      }
      failed = true;
      expect(o.needsAssign).toBe(true);
      expect(continueCrypt(r)).toBe(r);
      const hero = r.party[0]!.heroId;
      const cursed = assignCurse(r, hero);
      expect(cursed.party[0]!.attachments).toContain(curse.id);
      const maxBefore = partyUnits(r)[0]!.maxHp;
      expect(partyUnits(cursed)[0]!.maxHp).toBe(Math.max(1, maxBefore + curse.maxHp!));
      const done = continueCrypt(cursed);
      expect(done.crypt).toBeUndefined();
      const inn = returnToInn(done);
      expect(inn.party[0]!.attachments).not.toContain(curse.id);
      expect(inn.party[0]!.hp).toBe(maxBefore);
    }
    expect(failed && passed).toBe(true);
  });

  it('Trap: participantes elegibles; si fracasa, la penalidad se aplica y puede matar', () => {
    const blade = TRAPS.find((t) => t.id === 'trap.trapdoor_chute')!; // 1 Hero, Skill 3, 3 de daño
    let failed = false;
    for (let seed = 0; seed < 60 && !failed; seed++) {
      const s = openCrypt(atCrypt(seed), 'x', 1, only('trap', [blade]));
      const hero = s.party[0]!.heroId;
      expect(trapEligible(s, blade)).toEqual([hero]);
      expect(rollTrap(s, [])).toBe(s);
      const r = rollTrap(s, [hero]);
      const o = r.crypt!.outcome!;
      if (o.success) continue;
      failed = true;
      const hp = s.party[0]!.hp;
      if (hp <= 3) {
        expect(o.dead).toEqual([hero]);
        expect(partyWiped(r)).toBe(true);
      } else expect(r.party[0]!.hp).toBe(hp - 3);
    }
    expect(failed).toBe(true);
  });

  it('Trap con penalidad de Stats: dura hasta volver al Inn', () => {
    const acid = TRAPS.find((t) => t.id === 'trap.acid_drip')!; // Attack N −1
    for (let seed = 0; seed < 60; seed++) {
      const s = openCrypt(atCrypt(seed), 'x', 1, only('trap', [acid]));
      const r = rollTrap(s, [s.party[0]!.heroId]);
      if (r.crypt!.outcome!.success) continue;
      const n = (x: SessionState) => derivedStat(partyUnits(x), partyUnits(x)[0]!, 'attack').n;
      expect(n(r)).toBe(Math.max(0, n(s) - 1));
      expect(n(returnToInn(continueCrypt(r)))).toBe(n(s));
      return;
    }
    throw new Error('Ninguna semilla falló la Trap');
  });

  it('los Monsters se enfrentan juntos y al ganar se sigue con los Treasures', () => {
    const pools: EncounterPools = { curse: [], trap: [], monster: MONSTERS.slice(0, 2), treasure: TREASURES.slice(0, 1) };
    const s = openCrypt(atCrypt(7), 'x', 3, pools);
    const monsters = stepEncounters(s.crypt!).map((e) => e.id);
    expect(monsters.length).toBeGreaterThan(0);
    const c = createCombatWith(1, partyUnits(s), monsters);
    const won = winMonsters(s, { ...c, xp: 5 });
    expect(won.xp).toBe(s.xp + 5);
    const next = won.crypt ? currentEncounter(won.crypt) : undefined;
    if (next) expect(next.kind).toBe('treasure');
    else expect(won.threat).toBe(1);
  });
});
