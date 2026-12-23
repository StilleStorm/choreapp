<script lang="ts" module>
  export type NotebookMode = 'stickers' | 'draw' | 'stamps' | 'texts';
  /** The layer of things that the fingers move in a mode (draw mode moves nothing). */
  export type ObjectLayer = 'stickers' | 'stamps' | 'texts';
  let pages = 0;
</script>

<script lang="ts">
  /**
   * One notesik page (1:√2). Layers, bottom to top: paper, stickers, drawing,
   * stamps, texts (a drawing may go over stickers; stamps and texts stay on
   * top, readable). Only the layer of the current mode reacts to fingers
   * (Pointer Events, so mouse and pen too):
   *  - stickers / stamps / texts: one finger drags (after 6 px; less is a
   *    tap), a second finger anywhere turns that into size + turn, the round
   *    handle does the same with one finger, a tap selects and brings to the
   *    top; a tap on paper deselects, or puts a stamp / starts a text; a
   *    sideways swipe on paper turns the page;
   *  - draw: one finger draws with the chosen tool, or the eraser rubs out
   *    the drawing where it passes (1.0.31: an eraser line, see rubOut). The
   *    line being drawn or rubbed is painted once per frame on its own layer;
   *    the page changes only when the finger is lifted.
   * While a finger moves, only this component's copy changes; `onchange` gets
   * the result once the finger is lifted. Keys on a focused thing: arrows,
   * + and −, [ and ], Delete, Escape.
   *
   * A page shown by a page turn (`defer`) comes in two frames: paper,
   * stickers and texts at once (the turn starts right away), the drawing and
   * the stamps in the next frame. Timed as nb:turn → nb:turn-first,
   * nb:turn-full (the screen marks nb:turn).
   */
  import {
    NOTEBOOK,
    PAGE_RATIO,
    STAMP_SIZE,
    STICKER_SIZE,
    TEXT_SIZE,
    TOOL_WIDTH,
    asPlacement,
    brushOutline,
    brushWidth,
    cutLine,
    dragTo,
    finishLine,
    fromPlacement,
    handle,
    hasContent,
    inkFull,
    newStamp,
    pinch,
    pointsLeft,
    rubOutResult,
    stampsFull,
    step,
    toGrid,
    type InkLine,
    type NotebookPage,
    type Placement,
    type Point,
    type SizeLimits,
    type StepAction,
  } from '@choreapp/core';
  import type { ItemDto } from '@choreapp/shared';
  import { onDestroy, onMount } from 'svelte';
  import { itemName } from '../catalogNames.js';
  import { t, tMaybe } from '../i18n.svelte.js';
  import type { NotebookStamp } from '../notebook-stamps/index.js';
  import { colorOf, isDarkBackground, perfMark, perfMeasure, type DrawTool } from '../notebookDraw.js';
  import Icon from './Icon.svelte';
  import NotebookInk from './NotebookInk.svelte';
  import NotebookPaper from './NotebookPaper.svelte';

  let {
    page,
    pageNo,
    items,
    stamps,
    mode,
    tool = 'pen',
    color = 0,
    size = 1,
    stamp = null,
    selected = $bindable(null),
    dark = $bindable(false),
    onchange,
    onswipe,
    ontext,
    onfull,
    ongesture,
    defer = false,
    readonly = false,
  }: {
    page: NotebookPage;
    pageNo: number;
    /** The child's stickers by id (pictures and names come from the collection). */
    items: ReadonlyMap<string, ItemDto>;
    /** The built-in stamps by id. */
    stamps: ReadonlyMap<string, NotebookStamp>;
    mode: NotebookMode;
    tool?: DrawTool;
    color?: number;
    size?: number;
    /** The stamp a tap on paper puts (stamps mode). */
    stamp?: string | null;
    /** Index in the current mode's layer. */
    selected?: number | null;
    /** The page is dark (theme paper of a dark theme): colours are drawn lighter. */
    dark?: boolean;
    onchange: (page: NotebookPage) => void;
    onswipe?: (dir: 1 | -1) => void;
    /** A tap on paper in texts mode: write a new text there (fractions of the page). */
    ontext?: (x: number, y: number) => void;
    /** Something does not fit on the page any more. */
    onfull?: (what: 'ink' | 'stamps') => void;
    /** A finger went down on the page (true) or the last one was lifted (false). */
    ongesture?: (active: boolean) => void;
    /** Shown by a page turn: the drawing and the stamps come one frame later. */
    defer?: boolean;
    /** To look at only (an adult's preview, 1.0.31): nothing moves or draws, a sideways swipe still turns the page. */
    readonly?: boolean;
  } = $props();

  const uid = `nb${++pages}`;
  let el = $state<HTMLElement | null>(null);
  let ink = $state<{
    liveStart: (k: InkLine['k'], c: number, s: number) => void;
    liveSet: (d: string) => void;
    liveRub: (points: readonly number[]) => void;
    rubEnd: (eraser: InkLine, next: readonly InkLine[] | null) => void;
    liveClear: () => void;
  } | null>(null);
  /** The page while a finger moves something (null = as saved); replaced, never changed in place. */
  let live = $state.raw<NotebookPage | null>(null);
  const shown = $derived(live ?? page);
  const layer = $derived<ObjectLayer | null>(readonly || mode === 'draw' ? null : mode);
  /** Page width in pixels (text sizes are fractions of it). */
  let pw = $state(300);

  const NO_LINES: readonly InkLine[] = [];
  /** The drawing and the stamps are on (after the first frame of a page turn). */
  // svelte-ignore state_referenced_locally
  let heavy = $state(!defer);
  onMount(() => {
    if (heavy) return;
    requestAnimationFrame(() => {
      perfMeasure('nb:turn-first', 'nb:turn');
      // After the first frame is on screen.
      setTimeout(() => {
        heavy = true;
        requestAnimationFrame(() => perfMeasure('nb:turn-full', 'nb:turn'));
      }, 0);
    });
  });

  const TAP_PX = 6;
  const SWIPE_PX = 50;
  /** The most points a line being drawn or rubbed keeps before it is simplified. */
  const RAW_POINTS = NOTEBOOK.inkPoints * 4;
  const LIMITS: Record<ObjectLayer, SizeLimits> = { stickers: STICKER_SIZE, stamps: STAMP_SIZE, texts: TEXT_SIZE };

  $effect(() => {
    if (!el) return;
    pw = el.clientWidth || pw;
    const ro = new ResizeObserver(() => (pw = el?.clientWidth || pw));
    ro.observe(el);
    return () => ro.disconnect();
  });
  // Dark paper: read once per paper colour (not while drawing).
  $effect(() => {
    const c = page.bg.c;
    dark = c === 'theme' && isDarkBackground(el);
  });
  // How long a change takes to reach the screen (measured on slow phones).
  $effect(() => {
    void shown;
    perfMeasure('nb:render-page', 'nb:change');
  });

  /** The page on screen (sharing reads the theme's paper colours and font from it). */
  export function element(): HTMLElement | null {
    return el;
  }

  function emit(next: NotebookPage) {
    perfMark('nb:change');
    onchange(next);
  }

  function placements(p: NotebookPage, l: ObjectLayer): Placement[] {
    return l === 'stickers' ? p.stickers : l === 'stamps' ? p.stamps.map(asPlacement) : p.texts.map(asPlacement);
  }
  function withPlacement(p: NotebookPage, l: ObjectLayer, i: number, pl: Placement): NotebookPage {
    if (l === 'stickers') return { ...p, stickers: p.stickers.map((s, j) => (j === i ? { ...s, ...pl } : s)) };
    if (l === 'stamps') return { ...p, stamps: p.stamps.map((s, j) => (j === i ? fromPlacement(s, pl) : s)) };
    return { ...p, texts: p.texts.map((s, j) => (j === i ? fromPlacement(s, pl) : s)) };
  }
  function toTop<T>(list: readonly T[], i: number): T[] {
    const out = list.slice();
    const [x] = out.splice(i, 1);
    if (x !== undefined) out.push(x);
    return out;
  }
  function withTop(p: NotebookPage, l: ObjectLayer, i: number): NotebookPage {
    return l === 'stickers' ? { ...p, stickers: toTop(p.stickers, i) } : l === 'stamps' ? { ...p, stamps: toTop(p.stamps, i) } : { ...p, texts: toTop(p.texts, i) };
  }
  const count = (p: NotebookPage, l: ObjectLayer) => (l === 'stickers' ? p.stickers.length : l === 'stamps' ? p.stamps.length : p.texts.length);

  type Gesture =
    | { kind: 'drag'; layer: ObjectLayer; index: number; start: Placement; p0: Point; moved: boolean }
    | { kind: 'handle'; layer: ObjectLayer; index: number; start: Placement; p0: Point; c: Point; moved: boolean }
    | { kind: 'pinch'; layer: ObjectLayer; index: number; start: Placement; a: number; b: number; a0: Point; b0: Point }
    | { kind: 'paper'; p0: Point; moved: boolean }
    | { kind: 'stroke'; id: number }
    | { kind: 'erase'; id: number }
    /** A pinch ended with one finger still down, or a second finger while drawing: nothing until all lift. */
    | { kind: 'done' };
  let g: Gesture | null = null;
  const fingers = new Map<number, Point>();

  function at(e: { clientX: number; clientY: number }): Point {
    const r = el!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  const width = () => el?.clientWidth || 1;

  function setLive(l: ObjectLayer, index: number, pl: Placement) {
    live = withPlacement(live ?? page, l, index, pl);
  }

  /** The finger is lifted: the moved thing goes on top and stays selected. */
  function commit(l: ObjectLayer, index: number) {
    const base = live ?? page;
    live = null;
    if (index >= count(base, l)) return;
    selected = count(base, l) - 1;
    emit(withTop(base, l, index));
  }

  /** A tap: select and bring to the top (only a change when it was not on top already). */
  function tap(l: ObjectLayer, index: number) {
    if (index === count(page, l) - 1) {
      selected = index;
      return;
    }
    commit(l, index);
  }

  // --- drawing --------------------------------------------------------------
  let stroke: InkLine | null = null;
  let strokeD = '';
  let lastT = 0;
  let frame = 0;
  function paint() {
    frame = 0;
    if (!stroke || !ink) return;
    if (stroke.k === 'eraser') ink.liveRub(stroke.p);
    else if (stroke.k === 'brush') ink.liveSet(stroke.p.length >= 4 ? brushOutline(stroke.p, stroke.w ?? []) : '');
    else ink.liveSet(stroke.p.length === 2 ? `${strokeD}h0` : strokeD);
  }
  function addPoint(e: { clientX: number; clientY: number; timeStamp: number }) {
    if (!stroke) return;
    const p = at(e);
    const [x, y] = toGrid(p.x, p.y, width());
    const n = stroke.p.length;
    const px = stroke.p[n - 2]!;
    const py = stroke.p[n - 1]!;
    if (x === px && y === py) return;
    if (stroke.w) {
      const dt = Math.max(1, e.timeStamp - lastT);
      stroke.w.push(brushWidth(TOOL_WIDTH.brush[stroke.s] ?? 22, Math.hypot(x - px, y - py) / dt, stroke.w[stroke.w.length - 1]!));
    }
    lastT = e.timeStamp;
    stroke.p.push(x, y);
    strokeD += `L${x} ${y}`;
  }
  function startStroke(e: PointerEvent, p: Point) {
    // The eraser works on a full page too (over the limits it takes the lines it touches whole).
    if (tool !== 'eraser' && inkFull(page)) {
      g = { kind: 'done' };
      onfull?.('ink');
      return;
    }
    perfMark('nb:stroke-start');
    const [x, y] = toGrid(p.x, p.y, width());
    stroke = { k: tool, c: tool === 'eraser' ? 0 : color, s: size, p: [x, y] };
    if (tool === 'brush') stroke.w = [TOOL_WIDTH.brush[size] ?? 22];
    strokeD = `M${x} ${y}`;
    lastT = e.timeStamp;
    ink?.liveStart(tool, color, size);
    g = { kind: tool === 'eraser' ? 'erase' : 'stroke', id: e.pointerId };
    frame ||= requestAnimationFrame(paint);
  }
  function endStroke() {
    const s = stroke;
    stroke = null;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    if (!s) return;
    if (s.k === 'eraser') {
      // Simplified once, when the finger is lifted; the page changes only if something was rubbed.
      const line = finishLine(s);
      const r = rubOutResult(page.ink, line);
      const changed = r.lines !== page.ink;
      // The drawing on screen already looks like the new page unless the touched lines went whole.
      ink?.rubEnd(line, changed && !r.whole ? r.lines : null);
      if (changed) emit({ ...page, ink: [...r.lines] });
      perfMeasure('nb:stroke-end', 'nb:stroke-start');
      return;
    }
    // Simplify once, when the finger is lifted (never while drawing).
    const line = cutLine(finishLine(s), pointsLeft(page.ink));
    if (line.p.length >= 2) emit({ ...page, ink: [...page.ink, line] });
    ink?.liveClear();
    perfMeasure('nb:stroke-end', 'nb:stroke-start');
    if (inkFull({ ...page, ink: [...page.ink, line] })) onfull?.('ink');
  }

  // --- fingers ----------------------------------------------------------------
  function down(e: PointerEvent) {
    if (!el || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const p = at(e);
    fingers.set(e.pointerId, p);
    if (fingers.size === 1) ongesture?.(true);
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      /* pointer already gone */
    }
    if (fingers.size === 1) {
      if (mode === 'draw' && !readonly) return startStroke(e, p);
      const target = e.target as Element;
      const thing = layer ? target.closest<HTMLElement>(`[data-layer="${layer}"]`) : null;
      const index = thing ? Number(thing.dataset.i) : -1;
      const start = layer && index >= 0 ? placements(shown, layer)[index] : undefined;
      if (layer && start && target.closest('[data-handle]')) {
        const w = width();
        g = { kind: 'handle', layer, index, start, p0: p, c: { x: start.x * w, y: start.y * w * PAGE_RATIO }, moved: false };
      } else if (layer && start) g = { kind: 'drag', layer, index, start, p0: p, moved: false };
      else g = { kind: 'paper', p0: p, moved: false };
      return;
    }
    if (g?.kind === 'stroke' || g?.kind === 'erase') return; // a palm or a second finger while drawing: ignored
    if (fingers.size === 2 && g && layer && (g.kind === 'paper' || g.kind === 'drag' || g.kind === 'handle')) {
      // Second finger: pinch the thing under the first one, or the selected one.
      const index = g.kind === 'paper' ? selected : g.index;
      const start = index === null ? undefined : placements(shown, layer)[index];
      if (index === null || !start) return;
      const [[a, a0], [b, b0]] = [...fingers.entries()] as [[number, Point], [number, Point]];
      g = { kind: 'pinch', layer, index, start, a, b, a0, b0 };
      selected = index;
    }
  }

  function move(e: PointerEvent) {
    if (!g || !fingers.has(e.pointerId)) return;
    if (g.kind === 'stroke' || g.kind === 'erase') {
      if (e.pointerId !== g.id) return;
      // All the points the screen saw since the last event (smooth lines on fast fingers).
      const list = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [];
      const events = list.length ? list : [e];
      // Far over what the page can keep.
      if (stroke && stroke.p.length >> 1 >= (g.kind === 'erase' ? RAW_POINTS : pointsLeft(page.ink) * 4 + 50)) return;
      for (const ev of events) addPoint(ev);
      frame ||= requestAnimationFrame(paint);
      return;
    }
    const p = at(e);
    fingers.set(e.pointerId, p);
    if (g.kind === 'done' || !layer) return;
    if (g.kind === 'pinch') {
      const a1 = fingers.get(g.a);
      const b1 = fingers.get(g.b);
      if (a1 && b1) setLive(g.layer, g.index, pinch(g.start, g.a0, g.b0, a1, b1, width(), LIMITS[g.layer]));
      return;
    }
    if (!g.moved && Math.hypot(p.x - g.p0.x, p.y - g.p0.y) < TAP_PX) return;
    g.moved = true;
    if (g.kind === 'drag') setLive(g.layer, g.index, dragTo(g.start, p.x - g.p0.x, p.y - g.p0.y, width(), LIMITS[g.layer]));
    else if (g.kind === 'handle') setLive(g.layer, g.index, handle(g.start, g.c, g.p0, p, LIMITS[g.layer]));
  }

  function up(e: PointerEvent) {
    const p = fingers.get(e.pointerId);
    if (!p) return;
    fingers.delete(e.pointerId);
    if (!fingers.size) ongesture?.(false);
    const cur = g;
    if (!cur) return;
    if (cur.kind === 'stroke' || cur.kind === 'erase') {
      if (cur.id !== e.pointerId) return;
      g = fingers.size ? { kind: 'done' } : null;
      endStroke();
      return;
    }
    if (cur.kind === 'pinch') {
      commit(cur.layer, cur.index);
      g = fingers.size ? { kind: 'done' } : null;
      return;
    }
    if (fingers.size) return;
    g = null;
    if (cur.kind === 'done') return;
    if (cur.kind === 'paper') {
      const dx = p.x - cur.p0.x;
      const dy = p.y - cur.p0.y;
      if (!cur.moved && Math.hypot(dx, dy) < TAP_PX) paperTap(p);
      else if (e.type === 'pointerup' && Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy) * 1.5) onswipe?.(dx < 0 ? 1 : -1);
      return;
    }
    if (cur.moved) commit(cur.layer, cur.index);
    else if (cur.kind === 'drag') tap(cur.layer, cur.index);
  }

  /** A tap on paper: deselect; or, with nothing selected, put a stamp / start a text there. */
  function paperTap(p: Point) {
    if (readonly) return;
    if (selected !== null || mode === 'stickers') {
      selected = null;
      return;
    }
    const w = width();
    const x = p.x / w;
    const y = p.y / (w * PAGE_RATIO);
    if (mode === 'stamps' && stamp) {
      if (stampsFull(page)) return onfull?.('stamps');
      const def = stamps.get(stamp);
      emit({ ...page, stamps: [...page.stamps, newStamp(stamp, x, y, def?.tint ? color : undefined)] });
    } else if (mode === 'texts') {
      // The text sheet opens on the click that follows the tap: opened on
      // pointerup, that click landed on the sheet's backdrop and closed it.
      textAt = { x, y };
      clearTimeout(textTimer);
      textTimer = setTimeout(openTextNow, 500);
    }
  }
  let textAt: { x: number; y: number } | null = null;
  let textTimer: ReturnType<typeof setTimeout> | undefined;
  function openTextNow() {
    clearTimeout(textTimer);
    const a = textAt;
    textAt = null;
    if (a) ontext?.(a.x, a.y);
  }

  onDestroy(() => {
    if (frame) cancelAnimationFrame(frame);
    clearTimeout(textTimer);
    if (fingers.size) ongesture?.(false);
  });

  /**
   * Keyboard and switch access: Enter/Space select (a click with detail 0 is not
   * a finger). The order stays, so the focused button keeps its thing.
   */
  function clicked(e: MouseEvent, index: number) {
    if (e.detail === 0) selected = selected === index ? null : index;
  }

  const KEYS: Record<string, StepAction> = {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ArrowUp: 'up',
    ArrowDown: 'down',
    '-': 'smaller',
    '+': 'bigger',
    '=': 'bigger',
    '[': 'rotate_left',
    ']': 'rotate_right',
  };
  function key(e: KeyboardEvent, l: ObjectLayer, index: number) {
    const s = placements(page, l)[index];
    if (!s) return;
    const action = KEYS[e.key];
    if (action) {
      e.preventDefault();
      selected = index;
      emit(withPlacement(page, l, index, step(s, action, LIMITS[l])));
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      selected = null;
      emit(
        l === 'stickers'
          ? { ...page, stickers: page.stickers.filter((_, i) => i !== index) }
          : l === 'stamps'
            ? { ...page, stamps: page.stamps.filter((_, i) => i !== index) }
            : { ...page, texts: page.texts.filter((_, i) => i !== index) },
      );
    } else if (e.key === 'Escape' && selected !== null) {
      e.preventDefault();
      selected = null;
    }
  }

  /** The handle sits in the corner towards the middle of the page, so it is never off the page. */
  const handleClass = (pl: Placement) => `handle${pl.x > 0.6 ? ' hl' : ''}${pl.y > 0.6 ? ' ht' : ''}`;
  const stampName = (id: string) => tMaybe(`child_notebook.stamp.${id}`) ?? id;
