/**
 * Sharing a notesik page (1.0.30, only when an adult allowed it): the page is
 * drawn into a JPEG on the phone (canvas, 1080 px wide) and handed to Android's
 * share sheet; the child picks the app. Nothing goes through our server.
 *
 * The image is only the page: paper, stickers, drawing, stamps and texts, plus
 * the app's name small in a corner. No name of the child or the family, no
 * date, no avatar.
 *
 * It is drawn the way the page looks on screen (NotebookPage, NotebookPaper,
 * NotebookInk): the same layers, colours, tool looks and white sticker edge;
 * colours that depend on the theme are read from the page on screen. Sticker
 * pictures are fetched as blobs (built-in art and signed files both answer
 * with CORS), so the canvas is never "tainted". Stamps are our own SVG, drawn
 * from data: URLs. Old WebViews (Chrome 88): no OffscreenCanvas, no
 * Web Share with files, so the native Share plugin is used.
 */
import {
  GRID_H,
  GRID_W,
  PAGE_RATIO,
  TOOL_WIDTH,
  brushOutline,
  isEraser,
  pathOf,
  type InkLine,
  type NoteText,
  type NotebookPage,
} from '@choreapp/core';
import type { ItemDto } from '@choreapp/shared';
import type { NotebookStamp } from './notebook-stamps/index.js';
import { CRAYON_DOTS, CRAYON_TILE, PALETTE, colorOf, paintLayers, perfMark, perfMeasure, toolOpacity } from './notebookDraw.js';

/** Width of the shared image in pixels (height 1:√2). */
export const SHARE_WIDTH = 1080;
/** The one file in the app's cache that each share overwrites (no copies pile up). */
export const SHARE_FILE = 'notesik-share.jpg';
/**
 * JPEG, not PNG: the WebView encodes on the main thread in one block, and a
 * PNG of a full page froze the screen for 1.5–3 s on a slow phone; messengers
 * recompress the picture anyway. The page has no see-through parts.
 */
export const SHARE_TYPE = 'image/jpeg';
export const SHARE_QUALITY = 0.9;
/** Line height of a text on the page (NotebookPage `.txt`), in ems. */
export const TEXT_LINE_HEIGHT = 1.15;

/** What the page looks like on screen in the current theme (read from the page element). */
export interface PageLook {
  /** CSS width of the page on screen: hairlines, holes and edges keep their on-screen proportions. */
  screenWidth: number;
  /** Colour of the paper. */
  paper: string;
  /** Colour and opacity of the paper's pattern (lines, grid, dots). */
  ink: string;
  inkOpacity: number;
  /** The theme's display font (texts). */
  font: string;
  /**
   * Where the page puts a text line's baseline: ems below the middle of the
   * line (measured on screen; NaN: not known, the canvas's font metrics are used).
   */
  baseline: number;
  /** Dark theme paper: drawings and texts in their lighter shades. */
  dark: boolean;
  /** The app's name, small in a corner (empty: none). */
  mark: string;
}

/** Reads the look of a NotebookPage element (`.nb-page`). */
export function lookOf(el: HTMLElement, dark: boolean, mark: string): PageLook {
  const paperEl = el.querySelector('.paper');
  const inkEl = el.querySelector('.paper .ink');
  const paper = paperEl ? getComputedStyle(paperEl) : null;
  const ink = inkEl ? getComputedStyle(inkEl) : null;
  return {
    screenWidth: el.clientWidth || 320,
    paper: paper?.backgroundColor || '#ffffff',
    ink: ink?.color || '#5d5d6e',
    inkOpacity: ink ? Number(ink.opacity) || 0 : 0.3,
    font: getComputedStyle(el).getPropertyValue('--font-display').trim() || 'sans-serif',
    baseline: baselineOf(el),
    dark,
    mark,
  };
}

/**
 * Measures where CSS puts the baseline of a text line on the page: a hidden
 * line in the texts' font and line height, with an empty inline block (it
 * sits on the baseline). Exactly the browser's own layout, with each theme's
 * font (and Vietnamese / Japanese stand-ins) and their metric overrides.
 */
