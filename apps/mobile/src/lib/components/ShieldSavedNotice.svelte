<script lang="ts">
  // One-time "Tarcza uratowała Twoją serię!" after a shield saved the streak.
  import { markShieldSaveSeen, seenShieldSave, shieldSaveToAnnounce } from '../shield.js';
  import { dayMonth } from '../format.js';
  import { t } from '../i18n.svelte.js';
  import { session } from '../session.svelte.js';
  import Icon from './Icon.svelte';

  let { used }: { used: readonly string[] | undefined } = $props();

  let shown = $state<string | null>(null);
  let closed = $state(false);

  // Marked as seen as soon as it is shown; it stays on screen until closed.
  $effect(() => {
    const me = session.me;
    if (!me || shown) return;
    const date = shieldSaveToAnnounce(used, seenShieldSave(me.id), session.today);
    if (!date) return;
    markShieldSaveSeen(me.id, date);
    shown = date;
  });
</script>

{#if shown && !closed}
  <div class="info-box shield-saved" role="status">
    <span class="icon"><Icon name="shield" size={28} filled /></span>
    <span class="text">
      <strong>{t('shield_saved_notice.title')}</strong>
      <span class="when">{t('shield_saved_notice.body', { date: dayMonth(shown) })}</span>
    </span>
    <button class="close" aria-label={t('shield_saved_notice.close_aria')} onclick={() => (closed = true)}><Icon name="x" size={18} /></button>
  </div>
{/if}

<style>
  .shield-saved {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .icon {
    display: flex;
    flex: none;
    color: var(--accent-ink);
  }
  .text {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .when {
    font-size: 0.85rem;
  }
  .close {
    flex: none;
    appearance: none;
    border: 0;
    background: none;
    color: inherit;
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    cursor: pointer;
  }
</style>
