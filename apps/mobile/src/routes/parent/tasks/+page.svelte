<script lang="ts">
  import type { TemplateDto } from '@choreapp/shared';
  import { api } from '#lib/api.js';
  import Avatar from '#lib/components/Avatar.svelte';
  import BusyDuck from '#lib/components/BusyDuck.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import TaskIcon from '#lib/components/TaskIcon.svelte';
  import { errorMessage } from '#lib/messages.js';
  import { session } from '#lib/session.svelte.js';
  import { templateBadge } from '#lib/templates.js';

  /** The task menu: templates to assign from, not a history of what was assigned. */
  let templates = $state<TemplateDto[] | null>(null);
  let error = $state('');

  $effect(() => {
    api
      .get<TemplateDto[]>('/v1/templates')
      .then((t) => (templates = t))
      .catch((e) => (error = errorMessage(e)));
  });

  const recurring = $derived((templates ?? []).filter((t) => t.recurrence.kind !== 'once'));
  const oneOff = $derived((templates ?? []).filter((t) => t.recurrence.kind === 'once'));
  const nameOf = (id: string) => session.member(id)?.name;
</script>

<main class="screen">
  <header class="screen-header">
    <h1>Zadania</h1>
    <a class="btn primary small" href="/parent/tasks/new"><Icon name="plus" size={20} /> Nowe</a>
  </header>

  {#if error}<div class="error-box">{error}</div>{/if}

  {#if templates === null && !error}
    <BusyDuck />
  {:else if templates && templates.length === 0}
    <div class="card empty">
      <p>Nie ma jeszcze zadań.</p>
      <a class="btn primary" href="/parent/tasks/new" style="margin-top: 12px">Dodaj pierwsze zadanie</a>
    </div>
  {/if}

  {#snippet row(t: TemplateDto)}
    <a class="row task-row" href="/parent/tasks/{t.id}">
      <TaskIcon icon={t.icon} size={40} />
      <span class="grow">
        <span class="title">{t.title}</span>
        <span class="meta">{t.recurrence.kind === 'once' ? '' : `${t.recurrenceText} · `}{templateBadge(t, nameOf, session.today)}</span>
      </span>
      <span class="avatars">
        {#each t.activeMembers as id (id)}
          {@const m = session.member(id)}
          {#if m}<Avatar name={m.name} url={m.avatarUrl} size={26} />{/if}
        {/each}
      </span>
      <span class="badge accent">{t.points}</span>
    </a>
  {/snippet}

  {#if recurring.length > 0}
    <section class="section">
      <h2 class="section-title">Powtarzające się</h2>
      <div class="list">
        {#each recurring as t (t.id)}{@render row(t)}{/each}
      </div>
    </section>
  {/if}
  {#if oneOff.length > 0}
    <section class="section">
      <h2 class="section-title">Jednorazowe</h2>
      <div class="list">
        {#each oneOff as t (t.id)}{@render row(t)}{/each}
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
