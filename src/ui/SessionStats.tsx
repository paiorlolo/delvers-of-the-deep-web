// Contadores de la partida para la barra superior (entrada y mapa de descenso): Threat, Time,
// Attachments, Party, XP y descubrimientos nuevos (ART_DIRECTION: barra superior de la entrada).

import { AttachmentsIcon, DiscoveryIcon, PartyIcon, ThreatIcon, TimeIcon, XpIcon } from '../art/Icons';
import { BagButton } from './BagPanel';
import type { Bitacora } from '../domain/bitacora';
import {
  MAX_PARTY_ATTACHMENTS,
  MAX_PARTY_SIZE,
  MAX_THREAT,
  MAX_TIME,
  newDiscoveries,
  partyAttachmentCount,
  type SessionState,
} from '../domain/session';

/** `onBag`: muestra el contador de la Bag, que abre su panel (Rodrigo, 2026-12-18: accesible en todo momento). */
export function SessionStats({ session, bitacora, onBag }: { session: SessionState; bitacora: Bitacora; onBag?: () => void }) {
  const attCount = partyAttachmentCount(session);
  const discoveries = newDiscoveries(session, bitacora).length;
  return (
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
      {onBag && <BagButton count={session.bag.length} onClick={onBag} />}
      <span className="xp" title={`Heroes en la Party: ${session.party.length} de ${MAX_PARTY_SIZE}.`}>
        <PartyIcon size={44} /> {session.party.length}<small className="xp__max">/{MAX_PARTY_SIZE}</small>
      </span>
      <span className="xp" title="XP compartido de la Party"><XpIcon size={44} /> {session.xp}</span>
      <span className="xp" title="Descubrimientos nuevos: se registrarán en la Bitácora si salís por la puerta con vida.">
        <DiscoveryIcon size={44} /> {discoveries}
      </span>
    </div>
  );
}
