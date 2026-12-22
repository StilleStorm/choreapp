<script lang="ts">
  /**
   * The child's notesik for an adult of the family (1.0.31): read only, page by
   * page. Nothing is kept on this phone and nothing is ever written: the list
   * of pages comes from the server, each page when it is shown (the ones next
   * to it a little ahead), with its stickers from the child's collection.
   * The same page component as the child's screen in its read-only mode, so
   * page turns stay in two frames (paper, stickers and texts first).
   */
  import { normalizePage, type NotebookPage as Page } from '@choreapp/core';
  import type { CollectionDto, ItemDto, NotebookIndexDto, NotebookPageDto } from '@choreapp/shared';
  import { page as route } from '$app/state';
  import { api } from '#lib/api.js';
  import BackHeader from '#lib/components/BackHeader.svelte';
  import BusyDuck from '#lib/components/BusyDuck.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import NotebookPage from '#lib/components/NotebookPage.svelte';
  import { warmInk } from '#lib/components/NotebookInk.svelte';
  import { t } from '#lib/i18n.svelte.js';
  import { errorMessage } from '#lib/messages.js';
  import { NOTEBOOK_STAMPS } from '#lib/notebook-stamps/index.js';
  import { perfMark, whenIdle } from '#lib/notebookDraw.js';
  import { session } from '#lib/session.svelte.js';

  const childId = $derived(route.params.id!);
  const child = $derived(session.member(childId));

  let ids = $state<string[] | null>(null);
  /** Pages as they arrive: plain objects, replaced whole (no deep proxies over the points). */
  let pages = $state.raw<Record<string, Page>>({});
  let collection = $state<CollectionDto | null>(null);
  let error = $state('');

  $effect(() => {
    const id = childId;
    ids = null;
    pages = {};
    Promise.all([api.get<NotebookIndexDto>(`/v1/members/${id}/notebook`), api.get<CollectionDto>(`/v1/members/${id}/collection`)])
      .then(([ix, col]) => {
        ids = ix.pages.map((p) => p.id);
        collection = col;
      })
      .catch((e) => (error = errorMessage(e)));
  });

  const loading = new Set<string>();
  async function fetchPage(pageId: string) {
    if (pages[pageId] || loading.has(pageId)) return;
    loading.add(pageId);
    try {
      const r = await api.get<NotebookPageDto>(`/v1/members/${childId}/notebook/pages/${pageId}`);
      pages = { ...pages, [pageId]: normalizePage(r.page) };
    } catch (e) {
      error = errorMessage(e);
    } finally {
      loading.delete(pageId);
    }
  }

  /** The child's stickers by id: pictures (fresh signed URLs) and names. */
  const items = $derived(new Map<string, ItemDto>((collection?.albums ?? []).flatMap((a) => a.items.filter((i) => i.owned).map((i) => [i.id, i] as const))));
  const stampsById = new Map(NOTEBOOK_STAMPS.map((s) => [s.id, s]));

  let pageNo = $state(0);
  const total = $derived(ids?.length ?? 0);
  const cur = $derived(Math.max(0, Math.min(pageNo, total - 1)));
  const curId = $derived(ids?.[cur]);
  const shown = $derived(curId ? pages[curId] : undefined);
  let dark = $state(false);

  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let turnDir = $state<1 | -1 | 0>(0);
  let turned = $state(false);
  function go(to: number) {
    if (to < 0 || to >= total || to === cur) return;
    perfMark('nb:turn');
    turned = true;
    turnDir = reduce ? 0 : to > cur ? 1 : -1;
    pageNo = to;
  }

  // The shown page now; the ones next to it (and their lines' paths) when the phone is idle.
  $effect(() => {
    if (curId) void fetchPage(curId);
  });
  $effect(() => {
    const list = ids;
    const at = cur;
    const have = pages;
    if (!list) return;
    let stopped = false;
    const timer = setTimeout(
      () =>
        whenIdle(() => {
          if (stopped) return;
          for (const n of [at + 1, at - 1]) {
            const id = list[n];
            if (!id) continue;
            const p = have[id];
            if (p) warmInk(p.ink);
            else void fetchPage(id);
          }
        }),
      400,
    );
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  });
</script>

<main class="screen nb-view">
  <BackHeader title={t('parent_notebook.title', { name: child?.name ?? t('parent_kid.fallback_title') })} back="/parent/kids/{childId}" />
  {#if error}<div class="error-box">{error}</div>{/if}

  {#if ids && collection}
    {#if total === 0}
      <p class="card empty">{t('parent_notebook.empty')}</p>
    {:else}
      <p class="muted small hint">{t('parent_notebook.read_only_hint')}</p>
      <div class="nb-fit">
        {#key cur}
          <div class="nb-turn" class:from-right={turnDir > 0} class:from-left={turnDir < 0}>
            {#if shown}
              <NotebookPage
                page={shown}
                pageNo={cur}
                {items}
                stamps={stampsById}
                mode="stickers"
                readonly
                bind:dark
                onchange={() => {}}
                onswipe={(d) => go(cur + d)}
                defer={turned}
              />
            {:else}
              <div class="nb-wait"><BusyDuck /></div>
            {/if}
          </div>
        {/key}
      </div>
      {#if total > 1}
        <nav class="pager" aria-label={t('child_notebook.pager_aria')}>
          <button class="icon-btn" aria-label={t('child_album.prev_page_aria')} disabled={cur === 0} onclick={() => go(cur - 1)}>
            <Icon name="back" />
          </button>
          <span aria-live="polite">{t('child_album.page_of', { page: cur + 1, total })}</span>
          <button class="icon-btn" aria-label={t('child_album.next_page_aria')} disabled={cur === total - 1} onclick={() => go(cur + 1)}>
            <Icon name="chevron" />
          </button>
        </nav>
      {/if}
    {/if}
  {:else if !error}
    <BusyDuck />
  {/if}
</main>

<style>
  .hint {
    margin: 0;
    text-align: center;
  }
  /* As wide as the window's height allows (header, hint and pager above and below; no dvh in Chrome 88). */
  .nb-fit {
    width: 100%;
    max-width: calc((100vh - var(--tabbar-h) - var(--safe-bottom) - 230px) / 1.4142);
    min-width: 200px;
    margin: 0 auto;
  }
  .nb-wait {
    aspect-ratio: 1 / 1.4142;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .nb-turn.from-right {
    animation: from-right 0.28s ease-out;
  }
  .nb-turn.from-left {
    animation: from-left 0.28s ease-out;
  }
  @keyframes from-right {
    from {
      opacity: 0;
      transform: translateX(24px) rotate(1deg);
    }
  }
  @keyframes from-left {
    from {
      opacity: 0;
      transform: translateX(-24px) rotate(-1deg);
    }
  }
  .pager {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
    height: 44px;
    font-weight: 700;
    font-size: 0.9rem;
  }
  .pager .icon-btn[disabled] {
    visibility: hidden;
  }
  @media (prefers-reduced-motion: reduce) {
    .nb-turn.from-right,
    .nb-turn.from-left {
      animation: none;
    }
  }
</style>
