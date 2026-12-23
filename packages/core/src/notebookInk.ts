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
  eraser: [18, 34, 60],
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

/** Half the widest stroke of a line, in grid units (a marker's square end reaches a corner further). */
export function halfWidth(line: InkLine): number {
  const base = TOOL_WIDTH[line.k][line.s] ?? 10;
  const h = (line.w && line.w.length ? Math.max(base, ...line.w) : base) / 2;
  return line.k === 'marker' ? h * Math.SQRT2 : h;
}

/** Indexes of the lines that a finger at (x, y) with `radius` (grid units) touches (rubbing-out lines are not things to touch). */
export function linesAt(lines: readonly InkLine[], x: number, y: number, radius: number): number[] {
  const out: number[] = [];
  lines.forEach((l, li) => {
    if (l.k === 'eraser') return;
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

// ---------------------------------------------------------------------------
// The eraser (1.0.31): a line of its own that rubs out, where it passes, the
// lines drawn before it. The screen and the shared picture draw the lines in
// order on one canvas, an eraser line with destination-out. Rubbing out and
// tidying up only need to know which earlier lines an eraser line touches.
// ---------------------------------------------------------------------------

export const isEraser = (l: InkLine): boolean => l.k === 'eraser';

type Box = readonly [number, number, number, number];
const boxes = new WeakMap<InkLine, Box>();
/** The line's points' bounding box (cached: lines are never changed in place). */
function boxOf(l: InkLine): Box {
  let b = boxes.get(l);
  if (!b) {
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (let i = 0; i + 1 < l.p.length; i += 2) {
      const x = l.p[i]!;
      const y = l.p[i + 1]!;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    boxes.set(l, (b = [x0, y0, x1, y1]));
  }
  return b;
}

function crosses(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, dx: number, dy: number): boolean {
  const d1 = (dx - cx) * (ay - cy) - (dy - cy) * (ax - cx);
  const d2 = (dx - cx) * (by - cy) - (dy - cy) * (bx - cx);
  const d3 = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  const d4 = (bx - ax) * (dy - ay) - (by - ay) * (dx - ax);
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
}

/** Squared distance between segments ab and cd (a point is a segment of length 0). */
function segSegDist2(ax: number, ay: number, bx: number, by: number, cx: number, cy: number, dx: number, dy: number): number {
  if (crosses(ax, ay, bx, by, cx, cy, dx, dy)) return 0;
  return Math.min(segDist2(ax, ay, cx, cy, dx, dy), segDist2(bx, by, cx, cy, dx, dy), segDist2(cx, cy, ax, ay, bx, by), segDist2(dx, dy, ax, ay, bx, by));
}

/** The segments of a line as [ax, ay, bx, by]; a single point is one segment of length 0. */
function forSegments(p: readonly number[], fn: (ax: number, ay: number, bx: number, by: number) => boolean): boolean {
  if (p.length < 2) return false;
  if (p.length < 4) return fn(p[0]!, p[1]!, p[0]!, p[1]!);
  for (let i = 0; i + 3 < p.length; i += 2) if (fn(p[i]!, p[i + 1]!, p[i + 2]!, p[i + 3]!)) return true;
  return false;
}

const touchCache = new WeakMap<InkLine, WeakMap<InkLine, boolean>>();

/** Do the two lines' strokes overlap anywhere (their widths included)? Cached per pair. */
export function strokesTouch(a: InkLine, b: InkLine): boolean {
  let row = touchCache.get(a);
  const known = row?.get(b);
  if (known !== undefined) return known;
  const r = halfWidth(a) + halfWidth(b);
  const [ax0, ay0, ax1, ay1] = boxOf(a);
  const [bx0, by0, bx1, by1] = boxOf(b);
  let hit = false;
  if (ax0 - r <= bx1 && bx0 - r <= ax1 && ay0 - r <= by1 && by0 - r <= ay1) {
    const r2 = r * r;
    hit = forSegments(a.p, (ax, ay, bx, by) => {
      // Only the parts of b near this segment of a.
      const sx0 = Math.min(ax, bx) - r;
      const sx1 = Math.max(ax, bx) + r;
      const sy0 = Math.min(ay, by) - r;
      const sy1 = Math.max(ay, by) + r;
      if (sx1 < bx0 || sx0 > bx1 || sy1 < by0 || sy0 > by1) return false;
      return forSegments(b.p, (cx, cy, dx, dy) => {
        if (Math.max(cx, dx) < sx0 || Math.min(cx, dx) > sx1 || Math.max(cy, dy) < sy0 || Math.min(cy, dy) > sy1) return false;
        return segSegDist2(ax, ay, bx, by, cx, cy, dx, dy) <= r2;
      });
    });
  }
  if (!row) touchCache.set(a, (row = new WeakMap()));
  row.set(b, hit);
  return hit;
}

/**
 * For each line, the eraser lines after it that rub it (null: none, and for
 * eraser lines themselves). Lines drawn after an eraser line are never rubbed
 * by it.
 */
export function rubbedBy(lines: readonly InkLine[]): (InkLine[] | null)[] {
  const out: (InkLine[] | null)[] = lines.map(() => null);
  for (let e = 0; e < lines.length; e++) {
    const er = lines[e]!;
    if (!isEraser(er)) continue;
    for (let i = 0; i < e; i++) {
      const l = lines[i]!;
      if (isEraser(l) || !strokesTouch(er, l)) continue;
      (out[i] ??= []).push(er);
    }
  }
  return out;
}

/** Squared distance from a point to a line's middle (its points). */
function pointToLine2(x: number, y: number, p: readonly number[]): number {
  let best = Infinity;
  forSegments(p, (ax, ay, bx, by) => {
    const d = segDist2(x, y, ax, ay, bx, by);
    if (d < best) best = d;
    return best === 0;
  });
  return best;
}

/** Is the whole stroke of `line` under the eraser line (checked at points every few grid units)? */
export function coveredBy(line: InkLine, eraser: InkLine): boolean {
  const room = halfWidth(eraser) - halfWidth(line);
  if (room <= 0) return false;
  const room2 = room * room;
  const step = Math.max(2, room / 2);
  return !forSegments(line.p, (ax, ay, bx, by) => {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / step));
    for (let i = 0; i <= n; i++) {
      const x = ax + ((bx - ax) * i) / n;
      const y = ay + ((by - ay) * i) / n;
      if (pointToLine2(x, y, eraser.p) > room2) return true; // a bit sticks out
    }
    return false;
  });
}

/**
 * The page's lines after rubbing out with `eraser` (a finished eraser line):
 *  - nothing under it: unchanged (the same array; an eraser line over empty
 *    paper is not kept),
 *  - lines wholly under it go, then eraser lines that no longer rub anything,
 *    and the eraser line is added,
 *  - when that would not fit the page's limits, the lines it touches go whole
 *    (the eraser of 1.0.30), so a full page can always be rubbed out.
 */
export function rubOut(lines: readonly InkLine[], eraser: InkLine): readonly InkLine[] {
  return rubOutResult(lines, eraser).lines;
}

export interface RubResult {
  lines: readonly InkLine[];
  /**
   * The touched lines went whole (over the page's limits). Otherwise the
   * result looks exactly like the old lines with the eraser line drawn over
   * them (what went was wholly under it, what was pruned rubbed only that),
   * so a screen that already rubbed it out needs no full redraw.
   */
  whole: boolean;
}

/** rubOut, telling also whether the touched lines went whole. */
export function rubOutResult(lines: readonly InkLine[], eraser: InkLine): RubResult {
  const touched = lines.filter((l) => !isEraser(l) && strokesTouch(eraser, l));
  if (touched.length === 0) return { lines, whole: false };
  const gone = new Set(touched.filter((l) => coveredBy(l, eraser)));
  let kept = lines.filter((l) => !gone.has(l));
  if (gone.size === touched.length) {
    // Everything it touched is gone: the eraser line itself is not needed.
    return { lines: pruneErasers(kept), whole: false };
  }
  kept = pruneErasers([...kept, eraser]);
  if (kept.length <= NOTEBOOK.inkLines && inkPoints(kept) <= NOTEBOOK.inkPoints) return { lines: kept, whole: false };
  const whole = new Set(touched);
  return { lines: pruneErasers(lines.filter((l) => !whole.has(l))), whole: true };
}

/** Drops eraser lines that rub nothing any more (what they rubbed is gone). */
function pruneErasers(lines: readonly InkLine[]): InkLine[] {
  return lines.filter((l, i) => !isEraser(l) || lines.slice(0, i).some((m) => !isEraser(m) && strokesTouch(l, m)));
}
