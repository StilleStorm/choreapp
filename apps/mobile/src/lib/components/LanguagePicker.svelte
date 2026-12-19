<script lang="ts">
  import { LOCALES, localeInfo } from '@choreapp/i18n';
  import type { Snippet } from 'svelte';
  import { i18n, t } from '../i18n.svelte.js';
  import { errorMessage } from '../messages.js';
  import BusyDuck from './BusyDuck.svelte';
  import Icon from './Icon.svelte';
  import Sheet from './Sheet.svelte';

  /**
   * The language choice: a row (inside a `.list`) or, with `compact`, a small
   * pill for screens before login. Languages are listed by their own names.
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
  <button type="button" class="pill" aria-label={t('lang.title')} onclick={show}>
    <Icon name="globe" size={18} />
    <span lang={current}>{localeInfo(current).name}</span>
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
  /* Takes the colours of the screen it sits on (the welcome screen has its own). */
  .pill {
    appearance: none;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 36px;
    padding: 4px 12px;
    border: 2px solid currentColor;
    border-radius: 18px;
    background: none;
    font: inherit;
    font-size: 0.9rem;
    font-weight: 700;
    color: inherit;
    cursor: pointer;
    /* Next to a long screen title the pill was squeezed and a CJK name broke in two lines (日本 / 語): the title wraps, the pill does not. */
    white-space: nowrap;
    flex-shrink: 0;
  }
</style>
