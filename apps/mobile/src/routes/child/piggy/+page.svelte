<script lang="ts">
  /** Skarbonka (1.0.22): goal, putting in and taking out, breaking it with the hammer. */
  import type { ItemDto, PiggyBreakDto, PiggyDto, ShopDto } from '@choreapp/shared';
  import { goto } from '$app/navigation';
  import { api } from '#lib/api.js';
  import { itemName } from '#lib/catalogNames.js';
  import { Busy } from '#lib/busy.svelte.js';
  import BackHeader from '#lib/components/BackHeader.svelte';
  import BusyDuck from '#lib/components/BusyDuck.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import PiggyBreak from '#lib/components/PiggyBreak.svelte';
  import PiggyCoins from '#lib/components/PiggyCoins.svelte';
  import PiggyGoalIcon from '#lib/components/PiggyGoalIcon.svelte';
  import Sheet from '#lib/components/Sheet.svelte';
  import { t, tHtml } from '#lib/i18n.svelte.js';
  import { errorMessage } from '#lib/messages.js';
  import { packs } from '#lib/packs.svelte.js';
  import { pending } from '#lib/pending.js';
  import { amountChoices, goalChoices, litCoins, piggyStage, progressOf, type GoalChoice } from '#lib/piggy.js';

  let piggy = $state<PiggyDto | null>(null);
  let shop = $state<ShopDto | null>(null);
  let error = $state('');
  const busy = new Busy();
  /** Stands in for a value while its sentence is fetched, to show that value in bold. */
  const MARK = '\uE000';

  async function load() {
    try {
      [piggy, shop] = await Promise.all([api.get<PiggyDto>('/v1/members/me/piggy'), api.get<ShopDto>('/v1/shop')]);
    } catch (e) {
      error = errorMessage(e);
    }
  }
  $effect(() => {
    void load();
  });

  const stage = $derived(piggy ? piggyStage(piggy) : 'empty');
  const balance = $derived(shop?.balance ?? 0);
  const choices = $derived(shop && piggy ? goalChoices(shop, piggy.minGoal) : []);

  // Goal picker
  let goalOpen = $state(false);
  let goalError = $state('');
  function openGoals() {
    goalError = '';
    goalOpen = true;
  }
  const pick = (g: GoalChoice) => busy.run(() => doPick(g), `goal:${g.id}`);
  async function doPick(g: GoalChoice) {
    goalError = '';
    try {
      // A cheaper goal than what is saved sends the surplus back to the wallet (1.0.24 API returns the balance).
      const r = await api.put<PiggyDto & { balance?: number }>('/v1/piggy/goal', { kind: g.kind, id: g.id });
      piggy = r;
      if (shop && typeof r.balance === 'number') shop = { ...shop, balance: r.balance };
      goalOpen = false;
    } catch (e) {
      goalError = errorMessage(e);
    }
  }

  // Putting in / taking out
  let moveOpen = $state(false);
  let mode = $state<'in' | 'out'>('in');
  let amount = $state(0);
  let moveError = $state('');
  const maxMove = $derived(piggy ? (mode === 'in' ? Math.min(piggy.room, balance) : piggy.saved) : 0);
  const amounts = $derived(amountChoices(maxMove));
  function openMove(m: 'in' | 'out') {
    mode = m;
    moveError = '';
    moveOpen = true;
    // Start with the biggest round step (or everything when it is small).
    const opts = amountChoices(m === 'in' ? Math.min(piggy?.room ?? 0, balance) : (piggy?.saved ?? 0));
    amount = opts.length > 1 ? opts[opts.length - 2] : (opts[0] ?? 0);
  }
  const move = () => busy.run(doMove, 'move');
  async function doMove() {
    moveError = '';
    try {
      const r = await api.post<PiggyDto & { balance: number }>(mode === 'in' ? '/v1/piggy/deposit' : '/v1/piggy/withdraw', { amount });
      piggy = r;
      if (shop) shop = { ...shop, balance: r.balance };
      moveOpen = false;
    } catch (e) {
      moveError = errorMessage(e);
    }
  }

  // Taking everything back (goal gone, or changing one's mind)
  let emptyOpen = $state(false);
  const takeAll = () => busy.run(doTakeAll, 'empty');
  async function doTakeAll() {
    try {
      const r = await api.del<PiggyDto & { balance: number }>('/v1/piggy');
      piggy = r;
      if (shop) shop = { ...shop, balance: r.balance };
      emptyOpen = false;
    } catch (e) {
      error = errorMessage(e);
    }
  }

  // Breaking
  let broke = $state<{ result: PiggyBreakDto; name: string; cost: number; kind: 'reward' | 'item'; item: ItemDto | null } | null>(null);
  const smash = () => busy.run(doSmash, 'break');
  async function doSmash() {
    if (!piggy?.goal) return;
    error = '';
    const goal = piggy.goal;
    try {
      const result = await api.post<PiggyBreakDto>('/v1/piggy/break');
      const item = goal.kind === 'item' ? (shop?.items.find((i) => i.id === goal.id) ?? null) : null;
      broke = { result, name: itemName(goal), cost: goal.cost, kind: goal.kind, item };
    } catch (e) {
      error = errorMessage(e);
      await load();
    }
  }
  function toStickers() {
    goalOpen = false;
    void goto('/child/shop?naklejki');
  }
  async function afterBreak() {
    // A sticker comes as a pack to open, like one bought in the shop.
    if (broke?.item?.kind === 'sticker') packs.showPurchase(broke.item, 'piggy');
    broke = null;
    await load();
  }
