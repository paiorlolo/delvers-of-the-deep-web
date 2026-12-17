// Retratos del roster (2026-12-17) en UPA clásico (ART_DIRECTION): masas planas sin contorno,
// una familia de color por figura (la de su clase, cara incluida), línea fina oscura solo para
// rasgos, caricatura de tres cuartos y fondo casi negro con pequeños acentos pálidos.
// Cada Hero se arma con piezas (cabeza, nariz, peinado, sombrero, barba, ropa, objeto, detalles)
// elegidas a mano en HERO_PORTRAITS para que cada uno tenga una silueta propia.
// viewBox 200×200, figura mirando a la derecha; `face: -1` la refleja.

import { BG, CREAM, HUES, mix, type HueName } from './palette';
import { blob, organic, stroke } from './shapes';
import { Frame } from './characters';

type Pt = [number, number];

type Head = 'long' | 'round' | 'square' | 'narrow' | 'egg' | 'pear';
type Nose = 'hook' | 'long' | 'bulb' | 'button' | 'pointy' | 'snub';
type Hat =
  | 'helmet' | 'plume' | 'horned' | 'hood' | 'wizard' | 'mitre' | 'crown' | 'circlet' | 'tricorn'
  | 'brim' | 'bandana' | 'skullcap' | 'coif' | 'turban' | 'veil' | 'cowl';
type Hair = 'short' | 'long' | 'bun' | 'braid' | 'mohawk' | 'curly' | 'ponytail' | 'spiky' | 'bob' | 'wild';
type Tone = 'dark' | 'deep' | 'mid' | 'cream';
type Beard = 'long' | 'short' | 'goatee' | 'mustache' | 'mutton' | 'forked' | 'stubble';
type Mood = 'stern' | 'sly' | 'calm' | 'sad' | 'fierce' | 'smug' | 'wide';
type Mouth = 'smile' | 'frown' | 'smirk' | 'open' | 'flat' | 'grin' | 'pout';
type Extra = 'eyepatch' | 'scar' | 'monocle' | 'freckles' | 'mask' | 'tattoo' | 'earring' | 'blindfold' | 'wrinkles' | 'blush';
type Prop =
  | 'sword' | 'axe' | 'dagger' | 'bow' | 'staff' | 'sunstaff' | 'orb' | 'book' | 'mace' | 'shield' | 'lantern'
  | 'spear' | 'candle' | 'flask' | 'hammer' | 'scroll' | 'wand' | 'skull' | 'cards' | 'horn' | 'flail'
  | 'chalice' | 'quill' | 'coin' | 'key' | 'raven' | 'flame' | 'beads' | 'goblet' | 'pick' | 'sickle' | 'pack';
type Body = 'armor' | 'cloak' | 'robe' | 'vest' | 'fur' | 'tabard' | 'rags';
type Accent = 'stars' | 'moon' | 'embers' | 'leaves' | 'motes' | 'none';

export interface PortraitSpec {
  face?: 1 | -1;
  head: Head;
  nose: Nose;
  hat?: Hat;
  hair?: Hair;
  hairTone?: Tone;
  beard?: Beard;
  beardTone?: Tone;
  mood?: Mood;
  mouth?: Mouth;
  extras?: Extra[];
  prop?: Prop;
  body?: Body;
  fem?: boolean;
  accent?: Accent;
}

function tonesOf(hue: HueName) {
  const h = HUES[hue];
  return { pale: h.light, mid: h.fill, deep: h.shade, dark: mix(h.shade, h.ink, 0.55), line: h.ink };
}
type Tones = ReturnType<typeof tonesOf>;

const tone = (t: Tones, x: Tone) => (x === 'cream' ? CREAM : t[x]);
const o = (pts: Pt[], seed: number, jitter = 0.8, sub = 1, ten = 0.5) => organic(pts, seed, jitter, sub, ten);

function F({ d, c, offset = false }: { d: string; c: string; offset?: boolean }) {
  return <path d={d} fill={c} transform={offset ? 'translate(1.2 0.8)' : undefined} />;
}
function L({ pts, c, w = 2.4 }: { pts: Pt[]; c: string; w?: number }) {
  return <path d={stroke(pts)} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
}

// ---------- Cabeza ----------

const HEADS: Record<Head, Pt[]> = {
  long: [[78, 72], [114, 66], [124, 86], [126, 114], [118, 134], [98, 140], [82, 130], [76, 104]],
  round: [[76, 82], [92, 68], [114, 68], [128, 86], [128, 112], [116, 132], [96, 136], [80, 124], [74, 104]],
  square: [[74, 76], [122, 72], [128, 100], [126, 128], [102, 138], [78, 132], [72, 104]],
  narrow: [[84, 68], [114, 66], [120, 90], [118, 124], [104, 142], [90, 136], [82, 106]],
  egg: [[80, 80], [100, 66], [120, 76], [126, 104], [116, 132], [96, 140], [80, 126], [76, 102]],
  pear: [[84, 74], [110, 70], [122, 90], [130, 116], [120, 136], [96, 140], [78, 130], [76, 104]],
};

function Nose({ kind, t, seed }: { kind: Nose; t: Tones; seed: number }) {
  switch (kind) {
    case 'hook':
      return <F d={o([[112, 90], [136, 104], [132, 118], [114, 114]], seed, 0.4, 0, 0.7)} c={t.pale} offset />;
    case 'long':
      return <F d={o([[114, 94], [148, 114], [142, 120], [114, 116]], seed, 0.4, 0, 0.6)} c={t.pale} offset />;
    case 'bulb':
      return (
        <g>
          <F d={o([[114, 96], [126, 104], [124, 112], [114, 112]], seed, 0.3, 0, 0.6)} c={t.pale} offset />
          <F d={blob(128, 112, 10, 9, seed + 1, 0.06, 8)} c={t.pale} offset />
          <L pts={[[124, 118], [130, 119]]} c={t.line} w={1.6} />
        </g>
      );
    case 'button':
      return (
        <g>
          <F d={blob(124, 110, 7, 6, seed, 0.06, 8)} c={t.pale} offset />
          <L pts={[[121, 113], [125, 114]]} c={t.line} w={1.4} />
        </g>
      );
    case 'pointy':
      return <F d={o([[114, 94], [142, 118], [116, 118]], seed, 0.3, 0, 0.5)} c={t.pale} offset />;
    case 'snub':
      return (
        <g>
          <F d={o([[114, 100], [130, 106], [132, 114], [116, 116]], seed, 0.3, 0, 0.7)} c={t.pale} offset />
          <L pts={[[124, 114], [128, 112]]} c={t.line} w={1.4} />
        </g>
      );
  }
}

/** Ojo UPA: almendra pálida, pupila pequeña y párpado pesado del tono de la cara. */
function Eye({ x, y, t, w, lid, lash }: { x: number; y: number; t: Tones; w: number; lid: number; lash: boolean }) {
  const h = w * 0.62;
  return (
    <g>
      <path d={organic([[x - w, y], [x, y - h], [x + w, y], [x, y + h * 0.8]], Math.round(x * 7 + y), 0.15, 0, 0.75)} fill={CREAM} />
      <circle cx={x + w * 0.35} cy={y + h * 0.15} r={w * 0.24} fill={t.line} />
      <path d={organic([[x - w - 1, y - h * (1 - lid) - 0.5], [x + w + 1, y - h * (1 - lid) - 1], [x + w + 1, y - h - 2], [x - w - 1, y - h - 2]], Math.round(x + y * 3), 0.1, 0, 0.4)} fill={t.pale} />
      <L pts={[[x - w, y - h * (1 - lid)], [x, y - h * (1 - lid) - 1.2], [x + w, y - h * (1 - lid)]]} c={t.line} w={2.2} />
      {lash && <L pts={[[x + w - 1, y - h * (1 - lid)], [x + w + 4, y - h * (1 - lid) - 4]]} c={t.line} w={1.8} />}
    </g>
  );
}

