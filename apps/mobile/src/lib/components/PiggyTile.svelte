<script lang="ts">
  /** The "Skarbonka" card at the top of the child's shop; opens the piggy screen. */
  import type { PiggyDto } from '@choreapp/shared';
  import { itemName } from '../catalogNames.js';
  import { t } from '../i18n.svelte.js';
  import { litCoins, piggyStage, progressOf } from '../piggy.js';
  import PiggyCoins from './PiggyCoins.svelte';
  import PiggyGoalIcon from './PiggyGoalIcon.svelte';

  let { piggy }: { piggy: PiggyDto } = $props();
  const stage = $derived(piggyStage(piggy));
</script>

<a class="card piggy-tile" class:reached={stage === 'reached'} class:gone={stage === 'gone'} href="/child/piggy">
  <img class="pig" src={stage === 'reached' ? '/piggy/piggy-full.webp' : '/piggy/piggy-normal.webp'} alt="" width="74" height="74" />
  <span class="body">
    {#if stage === 'empty' || !piggy.goal}
      <span class="t">{t('piggy_tile.title')}</span>
      <span class="sub">{t('piggy_tile.intro')}</span>
      <span class="go">{t('piggy_tile.choose_goal')}</span>
    {:else}
      <span class="goal"><PiggyGoalIcon goal={piggy.goal} size={24} /><span class="goal-name">{itemName(piggy.goal)}</span></span>
      {#if stage === 'gone'}
        <span class="warn">{t('piggy_tile.goal_gone')}</span>
        <span class="sub">{t('piggy_tile.inside', { points: piggy.saved })}</span>
        <span class="go">{t('piggy_tile.choose_new_goal')}</span>
      {:else}
        {#if stage === 'saving'}
          <span class="bar" aria-hidden="true">
            <i style="width:{progressOf(piggy) * 100}%"></i><b style="left:25%"></b><b style="left:50%"></b><b style="left:75%"></b>
          </span>
        {/if}
        <span class="meta">
          <span class="nums">{t('piggy_tile.progress', { saved: piggy.saved, cost: piggy.goal.cost })}</span>
          <PiggyCoins lit={litCoins(piggy)} bonus={piggy.shownBonus} />
        </span>
        {#if stage === 'reached'}<span class="cta">{t('piggy_tile.break_cta')}</span>{/if}
      {/if}
    {/if}
  </span>
</a>

<style>
  .piggy-tile {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 14px;
    color: var(--text);
    text-decoration: none;
    border: var(--card-border, 0);
  }
  .pig {
    width: 74px;
    height: 74px;
    flex: none;
  }
  .reached {
    box-shadow:
      0 0 0 3px #e0a800,
      var(--shadow);
  }
  .reached .pig {
    animation: piggy-hop 1.8s ease-in-out infinite;
  }
  .gone .pig {
    filter: grayscale(0.6);
    opacity: 0.8;
  }
  @keyframes piggy-hop {
    0%,
    70%,
    100% {
      transform: none;
    }
    78% {
      transform: translateY(-8px) rotate(-4deg);
    }
    86% {
      transform: translateY(0) rotate(3deg);
    }
    92% {
      transform: rotate(-2deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .reached .pig {
      animation: none;
    }
  }
  .body {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  .t {
    font-weight: 800;
    font-family: var(--font-display);
    font-size: 1.05rem;
  }
  .goal {
    display: flex;
    align-items: center;
    gap: 6px;
    font-weight: 700;
    font-size: 0.92rem;
  }
  .goal-name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .sub {
    font-size: 0.85rem;
    color: var(--muted);
    line-height: 1.25;
  }
  .bar {
    position: relative;
    display: block;
    height: 12px;
    border-radius: 99px;
    background: var(--surface-2);
    overflow: hidden;
  }
  .bar i {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    background: var(--points, var(--accent));
    border-radius: 99px;
  }
  .bar b {
    position: absolute;
    top: 2px;
    bottom: 2px;
    width: 2px;
    background: var(--surface);
    opacity: 0.8;
  }
  .meta {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    font-size: 0.85rem;
  }
  .nums {
    white-space: nowrap;
    font-weight: 800;
    color: var(--points, var(--accent));
  }
  .go {
    font-weight: 800;
    color: var(--accent-ink, var(--accent));
    font-size: 0.9rem;
  }
  .cta {
    align-self: flex-start;
    background: var(--accent);
    color: var(--accent-text);
    font-weight: 800;
    border-radius: 99px;
    padding: 6px 14px;
    font-size: 0.9rem;
  }
  .warn {
    align-self: flex-start;
    font-size: 0.82rem;
    font-weight: 700;
    color: var(--warning);
    background: var(--warning-soft);
    border-radius: 8px;
    padding: 3px 8px;
  }
</style>
