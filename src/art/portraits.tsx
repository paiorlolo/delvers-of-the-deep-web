// Ilustraciones de Heroes y Monsters en cartoon plano tipo Orc (ART_DIRECTION 2026-12-15):
// formas grandes, sombra plana de 1-2 tonos, línea oscura de la misma gama, fondo de papel
// con formas geométricas planas. Sin degradados ni facetado. viewBox 200×200.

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

/**
 * Fondo de ilustración tipo carta de referencia (Orc): papel crema con grandes formas
 * geométricas planas en la gama indicada. Sin degradados.
 */
function PaperBg({ seed, hue, side }: { seed: number; hue: HueName; side: 'left' | 'right' }) {
  const h = HUES[hue];
  const flip = (pts: Pt[]): Pt[] => (side === 'left' ? pts : pts.map(([x, y]) => [200 - x, y] as Pt));
  return (
    <g>
      <rect width={200} height={200} fill="#efe3c8" />
      <path d={o(flip([[40, 210], [120, -10], [210, -10], [210, 210]]), seed + 900, 2, 1, 0.3)} fill={h.light} />
      <path d={o(flip([[110, 210], [175, 30], [210, 50], [210, 210]]), seed + 901, 2, 1, 0.3)} fill={h.fill} opacity={0.55} />
      <path d={o(flip([[-10, 150], [60, 120], [40, 210], [-10, 210]]), seed + 902, 2, 1, 0.3)} fill={h.light} opacity={0.7} />
    </g>
  );
}

/** Recorte de la ilustración (el marco lo pone la carta). */
export function ArtFrame({ children }: { children: React.ReactNode }) {
  const id = useId();
  return (
    <g>
      <clipPath id={id}><rect width={200} height={200} /></clipPath>
      <g clipPath={`url(#${id})`}>{children}</g>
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
    <ArtFrame>
      <PaperBg seed={seed} hue={'yellow'} side="left" />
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
    </ArtFrame>
  );
}

export function RogueArt({ seed }: { seed: number }) {
  return (
    <ArtFrame>
      <PaperBg seed={seed} hue={'green'} side="right" />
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
    </ArtFrame>
  );
}

export function MageArt({ seed }: { seed: number }) {
  return (
    <ArtFrame>
      <PaperBg seed={seed} hue={'red'} side="right" />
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
    </ArtFrame>
  );
}

export function ClericArt({ seed }: { seed: number }) {
  return (
    <ArtFrame>
      <PaperBg seed={seed} hue={'blue'} side="left" />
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
    </ArtFrame>
  );
}

// ---------- Monsters ----------

