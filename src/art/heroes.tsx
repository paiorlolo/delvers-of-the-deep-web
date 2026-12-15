// Retratos de Heroes: "UPA con más detalle" (ART_DIRECTION, 2026-12-15).
// Tres cuartos, expresión, cel-shading de dos tonos plano, contornos gruesos de la misma gama,
// fondo de mazmorra con antorcha. Sin degradados. viewBox 200×200.

import { useId } from 'react';
import { HUES, type HueName } from './palette';
import { blob, organic, stroke } from './shapes';

type Pt = [number, number];
const INK_W = 3.6;

/** Forma con sombra y luz planas recortadas a su contorno. */
function Cel({ d, hue, shadow, light, ink = INK_W, tone = 'fill' }: {
  d: string;
  hue: HueName;
  shadow?: string;
  light?: string;
  ink?: number;
  tone?: 'fill' | 'light' | 'shade';
}) {
  const id = useId();
  const h = HUES[hue];
  const shadowTone = tone === 'light' ? h.fill : tone === 'shade' ? h.ink : h.shade;
  const lightTone = tone === 'shade' ? h.fill : h.light;
  return (
    <g>
      <clipPath id={id}><path d={d} /></clipPath>
      <path d={d} fill={h[tone]} />
      <g clipPath={`url(#${id})`}>
        {shadow && <path d={shadow} fill={shadowTone} opacity={tone === 'shade' ? 0.55 : 1} />}
        {light && <path d={light} fill={lightTone} />}
      </g>
      {ink > 0 && <path d={d} fill="none" stroke={h.ink} strokeWidth={ink} strokeLinejoin="round" strokeLinecap="round" />}
    </g>
  );
}

function Line({ pts, hue, w = 3 }: { pts: Pt[]; hue: HueName; w?: number }) {
  return <path d={stroke(pts)} fill="none" stroke={HUES[hue].ink} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
}

const o = (pts: Pt[], seed: number, jitter = 1.2, sub = 1, t = 0.5) => organic(pts, seed, jitter, sub, t);

// ---------- Escenario ----------

function Torch({ x, y }: { x: number; y: number }) {
  return (
    <g>
      {/* Resplandor: anillos planos semitransparentes. */}
      <circle cx={x} cy={y - 8} r={44} fill="#e8b631" opacity={0.1} />
      <circle cx={x} cy={y - 8} r={30} fill="#e8b631" opacity={0.14} />
      <Cel d={o([[x - 7, y + 4], [x + 7, y + 4], [x + 4, y + 34], [x - 4, y + 34]], 901, 0.6, 0)} hue="rat" ink={2.6} />
      <Cel d={o([[x - 12, y + 2], [x + 12, y + 2], [x + 9, y + 10], [x - 9, y + 10]], 902, 0.5, 0)} hue="slate" tone="light" ink={2.6} />
      <Cel d={o([[x, y - 34], [x + 9, y - 16], [x + 11, y - 4], [x, y + 4], [x - 11, y - 4], [x - 8, y - 18], [x - 3, y - 14]], 903, 0.8, 0, 0.7)} hue="red" tone="light" ink={2.4} />
      <path d={o([[x, y - 20], [x + 5, y - 8], [x, y + 1], [x - 5, y - 8]], 904, 0.4, 0, 0.7)} fill="#f6dc8a" />
    </g>
  );
}

function DungeonBg({ seed, torch }: { seed: number; torch: 'left' | 'right' }) {
  const bricks: string[] = [];
  for (let row = 0; row < 8; row++) {
    const y = row * 26 - 4;
    const shift = row % 2 === 0 ? -20 : 4;
    for (let col = 0; col < 6; col++) {
      const x = shift + col * 46;
      bricks.push(o([[x + 2, y + 2], [x + 43, y + 2], [x + 43, y + 23], [x + 2, y + 23]], seed + row * 10 + col, 1.4, 1, 0.45));
    }
  }
  return (
    <g>
      <rect width={200} height={200} fill={HUES.slate.ink} />
      {bricks.map((d, i) => (
        <path key={i} d={d} fill={i % 3 === 0 ? HUES.slate.fill : HUES.slate.shade} stroke={HUES.slate.ink} strokeWidth={2.4} />
      ))}
      <Torch x={torch === 'left' ? 30 : 170} y={74} />
    </g>
  );
}

