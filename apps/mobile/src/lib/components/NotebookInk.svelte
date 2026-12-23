<script lang="ts">
  /**
   * Notesik drawing layer: the page's finished lines on one canvas (page grid
   * 1000 × 1414 stretched over the page, at the screen's pixel density), and
   * the line being drawn in an SVG on its own compositing layer. While a
   * finger draws, only that one path changes (set straight on the element by
   * the page, once per frame), so the finished lines are not painted again.
   * The canvas is drawn by the same code as the shared picture
   * (notebookInkCanvas). A new line is drawn on top of what is there; only
   * other changes (undo, a page turn, the paper going dark) draw it all again.
   * No SVG filters (too slow on old phones): see-through tools use opacity,
   * the crayon a small dot pattern, the brush a filled outline. On dark paper
   * the highlighter and paints cover more (see `toolOpacity`).
   *
   * The eraser (1.0.31) rubs out where it passes: an eraser line is drawn with
   * destination-out, so it takes the lines drawn before it. While the finger
   * rubs, each frame rubs out only the new piece of the line, straight on the
   * canvas (nothing else is painted again). When the finger is lifted the
   * canvas goes back to how it was and the finished (simplified) eraser line
   * rubs it out, which is exactly what drawing the new page would give.
   */
  import { GRID_H, GRID_W, TOOL_WIDTH, type InkLine, type InkTool } from '@choreapp/core';
  import { onDestroy } from 'svelte';
  import { CRAYON_DOTS, CRAYON_TILE, PALETTE, colorOf, livePaintOpacity, toolOpacity } from '../notebookDraw.js';
  import { dotPath, drawLine, drawLines } from '../notebookInkCanvas.js';

  let { lines, dark, uid }: { lines: readonly InkLine[]; dark: boolean; /** Unique per page on screen (pattern ids). */ uid: string } = $props();

  let live = $state<SVGPathElement | null>(null);
  let canvas = $state<HTMLCanvasElement | null>(null);
  const viewBox = `0 0 ${GRID_W} ${GRID_H}`;
  /** The biggest canvas side in pixels (memory on old phones; a page is never wider on a phone). */
  const MAX_PX = 2400;

  let ctx: CanvasRenderingContext2D | null = null;
  /** Canvas size in pixels; bumped when it changes (the drawing is drawn again). */
  let px = $state({ w: 0, h: 0 });
  /** The lines the canvas shows, and in which colours (null: nothing drawn yet). */
  let drawn: readonly InkLine[] | null = null;
  let drawnDark = false;

  // --- the canvas follows the page's size ------------------------------------------
  $effect(() => {
    const c = canvas;
    if (!c) return;
    let last = '';
    const fit = () => {
      const dpr = Math.max(1, globalThis.devicePixelRatio || 1);
      const f = Math.min(dpr, MAX_PX / Math.max(1, c.clientWidth, c.clientHeight));
      const w = Math.round(c.clientWidth * f);
      const h = Math.round(c.clientHeight * f);
      if (`${w}x${h}` === last) return;
      last = `${w}x${h}`;
      px = { w, h };
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(c);
    return () => ro.disconnect();
  });

  const same = (a: readonly InkLine[], b: readonly InkLine[]) => a.length === b.length && a.every((l, i) => l === b[i]);
  /** `b` is `a` with lines added at the end. */
  const grows = (a: readonly InkLine[], b: readonly InkLine[]) => b.length > a.length && a.every((l, i) => l === b[i]);

  function inGrid(c: CanvasRenderingContext2D, fn: () => void) {
    c.save();
    c.scale(px.w / GRID_W, px.h / GRID_H);
    c.lineJoin = 'round';
    fn();
    c.restore();
  }

  // --- the finished lines ---------------------------------------------------------
  $effect(() => {
    const ls = lines;
    const dk = dark;
    const { w, h } = px;
    const c = canvas;
    if (!c || !w || !h) return;
    if (c.width !== w || c.height !== h) {
      c.width = w;
      c.height = h;
      ctx = c.getContext('2d');
      drawn = null;
    }
    if (!ctx) return;
    if (drawn && dk === drawnDark) {
      if (same(drawn, ls)) return;
      if (grows(drawn, ls)) {
        const from = drawn.length;
        inGrid(ctx, () => {
          for (let i = from; i < ls.length; i++) drawLine(ctx!, ls[i]!, dk);
        });
        drawn = ls;
        return;
      }
    }
    ctx.clearRect(0, 0, w, h);
    drawLines(ctx, ls, dk, w, h);
    drawn = ls;
    drawnDark = dk;
    if (rubbing) {
      // Drawn again mid-rub (the page came from elsewhere): keep the rub going on the new picture.
      keepBefore();
      rubFrom = 0;
      rubSoFar();
    }
  });

  // --- rubbing out ------------------------------------------------------------------
  let rubbing = false;
  let rubWidth = 10;
  let rubPoints: readonly number[] = [];
  /** How many numbers of rubPoints are rubbed out already. */
  let rubFrom = 0;
  /** The canvas as it was when the finger went down (put back when it is lifted). */
  let before: HTMLCanvasElement | null = null;

  function keepBefore() {
    if (!canvas) return;
    before ??= document.createElement('canvas');
    if (before.width !== canvas.width || before.height !== canvas.height) {
      before.width = canvas.width;
      before.height = canvas.height;
    }
    const b = before.getContext('2d');
    if (!b) return;
    b.clearRect(0, 0, before.width, before.height);
    b.drawImage(canvas, 0, 0);
  }
  /** The lines last drawn, all again (when there is no copy to go back to). */
  function redraw() {
    if (!ctx || !drawn) return;
    ctx.clearRect(0, 0, px.w, px.h);
    drawLines(ctx, drawn, drawnDark, px.w, px.h);
  }
  function putBefore() {
    if (!ctx || !before || before.width !== px.w || before.height !== px.h) return false;
    ctx.clearRect(0, 0, px.w, px.h);
    ctx.drawImage(before, 0, 0);
    return true;
  }
  /** Rubs out the part of the line not rubbed yet (from the last rubbed point on). */
  function rubSoFar() {
    const p = rubPoints;
    if (!ctx || p.length < 2 || rubFrom >= p.length) return;
    const c = ctx;
    inGrid(c, () => {
      c.globalCompositeOperation = 'destination-out';
      c.fillStyle = c.strokeStyle = '#000';
      if (p.length < 4) c.fill(dotPath(p[0]!, p[1]!, rubWidth, false));
      else {
        const s = Math.max(0, rubFrom - 2);
        const path = new Path2D();
        path.moveTo(p[s]!, p[s + 1]!);
        for (let i = s + 2; i + 1 < p.length; i += 2) path.lineTo(p[i]!, p[i + 1]!);
        c.lineWidth = rubWidth;
        c.lineCap = 'round';
        c.stroke(path);
      }
    });
    rubFrom = p.length;
  }

  // --- the line under the finger ------------------------------------------------------
  /** The line being drawn: its look is set once when the finger goes down. */
  export function liveStart(k: InkTool, c: number, s: number) {
    const el = live;
    if (!el) return;
    const w = TOOL_WIDTH[k][s] ?? 10;
    if (k === 'eraser') {
      rubbing = true;
      rubWidth = w;
      rubPoints = [];
      rubFrom = 0;
      keepBefore();
      return;
    }
    rubbing = false;
    const color = colorOf(c, dark);
    el.setAttribute('d', '');
    el.setAttribute('stroke-linecap', k === 'marker' ? 'square' : 'round');
    if (k === 'brush') {
      el.setAttribute('fill', color);
      el.setAttribute('stroke', 'none');
    } else {
      el.setAttribute('fill', 'none');
      el.setAttribute('stroke', k === 'crayon' ? `url(#${uid}-cr${c})` : color);
      el.setAttribute('stroke-width', String(k === 'paint' ? w * 0.8 : w));
    }
    el.setAttribute('opacity', String(k === 'paint' ? livePaintOpacity(dark) : toolOpacity(k, dark)));
  }
  /** Path data of the line so far (called at most once per frame). */
  export function liveSet(d: string) {
    live?.setAttribute('d', d);
  }
  /** The eraser's points so far (called at most once per frame): rubs out the new piece. */
  export function liveRub(points: readonly number[]) {
    if (!rubbing) return;
    rubPoints = points;
    rubSoFar();
  }
  /**
   * The finger is lifted from a rub: the canvas goes back to how it was, then
   * `eraser` (the finished line) rubs out what `next` (the page's new lines)
   * has under it. Null `next`: nothing changes on this canvas (nothing was
   * under the eraser), or the new lines are drawn again when they come.
   */
  export function rubEnd(eraser: InkLine, next: readonly InkLine[] | null) {
    if (!rubbing) return;
    rubbing = false;
    rubPoints = [];
    if (!putBefore()) {
      redraw(); // no copy: draw it all again (and again with the new lines when they come)
      return;
    }
    if (next && ctx) {
      inGrid(ctx, () => drawLine(ctx!, eraser, dark));
      drawn = next;
    }
  }
  export function liveClear() {
    live?.setAttribute('d', '');
    if (rubbing) {
      rubbing = false;
      rubPoints = [];
      if (!putBefore()) redraw();
    }
  }

  onDestroy(() => {
    // Old WebViews free canvas memory late: give it back now.
    if (before) before.width = before.height = 0;
    if (canvas) canvas.width = canvas.height = 0;
  });
</script>

<canvas bind:this={canvas} class="ink" aria-hidden="true"></canvas>
<svg class="ink live" {viewBox} preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <!-- The crayon's grain for the line being drawn (the canvas draws the same tile). -->
    {#each PALETTE as _, c (c)}
      <pattern id="{uid}-cr{c}" width={CRAYON_TILE} height={CRAYON_TILE} patternUnits="userSpaceOnUse">
        <rect width={CRAYON_TILE} height={CRAYON_TILE} fill={colorOf(c, dark)} opacity="0.55" />
        {#each CRAYON_DOTS as [x, y, r], i (i)}
          <circle cx={x} cy={y} {r} fill={colorOf(c, dark)} />
        {/each}
      </pattern>
    {/each}
  </defs>
  <path bind:this={live} d="" stroke-linejoin="round" />
</svg>

<style>
  .ink {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    overflow: hidden;
    z-index: 2;
  }
  /* Its own layer: drawing repaints only the line being drawn. */
  .live {
    z-index: 5;
    will-change: transform;
  }
</style>
