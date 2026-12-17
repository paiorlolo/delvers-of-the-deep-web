// Retratos del bestiario de prueba (2026-12-17) en UPA clásico (ART_DIRECTION): masas planas sin
// contorno, una familia de color propia por Monster, línea fina oscura solo para rasgos y fondo casi
// negro. Cada Monster tiene su silueta dibujada a mano. viewBox 200×200.

import { BG, CREAM, mix, type Hue } from './palette';
import { blob, organic, stroke } from './shapes';
import { Frame } from './characters';

type Pt = [number, number];

const hue = (fill: string, shade: string, light: string, ink: string): Hue => ({ fill, shade, light, ink });
function tones(h: Hue) {
  return { pale: h.light, mid: h.fill, deep: h.shade, dark: mix(h.shade, h.ink, 0.55), line: h.ink };
}

/** Familias de color del bestiario (la del marco sigue siendo gris; esto es solo la ilustración). */
const P = {
  hound: tones(hue('#7d7a86', '#5c5966', '#b9b6c2', '#22202a')),
  bat: tones(hue('#6e5a7e', '#4f3f5e', '#b29fc2', '#21162b')),
  slime: tones(hue('#7fb05a', '#5a8a3c', '#c4e0a4', '#1f3a12')),
  goblin: tones(hue('#9aa84a', '#76832f', '#d3dc96', '#2b3010')),
  troll: tones(hue('#6f8a76', '#506a57', '#b0c7b6', '#1b2a20')),
  spider: tones(hue('#5a4a44', '#3e322e', '#a08f86', '#1a1311')),
  wraith: tones(hue('#8fb3c4', '#668ea1', '#d4e6ee', '#1c3440')),
  bone: tones(hue('#e6dcc0', '#c4b68f', '#f6f0de', '#4a4230')),
  knight: tones(hue('#7f8790', '#5e666e', '#bfc6cc', '#20262b')),
  necro: tones(hue('#6a5b8a', '#4b3f66', '#b6a9d3', '#1e1630')),
  rat: tones(hue('#8c6f5a', '#6a5040', '#c9ad97', '#2e1f15')),
  mimic: tones(hue('#a8743f', '#7f5428', '#e0b98a', '#33200d')),
  stone: tones(hue('#8e8a80', '#6c685f', '#c8c4b9', '#2a2823')),
  banshee: tones(hue('#a9b8d6', '#7f90b3', '#e3e9f5', '#232c45')),
  orc: tones(hue('#8a9e4f', '#687b33', '#c6d48f', '#25300f')),
  imp: tones(hue('#d4533b', '#a93a27', '#f0a891', '#4a1409')),
  ghast: tones(hue('#a3a37a', '#7f7f58', '#d6d6b4', '#2f2f1a')),
  shadow: tones(hue('#3d4552', '#2a313c', '#7c8798', '#0f1318')),
  cultist: tones(hue('#9c3b3b', '#782828', '#d99a8e', '#2e0d0d')),
  ogre: tones(hue('#b08a5e', '#8a6a42', '#e2c6a2', '#36240f')),
  basilisk: tones(hue('#5f9a86', '#437866', '#a8d4c4', '#132e25')),
  ratling: tones(hue('#9a8466', '#776348', '#d2c0a6', '#2f2414')),
  crow: tones(hue('#4a4f5e', '#333744', '#8f95a8', '#121419')),
  golem: tones(hue('#a0663e', '#7c4c2a', '#dba985', '#2f1a0b')),
  thrall: tones(hue('#c9b8c0', '#a3909a', '#ece2e6', '#3a2630')),
  hag: tones(hue('#7a9a5e', '#5a7842', '#bcd3a6', '#203214')),
  wyrm: tones(hue('#c46a3a', '#9c4c22', '#eab08c', '#3e1808')),
  shroom: tones(hue('#c24a5a', '#992f40', '#ecaab3', '#3d0f17')),
  headless: tones(hue('#5b6a7a', '#435060', '#a2b1c1', '#161e27')),
  watcher: tones(hue('#b65a8a', '#8f3e68', '#e6a8c8', '#3a1027')),
};

const o = (pts: Pt[], seed: number, jitter = 0.8, sub = 1, t = 0.5) => organic(pts, seed, jitter, sub, t);

function F({ d, c, offset = false }: { d: string; c: string; offset?: boolean }) {
  return <path d={d} fill={c} transform={offset ? 'translate(1.2 0.8)' : undefined} />;
}
function L({ pts, c, w = 2.4 }: { pts: Pt[]; c: string; w?: number }) {
  return <path d={stroke(pts)} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
}
/** Trazo grueso de masa (patas, brazos, colas). */
function Limb({ pts, c, w }: { pts: Pt[]; c: string; w: number }) {
  return <path d={stroke(pts)} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
}
/** Ojo brillante de criatura: punto crema con pupila. */
function Glint({ x, y, r = 5, c = CREAM, pupil }: { x: number; y: number; r?: number; c?: string; pupil?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={c} />
      {pupil && <circle cx={x + r * 0.25} cy={y} r={r * 0.45} fill={pupil} />}
    </g>
  );
}
/** Hilera de dientes triangulares. */
function Teeth({ x0, x1, y, h, n, c = CREAM, up = false, seed }: { x0: number; x1: number; y: number; h: number; n: number; c?: string; up?: boolean; seed: number }) {
  const w = (x1 - x0) / n;
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = x0 + i * w;
        return <F key={i} d={o([[x, y], [x + w, y], [x + w / 2, up ? y - h : y + h]], seed + i, 0.15, 0, 0.4)} c={c} />;
      })}
    </g>
  );
}

type Art = (p: { seed: number }) => React.ReactElement;