function baselineOf(el: HTMLElement): number {
  const size = 200;
  const probe = document.createElement('div');
  probe.setAttribute('aria-hidden', 'true');
  probe.style.cssText =
    `position:absolute;left:0;top:0;margin:0;padding:0;border:0;visibility:hidden;pointer-events:none;white-space:nowrap;` +
    `font-family:var(--font-display);font-weight:700;font-size:${size}px;line-height:${TEXT_LINE_HEIGHT}`;
  probe.textContent = 'Hg';
  const mark = document.createElement('span');
  mark.style.cssText = 'display:inline-block;width:0;height:0;margin:0;padding:0;border:0';
  probe.appendChild(mark);
  el.appendChild(probe);
  try {
    const line = probe.offsetHeight;
    // The probe is the mark's offset parent (positioned): offsetTop is from the line's top.
    if (!(line > 0) || mark.offsetParent !== probe) return NaN;
    return (mark.offsetTop - line / 2) / size;
  } finally {
    probe.remove();
  }
}

/**
 * Baselines of a text's lines, from its centre (y down, in pixels): the lines
 * are stacked around the centre like the block on screen, and in each line
 * the baseline sits `baseline` ems below the line's middle.
 */
export function lineBaselines(lines: number, size: number, baseline: number, lineHeight = TEXT_LINE_HEIGHT): number[] {
  const lh = lineHeight * size;
  return Array.from({ length: lines }, (_, i) => (i - (lines - 1) / 2) * lh + baseline * size);
}

/**
 * The same from the font's metrics, when the page could not be measured: CSS
 * splits the line's extra height evenly above the ascent and below the
 * descent, so the baseline is (ascent − descent) / 2 below the middle.
 */
export function baselineFromMetrics(ascent: number, descent: number, size: number): number {
  return size > 0 ? (ascent - descent) / 2 / size : 0;
}

type Ctx = CanvasRenderingContext2D;

/** Lets the screen paint between the layers (the spinner keeps turning on slow phones). */
const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('image'));
    img.src = src;
  });
}

/**
 * The child's sticker pictures, by item id. Fetched as blobs and shown from
 * blob: URLs (same origin), so drawing them never taints the canvas; they
 * usually come from the HTTP cache. A picture that fails is left out.
 */
async function stickerImages(page: NotebookPage, items: ReadonlyMap<string, ItemDto>): Promise<{ images: Map<string, HTMLImageElement>; urls: string[] }> {
  const ids = [...new Set(page.stickers.map((s) => s.item))].filter((id) => !!items.get(id)?.imageUrl);
  const images = new Map<string, HTMLImageElement>();
  const urls: string[] = [];
  await Promise.all(
    ids.map(async (id) => {
      try {
        const res = await fetch(items.get(id)!.imageUrl!, { mode: 'cors', credentials: 'omit' });
        if (!res.ok) return;
        const url = URL.createObjectURL(await res.blob());
        urls.push(url);
        images.set(id, await loadImage(url));
      } catch {
        /* offline and not cached: the page is shared without it */
      }
    }),
  );
  return { images, urls };
}

/** Room around a stamp's 100 × 100 box: on screen the SVG overflows it (thick outlines). */
const STAMP_PAD = 10;

/** A stamp as an SVG image at the pixel size it is drawn (sharp, not a scaled bitmap). */
function stampImage(def: NotebookStamp, color: string | undefined, px: number): Promise<HTMLImageElement> {
  const size = Math.max(8, Math.round(px * (1 + (2 * STAMP_PAD) / 100)));
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-STAMP_PAD} ${-STAMP_PAD} ${100 + 2 * STAMP_PAD} ${100 + 2 * STAMP_PAD}" ` +
    `width="${size}" height="${size}"${color ? ` color="${color}"` : ''}>${def.svg}</svg>`;
  return loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
}

// --- paper -------------------------------------------------------------------------

