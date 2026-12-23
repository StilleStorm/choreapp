<script lang="ts">
  import { addDays } from '@choreapp/core';
  import type { AgendaDto, AgendaItemDto, PointsDto } from '@choreapp/shared';
  import { api } from '#lib/api.js';
  import { Busy } from '#lib/busy.svelte.js';
  import Avatar from '#lib/components/Avatar.svelte';
  import BusyDuck from '#lib/components/BusyDuck.svelte';
  import ShieldSavedNotice from '#lib/components/ShieldSavedNotice.svelte';
  import TaskCard from '#lib/components/TaskCard.svelte';
  import TaskIcon from '#lib/components/TaskIcon.svelte';
  import { dayMonth, longDate } from '#lib/format.js';
  import { t } from '#lib/i18n.svelte.js';
  import { errorMessage } from '#lib/messages.js';
  import { doneLabel } from '#lib/doneLabel.svelte.js';
  import { offline } from '#lib/offline.svelte.js';
  import { backOn, pauseOn } from '#lib/pause.js';
  import { session } from '#lib/session.svelte.js';

  let agenda = $state<AgendaDto | null>(null);
  let error = $state('');
  let toast = $state('');
  // Days a shield saved the streak, for the one-time notice (once per screen visit).
  let shieldUsed = $state<string[] | undefined>(undefined);

  async function load() {
    try {
      agenda = await api.get<AgendaDto>('/v1/agenda?overdue=1');
      error = '';
    } catch (e) {
      error = errorMessage(e);
    }
  }

  $effect(() => {
    api
      .get<PointsDto>('/v1/members/me/points')
      .then((p) => (shieldUsed = p.streak.shields?.used))
      .catch(() => {});
  });

  $effect(() => {
    void load();
    const off = offline.onFlushed(load);
    const onVisible = () => document.visibilityState === 'visible' && void load();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      off();
      document.removeEventListener('visibilitychange', onVisible);
    };
  });

  const me = $derived(session.me!);
  const today = $derived(agenda?.today ?? session.today);
  // Past days: only what is still to do, plus yesterday's work waiting for review.
  // Older waiting work is the parent's to check; it would only clutter today.
  const past = $derived(
    agenda?.items.filter(
      (i) => i.date < today && (child(i).state === 'overdue' || (child(i).state === 'reported' && i.date >= addDays(today, -1))),
    ) ?? [],
  );
  // Added later on a past day (a parent's catch-up): not late, so not under "Zaległe".
  const overdue = $derived(past.filter((i) => !i.addedLate));
  const catchUp = $derived(past.filter((i) => i.addedLate));
  const todays = $derived(agenda?.items.filter((i) => i.date === today) ?? []);
  // A "wystarczy jedno" task a sibling did is no longer this child's: not in the progress.
  const mine = $derived(todays.filter((i) => child(i).state !== 'closed'));
  const doneCount = $derived(mine.filter((i) => ['approved', 'reported'].includes(child(i).state) || offline.isQueued(i.occurrenceId)).length);

  /** A pause today (illness, a trip): "Wolne!" instead of the tasks. */
  const paused = $derived(pauseOn(agenda?.pauses, me.id, today));

  function child(i: AgendaItemDto) {
    return i.children[0]!;
  }

  /** Reporting a task, keyed by occurrence: one request per card however many taps. */
  const busy = new Busy();
  const report = (item: AgendaItemDto) => busy.run(() => doReport(item), item.occurrenceId);
  async function doReport(item: AgendaItemDto) {
    try {
      const r = await offline.report(item.occurrenceId);
      toast = t(r === 'queued' ? 'child_today.toast_queued' : 'child_today.toast_reported');
      setTimeout(() => (toast = ''), 2500);
      await load();
    } catch (e) {
      toast = errorMessage(e);
      setTimeout(() => (toast = ''), 3500);
      await load();
    }
  }
</script>

