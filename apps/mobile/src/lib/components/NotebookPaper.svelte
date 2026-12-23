<script lang="ts">
  /**
   * The paper of a notesik page: fills its (1:√2) parent. Used by the page and
   * by the previews in the paper sheet, so both look the same. `theme` is the
   * page colour of the app theme with lines in its muted ink; the pastel
   * papers are fixed colours with dark ink, whatever the theme.
   */
  import type { Paper } from '@choreapp/core';

  /** preview: a tile in the paper sheet, drawn as a close-up so the pattern reads at that size. */
  let { paper, preview = false }: { paper: Paper; preview?: boolean } = $props();
</script>

<span class="paper c-{paper.c} p-{paper.p}" class:preview aria-hidden="true"><span class="ink"></span></span>

<style>
  .paper {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    border-radius: inherit;
    overflow: hidden;
    pointer-events: none;
    /* The adults' screens have no theme (no --card-bg): their cards' colour, never see-through. */
    background: var(--card-bg, var(--surface));
  }
  .c-cream {
    background: #fff6dc;
  }
  .c-pink {
    background: #ffe4ec;
  }
  .c-mint {
    background: #dcf4e6;
  }
  .c-sky {
    background: #dcedfb;
  }
  .c-lilac {
    background: #ebe3fa;
  }
  /* The pattern is drawn in currentColor on a faint layer (no color-mix on old WebViews). */
  .ink {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    color: var(--muted);
    opacity: 0.38;
  }
  .paper:not(.c-theme) .ink {
    color: #2d3a5a;
    opacity: 0.26;
  }
  /* Lines start below the binding; sizes are fractions of the page, so previews match. */
  .p-lines .ink {
    top: 9%;
    background-image: linear-gradient(to bottom, transparent calc(100% - 1px), currentColor calc(100% - 1px));
    background-size: 100% 4.2%;
  }
  /* The red margin line of a school notebook. */
  .p-lines .ink::before {
    content: '';
    position: absolute;
    top: -12%;
    bottom: 0;
    left: 11%;
    width: 1px;
    background: #d9475a;
  }
  /* Square cells: 1/16 of the width = 4.42% of the 1:√2 height. */
  .p-grid .ink {
    background-image:
      linear-gradient(to right, transparent calc(100% - 1px), currentColor calc(100% - 1px)),
      linear-gradient(to bottom, transparent calc(100% - 1px), currentColor calc(100% - 1px));
    background-size: 6.25% 4.42%;
  }
  .p-dots .ink {
    background-image: radial-gradient(circle, currentColor 1.4px, transparent 1.9px);
    background-size: 6.25% 4.42%;
    opacity: 0.55;
  }
  .paper:not(.c-theme).p-dots .ink {
    opacity: 0.4;
  }
  .preview.p-lines .ink {
    background-size: 100% 14%;
  }
  .preview.p-grid .ink,
  .preview.p-dots .ink {
    background-size: 22% 15.6%;
  }
  .p-plain .ink {
    display: none;
  }
</style>
