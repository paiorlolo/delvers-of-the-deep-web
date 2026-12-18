// Iconos UPA planos (ART_DIRECTION 2026-12-15): masas de una sola gama, sin contorno.
// viewBox 32×32.

import type { Attribute } from '../domain/types';
import { ATTRIBUTE_HUE, HUES, type HueName } from './palette';
import { blob, organic, stroke } from './shapes';

interface IconTones { fill: string; light: string; shade: string }

function IconShell({ hue, size, children, title }: { hue: HueName; size: number; children: (t: IconTones) => React.ReactNode; title?: string }) {
  const h = HUES[hue];
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className="icon" role={title ? 'img' : undefined} aria-label={title}>
      {title && <title>{title}</title>}
      {children({ fill: h.fill, light: h.light, shade: h.shade })}
    </svg>
  );
}

const D = {
  hourglassFrame: organic([[6, 3], [26, 3], [26, 7], [6, 7]], 90, 0.2, 0, 0.4) + organic([[6, 25], [26, 25], [26, 29], [6, 29]], 91, 0.2, 0, 0.4),
  hourglassGlass: organic([[8, 7], [24, 7], [24, 9], [18, 16], [24, 23], [24, 25], [8, 25], [8, 23], [14, 16], [8, 9]], 92, 0.15, 0, 0.5),
  hourglassSand: organic([[16, 17.5], [22, 23.5], [10, 23.5]], 93, 0.15, 0, 0.5) + organic([[11, 10], [21, 10], [16, 14.5]], 94, 0.1, 0, 0.5),
  attackBlade: organic([[6, 24], [21, 6], [26, 5], [26, 10], [9, 27]], 11, 0.3, 0, 0.35),
  attackGuard: organic([[4, 19], [7, 17], [15, 25], [13, 28]], 12, 0.2, 0, 0.4),
  // Bota con líneas de movimiento (Skill / Tactics).
  boot: organic([[13, 4], [22, 4], [21.5, 17], [27, 19.5], [30, 23.5], [29.5, 28], [11, 28], [10.5, 22], [12.5, 17]], 13, 0.25, 0, 0.45),
  magic: organic([[16, 3], [21, 11], [25, 18], [22, 26], [16, 29], [10, 26], [7, 18], [11, 12], [14, 15]], 15, 0.3, 0, 0.6),
  magicCore: organic([[16, 14], [19.5, 20], [19, 25], [16, 27], [13, 25], [12.5, 20]], 19, 0.2, 0, 0.6),
  bootCuff: organic([[12.6, 4], [22.2, 4], [22, 9.5], [12.6, 9.5]], 20, 0.15, 0, 0.4),
  bootSole: organic([[10.8, 24.6], [30, 24.6], [29.6, 28.2], [10.8, 28.2]], 21, 0.15, 0, 0.4),
  sun: blob(16, 16, 7, 7, 16, 0.06, 8),
  star: organic(
    Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 === 0 ? 15.5 : 9;
      return [16 + Math.cos(a) * r, 17 + Math.sin(a) * r] as [number, number];
    }),
    17, 0.3, 0, 0.3,
  ),
  heart: organic([[16, 27], [5, 16], [5, 9], [11, 5], [16, 10], [21, 5], [27, 9], [27, 16]], 18, 0.3, 0, 0.6),
};

const ray = (cx: number, cy: number, a: number, r0: number, r1: number) =>
  stroke([[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0], [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1]]);