const GraveHound: Art = ({ seed }) => {
  const t = P.hound;
  return (
    <Frame seed={seed}>
      <F d={o([[60, 204], [70, 150], [110, 128], [160, 140], [184, 204]], seed + 1, 1.2)} c={t.deep} offset />
      <F d={o([[24, 112], [52, 86], [92, 80], [124, 96], [126, 134], [96, 150], [56, 146], [26, 130]], seed + 2, 1)} c={t.mid} offset />
      <F d={o([[92, 82], [104, 44], [120, 86]], seed + 3, 0.5, 0, 0.5)} c={t.deep} />
      <F d={o([[70, 84], [74, 50], [92, 82]], seed + 4, 0.5, 0, 0.5)} c={t.deep} />
      <F d={blob(28, 116, 8, 7, seed + 5, 0.1, 7)} c={t.dark} />
      <F d={o([[30, 128], [86, 132], [80, 146], [40, 140]], seed + 6, 0.5)} c={t.dark} />
      <Teeth x0={40} x1={80} y={130} h={7} n={5} seed={seed + 7} />
      <Glint x={78} y={102} r={5} c="#e8b631" pupil={t.line} />
      <L pts={[[66, 94], [80, 92], [90, 98]]} c={t.line} w={2.6} />
      {[[120, 150], [140, 160], [130, 176]].map(([x, y], i) => <L key={i} pts={[[x!, y!], [x! + 10, y! - 6]]} c={t.pale} w={2} />)}
    </Frame>
  );
};

const CaveBat: Art = ({ seed }) => {
  const t = P.bat;
  return (
    <Frame seed={seed}>
      <F d={o([[100, 110], [70, 70], [30, 60], [10, 100], [24, 96], [30, 116], [46, 110], [54, 132], [80, 126]], seed + 1, 0.8)} c={t.deep} />
      <F d={o([[100, 110], [130, 70], [170, 60], [190, 100], [176, 96], [170, 116], [154, 110], [146, 132], [120, 126]], seed + 2, 0.8)} c={t.deep} />
      <F d={blob(100, 130, 26, 34, seed + 3, 0.08)} c={t.mid} offset />
      <F d={o([[80, 96], [84, 66], [94, 92]], seed + 4, 0.3, 0, 0.5)} c={t.mid} />
      <F d={o([[106, 92], [116, 66], [120, 96]], seed + 5, 0.3, 0, 0.5)} c={t.mid} />
      <F d={blob(100, 108, 22, 18, seed + 6, 0.08)} c={t.pale} />
      <Glint x={91} y={104} r={4.5} c="#f0a891" pupil={t.line} />
      <Glint x={109} y={104} r={4.5} c="#f0a891" pupil={t.line} />
      <F d={o([[94, 116], [106, 116], [100, 122]], seed + 7, 0.2, 0, 0.5)} c={t.dark} />
      <Teeth x0={92} x1={108} y={120} h={6} n={2} seed={seed + 8} />
    </Frame>
  );
};

const BogSlime: Art = ({ seed }) => {
  const t = P.slime;
  return (
    <Frame seed={seed}>
      <F d={o([[16, 196], [30, 140], [60, 100], [100, 84], [140, 96], [174, 140], [186, 196]], seed + 1, 2)} c={t.mid} offset />
      <F d={blob(66, 170, 14, 10, seed + 2, 0.1)} c={t.pale} />
      <F d={blob(140, 128, 8, 8, seed + 3, 0.1)} c={t.pale} />
      <F d={blob(118, 168, 9, 9, seed + 4, 0.1)} c={t.deep} />
      <F d={blob(50, 130, 7, 7, seed + 5, 0.1)} c={t.deep} />
      {/* Hueso flotando adentro */}
      <L pts={[[124, 164], [150, 176]]} c={t.dark} w={4} />
      <Glint x={84} y={124} r={9} pupil={t.line} />
      <Glint x={114} y={118} r={7} pupil={t.line} />
      <L pts={[[86, 146], [100, 152], [114, 146]]} c={t.line} w={3} />
      <F d={o([[40, 100], [44, 84], [50, 100]], seed + 6, 0.3, 0, 0.6)} c={t.mid} />
    </Frame>
  );
};

const GoblinCutthroat: Art = ({ seed }) => {
  const t = P.goblin;
  return (
    <Frame seed={seed}>
      <F d={o([[44, 204], [56, 150], [100, 136], [146, 150], [158, 204]], seed + 1, 1.2)} c="#5a4636" offset />
      <F d={o([[20, 92], [70, 96], [66, 108]], seed + 2, 0.5, 0, 0.5)} c={t.mid} />
      <F d={o([[180, 88], [132, 96], [136, 108]], seed + 3, 0.5, 0, 0.5)} c={t.mid} />
      <F d={o([[64, 80], [100, 66], [136, 80], [138, 116], [118, 140], [84, 140], [64, 116]], seed + 4, 0.9)} c={t.mid} offset />
      <F d={o([[100, 98], [124, 118], [102, 120]], seed + 5, 0.3, 0, 0.6)} c={t.deep} />
      <Glint x={84} y={98} r={6} c="#f6dc8a" pupil={t.line} />
      <Glint x={116} y={96} r={6} c="#f6dc8a" pupil={t.line} />
      <L pts={[[72, 88], [92, 92]]} c={t.line} w={2.8} />
      <L pts={[[128, 86], [108, 90]]} c={t.line} w={2.8} />
      <L pts={[[82, 128], [100, 132], [120, 126]]} c={t.line} w={2.4} />
      <F d={o([[104, 128], [110, 128], [107, 136]], seed + 6, 0.1, 0, 0.5)} c={CREAM} />
      {/* Cuchillo */}
      <F d={o([[150, 196], [156, 150], [166, 120], [164, 156], [160, 196]], seed + 7, 0.3, 0, 0.3)} c="#c9cfd4" />
    </Frame>
  );
};

const CaveTroll: Art = ({ seed }) => {
  const t = P.troll;
  return (
    <Frame seed={seed}>
      <F d={o([[4, 204], [14, 130], [60, 104], [140, 104], [190, 130], [198, 204]], seed + 1, 1.6)} c={t.deep} offset />
      <F d={o([[60, 70], [100, 54], [142, 70], [148, 110], [134, 140], [100, 150], [66, 140], [52, 110]], seed + 2, 1)} c={t.mid} offset />
      <F d={o([[60, 76], [100, 62], [140, 76], [140, 88], [60, 88]], seed + 3, 0.6)} c={t.dark} />
      <Glint x={84} y={96} r={4} pupil={t.line} />
      <Glint x={116} y={96} r={4} pupil={t.line} />
      <F d={blob(100, 112, 13, 10, seed + 4, 0.1)} c={t.pale} />
      <F d={o([[74, 128], [126, 128], [120, 140], [80, 140]], seed + 5, 0.5)} c={t.dark} />
      <Teeth x0={80} x1={122} y={134} h={14} n={2} up seed={seed + 6} />
      {[[40, 150], [150, 160], [80, 176]].map(([x, y], i) => <F key={i} d={blob(x!, y!, 6, 4, seed + 9 + i, 0.1, 6)} c={t.pale} />)}
    </Frame>
  );
};

