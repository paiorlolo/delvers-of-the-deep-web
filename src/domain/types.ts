// Tipos del dominio. Sin dependencias de UI ni de navegador.

export const ATTRIBUTES = ['attack', 'skill', 'magic', 'holiness'] as const;
export type Attribute = (typeof ATTRIBUTES)[number];

/** Un atributo: Potential Hits (N) y Accuracy (0–100, múltiplos de 5). */
export interface Stat {
  n: number;
  accuracy: number;
}

export type StatBlock = Record<Attribute, Stat>;

export type HeroClass = 'warrior' | 'rogue' | 'mage' | 'cleric';
export type AttachmentType = 'item' | 'tactic' | 'spell' | 'prayer';
/**
 * Lo que puede ocupar un slot de un Hero: un Attachment de mazo, una Curse que recibió o un
 * Treasure que se equipó (GAME_RULES: Exploration). Curses y Treasures no salen de los mazos.
 */
export type SlotType = AttachmentType | 'curse' | 'treasure';
export type Side = 'hero' | 'monster';

// ---------- Definiciones estáticas (contenido) ----------

export interface HeroDef {
  id: string;
  name: string;
  heroClass: HeroClass;
  maxHp: number;
  stats: StatBlock;
  startingAttachment: string;
  /** ID de su habilidad pasiva propia. */
  passive: string;
  provisional: boolean;
}

export interface MonsterDef {
  id: string;
  name: string;
  /** Clave de arte para el retrato generado por código. */
  art: string;
  maxHp: number;
  stats: StatBlock;
  xp: number;
  passive: string;
  provisional: boolean;
}

/**
 * Dados de color del diseño original, convertidos a Checks + Accuracy (Rodrigo, 2026-12-17):
 * cada dado suma un intento y la Accuracy pasa a ser el promedio ponderado, redondeado a 5 %.
 */
export type DiceColor = 'green' | 'blue' | 'red';
export const DICE_ACCURACY: Record<DiceColor, number> = { green: 30, blue: 50, red: 70 };

/** Dados extra de una pasiva. */
export interface DiceModifierDef {
  /** Ausente = cualquier atributo. */
  attribute?: Attribute;
  color: DiceColor;
  /** Dados fijos, o por cada unidad de `per`. */
  count: number;
  /** missingHp: HP perdido del que recibe; items: Items equipados del portador; otherMages: otros Mages vivos de su bando. */
  per?: 'missingHp' | 'items' | 'otherMages';
  /** self: el portador; others: los demás aliados vivos; all: todo su bando, incluido él. */
  scope: 'self' | 'others' | 'all';
  /** alone: solo si el portador es el único vivo de su bando. */
  condition?: 'alone';
}

/** Condición sobre el objetivo de un Check. */
export type TargetCondition = 'damaged' | 'hasStatus';

/** Modifier de Check. `attribute` ausente = cualquier atributo. */
export interface CheckModifierDef {
  attribute?: Attribute;
  field: keyof Stat;
  value: number;
}

/**
 * Habilidad pasiva propia de un Hero o Monster (DESIGN_DECISIONS 2026-12-15).
 * Se compone de piezas declarativas del motor; ninguna es obligatoria.
 */