const LID: Record<Mood, number> = { stern: 0.55, sly: 0.62, calm: 0.45, sad: 0.5, fierce: 0.38, smug: 0.6, wide: 0.15 };

function Brows({ mood, t, c }: { mood: Mood; t: Tones; c: string }) {
  void t;
  switch (mood) {
    case 'fierce':
    case 'stern':
      return (
        <g>
          <L pts={[[88, 92], [98, 95], [106, 99]]} c={c} w={3} />
          <L pts={[[111, 99], [118, 95], [125, 94]]} c={c} w={3} />
        </g>
      );
    case 'sad':
      return (
        <g>
          <L pts={[[88, 96], [97, 93], [105, 91]]} c={c} w={2.6} />
          <L pts={[[111, 91], [118, 93], [124, 96]]} c={c} w={2.6} />
        </g>
      );
    case 'sly':
    case 'smug':
      return (
        <g>
          <L pts={[[88, 94], [98, 92], [106, 94]]} c={c} w={2.6} />
          <L pts={[[111, 92], [118, 88], [125, 90]]} c={c} w={2.6} />
        </g>
      );
    case 'wide':
      return (
        <g>
          <L pts={[[89, 90], [97, 86], [105, 89]]} c={c} w={2.4} />
          <L pts={[[111, 88], [117, 85], [124, 88]]} c={c} w={2.4} />
        </g>
      );
    default:
      return (
        <g>
          <L pts={[[89, 93], [98, 91], [106, 93]]} c={c} w={2.4} />
          <L pts={[[111, 92], [118, 90], [124, 92]]} c={c} w={2.4} />
        </g>
      );
  }
}

function Mouth({ kind, t }: { kind: Mouth; t: Tones }) {
  switch (kind) {
    case 'smile':
      return <L pts={[[96, 124], [105, 129], [116, 125]]} c={t.line} w={2.6} />;
    case 'frown':
      return <L pts={[[96, 129], [106, 124], [116, 128]]} c={t.line} w={2.6} />;
    case 'smirk':
      return <L pts={[[96, 127], [106, 127], [115, 122], [118, 124]]} c={t.line} w={2.6} />;
    case 'open':
      return <F d={o([[98, 122], [116, 122], [112, 132], [102, 132]], 9, 0.3, 0, 0.6)} c={t.line} />;
    case 'grin':
      return (
        <g>
          <F d={o([[94, 122], [118, 121], [114, 130], [98, 130]], 7, 0.3, 0, 0.6)} c={t.line} />
          <F d={o([[97, 123], [116, 122], [114, 126], [99, 126]], 8, 0.2, 0, 0.5)} c={CREAM} />
        </g>
      );
    case 'pout':
      return <F d={o([[100, 124], [112, 123], [110, 129], [102, 129]], 6, 0.3, 0, 0.7)} c={t.deep} />;
    default:
      return <L pts={[[98, 126], [114, 126]]} c={t.line} w={2.4} />;
  }
}

// ---------- Pelo, sombreros y barbas ----------

function HairBack({ kind, c, seed }: { kind?: Hair; c: string; seed: number }) {
  switch (kind) {
    case 'long':
      return <F d={o([[70, 80], [86, 62], [118, 62], [132, 84], [138, 150], [122, 168], [76, 168], [62, 148]], seed, 1.2)} c={c} />;
    case 'braid':
      return (
        <g>
          {[0, 1, 2, 3, 4].map((i) => <F key={i} d={blob(72 - i, 124 + i * 13, 8, 8, seed + i, 0.08, 8)} c={c} />)}
        </g>
      );
    case 'ponytail':
      return <F d={o([[74, 76], [60, 84], [50, 110], [56, 140], [66, 116], [76, 96]], seed, 0.8, 0, 0.6)} c={c} />;
    case 'bun':
      return <F d={blob(80, 62, 16, 15, seed, 0.06, 9)} c={c} />;
    case 'wild':
      return <F d={blob(98, 92, 46, 40, seed, 0.18, 12)} c={c} />;
    case 'bob':
      return <F d={o([[70, 84], [86, 62], [118, 62], [132, 84], [130, 128], [114, 130], [86, 132], [68, 124]], seed, 1)} c={c} />;
    default:
      return null;
  }
}

function HairFront({ kind, c, seed }: { kind?: Hair; c: string; seed: number }) {
  switch (kind) {
    case 'short':
    case 'braid':
    case 'ponytail':
    case 'bun':
      return <F d={o([[74, 92], [74, 70], [94, 58], [120, 60], [130, 80], [122, 76], [104, 72], [86, 76], [82, 96]], seed, 0.8)} c={c} />;
    case 'long':
    case 'bob':
      return <F d={o([[74, 100], [72, 72], [92, 58], [122, 62], [130, 84], [116, 84], [110, 74], [100, 86], [90, 80], [84, 100]], seed, 0.8)} c={c} />;
    case 'curly':
      return <g>{[[78, 78], [90, 66], [106, 62], [120, 68], [128, 82], [76, 96]].map(([x, y], i) => <F key={i} d={blob(x!, y!, 11, 10, seed + i, 0.08, 8)} c={c} />)}</g>;
    case 'spiky':
      return <F d={o([[72, 94], [70, 72], [62, 60], [80, 64], [84, 48], [96, 60], [104, 44], [112, 60], [126, 52], [124, 70], [134, 76], [122, 78], [100, 74], [82, 80]], seed, 0.4, 0, 0.35)} c={c} />;
    case 'mohawk':
      return <F d={o([[88, 70], [86, 50], [96, 38], [112, 40], [118, 56], [112, 68]], seed, 0.6, 0, 0.5)} c={c} />;
    case 'wild':
      return <F d={o([[70, 96], [70, 70], [90, 56], [120, 58], [132, 82], [118, 78], [108, 70], [94, 76], [84, 74], [80, 98]], seed, 1.2)} c={c} />;
    default:
      return null;
  }
}

/** Partes del sombrero que van detrás de la cabeza (capuchas, velos). */
function HatBack({ kind, t, seed }: { kind?: Hat; t: Tones; seed: number }) {
  switch (kind) {
    case 'hood':
    case 'cowl':
      return <F d={o([[50, 156], [52, 100], [66, 60], [96, 38], [128, 48], [148, 88], [150, 156]], seed, 1)} c={kind === 'hood' ? t.dark : t.deep} />;
    case 'coif':
      return <F d={o([[62, 150], [60, 96], [72, 64], [100, 52], [128, 62], [140, 96], [138, 150]], seed, 0.8)} c={t.mid} />;
    case 'veil':
      return <F d={o([[54, 170], [58, 100], [72, 64], [100, 50], [128, 62], [142, 100], [146, 170]], seed, 1)} c={t.deep} />;
    default:
      return null;
  }
}

