// Entrada de la cueva: escena interactiva donde cada objeto es una acción (Rodrigo, 2026-12-17).
// Funcionan la manivela (XP → Time), la puerta de salida (extracción; tapada por una roca hasta el
// primer regreso al Hall), la escalera (por ahora, combate directo) y el tablón (reclutar 1 de 3
// Heroes del pool). Los Decks están dibujados pero todavía no hacen nada (ROADMAP).

import { useState } from 'react';
import { AttachmentsIcon, DiscoveryIcon, PartyIcon, ThreatIcon, TimeIcon, XpIcon } from '../art/Icons';
import { HallScene, type HallAction } from '../art/HallScene';
import type { Bitacora } from '../domain/bitacora';
import {
  canBuyTime,
  descendBlocker,
  exitBlocker,
  MAX_PARTY_ATTACHMENTS,
  MAX_PARTY_SIZE,
  MAX_THREAT,
  MAX_TIME,
  newDiscoveries,
  partyAttachmentCount,
  partyUnits,
  RECRUIT_COST_TIME,
  recruitBlocker,
  TIME_COST_XP,
  type SessionState,
} from '../domain/session';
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
}

const SOON = 'Todavía no está implementado.';

export function EntranceScreen({ session, bitacora, onBuyTime, onExit, onDescend, onOpenRecruit, onRecruit, onDismissRockNotice }: Props) {
  const [hover, setHover] = useState<HallAction | null>(null);
  const [crankTurns, setCrankTurns] = useState(0);
  const [confirmExit, setConfirmExit] = useState(false);
  const recruitWhy = recruitBlocker(session);
  const descendWhy = descendBlocker(session);
  const exitWhy = exitBlocker(session);
  const units = partyUnits(session);
  const attCount = partyAttachmentCount(session);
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
      text: `Adentrarse en las profundidades de la cripta. Por ahora lleva directo a un combate contra 3 Monsters que todavía no enfrentaste. ${descendWhy}`,
      enabled: !descendWhy,
    },
    'deck-spell': { title: 'Libro de hechizos', text: `Robar un Spell. ${SOON}`, enabled: false },
    'deck-item': { title: 'Cofre del tesoro', text: `Robar un Item. ${SOON}`, enabled: false },
    'deck-prayer': { title: 'Altar', text: `Robar una Prayer. ${SOON}`, enabled: false },
    'deck-tactic': { title: 'Mesa de mapas', text: `Robar una Tactic. ${SOON}`, enabled: false },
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
    }
  };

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
        <div className="topbar__right">
          <span className="xp" title={`Threat ${session.threat} de ${MAX_THREAT}: antes de cada Crypt hay ${session.threat} en ${MAX_THREAT} de que el Cryptmaster dispare un evento.`}>
            <ThreatIcon size={44} /> {session.threat}<small className="xp__max">/{MAX_THREAT}</small>
          </span>
          <span className="xp" title={`Time ${session.time} de ${MAX_TIME}: al llegar a 0, la partida fracasa.`}>
            <TimeIcon size={44} /> {session.time}<small className="xp__max">/{MAX_TIME}</small>
          </span>
          <span className="xp" title={`Attachments de la Party, equipados y en la Bag: ${attCount} de ${MAX_PARTY_ATTACHMENTS}.`}>
            <AttachmentsIcon size={44} /> {attCount}<small className="xp__max">/{MAX_PARTY_ATTACHMENTS}</small>
          </span>
          <span className="xp" title={`Heroes en la Party: ${session.party.length} de ${MAX_PARTY_SIZE}.`}>
            <PartyIcon size={44} /> {session.party.length}<small className="xp__max">/{MAX_PARTY_SIZE}</small>
          </span>
          <span className="xp" title="XP compartido de la Party"><XpIcon size={44} /> {session.xp}</span>
          <span className="xp" title="Descubrimientos nuevos: se registrarán en la Bitácora si salís por la puerta con vida.">
            <DiscoveryIcon size={44} /> {discoveries}
          </span>
        </div>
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
    </Stage>
  );
}
