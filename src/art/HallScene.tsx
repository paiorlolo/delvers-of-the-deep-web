// Interior de la entrada de la cripta en UPA clásico (escenario 1920×1080).
// Cada objeto de la escena es a la vez ilustración y botón de una acción (Rodrigo, 2026-12-17):
// puerta de salida (se abre según el Time), manivela (XP → Time), escalera (descender),
// cuatro objetos de Deck (Spell, Item, Prayer, Tactic) y el tablón de reclutamiento.

import { memo, type KeyboardEvent, type ReactNode } from 'react';
import { arch, Torch } from './CaveEntrance';
import { BG, HUES } from './palette';
import { artRng, blob, organic, stroke } from './shapes';

export type HallAction = 'exit' | 'crank' | 'descend' | 'deck-spell' | 'deck-item' | 'deck-prayer' | 'deck-tactic' | 'recruit';

const WALL = '#262f34';
const ROCK = '#2a3338';
const ROCK_DARK = '#1d2428';
const ROCK_LIGHT = '#3a474e';
const MOUTH = '#07090a';
const GROUND = '#1b2327';
const WOOD = HUES.brown;
const FL = 660; // línea del suelo

type Pt = [number, number];
const quad = (x0: number, y0: number, x1: number, y1: number): Pt[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const box = (x0: number, y0: number, x1: number, y1: number, seed: number, j = 1.5) => organic(quad(x0, y0, x1, y1), seed, j, 0, 0.35);

/* ---------- Fondo estático ---------- */

const Room = memo(function Room() {
  const rng = artRng(321);
  const blocks: string[] = [];
  for (let row = 0, y = 0; y < FL; row++, y += 62) {
    let x = row % 2 ? -70 : 0;
    while (x < 1920) {
      const w = 110 + rng() * 60;
      blocks.push(box(x + 4, y + 4, x + w - 4, Math.min(y + 58, FL - 2), 400 + blocks.length, 3));
      x += w;
    }
  }
  return (
    <g>
      <rect width="1920" height="1080" fill={BG} />
      <rect width="1920" height={FL} fill={WALL} />
      {blocks.map((d, i) => (
        <path key={i} d={d} fill={ROCK_LIGHT} opacity={0.16 + (i % 5) * 0.03} />
      ))}
      {/* Suelo de losas con perspectiva hacia la puerta */}
      <path d={organic([[0, FL], [1920, FL], [1920, 1080], [0, 1080]], 500, 3, 1, 0.4)} fill={GROUND} />
      {[FL + 34, FL + 84, FL + 150, FL + 240, FL + 350].map((y, i) => (
        <path key={y} d={stroke([[0, y], [1920, y + (i % 2 ? 4 : -3)]])} stroke={ROCK_DARK} strokeWidth={5} fill="none" />
      ))}
      {[-1400, -900, -520, -200, 200, 520, 900, 1400].map((dx) => (
        <path key={dx} d={stroke([[960 + dx * 0.32, FL], [960 + dx * 1.2, 1080]])} stroke={ROCK_DARK} strokeWidth={5} fill="none" />
      ))}
      {/* Zócalo */}
      <path d={organic([[0, FL - 22], [1920, FL - 22], [1920, FL + 6], [0, FL + 6]], 501, 2, 1, 0.4)} fill={ROCK} />
      <Torch x={735} y={260} seed={70} />
      <Torch x={1185} y={260} seed={80} />
    </g>
  );
});

/* ---------- Objetos interactivos ---------- */

interface ObjProps {
  action: HallAction;
  label: string;
  enabled: boolean;
  hit: Pt[];
  /** Escala alrededor de la base del objeto (cx sobre la línea del suelo) y corrimiento horizontal. */
  place?: { cx: number; k: number; dx?: number };
  onAction: (a: HallAction) => void;
  onHover: (a: HallAction | null) => void;
  children: ReactNode;
}

function Obj({ action, label, enabled, hit, place, onAction, onHover, children }: ObjProps) {
  const fire = () => enabled && onAction(action);
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fire();
    }
  };
  return (
    <g
      className={`hall-obj hall-obj--${action} ${enabled ? '' : 'is-off'}`}
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-disabled={!enabled}
      onClick={fire}
      onKeyDown={key}
      onMouseEnter={() => onHover(action)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(action)}
      onBlur={() => onHover(null)}
    >
      <g transform={place ? `translate(${place.cx + (place.dx ?? 0)} ${FL}) scale(${place.k}) translate(${-place.cx} ${-FL})` : undefined}>
        <path d={organic(hit, 0, 0, 0, 0)} fill="transparent" />
        <g className="hall-obj__art">{children}</g>
      </g>
    </g>
  );
}