const GiantSpider: Art = ({ seed }) => {
  const t = P.spider;
  const legs: Pt[][] = [
    [[80, 120], [40, 80], [14, 120]], [[80, 130], [30, 120], [10, 170]], [[84, 140], [44, 160], [30, 200]],
    [[120, 120], [160, 80], [186, 120]], [[120, 130], [170, 120], [190, 170]], [[116, 140], [156, 160], [170, 200]],
  ];
  return (
    <Frame seed={seed}>
      {legs.map((l, i) => <Limb key={i} pts={l} c={t.deep} w={8} />)}
      <F d={blob(100, 172, 40, 34, seed + 1, 0.08)} c={t.deep} offset />
      <F d={o([[100, 150], [114, 168], [100, 186], [86, 168]], seed + 2, 0.4)} c="#d4533b" />
      <F d={blob(100, 126, 30, 24, seed + 3, 0.08)} c={t.mid} offset />
      {[[88, 118, 5], [112, 118, 5], [94, 108, 3.4], [106, 108, 3.4], [82, 128, 3], [118, 128, 3]].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#d4533b" />
      ))}
      <F d={o([[90, 140], [96, 160], [100, 142]], seed + 4, 0.2, 0, 0.5)} c={CREAM} />
      <F d={o([[110, 140], [104, 160], [100, 142]], seed + 5, 0.2, 0, 0.5)} c={CREAM} />
      <L pts={[[20, 10], [60, 50], [100, 10]]} c={t.pale} w={1.2} />
      <L pts={[[60, 50], [60, 4]]} c={t.pale} w={1.2} />
    </Frame>
  );
};

const Wraith: Art = ({ seed }) => {
  const t = P.wraith;
  return (
    <Frame seed={seed}>
      <F d={o([[50, 80], [100, 40], [150, 80], [160, 150], [140, 196], [120, 170], [100, 200], [80, 170], [60, 196], [40, 150]], seed + 1, 1.2)} c={t.deep} offset />
      <F d={o([[66, 90], [100, 58], [134, 90], [136, 140], [100, 160], [64, 140]], seed + 2, 0.8)} c={BG} />
      <F d={blob(86, 108, 8, 5, seed + 3, 0.1)} c={t.pale} />
      <F d={blob(114, 108, 8, 5, seed + 4, 0.1)} c={t.pale} />
      <F d={o([[88, 130], [112, 130], [100, 146]], seed + 5, 0.3, 0, 0.6)} c={t.mid} />
      <Limb pts={[[46, 130], [24, 150], [16, 140]]} c={t.mid} w={7} />
      <Limb pts={[[154, 130], [176, 150], [184, 140]]} c={t.mid} w={7} />
      {[[30, 40], [170, 30], [180, 80]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.4} fill={t.pale} />)}
    </Frame>
  );
};

const BoneArcher: Art = ({ seed }) => {
  const t = P.bone;
  return (
    <Frame seed={seed}>
      {/* Arco */}
      <path d={stroke([[150, 40], [176, 100], [150, 170]])} stroke="#8c6f5a" strokeWidth={6} fill="none" strokeLinecap="round" />
      <L pts={[[150, 40], [150, 170]]} c={t.pale} w={1.4} />
      <Limb pts={[[100, 140], [101, 204]]} c={t.mid} w={8} />
      {[150, 166, 182].map((y) => <Limb key={y} pts={[[74, y + 4], [100, y], [126, y + 4]]} c={t.mid} w={5} />)}
      <Limb pts={[[120, 136], [148, 110]]} c={t.mid} w={6} />
      <F d={o([[64, 70], [100, 48], [136, 70], [132, 110], [110, 126], [90, 126], [68, 110]], seed + 1, 0.6)} c={t.pale} offset />
      {/* Capucha rota */}
      <F d={o([[56, 76], [100, 34], [144, 76], [134, 70], [100, 50], [66, 70]], seed + 2, 0.6)} c="#6b5a48" />
      <F d={blob(86, 90, 9, 11, seed + 3, 0.12, 7)} c={BG} />
      <F d={blob(114, 90, 9, 11, seed + 4, 0.12, 7)} c={BG} />
      <circle cx={114} cy={92} r={2.4} fill="#e8b631" />
      <circle cx={86} cy={92} r={2.4} fill="#e8b631" />
      <L pts={[[86, 116], [114, 116]]} c={t.line} w={2} />
      {[92, 100, 108].map((x) => <L key={x} pts={[[x, 111], [x, 121]]} c={t.line} w={1.6} />)}
    </Frame>
  );
};

const CryptKnight: Art = ({ seed }) => {
  const t = P.knight;
  return (
    <Frame seed={seed}>
      <F d={o([[20, 204], [30, 140], [70, 120], [130, 120], [170, 140], [180, 204]], seed + 1, 1)} c={t.deep} offset />
      <F d={blob(46, 140, 26, 18, seed + 2, 0.08)} c={t.mid} />
      <F d={blob(154, 140, 26, 18, seed + 3, 0.08)} c={t.mid} />
      <F d={o([[64, 60], [100, 40], [136, 60], [138, 120], [100, 132], [62, 120]], seed + 4, 0.5)} c={t.mid} offset />
      <F d={o([[70, 86], [130, 86], [130, 96], [70, 96]], seed + 5, 0.3)} c={BG} />
      <circle cx={86} cy={91} r={3} fill="#7fd1c4" />
      <circle cx={114} cy={91} r={3} fill="#7fd1c4" />
      <L pts={[[100, 100], [100, 126]]} c={t.line} w={2} />
      {[106, 114].map((y) => <L key={y} pts={[[84, y], [92, y]]} c={t.line} w={1.6} />)}
      {[106, 114].map((y) => <L key={y} pts={[[108, y], [116, y]]} c={t.line} w={1.6} />)}
      <F d={o([[96, 40], [104, 40], [110, 6], [90, 6]], seed + 6, 0.4)} c="#6b2a2a" />
      <F d={o([[92, 150], [108, 150], [104, 204], [96, 204]], seed + 7, 0.3, 0, 0.3)} c={t.pale} />
    </Frame>
  );
};

