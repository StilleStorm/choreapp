<script lang="ts">
  import type { PointsDto } from '@choreapp/shared';
  import { api } from '#lib/api.js';
  import { serverText } from '#lib/catalogNames.js';
  import BusyDuck from '#lib/components/BusyDuck.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import ShieldMeter from '#lib/components/ShieldMeter.svelte';
  import ShieldSavedNotice from '#lib/components/ShieldSavedNotice.svelte';
  import { dateTime, days, daysCounter, streakHint } from '#lib/format.js';
  import { t } from '#lib/i18n.svelte.js';
  import { errorMessage } from '#lib/messages.js';
  import { session } from '#lib/session.svelte.js';

  let data = $state<PointsDto | null>(null);
  let error = $state('');

  $effect(() => {
    api
      .get<PointsDto>('/v1/members/me/points')
      .then((d) => (data = d))
      .catch((e) => (error = errorMessage(e)));
  });

  const progress = $derived.by(() => {
    if (!data) return 0;
    const { threshold, daysLeft } = data.streak.nextPack;
    const prev = threshold === 7 ? 0 : threshold === 14 ? 7 : threshold - 30;
    return Math.min(1, (threshold - daysLeft - prev) / (threshold - prev));
  });
</script>

<!--
  The big streak number. Japanese reads the number together with its counter (7日 = なのか, 11日),
  so the counter stands beside the digits and the label under it has no number to belong to.
-->
{#snippet counter(n: number)}
  {@const ja = daysCounter(n)}
  {#if ja}
    <span class="num">{#if ja.digits}<span>{ja.digits}</span>{/if}<span class={ja.digits ? 'unit' : 'word'}>{ja.rest}</span></span>
  {:else}
    <span class="num">{n}</span>
  {/if}
{/snippet}

<main class="screen">
  <header class="screen-header"><h1>{t('child_points.title')}</h1></header>
  {#if error}<div class="error-box">{error}</div>{/if}

  {#if data}
    <ShieldSavedNotice used={data.streak.shields?.used} />
    <section class="balance card">
      <span class="label">{t('child_points.balance_you_have')}</span>
      <span class="value">{data.balance}</span>
      <span class="label">{t('child_points.balance_unit', { count: data.balance })}</span>
      <a class="btn primary" href="/child/shop"><Icon name="shop" size={20} /> {t('child_points.to_shop_button')}</a>
    </section>

    <section class="streaks">
      <div class="card stat">
        <span class="flame" class:lit={data.streak.current > 0}><Icon name="flame" size={30} /></span>
        {@render counter(data.streak.current)}
        <span class="muted small">{t('child_points.streak_days_in_row', { count: data.streak.current })}</span>
        {#if data.streak.shields}<span class="shield-meter"><ShieldMeter shields={data.streak.shields} /></span>{/if}
      </div>
      <div class="card stat">
        <span class="trophy"><Icon name="trophy" size={30} /></span>
        <span class="num">{data.streak.longest}</span>
        <span class="muted small">{t('child_points.longest_streak')}</span>
      </div>
    </section>
    {#if data.streak.todayLeft}
      <!-- The counter grows only once the whole day is done: say what is left. -->
      <p class="info-box streak-hint"><span class="hint-icon"><Icon name="flame" size={20} /></span> {streakHint(data.streak.todayLeft)}</p>
    {/if}

    <section class="card next">
      <div class="inline">
        <Icon name="package" size={22} />
        <strong>{t('child_points.next_pack_title', { days: days(data.streak.nextPack.threshold) })}</strong>
      </div>
      <div class="bar"><span style:width="{progress * 100}%"></span></div>
      <p class="muted small">
        {t(data.streak.nextPack.rarity === 'legendary' ? 'child_points.next_pack_progress_legendary' : 'child_points.next_pack_progress_rare', {
          days: days(data.streak.nextPack.daysLeft),
        })}
      </p>
      <p class="muted small">{t('child_points.streak_rule')}</p>
      {#if data.streak.shields}
        <p class="muted small">
          {t('child_points.shield_rule', { days: days(data.streak.shields.every), max: data.streak.shields.max })}
        </p>
      {/if}
    </section>

    <section class="section">
      <h2 class="section-title">{t('child_points.history_heading')}</h2>
      <div class="list">
        {#each data.ledger as e (e.id)}
          <div class="row">
            <span class="grow">
              <span class="title">{serverText(e.label, e.labelKana)}</span>
              <span class="meta">{dateTime(e.createdAt, session.family!.timezone)}</span>
            </span>
            <span class="amount" class:neg={e.amount < 0}>{e.amount > 0 ? '+' : ''}{e.amount}</span>
          </div>
        {:else}
          <p class="empty">{t('child_points.history_empty')}</p>
        {/each}
      </div>
    </section>
  {:else if !error}
    <BusyDuck />
  {/if}
</main>

<style>
  .balance {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    padding: 20px;
    background: var(--hero-bg, var(--accent));
    color: var(--hero-text, var(--accent-text));
  }
  .balance .value {
    font-family: var(--font-display);
    font-size: 3.4rem;
    font-weight: 900;
    line-height: 1;
  }
  .balance .label {
    opacity: 0.85;
    font-weight: 600;
  }
  .balance .btn {
    margin-top: 12px;
    background: var(--surface);
    color: var(--text);
  }
  .streaks {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
  .stat {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
  }
  .stat .num {
    font-family: var(--font-display);
    font-size: 2rem;
    font-weight: 900;
  }
  /* Japanese: the counter after the digits (日, にち), and a number read as one word (なのか). */
  .stat .num .unit {
    margin-left: 2px;
    font-size: 1rem;
  }
  .stat .num .word {
    font-size: 1.35rem;
  }
  .shield-meter {
    margin-top: 6px;
  }
  .streak-hint {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: -4px 0 0;
    font-weight: 600;
  }
  .hint-icon {
    display: flex;
    flex-shrink: 0;
    color: var(--accent-ink);
  }
  .flame {
    color: var(--muted);
  }
  .flame.lit {
    color: #f26b1d;
  }
  .trophy {
    color: #d4a017;
  }
  .next {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .bar {
    height: 10px;
    border-radius: 5px;
    background: var(--surface-2);
    overflow: hidden;
  }
  .bar span {
    display: block;
    height: 100%;
    background: linear-gradient(90deg, #f7a531, #f26b1d);
  }
  .row .grow {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .amount {
    font-weight: 800;
    color: var(--success);
  }
  .amount.neg {
    color: var(--danger);
  }
</style>
