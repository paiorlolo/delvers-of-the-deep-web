// Emblemas únicos de las habilidades del bestiario de prueba (2026-12-17). Misma grilla de 48×48 y
// mismas reglas que emblems.tsx. Clave: `m_` + slug de la pasiva.

import type { Mat, Part } from './emblems';
import { blob, organic } from './shapes';

type Pt = [number, number];

let seedN = 5000;
const S = () => seedN++;
const sh = (pts: Pt[], mat: Mat, hl = false, t = 0.5): Part => ({ d: organic(pts, S(), 0.25, 0, t), mat, hl });
const box = (x: number, y: number, w: number, h: number, mat: Mat, hl = false): Part =>
  sh([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], mat, hl, 0.3);
const dot = (x: number, y: number, r: number, mat: Mat, hl = false): Part => ({ d: blob(x, y, r, r, S(), 0.05, 7), mat, hl });
const oval = (x: number, y: number, rx: number, ry: number, mat: Mat, hl = false): Part => ({ d: blob(x, y, rx, ry, S(), 0.06, 8), mat, hl });
const ln = (line: Pt[], w: number, mat: Mat, hl = false): Part => ({ line, w, mat, hl });
const PI = Math.PI;
const arc = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, steps = 12): Pt[] =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / steps;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
const dieFace = (x: number, y: number, mat: Mat, pips: Pt[]): Part[] => [
  sh([[x, y], [x + 16, y], [x + 16, y + 16], [x, y + 16]], mat, false, 0.4),
  ...pips.map(([px, py]) => dot(x + px, y + py, 1.8, 'bone', true)),
];

