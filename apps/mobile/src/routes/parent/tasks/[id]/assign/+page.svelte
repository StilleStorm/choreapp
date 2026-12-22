<script lang="ts">
  import type { TaskDto, TaskInput, TemplateDto } from '@choreapp/shared';
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { api } from '#lib/api.js';
  import { Busy } from '#lib/busy.svelte.js';
  import BackHeader from '#lib/components/BackHeader.svelte';
  import BusyDuck from '#lib/components/BusyDuck.svelte';
  import TaskForm from '#lib/components/TaskForm.svelte';
  import { t } from '#lib/i18n.svelte.js';
  import { errorMessage } from '#lib/messages.js';
  import { session } from '#lib/session.svelte.js';
  import { alreadyHasNote, assignmentFromTemplate, templateHolders, type TemplateHolders } from '#lib/templates.js';

  /**
   * "Zleć": a new assignment filled from the template. Everything can be
   * changed here; the template itself stays as it is. Children who already
   * have the mission are not suggested, and choosing one shows a note.
   */
  let initial = $state<TaskDto | null>(null);
  let holders = $state<TemplateHolders>({ series: [], once: [] });
  let error = $state('');
  const busy = new Busy();
  const fresh = page.url.searchParams.get('new') === '1';

  $effect(() => {
    api
      .get<TemplateDto>(`/v1/templates/${page.params.id}`)
      .then((tpl) => {
        holders = templateHolders(tpl);
        initial = assignmentFromTemplate(tpl, session.today, session.children.map((c) => c.id));
      })
      .catch((e) => (error = errorMessage(e)));
  });

  const nameOf = (id: string) => session.children.find((c) => c.id === id)?.name;
  const note = (chosen: string[]) => alreadyHasNote(chosen, holders, nameOf);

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
  <BackHeader title={t('parent_tasks_assign.title')} back={fresh ? '/parent/tasks' : `/parent/tasks/${page.params.id}`} />
  {#if fresh}<p class="info-box">{t('parent_tasks_assign.saved_info')}</p>{/if}
  {#if error}<div class="error-box">{error}</div>{/if}
  {#if initial}
    <TaskForm {initial} submitLabel={t('parent_tasks_assign.submit_button')} dateHint={null} assigneeNote={note} busy={busy.on} onsubmit={save} />
  {:else if !error}
    <BusyDuck />
  {/if}
</main>