/** Puerta de salida: dos hojas que se corren según el Time (abiertas del todo con Time máximo). */
function ExitDoor({ open }: { open: number }) {
  const cx = 960;
  const inner = arch(cx, FL + 4, 300, 450, 601);
  const leaf = (side: -1 | 1) => {
    const x0 = side < 0 ? cx - 162 : cx;
    const x1 = side < 0 ? cx : cx + 162;
    const seed = side < 0 ? 610 : 620;
    return (
      <g className="door__leaf" style={{ transform: `translateX(${side * 158 * open}px)` }}>
        <path d={box(x0, 180, x1, FL + 8, seed, 1)} fill={WOOD.shade} />
        {[0.25, 0.5, 0.75].map((t) => (
          <path key={t} d={stroke([[x0 + (x1 - x0) * t, 190], [x0 + (x1 - x0) * t, FL]])} stroke={WOOD.ink} strokeWidth={3} opacity={0.6} fill="none" />
        ))}
        {[300, 540].map((y, i) => (
          <path key={y} d={box(x0 + 4, y, x1 - 4, y + 20, seed + 1 + i, 1)} fill={HUES.steel.shade} />
        ))}
        <path d={blob(side < 0 ? x1 - 26 : x0 + 26, 430, 11, 11, seed + 5, 0.05)} fill="none" stroke={HUES.steel.fill} strokeWidth={4} />
      </g>
    );
  };
  return (
    <g>
      {/* Luz que entra por la puerta */}
      <path
        className="door__spill"
        style={{ transform: `scaleX(${open})` }}
        d={organic([[cx - 150, FL], [cx + 150, FL], [cx + 330, 850], [cx - 330, 850]], 602, 2, 0, 0.4)}
        fill="#e9e1c8"
        opacity={0.09}
      />
      <path d={arch(cx, FL + 4, 410, 530, 600)} fill={ROCK_LIGHT} />
      <path d={arch(cx, FL + 4, 350, 490, 603)} fill={ROCK} />
      <defs>
        <clipPath id="door-clip">
          <path d={inner} />
        </clipPath>
      </defs>
      <g clipPath="url(#door-clip)">
        {/* El exterior de noche, más claro que la cripta */}
        <rect x={cx - 200} y={150} width={400} height={520} fill="#3b5163" />
        <path d={blob(cx + 60, 300, 30, 30, 604, 0.04)} fill="#efe8d2" />
        <path d={organic([[cx - 200, 560], [cx - 60, 500], [cx + 70, 540], [cx + 200, 490], [cx + 200, 680], [cx - 200, 680]], 605, 6, 1, 0.5)} fill="#2a3a45" />
        <path d={organic([[cx - 200, 620], [cx + 200, 610], [cx + 200, 680], [cx - 200, 680]], 606, 3, 1, 0.5)} fill="#33444c" />
        {leaf(-1)}
        {leaf(1)}
      </g>
      {/* Clave del arco */}
      <path d={organic([[cx - 26, 128], [cx + 26, 128], [cx + 18, 178], [cx - 18, 178]], 607, 2, 0, 0.4)} fill={ROCK_LIGHT} />
    </g>
  );
}

