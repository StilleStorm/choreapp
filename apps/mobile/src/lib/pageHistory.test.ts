import { describe, expect, it } from 'vitest';
import { emptyPage, normalizePage, rubOut, type InkLine, type NotebookPage } from '@choreapp/core';
import { HISTORY, emptyHistory, record, redo, undo, type History } from './pageHistory.js';

/** A screen-like flow: every change goes through record, undo / redo replace the page. */
function screen(start: NotebookPage) {
  let page = start;
  let h: History<NotebookPage> = emptyHistory();
  return {
    get page() {
      return page;
    },
    get history() {
      return h;
    },
    change(next: NotebookPage) {
      h = record(h, page);
      page = next;
    },
    undo() {
      const r = undo(h, page);
      if (r) ({ page, history: h } = r);
      return !!r;
    },
    redo() {
      const r = redo(h, page);
      if (r) ({ page, history: h } = r);
      return !!r;
    },
  };
}

const pen: InkLine = { k: 'pen', c: 1, s: 1, p: [0, 500, 1000, 500] };
const eraser: InkLine = { k: 'eraser', c: 0, s: 1, p: [500, 400, 500, 600] };

describe('notesik undo / redo', () => {
  it('takes back and brings back every kind of change, in order', () => {
    const s = screen(emptyPage());
    const steps: NotebookPage[] = [s.page];
    const change = (f: (p: NotebookPage) => NotebookPage) => {
      s.change(f(s.page));
      steps.push(s.page);
    };
    change((p) => ({ ...p, ink: [...p.ink, pen] })); // a line
    change((p) => ({ ...p, ink: [...rubOut(p.ink, eraser)] })); // rubbing out
    change((p) => ({ ...p, stickers: [{ item: 'a', x: 0.5, y: 0.5, w: 0.3, r: 0 }] })); // a sticker
    change((p) => ({ ...p, stickers: p.stickers.map((x) => ({ ...x, x: 0.2, w: 0.4, r: 30 })) })); // moved, resized, turned
    change((p) => ({ ...p, stamps: [{ k: 'star', x: 0.5, y: 0.5, s: 0.1, r: 0, c: 2 }] })); // a stamp
    change((p) => ({ ...p, stamps: p.stamps.map((x) => ({ ...x, c: 5 })) })); // recoloured
    change((p) => ({ ...p, texts: [{ t: 'Hej', x: 0.5, y: 0.5, s: 0.07, r: 0, c: 0 }] })); // a text
    change((p) => ({ ...p, stickers: [] })); // taken off
    change((p) => ({ ...p, bg: { p: 'grid', c: 'mint' } })); // paper
    expect(s.page.ink).toEqual([pen, eraser]);
    for (let i = steps.length - 2; i >= 0; i--) {
      expect(s.undo()).toBe(true);
      expect(s.page).toBe(steps[i]);
    }
    expect(s.undo()).toBe(false);
    for (let i = 1; i < steps.length; i++) {
      expect(s.redo()).toBe(true);
      expect(s.page).toBe(steps[i]);
    }
    expect(s.redo()).toBe(false);
  });

  it('a new change after undo drops what could be redone', () => {
    const s = screen(emptyPage());
    s.change({ ...s.page, ink: [pen] });
    s.undo();
    expect(s.history.future.length).toBe(1);
    s.change({ ...s.page, ink: [{ ...pen, c: 4 }] });
    expect(s.history.future.length).toBe(0);
    expect(s.redo()).toBe(false);
  });

  it(`reaches ${HISTORY} changes back`, () => {
    const s = screen(normalizePage({}));
    for (let i = 0; i < HISTORY + 10; i++) s.change({ ...s.page, ink: [...s.page.ink, { ...pen, p: [i, i] }] });
    let n = 0;
    while (s.undo()) n++;
    expect(n).toBe(HISTORY);
    expect(s.page.ink.length).toBe(10);
  });
});
