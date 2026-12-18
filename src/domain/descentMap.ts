// Mapa de descenso ramificado (PROTOTIPO, Rodrigo 2026-12-18): la Party empieza arriba, al pie de la
// escalera, y baja eligiendo caminos. Cada lugar es una Crypt (Room) o un punto de descanso: volver
// al Inn, curar la Party o subir de nivel a un Hero. Al resolver un lugar se abren sus salidas.
//
// Forma (Rodrigo, 2026-12-18): que no crezca exponencialmente ni sea homogénea, con 2 o 3 opciones
// como máximo por paso y atajos. Cada fila tiene de 2 a 4 lugares; las salidas de una fila a la
// siguiente se arman como una escalera que no se cruza (cada lugar sale a 1, 2 o 3 lugares vecinos de
// abajo y todo lugar tiene al menos una entrada). Un **pasadizo** es un punto sin habitación con una
// sola salida: elegirlo lleva directo dos filas más abajo, un atajo frente a los caminos vecinos que
// pasan por dos Crypts. Las filas se generan en orden, deterministas por semilla, y no tienen fin.
// Valores de la mezcla: provisionales (OPEN_QUESTIONS).

import { createRng, nextFloat, nextInt, type RngState } from './rng';

export type MapNodeKind = 'start' | 'crypt' | 'inn' | 'heal' | 'levelup' | 'corridor';

export interface MapNode {
  /** `fila-índice`. */
  id: string;
  row: number;
  /** Índice en la fila, de izquierda a derecha. */
  i: number;
  /** Posición horizontal de 0 (izquierda) a 1 (derecha). */
  x: number;
  /** Corrimiento vertical visual (-0.5..0.5). */
  dy: number;
  kind: MapNodeKind;
  /** Salidas hacia la fila de abajo (1 a 3; un pasadizo tiene una sola). */
  exits: string[];
  /** Cantidad de Encounters de una Crypt (BRAINSTORMING 1, aprobada 2026-12-18). */
  encounters?: number;
  /** Algún padre es un punto de descanso (directo o a través de un pasadizo). */
  afterRest?: boolean;
}

export interface DescentMap {
  seed: number;
  /** Lugar donde está la Party. */
  current: string;
  /** Si el lugar actual ya se resolvió: recién ahí se abren sus salidas. */
  resolved: boolean;
  /** Camino recorrido, del inicio al lugar actual (incluye los pasadizos). */
  path: string[];
}

/** Lugares por fila, a partir de la primera. Provisional. */
export const MIN_ROW = 2;
export const MAX_ROW = 4;
/** Máximo de salidas de un lugar (Rodrigo: 2 o 3 opciones por paso como máximo). */
export const MAX_EXITS = 3;
/** Corrimiento horizontal máximo (en fracción del ancho) de una salida opcional. */
const MAX_SPAN = 0.34;
/** Primera fila donde puede aparecer un regreso al Inn. Provisional. */
export const FIRST_INN_ROW = 3;
/** Primera fila donde puede haber un pasadizo. Provisional. */
export const FIRST_CORRIDOR_ROW = 3;
/** Probabilidad de que una fila tenga un pasadizo (si hay dónde ponerlo). Provisional. */
export const CORRIDOR_CHANCE = 0.3;
/** Filas que dura cada escalón del rango de Encounters. Provisional. */
export const ROWS_PER_ENCOUNTER_STEP = 3;

/**
 * Probabilidad de cada punto de descanso. Provisional (propuesta de Claude, 2026-12-18): más o menos
 * la mitad de los lugares son Crypts. Un punto de descanso nunca lleva a otro. La primera fila son
 * Crypts.
 */
export const REST_WEIGHTS: Record<'inn' | 'heal' | 'levelup', number> = { inn: 0.15, heal: 0.15, levelup: 0.15 };

export const isRest = (k: MapNodeKind) => k === 'inn' || k === 'heal' || k === 'levelup';
export const isPlace = (k: MapNodeKind) => k !== 'corridor';

export const nodeId = (row: number, i: number) => `${row}-${i}`;
export const parseId = (id: string): [number, number] => id.split('-').map(Number) as [number, number];

/**
 * Rango de Encounters de una Crypt según la fila (BRAINSTORMING 1, Rodrigo 2026-12-18): sube un
 * escalón cada ROWS_PER_ENCOUNTER_STEP filas, alternando máximo y mínimo: 2–3, 2–4, 3–4, 3–5, 4–5…
 */
