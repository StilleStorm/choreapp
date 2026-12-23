/**
 * The notesik drawing on a canvas (1.0.31): the page's finished lines drawn
 * in order, in the page grid (1000 × 1414) stretched over the canvas. Used
 * both on screen (NotebookInk) and for the shared picture (notebookShare),
 * so the two always look the same.
 *
 * An eraser line rubs out (destination-out) the lines drawn before it; lines
 * drawn after it lie on top. One canvas for the whole drawing, no mask per
 * rubbed line: a heavy rubbed page draws as fast as an unrubbed one.
 */
import { GRID_H, GRID_W, TOOL_WIDTH, brushOutline, pathOf, rubbedBy, type InkLine } from '@choreapp/core';
import { CRAYON_DOTS, CRAYON_TILE, colorOf, paintLayers, toolOpacity } from './notebookDraw.js';

type Ctx = CanvasRenderingContext2D;

const widthOf = (l: InkLine) => TOOL_WIDTH[l.k][l.s] ?? 10;
/** The brush's width at each point (older lines without widths: the tool's width). */
const brushOf = (l: InkLine): readonly number[] => (l.w && l.w.length * 2 === l.p.length ? l.w : l.p.filter((_, i) => i % 2 === 0).map(() => widthOf(l)));

/**
 * The line's shape, worked out once: lines are never changed in place (a page
 * is replaced on every edit), so coming back to a page, undo / redo and the
 * pages warmed up while the phone is idle (`warmInk`) draw without parsing again.
 */
const paths = new WeakMap<InkLine, Path2D>();
function pathFor(l: InkLine): Path2D {
  let p = paths.get(l);
  if (!p) paths.set(l, (p = new Path2D(l.k === 'brush' ? brushOutline(l.p, brushOf(l)) : pathOf(l.p))));
  return p;
}

/** Works out the shapes of a page's lines ahead of showing it (call when the phone is idle). */
export function warmInk(lines: readonly InkLine[]): void {
  if (typeof Path2D === 'function') for (const l of lines) if (l.p.length >= 4) pathFor(l);
  rubbedBy(lines); // which lines the eraser lines rub (kept per pair of lines; rubbing out again needs it)
}

/** The crayon's grain for one colour: the same dot tile everywhere, drawn at twice the size for sharpness. */
function crayonPattern(ctx: Ctx, color: string): CanvasPattern | string {
  const q = 2;
  const tile = document.createElement('canvas');
  tile.width = tile.height = CRAYON_TILE * q;
  const t = tile.getContext('2d');
  if (!t) return color;
  t.scale(q, q);
  t.fillStyle = color;
  t.globalAlpha = 0.55;
  t.fillRect(0, 0, CRAYON_TILE, CRAYON_TILE);
  t.globalAlpha = 1;
  t.beginPath();
  for (const [x, y, r] of CRAYON_DOTS) {
    t.moveTo(x + r, y);
    t.arc(x, y, r, 0, Math.PI * 2);
  }
  t.fill();
  const pattern = ctx.createPattern(tile, 'repeat');
  if (!pattern) return color;
  if (typeof pattern.setTransform === 'function' && typeof DOMMatrix === 'function') pattern.setTransform(new DOMMatrix([1 / q, 0, 0, 1 / q, 0, 0]));
  return pattern;
}
/** Crayon patterns per canvas and colour (a canvas on screen draws many lines over time). */
const crayons = new WeakMap<Ctx, Map<string, CanvasPattern | string>>();
function crayon(ctx: Ctx, color: string): CanvasPattern | string {
  let m = crayons.get(ctx);
  if (!m) crayons.set(ctx, (m = new Map()));
  let p = m.get(color);
  if (!p) m.set(color, (p = crayonPattern(ctx, color)));
  return p;
}

/** A single point (a tap): the dot a round or square line end makes. */
export function dotPath(x: number, y: number, w: number, square: boolean): Path2D {
  const p = new Path2D();
  if (square) p.rect(x - w / 2, y - w / 2, w, w);
  else p.arc(x, y, w / 2, 0, Math.PI * 2);
  return p;
}

/** One line, in grid units (the caller has scaled the canvas to the grid). */
export function drawLine(ctx: Ctx, l: InkLine, dark: boolean): void {
  const n = l.p.length;
  if (n < 2) return;
  const color = colorOf(l.c, dark);
  const width = widthOf(l);
  const x0 = l.p[0]!;
  const y0 = l.p[1]!;
  if (l.k === 'eraser') {
    ctx.globalCompositeOperation = 'destination-out';
    ctx.globalAlpha = 1;
    ctx.fillStyle = ctx.strokeStyle = '#000';
    if (n < 4) ctx.fill(dotPath(x0, y0, width, false));
    else {
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.stroke(pathFor(l));
    }
    ctx.globalCompositeOperation = 'source-over';
    return;
  }
  if (l.k === 'brush') {
    const w = brushOf(l);
    ctx.globalAlpha = 1;
    ctx.fillStyle = color;
    if (n >= 4) ctx.fill(pathFor(l));
    ctx.fill(dotPath(x0, y0, w[0] ?? 10, false));
    if (n >= 4) ctx.fill(dotPath(l.p[n - 2]!, l.p[n - 1]!, w[w.length - 1] ?? 10, false));
    return;
  }
  // Paint: two see-through strokes, a wide one and a narrower one on top.
  const strokes: [number, number][] = l.k === 'paint' ? paintLayers(dark).map(([f, o]) => [width * f, o]) : [[width, toolOpacity(l.k, dark)]];
  const square = l.k === 'marker';
  const style = l.k === 'crayon' ? crayon(ctx, color) : color;
  for (const [w, alpha] of strokes) {
    ctx.globalAlpha = alpha;
    if (n < 4) {
      ctx.fillStyle = style;
      ctx.fill(dotPath(x0, y0, w, square));
    } else {
      ctx.strokeStyle = style;
      ctx.lineWidth = w;
      ctx.lineCap = square ? 'square' : 'round';
      ctx.stroke(pathFor(l));
    }
  }
}

/** Lines in order over a W × H canvas (the grid stretched over it), on top of what it has. */
export function drawLines(ctx: Ctx, lines: readonly InkLine[], dark: boolean, W: number, H: number): void {
  ctx.save();
  ctx.scale(W / GRID_W, H / GRID_H);
  ctx.lineJoin = 'round';
  for (const l of lines) drawLine(ctx, l, dark);
  ctx.restore();
}
