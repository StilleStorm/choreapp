<script lang="ts">
  import type { TemplateDto, TemplateInput } from '@choreapp/shared';
  import { goto } from '$app/navigation';
  import { api } from '#lib/api.js';
  import { Busy } from '#lib/busy.svelte.js';
  import BackHeader from '#lib/components/BackHeader.svelte';
  import TemplateForm from '#lib/components/TemplateForm.svelte';
  import { t } from '#lib/i18n.svelte.js';
  import { errorMessage } from '#lib/messages.js';

  const busy = new Busy();
  let error = $state('');

  /** "Dodaj szablon" goes straight on to assigning it; the other button only saves it to the menu. */
  const save = (input: TemplateInput, onlyMenu: boolean) => busy.run(() => doSave(input, onlyMenu));
  async function doSave(input: TemplateInput, onlyMenu: boolean) {
    error = '';
    try {
      const tpl = await api.post<TemplateDto>('/v1/templates', input);
      await goto(onlyMenu ? '/parent/tasks' : `/parent/tasks/${tpl.id}/assign?new=1`, { replace: true });
    } catch (e) {
      error = errorMessage(e);
    }
  }
</script>

<main class="screen">
  <BackHeader title={t('parent_tasks_new.title')} back="/parent/tasks" />
  {#if error}<div class="error-box">{error}</div>{/if}
  <TemplateForm
    submitLabel={t('parent_tasks_new.submit_button')}
    hint={t('parent_tasks_new.submit_hint')}
    altLabel={t('parent_tasks_new.save_only_button')}
    busy={busy.on}
    onsubmit={save}
  />
</main>