export function encounterRange(row: number): [number, number] {
  const step = Math.floor(Math.max(0, row - 1) / ROWS_PER_ENCOUNTER_STEP);
  return [2 + Math.floor(step / 2), 3 + Math.ceil(step / 2)];
}

const rowRng = (seed: number, row: number): RngState => createRng((seed ^ Math.imul(row + 1, 0x9e3779b1)) >>> 0);

/** Elige al azar con pesos; devuelve la clave. */
function weighted<K extends string>(rng: RngState, w: Record<K, number>): K {
  const keys = (Object.keys(w) as K[]).filter((k) => w[k] > 0);
  let r = nextFloat(rng) * keys.reduce((a, k) => a + w[k], 0);
  for (const k of keys) {
    if (r < w[k]) return k;
    r -= w[k];
  }
  return keys[keys.length - 1]!;
}

/** Ancho de la fila siguiente: 3 bajo la escalera; después cambia en -1, 0 o +1 (de 2 a 4). */
function nextWidth(rng: RngState, n: number): number {
  if (n === 1) return 3;
  const delta = { shrink: -1, same: 0, grow: 1 }[weighted(rng, { shrink: 1, same: 2, grow: 1 })];
  return Math.min(MAX_ROW, Math.max(MIN_ROW, n + delta));
}

/** Genera la fila siguiente a `prev` y completa las salidas de `prev`. */
function growRow(seed: number, prev: MapNode[]): MapNode[] {
  const row = prev[0]!.row + 1;
  const rng = rowRng(seed, row);
  const n = prev.length;
  const m = nextWidth(rng, n);
  // Escalera de salidas: empieza en (0, 0) y termina en (n-1, m-1) sin cruzarse.
  const edges: [number, number][] = [[0, 0]];
  const outCount = Array<number>(n).fill(0);
  outCount[0] = 1;
  let p = 0;
  let c = 0;
  while (p < n - 1 || c < m - 1) {
    const corridor = prev[p]!.kind === 'corridor';
    // El último lugar de la fila puede pasarse del máximo si no queda otra (no pasa con 4 de ancho).
    // Sin salidas largas: el lugar de abajo no puede quedar muy corrido hacia un costado.
    const near = Math.abs((p + 0.5) / n - (c + 1.5) / m) <= MAX_SPAN;
    const canChild = c < m - 1 && !corridor && near && (outCount[p]! < MAX_EXITS || p === n - 1);
    // Pasar al lugar siguiente solo si los que quedan todavía pueden cubrir los lugares de abajo.
    const fits = (nextC: number) => m - 1 - nextC <= MAX_EXITS - 1 + (n - 2 - p) * MAX_EXITS;
    const canParent = p < n - 1 && fits(c);
    const canBoth = c < m - 1 && p < n - 1 && fits(c + 1);
    const move = weighted(rng, {
      both: canBoth ? 4 : 0,
      child: canChild ? (outCount[p] === 1 ? 5 : 2) : 0,
      parent: canParent ? 2 : 0,
      // Sin otra opción (no debería pasar con filas de 2 a 4), se acepta una salida de más.
      force: canChild || canParent || canBoth ? 0 : 1,
    });
    if (move !== 'parent') c++;
    if (move !== 'child' && move !== 'force') p++;
    edges.push([p, c]);
    outCount[p]!++;
  }
  const parentsOf: number[][] = Array.from({ length: m }, () => []);
  prev.forEach((node) => (node.exits = []));
  for (const [pp, cc] of edges) {
    prev[pp]!.exits.push(nodeId(row, cc));
    parentsOf[cc]!.push(pp);
  }

  // Un pasadizo como mucho por fila: lugar interior con un solo padre que no sea pasadizo.
  let corridorAt = -1;
  if (row >= FIRST_CORRIDOR_ROW && nextFloat(rng) < CORRIDOR_CHANCE) {
    const options = parentsOf
      .map((ps, j) => (j > 0 && j < m - 1 && ps.length === 1 && isPlace(prev[ps[0]!]!.kind) ? j : -1))
      .filter((j) => j >= 0);
    if (options.length > 0) corridorAt = options[nextInt(rng, 0, options.length - 1)]!;
  }

  return Array.from({ length: m }, (_, j) => {
    const ps = parentsOf[j]!.map((pi) => prev[pi]!);
    const afterRest = ps.some((pn) => isRest(pn.kind) || (pn.kind === 'corridor' && pn.afterRest));
    const base = (j + 0.5) / m;
    const x = Math.min(0.95, Math.max(0.05, 0.5 + (base - 0.5) * (0.7 + 0.1 * m) + (nextFloat(rng) - 0.5) * (0.5 / m)));
    const dy = nextFloat(rng) - 0.5;
    let kind: MapNodeKind;
    if (j === corridorAt) kind = 'corridor';
    else if (row < 2 || afterRest) kind = 'crypt';
    else kind = rollKind(rng, row);
    const node: MapNode = { id: nodeId(row, j), row, i: j, x, dy, kind, exits: [] };
    if (afterRest) node.afterRest = true;
    if (kind === 'crypt') {
      const [lo, hi] = encounterRange(row);
      node.encounters = nextInt(rng, lo, hi);
    }
    return node;
  });
}

