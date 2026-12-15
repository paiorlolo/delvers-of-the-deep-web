// Personajes en UPA clásico (ART_DIRECTION, 2026-12-15):
// masas planas sin contorno, una familia de color por figura (cara incluida),
// línea fina oscura solo para rasgos, caricatura de tres cuartos, fondo casi negro.
// viewBox 200×200.

import { useId } from 'react';
import { HUES, type Hue, type HueName } from './palette';
import { blob, organic, stroke } from './shapes';

type Pt = [number, number];

const BG = '#15191c';
const CREAM = '#f6f0de';

function mix(a: string, b: string, t: number): string {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i]! - v) * t).toString(16).padStart(2, '0')).join('');
}

/** Tonos de una figura: pale (cara), mid, deep (ropa), dark (masas oscuras), line (rasgos). */
function tones(h: Hue) {
  return { pale: h.light, mid: h.fill, deep: h.shade, dark: mix(h.shade, h.ink, 0.55), line: h.ink };
}
type Tones = ReturnType<typeof tones>;

const o = (pts: Pt[], seed: number, jitter = 0.8, sub = 1, t = 0.5) => organic(pts, seed, jitter, sub, t);

/** Masa de color plana, sin contorno. */
function F({ d, c, offset = false }: { d: string; c: string; offset?: boolean }) {
  return <path d={d} fill={c} transform={offset ? 'translate(1.2 0.8)' : undefined} />;
}

/** Línea fina de rasgo. */
function L({ pts, c, w = 2.4 }: { pts: Pt[]; c: string; w?: number }) {
  return <path d={stroke(pts)} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
}

/** Ojo UPA: almendra pálida, pupila pequeña y párpado superior pesado. */
function Eye({ x, y, t, look = 1, w = 7, lid = 0.45 }: { x: number; y: number; t: Tones; look?: number; w?: number; lid?: number }) {
  const h = w * 0.62;
  const almond = o([[x - w, y], [x, y - h], [x + w, y], [x, y + h * 0.8]], Math.round(x * 7 + y), 0.15, 0, 0.75);
  return (
    <g>
      <path d={almond} fill={CREAM} />
      <circle cx={x + look * w * 0.35} cy={y + h * 0.15} r={w * 0.24} fill={t.line} />
      {/* párpado: cubre la parte superior del ojo con el tono de la cara */}
      <path d={o([[x - w - 1, y - h * (1 - lid) - 0.5], [x + w + 1, y - h * (1 - lid) - 1], [x + w + 1, y - h - 2], [x - w - 1, y - h - 2]], Math.round(x + y * 3), 0.1, 0, 0.4)} fill={t.pale} />
      <L pts={[[x - w, y - h * (1 - lid)], [x, y - h * (1 - lid) - 1.2], [x + w, y - h * (1 - lid)]]} c={t.line} w={2.2} />
    </g>
  );
}

export function Frame({ seed, children }: { seed: number; children: React.ReactNode }) {
  const id = useId();
  const frame = o([[5, 5], [195, 4], [196, 195], [4, 196]], seed, 0.6, 2, 0.35);
  return (
    <g>
      <clipPath id={id}><path d={frame} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <rect width={200} height={200} fill={BG} />
        {children}
      </g>
    </g>
  );
}

const T = (name: HueName) => tones(HUES[name]);

// ---------- Heroes ----------

