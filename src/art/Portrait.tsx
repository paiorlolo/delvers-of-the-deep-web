// Retratos generados por código en estilo UPA: siluetas grandes y planas,
// contornos orgánicos, pocos tonos. viewBox 200×200.

import { memo } from 'react';
import { CLASS_HUE, type HueName } from './palette';
import { Ink, Shape } from './Shape';
import { blob, hashSeed, organic, stroke } from './shapes';
import { ClericArt, MageArt, RogueArt, WarriorArt } from './heroes';

type Pt = [number, number];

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
  warrior: WarriorArt,
  rogue: RogueArt,
  mage: MageArt,
  cleric: ClericArt,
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