export const BESTIARY_EMBLEMS: Record<string, Part[]> = {
  m_blood_scent: [
    sh([[6, 30], [20, 18], [34, 22], [30, 34], [14, 38]], 'dark', false, 0.6),
    dot(10, 30, 2.4, 'bone', true),
    sh([[38, 6], [44, 18], [38, 22], [32, 18]], 'red', true, 0.6),
    ln([[28, 24], [36, 14]], 1.6, 'red'),
  ],
  m_erratic_flight: [
    sh([[24, 24], [10, 12], [2, 20], [8, 26], [6, 32], [16, 30]], 'dark', false, 0.4),
    sh([[24, 24], [38, 12], [46, 20], [40, 26], [42, 32], [32, 30]], 'dark', false, 0.4),
    ln([[6, 44], [16, 38], [22, 44], [32, 36], [42, 42]], 2, 'magic', true),
  ],
  m_ooze_regrowth: [
    sh([[6, 40], [10, 22], [24, 12], [38, 22], [42, 40]], 'green', false, 0.6),
    box(20, 22, 8, 16, 'bone', true),
    box(16, 26, 16, 8, 'bone', true),
  ],
  m_dirty_blade: [
    sh([[10, 40], [34, 6], [40, 10], [16, 44]], 'steel', true, 0.3),
    ...[[24, 22], [30, 16], [18, 32]].map(([x, y]) => dot(x!, y!, 2.4, 'green')),
    ln([[10, 40], [4, 46]], 3.6, 'wood'),
  ],
  m_thick_hide: [
    sh([[6, 10], [42, 6], [44, 38], [24, 44], [4, 36]], 'green', false, 0.6),
    ...[[14, 18], [30, 16], [22, 30], [36, 30], [12, 32]].map(([x, y]) => oval(x!, y!, 4, 3, 'dark', true)),
  ],
  m_eight_legs: [
    oval(24, 28, 9, 10, 'dark'),
    oval(24, 16, 6, 5, 'dark'),
    ...[-1, 1].flatMap((f) => [8, 16, 24, 32].map((y) => ln([[24 + f * 6, y], [24 + f * 16, y - 6], [24 + f * 22, y + 4]], 1.8, 'dark'))),
    dot(22, 15, 1.4, 'red', true),
    dot(26, 15, 1.4, 'red', true),
  ],
  m_incorporeal: [
    sh([[10, 20], [24, 4], [38, 20], [40, 44], [32, 38], [24, 46], [16, 38], [8, 44]], 'bone', true, 0.6),
    oval(18, 20, 3, 4, 'dark'),
    oval(30, 20, 3, 4, 'dark'),
    ln([[2, 24], [46, 30]], 2.4, 'steel'),
  ],
  m_steady_aim: [
    ln(arc(24, 24, 16, 16, 0, 2 * PI, 20), 2.4, 'bone', true),
    ln([[24, 2], [24, 14]], 2, 'bone', true),
    ln([[24, 34], [24, 46]], 2, 'bone', true),
    ln([[2, 24], [14, 24]], 2, 'bone', true),
    ln([[34, 24], [46, 24]], 2, 'bone', true),
    dot(24, 24, 3.4, 'blue'),
  ],
  m_unyielding: [
    sh([[10, 6], [38, 6], [36, 30], [24, 44], [12, 30]], 'steel', false, 0.5),
    ln([[16, 10], [30, 34]], 2, 'dark', true),
    ln([[24, 20], [32, 14]], 2, 'dark', true),
    sh([[20, 26], [28, 26], [24, 36]], 'red', true, 0.4),
  ],
  m_dark_ritual: [
    ln(arc(24, 24, 18, 18, 0, 2 * PI, 20), 2, 'magic', true),
    sh([[24, 8], [28, 20], [40, 20], [30, 28], [34, 40], [24, 32], [14, 40], [18, 28], [8, 20], [20, 20]], 'dark', false, 0.3),
    dot(24, 24, 3, 'green', true),
  ],
  m_swarm: [
    ...[[12, 12], [30, 10], [40, 22], [20, 26], [8, 36], [30, 38], [40, 40]].map(([x, y]) => oval(x!, y!, 5, 3.4, 'wood')),
    ...[[12, 12], [30, 10], [40, 22], [20, 26], [8, 36], [30, 38], [40, 40]].map(([x, y]) => dot(x! + 3, y! - 1, 1, 'red', true)),
  ],
  m_hidden_teeth: [
    box(6, 26, 36, 16, 'wood'),
    sh([[4, 22], [44, 22], [42, 10], [6, 10]], 'wood', false, 0.4),
    ...[10, 18, 26, 34].map((x) => sh([[x, 22], [x + 6, 22], [x + 3, 30]], 'bone', true, 0.2)),
  ],
  m_stone_skin: [
    sh([[6, 14], [22, 6], [40, 10], [44, 30], [30, 44], [10, 40]], 'steel', false, 0.4),
    ln([[14, 16], [22, 26], [18, 36]], 1.6, 'dark', true),
    ln([[30, 12], [32, 24], [40, 28]], 1.6, 'dark', true),
  ],
  m_dread_wail: [
    oval(14, 24, 9, 12, 'bone'),
    oval(14, 28, 3, 5, 'dark', true),
    ...[0, 1, 2].map((i) => ln(arc(20, 26, 10 + i * 8, 12 + i * 6, -PI / 3, PI / 3), 2.2, 'blue', true)),
  ],
  m_bloodrage: [
    sh([[8, 38], [18, 20], [24, 30], [30, 14], [40, 38]], 'red', false, 0.3),
    sh([[24, 4], [30, 14], [24, 20], [18, 14]], 'red', true, 0.6),
    ln([[8, 44], [40, 44]], 2.4, 'dark'),
  ],
  m_searing_claws: [
    ...[12, 22, 32].map((x) => sh([[x, 10], [x + 6, 12], [x + 2, 36], [x - 2, 34]], 'bone', true, 0.4)),
    sh([[6, 46], [14, 34], [22, 42], [30, 30], [38, 42], [44, 46]], 'red', false, 0.5),
  ],
  m_gorge: [
    sh([[4, 18], [44, 18], [40, 40], [8, 40]], 'dark', false, 0.6),
    ...[8, 16, 24, 32].map((x) => sh([[x, 18], [x + 8, 18], [x + 4, 27]], 'bone', true, 0.2)),
    ...[12, 20, 28].map((x) => sh([[x, 40], [x + 8, 40], [x + 4, 32]], 'bone', true, 0.2)),
  ],
  m_lurk: [
    sh([[2, 40], [10, 14], [24, 4], [38, 14], [46, 40]], 'dark', false, 0.5),
    sh([[14, 24], [22, 22], [22, 26]], 'magic', true, 0.4),
    sh([[34, 24], [26, 22], [26, 26]], 'magic', true, 0.4),
  ],
  m_zealots_ward: [
    sh([[10, 8], [38, 8], [36, 30], [24, 44], [12, 30]], 'red', false, 0.5),
    ln(arc(24, 24, 7, 7, 0, 2 * PI, 16), 2, 'gold', true),
    ln([[19, 19], [29, 29]], 2, 'gold', true),
    ln([[29, 19], [19, 29]], 2, 'gold', true),
  ],
  m_crushing_blow: [
    ln([[10, 44], [30, 18]], 4, 'wood'),
    oval(32, 14, 12, 10, 'wood'),
    ...[[6, 20], [12, 10], [40, 34]].map(([x, y]) => ln([[x!, y!], [x! + 4, y! + 4]], 2.2, 'magic', true)),
  ],
  m_cold_blood: [
    oval(24, 24, 20, 14, 'green'),
    oval(24, 24, 10, 10, 'magic'),
    sh([[22, 14], [26, 14], [25, 34], [23, 34]], 'dark', true, 0.2),
  ],
  m_mend_kin: [
    sh([[6, 40], [10, 26], [20, 20], [28, 20], [38, 26], [42, 40]], 'wood', false, 0.5),
    dot(14, 18, 5, 'wood'),
    dot(34, 18, 5, 'wood'),
    box(21, 4, 6, 16, 'green', true),
    box(16, 9, 16, 6, 'green', true),
  ],
  m_pick_the_weak: [
    sh([[4, 22], [26, 16], [44, 24], [26, 28]], 'dark', false, 0.4),
    sh([[34, 22], [46, 24], [34, 27]], 'gold', true, 0.3),
    oval(12, 36, 6, 4, 'bone'),
    ln([[16, 34], [22, 40]], 1.6, 'red', true),
  ],
  m_spellproof: [
    sh([[8, 8], [40, 8], [40, 40], [8, 40]], 'steel', false, 0.3),
    ...[[12, 12], [36, 12], [12, 36], [36, 36]].map(([x, y]) => dot(x!, y!, 2, 'dark', true)),
    sh([[24, 14], [28, 22], [36, 24], [28, 26], [24, 34], [20, 26], [12, 24], [20, 22]], 'magic', true, 0.3),
    ln([[14, 34], [34, 14]], 2.6, 'red'),
  ],
  m_thirst: [
    sh([[14, 4], [34, 4], [30, 20], [18, 20]], 'bone', false, 0.4),
    sh([[16, 4], [20, 4], [18, 12]], 'bone', true, 0.2),
    sh([[28, 4], [32, 4], [30, 12]], 'bone', true, 0.2),
    sh([[24, 24], [32, 36], [24, 44], [16, 36]], 'red', true, 0.6),
  ],
  m_witch_curse: [
    sh([[8, 18], [40, 18], [36, 40], [12, 40]], 'dark', false, 0.6),
    oval(24, 18, 16, 4, 'green', true),
    ...[[18, 10], [28, 6], [34, 12]].map(([x, y]) => dot(x!, y!, 2.6, 'green')),
  ],
  m_dragon_scales: [
    ...[[12, 12], [24, 12], [36, 12], [18, 24], [30, 24], [12, 36], [24, 36], [36, 36]].map(([x, y], i) =>
      sh([[x! - 6, y! - 4], [x! + 6, y! - 4], [x!, y! + 6]], i % 2 ? 'red' : 'gold', i % 3 === 0, 0.5)),
  ],
  m_spore_cloud: [
    sh([[8, 30], [12, 16], [24, 10], [36, 16], [40, 30]], 'red', false, 0.6),
    box(20, 30, 8, 14, 'bone'),
    ...[[14, 20], [30, 18], [24, 24]].map(([x, y]) => dot(x!, y!, 2, 'bone', true)),
    ...[[6, 8], [42, 6], [44, 40]].map(([x, y]) => dot(x!, y!, 1.8, 'magic', true)),
  ],
  m_reckless_charge: [
    ...dieFace(4, 4, 'red', [[4, 4], [12, 12]]),
    ...dieFace(26, 26, 'red', [[4, 4], [8, 8], [12, 12]]),
    ln([[8, 40], [20, 28]], 2.4, 'dark'),
    sh([[16, 26], [22, 26], [22, 32]], 'dark', false, 0.2),
  ],
  m_all_seeing: [
    oval(24, 26, 20, 12, 'bone'),
    oval(24, 26, 8, 8, 'red'),
    dot(24, 26, 3, 'dark', true),
    ...[[10, 6], [24, 2], [38, 6]].map(([x, y]) => ln([[24, 16], [x!, y!]], 1.6, 'red', true)),
  ],
};
