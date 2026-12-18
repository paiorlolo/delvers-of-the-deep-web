import { getAttachment } from '../content/provisional';
import { AttributeIcon } from '../art/Icons';
import { ATTACHMENT_HUE, HUES } from '../art/palette';
import { derivedStat, describeLine } from '../engine/modifiers';
import type { Unit } from '../domain/types';
import { ATTR_LABEL, num, pct } from './format';
import { actionSpec, previewAction, type PlannedAction } from './preview';

interface Props {
  units: readonly Unit[];
  phase: 'monster' | 'hero' | 'over' | 'busy';
  actingMonster?: Unit;
  pendingHeroes: Unit[];
  /** Si un Hero tiene que actuar sí o sí, por qué (First Flame, Quickcast, Advanced Tactics). */
  priorityNote?: string;
  /** Command (Ravenwild): el jugador elige qué Monster actúa. */
  choosingMonster?: boolean;
  hero?: Unit;
  action?: PlannedAction;
  target?: Unit;
  onChooseAction: (a: PlannedAction) => void;
  onCancel: () => void;
}

export function ActionPanel({ units, phase, actingMonster, pendingHeroes, priorityNote, choosingMonster, hero, action, target, onChooseAction, onCancel }: Props) {
  if (phase === 'over') return <div className="panel"><h2>Combate terminado</h2></div>;
  if (phase === 'busy') return <div className="panel"><h2>Resolviendo…</h2><p className="hint">Mirá la tirada y sus efectos.</p></div>;

  if (phase === 'monster') {
    return (
      <div className="panel panel--monster">
        <h2>Turno de Monsters</h2>
        {choosingMonster && <p>Elegí qué Monster actúa ahora (Command).</p>}
        <p>{choosingMonster ? '' : actingMonster ? `${actingMonster.name} va a atacar al Hero con menos HP…` : '…'}</p>
        <p className="hint">AI provisional: ataca al Hero vivo de menor HP; empates al azar.</p>
      </div>
    );
  }

  if (!hero) {
    return (
      <div className="panel">
        <h2>Turno de Heroes</h2>
        {priorityNote ? <p>{priorityNote}</p> : <p>Elegí qué Hero se activa:</p>}
        <p className="hint">{pendingHeroes.map((h) => h.name).join(' · ')}</p>
      </div>
    );
  }

  const activables = hero.attachments.map(getAttachment).filter((d) => d.activation);
  const passives = hero.attachments.map(getAttachment).filter((d) => !d.activation);
  const spec = action ? actionSpec(action) : undefined;
  const preview = spec ? previewAction(units, hero, spec, target) : undefined;
  const isChosen = (a: PlannedAction) =>
    action?.kind === a.kind && (a.kind === 'attack' || (action.kind === 'activate' && action.attachmentId === a.attachmentId));

  return (
    <div className="panel">
      <h2>{hero.name}</h2>
      {priorityNote && <p>{priorityNote}</p>}
      <p className="hint">Atacá o activá un Attachment (no ambos).</p>
      <div className="actions">
        <button className={`action ${isChosen({ kind: 'attack' }) ? 'is-chosen' : ''}`} onClick={() => onChooseAction({ kind: 'attack' })}>
          <AttributeIcon attribute="attack" size={30} />
          <span className="action__name">Attack</span>
          <span className="action__stat">{derivedStat(units, hero, 'attack').n} × {derivedStat(units, hero, 'attack').accuracy}%</span>
        </button>
        {activables.map((def) => {
          const a: PlannedAction = { kind: 'activate', attachmentId: def.id };
          const attr = def.activation!.check;
          const d = derivedStat(units, hero, attr);
          const h = HUES[ATTACHMENT_HUE[def.type]!];
          return (
            <button key={def.id} className={`action ${isChosen(a) ? 'is-chosen' : ''}`} onClick={() => onChooseAction(a)} title={def.text} style={{ ['--accent' as string]: h.fill }}>
              <AttributeIcon attribute={attr} size={30} />
              <span className="action__name">{def.name}</span>
              <span className="action__stat">{d.n} × {d.accuracy}%</span>
              <span className="action__text">{def.text}</span>
            </button>
          );
        })}
      </div>
      {passives.length > 0 && (
        <p className="hint">Pasivos: {passives.map((p) => `${p.name} (${p.text})`).join(' · ')}</p>
      )}

      {spec && preview && (
        <div className="preview">
          <div className="preview__title">
            {target ? `${spec.label} → ${target.name}` : `${spec.label}: elegí un ${spec.target === 'ally' ? 'Hero' : 'Monster'}`}
          </div>
          <div className="preview__row">
            <AttributeIcon attribute={spec.attribute} size={24} />
            <b>{ATTR_LABEL[spec.attribute]} Check</b>
            <span>{preview.stat.n} intentos × {preview.stat.accuracy}%</span>
          </div>
          <ul className="preview__lines">
            <li>Base {preview.stat.base.n} × {preview.stat.base.accuracy}%</li>
            {preview.stat.lines.map((l, i) => (
              <li key={i}>{describeLine(l)}</li>
            ))}
          </ul>
          <div className="preview__row">
            <span>Expected Hits</span>
            <b>{num(Math.round(preview.expected * 100) / 100)}</b>
          </div>
          <div className="dist" aria-label="Distribución de éxitos">
            {preview.dist.map((p, k) => (
              <div key={k} className="dist__col" title={`${k} éxitos: ${pct(p)}`}>
                <div className="dist__bar" style={{ height: `${Math.max(2, p * 100)}%` }} />
                <span>{k}</span>
              </div>
            ))}
          </div>
          {preview.outcome && (
            <div className="preview__row preview__outcome">
              <span>{preview.outcome.label}</span>
              <b>{preview.outcome.value}</b>
            </div>
          )}
          <button className="link" onClick={onCancel}>Cancelar</button>
        </div>
      )}
    </div>
  );
}