/** Iconos de atributo planos: masas de la misma gama sin contorno; el detalle se marca con otro tono. */
export function AttributeIcon({ attribute, size = 28 }: { attribute: Attribute; size?: number }) {
  const hue = ATTRIBUTE_HUE[attribute]!;
  const title = { attack: 'Attack', skill: 'Skill', magic: 'Magic', holiness: 'Holiness' }[attribute];
  return (
    <IconShell hue={hue} size={size} title={title}>
      {(t) => {
        switch (attribute) {
          case 'attack':
            return (
              <>
                <path d={D.attackBlade} fill={t.light} />
                <path d={D.attackGuard} fill={t.fill} />
              </>
            );
          case 'skill':
            return (
              <>
                <path d={D.boot} fill={t.fill} />
                <path d={D.bootCuff} fill={t.light} />
                <path d={D.bootSole} fill={t.shade} />
                <g stroke={t.light} strokeWidth={2.2} strokeLinecap="round">
                  <path d={stroke([[2.5, 11], [8, 11]])} />
                  <path d={stroke([[1.5, 17], [8, 17]])} />
                  <path d={stroke([[3.5, 23], [7.5, 23]])} />
                </g>
              </>
            );
          case 'magic':
            return (
              <>
                <path d={D.magic} fill={t.fill} />
                <path d={D.magicCore} fill={t.light} />
              </>
            );
          case 'holiness':
            return (
              <>
                {Array.from({ length: 8 }, (_, i) => (
                  <path key={i} d={ray(16, 16, (i * Math.PI) / 4, 9.5, 14.5)} stroke={t.fill} strokeWidth={2.6} strokeLinecap="round" />
                ))}
                <path d={D.sun} fill={t.fill} />
                <circle cx={14} cy={14} r={2.6} fill={t.light} />
              </>
            );
        }
      }}
    </IconShell>
  );
}

export function XpIcon({ size = 30 }: { size?: number }) {
  return (
    <IconShell hue="yellow" size={size} title="XP">
      {(t) => (
        <>
          <path d={D.star} fill={t.fill} />
          <text x={16} y={20.6} textAnchor="middle" fontFamily="Impact, 'Arial Narrow Bold', sans-serif" fontSize={9} fill={HUES.yellow.ink}>XP</text>
        </>
      )}
    </IconShell>
  );
}

/** Pip de HP plano, sin contorno: pálido si está lleno, hueco oscuro si está vacío. */
export function HeartIcon({ size = 20, empty = false }: { size?: number; empty?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className="icon">
      <path d={D.heart} fill={empty ? 'rgba(0,0,0,0.35)' : '#f6f0de'} />
    </svg>
  );
}

/** Reloj de arena plano: Time de la Session (presupuesto de acciones, no tiempo real). */
export function TimeIcon({ size = 30 }: { size?: number }) {
  return (
    <IconShell hue="bone" size={size} title="Time">
      {(t) => (
        <>
          <path d={D.hourglassFrame} fill={t.shade} />
          <path d={D.hourglassGlass} fill={t.light} />
          <path d={D.hourglassSand} fill={HUES.yellow.fill} />
        </>
      )}
    </IconShell>
  );
}

const D2 = {
  cardBack: organic([[6, 7], [19, 4], [24, 24], [11, 27]], 101, 0.25, 0, 0.35),
  cardFront: organic([[11, 6], [25, 6], [25, 28], [11, 28]], 102, 0.25, 0, 0.35),
  cardGem: blob(18, 17, 3.6, 4.6, 103, 0.05, 7),
  headBack: blob(22, 10, 4.5, 4.8, 104, 0.06, 8),
  bodyBack: organic([[15, 27], [16, 18], [22, 15.5], [28, 18], [29, 27]], 105, 0.25, 0, 0.5),
  headFront: blob(12, 12, 5, 5.3, 106, 0.06, 8),
  bodyFront: organic([[3, 29], [4.5, 21], [12, 18], [19.5, 21], [21, 29]], 107, 0.25, 0, 0.5),
  bookLeft: organic([[3, 8], [10, 6], [16, 9], [16, 27], [10, 24.5], [3, 26]], 108, 0.2, 0, 0.4),
  bookRight: organic([[16, 9], [22, 6], [29, 8], [29, 26], [22, 24.5], [16, 27]], 109, 0.2, 0, 0.4),
  spark: organic(
    Array.from({ length: 8 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 4;
      const r = i % 2 === 0 ? 6.5 : 2.4;
      return [22.5 + Math.cos(a) * r, 15 + Math.sin(a) * r] as [number, number];
    }),
    110, 0.1, 0, 0.3,
  ),
};

