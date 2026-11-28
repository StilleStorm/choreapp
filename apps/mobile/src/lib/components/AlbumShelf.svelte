<script lang="ts">
  import type { AlbumDto } from '@choreapp/shared';
  import { rows } from '#lib/album.js';
  import AlbumBook from './AlbumBook.svelte';

  /** The child's albums as books on shelves, three per shelf. */
  let { albums }: { albums: AlbumDto[] } = $props();

  // Three cover styles, one per place on the shelf (each a checked token pair).
  const COVERS = ['c1', 'c2', 'c3'] as const;
</script>

<div class="shelves">
  {#each rows(albums) as shelf, s (s)}
    <div class="shelf">
      {#each shelf as a, j (a.name)}
        <AlbumBook album={a} tone={COVERS[j]} lean={a.owned === 0 && j === 2} />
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
</style>