/** Marco orgánico del retrato: recorta la escena y dibuja el borde. */
export function HeroPortraitFrame({ seed, children }: { seed: number; children: React.ReactNode }) {
  const id = useId();
  const frame = o([[5, 5], [195, 4], [196, 195], [4, 196]], seed, 0.8, 2, 0.35);
  return (
    <g>
      <clipPath id={id}><path d={frame} /></clipPath>
      <g clipPath={`url(#${id})`}>{children}</g>
      <path d={frame} fill="none" stroke={HUES.slate.ink} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
}

// ---------- Rasgos ----------

/** Ojo de tres cuartos: blanco, pupila desplazada hacia donde mira. */
function Eye({ x, y, look = 1, w = 6, h = 4.5, hue = 'skin' }: { x: number; y: number; look?: number; w?: number; h?: number; hue?: HueName }) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx={w} ry={h} fill="#f6f0de" stroke={HUES[hue].ink} strokeWidth={2} />
      <circle cx={x + look * 2} cy={y + 0.5} r={2.6} fill={HUES[hue].ink} />
    </g>
  );
}

// ---------- Heroes ----------

export function WarriorArt({ seed }: { seed: number }) {
  return (
    <HeroPortraitFrame seed={seed}>
      <DungeonBg seed={seed} torch="left" />
      {/* Capa */}
      <Cel d={o([[14, 204], [20, 150], [48, 118], [152, 116], [182, 150], [190, 204]], seed + 1, 2)} hue="yellow"
        shadow={blob(150, 170, 60, 70, seed + 2)} />
      {/* Peto */}
      <Cel d={o([[40, 204], [46, 152], [70, 132], [132, 132], [154, 150], [160, 204]], seed + 3, 1.5)} hue="steel"
        shadow={o([[36, 140], [86, 134], [80, 210], [30, 210]], seed + 4, 2, 1)}
        light={o([[118, 140], [140, 150], [146, 200], [126, 200]], seed + 5, 1.5, 0)} />
      <Line pts={[[100, 140], [100, 198]]} hue="steel" w={2.6} />
      <Cel d={blob(100, 168, 11, 11, seed + 6, 0.06, 8)} hue="yellow" ink={2.6} />
      {/* Hombreras */}
      <Cel d={blob(52, 142, 28, 19, seed + 7, 0.06)} hue="steel" shadow={blob(44, 152, 26, 14, seed + 8)} />
      <Cel d={blob(148, 140, 28, 19, seed + 9, 0.06)} hue="steel" shadow={blob(140, 152, 26, 12, seed + 10)} light={blob(156, 132, 12, 7, seed + 11)} />
      <circle cx={40} cy={140} r={3} fill={HUES.yellow.fill} stroke={HUES.yellow.ink} strokeWidth={1.6} />
      <circle cx={160} cy={138} r={3} fill={HUES.yellow.fill} stroke={HUES.yellow.ink} strokeWidth={1.6} />
      {/* Gola */}
      <Cel d={o([[80, 124], [124, 124], [120, 140], [84, 140]], seed + 12, 1)} hue="steel" tone="shade" ink={3} />
      {/* Cara (tres cuartos, mira a la derecha) */}
      <Cel d={o([[78, 86], [120, 82], [128, 98], [126, 114], [116, 128], [96, 132], [82, 122], [77, 104]], seed + 13, 1)} hue="skin"
        shadow={o([[70, 84], [90, 86], [88, 134], [70, 134]], seed + 14, 1.5, 0)} />
      {/* Penacho */}
      <Cel d={o([[98, 48], [106, 30], [98, 14], [78, 8], [56, 16], [44, 34], [52, 40], [66, 30], [84, 32]], seed + 15, 1.2)} hue="yellow"
        shadow={o([[40, 30], [70, 22], [70, 50], [40, 50]], seed + 16, 2, 0)} />
      {/* Yelmo */}
      <Cel d={o([[68, 104], [66, 72], [82, 48], [108, 42], [130, 54], [138, 80], [136, 104], [126, 100], [124, 88], [82, 90], [80, 108]], seed + 17, 1)} hue="steel"
        shadow={o([[60, 60], [88, 56], [86, 112], [60, 112]], seed + 18, 2, 0)}
        light={o([[112, 50], [128, 58], [132, 76], [120, 70]], seed + 19, 1, 0)} />
      <Line pts={[[80, 89], [104, 87], [126, 88]]} hue="steel" w={3} />
      <Cel d={o([[100, 44], [108, 44], [108, 88], [100, 88]], seed + 20, 0.5, 0)} hue="yellow" tone="shade" ink={2.6} />
      {/* Rasgos */}
      <Line pts={[[90, 93], [97, 95], [104, 99]]} hue="skin" w={4} />
      <Line pts={[[112, 99], [119, 94], [125, 93]]} hue="skin" w={4} />
      <Eye x={99} y={103} look={1} />
      <Eye x={119} y={102} look={1} w={5} />
      <Line pts={[[112, 100], [118, 112], [111, 115]]} hue="skin" w={2.8} />
      <Cel d={o([[98, 119], [120, 117], [119, 124], [99, 126]], seed + 21, 0.5, 0)} hue="bone" tone="light" ink={2.6} />
      <Line pts={[[99, 122], [119, 120]]} hue="bone" w={1.6} />
      {/* Espada */}
      <Cel d={o([[160, 14], [174, 18], [168, 128], [158, 127]], seed + 22, 0.8, 1, 0.4)} hue="steel"
        light={o([[166, 16], [174, 18], [168, 128], [163, 128]], seed + 23, 0.4, 0)} />
      <Cel d={o([[140, 126], [186, 130], [184, 139], [140, 136]], seed + 24, 0.6, 0)} hue="yellow" shadow={o([[130, 134], [200, 134], [200, 150], [130, 150]], 1, 0, 0)} />
      <Cel d={o([[156, 138], [167, 139], [165, 172], [154, 171]], seed + 25, 0.5, 0)} hue="rat" ink={2.8} />
      <Cel d={blob(160, 152, 15, 13, seed + 26, 0.08)} hue="steel" shadow={blob(154, 160, 12, 8, seed + 27)} />
      <Cel d={blob(159, 176, 7, 6, seed + 28, 0.08, 7)} hue="yellow" ink={2.6} />
    </HeroPortraitFrame>
  );
}

