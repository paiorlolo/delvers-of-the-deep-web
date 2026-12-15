import { getAttachment } from '../content/provisional';
import { HeartIcon, AttributeIcon } from '../art/Icons';
import { ATTACHMENT_HUE, CLASS_HUE, HUES, cardTones, type HueName } from '../art/palette';
import { Portrait } from '../art/Portrait';
import { derivedStat } from '../engine/modifiers';
import { ATTRIBUTES, type Unit } from '../domain/types';
import { CardFrame } from './CardFrame';
import { ATTR_LABEL, pct } from './format';

const MONSTER_HUE: Record<string, HueName> = { ghoul: 'ghoul', skeleton: 'bone', rat: 'rat' };

export interface Flash {
  key: string;
  text: string;
  kind: 'damage' | 'heal';
}

interface Props {
  unit: Unit;
  state: 'idle' | 'ready' | 'selected' | 'acted' | 'acting';
  targetable: boolean;
  hovered: boolean;
  /** Probabilidad mostrada sobre el objetivo en hover (preview, no muta nada). */
  badge?: string;
  flashes: Flash[];
  onClick?: () => void;
  onHover?: (hover: boolean) => void;
}

export function UnitCard({ unit, state, targetable, hovered, badge, flashes, onClick, onHover }: Props) {
  const dead = unit.hp <= 0;
  const hue = unit.side === 'hero' ? CLASS_HUE[unit.art]! : MONSTER_HUE[unit.art] ?? 'slate';
  const cls = [
    'card',
    `card--${unit.side}`,
    `is-${state}`,
    dead && 'is-dead',
    targetable && 'is-target',
    hovered && 'is-hovered',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={cls}
      onClick={dead ? undefined : onClick}
      onMouseEnter={() => onHover?.(true)}
      onMouseLeave={() => onHover?.(false)}
      role={onClick && !dead ? 'button' : undefined}
      style={{
        ['--band-text' as string]: cardTones(hue).bandText,
        ['--soft' as string]: cardTones(hue).soft,
      }}
    >
      <CardFrame id={unit.uid} hue={hue} />
      <div className="card__body">
        <div className="card__title">
          <span>{unit.name}</span>
          {unit.side === 'monster' && <span className="card__xp">{unit.xp} XP</span>}
        </div>
        <div className="card__portrait">
          <Portrait art={unit.art} id={unit.uid} />
          {dead && <div className="card__dead">Caído</div>}
          {badge && !dead && <div className="card__badge">{badge}</div>}
          {flashes.map((f) => (
            <div key={f.key} className={`flash flash--${f.kind}`}>{f.text}</div>
          ))}
        </div>
        <div className="card__hp" title={`HP ${unit.hp}/${unit.maxHp}`}>
          {Array.from({ length: unit.maxHp }, (_, i) => (
            <HeartIcon key={i} size={unit.maxHp > 6 ? 18 : 21} empty={i >= unit.hp} />
          ))}
        </div>
        <div className="card__stats">
          {ATTRIBUTES.map((a) => {
            const d = derivedStat(unit, a);
            const modified = d.lines.length > 0;
            const tip = [
              `${ATTR_LABEL[a]}: base ${d.base.n} × ${d.base.accuracy}%`,
              ...d.lines.map((l) => `${l.value > 0 ? '+' : ''}${l.value}${l.field === 'n' ? ' N' : '%'} · ${l.source}`),
              `Expected Hits ${(d.n * d.accuracy / 100).toFixed(1)}`,
            ].join('\n');
            return (
              <div key={a} className={`stat ${d.n === 0 ? 'stat--zero' : ''} ${modified ? 'stat--mod' : ''}`} title={tip}>
                <AttributeIcon attribute={a} size={26} />
                <span className="stat__n">{d.n}</span>
                <span className="stat__acc">{pct(d.accuracy / 100)}</span>
              </div>
            );
          })}
        </div>
        {(unit.attachments.length > 0 || unit.statuses.length > 0) && (
          <div className="card__chips">
            {unit.attachments.map((id) => {
              const def = getAttachment(id);
              const h = HUES[ATTACHMENT_HUE[def.type]!];
              return (
                <span
                  key={id}
                  className={`chip ${def.activation ? 'chip--active' : 'chip--passive'}`}
                  style={{ background: def.activation ? h.fill : 'transparent', color: def.activation ? h.ink : h.light, boxShadow: def.activation ? 'none' : `inset 0 0 0 2px ${h.fill}` }}
                  title={`${def.name} (${def.type}${def.activation ? ', activable' : ', pasivo'})\n${def.text}`}
                >
                  {def.name}
                </span>
              );
            })}
            {unit.statuses.map((st) => (
              <span key={st.def.id} className="chip chip--status" title={`${st.def.name}: aplicado por ${st.sourceAttachment}`}>
                {st.def.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