</script>

<main class="screen">
  <BackHeader title={t('child_piggy.title')} back="/child/shop">
    {#snippet action()}
      {#if shop}<span class="balance-pill"><Icon name="star" size={18} /> {balance}</span>{/if}
    {/snippet}
  </BackHeader>
  {#if error}<div class="error-box">{error}</div>{/if}

  {#if piggy}
    <section class="hero">
      <img
        class="pig"
        class:hop={stage === 'reached'}
        class:gone={stage === 'gone'}
        src={stage === 'reached' ? '/piggy/piggy-full.webp' : '/piggy/piggy-normal.webp'}
        alt=""
        width="180"
        height="180"
      />
      {#if piggy.saved > 0 || piggy.goal}
        <!-- The amount stays bold wherever the sentence puts it. -->
        {@const [before, after = ''] = t('child_piggy.inside', { points: MARK }).split(MARK)}
        <p class="inside">{before}<strong>{piggy.saved}</strong>{after}</p>
      {/if}
    </section>

    {#if !piggy.goal}
      <section class="card stack intro">
        <h2>{t('child_piggy.intro_title')}</h2>
        <p>{@html tHtml('child_piggy.intro_text')}</p>
        <p class="muted small">{t('child_piggy.min_goal', { points: piggy.minGoal })}</p>
        <button class="btn primary block" onclick={openGoals}>{t('child_piggy.choose_goal')}</button>
      </section>
    {:else}
      <section class="card stack">
        <div class="goal">
          <PiggyGoalIcon goal={piggy.goal} size={48} />
          <span class="grow">
            <span class="label">{t('child_piggy.goal_label')}</span>
            <span class="name">{itemName(piggy.goal)}</span>
          </span>
          <span class="cost">{t('child_piggy.points_value', { points: piggy.goal.cost })}</span>
        </div>

        {#if stage === 'gone'}
          <div class="warning-box">{t('child_piggy.goal_gone_warning', { points: piggy.saved })}</div>
          <button class="btn primary block" onclick={openGoals}>{t('child_piggy.choose_new_goal_button')}</button>
          {#if piggy.saved > 0}<button class="btn block" onclick={() => (emptyOpen = true)}>{t('child_piggy.take_points_button')}</button>{/if}
        {:else}
          <div class="bar" aria-hidden="true">
            <i style="width:{progressOf(piggy) * 100}%"></i><b style="left:25%"></b><b style="left:50%"></b><b style="left:75%"></b>
          </div>
          <div class="meta">
            <span class="nums">{t('child_piggy.progress_nums', { saved: piggy.saved, cost: piggy.goal.cost })}</span>
            <PiggyCoins lit={litCoins(piggy)} bonus={piggy.shownBonus} big />
          </div>
          {#if stage === 'reached'}
            <p class="ready">{@html tHtml('child_piggy.ready', { bonus: piggy.bonus })}</p>
            <button class="btn primary block smash" use:pending={busy.is('break')} onclick={smash}>{t('child_piggy.smash_button')}</button>
          {:else}
            <p class="muted small">
              {t('child_piggy.missing_explainer', { count: piggy.room, bonus: piggy.bonus })}
            </p>
            <div class="two">
              <button class="btn primary" onclick={() => openMove('in')} disabled={balance === 0}>{t('child_piggy.put_in_button')}</button>
              <button class="btn" onclick={() => openMove('out')} disabled={piggy.saved === 0}>{t('child_piggy.take_out_button')}</button>
            </div>
            {#if balance === 0}<p class="muted small">{t('child_piggy.no_balance_hint')}</p>{/if}
          {/if}
          {#if stage === 'reached' && piggy.saved > 0}
            <button class="btn ghost small" onclick={() => openMove('out')}>{t('child_piggy.take_out_points_button')}</button>
          {/if}
          <button class="btn ghost small" onclick={openGoals}>{t('child_piggy.change_goal_button')}</button>
        {/if}
      </section>
    {/if}
  {:else if !error}
    <BusyDuck />
  {/if}
</main>

<Sheet bind:open={goalOpen} title={t('child_piggy.choose_goal')}>
  <div class="stack">
    {#if piggy && piggy.saved > 0}<p class="muted small">{t('child_piggy.goal_change_keeps_points', { points: piggy.saved })}</p>{/if}
    {#if goalError}<div class="error-box">{goalError}</div>{/if}
    {#if choices.length === 0}
      <p class="muted">{t('child_piggy.no_goals', { points: piggy?.minGoal ?? 30 })}</p>
    {/if}
    <div class="choices">
      {#each choices as g (g.kind + g.id)}
        {@const current = piggy?.goal?.id === g.id}
        <button class="choice" class:current onclick={() => pick(g)} use:pending={{ busy: busy.is(`goal:${g.id}`), disabled: current }}>
          <PiggyGoalIcon goal={g} size={40} />
          <span class="grow name">{g.name}</span>
          <span class="cost">{current ? t('child_piggy.goal_current') : t('child_piggy.points_value', { points: g.cost })}</span>
        </button>
      {/each}
    </div>
    <!-- Stickers are picked in the shop's albums ("Odkładaj w skarbonce" on the sticker). -->
    <button class="btn block" onclick={toStickers}>{t('child_piggy.pick_sticker_button')}</button>
  </div>
</Sheet>

<Sheet bind:open={moveOpen} title={t(mode === 'in' ? 'child_piggy.put_in_title' : 'child_piggy.take_out_title')}>
  <div class="stack">
    {#if mode === 'in' && piggy}
      <p class="muted small">{t('child_piggy.put_in_info', { balance, missing: piggy.room })}</p>
    {:else if piggy}
      <p class="muted small">{t('child_piggy.take_out_info', { points: piggy.saved })}</p>
    {/if}
    <div class="amounts">
      {#each amounts as a (a)}
        <button class="chip" aria-pressed={amount === a} onclick={() => (amount = a)}>{a === maxMove && amounts.length > 1 ? t('child_piggy.amount_all', { points: a }) : a}</button>
      {/each}
    </div>
    {#if moveError}<div class="error-box">{moveError}</div>{/if}
    <button class="btn primary block" use:pending={{ busy: busy.is('move'), disabled: amount <= 0 }} onclick={move}>
      {t(mode === 'in' ? 'child_piggy.put_in_submit' : 'child_piggy.take_out_submit', { points: amount })}
    </button>
  </div>
</Sheet>

<Sheet bind:open={emptyOpen} title={t('child_piggy.take_all_title')}>
  <div class="stack">
    <p>{t('child_piggy.take_all_info', { points: piggy?.saved ?? 0 })}</p>
    <button class="btn primary block" use:pending={busy.is('empty')} onclick={takeAll}>{t('child_piggy.take_all_button')}</button>
  </div>
</Sheet>

{#if broke}
  <PiggyBreak result={broke.result} goalName={broke.name} cost={broke.cost} kind={broke.kind} itemKind={broke.item?.kind ?? 'sticker'} ondone={afterBreak} />
{/if}

<style>
  .balance-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: var(--hero-bg, var(--accent-soft));
    color: var(--hero-text, var(--accent));
    font-weight: 800;
    border-radius: 999px;
    padding: 6px 14px;
  }
  .hero {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
  }
  .pig {
    width: 180px;
    height: 180px;
  }
  .pig.gone {
    filter: grayscale(0.6);
    opacity: 0.8;
  }
  .hop {
    animation: piggy-hop 1.8s ease-in-out infinite;
  }
  @keyframes piggy-hop {
    0%,
    70%,
    100% {
      transform: none;
    }
    78% {
      transform: translateY(-14px) rotate(-4deg);
    }
    86% {
      transform: translateY(0) rotate(3deg);
    }
    92% {
      transform: rotate(-2deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .hop {
      animation: none;
    }
  }
  .inside {
    margin: 0;
    font-size: 1.05rem;
  }
  .intro h2 {
    margin: 0;
  }
  .intro p {
    margin: 0;
  }
  .goal {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .grow {
    flex: 1;
    min-width: 0;
  }
  .goal .grow {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .label {
    font-size: 0.75rem;
    font-weight: 700;
    color: var(--muted);
    text-transform: uppercase;
  }
  .name {
    font-weight: 800;
    font-size: 1.05rem;
  }
  .cost {
    font-weight: 800;
    color: var(--points, var(--accent));
    white-space: nowrap;
  }
  .bar {
    position: relative;
    height: 16px;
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
    transition: width 400ms ease-out;
  }
  .bar b {
    position: absolute;
    top: 3px;
    bottom: 3px;
    width: 2px;
    background: var(--surface);
    opacity: 0.8;
  }
  .meta {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .nums {
    font-weight: 800;
    font-size: 1.1rem;
    color: var(--points, var(--accent));
    white-space: nowrap;
  }
  .ready {
    margin: 0;
    font-weight: 600;
  }
  .smash {
    font-size: 1.15rem;
  }
  .two {
    display: flex;
    gap: 10px;
  }
  .two .btn {
    flex: 1;
  }
  .choices {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .choice {
    appearance: none;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 12px;
    border-radius: var(--radius-sm);
    border: 2px solid var(--border);
    background: var(--surface);
    color: var(--text);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .choice.current {
    border-color: var(--accent);
  }
  .choice .name {
    font-weight: 700;
    font-size: 0.95rem;
  }
  .amounts {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .chip {
    appearance: none;
    font: inherit;
    font-weight: 800;
    padding: 10px 16px;
    border-radius: 999px;
    border: 2px solid var(--border);
    background: var(--surface);
    color: var(--text);
    cursor: pointer;
  }
  .chip[aria-pressed='true'] {
    background: var(--accent);
    border-color: var(--accent);
    color: var(--accent-text);
  }
</style>
