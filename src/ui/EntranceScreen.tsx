// Entrada de la cueva: escena interactiva donde cada objeto es una acción (Rodrigo, 2026-12-17).
// Funcionan la manivela (XP → Time), la puerta de salida (extracción; tapada por una roca hasta el
// primer regreso al Hall), la escalera (mapa de descenso), el tablón (reclutar 1 de 3 Heroes del
// pool) y los cuatro mazos (comprar un Attachment con XP o Time; Rodrigo, 2026-12-18).

import { useState } from 'react';
import { HallScene, type HallAction } from '../art/HallScene';
import type { Bitacora } from '../domain/bitacora';
import {
  BAG_CAPACITY,
  canBuyTime,
  descendBlocker,
  exitBlocker,
  MAX_TIME,
  newDiscoveries,
  partyUnits,
  RECRUIT_COST_TIME,
  recruitBlocker,
  TIME_COST_XP,
  type SessionState,
} from '../domain/session';
import { SessionStats } from './SessionStats';
import { BagPanel } from './BagPanel';
import { AttachmentCard } from './Popovers';
import { TimeIcon, XpIcon } from '../art/Icons';
import {
  choosePurchase,
  deckPool,
  DRAW_COST_TIME,
  DRAW_COST_XP,
  DRAW_MAX,
  DRAW_MIN,
  drawAttachments,
  drawBlocker,
  placeBlocker,
  placePurchase,
  type DeckType,
  type DrawMode,
} from '../domain/shop';
import { Stage } from './Stage';
import { heroUnit } from '../domain/combat';
import { UnitCard } from './UnitCard';

interface Props {
  session: SessionState;
  bitacora: Bitacora;
  onBuyTime: () => void;
  onExit: () => void;
  onDescend: () => void;
  /** Abre el tablón (sortea la oferta si no hay una pendiente). */
  onOpenRecruit: () => void;
  onRecruit: (heroId: string) => void;
  /** Cierra el aviso de que la roca ya no tapa la puerta. */
  onDismissRockNotice: () => void;
  /** Compras de Attachments y cambios de equipamiento desde la Bag (marca Seen lo revelado). */
  onSession: (next: SessionState) => void;
}

const DECKS: Record<DeckType, { action: HallAction; title: string; name: string }> = {
  spell: { action: 'deck-spell', title: 'Libro de hechizos', name: 'Spell' },
  item: { action: 'deck-item', title: 'Cofre de Items', name: 'Item' },
  prayer: { action: 'deck-prayer', title: 'Altar', name: 'Prayer' },
  tactic: { action: 'deck-tactic', title: 'Mesa táctica', name: 'Tactic' },
};
const DECK_OF: Partial<Record<HallAction, DeckType>> = Object.fromEntries(
  (Object.keys(DECKS) as DeckType[]).map((d) => [DECKS[d].action, d]),
);

