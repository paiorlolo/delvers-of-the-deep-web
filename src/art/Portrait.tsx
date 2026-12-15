// Retratos generados por código en estilo UPA: siluetas grandes y planas,
// contornos orgánicos, pocos tonos. viewBox 200×200.

import { memo } from 'react';
import { CLASS_HUE, type HueName } from './palette';
import { Ink, Shape } from './Shape';
import { blob, hashSeed, organic, stroke } from './shapes';

type Pt = [number, number];

function Eyes({ y = 98, gap = 12, hue = 'skin' as HueName, r = 3.5 }) {
  return (
    <>
      <Ink d={blob(100 - gap, y, r, r * 1.2, 1, 0.1, 6)} hue={hue} width={r * 1.4} fill="currentColor" />
      <Ink d={blob(100 + gap, y, r, r * 1.2, 2, 0.1, 6)} hue={hue} width={r * 1.4} fill="currentColor" />
    </>
  );
}

function HeroBase({ hue, seed }: { hue: HueName; seed: number }) {
  return (
    <>
      <Shape d={blob(100, 108, 90, 86, seed, 0.06)} hue={hue} tone="light" noInk offset={[0, 0]} />
      <Shape d={organic([[28, 204], [42, 152], [74, 132], [126, 132], [158, 152], [172, 204]], seed + 1, 2.5)} hue={hue} tone="shade" />
      <Shape d={blob(100, 96, 33, 37, seed + 2, 0.05)} hue="skin" />
    </>
  );
}

function Warrior({ seed }: { seed: number }) {
  return (
    <>
      <HeroBase hue="yellow" seed={seed} />
      <Shape d={organic([[64, 92], [66, 62], [84, 48], [116, 48], [134, 62], [136, 92], [120, 84], [80, 84]], seed + 3, 1.5)} hue="yellow" />
      <Shape d={organic([[96, 80], [104, 80], [103, 107], [97, 107]], seed + 4, 0.6, 0)} hue="steel" tone="shade" inkWidth={2.5} />
      <g color="#4a2c14"><Eyes y={99} gap={15} /></g>
      <Ink d={stroke([[90, 118], [100, 121], [110, 117]])} hue="skin" width={2.5} />
      <Shape d={organic([[148, 34], [160, 32], [159, 150], [151, 150]], seed + 5, 1, 1)} hue="steel" />
      <Shape d={organic([[134, 148], [176, 146], [174, 159], [136, 160]], seed + 6, 1)} hue="yellow" tone="shade" />
      <Shape d={organic([[150, 160], [160, 160], [159, 190], [151, 190]], seed + 7, 0.8, 0)} hue="rat" />
    </>
  );
}

function Rogue({ seed }: { seed: number }) {
  return (
    <>
      <Shape d={blob(100, 108, 90, 86, seed, 0.06)} hue="green" tone="light" noInk offset={[0, 0]} />
      <Shape d={organic([[56, 142], [60, 88], [80, 50], [100, 34], [120, 50], [140, 88], [144, 142]], seed + 1, 2)} hue="green" tone="shade" />
      <Shape d={organic([[28, 204], [42, 152], [74, 134], [126, 134], [158, 152], [172, 204]], seed + 2, 2.5)} hue="green" tone="shade" />
      <Shape d={blob(100, 98, 30, 35, seed + 3, 0.05)} hue="skin" />
      <Shape d={organic([[74, 91], [126, 91], [124, 105], [76, 105]], seed + 4, 1)} hue="slate" inkWidth={2.5} />
      <g color="#f6f0de"><Eyes y={98} gap={12} hue="slate" r={3} /></g>
      <Shape d={organic([[68, 96], [76, 66], [100, 56], [124, 66], [132, 96], [118, 80], [100, 72], [82, 80]], seed + 5, 1.5)} hue="green" />
      <Ink d={stroke([[92, 120], [104, 119]])} hue="skin" width={2.5} />
      <Shape d={organic([[38, 120], [47, 116], [64, 162], [57, 165]], seed + 6, 0.8, 1)} hue="steel" />
      <Shape d={organic([[52, 158], [68, 152], [70, 158], [54, 165]], seed + 7, 0.6, 0)} hue="rat" inkWidth={2.5} />
    </>
  );
}

