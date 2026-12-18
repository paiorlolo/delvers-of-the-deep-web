import { describe, expect, it } from 'vitest';
import { CM_EVENT_IDS, CM_EVENTS, cmEntityId, GENERIC_ZOMBIE, undeadId } from '../content/cryptmaster';
import { EMBLEMS } from '../art/emblems';
import { catalog } from './bitacora';
import { TRAPS, TREASURES } from '../content/encounters';
import { MONSTERS, TEST_HEROES } from '../content/provisional';
import { checkStat } from '../engine/modifiers';
import { activatableHeroes, apply, createCombatWith, heroUnit, living, needsBreathTarget, type CombatSetup, type CombatState } from './combat';
import {
  chooseEntrapped,
  continueCrypt,
  cryptCombat,
  cryptmasterRoll,
  currentEncounter,
  DOORS_TIME_LOSS,
  doorsFailed,
  needsEntrapment,
  openCrypt,
  rollDoors,
  rollTrap,
  takeTreasure,
  trapTn,
  type EncounterPools,
} from './crypt';
import { enterNode, openExits } from './descentMap';
import { createSession, enterMap, type SessionState } from './session';
import type { Unit } from './types';

const [WARRIOR, ROGUE, MAGE, CLERIC] = TEST_HEROES.map((h) => h.id) as [string, string, string, string];
const [GHOUL, SKELETON, RAT] = ['mon.test.ghoul', 'mon.test.skeleton', 'mon.test.crypt_rat'];

const party = (ids: string[]) => ids.map((id) => heroUnit(id, []));
const combat = (seed: number, heroes: Unit[], monsters: string[], setup: CombatSetup) => createCombatWith(seed, heroes, monsters, setup);

/** Juega el combate solo: Monsters con su AI, Heroes atacando al primer Monster vivo. */
function autoplay(s: CombatState, max = 200): CombatState {
  for (let i = 0; i < max && !s.outcome; i++) {
    if (s.turn === 'monster') {
      const breath = needsBreathTarget(s) ? living(s, 'hero')[0]!.uid : undefined;
      s = apply(s, { type: 'monsterAct', ...(breath && { breathTargetUid: breath }) });
    } else {
      const hero = activatableHeroes(s)[0]!;
      s = apply(s, { type: 'heroAttack', heroUid: hero.uid, targetUid: living(s, 'monster')[0]!.uid });
    }
  }
  return s;
}

const cmLog = (s: CombatState, event: string) => s.log.filter((e) => e.type === 'cmTriggered' && e.event === event);

/** Session con una Party de prueba, ya en una Crypt del mapa (sin resolver). */
function atCrypt(seed: number, heroes: string[] = [WARRIOR, ROGUE]): SessionState {
  const s = enterMap(createSession(seed));
  return {
    ...s,
    party: heroes.map((heroId) => ({ heroId, hp: heroUnit(heroId, []).maxHp, attachments: [] })),
    map: enterNode(s.map!, openExits(s.map!)[0]!),
  };
}

const pools = (p: Partial<EncounterPools>): EncounterPools => ({ curse: [], trap: [], monster: [], treasure: [], ...p });

describe('Catálogo de Cryptmaster Events', () => {
  it('tiene los 24 eventos de la lista de Rodrigo, en orden', () => {
    expect(CM_EVENTS).toHaveLength(24);
    expect(CM_EVENTS.map((e) => e.number)).toEqual(CM_EVENT_IDS.map((_, i) => i + 1));
    expect(new Set(CM_EVENTS.map((e) => e.name)).size).toBe(24);
  });

  it('cada evento tiene un emblema propio y una entrada en la Bitácora', () => {
    for (const e of CM_EVENTS) expect(EMBLEMS[e.icon]?.length).toBeGreaterThan(0);
    expect(new Set(CM_EVENTS.map((e) => JSON.stringify(EMBLEMS[e.icon]))).size).toBe(24);
    expect(catalog().event.map((x) => x.id)).toEqual(CM_EVENTS.map((e) => e.entityId));
  });
});

