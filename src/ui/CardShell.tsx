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

/**
 * `claudeMade`: entidad creada por Claude; muestra el distintivo en la esquina (DESIGN_DECISIONS 2026-12-18).
 * `ink`: experimento de estilo tinta y acuarela (ART_DIRECTION 2026-12-18): papel blanco roto, filete naranja fino
 * y títulos a mano.
 */
export function CardShell({ hue, className = '', claudeMade = false, ink = false, children }: { hue: HueName; className?: string; claudeMade?: boolean; ink?: boolean; children: ReactNode }) {
  return (
    <div className={`shell ${claudeMade ? 'shell--claude' : ''} ${ink ? 'shell--ink' : ''} ${className}`} style={frameStyle(hue)}>
      <div className="shell__paper">
        {children}
        {claudeMade && <ClaudeMark />}
      </div>
    </div>
  );
}

/** Distintivo de las cartas creadas por Claude: un destello de ocho puntas sobre un disco de tinta. */
export function ClaudeMark() {
  const rays = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    const c = Math.cos(a), s = Math.sin(a);
    const w = 0.22; // semiancho angular del rayo
    const p = (r: number, d: number) => `${(12 + r * Math.cos(a + d)).toFixed(2)},${(12 + r * Math.sin(a + d)).toFixed(2)}`;
    return `M${p(2.2, -w * 3)} L${(12 + 8.6 * c).toFixed(2)},${(12 + 8.6 * s).toFixed(2)} L${p(2.2, w * 3)} Z`;
  }).join(' ');
  return (
    <span className="claude-mark" title="Creada por Claude" aria-label="Creada por Claude">
      <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true">
        <circle cx="12" cy="12" r="11.5" fill="#2b2420" />
        <path d={rays} fill="#e07a4f" />
        <circle cx="12" cy="12" r="2.4" fill="#e07a4f" />
      </svg>
    </span>
  );
}

export const Ribbon = ({ children }: { children: ReactNode }) => <div className="ribbon">{children}</div>;
export const Pill = ({ children }: { children: ReactNode }) => <span className="pill">{children}</span>;
