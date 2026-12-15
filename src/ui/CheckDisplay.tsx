// Visualización de la última tirada: un token por intento, revelados en secuencia.

import { AttributeIcon } from '../art/Icons';
import { ATTRIBUTE_HUE, HUES } from '../art/palette';
import type { CombatState } from '../domain/combat';
import { ATTR_LABEL, num } from './format';

export function CheckDisplay({ state }: { state: CombatState }) {
  let idx = -1;
  for (let i = state.log.length - 1; i >= 0; i--) {
    if (state.log[i]!.type === 'checkRolled') { idx = i; break; }
  }
  const e = state.log[idx];
  if (!e || e.type !== 'checkRolled') {
    return <div className="check check--empty">Los Monsters se mueven primero.</div>;
  }
  const c = e.check;
  const actor = state.units.find((u) => u.uid === c.actorUid)!;
  const target = e.targetUid ? state.units.find((u) => u.uid === e.targetUid) : undefined;
  const h = HUES[ATTRIBUTE_HUE[c.attribute]!];
  return (
    <div className="check" key={idx}>
      <div className="check__head">
        <AttributeIcon attribute={c.attribute} size={34} />
        <span>
          <b>{actor.name}</b> · {e.source}{target ? ` → ${target.name}` : ''}
        </span>
        <span className="check__meta">{ATTR_LABEL[c.attribute]} {c.n} × {c.accuracy}% · esperado {num(Math.round(c.n * c.accuracy) / 100)}</span>
      </div>
      <div className="check__tokens">
        {c.rolls.length === 0 && <span className="check__none">0 intentos</span>}
        {c.rolls.map((r, i) => {
          const ok = r <= c.accuracy;
          return (
            <div
              key={i}
              className={`token ${ok ? 'token--hit' : 'token--miss'}`}
              style={{ animationDelay: `${i * 140}ms`, ...(ok ? { background: h.fill, borderColor: h.ink, color: h.ink } : {}) }}
              title={`Tirada ${r} ${ok ? '≤' : '>'} ${c.accuracy}`}
            >
              {r}
            </div>
          );
        })}
        <div className="check__total" style={{ animationDelay: `${c.rolls.length * 140}ms` }}>
          {c.hits} {c.hits === 1 ? 'éxito' : 'éxitos'}
        </div>
      </div>
    </div>
  );
}