export function WarriorArt({ seed }: { seed: number }) {
  const t = T('yellow');
  return (
    <Frame seed={seed}>
      {/* Espada: hoja pálida como acento */}
      <F d={o([[158, 22], [168, 24], [166, 150], [158, 150]], seed + 1, 0.4, 1, 0.4)} c={CREAM} />
      <F d={o([[146, 146], [180, 146], [180, 154], [146, 154]], seed + 2, 0.5, 0)} c={t.dark} />
      {/* Cuerpo: armadura */}
      <F d={o([[24, 204], [32, 162], [60, 140], [140, 140], [166, 160], [174, 204]], seed + 3, 1.4)} c={t.deep} offset />
      <F d={o([[62, 140], [138, 140], [130, 158], [70, 158]], seed + 4, 0.8)} c={t.mid} />
      <F d={blob(100, 182, 9, 9, seed + 5, 0.06, 8)} c={CREAM} />
      {/* Cuello */}
      <F d={o([[86, 122], [112, 122], [112, 144], [86, 144]], seed + 6, 0.5, 0)} c={t.pale} />
      {/* Cabeza alargada, mira a la derecha; nariz grande que rompe la silueta */}
      <F d={o([[76, 70], [114, 64], [124, 84], [126, 112], [118, 132], [98, 138], [82, 128], [76, 102]], seed + 7, 0.8)} c={t.pale} offset />
      <F d={o([[114, 90], [142, 112], [136, 120], [116, 118]], seed + 8, 0.5, 0, 0.6)} c={t.pale} offset />
      {/* Mano con guantelete sobre la empuñadura */}
      <F d={blob(162, 164, 14, 12, seed + 9, 0.08)} c={t.mid} />
      {/* Yelmo y penacho */}
      <F d={o([[108, 44], [104, 24], [92, 10], [70, 8], [54, 18], [66, 20], [80, 26], [90, 36], [94, 46]], seed + 10, 0.5, 0, 0.6)} c={t.deep} />
      <F d={o([[70, 86], [72, 58], [90, 40], [116, 40], [132, 56], [134, 86]], seed + 11, 0.6)} c={t.mid} />
      <F d={o([[64, 84], [140, 82], [140, 92], [64, 94]], seed + 12, 0.5, 1)} c={t.deep} />
      {/* Rasgos */}
      <Eye x={98} y={104} t={t} look={1} w={7} lid={0.5} />
      <Eye x={117} y={103} t={t} look={1} w={5.5} lid={0.5} />
      <L pts={[[89, 95], [98, 96], [106, 99]]} c={t.line} w={3} />
      <L pts={[[112, 99], [118, 96], [124, 96]]} c={t.line} w={3} />
      <L pts={[[118, 118], [126, 120]]} c={t.line} w={2} />
      <L pts={[[98, 126], [106, 124], [114, 126]]} c={t.line} w={2.6} />
      <L pts={[[84, 112], [86, 126], [94, 134]]} c={t.line} w={1.8} />
    </Frame>
  );
}

export function RogueArt({ seed }: { seed: number }) {
  const t = T('green');
  return (
    <Frame seed={seed}>
      {/* Capa */}
      <F d={o([[18, 204], [30, 156], [62, 132], [140, 132], [170, 156], [182, 204]], seed + 1, 1.4)} c={t.deep} offset />
      {/* Capucha */}
      <F d={o([[50, 156], [52, 100], [66, 60], [96, 36], [128, 48], [148, 88], [150, 156]], seed + 2, 1)} c={t.dark} />
      {/* Cara: mira a la izquierda, nariz larga y puntiaguda */}
      <F d={o([[80, 84], [116, 80], [124, 98], [120, 120], [106, 134], [88, 130], [80, 112]], seed + 3, 0.8)} c={t.pale} offset />
      <F d={o([[84, 98], [56, 116], [62, 122], [84, 118]], seed + 4, 0.4, 0, 0.6)} c={t.pale} offset />
      {/* Antifaz */}
      <F d={o([[74, 94], [124, 90], [124, 102], [76, 106]], seed + 5, 0.5, 1)} c={t.dark} />
      {/* Borde frontal de la capucha */}
      <F d={o([[66, 120], [68, 82], [82, 60], [104, 52], [128, 62], [138, 90], [136, 120], [128, 94], [116, 74], [98, 70], [82, 78], [74, 100]], seed + 6, 0.8)} c={t.mid} />
      {/* Ojos entrecerrados, pícaros */}
      <Eye x={92} y={99} t={{ ...t, pale: t.dark }} look={-1} w={6} lid={0.55} />
      <Eye x={112} y={97} t={{ ...t, pale: t.dark }} look={-1} w={5} lid={0.55} />
      {/* Sonrisa ladeada */}
      <L pts={[[80, 122], [90, 125], [100, 121], [104, 116]]} c={t.line} w={2.6} />
      <L pts={[[104, 116], [107, 118]]} c={t.line} w={2} />
      {/* Daga: hoja pálida */}
      <F d={o([[24, 96], [32, 92], [62, 146], [56, 150]], seed + 7, 0.4, 1, 0.4)} c={CREAM} />
      <F d={blob(64, 156, 14, 12, seed + 8, 0.08)} c={t.mid} />
    </Frame>
  );
}

