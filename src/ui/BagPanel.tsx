// Bag compartida de la Party (capacidad 3): se abre en todo momento, en el Inn y en el descenso
// (Rodrigo, 2026-12-18). Fuera del combate se puede equipar lo que hay en la Bag a un Hero y pasar
// a la Bag lo que lleva un Hero. En combate solo se mira (intercambiar ahí sigue pendiente).

import { BagIcon } from '../art/Icons';
import { BAG_CAPACITY, partyUnits, type SessionState } from '../domain/session';
import { equipFromBag, equipFromBagBlocker, unequipBlocker, unequipToBag } from '../domain/shop';
import { AttachmentCard, AttachmentIcon } from './Popovers';

/** Contador de la Bag en la barra superior; al hacer click abre el panel. */
export function BagButton({ count, onClick }: { count: number; onClick: () => void }) {
  return (
    <button className="xp bag-btn" title={`Bag: ${count} de ${BAG_CAPACITY}. Click para abrirla.`} onClick={onClick}>
      <BagIcon size={44} /> {count}<small className="xp__max">/{BAG_CAPACITY}</small>
    </button>
  );
}

interface Props {
  /** Party y Bag a mostrar. En combate llega solo la Bag (lectura). */
  session: Pick<SessionState, 'bag'> & Partial<SessionState>;
  /** Sin esto, el panel es de solo lectura. */
  onChange?: (next: SessionState) => void;
  onClose: () => void;
}

export function BagPanel({ session, onChange, onClose }: Props) {
  const full = onChange ? (session as SessionState) : null;
  const units = full ? partyUnits(full) : [];
  return (
    <div className="overlay" onClick={onClose}>
      <div className="overlay__card bag" onClick={(e) => e.stopPropagation()}>
        <h1>Bag · {session.bag.length}/{BAG_CAPACITY}</h1>
        <p>
          {full
            ? 'Attachments que lleva la Party sin equipar. Equipalos a un Hero o guardá en la Bag lo que lleva cada uno.'
            : 'Attachments que lleva la Party sin equipar. Durante el combate no se pueden intercambiar.'}
        </p>
        <div className="bag__slots">
          {Array.from({ length: BAG_CAPACITY }, (_, i) => {
            const id = session.bag[i];
            if (!id) return <div key={`empty-${i}`} className="bag__slot bag__slot--empty">Vacío</div>;
            return (
              <div key={id} className="bag__slot">
                <AttachmentCard id={id} />
                {full && (
                  <div className="bag__equip">
                    {units.map((u) => {
                      const why = equipFromBagBlocker(full, id, u.defId);
                      return (
                        <button
                          key={u.uid}
                          className="btn btn--small btn--ghost"
                          disabled={!!why}
                          title={why || `Equipárselo a ${u.name}`}
                          onClick={() => onChange!(equipFromBag(full, id, u.defId))}
                        >
                          → {u.name}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {full && (
          <div className="bag__party">
            <h3>Equipamiento · click en un Attachment para guardarlo en la Bag</h3>
            {units.map((u) => (
              <div key={u.uid} className="bag__hero">
                <span className="bag__hero-name">{u.name}</span>
                {u.attachments.length === 0 && <span className="hint">Sin Attachments</span>}
                {u.attachments.map((id) => {
                  const why = unequipBlocker(full, u.defId, id);
                  return (
                    <button
                      key={id}
                      className="bag__att"
                      disabled={!!why}
                      title={why || 'Guardar en la Bag'}
                      onClick={() => onChange!(unequipToBag(full, u.defId, id))}
                    >
                      <AttachmentIcon id={id} size={46} />
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        )}
        <div className="btn-row">
          <button className="btn" onClick={onClose}>Cerrar</button>
        </div>
      </div>
    </div>
  );
}
