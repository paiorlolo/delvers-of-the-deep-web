// Paleta UPA: pocos tonos planos. Cada tono tiene fill, shade e ink:
// el contorno es un tono muy oscuro de la misma gama, nunca negro puro.

export interface Hue {
  fill: string;
  shade: string;
  light: string;
  ink: string;
}

export const HUES = {
  yellow: { fill: '#e8b631', shade: '#c48f1c', light: '#f6dc8a', ink: '#4a3508' },
  green: { fill: '#6fa35a', shade: '#4f8040', light: '#b9d6a3', ink: '#1f3a17' },
  red: { fill: '#d4533b', shade: '#a93a27', light: '#f0a891', ink: '#4a1409' },
  blue: { fill: '#4a78b5', shade: '#335a8f', light: '#a9c3e6', ink: '#13264a' },
  bone: { fill: '#e6dcc0', shade: '#c4b68f', light: '#f6f0de', ink: '#4a4230' },
  ghoul: { fill: '#8a9a7b', shade: '#66765a', light: '#c2cdb2', ink: '#24301d' },
  rat: { fill: '#8c6f5a', shade: '#6a5040', light: '#c9ad97', ink: '#2e1f15' },
  skin: { fill: '#f0c9a0', shade: '#d9a77a', light: '#fae2c8', ink: '#4a2c14' },
  steel: { fill: '#c9cfd4', shade: '#9aa3ab', light: '#eef1f3', ink: '#2c3338' },
  /** Marco de todas las cartas de Monster (DESIGN_DECISIONS 2026-12-15). */
  grey: { fill: '#8f969b', shade: '#6b7277', light: '#c9cdd0', ink: '#2a2f33' },
  /** Bitácora: Trap violeta, Curse marrón, Treasure dorado (blockouts de cartas, ART_DIRECTION). */
  violet: { fill: '#8a64a8', shade: '#6a4885', light: '#cdb6df', ink: '#2c1a3b' },
  brown: { fill: '#9a6a43', shade: '#784f2e', light: '#d8b896', ink: '#33200f' },
  gold: { fill: '#d6a93a', shade: '#a98224', light: '#f0d998', ink: '#3f2e06' },
  /** Cryptmaster Events (2026-12-18): rojo sangre oscuro. */
  crimson: { fill: '#9c2f33', shade: '#74201f', light: '#e09a94', ink: '#2a0a0c' },
  slate: { fill: '#2e4047', shade: '#22323a', light: '#456068', ink: '#11191d' },
} satisfies Record<string, Hue>;

export type HueName = keyof typeof HUES;

/** Identidad visual: Warrior amarillo, Rogue verde, Mage rojo, Cleric azul. */
export const CLASS_HUE: Record<string, HueName> = {
  warrior: 'yellow',
  rogue: 'green',
  mage: 'red',
  cleric: 'blue',
};

/** Reversos de carta: Item amarillo, Tactic verde, Spell rojo, Prayer azul. */
export const ATTACHMENT_HUE: Record<string, HueName> = {
  item: 'yellow',
  tactic: 'green',
  spell: 'red',
  prayer: 'blue',
  curse: 'brown',
  treasure: 'gold',
};

/** Atributos alineados con la identidad de clase. */
export const ATTRIBUTE_HUE: Record<string, HueName> = {
  attack: 'yellow',
  skill: 'green',
  magic: 'red',
  holiness: 'blue',
};

export const PAPER = '#efe3c8';
export const PAPER_DARK = '#dccaa5';
export const INK = '#2b2420';

/** UPA clásico: fondo casi negro y acento pálido (ART_DIRECTION 2026-12-15). */
export const BG = '#15191c';
export const CREAM = '#f6f0de';

export function mix(a: string, b: string, t: number): string {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i]! - v) * t).toString(16).padStart(2, '0')).join('');
}

/** Tonos de una tarjeta: cuerpo oscuro de la gama, franja en el tono medio, texto pálido. */
export function cardTones(name: HueName) {
  const h = HUES[name];
  // Oscurecer el cuerpo hasta que el texto pálido tenga buen contraste (gamas claras como bone).
  let t = 0.55;
  while (luminance(mix(h.shade, h.ink, t)) > 0.07 && t < 0.95) t += 0.05;
  return { body: mix(h.shade, h.ink, t), band: h.fill, bandText: h.ink, text: CREAM, soft: h.light };
}

/** Luminancia relativa (WCAG) de un color #rrggbb. */
export function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}