function Hat({ kind, t, seed }: { kind?: Hat; t: Tones; seed: number }) {
  switch (kind) {
    case 'helmet':
    case 'plume':
    case 'horned':
      return (
        <g>
          {kind === 'plume' && <F d={o([[106, 44], [100, 22], [84, 8], [62, 8], [46, 20], [64, 20], [80, 26], [90, 38], [94, 46]], seed + 3, 0.5, 0, 0.6)} c={CREAM} />}
          {kind === 'horned' && (
            <g>
              <F d={o([[74, 64], [58, 50], [52, 28], [62, 40], [80, 54]], seed + 4, 0.3, 0, 0.6)} c={CREAM} />
              <F d={o([[126, 60], [140, 44], [144, 22], [136, 36], [120, 52]], seed + 5, 0.3, 0, 0.6)} c={CREAM} />
            </g>
          )}
          <F d={o([[70, 88], [72, 58], [90, 40], [116, 40], [132, 56], [134, 88]], seed, 0.6)} c={t.mid} />
          <F d={o([[64, 84], [140, 82], [140, 92], [64, 94]], seed + 1, 0.5, 1)} c={t.deep} />
          <F d={o([[110, 90], [118, 90], [118, 112], [112, 114]], seed + 2, 0.3, 0)} c={t.deep} />
        </g>
      );
    case 'hood':
    case 'cowl':
      return <F d={o([[66, 122], [68, 82], [82, 60], [104, 52], [128, 62], [138, 90], [136, 122], [128, 94], [116, 74], [98, 70], [82, 78], [74, 102]], seed, 0.8)} c={t.mid} />;
    case 'coif':
      return (
        <g>
          <F d={o([[66, 130], [68, 88], [82, 64], [104, 58], [128, 66], [136, 92], [134, 130], [126, 96], [114, 78], [98, 74], [82, 82], [76, 108]], seed, 0.6)} c={t.mid} />
          {[0, 1, 2, 3].map((i) => <L key={i} pts={[[74 + i * 2, 90 + i * 10], [78 + i * 2, 92 + i * 10]]} c={t.deep} w={1.6} />)}
        </g>
      );
    case 'veil':
      return (
        <g>
          <F d={o([[68, 96], [70, 70], [86, 56], [114, 56], [130, 70], [132, 96], [120, 80], [100, 76], [80, 80]], seed, 0.6)} c={t.mid} />
          <F d={o([[70, 80], [130, 78], [130, 86], [70, 88]], seed + 1, 0.4, 1)} c={CREAM} />
        </g>
      );
    case 'wizard':
      return (
        <g>
          <F d={blob(100, 80, 66, 11, seed, 0.05)} c={t.dark} />
          <F d={o([[58, 78], [144, 78], [132, 62], [118, 48], [122, 20], [142, 6], [110, 8], [94, 34], [78, 60]], seed + 1, 0.6)} c={t.mid} />
          <F d={o([[64, 70], [138, 70], [142, 78], [60, 78]], seed + 2, 0.4, 1)} c={t.deep} />
          <F d={o([[108, 36], [111, 43], [118, 45], [111, 48], [109, 55], [106, 48], [99, 45], [106, 42]], seed + 3, 0.2, 0, 0.3)} c={CREAM} />
        </g>
      );
    case 'mitre':
      return (
        <g>
          <F d={o([[72, 90], [70, 58], [86, 34], [100, 18], [114, 34], [130, 58], [128, 90]], seed, 0.6)} c={t.mid} />
          <F d={o([[95, 24], [105, 24], [106, 88], [94, 88]], seed + 1, 0.3, 0)} c={t.pale} />
          <F d={o([[68, 82], [132, 80], [132, 90], [68, 92]], seed + 2, 0.4, 1)} c={t.dark} />
        </g>
      );
    case 'crown':
      return (
        <g>
          <F d={o([[74, 74], [72, 50], [84, 62], [92, 44], [100, 60], [110, 42], [116, 60], [128, 48], [128, 74]], seed, 0.3, 0, 0.35)} c={CREAM} />
          <F d={blob(100, 66, 4, 4, seed + 1, 0.05, 7)} c={t.mid} />
          <F d={blob(84, 68, 3, 3, seed + 2, 0.05, 7)} c={t.mid} />
          <F d={blob(118, 66, 3, 3, seed + 3, 0.05, 7)} c={t.mid} />
        </g>
      );
    case 'circlet':
      return (
        <g>
          <F d={o([[74, 82], [128, 78], [128, 84], [74, 88]], seed, 0.3, 1)} c={CREAM} />
          <F d={o([[100, 76], [106, 82], [100, 88], [94, 82]], seed + 1, 0.2, 0, 0.5)} c={t.mid} />
        </g>
      );
    case 'tricorn':
      return (
        <g>
          <F d={o([[52, 82], [74, 58], [100, 50], [128, 56], [150, 80], [126, 74], [100, 76], [74, 76]], seed, 0.6, 1)} c={t.dark} />
          <F d={o([[80, 66], [120, 64], [124, 70], [78, 72]], seed + 1, 0.3, 1)} c={CREAM} />
        </g>
      );
    case 'brim':
      return (
        <g>
          <F d={blob(102, 78, 60, 10, seed, 0.05)} c={t.dark} />
          <F d={o([[74, 78], [76, 54], [100, 44], [126, 52], [130, 78]], seed + 1, 0.6)} c={t.deep} />
          <F d={o([[76, 70], [128, 70], [128, 76], [76, 76]], seed + 2, 0.3, 1)} c={t.mid} />
          <F d={o([[122, 68], [146, 36], [150, 40], [128, 70]], seed + 3, 0.3, 0, 0.6)} c={CREAM} />
        </g>
      );
    case 'bandana':
      return (
        <g>
          <F d={o([[72, 92], [72, 66], [94, 56], [122, 60], [132, 82], [104, 76], [84, 80]], seed, 0.6)} c={t.mid} />
          <F d={o([[74, 80], [58, 92], [54, 110], [66, 96], [72, 92]], seed + 1, 0.4, 0, 0.6)} c={t.mid} />
          <F d={blob(98, 66, 3, 3, seed + 2, 0.05, 7)} c={CREAM} />
          <F d={blob(112, 70, 2.4, 2.4, seed + 3, 0.05, 7)} c={CREAM} />
        </g>
      );
    case 'skullcap':
      return <F d={o([[76, 82], [80, 64], [100, 56], [122, 62], [128, 80], [102, 76]], seed, 0.5)} c={t.deep} />;
    case 'turban':
      return (
        <g>
          <F d={blob(100, 70, 34, 18, seed, 0.08, 10)} c={t.mid} />
          <F d={blob(96, 56, 26, 14, seed + 1, 0.08, 9)} c={t.deep} />
          <F d={o([[100, 66], [106, 72], [100, 80], [94, 72]], seed + 2, 0.2, 0, 0.5)} c={CREAM} />
        </g>
      );
    default:
      return null;
  }
}

function Beard({ kind, c, t, seed }: { kind?: Beard; c: string; t: Tones; seed: number }) {
  const shade = mix(c, t.line, 0.35);
  switch (kind) {
    case 'long':
      return (
        <g>
          <F d={o([[76, 108], [124, 106], [130, 130], [118, 162], [104, 184], [90, 164], [74, 130]], seed, 1)} c={c} />
          <L pts={[[94, 134], [98, 156], [102, 172]]} c={shade} w={1.6} />
          <L pts={[[112, 132], [112, 152], [106, 168]]} c={shade} w={1.6} />
          <F d={o([[84, 118], [100, 110], [114, 112], [130, 122], [114, 120], [100, 118], [90, 122]], seed + 1, 0.4, 0, 0.6)} c={c} />
        </g>
      );
    case 'forked':
      return (
        <g>
          <F d={o([[78, 110], [124, 108], [126, 132], [116, 160], [108, 142], [100, 160], [88, 134]], seed, 0.8)} c={c} />
          <F d={o([[84, 118], [100, 110], [114, 112], [130, 122], [114, 120], [100, 118], [90, 122]], seed + 1, 0.4, 0, 0.6)} c={c} />
        </g>
      );
    case 'short':
      return <F d={o([[78, 112], [86, 122], [100, 124], [116, 118], [122, 110], [120, 130], [100, 142], [82, 134]], seed, 0.4, 0, 0.6)} c={c} />;
    case 'goatee':
      return <F d={o([[98, 130], [114, 128], [112, 146], [104, 150]], seed, 0.3, 0, 0.6)} c={c} />;
    case 'mustache':
      return <F d={o([[92, 122], [104, 114], [116, 116], [134, 112], [128, 122], [114, 122], [104, 122], [96, 128]], seed, 0.3, 0, 0.6)} c={c} />;
    case 'mutton':
      return (
        <g>
          <F d={o([[76, 100], [84, 102], [90, 124], [100, 128], [86, 136], [76, 124]], seed, 0.4, 0, 0.6)} c={c} />
          <F d={o([[92, 122], [104, 116], [118, 118], [128, 124], [116, 124], [104, 124]], seed + 1, 0.3, 0, 0.6)} c={c} />
        </g>
      );
    case 'stubble':
      return <g>{[[90, 128], [96, 134], [104, 136], [112, 132], [86, 120], [118, 126], [100, 140]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.3} fill={t.deep} />)}</g>;
    default:
      return null;
  }
}

