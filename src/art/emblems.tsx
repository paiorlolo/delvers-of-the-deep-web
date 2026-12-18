// Emblemas de Attachments y habilidades pasivas (ART_DIRECTION 2026-12-15: iconos únicos).
// Cada emblema se define una sola vez como partes en una grilla de 48×48 y se dibuja en dos niveles:
//  - Ilustración (carta del Attachment): materiales con color, contorno oscuro y fondo de papel.
//  - Icono: simplificación de la misma ilustración en dos tonos (silueta + realces).

import { useId } from 'react';
import { HUES, type HueName } from './palette';
import { blob, organic, stroke } from './shapes';
import { BESTIARY_EMBLEMS } from './bestiaryEmblems';
import { DECK_EMBLEMS } from './deckEmblems';
import { ENCOUNTER_EMBLEMS } from './encounterEmblems';
import { CM_EMBLEMS } from './cmEmblems';
import { ROSTER_EMBLEMS } from './rosterEmblems';
import { INK_EMBLEM_ART } from './inkWash';

type Pt = [number, number];
export type Mat = 'steel' | 'gold' | 'wood' | 'flesh' | 'red' | 'blue' | 'green' | 'bone' | 'magic' | 'dark';

const MAT: Record<Mat, { fill: string; ink: string }> = {
  steel: { fill: '#c9cfd4', ink: '#2c3338' },
  gold: { fill: '#e8b631', ink: '#4a3508' },
  wood: { fill: '#8c6f5a', ink: '#2e1f15' },
  flesh: { fill: '#f0c9a0', ink: '#4a2c14' },
  red: { fill: '#d4533b', ink: '#4a1409' },
  blue: { fill: '#4a78b5', ink: '#13264a' },
  green: { fill: '#6fa35a', ink: '#1f3a17' },
  bone: { fill: '#e6dcc0', ink: '#4a4230' },
  magic: { fill: '#f6dc8a', ink: '#4a3508' },
  dark: { fill: '#3a3f44', ink: '#15191c' },
};

export type Part =
  | { d: string; mat: Mat; hl?: boolean }
  | { line: Pt[]; w: number; mat: Mat; hl?: boolean };

