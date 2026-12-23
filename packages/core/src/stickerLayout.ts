/**
 * Notesik (1.0.30): a child's free notebook. Only the layout is kept (which
 * sticker, where, how big, turned how far; drawn lines as points; stamps and
 * texts); pictures come from the collection, so a sticker is never used up and
 * may be stuck in many times. Each page is stored on its own.
 *
 * A page is 1:√2 (portrait). A sticker is a square box: x, y = its centre as a
 * fraction of the page width and height, w = its side as a fraction of the page
 * width, r = degrees clockwise. Later stickers lie on top of earlier ones.
 * Stamps (built-in little shapes) and texts are placed the same way with `s`
 * for their size. Layers, bottom to top: paper, stickers, drawing, stamps, texts.
 */

export const NOTEBOOK = {
  /** Pages are stored one row each (only the layout), so 50 cost little. */
  pages: 50,
  perPage: 30,
  /** Stickers in the whole notebook: every page full (a sticker is never used up, so no lower cap is needed). */
  total: 50 * 30,
  /** Longest stored page (JSON text of one PUT). The counts below keep a real page well under it. */
  pageBytes: 64 * 1024,
  minW: 0.1,
  maxW: 0.7,
  /** Drawn lines on a page and their points (after simplifying) on a page. */
  inkLines: 200,
  inkPoints: 3000,
  stamps: 60,
  texts: 20,
  /** Characters of one text (UTF-16 units, as an input's maxlength counts). */
  textLen: 40,
} as const;

/** Size limits of a placed thing: `w` of a sticker or `s` of a stamp or text, as a fraction of the page width. */
export interface SizeLimits {
  min: number;
  max: number;
  /** How far in from each page edge the centre stays, as a fraction of the size (default 1/4). */
  edge?: number;
}
/**
 * Stickers keep their centre 0.4 of their width in from the edges: at most a
 * tenth of the square goes past an edge, and the pictures have see-through
 * margins, so the sticker itself stays on the page (with 1/4 a picture drawn
 * off-centre looked half gone).
 */
export const STICKER_SIZE: SizeLimits = { min: NOTEBOOK.minW, max: NOTEBOOK.maxW, edge: 0.4 };
export const STAMP_SIZE: SizeLimits = { min: 0.05, max: 0.35 };
/** Font size of a text as a fraction of the page width. */
export const TEXT_SIZE: SizeLimits = { min: 0.035, max: 0.16 };

/** Height of a page divided by its width. */
export const PAGE_RATIO = Math.SQRT2;

export const PAPER_PATTERNS = ['lines', 'grid', 'dots', 'plain'] as const;
export type PaperPattern = (typeof PAPER_PATTERNS)[number];
/** `theme`: the page colour of the app theme; the others are fixed pastel papers. */
export const PAPER_COLORS = ['theme', 'cream', 'pink', 'mint', 'sky', 'lilac'] as const;
export type PaperColor = (typeof PAPER_COLORS)[number];

export interface Paper {
  p: PaperPattern;
  c: PaperColor;
}
export const DEFAULT_PAPER: Paper = { p: 'lines', c: 'theme' };

/**
 * Drawing tools; how each looks is decided when drawing on screen, only the
 * tool is stored. 'eraser' (1.0.31) is a line too: it rubs out the lines
 * drawn before it where it passes (stickers, stamps and texts never), and
 * counts towards the page's lines and points like any line. Apps of 1.0.30
 * drop lines of a tool they don't know (normalizePage), so they show such a
 * page without the rubbing out and never fail on it.
 */
export const INK_TOOLS = ['pen', 'felt', 'marker', 'crayon', 'brush', 'paint', 'eraser'] as const;
export type InkTool = (typeof INK_TOOLS)[number];
/** Colours are indexes into the app's palette (one palette for all tools, stamps and texts). */
export const INK_COLORS = 12;
/** Thin, medium, thick. */
export const INK_SIZES = 3;

/**
 * Stamps are the app's built-in little pictures, named by id (the app holds
 * the drawings; an id it no longer knows is simply not shown).
 */
export const STAMP_ID = /^[a-z0-9-]{1,24}$/;

export interface Placement {
  x: number;
  y: number;
  w: number;
  r: number;
}
export interface PlacedSticker extends Placement {
  item: string;
}
/**
 * A drawn line: tool, colour index, size index and points on the page grid
 * (whole numbers, x 0..1000 across, y 0..1414 down) as [x0, y0, x1, y1, …].
 * A brush line also has `w`: its width at each point (grid units).
 */
