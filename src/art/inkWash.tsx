// EXPERIMENTO de estilo (2026-12-18, ART_DIRECTION "Experimento: tinta y acuarela"): prueba de concepto
// en solo dos cartas (un Monster y un Item elegidos al azar) para compararlas con el UPA vigente.
// Rasgos generales: contorno de tinta suelto dibujado a mano, manchas de acuarela que no llenan
// del todo la línea, papel blanco roto con textura y sombra de agua azulada bajo la figura.
// No reemplaza ninguna decisión aprobada: el resto del juego sigue en UPA clásico.

import { useContext, useId, type ReactNode } from 'react';
import { SilhouetteContext } from './characters';

/** Entidades que se dibujan con el estilo experimental (carta e ilustración). */
export const INK_WASH_IDS: ReadonlySet<string> = new Set(['mon.basilisk', 'att.throwing_stars']);
export const isInkWash = (id: string | undefined) => !!id && INK_WASH_IDS.has(id);

const INK = '#231c17';

/** Filtros compartidos: temblor de la tinta, borde irregular de la acuarela y grano del papel. */
function Defs({ id }: { id: string }) {
  return (
    <defs>
      <filter id={`${id}-ink`} x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="3" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="1.8" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id={`${id}-wash`} x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="7" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G" result="d0" />
        {/* Manchado: la transparencia del pigmento varía por zonas. */}
        <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="2" result="m" />
        <feColorMatrix in="m" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.8 -0.5" result="mask" />
        <feComposite in="d0" in2="mask" operator="arithmetic" k1="0.55" k2="0.6" k3="0" k4="0" result="d" />
        {/* Pigmento que se acumula en el borde de la mancha. */}
        <feMorphology in="d" operator="erode" radius="1.6" result="inner" />
        <feComposite in="d" in2="inner" operator="out" result="edge" />
        <feColorMatrix in="edge" type="matrix" values="0.7 0 0 0 0  0 0.7 0 0 0  0 0 0.7 0 0  0 0 0 0.45 0" result="edgeDark" />
        <feMerge><feMergeNode in="d" /><feMergeNode in="edgeDark" /></feMerge>
      </filter>
      <filter id={`${id}-grain`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="11" result="fine" />
        <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="5" result="blot" />
        <feComposite in="fine" in2="blot" operator="arithmetic" k1="0" k2="0.55" k3="0.45" k4="0" />
        <feColorMatrix type="matrix" values="0 0 0 0 0.42  0 0 0 0 0.37  0 0 0 0 0.3  0 0 0 -0.5 0.3" />
      </filter>
    </defs>
  );
}

/** Mancha de acuarela: color translúcido, un poco corrido respecto de la tinta. */
function Wash({ d, c, op = 0.82, dx = 1.6, dy = 1.2 }: { d: string; c: string; op?: number; dx?: number; dy?: number }) {
  return <path d={d} fill={c} opacity={op} transform={`translate(${dx} ${dy})`} />;
}
/** Trazo de tinta. */
function Ink({ d, w = 2.2, fill = 'none' }: { d: string; w?: number; fill?: string }) {
  return <path d={d} fill={fill} stroke={INK} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
}

/** Lienzo común: washes con su filtro, tinta encima con temblor y grano de papel multiplicado. */
function Sheet({ w, h, washes, ink }: { w: number; h: number; washes: ReactNode; ink: ReactNode }) {
  const id = useId().replace(/:/g, '');
  const silhouette = useContext(SilhouetteContext);
  if (silhouette) {
    // Bitácora (Seen): la figura sola; Portrait la convierte en una masa oscura.
    return <g>{ink}</g>;
  }
  return (
    <g>
      <Defs id={id} />
      <g filter={`url(#${id}-wash)`}>{washes}</g>
      <g filter={`url(#${id}-ink)`}>{ink}</g>
      <rect width={w} height={h} filter={`url(#${id}-grain)`} style={{ mixBlendMode: 'multiply' }} />
    </g>
  );
}

// ---------------------------------------------------------------- Basilisk (200×200)

const B = {
  body: '#5f9e84',
  shade: '#2f6b5a',
  belly: '#e3bd62',
  crest: '#d2543c',
  mouth: '#8c2b2b',
  eye: '#f4e07a',
  ground: '#8fb0cf',
};

const BAS = {
  ground: 'M30,184 C60,172 150,172 186,182 C170,192 60,194 30,184 Z',
  tail: 'M66,168 C44,174 20,168 13,150 C6,131 22,116 38,124 C47,129 45,143 35,143 C29,143 28,136 33,134 C37,131 36,128 31,128 C21,128 19,142 25,152 C33,164 50,164 68,158 Z',
  body: 'M58,177 C40,152 50,114 82,98 C96,91 104,84 108,76 L140,90 C134,110 132,130 137,150 C141,168 128,181 104,181 C86,182 70,181 58,177 Z',
  bodyShade: 'M58,177 C42,152 50,118 80,100 C70,120 66,150 80,180 C72,180 64,179 58,177 Z',
  belly: 'M114,98 C126,110 128,134 132,154 C133,170 122,178 108,177 C114,150 112,122 104,102 Z',
  head: 'M100,72 C95,50 110,31 133,30 C155,29 171,41 185,55 C192,61 191,69 183,70 L140,73 C128,82 112,84 100,72 Z',
  jaw: 'M120,80 C132,97 160,103 185,89 C188,85 184,80 177,80 L140,77 Z',
  mouth: 'M140,73 L183,70 C186,74 182,79 177,80 L140,77 Z',
  crest: 'M110,38 C104,22 114,13 120,24 C121,9 133,6 132,22 C139,10 151,12 145,29 C136,31 120,34 110,38 Z',
  armWash: 'M124,118 C134,124 140,138 142,150 L134,152 C132,140 126,130 120,126 Z',
  footF: 'M110,176 C118,170 132,170 140,176 C142,181 112,182 110,176 Z',
  footB: 'M56,176 C64,170 78,170 84,177 C84,182 58,182 56,176 Z',
};

/** Cola, cuerpo, cabeza y detalles en tinta. */
function BasiliskInk() {
  const spines: [number, number][] = [[103, 80], [90, 92], [76, 104], [64, 120], [56, 138], [52, 156]];
  const teethUp: number[] = [146, 154, 162, 170, 177];
  const teethDn: number[] = [150, 158, 166, 173];
  const scales: [number, number][] = [[72, 130], [84, 120], [80, 146], [94, 108], [66, 160], [92, 162], [96, 136], [108, 118]];
  return (
    <g>
      <Ink d={BAS.tail} w={2.1} />
      {/* Rayitas de la cola */}
      <Ink d="M24,140 L30,138 M18,150 L24,147 M32,160 L36,155 M46,164 L48,159" w={1.2} />
      {/* Púas del lomo */}
      {spines.map(([x, y], i) => (
        <Ink key={i} d={`M${x},${y} L${x - 9},${y - 5 + i * 0.6} L${x - 3},${y + 7}`} w={1.8} fill={B.shade} />
      ))}
      <Ink d={BAS.body} w={2.4} />
      {/* Panza: anillos */}
      <Ink d="M112,100 C120,112 124,134 128,152 C129,166 122,174 110,176" w={1.6} />
      <Ink d="M112,114 L122,112 M114,128 L126,126 M116,142 L129,140 M117,156 L130,156 M115,168 L126,170" w={1.2} />
      {/* Escamas sueltas */}
      {scales.map(([x, y], i) => <Ink key={i} d={`M${x - 4},${y} C${x - 3},${y + 4} ${x + 3},${y + 4} ${x + 4},${y}`} w={1.2} />)}
      {/* Rayado de sombra en el lado izquierdo */}
      <Ink d="M58,150 L66,144 M56,160 L66,152 M58,170 L68,162 M62,132 L70,126" w={1} />
      {/* Brazo con garras */}
      <Ink d="M122,118 C134,124 141,138 142,150 M126,130 C130,138 132,146 133,152" w={2} />
      <Ink d="M133,152 L130,160 M137,152 L137,161 M141,151 L144,159" w={1.6} />
      {/* Patas */}
      <Ink d={BAS.footF} w={2} />
      <Ink d="M114,178 L108,184 M124,179 L122,186 M134,178 L138,185" w={1.6} />
      <Ink d={BAS.footB} w={2} />
      <Ink d="M60,178 L53,184 M70,179 L68,186 M80,178 L84,185" w={1.6} />
      {/* Cresta de gallo: la "corona" del basilisco */}
      <Ink d={BAS.crest} w={2} />
      <Ink d="M118,30 L120,24 M128,26 L131,20 M138,27 L141,21" w={1} />
      {/* Cabeza y mandíbulas abiertas */}
      <Ink d={BAS.jaw} w={2.2} />
      <Ink d={BAS.head} w={2.4} />
      <Ink d={BAS.mouth} w={1.6} />
      {teethUp.map((x, i) => <Ink key={`u${i}`} d={`M${x - 3},${72.6 - i * 0.5} L${x},${79 - i * 0.5} L${x + 3},${72.4 - i * 0.5}`} w={1.3} fill="#f6f1e6" />)}
      {teethDn.map((x, i) => <Ink key={`d${i}`} d={`M${x - 3},${78.6 - i * 0.2} L${x},${73 - i * 0.2} L${x + 3},${79 - i * 0.2}`} w={1.3} fill="#f6f1e6" />)}
      {/* Lengua bífida */}
      <Ink d="M168,79 C176,84 184,88 192,88 M192,88 L198,84 M192,88 L197,94" w={2.4} />
      {/* Narina y escamas de la cabeza */}
      <Ink d="M176,56 C178,54 181,55 181,57" w={1.6} />
      <Ink d="M112,62 C114,65 118,65 120,62 M106,70 C108,73 112,73 114,70" w={1.1} />
      {/* Ojos saltones: amarillos, pupila chiquita, uno detrás del otro */}
      <circle cx={158} cy={40} r={8} fill={B.eye} stroke={INK} strokeWidth={2} />
      <circle cx={160} cy={41} r={2} fill={INK} />
      <circle cx={139} cy={46} r={11.5} fill={B.eye} stroke={INK} strokeWidth={2.2} />
      <circle cx={143} cy={47} r={2.8} fill={INK} />
      <Ink d="M128,33 C134,28 146,30 150,35 M150,31 C156,27 164,29 167,33" w={2} />
      {/* Líneas de siseo */}
      <Ink d="M190,62 L197,58 M192,72 L199,72 M186,50 L191,44" w={1.3} />
    </g>
  );
}

function BasiliskWashes() {
  return (
    <g>
      <Wash d={BAS.ground} c={B.ground} op={0.55} dx={0} dy={0} />
      <Wash d={BAS.tail} c={B.body} />
      <Wash d={BAS.body} c={B.body} />
      <Wash d={BAS.bodyShade} c={B.shade} op={0.55} />
      <Wash d={BAS.belly} c={B.belly} op={0.85} />
      <Wash d={BAS.armWash} c={B.shade} op={0.6} />
      <Wash d={BAS.footF} c="#9b7a4f" op={0.75} />
      <Wash d={BAS.footB} c="#9b7a4f" op={0.75} />
      <Wash d={BAS.jaw} c={B.body} />
      <Wash d={BAS.head} c={B.body} />
      <Wash d="M100,72 C96,56 104,42 116,36 C110,50 110,66 118,80 C110,80 104,78 100,72 Z" c={B.shade} op={0.5} />
      <Wash d={BAS.mouth} c={B.mouth} op={0.9} dx={0.5} dy={0.5} />
      <Wash d={BAS.crest} c={B.crest} op={0.85} />
      <Wash d="M168,80 C176,84 184,88 194,88 L194,91 C184,91 174,87 168,83 Z" c={B.crest} op={0.85} />
    </g>
  );
}

/** Ilustración del Basilisk para `Portrait` (viewBox 200×200). */
export function BasiliskInkWash() {
  return <Sheet w={200} h={200} washes={<BasiliskWashes />} ink={<BasiliskInk />} />;
}

// ---------------------------------------------------------------- Throwing Stars (160×130)

const STEEL = { light: '#b9c7d2', mid: '#8197a8', dark: '#5a6f80' };

/** Estrella de cuatro puntas con hojas curvas (como un molinete), centrada en cx,cy. */
function shuriken(cx: number, cy: number, r: number, rot: number) {
  const pts: string[] = [];
  const blades: string[] = [];
  for (let i = 0; i < 4; i++) {
    const a = rot + (i * Math.PI) / 2;
    const tip = [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    const back = [cx + Math.cos(a + 0.78) * r * 0.3, cy + Math.sin(a + 0.78) * r * 0.3];
    const ctrl = [cx + Math.cos(a + 0.42) * r * 0.62, cy + Math.sin(a + 0.42) * r * 0.62];
    const f = (p: number[]) => `${p[0]!.toFixed(1)},${p[1]!.toFixed(1)}`;
    pts.push(`${i === 0 ? 'M' : 'L'}${f(tip)} Q${f(ctrl)} ${f(back)}`);
    // Media hoja sombreada: del centro a la punta y a la base del lado de atrás.
    const prev = [cx + Math.cos(a - 0.78) * r * 0.3, cy + Math.sin(a - 0.78) * r * 0.3];
    blades.push(`M${f([cx, cy])} L${f(tip)} L${f(prev)} Z`);
  }
  return { outline: `${pts.join(' ')} Z`, shade: blades };
}

const STAR_A = shuriken(58, 56, 38, -0.35);
const STAR_B = shuriken(122, 86, 23, 0.4);

function StarsWashes() {
  return (
    <g>
      <Wash d="M22,112 C50,104 96,104 118,110 C98,118 44,120 22,112 Z" c="#8fb0cf" op={0.5} dx={0} dy={0} />
      <Wash d="M98,118 C112,112 136,112 148,116 C138,122 106,123 98,118 Z" c="#8fb0cf" op={0.45} dx={0} dy={0} />
      <Wash d={STAR_A.outline} c={STEEL.light} op={0.9} />
      {STAR_A.shade.map((d, i) => <Wash key={i} d={d} c={STEEL.mid} op={0.75} />)}
      <Wash d={STAR_B.outline} c={STEEL.light} op={0.9} />
      {STAR_B.shade.map((d, i) => <Wash key={i} d={d} c={STEEL.mid} op={0.75} />)}
      {/* Cinta roja atada a la estrella grande */}
      <Wash d="M64,64 C74,76 70,92 80,102 L74,104 C64,94 68,78 60,68 Z" c="#c8503c" op={0.85} />
    </g>
  );
}

function StarsInk() {
  return (
    <g>
      <Ink d={STAR_A.outline} w={2.3} />
      {STAR_A.shade.map((d, i) => <Ink key={i} d={d.split(' L').slice(0, 2).join(' L')} w={1.1} />)}
      <circle cx={58} cy={56} r={6.5} fill="#f6f1e6" stroke={INK} strokeWidth={2.2} />
      <Ink d={STAR_B.outline} w={2.1} />
      {STAR_B.shade.map((d, i) => <Ink key={i} d={d.split(' L').slice(0, 2).join(' L')} w={1} />)}
      <circle cx={122} cy={86} r={4.2} fill="#f6f1e6" stroke={INK} strokeWidth={1.9} />
      <Ink d="M64,64 C74,76 70,92 80,102 L74,104 C64,94 68,78 60,68" w={1.6} />
      {/* Brillo en el filo y líneas de vuelo de la estrella chica */}
      <Ink d="M40,30 L46,36 M84,30 L80,36" w={1} />
      <Ink d="M78,74 L96,80 M84,90 L100,92 M88,62 L98,68" w={1.4} />
      <Ink d="M140,70 L146,66 M144,80 L151,79 M142,98 L148,102" w={1.2} />
    </g>
  );
}

/** Ilustración de Throwing Stars para `EmblemArt` (viewBox 160×130). */
export function ThrowingStarsInkWash() {
  return <Sheet w={160} h={130} washes={<StarsWashes />} ink={<StarsInk />} />;
}

/** Ilustraciones de emblema experimentales por clave de icono. */
export const INK_EMBLEM_ART: Record<string, () => React.ReactElement> = {
  d_throwing_stars: ThrowingStarsInkWash,
};
/** Retratos experimentales por id de entidad. */
export const INK_PORTRAITS: Record<string, () => React.ReactElement> = {
  'mon.basilisk': BasiliskInkWash,
};
