<script lang="ts">
  import type { AlbumDto, CollectionDto } from '@choreapp/shared';
  import { onDestroy } from 'svelte';
  import { SvelteSet } from 'svelte/reactivity';
  import { page } from '$app/state';
  import { percent, rows, toGoText } from '#lib/album.js';
  import { api } from '#lib/api.js';
  import BackHeader from '#lib/components/BackHeader.svelte';
  import BusyDuck from '#lib/components/BusyDuck.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import { errorMessage } from '#lib/messages.js';
  import { pending } from '#lib/pending.js';
  import { RARITY_LABEL } from '#lib/rarity.js';

  let album = $state<AlbumDto | null>(null);
  let error = $state('');
  let loaded = $state(false);
  let filter = $state<'all' | 'owned' | 'missing'>('all');

  $effect(() => {
    const name = decodeURIComponent(page.params.name!);
    api
      .get<CollectionDto>('/v1/members/me/collection')
      .then((c) => {
        album = c.albums.find((a) => a.name === name) ?? null;
        favorite = !!album && c.favoriteAlbum === album.name;
      })
      .catch((e) => (error = errorMessage(e)))
      .finally(() => (loaded = true));
  });

  // "Ulubiony": exactly one album lies next to the avatar on the profile.
  let favorite = $state(false);
  let favBusy = $state(false);
  let favError = $state('');
  async function toggleFavorite() {
    if (!album || favBusy) return;
    favBusy = true;
    favError = '';
    try {
      const r = await api.put<{ favoriteAlbum: string | null }>('/v1/me/favorite-album', { album: favorite ? null : album.name });
      favorite = r.favoriteAlbum === album.name;
    } catch (e) {
      favError = errorMessage(e);
    } finally {
      favBusy = false;
    }
  }

  const shown = $derived(
    (album?.items ?? []).filter((i) => (filter === 'owned' ? i.owned : filter === 'missing' ? !i.owned : true)),
  );
  const shelves = $derived(rows(shown).map((items) => ({ key: items.map((i) => i.id).join(' '), items })));

  // Big albums have hundreds of stickers: a shelf loads its pictures (and silhouette
  // masks, which `loading="lazy"` does not cover) only when it scrolls near the screen.
  const near = new SvelteSet<string>();
  const io =
    typeof IntersectionObserver === 'undefined'
      ? null
      : new IntersectionObserver(
          (entries) => {
            for (const e of entries) {
              if (!e.isIntersecting) continue;
              for (const id of (e.target as HTMLElement).dataset.ids!.split(' ')) near.add(id);
              io!.unobserve(e.target);
            }
          },
          { rootMargin: '600px 0px' },
        );
  function lazyShelf(node: HTMLElement) {
    if (!io) {
      for (const id of node.dataset.ids!.split(' ')) near.add(id);
      return;
    }
    io.observe(node);
    return { destroy: () => io.unobserve(node) };
  }
  onDestroy(() => io?.disconnect());
</script>

