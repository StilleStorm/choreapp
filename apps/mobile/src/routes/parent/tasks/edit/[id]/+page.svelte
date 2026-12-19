<script lang="ts">
  import type { TaskDto, TaskInput } from '@choreapp/shared';
  import { addDays } from '@choreapp/core';
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { api } from '#lib/api.js';
  import { Busy } from '#lib/busy.svelte.js';
  import BackHeader from '#lib/components/BackHeader.svelte';
  import BusyDuck from '#lib/components/BusyDuck.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import TaskForm from '#lib/components/TaskForm.svelte';
  import { t } from '#lib/i18n.svelte.js';
  import { errorMessage } from '#lib/messages.js';
  import { pending } from '#lib/pending.js';
  import { session } from '#lib/session.svelte.js';
  import { seriesFormStart } from '#lib/templates.js';

  /**
   * Edits what a child got (an assignment), not the menu template. A series
   * changes from tomorrow (today's task is changed from Dziś); a one-off can
   * be changed until it's reported.
   */
  let task = $state<TaskDto | null>(null);
  let error = $state('');
  const busy = new Busy();
  let confirmEnd = $state(false);
  /** Where to return: the screen that opened the editor (only paths inside the parent app). */
  const backParam = page.url.searchParams.get('back') ?? '';
  const back = backParam.startsWith('/parent/') ? backParam : '/parent/today';

  $effect(() => {
    api
      .get<TaskDto>(`/v1/tasks/${page.params.id}`)
      .then((loaded) => (task = loaded.recurrence.kind === 'once' ? loaded : seriesFormStart(loaded, session.today)))
      .catch((e) => (error = errorMessage(e)));
  });

  const recurring = $derived(task !== null && task.recurrence.kind !== 'once');

  const save = (input: TaskInput) => busy.run(() => doSave(input));
  async function doSave(input: TaskInput) {
    error = '';
    try {
      await api.patch(`/v1/tasks/${page.params.id}`, recurring ? { ...input, fromTomorrow: true } : input);
      await goto(back, { replace: true });
    } catch (e) {
      error = errorMessage(e);
    }
  }

  const end = () => busy.run(doEnd);
  async function doEnd() {
    error = '';
    try {
      await api.post(`/v1/tasks/${page.params.id}/end`, {});
      await goto(back, { replace: true });
    } catch (e) {
      error = errorMessage(e);
    }
  }
</script>

<main class="screen">
  <BackHeader title={recurring ? t('parent_task_edit.title_series') : t('parent_task_edit.title_task')} {back} />
  {#if error}<div class="error-box">{error}</div>{/if}
  {#if task}
    {#if task.hasHistory}
      <p class="info-box">{t('parent_task_edit.done_locked_info')}</p>
      {#if task.templateId}
        <a class="btn primary block" href="/parent/tasks/{task.templateId}/assign">{t('parent_task_edit.assign_again_button')}</a>
      {/if}
    {:else}
      <TaskForm
        initial={task}
        submitLabel={t('parent_task_edit.save_button')}
        minDate={recurring ? addDays(session.today, 1) : undefined}
        dateHint={recurring ? t('parent_task_edit.series_date_hint') : null}
        busy={busy.on}
        onsubmit={save}
      />
    {/if}

    {#if recurring}
      <section class="section">
        {#if confirmEnd}
          <div class="card stack">
            <p>{t('parent_task_edit.end_series_confirm')}</p>
            <div class="inline">
              <button class="btn grow" onclick={() => (confirmEnd = false)}>{t('parent_task_edit.cancel_button')}</button>
              <button class="btn danger grow" use:pending={busy.on} onclick={end}>{t('parent_task_edit.end_series_button')}</button>
            </div>
          </div>
        {:else}
          <button class="btn ghost block danger-text" onclick={() => (confirmEnd = true)}>
            <Icon name="trash" size={20} />
            {t('parent_task_edit.end_series_button')}
          </button>
        {/if}
      </section>
    {/if}
    {#if task.templateId}
      <a class="btn ghost block" href="/parent/tasks/{task.templateId}">{t('parent_task_edit.template_link')}</a>
    {/if}
  {:else if !error}
    <BusyDuck />
  {/if}
</main>

<style>
  .grow {
    flex: 1;
  }
  .danger-text {
    color: var(--danger);
  }
</style>
