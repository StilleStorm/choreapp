<script lang="ts">
  import { POINT_SIZES } from '@choreapp/core';
  import type { TemplateDto, TemplateInput } from '@choreapp/shared';
  import { untrack } from 'svelte';
  import { t } from '../i18n.svelte.js';
  import { pending } from '../pending.js';
  import { session } from '../session.svelte.js';
  import { DEFAULT_TASK_ICON } from '../taskIcons.js';
  import { recurrenceOf, recurrenceState } from '../templates.js';
  import IconPicker from './IconPicker.svelte';
  import RecurrenceFields from './RecurrenceFields.svelte';

  /**
   * A menu entry: what to do, how often, and the defaults an assignment starts
   * from. Who and when are chosen when assigning ("Zleć").
   */
  let {
    initial = null,
    busy = false,
    submitLabel,
    altLabel,
    hint,
    onsubmit,
  }: {
    initial?: TemplateDto | null;
    busy?: boolean;
    submitLabel: string;
    /** Optional second button (e.g. "Tylko zapisz w menu"); onsubmit gets alt = true. */
    altLabel?: string;
    /** Line under the main button. */
    hint?: string;
    onsubmit: (input: TemplateInput, alt: boolean) => void;
  } = $props();

  const init = untrack(() => initial);
  let title = $state(init?.title ?? '');
  let icon = $state(init?.icon ?? DEFAULT_TASK_ICON);
  let description = $state(init?.description ?? '');
  let rec = $state(recurrenceState(init?.recurrence, session.today));
  let hasDueTime = $state(!!init?.dueTime);
  let dueTime = $state(init?.dueTime ?? '18:00');
  let points = $state<number>(init?.points ?? POINT_SIZES.medium);
  let error = $state('');

  function send(alt: boolean) {
    error = '';
    if (!title.trim()) return void (error = t('template_form.err_title_required'));
    if ((rec.mode === 'days' || rec.mode === 'everyN') && rec.days.length === 0) return void (error = t('template_form.err_no_days'));
    onsubmit(
      {
        title: title.trim(),
        icon,
        description: description.trim() || null,
        recurrence: recurrenceOf(rec) as TemplateInput['recurrence'],
        points: points as 5 | 10 | 20,
        dueTime: hasDueTime ? dueTime : null,
        sharedMode: init?.sharedMode ?? 'each',
        defaultAssignees: init?.defaultAssignees ?? [],
      },
      alt,
    );
  }

  function submit(e: SubmitEvent) {
    e.preventDefault();
    send(false);
  }
</script>

<form class="stack" onsubmit={submit}>
  <label class="field">
    <span>{t('template_form.name_label')}</span>
    <input type="text" bind:value={title} maxlength="80" placeholder={t('template_form.name_placeholder')} required />
  </label>

  <IconPicker bind:value={icon} />

  <label class="field">
    <span>{t('template_form.description_label')}</span>
    <textarea bind:value={description} maxlength="500" placeholder={t('template_form.description_placeholder')}></textarea>
  </label>

  <RecurrenceFields bind:value={rec} />

  <h2 class="section-title">{t('template_form.defaults_title')}</h2>
  <p class="muted small defaults-note">{t('template_form.defaults_note')}</p>

  <label class="inline">
    <input type="checkbox" bind:checked={hasDueTime} />
    <span>{t('template_form.due_time_checkbox')}</span>
  </label>
  {#if hasDueTime}
    <label class="field">
      <span>{t('template_form.time_label')}</span>
      <input type="time" bind:value={dueTime} required />
    </label>
  {/if}

  <div class="field">
    <span>{t('template_form.points_label')}</span>
    <div class="segmented" role="group">
      <button type="button" aria-pressed={points === 5} onclick={() => (points = 5)}>{t('template_form.points_small')}</button>
      <button type="button" aria-pressed={points === 10} onclick={() => (points = 10)}>{t('template_form.points_medium')}</button>
      <button type="button" aria-pressed={points === 20} onclick={() => (points = 20)}>{t('template_form.points_large')}</button>
    </div>
  </div>

  {#if error}<div class="error-box" role="alert">{error}</div>{/if}
  <button class="btn primary block" use:pending={busy}>{submitLabel}</button>
  {#if hint}<p class="muted small center">{hint}</p>{/if}
  {#if altLabel}
    <button type="button" class="btn ghost block" disabled={busy} onclick={() => send(true)}>{altLabel}</button>
  {/if}
</form>

<style>
  .defaults-note {
    margin-top: -8px;
  }
  .center {
    text-align: center;
  }
</style>