export function MageArt({ seed }: { seed: number }) {
  const t = T('red');
  return (
    <Frame seed={seed}>
      {/* Túnica */}
      <F d={o([[22, 204], [34, 158], [66, 134], [134, 134], [166, 156], [178, 204]], seed + 1, 1.4)} c={t.deep} offset />
      {/* Cara alargada, mira a la derecha */}
      <F d={o([[80, 82], [118, 78], [126, 96], [122, 114], [82, 114], [78, 98]], seed + 2, 0.8)} c={t.pale} offset />
      {/* Barba pálida (acento) */}
      <F d={o([[76, 106], [124, 104], [130, 128], [118, 160], [104, 182], [90, 162], [74, 128]], seed + 3, 1)} c={CREAM} />
      <L pts={[[94, 132], [98, 154], [102, 170]]} c={mix(CREAM, t.line, 0.35)} w={1.6} />
      <L pts={[[112, 130], [112, 150], [106, 166]]} c={mix(CREAM, t.line, 0.35)} w={1.6} />
      {/* Nariz enorme */}
      <F d={o([[106, 92], [130, 106], [128, 116], [108, 114]], seed + 4, 0.4, 0, 0.7)} c={t.pale} offset />
      {/* Bigote */}
      <F d={o([[82, 118], [100, 110], [114, 112], [130, 122], [114, 120], [100, 118], [90, 122]], seed + 5, 0.4, 0, 0.6)} c={CREAM} />
      {/* Ojos con cejas pobladas pálidas */}
      <Eye x={96} y={98} t={t} look={1} w={6} lid={0.5} />
      <Eye x={117} y={97} t={t} look={1} w={4.8} lid={0.5} />
      <F d={o([[86, 90], [102, 88], [108, 93], [90, 93]], seed + 6, 0.3, 0, 0.6)} c={CREAM} />
      <F d={o([[112, 92], [122, 85], [130, 87], [120, 93]], seed + 7, 0.3, 0, 0.6)} c={CREAM} />
      {/* Sombrero */}
      <F d={blob(100, 80, 66, 11, seed + 8, 0.05)} c={t.dark} />
      <F d={o([[58, 78], [144, 78], [132, 62], [118, 48], [122, 20], [142, 6], [110, 8], [94, 34], [78, 60]], seed + 9, 0.6)} c={t.mid} />
      <F d={o([[64, 70], [138, 70], [142, 78], [60, 78]], seed + 10, 0.4, 1)} c={t.deep} />
      <F d={o([[108, 36], [111, 43], [118, 45], [111, 48], [109, 55], [106, 48], [99, 45], [106, 42]], seed + 11, 0.2, 0, 0.3)} c={CREAM} />
      {/* Orbe pálido sobre la mano */}
      <F d={blob(44, 122, 17, 17, seed + 12, 0.04, 10)} c={CREAM} />
      <path d={blob(44, 122, 24, 24, seed + 13, 0.04, 10)} fill="none" stroke={t.mid} strokeWidth={2} strokeDasharray="4 6" />
      <F d={o([[24, 138], [34, 134], [44, 139], [54, 134], [64, 138], [60, 150], [46, 158], [30, 154]], seed + 14, 0.4, 0, 0.6)} c={t.pale} />
    </Frame>
  );
}

