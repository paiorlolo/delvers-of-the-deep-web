import { describe, expect, it } from 'vitest';
import { BESTIARY_MONSTERS } from '../content/bestiary';
import { CM_EVENTS, GENERIC_ZOMBIE } from '../content/cryptmaster';
import { DECK_ATTACHMENTS } from '../content/decks';
import { CURSES, TRAPS, TREASURES } from '../content/encounters';
import { ATTACHMENTS, CLAUDE_MADE, isClaudeMade, MONSTERS, TEST_HEROES } from '../content/provisional';
import { ROSTER_HEROES } from '../content/roster';

describe('distintivo de entidades creadas por Claude', () => {
  it('marca el contenido de prueba, los mazos, el bestiario y los Encounters', () => {
    for (const x of [...TEST_HEROES, ...MONSTERS, GENERIC_ZOMBIE, ...ATTACHMENTS, ...DECK_ATTACHMENTS, ...BESTIARY_MONSTERS, ...TRAPS, ...CURSES, ...TREASURES]) {
      expect(isClaudeMade(x.id), x.id).toBe(true);
    }
  });
  it('no marca los Heroes del roster de Rodrigo ni los Cryptmaster Events', () => {
    for (const h of ROSTER_HEROES) expect(isClaudeMade(h.id), h.id).toBe(false);
    for (const e of CM_EVENTS) expect(isClaudeMade(e.entityId), e.entityId).toBe(false);
    expect(CLAUDE_MADE.size).toBe(4 + 3 + 30 + 1 + 7 + 120 + 90);
  });
});
