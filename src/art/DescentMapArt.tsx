// Mapa de descenso en UPA clásico (prototipo, 2026-12-18): masas planas sin contorno sobre fondo
// casi negro. Arriba, la escalera que baja desde el Inn (cada escalón más angosto y oscuro, como el
// pozo de la entrada); abajo, la cueva con los nodos unidos por senderos trazados a mano.

import { memo, type ReactElement } from 'react';
import type { MapNodeKind } from '../domain/descentMap';
import { BG, CREAM, HUES, mix, type HueName } from './palette';
import { artRng, blob, organic, stroke } from './shapes';

type Pt = [number, number];

export const MAP_W = 1100;
/** Alto de la escalera; el nodo de inicio queda a sus pies. */
export const STAIRS_H = 340;
export const ROW_H = 190;
const PAD_X = 110;
export const NODE_R = 48;

/** Centro de un lugar en el mapa (la escalera está centrada en MAP_W / 2). */
export const nodeXY = (n: { x: number; row: number; dy: number }): Pt => [
  PAD_X + n.x * (MAP_W - PAD_X * 2),
  STAIRS_H + n.row * ROW_H + n.dy * 46,
];

const ROCK = '#2a3338';
const ROCK_DARK = '#1d2428';
const ROCK_LIGHT = '#3a474e';

/** Color de cada tipo de nodo. */
export const NODE_HUE: Record<MapNodeKind, HueName> = {
  corridor: 'slate',
  start: 'slate',
  crypt: 'grey',
  inn: 'brown',
  heal: 'green',
  levelup: 'gold',
};

/** Escalera desde el Inn: luz cálida arriba, escalones que se angostan y oscurecen al bajar. */
export const MapStairs = memo(function MapStairs() {
  const cx = MAP_W / 2;
  const steps = 8;
  const top = 70;
  const bottom = STAIRS_H - 70;
  const parts: ReactElement[] = [];
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1);
    const y = top + (bottom - top) * (i / steps);
    const h = (bottom - top) / steps;
    const w = 300 - 150 * t;
    const tread = mix('#7d8a8f', ROCK_DARK, t * 0.85);
    const riser = mix(ROCK, '#0d1113', t);
    parts.push(
      <g key={i}>
        <path d={organic([[cx - w / 2, y], [cx + w / 2, y], [cx + w / 2 - 6, y + h * 0.42], [cx - w / 2 + 6, y + h * 0.42]], 900 + i, 2, 1, 0.4)} fill={tread} />
        <path d={organic([[cx - w / 2 + 6, y + h * 0.42], [cx + w / 2 - 6, y + h * 0.42], [cx + w / 2 - 10, y + h], [cx - w / 2 + 10, y + h]], 950 + i, 2, 1, 0.4)} fill={riser} />
      </g>,
    );
  }
  return (
    <g>
      {/* Luz del Inn que se cuela por arriba */}
      <path d={blob(cx, 10, 260, 120, 880, 0.08)} fill={HUES.yellow.fill} opacity={0.08} />
      <path d={blob(cx, 0, 170, 70, 881, 0.08)} fill={HUES.yellow.fill} opacity={0.12} />
      <path d={organic([[cx - 190, -10], [cx + 190, -10], [cx + 175, top + 6], [cx - 175, top + 6]], 882, 3, 1, 0.4)} fill={HUES.yellow.shade} opacity={0.35} />
      {/* Paredes del pozo */}
      <path d={organic([[cx - 330, -10], [cx - 160, -10], [cx - 80, bottom + 20], [cx - 250, bottom + 40]], 883, 8, 1, 0.5)} fill={ROCK} />
      <path d={organic([[cx + 160, -10], [cx + 330, -10], [cx + 250, bottom + 40], [cx + 80, bottom + 20]], 884, 8, 1, 0.5)} fill={ROCK} />
      {parts}
      <text x={cx} y={top - 22} textAnchor="middle" className="map-stairs__label">Inn</text>
    </g>
  );
});

/** Paredes de la cueva y piedras sueltas de una franja de filas (determinista por fila). */
export const MapCave = memo(function MapCave({ rows }: { rows: number }) {
  const shapes: ReactElement[] = [];
  for (let r = 0; r < rows; r++) {
    const rng = artRng(5000 + r * 31);
    const y = STAIRS_H + r * ROW_H - ROW_H / 2;
    // Paredes laterales: masas irregulares que entran y salen.
    const lw = 40 + rng() * 60;
    const rw = 40 + rng() * 60;
    shapes.push(
      <path key={`l${r}`} d={blob(-20, y + ROW_H / 2, lw, ROW_H * 0.7, 6000 + r, 0.15)} fill={ROCK} />,
      <path key={`r${r}`} d={blob(MAP_W + 20, y + ROW_H / 2, rw, ROW_H * 0.7, 7000 + r, 0.15)} fill={ROCK} />,
    );
    for (let k = 0; k < 3; k++) {
      const px = 60 + rng() * (MAP_W - 120);
      const py = y + rng() * ROW_H;
      shapes.push(<path key={`p${r}-${k}`} d={blob(px, py, 10 + rng() * 22, 6 + rng() * 12, 8000 + r * 7 + k, 0.2)} fill={ROCK_LIGHT} opacity={0.18} />);
    }
  }
  return <g>{shapes}</g>;
});