export function ClericArt({ seed }: { seed: number }) {
  const t = T('blue');
  return (
    <Frame seed={seed}>
      {/* Báculo: línea con sol pálido */}
      <F d={o([[158, 56], [165, 56], [166, 204], [159, 204]], seed + 1, 0.3, 1)} c={t.dark} />
      <F d={blob(162, 44, 13, 13, seed + 2, 0.05, 9)} c={CREAM} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = (i * Math.PI) / 4 + 0.2;
        return <L key={i} pts={[[162 + Math.cos(a) * 17, 44 + Math.sin(a) * 17], [162 + Math.cos(a) * 23, 44 + Math.sin(a) * 23]]} c={CREAM} w={2.6} />;
      })}
      {/* Vestiduras con franja pálida */}
      <F d={o([[20, 204], [32, 156], [64, 132], [136, 132], [168, 156], [180, 204]], seed + 3, 1.4)} c={t.deep} offset />
      <F d={o([[86, 134], [114, 134], [118, 204], [82, 204]], seed + 4, 0.5)} c={t.mid} />
      <F d={blob(100, 170, 8, 8, seed + 5, 0.06, 8)} c={CREAM} />
      {/* Cara: mira a la izquierda, mentón firme */}
      <F d={o([[76, 86], [118, 84], [124, 100], [120, 122], [100, 134], [80, 126], [76, 104]], seed + 6, 0.8)} c={t.pale} offset />
      <F d={o([[82, 98], [62, 112], [66, 118], [82, 116]], seed + 7, 0.4, 0, 0.6)} c={t.pale} offset />
      {/* Barba corta */}
      <F d={o([[78, 112], [86, 122], [100, 124], [116, 118], [120, 112], [118, 128], [100, 140], [82, 132]], seed + 8, 0.4, 0, 0.6)} c={t.dark} />
      {/* Mano en el báculo */}
      <F d={blob(162, 140, 12, 13, seed + 9, 0.08)} c={t.pale} />
      {/* Mitra */}
      <F d={o([[72, 90], [70, 58], [86, 34], [100, 18], [114, 34], [130, 58], [128, 90]], seed + 10, 0.6)} c={t.mid} />
      <F d={o([[95, 24], [105, 24], [106, 88], [94, 88]], seed + 11, 0.3, 0)} c={t.pale} />
      <F d={o([[68, 82], [132, 80], [132, 90], [68, 92]], seed + 12, 0.4, 1)} c={t.dark} />
      {/* Rasgos severos */}
      <Eye x={88} y={102} t={t} look={-1} w={6.5} lid={0.55} />
      <Eye x={107} y={101} t={t} look={-1} w={5.5} lid={0.55} />
      <L pts={[[80, 93], [88, 94], [96, 98]]} c={t.line} w={3} />
      <L pts={[[100, 97], [108, 93], [116, 93]]} c={t.line} w={3} />
      <L pts={[[92, 128], [104, 126]]} c={CREAM} w={2.4} />
      <L pts={[[116, 104], [120, 116]]} c={t.line} w={1.6} />
    </Frame>
  );
}

// ---------- Monsters ----------

export function GhoulArt({ seed }: { seed: number }) {
  const t = T('ghoul');
  return (
    <Frame seed={seed}>
      {/* Cuerpo encorvado */}
      <F d={o([[20, 204], [30, 150], [62, 118], [112, 108], [154, 120], [176, 160], [180, 204]], seed + 1, 1.6)} c={t.deep} offset />
      {/* Brazos largos */}
      <path d={stroke([[56, 140], [38, 170], [44, 200]])} stroke={t.mid} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d={stroke([[150, 136], [168, 166], [158, 198]])} stroke={t.mid} strokeWidth={14} fill="none" strokeLinecap="round" />
      {/* Cabeza adelantada, mandíbula colgante */}
      <F d={o([[60, 96], [74, 74], [104, 70], [126, 84], [128, 108], [116, 138], [92, 146], [68, 134]], seed + 2, 1)} c={t.pale} offset />
      {/* Cuencas hundidas */}
      <F d={blob(82, 100, 11, 9, seed + 3, 0.12, 7)} c={t.dark} />
      <F d={blob(108, 98, 10, 8, seed + 4, 0.12, 7)} c={t.dark} />
      <circle cx={84} cy={101} r={2.8} fill={CREAM} />
      <circle cx={110} cy={99} r={2.6} fill={CREAM} />
      {/* Boca abierta con dientes pálidos */}
      <F d={o([[74, 120], [114, 116], [110, 134], [80, 136]], seed + 5, 0.8)} c={t.dark} />
      {[80, 89, 98, 106].map((x, i) => (
        <F key={x} d={o([[x, 120 - (i % 2)], [x + 6, 119 - (i % 2)], [x + 3, 127]], seed + 6 + i, 0.2, 0, 0.5)} c={CREAM} />
      ))}
      <L pts={[[66, 92], [80, 88], [92, 92]]} c={t.line} w={2.6} />
      <L pts={[[100, 90], [112, 86], [122, 90]]} c={t.line} w={2.6} />
      <L pts={[[94, 106], [98, 114]]} c={t.line} w={2} />
    </Frame>
  );
}