describe('Cryptmaster Roll', () => {
  it('con Threat 0 no se tira', () => {
    const s = createSession(1);
    expect(cryptmasterRoll(s).roll).toBeUndefined();
  });

  it('con Threat 5 siempre se dispara y el Threat vuelve a 0', () => {
    for (let seed = 0; seed < 30; seed++) {
      const { session, roll } = cryptmasterRoll({ ...createSession(seed), threat: 5 });
      expect(roll?.event).toBeDefined();
      expect(session.threat).toBe(0);
    }
  });

  it('con Threat T se dispara cerca de T/5 de las veces; si no, el Threat se conserva', () => {
    let fired = 0;
    for (let seed = 0; seed < 1000; seed++) {
      const { session, roll } = cryptmasterRoll({ ...createSession(seed), threat: 2 });
      if (roll!.event) fired++;
      else expect(session.threat).toBe(2);
    }
    expect(fired / 1000).toBeGreaterThan(0.33);
    expect(fired / 1000).toBeLessThan(0.47);
  });

  it('el evento queda en la Crypt y hay que ver el aviso', () => {
    const s = openCrypt({ ...atCrypt(3), threat: 5 }, 'x', 2, pools({ treasure: TREASURES.slice(0, 5) }));
    expect(s.crypt!.event).toBeDefined();
    expect(s.crypt!.announced).toBe(false);
    expect(s.threat).toBe(0);
    expect(s.discovered).toContain(cmEntityId(s.crypt!.event!));
  });
});

