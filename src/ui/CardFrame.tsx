// Marco de tarjeta: rectángulo orgánico de papel con contorno de tinta y franja de color.

import { HUES, PAPER, type HueName } from '../art/palette';
import { hashSeed, organic } from '../art/shapes';

export function CardFrame({ id, hue }: { id: string; hue: HueName }) {
  const seed = hashSeed(id);
  const body = organic([[1.5, 1.5], [98.5, 1.2], [98.8, 98.6], [1.2, 98.8]], seed, 0.5, 2, 0.4);
  const band = organic([[2.2, 2.4], [97.8, 2.0], [97.6, 11.5], [2.4, 12.2]], seed + 1, 0.4, 2, 0.4);
  return (
    <svg className="card-frame" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
      <path d={body} fill={PAPER} transform="translate(0.6 0.5)" />
      <path d={band} fill={HUES[hue].fill} transform="translate(0.5 0.4)" />
      <path d={body} fill="none" stroke={HUES[hue].ink} strokeWidth={3.5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}
