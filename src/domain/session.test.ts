import { describe, expect, it } from 'vitest';
import { ATTACHMENT_BY_ID, ATTACHMENTS, HEROES, MONSTERS } from '../content/provisional';
import { BITACORA_CATEGORIES, catalog, emptyBitacora, markRegistered, markSeen, parseBitacora, revealedBitacora, stateOf } from './bitacora';
import { MAX_THREAT, buyTime, dismissRockNotice, exitBlocker, canBuyTime, createSession, descendBlocker, ENCOUNTER_SIZE, returnFromCombat, startDescent, MAX_TIME, newDiscoveries, partyAttachmentCount, partyUnits, STARTING_TIME, STARTING_XP } from './session';
import { loadBitacora, saveBitacora } from '../infra/storage';
import { createCombatWith } from './combat';

const TYPE_BY_CLASS = { warrior: 'item', rogue: 'tactic', mage: 'spell', cleric: 'prayer' } as const;

describe('Nueva partida', () => {
  it('asigna un Hero del pool con un Attachment del tipo de su clase y Time 5', () => {
    for (let seed = 0; seed < 40; seed++) {
      const s = createSession(seed);
      expect(s.party).toHaveLength(1);
      const m = s.party[0]!;
      const def = HEROES.find((h) => h.id === m.heroId)!;
      expect(def).toBeDefined();
      expect(m.attachments).toHaveLength(1);
      expect(ATTACHMENT_BY_ID.get(m.attachments[0]!)!.type).toBe(TYPE_BY_CLASS[def.heroClass]);
      expect(m.hp).toBe(def.maxHp);
      expect(s.time).toBe(STARTING_TIME);
      expect(s.xp).toBe(STARTING_XP);
      expect(s.bag).toEqual([]);
    }
  });

  it('es determinista por semilla y alcanza a todo el pool', () => {
    expect(createSession(7)).toEqual(createSession(7));
    const picked = new Set(Array.from({ length: 3000 }, (_, i) => createSession(i).party[0]!.heroId));
    expect(picked).toEqual(new Set(HEROES.map((h) => h.id)));
  });

  it('sortea entre todos los Attachments del tipo de la clase', () => {
    // Por clase: con 30+ cartas por mazo, por Hero no alcanzaría la muestra.
    const sessions = Array.from({ length: 6000 }, (_, i) => createSession(i));
    for (const cls of ['warrior', 'rogue', 'mage', 'cleric'] as const) {
      const got = new Set(
        sessions.filter((s) => HEROES.find((h) => h.id === s.party[0]!.heroId)!.heroClass === cls).map((s) => s.party[0]!.attachments[0]),
      );
      const pool = ATTACHMENTS.filter((a) => a.type === TYPE_BY_CLASS[cls]).map((a) => a.id);
      expect(got).toEqual(new Set(pool));
    }
  });

  it('el Attachment inicial cumple su requisito con los Stats base', () => {
    for (const u of Array.from({ length: 50 }, (_, i) => partyUnits(createSession(i))).flat()) {
      for (const id of u.attachments) {
        const req = ATTACHMENT_BY_ID.get(id)!.requirement;
        if (req) expect(u.base[req.attribute].n).toBeGreaterThanOrEqual(req.minN);
      }
    }
  });
});

describe('Barra de la entrada', () => {
  it('empieza con 30 XP y cuenta Attachments equipados más Bag', () => {
    const s = createSession(3);
    expect(STARTING_XP).toBe(30);
    expect(partyAttachmentCount(s)).toBe(1);
    expect(partyAttachmentCount({ ...s, bag: ['a', 'b'] })).toBe(3);
  });

  it('los descubrimientos nuevos descuentan solo lo ya Registered', () => {
    const s = createSession(3);
    const [hero, att] = s.discovered as [string, string];
    expect(newDiscoveries(s, emptyBitacora())).toEqual([hero, att]);
    expect(newDiscoveries(s, markSeen(emptyBitacora(), [hero, att]))).toEqual([hero, att]);
    expect(newDiscoveries(s, markRegistered(emptyBitacora(), [hero]))).toEqual([att]);
  });
});

describe('Manivela: XP por Time', () => {
  it('canjea 5 XP por 1 Time', () => {
    const s = buyTime(createSession(1));
    expect(s.xp).toBe(STARTING_XP - 5);
    expect(s.time).toBe(STARTING_TIME + 1);
  });

  it('no canjea sin XP suficiente ni en el Time máximo', () => {
    const s = createSession(1);
    expect(canBuyTime({ ...s, xp: 4 })).toBe(false);
    expect(buyTime({ ...s, xp: 4 })).toEqual({ ...s, xp: 4 });
    expect(canBuyTime({ ...s, time: MAX_TIME })).toBe(false);
    expect(buyTime({ ...s, time: MAX_TIME }).xp).toBe(STARTING_XP);
  });
});