/**
 * Roca que atasca la puerta de salida al empezar la partida (Rodrigo, 2026-12-18): se va recién
 * después de descender al menos una vez y volver al Hall.
 */
function Boulder() {
  const cx = 960;
  const INK = '#11171a';
  return (
    <g className="door__rock">
      {/* Sombra en el suelo */}
      <path d={blob(cx + 10, FL + 14, 230, 26, 640, 0.08)} fill={INK} opacity={0.55} />
      {/* Piedras sueltas alrededor */}
      <path d={blob(cx - 205, FL - 8, 48, 34, 641, 0.18)} fill={ROCK} stroke={INK} strokeWidth={5} />
      <path d={blob(cx + 214, FL - 4, 40, 28, 642, 0.2)} fill={ROCK_LIGHT} stroke={INK} strokeWidth={5} />
      <path d={blob(cx + 160, FL + 2, 26, 18, 643, 0.2)} fill={ROCK} stroke={INK} strokeWidth={4} />
      {/* La roca */}
      <path d={blob(cx, FL - 125, 205, 150, 644, 0.1)} fill={ROCK_LIGHT} stroke={INK} strokeWidth={6} />
      <path d={blob(cx + 40, FL - 92, 160, 108, 645, 0.12)} fill={ROCK} />
      <path d={blob(cx - 70, FL - 200, 70, 36, 646, 0.15)} fill="#4b5a62" />
      {/* Grietas */}
      <path d={stroke([[cx - 40, FL - 265], [cx - 20, FL - 210], [cx - 48, FL - 170], [cx - 30, FL - 120]])} stroke={INK} strokeWidth={5} fill="none" />
      <path d={stroke([[cx + 120, FL - 180], [cx + 90, FL - 140], [cx + 110, FL - 96]])} stroke={INK} strokeWidth={4} fill="none" />
      <path d={stroke([[cx - 150, FL - 70], [cx - 110, FL - 52]])} stroke={INK} strokeWidth={4} fill="none" />
    </g>
  );
}

/** Manivela de la puerta: rueda dentada con mango; gira al canjear XP por Time. */
function Crank({ turns }: { turns: number }) {
  const cx = 1240;
  const cy = 525;
  const teeth = Array.from({ length: 10 }, (_, i) => (i * 360) / 10);
  return (
    <g>
      <path d={stroke([[cx - 10, cy - 40], [1150, 300]])} stroke={HUES.steel.shade} strokeWidth={7} strokeDasharray="10 6" fill="none" />
      <path d={box(cx - 48, cy - 70, cx + 48, cy + 90, 700, 2)} fill="#3e474d" />
      <path d={blob(cx, cy + 66, 9, 9, 701, 0.05)} fill={HUES.steel.shade} />
      <g key={turns} className={turns > 0 ? 'crank__wheel is-turning' : 'crank__wheel'}>
        {teeth.map((a) => (
          <rect key={a} x={cx - 7} y={cy - 46} width={14} height={14} rx={2} fill={HUES.steel.shade} transform={`rotate(${a} ${cx} ${cy})`} />
        ))}
        <path d={blob(cx, cy, 38, 38, 702, 0.03, 12)} fill={HUES.steel.shade} />
        <path d={blob(cx, cy, 29, 29, 703, 0.03, 12)} fill={HUES.steel.fill} />
        {[0, 60, 120].map((a) => (
          <rect key={a} x={cx - 3} y={cy - 27} width={6} height={54} fill={HUES.steel.shade} transform={`rotate(${a} ${cx} ${cy})`} />
        ))}
        <path d={organic(quad(cx - 4, cy - 6, cx + 58, cy + 6), 704, 1, 0, 0.3)} fill={HUES.steel.light} />
        <path d={blob(cx + 60, cy, 11, 13, 705, 0.05)} fill={WOOD.fill} />
        <path d={blob(cx, cy, 8, 8, 706, 0.05)} fill={HUES.steel.light} />
      </g>
    </g>
  );
}

