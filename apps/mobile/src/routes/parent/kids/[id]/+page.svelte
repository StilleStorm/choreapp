<script lang="ts">
  import { BONUS_MAX, BONUS_REASON_MAX, type BonusResultDto, type HistoryEntryDto, type PointsDto, type StatsDto } from '@choreapp/shared';
  import { escapeVars } from '@choreapp/i18n';
  import { page } from '$app/state';
  import { api } from '#lib/api.js';
  import Avatar from '#lib/components/Avatar.svelte';
  import BackHeader from '#lib/components/BackHeader.svelte';
  import BusyDuck from '#lib/components/BusyDuck.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import ShieldMeter from '#lib/components/ShieldMeter.svelte';
  import Sheet from '#lib/components/Sheet.svelte';
  import TaskIcon from '#lib/components/TaskIcon.svelte';
  import { dateTime, dayMonth, nameList } from '#lib/format.js';
  import { t, tHtml } from '#lib/i18n.svelte.js';
  import { errorMessage } from '#lib/messages.js';
  import { pending } from '#lib/pending.js';
  import { session } from '#lib/session.svelte.js';

  const child = $derived(session.member(page.params.id!));
  let stats = $state<StatsDto | null>(null);
  let points = $state<PointsDto | null>(null);
  let error = $state('');
  let tab = $state<'tasks' | 'points'>('tasks');

  function load(id: string) {
    return Promise.all([api.get<StatsDto>(`/v1/members/${id}/stats`), api.get<PointsDto>(`/v1/members/${id}/points`)])
      .then(([s, p]) => {
        stats = s;
        points = p;
      })
      .catch((e) => (error = errorMessage(e)));
  }

  $effect(() => {
    void load(page.params.id!);
  });

  // "Daj punkty": only adding. Form first, then a summary to confirm.
  const QUICK = [5, 10, 20, 50];
  let bonusOpen = $state(false);
  let bonusStep = $state<'form' | 'confirm'>('form');
  let bonusAmount = $state<number | null>(null);
  let bonusReason = $state('');
  let bonusError = $state('');
  let bonusBusy = $state(false);
  let bonusOpId = '';
  let toast = $state('');

  const amountOk = $derived(Number.isInteger(bonusAmount) && bonusAmount! >= 1 && bonusAmount! <= BONUS_MAX);
  const reasonOk = $derived(bonusReason.trim().length > 0 && bonusReason.trim().length <= BONUS_REASON_MAX);

  function openBonus() {
    bonusStep = 'form';
    bonusAmount = null;
    bonusReason = '';
    bonusError = '';
    bonusOpen = true;
  }

  function toConfirm(e: SubmitEvent) {
    e.preventDefault();
    if (!amountOk) return void (bonusError = t('parent_kid.err_bonus_amount', { max: BONUS_MAX }));
    if (!reasonOk) return void (bonusError = t('parent_kid.err_bonus_reason'));
    bonusError = '';
    bonusOpId = crypto.randomUUID();
    bonusStep = 'confirm';
  }

  async function giveBonus() {
    if (bonusBusy || !child) return;
    bonusBusy = true;
    try {
      await api.post<BonusResultDto>(`/v1/members/${child.id}/bonus`, {
        amount: bonusAmount,
        reason: bonusReason.trim(),
        clientOpId: bonusOpId,
      });
      bonusOpen = false;
      toast = t('parent_kid.toast_bonus', { name: child.name, points: bonusAmount ?? 0 });
      setTimeout(() => (toast = ''), 3000);
      tab = 'points';
      await load(child.id);
    } catch (e) {
      bonusError = errorMessage(e);
    } finally {
      bonusBusy = false;
    }
  }

  /** Badge per history status: dictionary key and colour class. */
  const STATUS = {
    approved: ['parent_kid.status_approved', 'success'],
    reported: ['parent_kid.status_reported', 'warning'],
    rejected: ['parent_kid.status_rejected', 'danger'],
    missed: ['parent_kid.status_missed', 'danger'],
    closed: ['parent_kid.status_closed', ''],
  } as const satisfies Record<HistoryEntryDto['status'], readonly [string, string]>;

  /** The confirm line with the name and the points in bold: markers go through the dictionary, then become the marked-up values. */
  const summaryHtml = $derived(
    tHtml('parent_kid.bonus_summary', { name: '\u0001', points: '\u0002' })
      .replace('\u0001', () => `<strong>${escapeVars({ name: child?.name ?? '' })!.name}</strong>`)
      .replace('\u0002', `<strong class="plus">${bonusAmount ?? ''}</strong>`),
  );

  const byDay = $derived.by(() => {
    const groups: { date: string; items: HistoryEntryDto[] }[] = [];
    for (const h of stats?.history ?? []) {
      const last = groups[groups.length - 1];
      if (last && last.date === h.date) last.items.push(h);
      else groups.push({ date: h.date, items: [h] });
    }
    return groups;
  });
