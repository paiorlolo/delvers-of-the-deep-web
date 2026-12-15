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
  /** Los Monsters también pueden tener Attachments (DESIGN_DECISIONS 2026-12-15). */
  attachments?: string[];
  provisional: boolean;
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
  type: AttachmentType;
  text: string;
  /** Clave del icono único; también define su ilustración. */
  icon: string;
  /** Requisito por tipo (Spell: Magic N ≥ 1; Prayer: Holiness N ≥ 1). */
  requirement?: { attribute: Attribute; minN: number };
  passives?: StatModifierDef[];
  activation?: ActivationDef;
  triggers?: TriggerDef[];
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
  | { type: 'combatEnded'; outcome: 'victory' | 'defeat' };
