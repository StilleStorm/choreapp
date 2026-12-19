<script lang="ts">
  import type { TemplateDto } from '@choreapp/shared';
  import { api } from '#lib/api.js';
  import Avatar from '#lib/components/Avatar.svelte';
  import BusyDuck from '#lib/components/BusyDuck.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import TaskIcon from '#lib/components/TaskIcon.svelte';
  import { t } from '#lib/i18n.svelte.js';
  import { errorMessage } from '#lib/messages.js';
  import { recurrenceText } from '#lib/recurrence.js';
  import { session } from '#lib/session.svelte.js';
  import { templateBadge } from '#lib/templates.js';

  /** The task menu: templates to assign from, not a history of what was assigned. */
  let templates = $state<TemplateDto[] | null>(null);
  let error = $state('');

  $effect(() => {
    api
      .get<TemplateDto[]>('/v1/templates')
      .then((list) => (templates = list))
      .catch((e) => (error = errorMessage(e)));
  });

  const recurring = $derived((templates ?? []).filter((x) => x.recurrence.kind !== 'once'));
  const oneOff = $derived((templates ?? []).filter((x) => x.recurrence.kind === 'once'));
  const nameOf = (id: string) => session.member(id)?.name;
</script>

<main class="screen">
  <header class="screen-header">
    <h1>{t('parent_tasks.title')}</h1>
    <a class="btn primary small" href="/parent/tasks/new"><Icon name="plus" size={20} /> {t('parent_tasks.new_button')}</a>
  </header>

  {#if error}<div class="error-box">{error}</div>{/if}

  {#if templates === null && !error}
    <BusyDuck />
  {:else if templates && templates.length === 0}
    <div class="card empty">
      <p>{t('parent_tasks.empty')}</p>
      <a class="btn primary" href="/parent/tasks/new" style="margin-top: 12px">{t('parent_tasks.add_first_button')}</a>
    </div>
  {/if}

  {#snippet row(tpl: TemplateDto)}
    {@const badge = templateBadge(tpl, nameOf, session.today)}
    <a class="row task-row" href="/parent/tasks/{tpl.id}">
      <TaskIcon icon={tpl.icon} size={40} />
      <span class="grow">
        <span class="title">{tpl.title}</span>
        <span class="meta">{tpl.recurrence.kind === 'once' ? badge : t('parent_tasks.row_meta', { recurrence: recurrenceText(tpl.recurrence), badge })}</span>
      </span>
      <span class="avatars">
        {#each tpl.activeMembers as id (id)}
          {@const m = session.member(id)}
          {#if m}<Avatar name={m.name} url={m.avatarUrl} size={26} />{/if}
        {/each}
      </span>
      <span class="badge accent">{tpl.points}</span>
    </a>
  {/snippet}

  {#if recurring.length > 0}
    <section class="section">
      <h2 class="section-title">{t('parent_tasks.section_recurring')}</h2>
      <div class="list">
        {#each recurring as x (x.id)}{@render row(x)}{/each}
      </div>
    </section>
  {/if}
  {#if oneOff.length > 0}
    <section class="section">
      <h2 class="section-title">{t('parent_tasks.section_one_off')}</h2>
      <div class="list">
        {#each oneOff as x (x.id)}{@render row(x)}{/each}
      </div>
    </section>
  {/if}
</main>

<style>
  .task-row {
    color: inherit;
    text-decoration: none;
  }
  .task-row .grow {
    display: flex;
    flex-direction: column;
  }
  .avatars {
    display: flex;
  }
  .avatars :global(.avatar + .avatar) {
    margin-left: -8px;
  }
</style>