// ---------- Ropa ----------

function BodyShape({ kind, t, seed }: { kind: Body; t: Tones; seed: number }) {
  const base = o([[22, 204], [32, 160], [62, 138], [138, 138], [168, 160], [178, 204]], seed, 1.4);
  switch (kind) {
    case 'armor':
      return (
        <g>
          <F d={base} c={t.deep} offset />
          <F d={blob(54, 160, 22, 16, seed + 1, 0.08)} c={t.mid} />
          <F d={blob(146, 160, 22, 16, seed + 2, 0.08)} c={t.mid} />
          <F d={o([[72, 146], [128, 146], [124, 204], [76, 204]], seed + 3, 0.6)} c={t.mid} />
          <F d={blob(100, 176, 8, 8, seed + 4, 0.06, 8)} c={CREAM} />
        </g>
      );
    case 'cloak':
      return (
        <g>
          <F d={o([[14, 204], [26, 156], [60, 134], [140, 134], [174, 156], [186, 204]], seed, 1.4)} c={t.deep} offset />
          <F d={o([[74, 136], [126, 136], [100, 168]], seed + 1, 0.6, 0, 0.4)} c={t.dark} />
          <F d={blob(100, 146, 6, 6, seed + 2, 0.06, 8)} c={CREAM} />
        </g>
      );
    case 'robe':
      return (
        <g>
          <F d={base} c={t.deep} offset />
          <F d={o([[86, 140], [114, 140], [118, 204], [82, 204]], seed + 1, 0.5)} c={t.mid} />
          <F d={blob(100, 168, 7, 7, seed + 2, 0.06, 8)} c={CREAM} />
        </g>
      );
    case 'vest':
      return (
        <g>
          <F d={base} c={t.dark} offset />
          <F d={o([[84, 140], [116, 140], [100, 176]], seed + 1, 0.4, 0, 0.4)} c={CREAM} />
          <F d={o([[64, 146], [90, 142], [96, 204], [60, 204]], seed + 2, 0.6)} c={t.mid} />
          <F d={o([[110, 142], [136, 146], [140, 204], [104, 204]], seed + 3, 0.6)} c={t.mid} />
        </g>
      );
    case 'fur':
      return (
        <g>
          <F d={base} c={t.deep} offset />
          {[60, 78, 96, 114, 132].map((x, i) => <F key={i} d={blob(x + 4, 144 + (i % 2) * 4, 14, 11, seed + i, 0.12, 8)} c={t.mid} />)}
        </g>
      );
    case 'tabard':
      return (
        <g>
          <F d={base} c={t.dark} offset />
          <F d={o([[74, 140], [126, 140], [122, 204], [78, 204]], seed + 1, 0.6)} c={t.mid} />
          <F d={o([[100, 158], [110, 170], [100, 182], [90, 170]], seed + 2, 0.3, 0, 0.5)} c={CREAM} />
        </g>
      );
    case 'rags':
      return (
        <g>
          <F d={o([[20, 204], [30, 164], [58, 140], [80, 146], [96, 138], [118, 146], [142, 138], [170, 162], [180, 204], [160, 196], [140, 204], [120, 194], [100, 204], [78, 194], [56, 204], [40, 196]], seed, 1.2)} c={t.deep} offset />
          <L pts={[[70, 160], [78, 172]]} c={t.dark} w={2} />
          <L pts={[[128, 158], [122, 172]]} c={t.dark} w={2} />
        </g>
      );
  }
}

// ---------- Objetos (en la mano del lado de adelante) ----------

