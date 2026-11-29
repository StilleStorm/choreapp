<script lang="ts">
  import { POINT_SIZES } from '@choreapp/core';
  import type { TaskDto, TaskInput } from '@choreapp/shared';
  import { untrack } from 'svelte';
  import { pending } from '../pending.js';
  import { session } from '../session.svelte.js';
  import { DEFAULT_TASK_ICON } from '../taskIcons.js';
  import { recurrenceOf, recurrenceState } from '../templates.js';
  import Avatar from './Avatar.svelte';
  import IconPicker from './IconPicker.svelte';
  import RecurrenceFields from './RecurrenceFields.svelte';

  let {
    initial = null,
    busy = false,
    submitLabel,
    onsubmit,
    minDate,
    dateHint,
  }: {
    initial?: TaskDto | null;
    busy?: boolean;
    submitLabel: string;
    onsubmit: (input: TaskInput) => void;
    /** Earliest date the form allows (the series editor: tomorrow). */
    minDate?: string;
    /** Hint under the date; undefined = the default for editing a series, null = none. */
    dateHint?: string | null;
  } = $props();

  // The form is seeded once from `initial`; later prop changes don't reset typing.
  const init = untrack(() => initial);
  const today = session.today;
  let title = $state(init?.title ?? '');
  let icon = $state(init?.icon ?? DEFAULT_TASK_ICON);
  let description = $state(init?.description ?? '');
  let assignees = $state<string[]>(init?.assignees ?? (session.children.length === 1 ? [session.children[0]!.id] : []));
  let sharedMode = $state<'each' | 'any'>(init?.sharedMode ?? 'each');
  // When editing a running series, the form starts from today (the edit only affects the future).
  let startDate = $state(init ? (init.startDate < today && init.recurrence.kind !== 'once' ? today : init.startDate) : today);
  let hasDueTime = $state(!!init?.dueTime);
  let dueTime = $state(init?.dueTime ?? '18:00');
  let rec = $state(recurrenceState(init?.recurrence, today));
  let points = $state<number>(init?.points ?? POINT_SIZES.medium);
  let error = $state('');

  function toggleChild(id: string) {
    assignees = assignees.includes(id) ? assignees.filter((a) => a !== id) : [...assignees, id];
  }
  const hint = $derived(
    dateHint !== undefined
      ? dateHint
      : initial && initial.recurrence.kind !== 'once'
        ? 'Zmiany dotyczą tylko przyszłości. Zrobione zadania zostają bez zmian.'
        : null,
  );

  /** No past days to pick; an edited one-off that already is in the past keeps its date valid. */
  const pickerMin = $derived(minDate ?? (init && init.startDate < today ? init.startDate : today));

  function submit(e: SubmitEvent) {
    e.preventDefault();
    error = '';
    if (!title.trim()) return void (error = 'Wpisz nazwę zadania.');
    if (assignees.length === 0) return void (error = 'Wybierz, kto ma zrobić zadanie.');
    if ((rec.mode === 'days' || rec.mode === 'everyN') && rec.days.length === 0) return void (error = 'Wybierz co najmniej jeden dzień tygodnia.');
    if (minDate && startDate < minDate) return void (error = 'Wybierz jutrzejszy albo późniejszy dzień.');
    // No tasks on past days (1.0.23): add it for today and tick it off there. An edited task may keep its date.
    if (startDate < today && startDate !== init?.startDate) return void (error = 'Nie można dodać zadania na miniony dzień. Dodaj je na dziś.');
    onsubmit({
      title: title.trim(),
      icon,
      description: description.trim() || null,
      assignees,
      sharedMode: assignees.length > 1 ? sharedMode : 'each',
      startDate,
      dueTime: hasDueTime ? dueTime : null,
      recurrence: recurrenceOf(rec) as TaskInput['recurrence'],
      points: points as 5 | 10 | 20,
    });
  }
</script>

<form class="stack" onsubmit={submit}>
  <label class="field">
    <span>Nazwa</span>
    <input type="text" bind:value={title} maxlength="80" placeholder="np. Posprzątaj pokój" required />
  </label>

  <IconPicker bind:value={icon} />

  <label class="field">
    <span>Opis (opcjonalnie)</span>
    <textarea bind:value={description} maxlength="500" placeholder="Szczegóły, np. „razem z biurkiem”"></textarea>
  </label>

  <div class="field">
    <span>Kto</span>
    {#if session.children.length === 0}
      <p class="muted small">Najpierw dodaj dziecko w Ustawieniach.</p>
    {/if}
    <div class="chips">
      {#each session.children as child (child.id)}
        <button type="button" class="chip" aria-pressed={assignees.includes(child.id)} onclick={() => toggleChild(child.id)}>
          <Avatar name={child.name} url={child.avatarUrl} size={26} />
          {child.name}
        </button>
      {/each}
    </div>
  </div>

  {#if assignees.length > 1}
    <div class="field">
      <span>Jak robią</span>
      <div class="segmented" role="group">
        <button type="button" aria-pressed={sharedMode === 'each'} onclick={() => (sharedMode = 'each')}>Każde osobno</button>
        <button type="button" aria-pressed={sharedMode === 'any'} onclick={() => (sharedMode = 'any')}>Wystarczy jedno</button>
      </div>
      <span class="hint">
        {sharedMode === 'each' ? 'Każde dziecko robi zadanie i dostaje punkty.' : 'Zadanie znika, gdy zatwierdzisz je u jednego dziecka.'}
      </span>
    </div>
  {/if}

  <RecurrenceFields bind:value={rec} />

  <label class="field">
    <span>{rec.mode === 'once' ? 'Termin' : 'Od kiedy'}</span>
    <input type="date" bind:value={startDate} min={pickerMin} required />
    {#if hint}<span class="hint">{hint}</span>{/if}
  </label>

  <label class="inline">
    <input type="checkbox" bind:checked={hasDueTime} />
    <span>Do konkretnej godziny</span>
  </label>
  {#if hasDueTime}
    <label class="field">
      <span>Godzina</span>
      <input type="time" bind:value={dueTime} required />
      <span class="hint">Po tej godzinie zadanie będzie zaległe.</span>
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
  <button class="btn primary block" use:pending={busy}>{submitLabel}</button>
</form>