export function RogueArt({ seed }: { seed: number }) {
  return (
    <HeroPortraitFrame seed={seed}>
      <DungeonBg seed={seed} torch="right" />
      {/* Capa */}
      <Cel d={o([[20, 204], [32, 150], [64, 124], [138, 124], [168, 150], [180, 204]], seed + 1, 2)} hue="green"
        shadow={o([[100, 120], [190, 120], [190, 210], [110, 210]], seed + 2, 3, 1)} />
      {/* Correa con hebilla */}
      <Cel d={o([[60, 134], [72, 128], [154, 196], [142, 204]], seed + 3, 0.8, 1)} hue="rat" ink={2.8} />
      <Cel d={o([[100, 158], [112, 158], [112, 170], [100, 170]], seed + 4, 0.5, 0)} hue="yellow" ink={2.4} />
      {/* Capucha (fondo) */}
      <Cel d={o([[50, 150], [54, 96], [68, 58], [98, 36], [132, 50], [150, 90], [152, 150]], seed + 5, 1.5)} hue="green" tone="shade" ink={3.4} />
      {/* Cara (tres cuartos, mira a la izquierda), sombreada por la capucha */}
      <Cel d={o([[76, 92], [114, 86], [124, 100], [120, 120], [104, 134], [86, 128], [76, 112]], seed + 6, 1)} hue="skin"
        shadow={o([[60, 70], [140, 70], [140, 100], [60, 104]], seed + 7, 1.5, 1)} />
      {/* Antifaz */}
      <Cel d={o([[74, 96], [124, 91], [125, 104], [75, 109]], seed + 8, 0.6, 1)} hue="slate" ink={2.8} />
      <path d={o([[82, 99], [96, 97], [95, 103], [83, 104]], seed + 9, 0.3, 0)} fill="#f6f0de" />
      <path d={o([[104, 97], [116, 95], [115, 101], [105, 102]], seed + 10, 0.3, 0)} fill="#f6f0de" />
      <circle cx={86} cy={101} r={2.4} fill={HUES.slate.ink} />
      <circle cx={108} cy={99} r={2.4} fill={HUES.slate.ink} />
      {/* Cejas pícaras */}
      <Line pts={[[80, 92], [88, 89], [96, 91]]} hue="skin" w={3.6} />
      <Line pts={[[104, 88], [112, 85], [119, 88]]} hue="skin" w={3.6} />
      {/* Sonrisa ladeada */}
      <Line pts={[[86, 118], [96, 122], [106, 117], [109, 113]]} hue="skin" w={3} />
      <Line pts={[[84, 110], [80, 114]]} hue="skin" w={2.4} />
      {/* Capucha (borde frontal) */}
      <Cel d={o([[62, 122], [66, 84], [80, 60], [104, 50], [130, 60], [140, 88], [136, 122], [128, 96], [116, 74], [98, 68], [82, 76], [72, 98]], seed + 11, 1.2)} hue="green"
        light={o([[112, 54], [132, 62], [140, 88], [130, 80]], seed + 12, 1, 0)} />
      {/* Daga */}
      <Cel d={o([[26, 92], [36, 88], [68, 146], [60, 151]], seed + 13, 0.6, 1, 0.4)} hue="steel"
        light={o([[31, 89], [36, 88], [68, 146], [64, 148]], seed + 14, 0.3, 0)} />
      <Cel d={o([[50, 146], [72, 134], [76, 140], [54, 153]], seed + 15, 0.5, 0)} hue="yellow" tone="shade" ink={2.6} />
      {/* Guante de cuero empuñando la daga */}
      <Cel d={o([[56, 150], [66, 140], [80, 142], [86, 152], [82, 164], [66, 168], [56, 162]], seed + 16, 0.6, 0, 0.6)} hue="rat"
        shadow={blob(70, 166, 14, 6, 5)} />
      <Line pts={[[66, 146], [78, 150]]} hue="rat" w={2} />
      <Line pts={[[64, 153], [80, 157]]} hue="rat" w={2} />
    </HeroPortraitFrame>
  );
}