function PropShape({ kind, t, seed }: { kind?: Prop; t: Tones; seed: number }) {
  const hand = (x: number, y: number) => <F d={blob(x, y, 13, 12, seed + 50, 0.08)} c={t.pale} />;
  switch (kind) {
    case 'sword':
      return (
        <g>
          <F d={o([[158, 22], [168, 24], [166, 150], [158, 150]], seed, 0.4, 1, 0.4)} c={CREAM} />
          <F d={o([[146, 146], [180, 146], [180, 154], [146, 154]], seed + 1, 0.5, 0)} c={t.dark} />
          {hand(162, 166)}
        </g>
      );
    case 'axe':
      return (
        <g>
          <F d={o([[160, 40], [167, 40], [168, 200], [160, 200]], seed, 0.3, 1)} c={t.dark} />
          <F d={o([[166, 44], [190, 30], [196, 62], [190, 86], [166, 72]], seed + 1, 0.5, 0, 0.5)} c={CREAM} />
          {hand(164, 150)}
        </g>
      );
    case 'dagger':
      return (
        <g>
          <F d={o([[164, 96], [172, 92], [180, 140], [172, 142]], seed, 0.4, 1, 0.4)} c={CREAM} />
          <F d={o([[162, 140], [186, 136], [187, 142], [163, 146]], seed + 1, 0.3, 0)} c={t.dark} />
          {hand(176, 154)}
        </g>
      );
    case 'bow':
      return (
        <g>
          <path d={stroke([[168, 30], [186, 70], [190, 110], [184, 150], [166, 190]])} fill="none" stroke={t.mid} strokeWidth={6} strokeLinecap="round" />
          <L pts={[[168, 30], [166, 190]]} c={CREAM} w={1.6} />
          {hand(184, 112)}
        </g>
      );
    case 'staff':
    case 'sunstaff':
      return (
        <g>
          <F d={o([[158, 56], [165, 56], [166, 204], [159, 204]], seed, 0.3, 1)} c={t.dark} />
          <F d={blob(162, 44, kind === 'sunstaff' ? 13 : 11, kind === 'sunstaff' ? 13 : 11, seed + 1, 0.05, 9)} c={CREAM} />
          {kind === 'sunstaff' && [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const a = (i * Math.PI) / 4 + 0.2;
            return <L key={i} pts={[[162 + Math.cos(a) * 17, 44 + Math.sin(a) * 17], [162 + Math.cos(a) * 23, 44 + Math.sin(a) * 23]]} c={CREAM} w={2.6} />;
          })}
          {kind === 'staff' && <path d={blob(162, 44, 18, 18, seed + 2, 0.04, 10)} fill="none" stroke={t.mid} strokeWidth={2} strokeDasharray="4 6" />}
          {hand(162, 140)}
        </g>
      );
    case 'orb':
      return (
        <g>
          <F d={blob(160, 120, 16, 16, seed, 0.04, 10)} c={CREAM} />
          <path d={blob(160, 120, 23, 23, seed + 1, 0.04, 10)} fill="none" stroke={t.mid} strokeWidth={2} strokeDasharray="4 6" />
          <F d={o([[140, 138], [150, 134], [160, 139], [170, 134], [180, 138], [176, 150], [162, 158], [146, 154]], seed + 2, 0.4, 0, 0.6)} c={t.pale} />
        </g>
      );
    case 'book':
      return (
        <g>
          <F d={o([[134, 150], [160, 140], [186, 150], [186, 176], [160, 168], [134, 176]], seed, 0.4, 0, 0.4)} c={t.mid} />
          <F d={o([[138, 148], [160, 140], [160, 164], [138, 170]], seed + 1, 0.3, 0, 0.4)} c={CREAM} />
          <F d={o([[160, 140], [182, 148], [182, 170], [160, 164]], seed + 2, 0.3, 0, 0.4)} c={CREAM} />
          <L pts={[[144, 152], [154, 149]]} c={t.line} w={1.4} />
          <L pts={[[166, 149], [176, 153]]} c={t.line} w={1.4} />
        </g>
      );
    case 'mace':
    case 'flail':
      return (
        <g>
          <F d={o([[160, 90], [167, 90], [168, 200], [160, 200]], seed, 0.3, 1)} c={t.dark} />
          {kind === 'flail' && <L pts={[[164, 92], [174, 70], [178, 54]]} c={CREAM} w={2} />}
          <F d={o(Array.from({ length: 12 }, (_, i): Pt => {
            const a = (i / 12) * Math.PI * 2;
            const r = i % 2 === 0 ? 20 : 13;
            const cy = kind === 'flail' ? 44 : 78;
            const cx = kind === 'flail' ? 180 : 164;
            return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
          }), seed + 1, 0.3, 0, 0.4)} c={CREAM} />
          {hand(164, 160)}
        </g>
      );
    case 'shield':
      return (
        <g>
          <F d={blob(160, 160, 34, 36, seed, 0.05, 10)} c={t.mid} />
          <F d={blob(160, 160, 24, 25, seed + 1, 0.05, 10)} c={t.deep} />
          <F d={blob(160, 160, 8, 8, seed + 2, 0.05, 8)} c={CREAM} />
        </g>
      );
    case 'lantern':
      return (
        <g>
          <L pts={[[164, 100], [164, 116]]} c={t.dark} w={3} />
          <F d={o([[150, 116], [178, 116], [176, 150], [152, 150]], seed, 0.4, 0, 0.4)} c={CREAM} />
          <F d={o([[164, 144], [158, 134], [164, 122], [170, 134]], seed + 1, 0.3, 0, 0.6)} c={t.mid} />
          <F d={o([[148, 150], [180, 150], [180, 156], [148, 156]], seed + 2, 0.3, 0)} c={t.dark} />
          {hand(164, 96)}
        </g>
      );
    case 'spear':
      return (
        <g>
          <F d={o([[160, 40], [166, 40], [168, 204], [161, 204]], seed, 0.3, 1)} c={t.dark} />
          <F d={o([[163, 6], [174, 40], [163, 50], [152, 40]], seed + 1, 0.3, 0, 0.4)} c={CREAM} />
          {hand(164, 150)}
        </g>
      );
    case 'candle':
      return (
        <g>
          <F d={o([[154, 120], [170, 120], [170, 156], [154, 156]], seed, 0.3, 0)} c={CREAM} />
          <F d={o([[162, 94], [170, 108], [162, 118], [154, 108]], seed + 1, 0.3, 0, 0.6)} c={t.mid} />
          {hand(162, 162)}
        </g>
      );
    case 'flask':
      return (
        <g>
          <F d={o([[158, 112], [168, 112], [168, 124], [182, 142], [178, 162], [148, 162], [144, 142], [158, 124]], seed, 0.4, 0, 0.6)} c={CREAM} />
          <F d={o([[148, 146], [178, 146], [176, 160], [150, 160]], seed + 1, 0.3, 0, 0.6)} c={t.mid} />
          {hand(162, 172)}
        </g>
      );
    case 'hammer':
      return (
        <g>
          <F d={o([[160, 84], [167, 84], [168, 200], [160, 200]], seed, 0.3, 1)} c={t.dark} />
          <F d={o([[144, 62], [184, 62], [184, 90], [144, 90]], seed + 1, 0.5, 1, 0.35)} c={t.mid} />
          <F d={o([[178, 60], [190, 60], [190, 92], [178, 92]], seed + 2, 0.3, 0, 0.35)} c={CREAM} />
          {hand(164, 160)}
        </g>
      );
    case 'scroll':
      return (
        <g>
          <F d={o([[146, 146], [188, 152], [184, 190], [142, 184]], seed, 0.4, 0, 0.4)} c={CREAM} />
          <F d={blob(146, 165, 6, 21, seed + 1, 0.06, 8)} c={t.mid} />
          <L pts={[[156, 160], [176, 164]]} c={t.line} w={1.4} />
          <L pts={[[156, 170], [174, 174]]} c={t.line} w={1.4} />
        </g>
      );
    case 'wand':
      return (
        <g>
          <L pts={[[150, 170], [182, 100]]} c={t.dark} w={5} />
          <F d={o(Array.from({ length: 8 }, (_, i): Pt => {
            const a = -Math.PI / 2 + (i * Math.PI) / 4;
            const r = i % 2 === 0 ? 13 : 4;
            return [184 + Math.cos(a) * r, 94 + Math.sin(a) * r];
          }), seed, 0.2, 0, 0.3)} c={CREAM} />
          {hand(154, 166)}
        </g>
      );
    case 'skull':
      return (
        <g>
          <F d={o([[146, 128], [150, 112], [164, 106], [178, 112], [182, 128], [176, 140], [174, 150], [154, 150], [152, 140]], seed, 0.5, 0, 0.6)} c={CREAM} />
          <F d={blob(157, 128, 5, 5, seed + 1, 0.05, 7)} c={BG} />
          <F d={blob(171, 128, 5, 5, seed + 2, 0.05, 7)} c={BG} />
          {hand(164, 162)}
        </g>
      );
    case 'cards':
      return (
        <g>
          {[-0.4, -0.1, 0.2].map((r, i) => (
            <g key={i} transform={`rotate(${r * 57} 164 166)`}>
              <F d={o([[154, 116], [176, 116], [176, 150], [154, 150]], seed + i, 0.3, 0, 0.4)} c={CREAM} />
              <F d={blob(165, 130, 4, 5, seed + 10 + i, 0.05, 7)} c={t.mid} />
            </g>
          ))}
          {hand(164, 160)}
        </g>
      );
    case 'horn':
      return (
        <g>
          <F d={o([[140, 150], [150, 142], [172, 120], [182, 96], [194, 100], [190, 128], [168, 150], [152, 160]], seed, 0.4, 0, 0.6)} c={CREAM} />
          <F d={blob(188, 98, 7, 9, seed + 1, 0.05, 8)} c={t.mid} />
          {hand(150, 158)}
        </g>
      );
    case 'chalice':
    case 'goblet':
      return (
        <g>
          <F d={o([[146, 110], [182, 110], [176, 130], [164, 136], [152, 130]], seed, 0.4, 0, 0.6)} c={CREAM} />
          <L pts={[[164, 136], [164, 152]]} c={CREAM} w={4} />
          <F d={o([[150, 152], [178, 152], [178, 158], [150, 158]], seed + 1, 0.3, 0)} c={CREAM} />
          {kind === 'chalice' && <F d={blob(164, 116, 10, 3, seed + 2, 0.05, 7)} c={t.mid} />}
          {hand(164, 166)}
        </g>
      );
    case 'quill':
      return (
        <g>
          <F d={o([[150, 160], [160, 126], [180, 92], [186, 96], [172, 130], [156, 162]], seed, 0.4, 0, 0.6)} c={CREAM} />
          <L pts={[[148, 170], [182, 96]]} c={t.line} w={1.4} />
          {hand(152, 164)}
        </g>
      );
    case 'coin':
    case 'key':
      return (
        <g>
          {kind === 'coin' ? (
            <>
              <F d={blob(166, 128, 14, 14, seed, 0.04, 10)} c={CREAM} />
              <F d={blob(166, 128, 8, 8, seed + 1, 0.04, 8)} c={t.mid} />
            </>
          ) : (
            <>
              <F d={blob(166, 110, 11, 11, seed, 0.04, 9)} c={CREAM} />
              <F d={blob(166, 110, 4, 4, seed + 1, 0.04, 7)} c={BG} />
              <L pts={[[166, 120], [166, 150]]} c={CREAM} w={4} />
              <L pts={[[166, 142], [174, 142]]} c={CREAM} w={3} />
            </>
          )}
          {hand(164, 160)}
        </g>
      );
    case 'raven':
      return (
        <g>
          <F d={o([[140, 128], [150, 112], [166, 108], [180, 96], [176, 112], [194, 116], [178, 124], [170, 140], [150, 142]], seed, 0.5, 0, 0.6)} c={t.deep} />
          <F d={o([[148, 116], [138, 118], [148, 122]], seed + 1, 0.2, 0, 0.4)} c={CREAM} />
          <F d={blob(154, 116, 2.2, 2.2, seed + 2, 0.05, 6)} c={CREAM} />
          <L pts={[[150, 142], [148, 152]]} c={t.mid} w={2} />
          <L pts={[[160, 142], [160, 152]]} c={t.mid} w={2} />
        </g>
      );
    case 'flame':
      return (
        <g>
          <F d={o([[164, 140], [150, 126], [152, 106], [160, 114], [164, 90], [174, 108], [180, 124]], seed, 0.5, 0, 0.6)} c={t.mid} />
          <F d={o([[164, 138], [158, 128], [164, 114], [170, 128]], seed + 1, 0.3, 0, 0.6)} c={CREAM} />
          {hand(164, 152)}
        </g>
      );
    case 'beads':
      return (
        <g>
          {Array.from({ length: 10 }, (_, i) => {
            const a = Math.PI * 0.1 + (i / 10) * Math.PI * 1.4;
            return <F key={i} d={blob(164 + Math.cos(a) * 14, 150 + Math.sin(a) * 22, 3.4, 3.4, seed + i, 0.05, 7)} c={CREAM} />;
          })}
          {hand(164, 132)}
        </g>
      );
    case 'pick':
      return (
        <g>
          <F d={o([[160, 60], [167, 60], [168, 200], [160, 200]], seed, 0.3, 1)} c={t.dark} />
          <path d={stroke([[132, 82], [148, 62], [164, 56], [180, 62], [196, 82]])} fill="none" stroke={CREAM} strokeWidth={8} strokeLinecap="round" />
          {hand(164, 150)}
        </g>
      );
    case 'sickle':
      return (
        <g>
          <path d={stroke([[176, 150], [192, 110], [184, 74], [160, 60], [146, 66]])} fill="none" stroke={CREAM} strokeWidth={7} strokeLinecap="round" />
          <L pts={[[176, 150], [168, 178]]} c={t.dark} w={7} />
          {hand(172, 166)}
        </g>
      );
    case 'pack':
      return (
        <g>
          <F d={o([[146, 146], [188, 142], [194, 204], [142, 204]], seed, 0.8, 1, 0.5)} c={t.mid} />
          <F d={o([[150, 160], [184, 158], [184, 178], [150, 180]], seed + 1, 0.4, 0, 0.5)} c={t.deep} />
          <F d={blob(166, 142, 16, 7, seed + 2, 0.06, 8)} c={CREAM} />
          <L pts={[[150, 146], [140, 196]]} c={t.dark} w={4} />
        </g>
      );
    default:
      return null;
  }
}

