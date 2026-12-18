// Estado de Game Session (GAME_RULES: "Session y Hall"). Por ahora solo el inicio:
// un Hero aleatorio de todo el pool con un Attachment aleatorio de su tipo y Time 5.
// XP inicial 30 (Rodrigo, 2026-12-17). Pendientes (OPEN_QUESTIONS): Level, Depth inicial, guardado/reanudación.

import { ATTACHMENTS, HEROES, MONSTERS } from '../content/provisional';
import { stateOf, type Bitacora } from './bitacora';
import { heroUnit, withAllyMaxHp, type CombatState } from './combat';
import type { CryptState } from './crypt';
import type { Purchase } from './shop';
import { createDescentMap, type DescentMap } from './descentMap';
import { createRng, nextInt, pick, type RngState } from './rng';
import { CURSE_BY_ID } from '../content/encounters';
import type { AttachmentDef, AttachmentType, HeroClass, HeroDef, MonsterDef, StatModifierDef, Unit } from './types';

/** Tipo de Attachment inicial de cada clase (GAME_RULES: Session y Hall). */
export const STARTING_TYPE: Record<HeroClass, AttachmentType> = {
  warrior: 'item',
  rogue: 'tactic',
  mage: 'spell',
  cleric: 'prayer',
};

export const STARTING_TIME = 5;
export const MAX_TIME = 9;
/** Capacidad de la Bag compartida (GAME_RULES: Attachments). */
export const BAG_CAPACITY = 3;
/** XP con el que empieza cada partida (Rodrigo, 2026-12-17). */
export const STARTING_XP = 30;
/** Máximo de Attachments de la Party, sumando Bag y equipados (Rodrigo, 2026-12-17). */
export const MAX_PARTY_ATTACHMENTS = 10;
/** Máximo base de Heroes en la Party (GAME_RULES: Party). */
export const MAX_PARTY_SIZE = 5;

export interface PartyMember {
  heroId: string;
  hp: number;
  /** Attachments equipados, en orden de equipamiento (incluye Curses recibidas y Treasures equipados). */
  attachments: string[];
  /** Modifiers negativos de Traps que duran hasta volver al Inn. */
  penalties?: StatModifierDef[];
}

/**
 * Un Hero del tablón. Todavía no tiene Attachment: se le sortea recién al elegirlo
 * (Rodrigo, 2026-12-18).
 */
export interface RecruitOption {
  heroId: string;
}

export interface SessionState {
  seed: number;
  rng: RngState;
  time: number;
  /** XP compartido. Empieza en STARTING_XP. */
  xp: number;
  party: PartyMember[];
  bag: string[];
  /** Entidades encontradas en esta Session (candidatas a Seen/Registered en la Bitácora). */
  discovered: string[];
  /**
   * Oferta del tablón todavía sin elegir. Mientras exista hay que reclutar a uno: la información
   * ya se reveló y no se puede cancelar (Rodrigo, 2026-12-17).
   */
  recruitOffer?: RecruitOption[];
  /**
   * Una roca tapa la puerta de salida al empezar la partida: recién se puede salir después de
   * haber descendido al menos una vez y vuelto al Hall (Rodrigo, 2026-12-18). Evita farmear la
   * Bitácora saliendo apenas empieza la partida.
   */
  exitBlocked: boolean;
  /**
   * Threat level (Rodrigo, 2026-12-18): empieza en 0, sube 1 por Crypt terminada hasta MAX_THREAT y
   * se conserva al volver al Inn. La Cryptmaster Roll y sus eventos todavía no están implementados.
   */
  threat: number;
  /** La roca acaba de desaparecer al volver al Hall: hay que avisarlo una vez. */
  rockGoneNotice?: boolean;
  /**
   * Mapa de descenso (prototipo, Rodrigo 2026-12-18). Se crea al descender por primera vez y se
   * conserva al volver al Inn: al bajar de nuevo, la Party sigue desde donde quedó.
   */
  map?: DescentMap;
  /** Crypt que se está resolviendo (domain/crypt.ts). */
  crypt?: CryptState;
  /** Heroes muertos en esta partida (el cementerio de Raise from the Dead). */
  fallen?: string[];
  /** Compra de Attachment en el Inn sin terminar (domain/shop.ts): ya se pagó y no se puede cancelar. */
  purchase?: Purchase;
}