export function MageArt({ seed }: { seed: number }) {
  return (
    <HeroPortraitFrame seed={seed}>
      <DungeonBg seed={seed} torch="right" />
      {/* Túnica */}
      <Cel d={o([[22, 204], [34, 152], [66, 130], [134, 130], [166, 152], [178, 204]], seed + 1, 2)} hue="red"
        shadow={o([[20, 140], [80, 130], [76, 210], [20, 210]], seed + 2, 2, 1)} />
      <Cel d={o([[84, 132], [118, 132], [124, 204], [78, 204]], seed + 3, 1)} hue="red" tone="shade" ink={3} />
      {/* Cara */}
      <Cel d={o([[78, 80], [120, 78], [128, 94], [124, 112], [80, 112], [76, 96]], seed + 4, 1)} hue="skin"
        shadow={o([[70, 76], [90, 76], [90, 116], [70, 116]], seed + 5, 1, 0)} />
      {/* Barba */}
      <Cel d={o([[72, 104], [126, 102], [132, 128], [120, 160], [102, 180], [86, 160], [70, 128]], seed + 6, 1.6)} hue="bone" tone="light"
        shadow={o([[60, 100], [92, 100], [96, 190], [60, 190]], seed + 7, 2, 1)} />
      <Line pts={[[92, 130], [96, 150], [100, 168]]} hue="bone" w={2} />
      <Line pts={[[110, 128], [110, 148], [104, 166]]} hue="bone" w={2} />
      {/* Bigote */}
      <Cel d={o([[80, 116], [98, 106], [112, 108], [128, 118], [114, 118], [102, 114], [92, 118]], seed + 8, 0.6, 0, 0.6)} hue="bone" tone="light" ink={2.8} />
      {/* Nariz */}
      <Cel d={blob(110, 101, 8, 7, seed + 9, 0.08, 7)} hue="skin" ink={2.6} shadow={blob(106, 106, 6, 4, 1)} />
      {/* Ojos y cejas gruñonas */}
      <Eye x={95} y={96} look={1} w={5} h={4} />
      <Eye x={120} y={95} look={1} w={4.4} h={3.8} />
      <Cel d={o([[84, 88], [100, 88], [106, 93], [88, 92]], seed + 10, 0.4, 0, 0.6)} hue="bone" tone="light" ink={2.4} />
      <Cel d={o([[114, 92], [124, 85], [130, 87], [120, 92]], seed + 11, 0.4, 0, 0.6)} hue="bone" tone="light" ink={2.4} />
      {/* Sombrero */}
      <Cel d={blob(100, 80, 66, 12, seed + 12, 0.05)} hue="red" tone="shade" ink={3.4} />
      <Cel d={o([[58, 78], [144, 78], [132, 62], [118, 48], [122, 20], [142, 6], [110, 8], [94, 34], [78, 60]], seed + 13, 1.2)} hue="red"
        shadow={o([[50, 50], [96, 30], [96, 80], [50, 80]], seed + 14, 2, 0)} />
      <Cel d={o([[64, 70], [138, 70], [142, 79], [60, 79]], seed + 15, 0.6, 1)} hue="yellow" ink={2.8} />
      <Cel d={o([[108, 34], [111, 42], [119, 44], [111, 47], [109, 56], [106, 47], [98, 44], [106, 41]], seed + 16, 0.3, 0, 0.3)} hue="yellow" ink={2.2} />
      {/* Orbe en la mano */}
      <circle cx={44} cy={124} r={34} fill={HUES.red.light} opacity={0.14} />
      <circle cx={44} cy={124} r={25} fill={HUES.red.light} opacity={0.2} />
      <Cel d={blob(44, 124, 18, 18, seed + 17, 0.04, 10)} hue="red" tone="light" light={blob(38, 117, 7, 6, seed + 18)} ink={3} />
      <path d={o([[44, 114], [47, 121], [54, 124], [47, 127], [44, 134], [41, 127], [34, 124], [41, 121]], seed + 19, 0.2, 0, 0.3)} fill={HUES.yellow.fill} stroke={HUES.red.ink} strokeWidth={1.6} />
      {/* Mano ahuecada bajo el orbe */}
      <Cel d={o([[24, 138], [32, 134], [40, 139], [48, 134], [56, 139], [64, 136], [62, 148], [52, 160], [36, 162], [26, 152]], seed + 20, 0.6, 0, 0.6)} hue="skin"
        shadow={blob(40, 160, 22, 7, 2)} />
      <Line pts={[[40, 140], [40, 148]]} hue="skin" w={2} />
      <Line pts={[[48, 140], [49, 148]]} hue="skin" w={2} />
      <Line pts={[[56, 141], [56, 148]]} hue="skin" w={2} />
      <path d={o([[20, 96], [22, 101], [27, 102], [22, 104], [20, 109], [18, 104], [13, 102], [18, 101]], 7, 0.2, 0, 0.3)} fill={HUES.yellow.light} />
      <path d={o([[70, 108], [71, 111], [74, 112], [71, 113], [70, 116], [69, 113], [66, 112], [69, 111]], 8, 0.1, 0, 0.3)} fill={HUES.yellow.light} />
    </HeroPortraitFrame>
  );
}

