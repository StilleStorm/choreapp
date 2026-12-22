/**
 * Undo / redo of the notesik page that is open: whole pages (replaced, never
 * changed in place), the newest last. Every change of the page goes through
 * `record` (lines, rubbing out, stickers, stamps and texts put, moved,
 * resized, turned, recoloured or taken off, the paper); a page turn starts a
 * new history.
 */
export interface History<P> {
  past: readonly P[];
  future: readonly P[];
}

/** How many changes back undo reaches. */
export const HISTORY = 60;

export const emptyHistory = <P>(): History<P> => ({ past: [], future: [] });

/** The page changes from `before`: it can be undone; what was undone can no longer be redone. */
export function record<P>(h: History<P>, before: P, max: number = HISTORY): History<P> {
  return { past: [...h.past.slice(-(max - 1)), before], future: [] };
}

/** One step back from `current`: the page to show and the new history (null: nothing to undo). */
export function undo<P>(h: History<P>, current: P): { page: P; history: History<P> } | null {
  const page = h.past[h.past.length - 1];
  if (page === undefined) return null;
  return { page, history: { past: h.past.slice(0, -1), future: [...h.future, current] } };
}

/** One undone step again (null: nothing to redo). */
export function redo<P>(h: History<P>, current: P): { page: P; history: History<P> } | null {
  const page = h.future[h.future.length - 1];
  if (page === undefined) return null;
  return { page, history: { past: [...h.past, current], future: h.future.slice(0, -1) } };
}
