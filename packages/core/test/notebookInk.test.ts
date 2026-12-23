import { describe, expect, it } from 'vitest';
import {
  TOOL_WIDTH,
  brushOutline,
  brushWidth,
  coveredBy,
  cutLine,
  finishLine,
  halfWidth,
  linesAt,
  rubOut,
  rubOutResult,
  rubbedBy,
  strokesTouch,
  pathOf,
  pointsLeft,
  simplifyIndexes,
  toGrid,
} from '../src/notebookInk.js';
import { GRID_H, NOTEBOOK, inkPoints, normalizePage, type InkLine } from '../src/stickerLayout.js';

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

describe('the eraser rubs out where it passes (1.0.31)', () => {
  const eraser = (p: number[], s = 1): InkLine => ({ k: 'eraser', c: 0, s, p });

  it('knows which earlier lines an eraser line touches, widths included, also between far points', () => {
    const pen = line([0, 0, 1000, 0]); // 7 wide
    // A straight swipe across, its two points far from the pen line: the segments still cross.
    expect(strokesTouch(eraser([500, -400, 500, 400]), pen)).toBe(true);
    // Just out of reach: half the eraser (17) + half the pen (3.5).
    expect(strokesTouch(eraser([0, 21, 1000, 21]), pen)).toBe(false);
    expect(strokesTouch(eraser([0, 20, 1000, 20]), pen)).toBe(true);
    // A tap (one point) is a dot.
    expect(strokesTouch(eraser([300, 10]), pen)).toBe(true);
    expect(strokesTouch(eraser([300, 30]), pen)).toBe(false);
  });

  it('rubs only lines drawn before it; eraser lines are never rubbed', () => {
    const a = line([0, 0, 100, 0]);
    const e1 = eraser([50, -50, 50, 50]);
    const b = line([0, 10, 100, 10]);
    const e2 = eraser([20, -50, 20, 50]);
    expect(rubbedBy([a, e1, b, e2])).toEqual([[e1, e2], null, [e2], null]);
    expect(rubbedBy([a, b])).toEqual([null, null]);
  });

  it('keeps an eraser line that rubs part of a line; the line stays whole underneath', () => {
    const a = line([0, 500, 1000, 500]);
    const e = eraser([500, 400, 500, 600]);
    expect(rubOut([a], e)).toEqual([a, e]);
  });

  it('nothing under the eraser: nothing changes (the same list, nothing stored)', () => {
    const lines = [line([0, 500, 1000, 500])];
    expect(rubOut(lines, eraser([500, 900, 600, 900]))).toBe(lines);
  });

  it('a line wholly under the eraser goes, and so does an eraser line with nothing left to rub', () => {
    const small = line([495, 500, 505, 500], { s: 0 });
    const long = line([0, 700, 1000, 700]);
    const first = eraser([495, 650, 495, 750]);
    expect(coveredBy(small, eraser([490, 500, 510, 500], 2))).toBe(true);
    expect(coveredBy(long, eraser([490, 700, 510, 700], 2))).toBe(false);
    // The small line goes; the eraser line is not kept (it rubs nothing else).
    expect(rubOut([small], eraser([490, 500, 510, 500], 2))).toEqual([]);
    // `first` rubbed only `long`; once `long` is gone, `first` goes too.
    const big = eraser([0, 700, 1000, 700], 2);
    expect(coveredBy(long, big)).toBe(true);
    expect(rubOut([long, first, small], big)).toEqual([small]);
  });

  it('a full page can always be rubbed out: over the limits, touched lines go whole', () => {
    const lines = Array.from({ length: NOTEBOOK.inkLines }, (_, i) => line([0, i * 7, 1000, i * 7]));
    const e = eraser([500, 0, 500, 30], 0);
    const out = rubOut(lines, e);
    expect(out.length).toBeLessThan(NOTEBOOK.inkLines);
    expect(out.some((l) => l.k === 'eraser')).toBe(false);
    expect(inkPoints(out)).toBeLessThanOrEqual(NOTEBOOK.inkPoints);
    // Lines out of its reach stay.
    expect(out).toContain(lines[NOTEBOOK.inkLines - 1]);
    // The screen is told: this result does not look like the eraser over the old lines.
    expect(rubOutResult(lines, e)).toEqual({ lines: out, whole: true });
  });

  it('rubOutResult: a partial or whole-line rub is not "whole" (the eraser over the old lines looks the same)', () => {
    const a = line([0, 500, 1000, 500]);
    const e = eraser([500, 400, 500, 600]);
    expect(rubOutResult([a], e)).toEqual({ lines: [a, e], whole: false });
    const small = line([495, 500, 505, 500], { s: 0 });
    expect(rubOutResult([small], eraser([490, 500, 510, 500], 2))).toEqual({ lines: [], whole: false });
    const lines = [a];
    expect(rubOutResult(lines, eraser([500, 900, 600, 900])).lines).toBe(lines);
  });

  it('eraser lines are lines of the page: kept by normalizePage and counted in the limits', () => {
    const page = normalizePage({ ink: [line([0, 0, 10, 10]), { k: 'eraser', c: 0, s: 2, p: [5, 5, 6, 6] }, { k: 'laser', c: 0, s: 0, p: [1, 1] }] });
    expect(page.ink.map((l) => l.k)).toEqual(['pen', 'eraser']);
    expect(pointsLeft(page.ink)).toBe(NOTEBOOK.inkPoints - 4);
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
