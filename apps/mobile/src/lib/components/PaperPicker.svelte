<script lang="ts">
  /** Notesik: the "Papier" sheet. Tiles show the current page in each pattern, then in each colour. */
  import { PAPER_COLORS, PAPER_PATTERNS, type Paper, type PaperColor, type PaperPattern } from '@choreapp/core';
  import { t } from '../i18n.svelte.js';
  import NotebookPaper from './NotebookPaper.svelte';
  import Sheet from './Sheet.svelte';

  let { open = $bindable(false), paper, onpick }: { open?: boolean; paper: Paper; onpick: (paper: Paper) => void } = $props();

  const patternKey = (p: PaperPattern) => `child_notebook.pattern_${p}` as const;
  const colorKey = (c: PaperColor) => `child_notebook.color_${c}` as const;
</script>

<Sheet bind:open title={t('child_notebook.paper')}>
  <p class="muted small hint">{t('child_notebook.paper_hint')}</p>
  <h3 class="section-title">{t('child_notebook.paper_pattern')}</h3>
  <div class="tiles" role="group" aria-label={t('child_notebook.paper_pattern')}>
    {#each PAPER_PATTERNS as p (p)}
      <button type="button" class="tile" aria-pressed={paper.p === p} onclick={() => onpick({ ...paper, p })}>
        <span class="sheet-preview card"><NotebookPaper paper={{ p, c: paper.c }} preview /></span>
        <span class="label">{t(patternKey(p))}</span>
      </button>
    {/each}
  </div>
  <h3 class="section-title">{t('child_notebook.paper_color')}</h3>
  <div class="tiles" role="group" aria-label={t('child_notebook.paper_color')}>
    {#each PAPER_COLORS as c (c)}
      <button type="button" class="tile" aria-pressed={paper.c === c} onclick={() => onpick({ ...paper, c })}>
        <span class="sheet-preview card"><NotebookPaper paper={{ p: paper.p, c }} preview /></span>
        <span class="label">{t(colorKey(c))}</span>
      </button>
    {/each}
  </div>
</Sheet>

<style>
  .hint {
    margin: -6px 0 0;
  }
  .tiles {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(76px, 1fr));
    gap: 10px;
  }
  .tile {
    appearance: none;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    padding: 8px 3px;
    border: 2px solid transparent;
    border-radius: 14px;
    background: var(--surface-2);
    color: var(--text);
    font: inherit;
    font-size: 0.74rem;
    font-weight: 700;
    cursor: pointer;
    min-width: 0;
  }
  .tile[aria-pressed='true'] {
    border-color: var(--accent);
    background: var(--accent-soft);
  }
  /* A tiny page: the theme's card colours, without the card's frame. */
  .sheet-preview.card {
    position: relative;
    display: block;
    width: 52px;
    aspect-ratio: 1 / 1.4142;
    padding: 0;
    border: 0;
    border-radius: 3px;
    clip-path: none;
    box-shadow:
      0 0 0 1px rgba(0, 0, 0, 0.18),
      0 3px 6px -3px rgba(0, 0, 0, 0.45);
  }
  /* One line in every theme font (wide display fonts such as pixel and bento): cut with … rather than wrap. */
  .label {
    max-width: 100%;
    text-align: center;
    line-height: 1.15;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
</style>
