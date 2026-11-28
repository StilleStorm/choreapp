<script lang="ts">
  import type { TaskDto, TaskInput } from '@choreapp/shared';
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { api, ApiFailure } from '#lib/api.js';
  import { Busy } from '#lib/busy.svelte.js';
  import BackHeader from '#lib/components/BackHeader.svelte';
  import BusyDuck from '#lib/components/BusyDuck.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import TaskForm from '#lib/components/TaskForm.svelte';
  import { errorMessage } from '#lib/messages.js';
  import { pending } from '#lib/pending.js';
  import { session } from '#lib/session.svelte.js';

  let task = $state<TaskDto | null>(null);
  const busy = new Busy();
  let error = $state('');
  let confirmDelete = $state(false);
  /**
   * A one-off task that was already done can't be edited (its history would
   * change); "Zleć ponownie" archives it and assigns a fresh copy instead.
   */
  let again = $state(false);

  /** The form for assigning again starts from today, not the old (usually past) day. */
  function againForm(t: TaskDto): TaskDto {
    return { ...t, startDate: t.startDate < session.today ? session.today : t.startDate };
  }

  $effect(() => {
    api
      .get<TaskDto>(`/v1/tasks/${page.params.id}`)
      .then((t) => {
        again = t.hasHistory;
        task = again ? againForm(t) : t;
      })
      .catch((e) => (error = errorMessage(e)));
  });

  const save = (input: TaskInput) => busy.run(() => doSave(input));
  async function doSave(input: TaskInput) {
    error = '';
    try {
      if (again) await api.post(`/v1/tasks/${page.params.id}/reassign`, input);
      else await api.patch(`/v1/tasks/${page.params.id}`, input);
      await goto('/parent/tasks', { replace: true });
    } catch (e) {
      if (e instanceof ApiFailure && e.code === 'task_has_history' && task) {
        // Reported in the meantime: offer "Zleć ponownie" instead.
        again = true;
        task = againForm(task);
        return;
      }
      error = errorMessage(e);
    }
  }

  const remove = () => busy.run(doRemove);
  async function doRemove() {
    try {
      await api.del(`/v1/tasks/${page.params.id}`);
      await goto('/parent/tasks', { replace: true });
    } catch (e) {
      error = errorMessage(e);
    }
  }
</script>

<main class="screen">
  <BackHeader title={again ? 'Zleć ponownie' : 'Edytuj zadanie'} back="/parent/tasks" />
  {#if error}<div class="error-box">{error}</div>{/if}
  {#if task}
    {#if again}
      <p class="info-box">To zadanie jest już zrobione. Wybierz nowy dzień i zleć je ponownie — historia i zdobyte punkty zostaną.</p>
    {/if}
    {#key again}
      <TaskForm initial={task} submitLabel={again ? 'Zleć ponownie' : 'Zapisz zmiany'} busy={busy.on} onsubmit={save} />
    {/key}

    <section class="section">
      {#if confirmDelete}
        <div class="card stack">
          <p>
            {task.recurrence.kind === 'once'
              ? 'Usunąć to zadanie?'
              : 'Usunąć całą serię? Przyszłe i zaległe dni znikną, zrobione zostają w historii.'}
          </p>
          <p class="muted small">Pojedynczy dzień usuniesz w zakładce Dziś albo Tydzień.</p>
          <div class="inline">
            <button class="btn grow" onclick={() => (confirmDelete = false)}>Anuluj</button>
            <button class="btn danger grow" onclick={remove} use:pending={busy.on}>Usuń</button>
          </div>
        </div>
      {:else}
        <button class="btn ghost block danger-text" onclick={() => (confirmDelete = true)}>
          <Icon name="trash" size={20} />
          {task.recurrence.kind === 'once' ? 'Usuń zadanie' : 'Usuń całą serię'}
        </button>
      {/if}
    </section>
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
