<script lang="ts">
  /**
   * Notesik (1.0.30): a free notebook. The child sticks any of their stickers
   * on pages (as many times as they like; nothing leaves the album), draws
   * with pens, felt-tips, highlighters, crayons, a brush and paints, puts
   * built-in stamps and writes short texts with the keyboard; picks each
   * page's paper. Modes keep the fingers apart: in each mode only its own
   * things move. Undo / redo cover every change of the page while it is open.
   * Edits are kept on the phone and saved page by page (lib/notebook.svelte.ts).
   * When an adult allows it, the child can share a page as a picture made on
   * the phone (lib/notebookShare.ts); otherwise there is no share button.
   */
  import {
    NOTEBOOK,
    STAMP_SIZE,
    STICKER_SIZE,
    TEXT_SIZE,
    addBlocked,
    asPlacement,
    canAddPage,
    cleanText,
    fromPlacement,
    inkFull,
    newSticker,
    newText,
    stampsFull,
    step,
    textsFull,
    type NotebookPage as Page,
    type Paper,
    type StepAction,
  } from '@choreapp/core';
  import type { CollectionDto, ItemDto } from '@choreapp/shared';
  import { onDestroy, tick } from 'svelte';
  import { api } from '#lib/api.js';
  import BackHeader from '#lib/components/BackHeader.svelte';
  import BusyDuck from '#lib/components/BusyDuck.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import NotebookPage, { type NotebookMode, type ObjectLayer } from '#lib/components/NotebookPage.svelte';
  import NotebookToolIcon from '#lib/components/NotebookToolIcon.svelte';
  import PaperPicker from '#lib/components/PaperPicker.svelte';
  import Sheet from '#lib/components/Sheet.svelte';
  import StampPicker from '#lib/components/StampPicker.svelte';
  import StickerPicker from '#lib/components/StickerPicker.svelte';
  import { t } from '#lib/i18n.svelte.js';
  import { errorMessage } from '#lib/messages.js';
  import { NOTEBOOK_STAMPS, type NotebookStamp } from '#lib/notebook-stamps/index.js';
  import { notebook } from '#lib/notebook.svelte.js';
  import { DRAW_TOOLS, PALETTE, colorKey, colorOf, type DrawTool } from '#lib/notebookDraw.js';
  import { lookOf, sharePage } from '#lib/notebookShare.js';
  import { pending } from '#lib/pending.js';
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
  const stampsById = new Map(NOTEBOOK_STAMPS.map((s) => [s.id, s]));

  const pages = $derived(notebook.pages);
  let pageNo = $state(0);
  const cur = $derived(Math.min(pageNo, pages.length - 1));
  const page = $derived(pages[cur]!);
  let selected = $state<number | null>(null);
  let dark = $state(false);
  const blocked = $derived(addBlocked(pages, cur));

  // --- mode and tools -----------------------------------------------------------
  let mode = $state<NotebookMode>('stickers');
  let tool = $state<DrawTool>('felt');
  /** The last drawing tool (the eraser button switches back to it). */
  let pen = $state<Exclude<DrawTool, 'eraser'>>('felt');
  let color = $state(3);
  let size = $state(1);
  let stamp = $state<string | null>(NOTEBOOK_STAMPS[0]?.id ?? null);
  const stampDef = $derived(stamp ? stampsById.get(stamp) : undefined);
  const MODES: { id: NotebookMode; icon: 'sticker' | 'pencil' | 'stamp' | 'text'; label: 'child_notebook.mode_stickers' | 'child_notebook.mode_draw' | 'child_notebook.mode_stamps' | 'child_notebook.mode_text' }[] = [
    { id: 'stickers', icon: 'sticker', label: 'child_notebook.mode_stickers' },
    { id: 'draw', icon: 'pencil', label: 'child_notebook.mode_draw' },
    { id: 'stamps', icon: 'stamp', label: 'child_notebook.mode_stamps' },
    { id: 'texts', icon: 'text', label: 'child_notebook.mode_text' },
  ];
  function setMode(m: NotebookMode) {
    selected = null;
    mode = m;
  }
  const layer = $derived<ObjectLayer | null>(mode === 'draw' ? null : mode);

  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /** Which way the last page turn went, for the slide-in (none with reduced motion). */
  let turnDir = $state<1 | -1 | 0>(0);

  // --- changes, undo, redo (per page, while it is open) ----------------------------
  const HISTORY = 60;
  let past = $state<Page[]>([]);
  let future = $state<Page[]>([]);
  function setPage(next: Page) {
    past = [...past.slice(-(HISTORY - 1)), page];
    future = [];
    notebook.change(cur, next);
  }
  function undo() {
    const prev = past[past.length - 1];
    if (!prev) return;
    past = past.slice(0, -1);
    future = [...future, page];
    selected = null;
    notebook.change(cur, prev);
  }
  function redo() {
    const next = future[future.length - 1];
    if (!next) return;
    future = future.slice(0, -1);
    past = [...past, page];
    selected = null;
    notebook.change(cur, next);
  }

  function go(to: number) {
    if (to < 0 || to >= pages.length || to === cur) return;
    turnDir = reduce ? 0 : to > cur ? 1 : -1;
    selected = null;
    past = [];
    future = [];
    pageNo = to;
  }

  let pickerOpen = $state(false);
  function pick(item: ItemDto) {
    pickerOpen = false;
    if (addBlocked(pages, cur)) return;
    setPage({ ...page, stickers: [...page.stickers, newSticker(item.id)] });
    selected = page.stickers.length - 1;
  }

  let paperOpen = $state(false);
  function setPaper(bg: Paper) {
    setPage({ ...page, bg });
  }

  function addPage() {
    if (!canAddPage(pages)) return;
    pagesOpen = false;
    go(notebook.addPage());
  }

  // --- the selection bar ----------------------------------------------------------
  const LIMITS = { stickers: STICKER_SIZE, stamps: STAMP_SIZE, texts: TEXT_SIZE };
  const selectedThing = $derived(
    selected === null || !layer ? undefined : layer === 'stickers' ? page.stickers[selected] : layer === 'stamps' ? page.stamps[selected] : page.texts[selected],
  );
  /** The selected thing takes a colour (a one-colour stamp, a text). */
  const selectedTint = $derived(
    selected !== null && ((layer === 'stamps' && !!stampsById.get(page.stamps[selected]?.k ?? '')?.tint) || (layer === 'texts' && !!page.texts[selected])),
  );
  function apply(action: StepAction) {
    const i = selected;
    if (i === null || !layer) return;
    const lim = LIMITS[layer];
    if (layer === 'stickers') {
      const s = page.stickers[i];
      if (s) setPage({ ...page, stickers: page.stickers.map((x, j) => (j === i ? step(s, action, lim) : x)) });
    } else if (layer === 'stamps') {
      const s = page.stamps[i];
      if (s) setPage({ ...page, stamps: page.stamps.map((x, j) => (j === i ? fromPlacement(s, step(asPlacement(s), action, lim)) : x)) });
    } else {
      const s = page.texts[i];
      if (s) setPage({ ...page, texts: page.texts.map((x, j) => (j === i ? fromPlacement(s, step(asPlacement(s), action, lim)) : x)) });
    }
  }
  function remove() {
    const i = selected;
    if (i === null || !layer) return;
    selected = null;
    if (layer === 'stickers') setPage({ ...page, stickers: page.stickers.filter((_, j) => j !== i) });
    else if (layer === 'stamps') setPage({ ...page, stamps: page.stamps.filter((_, j) => j !== i) });
    else setPage({ ...page, texts: page.texts.filter((_, j) => j !== i) });
  }

  // --- colours --------------------------------------------------------------------
  let colorsOpen = $state(false);
  /** A colour for the selected stamp or text, or else for what comes next. */
  function setColor(c: number) {
    colorsOpen = false;
    const i = selected;
    if (i !== null && layer === 'stamps' && page.stamps[i]) {
      setPage({ ...page, stamps: page.stamps.map((s, j) => (j === i ? { ...s, c } : s)) });
    } else if (i !== null && layer === 'texts' && page.texts[i]) {
      setPage({ ...page, texts: page.texts.map((s, j) => (j === i ? { ...s, c } : s)) });
    }
    color = c;
  }
  const shownColor = $derived(
    selected !== null && layer === 'stamps' ? (page.stamps[selected]?.c ?? color) : selected !== null && layer === 'texts' ? (page.texts[selected]?.c ?? color) : color,
  );

  // --- tools ----------------------------------------------------------------------
  let toolsOpen = $state(false);
  const SIZES: { s: number; dot: number; label: 'child_notebook.size_thin' | 'child_notebook.size_medium' | 'child_notebook.size_thick' }[] = [
    { s: 0, dot: 6, label: 'child_notebook.size_thin' },
    { s: 1, dot: 11, label: 'child_notebook.size_medium' },
    { s: 2, dot: 17, label: 'child_notebook.size_thick' },
  ];
  const toolKey = (k: DrawTool) => `child_notebook.tool_${k}` as const;
  function pickTool(k: Exclude<DrawTool, 'eraser'>) {
    tool = k;
    pen = k;
  }
  function toggleEraser() {
    tool = tool === 'eraser' ? pen : 'eraser';
  }

  // --- stamps ---------------------------------------------------------------------
  let stampsOpen = $state(false);
  function pickStamp(s: NotebookStamp) {
    stamp = s.id;
    stampsOpen = false;
  }

  // --- texts ----------------------------------------------------------------------
  let textOpen = $state(false);
  let textValue = $state('');
  /** Where a new text goes, or which text is being changed. */
  let textTarget: { x: number; y: number } | { index: number } = { x: 0.5, y: 0.5 };
  let textInput = $state<HTMLTextAreaElement | null>(null);
  async function openText(target: typeof textTarget, value = '') {
    textTarget = target;
    textValue = value;
    textOpen = true;
    await tick();
    textInput?.focus();
  }
  function newTextAt(x: number, y: number) {
    if (textsFull(page)) return;
    void openText({ x, y });
  }
  function editText() {
    const s = selected === null ? undefined : page.texts[selected];
    if (s && selected !== null) void openText({ index: selected }, s.t);
  }
  function saveText() {
    textOpen = false;
    const tt = cleanText(textValue);
    if ('index' in textTarget) {
      const i = textTarget.index;
      if (!page.texts[i]) return;
      if (!tt) {
        selected = null;
        setPage({ ...page, texts: page.texts.filter((_, j) => j !== i) });
      } else setPage({ ...page, texts: page.texts.map((s, j) => (j === i ? { ...s, t: tt } : s)) });
    } else if (tt && !textsFull(page)) {
      setPage({ ...page, texts: [...page.texts, newText(tt, textTarget.x, textTarget.y, color)] });
    }
  }
  /** Enter finishes; Shift+Enter (or a hardware keyboard) starts the second line. */
  function textKey(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      saveText();
    }
  }

  // --- sharing (only when an adult allowed it) ---------------------------------------
  /**
   * No button and no "ask a parent" note when it is off: the adult decides in
   * Settings, and the child is not invited to nag about it.
   */
  const canShare = $derived(session.me?.notebookShare === true);
  let pageView = $state<{ element: () => HTMLElement | null } | null>(null);
  let sharing = $state(false);
  let shareError = $state('');
  let shareErrorTimer: ReturnType<typeof setTimeout> | undefined;
  /** The page as a picture (made on the phone, off the finger's path) to the system share sheet. */
  async function share() {
    const el = pageView?.element();
    if (sharing || !el) return;
    const shown = page;
    sharing = true;
    shareError = '';
    clearTimeout(shareErrorTimer);
    try {
      // Let "preparing" and the spinner paint before the drawing starts.
      await new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
      await sharePage(shown, lookOf(el, dark, t('app.name')), items, stampsById, t('child_notebook.share_sheet_title'));
    } catch {
      shareError = t('child_notebook.share_error');
      shareErrorTimer = setTimeout(() => (shareError = ''), 6000);
    } finally {
      sharing = false;
    }
  }
  onDestroy(() => clearTimeout(shareErrorTimer));

  // --- pages sheet ----------------------------------------------------------------
  let pagesOpen = $state(false);
  let confirmDelete = $state(false);
  function deletePage() {
    if (!confirmDelete) {
      confirmDelete = true;
      return;
    }
    confirmDelete = false;
    pagesOpen = false;
    const at = cur;
    selected = null;
    past = [];
    future = [];
    notebook.removePage(at);
    pageNo = Math.min(at, notebook.pages.length - 1);
  }
  $effect(() => {
    if (!pagesOpen) confirmDelete = false;
  });

  const full = $derived(
    mode === 'draw' && tool !== 'eraser' && inkFull(page)
      ? 'child_notebook.draw_full'
      : mode === 'stamps' && stampsFull(page)
        ? 'child_notebook.stamps_full'
        : mode === 'texts' && textsFull(page)
          ? 'child_notebook.texts_full'
          : null,
  );
  const hint = $derived(
    mode === 'stickers'
      ? t('child_notebook.hint')
      : mode === 'draw'
        ? t(tool === 'eraser' ? 'child_notebook.eraser_hint' : 'child_notebook.draw_hint')
        : mode === 'stamps'
          ? t('child_notebook.stamps_hint')
          : t('child_notebook.text_hint'),
  );
