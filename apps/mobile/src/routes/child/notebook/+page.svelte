<script lang="ts">
  /**
   * Notesik (1.0.30): a free sticker notebook. The child sticks any of their
   * stickers on pages (as many times as they like; nothing leaves the album),
   * moves, turns and resizes them, and picks each page's paper. Edits are kept
   * on the phone and saved to the account (lib/notebook.svelte.ts).
   */
  import { addBlocked, canAddPage, emptyPage, newSticker, step, type NotebookPage as Page, type Paper, type PlacedSticker, type StepAction } from '@choreapp/core';
  import type { CollectionDto, ItemDto } from '@choreapp/shared';
  import { onDestroy } from 'svelte';
  import { api } from '#lib/api.js';
  import BackHeader from '#lib/components/BackHeader.svelte';
  import BusyDuck from '#lib/components/BusyDuck.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import NotebookPage from '#lib/components/NotebookPage.svelte';
  import PaperPicker from '#lib/components/PaperPicker.svelte';
  import StickerPicker from '#lib/components/StickerPicker.svelte';
  import { t } from '#lib/i18n.svelte.js';
  import { errorMessage } from '#lib/messages.js';
  import { notebook } from '#lib/notebook.svelte.js';
  import { session } from '#lib/session.svelte.js';

  let collection = $state<CollectionDto | null>(null);
  let error = $state('');

  $effect(() => {
    const id = session.me?.id;
    if (id) void notebook.open(id);
  });
  $effect(() => {
    api
      .get<CollectionDto>('/v1/members/me/collection')
      .then((c) => (collection = c))
      .catch((e) => (error = errorMessage(e)));
  });
  onDestroy(() => void notebook.flush(session.me?.id));

  /** The child's stickers by id: pictures (fresh signed URLs) and names. */
  const items = $derived(new Map<string, ItemDto>((collection?.albums ?? []).flatMap((a) => a.items.filter((i) => i.owned).map((i) => [i.id, i] as const))));

  const pages = $derived(notebook.pages);
  let pageNo = $state(0);
  const cur = $derived(Math.min(pageNo, pages.length - 1));
  const page = $derived(pages[cur]!);
  let selected = $state<number | null>(null);
  const blocked = $derived(addBlocked(pages, cur));

  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /** Which way the last page turn went, for the slide-in (none with reduced motion). */
  let turnDir = $state<1 | -1 | 0>(0);

  function setPage(next: Page) {
    notebook.change(pages.map((p, i) => (i === cur ? next : p)));
  }
  function setStickers(stickers: PlacedSticker[]) {
    setPage({ ...page, stickers });
  }
  function go(to: number) {
    if (to < 0 || to >= pages.length || to === cur) return;
    turnDir = reduce ? 0 : to > cur ? 1 : -1;
    selected = null;
    pageNo = to;
  }

  let pickerOpen = $state(false);
  function pick(item: ItemDto) {
    pickerOpen = false;
    if (addBlocked(pages, cur)) return;
    setStickers([...page.stickers, newSticker(item.id)]);
    selected = page.stickers.length - 1;
  }

  let paperOpen = $state(false);
  function setPaper(bg: Paper) {
    setPage({ ...page, bg });
  }

  function addPage() {
    if (!canAddPage(pages)) return;
    notebook.change([...pages, emptyPage()]);
    go(pages.length - 1);
  }

  function apply(action: StepAction) {
    const s = selected === null ? undefined : page.stickers[selected];
    if (selected === null || !s) return;
    const list = page.stickers.slice();
    list[selected] = step(s, action);
    setStickers(list);
  }
  function remove() {
    if (selected === null) return;
    const index = selected;
    selected = null;
    setStickers(page.stickers.filter((_, i) => i !== index));
  }

  const MOVES: { action: StepAction; icon: 'back' | 'up' | 'down' | 'chevron'; label: 'child_notebook.move_left' | 'child_notebook.move_up' | 'child_notebook.move_down' | 'child_notebook.move_right' }[] = [
    { action: 'left', icon: 'back', label: 'child_notebook.move_left' },
    { action: 'up', icon: 'up', label: 'child_notebook.move_up' },
    { action: 'down', icon: 'down', label: 'child_notebook.move_down' },
    { action: 'right', icon: 'chevron', label: 'child_notebook.move_right' },
  ];
</script>