</script>

<!-- The click only finishes a tap on paper in texts mode (keyboards use the Write button). -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<div
  class="nb-page card mode-{mode}"
  class:fixed={page.bg.c !== 'theme'}
  class:dark
  role="region"
  aria-label={t('child_notebook.page_region_aria', { page: pageNo + 1 })}
  bind:this={el}
  onpointerdown={down}
  onpointermove={move}
  onpointerup={up}
  onpointercancel={up}
  onclick={() => textAt && openTextNow()}
>
  <NotebookPaper paper={page.bg} />
  {#each shown.stickers as s, i (i)}
    {@const item = items.get(s.item)}
    {@const active = layer === 'stickers'}
    {#if item}
      <button
        type="button"
        class="obj stk"
        class:on={active}
        class:sel={active && selected === i}
        class:moving={active && live !== null && selected === i}
        data-layer="stickers"
        data-i={i}
        tabindex={active ? 0 : -1}
        style:left="{s.x * 100}%"
        style:top="{s.y * 100}%"
        style:width="{s.w * 100}%"
        style:transform="translate(-50%, -50%) rotate({s.r}deg)"
        aria-label={t('child_notebook.sticker_aria', { name: itemName(item) })}
        aria-pressed={active ? selected === i : undefined}
        onclick={(e) => clicked(e, i)}
        onkeydown={(e) => key(e, 'stickers', i)}
      >
        <img src={item.imageUrl} alt="" decoding="async" draggable="false" />
        {#if active && selected === i}
          <span class={handleClass(s)} data-handle aria-hidden="true"><Icon name="rotate-right" size={16} stroke={2.6} /></span>
        {/if}
      </button>
    {/if}
  {/each}

  <NotebookInk bind:this={ink} lines={heavy ? shown.ink : NO_LINES} {dark} {uid} />

  {#each heavy ? shown.stamps : [] as s, i (i)}
    {@const def = stamps.get(s.k)}
    {@const active = layer === 'stamps'}
    {#if def}
      <button
        type="button"
        class="obj stamp"
        class:on={active}
        class:sel={active && selected === i}
        class:moving={active && live !== null && selected === i}
        data-layer="stamps"
        data-i={i}
        tabindex={active ? 0 : -1}
        style:left="{s.x * 100}%"
        style:top="{s.y * 100}%"
        style:width="{s.s * 100}%"
        style:transform="translate(-50%, -50%) rotate({s.r}deg)"
        aria-label={t('child_notebook.stamp_aria', { name: stampName(s.k) })}
        aria-pressed={active ? selected === i : undefined}
        onclick={(e) => clicked(e, i)}
        onkeydown={(e) => key(e, 'stamps', i)}
      >
        <svg viewBox="0 0 100 100" color={def.tint ? colorOf(s.c, false) : undefined} aria-hidden="true">{@html def.svg}</svg>
        {#if active && selected === i}
          <span class={handleClass(asPlacement(s))} data-handle aria-hidden="true"><Icon name="rotate-right" size={16} stroke={2.6} /></span>
        {/if}
      </button>
    {/if}
  {/each}

  {#each shown.texts as s, i (i)}
    {@const active = layer === 'texts'}
    <button
      type="button"
      class="obj txt"
      class:on={active}
      class:sel={active && selected === i}
      class:moving={active && live !== null && selected === i}
      data-layer="texts"
      data-i={i}
      tabindex={active ? 0 : -1}
      style:left="{s.x * 100}%"
      style:top="{s.y * 100}%"
      style:font-size="{s.s * pw}px"
      style:color={colorOf(s.c, dark)}
      style:transform="translate(-50%, -50%) rotate({s.r}deg)"
      aria-label={t('child_notebook.text_aria', { text: s.t })}
      aria-pressed={active ? selected === i : undefined}
      onclick={(e) => clicked(e, i)}
      onkeydown={(e) => key(e, 'texts', i)}
    >
      <span class="t">{s.t}</span>
      {#if active && selected === i}
        <span class={handleClass(asPlacement(s))} data-handle aria-hidden="true"><Icon name="rotate-right" size={16} stroke={2.6} /></span>
      {/if}
    </button>
  {/each}

  {#if !hasContent(shown) && mode === 'stickers' && !readonly}
    <p class="empty-page">{t('child_notebook.empty_page')}</p>
  {/if}
</div>

<style>
  /* The page: the .card token block (paper colours of guild, lanterns, detective) without the card's frame
     decorations (border, pixel shadow, neon chamfer), like an album leaf. */
  .nb-page.card {
    position: relative;
    width: 100%;
    aspect-ratio: 1 / 1.4142;
    padding: 0;
    border: 0;
    border-radius: 4px 10px 10px 4px;
    box-shadow:
      0 0 0 1px rgba(0, 0, 0, 0.12),
      3px 3px 0 -1px var(--card-bg, var(--surface)),
      3px 3px 0 0 rgba(0, 0, 0, 0.18),
      0 10px 18px -8px rgba(0, 0, 0, 0.45);
    clip-path: none;
    /* The adults' screens have no theme (no --card-bg): their cards' colour, never see-through. */
    background: var(--card-bg, var(--surface));
    color: var(--text);
    overflow: hidden;
    /* No scrolling, zooming or text selection while fingers are on the page. */
    touch-action: none;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
  }
  .nb-page.mode-draw {
    cursor: crosshair;
  }
  /* Pastel papers keep dark ink in every theme. */
  .nb-page.fixed {
    --text: #2b2b36;
    --muted: #5d5d6e;
    --accent: #3d5afe;
    --accent-text: #fff;
  }
  /* Binding holes along the top: whole holes only, spread evenly. */
  .nb-page::after {
    content: '';
    position: absolute;
    top: 7px;
    left: 4%;
    right: 4%;
    height: 12px;
    background: radial-gradient(circle, rgba(0, 0, 0, 0.42) 0 4px, rgba(0, 0, 0, 0.12) 4.5px, transparent 6px) 0 0 / 12px 12px space no-repeat;
    pointer-events: none;
    z-index: 0;
  }
  /* Dark paper: deeper holes with a light rim, or they disappear. */
  .nb-page.dark::after {
    background: radial-gradient(circle, rgba(0, 0, 0, 0.7) 0 4px, rgba(255, 255, 255, 0.32) 4.5px, transparent 6px) 0 0 / 12px 12px space no-repeat;
  }
  .obj {
    appearance: none;
    position: absolute;
    padding: 0;
    margin: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    outline: none;
    pointer-events: none;
    -webkit-tap-highlight-color: transparent;
  }
  /* Only the current mode's things take fingers. */
  .obj.on {
    pointer-events: auto;
    cursor: grab;
  }
  .stk {
    aspect-ratio: 1 / 1;
    z-index: 1;
  }
  .stk img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
    pointer-events: none;
    /* a die-cut white edge and a soft shadow, like a real sticker on paper */
    filter: drop-shadow(0 0 1px #fff) drop-shadow(0 0 1px #fff) drop-shadow(0 2px 2px rgba(0, 0, 0, 0.35));
  }
  /* Pixel theme renders every image pixelated; stickers are drawings, not pixel art. */
  :global([data-theme='pixel']) .stk img {
    image-rendering: auto;
  }
  .stamp {
    aspect-ratio: 1 / 1;
    z-index: 3;
  }
  .stamp svg {
    display: block;
    width: 100%;
    height: 100%;
    overflow: visible;
    pointer-events: none;
    /* A white edge like the stickers': the dark outline stays visible on dark paper. A CSS filter on a
       still element is painted once, and the line being drawn is on its own layer above. */
    filter: drop-shadow(0 0 1px #fff) drop-shadow(0 0 1px #fff);
  }
  /* As wide as the text, at most 90% of the page, then a second line. */
  .txt {
    z-index: 4;
    width: max-content;
    max-width: 90%;
    overflow-wrap: anywhere;
    font-family: var(--font-display);
    font-weight: 700;
    line-height: 1.15;
    text-align: center;
  }
  /* pre-wrap only on the text itself: on the button it kept the template's whitespace after the span
     as an empty second line, which lifted the text half a line above its centre (QA 22.12). */
  .txt .t {
    display: block;
    white-space: pre-wrap;
    pointer-events: none;
  }
  .obj.sel {
    outline: 2px dashed var(--accent);
    outline-offset: 2px;
  }
  .obj:focus-visible {
    outline: 3px solid var(--accent);
    outline-offset: 2px;
  }
  /* Things of another mode never show focus (a closed sheet gives focus back to what had it). */
  .obj:not(.on):focus-visible {
    outline: none;
  }
  .obj.moving {
    z-index: 6;
    cursor: grabbing;
    will-change: transform;
  }
  .handle {
    position: absolute;
    right: -14px;
    bottom: -14px;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    background: var(--accent);
    color: var(--accent-text);
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.4);
    border: 2px solid #fff;
    font-size: 16px;
  }
  .handle.hl {
    right: auto;
    left: -14px;
  }
  .handle.ht {
    bottom: auto;
    top: -14px;
  }
  /* A text's box is only a line high: the handle stands beside the last letter, not on it (QA 22.12). */
  .txt .handle {
    right: -34px;
    bottom: -18px;
  }
  .txt .handle.hl {
    right: auto;
    left: -34px;
  }
  .txt .handle.ht {
    bottom: auto;
    top: -18px;
  }
  /* A bigger target than it looks (44 px). */
  .handle::before {
    content: '';
    position: absolute;
    top: -9px;
    right: -9px;
    bottom: -9px;
    left: -9px;
    border-radius: 50%;
  }
  .empty-page {
    position: absolute;
    top: 50%;
    left: 12%;
    right: 12%;
    transform: translateY(-50%);
    margin: 0;
    text-align: center;
    color: var(--muted);
    font-family: var(--font-display);
    font-weight: 700;
    font-size: 1.05rem;
    pointer-events: none;
  }
</style>
