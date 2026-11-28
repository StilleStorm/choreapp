<script lang="ts">
  import type { TaskDto, TaskInput, TemplateDto } from '@choreapp/shared';
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { api } from '#lib/api.js';
  import { Busy } from '#lib/busy.svelte.js';
  import BackHeader from '#lib/components/BackHeader.svelte';
  import BusyDuck from '#lib/components/BusyDuck.svelte';
  import TaskForm from '#lib/components/TaskForm.svelte';
  import { errorMessage } from '#lib/messages.js';
  import { session } from '#lib/session.svelte.js';
  import { assignmentFromTemplate } from '#lib/templates.js';

  /**
   * "Zleć": a new assignment filled from the template. Everything can be
   * changed here; the template itself stays as it is.
   */
  let initial = $state<TaskDto | null>(null);
  let error = $state('');
  const busy = new Busy();
  const fresh = page.url.searchParams.get('new') === '1';

  $effect(() => {
    api
      .get<TemplateDto>(`/v1/templates/${page.params.id}`)
      .then((t) => (initial = assignmentFromTemplate(t, session.today, session.children.map((c) => c.id))))
      .catch((e) => (error = errorMessage(e)));
  });

  const save = (input: TaskInput) => busy.run(() => doSave(input));
  async function doSave(input: TaskInput) {
    error = '';
    try {
      await api.post('/v1/tasks', { ...input, templateId: page.params.id });
      await goto('/parent/tasks', { replace: true });
    } catch (e) {
      error = errorMessage(e);
    }
  }
</script>

<main class="screen">
  <BackHeader title="Zleć zadanie" back={fresh ? '/parent/tasks' : `/parent/tasks/${page.params.id}`} />
  {#if fresh}<p class="info-box">Zapisane w menu. Teraz wybierz, kto i kiedy.</p>{/if}
  {#if error}<div class="error-box">{error}</div>{/if}
  {#if initial}
    <TaskForm {initial} submitLabel="Zleć" dateHint={null} busy={busy.on} onsubmit={save} />
  {:else if !error}
    <BusyDuck />
  {/if}
</main>
