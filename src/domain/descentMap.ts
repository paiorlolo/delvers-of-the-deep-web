// Mapa de descenso ramificado (PROTOTIPO, Rodrigo 2026-12-18): la Party empieza arriba, al pie de la
// escalera, y baja eligiendo caminos que siempre se bifurcan. Cada nodo es una Crypt (Room) o un
// punto de descanso: volver al Inn, curar la Party o subir de nivel a un Hero. Al resolver un nodo
// se abren sus dos salidas.
//
// Forma (Rodrigo, 2026-12-18: como máximo 2 o 3 opciones por paso): tres carriles fijos. Debajo de
// la escalera, cada fila tiene 3 lugares; el de un costado sale a sus 2 vecinos de abajo (el mismo
// carril y el del medio) y el del medio a los 3. El ancho no crece y el mapa no tiene fin ni hace
// falta guardarlo: cada nodo sale de la semilla.
// Distribución de lugares: provisional (OPEN_QUESTIONS).

import { createRng, nextFloat } from './rng';

export type MapNodeKind = 'start' | 'crypt' | 'inn' | 'heal' | 'levelup';

export interface MapNode {
  /** `fila-índice`. */
  id: string;
  row: number;
  /** Carril: 0 (izquierda), 1 (medio) o 2 (derecha). El inicio está en el medio. */
  i: number;
  kind: MapNodeKind;
  /** Salidas hacia la fila de abajo: 2 desde un costado, 3 desde el medio o el inicio. */
  exits: string[];
  /** Corrimiento visual chico (-0.5..0.5) para que la red no parezca una grilla. */
  jitter: [number, number];
}

export interface DescentMap {
  seed: number;
  /** Nodo donde está la Party. */
  current: string;
  /** Si el nodo actual ya se resolvió: recién ahí se abren sus salidas. */
  resolved: boolean;
  /** Camino recorrido, del inicio al nodo actual. */
  path: string[];
}

/** Carriles del mapa. */
export const LANES = 3;

/** Primera fila donde puede aparecer un regreso al Inn. Provisional. */
export const FIRST_INN_ROW = 3;

/**
 * Probabilidad de cada punto de descanso. Provisional (propuesta de Claude, 2026-12-18): más o menos
 * la mitad de los nodos son Crypts. Un punto de descanso nunca lleva a otro: sus dos salidas son
 * Crypts. Las dos primeras filas son Crypts.
 */
export const REST_WEIGHTS: Record<'inn' | 'heal' | 'levelup', number> = { inn: 0.15, heal: 0.15, levelup: 0.15 };

export const nodeId = (row: number, i: number) => `${row}-${i}`;
export const parseId = (id: string): [number, number] => id.split('-').map(Number) as [number, number];

/** Número pseudoaleatorio estable de un nodo: el mismo nodo es siempre igual para una semilla. */
const nodeRoll = (seed: number, row: number, i: number, salt: number) =>
  nextFloat(createRng((seed ^ Math.imul(row + 1, 0x9e3779b1) ^ Math.imul(i + 1, 0x85ebca6b) ^ Math.imul(salt, 0xc2b2ae35)) >>> 0));

const kindCache = new Map<string, MapNodeKind>();

/** Tipo de un nodo: se sortea y pasa a Crypt si alguno de sus padres es un punto de descanso. */
export function nodeKind(seed: number, row: number, i: number): MapNodeKind {
  if (row === 0) return 'start';
  if (row < 2) return 'crypt';
  const key = `${seed}:${row}:${i}`;
  const hit = kindCache.get(key);
  if (hit) return hit;
  let kind: MapNodeKind = 'crypt';
  let r = nodeRoll(seed, row, i, 1);
  for (const [k, w] of Object.entries(REST_WEIGHTS) as ['inn' | 'heal' | 'levelup', number][]) {
    if (k === 'inn' && row < FIRST_INN_ROW) continue;
    if (r < w) {
      kind = k;
      break;
    }
    r -= w;
  }
  if (kind !== 'crypt') {
    const parents = row === 1 ? [] : [i - 1, i, i + 1].filter((p) => p >= 0 && p < LANES);
    if (parents.some((p) => isRest(nodeKind(seed, row - 1, p)))) kind = 'crypt';
  }
  if (kindCache.size > 50_000) kindCache.clear();
  kindCache.set(key, kind);
  return kind;
}

export const isRest = (k: MapNodeKind) => k === 'inn' || k === 'heal' || k === 'levelup';

/** Carriles de abajo a los que sale un carril (el inicio, a los tres). */
export const exitLanes = (row: number, i: number): number[] =>
  row === 0 ? [0, 1, 2] : [i - 1, i, i + 1].filter((l) => l >= 0 && l < LANES);

export function nodeAt(seed: number, row: number, i: number): MapNode {
  return {
    id: nodeId(row, i),
    row,
    i,
    kind: nodeKind(seed, row, i),
    exits: exitLanes(row, i).map((l) => nodeId(row + 1, l)),
    jitter: row === 0 ? [0, 0] : [nodeRoll(seed, row, i, 2) - 0.5, nodeRoll(seed, row, i, 3) - 0.5],
  };
}

export const findNode = (m: DescentMap, id: string): MapNode => {
  const [row, i] = parseId(id);
  return nodeAt(m.seed, row, i);
};

/** Mapa nuevo: la Party está en el inicio (pie de la escalera), ya resuelto. */
export const createDescentMap = (seed: number): DescentMap => ({ seed, current: nodeId(0, 1), resolved: true, path: [nodeId(0, 1)] });

export const currentNode = (m: DescentMap): MapNode => findNode(m, m.current);

/** Nodos a los que se puede entrar ahora: las salidas del nodo actual, si ya se resolvió. */
export const openExits = (m: DescentMap): string[] => (m.resolved ? [...currentNode(m).exits] : []);

/** ¿Se puede llegar todavía a este nodo desde la posición actual? (cada fila se corre 1 carril). */
export function isReachable(m: DescentMap, id: string): boolean {
  const [r0, i0] = parseId(m.current);
  const [r, i] = parseId(id);
  if (r < r0) return false;
  if (r0 === 0) return true;
  return Math.abs(i - i0) <= r - r0;
}

/** Entra a una salida abierta. El nodo queda sin resolver hasta que se lo resuelva. */
export function enterNode(m: DescentMap, id: string): DescentMap {
  if (!openExits(m).includes(id)) return m;
  return { ...m, current: id, resolved: false, path: [...m.path, id] };
}

/** Resuelve el nodo actual: se abren sus dos salidas. */
export const resolveNode = (m: DescentMap): DescentMap => (m.resolved ? m : { ...m, resolved: true });

/** Profundidad de la Party en el mapa (filas bajadas desde la escalera). */
export const mapDepth = (m: DescentMap): number => parseId(m.current)[0];