/** Sendero entre dos nodos, con una leve curva trazada a mano. */
export function trailPath(a: Pt, b: Pt, seed: number): string {
  const rng = artRng(seed);
  const mid: Pt = [(a[0] + b[0]) / 2 + (rng() - 0.5) * 30, (a[1] + b[1]) / 2];
  return stroke([a, mid, b]);
}

/** Pictograma de cada tipo de nodo, centrado en (0, 0), en la tinta de su gama. */
export function NodeGlyph({ kind, r = NODE_R }: { kind: MapNodeKind; r?: number }) {
  const h = HUES[NODE_HUE[kind]];
  const k = r / NODE_R;
  const sc = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [x * k, y * k]);
  const disc = blob(0, 0, r, r, 31 + kind.length, 0.05);
  return (
    <g>
      <path d={disc} fill={h.fill} />
      {kind === 'crypt' && (
        <>
          {/* Arco de cripta con calavera */}
          <path d={organic(sc([[-22, 26], [-22, -6], [-14, -22], [0, -28], [14, -22], [22, -6], [22, 26]]), 41, 1, 0, 0.6)} fill={h.ink} />
          <path d={blob(0, -2 * k, 11 * k, 10 * k, 42, 0.05)} fill={h.light} />
          <path d={organic(sc([[-6, 6], [6, 6], [5, 14], [-5, 14]]), 43, 0.5, 0, 0.4)} fill={h.light} />
          <path d={blob(-4 * k, -2 * k, 3 * k, 3.5 * k, 44, 0)} fill={h.ink} />
          <path d={blob(4 * k, -2 * k, 3 * k, 3.5 * k, 45, 0)} fill={h.ink} />
        </>
      )}
      {kind === 'inn' && (
        <>
          {/* Casita con puerta encendida: volver al Inn */}
          <path d={organic(sc([[-26, -2], [0, -28], [26, -2]]), 51, 1, 0, 0.3)} fill={h.ink} />
          <path d={organic(sc([[-19, -4], [19, -4], [19, 24], [-19, 24]]), 52, 1, 0, 0.3)} fill={h.ink} />
          <path d={organic(sc([[-7, 4], [7, 4], [7, 24], [-7, 24]]), 53, 0.5, 0, 0.3)} fill={HUES.yellow.fill} />
        </>
      )}
      {kind === 'heal' && (
        // Corazón crema: curar la Party
        <path d={`M0,${24 * k} C${-30 * k},${2 * k} ${-26 * k},${-24 * k} ${-12 * k},${-24 * k} C${-4 * k},${-24 * k} 0,${-16 * k} 0,${-12 * k} C0,${-16 * k} ${4 * k},${-24 * k} ${12 * k},${-24 * k} C${26 * k},${-24 * k} ${30 * k},${2 * k} 0,${24 * k}Z`} fill={CREAM} />
      )}
      {kind === 'levelup' && (
        <>
          {/* Estrella con flecha: subir de nivel */}
          <path d={star(0, 2 * k, 26 * k, 11 * k)} fill={h.ink} />
          <path d={organic(sc([[0, -34], [10, -22], [-10, -22]]), 61, 0.5, 0, 0.3)} fill={CREAM} />
        </>
      )}
      {kind === 'start' && (
        <>
          {[0, 1, 2].map((i) => (
            <path key={i} d={organic(sc([[-24 + i * 6, -16 + i * 14], [24 - i * 6, -16 + i * 14], [24 - i * 6, -8 + i * 14], [-24 + i * 6, -8 + i * 14]]), 71 + i, 0.5, 0, 0.3)} fill={h.light} />
          ))}
        </>
      )}
    </g>
  );
}

function star(cx: number, cy: number, ro: number, ri: number): string {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? ri : ro;
    d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`;
  }
  return d + 'Z';
}

/** Ficha de la Party: un peón por Hero, del color de su clase. */
export function PartyToken({ hues }: { hues: HueName[] }) {
  const n = Math.max(1, hues.length);
  return (
    <g>
      <path d={blob(0, 8, 18 + n * 12, 9, 91, 0.05)} fill="#000" opacity={0.35} />
      {hues.map((hue, i) => {
        const x = (i - (n - 1) / 2) * 20;
        const h = HUES[hue];
        return (
          <g key={i} transform={`translate(${x},0)`}>
            <path d={organic([[-10, 6], [10, 6], [7, -18], [-7, -18]], 100 + i, 0.6, 0, 0.5)} fill={h.fill} />
            <path d={blob(0, -26, 9, 9, 110 + i, 0.05)} fill={h.light} />
          </g>
        );
      })}
    </g>
  );
}

export const MAP_BG = BG;

/** Número de Encounters de una Crypt: ficha crema abajo a la derecha del lugar. */
export function EncounterBadge({ count }: { count: number }) {
  return (
    <g transform={`translate(${NODE_R * 0.72},${NODE_R * 0.62})`} className="map-badge">
      <path d={blob(0, 0, 19, 19, 120 + count, 0.06)} fill={CREAM} />
      <text y={8} textAnchor="middle">{count}</text>
    </g>
  );
}

/** Pasadizo: boca chica en la roca por donde el sendero sigue sin habitación. */
export function CorridorMark() {
  return (
    <g>
      <path d={blob(0, 0, 20, 14, 130, 0.12)} fill={ROCK_LIGHT} />
      <path d={blob(0, 2, 12, 8, 131, 0.12)} fill="#0b0e10" />
    </g>
  );
}
