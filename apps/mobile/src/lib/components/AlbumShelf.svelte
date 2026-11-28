<script lang="ts">
  import type { AlbumDto } from '@choreapp/shared';
  import { coverItem, percent, rows, titleFit } from '#lib/album.js';

  /** The child's albums as books on shelves, three per shelf. */
  let { albums }: { albums: AlbumDto[] } = $props();

  // Three cover styles, one per place on the shelf (each a checked token pair).
  const COVERS = ['c1', 'c2', 'c3'] as const;
</script>

<div class="shelves">
  {#each rows(albums) as shelf, s (s)}
    <div class="shelf">
      {#each shelf as a, j (a.name)}
        {@const cover = coverItem(a)}
        {@const done = a.total > 0 && a.owned >= a.total}
        {@const fresh = a.items.some((i) => i.isNew)}
        <a
          class="book {COVERS[j]}"
          class:done
          class:lean={a.owned === 0 && j === 2}
          href="/child/album/{encodeURIComponent(a.name)}"
          aria-label="{a.name}: {a.owned} z {a.total}{fresh ? ', nowe naklejki' : ''}"
        >
          <span class="ribbon" aria-hidden="true">{a.owned}/{a.total}</span>
          <span class="art" aria-hidden="true">
            {#if cover?.owned}
              <img src={cover.item.imageUrl} alt="" loading="lazy" decoding="async" />
            {:else if cover}
              <span class="sil" style:--src={`url("${cover.item.imageUrl}")`}></span>
            {/if}
          </span>
          <span class="title {titleFit(a.name)}" aria-hidden="true">{a.name}</span>
          <span class="bar" aria-hidden="true"><span style:width="{percent(a.owned, a.total)}%"></span></span>
          {#if fresh}<span class="new-badge" aria-hidden="true">Nowe!</span>{/if}
        </a>
      {/each}
      <span class="plank"></span>
    </div>
  {/each}
</div>

<style>
  .shelves {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  .shelf {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0 12px;
    padding: 10px 10px 0;
    align-items: end;
  }
  .shelf .plank {
    margin: 0 -10px;
  }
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
