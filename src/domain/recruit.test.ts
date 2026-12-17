import { describe, expect, it } from 'vitest';
import { HEROES } from '../content/provisional';
import {
  createSession,
  MAX_PARTY_SIZE,
  openRecruitBoard,
  RECRUIT_COST_TIME,
  RECRUIT_OFFER_SIZE,
  recruitBlocker,
  recruitHero,
  type SessionState,
} from './session';

describe('Tablón de Heroes (reclutamiento)', () => {
  it('ofrece 3 Heroes distintos del pool que no están en la Party', () => {
    for (let seed = 0; seed < 50; seed++) {
      const s = openRecruitBoard(createSession(seed));
      const offer = s.recruitOffer!;
      expect(offer).toHaveLength(RECRUIT_OFFER_SIZE);
      expect(new Set(offer).size).toBe(RECRUIT_OFFER_SIZE);
      expect(offer).not.toContain(s.party[0]!.heroId);
      for (const id of offer) expect(HEROES.some((h) => h.id === id)).toBe(true);
    }
  });

  it('volver a abrir el tablón no sortea otra oferta y es determinista', () => {
    const s = openRecruitBoard(createSession(3));
    expect(openRecruitBoard(s)).toBe(s);
    expect(openRecruitBoard(createSession(3))).toEqual(s);
  });

  it('reclutar suma el Hero con HP completo y sin Attachments, cuesta 1 Time y descarta la oferta', () => {
    const s = openRecruitBoard(createSession(11));
    const id = s.recruitOffer![1]!;
    const r = recruitHero(s, id);
    expect(r.party).toHaveLength(2);
    const m = r.party[1]!;
    expect(m).toEqual({ heroId: id, hp: HEROES.find((h) => h.id === id)!.maxHp, attachments: [] });
    expect(r.time).toBe(s.time - RECRUIT_COST_TIME);
    expect(r.recruitOffer).toBeUndefined();
    expect(r.discovered).toContain(id);
    // Un Hero que ya estuvo en la Party no vuelve a aparecer.
    expect(openRecruitBoard(r).recruitOffer).not.toContain(id);
  });

  it('no recluta a alguien fuera de la oferta', () => {
    const s = openRecruitBoard(createSession(5));
    const other = HEROES.find((h) => !s.recruitOffer!.includes(h.id) && h.id !== s.party[0]!.heroId)!;
    expect(recruitHero(s, other.id)).toBe(s);
  });

  it('se bloquea con la Party llena o con Time 1', () => {
    const base = createSession(2);
    const full: SessionState = {
      ...base,
      party: HEROES.slice(0, MAX_PARTY_SIZE).map((h) => ({ heroId: h.id, hp: h.maxHp, attachments: [] })),
    };
    expect(recruitBlocker(full)).not.toBe('');
    expect(openRecruitBoard(full).recruitOffer).toBeUndefined();
    const low = { ...base, time: 1 };
    expect(recruitBlocker(low)).not.toBe('');
    expect(openRecruitBoard(low)).toBe(low);
  });
});