/**
 * Nueva partida (GAME_RULES): Hero aleatorio de todo el pool y un Attachment aleatorio
 * del tipo de su clase (Rodrigo, 2026-12-15). Ambos sorteos usan el RNG seedable.
 */
export function createSession(
  seed: number,
  heroes: readonly HeroDef[] = HEROES,
  attachments: readonly AttachmentDef[] = ATTACHMENTS,
): SessionState {
  const rng = createRng(seed);
  const hero = pick(rng, heroes);
  const att = pick(rng, attachments.filter((a) => a.type === STARTING_TYPE[hero.heroClass]));
  const unit = heroUnit(hero.id, [att.id]);
  return {
    seed,
    rng,
    time: STARTING_TIME,
    xp: STARTING_XP,
    party: [{ heroId: hero.id, hp: unit.maxHp, attachments: [att.id] }],
    bag: [],
    discovered: [hero.id, att.id],
    exitBlocked: true,
    threat: 0,
    fallen: [],
  };
}

/** Unidades runtime de la Party (para mostrarlas con las mismas cartas del combate). */
export function partyUnits(s: SessionState): Unit[] {
  // El HP guardado no incluye bonus de aliados; se suman al armar las unidades.
  return withAllyMaxHp(s.party.map((m) => {
    const u = heroUnit(m.heroId, m.attachments, m.penalties);
    return { ...u, hp: Math.min(m.hp, u.maxHp) };
  }));
}

/** Attachments de la Party: equipados por todos los Heroes más los de la Bag. */
export const partyAttachmentCount = (s: SessionState): number =>
  s.bag.length + s.party.reduce((n, m) => n + m.attachments.length, 0);

/**
 * Descubrimientos nuevos: lo que se registraría en la Bitácora si se saliera ahora con éxito,
 * descontando lo que ya está Registered (Rodrigo, 2026-12-17).
 */
export const newDiscoveries = (s: SessionState, b: Bitacora): string[] =>
  s.discovered.filter((id) => stateOf(b, id) !== 'registered');

/** Threat máximo: con Threat 5 de 5 el Cryptmaster Event es seguro (Rodrigo, 2026-12-18). */
export const MAX_THREAT = 5;

/** Por qué no se puede salir por la puerta, o '' si se puede. */
export const exitBlocker = (s: SessionState): string =>
  s.exitBlocked ? 'Una roca tapa la puerta: hay que descender al menos una vez y volver para poder salir.' : '';

/** Descarta el aviso de que la roca ya no está. */
export const dismissRockNotice = (s: SessionState): SessionState => (s.rockGoneNotice ? { ...s, rockGoneNotice: undefined } : s);

/** XP que cuesta 1 Time (GAME_RULES: Session y Hall). */
export const TIME_COST_XP = 5;

/**
 * Se puede canjear XP por Time si alcanza el XP y no se está en el máximo.
 * Canjear en Time 9 queda bloqueado mientras no se decida si se pierde (OPEN_QUESTIONS).
 */
export const canBuyTime = (s: SessionState): boolean => s.xp >= TIME_COST_XP && s.time < MAX_TIME;

/** Manivela de la puerta: 5 XP por 1 Time. Sin efecto si no se puede. */
export const buyTime = (s: SessionState): SessionState =>
  canBuyTime(s) ? { ...s, xp: s.xp - TIME_COST_XP, time: s.time + 1 } : s;

/** Monsters por Encounter al descender (regla provisional, Rodrigo 2026-12-17). */
export const ENCOUNTER_SIZE = 3;

/** Monsters que todavía no se enfrentaron en esta Session (entidades únicas). */
export const encounterPool = (s: SessionState, monsters: readonly MonsterDef[] = MONSTERS): MonsterDef[] =>
  monsters.filter((m) => !s.discovered.includes(m.id));

/** Por qué no se puede descender, o '' si se puede. */
export const descendBlocker = (s: SessionState, monsters: readonly MonsterDef[] = MONSTERS): string =>
  encounterPool(s, monsters).length === 0 ? 'Ya enfrentaste a todos los Monsters de la cripta.' : '';