/**
 * Escalera que baja a las profundidades: el suelo se abre bajo el arco y los escalones se hunden
 * por debajo de la línea del suelo, cada uno más angosto y más oscuro, hasta perderse en lo negro.
 */
function Stairs() {
  const cx = 595;
  const n = 6;
  const top = FL - 4; // borde superior del pozo (umbral del arco)
  const depth = 150;
  const wTop = 200;
  const wBot = 120;
  const halfAt = (y: number) => (wTop + (wBot - wTop) * ((y - top) / depth)) / 2;
  return (
    <g>
      <path d={arch(cx, FL + 4, 260, 380, 800)} fill={ROCK_LIGHT} />
      <path d={arch(cx, FL + 4, 205, 335, 801)} fill={MOUTH} />
      {/* Pozo en el suelo con sus bordes de piedra */}
      <path d={organic([[cx - wTop / 2 - 14, top], [cx + wTop / 2 + 14, top], [cx + wBot / 2 + 12, top + depth + 4], [cx - wBot / 2 - 12, top + depth + 4]], 830, 1.5, 0, 0.4)} fill={ROCK_LIGHT} />
      <path d={organic([[cx - wTop / 2, top], [cx + wTop / 2, top], [cx + wBot / 2, top + depth], [cx - wBot / 2, top + depth]], 831, 1, 0, 0.4)} fill={MOUTH} />
      {Array.from({ length: n }, (_, i) => {
        const y0 = top + 4 + i * 24;
        const y1 = y0 + 15;
        const h0 = halfAt(y0) - 4;
        const h1 = halfAt(y1) - 4;
        return (
          <g key={i} opacity={1 - i * 0.16}>
            {/* Huella (pálida) y contrahuella (oscura) de cada escalón */}
            <path d={organic([[cx - h0, y0], [cx + h0, y0], [cx + h1, y1 - 5], [cx - h1, y1 - 5]], 810 + i, 1, 0, 0.4)} fill="#5c6c74" />
            <path d={organic([[cx - h1, y1 - 5], [cx + h1, y1 - 5], [cx + h1, y1], [cx - h1, y1]], 840 + i, 0.6, 0, 0.4)} fill="#36434a" />
          </g>
        );
      })}
      {/* Rejas abiertas y clave */}
      <path d={stroke([[cx - 130, 360], [cx - 130, FL]])} stroke={HUES.steel.shade} strokeWidth={6} fill="none" />
      <path d={stroke([[cx + 130, 360], [cx + 130, FL]])} stroke={HUES.steel.shade} strokeWidth={6} fill="none" />
      <path d={organic([[cx - 22, 268], [cx + 22, 268], [cx + 14, 304], [cx - 14, 304]], 820, 2, 0, 0.4)} fill={ROCK_LIGHT} />
      <path d={blob(cx, 286, 8, 8, 821, 0.05)} fill={MOUTH} />
    </g>
  );
}

