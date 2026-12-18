// Traps, Curses y Treasures de prueba: 30 de cada uno (Rodrigo, 2026-12-18). PROVISIONAL, sin balance.
// Siguen los lineamientos de GAME_RULES (Exploration) y CONTENT_DESIGN:
//  - Trap: atributo, participantes, restricción de clase opcional, Target Number, penalidad oculta y XP.
//  - Curse: Target Number del Holiness Check de la Party, efecto negativo como Attachment y XP.
//  - Treasure: XP al canjearlo y efecto mientras está equipado (propuesta a confirmar).
// El texto de cada carta se deriva de sus datos, así que siempre coincide con el efecto.

import type {
  Attribute,
  CurseDef,
  HeroClass,
  Stat,
  StatModifierDef,
  TrapDef,
  TrapPenaltyDef,
  TreasureDef,
  TriggerDef,
} from '../domain/types';

const ATTR: Record<Attribute, string> = { attack: 'Attack', skill: 'Skill', magic: 'Magic', holiness: 'Holiness' };
const CLASS: Record<HeroClass, string> = { warrior: 'Warriors', rogue: 'Rogues', mage: 'Mages', cleric: 'Clerics' };
const ALL: Attribute[] = ['attack', 'skill', 'magic', 'holiness'];

const list = (parts: string[]) => (parts.length <= 1 ? parts.join('') : `${parts.slice(0, -1).join(', ')} y ${parts[parts.length - 1]}`);
const signed = (v: number) => (v > 0 ? `+${v}` : `−${Math.abs(v)}`);

/** "+1 Attack N", "−15% Accuracy de Skill"; si los cuatro atributos tienen el mismo cambio, se resume. */
function modsText(mods: StatModifierDef[]): string {
  const sameAll = (field: keyof Stat) => {
    const ms = mods.filter((m) => m.field === field);
    return ms.length === 4 && new Set(ms.map((m) => m.value)).size === 1 ? ms[0]!.value : undefined;
  };
  const parts: string[] = [];
  for (const field of ['n', 'accuracy'] as const) {
    const all = sameAll(field);
    if (all !== undefined) {
      parts.push(field === 'n' ? `${signed(all)} N en todos los atributos` : `${signed(all)}% Accuracy en todos los atributos`);
      continue;
    }
    for (const m of mods.filter((x) => x.field === field)) {
      parts.push(field === 'n' ? `${signed(m.value)} ${ATTR[m.attribute]} N` : `${signed(m.value)}% Accuracy de ${ATTR[m.attribute]}`);
    }
  }
  return list(parts);
}

const mod = (attribute: Attribute, field: keyof Stat, value: number): StatModifierDef => ({ attribute, field, value });
const n = (a: Attribute, v: number) => mod(a, 'n', v);
const acc = (a: Attribute, v: number) => mod(a, 'accuracy', v);
const everyN = (v: number) => ALL.map((a) => n(a, v));
const everyAcc = (v: number) => ALL.map((a) => acc(a, v));

// ---------- Traps ----------

const dmg = (amount: number, to: 'participants' | 'party' = 'participants'): TrapPenaltyDef => ({ kind: 'damage', amount, to });
const weaken = (attribute: Attribute, field: keyof Stat, value: number): TrapPenaltyDef => ({ kind: 'statPenalty', attribute, field, value });
const loseTime = (amount: number): TrapPenaltyDef => ({ kind: 'loseTime', amount });
const loseXp = (amount: number): TrapPenaltyDef => ({ kind: 'loseXp', amount });

function penaltyText(ps: TrapPenaltyDef[]): string {
  const parts = ps.map((p) => {
    switch (p.kind) {
      case 'damage':
        return p.to === 'party' ? `toda la Party recibe ${p.amount} de daño` : `cada participante recibe ${p.amount} de daño`;
      case 'statPenalty':
        return `cada participante tiene ${modsText([{ attribute: p.attribute, field: p.field, value: p.value }])} hasta volver al Inn`;
      case 'loseTime':
        return `la Party pierde ${p.amount} Time`;
      case 'loseXp':
        return `la Party pierde ${p.amount} XP`;
    }
  });
  const s = list(parts);
  return `Si fracasa, ${s}.`;
}

