/**
 * Notesik drawing (1.0.30): lines are points on the page grid (whole numbers,
 * x 0..GRID_W, y 0..GRID_H), kept small by dropping points that add nothing
 * (Ramer–Douglas–Peucker). The look of each tool is decided on screen; here
 * are only the sizes (the eraser needs them) and the geometry.
 */
import { GRID_H, GRID_W, NOTEBOOK, inkPoints, type InkLine, type InkTool } from './stickerLayout.js';

/** Stroke width in grid units for each tool and size (thin, medium, thick). Brush: the width at rest. */
export const TOOL_WIDTH: Record<InkTool, readonly [number, number, number]> = {
  pen: [4, 7, 11],
  felt: [10, 16, 24],
  marker: [22, 34, 48],
  crayon: [10, 16, 24],
  brush: [12, 22, 36],
  paint: [26, 40, 58],
};

/** Simplifying keeps every point within this many grid units of the drawn line. */
export const SIMPLIFY_TOL = 1.5;

/** A finger position (page pixels on a page `width` pixels wide) on the grid. */
export function toGrid(px: number, py: number, width: number): [number, number] {
  const k = GRID_W / (width || 1);
  return [Math.round(Math.min(GRID_W, Math.max(0, px * k))), Math.round(Math.min(GRID_H, Math.max(0, py * k)))];
}

function segDist2(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  let t = len2 ? ((px - ax) * dx + (py - ay) * dy) / len2 : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const x = ax + t * dx - px;
  const y = ay + t * dy - py;
  return x * x + y * y;
}

/**
 * Indexes (of points, not numbers) kept by Ramer–Douglas–Peucker on a flat
 * [x0, y0, x1, y1, …]; the first and last always stay. Iterative (no deep
 * recursion on long lines).
 */
export function simplifyIndexes(p: readonly number[], tol: number = SIMPLIFY_TOL): number[] {
  const n = p.length >> 1;
  if (n <= 2) return Array.from({ length: n }, (_, i) => i);
  const keep = new Uint8Array(n);
  keep[0] = keep[n - 1] = 1;
  const tol2 = tol * tol;
  const stack: [number, number][] = [[0, n - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    let far = -1;
    let farD = tol2;
    for (let i = a + 1; i < b; i++) {
      const d = segDist2(p[2 * i]!, p[2 * i + 1]!, p[2 * a]!, p[2 * a + 1]!, p[2 * b]!, p[2 * b + 1]!);
      if (d > farD) {
        farD = d;
        far = i;
      }
    }
    if (far >= 0) {
      keep[far] = 1;
      stack.push([a, far], [far, b]);
    }
  }
  const out: number[] = [];
  for (let i = 0; i < n; i++) if (keep[i]) out.push(i);
  return out;
}

/** A finished line: repeated points dropped, simplified, widths kept for the points that stay. */
export function finishLine(line: InkLine, tol: number = SIMPLIFY_TOL): InkLine {
  const p: number[] = [];
  const w: number[] = [];
  for (let i = 0; i + 1 < line.p.length; i += 2) {
    const x = line.p[i]!;
    const y = line.p[i + 1]!;
    // A resting finger repeats the point.
    if (p.length && p[p.length - 2] === x && p[p.length - 1] === y) continue;
    p.push(x, y);
    if (line.w) w.push(line.w[i >> 1] ?? 1);
  }
  const idx = simplifyIndexes(p, tol);
  const out: InkLine = { k: line.k, c: line.c, s: line.s, p: idx.flatMap((i) => [p[2 * i]!, p[2 * i + 1]!]) };
  if (line.w) out.w = idx.map((i) => w[i]!);
  return out;
}

/** How many more points fit on a page holding `lines` (0 when no more lines fit either). */
export function pointsLeft(lines: readonly InkLine[]): number {
  return lines.length >= NOTEBOOK.inkLines ? 0 : Math.max(0, NOTEBOOK.inkPoints - inkPoints(lines));
}

/** A line cut to at most `max` points (the page is nearly full). */
export function cutLine(line: InkLine, max: number): InkLine {
  if (line.p.length >> 1 <= max) return line;
  const out: InkLine = { ...line, p: line.p.slice(0, max * 2) };
  if (line.w) out.w = line.w.slice(0, max);
  return out;
}

/** Half the widest stroke of a line, in grid units. */
export function halfWidth(line: InkLine): number {
  const base = TOOL_WIDTH[line.k][line.s] ?? 10;
  return (line.w && line.w.length ? Math.max(base, ...line.w) : base) / 2;
}

/** Indexes of the lines that a finger at (x, y) with `radius` (grid units) touches: the eraser takes them whole. */
export function linesAt(lines: readonly InkLine[], x: number, y: number, radius: number): number[] {
  const out: number[] = [];
  lines.forEach((l, li) => {
    const r = radius + halfWidth(l);
    const r2 = r * r;
    const p = l.p;
    if (p.length === 2) {
      if ((p[0]! - x) ** 2 + (p[1]! - y) ** 2 <= r2) out.push(li);
      return;
    }
    for (let i = 0; i + 3 < p.length; i += 2) {
      if (segDist2(x, y, p[i]!, p[i + 1]!, p[i + 2]!, p[i + 3]!) <= r2) {
        out.push(li);
        return;
      }
    }
  });
  return out;
}

/** SVG path data through the points; a single point is a dot (a zero-length line with round caps). */
export function pathOf(p: readonly number[]): string {
  if (p.length < 2) return '';
  if (p.length < 4) return `M${p[0]} ${p[1]}h0`;
  let d = `M${p[0]} ${p[1]}L`;
  for (let i = 2; i + 1 < p.length; i += 2) d += `${p[i]} ${p[i + 1]} `;
  return d;
}

/**
 * The brush width at a point from the finger's speed (grid units per ms):
 * slow = wide, fast = thin, eased from the previous width so it never jumps.
 */
export function brushWidth(base: number, speed: number, prev: number): number {
  const target = base * Math.max(0.45, Math.min(1.35, 1.35 - speed * 0.6));
  return Math.max(1, Math.round(prev + (target - prev) * 0.35));
}

/**
 * The outline of a brush line (a polygon around the points, each side half
 * the point's width away) as SVG path data; the round ends are drawn by the
 * caller as dots. One path per line, however many points.
 */
export function brushOutline(p: readonly number[], w: readonly number[]): string {
  const n = p.length >> 1;
  if (n < 2) return '';
  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - 1);
    const b = Math.min(n - 1, i + 1);
    let dx = p[2 * b]! - p[2 * a]!;
    let dy = p[2 * b + 1]! - p[2 * a + 1]!;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;
    const h = (w[i] ?? 1) / 2;
    const x = p[2 * i]!;
    const y = p[2 * i + 1]!;
    left.push(`${Math.round(x - dy * h)} ${Math.round(y + dx * h)}`);
    right.push(`${Math.round(x + dy * h)} ${Math.round(y - dx * h)}`);
  }
  return `M${left.join('L')}L${right.reverse().join('L')}Z`;
}
