<script lang="ts">
  /**
   * Notesik: the stamps sheet. Tabs for the categories (each shows its first
   * stamp), then a grid; a tap picks the stamp that taps on the page put.
   * Stamps are the app's own drawings, free and never used up.
   */
  import { t, tMaybe } from '../i18n.svelte.js';
  import { NOTEBOOK_STAMPS, STAMP_CATS, type NotebookStamp } from '../notebook-stamps/index.js';
  import { colorOf } from '../notebookDraw.js';
  import Sheet from './Sheet.svelte';

  let {
    open = $bindable(false),
    current,
    color,
    onpick,
  }: { open?: boolean; current: string | null; /** Palette colour for one-colour stamps. */ color: number; onpick: (stamp: NotebookStamp) => void } = $props();

  const byCat = new Map(STAMP_CATS.map((c) => [c, NOTEBOOK_STAMPS.filter((s) => s.cat === c)]));
  const cats = STAMP_CATS.filter((c) => (byCat.get(c)?.length ?? 0) > 0);
  let cat = $state<NotebookStamp['cat']>(NOTEBOOK_STAMPS.find((s) => s.id === current)?.cat ?? cats[0] ?? 'faces');
  const shown = $derived(byCat.get(cat) ?? []);
  const name = (id: string) => tMaybe(`child_notebook.stamp.${id}`) ?? id;
</script>

<Sheet bind:open title={t('child_notebook.stamps_title')}>
  <p class="muted small hint">{t('child_notebook.stamps_picker_hint')}</p>
  <div class="tabs" role="tablist" aria-label={t('child_notebook.stamps_title')}>
    {#each cats as c (c)}
      {@const first = byCat.get(c)![0]!}
      <button type="button" role="tab" class="tab" aria-selected={cat === c} aria-label={t(`child_notebook.stamp_cat_${c}`)} onclick={() => (cat = c)}>
        <svg viewBox="0 0 100 100" color={first.tint ? colorOf(color, false) : undefined} aria-hidden="true">{@html first.svg}</svg>
      </button>
    {/each}
  </div>
  <div class="grid" role="tabpanel">
    {#each shown as s (s.id)}
      <button type="button" class="pick" aria-pressed={current === s.id} aria-label={name(s.id)} onclick={() => onpick(s)}>
        <svg viewBox="0 0 100 100" color={s.tint ? colorOf(color, false) : undefined} aria-hidden="true">{@html s.svg}</svg>
      </button>
    {/each}
  </div>
</Sheet>

<style>
  .hint {
    margin: -6px 0 0;
  }
  .tabs {
    display: flex;
    gap: 6px;
    overflow-x: auto;
    padding-bottom: 2px;
  }
  .tab {
    appearance: none;
    flex: 0 0 auto;
    width: 52px;
    height: 52px;
    padding: 7px;
    border: 2px solid transparent;
    border-radius: 14px;
    background: var(--surface-2);
    cursor: pointer;
  }
  .tab[aria-selected='true'] {
    border-color: var(--accent);
    background: var(--accent-soft);
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(64px, 1fr));
    gap: 8px;
  }
  .pick {
    appearance: none;
    aspect-ratio: 1 / 1;
    padding: 10px;
    border: 2px solid transparent;
    border-radius: 14px;
    background: var(--surface-2);
    cursor: pointer;
  }
  .pick[aria-pressed='true'] {
    border-color: var(--accent);
  }
  svg {
    display: block;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }
</style>
