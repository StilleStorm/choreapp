import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PAPER,
  NOTEBOOK,
  PAGE_RATIO,
  addBlocked,
  canAddPage,
  clampPlacement,
  dragTo,
  emptyPage,
  handle,
  newSticker,
  normalizeDeg,
  normalizePages,
  pinch,
  snapDeg,
  step,
  type NotebookPage,
  type PlacedSticker,
} from '../src/stickerLayout.js';

const s = (over: Partial<PlacedSticker> = {}): PlacedSticker => ({ item: 'i1', x: 0.5, y: 0.5, w: 0.3, r: 0, ...over });
const page = (n: number): NotebookPage => ({ bg: { ...DEFAULT_PAPER }, stickers: Array.from({ length: n }, () => s()) });

describe('placement limits', () => {
  it('keeps the centre on the page, the size within limits, and rounds', () => {
    expect(clampPlacement(s({ x: -0.2, y: 1.4, w: 2, r: 12.6 }))).toEqual(s({ x: 0, y: 1, w: NOTEBOOK.maxW, r: 13 }));
    expect(clampPlacement(s({ x: 0.123456, w: 0.01 }))).toEqual(s({ x: 0.123, w: NOTEBOOK.minW }));
  });

  it('turns stay within (-180, 180] and never give -0', () => {
    expect(normalizeDeg(190)).toBe(-170);
    expect(normalizeDeg(-180)).toBe(180);
    expect(normalizeDeg(540)).toBe(180);
    expect(Object.is(clampPlacement(s({ r: -0.2 })).r, 0)).toBe(true);
  });

  it('snaps a nearly upright sticker', () => {
    expect(snapDeg(3.9)).toBe(0);
    expect(snapDeg(-4)).toBe(0);
    expect(snapDeg(5)).toBe(5);
    expect(snapDeg(362)).toBe(0);
  });
});

describe('gestures', () => {
  it('drag moves by pixels of a 1:√2 page', () => {
    const moved = dragTo(s(), 30, 60, 300);
    expect(moved.x).toBeCloseTo(0.6, 3);
    expect(moved.y).toBeCloseTo(0.5 + 60 / (300 * PAGE_RATIO), 3);
    expect(moved.item).toBe('i1');
  });

  it('pinch grows with the fingers, turns with them and follows their midpoint', () => {
    const a0 = { x: 100, y: 200 };
    const b0 = { x: 200, y: 200 };
    // Fingers twice as far apart, the line through them turned by 90°, midpoint 30px right.
    const out = pinch(s(), { x: 180, y: 100 }, { x: 180, y: 300 }, { x: 180, y: 100 }, { x: 180, y: 300 }, 300);
    expect(out).toEqual(s());
    const turned = pinch(s({ w: 0.2 }), a0, b0, { x: 180, y: 100 }, { x: 180, y: 300 }, 300);
    expect(turned.w).toBeCloseTo(0.4, 3);
    expect(turned.r).toBe(90);
    expect(turned.x).toBeCloseTo(0.6, 3);
  });

  it('pinch snaps to upright', () => {
    const out = pinch(s({ r: 10 }), { x: 0, y: 0 }, { x: 100, y: 0 }, { x: 0, y: 0 }, { x: 100, y: -12 }, 300);
    expect(out.r).toBe(0);
  });

  it('corner handle scales and turns around the centre', () => {
    const c = { x: 150, y: 150 };
    const out = handle(s({ w: 0.2 }), c, { x: 200, y: 150 }, { x: 150, y: 250 });
    expect(out.w).toBeCloseTo(0.4, 3);
    expect(out.r).toBe(90);
    expect(out.x).toBe(0.5);
  });

  it('steps for buttons and keys', () => {
    expect(step(s(), 'right').x).toBeCloseTo(0.52, 3);
    expect(step(s(), 'up').y).toBeLessThan(0.5);
    expect(step(s(), 'bigger').w).toBeGreaterThan(0.3);
    expect(step(s({ w: NOTEBOOK.minW }), 'smaller').w).toBe(NOTEBOOK.minW);
    expect(step(s({ r: 170 }), 'rotate_right').r).toBe(-175);
    expect(step(s(), 'rotate_left').r).toBe(-15);
  });

  it('a new sticker lies in the middle, leaning a little', () => {
    expect(newSticker('x', () => 0.5)).toEqual({ item: 'x', x: 0.5, y: 0.5, w: 0.3, r: 0 });
    expect(newSticker('x', () => 0).r).toBe(-8);
    expect(Math.abs(newSticker('x').r)).toBeLessThanOrEqual(8);
  });
});

describe('notebook limits', () => {
  it('a page holds 30, the notebook 200', () => {
    expect(addBlocked([page(29)], 0)).toBeNull();
    expect(addBlocked([page(30)], 0)).toBe('page_full');
    expect(addBlocked([...Array.from({ length: 6 }, () => page(29)), page(0)], 6)).toBeNull();
    expect(addBlocked([...Array.from({ length: 6 }, () => page(30)), page(20)], 6)).toBe('notebook_full');
  });

  it('a new page only after a page with something on it, up to 10', () => {
    expect(canAddPage([emptyPage()])).toBe(false);
    expect(canAddPage([page(1)])).toBe(true);
    expect(canAddPage(Array.from({ length: 10 }, () => page(1)))).toBe(false);
  });
});

describe('stored pages', () => {
  it('an older copy without paper gets the default', () => {
    expect(normalizePages([{ stickers: [s()] }])).toEqual([{ bg: DEFAULT_PAPER, stickers: [s()] }]);
  });

  it('unknown paper falls back, broken stickers go, limits hold, never zero pages', () => {
    const out = normalizePages([{ bg: { p: 'stars', c: 'mint' }, stickers: [s(), { item: 'x' }, null, s({ w: 5 })] }]);
    expect(out).toEqual([{ bg: { p: 'lines', c: 'mint' }, stickers: [s(), s({ w: NOTEBOOK.maxW })] }]);
    expect(normalizePages(null)).toEqual([emptyPage()]);
    expect(normalizePages([])).toEqual([emptyPage()]);
    const many = normalizePages(Array.from({ length: 12 }, () => ({ stickers: Array.from({ length: 40 }, () => s()) })));
    expect(many).toHaveLength(NOTEBOOK.pages);
    expect(many[0]!.stickers).toHaveLength(NOTEBOOK.perPage);
    expect(many.reduce((n, p) => n + p.stickers.length, 0)).toBe(NOTEBOOK.total);
  });
});
