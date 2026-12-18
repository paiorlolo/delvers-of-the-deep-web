// Retratos de personajes: mapea la clave de arte a su ilustración generada por código.

import { memo, useId } from 'react';
import { ClericArt, SilhouetteContext, GhoulArt, MageArt, RatArt, RogueArt, SkeletonArt, WarriorArt } from './characters';
import { HERO_PORTRAITS, SpecPortrait } from './heroPortraits';
import { MONSTER_ART } from './monsterPortraits';
import { CLASS_HUE } from './palette';
import { hashSeed } from './shapes';
import { INK_PORTRAITS } from './inkWash';

const ART: Record<string, (p: { seed: number }) => React.ReactElement> = {
  warrior: WarriorArt,
  rogue: RogueArt,
  mage: MageArt,
  cleric: ClericArt,
  ghoul: GhoulArt,
  skeleton: SkeletonArt,
  rat: RatArt,
  // Bestiario de prueba (2026-12-17).
  ...MONSTER_ART,
};

/** Silueta: la figura como una sola masa plana (Bitácora: Seen). */
const SIL_BG = '#3b4a51';
const SIL_FG = '#141a1d';

/** Retrato de un Hero del roster (spec propia) o, si no tiene, la ilustración genérica de su clave de arte. */
function figure(art: string, id: string): React.ReactElement | null {
  const Ink = INK_PORTRAITS[id]; // Experimento tinta y acuarela (ART_DIRECTION 2026-12-18).
  if (Ink) return <Ink />;
  const seed = hashSeed(id);
  const spec = HERO_PORTRAITS[id];
  const hue = CLASS_HUE[art];
  if (spec && hue) return <SpecPortrait spec={spec} hue={hue} seed={seed} />;
  const Art = ART[art];
  return Art ? <Art seed={seed} /> : null;
}

export const Portrait = memo(function Portrait({ art, id, silhouette = false }: { art: string; id: string; silhouette?: boolean }) {
  const fig = figure(art, id);
  const filterId = useId();
  if (!fig) return <svg viewBox="0 0 200 200" className="portrait" aria-hidden />;
  if (!silhouette) {
    return (
      <svg viewBox="0 0 200 200" className="portrait" aria-hidden>
        {fig}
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
          {fig}
        </SilhouetteContext.Provider>
      </g>
    </svg>
  );
});
