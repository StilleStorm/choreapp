<script lang="ts">
  import type { TaskInput } from '@choreapp/shared';
  import { goto } from '$app/navigation';
  import { api } from '#lib/api.js';
  import { Busy } from '#lib/busy.svelte.js';
  import BackHeader from '#lib/components/BackHeader.svelte';
  import TaskForm from '#lib/components/TaskForm.svelte';
  import { errorMessage } from '#lib/messages.js';

  const busy = new Busy();
  let error = $state('');

  const save = (input: TaskInput) => busy.run(() => doSave(input));
  async function doSave(input: TaskInput) {
    error = '';
    try {
      await api.post('/v1/tasks', input);
      await goto('/parent/tasks', { replace: true });
    } catch (e) {
      error = errorMessage(e);
    }
  }
</script>

<main class="screen">
  <BackHeader title="Nowe zadanie" back="/parent/tasks" />
  {#if error}<div class="error-box">{error}</div>{/if}
  <TaskForm submitLabel="Dodaj zadanie" busy={busy.on} onsubmit={save} />
</main>
