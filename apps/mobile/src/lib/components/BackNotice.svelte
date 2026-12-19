<script lang="ts">
  /** "Press back again to exit" (Android, root screens only). */
  import { t } from '../i18n.svelte.js';
  import { backNotice, EXIT_WINDOW_MS } from '../back.svelte.js';
</script>

{#if backNotice.shown}
  {#key backNotice.key}
    <div class="back-notice" role="status" style:--window="{EXIT_WINDOW_MS}ms">
      {t('back_notice.press_again_to_exit')}
      <span class="left" aria-hidden="true"></span>
    </div>
  {/key}
{/if}

<style>
  .back-notice {
    position: fixed;
    /* Centred between the two margins, as wide as its text: with left: 50% the text had only half
       the screen to fit in and broke into three lines in longer languages. */
    left: 16px;
    right: 16px;
    bottom: calc(var(--tabbar-h, 0px) + var(--safe-bottom) + 16px);
    z-index: 200;
    width: -webkit-fit-content;
    width: fit-content;
    max-width: calc(100% - 32px);
    margin: 0 auto;
    /* Two lines of similar length where the WebView can (Chrome 114+); no lonely last word. */
    text-wrap: balance;
    padding: 10px 18px 12px;
    border: 2px solid var(--outline, var(--border));
    border-radius: 999px;
    background: var(--text);
    color: var(--surface);
    font-family: var(--font);
    font-weight: 700;
    font-size: 0.95rem;
    text-align: center;
    box-shadow: var(--shadow);
    overflow: hidden;
    pointer-events: none;
    animation: back-notice-in 0.2s ease-out;
  }
  /* Time left to press again: shrinks over the whole window. */
  .left {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 3px;
    background: var(--accent);
    transform-origin: 0 50%;
    animation: back-notice-left var(--window) linear forwards;
  }
  @keyframes back-notice-left {
    to {
      transform: scaleX(0);
    }
  }
  @keyframes back-notice-in {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
  }
</style>
