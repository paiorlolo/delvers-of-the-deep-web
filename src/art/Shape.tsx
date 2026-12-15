// Forma UPA: relleno plano con leve desregistro respecto del contorno de tinta.

import { HUES, type HueName } from './palette';

interface ShapeProps {
  d: string;
  hue: HueName;
  tone?: 'fill' | 'shade' | 'light';
  /** Desregistro del color respecto de la línea (px del viewBox). */
  offset?: [number, number];
  inkWidth?: number;
  noInk?: boolean;
}

export function Shape({ d, hue, tone = 'fill', offset = [2, 1.5], inkWidth = 3, noInk }: ShapeProps) {
  const h = HUES[hue];
  return (
    <g>
      <path d={d} fill={h[tone]} transform={`translate(${offset[0]} ${offset[1]})`} />
      {!noInk && (
        <path d={d} fill="none" stroke={h.ink} strokeWidth={inkWidth} strokeLinejoin="round" strokeLinecap="round" />
      )}
    </g>
  );
}

/** Línea de tinta suelta (rasgos, detalles). */
export function Ink({ d, hue, width = 3, fill = 'none' }: { d: string; hue: HueName; width?: number; fill?: string }) {
  return <path d={d} fill={fill} stroke={HUES[hue].ink} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />;
}

/**
 * Filtros SVG globales: borde levemente áspero tipo gouache. Se monta una vez en la app.
 */
export function ArtDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
      <defs>
        <filter id="gouache" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.2" />
        </filter>
      </defs>
    </svg>
  );
}