describe('Eventos que cambian la Crypt', () => {
  it('Spoils: un Encounter más', () => {
    const s = openCrypt(atCrypt(1), 'x', 2, pools({ treasure: TREASURES.slice(0, 5) }), 'spoils');
    expect(s.crypt!.encounters).toHaveLength(3);
  });

  it('Onslaught: agrega 3 de 5 robados, primero los Monsters', () => {
    const p = pools({ monster: MONSTERS.slice(0, 2), treasure: TREASURES.slice(0, 10) });
    const s = openCrypt(atCrypt(1), 'x', 1, p, 'onslaught');
    const kinds = s.crypt!.encounters.map((e) => e.kind);
    expect(kinds).toHaveLength(4);
    // Si alguno de los 5 robados era un Monster, entra antes que cualquier Treasure robado.
    expect(kinds.filter((k) => k === 'treasure').length).toBeGreaterThanOrEqual(2);
  });

  it('Raise from the Dead: un Hero muerto como Monster, o un Generic Zombie', () => {
    const p = pools({ treasure: TREASURES.slice(0, 5) });
    const zombie = openCrypt(atCrypt(1), 'x', 1, p, 'raise_dead');
    expect(zombie.crypt!.encounters.map((e) => e.id)).toContain(GENERIC_ZOMBIE.id);
    expect(zombie.discovered).not.toContain(GENERIC_ZOMBIE.id);
    const raised = openCrypt({ ...atCrypt(1), fallen: [MAGE] }, 'x', 1, p, 'raise_dead');
    expect(raised.crypt!.encounters[0]).toEqual({ kind: 'monster', id: undeadId(MAGE) });
  });

  it('Dwarven Doors: si no cede, la Party vuelve al Inn, pierde Time y la Crypt queda sin explorar', () => {
    let failed: SessionState | undefined;
    for (let seed = 0; seed < 40 && !failed; seed++) {
      const s = rollDoors(openCrypt({ ...atCrypt(seed, [MAGE, CLERIC]), time: 4 }, 'x', 2, pools({ treasure: TREASURES.slice(0, 5) }), 'dwarven_doors'));
      if (doorsFailed(s.crypt)) failed = s;
    }
    expect(failed).toBeDefined();
    const back = continueCrypt(failed!);
    expect(back.crypt).toBeUndefined();
    expect(back.time).toBe(4 - DOORS_TIME_LOSS);
    expect(back.map!.resolved).toBe(true);
    expect(back.map!.current).toBe('0-0');
    expect(back.discovered.some((id) => TREASURES.some((t) => t.id === id))).toBe(false);
  });

  it('Dwarven Doors: con la puerta abierta se entra y recién ahí se revela el primer Encounter', () => {
    const p = pools({ treasure: TREASURES.slice(0, 5) });
    const opened = openCrypt(atCrypt(1), 'x', 2, p, 'dwarven_doors');
    expect(opened.crypt!.gate).toBe('pending');
    const forced = { ...opened, crypt: { ...opened.crypt!, gate: { checks: [], hits: 9, tn: 6, success: true } } };
    const inside = continueCrypt(forced);
    expect(inside.crypt!.gate).toBeUndefined();
    expect(inside.discovered).toContain(currentEncounter(inside.crypt!)!.id);
  });

  it('Elaborate Trap: la Trap pide 3 éxitos más', () => {
    const s = openCrypt(atCrypt(1), 'x', 1, pools({ trap: TRAPS.slice(0, 1) }), 'elaborate_trap');
    expect(trapTn(s.crypt!, TRAPS[0]!)).toBe(TRAPS[0]!.tn + 3);
  });

  it("Deadly Snare e It's a trap!: si falla, más daño y la penalidad alcanza a toda la Party", () => {
    const trap = TRAPS.find((t) => t.penalty.some((p) => p.kind === 'damage' && p.to === 'participants') && !t.restriction)!;
    const dmg = trap.penalty.find((p) => p.kind === 'damage')!.amount;
    const heroes = [WARRIOR, CLERIC];
    const hpOf = (s: SessionState, id: string) => s.party.find((m) => m.heroId === id)?.hp ?? 0;
    for (const event of ['deadly_snare', 'its_a_trap'] as const) {
      for (let seed = 0; seed < 40; seed++) {
        const s = openCrypt(atCrypt(seed, heroes), 'x', 1, pools({ trap: [trap] }), event);
        const after = rollTrap({ ...s, crypt: { ...s.crypt!, encounters: [{ kind: 'trap', id: trap.id }] } }, [WARRIOR]);
        if (after.crypt!.outcome!.success) continue;
        const w = heroUnit(WARRIOR, []).maxHp;
        const c = heroUnit(CLERIC, []).maxHp;
        if (event === 'deadly_snare') {
          expect(hpOf(after, WARRIOR)).toBe(Math.max(0, w - dmg - 2));
          expect(hpOf(after, CLERIC)).toBe(c);
        } else {
          expect(hpOf(after, CLERIC)).toBe(c - dmg);
        }
        break;
      }
    }
  });

  it('Hidden Treasure: el azar decide en lugar del jugador', () => {
    const results = new Set<string>();
    for (let seed = 0; seed < 30; seed++) {
      const s = openCrypt(atCrypt(seed), 'x', 1, pools({ treasure: TREASURES.slice(0, 5) }), 'hidden_treasure');
      const t = currentEncounter(s.crypt!)!.id;
      const after = takeTreasure(s, { to: 'bag' });
      results.add(after.bag.includes(t) ? 'bag' : after.party.some((m) => m.attachments.includes(t)) ? 'hero' : 'bank');
    }
    expect(results.has('bank')).toBe(true);
    expect(results.has('hero')).toBe(true);
  });

  it('Dungeon Plans: el Cryptmaster se queda con el Treasure más valioso de la Party', () => {
    const sorted = [...TREASURES].sort((a, b) => a.xp - b.xp);
    const best = sorted[sorted.length - 1]!;
    const worst = sorted[0]!;
    const other = sorted.find((t) => t.xp > worst.xp && t.xp < best.xp)!;
    const base = { ...atCrypt(1), bag: [best.id] };
    const s = openCrypt(base, 'x', 2, pools({ treasure: [worst, other] }), 'dungeon_plans');
    expect(s.bag).toEqual([worst.id]);
    expect(s.crypt!.encounters.map((e) => e.id)).not.toContain(worst.id);
    expect(s.crypt!.notices?.[0]).toMatch(/Dungeon Plans/);
  });

  it('Entrapment: con más de un Hero hay que elegir al atrapado antes del combate', () => {
    const s = openCrypt(atCrypt(1), 'x', 1, pools({ monster: [MONSTERS[0]!] }), 'entrapment');
    expect(needsEntrapment(s)).toBe(true);
    const chosen = chooseEntrapped(s, ROGUE);
    expect(cryptCombat(chosen).setup.sidelined).toBe(ROGUE);
  });

  it("Equipment y King's Hoard: los Monsters reciben Items del mazo o los Treasures de la Crypt", () => {
    const eq = cryptCombat(openCrypt(atCrypt(1), 'x', 2, pools({ monster: MONSTERS.slice(0, 2) }), 'equipment'));
    for (const id of eq.monsters) expect(eq.setup.monsterAttachments?.[id]).toHaveLength(1);
    const hoardCrypt = openCrypt(atCrypt(1), 'x', 3, pools({ monster: MONSTERS.slice(0, 1), treasure: TREASURES.slice(0, 2) }), 'kings_hoard');
    const hoard = cryptCombat(hoardCrypt);
    const treasures = hoardCrypt.crypt!.encounters.filter((e) => e.kind === 'treasure').map((e) => e.id);
    expect(Object.values(hoard.setup.monsterAttachments ?? {}).flat().sort()).toEqual([...treasures].sort());
  });
});