describe('Descender (provisional: Encounter de 3 Monsters al azar)', () => {
  it('suma los Monsters a lo descubierto sin duplicar y no consume Time', () => {
    const s = createSession(2);
    const { session, monsters } = startDescent(s, ['mon.test.ghoul', 'mon.test.skeleton']);
    expect(monsters).toEqual(['mon.test.ghoul', 'mon.test.skeleton']);
    expect(session.discovered).toEqual([...s.discovered, 'mon.test.ghoul', 'mon.test.skeleton']);
    expect(session.time).toBe(s.time);
    expect(startDescent(session, ['mon.test.ghoul']).session.discovered).toEqual(session.discovered);
  });

  it('sortea 3 Monsters distintos que todavía no se enfrentaron, de forma determinista', () => {
    let s = createSession(4);
    expect(descendBlocker(s)).toBe('');
    const seen = new Set<string>();
    while (!descendBlocker(s)) {
      const d = startDescent(s);
      const left = MONSTERS.length - seen.size;
      expect(d.monsters).toHaveLength(Math.min(ENCOUNTER_SIZE, left));
      for (const id of d.monsters) {
        expect(MONSTERS.some((m) => m.id === id)).toBe(true);
        expect(seen.has(id)).toBe(false);
        seen.add(id);
      }
      expect(startDescent(s)).toEqual(d);
      s = d.session;
    }
    // Sin Monsters por enfrentar no se puede descender.
    expect(seen.size).toBe(MONSTERS.length);
  });

  it('el combate usa la Party de la Session y al volver suma XP, cura y retira a los muertos', () => {
    let s = createSession(2);
    const extra = createSession(9).party[0]!;
    s = { ...s, party: [{ ...s.party[0]!, hp: 1 }, extra] };
    const c = createCombatWith(1, partyUnits(s), ['mon.test.ghoul']);
    expect(c.units.find((u) => u.defId === s.party[0]!.heroId)!.hp).toBe(1);
    const dead = c.units.map((u) => (u.defId === extra.heroId ? { ...u, hp: 0 } : u));
    const back = returnFromCombat(s, { ...c, units: dead, xp: 7 });
    expect(back.xp).toBe(s.xp + 7);
    expect(back.party.map((m) => m.heroId)).toEqual([s.party[0]!.heroId]);
    expect(back.party[0]!.hp).toBe(partyUnits(back)[0]!.maxHp);
    expect(back.party[0]!.attachments).toEqual(s.party[0]!.attachments);
  });
});

describe('Roca en la puerta de salida', () => {
  it('bloquea la salida al empezar y se va al volver del primer descenso, con aviso una sola vez', () => {
    const s = createSession(4);
    expect(s.exitBlocked).toBe(true);
    expect(exitBlocker(s)).not.toBe('');
    expect(s.rockGoneNotice).toBeUndefined();
    const c = createCombatWith(1, partyUnits(s), ['mon.test.ghoul']);
    const back = returnFromCombat(s, c);
    expect(back.exitBlocked).toBe(false);
    expect(exitBlocker(back)).toBe('');
    expect(back.rockGoneNotice).toBe(true);
    const seen = dismissRockNotice(back);
    expect(seen.rockGoneNotice).toBeUndefined();
    // Volver otra vez no repite el aviso.
    const again = returnFromCombat(seen, createCombatWith(2, partyUnits(seen), ['mon.test.ghoul']));
    expect(again.exitBlocked).toBe(false);
    expect(again.rockGoneNotice).toBeUndefined();
  });

  it('descender sin volver no quita la roca', () => {
    expect(startDescent(createSession(4)).session.exitBlocked).toBe(true);
  });
});

describe('Threat level', () => {
  it('empieza en 0, sube 1 por Crypt terminada hasta el máximo y se conserva al volver', () => {
    let s = createSession(4);
    expect(s.threat).toBe(0);
    for (let i = 1; i <= MAX_THREAT + 2; i++) {
      s = returnFromCombat(s, createCombatWith(i, partyUnits(s), ['mon.test.ghoul']));
      expect(s.threat).toBe(Math.min(i, MAX_THREAT));
    }
  });
});

describe('Bitácora', () => {
  it('tiene una pestaña por tipo, sin habilidades, y lista todas las entidades', () => {
    expect(BITACORA_CATEGORIES).not.toContain('skill' as never);
    const c = catalog();
    expect(c.hero).toHaveLength(HEROES.length);
    expect(c.item.map((e) => e.id)).toContain('att.test.broadsword');
    expect(c.trap).toHaveLength(30);
  });

  it('los estados no retroceden', () => {
    let b = emptyBitacora();
    expect(stateOf(b, 'x')).toBe('unknown');
    b = markSeen(b, ['x']);
    expect(stateOf(b, 'x')).toBe('seen');
    b = markRegistered(b, ['x']);
    b = markSeen(b, ['x']);
    expect(stateOf(b, 'x')).toBe('registered');
  });

  it('se guarda y se carga; datos inválidos dan una Bitácora vacía', () => {
    const mem = new Map<string, string>();
    const store = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
    const b = markRegistered(markSeen(emptyBitacora(), ['a', 'b']), ['b']);
    saveBitacora(b, store);
    expect(loadBitacora(store)).toEqual(b);
    expect(parseBitacora({ version: 2, entries: { a: 'seen' } })).toEqual(emptyBitacora());
    expect(parseBitacora({ version: 1, entries: { a: 'bogus', b: 'seen' } }).entries).toEqual({ b: 'seen' });
  });
});

describe('Bitácora: revelar todo (debug)', () => {
  it('registra todo el catálogo sin tocar la Bitácora original', () => {
    const saved = markSeen(emptyBitacora(), ['hero.test.warrior']);
    const copy = structuredClone(saved);
    const shown = revealedBitacora();
    for (const c of BITACORA_CATEGORIES) for (const e of catalog()[c]) expect(stateOf(shown, e.id)).toBe('registered');
    expect(saved).toEqual(copy);
  });
});
