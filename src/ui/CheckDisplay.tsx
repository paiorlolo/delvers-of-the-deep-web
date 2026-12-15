// Visualización de la última tirada: un token por intento, revelados en secuencia.

import { AttributeIcon } from '../art/Icons';
import { ATTRIBUTE_HUE, HUES } from '../art/palette';
import type { CombatState } from '../domain/combat';
import { ATTR_LABEL, describeEvent, num } from './format';
import { TOKEN_MS } from './playback';

/** Marca dibujada a pincel: tilde para éxito, cruz para fallo. La tirada queda en el tooltip. */
function TokenMark({ ok }: { ok: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width={26} height={26} aria-label={ok ? 'Éxito' : 'Fallo'}>
      {ok ? (
        <path d="M4.5 12.8 Q7.5 15.2 9.6 18.6 Q13.8 10.4 19.8 5.2" fill="none" stroke="currentColor" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M6 6.4 Q12 11.6 18.2 17.8 M17.6 6 Q11.8 12.4 6.2 18.2" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" />
      )}
    </svg>
  );
}

/**
 * Panel de resolución: muestra lo que pasó en el último comando, a medida que la
 * reproducción revela sus Events (tirada, éxitos, daño, muertes…).
 */
export function CheckDisplay({ state, from }: { state: CombatState; from: number }) {
  const events = state.log.slice(from);
  const idx = events.findIndex((e) => e.type === 'checkRolled');
  const e = events[idx];
  const after = events.slice(idx + 1).filter((x) => x.type !== 'checkRolled' && x.type !== 'combatEnded');
  const round = events.find((x) => x.type === 'roundStarted');
  if (!e || e.type !== 'checkRolled') {
    return (
      <div className="check check--empty">
        {round && round.type === 'roundStarted' ? <span className="check__round">Ronda {round.round}</span> : 'Los Monsters se mueven primero.'}
      </div>
    );
  }
  const c = e.check;
  const actor = state.units.find((u) => u.uid === c.actorUid)!;
  const target = e.targetUid ? state.units.find((u) => u.uid === e.targetUid) : undefined;
  const h = HUES[ATTRIBUTE_HUE[c.attribute]!];
  return (
    <div className="check" key={from}>
      <div className="check__head">
        <AttributeIcon attribute={c.attribute} size={34} />
        <span>
          <b>{actor.name}</b> · {e.source}{target ? <> → <b>{target.name}</b></> : ''}
        </span>
      </div>
      <div className="check__meta">{ATTR_LABEL[c.attribute]} Check · {c.n} × {c.accuracy}% · esperado {num(Math.round(c.n * c.accuracy) / 100)}</div>
      <div className="check__tokens">
        {c.rolls.length === 0 && <span className="check__none">0 intentos</span>}
        {c.rolls.map((r, i) => {
          const ok = r <= c.accuracy;
          return (
            <div
              key={i}
              className={`token ${ok ? 'token--hit' : 'token--miss'}`}
              style={{ animationDelay: `${300 + i * TOKEN_MS}ms`, ...(ok ? { background: h.fill, color: h.ink } : {}) }}
              title={`Tirada ${r} ${ok ? '≤' : '>'} ${c.accuracy}`}
            >
              <TokenMark ok={ok} />
            </div>
          );
        })}
      </div>
      <div className="check__total" style={{ animationDelay: `${300 + c.rolls.length * TOKEN_MS}ms` }}>
        {c.hits} {c.hits === 1 ? 'éxito' : 'éxitos'}
      </div>
      <ul className="check__steps">
        {after.map((x, i) => (
          <li key={i} className={`step step--${x.type}`}>{describeEvent(state, x)}</li>
        ))}
      </ul>
    </div>
  );
}