/** Tablón de corcho con carteles de Heroes buscados: reclutamiento. */
function Corkboard() {
  const paper = HUES.bone;
  const pin = (x: number, y: number, c: string) => <path d={blob(x, y, 6, 6, x + y, 0.05)} fill={c} />;
  return (
    <g>
      <path d={box(70, 205, 320, 455, 900, 2)} fill={WOOD.shade} />
      <path d={box(86, 221, 304, 439, 901, 2)} fill="#a97c4f" />
      {[...Array(14)].map((_, i) => (
        <path key={i} d={blob(100 + ((i * 53) % 190), 235 + ((i * 37) % 190), 3, 2, 910 + i, 0.1)} fill="#8c633c" />
      ))}
      {/* Cartel "Se busca" */}
      <g transform="rotate(-4 150 300)">
        <path d={box(102, 238, 200, 362, 902, 1)} fill={paper.light} />
        <text x={151} y={260} textAnchor="middle" fontFamily="Impact, 'Arial Narrow Bold', sans-serif" fontSize={17} fill={paper.ink}>SE BUSCA</text>
        <path d={blob(151, 298, 18, 21, 903, 0.06)} fill={WOOD.ink} opacity={0.8} />
        <path d={organic([[120, 350], [124, 328], [151, 318], [178, 328], [182, 350]], 904, 1, 0, 0.5)} fill={WOOD.ink} opacity={0.8} />
      </g>
      {pin(151, 246, HUES.red.fill)}
      <g transform="rotate(6 245 295)">
        <path d={box(212, 245, 282, 340, 905, 1)} fill={paper.fill} />
        {[268, 282, 296, 310, 324].map((y) => (
          <path key={y} d={stroke([[220, y], [272 - (y % 3) * 6, y]])} stroke={paper.ink} strokeWidth={2.5} opacity={0.55} fill="none" />
        ))}
        <path d={blob(247, 258, 9, 6, 906, 0.08)} fill={HUES.green.fill} />
      </g>
      {pin(247, 250, HUES.blue.fill)}
      <g transform="rotate(2 170 400)">
        <path d={box(110, 372, 236, 428, 907, 1)} fill={paper.light} />
        <text x={173} y={394} textAnchor="middle" fontFamily="Impact, 'Arial Narrow Bold', sans-serif" fontSize={13} fill={paper.ink}>AVENTURA</text>
        {[406, 418].map((y) => (
          <path key={y} d={stroke([[122, y], [224, y]])} stroke={paper.ink} strokeWidth={2.5} opacity={0.5} fill="none" />
        ))}
      </g>
      {pin(173, 376, HUES.yellow.fill)}
      <g transform="rotate(-7 268 395)">
        <path d={box(248, 362, 290, 425, 908, 1)} fill={paper.shade} />
        <path d={blob(269, 390, 10, 10, 909, 0.06)} fill={HUES.red.shade} opacity={0.7} />
      </g>
      {pin(268, 366, HUES.green.fill)}
    </g>
  );
}

/** Cofre de tesoro (Deck de Items, amarillo). */
function Chest() {
  const h = HUES.yellow;
  return (
    <g>
      <path d={blob(420, FL + 6, 100, 14, 1000, 0.05)} fill={ROCK_DARK} />
      <path d={box(338, 572, 502, FL, 1001, 1.5)} fill={h.shade} />
      {/* Tapa entreabierta con brillo */}
      <path d={organic([[340, 560], [500, 560], [496, 574], [344, 574]], 1002, 1, 0, 0.4)} fill={h.light} />
      <path d={organic([[334, 562], [338, 528], [370, 506], [470, 506], [502, 528], [506, 562]], 1003, 1.5, 0, 0.55)} fill={h.fill} />
      {[372, 468].map((x) => (
        <path key={x} d={box(x - 9, 506, x + 9, FL, 1004 + x, 1)} fill={h.ink} opacity={0.75} />
      ))}
      <path d={box(408, 586, 432, 616, 1006, 1)} fill={h.ink} />
      <path d={blob(420, 598, 4, 5, 1007, 0.05)} fill={h.light} />
      {[[356, 556], [384, 552], [452, 553], [484, 557]].map(([x, y]) => (
        <path key={x} d={blob(x!, y!, 9, 6, 1010 + x!, 0.08)} fill={h.light} />
      ))}
    </g>
  );
}

