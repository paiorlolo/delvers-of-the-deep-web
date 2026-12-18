// Check de varios Heroes fuera del combate (Curses y Traps de una Crypt): la misma animación de
// tokens del combate (CheckDisplay), un Hero tras otro, y al final el resumen (Rodrigo, 2026-12-18).

import { useEffect, useState } from 'react';
import { AttributeIcon } from '../art/Icons';
import { ATTRIBUTE_HUE, HUES } from '../art/palette';
import { HERO_BY_ID } from '../content/provisional';
import type { CheckResult } from '../domain/types';
import { TokenMark } from './CheckDisplay';
import { ATTR_LABEL } from './format';
import { TOKEN_MS } from './playback';

/** Pausa antes del primer token y entre un Hero y el siguiente. */
const LEAD_MS = 300;
const GAP_MS = 450;

/** Momento (ms) en que empieza cada fila y en que termina la animación completa. */
export function partyCheckTiming(checks: readonly CheckResult[]): { starts: number[]; end: number } {
  const starts: number[] = [];
  let t = LEAD_MS;
  for (const c of checks) {
    starts.push(t);
    t += Math.max(1, c.rolls.length) * TOKEN_MS + GAP_MS;
  }
  return { starts, end: t };
}

/** true cuando terminó la animación de estos Checks (se reinicia con cada resultado nuevo). */
export function usePartyCheckDone(checks: readonly CheckResult[] | undefined): boolean {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!checks) return;
    setDone(false);
    const t = setTimeout(() => setDone(true), partyCheckTiming(checks).end);
    return () => clearTimeout(t);
  }, [checks]);
  return !checks || done;
}

export function PartyCheck({ checks }: { checks: readonly CheckResult[] }) {
  const { starts } = partyCheckTiming(checks);
  return (
    <ul className="pcheck">
      {checks.map((c, i) => {
        const h = HUES[ATTRIBUTE_HUE[c.attribute]!];
        const start = starts[i]!;
        return (
          <li key={c.actorUid} className="pcheck__row" style={{ animationDelay: `${start - 200}ms` }}>
            <div className="pcheck__head">
              <AttributeIcon attribute={c.attribute} size={24} />
              <b>{HERO_BY_ID.get(c.actorUid)?.name ?? c.actorUid}</b>
              <span className="pcheck__meta">{ATTR_LABEL[c.attribute]} · {c.n} × {c.accuracy}%</span>
            </div>
            <div className="check__tokens">
              {c.rolls.length === 0 && <span className="check__none pcheck__pop" style={{ animationDelay: `${start}ms` }}>0 intentos</span>}
              {c.rolls.map((r, k) => {
                const ok = r <= c.accuracy;
                return (
                  <div
                    key={k}
                    className={`token ${ok ? 'token--hit' : 'token--miss'}`}
                    style={{ animationDelay: `${start + k * TOKEN_MS}ms`, ...(ok ? { background: h.fill, color: h.ink } : {}) }}
                    title={`Tirada ${r} ${ok ? '≤' : '>'} ${c.accuracy}`}
                  >
                    <TokenMark ok={ok} />
                  </div>
                );
              })}
              <span className="pcheck__hits" style={{ animationDelay: `${start + c.rolls.length * TOKEN_MS}ms` }}>
                {c.hits} {c.hits === 1 ? 'éxito' : 'éxitos'}
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