/**
 * Encounter de una Crypt del mapa de descenso (provisional, Rodrigo 2026-12-17; solo Monsters).
 * Encounter: `size` Monsters (3 por defecto; en el mapa, el número de Encounters de la Crypt) al azar (RNG de la Session) entre los que todavía no se enfrentaron en esta
 * partida; si quedan menos, salen los que queden. `monsters` fija el Encounter (pruebas).
 * Los Monsters quedan entre lo descubierto en la Session. Costo en Time: pendiente (OPEN_QUESTIONS).
 */
export function startDescent(
  s: SessionState,
  monsters?: readonly string[],
  pool: readonly MonsterDef[] = MONSTERS,
  size: number = ENCOUNTER_SIZE,
): { session: SessionState; monsters: string[] } {
  const rng = { ...s.rng };
  let encounter: string[];
  if (monsters) encounter = [...monsters];
  else {
    const left = [...encounterPool(s, pool)];
    encounter = [];
    while (encounter.length < size && left.length > 0) encounter.push(left.splice(nextInt(rng, 0, left.length - 1), 1)[0]!.id);
  }
  const discovered = [...s.discovered, ...encounter.filter((id) => !s.discovered.includes(id))];
  return { session: { ...s, rng, discovered }, monsters: encounter };
}

/** Heroes que ofrece el tablón (GAME_RULES: Inn). */
export const RECRUIT_OFFER_SIZE = 3;
/** Time que cuesta reclutar (GAME_RULES: Inn). */
export const RECRUIT_COST_TIME = 1;

/**
 * Heroes que pueden aparecer en el tablón: los del pool que nunca estuvieron en la Party en esta
 * Session (entidades únicas). Los Heroes de la Party, vivos o muertos, quedan en `discovered`.
 */
export const recruitPool = (s: SessionState, heroes: readonly HeroDef[] = HEROES): HeroDef[] =>
  heroes.filter((h) => !s.discovered.includes(h.id));

/**
 * Por qué no se puede reclutar, o '' si se puede. Con Time 1 queda bloqueado: gastarlo llevaría
 * la partida a 0 dentro del Hall, caso pendiente (OPEN_QUESTIONS).
 */
export function recruitBlocker(s: SessionState, heroes: readonly HeroDef[] = HEROES): string {
  if (s.party.length >= MAX_PARTY_SIZE) return `La Party ya tiene ${MAX_PARTY_SIZE} Heroes.`;
  if (s.time <= RECRUIT_COST_TIME) return `Hace falta más de ${RECRUIT_COST_TIME} Time.`;
  if (recruitPool(s, heroes).length === 0) return 'No quedan Heroes en el pool.';
  return '';
}

/**
 * Abre el tablón: si no hay oferta pendiente, sortea hasta 3 Heroes distintos del pool con el RNG
 * de la Session. Los Heroes se ofrecen sin Attachment (Rodrigo, 2026-12-18). Si ya había una
 * oferta, la devuelve igual.
 */
export function openRecruitBoard(s: SessionState, heroes: readonly HeroDef[] = HEROES): SessionState {
  if (s.recruitOffer || recruitBlocker(s, heroes)) return s;
  const rng = { ...s.rng };
  const pool = [...recruitPool(s, heroes)];
  const offer: RecruitOption[] = [];
  while (offer.length < RECRUIT_OFFER_SIZE && pool.length > 0) {
    offer.push({ heroId: pool.splice(nextInt(rng, 0, pool.length - 1), 1)[0]!.id });
  }
  return { ...s, rng, recruitOffer: offer };
}

/**
 * Recluta un Hero de la oferta: cuesta 1 Time y entra con HP completo. Recién al elegirlo se le
 * sortea un Attachment del mazo de su clase (Rodrigo, 2026-12-18), entre los que nunca estuvieron
 * en la Party en esta Session (entidades únicas); si el mazo está agotado, entra sin ninguno.
 * La oferta se descarta.
 */
