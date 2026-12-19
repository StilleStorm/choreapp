<script lang="ts">
  // "Tarcza": held shields (filled) out of the maximum, and progress to the next one.
  import type { StreakShieldsDto } from '@choreapp/shared';
  import { t } from '../i18n.svelte.js';
  import Icon from './Icon.svelte';

  let { shields, size = 22 }: { shields: StreakShieldsDto; size?: number } = $props();

  const label = $derived(t('shield_meter.aria', { held: shields.held, max: shields.max }));
</script>

<div class="shields">
  <span class="icons" role="img" aria-label={label}>
    {#each Array.from({ length: shields.max }, (_, i) => i < shields.held) as full, i (i)}
      <span class="shield" class:full><Icon name="shield" {size} filled={full} /></span>
    {/each}
  </span>
  <span class="next">
    {#if shields.held >= shields.max}
      {t('shield_meter.full')}
    {:else}
      {t('shield_meter.next', { progress: shields.progress, every: shields.every })}
    {/if}
  </span>
</div>

<style>
  .shields {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
  }
  .icons {
    display: flex;
    gap: 4px;
  }
  .shield {
    display: flex;
    color: var(--muted);
  }
  .shield.full {
    color: var(--accent-ink);
  }
  .next {
    font-size: 0.75rem;
    font-weight: 600;
    color: var(--muted);
    text-align: center;
  }
</style>
