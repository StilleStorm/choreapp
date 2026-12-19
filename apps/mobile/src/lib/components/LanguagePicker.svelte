<script lang="ts">
  import { LOCALES, localeInfo } from '@choreapp/i18n';
  import type { Snippet } from 'svelte';
  import { metaJoin } from '../format.js';
  import { i18n, t } from '../i18n.svelte.js';
  import { errorMessage } from '../messages.js';
  import BusyDuck from './BusyDuck.svelte';
  import Icon from './Icon.svelte';
  import Sheet from './Sheet.svelte';

  /**
   * The language choice: a row (inside a `.list`) or, with `compact`, a small
   * pill for screens before login: a globe and the language code ("PL"), so the
   * screen title beside it keeps its line; the full name is the accessible label.
   * Languages are listed by their own names.
   * Without `onpick` it changes the language of this phone only; screens for a
   * logged-in member pass `onpick` to save it on the account.
   */
  let {
    value,
    onpick = (code: string) => i18n.use(code),
    compact = false,
    children,
  }: {
    /** Language code shown as chosen (a child's in the parent's settings is not the screen's). Default: the screen's. */
    value?: string;
    onpick?: (code: string) => unknown;
    compact?: boolean;
    /** Extra content under the list (the parent's "report a translation error" link). */
    children?: Snippet;
  } = $props();

  const current = $derived(value ?? i18n.locale);
  let open = $state(false);
  let saving = $state('');
  let error = $state('');

  function show() {
    error = '';
    open = true;
  }
  async function pick(code: string) {
    if (saving) return;
    if (code === current) {
      open = false;
      return;
    }
    error = '';
    saving = code;
    try {
      await onpick(code);
      open = false;
    } catch (e) {
      error = errorMessage(e);
    } finally {
      saving = '';
    }
  }
</script>

{#if compact}
  <button type="button" class="pill-tap" aria-label={metaJoin([t('lang.title'), localeInfo(current).name])} onclick={show}>
    <span class="pill" data-no-furi>
      <Icon name="globe" size={16} />
      <span>{current.toUpperCase()}</span>
    </span>
  </button>
{:else}
  <button type="button" class="row pick-row" onclick={show}>
    <Icon name="globe" />
    <span class="grow">
      <span class="title">{t('lang.title')}</span>
      <span class="meta" lang={current}>{localeInfo(current).name}</span>
    </span>
    <Icon name="chevron" size={20} />
  </button>
{/if}

<Sheet bind:open title={t('lang.title')}>
  <div class="list">
    {#each LOCALES as l (l.code)}
      <button type="button" class="row pick-row" aria-current={l.code === current} disabled={!!saving} onclick={() => pick(l.code)}>
        <span class="grow title" lang={l.code}>{l.name}</span>
        {#if saving === l.code}<BusyDuck inline size={24} delay={0} />{:else if l.code === current}<Icon name="check" size={20} />{/if}
      </button>
    {/each}
  </div>
  {#if error}<div class="error-box" role="alert">{error}</div>{/if}
  <p class="muted small">{t('lang.hint')}</p>
  {@render children?.()}
</Sheet>

<style>
  .pick-row {
    appearance: none;
    border: 0;
    background: none;
    width: 100%;
    text-align: left;
    font: inherit;
    color: inherit;
    cursor: pointer;
  }
  /* The global `.list > * + *` line: the reset above would remove it. */
  .list > .pick-row + .pick-row {
    border-top: 1px solid var(--border);
  }
  .pick-row .grow {
    display: flex;
    flex-direction: column;
  }
  .pick-row[aria-current='true'] {
    background: var(--accent-soft);
  }
  /* The button is the 44px tap target; the pill drawn inside it is smaller. */
  .pill-tap {
    appearance: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 44px;
    min-height: 44px;
    padding: 0;
    border: 0;
    background: none;
    font: inherit;
    color: inherit;
    cursor: pointer;
    flex-shrink: 0;
    /* In a header the empty spacer before it costs one more gap: taken back, the title needs the room. */
    margin: 0 -2px 0 -6px;
  }
  /* Takes the colours of the screen it sits on (the welcome screen has its own). */
  .pill {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    min-height: 32px;
    padding: 2px 6px 2px 4px;
    border: 2px solid currentColor;
    border-radius: 16px;
    font-size: 0.85rem;
    font-weight: 700;
    line-height: 1;
    white-space: nowrap;
  }
</style>
