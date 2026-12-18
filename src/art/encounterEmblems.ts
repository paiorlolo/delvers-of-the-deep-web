// Emblemas únicos de las Traps, Curses y Treasures de prueba (30 de cada uno, 2026-12-18).
// Misma grilla de 48×48 y mismas reglas que emblems.tsx y deckEmblems.ts.
// Claves: `tr_` (Trap), `cu_` (Curse) y `ts_` (Treasure) + slug.

import type { Mat, Part } from './emblems';
import { blob, organic } from './shapes';

type Pt = [number, number];

let seedN = 6000;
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
const rays = (cx: number, cy: number, r0: number, r1: number, count: number, mat: Mat, w = 2.4, rot = 0): Part[] =>
  Array.from({ length: count }, (_, i) => {
    const a = rot + (i * 2 * PI) / count;
    return ln([[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0], [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1]], w, mat, true);
  });
/** Calavera chica reutilizable (cabeza, ojos y mandíbula). */
const skull = (cx: number, cy: number, r: number, mat: Mat = 'bone'): Part[] => [
  sh([[cx - r, cy - r * 0.6], [cx, cy - r * 1.1], [cx + r, cy - r * 0.6], [cx + r * 0.8, cy + r * 0.5], [cx + r * 0.4, cy + r], [cx - r * 0.4, cy + r], [cx - r * 0.8, cy + r * 0.5]], mat, false, 0.6),
  dot(cx - r * 0.4, cy, r * 0.28, 'dark'),
  dot(cx + r * 0.4, cy, r * 0.28, 'dark'),
];
/** Gema facetada (rombo) con brillo. */
const gem = (cx: number, cy: number, r: number, mat: Mat): Part[] => [
  sh([[cx, cy - r], [cx + r * 0.8, cy - r * 0.2], [cx, cy + r], [cx - r * 0.8, cy - r * 0.2]], mat, false, 0.2),
  sh([[cx - r * 0.3, cy - r * 0.5], [cx, cy - r * 0.8], [cx + r * 0.1, cy - r * 0.2]], 'magic', true, 0.2),
];

