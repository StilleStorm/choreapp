/**
 * Notesik (1.0.30): a child's free sticker notebook. Only the layout is kept
 * (which sticker, where, how big, turned how far); pictures come from the
 * collection, so a sticker is never used up and may be stuck in many times.
 *
 * A page is 1:√2 (portrait). A sticker is a square box: x, y = its centre as a
 * fraction of the page width and height, w = its side as a fraction of the page
 * width, r = degrees clockwise. Later stickers lie on top of earlier ones.
 */

export const NOTEBOOK = {
  pages: 10,
  perPage: 30,
  total: 200,
  /** Longest stored notebook (JSON text). */
  bytes: 32 * 1024,
  minW: 0.1,
  maxW: 0.7,
} as const;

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

export interface Placement {
  x: number;
  y: number;
  w: number;
  r: number;
}
export interface PlacedSticker extends Placement {
  item: string;
}
export interface NotebookPage {
  bg: Paper;
  stickers: PlacedSticker[];
}

/** Sticker size as a new one is stuck in, and how far it may lean. */
export const NEW_STICKER_W = 0.3;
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

/** Keeps the centre on the page and the size within limits; rounds for storage (3 places, whole degrees). */
export function clampPlacement<T extends Placement>(s: T): T {
  return {
    ...s,
    x: round3(clamp(s.x, 0, 1)),
    y: round3(clamp(s.y, 0, 1)),
    w: round3(clamp(s.w, NOTEBOOK.minW, NOTEBOOK.maxW)),
    r: Math.round(normalizeDeg(s.r)) || 0,
  };
}

/** Moved by a finger: dx, dy in pixels on a page `width` pixels wide. */
export function dragTo<T extends Placement>(start: T, dx: number, dy: number, width: number): T {
  return clampPlacement({ ...start, x: start.x + dx / width, y: start.y + dy / (width * PAGE_RATIO) });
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
export function pinch<T extends Placement>(start: T, a0: Point, b0: Point, a1: Point, b1: Point, width: number): T {
  const scale = dist(a1, b1) / dist(a0, b0);
  const turn = angle(a1, b1) - angle(a0, b0);
  const mx = (a1.x + b1.x - a0.x - b0.x) / 2;
  const my = (a1.y + b1.y - a0.y - b0.y) / 2;
  return clampPlacement({
    ...start,
    x: start.x + mx / width,
    y: start.y + my / (width * PAGE_RATIO),
    w: start.w * scale,
    r: snapDeg(start.r + turn),
  });
}

/**
 * The corner handle, one finger: from p0 to p1 around the sticker's centre
 * `c` (page pixels). Farther from the centre = bigger; around it = turned.
 */
export function handle<T extends Placement>(start: T, c: Point, p0: Point, p1: Point): T {
  return clampPlacement({
    ...start,
    w: start.w * (dist(c, p1) / dist(c, p0)),
    r: snapDeg(start.r + angle(c, p1) - angle(c, p0)),
  });
}

export type StepAction = 'left' | 'right' | 'up' | 'down' | 'smaller' | 'bigger' | 'rotate_left' | 'rotate_right';

/** One press of a button or key (the bar under a selected sticker, the keyboard). */
export function step<T extends Placement>(s: T, action: StepAction): T {
  switch (action) {
    case 'left':
      return clampPlacement({ ...s, x: s.x - MOVE_STEP });
    case 'right':
      return clampPlacement({ ...s, x: s.x + MOVE_STEP });
    case 'up':
      return clampPlacement({ ...s, y: s.y - MOVE_STEP / PAGE_RATIO });
    case 'down':
      return clampPlacement({ ...s, y: s.y + MOVE_STEP / PAGE_RATIO });
    case 'smaller':
      return clampPlacement({ ...s, w: s.w / SCALE_STEP });
    case 'bigger':
      return clampPlacement({ ...s, w: s.w * SCALE_STEP });
    case 'rotate_left':
      return clampPlacement({ ...s, r: s.r - ROTATE_STEP });
    case 'rotate_right':
      return clampPlacement({ ...s, r: s.r + ROTATE_STEP });
  }
}

/** A sticker just picked: in the middle of the page, leaning a little. `rng` in [0, 1). */
export function newSticker(item: string, rng: () => number = Math.random): PlacedSticker {
  return clampPlacement({ item, x: 0.5, y: 0.5, w: NEW_STICKER_W, r: (rng() * 2 - 1) * NEW_TILT });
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

/** A new page may follow a page that has something on it, up to the limit. */
export function canAddPage(pages: readonly NotebookPage[]): boolean {
  return pages.length < NOTEBOOK.pages && (pages[pages.length - 1]?.stickers.length ?? 0) > 0;
}

export function emptyPage(): NotebookPage {
  return { bg: { ...DEFAULT_PAPER }, stickers: [] };
}

const isPattern = (v: unknown): v is PaperPattern => (PAPER_PATTERNS as readonly unknown[]).includes(v);
const isColor = (v: unknown): v is PaperColor => (PAPER_COLORS as readonly unknown[]).includes(v);
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/**
 * Pages as stored anywhere (an older copy on the phone, the server) made safe
 * to show: a page without paper gets the default, unknown paper values fall
 * back, broken stickers are dropped and the limits hold. Always at least one page.
 */
export function normalizePages(raw: unknown): NotebookPage[] {
  const list = Array.isArray(raw) ? raw.slice(0, NOTEBOOK.pages) : [];
  let left: number = NOTEBOOK.total;
  const pages = list.map((p): NotebookPage => {
    const page = (p ?? {}) as { bg?: { p?: unknown; c?: unknown }; stickers?: unknown };
    const bg: Paper = { p: isPattern(page.bg?.p) ? page.bg.p : DEFAULT_PAPER.p, c: isColor(page.bg?.c) ? page.bg.c : DEFAULT_PAPER.c };
    const stickers = (Array.isArray(page.stickers) ? page.stickers : [])
      .filter((s): s is PlacedSticker => {
        const o = s as Partial<PlacedSticker> | null;
        return !!o && typeof o.item === 'string' && o.item.length > 0 && isNum(o.x) && isNum(o.y) && isNum(o.w) && isNum(o.r);
      })
      .slice(0, Math.min(NOTEBOOK.perPage, left))
      .map((s) => clampPlacement({ item: s.item, x: s.x, y: s.y, w: s.w, r: s.r }));
    left -= stickers.length;
    return { bg, stickers };
  });
  return pages.length ? pages : [emptyPage()];
}
