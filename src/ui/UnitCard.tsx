// Carta de Hero o Monster en el tablero: blockout completo reducido (ART_DIRECTION 2026-12-15).
// La pasiva y los Attachments se muestran como iconos; su carta aparece al pasar el mouse.

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { getPassive, isClaudeMade } from '../content/provisional';
import { AttributeIcon, XpIcon } from '../art/Icons';
import { CLASS_HUE, type HueName } from '../art/palette';
import { Portrait } from '../art/Portrait';
import { derivedStat, describeLine } from '../engine/modifiers';
import { ATTRIBUTES, type Unit } from '../domain/types';
import { CardShell, Pill, Ribbon } from './CardShell';
import { ATTR_LABEL, pct } from './format';
import { AttachmentCard, AttachmentIcon, PassiveCard, PassiveIcon } from './Popovers';

/**
 * 5 lugares de Attachments, para Heroes y Monsters. Cómo mostrar más de 5 en un Monster
 * está pendiente (OPEN_QUESTIONS); por ahora se agregan lugares.
 */
const SLOTS = 5;

export interface Flash {
  key: string;
  text: string;
  kind: 'damage' | 'heal';
}

interface Props {
  unit: Unit;
  units: readonly Unit[];
  /** Solo una carta a la vez se muestra completa; el resto, colapsada. */
  expanded: boolean;
  state: 'idle' | 'ready' | 'selected' | 'acted' | 'acting';
  /** Objetivo de la tirada que se está mostrando. */
  struck?: boolean;
  targetable: boolean;
  hovered: boolean;
  /** Probabilidad mostrada sobre el objetivo en hover (preview, no muta nada). */
  badge?: string;
  flashes: Flash[];
  onClick?: () => void;
  onHover?: (hover: boolean) => void;
}

/** El nombre ocupa como máximo 2 líneas y nunca corta una palabra al medio. */
const NAME_MAX_LINES = 2;
/** Paso con el que se achica la fuente: lo mínimo necesario para que entre. */
const NAME_FIT_STEP = 0.02;
const NAME_FIT_MIN = 0.4;

/**
 * Mide el nombre ya renderizado y achica la fuente (--fit) solo si hace falta:
 * si ocupa más de NAME_MAX_LINES líneas o si una palabra no entra en el ancho.
 */
function useNameFit(name: string, layoutKey: string) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      let f = 1;
      el.style.setProperty('--fit', '1');
      const overflows = () => {
        const fontPx = parseFloat(getComputedStyle(el).fontSize);
        const lineH = parseFloat(getComputedStyle(el).lineHeight) || fontPx;
        return el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > lineH * NAME_MAX_LINES + 2;
      };
      while (overflows() && f > NAME_FIT_MIN) {
        f -= NAME_FIT_STEP;
        el.style.setProperty('--fit', f.toFixed(2));
      }
    };
    fit();
    // La fuente del título puede cargar después del primer render.
    let alive = true;
    document.fonts?.ready.then(() => alive && fit());
    return () => { alive = false; };
  }, [name, layoutKey]);
  return ref;
}

export function unitHue(unit: Unit): HueName {
  return unit.side === 'hero' ? CLASS_HUE[unit.art]! : 'grey';
}