/** Miembro o hueso: trazo grueso con contorno de la misma gama. */
function Limb({ pts, hue, w, tone = 'fill' }: { pts: Pt[]; hue: HueName; w: number; tone?: 'fill' | 'light' | 'shade' }) {
  const h = HUES[hue];
  return (
    <g>
      <path d={stroke(pts)} fill="none" stroke={h.ink} strokeWidth={w + INK_W * 1.6} strokeLinecap="round" strokeLinejoin="round" />
      <path d={stroke(pts)} fill="none" stroke={h[tone]} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

export function GhoulArt({ seed }: { seed: number }) {
  return (
    <ArtFrame>
      <PaperBg seed={seed} hue="red" side="right" />
      {/* Cuerpo encorvado */}
      <Cel d={o([[16, 204], [28, 150], [60, 116], [112, 106], [156, 118], [180, 160], [184, 204]], seed + 1, 2)} hue="ghoul"
        shadow={o([[120, 100], [200, 120], [200, 210], [126, 210]], seed + 2, 2, 1)} />
      {/* Brazos largos con garras */}
      <Limb pts={[[58, 136], [40, 166], [46, 196]]} hue="ghoul" w={14} />
      <Limb pts={[[150, 132], [170, 164], [160, 194]]} hue="ghoul" w={14} tone="shade" />
      {[[40, 198], [48, 200], [56, 197]].map(([x, y], i) => (
        <Cel key={i} d={o([[x! - 3, y! - 4], [x! + 3, y! - 4], [x!, y! + 6]], seed + 10 + i, 0.2, 0)} hue="bone" tone="light" ink={2} />
      ))}
      {/* Oreja puntiaguda */}
      <Cel d={o([[62, 98], [38, 80], [60, 112]], seed + 3, 0.6, 0, 0.5)} hue="ghoul" shadow={blob(50, 96, 8, 6, 2)} />
      {/* Cabeza adelantada */}
      <Cel d={o([[58, 98], [72, 70], [104, 64], [130, 80], [132, 108], [120, 138], [92, 148], [66, 134]], seed + 4, 1.2)} hue="ghoul"
        shadow={o([[50, 110], [100, 120], [96, 156], [50, 150]], seed + 5, 1.5, 0)}
        light={o([[96, 68], [124, 78], [128, 92], [104, 82]], seed + 6, 1, 0)} />
      {/* Ceño */}
      <Cel d={o([[64, 92], [126, 84], [124, 95], [68, 101]], seed + 7, 0.6, 1)} hue="ghoul" tone="shade" ink={3} />
      {/* Ojos amarillos */}
      <Cel d={blob(82, 105, 9, 7, seed + 8, 0.1, 7)} hue="yellow" tone="light" ink={2.6} />
      <Cel d={blob(110, 102, 8, 6, seed + 9, 0.1, 7)} hue="yellow" tone="light" ink={2.6} />
      <circle cx={84} cy={106} r={2.6} fill={HUES.ghoul.ink} />
      <circle cx={112} cy={103} r={2.4} fill={HUES.ghoul.ink} />
      {/* Boca abierta */}
      <Cel d={o([[72, 120], [116, 116], [110, 138], [80, 140]], seed + 11, 0.8)} hue="slate" tone="shade" ink={3} />
      {[78, 88, 98, 106].map((x, i) => (
        <Cel key={x} d={o([[x, 120 - (i % 2)], [x + 7, 119 - (i % 2)], [x + 3.5, 129]], seed + 12 + i, 0.2, 0, 0.5)} hue="bone" tone="light" ink={1.8} />
      ))}
      <Line pts={[[98, 108], [101, 114]]} hue="ghoul" w={2.4} />
    </ArtFrame>
  );
}

export function SkeletonArt({ seed }: { seed: number }) {
  return (
    <ArtFrame>
      <PaperBg seed={seed} hue="blue" side="left" />
      {/* Espada oxidada */}
      <Cel d={o([[150, 30], [160, 32], [156, 150], [148, 149]], seed + 1, 0.8, 1, 0.4)} hue="rat" tone="light"
        shadow={o([[154, 30], [170, 30], [170, 160], [152, 160]], seed + 2, 0.5, 0)} />
      <Cel d={o([[134, 146], [172, 150], [170, 158], [134, 155]], seed + 3, 0.5, 0)} hue="rat" ink={2.8} />
      {/* Columna y costillas */}
      <Limb pts={[[100, 126], [101, 166], [99, 210]]} hue="bone" w={9} />
      {[152, 172, 192].map((y, i) => (
        <g key={y}>
          <Limb pts={[[100 - 34 + i * 4, y + 6], [100 - 18, y - 2], [100, y]]} hue="bone" w={6} />
          <Limb pts={[[100 + 34 - i * 4, y + 6], [100 + 18, y - 2], [100, y]]} hue="bone" w={6} tone="shade" />
        </g>
      ))}
      {/* Hombros */}
      <Cel d={blob(56, 148, 22, 13, seed + 4, 0.1)} hue="bone" shadow={blob(50, 156, 18, 8, 1)} />
      <Cel d={blob(144, 146, 22, 13, seed + 5, 0.1)} hue="bone" shadow={blob(150, 154, 18, 8, 2)} />
      {/* Mano sobre la empuñadura */}
      <Cel d={blob(152, 166, 11, 10, seed + 6, 0.1)} hue="bone" ink={3} />
      {/* Mandíbula */}
      <Cel d={o([[78, 110], [122, 110], [118, 134], [82, 134]], seed + 7, 0.8)} hue="bone" shadow={o([[70, 126], [130, 126], [130, 140], [70, 140]], 3, 0.5, 0)} />
      {/* Cráneo */}
      <Cel d={o([[62, 84], [70, 52], [100, 38], [130, 52], [138, 84], [126, 112], [74, 112]], seed + 8, 1)} hue="bone"
        shadow={o([[56, 60], [84, 56], [82, 118], [56, 118]], seed + 9, 1.5, 0)}
        light={o([[104, 42], [126, 52], [132, 70], [112, 58]], seed + 10, 1, 0)} />
      {/* Cuencas con brillo */}
      <Cel d={blob(85, 84, 11, 13, seed + 11, 0.12, 7)} hue="slate" tone="shade" ink={2.6} />
      <Cel d={blob(115, 84, 11, 13, seed + 12, 0.12, 7)} hue="slate" tone="shade" ink={2.6} />
      <circle cx={87} cy={86} r={3.2} fill={HUES.blue.light} />
      <circle cx={113} cy={86} r={3.2} fill={HUES.blue.light} />
      <Cel d={o([[100, 97], [107, 107], [93, 107]], seed + 13, 0.3, 0, 0.5)} hue="slate" tone="shade" ink={2} />
      <Line pts={[[80, 118], [120, 118]]} hue="bone" w={2.2} />
      {[86, 94, 102, 110].map((x) => (
        <Line key={x} pts={[[x + 2, 112], [x + 2, 125]]} hue="bone" w={1.8} />
      ))}
      <Line pts={[[76, 62], [88, 70], [84, 76]]} hue="bone" w={1.8} />
    </ArtFrame>
  );
}

export function RatArt({ seed }: { seed: number }) {
  return (
    <ArtFrame>
      <PaperBg seed={seed} hue="yellow" side="right" />
      {/* Cola */}
      <Limb pts={[[160, 160], [192, 168], [188, 194], [150, 196]]} hue="red" w={5} tone="light" />
      {/* Cuerpo */}
      <Cel d={blob(118, 150, 60, 40, seed + 1, 0.07)} hue="rat"
        shadow={blob(130, 172, 56, 22, seed + 2)} light={blob(108, 120, 30, 10, seed + 3)} />
      <Cel d={blob(84, 188, 12, 7, seed + 4, 0.1, 7)} hue="red" tone="light" ink={2.6} />
      <Cel d={blob(146, 190, 12, 7, seed + 5, 0.1, 7)} hue="red" tone="light" ink={2.6} />
      {/* Oreja */}
      <Cel d={blob(86, 96, 17, 19, seed + 6, 0.08)} hue="rat" />
      <Cel d={blob(86, 98, 9, 11, seed + 7, 0.08, 7)} hue="red" tone="light" ink={0} />
      {/* Cabeza puntiaguda */}
      <Cel d={o([[22, 130], [60, 100], [100, 108], [100, 148], [64, 158]], seed + 8, 0.8)} hue="rat"
        shadow={o([[20, 140], [100, 136], [100, 160], [20, 160]], seed + 9, 0.8, 0)} />
      <Cel d={blob(24, 130, 6, 5, seed + 10, 0.1, 6)} hue="red" tone="light" ink={2.2} />
      <Eye x={60} y={120} look={-1} w={6} h={5} hue="rat" />
      <Line pts={[[50, 110], [60, 107], [70, 112]]} hue="rat" w={3} />
      {/* Bigotes y dientes */}
      <Line pts={[[30, 134], [6, 140]]} hue="rat" w={1.8} />
      <Line pts={[[30, 128], [8, 120]]} hue="rat" w={1.8} />
      <Cel d={o([[40, 144], [48, 144], [46, 154], [42, 154]], seed + 11, 0.2, 0)} hue="bone" tone="light" ink={2} />
    </ArtFrame>
  );
}
