// Línea del registro de combate: los nombres de las entidades van en negrita y con el color de su carta.

import { HUES, mix } from '../art/palette';
import type { CombatState } from '../domain/combat';
import type { Unit } from '../domain/types';
import type { LogPart } from './format';
import { unitHue } from './UnitCard';

/** Tono del nombre sobre papel: el shade de la gama, oscurecido para que se lea bien. */
export function nameInk(unit: Unit): string {
  const h = HUES[unitHue(unit)];
  return mix(h.shade, h.ink, 0.25);
}

export function LogLine({ state, parts }: { state: CombatState; parts: LogPart[] }) {
  return (
    <>
      {parts.map((p, i) => {
        if (typeof p === 'string') return p;
        const unit = state.units.find((u) => u.uid === p.uid);
        return (
          <b key={i} className="log-name" style={unit ? { color: nameInk(unit) } : undefined}>
            {p.name}
          </b>
        );
      })}
    </>
  );
}
