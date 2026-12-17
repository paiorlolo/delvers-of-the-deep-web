import { describe, expect, it } from 'vitest';
import { ATTACHMENTS, HEROES, TEST_HEROES, MONSTERS, PASSIVES, TEST_ENCOUNTER } from '../content/provisional';
import { checkStat, derivedStat } from '../engine/modifiers';
import { apply, chooseMonsterTarget, createCombat, getUnit, living, type CombatState } from './combat';
import { createRng } from './rng';

const PARTY = TEST_HEROES.map((h) => h.id);
const W = 'hero.test.warrior', R = 'hero.test.rogue', M = 'hero.test.mage', C = 'hero.test.cleric';
const GHOUL = 'mon.test.ghoul', SKEL = 'mon.test.skeleton', RAT = 'mon.test.crypt_rat';

const fresh = (seed = 1) => createCombat(seed, PARTY, TEST_ENCOUNTER);

/** Fija un Stat para forzar resultados (0% / 100%). */
function setStat(s: CombatState, uid: string, attr: 'attack' | 'skill' | 'magic' | 'holiness', n: number, accuracy: number) {
  getUnit(s, uid).base[attr] = { n, accuracy };
}

describe('Contenido provisional', () => {
  it('cada Hero cumple los requisitos de sus Attachments iniciales', () => {
    const s = fresh();
    for (const u of living(s, 'hero')) {
      for (const id of u.attachments) {
        const req = ATTACHMENTS.find((a) => a.id === id)!.requirement;
        if (req) expect(u.base[req.attribute].n).toBeGreaterThanOrEqual(req.minN);
      }
    }
  });

  it('rechaza entidades duplicadas', () => {
    expect(() => createCombat(1, PARTY, [SKEL, SKEL])).toThrow(/duplicado/);
    expect(() => createCombat(1, [W, W], [SKEL])).toThrow(/duplicado/);
  });
});

describe('Modifiers', () => {
  it('Broadsword suma +1 Attack N sin mutar el base', () => {
    const s = fresh();
    const w = getUnit(s, W);
    expect(derivedStat(s.units, w, 'attack').n).toBe(4);
    expect(w.base.attack.n).toBe(3);
  });

  it('Focus Amulet suma +10% Magic y la Accuracy se limita a 100', () => {
    const s = fresh();
    expect(derivedStat(s.units, getUnit(s, M), 'magic').accuracy).toBe(80);
    setStat(s, M, 'magic', 3, 95);
    expect(derivedStat(s.units, getUnit(s, M), 'magic').accuracy).toBe(100);
  });
});

describe('Alternancia', () => {
  it('empieza por Monster y alterna; el bando con activaciones restantes las completa', () => {
    // 4 Heroes vs 1 Monster: M H H H H
    let s = createCombat(5, PARTY, [GHOUL]);
    setStat(s, GHOUL, 'attack', 0, 0);
    for (const h of PARTY) setStat(s, h, 'attack', 0, 0);
    expect(s.turn).toBe('monster');
    s = apply(s, { type: 'monsterAct' });
    for (const h of PARTY) {
      expect(s.turn).toBe('hero');
      s = apply(s, { type: 'heroAttack', heroUid: h, targetUid: GHOUL });
    }
    expect(s.round).toBe(2);
    expect(s.turn).toBe('monster');
  });

  it('un Hero no se activa dos veces por ronda', () => {
    let s = fresh();
    s = apply(s, { type: 'monsterAct' });
    s = apply(s, { type: 'heroAttack', heroUid: W, targetUid: GHOUL });
    s = apply(s, { type: 'monsterAct' });
    expect(() => apply(s, { type: 'heroAttack', heroUid: W, targetUid: GHOUL })).toThrow(/ya se activó/);
  });

  it('un Monster muerto pierde su activación pendiente', () => {
    let s = fresh();
    setStat(s, GHOUL, 'attack', 0, 0);
    setStat(s, W, 'attack', 5, 100);
    s = apply(s, { type: 'monsterAct' }); // Ghoul
    s = apply(s, { type: 'heroAttack', heroUid: W, targetUid: SKEL }); // mata al Skeleton
    expect(getUnit(s, SKEL).hp).toBe(0);
    expect(s.turn).toBe('monster');
    const before = s.log.length;
    s = apply(s, { type: 'monsterAct' });
    const check = s.log.slice(before).find((e) => e.type === 'checkRolled');
    expect(check && check.type === 'checkRolled' && check.check.actorUid).toBe(RAT);
  });

  it('no se puede actuar fuera de turno', () => {
    const s = fresh();
    expect(() => apply(s, { type: 'heroAttack', heroUid: W, targetUid: GHOUL })).toThrow(/turno/);
  });
});