const Necromancer: Art = ({ seed }) => {
  const t = P.necro;
  return (
    <Frame seed={seed}>
      <F d={o([[30, 204], [50, 130], [100, 110], [150, 130], [170, 204]], seed + 1, 1.2)} c={t.deep} offset />
      <F d={o([[60, 130], [64, 70], [100, 30], [136, 70], [140, 130], [100, 140]], seed + 2, 0.8)} c={t.mid} offset />
      <F d={o([[78, 84], [122, 84], [120, 126], [100, 136], [80, 126]], seed + 3, 0.6)} c="#cfd6c2" />
      <F d={o([[76, 84], [124, 84], [124, 92], [76, 92]], seed + 4, 0.4)} c={t.dark} />
      <Glint x={90} y={102} r={3.4} c="#7fe08a" />
      <Glint x={110} y={102} r={3.4} c="#7fe08a" />
      <L pts={[[92, 122], [108, 122]]} c={t.line} w={2} />
      <L pts={[[100, 106], [104, 114], [98, 114]]} c={t.line} w={1.6} />
      {/* Bastón con calavera */}
      <Limb pts={[[164, 204], [160, 70]]} c="#5a4636" w={6} />
      <F d={blob(160, 62, 12, 12, seed + 5, 0.1)} c="#e6dcc0" />
      <circle cx={156} cy={62} r={2.6} fill={BG} />
      <circle cx={165} cy={62} r={2.6} fill={BG} />
      {[[150, 40], [172, 36], [162, 26]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.6} fill="#7fe08a" />)}
    </Frame>
  );
};

const PlagueSwarm: Art = ({ seed }) => {
  const t = P.rat;
  const rats: [number, number, number][] = [[50, 160, 1], [120, 172, -1], [150, 120, -1], [80, 110, 1], [40, 70, 1], [140, 60, -1]];
  return (
    <Frame seed={seed}>
      {rats.map(([x, y, f], i) => (
        <g key={i}>
          <L pts={[[x - f * 20, y + 8], [x - f * 40, y + 14]]} c={t.mid} w={2.6} />
          <F d={blob(x, y, 24, 15, seed + i * 3, 0.1)} c={i % 2 ? t.deep : t.mid} />
          <F d={o([[x + f * 14, y - 10], [x + f * 38, y + 2], [x + f * 14, y + 10]], seed + i * 3 + 1, 0.4, 0, 0.5)} c={t.pale} />
          <circle cx={x + f * 22} cy={y - 2} r={2.6} fill="#e05a4a" />
          <F d={blob(x + f * 6, y - 14, 6, 7, seed + i * 3 + 2, 0.1, 6)} c={t.pale} />
        </g>
      ))}
      {[[100, 30], [20, 120], [180, 160]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3} fill="#9ac46a" />)}
    </Frame>
  );
};

const Mimic: Art = ({ seed }) => {
  const t = P.mimic;
  return (
    <Frame seed={seed}>
      <F d={o([[30, 120], [170, 120], [166, 196], [34, 196]], seed + 1, 0.6)} c={t.deep} offset />
      <F d={o([[30, 120], [170, 120], [160, 136], [40, 136]], seed + 2, 0.4)} c={BG} />
      <Teeth x0={40} x1={160} y={120} h={14} n={8} up seed={seed + 3} />
      <F d={o([[34, 80], [166, 80], [174, 50], [100, 30], [26, 50]], seed + 4, 0.6)} c={t.mid} offset />
      <Teeth x0={40} x1={160} y={80} h={14} n={8} seed={seed + 12} />
      <F d={o([[86, 140], [114, 140], [114, 160], [86, 160]], seed + 5, 0.3)} c="#e8b631" />
      <Limb pts={[[60, 128], [40, 160], [30, 196]]} c="#c24a5a" w={10} />
      <Glint x={80} y={56} r={6} c="#e8b631" pupil={t.line} />
      <Glint x={120} y={56} r={6} c="#e8b631" pupil={t.line} />
      {[60, 140].map((x) => <L key={x} pts={[[x, 140], [x, 190]]} c={t.line} w={2.4} />)}
    </Frame>
  );
};

const Gargoyle: Art = ({ seed }) => {
  const t = P.stone;
  return (
    <Frame seed={seed}>
      <F d={o([[100, 120], [60, 60], [16, 40], [24, 100], [40, 92], [50, 130]], seed + 1, 0.8)} c={t.deep} />
      <F d={o([[100, 120], [140, 60], [184, 40], [176, 100], [160, 92], [150, 130]], seed + 2, 0.8)} c={t.deep} />
      <F d={o([[50, 204], [60, 140], [100, 124], [140, 140], [150, 204]], seed + 3, 1)} c={t.mid} offset />
      <F d={o([[70, 82], [100, 70], [130, 82], [132, 118], [100, 134], [68, 118]], seed + 4, 0.8)} c={t.mid} offset />
      <F d={o([[72, 82], [64, 50], [84, 76]], seed + 5, 0.3, 0, 0.5)} c={t.pale} />
      <F d={o([[128, 82], [136, 50], [116, 76]], seed + 6, 0.3, 0, 0.5)} c={t.pale} />
      <Glint x={88} y={98} r={4} c="#e8b631" />
      <Glint x={112} y={98} r={4} c="#e8b631" />
      <L pts={[[78, 90], [94, 94]]} c={t.line} w={3} />
      <L pts={[[122, 90], [106, 94]]} c={t.line} w={3} />
      <F d={o([[84, 116], [116, 116], [100, 128]], seed + 7, 0.3)} c={t.dark} />
      <L pts={[[70, 150], [90, 166], [84, 184]]} c={t.dark} w={1.8} />
    </Frame>
  );
};

const Banshee: Art = ({ seed }) => {
  const t = P.banshee;
  return (
    <Frame seed={seed}>
      <F d={o([[40, 60], [70, 30], [130, 30], [160, 60], [176, 150], [150, 120], [140, 196], [100, 160], [60, 196], [50, 120], [24, 150]], seed + 1, 1.4)} c={t.deep} offset />
      <F d={o([[76, 70], [100, 56], [124, 70], [126, 118], [100, 136], [74, 118]], seed + 2, 0.6)} c={t.pale} offset />
      <F d={blob(88, 92, 7, 9, seed + 3, 0.1, 7)} c={BG} />
      <F d={blob(112, 92, 7, 9, seed + 4, 0.1, 7)} c={BG} />
      <F d={blob(100, 118, 9, 13, seed + 5, 0.1, 7)} c={BG} />
      {[0, 1, 2].map((i) => <path key={i} d={stroke([[60 - i * 14, 100 - i * 6], [52 - i * 14, 116], [60 - i * 14, 132 + i * 6]])} stroke={t.mid} strokeWidth={2.4} fill="none" />)}
      {[0, 1, 2].map((i) => <path key={i} d={stroke([[140 + i * 14, 100 - i * 6], [148 + i * 14, 116], [140 + i * 14, 132 + i * 6]])} stroke={t.mid} strokeWidth={2.4} fill="none" />)}
    </Frame>
  );
};

