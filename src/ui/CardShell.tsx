// Carta según los blockouts de referencia (ART_DIRECTION 2026-12-15): marco grueso del color
// del tipo con filete oscuro y esquinas recortadas, base de papel crema, cintas negras.

import type { CSSProperties, ReactNode } from 'react';
import { HUES, type HueName } from '../art/palette';

export function frameStyle(hue: HueName): CSSProperties {
  const h = HUES[hue];
  return {
    ['--frame' as string]: h.fill,
    ['--frame-shade' as string]: h.shade,
    ['--frame-light' as string]: h.light,
    ['--frame-ink' as string]: h.ink,
  };
}

export function CardShell({ hue, className = '', children }: { hue: HueName; className?: string; children: ReactNode }) {
  return (
    <div className={`shell ${className}`} style={frameStyle(hue)}>
      <div className="shell__paper">{children}</div>
    </div>
  );
}

export const Ribbon = ({ children }: { children: ReactNode }) => <div className="ribbon">{children}</div>;
export const Pill = ({ children }: { children: ReactNode }) => <span className="pill">{children}</span>;