/** Pila de cartas: Attachments de la Party (equipados + Bag). */
export function AttachmentsIcon({ size = 30 }: { size?: number }) {
  return (
    <IconShell hue="violet" size={size} title="Attachments">
      {(t) => (
        <>
          <path d={D2.cardBack} fill={t.shade} />
          <path d={D2.cardFront} fill={t.light} />
          <path d={D2.cardGem} fill={t.fill} />
        </>
      )}
    </IconShell>
  );
}

/** Dos siluetas: Heroes de la Party. */
export function PartyIcon({ size = 30 }: { size?: number }) {
  return (
    <IconShell hue="skin" size={size} title="Party">
      {(t) => (
        <>
          <path d={D2.bodyBack} fill={t.shade} />
          <path d={D2.headBack} fill={t.shade} />
          <path d={D2.bodyFront} fill={t.fill} />
          <path d={D2.headFront} fill={t.light} />
        </>
      )}
    </IconShell>
  );
}

/** Libro abierto con destello: descubrimientos nuevos para la Bitácora. */
export function DiscoveryIcon({ size = 30 }: { size?: number }) {
  return (
    <IconShell hue="brown" size={size} title="Descubrimientos">
      {(t) => (
        <>
          <path d={D2.bookLeft} fill={t.light} />
          <path d={D2.bookRight} fill={HUES.bone.light} />
          <path d={stroke([[16, 9.5], [16, 26.5]])} stroke={t.shade} strokeWidth={1.4} fill="none" />
          <path d={D2.spark} fill={HUES.yellow.fill} />
        </>
      )}
    </IconShell>
  );
}

/** Ojo del Cryptmaster: Threat level (Rodrigo, 2026-12-18). */
export function ThreatIcon({ size = 30 }: { size?: number }) {
  return (
    <IconShell hue="red" size={size} title="Threat">
      {(t) => (
        <>
          <path d={organic([[2, 16], [9, 8.5], [16, 6.5], [23, 8.5], [30, 16], [23, 23.5], [16, 25.5], [9, 23.5]], 95, 0.25, 0, 0.6)} fill={HUES.bone.light} />
          <path d={blob(16, 16, 7, 7, 96, 0.06)} fill={t.fill} />
          <path d={organic([[16, 10], [17.6, 16], [16, 22], [14.4, 16]], 97, 0.1, 0, 0.5)} fill={HUES.red.ink} />
          <path d={blob(19, 13, 1.6, 1.6, 98, 0.05)} fill={t.light} />
        </>
      )}
    </IconShell>
  );
}

const BAG = {
  sack: organic([[11, 11], [21, 11], [26, 17], [27.5, 24], [24, 29], [8, 29], [4.5, 24], [6, 17]], 301, 0.25, 0, 0.5),
  neck: organic([[11, 6], [14, 8], [18, 8], [21, 6], [21.5, 11], [10.5, 11]], 302, 0.2, 0, 0.4),
  tie: organic([[9.5, 10], [22.5, 10], [22.5, 13], [9.5, 13]], 303, 0.15, 0, 0.4),
  patch: organic([[12, 18], [17, 17], [18, 22], [13, 23]], 304, 0.2, 0, 0.4),
};

/** Saco atado: la Bag compartida de la Party. */
export function BagIcon({ size = 30 }: { size?: number }) {
  return (
    <IconShell hue="brown" size={size} title="Bag">
      {(t) => (
        <>
          <path d={BAG.neck} fill={t.shade} />
          <path d={BAG.sack} fill={t.fill} />
          <path d={BAG.patch} fill={t.light} />
          <path d={BAG.tie} fill={HUES.yellow.fill} />
        </>
      )}
    </IconShell>
  );
}