<main class="screen">
  <BackHeader title={t('child_notebook.title')} back="/child/profile" />
  {#if error}<div class="error-box">{error}</div>{/if}

  {#if notebook.ready && notebook.member === session.me?.id}
    <div class="nb-stage">
      {#key cur}
        <div class="nb-turn" class:from-right={turnDir > 0} class:from-left={turnDir < 0}>
          <NotebookPage {page} pageNo={cur} {items} bind:selected onchange={setStickers} onswipe={(d) => go(cur + d)} />
        </div>
      {/key}
    </div>

    {#if selected !== null && page.stickers[selected]}
      <div class="bar" role="toolbar" aria-label={t('child_notebook.edit_aria')}>
        <div class="tools">
          {#each MOVES as m (m.action)}
            <button type="button" class="icon-btn tool" aria-label={t(m.label)} onclick={() => apply(m.action)}><Icon name={m.icon} /></button>
          {/each}
          <button type="button" class="icon-btn tool" aria-label={t('child_notebook.smaller')} onclick={() => apply('smaller')}><Icon name="minus" /></button>
          <button type="button" class="icon-btn tool" aria-label={t('child_notebook.bigger')} onclick={() => apply('bigger')}><Icon name="plus" /></button>
          <button type="button" class="icon-btn tool" aria-label={t('child_notebook.rotate_left')} onclick={() => apply('rotate_left')}><Icon name="rotate-left" /></button>
          <button type="button" class="icon-btn tool" aria-label={t('child_notebook.rotate_right')} onclick={() => apply('rotate_right')}><Icon name="rotate-right" /></button>
        </div>
        <div class="inline actions">
          <button type="button" class="btn danger small grow" onclick={remove}><Icon name="trash" size={18} /> {t('child_notebook.remove')}</button>
          <button type="button" class="btn primary small grow" onclick={() => (selected = null)}><Icon name="check" size={18} /> {t('child_notebook.done')}</button>
        </div>
      </div>
    {:else}
      <div class="inline actions">
        {#if blocked}
          <span class="badge full">{t(blocked === 'page_full' ? 'child_notebook.page_full' : 'child_notebook.notebook_full')}</span>
        {:else}
          <button type="button" class="btn primary small grow" onclick={() => (pickerOpen = true)} disabled={!collection}>
            <Icon name="plus" size={18} />
            {t('child_notebook.add_sticker')}
          </button>
        {/if}
        <button type="button" class="btn small grow" onclick={() => (paperOpen = true)}><Icon name="paper" size={18} /> {t('child_notebook.paper')}</button>
        {#if canAddPage(pages)}
          <button type="button" class="btn small grow" onclick={addPage}><Icon name="book" size={18} /> {t('child_notebook.add_page')}</button>
        {/if}
      </div>
    {/if}

    {#if pages.length > 1}
      <nav class="pager" aria-label={t('child_notebook.pager_aria')}>
        <button class="icon-btn" aria-label={t('child_album.prev_page_aria')} disabled={cur === 0} onclick={() => go(cur - 1)}>
          <Icon name="back" />
        </button>
        <div class="pg-mid">
          <span aria-live="polite">{t('child_album.page_of', { page: cur + 1, total: pages.length })}</span>
          <div class="dots">
            {#each pages as _, p (p)}
              <button aria-label={t('child_album.page_aria', { page: p + 1 })} aria-current={p === cur ? 'true' : undefined} onclick={() => go(p)}></button>
            {/each}
          </div>
        </div>
        <button class="icon-btn" aria-label={t('child_album.next_page_aria')} disabled={cur === pages.length - 1} onclick={() => go(cur + 1)}>
          <Icon name="chevron" />
        </button>
      </nav>
    {/if}
    <p class="muted small hint">{t('child_notebook.hint')}</p>
  {:else if !error}
    <BusyDuck />
  {/if}
</main>

<StickerPicker bind:open={pickerOpen} albums={collection?.albums ?? []} onpick={pick} />
<PaperPicker bind:open={paperOpen} paper={page.bg} onpick={setPaper} />

<style>
  /* The page fits the screen with the buttons, pager and tab bar below it (about 330px). */
  .nb-stage {
    width: 100%;
    width: min(100%, max(240px, calc((100vh - 330px) / 1.4142)));
    margin: 0 auto;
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
  .bar {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .tools {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 4px;
  }
  .tool {
    background: var(--surface-2);
    color: var(--text);
  }
  .actions {
    flex-wrap: nowrap;
  }
  .grow {
    flex: 1;
    min-width: 0;
  }
  .full {
    flex: 1;
    justify-content: center;
    min-height: 36px;
    white-space: normal;
    text-align: center;
  }
  .hint {
    margin: 0;
    text-align: center;
  }
  /* --- pager: "Strona 2 z 5" + dots (as in the album) ---------------------- */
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
  @media (prefers-reduced-motion: reduce) {
    .nb-turn.from-right,
    .nb-turn.from-left {
      animation: none;
    }
    .dots button::before {
      transition: none;
    }
  }
</style>
