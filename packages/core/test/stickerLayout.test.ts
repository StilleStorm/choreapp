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
  GRID_H,
  NEW_STAMP_S,
  NEW_TEXT_S,
  STAMP_SIZE,
  TEXT_SIZE,
  asPlacement,
  cleanText,
  fromPlacement,
  inkFull,
  newStamp,
  newText,
  normalizePage,
} from '../src/stickerLayout.js';

const s = (over: Partial<PlacedSticker> = {}): PlacedSticker => ({ item: 'i1', x: 0.5, y: 0.5, w: 0.3, r: 0, ...over });
const page = (n: number): NotebookPage => ({ ...emptyPage(), stickers: Array.from({ length: n }, () => s()) });

describe('placement limits', () => {
  it('keeps more than half of it on the page, the size within limits, and rounds', () => {
    // A sticker: centre at least 0.4 w in from each edge (0.4 w of the width = 0.4 w/√2 of the height).
    expect(clampPlacement(s({ x: -0.2, y: 1.4, w: 2, r: 12.6 }))).toEqual(s({ x: 0.28, y: 0.802, w: NOTEBOOK.maxW, r: 13 }));
    expect(clampPlacement(s({ x: 0.123456, w: 0.01 }))).toEqual(s({ x: 0.123, w: NOTEBOOK.minW }));
    expect(clampPlacement(s({ x: 0, y: 0, w: 0.2 }))).toEqual(s({ x: 0.08, y: 0.057, w: 0.2 }));
    // Stamps and texts: a quarter of their size.
    expect(clampPlacement({ x: 0, y: 0, w: 0.2, r: 0 }, STAMP_SIZE)).toEqual({ x: 0.05, y: 0.035, w: 0.2, r: 0 });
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
  it('a page holds 30 stickers, the notebook 50 full pages', () => {
    expect(addBlocked([page(29)], 0)).toBeNull();
    expect(addBlocked([page(30)], 0)).toBe('page_full');
    const full = Array.from({ length: 49 }, () => page(30));
    expect(addBlocked([...full, page(29)], 49)).toBeNull();
    expect(addBlocked([...full, page(30)], 49)).toBe('notebook_full');
  });

  it('a new page only after a page with something on it (a sticker, a line, a stamp or a text), up to 50', () => {
    expect(canAddPage([emptyPage()])).toBe(false);
    expect(canAddPage([page(1)])).toBe(true);
    expect(canAddPage([{ ...emptyPage(), ink: [{ k: 'pen', c: 0, s: 0, p: [1, 1] }] }])).toBe(true);
    expect(canAddPage([{ ...emptyPage(), stamps: [{ k: 'star', x: 0.5, y: 0.5, s: 0.1, r: 0 }] }])).toBe(true);
    expect(canAddPage([{ ...emptyPage(), texts: [newText('Ala', 0.5, 0.5, 0)] }])).toBe(true);
    expect(canAddPage(Array.from({ length: 50 }, () => page(1)))).toBe(false);
  });

  it('a page is full of drawing at 200 lines or 3000 points', () => {
    const line = (n: number) => ({ k: 'pen' as const, c: 0, s: 0, p: Array.from({ length: n * 2 }, (_, i) => i) });
    expect(inkFull({ ...emptyPage(), ink: [line(10)] })).toBe(false);
    expect(inkFull({ ...emptyPage(), ink: Array.from({ length: NOTEBOOK.inkLines }, () => line(1)) })).toBe(true);
    expect(inkFull({ ...emptyPage(), ink: [line(NOTEBOOK.inkPoints)] })).toBe(true);
  });
});

describe('stamps and texts', () => {
  it('a stamp lands where tapped; a colour only when given', () => {
    expect(newStamp('star', 0.25, 1.2)).toEqual({ k: 'star', x: 0.25, y: 0.979, s: NEW_STAMP_S, r: 0 });
    expect(newStamp('heart', 0.5, 0.5, 3).c).toBe(3);
  });

  it('texts: trimmed, two lines at most, no control characters, 40 characters', () => {
    expect(cleanText('  Ala\tma\n\n kota \ni psa')).toBe('Alama\nkota');
    expect(cleanText('x'.repeat(60))).toHaveLength(NOTEBOOK.textLen);
    expect(newText(' Hej ', 0.3, 0.4, 2)).toEqual({ t: 'Hej', x: 0.3, y: 0.4, s: NEW_TEXT_S, r: 0, c: 2 });
  });

  it('stamps and texts use the shared gestures with their own size limits', () => {
    const t = newText('Hej', 0.5, 0.5, 0);
    const bigger = fromPlacement(t, step(asPlacement(t), 'bigger', TEXT_SIZE));
    expect(bigger.s).toBeGreaterThan(t.s);
    expect(bigger.t).toBe('Hej');
    expect(fromPlacement(t, clampPlacement({ ...asPlacement(t), w: 5 }, TEXT_SIZE)).s).toBe(TEXT_SIZE.max);
    const st = newStamp('star', 0.5, 0.5);
    expect(fromPlacement(st, clampPlacement({ ...asPlacement(st), w: 0 }, STAMP_SIZE)).s).toBe(STAMP_SIZE.min);
  });
});

describe('stored pages', () => {
  it('an older copy without paper, lines, stamps or texts gets the defaults', () => {
    expect(normalizePages([{ stickers: [s()] }])).toEqual([{ ...emptyPage(), stickers: [s()] }]);
    expect(normalizePage({ stickers: [s()] })).toEqual({ ...emptyPage(), stickers: [s()] });
  });

  it('unknown paper falls back, broken stickers go, limits hold, never zero pages', () => {
    const out = normalizePages([{ bg: { p: 'stars', c: 'mint' }, stickers: [s(), { item: 'x' }, null, s({ w: 5 })] }]);
    expect(out).toEqual([{ ...emptyPage(), bg: { p: 'lines', c: 'mint' }, stickers: [s(), s({ w: NOTEBOOK.maxW })] }]);
    expect(normalizePages(null)).toEqual([emptyPage()]);
    expect(normalizePages([])).toEqual([emptyPage()]);
    const many = normalizePages(Array.from({ length: 60 }, () => ({ stickers: Array.from({ length: 40 }, () => s()) })));
    expect(many).toHaveLength(NOTEBOOK.pages);
    expect(many[0]!.stickers).toHaveLength(NOTEBOOK.perPage);
    expect(many.reduce((n, p) => n + p.stickers.length, 0)).toBe(NOTEBOOK.total);
  });

  it('lines, stamps and texts are checked and kept within the grid and limits', () => {
    const page = normalizePage({
      ink: [
        { k: 'pen', c: 1, s: 2, p: [-5, 10.4, 2000, 3000] },
        { k: 'laser', c: 1, s: 0, p: [1, 1] },
        { k: 'felt', c: 12, s: 0, p: [1, 1] },
        { k: 'brush', c: 0, s: 1, p: [1, 1, 2, 2], w: [5, 500] },
        { k: 'brush', c: 0, s: 1, p: [1, 1, 2, 2], w: [5] },
        { k: 'pen', c: 0, s: 0, p: [] },
      ],
      stamps: [{ k: 'star', x: 2, y: 0.5, s: 0.01, r: 0 }, { k: 'Bad Id', x: 0.5, y: 0.5, s: 0.1, r: 0 }, { k: 'sun', x: 0.5, y: 0.5, s: 0.1, r: 0, c: 99 }],
      texts: [{ t: ' Hi ', x: 0.5, y: 0.5, s: 1, r: 400, c: 0 }, { t: '   ', x: 0.5, y: 0.5, s: 0.05, r: 0, c: 0 }],
    });
    expect(page.ink).toEqual([
      { k: 'pen', c: 1, s: 2, p: [0, 10, 1000, GRID_H] },
      { k: 'brush', c: 0, s: 1, p: [1, 1, 2, 2], w: [5, 120] },
      { k: 'brush', c: 0, s: 1, p: [1, 1, 2, 2] },
    ]);
    expect(page.stamps).toEqual([{ k: 'star', x: 0.988, y: 0.5, s: STAMP_SIZE.min, r: 0 }]);
    expect(page.texts).toEqual([{ t: 'Hi', x: 0.5, y: 0.5, s: TEXT_SIZE.max, r: 40, c: 0 }]);
    const crowded = normalizePage({ ink: Array.from({ length: 300 }, () => ({ k: 'pen', c: 0, s: 0, p: [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15] })) });
    expect(crowded.ink).toHaveLength(NOTEBOOK.inkLines);
    expect(normalizePage({ ink: Array.from({ length: 100 }, () => ({ k: 'pen', c: 0, s: 0, p: Array.from({ length: 100 }, () => 1) })) }).ink).toHaveLength(60);
  });
});
