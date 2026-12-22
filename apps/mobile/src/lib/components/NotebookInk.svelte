<script lang="ts" module>
  import { brushOutline, pathOf, TOOL_WIDTH, type InkLine } from '@choreapp/core';

  /**
   * Path data per finished line. Lines are never changed in place (a page is
   * replaced on every edit), so a line's path is worked out once: coming back
   * to a page, undo / redo and the neighbouring pages warmed up while the phone
   * is idle (`warmInk`) draw without building the strings again.
   */
  const paths = new WeakMap<InkLine, string>();
  const widthOf = (l: InkLine) => TOOL_WIDTH[l.k][l.s] ?? 10;
  export const brushOf = (l: InkLine): readonly number[] => (l.w && l.w.length * 2 === l.p.length ? l.w : l.p.filter((_, i) => i % 2 === 0).map(() => widthOf(l)));
  export function pathFor(l: InkLine): string {
    let d = paths.get(l);
    if (d === undefined) {
      d = l.k === 'brush' ? (l.p.length >= 4 ? brushOutline(l.p, brushOf(l)) : '') : pathOf(l.p);
      paths.set(l, d);
    }
    return d;
  }
  /** Works out the paths of a page's lines ahead of showing it (call when the phone is idle). */
  export function warmInk(lines: readonly InkLine[]): void {
    for (const l of lines) pathFor(l);
  }
</script>

<script lang="ts">
  /**
   * Notesik drawing layer: the page's finished lines in one SVG (page grid
   * 1000 × 1414 stretched over the page), and the line being drawn in a
   * second SVG on its own compositing layer. While a finger draws, only that
   * one path changes (set straight on the element by the page, once per
   * frame), so the finished lines are not painted again. A finished line is
   * one keyed element: adding or erasing a line touches only that element.
   * No SVG filters (too slow on old phones): see-through tools use opacity,
   * the crayon a small dot pattern, the brush a filled outline. On dark
   * paper the highlighter and paints cover more (see `toolOpacity`).
   */
  import { GRID_H, GRID_W, type InkTool } from '@choreapp/core';
  import { CRAYON_DOTS, CRAYON_TILE, PALETTE, colorOf, livePaintOpacity, paintLayers, toolOpacity } from '../notebookDraw.js';

  let { lines, dark, uid }: { lines: readonly InkLine[]; dark: boolean; /** Unique per page on screen (pattern ids). */ uid: string } = $props();

  let live = $state<SVGPathElement | null>(null);
  const viewBox = `0 0 ${GRID_W} ${GRID_H}`;
  const crayon = (c: number) => `url(#${uid}-cr${c})`;
  const paint = $derived(paintLayers(dark));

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
    el.setAttribute('opacity', String(k === 'paint' ? livePaintOpacity(dark) : toolOpacity(k, dark)));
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
        {#if n >= 4}<path d={pathFor(l)} />{/if}
        <circle cx={l.p[0]} cy={l.p[1]} r={(w[0] ?? 10) / 2} />
        {#if n >= 4}<circle cx={l.p[n - 2]} cy={l.p[n - 1]} r={(w[w.length - 1] ?? 10) / 2} />{/if}
      </g>
    {:else if l.k === 'paint'}
      {@const d = pathFor(l)}
      {#each paint as [f, o], j (j)}
        <path {d} fill="none" stroke={color} stroke-width={widthOf(l) * f} stroke-linecap="round" stroke-linejoin="round" opacity={o} />
      {/each}
    {:else}
      <path
        d={pathFor(l)}
        fill="none"
        stroke={l.k === 'crayon' ? crayon(l.c) : color}
        stroke-width={widthOf(l)}
        stroke-linecap={l.k === 'marker' ? 'square' : 'round'}
        stroke-linejoin="round"
        opacity={toolOpacity(l.k, dark)}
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
