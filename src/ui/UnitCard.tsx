// Carta de Hero o Monster en el tablero: blockout completo reducido (ART_DIRECTION 2026-12-15).
// La pasiva y los Attachments se muestran como iconos; su carta aparece al pasar el mouse.

import { useState } from 'react';
import { AttributeIcon, XpIcon } from '../art/Icons';
import { CLASS_HUE, type HueName } from '../art/palette';
import { Portrait } from '../art/Portrait';
import { derivedStat } from '../engine/modifiers';
import { ATTRIBUTES, type Unit } from '../domain/types';
import { CardShell, Pill, Ribbon } from './CardShell';
import { ATTR_LABEL, pct } from './format';
import { AttachmentCard, AttachmentIcon, PassiveCard, PassiveIcon } from './Popovers';

/** Regla vigente: 5 slots de Attachments por Hero. */
const HERO_SLOTS = 5;

export interface Flash {
  key: string;
  text: string;
  kind: 'damage' | 'heal';
}

interface Props {
  unit: Unit;
  units: readonly Unit[];
  state: 'idle' | 'ready' | 'selected' | 'acted' | 'acting';
  targetable: boolean;
  hovered: boolean;
  /** Probabilidad mostrada sobre el objetivo en hover (preview, no muta nada). */
  badge?: string;
  flashes: Flash[];
  onClick?: () => void;
  onHover?: (hover: boolean) => void;
}

export function unitHue(unit: Unit): HueName {
  return unit.side === 'hero' ? CLASS_HUE[unit.art]! : 'grey';
}

export function UnitCard({ unit, units, state, targetable, hovered, badge, flashes, onClick, onHover }: Props) {
  const [pop, setPop] = useState<string | null>(null);
  const dead = unit.hp <= 0;
  const hue = unitHue(unit);
  const cls = [
    'card',
    `card--${unit.side}`,
    `is-${state}`,
    dead && 'is-dead',
    targetable && 'is-target',
    hovered && 'is-hovered',
    pop && 'has-pop',
  ]
    .filter(Boolean)
    .join(' ');

  const popAt = (key: string) => ({
    onMouseEnter: () => setPop(key),
    onMouseLeave: () => setPop((p) => (p === key ? null : p)),
  });

  return (
    <div
      className={cls}
      onClick={dead ? undefined : onClick}
      onMouseEnter={() => onHover?.(true)}
      onMouseLeave={() => onHover?.(false)}
      role={onClick && !dead ? 'button' : undefined}
    >
      <CardShell hue={hue}>
        <div className="card__top">
          <div className="card__art">
            <Portrait art={unit.art} id={unit.uid} />
            {unit.statuses.map((st) => (
              <span key={st.def.id} className="card__status" title={`${st.def.name}: aplicado por ${st.sourceAttachment}`}>
                {st.def.name}
              </span>
            ))}
            {dead && <div className="card__dead">Caído</div>}
            {badge && !dead && <div className="card__badge">{badge}</div>}
            {flashes.map((f) => (
              <div key={f.key} className={`flash flash--${f.kind}`}>{f.text}</div>
            ))}
          </div>
          <div className="card__head">
            <div className="card__name">{unit.name}</div>
            <Pill>{unit.side === 'hero' ? unit.art : 'Monster'}</Pill>
            <div className="card__extras">
              <span className="slot slot--passive" {...popAt('passive')}>
                <PassiveIcon id={unit.passive} hue={hue} size={50} />
              </span>
              {unit.side === 'monster' && (
                <span className="card__xp" title={`${unit.xp} XP al derrotarlo`}><XpIcon size={30} />{unit.xp}</span>
              )}
            </div>
          </div>
        </div>

        <div className="hp" title={`HP ${unit.hp}/${unit.maxHp}`}>
          <span className="hp__label">HP</span>
          <div className="hp__bar">
            {Array.from({ length: unit.maxHp }, (_, i) => (
              <span key={i} className={`hp__seg ${i < unit.hp ? 'is-full' : ''}`} />
            ))}
          </div>
          <span className="hp__num">{unit.hp}/{unit.maxHp}</span>
        </div>

        <div className="stats">
          {ATTRIBUTES.map((a) => {
            const d = derivedStat(units, unit, a);
            const modified = d.lines.length > 0;
            const tip = [
              `${ATTR_LABEL[a]}: base ${d.base.n} × ${d.base.accuracy}%`,
              ...d.lines.map((l) => `${l.value > 0 ? '+' : ''}${l.value}${l.field === 'n' ? ' N' : '%'} · ${l.source}`),
              `Expected Hits ${(d.n * d.accuracy / 100).toFixed(1)}`,
            ].join('\n');
            return (
              <div key={a} className={`stat ${d.n === 0 ? 'stat--zero' : ''} ${modified ? 'stat--mod' : ''}`} title={tip}>
                <span className="attr-disc"><AttributeIcon attribute={a} size={26} /></span>
                <span className="stat__label">{ATTR_LABEL[a]}</span>
                <span className="stat__val"><b>{d.n}</b> | {pct(d.accuracy / 100)}</span>
              </div>
            );
          })}
        </div>

        {unit.side === 'hero' && (
          <>
            <Ribbon>Attachments</Ribbon>
            <div className="slots">
              {Array.from({ length: HERO_SLOTS }, (_, i) => {
                const id = unit.attachments[i];
                if (!id) return <span key={i} className="slot slot--empty" />;
                return (
                  <span key={id} className="slot" {...popAt(id)}>
                    <AttachmentIcon id={id} size={46} />
                  </span>
                );
              })}
            </div>
          </>
        )}
      </CardShell>
      {pop && (
        <div className="pop">
          {pop === 'passive' ? <PassiveCard id={unit.passive} hue={hue} /> : <AttachmentCard id={pop} />}
        </div>
      )}
    </div>
  );
}