interface TrapSpec {
  attribute: Attribute;
  participants: number;
  tn: number;
  xp: number;
  penalty: TrapPenaltyDef[];
  only?: HeroClass[];
  exclude?: HeroClass[];
}

function trap(slug: string, name: string, spec: TrapSpec): TrapDef {
  const who = spec.participants === 1 ? '1 Hero' : `${spec.participants} Heroes`;
  const restr = spec.only ? ` (solo ${list(spec.only.map((c) => CLASS[c]))})` : spec.exclude ? ` (sin ${list(spec.exclude.map((c) => CLASS[c]))})` : '';
  const restriction = spec.only || spec.exclude ? { ...(spec.only && { only: spec.only }), ...(spec.exclude && { exclude: spec.exclude }) } : undefined;
  return {
    id: `trap.${slug}`, name, icon: `tr_${slug}`, provisional: true,
    text: spec.participants === 1
      ? `${who}${restr} hace un ${ATTR[spec.attribute]} Check; necesita ${spec.tn} éxitos.`
      : `${who}${restr} hacen un ${ATTR[spec.attribute]} Check; sumando sus éxitos deben llegar a ${spec.tn}.`,
    attribute: spec.attribute, participants: spec.participants, tn: spec.tn,
    ...(restriction && { restriction }),
    penalty: spec.penalty, penaltyText: penaltyText(spec.penalty), xp: spec.xp,
  };
}

