/**
 * Notesik drawing on screen: the palette (one for all tools, stamps and
 * texts) and how each tool looks. Stored lines keep only a colour index, so
 * the same line is drawn in a lighter shade on a dark page (the theme paper
 * of dark themes): every colour stays visible on every paper.
 */
import type { InkTool } from '@choreapp/core';

export interface InkColor {
  /** The name for screen readers: child_notebook.ink_<name>. */
  name: 'black' | 'grey' | 'brown' | 'red' | 'orange' | 'yellow' | 'lime' | 'green' | 'sky' | 'blue' | 'purple' | 'pink';
  light: string;
  dark: string;
}

/** Index = the stored colour. 0 is the ink of the page: near black on light paper, near white on dark. */
export const PALETTE: readonly InkColor[] = [
  { name: 'black', light: '#2b2b36', dark: '#f4f4f8' },
  { name: 'grey', light: '#80808e', dark: '#b4b4c2' },
  { name: 'brown', light: '#8d5a3b', dark: '#d2a37c' },
  { name: 'red', light: '#e0302c', dark: '#ff6b6b' },
  { name: 'orange', light: '#f27400', dark: '#ffa94d' },
  { name: 'yellow', light: '#f0b400', dark: '#ffd84d' },
  { name: 'lime', light: '#76b82a', dark: '#b2ec5d' },
  { name: 'green', light: '#1f9a4c', dark: '#5ad97a' },
  { name: 'sky', light: '#1aa4d8', dark: '#6ddcf5' },
  { name: 'blue', light: '#2f5fd0', dark: '#82aaff' },
  { name: 'purple', light: '#8e3fc0', dark: '#c9a3ff' },
  { name: 'pink', light: '#e0408a', dark: '#ff8cc6' },
];

export const colorOf = (c: number | undefined, dark: boolean): string => {
  const p = PALETTE[c ?? 0] ?? PALETTE[0]!;
  return dark ? p.dark : p.light;
};
/** The name of colour 0 follows the paper (black on light paper, white on dark). */
export const colorKey = (c: number, dark: boolean) => `child_notebook.ink_${c === 0 && dark ? 'white' : (PALETTE[c] ?? PALETTE[0]!).name}` as const;

/** Tools in the order of the tool row; the eraser comes last. */
export const DRAW_TOOLS: readonly InkTool[] = ['pen', 'felt', 'marker', 'crayon', 'brush', 'paint'];
export type DrawTool = InkTool | 'eraser';

/** Opacity of a whole line (overlapping lines of see-through tools get darker, like real ones). */
export const TOOL_OPACITY: Record<InkTool, number> = { pen: 1, felt: 1, marker: 0.45, crayon: 0.92, brush: 1, paint: 0.3 };

/**
 * Is this page dark? `theme` paper takes the theme's card colour; the pastel
 * papers are always light. Read once per paper change (not while drawing).
 */
export function isDarkBackground(el: Element | null): boolean {
  if (!el) return false;
  const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(getComputedStyle(el).backgroundColor);
  if (!m) return false;
  const [r, g, b] = [m[1], m[2], m[3]].map((v) => Number(v) / 255) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.45;
}

/** Grain of the crayon: dots in a small tile (fixed, so a line looks the same every time it is drawn). */
export const CRAYON_DOTS: readonly [number, number, number][] = [
  [1, 1, 0.9],
  [4.5, 2, 0.7],
  [7, 0.5, 0.8],
  [2.5, 4.5, 0.8],
  [6, 4, 1],
  [0.5, 7, 0.7],
  [4, 7, 0.9],
  [7.5, 7.5, 0.6],
];
export const CRAYON_TILE = 9;

/** User Timing marks for measuring on slow phones (no-ops where unsupported). */
export function perfMark(name: string): void {
  try {
    performance.mark(name);
  } catch {
    /* no User Timing */
  }
}
let measured = 0;
export function perfMeasure(name: string, start: string): void {
  try {
    performance.measure(name, start);
    // The timeline keeps every entry: drop old ones now and then (a long drawing session).
    if (++measured % 500 === 0) {
      performance.clearMeasures();
      performance.clearMarks();
    }
  } catch {
    /* start mark missing */
  }
}