const OrcBerserker: Art = ({ seed }) => {
  const t = P.orc;
  return (
    <Frame seed={seed}>
      <F d={o([[16, 204], [26, 140], [70, 120], [130, 120], [174, 140], [184, 204]], seed + 1, 1.2)} c={t.deep} offset />
      <F d={o([[64, 74], [100, 60], [136, 74], [140, 116], [124, 140], [76, 140], [60, 116]], seed + 2, 0.9)} c={t.mid} offset />
      <F d={o([[86, 62], [100, 30], [114, 62]], seed + 3, 0.6)} c="#2e1f15" />
      <Glint x={86} y={96} r={5} c="#f0a891" pupil="#a93a27" />
      <Glint x={114} y={96} r={5} c="#f0a891" pupil="#a93a27" />
      <L pts={[[74, 84], [94, 92]]} c={t.line} w={3.4} />
      <L pts={[[126, 84], [106, 92]]} c={t.line} w={3.4} />
      <F d={o([[78, 120], [122, 120], [116, 136], [84, 136]], seed + 4, 0.5)} c={t.dark} />
      <Teeth x0={82} x1={118} y={136} h={14} n={2} up seed={seed + 5} />
      <L pts={[[116, 80], [124, 110]]} c="#a93a27" w={3} />
      <L pts={[[108, 78], [116, 108]]} c="#a93a27" w={3} />
      <Limb pts={[[176, 204], [170, 110]]} c="#5a4636" w={6} />
      <F d={o([[150, 100], [190, 80], [194, 130], [170, 122]], seed + 6, 0.5)} c="#c9cfd4" />
    </Frame>
  );
};

const FireImp: Art = ({ seed }) => {
  const t = P.imp;
  return (
    <Frame seed={seed}>
      <F d={o([[60, 110], [20, 80], [30, 130], [56, 130]], seed + 1, 0.5)} c={t.deep} />
      <F d={o([[140, 110], [180, 80], [170, 130], [144, 130]], seed + 2, 0.5)} c={t.deep} />
      <F d={o([[70, 204], [76, 150], [100, 140], [124, 150], [130, 204]], seed + 3, 1)} c={t.deep} offset />
      <Limb pts={[[126, 180], [170, 186], [180, 160]]} c={t.mid} w={4} />
      <F d={o([[172, 166], [184, 150], [188, 168]], seed + 4, 0.2, 0, 0.5)} c={t.mid} />
      <F d={blob(100, 112, 34, 30, seed + 5, 0.08)} c={t.mid} offset />
      <F d={o([[74, 92], [60, 56], [86, 86]], seed + 6, 0.3, 0, 0.5)} c={t.pale} />
      <F d={o([[126, 92], [140, 56], [114, 86]], seed + 7, 0.3, 0, 0.5)} c={t.pale} />
      <Glint x={88} y={108} r={6} c="#f6dc8a" pupil={t.line} />
      <Glint x={112} y={108} r={6} c="#f6dc8a" pupil={t.line} />
      <L pts={[[84, 126], [100, 134], [118, 124]]} c={t.line} w={3} />
      <F d={o([[150, 40], [160, 14], [168, 36], [176, 24], [174, 52], [154, 54]], seed + 8, 0.4)} c="#e8b631" />
    </Frame>
  );
};

const Ghast: Art = ({ seed }) => {
  const t = P.ghast;
  return (
    <Frame seed={seed}>
      <F d={o([[30, 204], [44, 150], [80, 130], [130, 130], [164, 150], [174, 204]], seed + 1, 1.4)} c={t.deep} offset />
      {[154, 168, 182].map((y) => <L key={y} pts={[[70, y], [100, y - 6], [130, y]]} c={t.dark} w={2} />)}
      <F d={o([[70, 70], [104, 56], [134, 74], [132, 118], [116, 150], [90, 152], [72, 124]], seed + 2, 1)} c={t.mid} offset />
      <F d={blob(90, 96, 10, 12, seed + 3, 0.1, 7)} c={t.dark} />
      <F d={blob(118, 94, 9, 11, seed + 4, 0.1, 7)} c={t.dark} />
      <Glint x={92} y={98} r={2.6} c="#d4533b" />
      <Glint x={119} y={96} r={2.6} c="#d4533b" />
      <F d={o([[84, 124], [124, 120], [122, 148], [88, 150]], seed + 5, 0.8)} c={BG} />
      <Teeth x0={88} x1={122} y={124} h={9} n={5} seed={seed + 6} />
      <F d={o([[92, 148], [96, 160], [100, 148]], seed + 7, 0.2)} c="#a93a27" />
      <L pts={[[102, 60], [108, 50], [100, 40]]} c={t.pale} w={2} />
    </Frame>
  );
};

const ShadowStalker: Art = ({ seed }) => {
  const t = P.shadow;
  return (
    <Frame seed={seed}>
      <F d={o([[10, 200], [40, 130], [70, 90], [100, 60], [130, 90], [160, 130], [190, 200]], seed + 1, 2)} c={t.mid} />
      <F d={o([[30, 200], [60, 140], [100, 96], [140, 140], [170, 200]], seed + 2, 2)} c={t.deep} />
      <F d={o([[80, 110], [96, 104], [96, 110]], seed + 3, 0.2, 0, 0.6)} c="#f6dc8a" />
      <F d={o([[120, 110], [104, 104], [104, 110]], seed + 4, 0.2, 0, 0.6)} c="#f6dc8a" />
      <L pts={[[84, 134], [100, 140], [116, 134]]} c={t.pale} w={1.8} />
      <Limb pts={[[46, 150], [20, 120], [10, 130]]} c={t.mid} w={6} />
      <Limb pts={[[154, 150], [180, 120], [190, 130]]} c={t.mid} w={6} />
      {[[20, 116], [184, 116]].map(([x, y], i) => <L key={i} pts={[[x!, y!], [x! + (i ? 8 : -8), y! - 10]]} c={t.pale} w={2} />)}
    </Frame>
  );
};