function Mage({ seed }: { seed: number }) {
  return (
    <>
      <HeroBase hue="red" seed={seed} />
      <Shape d={organic([[80, 106], [120, 106], [116, 140], [100, 158], [84, 140]], seed + 3, 2)} hue="bone" tone="light" />
      <g color="#4a2c14"><Eyes y={96} gap={12} /></g>
      <Shape d={organic([[60, 82], [140, 82], [128, 66], [110, 56], [112, 22], [92, 12], [98, 30], [88, 60], [72, 68]], seed + 4, 1.5)} hue="red" />
      <Shape d={blob(100, 82, 54, 9, seed + 5, 0.05)} hue="red" tone="shade" />
      <Shape d={organic([[98, 34], [101, 42], [109, 44], [101, 47], [99, 55], [96, 47], [88, 44], [96, 41]], seed + 6, 0.4, 0, 0.3)} hue="yellow" inkWidth={2} offset={[1, 1]} />
      <Shape d={organic([[34, 62], [43, 62], [45, 198], [37, 198]], seed + 7, 0.8, 1)} hue="rat" />
      <Shape d={blob(39, 52, 13, 13, seed + 8, 0.08)} hue="red" tone="light" />
    </>
  );
}

function Cleric({ seed }: { seed: number }) {
  return (
    <>
      <Shape d={blob(100, 108, 90, 86, seed, 0.06)} hue="blue" tone="light" noInk offset={[0, 0]} />
      <Ink d={blob(100, 70, 50, 50, seed + 9, 0.04)} hue="yellow" width={6} />
      <Shape d={organic([[28, 204], [42, 152], [74, 132], [126, 132], [158, 152], [172, 204]], seed + 1, 2.5)} hue="blue" tone="shade" />
      <Shape d={blob(100, 98, 32, 36, seed + 2, 0.05)} hue="skin" />
      <g color="#4a2c14"><Eyes y={100} gap={12} /></g>
      <Ink d={stroke([[92, 120], [100, 123], [108, 120]])} hue="skin" width={2.5} />
      <Shape d={organic([[68, 84], [70, 54], [100, 26], [130, 54], [132, 84], [100, 78]], seed + 3, 1.5)} hue="blue" />
      <Shape d={blob(100, 58, 8, 8, seed + 4, 0.08, 7)} hue="yellow" inkWidth={2.5} offset={[1, 1]} />
      <Shape d={organic([[72, 134], [128, 134], [116, 152], [84, 152]], seed + 5, 1.2)} hue="bone" />
      <Shape d={blob(100, 172, 10, 10, seed + 6, 0.08, 7)} hue="yellow" inkWidth={2.5} />
    </>
  );
}

function Ghoul({ seed }: { seed: number }) {
  const arm = (pts: Pt[]) => (
    <>
      <path d={stroke(pts)} stroke="#24301d" strokeWidth={17} fill="none" strokeLinecap="round" />
      <path d={stroke(pts)} stroke="#8a9a7b" strokeWidth={11} fill="none" strokeLinecap="round" />
    </>
  );
  return (
    <>
      <Shape d={blob(100, 108, 90, 86, seed, 0.06)} hue="ghoul" tone="light" noInk offset={[0, 0]} />
      <Shape d={organic([[26, 204], [38, 150], [68, 116], [112, 106], [152, 118], [174, 160], [178, 204]], seed + 1, 3)} hue="ghoul" tone="shade" />
      {arm([[60, 140], [42, 168], [48, 196]])}
      {arm([[148, 136], [168, 166], [158, 194]])}
      <Shape d={blob(92, 112, 38, 33, seed + 2, 0.08)} hue="ghoul" />
      <Shape d={blob(78, 104, 8, 7, seed + 3, 0.1, 7)} hue="yellow" tone="light" inkWidth={2.5} offset={[1, 1]} />
      <Shape d={blob(106, 102, 8, 7, seed + 4, 0.1, 7)} hue="yellow" tone="light" inkWidth={2.5} offset={[1, 1]} />
      <Ink d={blob(79, 104, 2, 2.5, 5, 0.1, 6)} hue="ghoul" width={3} />
      <Ink d={blob(107, 102, 2, 2.5, 6, 0.1, 6)} hue="ghoul" width={3} />
      <Shape d={organic([[74, 124], [112, 121], [106, 137], [80, 138]], seed + 5, 1.2)} hue="slate" tone="shade" inkWidth={2.5} />
      <Ink d={stroke([[82, 125], [84, 131]])} hue="bone" width={3} />
      <Ink d={stroke([[94, 124], [95, 130]])} hue="bone" width={3} />
      <Ink d={stroke([[104, 123], [103, 129]])} hue="bone" width={3} />
    </>
  );
}