export function recruitHero(
  s: SessionState,
  heroId: string,
  heroes: readonly HeroDef[] = HEROES,
  attachments: readonly AttachmentDef[] = ATTACHMENTS,
): SessionState {
  const hero = heroes.find((h) => h.id === heroId);
  if (!hero || !s.recruitOffer?.some((o) => o.heroId === heroId) || recruitBlocker(s, heroes)) return s;
  const rng = { ...s.rng };
  const deck = attachments.filter((a) => a.type === STARTING_TYPE[hero.heroClass] && !s.discovered.includes(a.id));
  const equipped = deck.length > 0 ? [pick(rng, deck).id] : [];
  const unit = heroUnit(heroId, equipped);
  return {
    ...s,
    rng,
    time: s.time - RECRUIT_COST_TIME,
    party: [...s.party, { heroId, hp: unit.maxHp, attachments: equipped }],
    discovered: [...s.discovered, heroId, ...equipped],
    recruitOffer: undefined,
  };
}

/**
 * Bajar por la escalera al mapa de descenso. La primera vez crea el mapa con el RNG de la Session;
 * después la Party sigue desde el nodo donde volvió al Inn. Costo en Time: pendiente (OPEN_QUESTIONS).
 */
export function enterMap(s: SessionState): SessionState {
  if (s.map) return s;
  const rng = { ...s.rng };
  return { ...s, rng, map: createDescentMap(nextInt(rng, 0, 2 ** 31 - 1)) };
}

/** Max HP guardado de un Hero de combate (sin bonus de aliados: partyUnits los vuelve a sumar). */
const baseMaxHp = (u: Unit) => u.maxHp - (u.hpBonus ?? 0);

/**
 * Combate ganado: suma el XP del combate y retira a los Heroes muertos con sus Attachments. Los
 * sobrevivientes conservan el HP con que terminaron: dentro de la cripta no hay curación automática.
 */
export function applyCombat(s: SessionState, c: CombatState): SessionState {
  const survivors = c.units.filter((u) => u.side === 'hero' && u.hp > 0);
  const penaltiesOf = new Map(s.party.map((m) => [m.heroId, m.penalties]));
  const dead = s.party.filter((m) => !survivors.some((u) => u.defId === m.heroId)).map((m) => m.heroId);
  return {
    ...s,
    xp: s.xp + c.xp,
    ...(dead.length && { fallen: [...(s.fallen ?? []), ...dead] }),
    party: survivors.map((u) => {
      const penalties = penaltiesOf.get(u.defId);
      return {
        heroId: u.defId,
        hp: Math.max(1, Math.min(baseMaxHp(u), u.hp - (u.hpBonus ?? 0))),
        attachments: [...u.attachments],
        ...(penalties && { penalties }),
      };
    }),
  };
}

/** Threat +1 al terminar una Crypt (tope MAX_THREAT; Rodrigo, 2026-12-18). */
export const raiseThreat = (s: SessionState): SessionState => ({ ...s, threat: Math.min(MAX_THREAT, s.threat + 1) });

/** Crypt de un solo combate ganada: XP, bajas y Threat +1 (combate de Descender anterior al mapa). */
export const winCrypt = (s: SessionState, c: CombatState): SessionState => raiseThreat(applyCombat(s, c));

/** Cura por completo a la Party (nodo de curación del mapa y regreso al Inn). */
export const healParty = (s: SessionState): SessionState => ({
  ...s,
  party: ((units) => s.party.map((m) => ({ ...m, hp: baseMaxHp(units.find((x) => x.defId === m.heroId)!) })))(partyUnits(s)),
});

/**
 * Regreso al Inn (GAME_RULES: Return): quita las Curses (sin su XP) y las penalidades de Traps, y cura
 * por completo a la Party. La primera vuelta quita la roca de la puerta y deja el aviso pendiente
 * (Rodrigo, 2026-12-18). El mapa se conserva.
 */
export function returnToInn(s: SessionState): SessionState {
  const cleansed: SessionState = {
    ...s,
    party: s.party.map((m) => ({ heroId: m.heroId, hp: m.hp, attachments: m.attachments.filter((a) => !CURSE_BY_ID.has(a)) })),
  };
  return {
    ...healParty(cleansed),
    exitBlocked: false,
    rockGoneNotice: s.exitBlocked || s.rockGoneNotice ? true : undefined,
  };
}

/** Ganar y volver directo a la entrada (combate de Descender anterior al mapa). */
export const returnFromCombat = (s: SessionState, c: CombatState): SessionState => returnToInn(winCrypt(s, c));