export const TRAPS: TrapDef[] = [
  trap('pit', 'Pit Trap', { attribute: 'skill', participants: 2, tn: 3, xp: 2, penalty: [dmg(2)] }),
  trap('swinging_blade', 'Swinging Blade', { attribute: 'skill', participants: 1, tn: 2, xp: 1, penalty: [dmg(2)] }),
  trap('poison_needle', 'Poison Needle', { attribute: 'skill', participants: 1, tn: 2, xp: 1, only: ['rogue'], penalty: [dmg(1), weaken('attack', 'n', -1)] }),
  trap('collapsing_ceiling', 'Collapsing Ceiling', { attribute: 'attack', participants: 3, tn: 5, xp: 3, penalty: [dmg(1, 'party')] }),
  trap('arcane_glyph', 'Arcane Glyph', { attribute: 'magic', participants: 2, tn: 3, xp: 2, penalty: [dmg(2)] }),
  trap('defiled_altar', 'Defiled Altar', { attribute: 'holiness', participants: 2, tn: 3, xp: 2, penalty: [weaken('holiness', 'accuracy', -10)] }),
  trap('rolling_boulder', 'Rolling Boulder', { attribute: 'attack', participants: 2, tn: 4, xp: 2, penalty: [dmg(3)] }),
  trap('spiked_floor', 'Spiked Floor', { attribute: 'skill', participants: 3, tn: 4, xp: 2, penalty: [dmg(1)] }),
  trap('gas_vent', 'Gas Vent', { attribute: 'skill', participants: 2, tn: 3, xp: 2, penalty: [dmg(1, 'party')] }),
  trap('dart_wall', 'Dart Wall', { attribute: 'skill', participants: 1, tn: 3, xp: 2, penalty: [dmg(1), weaken('skill', 'n', -1)] }),
  trap('flooding_chamber', 'Flooding Chamber', { attribute: 'attack', participants: 4, tn: 6, xp: 3, penalty: [loseTime(1)] }),
  trap('rune_lock', 'Rune Lock', { attribute: 'magic', participants: 1, tn: 2, xp: 1, only: ['mage'], penalty: [loseXp(2)] }),
  trap('haunted_mirror', 'Haunted Mirror', { attribute: 'holiness', participants: 1, tn: 2, xp: 1, penalty: [weaken('holiness', 'n', -1)] }),
  trap('bear_trap', 'Bear Trap', { attribute: 'attack', participants: 1, tn: 2, xp: 1, exclude: ['mage'], penalty: [dmg(2)] }),
  trap('fire_jet', 'Fire Jet', { attribute: 'skill', participants: 2, tn: 4, xp: 2, penalty: [dmg(2)] }),
  trap('tripwire_alarm', 'Tripwire Alarm', { attribute: 'skill', participants: 1, tn: 3, xp: 2, only: ['rogue'], penalty: [loseTime(1)] }),
  trap('crushing_walls', 'Crushing Walls', { attribute: 'attack', participants: 3, tn: 5, xp: 3, penalty: [dmg(2)] }),
  trap('sealed_door', 'Sealed Door', { attribute: 'attack', participants: 2, tn: 3, xp: 2, exclude: ['mage', 'cleric'], penalty: [loseTime(1)] }),
  trap('whispering_skull', 'Whispering Skull', { attribute: 'holiness', participants: 2, tn: 4, xp: 2, penalty: [weaken('magic', 'n', -1)] }),
  trap('acid_drip', 'Acid Drip', { attribute: 'skill', participants: 2, tn: 3, xp: 2, penalty: [weaken('attack', 'n', -1)] }),
  trap('trapdoor_chute', 'Trapdoor Chute', { attribute: 'skill', participants: 1, tn: 3, xp: 2, penalty: [dmg(3)] }),
  trap('binding_circle', 'Binding Circle', { attribute: 'magic', participants: 2, tn: 4, xp: 2, penalty: [weaken('skill', 'n', -1)] }),
  trap('wrathful_ward', 'Wrathful Ward', { attribute: 'holiness', participants: 3, tn: 5, xp: 3, exclude: ['rogue'], penalty: [dmg(1, 'party')] }),
  trap('spore_pod', 'Spore Pod', { attribute: 'attack', participants: 1, tn: 2, xp: 1, penalty: [dmg(1, 'party')] }),
  trap('rusty_portcullis', 'Rusty Portcullis', { attribute: 'attack', participants: 2, tn: 4, xp: 2, only: ['warrior'], penalty: [dmg(2)] }),
  trap('shadow_snare', 'Shadow Snare', { attribute: 'magic', participants: 1, tn: 3, xp: 2, penalty: [loseXp(3)] }),
  trap('mirror_maze', 'Mirror Maze', { attribute: 'skill', participants: 3, tn: 5, xp: 3, penalty: [loseTime(1)] }),
  trap('bone_totem', 'Bone Totem', { attribute: 'holiness', participants: 1, tn: 3, xp: 2, only: ['cleric'], penalty: [dmg(2)] }),
  trap('quicksand', 'Quicksand', { attribute: 'attack', participants: 2, tn: 3, xp: 2, penalty: [weaken('skill', 'accuracy', -10), loseTime(1)] }),
  trap('lightning_rod', 'Lightning Rod', { attribute: 'magic', participants: 2, tn: 3, xp: 2, penalty: [dmg(1, 'party')] }),
];

// ---------- Curses ----------

function curse(slug: string, name: string, tn: number, xp: number, passives: StatModifierDef[], maxHp?: number): CurseDef {
  const parts = [...(passives.length ? [modsText(passives)] : []), ...(maxHp ? [`${signed(maxHp)} Max HP`] : [])];
  return {
    id: `curse.${slug}`, name, icon: `cu_${slug}`, provisional: true, tn, xp,
    text: `Toda la Party hace un Holiness Check contra ${tn}. Si fracasa, un Hero la recibe y ocupa un slot: ${list(parts)}.`,
    ...(passives.length && { passives }),
    ...(maxHp && { maxHp }),
  };
}

