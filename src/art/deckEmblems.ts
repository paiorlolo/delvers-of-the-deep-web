// Emblemas únicos de los mazos de prueba (30 Items, 30 Tactics, 30 Spells, 30 Prayers).
// Misma grilla de 48×48 y mismas reglas que emblems.tsx: partes con material; `hl` marca los realces
// que en el icono de dos tonos se pintan con el color pálido. Clave: `d_` + slug del Attachment.

import type { Mat, Part } from './emblems';
import { blob, organic } from './shapes';

type Pt = [number, number];

let seedN = 3000;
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
const rays = (cx: number, cy: number, r0: number, r1: number, n: number, mat: Mat, w = 2.4, rot = 0): Part[] =>
  Array.from({ length: n }, (_, i) => {
    const a = rot + (i * 2 * PI) / n;
    return ln([[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0], [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1]], w, mat, true);
  });

export const DECK_EMBLEMS: Record<string, Part[]> = {
  // ---------- Items ----------
  d_longsword: [
    sh([[22, 2], [26, 2], [26, 30], [22, 30]], 'steel', true, 0.2),
    box(10, 29, 28, 5, 'dark'),
    box(21, 34, 6, 8, 'wood'),
    dot(24, 44, 3, 'gold'),
  ],
  d_battle_axe: [
    ln([[14, 44], [32, 6]], 4, 'wood'),
    sh([[24, 6], [42, 2], [46, 18], [34, 22], [28, 16]], 'steel', true, 0.4),
    sh([[22, 14], [12, 10], [10, 22], [20, 24]], 'steel', false, 0.4),
  ],
  d_spiked_mace: [
    ln([[12, 44], [26, 20]], 4, 'wood'),
    dot(30, 14, 9, 'dark'),
    ...rays(30, 14, 8, 14, 7, 'steel', 2.4),
  ],
  d_twin_dirks: [
    sh([[8, 6], [12, 4], [26, 30], [22, 32]], 'steel', true, 0.2),
    sh([[40, 6], [36, 4], [22, 30], [26, 32]], 'steel', false, 0.2),
    ln([[16, 34], [24, 28]], 3, 'red'),
    ln([[32, 34], [24, 28]], 3, 'blue'),
    ln([[18, 36], [10, 44]], 3.6, 'wood'),
    ln([[30, 36], [38, 44]], 3.6, 'wood'),
  ],
  d_boar_spear: [
    ln([[8, 46], [34, 12]], 3.2, 'wood'),
    sh([[34, 12], [44, 2], [40, 16]], 'steel', true, 0.3),
    ln([[26, 18], [34, 26]], 3, 'steel'),
    ln([[28, 20], [22, 30]], 2, 'red', true),
  ],
  d_maul: [
    ln([[24, 46], [24, 16]], 4.4, 'wood'),
    box(6, 4, 36, 16, 'dark'),
    box(10, 7, 6, 10, 'steel', true),
    box(32, 7, 6, 10, 'steel', true),
  ],
  d_kite_shield: [
    sh([[8, 6], [40, 6], [38, 26], [24, 46], [10, 26]], 'blue', false, 0.4),
    sh([[22, 8], [26, 8], [26, 40], [22, 40]], 'gold', true, 0.2),
    sh([[10, 16], [38, 16], [38, 20], [10, 20]], 'gold', true, 0.2),
  ],
  d_great_helm: [
    sh([[10, 12], [24, 4], [38, 12], [40, 40], [8, 40]], 'steel', false, 0.6),
    box(12, 20, 24, 4, 'dark', true),
    ln([[24, 26], [24, 38]], 2, 'dark', true),
    ...[16, 20, 28, 32].map((x) => dot(x, 32, 1.2, 'dark', true)),
  ],
  d_soft_boots: [
    sh([[10, 6], [22, 6], [22, 30], [38, 34], [40, 42], [8, 42]], 'wood', false, 0.5),
    box(9, 6, 14, 4, 'bone', true),
    ln([[12, 42], [40, 42]], 2.4, 'dark'),
  ],
  d_iron_gauntlets: [
    sh([[10, 22], [14, 8], [36, 8], [40, 22], [34, 40], [16, 40]], 'steel', false, 0.6),
    ...[16, 22, 28, 34].map((x) => ln([[x, 8], [x, 18]], 1.6, 'dark', true)),
    box(14, 34, 22, 6, 'dark'),
  ],
  d_signet_ring: [
    ln(arc(24, 30, 14, 12, 0, 2 * PI, 20), 4, 'gold'),
    oval(24, 14, 9, 7, 'gold'),
    oval(24, 14, 5, 4, 'red', true),
  ],
  d_bone_charm: [
    ln(arc(24, 14, 14, 12, PI, 2 * PI), 1.6, 'wood'),
    sh([[16, 22], [32, 22], [30, 30], [28, 40], [20, 40], [18, 30]], 'bone', false, 0.5),
    dot(21, 28, 2, 'dark', true),
    dot(27, 28, 2, 'dark', true),
    ln([[10, 14], [14, 20]], 2.4, 'red', true),
  ],
  d_lucky_coin: [
    oval(24, 24, 18, 18, 'gold'),
    oval(24, 24, 13, 13, 'gold', true),
    sh(star(24, 24, 9, 4, 4), 'gold'),
  ],
  d_miners_lamp: [
    ln(arc(24, 14, 10, 10, PI, 2 * PI), 2.4, 'dark'),
    box(14, 14, 20, 24, 'dark'),
    box(18, 18, 12, 16, 'magic', true),
    box(12, 38, 24, 5, 'steel'),
  ],
  d_red_draught: [
    box(20, 4, 8, 6, 'wood'),
    sh([[19, 10], [29, 10], [30, 18], [40, 30], [36, 44], [12, 44], [8, 30], [18, 18]], 'steel', false, 0.6),
    sh([[10, 30], [38, 30], [35, 42], [13, 42]], 'red', true, 0.5),
  ],
  d_oil_flask: [
    sh([[18, 12], [30, 12], [34, 40], [14, 40]], 'bone', false, 0.4),
    box(20, 6, 8, 6, 'dark'),
    sh([[16, 26], [32, 26], [33, 38], [15, 38]], 'magic', true, 0.4),
    sh([[22, 6], [26, 0], [28, 6]], 'red', true, 0.3),
  ],
  d_smoke_pot: [
    oval(24, 34, 14, 10, 'dark'),
    box(18, 22, 12, 5, 'dark'),
    oval(16, 14, 7, 6, 'bone', true),
    oval(28, 10, 8, 7, 'bone', true),
    oval(36, 18, 5, 5, 'bone', true),
  ],
  d_grapnel: [
    ln([[24, 46], [24, 12]], 3, 'steel'),
    ln(arc(24, 14, 14, 12, 0.1, PI - 0.1), 3.2, 'steel', true),
    ln([[24, 12], [24, 4]], 3.2, 'steel'),
    ln([[30, 46], [36, 34], [30, 26]], 2, 'wood'),
  ],
  d_crossbow: [
    ln([[24, 44], [24, 8]], 4, 'wood'),
    ln(arc(24, 22, 18, 10, PI, 2 * PI), 3.2, 'dark'),
    ln([[6, 22], [24, 30], [42, 22]], 1.4, 'bone', true),
    sh([[22, 2], [26, 2], [24, -2]], 'steel', true, 0.2),
  ],
  d_throwing_stars: [
    sh(star(16, 18, 12, 4, 4, PI / 4), 'steel', true, 0.3),
    dot(16, 18, 2, 'dark'),
    sh(star(34, 34, 10, 3.6, 4), 'steel', false, 0.3),
    dot(34, 34, 2, 'dark', true),
  ],
  d_chain_shirt: [
    sh([[12, 6], [36, 6], [44, 16], [38, 20], [36, 42], [12, 42], [10, 20], [4, 16]], 'steel', false, 0.5),
    ...[14, 22, 30].flatMap((y) => [18, 24, 30].map((x) => dot(x, y, 2, 'dark', true))),
  ],
  d_traveler_cloak: [
    sh([[18, 4], [30, 4], [42, 44], [24, 40], [6, 44]], 'green', false, 0.5),
    dot(24, 8, 3, 'gold', true),
    ln([[24, 12], [24, 38]], 1.6, 'dark', true),
  ],
  d_war_drum: [
    oval(24, 14, 16, 6, 'bone', true),
    sh([[8, 14], [40, 14], [38, 40], [10, 40]], 'red', false, 0.4),
    ln([[10, 16], [24, 38], [38, 16]], 1.6, 'gold'),
    ln([[30, 4], [42, 0]], 2.4, 'wood'),
  ],
  d_brass_lens: [
    oval(20, 20, 13, 13, 'gold'),
    oval(20, 20, 9, 9, 'blue', true),
    ln([[29, 29], [42, 42]], 5, 'wood'),
    dot(16, 16, 2.4, 'bone', true),
  ],
  d_whetstone: [
    sh([[6, 30], [38, 20], [42, 28], [10, 38]], 'dark', false, 0.4),
    ln([[14, 6], [34, 18]], 3, 'steel', true),
    ln([[28, 4], [30, 10]], 1.6, 'magic', true),
    ln([[36, 8], [32, 12]], 1.6, 'magic', true),
  ],
  d_belt_pouches: [
    box(2, 14, 44, 6, 'wood'),
    box(20, 13, 8, 8, 'gold', true),
    sh([[6, 20], [18, 20], [18, 36], [6, 36]], 'wood', false, 0.6),
    sh([[30, 20], [42, 20], [42, 32], [30, 32]], 'wood', false, 0.6),
    dot(12, 26, 1.6, 'gold', true),
    dot(36, 25, 1.6, 'gold', true),
  ],
  d_jaw_trap: [
    ln(arc(24, 26, 18, 14, PI, 2 * PI), 3.2, 'steel'),
    ln(arc(24, 26, 18, 14, 0, PI), 3.2, 'steel'),
    ...[12, 18, 24, 30, 36].map((x) => sh([[x - 2, 16], [x + 2, 16], [x, 24]], 'steel', true, 0.2)),
    ln([[24, 40], [24, 46], [38, 46]], 2, 'dark'),
  ],
  d_holy_water: [
    sh([[20, 10], [28, 10], [28, 18], [38, 28], [34, 42], [14, 42], [10, 28], [20, 18]], 'blue', false, 0.6),
    box(19, 4, 10, 6, 'gold'),
    ln([[24, 24], [24, 36]], 2.4, 'bone', true),
    ln([[19, 29], [29, 29]], 2.4, 'bone', true),
  ],
  d_trophy_fang: [
    sh([[16, 8], [32, 8], [28, 30], [24, 44], [20, 30]], 'bone', true, 0.5),
    box(14, 4, 20, 5, 'wood'),
    ln([[8, 4], [40, 4]], 1.6, 'dark'),
  ],
  d_mourning_locket: [
    ln([[10, 2], [24, 16], [38, 2]], 1.6, 'gold'),
    sh([[24, 18], [36, 14], [40, 24], [24, 44], [8, 24], [12, 14]], 'dark', false, 0.6),
    sh([[24, 24], [30, 22], [32, 27], [24, 36], [16, 27], [18, 22]], 'magic', true, 0.6),
  ],

  // ---------- Tactics ----------
  d_feint: [
    ln([[8, 40], [20, 20], [14, 14]], 3, 'dark'),
    sh([[14, 14], [26, 2], [22, 18]], 'steel', true, 0.3),
    ln(arc(30, 30, 10, 10, -PI / 2, PI), 2, 'magic', true),
    sh([[16, 30], [20, 34], [22, 28]], 'magic', true, 0.2),
  ],
  d_backstab: [
    sh([[12, 4], [38, 4], [40, 44], [10, 44]], 'dark', false, 0.6),
    sh([[24, 30], [40, 10], [30, 30]], 'steel', true, 0.2),
    ln([[26, 32], [20, 40]], 3.2, 'wood'),
  ],
  d_ambush: [
    sh([[2, 40], [10, 24], [16, 30], [24, 18], [32, 30], [38, 22], [46, 40]], 'green', false, 0.5),
    dot(16, 34, 2.2, 'magic', true),
    dot(32, 34, 2.2, 'magic', true),
  ],
  d_hamstring: [
    sh([[14, 4], [24, 4], [26, 30], [34, 40], [32, 46], [14, 46]], 'flesh', false, 0.5),
    ln([[8, 30], [34, 24]], 2.6, 'steel', true),
    dot(24, 30, 2.4, 'red'),
  ],
  d_flank: [
    ln([[6, 8], [20, 24]], 3.2, 'blue'),
    sh([[16, 26], [24, 24], [22, 16]], 'blue', false, 0.3),
    ln([[42, 8], [28, 24]], 3.2, 'red'),
    sh([[32, 26], [24, 24], [26, 16]], 'red', false, 0.3),
    dot(24, 36, 6, 'dark', true),
  ],
  d_cover_fire: [
    ...[10, 20, 30].map((y) => ln([[4, y], [32, y + 4]], 2, 'wood')),
    ...[10, 20, 30].map((y) => sh([[32, y + 1], [40, y + 5], [32, y + 7]], 'steel', true, 0.2)),
    box(36, 22, 8, 22, 'steel'),
  ],
  d_brace: [
    sh([[4, 46], [10, 18], [20, 18], [16, 46]], 'wood', false, 0.4),
    sh([[16, 8], [44, 8], [44, 40], [16, 40]], 'steel', true, 0.5),
    ln([[22, 24], [38, 24]], 2, 'dark'),
  ],
  d_battle_plan: [
    sh([[4, 8], [44, 6], [42, 42], [6, 40]], 'bone', false, 0.5),
    ln([[10, 32], [20, 22], [28, 28], [38, 14]], 2, 'red', true),
    sh([[34, 12], [40, 12], [38, 18]], 'red', false, 0.2),
    dot(12, 14, 2.4, 'blue'),
  ],
  d_quick_reflexes: [
    sh([[26, 2], [12, 26], [22, 26], [16, 46], [36, 18], [26, 18], [32, 2]], 'magic', true, 0.2),
    ln([[4, 14], [10, 14]], 2, 'dark'),
    ln([[38, 34], [44, 34]], 2, 'dark'),
  ],
  d_drill: [
    ...[10, 24, 38].map((x) => ln([[x, 44], [x, 14]], 2.6, 'wood')),
    ...[10, 24, 38].map((x) => sh([[x - 3, 14], [x, 4], [x + 3, 14]], 'steel', true, 0.2)),
    box(4, 30, 40, 4, 'red'),
  ],
  d_disarm: [
    sh([[10, 40], [18, 30], [26, 36], [22, 44]], 'flesh', false, 0.5),
    ln([[22, 26], [40, 4]], 3, 'steel', true),
    ln([[18, 22], [26, 30]], 3, 'dark'),
    ln(arc(30, 30, 10, 8, -PI / 3, PI / 2), 1.6, 'magic', true),
  ],
  d_trip: [
    ln([[2, 30], [46, 30]], 1.8, 'bone', true),
    dot(6, 30, 3, 'wood'),
    dot(42, 30, 3, 'wood'),
    sh([[18, 10], [28, 10], [36, 26], [24, 28]], 'dark', false, 0.5),
    sh([[10, 36], [38, 36], [38, 42], [10, 42]], 'wood', false, 0.4),
  ],
  d_field_dressing: [
    sh([[6, 16], [42, 10], [44, 30], [8, 36]], 'bone', false, 0.5),
    box(20, 16, 8, 16, 'red', true),
    box(16, 20, 16, 8, 'red', true),
  ],
  d_second_wind: [
    ln(arc(20, 24, 14, 14, -PI / 2, PI * 1.1), 3, 'blue', true),
    ln(arc(28, 22, 8, 8, PI / 2, PI * 2.2), 2.4, 'blue'),
    ln([[30, 38], [46, 38]], 2.4, 'blue', true),
  ],
  d_pincer: [
    sh([[6, 6], [22, 22], [18, 26], [4, 12]], 'red', false, 0.5),
    sh([[42, 6], [26, 22], [30, 26], [44, 12]], 'red', false, 0.5),
    dot(24, 34, 7, 'dark', true),
  ],
  d_dirty_trick: [
    sh([[8, 30], [18, 22], [28, 26], [26, 36], [12, 38]], 'flesh', false, 0.5),
    ...[[30, 14], [36, 10], [40, 18], [34, 20], [42, 26]].map(([x, y]) => dot(x!, y!, 1.8, 'wood', true)),
  ],
  d_overwatch: [
    box(14, 14, 20, 32, 'dark'),
    sh([[10, 14], [24, 2], [38, 14]], 'red', false, 0.3),
    oval(24, 24, 6, 4, 'bone', true),
    dot(24, 24, 2, 'dark'),
  ],
  d_precise_strike: [
    oval(24, 24, 16, 16, 'bone', true),
    oval(24, 24, 10, 10, 'red'),
    oval(24, 24, 4, 4, 'bone', true),
    ln([[46, 2], [26, 22]], 2.4, 'wood'),
  ],
  d_lure: [
    ln([[24, 2], [24, 26]], 1.4, 'bone', true),
    ln(arc(24, 30, 8, 10, 0, PI), 2.6, 'steel'),
    ln([[32, 30], [32, 24]], 2.6, 'steel'),
    oval(24, 20, 5, 6, 'red', true),
  ],
  d_shove: [
    sh([[4, 20], [26, 16], [30, 30], [6, 32]], 'flesh', false, 0.5),
    ...[12, 20, 28].map((y) => ln([[34, y], [44, y]], 2.4, 'dark', true)),
  ],
  d_war_cry: [
    sh([[6, 14], [22, 10], [26, 22], [20, 34], [8, 30]], 'flesh', false, 0.5),
    oval(18, 24, 4, 5, 'dark'),
    ln(arc(26, 24, 8, 12, -PI / 3, PI / 3), 2.4, 'magic', true),
    ln(arc(26, 24, 16, 20, -PI / 3, PI / 3), 2.4, 'magic', true),
  ],
  d_scout_ahead: [
    sh([[4, 40], [24, 8], [44, 40]], 'green', false, 0.4),
    ln([[24, 8], [24, 0]], 1.6, 'wood'),
    sh([[24, 0], [34, 3], [24, 6]], 'red', true, 0.2),
    ln([[12, 40], [18, 30], [26, 32], [30, 22]], 1.6, 'bone', true),
  ],
  d_patience: [
    sh([[10, 4], [38, 4], [26, 24], [38, 44], [10, 44], [22, 24]], 'wood', false, 0.3),
    sh([[14, 8], [34, 8], [24, 20]], 'magic', true, 0.3),
    sh([[18, 40], [30, 40], [24, 32]], 'magic', true, 0.3),
  ],
  d_rally: [
    ln([[10, 46], [10, 4]], 3, 'wood'),
    sh([[12, 4], [42, 10], [34, 18], [42, 26], [12, 26]], 'red', false, 0.4),
    sh(star(24, 15, 5, 2, 5), 'gold', true, 0.3),
  ],
  d_sweep: [
    ln(arc(24, 30, 20, 18, PI * 1.05, PI * 1.95, 16), 3.6, 'steel', true),
    ln([[24, 30], [24, 46]], 3.2, 'wood'),
    ...[10, 18, 30, 38].map((x) => ln([[x, 6], [x + 2, 2]], 1.6, 'dark')),
  ],
  d_pin_down: [
    sh([[6, 34], [42, 34], [42, 42], [6, 42]], 'wood', false, 0.4),
    ...[12, 24, 36].map((x) => ln([[x, 8], [x, 36]], 2.4, 'steel', true)),
    ...[12, 24, 36].map((x) => box(x - 3, 6, 6, 4, 'dark')),
  ],
  d_bait: [
    ln([[6, 44], [36, 6]], 2, 'wood'),
    ln([[36, 6], [40, 30]], 1.2, 'bone', true),
    sh([[34, 30], [46, 30], [44, 40], [36, 40]], 'flesh', false, 0.5),
    dot(40, 35, 1.6, 'red', true),
  ],
  d_ruthless: [
    sh([[10, 10], [38, 10], [36, 30], [24, 42], [12, 30]], 'dark', false, 0.5),
    sh([[16, 18], [22, 22], [16, 24]], 'red', true, 0.2),
    sh([[32, 18], [26, 22], [32, 24]], 'red', true, 0.2),
    ln([[18, 32], [30, 32]], 1.6, 'bone', true),
  ],
  d_wear_down: [
    sh([[4, 30], [44, 30], [44, 44], [4, 44]], 'dark', false, 0.3),
    ...[12, 22, 32].map((x) => sh([[x, 30], [x + 6, 22], [x + 10, 30]], 'steel', true, 0.3)),
    ln([[24, 4], [24, 16]], 2.4, 'magic', true),
  ],
  d_last_stand: [
    ln([[24, 46], [24, 14]], 3.2, 'wood'),
    sh([[14, 4], [34, 4], [32, 16], [16, 16]], 'steel', true, 0.4),
    ln([[8, 46], [40, 46]], 3, 'dark'),
    ln([[12, 40], [16, 34]], 2, 'red'),
    ln([[36, 40], [32, 34]], 2, 'red'),
  ],

  // ---------- Spells ----------
  d_fire_bolt: [
    sh([[4, 44], [30, 18], [36, 24]], 'red', false, 0.4),
    sh([[28, 6], [46, 2], [42, 20], [30, 26], [24, 16]], 'red', false, 0.6),
    sh([[32, 10], [40, 8], [38, 16], [32, 18]], 'magic', true, 0.6),
  ],
  d_ice_lance: [
    sh([[4, 44], [34, 6], [44, 4], [42, 14]], 'blue', false, 0.2),
    ln([[14, 34], [34, 12]], 1.6, 'bone', true),
    ...[[10, 22], [26, 40]].map(([x, y]) => sh(star(x!, y!, 5, 1.6, 3), 'bone', true, 0.2)),
  ],
  d_frost_bind: [
    sh(star(24, 24, 20, 6, 6), 'blue', false, 0.3),
    sh(star(24, 24, 9, 3, 6, 0), 'bone', true, 0.3),
  ],
  d_hex: [
    sh(star(24, 24, 20, 8, 5, PI / 2), 'dark', false, 0.3),
    oval(24, 24, 7, 7, 'green', true),
    dot(24, 24, 2.6, 'dark'),
  ],
  d_arcane_ward: [
    ln(arc(24, 26, 20, 20, PI, 2 * PI, 16), 3, 'magic', true),
    ln(arc(24, 26, 14, 14, PI, 2 * PI, 16), 2, 'blue', true),
    sh([[16, 26], [32, 26], [32, 44], [16, 44]], 'flesh', false, 0.5),
    dot(24, 22, 4, 'flesh'),
  ],
  d_empower: [
    sh([[14, 46], [14, 28], [8, 22], [14, 12], [22, 18], [30, 10], [38, 18], [34, 28], [34, 46]], 'flesh', false, 0.5),
    ...rays(24, 10, 10, 16, 5, 'magic', 2, -PI),
  ],
  d_fireball: [
    oval(26, 28, 16, 15, 'red'),
    oval(28, 30, 9, 8, 'magic', true),
    sh([[10, 28], [2, 8], [16, 18]], 'red', false, 0.4),
    sh([[18, 14], [16, 2], [26, 12]], 'red', false, 0.4),
  ],
  d_mind_spike: [
    oval(24, 30, 16, 14, 'flesh'),
    sh([[20, 2], [28, 2], [24, 26]], 'magic', true, 0.2),
    ln([[16, 30], [12, 36]], 1.6, 'dark'),
    ln([[32, 30], [36, 36]], 1.6, 'dark'),
  ],
  d_soul_siphon: [
    sh([[6, 30], [18, 26], [22, 36], [10, 42]], 'bone', false, 0.5),
    ln([[18, 28], [26, 18], [34, 22], [40, 10]], 3, 'green', true),
    oval(40, 8, 5, 5, 'green'),
  ],
  d_focus: [
    oval(24, 24, 18, 10, 'bone'),
    oval(24, 24, 8, 8, 'blue'),
    oval(24, 24, 3, 3, 'dark', true),
    ...rays(24, 24, 20, 24, 4, 'magic', 2, PI / 4),
  ],
  d_clarity: [
    sh([[24, 2], [40, 18], [24, 46], [8, 18]], 'blue', false, 0.3),
    sh([[24, 6], [32, 18], [24, 30], [18, 18]], 'bone', true, 0.3),
  ],
  d_stoneskin: [
    sh([[8, 10], [40, 8], [44, 30], [30, 44], [10, 40], [4, 24]], 'dark', false, 0.5),
    ln([[12, 20], [22, 24], [26, 34]], 1.6, 'steel', true),
    ln([[30, 14], [34, 26], [40, 30]], 1.6, 'steel', true),
  ],
  d_lightning_arc: [
    sh([[10, 2], [22, 2], [16, 18], [28, 18], [12, 46], [16, 26], [6, 26]], 'magic', true, 0.2),
    ln(arc(32, 24, 12, 18, -PI / 2, PI / 2), 2, 'blue', true),
  ],
  d_curse_of_frailty: [
    sh([[12, 8], [36, 8], [38, 26], [30, 30], [30, 38], [18, 38], [18, 30], [10, 26]], 'bone', false, 0.6),
    dot(18, 20, 3.4, 'dark'),
    dot(30, 20, 3.4, 'dark'),
    ln([[24, 8], [20, 18], [26, 24]], 1.6, 'dark', true),
  ],
  d_mend_flesh: [
    sh([[24, 44], [6, 24], [8, 10], [18, 6], [24, 12], [30, 6], [40, 10], [42, 24]], 'red', false, 0.6),
    ln([[14, 18], [34, 30]], 1.8, 'magic', true),
    ...[18, 24, 30].map((x) => ln([[x - 2, 18 + (x - 14) * 0.6 - 4], [x + 2, 18 + (x - 14) * 0.6 + 4]], 1.4, 'magic', true)),
  ],
  d_shadow_veil: [
    sh([[6, 10], [42, 10], [40, 44], [30, 34], [24, 44], [18, 34], [8, 44]], 'dark', false, 0.5),
    oval(18, 22, 3, 2, 'magic', true),
    oval(30, 22, 3, 2, 'magic', true),
  ],
  d_acid_splash: [
    oval(24, 30, 14, 10, 'green'),
    dot(10, 14, 3, 'green', true),
    dot(36, 10, 3.6, 'green', true),
    dot(40, 22, 2.4, 'green', true),
    dot(22, 26, 3, 'bone', true),
  ],
  d_arcane_surge: [
    ln([[4, 40], [14, 30], [20, 36], [30, 20], [36, 26], [44, 6]], 3.2, 'magic', true),
    sh([[38, 4], [46, 2], [44, 12]], 'magic', false, 0.2),
    ...[8, 20, 32].map((x) => dot(x, 44, 2, 'blue')),
  ],
  d_blink: [
    oval(12, 26, 7, 10, 'blue'),
    oval(36, 22, 7, 10, 'magic', true),
    ...[18, 24, 30].map((x, i) => dot(x, 25 - i, 1.6, 'blue', true)),
  ],
  d_mana_tap: [
    sh([[18, 4], [30, 4], [30, 12], [20, 18], [20, 28], [12, 28], [12, 12]], 'steel', false, 0.3),
    sh([[16, 32], [20, 40], [16, 46], [12, 40]], 'blue', true, 0.6),
    oval(32, 40, 12, 5, 'blue'),
  ],
  d_starfall: [
    sh(star(14, 12, 8, 3, 5), 'magic', true, 0.3),
    sh(star(34, 20, 6, 2.4, 5), 'magic', false, 0.3),
    sh(star(22, 36, 7, 2.6, 5), 'magic', true, 0.3),
    ln([[38, 2], [34, 14]], 1.6, 'blue', true),
    ln([[30, 24], [26, 30]], 1.6, 'blue', true),
  ],
  d_slow: [
    oval(26, 28, 14, 12, 'green'),
    ln(arc(26, 28, 8, 7, 0, PI * 1.6), 2, 'bone', true),
    sh([[4, 40], [12, 30], [18, 38], [18, 42], [4, 42]], 'flesh', false, 0.5),
  ],
  d_bloodfire: [
    sh([[24, 46], [12, 34], [14, 20], [20, 26], [22, 8], [30, 20], [34, 14], [36, 34]], 'red', false, 0.6),
    sh([[24, 42], [18, 34], [24, 26], [30, 34]], 'dark', true, 0.6),
  ],
  d_witch_sight: [
    sh([[2, 24], [24, 10], [46, 24], [24, 38]], 'bone', false, 0.6),
    oval(24, 24, 8, 8, 'green'),
    sh([[22, 18], [26, 18], [25, 30], [23, 30]], 'dark', true, 0.2),
  ],
  d_void_grasp: [
    oval(24, 24, 18, 18, 'dark'),
    ...[[10, 10], [38, 10], [38, 38], [10, 38]].map(([x, y]) => ln([[24, 24], [x!, y!]], 2.4, 'magic', true)),
    oval(24, 24, 6, 6, 'blue', true),
  ],
  d_ember_shield: [
    sh([[10, 6], [38, 6], [36, 28], [24, 44], [12, 28]], 'red', false, 0.5),
    sh([[24, 34], [18, 26], [22, 14], [26, 20], [30, 26]], 'magic', true, 0.5),
  ],
  d_thunderclap: [
    oval(14, 26, 10, 12, 'flesh'),
    oval(34, 26, 10, 12, 'flesh'),
    ...rays(24, 26, 8, 20, 6, 'magic', 2, -PI / 2),
  ],
  d_glyph_of_ruin: [
    oval(24, 24, 20, 20, 'dark'),
    ln([[14, 12], [34, 36]], 2.4, 'red', true),
    ln([[34, 12], [14, 36]], 2.4, 'red', true),
    ln(arc(24, 24, 14, 14, 0, 2 * PI, 20), 1.4, 'red', true),
  ],
  d_death_knell: [
    sh([[16, 10], [32, 10], [36, 34], [12, 34]], 'dark', false, 0.5),
    box(10, 32, 28, 5, 'dark'),
    dot(24, 40, 3, 'bone', true),
    ln([[24, 10], [24, 4]], 2.4, 'bone', true),
  ],
  d_arcane_mastery: [
    sh([[6, 34], [42, 34], [40, 44], [8, 44]], 'blue', false, 0.4),
    sh([[10, 30], [38, 30], [38, 34], [10, 34]], 'bone', true, 0.4),
    sh(star(24, 16, 12, 5, 6), 'magic', true, 0.3),
  ],

  // ---------- Prayers ----------
  d_blessed_touch: [
    sh([[10, 44], [10, 22], [16, 10], [22, 22], [24, 8], [30, 22], [36, 12], [38, 44]], 'flesh', false, 0.5),
    ...rays(24, 30, 18, 24, 5, 'magic', 2, PI),
  ],
  d_greater_healing: [
    box(18, 4, 12, 40, 'bone'),
    box(4, 18, 40, 12, 'bone'),
    box(21, 7, 6, 34, 'red', true),
    box(7, 21, 34, 6, 'red', true),
  ],
  d_smite: [
    sh([[2, 2], [46, 2], [36, 10], [12, 10]], 'bone', false, 0.6),
    sh([[22, 8], [30, 8], [24, 24], [32, 24], [18, 46], [22, 28], [14, 28]], 'magic', true, 0.2),
  ],
  d_holy_fire: [
    sh([[24, 46], [10, 32], [16, 14], [22, 22], [24, 4], [30, 20], [36, 14], [38, 32]], 'magic', false, 0.6),
    box(22, 20, 4, 20, 'bone', true),
    box(17, 26, 14, 4, 'bone', true),
  ],
  d_divine_shield: [
    sh([[8, 6], [40, 6], [38, 28], [24, 46], [10, 28]], 'bone', false, 0.5),
    ...rays(24, 22, 6, 12, 8, 'magic', 2),
    dot(24, 22, 4, 'gold'),
  ],
  d_righteous_fury: [
    ln([[24, 46], [24, 10]], 3.4, 'steel', true),
    box(14, 32, 20, 4, 'gold'),
    sh([[12, 4], [24, 14], [36, 4], [34, 18], [14, 18]], 'red', false, 0.5),
  ],
  d_sanctuary: [
    sh([[8, 22], [24, 6], [40, 22]], 'red', false, 0.3),
    box(12, 22, 24, 22, 'bone'),
    sh([[20, 44], [20, 32], [24, 28], [28, 32], [28, 44]], 'wood', true, 0.3),
    ln([[24, 6], [24, 0]], 1.6, 'gold'),
  ],
  d_judgment: [
    ln([[24, 46], [24, 8]], 2.4, 'gold'),
    ln([[8, 12], [40, 12]], 2.4, 'gold'),
    sh([[4, 24], [12, 24], [8, 14]], 'gold', true, 0.3),
    sh([[36, 24], [44, 24], [40, 14]], 'gold', true, 0.3),
    oval(24, 6, 5, 4, 'bone', true),
  ],
  d_condemn: [
    sh([[8, 4], [40, 4], [40, 40], [8, 40]], 'dark', false, 0.4),
    ...[16, 24, 32].map((x) => ln([[x, 4], [x, 40]], 2.4, 'steel', true)),
    ln([[8, 22], [40, 22]], 2.4, 'steel'),
  ],
  d_vigil: [
    box(18, 18, 12, 26, 'bone'),
    sh([[24, 4], [30, 12], [24, 18], [18, 12]], 'magic', true, 0.5),
    oval(24, 44, 14, 3, 'gold'),
  ],
  d_benediction: [
    sh([[14, 46], [14, 24], [18, 8], [24, 22], [30, 8], [34, 24], [34, 46]], 'flesh', false, 0.5),
    ln(arc(24, 10, 14, 6, PI, 2 * PI), 2.4, 'magic', true),
  ],
  d_last_rites: [
    box(8, 26, 32, 18, 'wood'),
    box(22, 4, 4, 22, 'gold', true),
    box(15, 10, 18, 4, 'gold', true),
  ],
  d_harvest_of_souls: [
    ln(arc(22, 22, 18, 18, -PI, -PI / 6), 3.2, 'steel', true),
    ln([[22, 22], [30, 46]], 3, 'wood'),
    ...[[10, 34], [38, 30], [16, 42]].map(([x, y]) => oval(x!, y!, 3, 4, 'bone', true)),
  ],
  d_devotion: [
    sh([[14, 46], [16, 24], [22, 8], [26, 8], [32, 24], [34, 46]], 'flesh', false, 0.5),
    ln([[24, 10], [24, 40]], 1.4, 'dark', true),
    oval(24, 4, 10, 3, 'magic', true),
  ],
  d_serenity: [
    oval(24, 30, 20, 10, 'blue'),
    ln(arc(24, 30, 12, 4, 0, 2 * PI, 16), 1.4, 'bone', true),
    sh([[22, 4], [26, 4], [28, 14], [24, 22], [20, 14]], 'bone', true, 0.6),
  ],
  d_faith_of_steel: [
    sh([[10, 6], [38, 6], [36, 30], [24, 44], [12, 30]], 'steel', false, 0.5),
    box(22, 12, 4, 24, 'gold', true),
    box(16, 18, 16, 4, 'gold', true),
  ],
  d_radiance: [
    oval(24, 24, 9, 9, 'magic'),
    ...rays(24, 24, 12, 22, 12, 'magic', 2.2),
  ],
  d_purge: [
    sh([[14, 4], [34, 4], [38, 46], [10, 46]], 'bone', false, 0.4),
    ...[14, 22, 30, 38].map((y) => ln([[16, y], [32, y]], 1.4, 'dark', true)),
    ln([[30, 30], [44, 46]], 3, 'red'),
  ],
  d_mercy: [
    sh([[24, 44], [8, 28], [10, 14], [24, 22], [38, 14], [40, 28]], 'bone', false, 0.6),
    sh([[24, 22], [24, 8], [30, 6]], 'green', true, 0.4),
    oval(32, 8, 4, 2.6, 'green', true),
  ],
  d_consecrate: [
    oval(24, 38, 20, 6, 'bone'),
    ln(arc(24, 38, 14, 4, 0, 2 * PI, 16), 1.6, 'magic', true),
    box(22, 6, 4, 26, 'gold'),
    box(16, 12, 16, 4, 'gold'),
  ],
  d_guardian_angel: [
    sh([[24, 20], [6, 8], [2, 22], [12, 32]], 'bone', true, 0.6),
    sh([[24, 20], [42, 8], [46, 22], [36, 32]], 'bone', true, 0.6),
    sh([[18, 20], [30, 20], [32, 44], [16, 44]], 'blue', false, 0.5),
    oval(24, 14, 5, 5, 'flesh'),
    oval(24, 6, 6, 2, 'magic', true),
  ],
  d_litany: [
    ln([[6, 14], [42, 14]], 1.4, 'dark'),
    ln([[6, 22], [42, 22]], 1.4, 'dark'),
    ln([[6, 30], [42, 30]], 1.4, 'dark'),
    ...[[12, 22], [22, 14], [32, 30]].map(([x, y]) => oval(x!, y!, 3.4, 2.6, 'gold', true)),
    sh([[6, 38], [42, 38], [42, 44], [6, 44]], 'red', false, 0.3),
  ],
  d_rebuke: [
    sh([[8, 30], [8, 14], [14, 14], [14, 8], [20, 8], [20, 6], [28, 6], [34, 20], [34, 30], [22, 40], [10, 38]], 'flesh', false, 0.5),
    ...[[40, 10], [44, 22], [40, 34]].map(([x, y]) => ln([[x! - 4, y!], [x!, y!]], 2.4, 'magic', true)),
  ],
  d_anoint: [
    sh([[14, 4], [30, 4], [38, 16], [22, 20]], 'gold', false, 0.5),
    sh([[22, 20], [26, 28], [22, 32], [18, 28]], 'magic', true, 0.6),
    oval(22, 42, 14, 4, 'flesh'),
  ],
  d_penance: [
    sh([[10, 30], [24, 18], [38, 30], [38, 44], [10, 44]], 'dark', false, 0.5),
    ln([[16, 4], [16, 24]], 1.6, 'steel'),
    ln([[32, 4], [32, 24]], 1.6, 'steel'),
    dot(24, 34, 3, 'red', true),
  ],
  d_pilgrims_prayer: [
    ln([[14, 46], [20, 4]], 3, 'wood'),
    sh([[22, 6], [30, 2], [32, 12], [24, 14]], 'bone', true, 0.6),
    sh([[26, 26], [42, 24], [40, 40], [28, 42]], 'wood', false, 0.5),
    ln([[28, 30], [40, 28]], 1.4, 'dark', true),
  ],
  d_holy_chant: [
    oval(14, 36, 6, 5, 'gold'),
    oval(32, 32, 6, 5, 'gold'),
    ln([[19, 36], [19, 8], [37, 4], [37, 32]], 2.4, 'gold'),
    sh([[19, 8], [37, 4], [37, 10], [19, 14]], 'magic', true, 0.3),
  ],
  d_banish: [
    oval(24, 24, 20, 20, 'magic'),
    oval(24, 24, 13, 13, 'dark'),
    sh([[16, 30], [24, 14], [32, 30]], 'bone', true, 0.3),
    ln([[24, 32], [24, 44]], 2.4, 'bone', true),
  ],
  d_martyrdom: [
    sh([[24, 44], [6, 24], [10, 10], [24, 16], [38, 10], [42, 24]], 'red', false, 0.6),
    box(22, 4, 4, 38, 'bone', true),
    box(14, 14, 20, 4, 'bone', true),
  ],
  d_beacon: [
    sh([[16, 46], [20, 18], [28, 18], [32, 46]], 'bone', false, 0.3),
    box(14, 12, 20, 8, 'dark'),
    oval(24, 8, 6, 5, 'magic', true),
    ...rays(24, 8, 9, 14, 5, 'magic', 2, PI),
  ],
};