function Accents({ kind, t, seed }: { kind?: Accent; t: Tones; seed: number }) {
  const sparkle = (x: number, y: number, r: number, i: number) => (
    <F key={i} d={organic(Array.from({ length: 8 }, (_, k): Pt => {
      const a = -Math.PI / 2 + (k * Math.PI) / 4;
      return [x + Math.cos(a) * (k % 2 === 0 ? r : r * 0.3), y + Math.sin(a) * (k % 2 === 0 ? r : r * 0.3)];
    }), seed + i, 0.1, 0, 0.3)} c={t.pale} />
  );
  switch (kind) {
    case 'stars':
      return <g opacity={0.8}>{[[24, 30, 7], [46, 64, 4], [176, 22, 5], [30, 112, 3.4]].map(([x, y, r], i) => sparkle(x!, y!, r!, i))}</g>;
    case 'moon':
      return (
        <g>
          <F d={blob(36, 38, 16, 16, seed, 0.04, 10)} c={CREAM} />
          <F d={blob(44, 32, 14, 14, seed + 1, 0.04, 10)} c={BG} />
        </g>
      );
    case 'embers':
      return <g>{[[26, 60], [40, 30], [30, 96], [178, 30], [186, 64]].map(([x, y], i) => <F key={i} d={blob(x!, y!, 3, 3, seed + i, 0.1, 6)} c={t.mid} />)}</g>;
    case 'leaves':
      return <g>{[[28, 40, 0.6], [42, 82, -0.4], [180, 26, 2.2]].map(([x, y, r], i) => (
        <F key={i} d={organic([[x!, y!], [x! + Math.cos(r!) * 14, y! + Math.sin(r!) * 14], [x! + Math.cos(r! + 0.5) * 8, y! + Math.sin(r! + 0.5) * 8]], seed + i, 0.4, 0, 0.7)} c={t.pale} />
      ))}</g>;
    case 'motes':
      return <g opacity={0.7}>{[[30, 40], [22, 80], [176, 34], [184, 70], [46, 20]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.2} fill={CREAM} />)}</g>;
    default:
      return null;
  }
}

function Extras({ list, t, seed }: { list: Extra[]; t: Tones; seed: number }) {
  return (
    <g>
      {list.map((x, i) => {
        switch (x) {
          case 'eyepatch':
            return (
              <g key={i}>
                <L pts={[[76, 88], [126, 96]]} c={t.line} w={2} />
                <F d={blob(98, 103, 9, 8, seed + i, 0.06, 8)} c={t.line} />
              </g>
            );
          case 'scar':
            return <L key={i} pts={[[110, 92], [114, 104], [112, 116]]} c={CREAM} w={2.2} />;
          case 'monocle':
            return <circle key={i} cx={117} cy={101} r={8} fill="none" stroke={CREAM} strokeWidth={2} />;
          case 'freckles':
            return <g key={i}>{[[90, 112], [95, 115], [100, 112], [120, 112]].map(([cx, cy], k) => <circle key={k} cx={cx} cy={cy} r={1.3} fill={t.deep} />)}</g>;
          case 'blush':
            return <F key={i} d={blob(92, 114, 6, 3.5, seed + i, 0.05, 7)} c={t.mid} />;
          case 'mask':
            return <F key={i} d={o([[78, 94], [126, 90], [126, 104], [80, 108]], seed + i, 0.5, 1)} c={t.dark} />;
          case 'blindfold':
            return <F key={i} d={o([[74, 96], [128, 94], [128, 106], [74, 108]], seed + i, 0.4, 1)} c={CREAM} />;
          case 'tattoo':
            return <g key={i}><L pts={[[86, 108], [90, 118], [86, 126]]} c={t.mid} w={2.2} /><L pts={[[92, 110], [94, 118]]} c={t.mid} w={1.8} /></g>;
          case 'earring':
            return <circle key={i} cx={80} cy={120} r={4} fill="none" stroke={CREAM} strokeWidth={2} />;
          case 'wrinkles':
            return (
              <g key={i}>
                <L pts={[[88, 84], [104, 82]]} c={t.line} w={1.4} />
                <L pts={[[90, 112], [96, 116]]} c={t.line} w={1.4} />
                <L pts={[[84, 116], [86, 124]]} c={t.line} w={1.4} />
              </g>
            );
        }
      })}
    </g>
  );
}

