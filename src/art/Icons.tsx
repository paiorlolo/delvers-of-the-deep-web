// Iconos monocromáticos UPA: un tono plano y contorno muy oscuro de la misma gama,
// con leve desregistro. viewBox 32×32.

import type { Attribute } from '../domain/types';
import { ATTRIBUTE_HUE, HUES, type HueName } from './palette';
import { blob, organic, stroke } from './shapes';

function IconShell({ hue, size, children, title }: { hue: HueName; size: number; children: (fill: string, ink: string) => React.ReactNode; title?: string }) {
  const h = HUES[hue];
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className="icon" role={title ? 'img' : undefined} aria-label={title}>
      {title && <title>{title}</title>}
      {children(h.fill, h.ink)}
    </svg>
  );
}

const D = {
  attackBlade: organic([[6, 24], [21, 6], [26, 5], [26, 10], [9, 27]], 11, 0.3, 0, 0.35),
  attackGuard: organic([[4, 19], [7, 17], [15, 25], [13, 28]], 12, 0.2, 0, 0.4),
  // Bota con líneas de movimiento (Skill / Tactics).
  boot: organic([[13, 4], [22, 4], [21.5, 17], [27, 19.5], [30, 23.5], [29.5, 28], [11, 28], [10.5, 22], [12.5, 17]], 13, 0.25, 0, 0.45),
  magic: organic([[16, 3], [21, 11], [25, 18], [22, 26], [16, 29], [10, 26], [7, 18], [11, 12], [14, 15]], 15, 0.3, 0, 0.6),
  sun: blob(16, 16, 7, 7, 16, 0.06, 8),
  star: organic(
    Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 === 0 ? 13 : 6;
      return [16 + Math.cos(a) * r, 17 + Math.sin(a) * r] as [number, number];
    }),
    17, 0.3, 0, 0.3,
  ),
  heart: organic([[16, 27], [5, 16], [5, 9], [11, 5], [16, 10], [21, 5], [27, 9], [27, 16]], 18, 0.3, 0, 0.6),
};

const off = 'translate(1 0.8)';

export function AttributeIcon({ attribute, size = 28 }: { attribute: Attribute; size?: number }) {
  const hue = ATTRIBUTE_HUE[attribute]!;
  const title = { attack: 'Attack', skill: 'Skill', magic: 'Magic', holiness: 'Holiness' }[attribute];
  return (
    <IconShell hue={hue} size={size} title={title}>
      {(fill, ink) => {
        switch (attribute) {
          case 'attack':
            return (
              <>
                <g transform={off} fill={fill}><path d={D.attackBlade} /><path d={D.attackGuard} /></g>
                <g fill="none" stroke={ink} strokeWidth={2} strokeLinejoin="round"><path d={D.attackBlade} /><path d={D.attackGuard} /></g>
              </>
            );
          case 'skill':
            return (
              <>
                <path d={D.boot} fill={fill} transform={off} />
                <path d={stroke([[12.5, 9], [21.8, 9]])} stroke={ink} strokeWidth={1.8} strokeLinecap="round" />
                <path d={stroke([[11.2, 25.6], [29.6, 25.6]])} stroke={ink} strokeWidth={2.4} strokeLinecap="round" />
                <path d={D.boot} fill="none" stroke={ink} strokeWidth={2} strokeLinejoin="round" />
                <g stroke={ink} strokeWidth={2} strokeLinecap="round">
                  <path d={stroke([[2.5, 11], [8, 11]])} />
                  <path d={stroke([[1.5, 17], [8, 17]])} />
                  <path d={stroke([[3.5, 23], [7.5, 23]])} />
                </g>
              </>
            );
          case 'magic':
            return (
              <>
                <path d={D.magic} fill={fill} transform={off} />
                <path d={D.magic} fill="none" stroke={ink} strokeWidth={2} strokeLinejoin="round" />
              </>
            );
          case 'holiness':
            return (
              <>
                <path d={D.sun} fill={fill} transform={off} />
                {Array.from({ length: 8 }, (_, i) => {
                  const a = (i * Math.PI) / 4;
                  return (
                    <path key={i} d={stroke([[16 + Math.cos(a) * 10, 16 + Math.sin(a) * 10], [16 + Math.cos(a) * 14, 16 + Math.sin(a) * 14]])} stroke={ink} strokeWidth={2.2} strokeLinecap="round" />
                  );
                })}
                <path d={D.sun} fill="none" stroke={ink} strokeWidth={2} />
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
      {(fill, ink) => (
        <>
          <path d={D.star} fill={fill} transform={off} />
          <path d={D.star} fill="none" stroke={ink} strokeWidth={2} strokeLinejoin="round" />
        </>
      )}
    </IconShell>
  );
}

export function HeartIcon({ size = 20, empty = false }: { size?: number; empty?: boolean }) {
  return (
    <IconShell hue={empty ? 'slate' : 'red'} size={size}>
      {(fill, ink) => (
        <>
          <path d={D.heart} fill={empty ? HUES.bone.shade : fill} transform={off} opacity={empty ? 0.5 : 1} />
          <path d={D.heart} fill="none" stroke={empty ? HUES.bone.ink : ink} strokeWidth={2} strokeLinejoin="round" opacity={empty ? 0.45 : 1} />
        </>
      )}
    </IconShell>
  );
}
