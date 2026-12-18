// Emblemas únicos de los 24 Cryptmaster Events (Rodrigo, 2026-12-18). Misma grilla de 48×48 y mismas
// reglas que encounterEmblems.ts. Claves: `cm_` + id del evento.

import type { Mat, Part } from './emblems';
import { blob, organic } from './shapes';

type Pt = [number, number];

let seedN = 9000;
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
const star = (cx: number, cy: number, r1: number, r2: number, points: number, rot = -PI / 2): Pt[] =>
  Array.from({ length: points * 2 }, (_, i) => {
    const a = rot + (i * PI) / points;
    const r = i % 2 === 0 ? r1 : r2;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
const skull = (cx: number, cy: number, r: number, mat: Mat = 'bone'): Part[] => [
  sh([[cx - r, cy - r * 0.6], [cx, cy - r * 1.1], [cx + r, cy - r * 0.6], [cx + r * 0.8, cy + r * 0.5], [cx + r * 0.4, cy + r], [cx - r * 0.4, cy + r], [cx - r * 0.8, cy + r * 0.5]], mat, false, 0.6),
  dot(cx - r * 0.4, cy, r * 0.28, 'dark'),
  dot(cx + r * 0.4, cy, r * 0.28, 'dark'),
];
const claw = (x: number, y: number, mat: Mat): Part[] =>
  [0, 6, 12].map((dx) => sh([[x + dx, y], [x + dx + 4, y + 2], [x + dx + 6, y + 14], [x + dx + 2, y + 10]], mat, true, 0.3));
const coin = (x: number, y: number, r: number): Part[] => [dot(x, y, r, 'gold'), dot(x - r * 0.3, y - r * 0.3, r * 0.3, 'magic', true)];
const figure = (x: number, y: number, mat: Mat): Part[] => [dot(x, y, 4, mat), sh([[x - 5, y + 5], [x + 5, y + 5], [x + 6, y + 18], [x - 6, y + 18]], mat, false, 0.4)];
const eye = (cx: number, cy: number, r: number): Part[] => [oval(cx, cy, r, r * 0.55, 'bone'), dot(cx, cy, r * 0.4, 'red', true), dot(cx, cy, r * 0.15, 'dark')];

export const CM_EMBLEMS: Record<string, Part[]> = {
  cm_tail_strike: [
    ln(arc(24, 22, 16, 16, PI * 0.9, PI * 2.3, 14), 5, 'green', true),
    sh([[34, 4], [46, 10], [38, 14]], 'steel', true, 0.2),
    sh([[6, 30], [16, 36], [8, 42]], 'steel', false, 0.2),
  ],
  cm_dead_live: [
    box(8, 30, 32, 14, 'dark'),
    ...skull(24, 18, 11),
    ...[12, 36].map((x) => ln([[x, 10], [x, 2]], 2, 'magic', true)),
  ],
  cm_breath_weapon: [
    sh([[2, 14], [16, 8], [20, 18], [14, 26], [2, 22]], 'green', false, 0.4),
    dot(10, 14, 2, 'dark'),
    sh([[18, 16], [46, 6], [40, 22], [46, 38], [18, 24]], 'red', true, 0.5),
    sh([[22, 18], [38, 14], [34, 22], [38, 30], [22, 22]], 'magic', true, 0.5),
  ],
  cm_hidden_treasure: [
    box(6, 22, 36, 20, 'wood'),
    box(6, 16, 36, 8, 'wood', true),
    box(21, 22, 6, 8, 'gold', true),
    sh([[30, 2], [44, 8], [36, 14]], 'dark', false, 0.4),
    dot(36, 9, 2, 'magic', true),
  ],
  cm_regeneration: [
    sh([[24, 4], [38, 20], [34, 38], [24, 44], [14, 38], [10, 20]], 'green', false, 0.6),
    ln([[24, 14], [24, 34]], 4, 'magic', true),
    ln([[14, 24], [34, 24]], 4, 'magic', true),
  ],
  cm_reanimation: [
    ...figure(16, 6, 'flesh'),
    ln(arc(30, 20, 10, 10, -PI * 0.6, PI * 0.6, 8), 2.4, 'magic', true),
    ...skull(34, 34, 9, 'bone'),
  ],
  cm_deadly_snare: [
    oval(24, 34, 20, 8, 'dark'),
    ...[8, 16, 24, 32, 40].map((x, i) => sh([[x - 3, 36], [x, 18 + (i % 2) * 6], [x + 3, 36]], 'steel', true, 0.2)),
    dot(24, 10, 4, 'red', true),
  ],
  cm_kings_hoard: [
    sh([[8, 20], [14, 8], [20, 16], [24, 4], [28, 16], [34, 8], [40, 20]], 'gold', true, 0.2),
    box(8, 20, 32, 6, 'gold'),
    ...coin(14, 36, 6), ...coin(26, 38, 6), ...coin(36, 34, 5),
  ],
  cm_jinx: [
    oval(24, 26, 18, 18, 'dark'),
    ...eye(24, 26, 12),
    ...[[6, 6], [42, 6], [24, 2]].map(([x, y]) => dot(x!, y!, 2, 'magic', true)),
  ],
  cm_dwarven_doors: [
    sh([[6, 46], [6, 14], [24, 2], [42, 14], [42, 46]], 'steel', false, 0.3),
    ln([[24, 6], [24, 46]], 2.4, 'dark'),
    ...[18, 30].map((x) => dot(x, 28, 2.5, 'gold', true)),
    ln([[10, 20], [38, 20]], 2, 'gold', true),
  ],
  cm_its_a_trap: [
    ...[10, 24, 38].map((x) => dot(x, 34, 5, 'flesh')),
    ln([[2, 22], [46, 22]], 2, 'steel', true),
    sh([[16, 4], [32, 4], [28, 14], [20, 14]], 'red', true, 0.3),
  ],
  cm_insult_to_injury: [
    ...claw(4, 6, 'bone'),
    ...claw(26, 22, 'steel'),
    ln([[4, 40], [20, 30]], 3, 'red', true),
  ],
  cm_entrapment: [
    ...figure(24, 10, 'flesh'),
    ...[10, 18, 26, 34, 42].map((x) => ln([[x, 4], [x, 44]], 2.4, 'steel', true)),
    ln([[6, 4], [46, 4]], 3, 'dark'),
  ],
  cm_dungeon_plans: [
    sh([[4, 8], [44, 6], [42, 42], [6, 44]], 'bone', false, 0.3),
    ln([[10, 16], [24, 16], [24, 30], [38, 30]], 2, 'dark'),
    ln([[30, 12], [38, 20]], 2.4, 'red', true),
    ln([[38, 12], [30, 20]], 2.4, 'red', true),
  ],
  cm_dragons_strength: [
    sh([[6, 40], [10, 14], [24, 4], [38, 14], [42, 40], [24, 32]], 'red', false, 0.5),
    ...[[16, 18, 'green'], [24, 12, 'blue'], [32, 18, 'red']].map(([x, y, m]) => box((x as number) - 4, (y as number) - 4, 8, 8, m as Mat, true)),
  ],
  cm_darkfates_allegiance: [
    oval(24, 24, 20, 20, 'dark'),
    ...[[14, 16], [24, 12], [34, 16], [16, 30], [24, 34], [32, 30], [24, 23]].map(([x, y]) => dot(x!, y!, 3, 'blue', true)),
  ],
  cm_planned_strike: [
    oval(24, 24, 18, 18, 'bone'),
    oval(24, 24, 11, 11, 'red'),
    dot(24, 24, 4, 'bone', true),
    ln([[46, 2], [27, 21]], 3, 'wood'),
    sh([[22, 26], [30, 22], [26, 18]], 'steel', true, 0.2),
  ],
  cm_spoils: [
    box(4, 30, 40, 14, 'dark'),
    sh([[8, 30], [16, 12], [24, 30]], 'steel', false, 0.3),
    sh([[22, 30], [32, 8], [42, 30]], 'steel', true, 0.3),
    ln([[38, 2], [38, 10]], 2.4, 'magic', true),
    ln([[34, 6], [42, 6]], 2.4, 'magic', true),
  ],
  cm_onslaught: [
    ...[[6, 8], [20, 4], [34, 8], [12, 24], [28, 22]].flatMap(([x, y]) => [
      sh([[x!, y! + 14], [x! + 4, y!], [x! + 8, y! + 14]], 'red', true, 0.3),
    ]),
    ln([[2, 44], [46, 44]], 3, 'dark'),
  ],
  cm_elaborate_trap: [
    ...[0, 1, 2].map((i) => ln(arc(24, 24, 20 - i * 6, 20 - i * 6, 0, PI * 2, 16), 2, i === 1 ? 'gold' : 'steel', i === 2)),
    dot(24, 24, 3, 'red', true),
  ],
  cm_equipment: [
    sh([[10, 40], [8, 18], [24, 6], [40, 18], [38, 40]], 'green', false, 0.5),
    sh([[12, 18], [24, 6], [36, 18], [24, 14]], 'steel', true, 0.3),
    ln([[38, 44], [46, 22]], 3, 'steel', true),
  ],
  cm_traitor: [
    ...figure(14, 8, 'flesh'),
    ...figure(34, 8, 'flesh'),
    ln([[20, 18], [30, 30]], 3, 'steel', true),
    dot(32, 32, 3, 'red', true),
  ],
  cm_advanced_tactics: [
    box(4, 4, 40, 40, 'bone'),
    ...[[8, 8], [24, 8], [16, 24], [32, 24], [8, 36], [24, 36]].map(([x, y]) => box(x!, y!, 8, 8, 'dark')),
    sh(star(36, 12, 6, 2, 5), 'red', true, 0.2),
  ],
  cm_raise_dead: [
    box(4, 36, 40, 10, 'dark'),
    sh([[16, 36], [16, 10], [24, 4], [32, 10], [32, 36]], 'steel', false, 0.4),
    ln([[24, 12], [24, 26]], 2.4, 'dark'),
    ln([[19, 17], [29, 17]], 2.4, 'dark'),
    ln([[6, 34], [12, 24]], 3, 'green', true),
    ln([[42, 34], [36, 24]], 3, 'green', true),
  ],
};