/** Retrato armado a partir de su spec, en la gama de su clase. */
export function SpecPortrait({ spec, hue, seed }: { spec: PortraitSpec; hue: HueName; seed: number }) {
  const t = tonesOf(hue);
  const hairC = tone(t, spec.hairTone ?? 'dark');
  const beardC = tone(t, spec.beardTone ?? spec.hairTone ?? 'dark');
  const mood = spec.mood ?? 'calm';
  const hidesEyes = spec.hat === 'hood' || spec.extras?.includes('mask');
  const eyeTones = hidesEyes ? { ...t, pale: t.dark } : t;
  const browC = spec.hairTone === 'cream' ? CREAM : t.line;
  const flip = spec.face === -1 ? 'translate(200 0) scale(-1 1)' : undefined;
  const longBeard = spec.beard === 'long' || spec.beard === 'forked';
  return (
    <Frame seed={seed}>
      <Accents kind={spec.accent} t={t} seed={seed + 900} />
      <g transform={flip}>
        <HatBack kind={spec.hat} t={t} seed={seed + 10} />
        <HairBack kind={spec.hair} c={hairC} seed={seed + 20} />
        <BodyShape kind={spec.body ?? 'cloak'} t={t} seed={seed + 30} />
        <F d={o([[88, 122], [112, 122], [112, 146], [88, 146]], seed + 40, 0.5, 0)} c={t.pale} />
        <F d={o(HEADS[spec.head], seed + 41, 0.8)} c={t.pale} offset />
        <Nose kind={spec.nose} t={t} seed={seed + 42} />
        <Beard kind={spec.beard} c={beardC} t={t} seed={seed + 43} />
        <HairFront kind={spec.hair} c={hairC} seed={seed + 44} />
        <Hat kind={spec.hat} t={t} seed={seed + 45} />
        {spec.extras?.includes('mask') && <F d={o([[78, 94], [126, 90], [126, 104], [80, 108]], seed + 46, 0.5, 1)} c={t.dark} />}
        {!spec.extras?.includes('blindfold') && (
          <>
            {!spec.extras?.includes('eyepatch') && <Eye x={98} y={102} t={eyeTones} w={6.5} lid={LID[mood]} lash={!!spec.fem} />}
            <Eye x={117} y={101} t={eyeTones} w={5.2} lid={LID[mood]} lash={!!spec.fem} />
          </>
        )}
        {!hidesEyes && <Brows mood={mood} t={t} c={browC} />}
        {!longBeard && <Mouth kind={spec.mouth ?? 'flat'} t={t} />}
        <Extras list={(spec.extras ?? []).filter((x) => x !== 'mask')} t={t} seed={seed + 60} />
        <PropShape kind={spec.prop} t={t} seed={seed + 70} />
      </g>
    </Frame>
  );
}