export function EntranceScreen({ session, bitacora, onBuyTime, onExit, onDescend, onOpenRecruit, onRecruit, onDismissRockNotice, onSession }: Props) {
  const [bagOpen, setBagOpen] = useState(false);
  /** Mazo elegido, antes de pagar: todavía se puede cancelar porque no se reveló nada. */
  const [shopDeck, setShopDeck] = useState<DeckType | null>(null);
  const [hover, setHover] = useState<HallAction | null>(null);
  const [crankTurns, setCrankTurns] = useState(0);
  const [confirmExit, setConfirmExit] = useState(false);
  const recruitWhy = recruitBlocker(session);
  const descendWhy = descendBlocker(session);
  const exitWhy = exitBlocker(session);
  const units = partyUnits(session);
  const discoveries = newDiscoveries(session, bitacora).length;
  const canCrank = canBuyTime(session);

  const crankWhy =
    session.time >= MAX_TIME ? 'El Time ya está al máximo.' : session.xp < TIME_COST_XP ? `Hace falta ${TIME_COST_XP} XP.` : '';

  const info: Record<HallAction, { title: string; text: string; enabled: boolean }> = {
    exit: {
      title: 'Salir de la cripta',
      text: exitWhy || `Terminar la partida con éxito y registrar ${discoveries} ${discoveries === 1 ? 'descubrimiento' : 'descubrimientos'} en la Bitácora.`,
      enabled: !exitWhy,
    },
    crank: { title: 'Manivela de la puerta', text: `Gastar ${TIME_COST_XP} XP para ganar 1 Time. ${crankWhy}`, enabled: canCrank },
    descend: {
      title: 'Descender',
      text: session.map
        ? `Volver a bajar y seguir el mapa desde donde quedó la Party. ${descendWhy}`
        : `Bajar por la escalera al mapa de descenso y elegir el camino. ${descendWhy}`,
      enabled: !descendWhy,
    },
    ...(Object.fromEntries(
      (Object.keys(DECKS) as DeckType[]).map((d) => {
        const xpWhy = drawBlocker(session, d, 'xp');
        const timeWhy = drawBlocker(session, d, 'time');
        return [
          DECKS[d].action,
          {
            title: DECKS[d].title,
            text: `Comprar un ${DECKS[d].name}: ${DRAW_COST_XP} XP roba 1 al azar, o ${DRAW_COST_TIME} Time tira un dado para ver de ${DRAW_MIN} a ${DRAW_MAX} y elegir 1. ${xpWhy && timeWhy ? xpWhy : ''}`,
            enabled: !xpWhy || !timeWhy,
          },
        ];
      }),
    ) as Record<'deck-spell' | 'deck-item' | 'deck-prayer' | 'deck-tactic', { title: string; text: string; enabled: boolean }>),
    recruit: {
      title: 'Tablón de Heroes',
      text: `Ver 3 Heroes del pool y reclutar uno por ${RECRUIT_COST_TIME} Time. Una vez abierto hay que elegir. ${recruitWhy}`,
      enabled: !recruitWhy,
    },
  };
  const keys = Object.keys(info) as HallAction[];
  const enabled = Object.fromEntries(keys.map((k) => [k, info[k].enabled])) as Record<HallAction, boolean>;
  const labels = Object.fromEntries(keys.map((k) => [k, info[k].title])) as Record<HallAction, string>;

  const onAction = (a: HallAction) => {
    if (a === 'crank') {
      setCrankTurns((n) => n + 1);
      onBuyTime();
    } else if (a === 'exit') setConfirmExit(true);
    else if (a === 'descend') onDescend();
    else if (a === 'recruit') {
      onOpenRecruit();
    } else if (DECK_OF[a]) setShopDeck(DECK_OF[a]!);
  };

  const buy = (deck: DeckType, mode: DrawMode) => {
    setShopDeck(null);
    onSession(drawAttachments(session, deck, mode));
  };
  const purchase = session.purchase;

  // Mientras haya oferta, el tablón queda abierto: hay que reclutar a uno (Rodrigo, 2026-12-17).
  const offer = (session.recruitOffer ?? []).map((o) => heroUnit(o.heroId, []));

  const shown = hover ? info[hover] : null;

  return (
    <Stage>
      <HallScene
        doorOpen={session.time / MAX_TIME}
        exitBlocked={session.exitBlocked}
        crankTurns={crankTurns}
        enabled={enabled}
        labels={labels}
        onAction={onAction}
        onHover={setHover}
      />
      <header className="topbar">
        <div className="logo">Delvers <i>of the</i> Deep</div>
        <div className="topbar__center">Entrada de la cueva</div>
        <SessionStats session={session} bitacora={bitacora} onBag={() => setBagOpen(true)} />
      </header>

      <div className={`hall-caption ${shown ? '' : 'is-idle'}`} aria-live="polite">
        {shown ? (
          <>
            <b>{shown.title}</b>
            <span>{shown.text}</span>
          </>
        ) : (
          <span>Elegí qué hacer: cada objeto de la entrada es una acción.</span>
        )}
      </div>

      <section className="hall-party">
        {units.map((u) => (
          <UnitCard key={u.uid} unit={u} units={units} expanded={false} state="idle" targetable={false} hovered={false} flashes={[]} />
        ))}
      </section>

      {offer.length > 0 && (
        <div className="overlay">
          <div className="overlay__card recruit">
            <h1>Tablón de Heroes</h1>
            <p>
              Elegí un Hero para sumar a la Party. Cuesta <b>{RECRUIT_COST_TIME} Time</b>. Al elegirlo recibe un Attachment al azar del mazo de su clase.
            </p>
            <div className="recruit__offer">
              {offer.map((u) => (
                <div key={u.uid} className="recruit__slot">
                  <UnitCard
                    unit={u}
                    units={offer}
                    expanded
                    state="idle"
                    targetable={false}
                    hovered={false}
                    flashes={[]}
                  />
                  <button
                    className="btn"
                    onClick={() => onRecruit(u.defId)}
                  >
                    Reclutar
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {session.rockGoneNotice && offer.length === 0 && (
        <div className="overlay">
          <div className="overlay__card">
            <h1>La roca ya no está</h1>
            <p>
              Al volver encontrás la puerta despejada. Ahora podés salir de la cripta y registrar lo descubierto en la
              Bitácora, o seguir descendiendo.
            </p>
            <div className="btn-row">
              <button className="btn" onClick={onDismissRockNotice}>Entendido</button>
            </div>
          </div>
        </div>
      )}

      {confirmExit && (
        <div className="overlay">
          <div className="overlay__card">
            <h1>Salir</h1>
            <p>
              La partida termina con éxito y se {discoveries === 1 ? 'registra' : 'registran'} <b>{discoveries}</b>{' '}
              {discoveries === 1 ? 'descubrimiento' : 'descubrimientos'} en la Bitácora.
            </p>
            <div className="btn-row">
              <button className="btn" onClick={onExit}>Salir de la cripta</button>
              <button className="btn btn--ghost" onClick={() => setConfirmExit(false)}>Quedarse</button>
            </div>
          </div>
        </div>
      )}

      {shopDeck && !purchase && (
        <div className="overlay" onClick={() => setShopDeck(null)}>
          <div className="overlay__card shop" onClick={(e) => e.stopPropagation()}>
            <h1>{DECKS[shopDeck].title}</h1>
            <p>¿Cómo querés comprar un {DECKS[shopDeck].name}? Quedan {deckPool(session, shopDeck).length} en el mazo.</p>
            <div className="shop__modes">
              {(['xp', 'time'] as const).map((mode) => {
                const why = drawBlocker(session, shopDeck, mode);
                return (
                  <button key={mode} className="action shop__mode" disabled={!!why} onClick={() => buy(shopDeck, mode)}>
                    <span className="shop__cost">
                      {mode === 'xp' ? <XpIcon size={54} /> : <TimeIcon size={54} />}
                      {mode === 'xp' ? `${DRAW_COST_XP} XP` : `${DRAW_COST_TIME} Time`}
                    </span>
                    <span className="action__text">
                      {mode === 'xp'
                        ? `Robar 1 ${DECKS[shopDeck].name} al azar.`
                        : `Tirar un dado: se ven de ${DRAW_MIN} a ${DRAW_MAX} cartas y elegís 1. El resto se descarta.`}
                    </span>
                    {why && <span className="shop__why">{why}</span>}
                  </button>
                );
              })}
            </div>
            <div className="btn-row">
              <button className="btn btn--ghost" onClick={() => setShopDeck(null)}>Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {purchase && (
        <div className="overlay">
          <div className="overlay__card shop">
            <h1>{DECKS[purchase.deck].title}</h1>
            {!purchase.chosen ? (
              <>
                <p>
                  El dado sacó <b>{purchase.roll}</b>
                  {purchase.options.length < (purchase.roll ?? 0) ? ` (quedaban ${purchase.options.length} en el mazo)` : ''}. Elegí un {DECKS[purchase.deck].name}; el resto se descarta.
                </p>
                <div className="shop__offer">
                  {purchase.options.map((id) => (
                    <div key={id} className="shop__slot">
                      <AttachmentCard id={id} />
                      <button className="btn" onClick={() => onSession(choosePurchase(session, id))}>Elegir</button>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <>
                <p>Equipáselo a un Hero o guardalo en la Bag.</p>
                <div className="shop__offer">
                  <div className="shop__slot"><AttachmentCard id={purchase.chosen} /></div>
                </div>
                <div className="btn-row shop__place">
                  {units.map((u) => {
                    const why = placeBlocker(session, purchase.chosen!, { to: 'hero', heroId: u.defId });
                    return (
                      <button
                        key={u.uid}
                        className="btn"
                        disabled={!!why}
                        title={why || `Equipárselo a ${u.name}`}
                        onClick={() => onSession(placePurchase(session, { to: 'hero', heroId: u.defId }))}
                      >
                        {u.name}
                      </button>
                    );
                  })}
                  {(() => {
                    const why = placeBlocker(session, purchase.chosen!, { to: 'bag' });
                    return (
                      <button className="btn btn--ghost" disabled={!!why} title={why} onClick={() => onSession(placePurchase(session, { to: 'bag' }))}>
                        A la Bag ({session.bag.length}/{BAG_CAPACITY})
                      </button>
                    );
                  })()}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {bagOpen && <BagPanel session={session} onChange={onSession} onClose={() => setBagOpen(false)} />}
    </Stage>
  );
}