function Skeleton({ seed }: { seed: number }) {
  const rib = (y: number, w: number) => (
    <>
      <path d={stroke([[100 - w, y + 6], [100 - w / 2, y - 2], [100, y]])} stroke="#4a4230" strokeWidth={10} fill="none" strokeLinecap="round" />
      <path d={stroke([[100 - w, y + 6], [100 - w / 2, y - 2], [100, y]])} stroke="#e6dcc0" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d={stroke([[100 + w, y + 6], [100 + w / 2, y - 2], [100, y]])} stroke="#4a4230" strokeWidth={10} fill="none" strokeLinecap="round" />
      <path d={stroke([[100 + w, y + 6], [100 + w / 2, y - 2], [100, y]])} stroke="#e6dcc0" strokeWidth={5} fill="none" strokeLinecap="round" />
    </>
  );
  return (
    <>
      <Shape d={blob(100, 108, 90, 86, seed, 0.06)} hue="slate" tone="light" noInk offset={[0, 0]} />
      <Shape d={blob(58, 148, 20, 14, seed + 1, 0.1)} hue="bone" tone="shade" />
      <Shape d={blob(142, 148, 20, 14, seed + 2, 0.1)} hue="bone" tone="shade" />
      <path d={stroke([[100, 120], [101, 160], [99, 204]])} stroke="#4a4230" strokeWidth={12} fill="none" strokeLinecap="round" />
      <path d={stroke([[100, 120], [101, 160], [99, 204]])} stroke="#e6dcc0" strokeWidth={6} fill="none" strokeLinecap="round" />
      {rib(152, 34)}
      {rib(170, 30)}
      {rib(187, 24)}
      <Shape d={organic([[76, 104], [124, 104], [120, 130], [80, 130]], seed + 3, 1.5)} hue="bone" />
      <Shape d={blob(100, 78, 41, 42, seed + 4, 0.05)} hue="bone" />
      <Shape d={blob(84, 82, 10, 12, seed + 5, 0.12, 7)} hue="slate" tone="shade" inkWidth={2} offset={[1, 1]} />
      <Shape d={blob(116, 82, 10, 12, seed + 6, 0.12, 7)} hue="slate" tone="shade" inkWidth={2} offset={[1, 1]} />
      <Shape d={organic([[100, 94], [107, 106], [93, 106]], seed + 7, 0.4, 0, 0.4)} hue="slate" tone="shade" inkWidth={2} offset={[0, 0]} />
      {[86, 94, 102, 110].map((x) => (
        <Ink key={x} d={stroke([[x + 2, 113], [x + 2, 125]])} hue="bone" width={2.5} />
      ))}
    </>
  );
}

function Rat({ seed }: { seed: number }) {
  return (
    <>
      <Shape d={blob(100, 108, 90, 86, seed, 0.06)} hue="slate" tone="light" noInk offset={[0, 0]} />
      <path d={stroke([[164, 156], [192, 168], [186, 192], [156, 190]])} stroke="#2e1f15" strokeWidth={10} fill="none" strokeLinecap="round" />
      <path d={stroke([[164, 156], [192, 168], [186, 192], [156, 190]])} stroke="#c9ad97" strokeWidth={5} fill="none" strokeLinecap="round" />
      <Shape d={blob(116, 148, 62, 42, seed + 1, 0.07)} hue="rat" />
      <Shape d={blob(80, 186, 12, 7, seed + 2, 0.1, 7)} hue="rat" tone="light" />
      <Shape d={blob(140, 188, 12, 7, seed + 3, 0.1, 7)} hue="rat" tone="light" />
      <Shape d={blob(82, 100, 16, 18, seed + 4, 0.08)} hue="rat" tone="shade" />
      <Shape d={blob(82, 100, 8, 10, seed + 5, 0.08, 7)} hue="red" tone="light" noInk offset={[0, 0]} />
      <Shape d={organic([[26, 130], [62, 102], [98, 112], [96, 150], [62, 158]], seed + 6, 1.5)} hue="rat" />
      <Shape d={blob(56, 122, 5, 5, seed + 7, 0.1, 6)} hue="red" inkWidth={2} offset={[0.5, 0.5]} />
      <Shape d={blob(27, 130, 6, 5, seed + 8, 0.1, 6)} hue="red" tone="light" inkWidth={2} offset={[0.5, 0.5]} />
      <Ink d={stroke([[34, 134], [10, 140]])} hue="rat" width={1.8} />
      <Ink d={stroke([[34, 128], [12, 122]])} hue="rat" width={1.8} />
      <Ink d={stroke([[40, 142], [40, 148]])} hue="bone" width={3} />
    </>
  );
}

const ART: Record<string, (p: { seed: number }) => React.ReactElement> = {
  warrior: Warrior,
  rogue: Rogue,
  mage: Mage,
  cleric: Cleric,
  ghoul: Ghoul,
  skeleton: Skeleton,
  rat: Rat,
};

export const Portrait = memo(function Portrait({ art, id }: { art: string; id: string }) {
  const Art = ART[art];
  return (
    <svg viewBox="0 0 200 200" className="portrait" aria-hidden>
      <g filter="url(#gouache)">{Art ? <Art seed={hashSeed(id)} /> : null}</g>
    </svg>
  );
});

export const heroHue = (art: string): HueName => CLASS_HUE[art] ?? 'slate';
