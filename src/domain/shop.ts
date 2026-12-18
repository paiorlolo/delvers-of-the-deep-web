// Compra de Attachments en el Inn y manejo de la Bag (Rodrigo, 2026-12-18).
// Click en un mazo de la entrada (libro de hechizos, altar, cofre, mesa de mapas):
// - 1 XP: se roba 1 Attachment al azar de ese mazo.
// - 1 Time: se tira un dado que decide cuántas cartas se ven (2 a 4) y se elige 1; el resto se descarta.
// Lo comprado se equipa a un Hero o va a la Bag (capacidad 3). La Bag se puede abrir en todo momento.

import { ATTACHMENTS, getAttachment } from '../content/provisional';
import { CURSE_BY_ID } from '../content/encounters';
import { derivedStat } from '../engine/modifiers';
import { nextInt, type RngState } from './rng';
import { BAG_CAPACITY, MAX_PARTY_ATTACHMENTS, partyAttachmentCount, partyUnits, type SessionState } from './session';
import { HERO_SLOTS } from './crypt';
import type { AttachmentDef, AttachmentType } from './types';

export const DRAW_COST_XP = 1;
export const DRAW_COST_TIME = 1;
/** Cartas que se ven al comprar con Time: un dado de 2 a 4 (Rodrigo, 2026-12-18). */
export const DRAW_MIN = 2;
export const DRAW_MAX = 4;

export type DeckType = Exclude<AttachmentType, 'curse' | 'treasure'>;
export type DrawMode = 'xp' | 'time';

/** Compra en curso: ya se pagó y se revelaron las cartas; falta elegir (Time) y ubicarla. */
export interface Purchase {
  deck: DeckType;
  mode: DrawMode;
  /** Resultado del dado (solo Time). */
  roll?: number;
  options: string[];
  /** Attachment elegido, que falta equipar o guardar en la Bag. */
  chosen?: string;
}

/** Destino de un Attachment: la Bag o un Hero. */
export type Destination = { to: 'bag' } | { to: 'hero'; heroId: string };

/**
 * Cartas que quedan en el mazo: las que nunca aparecieron en esta Session. Los Attachments son
 * entidades únicas y lo descartado en una compra no vuelve (interpretación de trabajo).
 */
export const deckPool = (s: SessionState, deck: DeckType, attachments: readonly AttachmentDef[] = ATTACHMENTS): AttachmentDef[] =>
  attachments.filter((a) => a.type === deck && !s.discovered.includes(a.id));

/** Por qué el Hero no puede llevar ese Attachment, o '' si puede (requisito de Stats y slots). */
export function heroBlocker(s: SessionState, heroId: string, attId: string): string {
  const m = s.party.find((x) => x.heroId === heroId);
  if (!m) return 'Ese Hero no está en la Party.';
  if (m.attachments.length >= HERO_SLOTS) return `No le quedan slots libres (${HERO_SLOTS}).`;
  const req = getAttachment(attId).requirement;
  if (req) {
    const units = partyUnits(s);
    const u = units.find((x) => x.defId === heroId)!;
    if (derivedStat(units, u, req.attribute).n < req.minN) {
      const label = { attack: 'Attack', skill: 'Skill', magic: 'Magic', holiness: 'Holiness' }[req.attribute];
      return `Necesita ${label} ${req.minN} o más.`;
    }
  }
  return '';
}

/** Por qué no se puede ubicar un Attachment nuevo (que entra a la Party) en ese destino. */
export function placeBlocker(s: SessionState, attId: string, dest: Destination): string {
  if (partyAttachmentCount(s) >= MAX_PARTY_ATTACHMENTS) return `La Party ya lleva ${MAX_PARTY_ATTACHMENTS} Attachments.`;
  if (dest.to === 'bag') return s.bag.length >= BAG_CAPACITY ? `La Bag ya tiene ${BAG_CAPACITY}.` : '';
  return heroBlocker(s, dest.heroId, attId);
}

/** Hay algún lugar para un Attachment nuevo de ese mazo (la Bag o algún Hero que lo pueda llevar). */
function hasRoomFor(s: SessionState, deck: DeckType, attachments: readonly AttachmentDef[]): boolean {
  if (partyAttachmentCount(s) >= MAX_PARTY_ATTACHMENTS) return false;
  if (s.bag.length < BAG_CAPACITY) return true;
  // Con la Bag llena, cualquier carta que salga tiene que poder ir a algún Hero.
  const pool = deckPool(s, deck, attachments);
  return pool.length > 0 && pool.every((a) => s.party.some((m) => !heroBlocker(s, m.heroId, a.id)));
}

/**
 * Por qué no se puede comprar de ese mazo con ese modo, o '' si se puede. Con Time 1 queda bloqueado,
 * como el tablón: gastarlo llevaría la partida a 0 dentro del Inn (pendiente, OPEN_QUESTIONS).
 * También si no habría dónde poner lo comprado.
 */