/** Retratos del roster, por ID de Hero. */
export const HERO_PORTRAITS: Record<string, PortraitSpec> = {
  // ---------- Warriors (amarillo) ----------
  'hero.brogan_hask': { head: 'square', nose: 'bulb', hair: 'spiky', beard: 'short', mood: 'wide', mouth: 'grin', body: 'fur', prop: 'axe', accent: 'embers' },
  'hero.corvin_the_herald': { head: 'long', nose: 'long', hat: 'plume', beard: 'mustache', mood: 'smug', body: 'tabard', prop: 'horn', face: -1 },
  'hero.sir_edric_of_valmont': { head: 'long', nose: 'hook', hat: 'helmet', beard: 'short', mood: 'sad', mouth: 'frown', body: 'armor', prop: 'sword', extras: ['scar'] },
  'hero.lady_ashcombe': { head: 'narrow', nose: 'pointy', hair: 'bun', fem: true, mood: 'stern', mouth: 'flat', body: 'armor', prop: 'shield', face: -1 },
  'hero.sir_gaspard_montclair': { head: 'egg', nose: 'hook', hair: 'short', beard: 'goatee', mood: 'sly', mouth: 'smirk', body: 'tabard', prop: 'sword', extras: ['earring'] },
  'hero.lady_hartwell': { head: 'egg', nose: 'snub', hair: 'braid', fem: true, mood: 'fierce', mouth: 'grin', body: 'armor', prop: 'axe', accent: 'stars' },
  'hero.baron_aldous': { head: 'pear', nose: 'bulb', hair: 'curly', hairTone: 'cream', beard: 'mutton', mood: 'smug', mouth: 'smile', body: 'vest', prop: 'goblet', extras: ['monocle'] },
  'hero.garrok': { head: 'square', nose: 'snub', hat: 'horned', beard: 'forked', mood: 'fierce', body: 'fur', prop: 'hammer', face: -1 },
  'hero.the_granite_earl': { head: 'square', nose: 'long', hat: 'crown', beard: 'long', beardTone: 'deep', mood: 'stern', body: 'armor', prop: 'mace' },
  'hero.sir_lionel_montclair': { head: 'long', nose: 'pointy', hat: 'coif', mood: 'calm', mouth: 'smile', body: 'tabard', prop: 'spear', accent: 'motes' },
  'hero.castor': { head: 'round', nose: 'button', hair: 'short', hairTone: 'deep', mood: 'calm', mouth: 'smile', body: 'robe', prop: 'flail', extras: ['freckles'], face: -1 },
  'hero.squire_hob': { head: 'round', nose: 'snub', hair: 'bob', hairTone: 'mid', mood: 'wide', mouth: 'open', body: 'tabard', prop: 'shield' },
  'hero.barrow': { head: 'narrow', nose: 'long', hat: 'skullcap', beard: 'stubble', mood: 'sad', mouth: 'flat', body: 'rags', prop: 'pick', face: -1, accent: 'moon' },
  'hero.ingrid_varr': { head: 'egg', nose: 'hook', hair: 'long', hairTone: 'cream', fem: true, mood: 'stern', mouth: 'smirk', body: 'fur', prop: 'spear', extras: ['tattoo'] },
  'hero.tagg': { head: 'pear', nose: 'bulb', hair: 'wild', hairTone: 'deep', mood: 'wide', mouth: 'grin', body: 'rags', prop: 'sickle', face: -1 },

  // ---------- Rogues (verde) ----------
  'hero.maren_quickwhistle': { head: 'round', nose: 'button', hair: 'ponytail', fem: true, mood: 'smug', mouth: 'smile', body: 'vest', prop: 'dagger', extras: ['freckles'] },
  'hero.velko_shade': { head: 'narrow', nose: 'long', hat: 'hood', mood: 'sly', mouth: 'smirk', body: 'cloak', prop: 'dagger', face: -1 },
  'hero.nyssa_fen': { head: 'egg', nose: 'pointy', hat: 'cowl', fem: true, mood: 'calm', body: 'cloak', prop: 'bow', accent: 'leaves' },
  'hero.tobin_larkspur': { head: 'round', nose: 'snub', hat: 'brim', mood: 'wide', mouth: 'grin', body: 'vest', face: -1, accent: 'leaves' },
  'hero.vessa_thornclaw': { head: 'narrow', nose: 'pointy', hair: 'mohawk', fem: true, mood: 'sly', mouth: 'smirk', body: 'vest', prop: 'key', extras: ['earring'] },
  'hero.hollis_spellbreaker': { head: 'square', nose: 'hook', hair: 'short', hairTone: 'cream', beard: 'stubble', mood: 'stern', mouth: 'frown', body: 'cloak', prop: 'sword', extras: ['scar'], face: -1 },
  'hero.kezzik': { head: 'pear', nose: 'long', hat: 'bandana', mood: 'fierce', mouth: 'grin', body: 'rags', prop: 'dagger', extras: ['eyepatch'] },
  'hero.sabine_thorne': { head: 'egg', nose: 'hook', hair: 'long', fem: true, mood: 'fierce', mouth: 'frown', body: 'cloak', prop: 'dagger', face: -1, accent: 'moon' },
  'hero.oskar_pell': { head: 'round', nose: 'bulb', hat: 'tricorn', beard: 'mustache', mood: 'smug', mouth: 'smile', body: 'vest', prop: 'coin' },
  'hero.wendel_ashby': { head: 'long', nose: 'pointy', hair: 'short', mood: 'sly', mouth: 'smirk', body: 'cloak', extras: ['mask'], face: -1 },
  'hero.lady_corisande': { head: 'egg', nose: 'button', hat: 'brim', hair: 'long', hairTone: 'deep', fem: true, mood: 'calm', mouth: 'smile', body: 'cloak', prop: 'lantern' },
  'hero.dario_vesk': { head: 'square', nose: 'snub', hair: 'curly', beard: 'short', mood: 'stern', body: 'vest', prop: 'sword', face: -1 },
  'hero.margaux_montclair': { head: 'narrow', nose: 'snub', hair: 'bob', hairTone: 'deep', fem: true, mood: 'wide', mouth: 'open', body: 'vest', prop: 'pack' },
  'hero.silas_the_venomer': { head: 'narrow', nose: 'hook', hat: 'hood', beard: 'goatee', mood: 'sly', body: 'cloak', prop: 'flask', face: -1 },
  'hero.pip_tallow': { head: 'round', nose: 'button', hair: 'spiky', hairTone: 'mid', mood: 'wide', mouth: 'grin', body: 'vest', prop: 'scroll', extras: ['freckles'] },
  'hero.stray': { head: 'pear', nose: 'snub', hair: 'wild', mood: 'sad', mouth: 'flat', body: 'rags', prop: 'coin', face: -1 },
  'hero.red_jory': { head: 'long', nose: 'bulb', hat: 'tricorn', beard: 'forked', mood: 'smug', body: 'vest', prop: 'cards' },
  'hero.milo_crane': { head: 'narrow', nose: 'long', hat: 'skullcap', mood: 'calm', mouth: 'smile', body: 'cloak', prop: 'bow', face: -1 },
  'hero.rowan_blackfox': { head: 'egg', nose: 'pointy', hair: 'long', beard: 'stubble', mood: 'sly', mouth: 'smirk', body: 'cloak', prop: 'cards' },
  'hero.nim_quickstep': { head: 'round', nose: 'pointy', hat: 'bandana', fem: true, mood: 'smug', mouth: 'grin', body: 'vest', prop: 'flask', face: -1 },
  'hero.craven': { head: 'narrow', nose: 'snub', hair: 'short', hairTone: 'mid', mood: 'sad', mouth: 'open', body: 'rags', face: -1 },

  // ---------- Mages (rojo) ----------
  'hero.morvath': { head: 'long', nose: 'hook', hat: 'wizard', beard: 'long', beardTone: 'cream', mood: 'calm', prop: 'orb', body: 'robe', accent: 'stars' },
  'hero.ormund_emberward': { head: 'square', nose: 'bulb', hair: 'short', hairTone: 'cream', beard: 'mustache', beardTone: 'cream', mood: 'fierce', mouth: 'grin', body: 'robe', prop: 'flame', accent: 'embers', face: -1 },
  'hero.talvar': { head: 'narrow', nose: 'long', hat: 'turban', beard: 'goatee', mood: 'sly', body: 'robe', prop: 'scroll' },
  'hero.father_lucian_vell': { head: 'egg', nose: 'button', hat: 'skullcap', beard: 'short', beardTone: 'cream', mood: 'calm', mouth: 'smile', body: 'robe', prop: 'book', face: -1 },
  'hero.sorceress_melisande': { head: 'egg', nose: 'pointy', hair: 'long', fem: true, hat: 'circlet', mood: 'smug', mouth: 'pout', body: 'cloak', prop: 'wand', accent: 'stars' },
  'hero.wren': { head: 'round', nose: 'snub', hair: 'bob', fem: true, mood: 'wide', mouth: 'smile', body: 'robe', prop: 'quill', extras: ['freckles'], face: -1 },
  'hero.vaila': { head: 'narrow', nose: 'hook', hair: 'wild', hairTone: 'cream', fem: true, mood: 'fierce', mouth: 'frown', body: 'rags', prop: 'skull', accent: 'moon' },
  'hero.fennick': { head: 'pear', nose: 'long', hat: 'brim', beard: 'stubble', mood: 'wide', body: 'cloak', prop: 'orb', face: -1 },
  'hero.halvard': { head: 'square', nose: 'hook', hat: 'horned', beard: 'long', beardTone: 'cream', mood: 'stern', body: 'fur', prop: 'staff' },
  'hero.fenwick_the_ashen': { head: 'long', nose: 'snub', hair: 'spiky', hairTone: 'mid', mood: 'wide', mouth: 'grin', body: 'rags', prop: 'flame', extras: ['scar'], accent: 'embers', face: -1 },
  'hero.acolyte_teodor': { head: 'round', nose: 'button', hat: 'hood', mood: 'calm', mouth: 'flat', body: 'robe', prop: 'candle' },
  'hero.ambrose': { head: 'pear', nose: 'bulb', hair: 'curly', hairTone: 'cream', beard: 'mutton', beardTone: 'cream', mood: 'smug', mouth: 'smile', body: 'vest', prop: 'goblet', face: -1 },
  'hero.corbin_duskwood': { head: 'narrow', nose: 'pointy', hair: 'long', beard: 'goatee', mood: 'stern', body: 'cloak', prop: 'raven', accent: 'moon' },
  'hero.malric_the_cruel': { head: 'long', nose: 'hook', hat: 'cowl', beard: 'forked', mood: 'fierce', body: 'robe', prop: 'sickle', extras: ['tattoo'], face: -1 },
  'hero.lady_celestine': { head: 'egg', nose: 'button', hat: 'crown', hair: 'long', hairTone: 'deep', fem: true, mood: 'smug', mouth: 'smirk', body: 'robe', prop: 'coin' },

  // ---------- Clerics (azul) ----------
  'hero.huntress_kesra': { head: 'narrow', nose: 'pointy', hair: 'braid', fem: true, mood: 'stern', body: 'fur', prop: 'bow', accent: 'leaves', face: -1 },
  'hero.elowen': { head: 'egg', nose: 'button', hat: 'veil', fem: true, mood: 'calm', mouth: 'smile', body: 'robe', prop: 'candle' },
  'hero.brother_calix': { head: 'round', nose: 'snub', hat: 'skullcap', beard: 'stubble', mood: 'sad', mouth: 'frown', body: 'robe', prop: 'chalice', face: -1 },
  'hero.ansel_lightbearer': { head: 'long', nose: 'long', hat: 'mitre', mood: 'calm', mouth: 'smile', body: 'robe', prop: 'lantern' },
  'hero.gaunt': { head: 'narrow', nose: 'hook', hair: 'short', hairTone: 'cream', beard: 'stubble', mood: 'stern', mouth: 'grin', body: 'rags', prop: 'mace', extras: ['scar', 'wrinkles'], face: -1 },
  'hero.brother_mott': { head: 'pear', nose: 'bulb', hat: 'cowl', mood: 'smug', mouth: 'smile', body: 'robe', prop: 'beads' },
  'hero.aurelian': { head: 'square', nose: 'pointy', hat: 'helmet', mood: 'fierce', mouth: 'open', body: 'armor', prop: 'hammer', accent: 'stars', face: -1 },
  'hero.elias_greywood': { head: 'egg', nose: 'long', hair: 'long', hairTone: 'cream', beard: 'long', beardTone: 'cream', mood: 'calm', body: 'robe', prop: 'staff' },
  'hero.verity': { head: 'narrow', nose: 'button', hat: 'circlet', hair: 'long', fem: true, mood: 'stern', mouth: 'flat', body: 'armor', prop: 'spear', face: -1 },
  'hero.bram_hollow': { head: 'round', nose: 'bulb', hair: 'wild', hairTone: 'deep', beard: 'short', mood: 'wide', mouth: 'grin', body: 'rags', prop: 'pack' },
  'hero.osric_mildhand': { head: 'round', nose: 'button', hair: 'short', hairTone: 'cream', mood: 'calm', mouth: 'smile', body: 'robe', prop: 'sunstaff', extras: ['wrinkles'], face: -1 },
  'hero.torvald_stonefoot': { head: 'square', nose: 'bulb', hat: 'helmet', beard: 'forked', beardTone: 'deep', mood: 'stern', body: 'armor', prop: 'pack' },
  'hero.penitent': { head: 'narrow', nose: 'snub', hat: 'hood', mood: 'sad', body: 'rags', prop: 'sunstaff', extras: ['blindfold'], face: -1 },
  'hero.caelum_ardent': { head: 'long', nose: 'hook', hair: 'short', beard: 'short', mood: 'fierce', mouth: 'frown', body: 'tabard', prop: 'sword', accent: 'stars' },
};
