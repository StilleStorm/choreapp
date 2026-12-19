<script lang="ts">
  import type { AgendaItemDto, OccurrenceEdit } from '@choreapp/shared';
  import { untrack } from 'svelte';
  import { t } from '../i18n.svelte.js';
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
    if (!title.trim()) return void (error = t('day_edit_form.err_title_required'));
    if (chosen.length === 0) return void (error = t('day_edit_form.err_choose_who'));
    if (date < session.today) return void (error = t('day_edit_form.err_date_past'));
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
  <p class="form-title">{toToday ? t('day_edit_form.title_move_today') : t('day_edit_form.title_this_day')}</p>
  {#if memberIds.length > 1}
    <div class="field">
      <span>{t('day_edit_form.for_whom_label')}</span>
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
    <span>{t('day_edit_form.name_label')}</span>
    <input type="text" bind:value={title} maxlength="80" required />
  </label>

  <IconPicker bind:value={icon} />

  <label class="field">
    <span>{t('day_edit_form.day_label')}</span>
    <input type="date" bind:value={date} min={session.today} required />
  </label>

  <label class="inline">
    <input type="checkbox" bind:checked={hasDueTime} />
    <span>{t('day_edit_form.due_time_checkbox')}</span>
  </label>
  {#if hasDueTime}
    <label class="field">
      <span>{t('day_edit_form.time_label')}</span>
      <input type="time" bind:value={dueTime} required />
    </label>
  {/if}

  <div class="field">
    <span>{t('day_edit_form.points_label')}</span>
    <div class="segmented" role="group">
      <button type="button" aria-pressed={points === 5} onclick={() => (points = 5)}>{t('day_edit_form.points_small')}</button>
      <button type="button" aria-pressed={points === 10} onclick={() => (points = 10)}>{t('day_edit_form.points_medium')}</button>
      <button type="button" aria-pressed={points === 20} onclick={() => (points = 20)}>{t('day_edit_form.points_large')}</button>
    </div>
  </div>

  {#if error}<div class="error-box" role="alert">{error}</div>{/if}
  <div class="inline">
    <button type="button" class="btn grow" disabled={busy} onclick={oncancel}>{t('day_edit_form.cancel')}</button>
    <button class="btn primary grow" use:pending={busy}>{t('day_edit_form.save')}</button>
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