const CultistFanatic: Art = ({ seed }) => {
  const t = P.cultist;
  return (
    <Frame seed={seed}>
      <F d={o([[30, 204], [46, 130], [100, 112], [154, 130], [170, 204]], seed + 1, 1)} c={t.deep} offset />
      <F d={o([[56, 130], [62, 64], [100, 26], [138, 64], [144, 130]], seed + 2, 0.8)} c={t.mid} offset />
      <F d={o([[76, 80], [124, 80], [122, 128], [100, 138], [78, 128]], seed + 3, 0.6)} c={BG} />
      <F d={o([[80, 92], [120, 92], [116, 104], [84, 104]], seed + 4, 0.4)} c="#e6dcc0" />
      <circle cx={92} cy={98} r={3} fill={BG} />
      <circle cx={108} cy={98} r={3} fill={BG} />
      <L pts={[[100, 120], [100, 132]]} c="#e8b631" w={2} />
      {/* Daga ritual y símbolo */}
      <F d={o([[150, 196], [160, 130], [170, 196]], seed + 5, 0.3)} c="#c9cfd4" />
      <circle cx={100} cy={166} r={14} fill="none" stroke="#e8b631" strokeWidth={3} />
      <L pts={[[90, 156], [110, 176]]} c="#e8b631" w={2.4} />
      <L pts={[[110, 156], [90, 176]]} c="#e8b631" w={2.4} />
    </Frame>
  );
};

const OgreBrute: Art = ({ seed }) => {
  const t = P.ogre;
  return (
    <Frame seed={seed}>
      <F d={o([[0, 204], [10, 120], [60, 100], [140, 100], [190, 120], [200, 204]], seed + 1, 1.6)} c={t.deep} offset />
      <F d={o([[50, 80], [100, 60], [150, 80], [156, 124], [130, 150], [70, 150], [44, 124]], seed + 2, 1)} c={t.mid} offset />
      <F d={blob(100, 108, 16, 12, seed + 3, 0.1)} c={t.pale} />
      <Glint x={76} y={92} r={4} pupil={t.line} />
      <Glint x={124} y={92} r={4} pupil={t.line} />
      <L pts={[[64, 82], [86, 84]]} c={t.line} w={3} />
      <L pts={[[136, 82], [114, 84]]} c={t.line} w={3} />
      <L pts={[[74, 134], [100, 128], [128, 134]]} c={t.line} w={3} />
      <F d={o([[80, 132], [88, 131], [84, 120]], seed + 4, 0.2)} c={CREAM} />
      <F d={o([[118, 132], [126, 131], [122, 120]], seed + 5, 0.2)} c={CREAM} />
      <F d={o([[46, 200], [24, 140], [36, 120], [64, 196]], seed + 6, 0.8)} c="#5a4636" />
      <F d={blob(32, 124, 16, 14, seed + 7, 0.1)} c="#5a4636" />
    </Frame>
  );
};

const Basilisk: Art = ({ seed }) => {
  const t = P.basilisk;
  return (
    <Frame seed={seed}>
      <Limb pts={[[200, 190], [150, 170], [130, 140], [110, 120]]} c={t.deep} w={44} />
      <F d={o([[20, 120], [60, 84], [110, 86], [126, 110], [116, 140], [70, 146], [26, 136]], seed + 1, 0.8)} c={t.mid} offset />
      {[[70, 90], [86, 82], [102, 84]].map(([x, y], i) => <F key={i} d={o([[x! - 6, y!], [x!, y! - 20], [x! + 6, y!]], seed + 2 + i, 0.2)} c={t.pale} />)}
      <F d={blob(78, 108, 12, 10, seed + 5, 0.1)} c="#e8b631" />
      <F d={o([[76, 98], [80, 98], [80, 118], [76, 118]], seed + 6, 0.1)} c={t.line} />
      <F d={o([[22, 126], [70, 132], [66, 142], [30, 136]], seed + 7, 0.4)} c={t.dark} />
      <L pts={[[30, 130], [12, 140], [16, 130], [4, 132]]} c="#c24a5a" w={2.2} />
      {[[150, 160], [170, 176], [134, 136]].map(([x, y], i) => <F key={i} d={blob(x!, y!, 6, 4, seed + 9 + i, 0.1, 6)} c={t.pale} />)}
    </Frame>
  );
};

const RatlingShaman: Art = ({ seed }) => {
  const t = P.ratling;
  return (
    <Frame seed={seed}>
      <F d={o([[40, 204], [54, 140], [100, 124], [146, 140], [160, 204]], seed + 1, 1.2)} c="#5a6b4a" offset />
      <F d={blob(66, 70, 16, 18, seed + 2, 0.08)} c={t.mid} />
      <F d={blob(66, 71, 8, 10, seed + 3, 0.08)} c="#e8a0a0" />
      <F d={o([[24, 112], [60, 80], [104, 84], [118, 116], [100, 140], [60, 138]], seed + 4, 0.8)} c={t.mid} offset />
      <F d={blob(26, 112, 6, 5, seed + 5, 0.1, 6)} c={t.dark} />
      <Glint x={70} y={104} r={5} c="#9ae0d0" pupil={t.line} />
      <L pts={[[28, 116], [8, 124]]} c={t.line} w={1.6} />
      <L pts={[[28, 108], [8, 102]]} c={t.line} w={1.6} />
      <F d={o([[36, 124], [42, 124], [40, 132]], seed + 6, 0.1)} c={CREAM} />
      {/* Bastón con plumas y cuentas */}
      <Limb pts={[[160, 204], [150, 60]]} c="#5a4636" w={5} />
      <F d={blob(150, 56, 8, 8, seed + 7, 0.1)} c="#9ae0d0" />
      <L pts={[[146, 70], [134, 90]]} c="#d4533b" w={3} />
      <L pts={[[154, 70], [166, 92]]} c="#e8b631" w={3} />
    </Frame>
  );
};