</script>

<main class="screen nb-screen">
  <BackHeader title={t('child_notebook.title')} back="/child/profile">
    {#snippet action()}
      <button type="button" class="icon-btn" aria-label={t('child_notebook.undo')} disabled={!past.length} onclick={undo}><Icon name="undo" /></button>
      <button type="button" class="icon-btn" aria-label={t('child_notebook.redo')} disabled={!future.length} onclick={redo}><Icon name="redo" /></button>
    {/snippet}
  </BackHeader>
  {#if error}<div class="error-box">{error}</div>{/if}

  {#if notebook.ready && notebook.member === session.me?.id}
    <div class="modes" role="radiogroup" aria-label={t('child_notebook.modes_aria')}>
      {#each MODES as m (m.id)}
        <button type="button" class="mode" role="radio" aria-checked={mode === m.id} onclick={() => setMode(m.id)}>
          <Icon name={m.icon} size={20} />
          <span class="one-line">{t(m.label)}</span>
        </button>
      {/each}
    </div>

    <div class="nb-stage">
      {#key cur}
        <div class="nb-turn" class:from-right={turnDir > 0} class:from-left={turnDir < 0}>
          <NotebookPage
            bind:this={pageView}
            {page}
            pageNo={cur}
            {items}
            stamps={stampsById}
            {mode}
            {tool}
            {color}
            {size}
            {stamp}
            bind:selected
            bind:dark
            onchange={setPage}
            onswipe={(d) => go(cur + d)}
            ontext={newTextAt}
          />
        </div>
      {/key}
    </div>

    {#if selectedThing && layer}
      <div class="row bar" role="toolbar" aria-label={t(layer === 'stickers' ? 'child_notebook.edit_aria' : layer === 'stamps' ? 'child_notebook.edit_stamp_aria' : 'child_notebook.edit_text_aria')}>
        <button type="button" class="icon-btn tool" aria-label={t('child_notebook.smaller')} onclick={() => apply('smaller')}><Icon name="minus" /></button>
        <button type="button" class="icon-btn tool" aria-label={t('child_notebook.bigger')} onclick={() => apply('bigger')}><Icon name="plus" /></button>
        {#if layer !== 'texts'}
          <button type="button" class="icon-btn tool" aria-label={t('child_notebook.rotate_left')} onclick={() => apply('rotate_left')}><Icon name="rotate-left" /></button>
        {/if}
        <button type="button" class="icon-btn tool" aria-label={t('child_notebook.rotate_right')} onclick={() => apply('rotate_right')}><Icon name="rotate-right" /></button>
        {#if selectedTint}
          <button type="button" class="icon-btn tool" aria-label={t('child_notebook.color')} onclick={() => (colorsOpen = true)}>
            <span class="swatch small" style:background={colorOf(shownColor, layer === 'texts' && dark)}></span>
          </button>
        {/if}
        {#if layer === 'texts'}
          <button type="button" class="icon-btn tool" aria-label={t('child_notebook.text_edit')} onclick={editText}><Icon name="edit" /></button>
        {/if}
        <button type="button" class="icon-btn tool danger" aria-label={t(layer === 'stickers' ? 'child_notebook.remove' : 'child_notebook.delete')} onclick={remove}>
          <Icon name="trash" />
        </button>
        <button type="button" class="icon-btn tool primary" aria-label={t('child_notebook.done')} onclick={() => (selected = null)}><Icon name="check" /></button>
      </div>
    {:else if mode === 'stickers'}
      <div class="row">
        {#if blocked}
          <span class="badge full">{t(blocked === 'page_full' ? 'child_notebook.page_full' : 'child_notebook.notebook_full')}</span>
        {:else}
          <button type="button" class="btn primary small grow" onclick={() => (pickerOpen = true)} disabled={!collection}>
            <Icon name="plus" size={18} />
            <span class="one-line">{t('child_notebook.add_sticker')}</span>
          </button>
        {/if}
        <button type="button" class="btn small grow" onclick={() => (paperOpen = true)}><Icon name="paper" size={18} /> <span class="one-line">{t('child_notebook.paper')}</span></button>
        {#if canAddPage(pages)}
          <button type="button" class="btn small grow" onclick={addPage}><Icon name="book" size={18} /> <span class="one-line">{t('child_notebook.add_page')}</span></button>
        {/if}
      </div>
    {:else if mode === 'draw'}
      <div class="row">
        {#if full}
          <span class="badge full">{t(full)}</span>
        {:else}
          <button type="button" class="btn small grow" aria-pressed={tool !== 'eraser'} onclick={() => (tool === 'eraser' ? (tool = pen) : (toolsOpen = true))}>
            <NotebookToolIcon tool={pen} tip={colorOf(color, false)} size={26} />
            <span class="one-line">{t(toolKey(pen))}</span>
          </button>
        {/if}
        <button type="button" class="btn small grow" aria-pressed={tool === 'eraser'} onclick={toggleEraser}>
          <NotebookToolIcon tool="eraser" size={26} />
          <span class="one-line">{t('child_notebook.tool_eraser')}</span>
        </button>
        <button type="button" class="btn small grow" onclick={() => (colorsOpen = true)}>
          <span class="swatch small" style:background={colorOf(color, false)}></span>
          <span class="one-line">{t('child_notebook.color')}</span>
        </button>
      </div>
    {:else if mode === 'stamps'}
      <div class="row">
        {#if full}
          <span class="badge full">{t(full)}</span>
        {/if}
        <button type="button" class="btn small grow" onclick={() => (stampsOpen = true)}>
          {#if stampDef}
            <svg class="stamp-preview" viewBox="0 0 100 100" color={stampDef.tint ? colorOf(color, false) : undefined} aria-hidden="true">{@html stampDef.svg}</svg>
          {/if}
          <span class="one-line">{t('child_notebook.stamp_pick')}</span>
        </button>
        {#if stampDef?.tint}
          <button type="button" class="btn small grow" onclick={() => (colorsOpen = true)}>
            <span class="swatch small" style:background={colorOf(color, false)}></span>
            <span class="one-line">{t('child_notebook.color')}</span>
          </button>
        {/if}
      </div>
    {:else}
      <div class="row">
        {#if full}
          <span class="badge full">{t(full)}</span>
        {:else}
          <button type="button" class="btn primary small grow" onclick={() => newTextAt(0.5, 0.5)}>
            <Icon name="plus" size={18} />
            <span class="one-line">{t('child_notebook.text_write')}</span>
          </button>
        {/if}
        <button type="button" class="btn small grow" onclick={() => (colorsOpen = true)}>
          <span class="swatch small" style:background={colorOf(color, dark)}></span>
          <span class="one-line">{t('child_notebook.color')}</span>
        </button>
      </div>
    {/if}

    {#if pages.length > 1}
      <nav class="pager" aria-label={t('child_notebook.pager_aria')}>
        <button class="icon-btn" aria-label={t('child_album.prev_page_aria')} disabled={cur === 0} onclick={() => go(cur - 1)}>
          <Icon name="back" />
        </button>
        <button type="button" class="btn ghost small pg-mid" aria-label={t('child_notebook.pages_aria')} onclick={() => (pagesOpen = true)}>
          <Icon name="pages" size={16} />
          <span aria-live="polite">{t('child_album.page_of', { page: cur + 1, total: pages.length })}</span>
        </button>
        <button class="icon-btn" aria-label={t('child_album.next_page_aria')} disabled={cur === pages.length - 1} onclick={() => go(cur + 1)}>
          <Icon name="chevron" />
        </button>
        {#if canShare}
          <button type="button" class="icon-btn share" aria-label={t('child_notebook.share_aria')} use:pending={sharing} onclick={share}>
            <Icon name="share" />
          </button>
        {/if}
      </nav>
    {:else if canShare}
      <!-- One page: no pager, the share button alone (the row the pager would take). -->
      <div class="pager solo">
        <button type="button" class="btn ghost small share-solo" aria-label={t('child_notebook.share_aria')} use:pending={sharing} onclick={share}>
          <Icon name="share" size={18} />
          <span class="one-line">{t('child_notebook.share')}</span>
        </button>
      </div>
    {/if}
    <p class="muted small hint" class:share-error={!!shareError && !sharing} aria-live="polite">
      {sharing ? t('child_notebook.share_preparing') : shareError || hint}
    </p>
  {:else if !error}
    <BusyDuck />
  {/if}
</main>

<StickerPicker bind:open={pickerOpen} albums={collection?.albums ?? []} onpick={pick} />
<PaperPicker bind:open={paperOpen} paper={page.bg} onpick={setPaper} />
<StampPicker bind:open={stampsOpen} current={stamp} {color} onpick={pickStamp} />

<Sheet bind:open={toolsOpen} title={t('child_notebook.tools_title')}>
  <div class="tiles" role="radiogroup" aria-label={t('child_notebook.tools_title')}>
    {#each DRAW_TOOLS as k (k)}
      <button type="button" class="tile" role="radio" aria-checked={pen === k && tool !== 'eraser'} onclick={() => pickTool(k)}>
        <NotebookToolIcon tool={k} tip={colorOf(color, false)} size={40} />
        <span class="one-line">{t(toolKey(k))}</span>
      </button>
    {/each}
  </div>
  <h3 class="section-title">{t('child_notebook.size_title')}</h3>
  <div class="sizes" role="radiogroup" aria-label={t('child_notebook.size_title')}>
    {#each SIZES as z (z.s)}
      <button type="button" class="tile size" role="radio" aria-checked={size === z.s} aria-label={t(z.label)} onclick={() => (size = z.s)}>
        <span class="dot" style:width="{z.dot}px" style:height="{z.dot}px" style:background={colorOf(color, false)}></span>
      </button>
    {/each}
  </div>
  <button type="button" class="btn primary block" onclick={() => (toolsOpen = false)}>{t('child_notebook.done')}</button>
</Sheet>

<Sheet bind:open={colorsOpen} title={t('child_notebook.color')}>
  <div class="swatches" role="radiogroup" aria-label={t('child_notebook.color')}>
    {#each PALETTE as _, c (c)}
      {@const onDark = mode === 'texts' && dark}
      <button type="button" class="sw-btn" role="radio" aria-checked={shownColor === c} aria-label={t(colorKey(c, onDark))} onclick={() => setColor(c)}>
        <span class="swatch" style:background={colorOf(c, onDark)}></span>
      </button>
    {/each}
  </div>
</Sheet>

<Sheet bind:open={textOpen} title={t('child_notebook.text_title')}>
  <textarea
    bind:this={textInput}
    bind:value={textValue}
    class="text-input"
    rows="2"
    maxlength={NOTEBOOK.textLen}
    placeholder={t('child_notebook.text_placeholder')}
    aria-label={t('child_notebook.text_title')}
    onkeydown={textKey}
  ></textarea>
  <button type="button" class="btn primary block" onclick={saveText}><Icon name="check" size={18} /> {t('child_notebook.done')}</button>
</Sheet>

<Sheet bind:open={pagesOpen} title={t('child_notebook.pages_title')}>
  <div class="page-grid">
    {#each pages as _, p (p)}
      <button type="button" class="pg" aria-current={p === cur ? 'page' : undefined} aria-label={t('child_album.page_aria', { page: p + 1 })} onclick={() => ((pagesOpen = false), go(p))}>
        {p + 1}
      </button>
    {/each}
  </div>
  {#if canAddPage(pages)}
    <button type="button" class="btn block" onclick={addPage}><Icon name="book" size={18} /> {t('child_notebook.add_page')}</button>
  {/if}
  {#if pages.length > 1}
    <button type="button" class="btn danger block" onclick={deletePage}>
      <Icon name="trash" size={18} />
      {t(confirmDelete ? 'child_notebook.delete_page_confirm' : 'child_notebook.delete_page')}
    </button>
  {/if}
</Sheet>

<style>
  /* Tighter than other screens: the page, the buttons and the pager fit on a 640 px tall screen. */
  .nb-screen {
    gap: 10px;
  }
  /* The page fits the screen with the header, modes, one row of buttons, the pager, the hint and the tab bar. */
  .nb-stage {
    width: 100%;
    width: min(100%, max(150px, calc((100vh - 375px) / 1.4142)));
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
  .one-line {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  /* --- modes: four equal buttons, icon over a short label ---------------------- */
  .modes {
    display: flex;
    gap: 4px;
    padding: 3px;
    border-radius: 14px;
    background: var(--surface-2);
  }
  .mode {
    appearance: none;
    flex: 1 1 0;
    min-width: 0;
    min-height: 44px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1px;
    padding: 3px 2px;
    border: 0;
    border-radius: 11px;
    background: transparent;
    color: var(--muted);
    font: inherit;
    font-size: 0.72rem;
    font-weight: 700;
    cursor: pointer;
  }
  .mode .one-line {
    max-width: 100%;
  }
  .mode[aria-checked='true'] {
    background: var(--accent);
    color: var(--accent-text);
  }
  /* --- one row under the page, equal heights, one-line labels -------------------- */
  .row {
    display: flex;
    align-items: stretch;
    gap: 6px;
  }
  .row .btn {
    min-height: 44px;
  }
  .grow {
    flex: 1 1 0;
    min-width: 0;
    gap: 6px;
  }
  .row .btn[aria-pressed='true'] {
    box-shadow: inset 0 0 0 2px var(--accent);
  }
  .bar {
    justify-content: center;
    gap: 2px;
  }
  .tool {
    background: var(--surface-2);
    color: var(--text);
    flex: 0 0 44px;
  }
  .tool.danger {
    background: var(--danger-soft);
    color: var(--danger);
  }
  .tool.primary {
    background: var(--accent);
    color: var(--accent-text);
  }
  .full {
    flex: 1 1 0;
    justify-content: center;
    min-height: 44px;
    white-space: normal;
    text-align: center;
  }
  .swatch {
    display: inline-block;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    box-shadow:
      0 0 0 2px #fff,
      0 0 0 3px rgba(0, 0, 0, 0.25);
  }
  .swatch.small {
    flex: 0 0 auto;
    width: 20px;
    height: 20px;
  }
  .stamp-preview {
    flex: 0 0 auto;
    width: 26px;
    height: 26px;
  }
  .hint {
    margin: 0;
    text-align: center;
  }
  /* --- pager: "Strona 2 z 5" opens the pages sheet ------------------------------- */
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
    min-height: 44px;
    gap: 6px;
    font-size: 0.85rem;
  }
  /* Share: at the end of the pager, a little apart from the page arrows. */
  .pager .share {
    flex: none;
    margin-left: 6px;
    background: var(--surface-2);
  }
  .pager.solo {
    justify-content: center;
  }
  .share-solo {
    min-height: 44px;
    min-width: 0;
    max-width: 100%;
    gap: 6px;
  }
  .hint.share-error {
    color: var(--danger);
    font-weight: 700;
  }
  /* --- sheets -------------------------------------------------------------------- */
  .tiles {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
  }
  .tile {
    appearance: none;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    min-height: 76px;
    padding: 8px 4px;
    border: 2px solid transparent;
    border-radius: 14px;
    background: var(--surface-2);
    color: var(--text);
    font: inherit;
    font-size: 0.8rem;
    font-weight: 700;
    cursor: pointer;
  }
  .tile .one-line {
    max-width: 100%;
  }
  .tile[aria-checked='true'] {
    border-color: var(--accent);
    background: var(--accent-soft);
  }
  .sizes {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
  }
  .tile.size {
    min-height: 52px;
  }
  .dot {
    display: block;
    border-radius: 50%;
  }
  .swatches {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 6px;
    justify-items: center;
  }
  .sw-btn {
    appearance: none;
    width: 48px;
    height: 48px;
    padding: 0;
    border: 3px solid transparent;
    border-radius: 50%;
    background: none;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }
  .sw-btn[aria-checked='true'] {
    border-color: var(--accent);
  }
  .text-input {
    width: 100%;
    min-height: 72px;
    resize: none;
    font-family: var(--font-display);
    font-size: 1.2rem;
    padding: 10px 12px;
    border-radius: var(--radius-sm);
    border: 2px solid var(--border, rgba(0, 0, 0, 0.2));
    background: var(--surface);
    color: var(--text);
  }
  .page-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(48px, 1fr));
    gap: 6px;
  }
  .pg {
    appearance: none;
    min-height: 48px;
    border: 2px solid transparent;
    border-radius: 12px;
    background: var(--surface-2);
    color: var(--text);
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }
  .pg[aria-current='page'] {
    border-color: var(--accent);
    background: var(--accent-soft);
  }
  @media (prefers-reduced-motion: reduce) {
    .nb-turn.from-right,
    .nb-turn.from-left {
      animation: none;
    }
  }
</style>