describe('Monster AI provisional', () => {
  it('ataca al Hero vivo de menor HP; empates al azar', () => {
    const s = fresh();
    getUnit(s, R).hp = 2;
    expect(chooseMonsterTarget(s).uid).toBe(R);
    getUnit(s, M).hp = 2;
    const seen = new Set<string>();
    s.rng = createRng(11);
    for (let i = 0; i < 40; i++) seen.add(chooseMonsterTarget(s).uid);
    expect([...seen].sort()).toEqual([M, R].sort());
  });
});

describe('Daño, muerte y XP', () => {
  it('cada éxito de Attack inflige 1 daño y el Monster muerto da XP inmediatamente', () => {
    let s = fresh();
    setStat(s, GHOUL, 'attack', 0, 0);
    setStat(s, W, 'attack', 2, 100); // +1 Broadsword = 3 éxitos
    s = apply(s, { type: 'monsterAct' });
    s = apply(s, { type: 'heroAttack', heroUid: W, targetUid: SKEL });
    expect(getUnit(s, SKEL).hp).toBe(0);
    expect(s.xp).toBe(1);
  });

  it('un Hero en 0 HP muere y pierde todos sus Attachments', () => {
    let s = fresh();
    getUnit(s, M).hp = 1;
    setStat(s, GHOUL, 'attack', 3, 100);
    s = apply(s, { type: 'monsterAct' });
    const mage = getUnit(s, M);
    expect(mage.hp).toBe(0);
    expect(mage.attachments).toEqual([]);
  });

  it('victoria cuando mueren todos los Monsters; derrota cuando muere toda la Party', () => {
    let s = createCombat(1, [W], [RAT]);
    setStat(s, RAT, 'attack', 0, 0);
    setStat(s, W, 'attack', 5, 100);
    s = apply(s, { type: 'monsterAct' });
    s = apply(s, { type: 'heroAttack', heroUid: W, targetUid: RAT });
    expect(s.outcome).toBe('victory');
    expect(() => apply(s, { type: 'monsterAct' })).toThrow(/terminó/);

    let d = createCombat(1, [M], [GHOUL]);
    setStat(d, GHOUL, 'attack', 10, 100);
    d = apply(d, { type: 'monsterAct' });
    expect(d.outcome).toBe('defeat');
  });
});

describe('Attachments activables y sinergias', () => {
  it('Mend cura por éxito sin superar Max HP', () => {
    let s = fresh();
    setStat(s, GHOUL, 'attack', 0, 0);
    setStat(s, C, 'holiness', 3, 100);
    getUnit(s, W).hp = 6; // Max 8
    s = apply(s, { type: 'monsterAct' });
    s = apply(s, { type: 'heroActivate', heroUid: C, attachmentId: 'att.test.mend', targetUid: W });
    expect(getUnit(s, W).hp).toBe(8);
  });

  it('Mark Prey marca con 1+ éxito y los Checks contra el Marked ganan +10% (sin acumular)', () => {
    let s = fresh();
    setStat(s, GHOUL, 'attack', 0, 0);
    setStat(s, R, 'skill', 1, 100);
    s = apply(s, { type: 'monsterAct' });
    s = apply(s, { type: 'heroActivate', heroUid: R, attachmentId: 'att.test.mark_prey', targetUid: GHOUL });
    const ghoul = getUnit(s, GHOUL);
    expect(ghoul.statuses.map((x) => x.def.id)).toEqual(['marked']);
    expect(checkStat(s.units, getUnit(s, W), 'attack', ghoul).accuracy).toBe(80);
    expect(checkStat(s.units, getUnit(s, W), 'attack', getUnit(s, SKEL)).accuracy).toBe(70);
  });

  it('Mark Prey con 0 éxitos no marca', () => {
    let s = fresh();
    setStat(s, GHOUL, 'attack', 0, 0);
    setStat(s, R, 'skill', 3, 0);
    s = apply(s, { type: 'monsterAct' });
    s = apply(s, { type: 'heroActivate', heroUid: R, attachmentId: 'att.test.mark_prey', targetUid: GHOUL });
    expect(getUnit(s, GHOUL).statuses).toEqual([]);
  });

  it('Vengeful Blessing cura 1 HP al Cleric cuando muere un Monster', () => {
    let s = fresh();
    setStat(s, GHOUL, 'attack', 0, 0);
    setStat(s, W, 'attack', 5, 100);
    getUnit(s, C).hp = 3;
    s = apply(s, { type: 'monsterAct' });
    s = apply(s, { type: 'heroAttack', heroUid: W, targetUid: SKEL });
    expect(getUnit(s, C).hp).toBe(4);
  });

  it('Spark y Low Blow infligen daño con Magic y Skill', () => {
    let s = fresh();
    setStat(s, GHOUL, 'attack', 0, 0);
    setStat(s, M, 'magic', 2, 100);
    s = apply(s, { type: 'monsterAct' });
    s = apply(s, { type: 'heroActivate', heroUid: M, attachmentId: 'att.test.spark', targetUid: GHOUL });
    expect(getUnit(s, GHOUL).hp).toBe(3);
  });

  it('los comandos no mutan el estado de entrada', () => {
    const s = fresh();
    const snapshot = structuredClone(s);
    apply(s, { type: 'monsterAct' });
    expect(s).toEqual(snapshot);
  });

  it('una simulación completa siempre termina', () => {
    for (let seed = 1; seed <= 200; seed++) {
      let s = fresh(seed);
      let guard = 0;
      while (!s.outcome && guard++ < 500) {
        if (s.turn === 'monster') s = apply(s, { type: 'monsterAct' });
        else {
          const hero = living(s, 'hero').find((h) => !s.acted.includes(h.uid))!;
          s = apply(s, { type: 'heroAttack', heroUid: hero.uid, targetUid: living(s, 'monster')[0]!.uid });
        }
      }
      expect(s.outcome).not.toBeNull();
    }
  });
});