export const CURSES: CurseDef[] = [
  curse('weakness', 'Curse of Weakness', 3, 2, [n('attack', -1)]),
  curse('clumsy_hands', 'Clumsy Hands', 3, 2, [n('skill', -1)]),
  curse('silence', 'Hex of Silence', 3, 2, [n('magic', -1)]),
  curse('faithless', 'Faithless', 3, 2, [n('holiness', -1)]),
  curse('withering', 'Withering', 3, 2, [], -1),
  curse('blurred_sight', 'Blurred Sight', 2, 1, [acc('attack', -15)]),
  curse('shaking_fingers', 'Shaking Fingers', 2, 1, [acc('skill', -15)]),
  curse('muddled_mind', 'Muddled Mind', 2, 1, [acc('magic', -15)]),
  curse('doubt', 'Seed of Doubt', 2, 1, [acc('holiness', -15)]),
  curse('leaden_limbs', 'Leaden Limbs', 3, 2, [acc('attack', -10), acc('skill', -10)]),
  curse('mark_of_the_grave', 'Mark of the Grave', 5, 3, [], -2),
  curse('bane_of_ages', 'Bane of Ages', 3, 2, everyAcc(-5)),
  curse('brittle_bones', 'Brittle Bones', 3, 2, [acc('attack', -5)], -1),
  curse('cowardice', 'Cowardice', 5, 3, [n('attack', -2)]),
  curse('fumbling', 'Fumbling', 4, 2, [n('skill', -1), acc('skill', -10)]),
  curse('spellrot', 'Spellrot', 4, 2, [n('magic', -1), acc('magic', -10)]),
  curse('heresy', 'Mark of Heresy', 4, 2, [n('holiness', -1), acc('holiness', -10)]),
  curse('night_terrors', 'Night Terrors', 3, 2, [acc('magic', -10), acc('holiness', -10)]),
  curse('rust', 'Rust Curse', 5, 3, [n('attack', -1), n('skill', -1)]),
  curse('hollow_soul', 'Hollow Soul', 5, 3, [n('magic', -1), n('holiness', -1)]),
  curse('leech_mark', 'Leech Mark', 4, 2, [n('holiness', -1)], -1),
  curse('evil_eye', 'Evil Eye', 3, 2, [acc('attack', -20)]),
  curse('tangled_fate', 'Tangled Fate', 3, 2, [acc('skill', -20)]),
  curse('ashen_tongue', 'Ashen Tongue', 3, 2, [acc('magic', -20)]),
  curse('broken_vow', 'Broken Vow', 3, 2, [acc('holiness', -20)]),
  curse('gnawing_hunger', 'Gnawing Hunger', 3, 2, [acc('skill', -10)], -1),
  curse('curse_of_the_deep', 'Curse of the Deep', 6, 4, everyN(-1)),
  curse('dread', 'Creeping Dread', 5, 3, everyAcc(-10)),
  curse('lethargy', 'Lethargy', 4, 2, [n('attack', -1), acc('attack', -10)]),
  curse('pallor', 'Deathly Pallor', 4, 2, [n('magic', -1)], -1),
];

// ---------- Treasures ----------

const healBearerOnRound = (amount: number): TriggerDef => ({ on: 'roundStarted', actions: [{ kind: 'healBearer', amount }] });
const healLowestOnRound = (amount: number): TriggerDef => ({ on: 'roundStarted', actions: [{ kind: 'healLowestAlly', amount }] });
const healBearerOnKill = (amount: number): TriggerDef => ({ on: 'unitDied', filter: { side: 'monster' }, actions: [{ kind: 'healBearer', amount }] });
const healLowestOnKill = (amount: number): TriggerDef => ({ on: 'unitDied', filter: { side: 'monster' }, actions: [{ kind: 'healLowestAlly', amount }] });

function triggerText(t: TriggerDef): string {
  const when = t.on === 'roundStarted' ? 'Al empezar cada ronda' : 'Cada vez que muere un Monster';
  const a = t.actions[0]!;
  if (a.kind === 'healBearer') return `${when}, el portador cura ${a.amount} HP`;
  if (a.kind === 'healLowestAlly') return `${when}, cura ${a.amount} HP al Hero vivo con menos HP (empate: al azar)`;
  throw new Error(`Trigger sin texto: ${a.kind}`);
}

