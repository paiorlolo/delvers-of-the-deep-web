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
