// Checks: N intentos independientes con probabilidad Accuracy; se suman los éxitos.
// Las funciones de preview son analíticas y no consumen RNG.

import type { Attribute, CheckResult } from './types';
import { nextInt, type RngState } from './rng';

export function rollCheck(
  rng: RngState,
  actorUid: string,
  attribute: Attribute,
  n: number,
  accuracy: number,
): CheckResult {
  const rolls: number[] = [];
  let hits = 0;
  for (let i = 0; i < n; i++) {
    const roll = nextInt(rng, 1, 100);
    rolls.push(roll);
    if (roll <= accuracy) hits++;
  }
  return { actorUid, attribute, n, accuracy, rolls, hits };
}

/** Party Check: suma de resultados individuales (nunca promedia Accuracy). */
export function sumHits(results: readonly CheckResult[]): number {
  return results.reduce((acc, r) => acc + r.hits, 0);
}

export function expectedHits(n: number, accuracy: number): number {
  return (n * accuracy) / 100;
}

/** Distribución binomial: P(hits = k) para k = 0..n. */
export function hitDistribution(n: number, accuracy: number): number[] {
  const p = accuracy / 100;
  const dist: number[] = [];
  for (let k = 0; k <= n; k++) {
    dist.push(binomial(n, k) * p ** k * (1 - p) ** (n - k));
  }
  return dist;
}

/** P(hits >= k). */
export function chanceAtLeast(n: number, accuracy: number, k: number): number {
  if (k <= 0) return 1;
  return hitDistribution(n, accuracy)
    .slice(k)
    .reduce((a, b) => a + b, 0);
}

function binomial(n: number, k: number): number {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return r;
}
