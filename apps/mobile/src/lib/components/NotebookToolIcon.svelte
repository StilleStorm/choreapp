<script lang="ts">
  /**
   * Little pictures of the notesik drawing tools (lying diagonally, tip at the
   * bottom left), the tip in the chosen colour so the child sees what will be
   * drawn. Outlines in currentColor.
   */
  import type { DrawTool } from '../notebookDraw.js';

  let { tool, tip = 'currentColor', size = 30 }: { tool: DrawTool; tip?: string; size?: number } = $props();
</script>

<svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  {#if tool === 'pen'}
    <!-- ballpoint: slim body, clip, tiny tip -->
    <path d="M24.5 4.5l3 3L10 25l-4 1 1-4z" />
    <path d="M6 26l1.6-1.6" stroke={tip} stroke-width="2.6" />
    <path d="M21.5 7.5l3 3M23 4.5l3.5-1" />
  {:else if tool === 'felt'}
    <!-- felt-tip: thick body with a cap ring and a round tip -->
    <path d="M25 3.5l3.5 3.5L13 22.5 9.5 19z" />
    <path d="M9.5 19L7 24.8l.2.2 5.8-2.5" />
    <circle cx="6" cy="26" r="2.4" fill={tip} stroke="none" />
    <path d="M20.5 8l3.5 3.5" />
  {:else if tool === 'marker'}
    <!-- highlighter: wide body, chisel tip, see-through stripe -->
    <path d="M23 3l6 6-12 12-6-6z" />
    <path d="M11 15l-4 6 4 4 6-4" />
    <path d="M4 28l3-7 4 4z" fill={tip} stroke={tip} opacity="0.7" />
  {:else if tool === 'crayon'}
    <!-- wax crayon: paper wrapper stripes, cone tip -->
    <path d="M24 3.5l4.5 4.5L14 22.5 9.5 18z" fill={tip} fill-opacity="0.35" />
    <path d="M20 7.5l4.5 4.5M16.5 11l4.5 4.5" />
    <path d="M9.5 18l-4 8.5 8.5-4" fill={tip} stroke={tip} />
  {:else if tool === 'brush'}
    <!-- paintbrush: handle, metal ferrule, bristles dipped in colour -->
    <path d="M28 4L17.5 14.5" stroke-width="3" />
    <path d="M17.5 14.5l-3-0.5-2.5 2.5 4 4 2.5-2.5z" />
    <path d="M12 16.5c-3 1-4 3-4.5 5.5-.4 2-1.5 3.5-3.5 4.5 4 .5 8-1 9.8-3.8.8-1.3 1.2-2.4 1.2-2.7z" fill={tip} stroke={tip} />
  {:else if tool === 'paint'}
    <!-- watercolour box: three pans, one in colour, and a drop -->
    <rect x="3" y="12" width="26" height="13" rx="3" />
    <circle cx="9.5" cy="18.5" r="3" fill={tip} stroke="none" />
    <circle cx="16" cy="18.5" r="3" />
    <circle cx="22.5" cy="18.5" r="3" />
    <path d="M16 3.5c2 2.6 3 4.2 3 5.5a3 3 0 0 1-6 0c0-1.3 1-2.9 3-5.5z" fill={tip} stroke={tip} />
  {:else}
    <!-- eraser -->
    <path d="M27 26H12.5L5 18.5a2.2 2.2 0 0 1 0-3.1L16.4 4a2.2 2.2 0 0 1 3.1 0l7 7a2.2 2.2 0 0 1 0 3.1L14.5 26" />
    <path d="M10 13.5l8.5 8.5" />
    <path d="M5 18.5L12.5 26l6-6-8.5-8.5z" fill="#ff9fb4" stroke="none" opacity="0.8" />
  {/if}
</svg>