export interface PassiveDef {
  id: string;
  name: string;
  text: string;
  /** Clave del icono único (ART_DIRECTION: iconos únicos). */
  icon: string;
  /** Modifica los Checks dirigidos a esta unidad. */
  incoming?: CheckModifierDef[];
  /** Modifica los Checks propios si el objetivo cumple la condición. */
  outgoing?: (CheckModifierDef & { condition: TargetCondition })[];
  /** Modifica los Stats de los demás aliados vivos mientras esta unidad viva. */
  aura?: (CheckModifierDef & { attribute: Attribute })[];
  triggers?: TriggerDef[];
  /** Dados de color extra (convertidos a N + Accuracy). */
  dice?: DiceModifierDef[];
  /** +Max HP a los demás Heroes de su bando mientras viva. */
  allyMaxHp?: number;
  /** Daño de su Attack: por éxito (por defecto 1), + su HP perdido por éxito, + extra con al menos 1 éxito. */
  attackDamage?: { perHit?: number; perHitMissingHp?: boolean; bonusIfHit?: number };
  /** Máximo de daño que recibe de cada Attack de un Monster. */
  monsterAttackCap?: number;
  /** Al morir, Check propio contra Target Number: con éxito no muere y recupera todo su HP. */
  cheatDeath?: { attribute: Attribute; tn: number };
  /** Cuando un aliado hace un Check de ese atributo, suma su propio Check de ese atributo. */
  assist?: Attribute;
  /** Se activa antes que el primer Monster en cada ronda. */
  actsFirst?: boolean;
  /** Si en su activación usa un Spell, puede hacer una acción más en la ronda. */
  extraActionAfterSpell?: boolean;
  /** Cuando un aliado (o él) recibe daño: Check propio contra TN; con éxito, recibe `reduce` menos. */
  wardAllies?: { attribute: Attribute; tn: number; reduce: number };
  /** Cuando un Monster daña a un aliado, su próximo Attack tira el doble de N. */
  vengeance?: boolean;
  /** El jugador elige en qué orden actúan los Monsters. */
  ordersMonsters?: boolean;
  /**
   * Habilidad sin implementar: el texto queda como referencia del diseño original y esta
   * nota explica qué falta (Rodrigo, 2026-12-17: se resolverá más adelante).
   */
  unimplemented?: string;
  provisional: boolean;
}

/** Modifier pasivo sobre un Stat del portador. */
export interface StatModifierDef {
  attribute: Attribute;
  field: keyof Stat;
  value: number;
}

/** Selector de objetivo de una activación. */
export type TargetKind = 'enemy' | 'ally' | 'none';

/**
 * Acción declarativa. Cada `kind` tiene un handler registrado en engine/actions.ts:
 * agregar un efecto nuevo es agregar un handler, no tocar el motor.
 */
export type ActionDef =
  | { kind: 'damagePerHit'; perHit: number }
  | { kind: 'healPerHit'; perHit: number }
  | { kind: 'applyStatus'; minHits: number; status: StatusDef }
  | { kind: 'healBearer'; amount: number }
  | { kind: 'healLowestAlly'; amount: number };

/** Estado aplicado a una unidad (p. ej. Marked). Duración: por ahora solo el combate. */
export interface StatusDef {
  id: string;
  name: string;
  duration: 'combat';
  /** Modifier aplicado a todo Check que tenga a esta unidad como objetivo. */
  incomingCheckModifier?: { field: keyof Stat; value: number };
  /** Multiplica la N de su próximo Attack; el estado se consume al atacar. */
  nextAttackMultiplier?: number;
}

export interface ActivationDef {
  check: Attribute;
  target: TargetKind;
  actions: ActionDef[];
}

/** Reacción a un Event del dominio (sinergias). */
export interface TriggerDef {
  on: DomainEvent['type'];
  /** Filtro sobre el Event. */
  filter?: { side?: Side };
  actions: ActionDef[];
}

export interface AttachmentDef {
  id: string;
  name: string;
  type: SlotType;
  text: string;
  /** Clave del icono único; también define su ilustración. */
  icon: string;
  /** Requisito por tipo (Spell: Magic N ≥ 1; Prayer: Holiness N ≥ 1). */
  requirement?: { attribute: Attribute; minN: number };
  passives?: StatModifierDef[];
  activation?: ActivationDef;
  triggers?: TriggerDef[];
  /** Max HP que suma (o resta) mientras está equipado (p. ej. una Curse). */
  maxHp?: number;
  provisional: boolean;
}

// ---------- Instancias runtime ----------

export interface StatusInstance {
  def: StatusDef;
  sourceUid: string;
  sourceAttachment: string;
}