</script>

<main class="screen">
  <BackHeader title={child?.name ?? t('parent_kid.fallback_title')} back="/parent/kids" />
  {#if error}<div class="error-box">{error}</div>{/if}

  {#if stats && child}
    <section class="card head">
      <Avatar name={child.name} url={child.avatarUrl} frameUrl={child.frameUrl} size={72} />
      <div class="grid">
        <div><span class="num">{stats.balance}</span><span class="muted small">{t('parent_kid.stat_balance')}</span></div>
        <div><span class="num">{stats.earnedTotal}</span><span class="muted small">{t('parent_kid.stat_earned_total')}</span></div>
        <div><span class="num">{stats.streak.current}</span><span class="muted small">{t('parent_kid.stat_streak')}</span></div>
        <div><span class="num">{stats.streak.longest}</span><span class="muted small">{t('parent_kid.stat_longest')}</span></div>
        <div>
          <span class="num">{stats.onTimeRate30 === null ? '–' : t('parent_kid.stat_on_time_value', { percent: Math.round(stats.onTimeRate30 * 100) })}</span>
          <span class="muted small">{t('parent_kid.stat_on_time')}</span>
        </div>
        <div><span class="num">{stats.stickersOwned}/{stats.stickersTotal}</span><span class="muted small">{t('parent_kid.stat_stickers')}</span></div>
      </div>
      {#if stats.streak.shields}
        {@const sh = stats.streak.shields}
        <div class="shield-info">
          <ShieldMeter shields={sh} />
          <p class="muted small">
            {#if sh.used.length > 0}
              {t('parent_kid.shield_saved_on', { dates: nameList(sh.used.slice(0, 3).map(dayMonth)) })}
            {:else}
              {t('parent_kid.shield_not_used')}
            {/if}
            {t('parent_kid.shield_explainer')}
          </p>
        </div>
      {/if}
    </section>

    <button class="btn primary block" onclick={openBonus}><Icon name="plus" size={20} /> {t('parent_kid.give_points')}</button>

    <div class="segmented" role="tablist">
      <button aria-pressed={tab === 'tasks'} onclick={() => (tab = 'tasks')}>{t('parent_kid.tab_tasks')}</button>
      <button aria-pressed={tab === 'points'} onclick={() => (tab = 'points')}>{t('parent_kid.tab_points')}</button>
    </div>

    {#if tab === 'tasks'}
      {#each byDay as g (g.date)}
        <section class="section">
          <h2 class="section-title">
            {dayMonth(g.date)}
            {#if stats.streak.shields?.used.includes(g.date)}
              <span class="badge accent shield-badge"><Icon name="shield" size={12} filled /> {t('parent_kid.shield_badge')}</span>
            {/if}
          </h2>
          <div class="list">
            {#each g.items as h, i (i)}
              <div class="row">
                <TaskIcon icon={h.icon} size={32} />
                <span class="grow">
                  <span class="title">{h.title}</span>
                  {#if h.late}<span class="meta">{t('parent_kid.reported_late')}</span>{/if}
                </span>
                {#if h.points > 0}<span class="muted small">+{h.points}</span>{/if}
                <span class="badge {STATUS[h.status][1]}">{t(STATUS[h.status][0])}</span>
              </div>
            {/each}
          </div>
        </section>
      {:else}
        <p class="empty">{t('parent_kid.history_empty')}</p>
      {/each}
    {:else if points}
      <div class="list">
        {#each points.ledger as e (e.id)}
          <div class="row">
            <span class="grow">
              <span class="title">{e.label}</span>
              <span class="meta">{dateTime(e.createdAt, session.family!.timezone)}</span>
            </span>
            <strong class:neg={e.amount < 0} class="amount">{e.amount > 0 ? '+' : ''}{e.amount}</strong>
          </div>
        {:else}
          <p class="empty">{t('parent_kid.ledger_empty')}</p>
        {/each}
      </div>
    {/if}
  {:else if !error}
    <BusyDuck />
  {/if}
</main>

<Sheet bind:open={bonusOpen} title={t('parent_kid.give_points')}>
  {#if bonusStep === 'form'}
    <form class="stack" onsubmit={toConfirm}>
      <div class="field">
        <span>{t('parent_kid.bonus_amount_label')}</span>
        <div class="chips">
          {#each QUICK as q (q)}
            <button type="button" class="chip" aria-pressed={bonusAmount === q} onclick={() => (bonusAmount = q)}>+{q}</button>
          {/each}
        </div>
        <input type="number" inputmode="numeric" min="1" max={BONUS_MAX} step="1" bind:value={bonusAmount} placeholder={t('parent_kid.bonus_amount_placeholder')} />
        <span class="hint">{t('parent_kid.bonus_amount_hint', { max: BONUS_MAX })}</span>
      </div>
      <label class="field">
        <span>{t('parent_kid.bonus_reason_label')}</span>
        <input type="text" bind:value={bonusReason} maxlength={BONUS_REASON_MAX} required placeholder={t('parent_kid.bonus_reason_placeholder')} />
        <span class="hint">{t('parent_kid.bonus_reason_hint', { name: child?.name ?? t('parent_kid.fallback_title') })}</span>
      </label>
      {#if bonusError}<div class="error-box">{bonusError}</div>{/if}
      <button class="btn primary block">{t('parent_kid.next_button')}</button>
    </form>
  {:else}
    <div class="stack">
      <div class="card summary">
        <p class="big">{@html summaryHtml}</p>
        <p>{t('parent_kid.bonus_summary_reason', { reason: bonusReason.trim() })}</p>
      </div>
      {#if bonusError}<div class="error-box">{bonusError}</div>{/if}
      <button class="btn success block" use:pending={bonusBusy} onclick={giveBonus}>{t('parent_kid.bonus_confirm_button', { points: bonusAmount ?? 0 })}</button>
      <button class="btn ghost block" disabled={bonusBusy} onclick={() => (bonusStep = 'form')}>{t('parent_kid.bonus_back_button')}</button>
    </div>
  {/if}
</Sheet>

{#if toast}<div class="toast" role="status">{toast}</div>{/if}

<style>
  .toast {
    position: fixed;
    left: 16px;
    right: 16px;
    bottom: calc(var(--tabbar-h) + var(--safe-bottom) + 12px);
    z-index: 30;
    background: #20242b;
    color: #fff;
    border-radius: 14px;
    padding: 12px 16px;
    text-align: center;
    font-weight: 600;
  }
  .summary {
    text-align: center;
  }
  .summary .big {
    font-size: 1.15rem;
  }
  .summary :global(.plus) {
    color: var(--success);
  }
  .head {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
  }
  .shield-info {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    text-align: center;
  }
  .shield-info p {
    margin: 0;
  }
  .shield-badge {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin-left: 6px;
    vertical-align: middle;
  }
  .grid {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px 6px;
    text-align: center;
  }
  .grid > div {
    display: flex;
    flex-direction: column;
  }
  .num {
    font-size: 1.3rem;
    font-weight: 800;
  }
  .grow {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .amount {
    color: var(--success);
  }
  .amount.neg {
    color: var(--danger);
  }
</style>