/** Atril con libro de hechizos (Deck de Spells, rojo). */
function Lectern() {
  const r = HUES.red;
  return (
    <g>
      <path d={blob(1356, 470, 70, 60, 1100, 0.1)} fill={r.fill} opacity={0.1} />
      <path d={blob(1356, FL + 6, 60, 10, 1101, 0.05)} fill={ROCK_DARK} />
      <path d={box(1346, 560, 1366, FL, 1102, 1)} fill={WOOD.shade} />
      <path d={box(1316, FL - 14, 1396, FL + 2, 1103, 1)} fill={WOOD.shade} />
      <path d={organic([[1290, 552], [1422, 528], [1428, 548], [1296, 574]], 1104, 1, 0, 0.35)} fill={WOOD.fill} />
      {/* Libro abierto */}
      <path d={organic([[1298, 538], [1356, 520], [1416, 516], [1420, 532], [1300, 556]], 1105, 1, 0, 0.4)} fill={r.shade} />
      <path d={organic([[1304, 530], [1352, 506], [1356, 522], [1306, 544]], 1106, 1, 0, 0.5)} fill={r.light} />
      <path d={organic([[1360, 520], [1356, 504], [1410, 498], [1414, 516]], 1107, 1, 0, 0.5)} fill={'#fbe6dc'} />
      <path d={stroke([[1358, 512], [1362, 548]])} stroke={r.fill} strokeWidth={4} fill="none" />
      {[[1340, 470, 7], [1380, 452, 9], [1404, 480, 5]].map(([x, y, s]) => (
        <path
          key={x}
          className="spark"
          d={organic(
            Array.from({ length: 8 }, (_, i) => {
              const a = -Math.PI / 2 + (i * Math.PI) / 4;
              const rr = i % 2 === 0 ? s! : s! * 0.35;
              return [x! + Math.cos(a) * rr, y! + Math.sin(a) * rr] as Pt;
            }),
            1110 + x!, 0.2, 0, 0.3,
          )}
          fill={r.light}
        />
      ))}
    </g>
  );
}

/** Altar con paño y sol sagrado (Deck de Prayers, azul). */
function Altar() {
  const b = HUES.blue;
  const cx = 1570;
  return (
    <g>
      <path d={blob(cx, 420, 72, 72, 1200, 0.06)} fill={b.fill} opacity={0.1} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        return <path key={i} d={stroke([[cx + Math.cos(a) * 40, 420 + Math.sin(a) * 40], [cx + Math.cos(a) * 58, 420 + Math.sin(a) * 58]])} stroke={b.light} strokeWidth={5} fill="none" />;
      })}
      <path d={blob(cx, 420, 30, 30, 1201, 0.04)} fill={b.light} />
      <path d={blob(cx, FL + 6, 110, 12, 1202, 0.05)} fill={ROCK_DARK} />
      <path d={box(1482, 566, 1658, FL, 1203, 1.5)} fill="#55646c" />
      <path d={box(1466, 548, 1674, 570, 1204, 1.5)} fill="#6c7c84" />
      <path d={organic([[1530, 548], [1610, 548], [1614, 636], [1596, 628], [1570, 640], [1544, 628], [1526, 636]], 1205, 1, 1, 0.5)} fill={b.fill} />
      <path d={blob(cx, 584, 13, 13, 1206, 0.04)} fill={b.light} />
      {[1492, 1648].map((x) => (
        <g key={x}>
          <path d={box(x - 7, 512, x + 7, 548, 1210 + x, 0.8)} fill={HUES.bone.light} />
          <path className="torch__flame" d={organic([[x, 488], [x + 7, 502], [x + 5, 512], [x - 5, 512], [x - 7, 502]], 1220 + x, 0.8, 1, 0.7)} fill={HUES.yellow.fill} />
        </g>
      ))}
    </g>
  );
}