export interface Unit {
  uid: string;
  defId: string;
  side: Side;
  name: string;
  /** Clase del Hero o clave de arte del Monster. */
  art: string;
  maxHp: number;
  hp: number;
  base: StatBlock;
  attachments: string[];
  passive: string;
  statuses: StatusInstance[];
  xp: number;
  /** Max HP sumado por pasivas de aliados (p. ej. +1 HP a los demás). */
  hpBonus?: number;
  /** Modifiers negativos de Traps que duran hasta volver al Inn. */
  penalties?: StatModifierDef[];
  /** Entrapment (Cryptmaster Event): no puede actuar ni ser atacado durante el combate. */
  sidelined?: boolean;
  /** Dados de color extra en todas sus tiradas (p. ej. Dragon's Strength). */
  bonusDice?: { color: DiceColor; count: number; source: string }[];
}

// ---------- Events ----------

export interface CheckResult {
  actorUid: string;
  attribute: Attribute;
  n: number;
  accuracy: number;
  /** Tirada d100 de cada intento; éxito si roll <= accuracy. */
  rolls: number[];
  hits: number;
}

export type DomainEvent =
  | { type: 'roundStarted'; round: number }
  | { type: 'checkRolled'; check: CheckResult; targetUid?: string; source: string }
  | { type: 'damageDealt'; sourceUid: string; targetUid: string; amount: number }
  | { type: 'healed'; sourceUid: string; targetUid: string; amount: number }
  | { type: 'statusApplied'; targetUid: string; statusId: string }
  | { type: 'unitDied'; uid: string; side: Side }
  | { type: 'xpGained'; amount: number; fromUid: string }
  | { type: 'attachmentsLost'; uid: string; attachments: string[] }
  | { type: 'maxHpChanged'; uid: string; delta: number }
  | { type: 'deathAverted'; uid: string; source: string }
  | { type: 'damagePrevented'; uid: string; amount: number; source: string }
  | { type: 'combatEnded'; outcome: 'victory' | 'defeat' }
  /** Un Cryptmaster Event actúa en el combate (para el registro). */
  | { type: 'cmTriggered'; event: string; text: string; uid?: string }
  /** Aparece una unidad nueva en el combate (p. ej. un Hero levantado como Monster). */
  | { type: 'unitSpawned'; unit: Unit };

// ---------- Traps, Curses y Treasures (contenido de prueba, 2026-12-18) ----------
// Se resuelven dentro de cada Crypt (domain/crypt.ts).

/** Penalidad oculta de una Trap, aplicada si la Party no alcanza el Target Number. */
export type TrapPenaltyDef =
  /** Daño a cada participante o a toda la Party. */
  | { kind: 'damage'; amount: number; to: 'participants' | 'party' }
  /** Modifier negativo a cada participante hasta volver al Inn. */
  | { kind: 'statPenalty'; attribute: Attribute; field: keyof Stat; value: number }
  | { kind: 'loseTime'; amount: number }
  | { kind: 'loseXp'; amount: number };

export interface TrapDef {
  id: string;
  name: string;
  /** Clave del emblema (ilustración de la carta). */
  icon: string;
  /** Texto visible antes del Check. */
  text: string;
  attribute: Attribute;
  /** Cantidad de participantes (exacta o máxima: pendiente en OPEN_QUESTIONS). */
  participants: number;
  /** Restricción de clase opcional. */
  restriction?: { only?: HeroClass[]; exclude?: HeroClass[] };
  /** Target Number: la suma de éxitos de los participantes debe alcanzarlo. */
  tn: number;
  /** Penalidad oculta hasta después del Check (GAME_RULES). */
  penalty: TrapPenaltyDef[];
  penaltyText: string;
  xp: number;
  provisional: boolean;
}

export interface CurseDef {
  id: string;
  name: string;
  icon: string;
  text: string;
  /** Target Number del Holiness Check de toda la Party. */
  tn: number;
  xp: number;
  /** Efecto negativo mientras ocupa un slot del Hero. */
  passives?: StatModifierDef[];
  /** Max HP perdido mientras la lleva. */
  maxHp?: number;
  provisional: boolean;
}

export interface TreasureDef {
  id: string;
  name: string;
  icon: string;
  text: string;
  /** XP al canjearlo (Bank), en la Crypt o en el Inn. */
  xp: number;
  /** Efecto mientras está equipado (Rodrigo, 2026-12-18). */
  passives?: StatModifierDef[];
  triggers?: TriggerDef[];
  provisional: boolean;
}