export function SkeletonArt({ seed }: { seed: number }) {
  const t = T('bone');
  const bone = (pts: Pt[], w: number) => (
    <path d={stroke(pts)} stroke={t.mid} strokeWidth={w} fill="none" strokeLinecap="round" />
  );
  return (
    <Frame seed={seed}>
      {/* Hombros y costillas */}
      <F d={blob(56, 152, 22, 13, seed + 1, 0.1)} c={t.deep} />
      <F d={blob(144, 152, 22, 13, seed + 2, 0.1)} c={t.deep} />
      {bone([[100, 128], [101, 166], [99, 204]], 8)}
      {[154, 172, 190].map((y, i) => (
        <g key={y}>
          {bone([[100 - 34 + i * 4, y + 6], [100 - 18, y - 2], [100, y]], 6)}
          {bone([[100 + 34 - i * 4, y + 6], [100 + 18, y - 2], [100, y]], 6)}
        </g>
      ))}
      {/* Mandíbula */}
      <F d={o([[78, 112], [122, 112], [118, 134], [82, 134]], seed + 3, 0.8)} c={t.mid} />
      {/* Cráneo alargado */}
      <F d={o([[64, 84], [72, 54], [100, 40], [128, 54], [136, 84], [126, 112], [74, 112]], seed + 4, 0.8)} c={t.pale} offset />
      {/* Cuencas y nariz */}
      <F d={blob(86, 86, 11, 13, seed + 5, 0.12, 7)} c={BG} />
      <F d={blob(114, 86, 11, 13, seed + 6, 0.12, 7)} c={BG} />
      <circle cx={88} cy={88} r={2.4} fill={CREAM} />
      <circle cx={112} cy={88} r={2.4} fill={CREAM} />
      <F d={o([[100, 98], [106, 108], [94, 108]], seed + 7, 0.3, 0, 0.5)} c={BG} />
      {/* Dientes */}
      <L pts={[[80, 118], [120, 118]]} c={t.line} w={2} />
      {[86, 94, 102, 110].map((x) => (
        <L key={x} pts={[[x + 2, 113], [x + 2, 124]]} c={t.line} w={1.8} />
      ))}
      <L pts={[[78, 66], [90, 72]]} c={t.line} w={1.6} />
    </Frame>
  );
}

export function RatArt({ seed }: { seed: number }) {
  const t = T('rat');
  return (
    <Frame seed={seed}>
      {/* Cola */}
      <path d={stroke([[160, 160], [190, 168], [186, 194], [150, 194]])} stroke={t.mid} strokeWidth={5} fill="none" strokeLinecap="round" />
      {/* Cuerpo */}
      <F d={blob(118, 150, 60, 40, seed + 1, 0.07)} c={t.deep} offset />
      <F d={blob(84, 188, 12, 7, seed + 2, 0.1, 7)} c={t.mid} />
      <F d={blob(144, 190, 12, 7, seed + 3, 0.1, 7)} c={t.mid} />
      {/* Oreja */}
      <F d={blob(86, 96, 17, 19, seed + 4, 0.08)} c={t.mid} />
      <F d={blob(86, 97, 9, 11, seed + 5, 0.08, 7)} c={t.pale} />
      {/* Cabeza puntiaguda */}
      <F d={o([[22, 130], [60, 100], [100, 108], [100, 148], [64, 158]], seed + 6, 0.8)} c={t.pale} offset />
      <F d={blob(23, 130, 6, 5, seed + 7, 0.1, 6)} c={t.dark} />
      {/* Ojo pícaro */}
      <Eye x={60} y={120} t={t} look={-1} w={7} lid={0.4} />
      <L pts={[[50, 110], [60, 108], [70, 112]]} c={t.line} w={2.6} />
      {/* Bigotes y dientes */}
      <L pts={[[30, 134], [8, 140]]} c={t.line} w={1.6} />
      <L pts={[[30, 128], [10, 122]]} c={t.line} w={1.6} />
      <L pts={[[36, 142], [62, 146]]} c={t.line} w={2} />
      <F d={o([[42, 143], [48, 143], [46, 151], [43, 151]], seed + 8, 0.2, 0)} c={CREAM} />
    </Frame>
  );
}
