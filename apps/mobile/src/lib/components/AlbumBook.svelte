<script lang="ts">
  import { t } from '../i18n.svelte.js';
  import type { AlbumDto } from '@choreapp/shared';
  import { coverItem, percent, titleFit } from '#lib/album.js';
  import { albumTitle } from '#lib/catalogNames.js';

  /**
   * One album as a book (cover sticker, title, progress, score ribbon): on the
   * profile shelf (AlbumShelf) and as the favourite lying next to the avatar.
   * `tone` is one of three cover styles, each a checked token pair.
   */
  let {
    album,
    tone = 'c1',
    lean = false,
    label = '',
  }: { album: AlbumDto; tone?: 'c1' | 'c2' | 'c3'; lean?: boolean; label?: string } = $props();

  const cover = $derived(coverItem(album));
  const done = $derived(album.total > 0 && album.owned >= album.total);
  const fresh = $derived(album.items.some((i) => i.isNew));
  /** Shown name; the link keeps the album's identity (`album.name`). */
  const title = $derived(albumTitle(album));
</script>

<a
  class="book {tone}"
  class:done
  class:lean
  href="/child/album/{encodeURIComponent(album.name)}"
  aria-label={t('album_book.aria_label', { label, album: title, owned: album.owned, total: album.total }) +
    (fresh ? t('album_book.aria_new_suffix') : '')}
>
  <span class="ribbon" aria-hidden="true">{album.owned}/{album.total}</span>
  <span class="art" aria-hidden="true">
    {#if cover?.owned}
      <img src={cover.item.imageUrl} alt="" loading="lazy" decoding="async" />
    {:else if cover}
      <span class="sil" style:--src={`url("${cover.item.imageUrl}")`}></span>
    {/if}
  </span>
  <span class="title {titleFit(title)}" aria-hidden="true">{title}</span>
  <span class="bar" aria-hidden="true"><span style:width="{percent(album.owned, album.total)}%"></span></span>
  {#if fresh}<span class="new-badge" aria-hidden="true">{t('album_book.new_badge')}</span>{/if}
</a>

<style>
  .book {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-height: 158px;
    padding: 20px 7px 7px 13px;
    text-decoration: none;
    border-radius: 3px 8px 8px 3px;
    /* Spine groove on the left, page edges on the right. */
    box-shadow:
      inset 6px 0 0 rgba(0, 0, 0, 0.22),
      2px 0 0 var(--surface),
      4px 0 0 rgba(0, 0, 0, 0.3);
    transform-origin: bottom left;
    transition: transform 0.15s;
  }
  .c1 {
    background: var(--accent);
    color: var(--accent-text);
  }
  .c2 {
    background: var(--surface-2);
    color: var(--text);
  }
  .c3 {
    background: var(--accent-soft);
    color: var(--text);
  }
  .book.done {
    min-height: 170px;
  }
  /* A not-yet-started album at the end of a shelf leans on its neighbour. */
  .book.lean {
    transform: rotate(-3.5deg);
  }
  .book:active {
    transform: translateY(-6px);
  }
  .art {
    position: relative;
    display: block;
    width: 100%;
    padding-top: 100%;
  }
  .art img,
  .art .sil {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
  .title {
    font-family: var(--font-display);
    font-weight: 800;
    font-size: 0.76rem;
    line-height: 1.1;
    text-align: center;
    margin-top: auto;
    overflow-wrap: anywhere;
  }
  .title.long {
    font-size: 0.66rem;
  }
  .title.longer {
    font-size: 0.6rem;
  }
  .bar {
    position: relative;
    height: 5px;
    border-radius: 3px;
    overflow: hidden;
  }
  .bar::before {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    background: currentColor;
    opacity: 0.28;
  }
  .bar span {
    position: relative;
    display: block;
    height: 100%;
    background: currentColor;
  }
  /* The bookmark with the score. */
  .ribbon {
    position: absolute;
    top: -5px;
    right: 8px;
    z-index: 2;
    background: var(--surface);
    color: var(--text);
    font-size: 0.7rem;
    font-weight: 800;
    line-height: 1;
    padding: 7px 5px 13px;
    clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%);
  }
  .done .ribbon {
    background: var(--r-leg-chip);
    color: var(--r-leg-chip-text);
  }
  .book .new-badge {
    top: -8px;
    right: auto;
    left: -6px;
    transform: rotate(-6deg);
  }
  @media (prefers-reduced-motion: reduce) {
    .book {
      transition: none;
    }
    .book:active {
      transform: none;
    }
  }
</style>
