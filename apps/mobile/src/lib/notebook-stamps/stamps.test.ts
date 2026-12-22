import { describe, expect, it } from 'vitest';
import { NOTEBOOK_STAMPS, STAMP_CATS } from './index.js';

// The tests run in plain Node (no DOM), so the markup is checked by a small
// strict XML reader: balanced tags, known SVG elements and attributes only.
const ELEMENTS = new Set(['g', 'path', 'circle', 'ellipse', 'rect']);
const ATTRS = new Set([
  'd', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'width', 'height', 'transform', 'fill', 'fill-opacity', 'opacity',
  'stroke', 'stroke-width', 'stroke-linejoin', 'stroke-linecap', 'stroke-opacity', 'stroke-dasharray',
]);

function parse(svg: string): string[] {
  const errors: string[] = [];
  const stack: string[] = [];
  const tag = /<(\/?)([a-z]+)((?:\s+[a-z-]+="[^"<>]*")*)\s*(\/?)>/gy;
  let pos = 0;
  while (pos < svg.length) {
    tag.lastIndex = pos;
    const m = tag.exec(svg);
    if (!m) {
      errors.push(`unexpected text at ${pos}: ${svg.slice(pos, pos + 30)}`);
      break;
    }
    const [, close, name, attrs, self] = m;
    if (!ELEMENTS.has(name)) errors.push(`element <${name}>`);
    for (const [, key] of attrs.matchAll(/\s+([a-z-]+)="/g)) if (!ATTRS.has(key)) errors.push(`attribute ${key} on <${name}>`);
    if (close) {
      if (stack.pop() !== name) errors.push(`unbalanced </${name}>`);
    } else if (!self) stack.push(name);
    pos = tag.lastIndex;
  }
  if (stack.length) errors.push(`unclosed <${stack.join('>, <')}>`);
  return errors;
}

describe('notebook stamps', () => {
  it('have unique, well-formed ids and known categories', () => {
    const ids = NOTEBOOK_STAMPS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of NOTEBOOK_STAMPS) {
      expect(s.id).toMatch(/^[a-z0-9-]{1,24}$/);
      expect(STAMP_CATS).toContain(s.cat);
    }
  });

  it('fill every category, in tab order', () => {
    for (const cat of STAMP_CATS) expect(NOTEBOOK_STAMPS.some((s) => s.cat === cat)).toBe(true);
    // A category's stamps sit together (the first one is the tab icon).
    const order = NOTEBOOK_STAMPS.map((s) => s.cat).filter((c, i, a) => a[i - 1] !== c);
    expect(order).toEqual(STAMP_CATS);
  });

  it('parse as plain SVG shapes: no text, filters, ids, links or scripts', () => {
    for (const s of NOTEBOOK_STAMPS) {
      expect(parse(s.svg), s.id).toEqual([]);
      expect(s.svg, s.id).not.toMatch(/<svg|url\(|href|\bid=|<text|<filter|<script|<image|style=|\son[a-z]+=/i);
      expect(s.svg, s.id).not.toMatch(/\d\.\d\d/); // coordinates kept to one decimal
    }
  });

  it('paint tint stamps with currentColor, the others with fixed colours', () => {
    const tinted = NOTEBOOK_STAMPS.filter((s) => s.tint);
    expect(tinted.length).toBeGreaterThan(0);
    for (const s of NOTEBOOK_STAMPS) expect(s.svg.includes('currentColor'), s.id).toBe(!!s.tint);
  });

  it('stay small', () => {
    const bytes = NOTEBOOK_STAMPS.reduce((n, s) => n + new TextEncoder().encode(s.svg).length, 0);
    expect(bytes).toBeLessThanOrEqual(60 * 1024);
  });
});