const o = (pts: Pt[], seed: number, jitter = 0.25, sub = 0, t = 0.5) => organic(pts, seed, jitter, sub, t);
const star = (cx: number, cy: number, r1: number, r2: number, points: number, rot = -Math.PI / 2): Pt[] =>
  Array.from({ length: points * 2 }, (_, i) => {
    const a = rot + (i * Math.PI) / points;
    const r = i % 2 === 0 ? r1 : r2;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
const ring = (cx: number, cy: number, r: number, steps = 20): Pt[] =>
  Array.from({ length: steps + 1 }, (_, i) => [cx + Math.cos((i / steps) * Math.PI * 2) * r, cy + Math.sin((i / steps) * Math.PI * 2) * r]);

export const EMBLEMS: Record<string, Part[]> = {
  // ---------- Attachments ----------
  sword: [
    { d: o([[24, 2], [28, 9], [28, 31], [20, 31], [20, 9]], 1, 0.2, 0, 0.3), mat: 'steel', hl: true },
    { d: o([[12, 30], [36, 30], [36, 36], [12, 36]], 2, 0.3), mat: 'gold' },
    { d: o([[21, 36], [27, 36], [27, 43], [21, 43]], 3, 0.2), mat: 'wood' },
    { d: blob(24, 45, 4, 3, 4, 0.05, 7), mat: 'gold' },
  ],
  fist: [
    { d: o([[10, 20], [34, 14], [40, 24], [38, 36], [16, 40], [8, 32]], 5, 0.4, 0, 0.6), mat: 'flesh' },
    { d: o([[10, 28], [26, 29], [25, 35], [11, 35]], 6, 0.3, 0, 0.6), mat: 'flesh', hl: true },
    { line: [[18, 17], [19, 24]], w: 2, mat: 'flesh' },
    { line: [[26, 15], [27, 23]], w: 2, mat: 'flesh' },
    { line: [[33, 15], [34, 23]], w: 2, mat: 'flesh' },
    { line: [[2, 12], [9, 15]], w: 2.4, mat: 'dark', hl: true },
    { line: [[1, 22], [7, 23]], w: 2.4, mat: 'dark', hl: true },
  ],
  spark: [
    { d: o(star(24, 24, 20, 6, 4), 7, 0.3, 0, 0.3), mat: 'magic' },
    { d: o(star(36, 10, 7, 2.2, 4), 8, 0.1, 0, 0.3), mat: 'red', hl: true },
    { d: blob(10, 38, 3, 3, 9, 0.05, 6), mat: 'red', hl: true },
  ],
  stitched_heart: [
    { d: o([[24, 42], [6, 24], [6, 12], [15, 6], [24, 13], [33, 6], [42, 12], [42, 24]], 10, 0.3, 0, 0.6), mat: 'red' },
    { line: [[18, 14], [22, 20], [17, 25], [23, 31], [19, 36]], w: 2.2, mat: 'bone', hl: true },
    { line: [[15, 18], [21, 18]], w: 1.8, mat: 'bone', hl: true },
    { line: [[16, 28], [23, 28]], w: 1.8, mat: 'bone', hl: true },
  ],
  amulet: [
    { line: [[8, 4], [12, 16], [24, 24], [36, 16], [40, 4]], w: 2.4, mat: 'gold' },
    { d: blob(24, 32, 12, 12, 11, 0.04, 10), mat: 'gold' },
    { d: o(star(24, 32, 7, 4, 4, 0), 12, 0.1, 0, 0.4), mat: 'blue', hl: true },
  ],
  reticle: [
    { line: ring(24, 24, 16), w: 4, mat: 'red' },
    { line: [[24, 2], [24, 14]], w: 3.4, mat: 'red' },
    { line: [[24, 34], [24, 46]], w: 3.4, mat: 'red' },
    { line: [[2, 24], [14, 24]], w: 3.4, mat: 'red' },
    { line: [[34, 24], [46, 24]], w: 3.4, mat: 'red' },
    { d: blob(24, 24, 4, 4, 13, 0.05, 7), mat: 'bone', hl: true },
  ],
  halo_blade: [
    { d: o([[24, 46], [19, 30], [19, 18], [29, 18], [29, 30]], 14, 0.2, 0, 0.3), mat: 'steel' },
    { d: o([[14, 16], [34, 16], [34, 20], [14, 20]], 15, 0.2), mat: 'wood' },
    { line: ring(24, 8, 9).map(([x, y]) => [x, 8 + (y - 8) * 0.4] as Pt), w: 3, mat: 'magic', hl: true },
  ],
  // ---------- Habilidades pasivas ----------
  shield: [
    { d: o([[8, 6], [40, 6], [40, 22], [24, 44], [8, 22]], 16, 0.3, 0, 0.45), mat: 'steel' },
    { d: o([[20, 8], [28, 8], [28, 40], [24, 43], [20, 40]], 17, 0.2, 0, 0.4), mat: 'gold', hl: true },
  ],
  blood_drop: [
    { d: o([[24, 4], [34, 22], [36, 32], [30, 42], [18, 42], [12, 32], [14, 22]], 18, 0.3, 0, 0.6), mat: 'red' },
    { d: blob(19, 30, 3, 5, 19, 0.06, 7), mat: 'bone', hl: true },
  ],
  star_eye: [
    { d: o([[2, 24], [24, 8], [46, 24], [24, 40]], 20, 0.2, 0, 0.75), mat: 'bone', hl: true },
    { d: blob(24, 24, 10, 10, 21, 0.04, 9), mat: 'blue' },
    { d: o(star(24, 24, 7, 2.5, 4), 22, 0.1, 0, 0.3), mat: 'magic', hl: true },
  ],
  crook: [
    { line: [[26, 46], [26, 14], [24, 6], [16, 4], [10, 9], [11, 16], [17, 17]], w: 5, mat: 'wood' },
    { line: [[22, 30], [30, 30]], w: 3, mat: 'gold', hl: true },
  ],
  jaws: [
    { d: o([[4, 10], [44, 10], [40, 22], [8, 22]], 23, 0.3, 1, 0.6), mat: 'red' },
    { d: o([[8, 30], [40, 30], [44, 40], [4, 40]], 24, 0.3, 1, 0.6), mat: 'red' },
    ...[10, 18, 26, 34].map((x, i) => ({ d: o([[x, 21], [x + 6, 21], [x + 3, 29]], 25 + i, 0.1, 0, 0.4), mat: 'bone' as Mat, hl: true })),
    ...[14, 22, 30].map((x, i) => ({ d: o([[x, 31], [x + 6, 31], [x + 3, 24]], 30 + i, 0.1, 0, 0.4), mat: 'bone' as Mat, hl: true })),
  ],
  crossed_bones: [
    { line: [[8, 8], [40, 40]], w: 6, mat: 'bone', hl: true },
    { line: [[40, 8], [8, 40]], w: 6, mat: 'bone', hl: true },
    ...([[8, 8], [40, 40], [40, 8], [8, 40]] as Pt[]).flatMap(([x, y], i) => [
      { d: blob(x + (x < 24 ? -2 : 2), y - 2, 4, 4, 40 + i, 0.05, 7), mat: 'bone' as Mat, hl: true },
      { d: blob(x - 2, y + (y < 24 ? -2 : 2), 4, 4, 50 + i, 0.05, 7), mat: 'bone' as Mat, hl: true },
    ]),
  ],
  // Pasiva de los Heroes levantados como Monster (Cryptmaster Events, 2026-12-18): mano saliendo de la tierra.
  grave_hand: [
    { d: o([[4, 38], [44, 38], [46, 46], [2, 46]], 91, 0.3, 1), mat: 'dark' },
    { d: o([[17, 38], [17, 22], [31, 22], [31, 38]], 92, 0.2, 1), mat: 'bone', hl: true },
    { line: [[19, 23], [17, 6]], w: 4, mat: 'bone', hl: true },
    { line: [[23, 22], [23, 4]], w: 4, mat: 'bone', hl: true },
    { line: [[27, 22], [28, 6]], w: 4, mat: 'bone', hl: true },
    { line: [[31, 25], [36, 12]], w: 4, mat: 'bone', hl: true },
    { line: [[17, 30], [9, 22]], w: 4, mat: 'bone', hl: true },
  ],
  paw_prints: [
    ...([[14, 32], [34, 16]] as Pt[]).flatMap(([x, y], i) => [
      { d: blob(x, y + 4, 7, 6, 60 + i, 0.08, 8), mat: 'dark' as Mat },
      { d: blob(x - 7, y - 4, 2.6, 3, 62 + i, 0.08, 6), mat: 'dark' as Mat },
      { d: blob(x - 2, y - 7, 2.6, 3, 64 + i, 0.08, 6), mat: 'dark' as Mat },
      { d: blob(x + 4, y - 7, 2.6, 3, 66 + i, 0.08, 6), mat: 'dark' as Mat },
      { d: blob(x + 8, y - 3, 2.6, 3, 68 + i, 0.08, 6), mat: 'dark' as Mat },
    ]),
  ],
  // ---------- Habilidades del roster (2026-12-17) ----------
  ...ROSTER_EMBLEMS,
  // ---------- Mazos de prueba (2026-12-17) ----------
  ...DECK_EMBLEMS,
  // ---------- Traps, Curses y Treasures de prueba (2026-12-18) ----------
  ...ENCOUNTER_EMBLEMS,
  ...CM_EMBLEMS,
  // ---------- Bestiario de prueba (2026-12-17) ----------
  ...BESTIARY_EMBLEMS,
};

function renderPart(p: Part, i: number, fill: (p: Part) => string, ink?: (p: Part) => string) {
  if ('line' in p) {
    return (
      <g key={i}>
        {ink && <path d={stroke(p.line)} fill="none" stroke={ink(p)} strokeWidth={p.w + 2.4} strokeLinecap="round" strokeLinejoin="round" />}
        <path d={stroke(p.line)} fill="none" stroke={fill(p)} strokeWidth={p.w} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  }
  return (
    <path key={i} d={p.d} fill={fill(p)} stroke={ink ? ink(p) : 'none'} strokeWidth={ink ? 1.6 : 0} strokeLinejoin="round" />
  );
}

/** Icono: simplificación en dos tonos de la ilustración (silueta oscura + realces pálidos). */
export function EmblemIcon({ icon, size, bg, fg, hl, shape = 'tile', title }: {
  icon: string;
  size: number;
  bg: string;
  fg: string;
  hl: string;
  shape?: 'tile' | 'circle';
  title?: string;
}) {
  const parts = EMBLEMS[icon] ?? [];
  return (
    <svg viewBox="-6 -6 60 60" width={size} height={size} className="emblem-icon" role="img" aria-label={title}>
      {shape === 'circle' ? (
        <circle cx={24} cy={24} r={29} fill={bg} />
      ) : (
        <path d={organic([[-5, -5], [53, -5], [53, 53], [-5, 53]], 77, 0.6, 1, 0.35)} fill={bg} />
      )}
      {parts.map((p, i) => renderPart(p, i, (x) => (x.hl ? hl : fg)))}
    </svg>
  );
}

/** Ilustración de carta: papel, formas geométricas planas del color del tipo y el emblema con materiales. */
export function EmblemArt({ icon, hue, silhouette = false }: { icon: string; hue: HueName; silhouette?: boolean }) {
  const id = useId();
  const h = HUES[hue];
  const parts = EMBLEMS[icon] ?? [];
  if (silhouette) {
    // Bitácora (Seen): solo la forma del emblema, en una masa oscura sobre papel apagado.
    return (
      <svg viewBox="0 0 160 130" className="emblem-art" aria-hidden>
        <rect width={160} height={130} fill="#cbbd9c" />
        <g transform="translate(42 27) scale(1.6)">{parts.map((p, i) => renderPart(p, i, () => '#2b2420', () => '#2b2420'))}</g>
      </svg>
    );
  }
  const Ink = INK_EMBLEM_ART[icon]; // Experimento tinta y acuarela (ART_DIRECTION 2026-12-18).
  if (Ink) {
    return (
      <svg viewBox="0 0 160 130" className="emblem-art emblem-art--ink" aria-hidden>
        <Ink />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 160 130" className="emblem-art" aria-hidden>
      <clipPath id={id}><rect width={160} height={130} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <rect width={160} height={130} fill="#efe3c8" />
        <path d={o([[30, 130], [96, -10], [170, -10], [170, 130]], 81, 2, 1, 0.3)} fill={h.light} />
        <path d={o([[70, 130], [140, 10], [170, 30], [170, 130]], 82, 2, 1, 0.3)} fill={h.fill} opacity={0.85} />
        <path d={o(star(28, 26, 10, 3, 4), 83, 0.3, 0, 0.3)} fill={h.fill} />
        <path d={o(star(140, 104, 7, 2, 4), 84, 0.3, 0, 0.3)} fill="#f6f0de" />
        <g transform="translate(42 27) scale(1.6)">
          <g transform="translate(2 2)" opacity={0.25}>{parts.map((p, i) => renderPart(p, i, () => '#15191c'))}</g>
          {parts.map((p, i) => renderPart(p, i, (x) => MAT[x.mat].fill, (x) => MAT[x.mat].ink))}
        </g>
      </g>
    </svg>
  );
}