function drawPaper(ctx: Ctx, page: NotebookPage, look: PageLook, W: number, H: number, f: number): void {
  // Opaque underneath (a JPEG has no see-through parts), then the paper.
  ctx.fillStyle = look.dark ? '#000000' : '#ffffff';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = look.paper;
  ctx.fillRect(0, 0, W, H);
  const lw = Math.max(1, Math.round(f));
  ctx.save();
  ctx.globalAlpha = look.inkOpacity;
  ctx.fillStyle = look.ink;
  if (page.bg.p === 'lines') {
    // Lines start below the binding: the pattern's box is the lower 91% of the page.
    const top = 0.09 * H;
    const th = 0.042 * (H - top);
    for (let y = top + th; y <= H + 0.5; y += th) ctx.fillRect(0, y - lw, W, lw);
    // The red margin line of a school notebook.
    ctx.fillStyle = '#d9475a';
    ctx.fillRect(0.11 * W, 0, lw, H);
  } else if (page.bg.p === 'grid') {
    const tw = 0.0625 * W;
    const th = 0.0442 * H;
    for (let x = tw; x <= W + 0.5; x += tw) ctx.fillRect(x - lw, 0, lw, H);
    for (let y = th; y <= H + 0.5; y += th) ctx.fillRect(0, y - lw, W, lw);
  } else if (page.bg.p === 'dots') {
    const tw = 0.0625 * W;
    const th = 0.0442 * H;
    const r = 1.65 * f;
    ctx.beginPath();
    for (let y = th / 2; y < H; y += th) {
      for (let x = tw / 2; x < W; x += tw) {
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, Math.PI * 2);
      }
    }
    ctx.fill();
  }
  ctx.restore();

  // Binding holes along the top (as NotebookPage's ::after: whole 12 px holes, spread evenly;
  // on dark paper deeper, with a light rim, so they show).
  const [hole, rim] = look.dark ? ['rgba(0,0,0,0.7)', 'rgba(255,255,255,0.32)'] : ['rgba(0,0,0,0.42)', 'rgba(0,0,0,0.12)'];
  const sw = look.screenWidth;
  const span = 0.92 * sw;
  const n = Math.floor(span / 12);
  const gap = n > 1 ? (span - n * 12) / (n - 1) : 0;
  for (let i = 0; i < n; i++) {
    const cx = (0.04 * sw + i * (12 + gap) + 6) * f;
    const cy = (7 + 6) * f;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 6 * f);
    g.addColorStop(0, hole);
    g.addColorStop(4 / 6, hole);
    g.addColorStop(4.5 / 6, rim);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - 6 * f, cy - 6 * f, 12 * f, 12 * f);
  }
}

// --- things placed on the page ----------------------------------------------------------

/**
 * Sets the theme font; a family list the canvas does not take would leave
 * the old 10 px font, so the size is set with a plain family first.
 */
function setFont(ctx: Ctx, size: number, family: string): void {
  ctx.font = `700 ${size}px sans-serif`;
  ctx.font = `700 ${size}px ${family}`;
}

/** Moves the context to a thing's centre, turned like on screen. */
function place(ctx: Ctx, x: number, y: number, r: number): void {
  ctx.translate(x, y);
  if (r) ctx.rotate((r * Math.PI) / 180);
}

/** The die-cut white edge (and for stickers the soft shadow), as on screen, in output pixels. */
const edge = (f: number) => `drop-shadow(0 0 ${f}px #fff) drop-shadow(0 0 ${f}px #fff)`;

/**
 * The picture with its filter (white edge, shadow) on a small canvas of its own, `pad` pixels round it.
 * A filter set on the big page canvas was paid for over the whole page on every draw: ~0.6 s per sticker
 * on Złomek (QA 22.12). Drawn here once per picture and size, it costs the sticker's own area.
 */
function edged(img: CanvasImageSource, dw: number, dh: number, filter: string, pad: number): HTMLCanvasElement | null {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(dw + 2 * pad));
  c.height = Math.max(1, Math.ceil(dh + 2 * pad));
  const x = c.getContext('2d');
  if (!x) return null;
  x.filter = filter;
  x.drawImage(img, pad, pad, dw, dh);
  return c;
}