export function UnitCard({ unit, units, expanded, state, struck, targetable, hovered, badge, flashes, onClick, onHover }: Props) {
  const [pop, setPop] = useState<string | null>(null);
  // Al expandir o colapsar la carta, el icono bajo el mouse se desmonta sin disparar mouseleave:
  // sin esto el popover quedaba fijo (bug 2026-12-18).
  useEffect(() => setPop(null), [expanded]);
  const dead = unit.hp <= 0;
  const hue = unitHue(unit);
  const nameRef = useNameFit(unit.name, expanded ? 'expanded' : 'compact');
  const cls = [
    'card',
    `card--${unit.side}`,
    expanded ? 'is-expanded' : 'is-collapsed',
    `is-${state}`,
    dead && 'is-dead',
    targetable && 'is-target',
    struck && 'is-struck',
    hovered && 'is-hovered',
    pop && 'has-pop',
  ]
    .filter(Boolean)
    .join(' ');

  const popAt = (key: string) => ({
    onMouseEnter: () => setPop(key),
    onMouseLeave: () => setPop((p) => (p === key ? null : p)),
  });
  const passive = getPassive(unit.passive);

  const art = (
    <div className="card__art">
      <Portrait art={unit.art} id={unit.defId} />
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
  );

  const hp = (
    <div className="hp" title={`HP ${unit.hp}/${unit.maxHp}`}>
      <span className="hp__label">HP</span>
      <div className="hp__bar">
        {Array.from({ length: unit.maxHp }, (_, i) => (
          <span key={i} className={`hp__seg ${i < unit.hp ? 'is-full' : ''}`} />
        ))}
      </div>
      <span className="hp__num">{unit.hp}/{unit.maxHp}</span>
    </div>
  );

  const stats = (
    <div className="stats">
      {ATTRIBUTES.map((a) => {
        const d = derivedStat(units, unit, a);
        const modified = d.lines.length > 0;
        const tip = [
          `${ATTR_LABEL[a]}: base ${d.base.n} × ${d.base.accuracy}%`,
          ...d.lines.map(describeLine),
          `Expected Hits ${(d.n * d.accuracy / 100).toFixed(1)}`,
        ].join('\n');
        return (
          <div key={a} className={`stat ${d.n === 0 ? 'stat--zero' : ''} ${modified ? 'stat--mod' : ''}`} title={tip}>
            <span className="attr-disc"><AttributeIcon attribute={a} size={expanded ? 26 : 18} /></span>
            {expanded && <span className="stat__label">{ATTR_LABEL[a]}</span>}
            <span className="stat__val"><b>{d.n}</b> | {pct(d.accuracy / 100)}</span>
          </div>
        );
      })}
    </div>
  );

  const xp = unit.side === 'monster' && (
    <span className="card__xp" title={`${unit.xp} XP al derrotarlo`}><XpIcon size={30} />{unit.xp}</span>
  );

  return (
    <div
      className={cls}
      onClick={dead ? undefined : onClick}
      onMouseEnter={() => onHover?.(true)}
      onMouseLeave={() => {
        setPop(null);
        onHover?.(false);
      }}
      role={onClick && !dead ? 'button' : undefined}
    >
      {expanded ? (
        <CardShell hue={hue} claudeMade={isClaudeMade(unit.defId)}>
          <div className="card__top">
            {art}
            <div className="card__head">
              <div className="card__name" ref={nameRef}>{unit.name}</div>
              <Pill>{unit.side === 'hero' ? unit.art : 'Monster'}</Pill>
              <div className="card__extras">
                <span className="passive" {...popAt('passive')}>
                  <span className="passive__name">{passive.name}</span>
                  <PassiveIcon id={unit.passive} hue={hue} size={50} />
                </span>
              </div>
            </div>
          </div>
          {hp}
          {stats}
          <Ribbon>Attachments</Ribbon>
          <div className="slots">
            {Array.from({ length: Math.max(SLOTS, unit.attachments.length) }, (_, i) => {
              const id = unit.attachments[i];
              if (!id) return <span key={i} className="slot slot--empty" />;
              return (
                <span key={id} className="slot" {...popAt(id)}>
                  <AttachmentIcon id={id} size={46} />
                </span>
              );
            })}
          </div>
          {unit.side === 'monster' && (
            <div className="mods card__foot ecard__foot">
              <span className="mods__item" title={`${unit.xp} XP al derrotarlo`}><XpIcon size={24} />{unit.xp}</span>
            </div>
          )}
        </CardShell>
      ) : (
        <CardShell hue={hue} className="shell--compact" claudeMade={isClaudeMade(unit.defId)}>
          <div className="card__top">
            {art}
            <div className="card__head">
              <div className="card__name" ref={nameRef}>{unit.name}</div>
              {hp}
              <div className="card__mini">
                <span className="mini-passive" {...popAt('passive')}>
                  <PassiveIcon id={unit.passive} hue={hue} size={26} />
                </span>
                {unit.attachments.map((id) => (
                  <span key={id} className="mini-att" {...popAt(id)}>
                    <AttachmentIcon id={id} size={24} />
                  </span>
                ))}
                {xp}
              </div>
            </div>
          </div>
          {stats}
        </CardShell>
      )}
      {pop && (pop === 'passive' || unit.attachments.includes(pop)) && (
        <div className="pop">
          {pop === 'passive' ? <PassiveCard id={unit.passive} hue={hue} /> : <AttachmentCard id={pop} />}
        </div>
      )}
    </div>
  );
}