<main class="screen">
  <BackHeader title={album?.name ?? 'Album'} back="/child/profile" />
  {#if error}<div class="error-box">{error}</div>{/if}
  {#if album}
    <div class="top">
      <b>{album.owned} z {album.total}</b>
      <span class="bar"><span style:width="{percent(album.owned, album.total)}%"></span></span>
      <span class="muted small">{toGoText(album.owned, album.total)}</span>
    </div>
    <p class="muted small">Brakujące wypadają za zadania, część kupisz w Sklepie.</p>
    <button class="chip fav" aria-pressed={favorite} onclick={toggleFavorite} use:pending={favBusy}>
      <Icon name="star" size={18} filled={favorite} />
      {favorite ? 'Mój ulubiony album' : 'Ustaw jako ulubiony'}
    </button>
    {#if favError}<div class="error-box" role="alert">{favError}</div>{/if}
    <div class="segmented">
      <button aria-pressed={filter === 'all'} onclick={() => (filter = 'all')}>Wszystkie</button>
      <button aria-pressed={filter === 'owned'} onclick={() => (filter = 'owned')}>Mam</button>
      <button aria-pressed={filter === 'missing'} onclick={() => (filter = 'missing')}>Brakuje</button>
    </div>
    <section class="case">
      {#each shelves as shelf (shelf.key)}
        <div class="case-row" data-ids={shelf.key} use:lazyShelf>
          {#each shelf.items as i (i.id)}
            {@const on = near.has(i.id)}
            <div class="fig r-{i.rarity}" class:missing={!i.owned}>
              {#if i.isNew}<span class="new-badge">Nowa!</span>{/if}
              <span class="pic">
                {#if i.owned}
                  {#if on}<img src={i.imageUrl} alt={i.name} loading="lazy" decoding="async" />{/if}
                  {#if i.rarity === 'legendary'}<span class="holo"></span>{/if}
                {:else}
                  <span class="sil" role="img" aria-label="Jeszcze nie masz" style:--src={on ? `url("${i.imageUrl}")` : null}></span>
                  <span class="qm" aria-hidden="true">?</span>
                {/if}
              </span>
            </div>
          {/each}
          <span class="plank"></span>
          {#each shelf.items as i (i.id)}
            <div class="plate r-{i.rarity}" class:missing={!i.owned}>
              {i.owned ? i.name : '???'}
              {#if i.rarity !== 'common'}<span class="chip-r {i.rarity}">{RARITY_LABEL[i.rarity]}</span>{/if}
            </div>
          {/each}
        </div>
      {/each}
    </section>
  {:else if !error && !loaded}
    <BusyDuck />
  {/if}
</main>

<style>
  .fav {
    align-self: flex-start;
  }
  .top {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .top b {
    font-weight: 800;
    white-space: nowrap;
  }
  .top .bar {
    flex: 1;
    height: 10px;
    border-radius: 5px;
    background: var(--surface-2);
    overflow: hidden;
  }
  .top .bar span {
    display: block;
    height: 100%;
    background: var(--progress, var(--accent));
  }
  .top .muted {
    text-align: right;
  }
  /* The display case: stickers stand on shelves like figurines, a name plate under each. */
  .case {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .case-row {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0 8px;
    padding: 0 8px;
    align-items: end;
    /* Off-screen shelves skip layout and paint (Chrome 85+, ignored before). */
    content-visibility: auto;
    contain-intrinsic-size: 1px 170px;
  }
  .case-row .plank {
    margin: 0 -8px;
  }
  .fig {
    position: relative;
    display: flex;
    justify-content: center;
    align-items: flex-end;
    padding-top: 8px;
    color: var(--text);
  }
  .pic {
    position: relative;
    display: block;
    width: 100%;
    max-width: 100px;
  }
  /* Square box from padding, so it holds its size before the picture loads. */
  .pic::after {
    content: '';
    display: block;
    padding-top: 100%;
  }
  .pic img,
  .pic .sil {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
  .missing .pic .sil {
    top: 8%;
    left: 8%;
    width: 84%;
    height: 84%;
  }
  /* Spotlight behind owned rare and legendary stickers (rarity colours of ItemImage). */
  .fig.r-rare:not(.missing) .pic::before,
  .fig.r-legendary:not(.missing) .pic::before {
    content: '';
    position: absolute;
    top: -6px;
    right: -6px;
    bottom: -2px;
    left: -6px;
    border-radius: 50% 50% 12px 12px;
    background: radial-gradient(closest-side, rgba(78, 168, 222, 0.6), rgba(78, 168, 222, 0));
  }
  .fig.r-legendary:not(.missing) .pic::before {
    background: radial-gradient(closest-side, rgba(255, 215, 90, 0.95), rgba(224, 168, 0, 0.45) 60%, rgba(224, 168, 0, 0));
  }
  .qm {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    font-family: var(--font-display);
    font-weight: 800;
    font-size: 1.6rem;
    color: var(--text);
  }
  .fig .new-badge {
    top: 0;
    right: 0;
  }
  /* Holo sweep over owned legendaries: one pseudo-element, transform only. */
  .holo {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    overflow: hidden;
    border-radius: 50%;
    pointer-events: none;
    z-index: 1;
  }
  .holo::before {
    content: '';
    position: absolute;
    top: -50%;
    left: -160%;
    width: 150%;
    height: 200%;
    background: linear-gradient(
      105deg,
      transparent 30%,
      rgba(255, 255, 255, 0.85) 44%,
      rgba(255, 190, 240, 0.6) 49%,
      rgba(150, 225, 255, 0.6) 54%,
      transparent 68%
    );
    animation: holo 3.4s ease-in-out infinite;
  }
  @keyframes holo {
    0%,
    45% {
      transform: translateX(0);
    }
    100% {
      transform: translateX(210%);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .holo::before {
      animation: none;
      transform: translateX(120%);
      opacity: 0.6;
    }
  }
  .plate {
    margin: 0 2px;
    padding: 4px 3px 5px;
    background: var(--surface);
    color: var(--text);
    border: 2px solid var(--surface-2);
    border-top: 0;
    border-radius: 0 0 8px 8px;
    font-size: 0.7rem;
    font-weight: 700;
    line-height: 1.15;
    text-align: center;
    overflow-wrap: anywhere;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    align-self: start;
    min-height: 2.9em;
  }
  .plate.r-rare {
    border-color: var(--r-rare);
  }
  .plate.r-legendary {
    border-color: var(--r-leg);
  }
  .plate.missing {
    color: var(--muted);
  }
</style>
