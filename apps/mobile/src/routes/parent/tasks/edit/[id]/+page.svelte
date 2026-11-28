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
      .then((t) => (task = t.recurrence.kind === 'once' ? t : seriesFormStart(t, session.today)))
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
  <BackHeader title={recurring ? 'Zmień serię' : 'Zmień zadanie'} {back} />
  {#if error}<div class="error-box">{error}</div>{/if}
  {#if task}
    {#if task.hasHistory}
      <p class="info-box">To zadanie jest już zrobione, więc nie można go zmienić. Możesz zlecić je jeszcze raz z menu zadań.</p>
      {#if task.templateId}
        <a class="btn primary block" href="/parent/tasks/{task.templateId}/assign">Zleć ponownie</a>
      {/if}
    {:else}
      <TaskForm
        initial={task}
        submitLabel="Zapisz zmiany"
        minDate={recurring ? addDays(session.today, 1) : undefined}
        dateHint={recurring ? 'Zmiany od jutra. Dzisiejsze zadanie zmienisz w zakładce Dziś.' : null}
        busy={busy.on}
        onsubmit={save}
      />
    {/if}

    {#if recurring}
      <section class="section">
        {#if confirmEnd}
          <div class="card stack">
            <p>Zakończyć serię od jutra? Dzisiejsze i wcześniejsze zadania zostają.</p>
            <div class="inline">
              <button class="btn grow" onclick={() => (confirmEnd = false)}>Anuluj</button>
              <button class="btn danger grow" use:pending={busy.on} onclick={end}>Zakończ serię</button>
            </div>
          </div>
        {:else}
          <button class="btn ghost block danger-text" onclick={() => (confirmEnd = true)}>
            <Icon name="trash" size={20} /> Zakończ serię
          </button>
        {/if}
      </section>
    {/if}
    {#if task.templateId}
      <a class="btn ghost block" href="/parent/tasks/{task.templateId}">Szablon w menu zadań</a>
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
    color: var(--danger-text, var(--danger));
  }
</style>
