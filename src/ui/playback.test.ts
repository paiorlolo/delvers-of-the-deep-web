import { describe, expect, it } from 'vitest';
import { TEST_HEROES, TEST_ENCOUNTER } from '../content/provisional';
import { apply, createCombat } from '../domain/combat';
import { project } from './playback';

describe('Reproducción paso a paso', () => {
  it('sin Events muestra el estado previo y con todos coincide con el final', () => {
    let s = createCombat(7, TEST_HEROES.map((h) => h.id), TEST_ENCOUNTER);
    for (let i = 0; i < 12 && !s.outcome; i++) {
      const prev = s;
      const cmd = s.turn === 'monster'
        ? { type: 'monsterAct' as const }
        : { type: 'heroAttack' as const, heroUid: s.units.find((u) => u.side === 'hero' && u.hp > 0 && !s.acted.includes(u.uid))!.uid, targetUid: s.units.find((u) => u.side === 'monster' && u.hp > 0)!.uid };
      s = apply(prev, cmd);
      const events = s.log.slice(prev.log.length);
      const none = project({ base: prev, events, cursor: 0 }, s);
      const all = project({ base: prev, events, cursor: events.length }, s);
      expect(none.units.map((u) => u.hp)).toEqual(prev.units.map((u) => u.hp));
      expect(all.units.map((u) => u.hp)).toEqual(s.units.map((u) => u.hp));
      expect(all.units.map((u) => u.statuses.length)).toEqual(s.units.map((u) => u.statuses.length));
      expect(all.xp).toBe(s.xp);
      expect(all.log.length).toBe(s.log.length);
    }
  });
});