export function ClericArt({ seed }: { seed: number }) {
  return (
    <HeroPortraitFrame seed={seed}>
      <DungeonBg seed={seed} torch="left" />
      {/* Túnica azul con tabardo */}
      <Cel d={o([[20, 204], [32, 150], [66, 128], [134, 128], [168, 150], [180, 204]], seed + 1, 2)} hue="blue"
        shadow={o([[100, 124], [190, 124], [190, 210], [104, 210]], seed + 2, 2, 1)} />
      <Cel d={o([[80, 132], [120, 132], [126, 204], [74, 204]], seed + 3, 1)} hue="bone" tone="light"
        shadow={o([[100, 130], [130, 130], [130, 210], [100, 210]], seed + 4, 1, 0)} />
      <Cel d={blob(100, 168, 11, 11, seed + 5, 0.06, 8)} hue="yellow" ink={2.6} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = (i * Math.PI) / 4;
        return <Line key={i} pts={[[100 + Math.cos(a) * 14, 168 + Math.sin(a) * 14], [100 + Math.cos(a) * 19, 168 + Math.sin(a) * 19]]} hue="yellow" w={2.6} />;
      })}
      {/* Cara (tres cuartos, mira a la izquierda) con barba corta */}
      <Cel d={o([[74, 86], [118, 84], [124, 100], [120, 118], [100, 130], [80, 122], [74, 104]], seed + 6, 1)} hue="skin"
        shadow={o([[110, 80], [130, 80], [130, 130], [108, 130]], seed + 7, 1, 0)} />
      <Cel d={o([[74, 106], [80, 116], [92, 120], [106, 120], [118, 112], [122, 106], [118, 128], [100, 140], [80, 130]], seed + 8, 0.8, 0, 0.6)} hue="rat" ink={3} />
      <Cel d={o([[90, 118], [110, 117], [106, 124], [93, 124]], seed + 9, 0.3, 0)} hue="red" tone="shade" ink={2.4} />
      {/* Ojos y cejas severas */}
      <Eye x={86} y={100} look={-1} />
      <Eye x={106} y={99} look={-1} w={5.4} />
      <Line pts={[[78, 92], [86, 93], [94, 96]]} hue="rat" w={4} />
      <Line pts={[[100, 95], [108, 91], [116, 91]]} hue="rat" w={4} />
      <Line pts={[[96, 100], [92, 110], [97, 112]]} hue="skin" w={2.8} />
      {/* Mitra */}
      <Cel d={o([[70, 88], [68, 58], [84, 34], [100, 18], [116, 34], [132, 58], [130, 88]], seed + 10, 1)} hue="bone" tone="light"
        shadow={o([[104, 14], [140, 40], [140, 92], [106, 92]], seed + 11, 1, 0)} />
      <Cel d={o([[94, 26], [106, 26], [108, 86], [92, 86]], seed + 12, 0.4, 0)} hue="blue" ink={2.6} />
      <Cel d={o([[68, 78], [132, 78], [132, 88], [68, 88]], seed + 13, 0.5, 1)} hue="yellow" ink={2.8} />
      <Cel d={blob(100, 52, 7, 7, seed + 14, 0.06, 7)} hue="yellow" ink={2.2} />
      {/* Báculo con sol */}
      <circle cx={162} cy={46} r={34} fill={HUES.yellow.fill} opacity={0.12} />
      <circle cx={162} cy={46} r={24} fill={HUES.yellow.fill} opacity={0.16} />
      <Cel d={o([[157, 58], [166, 58], [168, 204], [159, 204]], seed + 15, 0.5, 1)} hue="rat" ink={2.8} />
      <Cel d={blob(162, 46, 13, 13, seed + 16, 0.05, 9)} hue="yellow" light={blob(158, 42, 5, 4, 3)} ink={3} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = (i * Math.PI) / 4 + 0.2;
        return <Line key={i} pts={[[162 + Math.cos(a) * 17, 46 + Math.sin(a) * 17], [162 + Math.cos(a) * 24, 46 + Math.sin(a) * 24]]} hue="yellow" w={3} />;
      })}
      <Cel d={blob(162, 140, 13, 14, seed + 17, 0.08)} hue="skin" shadow={blob(168, 146, 8, 10, 4)} />
    </HeroPortraitFrame>
  );
}