function drawStickers(ctx: Ctx, page: NotebookPage, images: Map<string, HTMLImageElement>, W: number, H: number, f: number): void {
  const filter = `${edge(f)} drop-shadow(0 ${2 * f}px ${2 * f}px rgba(0,0,0,0.35))`;
  const pad = Math.ceil(8 * f + 2);
  const cache = new Map<string, HTMLCanvasElement | null>();
  for (const s of page.stickers) {
    const img = images.get(s.item);
    if (!img) continue;
    const box = s.w * W;
    // object-fit: contain in a square box (an SVG without a size counts as square).
    const a = img.naturalWidth > 0 && img.naturalHeight > 0 ? img.naturalWidth / img.naturalHeight : 1;
    const dw = a >= 1 ? box : box * a;
    const dh = a >= 1 ? box / a : box;
    const key = `${s.item}|${Math.round(dw)}x${Math.round(dh)}`;
    if (!cache.has(key)) cache.set(key, edged(img, dw, dh, filter, pad));
    const pic = cache.get(key);
    ctx.save();
    place(ctx, s.x * W, s.y * H, s.r);
    if (pic) ctx.drawImage(pic, -dw / 2 - pad, -dh / 2 - pad);
    else {
      ctx.filter = filter;
      ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
    }
    ctx.restore();
  }
}

/** The crayon's grain for one colour: the same dot tile as on screen, drawn at twice the size for sharpness. */
function crayonPattern(ctx: Ctx, color: string): CanvasPattern | string {
  const q = 2;
  const tile = document.createElement('canvas');
  tile.width = tile.height = CRAYON_TILE * q;
  const t = tile.getContext('2d');
  if (!t) return color;
  t.scale(q, q);
  t.fillStyle = color;
  t.globalAlpha = 0.55;
  t.fillRect(0, 0, CRAYON_TILE, CRAYON_TILE);
  t.globalAlpha = 1;
  t.beginPath();
  for (const [x, y, r] of CRAYON_DOTS) {
    t.moveTo(x + r, y);
    t.arc(x, y, r, 0, Math.PI * 2);
  }
  t.fill();
  const pattern = ctx.createPattern(tile, 'repeat');
  if (!pattern) return color;
  if (typeof pattern.setTransform === 'function' && typeof DOMMatrix === 'function') pattern.setTransform(new DOMMatrix([1 / q, 0, 0, 1 / q, 0, 0]));
  return pattern;
}

/** A single point (a tap): the dot a round or square line end makes. */
function dotPath(x: number, y: number, w: number, square: boolean): Path2D {
  const p = new Path2D();
  if (square) p.rect(x - w / 2, y - w / 2, w, w);
  else p.arc(x, y, w / 2, 0, Math.PI * 2);
  return p;
}

/**
 * The drawing, in the page grid (1000 × 1414) stretched over the image, as
 * NotebookInk draws it. With eraser lines (1.0.31) the drawing is made on a
 * layer of its own first, where each eraser line rubs out (destination-out)
 * the lines drawn before it, the paper and stickers under it untouched.
 */
function drawInk(ctx: Ctx, lines: readonly InkLine[], dark: boolean, W: number, H: number): void {
  if (lines.some(isEraser)) {
    const layer = document.createElement('canvas');
    layer.width = W;
    layer.height = H;
    const lctx = layer.getContext('2d');
    if (lctx) {
      drawLines(lctx, lines, dark, W, H);
      ctx.drawImage(layer, 0, 0);
      layer.width = layer.height = 0;
      return;
    }
  }
  drawLines(ctx, lines, dark, W, H);
}

