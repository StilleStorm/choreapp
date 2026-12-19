<script lang="ts">
  /**
   * The spinning duck for something still loading. As a block (default) it
   * is centred in the room of the old "Wczytywanie…" line and appears only
   * after `delay` ms, so fast loads don't flash; `inline` is a small duck
   * inside a row. Screen readers get "Chwileczkę…" straight away.
   */
  import { t } from '../i18n.svelte.js';

  let { delay = 300, size = 64, inline = false }: { delay?: number; size?: number; inline?: boolean } = $props();

  let shown = $state(false);
  $effect(() => {
    const timer = setTimeout(() => (shown = true), delay);
    return () => clearTimeout(timer);
  });
</script>

<span class={inline ? 'busy-inline' : 'busy-wait'} role="status" aria-busy="true">
  <span class="sr-only">{t('busy_duck.loading_sr')}</span>
  {#if shown}
    <img
      class="busy-duck"
      src="/ducks/spinner-64.webp"
      srcset="/ducks/spinner-64.webp 1x, /ducks/spinner-128.webp 2x"
      width={size}
      height={size}
      alt=""
      draggable="false"
    />
  {/if}
</span>

<style>
  .busy-wait {
    display: flex;
    align-items: center;
    justify-content: center;
    /* Same room as the old "Wczytywanie…" line, so the screen doesn't jump. */
    min-height: 120px;
    padding: 28px 16px;
  }
  .busy-inline {
    display: inline-flex;
    align-items: center;
  }
</style>
