import { describe, expect, it } from 'vitest';
import { ATTACHMENTS, getAttachment, HEROES } from '../content/provisional';
import { CURSES } from '../content/encounters';
import { BAG_CAPACITY, createSession, type SessionState } from './session';
import {
  choosePurchase,
  deckPool,
  DRAW_MAX,
  DRAW_MIN,
  drawAttachments,
  drawBlocker,
  equipFromBag,
  equipFromBagBlocker,
  heroBlocker,
  placePurchase,
  unequipBlocker,
  unequipToBag,
} from './shop';

/** Session con un Hero con Magic y Holiness para que pueda llevar cualquier carta. */
function caster(seed = 1): SessionState {
  const hero = HEROES.find((h) => h.stats.magic.n >= 1 && h.stats.holiness.n >= 1) ?? HEROES.find((h) => h.stats.magic.n >= 1)!;
  const s = createSession(seed);
  return { ...s, party: [{ heroId: hero.id, hp: hero.maxHp, attachments: [] }] };
}

describe('Compra de Attachments en el Inn', () => {
  it('con 1 XP roba 1 carta al azar del mazo, ya elegida, y queda descubierta', () => {
    const s = caster();
    const r = drawAttachments(s, 'item', 'xp');
    expect(r.xp).toBe(s.xp - 1);
    expect(r.time).toBe(s.time);
    expect(r.purchase!.options).toHaveLength(1);
    expect(r.purchase!.chosen).toBe(r.purchase!.options[0]);
    expect(getAttachment(r.purchase!.chosen!).type).toBe('item');
    expect(r.discovered).toContain(r.purchase!.chosen);
  });

  it('con 1 Time tira un dado de 2 a 4 y muestra esa cantidad de cartas distintas del mazo', () => {
    const rolls = new Set<number>();
    for (let seed = 0; seed < 60; seed++) {
      const s = caster(seed);
      const r = drawAttachments(s, 'spell', 'time');
      const p = r.purchase!;
      expect(r.time).toBe(s.time - 1);
      expect(r.xp).toBe(s.xp);
      expect(p.roll).toBeGreaterThanOrEqual(DRAW_MIN);
      expect(p.roll).toBeLessThanOrEqual(DRAW_MAX);
      expect(p.options).toHaveLength(p.roll!);
      expect(new Set(p.options).size).toBe(p.roll);
      expect(p.options.every((id) => getAttachment(id).type === 'spell' && !s.discovered.includes(id))).toBe(true);
      expect(p.chosen).toBeUndefined();
      rolls.add(p.roll!);
    }
    expect([...rolls].sort()).toEqual([2, 3, 4]);
  });

  it('se elige una de las reveladas y se equipa o va a la Bag; el resto no vuelve al mazo', () => {
    const s = drawAttachments(caster(4), 'tactic', 'time');
    const [a, b] = s.purchase!.options;
    const chosen = choosePurchase(s, b!);
    expect(choosePurchase(chosen, a!)).toBe(chosen);
    const bagged = placePurchase(chosen, { to: 'bag' });
    expect(bagged.bag).toEqual([b]);
    expect(bagged.purchase).toBeUndefined();
    expect(deckPool(bagged, 'tactic').map((x) => x.id)).not.toContain(a);
    const equipped = placePurchase(chosen, { to: 'hero', heroId: s.party[0]!.heroId });
    expect(equipped.party[0]!.attachments).toEqual([b]);
  });

  it('no se puede comprar con otra compra abierta, sin XP, con Time 1 o sin lugar', () => {
    const s = caster();
    expect(drawBlocker(drawAttachments(s, 'item', 'xp'), 'item', 'xp')).not.toBe('');
    expect(drawBlocker({ ...s, xp: 0 }, 'item', 'xp')).not.toBe('');
    expect(drawBlocker({ ...s, time: 1 }, 'item', 'time')).not.toBe('');
    const items = ATTACHMENTS.filter((a) => a.type === 'item').map((a) => a.id);
    const full = { ...s, bag: items.slice(0, 3), party: [{ ...s.party[0]!, attachments: items.slice(3, 8) }] };
    expect(drawBlocker(full, 'item', 'xp')).toMatch(/lugar/);
    expect(drawAttachments(full, 'item', 'xp')).toBe(full);
  });

  it('un Spell pide Magic 1 o más para equiparlo', () => {
    const s = createSession(1);
    const noMagic = HEROES.find((h) => h.stats.magic.n === 0)!;
    const t: SessionState = { ...s, party: [{ heroId: noMagic.id, hp: noMagic.maxHp, attachments: [] }] };
    const spell = ATTACHMENTS.find((a) => a.type === 'spell' && a.requirement)!;
    expect(heroBlocker(t, noMagic.id, spell.id)).toMatch(/Magic/);
  });
});

describe('Bag', () => {
  it('pasa Attachments entre un Hero y la Bag, con tope de 3', () => {
    const s = caster();
    const items = ATTACHMENTS.filter((a) => a.type === 'item').map((a) => a.id);
    const t: SessionState = { ...s, party: [{ ...s.party[0]!, attachments: items.slice(0, 4) }] };
    let r = t;
    for (const id of items.slice(0, BAG_CAPACITY)) r = unequipToBag(r, t.party[0]!.heroId, id);
    expect(r.bag).toEqual(items.slice(0, 3));
    expect(r.party[0]!.attachments).toEqual([items[3]]);
    expect(unequipBlocker(r, t.party[0]!.heroId, items[3]!)).toMatch(/Bag/);
    const back = equipFromBag(r, items[1]!, t.party[0]!.heroId);
    expect(back.bag).toEqual([items[0], items[2]]);
    expect(back.party[0]!.attachments).toEqual([items[3], items[1]]);
    expect(equipFromBagBlocker(back, items[1]!, t.party[0]!.heroId)).not.toBe('');
  });

  it('una Curse no se puede pasar a la Bag', () => {
    const s = caster();
    const curse = CURSES[0]!.id;
    const t: SessionState = { ...s, party: [{ ...s.party[0]!, attachments: [curse] }] };
    expect(unequipBlocker(t, t.party[0]!.heroId, curse)).toMatch(/Curse/);
    expect(unequipToBag(t, t.party[0]!.heroId, curse)).toBe(t);
  });
});