/** The lines in order on one canvas (exported for tests). */
export function drawLines(ctx: Ctx, lines: readonly InkLine[], dark: boolean, W: number, H: number): void {
  const crayons = new Map<number, CanvasPattern | string>();
  const crayon = (c: number) => {
    let p = crayons.get(c);
    if (!p) crayons.set(c, (p = crayonPattern(ctx, colorOf(c, dark))));
    return p;
  };
  ctx.save();
  ctx.scale(W / GRID_W, H / GRID_H);
  ctx.lineJoin = 'round';
  for (const l of lines) {
    const n = l.p.length;
    if (n < 2) continue;
    const color = colorOf(l.c, dark);
    const width = TOOL_WIDTH[l.k][l.s] ?? 10;
    const x0 = l.p[0]!;
    const y0 = l.p[1]!;
    if (l.k === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.globalAlpha = 1;
      ctx.fillStyle = ctx.strokeStyle = '#000';
      if (n < 4) ctx.fill(dotPath(x0, y0, width, false));
      else {
        ctx.lineWidth = width;
        ctx.lineCap = 'round';
        ctx.stroke(new Path2D(pathOf(l.p)));
      }
      ctx.globalCompositeOperation = 'source-over';
      continue;
    }
    if (l.k === 'brush') {
      const w = l.w && l.w.length * 2 === n ? l.w : l.p.filter((_, i) => i % 2 === 0).map(() => width);
      ctx.globalAlpha = 1;
      ctx.fillStyle = color;
      if (n >= 4) ctx.fill(new Path2D(brushOutline(l.p, w)));
      ctx.fill(dotPath(x0, y0, w[0] ?? 10, false));
      if (n >= 4) ctx.fill(dotPath(l.p[n - 2]!, l.p[n - 1]!, w[w.length - 1] ?? 10, false));
      continue;
    }
    // Paint: two see-through strokes, a wide one and a narrower one on top.
    const strokes: [number, number][] = l.k === 'paint' ? paintLayers(dark).map(([f, o]) => [width * f, o]) : [[width, toolOpacity(l.k, dark)]];
    const square = l.k === 'marker';
    const style = l.k === 'crayon' ? crayon(l.c) : color;
    for (const [w, alpha] of strokes) {
      ctx.globalAlpha = alpha;
      if (n < 4) {
        ctx.fillStyle = style;
        ctx.fill(dotPath(x0, y0, w, square));
      } else {
        ctx.strokeStyle = style;
        ctx.lineWidth = w;
        ctx.lineCap = square ? 'square' : 'round';
        ctx.stroke(new Path2D(pathOf(l.p)));
      }
    }
  }
  ctx.restore();
}

async function drawStamps(
  ctx: Ctx,
  page: NotebookPage,
  stamps: ReadonlyMap<string, NotebookStamp>,
  W: number,
  H: number,
  f: number,
): Promise<void> {
  // One picture per stamp, colour and size (the same stamp is often put many times).
  const cache = new Map<string, Promise<HTMLImageElement | null>>();
  const imageOf = (def: NotebookStamp, color: string | undefined, px: number) => {
    const key = `${def.id}|${color ?? ''}|${Math.round(px)}`;
    let p = cache.get(key);
    if (!p) cache.set(key, (p = stampImage(def, color, px).catch(() => null)));
    return p;
  };
  const list = page.stamps.map((s) => {
    const def = stamps.get(s.k);
    // Stamps are always drawn in their light-paper colours, as on screen.
    return def ? { s, img: imageOf(def, def.tint ? colorOf(s.c, false) : undefined, s.s * W) } : null;
  });
  const ready = await Promise.all(list.map((x) => (x ? x.img : Promise.resolve(null))));
  const filter = edge(f);
  const pad = Math.ceil(4 * f + 2);
  const edgedOf = new Map<HTMLImageElement, Map<number, HTMLCanvasElement | null>>();
  list.forEach((x, i) => {
    const img = ready[i];
    if (!x || !img) return;
    const box = x.s.s * W;
    const full = box * (1 + (2 * STAMP_PAD) / 100);
    let sizes = edgedOf.get(img);
    if (!sizes) edgedOf.set(img, (sizes = new Map()));
    const k = Math.round(full);
    if (!sizes.has(k)) sizes.set(k, edged(img, full, full, filter, pad));
    const pic = sizes.get(k);
    ctx.save();
    place(ctx, x.s.x * W, x.s.y * H, x.s.r);
    if (pic) ctx.drawImage(pic, -full / 2 - pad, -full / 2 - pad);
    else {
      ctx.filter = filter;
      ctx.drawImage(img, -full / 2, -full / 2, full, full);
    }
    ctx.restore();
  });
}

