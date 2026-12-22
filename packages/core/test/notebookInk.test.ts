import { describe, expect, it } from 'vitest';
import {
  TOOL_WIDTH,
  brushOutline,
  brushWidth,
  cutLine,
  finishLine,
  halfWidth,
  linesAt,
  pathOf,
  pointsLeft,
  simplifyIndexes,
  toGrid,
} from '../src/notebookInk.js';
import { GRID_H, NOTEBOOK, type InkLine } from '../src/stickerLayout.js';

const line = (p: number[], over: Partial<InkLine> = {}): InkLine => ({ k: 'pen', c: 0, s: 1, p, ...over });

describe('page grid', () => {
  it('maps page pixels to whole grid units and keeps them on the page', () => {
    expect(toGrid(150, 212, 300)).toEqual([500, 707]);
    expect(toGrid(-3, 9999, 300)).toEqual([0, GRID_H]);
    expect(GRID_H).toBe(1414);
  });
});

describe('simplifying', () => {
  it('a straight line keeps its ends only', () => {
    const p = Array.from({ length: 50 }, (_, i) => [i * 10, i * 5]).flat();
    expect(simplifyIndexes(p)).toEqual([0, 49]);
  });

  it('a corner stays; wobble under the tolerance goes', () => {
    const p = [0, 0, 50, 1, 100, 0, 100, 50, 100, 100];
    expect(simplifyIndexes(p, 1.5)).toEqual([0, 2, 4]);
    expect(simplifyIndexes(p, 0.5)).toEqual([0, 1, 2, 4]);
  });

  it('finishing drops repeated points and keeps brush widths in step', () => {
    const out = finishLine(line([0, 0, 0, 0, 10, 0, 20, 0, 20, 20], { k: 'brush', w: [5, 6, 7, 8, 9] }));
    expect(out.p).toEqual([0, 0, 20, 0, 20, 20]);
    expect(out.w).toEqual([5, 8, 9]);
    expect(finishLine(line([5, 5, 5, 5])).p).toEqual([5, 5]);
  });

  it('long scribbles shrink a lot (fewer points to store)', () => {
    const p: number[] = [];
    for (let i = 0; i < 400; i++) p.push(Math.round(500 + 300 * Math.cos(i / 40)), Math.round(700 + 300 * Math.sin(i / 40)));
    const out = finishLine(line(p));
    expect(out.p.length / 2).toBeLessThan(80);
    expect(out.p.slice(0, 2)).toEqual(p.slice(0, 2));
  });
});

describe('limits while drawing', () => {
  it('points left on a page and a line cut to fit', () => {
    expect(pointsLeft([line([1, 1, 2, 2])])).toBe(NOTEBOOK.inkPoints - 2);
    expect(pointsLeft(Array.from({ length: NOTEBOOK.inkLines }, () => line([1, 1])))).toBe(0);
    const cut = cutLine(line([1, 1, 2, 2, 3, 3], { w: [4, 5, 6] }), 2);
    expect(cut.p).toEqual([1, 1, 2, 2]);
    expect(cut.w).toEqual([4, 5]);
  });
});

describe('eraser', () => {
  it('takes whole lines the finger touches, counting the stroke width', () => {
    const lines = [line([0, 0, 100, 0]), line([0, 100, 100, 100], { k: 'marker', s: 2 }), line([500, 500])];
    expect(linesAt(lines, 50, 5, 2)).toEqual([0]); // the pen is 7 wide
    expect(linesAt(lines, 50, 6, 2)).toEqual([]);
    expect(linesAt(lines, 50, 80, 2)).toEqual([1]); // the marker is 48 wide
    expect(linesAt(lines, 50, 50, 2)).toEqual([]);
    expect(linesAt(lines, 505, 505, 4)).toEqual([2]);
    expect(halfWidth(line([0, 0], { k: 'brush', w: [10, 60] }))).toBe(30);
    expect(halfWidth(line([0, 0], { k: 'felt', s: 0 }))).toBe(TOOL_WIDTH.felt[0] / 2);
  });
});

describe('drawing on screen', () => {
  it('path data; a single point is a dot', () => {
    expect(pathOf([1, 2, 3, 4, 5, 6])).toBe('M1 2L3 4 5 6 ');
    expect(pathOf([7, 8])).toBe('M7 8h0');
    expect(pathOf([])).toBe('');
  });

  it('brush: slow is wide, fast is thin, never jumping', () => {
    expect(brushWidth(20, 0, 20)).toBeGreaterThan(20);
    expect(brushWidth(20, 3, 20)).toBeLessThan(20);
    expect(brushWidth(20, 3, 20)).toBeGreaterThan(9);
    const outline = brushOutline([0, 0, 100, 0], [10, 20]);
    expect(outline).toBe('M0 5L100 10L100 -10L0 -5Z');
    expect(brushOutline([0, 0], [10])).toBe('');
  });
});
