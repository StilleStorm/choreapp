<script lang="ts">
  import { POINT_SIZES } from '@choreapp/core';
  import type { TaskDto, TaskInput } from '@choreapp/shared';
  import { untrack } from 'svelte';
  import { t } from '../i18n.svelte.js';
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
    assigneeNote,
  }: {
    initial?: TaskDto | null;
    busy?: boolean;
    submitLabel: string;
    onsubmit: (input: TaskInput) => void;
    /** Earliest date the form allows (the series editor: tomorrow). */
    minDate?: string;
    /** Hint under the date; undefined = the default for editing a series, null = none. */
    dateHint?: string | null;
    /** A note under the children for the ones chosen (the "Zleć" form: who already has the mission); null = none. */
    assigneeNote?: (assignees: string[]) => string | null;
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
  const note = $derived(assigneeNote ? assigneeNote(assignees) : null);
  const hint = $derived(
    dateHint !== undefined
      ? dateHint
      : initial && initial.recurrence.kind !== 'once'
        ? t('task_form.hint_series_edit')
        : null,
  );

  /** No past days to pick; an edited one-off that already is in the past keeps its date valid. */
  const pickerMin = $derived(minDate ?? (init && init.startDate < today ? init.startDate : today));

  function submit(e: SubmitEvent) {
    e.preventDefault();
    error = '';
    if (!title.trim()) return void (error = t('task_form.err_title_required'));
    if (assignees.length === 0) return void (error = t('task_form.err_no_assignee'));
    if ((rec.mode === 'days' || rec.mode === 'everyN') && rec.days.length === 0) return void (error = t('task_form.err_no_days'));
    if (minDate && startDate < minDate) return void (error = t('task_form.err_date_before_tomorrow'));
    // No tasks on past days (1.0.23): add it for today and tick it off there. An edited task may keep its date.
    if (startDate < today && startDate !== init?.startDate) return void (error = t('task_form.err_past_day'));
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
    <span>{t('task_form.name_label')}</span>
    <input type="text" bind:value={title} maxlength="80" placeholder={t('task_form.name_placeholder')} required />
  </label>

  <IconPicker bind:value={icon} />

  <label class="field">
    <span>{t('task_form.description_label')}</span>
    <textarea bind:value={description} maxlength="500" placeholder={t('task_form.description_placeholder')}></textarea>
  </label>

  <div class="field">
    <span>{t('task_form.who_label')}</span>
    {#if session.children.length === 0}
      <p class="muted small">{t('task_form.no_children')}</p>
    {/if}
    <div class="chips">
      {#each session.children as child (child.id)}
        <button type="button" class="chip" aria-pressed={assignees.includes(child.id)} onclick={() => toggleChild(child.id)}>
          <Avatar name={child.name} url={child.avatarUrl} size={26} />
          {child.name}
        </button>
      {/each}
    </div>
    {#if note}<p class="info-box" role="status">{note}</p>{/if}
  </div>

  {#if assignees.length > 1}
    <div class="field">
      <span>{t('task_form.shared_label')}</span>
      <div class="segmented" role="group">
        <button type="button" aria-pressed={sharedMode === 'each'} onclick={() => (sharedMode = 'each')}>{t('task_form.shared_each')}</button>
        <button type="button" aria-pressed={sharedMode === 'any'} onclick={() => (sharedMode = 'any')}>{t('task_form.shared_any')}</button>
      </div>
      <span class="hint">
        {sharedMode === 'each' ? t('task_form.shared_each_hint') : t('task_form.shared_any_hint')}
      </span>
    </div>
  {/if}

  <RecurrenceFields bind:value={rec} />

  <label class="field">
    <span>{rec.mode === 'once' ? t('task_form.date_label_once') : t('task_form.date_label_from')}</span>
    <input type="date" bind:value={startDate} min={pickerMin} required />
    {#if hint}<span class="hint">{hint}</span>{/if}
  </label>

  <label class="inline">
    <input type="checkbox" bind:checked={hasDueTime} />
    <span>{t('task_form.due_time_checkbox')}</span>
  </label>
  {#if hasDueTime}
    <label class="field">
      <span>{t('task_form.time_label')}</span>
      <input type="time" bind:value={dueTime} required />
      <span class="hint">{t('task_form.time_hint')}</span>
    </label>
  {/if}

  <div class="field">
    <span>{t('task_form.points_label')}</span>
    <div class="segmented" role="group">
      <button type="button" aria-pressed={points === 5} onclick={() => (points = 5)}>{t('task_form.points_small')}</button>
      <button type="button" aria-pressed={points === 10} onclick={() => (points = 10)}>{t('task_form.points_medium')}</button>
      <button type="button" aria-pressed={points === 20} onclick={() => (points = 20)}>{t('task_form.points_large')}</button>
    </div>
  </div>

  {#if error}<div class="error-box" role="alert">{error}</div>{/if}
  <button class="btn primary block" use:pending={busy}>{submitLabel}</button>
</form>