/**
 * Lines of a text as the page lays it out: the text's own line breaks, then
 * wrapping at 90% of the page width, inside a word if it has to
 * (overflow-wrap: anywhere).
 */
export function wrapText(text: string, maxWidth: number, measure: (s: string) => number): string[] {
  const out: string[] = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(/(\s+)/)) {
      if (!word) continue;
      const next = line + word;
      if (measure(next) <= maxWidth || !line.trim()) {
        line = next;
      } else {
        out.push(line.trimEnd());
        line = word.trimStart();
      }
      // A single word longer than the line: cut it (between characters, never inside an emoji's pair).
      while (measure(line) > maxWidth && Array.from(line).length > 1) {
        const chars = Array.from(line);
        let cut = chars.length - 1;
        while (cut > 1 && measure(chars.slice(0, cut).join('')) > maxWidth) cut--;
        out.push(chars.slice(0, cut).join(''));
        line = chars.slice(cut).join('');
      }
    }
    out.push(line.trimEnd());
  }
  return out;
}

/** Baseline (ems below a line's middle) from the canvas's metrics of the current font. */
function metricsBaseline(ctx: Ctx, size: number): number {
  const m = ctx.measureText('Hg') as TextMetrics & { fontBoundingBoxAscent?: number; fontBoundingBoxDescent?: number };
  if (m.fontBoundingBoxAscent !== undefined && m.fontBoundingBoxDescent !== undefined) return baselineFromMetrics(m.fontBoundingBoxAscent, m.fontBoundingBoxDescent, size);
  // No font metrics: centre the capitals' height on the line's middle.
  const h = ctx.measureText('H') as TextMetrics & { actualBoundingBoxAscent?: number };
  return h.actualBoundingBoxAscent ? h.actualBoundingBoxAscent / 2 / size : 0.35;
}

function drawTexts(ctx: Ctx, texts: readonly NoteText[], look: PageLook, W: number, H: number): void {
  for (const s of texts) {
    const size = s.s * W;
    ctx.save();
    setFont(ctx, size, look.font);
    const lines = wrapText(s.t, 0.9 * W, (x) => ctx.measureText(x).width);
    const ys = lineBaselines(lines.length, size, Number.isFinite(look.baseline) ? look.baseline : metricsBaseline(ctx, size));
    place(ctx, s.x * W, s.y * H, s.r);
    ctx.fillStyle = colorOf(s.c, look.dark);
    ctx.textAlign = 'center';
    // Alphabetic, placed where CSS puts the baseline ('middle' sat lower than on screen).
    ctx.textBaseline = 'alphabetic';
    lines.forEach((line, i) => ctx.fillText(line, 0, ys[i]!));
    ctx.restore();
  }
}

/** The app's name, small and faint in the lower right corner. */
function drawMark(ctx: Ctx, look: PageLook, W: number, H: number): void {
  if (!look.mark) return;
  const size = Math.round(0.024 * W);
  ctx.save();
  setFont(ctx, size, look.font);
  ctx.fillStyle = look.dark ? PALETTE[0]!.dark : PALETTE[0]!.light;
  ctx.globalAlpha = 0.4;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(look.mark, W - 0.03 * W, H - 0.022 * W);
  ctx.restore();
}

/** Makes sure the theme font has the glyphs of the texts (e.g. Vietnamese) before drawing. */
async function fontsReady(page: NotebookPage, look: PageLook, W: number): Promise<void> {
  const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
  if (!fonts?.load) return;
  const sample = page.texts.map((s) => s.t).join(' ') + look.mark;
  if (!sample.trim()) return;
  try {
    await fonts.load(`700 ${Math.round(0.07 * W)}px ${look.font}`, sample);
  } catch {
    /* the fallback font draws them */
  }
}