/** Mesa de mapas con daga clavada (Deck de Tactics, verde). Propuesta de Claude. */
function MapTable() {
  const g = HUES.green;
  return (
    <g>
      <path d={blob(1800, FL + 6, 95, 12, 1300, 0.05)} fill={ROCK_DARK} />
      {[1726, 1872].map((x) => (
        <path key={x} d={box(x - 7, 592, x + 7, FL, 1301 + x, 1)} fill={WOOD.shade} />
      ))}
      <path d={organic([[1708, 566], [1890, 566], [1882, 594], [1716, 594]], 1303, 1, 0, 0.35)} fill={WOOD.fill} />
      <path d={organic([[1724, 560], [1870, 556], [1874, 578], [1728, 582]], 1304, 1, 0, 0.4)} fill={g.light} />
      <path d={stroke([[1738, 574], [1770, 564], [1800, 572], [1838, 562]])} stroke={g.ink} strokeWidth={3} strokeDasharray="6 5" fill="none" />
      <path d={stroke([[1832, 556], [1846, 568]])} stroke={HUES.red.fill} strokeWidth={4} fill="none" />
      <path d={stroke([[1846, 556], [1832, 568]])} stroke={HUES.red.fill} strokeWidth={4} fill="none" />
      {[[1752, 566], [1788, 573]].map(([x, y]) => (
        <path key={x} d={blob(x!, y! - 6, 6, 8, 1310 + x!, 0.05)} fill={g.shade} />
      ))}
      {/* Rollo de mapa */}
      <path d={organic([[1700, 556], [1736, 548], [1740, 560], [1704, 568]], 1305, 0.8, 0, 0.5)} fill={g.fill} />
      {/* Daga clavada */}
      <path d={organic([[1812, 568], [1806, 512], [1812, 500], [1818, 512]], 1306, 0.6, 0, 0.3)} fill={HUES.steel.light} />
      <path d={box(1796, 512, 1828, 520, 1307, 0.6)} fill={g.shade} />
      <path d={box(1807, 482, 1817, 512, 1308, 0.6)} fill={g.ink} />
      <path d={blob(1812, 478, 7, 7, 1309, 0.05)} fill={g.fill} />
    </g>
  );
}

/* ---------- Escena ---------- */

export interface HallSceneProps {
  /** Fracción de apertura de la puerta (0 cerrada, 1 abierta): Time / Time máximo. */
  doorOpen: number;
  /** Una roca tapa la puerta de salida (no se puede salir todavía). */
  exitBlocked: boolean;
  /** Cambia cada vez que se gira la manivela, para reiniciar la animación. */
  crankTurns: number;
  enabled: Record<HallAction, boolean>;
  labels: Record<HallAction, string>;
  onAction: (a: HallAction) => void;
  onHover: (a: HallAction | null) => void;
}

export function HallScene({ doorOpen, exitBlocked, crankTurns, enabled, labels, onAction, onHover }: HallSceneProps) {
  const o = (action: HallAction, hit: Pt[], children: ReactNode, place?: ObjProps['place']) => (
    <Obj action={action} label={labels[action]} enabled={enabled[action]} hit={hit} place={place} onAction={onAction} onHover={onHover}>
      {children}
    </Obj>
  );
  return (
    <svg className="backdrop hall-scene" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
      <Room />
      {o('recruit', quad(60, 195, 330, 465), <Corkboard />)}
      {o('deck-item', quad(325, 495, 515, FL + 20), <Chest />, { cx: 420, k: 1.2, dx: -60 })}
      {o('descend', quad(460, 270, 730, FL + 150), <Stairs />)}
      {o('exit', quad(760, 130, 1160, FL + 10), <><ExitDoor open={doorOpen} />{exitBlocked && <Boulder />}</>)}
      {o('crank', quad(1186, 450, 1310, 620), <Crank turns={crankTurns} />)}
      {o('deck-spell', quad(1285, 440, 1432, FL + 16), <Lectern />, { cx: 1356, k: 1.3 })}
      {o('deck-prayer', quad(1460, 340, 1680, FL + 16), <Altar />, { cx: 1570, k: 1.1 })}
      {o('deck-tactic', quad(1695, 470, 1900, FL + 16), <MapTable />, { cx: 1800, k: 1.25 })}
    </svg>
  );
}