function rollKind(rng: RngState, row: number): MapNodeKind {
  let r = nextFloat(rng);
  for (const [kind, w] of Object.entries(REST_WEIGHTS) as ['inn' | 'heal' | 'levelup', number][]) {
    if (kind === 'inn' && row < FIRST_INN_ROW) continue;
    if (r < w) return kind;
    r -= w;
  }
  return 'crypt';
}

const rowCache = new Map<number, MapNode[][]>();

/**
 * Filas 0..`upTo` del mapa de una semilla, con sus salidas completas (se genera una fila de más).
 * Las filas no cambian una vez generadas.
 */
export function mapRows(seed: number, upTo: number): MapNode[][] {
  let rows = rowCache.get(seed);
  if (!rows) {
    if (rowCache.size > 16) rowCache.clear();
    rows = [[{ id: nodeId(0, 0), row: 0, i: 0, x: 0.5, dy: 0, kind: 'start', exits: [] }]];
    rowCache.set(seed, rows);
  }
  while (rows.length <= upTo + 1) rows.push(growRow(seed, rows[rows.length - 1]!));
  return rows.slice(0, upTo + 1);
}

export const findNode = (m: DescentMap, id: string): MapNode => {
  const [row, i] = parseId(id);
  return mapRows(m.seed, row)[row]![i]!;
};

/** Mapa nuevo: la Party está en el inicio (pie de la escalera), ya resuelto. */
export const createDescentMap = (seed: number): DescentMap => ({ seed, current: nodeId(0, 0), resolved: true, path: [nodeId(0, 0)] });

export const currentNode = (m: DescentMap): MapNode => findNode(m, m.current);

/** Destino real de una salida: un pasadizo lleva directo a su única salida. */
export const throughCorridor = (m: DescentMap, id: string): string => {
  const n = findNode(m, id);
  return n.kind === 'corridor' ? n.exits[0]! : id;
};

/** Lugares a los que se puede entrar ahora (salidas del lugar actual ya resuelto, pasadizos incluidos). */
export const openExits = (m: DescentMap): string[] => (m.resolved ? currentNode(m).exits.map((e) => throughCorridor(m, e)) : []);

/** ¿Se puede llegar todavía a este punto desde la posición actual? */
export function isReachable(m: DescentMap, id: string): boolean {
  const [row] = parseId(id);
  const here = currentNode(m);
  if (row < here.row) return false;
  const rows = mapRows(m.seed, row);
  let frontier = new Set([here.id]);
  for (let r = here.row; r < row; r++) {
    const next = new Set<string>();
    for (const n of rows[r]!) if (frontier.has(n.id)) n.exits.forEach((e) => next.add(e));
    frontier = next;
  }
  return frontier.has(id);
}

/** Entra a una salida abierta. El lugar queda sin resolver hasta que se lo resuelva. */
export function enterNode(m: DescentMap, id: string): DescentMap {
  if (!openExits(m).includes(id)) return m;
  const via = currentNode(m).exits.find((e) => e !== id && throughCorridor(m, e) === id);
  return { ...m, current: id, resolved: false, path: [...m.path, ...(via ? [via] : []), id] };
}

/** Resuelve el lugar actual: se abren sus salidas. */
export const resolveNode = (m: DescentMap): DescentMap => (m.resolved ? m : { ...m, resolved: true });

/** Profundidad de la Party en el mapa (filas bajadas desde la escalera). */
export const mapDepth = (m: DescentMap): number => parseId(m.current)[0];

/**
 * Deshace la entrada al lugar actual sin resolverlo (Dwarven Doors fallida, Entrapment): la Party
 * vuelve al lugar anterior del camino, ya resuelto, y puede volver a elegir salida.
 */
export function retreatNode(m: DescentMap): DescentMap {
  if (m.resolved || m.path.length < 2) return m;
  const path = m.path.slice(0, -1);
  while (path.length > 1 && findNode(m, path[path.length - 1]!).kind === 'corridor') path.pop();
  return { ...m, current: path[path.length - 1]!, resolved: true, path };
}