function treasure(slug: string, name: string, xp: number, passives: StatModifierDef[], triggers: TriggerDef[] = []): TreasureDef {
  const effect = [...(passives.length ? [modsText(passives)] : []), ...triggers.map(triggerText)];
  const sentence = effect.join('. ');
  return {
    id: `treasure.${slug}`, name, icon: `ts_${slug}`, provisional: true, xp,
    text: `Canjealo por ${xp} XP, o equipalo: ${sentence.charAt(0).toLowerCase()}${sentence.slice(1)}.`,
    ...(passives.length && { passives }),
    ...(triggers.length && { triggers }),
  };
}

export const TREASURES: TreasureDef[] = [
  treasure('golden_idol', 'Golden Idol', 6, [acc('holiness', 5)]),
  treasure('jeweled_chalice', 'Jeweled Chalice', 5, [n('holiness', 1)]),
  treasure('silver_crown', 'Silver Crown', 5, [acc('magic', 10)]),
  treasure('ruby_ring', 'Ruby Ring', 3, [n('attack', 1)]),
  treasure('sapphire_pendant', 'Sapphire Pendant', 3, [n('magic', 1)]),
  treasure('emerald_brooch', 'Emerald Brooch', 3, [n('skill', 1)]),
  treasure('coin_purse', 'Ancient Coin Purse', 4, everyAcc(5)),
  treasure('dragon_scale', 'Dragon Scale', 2, [], [healBearerOnRound(1)]),
  treasure('saints_relic', "Saint's Relic", 2, [], [healLowestOnKill(1)]),
  treasure('pearl_necklace', 'Pearl Necklace', 4, [acc('holiness', 10)]),
  treasure('crystal_skull', 'Crystal Skull', 3, [acc('magic', 15)]),
  treasure('gilded_gauntlet', 'Gilded Gauntlet', 3, [acc('attack', 15)]),
  treasure('opal_earring', 'Opal Earring', 4, [acc('skill', 10)]),
  treasure('ivory_dice', 'Ivory Dice', 2, [acc('attack', 10), acc('skill', 10)]),
  treasure('amber_amulet', 'Amber Amulet', 2, [n('holiness', 1), acc('magic', 5)]),
  treasure('jeweled_dagger', 'Jeweled Dagger', 3, [n('attack', 1), acc('skill', 5)]),
  treasure('royal_seal', 'Royal Seal', 5, [acc('attack', 5), acc('skill', 5)]),
  treasure('obsidian_mirror', 'Obsidian Mirror', 3, [n('magic', 1), acc('holiness', 5)]),
  treasure('golden_fleece', 'Golden Fleece', 2, [], [healLowestOnRound(1)]),
  treasure('moonstone', 'Moonstone', 4, [acc('magic', 10), acc('holiness', 5)]),
  treasure('silver_goblet', 'Silver Goblet', 5, [acc('magic', 5), acc('holiness', 5)]),
  treasure('platinum_bar', 'Platinum Bar', 6, [acc('attack', 5)]),
  treasure('crown_jewel', 'Crown Jewel', 6, [acc('magic', 5)]),
  treasure('ornate_scepter', 'Ornate Scepter', 2, [n('magic', 1), n('holiness', 1)]),
  treasure('champions_belt', "Champion's Belt", 2, [n('attack', 1), acc('attack', 10)]),
  treasure('thieves_hoard', "Thieves' Hoard", 3, [acc('skill', 15)]),
  treasure('blessed_rosary', 'Blessed Rosary', 3, [acc('holiness', 15)]),
  treasure('phoenix_feather', 'Phoenix Feather', 2, [], [healBearerOnKill(2)]),
  treasure('star_sapphire', 'Star Sapphire', 3, [acc('attack', 10), acc('magic', 10)]),
  treasure('ancestral_medallion', 'Ancestral Medallion', 4, [acc('attack', 10), acc('holiness', 5)]),
];

export const TRAP_BY_ID = new Map(TRAPS.map((t) => [t.id, t]));
export const CURSE_BY_ID = new Map(CURSES.map((c) => [c.id, c]));
export const TREASURE_BY_ID = new Map(TREASURES.map((t) => [t.id, t]));