<main class="screen child-today">
  <header class="hello">
    <!-- A second way to the profile (the tab stays); 56px is already a big enough touch target. -->
    <a class="me-link" href="/child/profile" aria-label={t('child_today.profile_aria')}>
      <Avatar name={me.name} url={me.avatarUrl} frameUrl={me.frameUrl} size={56} />
    </a>
    <div>
      <h1>{t('child_today.greeting', { name: me.name })}</h1>
      <p class="sub">{longDate(today)}</p>
    </div>
  </header>

  {#if !offline.online}
    <div class="info-box">{t('child_today.offline_info')}</div>
  {/if}
  {#if error}<div class="error-box">{error}</div>{/if}
  {#if shieldUsed}<ShieldSavedNotice used={shieldUsed} />{/if}

  {#if agenda}
    {#if mine.length > 0}
      <div class="progress" aria-label={t('child_today.progress_aria', { done: doneCount, total: mine.length })}>
        <div class="bar"><span style:width="{(doneCount / mine.length) * 100}%"></span></div>
        <span class="label">{t('child_today.progress_label', { done: doneCount, total: mine.length })}</span>
      </div>
    {/if}

    {#if overdue.length > 0}
      <section class="section">
        <h2 class="section-title overdue-title">{t('child_today.section_overdue')}</h2>
        {#each overdue as item (item.occurrenceId)}
          <TaskCard {item} child={child(item)} {today} pending={offline.isQueued(item.occurrenceId)} doneText={doneLabel.for(me.theme)} busy={busy.is(item.occurrenceId)} onreport={() => report(item)} />
        {/each}
      </section>
    {/if}

    {#if catchUp.length > 0}
      <section class="section">
        <h2 class="section-title">{t('child_today.section_catch_up')}</h2>
        {#each catchUp as item (item.occurrenceId)}
          <TaskCard {item} child={child(item)} {today} pending={offline.isQueued(item.occurrenceId)} doneText={doneLabel.for(me.theme)} busy={busy.is(item.occurrenceId)} onreport={() => report(item)} />
        {/each}
      </section>
    {/if}

    <section class="section">
      <h2 class="section-title">{t('child_today.section_today')}</h2>
      {#if paused}
        <div class="card empty free-day">
          <p class="big-emoji"><TaskIcon icon="party" size={64} /></p>
          <p class="free-title">{t('child_today.paused_title')}</p>
          <p>{backOn(paused) === addDays(today, 1) ? t('child_today.paused_body_tomorrow') : t('child_today.paused_body_date', { date: dayMonth(backOn(paused)) })}</p>
        </div>
      {/if}
      {#each todays as item (item.occurrenceId)}
        <TaskCard {item} child={child(item)} {today} pending={offline.isQueued(item.occurrenceId)} doneText={doneLabel.for(me.theme)} busy={busy.is(item.occurrenceId)} onreport={() => report(item)} />
      {:else}
        {#if !paused}
          <div class="card empty">
            <p class="big-emoji"><TaskIcon icon="party" size={64} /></p>
            <p>{t('child_today.empty')}</p>
          </div>
        {/if}
      {/each}
    </section>
  {:else if !error}
    <BusyDuck />
  {/if}
</main>

{#if toast}<div class="toast" role="status">{toast}</div>{/if}

<style>
  .hello {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .me-link {
    display: flex;
    flex-shrink: 0;
    min-width: 48px;
    min-height: 48px;
    color: inherit;
    text-decoration: none;
  }
  .hello .sub {
    color: var(--muted);
  }
  .progress {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .bar {
    flex: 1;
    height: 12px;
    border-radius: 6px;
    background: var(--surface-2);
    overflow: hidden;
  }
  .bar span {
    display: block;
    height: 100%;
    background: var(--progress, var(--accent));
    border-radius: 6px;
    transition: width 0.4s ease;
  }
  .progress .label {
    font-weight: 800;
    font-size: 0.9rem;
  }
  .overdue-title {
    color: var(--danger);
  }
  .big-emoji {
    font-size: 2.5rem;
    /* The icon is a block image: centre it like the text under it. */
    display: flex;
    justify-content: center;
  }
  .free-title {
    font-family: var(--font-display);
    font-size: 1.4rem;
    font-weight: 800;
    color: var(--text);
  }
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
    animation: pop 0.2s ease-out;
  }
  @keyframes pop {
    from {
      transform: translateY(12px);
      opacity: 0;
    }
  }
</style>