export interface InkLine {
  k: InkTool;
  c: number;
  s: number;
  p: number[];
  w?: number[];
}
/** A stamp; `c` (palette colour) only for one-colour stamps that take a colour. */
export interface Stamp {
  k: string;
  x: number;
  y: number;
  s: number;
  r: number;
  c?: number;
}
export interface NoteText {
  t: string;
  x: number;
  y: number;
  s: number;
  r: number;
  c: number;
}
export interface NotebookPage {
  bg: Paper;
  stickers: PlacedSticker[];
  ink: InkLine[];
  stamps: Stamp[];
  texts: NoteText[];
}

/** Sticker size as a new one is stuck in, and how far it may lean. */
export const NEW_STICKER_W = 0.3;
export const NEW_STAMP_S = 0.12;
export const NEW_TEXT_S = 0.07;
const NEW_TILT = 8;
/** A turn this close to upright snaps to 0°. */
export const SNAP_DEG = 4;
const MOVE_STEP = 0.02;
const SCALE_STEP = 1.15;
const ROTATE_STEP = 15;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const round3 = (v: number) => Math.round(v * 1000) / 1000;

/** Degrees in (-180, 180]. */
export function normalizeDeg(r: number): number {
  let d = r % 360;
  if (d > 180) d -= 360;
  if (d <= -180) d += 360;
  return d;
}

/**
 * Keeps the size within limits and enough of the thing on the page (the
 * centre at least a quarter of its size in from each edge, stickers more, so
 * even in a corner more than half of it shows); rounds for storage (3 places, whole degrees).
 */
export function clampPlacement<T extends Placement>(s: T, lim: SizeLimits = STICKER_SIZE): T {
  const w = round3(clamp(s.w, lim.min, lim.max));
  const mx = w * (lim.edge ?? 0.25);
  const my = mx / PAGE_RATIO;
  return {
    ...s,
    x: round3(clamp(s.x, mx, 1 - mx)),
    y: round3(clamp(s.y, my, 1 - my)),
    w,
    r: Math.round(normalizeDeg(s.r)) || 0,
  };
}

/** Moved by a finger: dx, dy in pixels on a page `width` pixels wide. */
export function dragTo<T extends Placement>(start: T, dx: number, dy: number, width: number, lim: SizeLimits = STICKER_SIZE): T {
  return clampPlacement({ ...start, x: start.x + dx / width, y: start.y + dy / (width * PAGE_RATIO) }, lim);
}

export interface Point {
  x: number;
  y: number;
}
const dist = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y) || 1;
const angle = (a: Point, b: Point) => (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;

/** Close to upright → exactly upright. */
export function snapDeg(r: number): number {
  const d = normalizeDeg(r);
  return Math.abs(d) <= SNAP_DEG ? 0 : d;
}

/**
 * Two fingers: from (a0, b0) to (a1, b1), in page pixels. The sticker grows
 * with the distance between the fingers, turns with the line through them and
 * follows their midpoint.
 */
export function pinch<T extends Placement>(start: T, a0: Point, b0: Point, a1: Point, b1: Point, width: number, lim: SizeLimits = STICKER_SIZE): T {
  const scale = dist(a1, b1) / dist(a0, b0);
  const turn = angle(a1, b1) - angle(a0, b0);
  const mx = (a1.x + b1.x - a0.x - b0.x) / 2;
  const my = (a1.y + b1.y - a0.y - b0.y) / 2;
  return clampPlacement(
    {
      ...start,
      x: start.x + mx / width,
      y: start.y + my / (width * PAGE_RATIO),
      w: start.w * scale,
      r: snapDeg(start.r + turn),
    },
    lim,
  );
}

/**
 * The corner handle, one finger: from p0 to p1 around the sticker's centre
 * `c` (page pixels). Farther from the centre = bigger; around it = turned.
 */
export function handle<T extends Placement>(start: T, c: Point, p0: Point, p1: Point, lim: SizeLimits = STICKER_SIZE): T {
  return clampPlacement(
    {
      ...start,
      w: start.w * (dist(c, p1) / dist(c, p0)),
      r: snapDeg(start.r + angle(c, p1) - angle(c, p0)),
    },
    lim,
  );
}

export type StepAction = 'left' | 'right' | 'up' | 'down' | 'smaller' | 'bigger' | 'rotate_left' | 'rotate_right';

/** One press of a button or key (the bar under a selected sticker, the keyboard). */
export function step<T extends Placement>(s: T, action: StepAction, lim: SizeLimits = STICKER_SIZE): T {
  const c = (v: T) => clampPlacement(v, lim);
  switch (action) {
    case 'left':
      return c({ ...s, x: s.x - MOVE_STEP });
    case 'right':
      return c({ ...s, x: s.x + MOVE_STEP });
    case 'up':
      return c({ ...s, y: s.y - MOVE_STEP / PAGE_RATIO });
    case 'down':
      return c({ ...s, y: s.y + MOVE_STEP / PAGE_RATIO });
    case 'smaller':
      return c({ ...s, w: s.w / SCALE_STEP });
    case 'bigger':
      return c({ ...s, w: s.w * SCALE_STEP });
    case 'rotate_left':
      return c({ ...s, r: s.r - ROTATE_STEP });
    case 'rotate_right':
      return c({ ...s, r: s.r + ROTATE_STEP });
  }
}

/** A sticker just picked: in the middle of the page, leaning a little. `rng` in [0, 1). */
export function newSticker(item: string, rng: () => number = Math.random): PlacedSticker {
  return clampPlacement({ item, x: 0.5, y: 0.5, w: NEW_STICKER_W, r: (rng() * 2 - 1) * NEW_TILT });
}

/** A stamp put where the finger tapped (fractions of the page). */
export function newStamp(k: string, x: number, y: number, c?: number): Stamp {
  const s: Stamp = { k, x, y, s: NEW_STAMP_S, r: 0 };
  if (c !== undefined) s.c = c;
  return fromPlacement(s, clampPlacement(asPlacement(s), STAMP_SIZE));
}

/** A text written where the finger tapped; cut to the length limit. */
export function newText(t: string, x: number, y: number, c: number): NoteText {
  const o: NoteText = { t: cleanText(t), x, y, s: NEW_TEXT_S, r: 0, c };
  return fromPlacement(o, clampPlacement(asPlacement(o), TEXT_SIZE));
}

/** One or two lines, trimmed, no control characters, at most NOTEBOOK.textLen. */
export function cleanText(t: string): string {
  const lines = t
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 2);
  return lines.join('\n').slice(0, NOTEBOOK.textLen).trim();
}