const CarrionCrow: Art = ({ seed }) => {
  const t = P.crow;
  return (
    <Frame seed={seed}>
      <F d={o([[60, 204], [70, 140], [110, 110], [160, 130], [180, 204]], seed + 1, 1.2)} c={t.deep} offset />
      <F d={o([[120, 150], [170, 110], [196, 160], [170, 196]], seed + 2, 0.8)} c={t.mid} />
      <F d={blob(96, 100, 34, 30, seed + 3, 0.08)} c={t.mid} offset />
      <F d={o([[64, 96], [20, 110], [64, 112]], seed + 4, 0.3, 0, 0.4)} c="#c9a24a" />
      <L pts={[[22, 110], [64, 106]]} c="#4a3508" w={1.6} />
      <Glint x={86} y={92} r={6} c="#f0d998" pupil={t.line} />
      <L pts={[[76, 82], [96, 86]]} c={t.line} w={3} />
      {[[104, 70], [116, 72], [124, 80]].map(([x, y], i) => <F key={i} d={o([[x!, y! + 8], [x! + 4, y! - 10], [x! + 8, y! + 8]], seed + 5 + i, 0.3)} c={t.mid} />)}
      <Limb pts={[[100, 196], [96, 204]]} c="#c9a24a" w={4} />
    </Frame>
  );
};

const IronGolem: Art = ({ seed }) => {
  const t = P.golem;
  return (
    <Frame seed={seed}>
      <F d={o([[10, 204], [16, 120], [60, 104], [140, 104], [184, 120], [190, 204]], seed + 1, 0.4)} c={t.deep} offset />
      <F d={o([[60, 54], [140, 54], [144, 110], [134, 126], [66, 126], [56, 110]], seed + 2, 0.3)} c={t.mid} offset />
      <F d={o([[68, 78], [132, 78], [132, 92], [68, 92]], seed + 3, 0.2)} c={BG} />
      <circle cx={86} cy={85} r={4} fill="#f6dc8a" />
      <circle cx={114} cy={85} r={4} fill="#f6dc8a" />
      {[[64, 60], [136, 60], [64, 120], [136, 120], [30, 130], [170, 130]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3} fill={t.pale} />)}
      {[100, 108, 116].map((y) => <L key={y} pts={[[80, y], [120, y]]} c={t.dark} w={2} />)}
      <F d={o([[80, 150], [120, 150], [120, 190], [80, 190]], seed + 4, 0.3)} c={t.dark} />
      <F d={blob(100, 170, 9, 9, seed + 5, 0.1)} c="#e8b631" />
      <L pts={[[100, 54], [100, 36]]} c={t.line} w={3} />
      <circle cx={100} cy={32} r={4} fill="#e8b631" />
    </Frame>
  );
};

const VampireThrall: Art = ({ seed }) => {
  const t = P.thrall;
  return (
    <Frame seed={seed}>
      <F d={o([[10, 204], [30, 120], [70, 100], [100, 140], [130, 100], [170, 120], [190, 204]], seed + 1, 1)} c="#2a1a22" offset />
      <F d={o([[50, 110], [70, 100], [100, 140], [130, 100], [150, 110], [130, 130], [70, 130]], seed + 2, 0.6)} c="#9c3b3b" />
      <F d={o([[74, 64], [100, 52], [126, 64], [128, 104], [112, 128], [88, 128], [72, 104]], seed + 3, 0.6)} c={t.pale} offset />
      <F d={o([[72, 66], [100, 46], [128, 66], [112, 64], [100, 76], [88, 64]], seed + 4, 0.4)} c="#2a1a22" />
      <Glint x={88} y={90} r={4} c="#d4533b" />
      <Glint x={112} y={90} r={4} c="#d4533b" />
      <L pts={[[80, 82], [94, 86]]} c={t.line} w={2.4} />
      <L pts={[[120, 82], [106, 86]]} c={t.line} w={2.4} />
      <L pts={[[90, 112], [110, 112]]} c={t.line} w={2} />
      <F d={o([[92, 112], [96, 112], [94, 120]], seed + 5, 0.1)} c={CREAM} />
      <F d={o([[104, 112], [108, 112], [106, 120]], seed + 6, 0.1)} c={CREAM} />
      <F d={o([[106, 124], [110, 124], [108, 134]], seed + 7, 0.1)} c="#a93a27" />
    </Frame>
  );
};

const BogHag: Art = ({ seed }) => {
  const t = P.hag;
  return (
    <Frame seed={seed}>
      <F d={o([[24, 204], [44, 130], [100, 116], [156, 130], [176, 204]], seed + 1, 1.2)} c="#4a3a4e" offset />
      <F d={o([[50, 90], [60, 60], [100, 40], [140, 60], [156, 110], [140, 150], [60, 150]], seed + 2, 1.6)} c="#8f969b" />
      <F d={o([[76, 74], [118, 72], [126, 104], [112, 130], [88, 130], [74, 104]], seed + 3, 0.6)} c={t.mid} offset />
      <F d={o([[104, 92], [138, 116], [130, 124], [108, 112]], seed + 4, 0.4, 0, 0.7)} c={t.mid} />
      <circle cx={130} cy={116} r={3} fill={t.deep} />
      <Glint x={88} y={92} r={4.4} c="#f6dc8a" pupil={t.line} />
      <Glint x={110} y={90} r={3.4} c="#f6dc8a" pupil={t.line} />
      <L pts={[[84, 118], [96, 122], [104, 116]]} c={t.line} w={2.2} />
      <F d={o([[92, 120], [96, 120], [94, 128]], seed + 5, 0.1)} c={CREAM} />
      {/* Caldero */}
      <F d={o([[124, 170], [186, 170], [180, 200], [130, 200]], seed + 6, 0.6)} c={BG} />
      <F d={blob(156, 166, 30, 6, seed + 7, 0.1)} c="#7fe08a" />
      <circle cx={146} cy={152} r={4} fill="#7fe08a" />
      <circle cx={164} cy={142} r={3} fill="#7fe08a" />
    </Frame>
  );
};

