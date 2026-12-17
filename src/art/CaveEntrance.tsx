// Entrada de la cueva en UPA clásico: masas planas sin contorno, fondo casi negro,
// acentos pálidos (antorchas). Escenario de 1920×1080.

import { memo } from 'react';
import { BG, HUES } from './palette';
import { blob, organic } from './shapes';

type Pt = [number, number];

const ROCK = '#2a3338';
const ROCK_DARK = '#20282c';
const ROCK_LIGHT = '#36434a';
const MOUTH = '#07090a';
const GROUND = '#1b2327';

/** Boca de la cueva: arco irregular centrado. */
export function arch(cx: number, base: number, w: number, h: number, seed: number): string {
  const pts: Pt[] = [];
  const steps = 10;
  for (let i = 0; i <= steps; i++) {
    const a = Math.PI - (i / steps) * Math.PI;
    pts.push([cx + Math.cos(a) * w / 2, base - Math.sin(a) ** 0.8 * h]);
  }
  pts.push([cx + w / 2 + 20, base + 4], [cx - w / 2 - 20, base + 4]);
  return organic(pts, seed, 9, 1, 0.55);
}

export function Torch({ x, y, seed }: { x: number; y: number; seed: number }) {
  const fire = HUES.yellow;
  return (
    <g>
      <path d={blob(x, y - 40, 190, 170, seed, 0.08)} fill={fire.fill} opacity={0.06} />
      <path d={blob(x, y - 40, 110, 100, seed + 1, 0.08)} fill={fire.fill} opacity={0.07} />
      <path d={organic([[x - 7, y], [x + 7, y], [x + 5, y + 130], [x - 5, y + 130]], seed + 2, 1, 1, 0.4)} fill="#3b2a1d" />
      <path d={organic([[x - 16, y - 4], [x + 16, y - 4], [x + 10, y + 16], [x - 10, y + 16]], seed + 3, 1, 0, 0.4)} fill="#4d3826" />
      <path className="torch__flame" d={organic([[x, y - 74], [x + 18, y - 34], [x + 15, y - 8], [x - 15, y - 8], [x - 18, y - 34]], seed + 4, 2, 1, 0.7)} fill={fire.fill} />
      <path className="torch__flame" d={organic([[x, y - 48], [x + 9, y - 24], [x + 7, y - 10], [x - 7, y - 10], [x - 9, y - 24]], seed + 5, 1, 1, 0.7)} fill={fire.light} />
    </g>
  );
}

/** Escalones que bajan hacia la oscuridad: bandas planas que se achican y se oscurecen. */
function Steps({ cx, top, bottom }: { cx: number; top: number; bottom: number }) {
  const n = 6;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const t = i / n;
        const y0 = top + (bottom - top) * t;
        const y1 = top + (bottom - top) * ((i + 1) / n) - 6;
        const w0 = 160 + 300 * t;
        const w1 = 160 + 300 * ((i + 1) / n);
        const shade = 0.25 + 0.75 * t;
        return (
          <path
            key={i}
            d={organic([[cx - w0 / 2, y0], [cx + w0 / 2, y0], [cx + w1 / 2, y1], [cx - w1 / 2, y1]], 70 + i, 2.5, 1, 0.45)}
            fill="#3d4950"
            opacity={shade}
          />
        );
      })}
    </g>
  );
}

export const CaveEntrance = memo(function CaveEntrance() {
  const cx = 960;
  return (
    <svg className="backdrop" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="1920" height="1080" fill={BG} />
      {/* Cielo nocturno y luna pálida */}
      <rect width="1920" height="520" fill="#182128" />
      <path d={blob(1580, 150, 46, 46, 5, 0.04)} fill="#e9e1c8" opacity={0.85} />
      {/* Colinas lejanas */}
      <path d={organic([[0, 430], [300, 330], [620, 390], [980, 300], [1380, 380], [1700, 320], [1920, 360], [1920, 620], [0, 620]], 6, 10, 1, 0.5)} fill="#1c262c" />
      {/* Masa de roca de la ladera */}
      <path d={organic([[180, 1080], [260, 520], [470, 300], [760, 170], [1120, 150], [1450, 260], [1680, 470], [1760, 1080]], 7, 14, 2, 0.5)} fill={ROCK} />
      <path d={organic([[260, 1080], [330, 640], [520, 420], [700, 330], [620, 620], [560, 1080]], 8, 10, 1, 0.5)} fill={ROCK_DARK} />
      <path d={organic([[1700, 1080], [1640, 560], [1460, 360], [1360, 330], [1460, 640], [1500, 1080]], 9, 10, 1, 0.5)} fill={ROCK_DARK} />
      <path d={organic([[820, 230], [1100, 210], [1260, 280], [1050, 270]], 10, 6, 1, 0.5)} fill={ROCK_LIGHT} />
      <path d={organic([[430, 520], [560, 400], [600, 430], [480, 560]], 11, 5, 1, 0.5)} fill={ROCK_LIGHT} />
      {/* Dintel de piedra y boca */}
      <path d={arch(cx, 900, 820, 620, 12)} fill={ROCK_LIGHT} />
      <path d={arch(cx, 905, 700, 540, 13)} fill={MOUTH} />
      <path d={arch(cx, 905, 420, 380, 14)} fill="#0b0e10" />
      <Steps cx={cx} top={640} bottom={905} />
      {/* Estalactitas del dintel */}
      {[-250, -140, -40, 70, 190].map((dx, i) => (
        <path
          key={dx}
          d={organic([[cx + dx - 18, 380 + (i % 2) * 20], [cx + dx + 18, 380 + (i % 2) * 20], [cx + dx + 2, 450 + (i % 3) * 18]], 20 + i, 2, 1, 0.5)}
          fill={ROCK_LIGHT}
          transform={`translate(0 ${-60 + Math.abs(dx) * 0.12})`}
        />
      ))}
      {/* Suelo */}
      <path d={organic([[0, 900], [600, 880], [1300, 890], [1920, 870], [1920, 1080], [0, 1080]], 30, 6, 2, 0.5)} fill={GROUND} />
      <path d={organic([[cx - 360, 902], [cx + 360, 902], [cx + 520, 1080], [cx - 520, 1080]], 31, 5, 1, 0.5)} fill="#222c31" />
      {/* Piedras sueltas */}
      <path d={blob(300, 960, 90, 46, 40)} fill={ROCK_DARK} />
      <path d={blob(1640, 990, 120, 54, 41)} fill={ROCK_DARK} />
      <path d={blob(1500, 940, 50, 26, 42)} fill={ROCK} />
      <Torch x={cx - 470} y={690} seed={50} />
      <Torch x={cx + 470} y={690} seed={60} />
    </svg>
  );
});