export const ENCOUNTER_EMBLEMS: Record<string, Part[]> = {
  // ---------- Traps ----------
  tr_pit: [
    oval(24, 30, 20, 10, 'dark'),
    ...[10, 17, 24, 31, 38].map((x) => sh([[x - 3, 34], [x, 22], [x + 3, 34]], 'steel', true, 0.2)),
  ],
  tr_swinging_blade: [
    ln([[24, 2], [24, 26]], 2.4, 'steel'),
    sh(arc(24, 26, 16, 14, 0, PI, 10), 'steel', true, 0.3),
    ln(arc(24, 4, 20, 34, PI * 0.25, PI * 0.75, 8), 1.6, 'dark', true),
  ],
  tr_poison_needle: [
    box(8, 26, 32, 14, 'wood'),
    ln([[24, 26], [24, 6]], 2, 'steel', true),
    dot(24, 6, 3, 'green', true),
    oval(18, 33, 3, 2, 'dark'),
  ],
  tr_collapsing_ceiling: [
    box(2, 2, 44, 8, 'dark'),
    sh([[8, 14], [18, 12], [20, 22], [10, 24]], 'steel', false, 0.4),
    sh([[26, 18], [36, 16], [38, 28], [28, 30]], 'steel', true, 0.4),
    sh([[14, 32], [22, 30], [24, 40], [14, 42]], 'steel', false, 0.4),
  ],
  tr_arcane_glyph: [
    oval(24, 26, 20, 18, 'red'),
    oval(24, 26, 14, 12, 'dark'),
    sh(star(24, 26, 11, 4, 5), 'magic', true, 0.2),
  ],
  tr_defiled_altar: [
    box(8, 26, 32, 16, 'steel'),
    box(4, 22, 40, 6, 'dark'),
    ln([[24, 4], [24, 20]], 3, 'red'),
    ln([[18, 14], [30, 14]], 3, 'red'),
    oval(24, 34, 6, 3, 'red', true),
  ],
  tr_rolling_boulder: [
    dot(28, 24, 16, 'steel'),
    oval(22, 18, 5, 3, 'steel', true),
    ln([[2, 14], [10, 14]], 2.4, 'dark', true),
    ln([[2, 24], [8, 24]], 2.4, 'dark', true),
    ln([[2, 34], [10, 34]], 2.4, 'dark', true),
  ],
  tr_spiked_floor: [
    box(2, 36, 44, 8, 'dark'),
    ...[6, 14, 22, 30, 38].map((x, i) => sh([[x - 3, 36], [x + 1, 12 + (i % 2) * 8], [x + 5, 36]], 'steel', i % 2 === 0, 0.2)),
  ],
  tr_gas_vent: [
    box(14, 36, 20, 8, 'dark'),
    oval(18, 26, 8, 6, 'green'),
    oval(30, 18, 9, 7, 'green', true),
    oval(20, 10, 7, 5, 'green'),
  ],
  tr_dart_wall: [
    box(2, 4, 12, 40, 'steel'),
    ...[12, 24, 36].map((y) => dot(8, y, 2.4, 'dark')),
    ...[14, 26].map((y) => ln([[22, y], [42, y]], 2, 'wood')),
    ...[14, 26].map((y) => sh([[42, y - 3], [47, y], [42, y + 3]], 'steel', true, 0.2)),
  ],
  tr_flooding_chamber: [
    box(4, 4, 40, 40, 'dark'),
    sh([[4, 24], [14, 20], [24, 24], [34, 20], [44, 24], [44, 44], [4, 44]], 'blue', false, 0.4),
    ln([[8, 30], [18, 27], [28, 30]], 1.8, 'blue', true),
  ],
  tr_rune_lock: [
    box(10, 18, 28, 24, 'gold'),
    ln(arc(24, 18, 9, 10, PI, 2 * PI), 3.4, 'steel'),
    sh(star(24, 30, 6, 2.4, 4), 'red', true, 0.2),
  ],
  tr_haunted_mirror: [
    oval(24, 22, 14, 18, 'gold'),
    oval(24, 22, 10, 14, 'steel', true),
    oval(20, 18, 2, 3, 'dark'),
    oval(28, 18, 2, 3, 'dark'),
    oval(24, 28, 3, 4, 'dark'),
  ],
  tr_bear_trap: [
    sh(arc(24, 30, 18, 14, PI, 2 * PI, 10), 'steel', false, 0.3),
    ...[10, 18, 26, 34].map((x) => sh([[x, 24], [x + 3, 16], [x + 6, 24]], 'steel', true, 0.2)),
    oval(24, 36, 10, 3, 'dark'),
  ],
  tr_fire_jet: [
    box(16, 36, 16, 10, 'dark'),
    sh([[16, 36], [12, 20], [20, 22], [24, 2], [28, 22], [36, 20], [32, 36]], 'red', false, 0.5),
    sh([[20, 36], [22, 24], [24, 14], [26, 24], [28, 36]], 'magic', true, 0.5),
  ],
  tr_tripwire_alarm: [
    ln([[2, 34], [46, 34]], 1.4, 'steel', true),
    box(2, 26, 4, 14, 'wood'),
    box(42, 26, 4, 14, 'wood'),
    sh([[16, 4], [32, 4], [34, 20], [14, 20]], 'gold', false, 0.4),
    dot(24, 22, 2.4, 'dark'),
  ],
  tr_crushing_walls: [
    box(2, 6, 12, 36, 'steel'),
    box(34, 6, 12, 36, 'steel', true),
    sh([[16, 24], [22, 18], [22, 30]], 'red', true, 0.2),
    sh([[32, 24], [26, 18], [26, 30]], 'red', true, 0.2),
  ],
  tr_sealed_door: [
    sh([[8, 46], [8, 14], [24, 2], [40, 14], [40, 46]], 'wood', false, 0.4),
    ln([[8, 22], [40, 22]], 3, 'steel'),
    ln([[8, 36], [40, 36]], 3, 'steel'),
    box(20, 26, 8, 8, 'gold', true),
  ],
  tr_whispering_skull: [
    ...skull(20, 24, 13),
    ln(arc(36, 16, 6, 6, -PI / 2, PI / 2, 6), 1.6, 'magic', true),
    ln(arc(38, 16, 10, 10, -PI / 2, PI / 2, 6), 1.6, 'magic', true),
  ],
  tr_acid_drip: [
    box(4, 2, 40, 6, 'dark'),
    ...[12, 24, 36].map((x, i) => sh([[x, 8 + i * 4], [x + 4, 18 + i * 4], [x, 22 + i * 4], [x - 4, 18 + i * 4]], 'green', i === 1, 0.6)),
    oval(24, 42, 14, 3, 'green'),
  ],
  tr_trapdoor_chute: [
    box(4, 30, 40, 14, 'dark'),
    sh([[4, 30], [20, 30], [12, 8]], 'wood', true, 0.2),
    sh([[44, 30], [28, 30], [36, 8]], 'wood', false, 0.2),
  ],
  tr_binding_circle: [
    oval(24, 26, 20, 18, 'magic'),
    oval(24, 26, 16, 14, 'dark'),
    ln([[10, 14], [38, 38]], 2, 'red', true),
    ln([[38, 14], [10, 38]], 2, 'red', true),
    dot(24, 26, 4, 'red'),
  ],
  tr_wrathful_ward: [
    sh(star(24, 24, 20, 8, 8), 'blue', false, 0.2),
    dot(24, 24, 7, 'magic', true),
    ln([[20, 20], [28, 28]], 2, 'red'),
  ],
  tr_spore_pod: [
    oval(24, 30, 14, 12, 'green'),
    ...[[18, 26], [28, 24], [24, 34]].map(([x, y]) => dot(x!, y!, 2.4, 'bone', true)),
    ...rays(24, 16, 4, 12, 5, 'green', 2, -PI * 0.9),
  ],
  tr_rusty_portcullis: [
    ...[8, 16, 24, 32, 40].map((x) => ln([[x, 2], [x, 40]], 3, 'wood')),
    ln([[4, 12], [44, 12]], 3, 'wood'),
    ln([[4, 26], [44, 26]], 3, 'wood'),
    ...[8, 16, 24, 32, 40].map((x) => sh([[x - 2, 40], [x, 46], [x + 2, 40]], 'steel', true, 0.2)),
  ],
  tr_shadow_snare: [
    sh([[4, 40], [10, 20], [16, 36], [24, 14], [32, 36], [38, 20], [44, 40]], 'dark', false, 0.5),
    oval(24, 42, 20, 4, 'dark'),
    oval(20, 26, 2, 1.4, 'magic', true),
    oval(28, 26, 2, 1.4, 'magic', true),
  ],
  tr_mirror_maze: [
    box(4, 4, 12, 18, 'steel', true),
    box(18, 14, 12, 18, 'steel'),
    box(32, 24, 12, 18, 'steel', true),
    ln([[6, 40], [24, 8], [42, 20]], 1.4, 'magic', true),
  ],
  tr_bone_totem: [
    ln([[24, 46], [24, 18]], 4, 'wood'),
    ...skull(24, 12, 9),
    ln([[12, 28], [36, 28]], 3, 'bone'),
    dot(12, 28, 3, 'bone', true),
    dot(36, 28, 3, 'bone', true),
  ],
  tr_quicksand: [
    oval(24, 34, 22, 10, 'gold'),
    ln(arc(24, 34, 14, 6, 0, 2 * PI, 16), 1.6, 'wood', true),
    ln(arc(24, 34, 6, 3, 0, 2 * PI, 12), 1.6, 'wood', true),
    sh([[20, 26], [22, 12], [26, 12], [28, 26]], 'flesh', false, 0.3),
  ],
  tr_lightning_rod: [
    ln([[24, 46], [24, 14]], 3, 'steel'),
    sh([[24, 2], [28, 14], [20, 14]], 'steel', true, 0.2),
    sh([[8, 4], [16, 4], [12, 14], [18, 14], [6, 30], [10, 18], [4, 18]], 'magic', true, 0.2),
    sh([[40, 6], [46, 6], [42, 16], [46, 16], [36, 30], [38, 20], [34, 20]], 'magic', false, 0.2),
  ],

  // ---------- Curses ----------
  cu_weakness: [
    sh([[8, 26], [20, 18], [32, 20], [40, 28], [34, 34], [16, 34]], 'flesh', false, 0.6),
    ln([[14, 12], [20, 22], [16, 28]], 2, 'dark', true),
    ln([[30, 10], [28, 20]], 2, 'dark', true),
  ],
  cu_clumsy_hands: [
    sh([[10, 20], [20, 14], [28, 18], [30, 30], [18, 36], [8, 30]], 'flesh', false, 0.6),
    oval(36, 36, 6, 4, 'red', true),
    ln([[30, 8], [36, 14]], 2, 'dark', true),
    ln([[38, 6], [40, 14]], 2, 'dark', true),
  ],
  cu_silence: [
    oval(24, 24, 18, 12, 'flesh'),
    ln([[10, 24], [38, 24]], 2, 'dark'),
    ...[14, 20, 26, 32].map((x) => ln([[x, 18], [x + 2, 30]], 1.6, 'red', true)),
  ],
  cu_faithless: [
    dot(24, 24, 16, 'blue'),
    sh(arc(30, 20, 13, 13, 0, 2 * PI, 14), 'dark', false, 0.4),
    ln([[8, 40], [40, 8]], 3, 'red', true),
  ],
  cu_withering: [
    ln([[24, 46], [24, 20]], 2.4, 'wood'),
    sh([[24, 22], [10, 14], [6, 22], [18, 28]], 'wood', false, 0.6),
    sh([[24, 18], [36, 6], [42, 14], [30, 24]], 'wood', true, 0.6),
    oval(14, 42, 5, 2, 'wood'),
  ],
  cu_blurred_sight: [
    oval(24, 24, 20, 12, 'bone'),
    dot(24, 24, 7, 'blue'),
    oval(24, 24, 18, 4, 'steel', true),
    oval(20, 16, 6, 2, 'steel', true),
  ],
  cu_shaking_fingers: [
    sh([[14, 44], [14, 24], [18, 8], [22, 24], [26, 6], [30, 24], [34, 12], [36, 44]], 'flesh', false, 0.5),
    ln(arc(8, 20, 4, 10, PI / 2, PI * 1.5, 6), 1.6, 'dark', true),
    ln(arc(40, 20, 4, 10, -PI / 2, PI / 2, 6), 1.6, 'dark', true),
  ],
  cu_muddled_mind: [
    sh([[8, 30], [8, 16], [20, 6], [34, 8], [42, 20], [40, 34], [28, 40], [14, 40]], 'flesh', false, 0.7),
    ln(arc(24, 22, 8, 8, 0, PI * 3, 18), 1.6, 'magic', true),
  ],
  cu_doubt: [
    sh([[14, 16], [20, 6], [30, 6], [34, 14], [28, 22], [24, 26], [24, 32], [20, 32], [20, 22], [28, 14], [24, 10], [18, 16]], 'blue', false, 0.3),
    dot(22, 40, 3.4, 'blue', true),
  ],
  cu_leaden_limbs: [
    box(6, 30, 14, 14, 'dark'),
    box(28, 30, 14, 14, 'dark'),
    ln([[13, 30], [18, 10]], 2, 'steel', true),
    ln([[35, 30], [30, 10]], 2, 'steel', true),
    ln([[18, 10], [30, 10]], 3, 'flesh'),
  ],
  cu_mark_of_the_grave: [
    sh([[12, 46], [12, 14], [24, 4], [36, 14], [36, 46]], 'steel', false, 0.5),
    ln([[24, 14], [24, 36]], 3, 'dark'),
    ln([[16, 22], [32, 22]], 3, 'dark'),
    box(4, 42, 40, 4, 'green', true),
  ],
  cu_bane_of_ages: [
    sh([[12, 4], [36, 4], [26, 24], [36, 44], [12, 44], [22, 24]], 'wood', false, 0.3),
    sh([[16, 8], [32, 8], [24, 20]], 'gold', true, 0.3),
    sh([[16, 40], [32, 40], [24, 32]], 'gold', false, 0.3),
  ],
  cu_brittle_bones: [
    ln([[8, 40], [40, 8]], 5, 'bone'),
    dot(8, 40, 4, 'bone'),
    dot(40, 8, 4, 'bone'),
    ln([[20, 22], [26, 26], [24, 30]], 1.6, 'dark', true),
  ],
  cu_cowardice: [
    sh([[12, 40], [12, 18], [24, 8], [36, 18], [36, 40]], 'steel', false, 0.6),
    sh([[24, 8], [36, 18], [36, 40], [24, 40]], 'dark', false, 0.4),
    ln([[30, 4], [38, 14], [32, 24]], 2, 'magic', true),
  ],
  cu_fumbling: [
    ln([[8, 40], [30, 18]], 3, 'wood'),
    sh([[30, 18], [44, 6], [40, 22]], 'steel', true, 0.3),
    oval(14, 18, 6, 4, 'flesh'),
    ln(arc(14, 10, 6, 4, PI, 2 * PI, 6), 1.6, 'dark', true),
  ],
  cu_spellrot: [
    box(10, 8, 28, 34, 'red'),
    box(14, 12, 20, 26, 'bone'),
    oval(26, 26, 7, 6, 'green', true),
    dot(18, 18, 2.4, 'green'),
  ],
  cu_heresy: [
    ln([[24, 46], [24, 6]], 4, 'blue'),
    ln([[12, 34], [36, 34]], 4, 'blue'),
    ln([[8, 8], [40, 40]], 2.4, 'red', true),
  ],
  cu_night_terrors: [
    sh(arc(24, 24, 18, 18, PI * 0.3, PI * 1.7, 12), 'blue', false, 0.4),
    oval(30, 20, 3, 2, 'red', true),
    oval(38, 20, 3, 2, 'red', true),
  ],
  cu_rust: [
    ln([[10, 40], [34, 10]], 4, 'steel'),
    ln([[30, 6], [40, 16]], 3, 'steel'),
    ...[[16, 30], [24, 22], [28, 16]].map(([x, y]) => oval(x!, y!, 3, 2.4, 'red', true)),
  ],
  cu_hollow_soul: [
    sh([[24, 4], [38, 14], [40, 30], [24, 44], [8, 30], [10, 14]], 'bone', false, 0.6),
    oval(24, 24, 9, 11, 'dark'),
    oval(24, 24, 3, 4, 'magic', true),
  ],
  cu_leech_mark: [
    sh([[6, 30], [14, 20], [30, 16], [42, 22], [38, 32], [20, 34]], 'dark', false, 0.6),
    oval(40, 26, 4, 3, 'red', true),
    ...[16, 22, 28].map((x) => ln([[x, 20], [x, 32]], 1.4, 'red')),
  ],
  cu_evil_eye: [
    oval(24, 24, 22, 12, 'red'),
    dot(24, 24, 8, 'magic'),
    oval(24, 24, 2, 7, 'dark'),
    oval(20, 20, 2, 1.4, 'bone', true),
  ],
  cu_tangled_fate: [
    ln([[4, 10], [20, 30], [36, 8], [44, 30]], 2, 'green'),
    ln([[4, 30], [22, 12], [32, 38], [44, 14]], 2, 'magic', true),
    oval(24, 22, 6, 5, 'red'),
  ],
  cu_ashen_tongue: [
    oval(24, 18, 16, 10, 'flesh'),
    sh([[16, 20], [32, 20], [30, 40], [24, 46], [18, 40]], 'steel', false, 0.5),
    ...[[22, 30], [28, 36]].map(([x, y]) => dot(x!, y!, 2, 'dark', true)),
  ],
  cu_broken_vow: [
    oval(16, 24, 10, 12, 'gold'),
    oval(16, 24, 6, 8, 'dark'),
    oval(32, 24, 10, 12, 'gold', true),
    oval(32, 24, 6, 8, 'dark'),
    ln([[24, 6], [22, 22], [28, 26], [24, 42]], 2, 'red'),
  ],
  cu_gnawing_hunger: [
    sh([[4, 18], [24, 10], [44, 18], [40, 26], [8, 26]], 'red', false, 0.5),
    ...[10, 18, 26, 34].map((x) => sh([[x, 18], [x + 3, 26], [x + 6, 18]], 'bone', true, 0.2)),
    sh([[8, 30], [40, 30], [36, 40], [12, 40]], 'red', false, 0.5),
  ],
  cu_curse_of_the_deep: [
    oval(24, 24, 20, 20, 'dark'),
    ln(arc(24, 24, 14, 14, 0, PI * 3.2, 20), 2, 'green', true),
    ...skull(24, 24, 6),
  ],
  cu_dread: [
    sh([[6, 44], [10, 16], [24, 4], [38, 16], [42, 44], [32, 36], [24, 44], [16, 36]], 'dark', false, 0.5),
    sh([[16, 20], [22, 24], [16, 26]], 'red', true, 0.3),
    sh([[32, 20], [26, 24], [32, 26]], 'red', true, 0.3),
  ],
  cu_lethargy: [
    oval(24, 30, 18, 10, 'blue'),
    sh(arc(24, 26, 14, 6, 0, PI, 8), 'dark', false, 0.3),
    ...[[30, 14, 4], [36, 8, 3]].map(([x, y, r]) => ln([[x!, y!], [x! + r!, y!], [x!, y! + r!], [x! + r!, y! + r!]], 1.6, 'magic', true)),
  ],
  cu_pallor: [
    oval(24, 22, 14, 18, 'bone'),
    oval(18, 18, 3, 4, 'dark'),
    oval(30, 18, 3, 4, 'dark'),
    ln(arc(24, 34, 6, 3, PI, 2 * PI, 6), 1.6, 'dark'),
    sh([[32, 22], [34, 28], [30, 28]], 'blue', true, 0.4),
  ],

  // ---------- Treasures ----------
  ts_golden_idol: [
    sh([[16, 46], [18, 26], [12, 20], [16, 8], [24, 4], [32, 8], [36, 20], [30, 26], [32, 46]], 'gold', false, 0.5),
    oval(20, 14, 2, 2, 'dark'),
    oval(28, 14, 2, 2, 'dark'),
    sh([[20, 30], [24, 26], [28, 30], [24, 36]], 'red', true, 0.3),
  ],
  ts_jeweled_chalice: [
    sh([[10, 6], [38, 6], [32, 22], [16, 22]], 'gold', false, 0.4),
    box(22, 22, 4, 14, 'gold'),
    oval(24, 40, 10, 4, 'gold', true),
    ...gem(24, 14, 4, 'red'),
  ],
  ts_silver_crown: [
    sh([[6, 36], [6, 14], [15, 24], [24, 8], [33, 24], [42, 14], [42, 36]], 'steel', false, 0.3),
    box(6, 32, 36, 6, 'steel', true),
    dot(24, 8, 2.6, 'blue'),
    dot(6, 14, 2.4, 'blue'),
    dot(42, 14, 2.4, 'blue'),
  ],
  ts_ruby_ring: [
    oval(24, 30, 14, 12, 'gold'),
    oval(24, 30, 9, 8, 'dark'),
    ...gem(24, 14, 8, 'red'),
  ],
  ts_sapphire_pendant: [
    ln(arc(24, 4, 18, 18, PI * 0.15, PI * 0.85, 10), 1.6, 'gold'),
    ...gem(24, 30, 12, 'blue'),
  ],
  ts_emerald_brooch: [
    oval(24, 24, 18, 14, 'gold'),
    oval(24, 24, 12, 9, 'green'),
    oval(20, 20, 4, 2.4, 'green', true),
    ...rays(24, 24, 18, 22, 8, 'gold', 2),
  ],
  ts_coin_purse: [
    sh([[10, 44], [6, 28], [14, 16], [34, 16], [42, 28], [38, 44]], 'wood', false, 0.6),
    ln([[14, 16], [34, 16]], 2.4, 'gold'),
    dot(18, 10, 5, 'gold', true),
    dot(30, 8, 5, 'gold'),
  ],
  ts_dragon_scale: [
    sh([[24, 4], [40, 14], [36, 36], [24, 46], [12, 36], [8, 14]], 'red', false, 0.6),
    ln(arc(24, 10, 12, 10, PI * 0.2, PI * 0.8, 8), 1.6, 'magic', true),
    ln(arc(24, 22, 12, 10, PI * 0.2, PI * 0.8, 8), 1.6, 'magic', true),
  ],
  ts_saints_relic: [
    box(10, 18, 28, 26, 'gold'),
    sh([[10, 18], [24, 6], [38, 18]], 'gold', true, 0.3),
    box(18, 24, 12, 14, 'bone'),
    ln([[24, 26], [24, 36]], 2, 'blue'),
    ln([[20, 30], [28, 30]], 2, 'blue'),
  ],
  ts_pearl_necklace: [
    ...arc(24, 10, 18, 26, PI * 0.1, PI * 0.9, 9).map(([x, y], i) => dot(x, y, 3, 'bone', i % 2 === 0)),
    dot(24, 40, 5, 'bone', true),
  ],
  ts_crystal_skull: [
    ...skull(24, 22, 16, 'blue'),
    ln([[16, 8], [12, 18]], 2, 'magic', true),
    ln([[26, 34], [30, 38]], 1.6, 'magic', true),
  ],
  ts_gilded_gauntlet: [
    sh([[12, 46], [12, 26], [10, 12], [16, 12], [18, 22], [20, 6], [26, 6], [26, 20], [30, 8], [36, 10], [34, 24], [40, 20], [42, 26], [34, 46]], 'gold', false, 0.4),
    box(12, 38, 22, 4, 'gold', true),
  ],
  ts_opal_earring: [
    ln(arc(24, 10, 6, 6, PI, 2 * PI, 6), 2, 'gold'),
    oval(24, 28, 10, 14, 'bone'),
    oval(22, 24, 4, 5, 'blue', true),
    oval(27, 32, 3, 4, 'red'),
  ],
  ts_ivory_dice: [
    sh([[6, 18], [20, 12], [26, 26], [12, 32]], 'bone', false, 0.2),
    sh([[24, 30], [38, 22], [44, 36], [30, 44]], 'bone', true, 0.2),
    dot(16, 22, 2, 'dark'),
    ...[[30, 32], [34, 30], [38, 36]].map(([x, y]) => dot(x!, y!, 1.6, 'dark')),
  ],
  ts_amber_amulet: [
    ln(arc(24, 6, 16, 14, PI * 0.1, PI * 0.9, 10), 1.6, 'wood'),
    oval(24, 30, 12, 13, 'gold'),
    oval(24, 30, 8, 9, 'magic', true),
    oval(25, 31, 3, 2, 'dark'),
  ],
  ts_jeweled_dagger: [
    sh([[24, 2], [28, 10], [27, 28], [21, 28], [20, 10]], 'steel', true, 0.2),
    box(12, 28, 24, 5, 'gold'),
    box(21, 33, 6, 10, 'wood'),
    dot(24, 30, 2.4, 'red'),
    dot(24, 45, 2.4, 'green'),
  ],
  ts_royal_seal: [
    dot(24, 28, 16, 'red'),
    sh(star(24, 28, 9, 4, 6), 'magic', true, 0.2),
    box(20, 4, 8, 10, 'gold'),
  ],
  ts_obsidian_mirror: [
    oval(24, 20, 14, 16, 'dark'),
    oval(20, 14, 4, 6, 'steel', true),
    box(21, 36, 6, 10, 'gold'),
  ],
  ts_golden_fleece: [
    sh([[6, 28], [10, 16], [18, 12], [26, 14], [34, 10], [42, 18], [40, 32], [30, 36], [18, 36]], 'gold', false, 0.8),
    ...[[14, 22], [24, 20], [34, 22], [22, 30]].map(([x, y]) => dot(x!, y!, 3, 'magic', true)),
  ],
  ts_moonstone: [
    oval(24, 24, 16, 16, 'blue'),
    sh(arc(24, 24, 10, 10, PI * 0.6, PI * 1.6, 10), 'bone', true, 0.4),
    ...rays(24, 24, 18, 22, 6, 'blue', 2),
  ],
  ts_silver_goblet: [
    sh([[12, 8], [36, 8], [30, 24], [18, 24]], 'steel', true, 0.4),
    box(22, 24, 4, 12, 'steel'),
    oval(24, 40, 11, 4, 'steel'),
    oval(24, 10, 11, 3, 'red'),
  ],
  ts_platinum_bar: [
    sh([[4, 30], [12, 18], [44, 18], [36, 30]], 'steel', true, 0.2),
    sh([[4, 30], [36, 30], [36, 40], [4, 40]], 'steel', false, 0.2),
    sh([[36, 30], [44, 18], [44, 28], [36, 40]], 'dark', false, 0.2),
  ],
  ts_crown_jewel: [
    ...gem(24, 24, 18, 'red'),
    ...rays(24, 24, 20, 24, 8, 'magic', 2, PI / 8),
  ],
  ts_ornate_scepter: [
    ln([[14, 44], [30, 16]], 3.4, 'gold'),
    dot(32, 12, 7, 'magic'),
    dot(32, 12, 3, 'red', true),
    ...rays(32, 12, 8, 12, 4, 'gold', 2, PI / 4),
  ],
  ts_champions_belt: [
    box(2, 18, 44, 12, 'wood'),
    oval(24, 24, 10, 10, 'gold'),
    sh(star(24, 24, 6, 2.6, 5), 'red', true, 0.2),
  ],
  ts_thieves_hoard: [
    sh([[6, 46], [12, 30], [24, 24], [36, 30], [42, 46]], 'gold', false, 0.5),
    ...[[16, 34], [28, 30], [32, 40]].map(([x, y]) => dot(x!, y!, 3, 'gold', true)),
    ...gem(22, 14, 7, 'green'),
  ],
  ts_blessed_rosary: [
    ...arc(24, 18, 14, 14, 0, PI * 2, 12).slice(0, 12).map(([x, y], i) => dot(x, y, 2.4, 'wood', i % 3 === 0)),
    ln([[24, 32], [24, 46]], 2.4, 'blue'),
    ln([[19, 38], [29, 38]], 2.4, 'blue'),
  ],
  ts_phoenix_feather: [
    sh([[10, 44], [16, 26], [26, 12], [40, 4], [36, 18], [26, 30], [14, 42]], 'red', false, 0.6),
    sh([[16, 36], [26, 20], [36, 10], [28, 24]], 'magic', true, 0.6),
    ln([[8, 46], [24, 24]], 1.6, 'gold'),
  ],
  ts_star_sapphire: [
    oval(24, 24, 18, 16, 'blue'),
    sh(star(24, 24, 10, 2, 6), 'bone', true, 0.2),
  ],
  ts_ancestral_medallion: [
    ln(arc(24, 4, 14, 12, PI * 0.1, PI * 0.9, 8), 1.6, 'gold'),
    dot(24, 30, 15, 'gold'),
    dot(24, 30, 11, 'wood'),
    sh([[18, 36], [18, 26], [24, 22], [30, 26], [30, 36]], 'gold', true, 0.4),
  ],
};
