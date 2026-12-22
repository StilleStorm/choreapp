<script lang="ts">
  /**
   * Notesik drawing layer: the page's finished lines in one SVG (page grid
   * 1000 × 1414 stretched over the page), and the line being drawn in a
   * second SVG on its own compositing layer. While a finger draws, only that
   * one path changes (set straight on the element by the page, once per
   * frame), so the finished lines are not painted again. A finished line is
   * one keyed element: adding or erasing a line touches only that element.
   * No SVG filters (too slow on old phones): see-through tools use opacity,
   * the crayon a small dot pattern, the brush a filled outline.
   */
  import { GRID_H, GRID_W, TOOL_WIDTH, brushOutline, pathOf, type InkLine, type InkTool } from '@choreapp/core';
  import { CRAYON_DOTS, CRAYON_TILE, PALETTE, TOOL_OPACITY, colorOf } from '../notebookDraw.js';

  let { lines, dark, uid }: { lines: readonly InkLine[]; dark: boolean; /** Unique per page on screen (pattern ids). */ uid: string } = $props();

  let live = $state<SVGPathElement | null>(null);
  const viewBox = `0 0 ${GRID_W} ${GRID_H}`;
  const crayon = (c: number) => `url(#${uid}-cr${c})`;
  const widthOf = (l: InkLine) => TOOL_WIDTH[l.k][l.s] ?? 10;
  const brushOf = (l: InkLine) => (l.w && l.w.length * 2 === l.p.length ? l.w : l.p.filter((_, i) => i % 2 === 0).map(() => widthOf(l)));

  /** The line being drawn: its look is set once when the finger goes down. */
  export function liveStart(k: InkTool, c: number, s: number) {
    const el = live;
    if (!el) return;
    const color = colorOf(c, dark);
    const w = TOOL_WIDTH[k][s] ?? 10;
    el.setAttribute('d', '');
    el.setAttribute('stroke-linecap', k === 'marker' ? 'square' : 'round');
    if (k === 'brush') {
      el.setAttribute('fill', color);
      el.setAttribute('stroke', 'none');
    } else {
      el.setAttribute('fill', 'none');
      el.setAttribute('stroke', k === 'crayon' ? crayon(c) : color);
      el.setAttribute('stroke-width', String(k === 'paint' ? w * 0.8 : w));
    }
    el.setAttribute('opacity', String(k === 'paint' ? 0.4 : TOOL_OPACITY[k]));
  }
  /** Path data of the line so far (called at most once per frame). */
  export function liveSet(d: string) {
    live?.setAttribute('d', d);
  }
  export function liveClear() {
    live?.setAttribute('d', '');
  }
</script>

<svg class="ink" {viewBox} preserveAspectRatio="none" aria-hidden="true">
  <defs>
    {#each PALETTE as _, c (c)}
      <pattern id="{uid}-cr{c}" width={CRAYON_TILE} height={CRAYON_TILE} patternUnits="userSpaceOnUse">
        <rect width={CRAYON_TILE} height={CRAYON_TILE} fill={colorOf(c, dark)} opacity="0.55" />
        {#each CRAYON_DOTS as [x, y, r], i (i)}
          <circle cx={x} cy={y} {r} fill={colorOf(c, dark)} />
        {/each}
      </pattern>
    {/each}
  </defs>
  {#each lines as l (l)}
    {@const color = colorOf(l.c, dark)}
    {#if l.k === 'brush'}
      {@const w = brushOf(l)}
      {@const n = l.p.length}
      <g fill={color}>
        {#if n >= 4}<path d={brushOutline(l.p, w)} />{/if}
        <circle cx={l.p[0]} cy={l.p[1]} r={(w[0] ?? 10) / 2} />
        {#if n >= 4}<circle cx={l.p[n - 2]} cy={l.p[n - 1]} r={(w[w.length - 1] ?? 10) / 2} />{/if}
      </g>
    {:else if l.k === 'paint'}
      {@const d = pathOf(l.p)}
      <path {d} fill="none" stroke={color} stroke-width={widthOf(l)} stroke-linecap="round" stroke-linejoin="round" opacity="0.22" />
      <path {d} fill="none" stroke={color} stroke-width={widthOf(l) * 0.55} stroke-linecap="round" stroke-linejoin="round" opacity="0.25" />
    {:else}
      <path
        d={pathOf(l.p)}
        fill="none"
        stroke={l.k === 'crayon' ? crayon(l.c) : color}
        stroke-width={widthOf(l)}
        stroke-linecap={l.k === 'marker' ? 'square' : 'round'}
        stroke-linejoin="round"
        opacity={TOOL_OPACITY[l.k]}
      />
    {/if}
  {/each}
</svg>
<svg class="ink live" {viewBox} preserveAspectRatio="none" aria-hidden="true">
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
