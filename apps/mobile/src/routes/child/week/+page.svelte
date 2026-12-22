<script lang="ts">
  import { addDays } from '@choreapp/core';
  import type { AgendaDto, AgendaItemDto } from '@choreapp/shared';
  import { api } from '#lib/api.js';
  import BusyDuck from '#lib/components/BusyDuck.svelte';
  import TaskIcon from '#lib/components/TaskIcon.svelte';
  import { capitalize, dayMonth, weekdayName } from '#lib/format.js';
  import { t } from '#lib/i18n.svelte.js';
  import { errorMessage } from '#lib/messages.js';
  import { pauseOn } from '#lib/pause.js';
  import { session } from '#lib/session.svelte.js';

  let agenda = $state<AgendaDto | null>(null);
  let error = $state('');

  // Only a new day reloads, not every /me refresh.
  const today = $derived(session.today);
  $effect(() => {
    const from = addDays(today, 1);
    api
      .get<AgendaDto>(`/v1/agenda?from=${from}&to=${addDays(from, 6)}`)
      .then((a) => (agenda = a))
      .catch((e) => (error = errorMessage(e)));
  });

  const days = $derived(Array.from({ length: 7 }, (_, i) => addDays(session.today, i + 1)));
  function itemsOn(d: string): AgendaItemDto[] {
    return agenda?.items.filter((i) => i.date === d) ?? [];
  }
</script>

<main class="screen">
  <header class="screen-header">
    <div>
      <h1>{t('child_week.title')}</h1>
      <p class="sub">{t('child_week.subtitle')}</p>
    </div>
  </header>
  {#if error}<div class="error-box">{error}</div>{/if}

  {#if agenda}
    {#each days as d (d)}
      {@const items = itemsOn(d)}
      <section class="day">
        <!-- The order of weekday and date comes from the dictionary; both values are Intl output, no user text. -->
        <h2 class="day-title">
          {@html t('child_week.day_title', {
            weekday: `<span class="wd">${capitalize(weekdayName(d))}</span>`,
            date: `<span class="muted">${dayMonth(d)}</span>`,
          })}
        </h2>
        {#if pauseOn(agenda.pauses, session.me?.id ?? '', d)}
          <p class="small free paused">{t('child_week.paused_day')}</p>
        {:else if items.length === 0}
          <p class="muted small free">{t('child_week.free_day')}</p>
        {:else}
          <div class="list">
            {#each items as item (item.occurrenceId)}
              <div class="row">
                <TaskIcon icon={item.icon} size={36} />
                <span class="grow title">{item.title}</span>
                {#if item.dueTime}<span class="muted small">{t('child_week.due_time', { time: item.dueTime })}</span>{/if}
                <span class="badge accent">{t('child_week.points_badge', { points: item.points })}</span>
              </div>
            {/each}
          </div>
        {/if}
      </section>
    {/each}
  {:else if !error}
    <BusyDuck />
  {/if}
</main>

<style>
  .day {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .day-title {
    font-size: 1rem;
  }
  .free {
    padding-left: 4px;
  }
  .paused {
    font-weight: 800;
    color: var(--success);
  }
  .grow {
    flex: 1;
  }
</style>