/** A stamp or text as a placement for the shared gestures (`s` ↔ `w`), and back. */
export function asPlacement<T extends { x: number; y: number; s: number; r: number }>(o: T): Placement {
  return { x: o.x, y: o.y, w: o.s, r: o.r };
}
export function fromPlacement<T extends { x: number; y: number; s: number; r: number }>(o: T, p: Placement): T {
  return { ...o, x: p.x, y: p.y, s: p.w, r: p.r };
}

export function stickerCount(pages: readonly NotebookPage[]): number {
  return pages.reduce((n, p) => n + p.stickers.length, 0);
}

/** Why no sticker can be added to page `index` (null = it can). */
export function addBlocked(pages: readonly NotebookPage[], index: number): 'page_full' | 'notebook_full' | null {
  if (stickerCount(pages) >= NOTEBOOK.total) return 'notebook_full';
  if ((pages[index]?.stickers.length ?? 0) >= NOTEBOOK.perPage) return 'page_full';
  return null;
}

export function inkPoints(lines: readonly InkLine[]): number {
  return lines.reduce((n, l) => n + (l.p.length >> 1), 0);
}

/** No more lines fit on the page. */
export function inkFull(page: NotebookPage): boolean {
  return page.ink.length >= NOTEBOOK.inkLines || inkPoints(page.ink) >= NOTEBOOK.inkPoints - 1;
}
export const stampsFull = (page: NotebookPage) => page.stamps.length >= NOTEBOOK.stamps;
export const textsFull = (page: NotebookPage) => page.texts.length >= NOTEBOOK.texts;

export function hasContent(page: NotebookPage | undefined): boolean {
  return !!page && (page.stickers.length > 0 || page.ink.length > 0 || page.stamps.length > 0 || page.texts.length > 0);
}

/** A new page may follow a page that has something on it, up to the limit. */
export function canAddPage(pages: readonly NotebookPage[]): boolean {
  return pages.length < NOTEBOOK.pages && hasContent(pages[pages.length - 1]);
}

export function emptyPage(): NotebookPage {
  return { bg: { ...DEFAULT_PAPER }, stickers: [], ink: [], stamps: [], texts: [] };
}

const isPattern = (v: unknown): v is PaperPattern => (PAPER_PATTERNS as readonly unknown[]).includes(v);
const isColor = (v: unknown): v is PaperColor => (PAPER_COLORS as readonly unknown[]).includes(v);
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isIndex = (v: unknown, n: number): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) < n;
const isTool = (v: unknown): v is InkTool => (INK_TOOLS as readonly unknown[]).includes(v);
const isStampId = (v: unknown): v is string => typeof v === 'string' && STAMP_ID.test(v);
/** Page grid: x 0..GRID_W across, y 0..GRID_H down. */
export const GRID_W = 1000;
export const GRID_H = Math.round(GRID_W * PAGE_RATIO);

