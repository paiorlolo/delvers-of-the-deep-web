// Retratos de personajes: mapea la clave de arte a su ilustración generada por código.

import { memo, useId } from 'react';
import { ClericArt, SilhouetteContext, GhoulArt, MageArt, RatArt, RogueArt, SkeletonArt, WarriorArt } from './characters';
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

/** Silueta: la figura como una sola masa plana (Bitácora: Seen). */
const SIL_BG = '#3b4a51';
const SIL_FG = '#141a1d';

export const Portrait = memo(function Portrait({ art, id, silhouette = false }: { art: string; id: string; silhouette?: boolean }) {
  const Art = ART[art];
  const filterId = useId();
  if (!Art) return <svg viewBox="0 0 200 200" className="portrait" aria-hidden />;
  if (!silhouette) {
    return (
      <svg viewBox="0 0 200 200" className="portrait" aria-hidden>
        <Art seed={hashSeed(id)} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 200 200" className="portrait" aria-hidden>
      <rect width={200} height={200} fill={SIL_BG} />
      <filter id={filterId}>
        <feFlood floodColor={SIL_FG} />
        <feComposite in2="SourceAlpha" operator="in" />
      </filter>
      <g filter={`url(#${filterId})`}>
        <SilhouetteContext.Provider value>
          <Art seed={hashSeed(id)} />
        </SilhouetteContext.Provider>
      </g>
    </svg>
  );
});
