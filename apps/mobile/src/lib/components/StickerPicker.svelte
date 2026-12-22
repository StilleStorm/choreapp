<script lang="ts">
  /** Notesik: the child's own stickers, album by album, to stick on the page (they stay in the album). */
  import type { AlbumDto, ItemDto } from '@choreapp/shared';
  import { albumTitle, itemName } from '../catalogNames.js';
  import { t } from '../i18n.svelte.js';
  import Sheet from './Sheet.svelte';

  let { open = $bindable(false), albums, onpick }: { open?: boolean; albums: AlbumDto[]; onpick: (item: ItemDto) => void } = $props();

  const owned = $derived(albums.map((a) => ({ album: a, items: a.items.filter((i) => i.owned) })).filter((a) => a.items.length > 0));
</script>

<Sheet bind:open title={t('child_notebook.picker_title')}>
  {#if owned.length}
    <p class="muted small hint">{t('child_notebook.picker_hint')}</p>
    {#each owned as group (group.album.name)}
      <section class="group">
        <h3 class="section-title">{albumTitle(group.album)}</h3>
        <div class="grid">
          {#each group.items as item (item.id)}
            <button type="button" class="pick r-{item.rarity}" aria-label={itemName(item)} onclick={() => onpick(item)}>
              <img src={item.imageUrl} alt="" decoding="async" loading="lazy" draggable="false" />
            </button>
          {/each}
        </div>
      </section>
    {/each}
  {:else}
    <p class="empty">{t('child_notebook.picker_empty')}</p>
  {/if}
</Sheet>

<style>
  .hint {
    margin: -6px 0 0;
  }
  .group {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(72px, 1fr));
    gap: 8px;
  }
  .pick {
    appearance: none;
    aspect-ratio: 1 / 1;
    padding: 8px;
    border: 2px solid transparent;
    border-radius: 14px;
    background: var(--surface-2);
    cursor: pointer;
  }
  .pick:active {
    border-color: var(--accent);
  }
  .r-rare {
    border-color: var(--r-rare);
  }
  .r-legendary {
    border-color: var(--r-leg);
    background: linear-gradient(135deg, var(--r-leg-bg1), var(--r-leg-bg2));
  }
  .pick img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    pointer-events: none;
  }
  :global([data-theme='pixel']) .pick img {
    image-rendering: auto;
  }
</style>
