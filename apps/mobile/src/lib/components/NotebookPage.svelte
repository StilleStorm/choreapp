<script lang="ts">
  /**
   * One notesik page (1:√2) with the child's stickers, laid out by fractions of
   * the page. Fingers (Pointer Events, so mouse and pen too):
   *  - one finger on a sticker drags it (after 6 px; less is a tap);
   *  - a second finger anywhere turns that pinch into size + turn;
   *  - the round handle at the selected sticker's corner does the same with one finger;
   *  - a tap selects a sticker and brings it to the top; a tap on paper deselects;
   *  - a sideways swipe on paper turns the page.
   * While a finger moves, only this component's copy changes; `onchange` gets
   * the result once the finger is lifted. Keys on a focused sticker: arrows,
   * + and −, [ and ], Delete, Escape.
   */
  import { PAGE_RATIO, dragTo, handle, pinch, step, type NotebookPage, type PlacedSticker, type Point, type StepAction } from '@choreapp/core';
  import type { ItemDto } from '@choreapp/shared';
  import { itemName } from '../catalogNames.js';
  import { t } from '../i18n.svelte.js';
  import Icon from './Icon.svelte';
  import NotebookPaper from './NotebookPaper.svelte';

  let {
    page,
    pageNo,
    items,
    selected = $bindable(null),
    onchange,
    onswipe,
  }: {
    page: NotebookPage;
    pageNo: number;
    /** The child's stickers by id (pictures and names come from the collection). */
    items: ReadonlyMap<string, ItemDto>;
    selected?: number | null;
    onchange: (stickers: PlacedSticker[]) => void;
    onswipe?: (dir: 1 | -1) => void;
  } = $props();

  let el = $state<HTMLElement | null>(null);
  /** The stickers while a finger moves one (null = as saved). */
  let live = $state<PlacedSticker[] | null>(null);
  const shown = $derived(live ?? page.stickers);

  const TAP_PX = 6;
  const SWIPE_PX = 50;

  type Gesture =
    | { kind: 'drag'; index: number; start: PlacedSticker; p0: Point; moved: boolean }
    | { kind: 'handle'; index: number; start: PlacedSticker; p0: Point; c: Point; moved: boolean }
    | { kind: 'pinch'; index: number; start: PlacedSticker; a: number; b: number; a0: Point; b0: Point }
    | { kind: 'paper'; p0: Point; moved: boolean }
    /** A pinch ended with one finger still down: nothing until it lifts. */
    | { kind: 'done' };
  let g: Gesture | null = null;
  const fingers = new Map<number, Point>();

  function at(e: PointerEvent): Point {
    const r = el!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }
  const width = () => el?.clientWidth || 1;

  function setLive(index: number, s: PlacedSticker) {
    const list = (live ?? page.stickers).slice();
    list[index] = s;
    live = list;
  }

  /** The finger is lifted: the moved sticker goes on top and stays selected. */
  function commit(index: number) {
    const list = (live ?? page.stickers).slice();
    live = null;
    const [s] = list.splice(index, 1);
    if (!s) return;
    list.push(s);
    selected = list.length - 1;
    onchange(list);
  }

  /** A tap: select and bring to the top (only a change when it was not on top already). */
  function tap(index: number) {
    if (index === page.stickers.length - 1) {
      selected = index;
      return;
    }
    commit(index);
  }

  function down(e: PointerEvent) {
    if (!el || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const p = at(e);
    fingers.set(e.pointerId, p);
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      /* pointer already gone */
    }
    if (fingers.size === 1) {
      const target = e.target as Element;
      const s = target.closest<HTMLElement>('[data-i]');
      const index = s ? Number(s.dataset.i) : -1;
      const start = shown[index];
      if (start && target.closest('[data-handle]')) {
        const w = width();
        g = { kind: 'handle', index, start, p0: p, c: { x: start.x * w, y: start.y * w * PAGE_RATIO }, moved: false };
      } else if (start) g = { kind: 'drag', index, start, p0: p, moved: false };
      else g = { kind: 'paper', p0: p, moved: false };
      return;
    }
    if (fingers.size === 2 && g && g.kind !== 'done' && g.kind !== 'pinch') {
      // Second finger: pinch the sticker under the first one, or the selected one.
      const index = g.kind === 'paper' ? selected : g.index;
      const start = index === null ? undefined : shown[index];
      if (index === null || !start) return;
      const [[a, a0], [b, b0]] = [...fingers.entries()] as [[number, Point], [number, Point]];
      g = { kind: 'pinch', index, start, a, b, a0, b0 };
      selected = index;
    }
  }

  function move(e: PointerEvent) {
    if (!g || !fingers.has(e.pointerId)) return;
    const p = at(e);
    fingers.set(e.pointerId, p);
    if (g.kind === 'done') return;
    if (g.kind === 'pinch') {
      const a1 = fingers.get(g.a);
      const b1 = fingers.get(g.b);
      if (a1 && b1) setLive(g.index, pinch(g.start, g.a0, g.b0, a1, b1, width()));
      return;
    }
    if (!g.moved && Math.hypot(p.x - g.p0.x, p.y - g.p0.y) < TAP_PX) return;
    g.moved = true;
    if (g.kind === 'drag') setLive(g.index, dragTo(g.start, p.x - g.p0.x, p.y - g.p0.y, width()));
    else if (g.kind === 'handle') setLive(g.index, handle(g.start, g.c, g.p0, p));
  }

  function up(e: PointerEvent) {
    const p = fingers.get(e.pointerId);
    if (!p) return;
    fingers.delete(e.pointerId);
    const cur = g;
    if (!cur) return;
    if (cur.kind === 'pinch') {
      commit(cur.index);
      g = fingers.size ? { kind: 'done' } : null;
      return;
    }
    if (fingers.size) return;
    g = null;
    if (cur.kind === 'done') return;
    if (cur.kind === 'paper') {
      const dx = p.x - cur.p0.x;
      const dy = p.y - cur.p0.y;
      if (!cur.moved) selected = null;
      else if (e.type === 'pointerup' && Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy) * 1.5) onswipe?.(dx < 0 ? 1 : -1);
      return;
    }
    if (cur.moved) commit(cur.index);
    else if (cur.kind === 'drag') tap(cur.index);
  }

  /**
   * Keyboard and switch access: Enter/Space select (a click with detail 0 is not
   * a finger). The order stays, so the focused button keeps its sticker.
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
  function key(e: KeyboardEvent, index: number) {
    const s = page.stickers[index];
    if (!s) return;
    const action = KEYS[e.key];
    if (action) {
      e.preventDefault();
      const list = page.stickers.slice();
      list[index] = step(s, action);
      selected = index;
      onchange(list);
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      selected = null;
      onchange(page.stickers.filter((_, i) => i !== index));
    } else if (e.key === 'Escape' && selected !== null) {
      e.preventDefault();
      selected = null;
    }
  }
</script>

<div
  class="nb-page card"
  class:fixed={page.bg.c !== 'theme'}
  role="region"
  aria-label={t('child_notebook.page_region_aria', { page: pageNo + 1 })}
  bind:this={el}
  onpointerdown={down}
  onpointermove={move}
  onpointerup={up}
  onpointercancel={up}
>
  <NotebookPaper paper={page.bg} />
  {#each shown as s, i (i)}
    {@const item = items.get(s.item)}
    {#if item}
      <button
        type="button"
        class="stk"
        class:sel={selected === i}
        class:moving={live !== null && selected === i}
        data-i={i}
        style:left="{s.x * 100}%"
        style:top="{s.y * 100}%"
        style:width="{s.w * 100}%"
        style:transform="translate(-50%, -50%) rotate({s.r}deg)"
        aria-label={t('child_notebook.sticker_aria', { name: itemName(item) })}
        aria-pressed={selected === i}
        onclick={(e) => clicked(e, i)}
        onkeydown={(e) => key(e, i)}
      >
        <img src={item.imageUrl} alt="" decoding="async" draggable="false" />
        {#if selected === i}
          <span class="handle" data-handle aria-hidden="true"><Icon name="rotate-right" size={16} stroke={2.6} /></span>
        {/if}
      </button>
    {/if}
  {/each}
  {#if shown.length === 0}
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
      3px 3px 0 -1px var(--card-bg),
      3px 3px 0 0 rgba(0, 0, 0, 0.18),
      0 10px 18px -8px rgba(0, 0, 0, 0.45);
    clip-path: none;
    background: var(--card-bg);
    color: var(--text);
    overflow: hidden;
    touch-action: none;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
  }
  /* Pastel papers keep dark ink in every theme. */
  .nb-page.fixed {
    --text: #2b2b36;
    --muted: #5d5d6e;
    --accent: #3d5afe;
    --accent-text: #fff;
  }
  /* Binding holes along the top. */
  .nb-page::after {
    content: '';
    position: absolute;
    top: 7px;
    left: 4%;
    right: 4%;
    height: 12px;
    background: radial-gradient(circle, rgba(0, 0, 0, 0.42) 0 4px, rgba(0, 0, 0, 0.12) 4.5px, transparent 6px) 0 0 / 7.4% 12px repeat-x;
    pointer-events: none;
    z-index: 0;
  }
  .stk {
    appearance: none;
    position: absolute;
    aspect-ratio: 1 / 1;
    padding: 0;
    margin: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    cursor: grab;
    z-index: 1;
    outline: none;
    -webkit-tap-highlight-color: transparent;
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
  .stk.sel {
    outline: 2px dashed var(--accent);
    outline-offset: 2px;
  }
  .stk:focus-visible {
    outline: 3px solid var(--accent);
    outline-offset: 2px;
  }
  .stk.moving {
    z-index: 2;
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
  }
  /* A bigger target than it looks. */
  .handle::before {
    content: '';
    position: absolute;
    top: -10px;
    right: -10px;
    bottom: -10px;
    left: -10px;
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