/** Draws a page into a new canvas (SHARE_WIDTH wide). */
export async function renderPage(
  page: NotebookPage,
  look: PageLook,
  items: ReadonlyMap<string, ItemDto>,
  stamps: ReadonlyMap<string, NotebookStamp>,
): Promise<HTMLCanvasElement> {
  const W = SHARE_WIDTH;
  const H = Math.round(W * PAGE_RATIO);
  /** Output pixels per CSS pixel of the page on screen. */
  const f = W / Math.max(1, look.screenWidth);
  const [{ images, urls }] = await Promise.all([stickerImages(page, items), fontsReady(page, look, W)]);
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('canvas');
  try {
    // Layers bottom to top, as on screen: paper, stickers, drawing, stamps, texts.
    drawPaper(ctx, page, look, W, H, f);
    drawStickers(ctx, page, images, W, H, f);
    await nextFrame();
    drawInk(ctx, page.ink, look.dark, W, H);
    await nextFrame();
    await drawStamps(ctx, page, stamps, W, H, f);
    drawTexts(ctx, page.texts, look, W, H);
    drawMark(ctx, look, W, H);
  } finally {
    for (const u of urls) URL.revokeObjectURL(u);
  }
  return canvas;
}

/**
 * The canvas as a JPEG; the canvas memory is freed. Chrome 88's WebView
 * encodes on the main thread, which is why it is a JPEG (see SHARE_TYPE).
 */
export function toImage(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => {
        canvas.width = canvas.height = 0;
        if (blob) resolve(blob);
        else reject(new Error('image'));
      },
      SHARE_TYPE,
      SHARE_QUALITY,
    ),
  );
}

function base64Of(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).replace(/^data:[^,]*,/, ''));
    r.onerror = () => reject(r.error ?? new Error('read'));
    r.readAsDataURL(blob);
  });
}

/**
 * Hands the picture to the system share sheet. On the phone: one file in the
 * app's cache (overwritten by the next share, so no copies pile up) and the
 * Share plugin (the WebView has no Web Share with files). In a browser: Web
 * Share if it takes files, else a download. Returns false when the child
 * closed the sheet without sharing.
 */
export async function shareImage(blob: Blob, dialogTitle: string): Promise<boolean> {
  const { Capacitor } = await import('@capacitor/core');
  if (Capacitor.isNativePlatform()) {
    const [{ Filesystem, Directory }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')]);
    const { uri } = await Filesystem.writeFile({ path: SHARE_FILE, data: await base64Of(blob), directory: Directory.Cache });
    try {
      await Share.share({ files: [uri], dialogTitle });
      return true;
    } catch (e) {
      if (/cancel/i.test(String((e as Error)?.message ?? e))) return false;
      throw e;
    }
  }
  const file = new File([blob], SHARE_FILE, { type: SHARE_TYPE });
  const nav = navigator as Navigator & { canShare?: (d: { files: File[] }) => boolean };
  if (nav.share && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file] } as ShareData);
      return true;
    } catch (e) {
      if ((e as DOMException)?.name === 'AbortError') return false;
      throw e;
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = SHARE_FILE;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  return true;
}

/** Renders and shares one page; timed with User Timing (nb:share-render → nb:share-image, nb:share-sheet). */
export async function sharePage(
  page: NotebookPage,
  look: PageLook,
  items: ReadonlyMap<string, ItemDto>,
  stamps: ReadonlyMap<string, NotebookStamp>,
  dialogTitle: string,
): Promise<boolean> {
  perfMark('nb:share-render');
  const image = await toImage(await renderPage(page, look, items, stamps));
  perfMeasure('nb:share-image', 'nb:share-render');
  const shared = await shareImage(image, dialogTitle);
  perfMeasure('nb:share-sheet', 'nb:share-render');
  return shared;
}
