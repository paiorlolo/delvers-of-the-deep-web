// Cartas y explicaciones que aparecen al pasar el mouse sobre un icono (ART_DIRECTION 2026-12-15).

import { getAttachment, getPassive, isClaudeMade } from '../content/provisional';
import { EmblemArt, EmblemIcon } from '../art/emblems';
import { isInkWash } from '../art/inkWash';
import { AttributeIcon } from '../art/Icons';
import { ATTACHMENT_HUE, CREAM, HUES, type HueName } from '../art/palette';
import { CardShell, Pill, Ribbon } from './CardShell';
import { ATTR_LABEL } from './format';

const TYPE_LABEL = { item: 'Item', tactic: 'Tactic', spell: 'Spell', prayer: 'Prayer', curse: 'Curse', treasure: 'Treasure' } as const;

/** Carta completa de un Attachment (blockout de Attachment). */
export function AttachmentCard({ id }: { id: string }) {
  const def = getAttachment(id);
  const hue = ATTACHMENT_HUE[def.type]!;
  return (
    <CardShell hue={hue} className="acard" claudeMade={isClaudeMade(id)} ink={isInkWash(id)}>
      <div className="acard__art"><EmblemArt icon={def.icon} hue={hue} /></div>
      <div className="acard__title">{def.name}</div>
      <div className="acard__pill"><Pill>{TYPE_LABEL[def.type]} · Attachment</Pill></div>
      <Ribbon>Effect</Ribbon>
      <div className="effect">
        {def.activation && (
          <p className="effect__check">
            <span className="attr-disc"><AttributeIcon attribute={def.activation.check} size={20} /></span>
            Activable · {ATTR_LABEL[def.activation.check]} Check
          </p>
        )}
        <p>{def.text}</p>
      </div>
      {def.passives && def.passives.length > 0 && (
        <div className="mods">
          {def.passives.map((m, i) => (
            <span key={i} className="mods__item">
              <span className="attr-disc"><AttributeIcon attribute={m.attribute} size={20} /></span>
              {m.value > 0 ? '+' : ''}{m.value}{m.field === 'n' ? '' : '%'}
            </span>
          ))}
        </div>
      )}
    </CardShell>
  );
}

/** Explicación de la habilidad pasiva propia. */
export function PassiveCard({ id, hue }: { id: string; hue: HueName }) {
  const def = getPassive(id);
  return (
    <CardShell hue={hue} className="pcard">
      <div className="pcard__head">
        <PassiveIcon id={id} hue={hue} size={46} />
        <div>
          <div className="pcard__title">{def.name}</div>
          <Pill>Habilidad pasiva</Pill>
        </div>
      </div>
      <Ribbon>Effect</Ribbon>
      <div className="effect">
        <p>{def.text}</p>
        {def.unimplemented && <p className="effect__note"><b>Sin implementar.</b> {def.unimplemented}</p>}
      </div>
    </CardShell>
  );
}

export function AttachmentIcon({ id, size }: { id: string; size: number }) {
  const def = getAttachment(id);
  const h = HUES[ATTACHMENT_HUE[def.type]!];
  return <EmblemIcon icon={def.icon} size={size} bg={h.fill} fg={h.ink} hl={CREAM} title={def.name} />;
}

export function PassiveIcon({ id, hue, size }: { id: string; hue: HueName; size: number }) {
  const def = getPassive(id);
  return <EmblemIcon icon={def.icon} size={size} bg="#211c19" fg={CREAM} hl={HUES[hue].fill} shape="circle" title={def.name} />;
}