describe('Habilidades pasivas', () => {
  it('Shield Wall: los Attack Checks contra el Warrior tienen −10% Accuracy', () => {
    const s = fresh();
    // Ghoul: base 65 + Bone Rattle 10; contra el Warrior, −10 de Shield Wall.
    expect(checkStat(s.units, getUnit(s, GHOUL), 'attack', getUnit(s, W)).accuracy).toBe(65);
    expect(checkStat(s.units, getUnit(s, GHOUL), 'attack', getUnit(s, M)).accuracy).toBe(75);
    expect(checkStat(s.units, getUnit(s, GHOUL), 'skill', getUnit(s, W)).accuracy).toBe(50);
  });

  it('Opportunist: +1 N del Rogue solo contra Monsters heridos', () => {
    const s = fresh();
    const rogue = getUnit(s, R);
    expect(checkStat(s.units, rogue, 'skill', getUnit(s, GHOUL)).n).toBe(3);
    getUnit(s, GHOUL).hp = 4;
    expect(checkStat(s.units, rogue, 'skill', getUnit(s, GHOUL)).n).toBe(4);
  });

  it('Arcane Sight: +1 N de Magic solo contra objetivos con estado', () => {
    let s = fresh();
    setStat(s, GHOUL, 'attack', 0, 0);
    setStat(s, R, 'skill', 1, 100);
    expect(checkStat(s.units, getUnit(s, M), 'magic', getUnit(s, GHOUL)).n).toBe(3);
    s = apply(s, { type: 'monsterAct' });
    s = apply(s, { type: 'heroActivate', heroUid: R, attachmentId: 'att.test.mark_prey', targetUid: GHOUL });
    const vsMarked = checkStat(s.units, getUnit(s, M), 'magic', getUnit(s, GHOUL));
    expect(vsMarked.n).toBe(4);
    expect(vsMarked.accuracy).toBe(90); // 70 + Focus Amulet 10 + Marked 10
    expect(checkStat(s.units, getUnit(s, M), 'attack', getUnit(s, GHOUL)).n).toBe(1);
  });

  it('Shepherd: al empezar cada ronda cura 1 HP al Hero vivo con menos HP', () => {
    let s = createCombat(1, [W, C], [GHOUL]);
    setStat(s, GHOUL, 'attack', 0, 0);
    for (const h of [W, C]) setStat(s, h, 'attack', 0, 0);
    getUnit(s, W).hp = 3;
    s = apply(s, { type: 'monsterAct' });
    s = apply(s, { type: 'heroAttack', heroUid: W, targetUid: GHOUL });
    s = apply(s, { type: 'heroAttack', heroUid: C, targetUid: GHOUL });
    expect(s.round).toBe(2);
    expect(getUnit(s, W).hp).toBe(4);
  });

  it('Shepherd no actúa si el Cleric está muerto', () => {
    let s = createCombat(1, [W, C], [GHOUL]);
    setStat(s, GHOUL, 'attack', 0, 0);
    for (const h of [W, C]) setStat(s, h, 'attack', 0, 0);
    getUnit(s, W).hp = 3;
    getUnit(s, C).hp = 0;
    s = apply(s, { type: 'monsterAct' });
    s = apply(s, { type: 'heroAttack', heroUid: W, targetUid: GHOUL });
    expect(s.round).toBe(2);
    expect(getUnit(s, W).hp).toBe(3);
  });

  it('Ravenous: el Ghoul cura 2 HP cuando muere un Hero', () => {
    let s = fresh();
    getUnit(s, GHOUL).hp = 1;
    getUnit(s, M).hp = 1;
    setStat(s, GHOUL, 'attack', 5, 100);
    s = apply(s, { type: 'monsterAct' });
    expect(getUnit(s, M).hp).toBe(0);
    expect(getUnit(s, GHOUL).hp).toBe(3);
  });

  it('Bone Rattle: aura de +10% Attack a los demás Monsters mientras el Skeleton viva', () => {
    const s = fresh();
    expect(derivedStat(s.units, getUnit(s, GHOUL), 'attack').accuracy).toBe(75);
    expect(derivedStat(s.units, getUnit(s, RAT), 'attack').accuracy).toBe(50);
    expect(derivedStat(s.units, getUnit(s, SKEL), 'attack').accuracy).toBe(50);
    expect(derivedStat(s.units, getUnit(s, W), 'attack').accuracy).toBe(70);
    getUnit(s, SKEL).hp = 0;
    expect(derivedStat(s.units, getUnit(s, GHOUL), 'attack').accuracy).toBe(65);
  });

  it('Skitter: los Checks contra la Crypt Rat tienen −1 N con piso en 0', () => {
    const s = fresh();
    expect(checkStat(s.units, getUnit(s, W), 'attack', getUnit(s, RAT)).n).toBe(3);
    expect(checkStat(s.units, getUnit(s, M), 'skill', getUnit(s, RAT)).n).toBe(0);
  });

  it('cada Attachment y cada pasiva tiene un icono único', () => {
    const icons = [...ATTACHMENTS.map((a) => a.icon), ...PASSIVES.map((p) => p.icon)];
    expect(new Set(icons).size).toBe(icons.length);
  });

  it('cada Hero y Monster tiene una pasiva existente y propia', () => {
    const ids = [...HEROES.map((h) => h.passive), ...MONSTERS.map((m) => m.passive)];
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(PASSIVES.some((p) => p.id === id)).toBe(true);
  });
});