export function drawBlocker(s: SessionState, deck: DeckType, mode: DrawMode, attachments: readonly AttachmentDef[] = ATTACHMENTS): string {
  if (s.purchase) return 'Hay una compra sin terminar.';
  if (deckPool(s, deck, attachments).length === 0) return 'El mazo está agotado.';
  if (mode === 'xp' && s.xp < DRAW_COST_XP) return `Hace falta ${DRAW_COST_XP} XP.`;
  if (mode === 'time' && s.time <= DRAW_COST_TIME) return `Hace falta más de ${DRAW_COST_TIME} Time.`;
  if (partyAttachmentCount(s) >= MAX_PARTY_ATTACHMENTS) return `La Party ya lleva ${MAX_PARTY_ATTACHMENTS} Attachments.`;
  if (!hasRoomFor(s, deck, attachments)) return 'No hay lugar: la Bag está llena y ningún Hero puede llevarlo.';
  return '';
}

/** Tira el dado de la compra con Time: de DRAW_MIN a DRAW_MAX cartas. */
const rollDraw = (rng: RngState) => nextInt(rng, DRAW_MIN, DRAW_MAX);

/**
 * Paga y revela: con XP, 1 carta al azar (queda elegida); con Time, tira el dado y muestra esa cantidad
 * de cartas distintas (o las que queden). Todas quedan entre lo descubierto (Seen).
 */
export function drawAttachments(
  s: SessionState,
  deck: DeckType,
  mode: DrawMode,
  attachments: readonly AttachmentDef[] = ATTACHMENTS,
): SessionState {
  if (drawBlocker(s, deck, mode, attachments)) return s;
  const rng = { ...s.rng };
  const roll = mode === 'time' ? rollDraw(rng) : undefined;
  const pool = [...deckPool(s, deck, attachments)];
  const options: string[] = [];
  while (options.length < (roll ?? 1) && pool.length > 0) options.push(pool.splice(nextInt(rng, 0, pool.length - 1), 1)[0]!.id);
  return {
    ...s,
    rng,
    xp: mode === 'xp' ? s.xp - DRAW_COST_XP : s.xp,
    time: mode === 'time' ? s.time - DRAW_COST_TIME : s.time,
    discovered: [...s.discovered, ...options],
    purchase: { deck, mode, ...(roll !== undefined && { roll }), options, ...(mode === 'xp' && { chosen: options[0] }) },
  };
}

/** Elige una de las cartas reveladas; el resto se descarta. */
export function choosePurchase(s: SessionState, id: string): SessionState {
  const p = s.purchase;
  if (!p || p.chosen || !p.options.includes(id)) return s;
  return { ...s, purchase: { ...p, chosen: id } };
}

/** Equipa lo comprado a un Hero o lo guarda en la Bag, y termina la compra. */
export function placePurchase(s: SessionState, dest: Destination): SessionState {
  const id = s.purchase?.chosen;
  if (!id || placeBlocker(s, id, dest)) return s;
  const next = { ...s, purchase: undefined };
  if (dest.to === 'bag') return { ...next, bag: [...s.bag, id] };
  return { ...next, party: s.party.map((m) => (m.heroId === dest.heroId ? { ...m, attachments: [...m.attachments, id] } : m)) };
}

/** Una Curse no se puede sacar: se va sola al volver al Inn. */
export const isRemovable = (attId: string): boolean => !CURSE_BY_ID.has(attId);

/** Por qué no se puede pasar ese Attachment equipado a la Bag, o '' si se puede. */
export function unequipBlocker(s: SessionState, heroId: string, attId: string): string {
  const m = s.party.find((x) => x.heroId === heroId);
  if (!m?.attachments.includes(attId)) return 'Ese Hero no lo lleva.';
  if (!isRemovable(attId)) return 'Una Curse no se puede sacar.';
  return s.bag.length >= BAG_CAPACITY ? `La Bag ya tiene ${BAG_CAPACITY}.` : '';
}

/** Pasa un Attachment equipado a la Bag. */
export function unequipToBag(s: SessionState, heroId: string, attId: string): SessionState {
  if (unequipBlocker(s, heroId, attId)) return s;
  return {
    ...s,
    bag: [...s.bag, attId],
    party: s.party.map((m) => (m.heroId === heroId ? { ...m, attachments: m.attachments.filter((a) => a !== attId) } : m)),
  };
}

/** Por qué no se puede equipar ese Attachment de la Bag a ese Hero, o '' si se puede. */
export const equipFromBagBlocker = (s: SessionState, attId: string, heroId: string): string =>
  !s.bag.includes(attId) ? 'No está en la Bag.' : heroBlocker(s, heroId, attId);

/** Equipa un Attachment de la Bag a un Hero. */
export function equipFromBag(s: SessionState, attId: string, heroId: string): SessionState {
  if (equipFromBagBlocker(s, attId, heroId)) return s;
  return {
    ...s,
    bag: s.bag.filter((a) => a !== attId),
    party: s.party.map((m) => (m.heroId === heroId ? { ...m, attachments: [...m.attachments, attId] } : m)),
  };
}
