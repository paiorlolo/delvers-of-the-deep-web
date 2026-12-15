// Retratos de personajes: mapea la clave de arte a su ilustración generada por código.

import { memo } from 'react';
import { ClericArt, GhoulArt, MageArt, RatArt, RogueArt, SkeletonArt, WarriorArt } from './characters';
import { hashSeed } from './shapes';

const ART: Record<string, (p: { seed: number }) => React.ReactElement> = {
  warrior: WarriorArt,
  rogue: RogueArt,
  mage: MageArt,
  cleric: ClericArt,
  ghoul: GhoulArt,
  skeleton: SkeletonArt,
  rat: RatArt,
};

export const Portrait = memo(function Portrait({ art, id }: { art: string; id: string }) {
  const Art = ART[art];
  return (
    <svg viewBox="0 0 200 200" className="portrait" aria-hidden>
      {Art ? <Art seed={hashSeed(id)} /> : null}
    </svg>
  );
});
