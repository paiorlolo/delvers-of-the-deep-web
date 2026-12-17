// Entrada de la cueva: inicio de la Game Session con el Hero asignado.
// Hall, Inn, compras y descenso todavía no existen (ROADMAP); sus botones se muestran deshabilitados.

import { CaveEntrance } from '../art/CaveEntrance';
import { AttachmentsIcon, DiscoveryIcon, PartyIcon, TimeIcon, XpIcon } from '../art/Icons';
import { getAttachment } from '../content/provisional';
import type { Bitacora } from '../domain/bitacora';
import {
  MAX_PARTY_ATTACHMENTS,
  MAX_PARTY_SIZE,
  MAX_TIME,
  newDiscoveries,
  partyAttachmentCount,
  partyUnits,
  type SessionState,
} from '../domain/session';
import { Stage } from './Stage';
import { UnitCard } from './UnitCard';

const TYPE_LABEL = { item: 'Item', tactic: 'Tactic', spell: 'Spell', prayer: 'Prayer' } as const;

export function EntranceScreen({ session, bitacora, onQuit }: { session: SessionState; bitacora: Bitacora; onQuit: () => void }) {
  const units = partyUnits(session);
  const hero = units[0]!;
  const att = getAttachment(session.party[0]!.attachments[0]!);
  const attCount = partyAttachmentCount(session);
  const discoveries = newDiscoveries(session, bitacora).length;

  return (
    <Stage>
      <CaveEntrance />
      <header className="topbar">
        <div className="logo">Delvers <i>of the</i> Deep</div>
        <div className="topbar__center">Entrada de la cueva</div>
        <div className="topbar__right">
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

      <section className="entrance__party">
        <div className="ribbon entrance__ribbon">Party · {units.length} {units.length === 1 ? 'Hero' : 'Heroes'}</div>
        <div className="entrance__cards">
          {units.map((u) => (
            <UnitCard key={u.uid} unit={u} units={units} expanded state="idle" targetable={false} hovered={false} flashes={[]} />
          ))}
        </div>
      </section>

      <aside className="panel entrance__panel">
        <h2>La expedición</h2>
        <p>
          La puerta de la cripta te espera. Tu primer Hero es <b>{hero.name}</b>, con <b>{att.name}</b> ({TYPE_LABEL[att.type]}) como
          Attachment inicial.
        </p>
        <p className="hint">Cada paso consume Time. Volvé con vida y salí por la puerta para registrar lo descubierto en la Bitácora.</p>
        <div className="entrance__actions">
          <button className="btn" disabled title="Rooms y Depth todavía no están implementados">Descender</button>
          <button className="btn btn--ghost" onClick={onQuit}>Abandonar partida</button>
        </div>
      </aside>
    </Stage>
  );
}
