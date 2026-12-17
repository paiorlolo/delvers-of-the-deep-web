import { describe, expect, it } from 'vitest';
import { ATTACHMENT_BY_ID, ATTACHMENTS, HEROES } from '../content/provisional';
import { EMBLEMS } from '../art/emblems';
import { DECK_ATTACHMENTS } from '../content/decks';
import {
  createSession,
  MAX_PARTY_SIZE,
  openRecruitBoard,
  RECRUIT_COST_TIME,
  RECRUIT_OFFER_SIZE,
  recruitBlocker,
  recruitHero,
  STARTING_TYPE,
  type SessionState,
} from './session';

const heroOf = (id: string) => HEROES.find((h) => h.id === id)!;

describe('Tablón de Heroes (reclutamiento)', () => {
  it('ofrece 3 Heroes distintos del pool, cada uno con un Attachment de su mazo', () => {
    for (let seed = 0; seed < 50; seed++) {
      const s = openRecruitBoard(createSession(seed));
      const offer = s.recruitOffer!;
      expect(offer).toHaveLength(RECRUIT_OFFER_SIZE);
      expect(new Set(offer.map((o) => o.heroId)).size).toBe(RECRUIT_OFFER_SIZE);
      expect(offer.map((o) => o.heroId)).not.toContain(s.party[0]!.heroId);
      const atts = offer.map((o) => o.attachmentId!);
      expect(new Set(atts).size).toBe(RECRUIT_OFFER_SIZE);
      for (const o of offer) {
        const att = ATTACHMENT_BY_ID.get(o.attachmentId!)!;
        expect(att.type).toBe(STARTING_TYPE[heroOf(o.heroId).heroClass]);
        expect(s.party[0]!.attachments).not.toContain(att.id);
      }
    }
  });

  it('volver a abrir el tablón no sortea otra oferta y es determinista', () => {
    const s = openRecruitBoard(createSession(3));
    expect(openRecruitBoard(s)).toBe(s);
    expect(openRecruitBoard(createSession(3))).toEqual(s);
  });

  it('reclutar suma el Hero con HP completo y su Attachment, cuesta 1 Time y descarta la oferta', () => {
    const s = openRecruitBoard(createSession(11));
    const { heroId, attachmentId } = s.recruitOffer![1]!;
    const r = recruitHero(s, heroId);
    expect(r.party).toHaveLength(2);
    expect(r.party[1]).toEqual({ heroId, hp: heroOf(heroId).maxHp, attachments: [attachmentId] });
    expect(r.time).toBe(s.time - RECRUIT_COST_TIME);
    expect(r.recruitOffer).toBeUndefined();
    expect(r.discovered).toEqual(expect.arrayContaining([heroId, attachmentId]));
    // Ni el Hero ni su Attachment vuelven a aparecer.
    const next = openRecruitBoard(r).recruitOffer!;
    expect(next.map((o) => o.heroId)).not.toContain(heroId);
    expect(next.map((o) => o.attachmentId)).not.toContain(attachmentId);
  });

  it('el Attachment del recluta cumple su requisito', () => {
    for (let seed = 0; seed < 80; seed++) {
      for (const o of openRecruitBoard(createSession(seed)).recruitOffer!) {
        const req = ATTACHMENT_BY_ID.get(o.attachmentId!)!.requirement;
        if (req) expect(heroOf(o.heroId).stats[req.attribute].n).toBeGreaterThanOrEqual(req.minN);
      }
    }
  });

  it('no recluta a alguien fuera de la oferta', () => {
    const s = openRecruitBoard(createSession(5));
    const ids = s.recruitOffer!.map((o) => o.heroId);
    const other = HEROES.find((h) => !ids.includes(h.id) && h.id !== s.party[0]!.heroId)!;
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

describe('Mazos de prueba', () => {
  it('tienen 30 cartas por tipo, con nombre, id e icono únicos y dibujados', () => {
    for (const t of ['item', 'tactic', 'spell', 'prayer'] as const) {
      expect(DECK_ATTACHMENTS.filter((a) => a.type === t)).toHaveLength(30);
    }
    expect(new Set(ATTACHMENTS.map((a) => a.id)).size).toBe(ATTACHMENTS.length);
    expect(new Set(ATTACHMENTS.map((a) => a.name)).size).toBe(ATTACHMENTS.length);
    expect(new Set(ATTACHMENTS.map((a) => a.icon)).size).toBe(ATTACHMENTS.length);
    for (const a of ATTACHMENTS) expect(EMBLEMS[a.icon], a.icon).toBeDefined();
    const drawings = new Set(DECK_ATTACHMENTS.map((a) => JSON.stringify(EMBLEMS[a.icon])));
    expect(drawings.size).toBe(DECK_ATTACHMENTS.length);
  });

  it('Spells piden Magic y Prayers piden Holiness', () => {
    for (const a of DECK_ATTACHMENTS) {
      if (a.type === 'spell') expect(a.requirement).toEqual({ attribute: 'magic', minN: 1 });
      if (a.type === 'prayer') expect(a.requirement).toEqual({ attribute: 'holiness', minN: 1 });
    }
  });
});
