<script lang="ts">
  import type { Weekday } from '@choreapp/core';
  import { t } from '../i18n.svelte.js';
  import type { RecurrenceState } from '../templates.js';

  /** How often a task repeats; shared by the task and template forms. */
  let { value = $bindable() }: { value: RecurrenceState } = $props();

  const DAYS: Weekday[] = [1, 2, 3, 4, 5, 6, 7];
  /** Two-letter chip labels come from the dictionary: Intl's short names are too long for the chips. */
  const DAY_KEYS = [
    'recurrence_fields.day_mon',
    'recurrence_fields.day_tue',
    'recurrence_fields.day_wed',
    'recurrence_fields.day_thu',
    'recurrence_fields.day_fri',
    'recurrence_fields.day_sat',
    'recurrence_fields.day_sun',
  ] as const;

  function toggleDay(d: Weekday) {
    value.days = value.days.includes(d) ? value.days.filter((x) => x !== d) : [...value.days, d].sort();
  }
</script>

<div class="field">
  <span>{t('recurrence_fields.label')}</span>
  <select bind:value={value.mode}>
    <option value="once">{t('recurrence_fields.once')}</option>
    <option value="daily">{t('recurrence_fields.daily')}</option>
    <option value="days">{t('recurrence_fields.days')}</option>
    <option value="everyN">{t('recurrence_fields.every_n')}</option>
    <option value="monthly">{t('recurrence_fields.monthly')}</option>
  </select>
</div>

{#if value.mode === 'everyN'}
  <label class="field">
    <span>{t('recurrence_fields.interval_label')}</span>
    <select bind:value={value.interval}>
      {#each [2, 3, 4, 5, 6, 8, 12] as n (n)}<option value={n}>{t('recurrence_fields.interval_option', { count: n })}</option>{/each}
    </select>
  </label>
{/if}
{#if value.mode === 'days' || value.mode === 'everyN'}
  <div class="days" role="group" aria-label={t('recurrence_fields.days_aria')}>
    {#each DAYS as d (d)}
      <button type="button" class="day" aria-pressed={value.days.includes(d)} onclick={() => toggleDay(d)}>{t(DAY_KEYS[d - 1]!)}</button>
    {/each}
  </div>
{/if}
{#if value.mode === 'monthly'}
  <label class="field">
    <span>{t('recurrence_fields.month_day_label')}</span>
    <select bind:value={value.monthDay}>
      {#each Array.from({ length: 31 }, (_, i) => i + 1) as d (d)}<option value={d}>{t('recurrence_fields.month_day_option', { day: d })}</option>{/each}
    </select>
    {#if value.monthDay > 28}<span class="hint">{t('recurrence_fields.month_day_hint')}</span>{/if}
  </label>
{/if}

<style>
  .days {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 6px;
  }
  .day {
    appearance: none;
    border: 1.5px solid var(--border);
    background: var(--surface);
    border-radius: 10px;
    min-height: 44px;
    font: inherit;
    font-weight: 700;
    color: var(--text);
    cursor: pointer;
  }
  .day[aria-pressed='true'] {
    background: var(--accent);
    border-color: var(--accent);
    color: var(--accent-text);
  }
</style>
