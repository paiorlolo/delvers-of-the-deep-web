// Primitivas de forma UPA: contornos orgánicos irregulares (nunca facetados).
// Todo es determinista por semilla para que un retrato se vea igual en cada render.

type Pt = [number, number];

/** PRNG local del arte (independiente del RNG de juego). */
export function artRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

const f = (n: number) => n.toFixed(1);

/** Curva cerrada suave (Catmull-Rom → Bézier cúbicas) que pasa por todos los puntos. */
export function smoothClosed(pts: Pt[], tension = 1): string {
  const n = pts.length;
  const p = (i: number) => pts[(i + n) % n]!;
  let d = `M${f(p(0)[0])},${f(p(0)[1])}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [p(i - 1), p(i), p(i + 1), p(i + 2)];
    const c1: Pt = [p1[0] + ((p2[0] - p0[0]) / 6) * tension, p1[1] + ((p2[1] - p0[1]) / 6) * tension];
    const c2: Pt = [p2[0] - ((p3[0] - p1[0]) / 6) * tension, p2[1] - ((p3[1] - p1[1]) / 6) * tension];
    d += `C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])}`;
  }
  return d + 'Z';
}

/** Elipse orgánica: radio con variación suave. */
export function blob(cx: number, cy: number, rx: number, ry: number, seed: number, wobble = 0.07, points = 9): string {
  const r = artRng(seed);
  const phase = r() * Math.PI * 2;
  const pts: Pt[] = [];
  for (let i = 0; i < points; i++) {
    const a = phase + (i / points) * Math.PI * 2;
    const k = 1 + (r() * 2 - 1) * wobble;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return smoothClosed(pts);
}

/**
 * Polígono "dibujado a mano": se subdividen los lados y se mueven levemente los puntos;
 * la curva suave redondea esquinas como un trazo de pincel, sin facetas.
 */
export function organic(points: Pt[], seed: number, jitter = 2, subdivide = 1, tension = 0.55): string {
  const r = artRng(seed);
  const out: Pt[] = [];
  const n = points.length;
  for (let i = 0; i < n; i++) {
    const a = points[i]!;
    const b = points[(i + 1) % n]!;
    for (let s = 0; s <= subdivide; s++) {
      if (s === 0 || s < subdivide + 1) {
        const t = s / (subdivide + 1);
        out.push([
          a[0] + (b[0] - a[0]) * t + (r() * 2 - 1) * jitter,
          a[1] + (b[1] - a[1]) * t + (r() * 2 - 1) * jitter,
        ]);
      }
    }
  }
  return smoothClosed(out, tension);
}

/** Trazo abierto suave (para brazos, colas, armas). */
export function stroke(points: Pt[]): string {
  if (points.length < 2) return '';
  let d = `M${f(points[0]![0])},${f(points[0]![1])}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i]!;
    const [nx, ny] = points[i + 1]!;
    d += `Q${f(x)},${f(y)} ${f((x + nx) / 2)},${f((y + ny) / 2)}`;
  }
  const last = points[points.length - 1]!;
  return d + `L${f(last[0])},${f(last[1])}`;
}
