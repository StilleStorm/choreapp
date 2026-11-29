<script lang="ts">
  import type { AgendaItemDto, OccurrenceEdit } from '@choreapp/shared';
  import { untrack } from 'svelte';
  import { pending } from '../pending.js';
  import { session } from '../session.svelte.js';
  import Avatar from './Avatar.svelte';
  import IconPicker from './IconPicker.svelte';

  /**
   * "Edytuj ten dzień": changes one day only (name, icon, day, time, points),
   * for all or some of the children who haven't finished it. The series and
   * the menu template stay as they are.
   */
  let {
    item,
    memberIds,
    busy = false,
    toToday = false,
    onsubmit,
    oncancel,
  }: {
    item: AgendaItemDto;
    memberIds: string[];
    busy?: boolean;
    /** "Przenieś na dziś": the day starts at today (a waiting report moves along). */
    toToday?: boolean;
    onsubmit: (edit: OccurrenceEdit) => void;
    oncancel: () => void;
  } = $props();

  const init = untrack(() => item);
  let chosen = $state<string[]>(untrack(() => [...memberIds]));
  let title = $state(init.title);
  let icon = $state(init.icon);
  let date = $state(untrack(() => toToday) || init.date < session.today ? session.today : init.date);
  let hasDueTime = $state(!!init.dueTime);
  let dueTime = $state(init.dueTime ?? '18:00');
  let points = $state<number>(init.points);
  let error = $state('');

  function toggle(id: string) {
    chosen = chosen.includes(id) ? chosen.filter((c) => c !== id) : [...chosen, id];
  }

  function submit(e: SubmitEvent) {
    e.preventDefault();
    error = '';
    if (!title.trim()) return void (error = 'Wpisz nazwę zadania.');
    if (chosen.length === 0) return void (error = 'Wybierz, dla kogo zmienić.');
    if (date < session.today) return void (error = 'Wybierz dzisiejszy albo późniejszy dzień.');
    onsubmit({
      memberIds: chosen,
      title: title.trim(),
      icon,
      description: init.description,
      points: points as 5 | 10 | 20,
      dueTime: hasDueTime ? dueTime : null,
      date,
    });
  }
</script>

<form class="card stack" onsubmit={submit}>
  <p class="form-title">{toToday ? 'Przenieś na dziś' : 'Zmień tylko ten dzień'}</p>
  {#if memberIds.length > 1}
    <div class="field">
      <span>Dla kogo</span>
      <div class="chips">
        {#each memberIds as id (id)}
          {@const m = session.member(id)}
          <button type="button" class="chip" aria-pressed={chosen.includes(id)} onclick={() => toggle(id)}>
            <Avatar name={m?.name ?? '?'} url={m?.avatarUrl} size={26} />
            {m?.name}
          </button>
        {/each}
      </div>
    </div>
  {/if}

  <label class="field">
    <span>Nazwa</span>
    <input type="text" bind:value={title} maxlength="80" required />
  </label>

  <IconPicker bind:value={icon} />

  <label class="field">
    <span>Dzień</span>
    <input type="date" bind:value={date} min={session.today} required />
  </label>

  <label class="inline">
    <input type="checkbox" bind:checked={hasDueTime} />
    <span>Do konkretnej godziny</span>
  </label>
  {#if hasDueTime}
    <label class="field">
      <span>Godzina</span>
      <input type="time" bind:value={dueTime} required />
    </label>
  {/if}

  <div class="field">
    <span>Punkty</span>
    <div class="segmented" role="group">
      <button type="button" aria-pressed={points === 5} onclick={() => (points = 5)}>Małe · 5</button>
      <button type="button" aria-pressed={points === 10} onclick={() => (points = 10)}>Średnie · 10</button>
      <button type="button" aria-pressed={points === 20} onclick={() => (points = 20)}>Duże · 20</button>
    </div>
  </div>

  {#if error}<div class="error-box" role="alert">{error}</div>{/if}
  <div class="inline">
    <button type="button" class="btn grow" disabled={busy} onclick={oncancel}>Anuluj</button>
    <button class="btn primary grow" use:pending={busy}>Zapisz</button>
  </div>
</form>

<style>
  .form-title {
    font-weight: 700;
  }
  .grow {
    flex: 1;
  }
</style>
