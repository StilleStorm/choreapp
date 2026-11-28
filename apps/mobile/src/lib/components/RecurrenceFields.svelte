<script lang="ts">
  import type { Weekday } from '@choreapp/core';
  import { plural } from '../format.js';
  import type { RecurrenceState } from '../templates.js';

  /** How often a task repeats; shared by the task and template forms. */
  let { value = $bindable() }: { value: RecurrenceState } = $props();

  const DAY_LABELS: [Weekday, string][] = [
    [1, 'Pn'],
    [2, 'Wt'],
    [3, 'Śr'],
    [4, 'Cz'],
    [5, 'Pt'],
    [6, 'So'],
    [7, 'Nd'],
  ];

  function toggleDay(d: Weekday) {
    value.days = value.days.includes(d) ? value.days.filter((x) => x !== d) : [...value.days, d].sort();
  }
</script>

<div class="field">
  <span>Powtarzanie</span>
  <select bind:value={value.mode}>
    <option value="once">Jednorazowo</option>
    <option value="daily">Codziennie</option>
    <option value="days">Wybrane dni tygodnia</option>
    <option value="everyN">Co kilka tygodni</option>
    <option value="monthly">Co miesiąc</option>
  </select>
</div>

{#if value.mode === 'everyN'}
  <label class="field">
    <span>Co ile tygodni</span>
    <select bind:value={value.interval}>
      {#each [2, 3, 4, 5, 6, 8, 12] as n (n)}<option value={n}>co {n} {plural(n, 'tydzień', 'tygodnie', 'tygodni')}</option>{/each}
    </select>
  </label>
{/if}
{#if value.mode === 'days' || value.mode === 'everyN'}
  <div class="days" role="group" aria-label="Dni tygodnia">
    {#each DAY_LABELS as [d, label] (d)}
      <button type="button" class="day" aria-pressed={value.days.includes(d)} onclick={() => toggleDay(d)}>{label}</button>
    {/each}
  </div>
{/if}
{#if value.mode === 'monthly'}
  <label class="field">
    <span>Dzień miesiąca</span>
    <select bind:value={value.monthDay}>
      {#each Array.from({ length: 31 }, (_, i) => i + 1) as d (d)}<option value={d}>{d}.</option>{/each}
    </select>
    {#if value.monthDay > 28}<span class="hint">W krótszych miesiącach zadanie wypadnie ostatniego dnia.</span>{/if}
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