describe('Eventos en combate', () => {
  it('Tail Strike: después de atacar, el mismo Monster ataca otra vez', () => {
    const s = apply(combat(1, party([WARRIOR, CLERIC]), [GHOUL], { event: 'tail_strike' }), { type: 'monsterAct' });
    const attacks = s.log.filter((e) => e.type === 'checkRolled' && e.check.actorUid === GHOUL && e.source === 'Attack');
    expect(attacks).toHaveLength(2);
  });

  it('Insult to Injury: después de un Monster ataca otro', () => {
    const s = apply(combat(1, party([WARRIOR, CLERIC]), [GHOUL, SKELETON], { event: 'insult_to_injury' }), { type: 'monsterAct' });
    const actors = s.log.filter((e) => e.type === 'checkRolled' && e.source === 'Attack').map((e) => e.type === 'checkRolled' && e.check.actorUid);
    expect(actors).toEqual([GHOUL, SKELETON]);
  });

  it('Regeneration: el primer Monster que iba a morir no muere y todos se curan, una sola vez', () => {
    const s = autoplay(combat(2, party([WARRIOR, ROGUE, CLERIC]), [RAT, SKELETON], { event: 'regeneration' }));
    expect(cmLog(s, 'Regeneration')).toHaveLength(1);
  });

  it('The Dead Live: el primer Monster que muere revive y no vuelve a dar XP', () => {
    for (let seed = 0; seed < 20; seed++) {
      const s = autoplay(combat(seed, party([WARRIOR, ROGUE, CLERIC]), [RAT], { event: 'dead_live' }));
      if (s.outcome !== 'victory') continue;
      expect(cmLog(s, 'The Dead Live')).toHaveLength(1);
      expect(s.log.filter((e) => e.type === 'unitDied' && e.uid === RAT)).toHaveLength(2);
      expect(s.xp).toBe(1);
      return;
    }
    throw new Error('Ningún combate ganado');
  });

  it('Reanimation: un Hero que muere vuelve como Monster', () => {
    for (let seed = 0; seed < 60; seed++) {
      const heroes = [{ ...heroUnit(MAGE, []), hp: 1 }, heroUnit(WARRIOR, [])];
      const s = autoplay(combat(seed, heroes, [GHOUL], { event: 'reanimation' }));
      const undead = s.units.find((u) => u.uid === undeadId(MAGE));
      if (!undead) continue;
      expect(undead.side).toBe('monster');
      expect(s.log.some((e) => e.type === 'unitSpawned')).toBe(true);
      return;
    }
    throw new Error('Ningún Hero murió');
  });

  it("Darkfate's Allegiance: el Monster herido tira 7 dados azules para curarse", () => {
    const s = autoplay(combat(4, party([WARRIOR, ROGUE]), [GHOUL], { event: 'darkfates_allegiance' }));
    const rolls = s.log.filter((e) => e.type === 'checkRolled' && e.source === "Darkfate's Allegiance");
    expect(rolls.length).toBeGreaterThan(0);
    for (const r of rolls) if (r.type === 'checkRolled') expect([r.check.n, r.check.accuracy]).toEqual([7, 50]);
  });

  it('Hex: antes de cada acción del Hero sorteado hay un Skill Check', () => {
    let s = combat(1, party([WARRIOR, CLERIC]), [GHOUL], { event: 'jinx', jinxed: CLERIC });
    s = apply(s, { type: 'monsterAct' });
    if (activatableHeroes(s).some((h) => h.uid === CLERIC)) {
      s = apply(s, { type: 'heroAttack', heroUid: CLERIC, targetUid: GHOUL });
      expect(s.log.some((e) => e.type === 'checkRolled' && e.source === 'Hex' && e.check.actorUid === CLERIC)).toBe(true);
    }
  });

  it('Planned Strike: en la primera ronda los Monsters atacan al Hero con más Attack', () => {
    const s = apply(combat(1, party([MAGE, WARRIOR]), [GHOUL], { event: 'planned_strike' }), { type: 'monsterAct' });
    const atk = s.log.find((e) => e.type === 'checkRolled' && e.source === 'Attack');
    expect(atk?.type === 'checkRolled' && atk.targetUid).toBe(WARRIOR);
  });

  it('Traitor: al empezar cada ronda un Hero ataca a otro y gasta su acción', () => {
    const s = combat(1, party([WARRIOR, ROGUE, CLERIC]), [GHOUL], { event: 'traitor' });
    const t = cmLog(s, 'Traitor')[0];
    expect(t).toBeDefined();
    const traitor = t!.type === 'cmTriggered' ? t!.uid! : '';
    expect(s.acted).toContain(traitor);
    const atk = s.log.find((e) => e.type === 'checkRolled' && e.check.actorUid === traitor);
    expect(atk?.type === 'checkRolled' && atk.targetUid).not.toBe(GHOUL);
  });

  it('Advanced Tactics: en el turno de los Heroes solo puede actuar el que sortea el Cryptmaster', () => {
    const s = apply(combat(1, party([WARRIOR, ROGUE, CLERIC]), [GHOUL, SKELETON], { event: 'advanced_tactics' }), { type: 'monsterAct' });
    if (s.outcome) return;
    expect(activatableHeroes(s)).toHaveLength(1);
  });

  it('Entrapment: el Hero atrapado no actúa ni es atacado; si cae el resto, sobrevive', () => {
    const heroes = [heroUnit(WARRIOR, []), { ...heroUnit(MAGE, []), hp: 1 }];
    let s = combat(1, heroes, [GHOUL, SKELETON], { event: 'entrapment', sidelined: WARRIOR });
    expect(living(s, 'hero').map((h) => h.uid)).toEqual([MAGE]);
    s = autoplay(s);
    expect(s.outcome).toBe('defeat');
    expect(s.units.find((u) => u.uid === WARRIOR)!.hp).toBe(heroUnit(WARRIOR, []).maxHp);
  });

  it('Breath Weapon: el Monster con más Magic tira contra el Hero que elige el jugador', () => {
    const banshee = MONSTERS.find((m) => m.stats.magic.n > 0)!.id;
    let s = combat(1, party([WARRIOR, CLERIC]), [GHOUL, banshee], { event: 'breath_weapon' });
    expect(needsBreathTarget(s)).toBe(true);
    expect(() => apply(s, { type: 'monsterAct' })).toThrow();
    s = apply(s, { type: 'monsterAct', breathTargetUid: CLERIC });
    const b = s.log.find((e) => e.type === 'checkRolled' && e.source === 'Breath Weapon');
    expect(b?.type === 'checkRolled' && [b.check.actorUid, b.check.attribute, b.targetUid]).toEqual([banshee, 'magic', CLERIC]);
  });

  it("Dragon's Strength: el Monster elegido suma 2 dados de cada color", () => {
    const s = combat(1, party([WARRIOR]), [GHOUL], { event: 'dragons_strength', dragon: GHOUL });
    const ghoul = s.units.find((u) => u.uid === GHOUL)!;
    expect(checkStat(s.units, ghoul, 'attack').n).toBe(ghoul.base.attack.n + 6);
  });
});