function cleanInk(raw: unknown): InkLine | null {
  const l = raw as Partial<InkLine> | null;
  if (!l || !isTool(l.k) || !isIndex(l.c, INK_COLORS) || !isIndex(l.s, INK_SIZES) || !Array.isArray(l.p)) return null;
  const n = l.p.length >> 1;
  if (n < 1) return null;
  const p: number[] = [];
  for (let i = 0; i < n * 2; i += 2) {
    const x = l.p[i];
    const y = l.p[i + 1];
    if (!isNum(x) || !isNum(y)) return null;
    p.push(Math.round(clamp(x, 0, GRID_W)), Math.round(clamp(y, 0, GRID_H)));
  }
  const out: InkLine = { k: l.k, c: l.c, s: l.s, p };
  if (Array.isArray(l.w) && l.w.length === n && l.w.every(isNum)) out.w = l.w.map((w) => Math.round(clamp(w, 1, 120)));
  return out;
}

/**
 * A page as stored anywhere (an older copy on the phone, the server) made
 * safe to show: a page without paper gets the default, unknown values fall
 * back, broken things are dropped and the limits hold. `stickersLeft` caps
 * stickers when pages are counted together.
 */
export function normalizePage(raw: unknown, stickersLeft: number = NOTEBOOK.perPage): NotebookPage {
  const page = (raw ?? {}) as { bg?: { p?: unknown; c?: unknown }; stickers?: unknown; ink?: unknown; stamps?: unknown; texts?: unknown };
  const bg: Paper = { p: isPattern(page.bg?.p) ? page.bg.p : DEFAULT_PAPER.p, c: isColor(page.bg?.c) ? page.bg.c : DEFAULT_PAPER.c };
  const stickers = (Array.isArray(page.stickers) ? page.stickers : [])
    .filter((s): s is PlacedSticker => {
      const o = s as Partial<PlacedSticker> | null;
      return !!o && typeof o.item === 'string' && o.item.length > 0 && isNum(o.x) && isNum(o.y) && isNum(o.w) && isNum(o.r);
    })
    .slice(0, Math.min(NOTEBOOK.perPage, stickersLeft))
    .map((s) => clampPlacement({ item: s.item, x: s.x, y: s.y, w: s.w, r: s.r }));
  const ink: InkLine[] = [];
  let points = 0;
  for (const l of Array.isArray(page.ink) ? page.ink : []) {
    const line = cleanInk(l);
    if (!line) continue;
    if (ink.length >= NOTEBOOK.inkLines || points + (line.p.length >> 1) > NOTEBOOK.inkPoints) break;
    points += line.p.length >> 1;
    ink.push(line);
  }
  const placed = <T extends { x: number; y: number; s: number; r: number }>(o: T, lim: SizeLimits): T => fromPlacement(o, clampPlacement(asPlacement(o), lim));
  const stamps = (Array.isArray(page.stamps) ? page.stamps : [])
    .filter((s): s is Stamp => {
      const o = s as Partial<Stamp> | null;
      return !!o && isStampId(o.k) && isNum(o.x) && isNum(o.y) && isNum(o.s) && isNum(o.r) && (o.c === undefined || isIndex(o.c, INK_COLORS));
    })
    .slice(0, NOTEBOOK.stamps)
    .map((s) => placed(s.c === undefined ? { k: s.k, x: s.x, y: s.y, s: s.s, r: s.r } : { k: s.k, x: s.x, y: s.y, s: s.s, r: s.r, c: s.c }, STAMP_SIZE));
  const texts = (Array.isArray(page.texts) ? page.texts : [])
    .filter((s): s is NoteText => {
      const o = s as Partial<NoteText> | null;
      return !!o && typeof o.t === 'string' && !!cleanText(o.t) && isNum(o.x) && isNum(o.y) && isNum(o.s) && isNum(o.r) && isIndex(o.c, INK_COLORS);
    })
    .slice(0, NOTEBOOK.texts)
    .map((s) => placed({ t: cleanText(s.t), x: s.x, y: s.y, s: s.s, r: s.r, c: s.c }, TEXT_SIZE));
  return { bg, stickers, ink, stamps, texts };
}

/** Pages made safe to show (see normalizePage); the sticker total holds. Always at least one page. */
export function normalizePages(raw: unknown): NotebookPage[] {
  const list = Array.isArray(raw) ? raw.slice(0, NOTEBOOK.pages) : [];
  let left: number = NOTEBOOK.total;
  const pages = list.map((p) => {
    const page = normalizePage(p, left);
    left -= page.stickers.length;
    return page;
  });
  return pages.length ? pages : [emptyPage()];
}