describe('Attachments en Monsters', () => {
  it('los Monsters empiezan sin Attachments', () => {
    for (const u of fresh().units.filter((x) => x.side === 'monster')) expect(u.attachments).toEqual([]);
  });

  it('un Monster pierde sus Attachments al morir', () => {
    let s = fresh();
    getUnit(s, M).attachments = ['att.test.spark'];
    getUnit(s, SKEL).attachments = ['att.test.focus_amulet'];
    getUnit(s, SKEL).hp = 1;
    setStat(s, GHOUL, 'attack', 0, 0);
    s = apply(s, { type: 'monsterAct' });
    setStat(s, W, 'attack', 5, 100);
    s = apply(s, { type: 'heroAttack', heroUid: W, targetUid: SKEL });
    expect(getUnit(s, SKEL).attachments).toEqual([]);
    expect(s.log.some((e) => e.type === 'attachmentsLost' && e.uid === SKEL)).toBe(true);
  });

  it('los Modifiers y Triggers de un Attachment funcionan en un Monster', () => {
    let s = fresh();
    // Se mueven los Attachments del Mage y del Cleric al Ghoul (contenido de prueba).
    getUnit(s, M).attachments = [];
    getUnit(s, C).attachments = ['att.test.mend'];
    getUnit(s, GHOUL).attachments = ['att.test.focus_amulet', 'att.test.vengeful_blessing'];
    expect(derivedStat(s.units, getUnit(s, GHOUL), 'magic').accuracy).toBe(10);
    // Vengeful Blessing: cura al portador cuando muere un aliado (Monster).
    getUnit(s, GHOUL).hp = 3;
    getUnit(s, SKEL).hp = 1;
    setStat(s, GHOUL, 'attack', 0, 0);
    s = apply(s, { type: 'monsterAct' });
    setStat(s, W, 'attack', 5, 100);
    s = apply(s, { type: 'heroAttack', heroUid: W, targetUid: SKEL });
    expect(getUnit(s, SKEL).hp).toBe(0);
    expect(getUnit(s, GHOUL).hp).toBe(4);
  });
});