const Wyrmling: Art = ({ seed }) => {
  const t = P.wyrm;
  return (
    <Frame seed={seed}>
      <F d={o([[110, 130], [140, 70], [190, 50], [170, 100], [184, 110], [150, 140]], seed + 1, 0.8)} c={t.deep} />
      <Limb pts={[[150, 200], [130, 160], [110, 130]]} c={t.mid} w={36} />
      <F d={blob(140, 180, 26, 14, seed + 2, 0.1)} c="#f0d998" />
      <F d={o([[24, 100], [60, 70], [104, 72], [120, 100], [108, 128], [60, 132], [26, 120]], seed + 3, 0.7)} c={t.mid} offset />
      <F d={o([[86, 74], [100, 34], [106, 76]], seed + 4, 0.3, 0, 0.5)} c="#f0d998" />
      <F d={o([[100, 78], [124, 48], [116, 84]], seed + 5, 0.3, 0, 0.5)} c="#f0d998" />
      <Glint x={80} y={94} r={6} c="#e8b631" pupil={t.line} />
      <F d={o([[26, 112], [74, 118], [70, 126], [32, 122]], seed + 6, 0.3)} c={t.dark} />
      <circle cx={34} cy={100} r={2.6} fill={t.dark} />
      <F d={o([[10, 90], [20, 76], [26, 94]], seed + 7, 0.3)} c="#f6dc8a" />
      <F d={o([[4, 108], [14, 98], [18, 112]], seed + 8, 0.3)} c="#e8b631" />
    </Frame>
  );
};

const MushroomCreeper: Art = ({ seed }) => {
  const t = P.shroom;
  return (
    <Frame seed={seed}>
      <F d={o([[70, 204], [74, 120], [100, 110], [126, 120], [130, 204]], seed + 1, 1)} c="#e6dcc0" offset />
      <Limb pts={[[76, 150], [44, 170], [36, 196]]} c="#e6dcc0" w={9} />
      <Limb pts={[[124, 150], [156, 166], [166, 196]]} c="#e6dcc0" w={9} />
      <F d={o([[14, 110], [40, 60], [100, 36], [160, 60], [186, 110], [100, 120]], seed + 2, 1)} c={t.mid} offset />
      {[[60, 72, 10], [110, 56, 8], [150, 84, 9], [90, 92, 6], [40, 98, 6]].map(([x, y, r], i) => (
        <F key={i} d={blob(x!, y!, r!, r! * 0.8, seed + 3 + i, 0.1)} c={t.pale} />
      ))}
      <Glint x={90} y={144} r={4} c={BG} />
      <Glint x={110} y={144} r={4} c={BG} />
      <L pts={[[92, 160], [100, 164], [108, 160]]} c="#4a4230" w={2} />
      {[[30, 30], [170, 30], [180, 150], [20, 150]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.4} fill="#f0d998" />)}
    </Frame>
  );
};

const HeadlessKnight: Art = ({ seed }) => {
  const t = P.headless;
  return (
    <Frame seed={seed}>
      <F d={o([[16, 204], [26, 120], [70, 96], [130, 96], [174, 120], [184, 204]], seed + 1, 0.9)} c={t.deep} offset />
      <F d={blob(46, 116, 28, 18, seed + 2, 0.08)} c={t.mid} />
      <F d={blob(154, 116, 28, 18, seed + 3, 0.08)} c={t.mid} />
      <F d={o([[80, 96], [120, 96], [116, 86], [84, 86]], seed + 4, 0.3)} c={t.dark} />
      {/* Humo verde donde iría la cabeza */}
      <F d={blob(94, 70, 14, 12, seed + 5, 0.15)} c="#7fe08a" />
      <F d={blob(110, 52, 10, 9, seed + 6, 0.15)} c="#a6f0b0" />
      <F d={blob(98, 34, 7, 6, seed + 7, 0.15)} c="#7fe08a" />
      <F d={o([[86, 130], [114, 130], [110, 170], [100, 180], [90, 170]], seed + 8, 0.5)} c="#9c3b3b" />
      <L pts={[[100, 136], [100, 168]]} c="#e8b631" w={2.4} />
      <F d={o([[154, 196], [164, 60], [174, 196]], seed + 9, 0.3, 0, 0.3)} c={t.pale} />
    </Frame>
  );
};

const Watcher: Art = ({ seed }) => {
  const t = P.watcher;
  const stalks: Pt[] = [[40, 40], [100, 20], [160, 40], [30, 100], [170, 100]];
  return (
    <Frame seed={seed}>
      {stalks.map(([x, y], i) => (
        <g key={i}>
          <Limb pts={[[100, 110], [(100 + x) / 2, (110 + y) / 2 + 10], [x, y]]} c={t.deep} w={6} />
          <circle cx={x} cy={y} r={8} fill={CREAM} />
          <circle cx={x + 2} cy={y} r={3.4} fill={t.line} />
        </g>
      ))}
      <F d={blob(100, 126, 54, 50, seed + 1, 0.06)} c={t.mid} offset />
      <F d={blob(100, 118, 28, 24, seed + 2, 0.06)} c={CREAM} />
      <F d={blob(104, 118, 13, 13, seed + 3, 0.06)} c="#e8b631" />
      <circle cx={106} cy={118} r={6} fill={t.line} />
      <L pts={[[70, 104], [100, 90], [130, 104]]} c={t.line} w={3} />
      <F d={o([[70, 156], [130, 156], [120, 170], [80, 170]], seed + 4, 0.4)} c={t.dark} />
      <Teeth x0={76} x1={124} y={156} h={8} n={6} seed={seed + 5} />
    </Frame>
  );
};

/** Clave de arte de cada Monster del bestiario → su ilustración. */
export const MONSTER_ART: Record<string, Art> = {
  grave_hound: GraveHound,
  cave_bat: CaveBat,
  bog_slime: BogSlime,
  goblin: GoblinCutthroat,
  cave_troll: CaveTroll,
  giant_spider: GiantSpider,
  wraith: Wraith,
  bone_archer: BoneArcher,
  crypt_knight: CryptKnight,
  necromancer: Necromancer,
  plague_swarm: PlagueSwarm,
  mimic: Mimic,
  gargoyle: Gargoyle,
  banshee: Banshee,
  orc_berserker: OrcBerserker,
  fire_imp: FireImp,
  ghast: Ghast,
  shadow_stalker: ShadowStalker,
  cultist: CultistFanatic,
  ogre: OgreBrute,
  basilisk: Basilisk,
  ratling_shaman: RatlingShaman,
  carrion_crow: CarrionCrow,
  iron_golem: IronGolem,
  vampire_thrall: VampireThrall,
  bog_hag: BogHag,
  wyrmling: Wyrmling,
  mushroom_creeper: MushroomCreeper,
  headless_knight: HeadlessKnight,
  watcher: Watcher,
};
