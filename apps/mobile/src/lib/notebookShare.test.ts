import { afterEach, describe, expect, it, vi } from 'vitest';
import type { InkLine } from '@choreapp/core';
import { SHARE_FILE, SHARE_TYPE, SHARE_WIDTH, TEXT_LINE_HEIGHT, baselineFromMetrics, drawLines, lineBaselines, wrapText } from './notebookShare.js';

/** Every character is 10 px wide (code points, so an emoji counts once). */
const measure = (s: string) => Array.from(s).length * 10;

describe('notesik sharing: texts laid out like on the page', () => {
  it('keeps a short text on one line', () => {
    expect(wrapText('Hura!', 100, measure)).toEqual(['Hura!']);
  });

  it('keeps the child’s own line break', () => {
    expect(wrapText('Ala\nma kota', 100, measure)).toEqual(['Ala', 'ma kota']);
  });

  it('wraps between words at the width', () => {
    expect(wrapText('Wesołych Świąt i dużo śniegu', 120, measure)).toEqual(['Wesołych', 'Świąt i dużo', 'śniegu']);
  });

  it('cuts a word longer than the line, never inside an emoji', () => {
    expect(wrapText('abcdefghijkl', 50, measure)).toEqual(['abcde', 'fghij', 'kl']);
    expect(wrapText('😀😀😀😀😀😀😀', 30, measure)).toEqual(['😀😀😀', '😀😀😀', '😀']);
  });

  it('keeps Vietnamese letters whole', () => {
    expect(wrapText('Chúc mừng năm mới', 100, measure)).toEqual(['Chúc mừng', 'năm mới']);
  });

  it('makes a 1080 px JPEG in one reused cache file', () => {
    expect(SHARE_WIDTH).toBe(1080);
    expect(SHARE_FILE).toMatch(/^[a-z-]+\.jpg$/);
    expect(SHARE_TYPE).toBe('image/jpeg');
  });
});

describe('notesik sharing: texts at the height they have on the page', () => {
  it('puts one line’s baseline below the text’s centre by the measured amount', () => {
    expect(lineBaselines(1, 100, 0.3)).toEqual([30]);
    expect(lineBaselines(1, 100, 0)).toEqual([0]);
  });

  it('stacks two lines around the centre, one line height apart', () => {
    const [a, b] = lineBaselines(2, 100, 0.3);
    expect(a).toBeCloseTo(-0.5 * TEXT_LINE_HEIGHT * 100 + 30);
    expect(b).toBeCloseTo(0.5 * TEXT_LINE_HEIGHT * 100 + 30);
    expect(b! - a!).toBeCloseTo(TEXT_LINE_HEIGHT * 100);
  });

  it('places the baseline from font metrics like CSS (even split of the extra line height)', () => {
    // Line box 1.15 em; content ascent 0.9 em, descent 0.3 em: the baseline is 0.3 em below the middle.
    expect(baselineFromMetrics(90, 30, 100)).toBeCloseTo(0.3);
    // A tall font (Baloo 2-like ascent 1.16, descent 0.56) and a symmetric one.
    expect(baselineFromMetrics(116, 56, 100)).toBeCloseTo(0.3);
    expect(baselineFromMetrics(50, 50, 100)).toBe(0);
    expect(baselineFromMetrics(10, 5, 0)).toBe(0);
  });
});

describe('notesik sharing: the eraser (1.0.31)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('rubs out with destination-out, in order, so it takes only the lines drawn before it', () => {
    vi.stubGlobal(
      'Path2D',
      class {
        constructor(public d = '') {}
        arc() {}
        rect() {}
      },
    );
    const ops: string[] = [];
    let op = 'source-over';
    const ctx = {
      save() {},
      restore() {},
      scale() {},
      set globalCompositeOperation(v: string) {
        op = v;
      },
      get globalCompositeOperation() {
        return op;
      },
      stroke: (p: { d: string }) => ops.push(`stroke ${op} ${p.d}`),
      fill: () => ops.push(`fill ${op}`),
    } as unknown as CanvasRenderingContext2D;
    const lines: InkLine[] = [
      { k: 'pen', c: 0, s: 1, p: [0, 0, 10, 0] },
      { k: 'eraser', c: 0, s: 1, p: [5, -5, 5, 5] },
      { k: 'pen', c: 0, s: 1, p: [0, 2, 10, 2] },
      { k: 'eraser', c: 0, s: 0, p: [7, 7] },
    ];
    drawLines(ctx, lines, false, 1080, 1527);
    expect(ops).toEqual(['stroke source-over M0 0L10 0 ', 'stroke destination-out M5 -5L5 5 ', 'stroke source-over M0 2L10 2 ', 'fill destination-out']);
    expect(op).toBe('source-over');
  });
});
