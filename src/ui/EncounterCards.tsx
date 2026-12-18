// Cartas de Trap (violeta), Curse (marrón) y Treasure (dorado) según los blockouts de ART_DIRECTION:
// ilustración, título, EFFECT y un pie con lo que pide la regla (atributo, participantes, Target Number, XP).

import type { ReactNode } from 'react';
import { EmblemArt } from '../art/emblems';
import { AttributeIcon, PartyIcon, XpIcon } from '../art/Icons';
import type { HueName } from '../art/palette';
import { CURSE_BY_ID, TRAP_BY_ID, TREASURE_BY_ID } from '../content/encounters';
import { CM_EVENT_BY_ENTITY, CM_EVENT_BY_ID, type CmEventId } from '../content/cryptmaster';
import { isClaudeMade } from '../content/provisional';
import { CardShell, Pill, Ribbon } from './CardShell';
import { ATTR_LABEL } from './format';

function Card({ id, hue, icon, name, kind, children, foot }: { id: string; hue: HueName; icon: string; name: string; kind: string; children: ReactNode; foot: ReactNode }) {
  return (
    <CardShell hue={hue} className="acard ecard" claudeMade={isClaudeMade(id)}>
      <div className="acard__art"><EmblemArt icon={icon} hue={hue} /></div>
      <div className="acard__title">{name}</div>
      <div className="acard__pill"><Pill>{kind}</Pill></div>
      <Ribbon>Effect</Ribbon>
      <div className="effect">{children}</div>
      <div className="mods ecard__foot">{foot}</div>
    </CardShell>
  );
}

const Xp = ({ xp }: { xp: number }) => (
  <span className="mods__item" title={`${xp} XP`}><XpIcon size={24} />{xp}</span>
);

/** `hidePenalty`: antes del Check la penalidad queda oculta (GAME_RULES: Exploration). */
export function TrapCard({ id, hidePenalty = false, tn }: { id: string; hidePenalty?: boolean; tn?: number }) {
  const base = TRAP_BY_ID.get(id)!;
  // `tn`: Target Number de esta Crypt si un Cryptmaster Event lo cambia (Elaborate Trap).
  const t = tn === undefined ? base : { ...base, tn };
  return (
    <Card id={id} hue="violet" icon={t.icon} name={t.name} kind="Trap" foot={<>
      <span className="mods__item" title="Participantes"><PartyIcon size={24} />{t.participants}</span>
      <span className="mods__item" title={`${ATTR_LABEL[t.attribute]} Check contra ${t.tn}`}><span className="attr-disc"><AttributeIcon attribute={t.attribute} size={20} /></span>TN {t.tn}</span>
      <Xp xp={t.xp} />
    </>}>
      <p>{t.text}</p>
      <p className="effect__note"><b>Penalidad oculta.</b> {hidePenalty ? 'Se revela después del Check.' : t.penaltyText}</p>
    </Card>
  );
}

export function CurseCard({ id }: { id: string }) {
  const c = CURSE_BY_ID.get(id)!;
  return (
    <Card id={id} hue="brown" icon={c.icon} name={c.name} kind="Curse" foot={<>
      <span className="mods__item" title={`Holiness Check contra ${c.tn}`}><span className="attr-disc"><AttributeIcon attribute="holiness" size={20} /></span>TN {c.tn}</span>
      <Xp xp={c.xp} />
    </>}>
      <p>{c.text}</p>
    </Card>
  );
}

export function TreasureCard({ id }: { id: string }) {
  const t = TREASURE_BY_ID.get(id)!;
  return (
    <Card id={id} hue="gold" icon={t.icon} name={t.name} kind="Treasure" foot={<Xp xp={t.xp} />}>
      <p>{t.text}</p>
    </Card>
  );
}

/** Carta de un Cryptmaster Event (rojo sangre), por id del evento o de entidad. */
export function EventCard({ id }: { id: string }) {
  const ev = CM_EVENT_BY_ID.get(id as CmEventId) ?? CM_EVENT_BY_ENTITY.get(id)!;
  return (
    <Card id={ev.entityId} hue="crimson" icon={ev.icon} name={ev.name} kind="Cryptmaster Event" foot={<span className="mods__item">Nº {ev.number}</span>}>
      <p>{ev.text}</p>
    </Card>
  );
}

/** Ilustración (emblema) de una Trap, Curse, Treasure o Cryptmaster Event, o undefined si el ID no es de ninguno. */
export function encounterIcon(id: string): string | undefined {
  return (TRAP_BY_ID.get(id) ?? CURSE_BY_ID.get(id) ?? TREASURE_BY_ID.get(id) ?? CM_EVENT_BY_ENTITY.get(id))?.icon;
}
