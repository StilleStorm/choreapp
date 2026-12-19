<script lang="ts">
  import type { AlbumDto, CollectionDto } from '@choreapp/shared';
  import { onDestroy, tick } from 'svelte';
  import { page as route } from '$app/state';
  import { albumPages, bookTone, coverItem, pageRange, percent, perPage, tilt, toGoText, type AlbumFilter, type Slot, type Tone } from '#lib/album.js';
  import { api } from '#lib/api.js';
  import { albumTitle, itemName } from '#lib/catalogNames.js';
  import BackHeader from '#lib/components/BackHeader.svelte';
  import BusyDuck from '#lib/components/BusyDuck.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import { t } from '#lib/i18n.svelte.js';
  import { errorMessage } from '#lib/messages.js';
  import { pending } from '#lib/pending.js';
  import { rarityLabel } from '#lib/rarity.js';

  type Item = AlbumDto['items'][number];

  /**
   * The opened album is a sticker book: its cover first (the colour of its book on
   * the profile shelf), then pages of numbered slots turned like paper (rotateY
   * around the spine), by swipe, arrows or dots. Only the shown page (and the one
   * being turned to) is in the DOM; the pictures of its neighbours are preloaded.
   */
  let album = $state<AlbumDto | null>(null);
  let tone = $state<Tone>('c1');
  let error = $state('');
  let loaded = $state(false);
  let filter = $state<AlbumFilter>('all');

  $effect(() => {
    const name = decodeURIComponent(route.params.name!);
    api
      .get<CollectionDto>('/v1/members/me/collection')
      .then((c) => {
        const i = c.albums.findIndex((a) => a.name === name);
        album = c.albums[i] ?? null;
        tone = bookTone(i);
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

  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- cover ------------------------------------------------------------------
  let opened = $state(false);
  let opening = $state(false);
  let openTimer: ReturnType<typeof setTimeout> | undefined;
  const cover = $derived(album ? coverItem(album) : null);
  function openCover() {
    if (opened || opening) return;
    if (reduce) {
      opened = true;
      return;
    }
    opening = true;
    openTimer = setTimeout(() => {
      opened = true;
      opening = false;
    }, 850);
  }

  // --- pages ------------------------------------------------------------------
  const per = $derived(perPage(album?.total ?? 0));
  const pages = $derived(album ? albumPages(album.items, filter, per) : [[]]);
  let pageNo = $state(0);
  const cur = $derived(Math.min(pageNo, pages.length - 1));

  function setFilter(f: AlbumFilter) {
    if (f === filter) return;
    cancelTurn();
    filter = f;
    pageNo = 0;
  }

  // Preload the pictures of the neighbouring pages, so a turned page is ready.
  const preloaded = new Set<string>();
  $effect(() => {
    for (const p of [cur - 1, cur + 1]) {
      for (const s of pages[p] ?? []) {
        const url = s.item.imageUrl;
        if (preloaded.has(url)) continue;
        preloaded.add(url);
        const img = new Image();
        img.decoding = 'async';
        img.src = url;
      }
    }
  });

  // --- page turning: rotateY around the spine, light and shadow by opacity ------
  let turn = $state<{ dir: 1 | -1; target: number } | null>(null);
  let animating = $state(false);
  let busy = false;
  let turnEl = $state<HTMLElement | null>(null);
  let shadeTurnEl = $state<HTMLElement | null>(null);
  let shadeUnderEl = $state<HTMLElement | null>(null);
  let stageEl = $state<HTMLElement | null>(null);
  let finishTimer: ReturnType<typeof setTimeout> | undefined;
  let angle = 0;

  // The page lying flat underneath: the target when turning forward, the current one when turning back.
  const basePage = $derived(turn ? (turn.dir > 0 ? turn.target : cur) : cur);
  const frontPage = $derived(turn ? (turn.dir > 0 ? cur : turn.target) : cur);

  /** a: 0 = page lies flat on the right, 180 = turned over to the left. */
  function setAngle(a: number) {
    angle = a;
    if (!turnEl) return;
    turnEl.style.transform = `rotateY(${-a}deg)`;
    turnEl.style.opacity = a > 115 ? String(Math.max(0, 1 - (a - 115) / 65)) : '1';
    if (shadeTurnEl) shadeTurnEl.style.opacity = String(Math.min(1, a / 110));
    if (shadeUnderEl) shadeUnderEl.style.opacity = String(Math.max(0, 1 - a / 150));
  }
  async function begin(dir: 1 | -1, target: number, a: number) {
    turn = { dir, target };
    angle = a;
    await tick();
    setAngle(angle);
  }
  function finish(done: boolean) {
    clearTimeout(finishTimer);
    if (done && turn) pageNo = turn.target;
    turn = null;
    animating = false;
    busy = false;
  }
  function cancelTurn() {
    dragging = false;
    startX = null;
    finish(false);
  }
  async function animateTo(a: number, done: boolean) {
    if (reduce) return finish(done);
    animating = true;
    await tick();
    void turnEl?.offsetWidth; // start the transition from the current angle
    setAngle(a);
    const el = turnEl;
    finishTimer = setTimeout(() => finish(done), 650);
    el?.addEventListener('transitionend', function te(e: TransitionEvent) {
      if (e.propertyName !== 'transform' || e.target !== el) return;
      el.removeEventListener('transitionend', te);
      if (turn) finish(done);
    });
  }
  async function go(to: number) {
    if (busy || to === cur || to < 0 || to >= pages.length) return;
    if (reduce) {
      pageNo = to;
      return;
    }
    busy = true;
    const dir = to > cur ? 1 : -1;
    await begin(dir, to, dir > 0 ? 0 : 180);
    animateTo(dir > 0 ? 180 : 0, true);
  }

  // Swipe / drag the page (arrows and dots do the same without a gesture).
  let startX: number | null = null;
  let startY = 0;
  let width = 1;
  let dragging = false;
  function down(e: PointerEvent) {
    if (busy || !opened || (e.pointerType === 'mouse' && e.button !== 0)) return;
    startX = e.clientX;
    startY = e.clientY;
    width = stageEl?.offsetWidth || 1;
    dragging = false;
  }
  function move(e: PointerEvent) {
    if (startX === null) return;
    const dx = e.clientX - startX;
    if (!dragging) {
      if (Math.abs(dx) < 10) return;
      if (Math.abs(e.clientY - startY) > Math.abs(dx)) {
        startX = null; // a vertical scroll
        return;
      }
      const d = dx < 0 ? 1 : -1;
      if (cur + d < 0 || cur + d >= pages.length) {
        startX = null;
        return;
      }
      if (reduce) {
        startX = null;
        return go(cur + d);
      }
      dragging = true;
      busy = true;
      begin(d, cur + d, d > 0 ? 0 : 180);
      try {
        stageEl?.setPointerCapture(e.pointerId);
      } catch {
        /* pointer already gone */
      }
    }
    if (!turn) return;
    const k = Math.max(0, Math.min(180, (Math.abs(dx) / width) * 200));
    setAngle(turn.dir > 0 ? (dx < 0 ? k : 0) : dx > 0 ? 180 - k : 180);
  }
  function up(e: PointerEvent) {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (!dragging) return;
    dragging = false;
    const dir = turn?.dir ?? 1;
    const passed = Math.abs(dx) > width * 0.28 && (dir > 0 ? dx < 0 : dx > 0);
    if (dir > 0) animateTo(passed ? 180 : 0, passed);
    else animateTo(passed ? 0 : 180, passed);
  }

  function key(e: KeyboardEvent) {
    if (!opened || (e.target as HTMLElement)?.closest?.('input, textarea')) return;
    if (e.key === 'ArrowRight') go(cur + 1);
    if (e.key === 'ArrowLeft') go(cur - 1);
  }

  onDestroy(() => {
    clearTimeout(openTimer);
    clearTimeout(finishTimer);
  });
</script>

<svelte:window onkeydown={key} />

{#snippet slot(s: Slot<Item>)}
  {@const i = s.item}
  <div class="slot r-{i.rarity}" class:owned={i.owned} class:missing={!i.owned}>
    <div class="frame">
      {#if i.owned}
        <span class="stk" style:--tilt="{tilt(s.no)}deg">
          <img src={i.imageUrl} alt={itemName(i)} decoding="async" draggable="false" />
          {#if i.rarity === 'legendary'}<span class="holo"></span>{/if}
          <span class="no" aria-hidden="true">{s.no}</span>
          {#if i.isNew}<span class="new-badge">{t('child_album.new_badge')}</span>{/if}
        </span>
      {:else}
        <span class="no" aria-hidden="true">{s.no}</span>
        <span class="sil" role="img" aria-label={t('child_album.missing_slot_aria', { number: s.no })} style:--src={`url("${i.imageUrl}")`}></span>
        <span class="qm" aria-hidden="true">?</span>
      {/if}
    </div>
    <div class="nm">
      {i.owned ? itemName(i) : t('child_album.unknown_name')}
      {#if i.rarity !== 'common'}<span class="chip-r {i.rarity}">{rarityLabel(i.rarity)}</span>{/if}
    </div>
  </div>
{/snippet}

{#snippet leaf(p: number, under: boolean)}
  {@const slots = pages[p] ?? []}
  <div class="leaf card">
    <div class="lf-head"><b>{album ? albumTitle(album) : ''}</b><span>{pageRange(slots)}</span></div>
    {#if slots.length}
      <div class="slots" class:n6={per === 6}>
        {#each slots as s (s.no)}{@render slot(s)}{/each}
      </div>
    {:else}
      <p class="muted nothing">{t(filter === 'missing' ? 'child_album.all_owned' : 'child_album.nothing_here')}</p>
    {/if}
    <div class="lf-foot" aria-hidden="true">— {p + 1} —</div>
    {#if under}<span class="shade under" bind:this={shadeUnderEl}></span>{/if}
  </div>
{/snippet}

<main class="screen">
  <BackHeader title={album ? albumTitle(album) : t('child_album.fallback_title')} back="/child/profile">
    {#snippet action()}
      {#if album}
        <button
          class="fav-star"
          aria-pressed={favorite}
          aria-label={t(favorite ? 'child_album.favorite_on_aria' : 'child_album.favorite_off_aria')}
          onclick={toggleFavorite}
          use:pending={favBusy}
        >
          <Icon name="star" size={22} filled={favorite} />
        </button>
      {/if}
    {/snippet}
  </BackHeader>
  {#if error}<div class="error-box">{error}</div>{/if}
  {#if favError}<div class="error-box" role="alert">{favError}</div>{/if}
  {#if album}
    <div class="bk-area" class:closed={!opened && !opening}>
      <div class="top">
        <b>{t('child_album.progress', { owned: album.owned, total: album.total })}</b>
        <span class="bar"><span style:width="{percent(album.owned, album.total)}%"></span></span>
        <span class="muted small">{toGoText(album.owned, album.total)}</span>
      </div>
      <div class="segmented" role="group" aria-label={t('child_album.filter_aria')}>
        <button aria-pressed={filter === 'all'} onclick={() => setFilter('all')}>{t('child_album.filter_all')}</button>
        <button aria-pressed={filter === 'owned'} onclick={() => setFilter('owned')}>{t('child_album.filter_owned')}</button>
        <button aria-pressed={filter === 'missing'} onclick={() => setFilter('missing')}>{t('child_album.filter_missing')}</button>
      </div>
      <div
        class="bk-stage"
        role="region"
        aria-label={t('child_album.page_aria', { page: cur + 1 })}
        class:anim={animating}
        bind:this={stageEl}
        onpointerdown={down}
        onpointermove={move}
        onpointerup={up}
        onpointercancel={up}
      >
        <div class="bk-board {tone}">
          <div class="bk-stack">
            {@render leaf(basePage, !!turn)}
            {#if turn}
              <div class="turn" bind:this={turnEl} aria-hidden="true">
                <div class="face front">
                  {@render leaf(frontPage, false)}
                  <span class="shade" bind:this={shadeTurnEl}></span>
                </div>
                <div class="face back"></div>
              </div>
            {/if}
          </div>
        </div>
      </div>
      <nav class="pager" aria-label={t('child_album.pager_aria')}>
        <button class="icon-btn" aria-label={t('child_album.prev_page_aria')} disabled={cur === 0} onclick={() => go(cur - 1)}>
          <Icon name="back" />
        </button>
        <div class="pg-mid">
          <span aria-live="polite">{t('child_album.page_of', { page: cur + 1, total: pages.length })}</span>
          {#if pages.length > 1 && pages.length <= 14}
            <div class="dots">
              {#each pages as _, p (p)}
                <button aria-label={t('child_album.page_aria', { page: p + 1 })} aria-current={p === cur ? 'true' : undefined} onclick={() => go(p)}></button>
              {/each}
            </div>
          {/if}
        </div>
        <button class="icon-btn" aria-label={t('child_album.next_page_aria')} disabled={cur === pages.length - 1} onclick={() => go(cur + 1)}>
          <Icon name="chevron" />
        </button>
      </nav>
      <p class="muted small hint">{t('child_album.hint')}</p>

      {#if !opened}
        <button class="bk-cover {tone}" class:opening onclick={openCover} aria-label={t('child_album.open_cover_aria', { album: albumTitle(album), owned: album.owned, total: album.total })}>
          <span class="ribbon" aria-hidden="true">{album.owned}/{album.total}</span>
          <span class="cv-kicker" aria-hidden="true">{t('child_album.cover_kicker')}</span>
          <span class="cv-window" aria-hidden="true">
            {#if cover?.owned}
              <img src={cover.item.imageUrl} alt="" decoding="async" />
              {#if cover.item.rarity === 'legendary'}<span class="holo"></span>{/if}
            {:else if cover}
              <span class="sil" style:--src={`url("${cover.item.imageUrl}")`}></span>
            {/if}
          </span>
          <!-- album.name is the Polish identity (routes, favourite); the cover shows the name in the app language like the header. -->
          <span class="cv-title" aria-hidden="true">{albumTitle(album)}</span>
          <span class="cv-bar" aria-hidden="true"><span style:width="{percent(album.owned, album.total)}%"></span></span>
          <span class="cv-hint" aria-hidden="true">{t('child_album.cover_hint')} <Icon name="chevron" size={22} stroke={2.4} /></span>
        </button>
      {/if}
    </div>
  {:else if !error && !loaded}
    <BusyDuck />
  {/if}
</main>

<style>
  /* Favourite album star (same token pairs as the .chip it replaced). */
  .fav-star {
    appearance: none;
    flex: none;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    border: 1.5px solid var(--border);
    background: var(--surface);
    color: var(--text);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }
  .fav-star[aria-pressed='true'] {
    border-color: var(--accent);
    background: var(--accent-soft);
    color: var(--accent-ink);
  }
  .bk-area {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 12px;
    perspective: 2200px;
  }
  /* While the cover is closed, the pages wait hidden underneath (and out of reach of taps and readers). */
  .closed > .top,
  .closed > .segmented,
  .closed > .bk-stage,
  .closed > .pager,
  .closed > .hint {
    visibility: hidden;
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

  /* --- the open book ------------------------------------------------------- */
  .bk-stage {
    position: relative;
    perspective: 1000px;
    touch-action: pan-y;
    user-select: none;
    -webkit-user-select: none;
  }
  /* Hard cover peeking out around the pages: the colour of this album's book on the shelf. */
  .bk-board {
    position: relative;
    padding: 6px 9px 10px 5px;
    border-radius: 4px 12px 12px 4px;
    box-shadow:
      inset 5px 0 0 rgba(0, 0, 0, 0.22),
      0 10px 18px -8px rgba(0, 0, 0, 0.45);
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
  /* The pale tones melt into light page backgrounds: a darker edge keeps the book's outline. */
  .bk-board.c2,
  .bk-board.c3 {
    box-shadow:
      inset 0 0 0 2px rgba(0, 0, 0, 0.2),
      inset 5px 0 0 rgba(0, 0, 0, 0.22),
      0 10px 18px -8px rgba(0, 0, 0, 0.45);
  }
  .bk-stack {
    position: relative;
    perspective: 1800px;
    perspective-origin: 0 50%;
    /* page edges under the current page */
    box-shadow:
      2px 2px 0 -1px var(--card-bg),
      2px 2px 0 0 rgba(0, 0, 0, 0.2),
      4px 4px 0 -1px var(--card-bg),
      4px 4px 0 0 rgba(0, 0, 0, 0.2);
    border-radius: 2px 8px 8px 2px;
  }
  /* A page: the .card token block (paper in guild, lanterns, detective) without the card's frame decorations. */
  /* A page fits the screen with the pager under it (header, filter, pager, hint and tab bar
     take about 375px), between a floor that still shows three rows and the mockup's height. */
  .leaf.card {
    position: relative;
    height: 548px;
    height: clamp(390px, calc(100vh - 375px), 548px);
    padding: 10px 12px 8px 22px;
    border: 0;
    border-radius: 2px 8px 8px 2px;
    box-shadow: none;
    clip-path: none;
    background: var(--card-bg);
    color: var(--text);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  /* gutter: the page bends into the spine */
  .leaf::before {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    width: 26px;
    background: linear-gradient(90deg, rgba(0, 0, 0, 0.22), rgba(0, 0, 0, 0.06) 45%, rgba(0, 0, 0, 0));
    pointer-events: none;
    z-index: 4;
  }
  .lf-head,
  .lf-foot {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 8px;
    color: var(--muted);
    font-size: 0.72rem;
    font-weight: 700;
  }
  .lf-head {
    padding-bottom: 6px;
    margin-bottom: 8px;
    border-bottom: 2px dotted var(--muted);
  }
  .lf-head b {
    font-family: var(--font-display);
    color: var(--text);
    font-size: 0.85rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .lf-head span {
    flex: none;
  }
  .lf-foot {
    margin-top: auto;
    padding-top: 4px;
    justify-content: center;
  }
  .nothing {
    margin: auto;
    text-align: center;
  }
  /* Always three rows, so slots keep their size on a short last page; frames take what is left after the names. */
  .slots {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    grid-template-rows: repeat(3, minmax(0, 1fr));
    gap: 6px 10px;
    padding-top: 4px;
  }
  .slots.n6 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 6px 18px;
    padding: 0 6px;
  }

  /* --- one numbered slot --------------------------------------------------- */
  .slot {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
    min-width: 0;
    min-height: 0;
  }
  .frame {
    position: relative;
    flex: 1 1 0;
    min-height: 0;
    width: 100%;
    border-radius: 10px;
    background: var(--surface-2);
    border: 2px dashed var(--muted);
    color: var(--text);
  }
  .frame .sil {
    position: absolute;
    top: 12%;
    left: 12%;
    width: 76%;
    height: 76%;
  }
  .frame .no {
    position: absolute;
    left: 6px;
    top: 3px;
    font-size: 0.7rem;
    font-weight: 800;
    color: var(--muted);
  }
  .qm {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    font-family: var(--font-display);
    font-weight: 800;
    font-size: 1.5rem;
    line-height: 1;
  }
  /* Owned: a sticker stuck in, slightly bigger than its slot, tilted, with a shadow. */
  .stk {
    position: absolute;
    top: -4px;
    right: -4px;
    bottom: -4px;
    left: -4px;
    border-radius: 9px;
    background: var(--surface);
    box-shadow:
      0 0 0 1px rgba(0, 0, 0, 0.1),
      0 4px 7px -2px rgba(0, 0, 0, 0.4);
    transform: rotate(var(--tilt, -2deg));
  }
  .stk img {
    position: absolute;
    top: 5px;
    left: 5px;
    width: calc(100% - 10px);
    height: calc(100% - 10px);
    object-fit: contain;
    pointer-events: none;
  }
  /* the gloss of a fresh sticker */
  .stk::after {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    border-radius: inherit;
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.45), rgba(255, 255, 255, 0) 38%);
    pointer-events: none;
  }
  .stk .no {
    position: absolute;
    top: auto;
    left: 6px;
    bottom: 2px;
    z-index: 2;
    font-size: 0.62rem;
    font-weight: 800;
    color: var(--muted);
  }
  .slot .new-badge {
    top: -10px;
    right: -8px;
  }
  .owned .frame {
    border-style: solid;
  }
  /* Rarity: blue frame for rare, golden slot with holo for legendary (fixed palette). */
  .r-rare .frame {
    border-color: var(--r-rare);
  }
  .r-rare .stk {
    box-shadow:
      0 0 0 3px var(--r-rare),
      0 4px 8px -2px rgba(0, 0, 0, 0.45);
  }
  .r-legendary .frame {
    border-color: var(--r-leg);
    background: linear-gradient(135deg, var(--r-leg-bg1), var(--r-leg-bg2));
    color: var(--r-leg-chip);
  }
  .r-legendary .frame .no,
  .r-legendary .stk .no {
    color: var(--r-leg-chip);
  }
  .r-legendary .stk {
    background: linear-gradient(135deg, var(--r-leg-bg1), var(--r-leg-bg2) 60%, var(--r-leg-bg1));
    box-shadow:
      0 0 0 3px var(--r-leg),
      0 0 14px 2px rgba(255, 200, 40, 0.65),
      0 4px 8px -2px rgba(0, 0, 0, 0.45);
  }
  .nm {
    font-size: 0.68rem;
    font-weight: 700;
    line-height: 1.15;
    text-align: center;
    color: var(--text);
    overflow-wrap: anywhere;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    min-height: 2.3em;
    padding-top: 3px;
    flex: none;
  }
  .missing .nm {
    color: var(--muted);
  }
  .n6 .nm {
    font-size: 0.74rem;
  }

  /* Holo sweep over owned legendaries: one pseudo-element, transform only. */
  .holo {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    overflow: hidden;
    border-radius: inherit;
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

  /* --- pager: "Strona 2 z 5" + dots ---------------------------------------- */
  .pager {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
  }
  .pager .icon-btn[disabled] {
    visibility: hidden;
  }
  .pg-mid {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 5px;
    color: var(--muted);
    font-size: 0.82rem;
    font-weight: 700;
  }
  .hint {
    margin: -6px 0 0;
    text-align: center;
  }
  .dots {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 4px;
  }
  .dots button {
    appearance: none;
    border: 0;
    padding: 0;
    width: 18px;
    height: 18px;
    background: transparent;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .dots button::before {
    content: '';
    display: block;
    width: 8px;
    height: 8px;
    border-radius: 4px;
    background: var(--muted);
    opacity: 0.55;
    transition: transform 0.2s;
  }
  .dots button[aria-current='true']::before {
    background: var(--text);
    opacity: 1;
    transform: scaleX(2);
  }

  /* --- page turning -------------------------------------------------------- */
  .turn {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 5;
    transform-origin: 0 50%;
    transform-style: preserve-3d;
  }
  .turn .face {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    -webkit-backface-visibility: hidden;
    backface-visibility: hidden;
  }
  .turn .back {
    transform: rotateY(180deg);
    background: var(--card-bg);
    border-radius: 8px 2px 2px 8px;
  }
  .turn .back::after {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    border-radius: inherit;
    background: linear-gradient(270deg, rgba(0, 0, 0, 0.25), rgba(0, 0, 0, 0.06) 30%, rgba(0, 0, 0, 0.14));
  }
  /* light falling on the lifting page, and the shadow it casts on the page below */
  .shade {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 6;
    pointer-events: none;
    border-radius: inherit;
    background: linear-gradient(90deg, rgba(0, 0, 0, 0) 10%, rgba(0, 0, 0, 0.32) 70%, rgba(0, 0, 0, 0.5));
    opacity: 0;
  }
  .shade.under {
    background: linear-gradient(90deg, rgba(0, 0, 0, 0.45), rgba(0, 0, 0, 0.1) 60%, rgba(0, 0, 0, 0));
  }
  .anim .turn {
    transition:
      transform 0.55s cubic-bezier(0.3, 0.1, 0.25, 1),
      opacity 0.55s;
  }
  .anim .shade {
    transition: opacity 0.55s;
  }

  /* --- cover (closed album) ------------------------------------------------- */
  .bk-cover {
    appearance: none;
    border: 0;
    font: inherit;
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 20;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 14px;
    padding: 40px 26px 30px 44px;
    border-radius: 6px 18px 18px 6px;
    text-align: center;
    cursor: pointer;
    transform-origin: 0 50%;
    box-shadow:
      inset 18px 0 0 rgba(0, 0, 0, 0.2),
      inset 21px 0 0 rgba(255, 255, 255, 0.12),
      6px 0 0 -2px var(--card-bg),
      7px 0 0 -2px rgba(0, 0, 0, 0.25),
      10px 0 0 -4px var(--card-bg),
      11px 0 0 -4px rgba(0, 0, 0, 0.25),
      0 14px 24px -10px rgba(0, 0, 0, 0.55);
    /* the book comes off the shelf and grows into the cover */
    animation: cover-in 0.5s cubic-bezier(0.25, 0.8, 0.3, 1) backwards;
  }
  .bk-cover.c2,
  .bk-cover.c3 {
    box-shadow:
      inset 0 0 0 2px rgba(0, 0, 0, 0.2),
      inset 18px 0 0 rgba(0, 0, 0, 0.2),
      inset 21px 0 0 rgba(255, 255, 255, 0.12),
      6px 0 0 -2px var(--card-bg),
      7px 0 0 -2px rgba(0, 0, 0, 0.25),
      10px 0 0 -4px var(--card-bg),
      11px 0 0 -4px rgba(0, 0, 0, 0.25),
      0 14px 24px -10px rgba(0, 0, 0, 0.55);
  }
  @keyframes cover-in {
    0% {
      opacity: 0;
      transform: translateY(40px) scale(0.42);
    }
    100% {
      opacity: 1;
      transform: none;
    }
  }
  /* corner protectors */
  .bk-cover::before,
  .bk-cover::after {
    content: '';
    position: absolute;
    right: 0;
    width: 46px;
    height: 46px;
    background: currentColor;
    opacity: 0.18;
  }
  .bk-cover::before {
    top: 0;
    border-radius: 0 18px 0 0;
    clip-path: polygon(0 0, 100% 0, 100% 100%);
  }
  .bk-cover::after {
    bottom: 0;
    border-radius: 0 0 18px 0;
    clip-path: polygon(100% 0, 100% 100%, 0 100%);
  }
  .cv-kicker {
    font-size: 0.78rem;
    font-weight: 800;
    letter-spacing: 3px;
    text-transform: uppercase;
  }
  .cv-window {
    position: relative;
    flex: none;
    width: 196px;
    height: 196px;
    border-radius: 50%;
    background: var(--surface);
    color: var(--text);
    box-shadow:
      0 0 0 6px currentColor,
      inset 0 4px 10px rgba(0, 0, 0, 0.25);
  }
  .c1 .cv-window {
    box-shadow:
      0 0 0 6px var(--accent-text),
      inset 0 4px 10px rgba(0, 0, 0, 0.25);
  }
  .cv-window img,
  .cv-window .sil {
    position: absolute;
    top: 14px;
    left: 14px;
    width: 168px;
    height: 168px;
    object-fit: contain;
    transform: rotate(-4deg);
  }
  .cv-window .holo {
    border-radius: 50%;
  }
  .cv-title {
    font-family: var(--font-display);
    font-weight: 800;
    font-size: 2rem;
    line-height: 1.05;
    overflow-wrap: anywhere;
  }
  .cv-bar {
    position: relative;
    width: 70%;
    height: 8px;
    border-radius: 4px;
    overflow: hidden;
  }
  .cv-bar::before {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    background: currentColor;
    opacity: 0.28;
  }
  .cv-bar span {
    position: relative;
    display: block;
    height: 100%;
    background: currentColor;
  }
  .cv-hint {
    margin-top: 10px;
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 800;
    font-size: 0.95rem;
  }
  .cv-hint :global(svg) {
    animation: nudge 1.4s ease-in-out infinite;
  }
  @keyframes nudge {
    0%,
    100% {
      transform: translateX(0);
    }
    50% {
      transform: translateX(6px);
    }
  }
  /* The bookmark with the score. */
  .ribbon {
    position: absolute;
    right: 34px;
    top: -6px;
    z-index: 2;
    background: var(--surface);
    color: var(--text);
    font-size: 0.95rem;
    font-weight: 800;
    line-height: 1;
    padding: 10px 8px 18px;
    clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%);
  }
  .bk-cover.opening {
    transition:
      transform 0.8s cubic-bezier(0.4, 0.1, 0.3, 1),
      opacity 0.8s ease-in;
    transform: rotateY(-115deg);
    opacity: 0;
    pointer-events: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .anim .turn,
    .anim .shade,
    .bk-cover.opening,
    .dots button::before {
      transition: none;
    }
    .bk-cover,
    .cv-hint :global(svg) {
      animation: none;
    }
    .holo::before {
      animation: none;
      transform: translateX(120%);
      opacity: 0.6;
    }
  }
</style>
