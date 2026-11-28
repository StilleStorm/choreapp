<script lang="ts">
  import type { TaskDto, TemplateDto, TemplateInput } from '@choreapp/shared';
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { api } from '#lib/api.js';
  import { Busy } from '#lib/busy.svelte.js';
  import Avatar from '#lib/components/Avatar.svelte';
  import BackHeader from '#lib/components/BackHeader.svelte';
  import BusyDuck from '#lib/components/BusyDuck.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import TaskIcon from '#lib/components/TaskIcon.svelte';
  import TemplateForm from '#lib/components/TemplateForm.svelte';
  import { errorMessage } from '#lib/messages.js';
  import { pending } from '#lib/pending.js';
  import { session } from '#lib/session.svelte.js';
  import { nameList, templateBadge } from '#lib/templates.js';

  /**
   * A menu entry: "Zleć", its active series (change or stop each from
   * tomorrow), editing its defaults and removing it from the menu. Nothing
   * here changes today's tasks or what children already got, unless the
   * parent says so for the series.
   */
  let tpl = $state<TemplateDto | null>(null);
  let error = $state('');
  const busy = new Busy();
  let editing = $state(false);
  /** Template changes waiting for "Zmienić też aktywne serie od jutra?". */
  let pendingEdit = $state<TemplateInput | null>(null);
  let confirmDelete = $state(false);
  let stopping = $state<string | null>(null);

  function load() {
    api
      .get<TemplateDto>(`/v1/templates/${page.params.id}`)
      .then((t) => (tpl = t))
      .catch((e) => (error = errorMessage(e)));
  }
  $effect(load);

  const names = (ids: string[]) => nameList(ids.map((id) => session.member(id)?.name).filter((n): n is string => !!n));

  function onEdit(input: TemplateInput) {
    if (tpl && tpl.activeSeries.length > 0) pendingEdit = input;
    else void saveEdit(input, false);
  }

  const saveEdit = (input: TemplateInput, applyToSeries: boolean) => busy.run(() => doSaveEdit(input, applyToSeries));
  async function doSaveEdit(input: TemplateInput, applyToSeries: boolean) {
    error = '';
    try {
      tpl = await api.patch<TemplateDto>(`/v1/templates/${page.params.id}`, { ...input, applyToSeries });
      editing = false;
      pendingEdit = null;
    } catch (e) {
      error = errorMessage(e);
    }
  }

  const stop = (s: TaskDto) => busy.run(() => doStop(s));
  async function doStop(s: TaskDto) {
    error = '';
    try {
      await api.post(`/v1/tasks/${s.id}/end`, {});
      stopping = null;
      load();
    } catch (e) {
      error = errorMessage(e);
    }
  }

  const remove = (endSeries: boolean) => busy.run(() => doRemove(endSeries));
  async function doRemove(endSeries: boolean) {
    error = '';
    try {
      await api.del(`/v1/templates/${page.params.id}${endSeries ? '?endSeries=1' : ''}`);
      await goto('/parent/tasks', { replace: true });
    } catch (e) {
      error = errorMessage(e);
    }
  }
</script>

<main class="screen">
  <BackHeader title={tpl?.title ?? 'Zadanie'} back="/parent/tasks" />
  {#if error}<div class="error-box">{error}</div>{/if}

  {#if tpl}
    <div class="card head">
      <TaskIcon icon={tpl.icon} size={56} />
      <div class="grow">
        <p class="title">{tpl.title}</p>
        <p class="muted small">
          {tpl.recurrenceText} · {tpl.points} pkt{tpl.dueTime ? ` · do ${tpl.dueTime}` : ''}
        </p>
        <p class="muted small">{templateBadge(tpl, (id) => session.member(id)?.name, session.today)}</p>
      </div>
    </div>
    {#if tpl.description}<p>{tpl.description}</p>{/if}

    <a class="btn primary block" href="/parent/tasks/{tpl.id}/assign"><Icon name="plus" size={20} /> Zleć</a>

    {#if tpl.activeSeries.length > 0}
      <section class="section">
        <h2 class="section-title">Aktywne serie</h2>
        <div class="stack">
          {#each tpl.activeSeries as s (s.id)}
            <div class="card stack series">
              <div class="series-head">
                <span class="avatars">
                  {#each s.assignees as id (id)}
                    {@const m = session.member(id)}
                    {#if m}<Avatar name={m.name} url={m.avatarUrl} size={32} />{/if}
                  {/each}
                </span>
                <span class="grow">
                  <span class="title">{names(s.assignees)}</span>
                  <span class="muted small">{s.recurrenceText}{s.dueTime ? ` · do ${s.dueTime}` : ''} · {s.points} pkt</span>
                </span>
              </div>
              {#if stopping === s.id}
                <p>Zatrzymać tę serię od jutra? Dzisiejsze i wcześniejsze zadania zostają.</p>
                <div class="inline">
                  <button class="btn small grow" onclick={() => (stopping = null)}>Anuluj</button>
                  <button class="btn small danger grow" use:pending={busy.on} onclick={() => stop(s)}>Zatrzymaj</button>
                </div>
              {:else}
                <div class="inline">
                  <a class="btn small grow" href="/parent/tasks/edit/{s.id}?back={encodeURIComponent(`/parent/tasks/${tpl.id}`)}"><Icon name="edit" size={18} /> Zmień</a>
                  <button class="btn small grow" onclick={() => (stopping = s.id)}>Zatrzymaj</button>
                </div>
              {/if}
            </div>
          {/each}
        </div>
      </section>
    {/if}

    <section class="section">
      {#if pendingEdit}
        <div class="card stack">
          <p>Zmienić też aktywne serie od jutra?</p>
          <p class="muted small">Zmienią się tylko poprawione pola. Dzisiejsze zadania zostają bez zmian.</p>
          <button class="btn primary block" use:pending={busy.on} onclick={() => pendingEdit && saveEdit(pendingEdit, true)}>Tak, od jutra</button>
          <button class="btn block" disabled={busy.on} onclick={() => pendingEdit && saveEdit(pendingEdit, false)}>Tylko szablon</button>
          <button class="btn ghost block" disabled={busy.on} onclick={() => (pendingEdit = null)}>Anuluj</button>
        </div>
      {:else if editing}
        <h2 class="section-title">Edytuj szablon</h2>
        <TemplateForm initial={tpl} submitLabel="Zapisz szablon" altLabel="Anuluj" busy={busy.on} onsubmit={(input, cancel) => (cancel ? (editing = false) : onEdit(input))} />
      {:else}
        <button class="btn block" onclick={() => (editing = true)}><Icon name="edit" size={20} /> Edytuj szablon</button>
      {/if}
    </section>

    {#if !editing && !pendingEdit}
      <section class="section">
        {#if confirmDelete}
          <div class="card stack">
            {#if tpl.activeSeries.length > 0}
              <p>Zakończyć też serie od jutra?</p>
              <p class="muted small">Zadanie zniknie z menu. Dzisiejsze i zrobione zadania zostają.</p>
              <button class="btn danger block" use:pending={busy.on} onclick={() => remove(true)}>Tak, zakończ serie</button>
              <button class="btn block" disabled={busy.on} onclick={() => remove(false)}>Nie, tylko usuń z menu</button>
            {:else}
              <p>Usunąć z menu? Zlecone zadania zostaną u dzieci.</p>
              <button class="btn danger block" use:pending={busy.on} onclick={() => remove(false)}>Usuń z menu</button>
            {/if}
            <button class="btn ghost block" disabled={busy.on} onclick={() => (confirmDelete = false)}>Anuluj</button>
          </div>
        {:else}
          <button class="btn ghost block danger-text" onclick={() => (confirmDelete = true)}>
            <Icon name="trash" size={20} /> Usuń z menu
          </button>
        {/if}
      </section>
    {/if}
  {:else if !error}
    <BusyDuck />
  {/if}
</main>

<style>
  .head {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .grow {
    flex: 1;
  }
  .title {
    font-weight: 700;
  }
  .series-head {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .series-head .grow {
    display: flex;
    flex-direction: column;
  }
  .avatars {
    display: flex;
  }
  .avatars :global(.avatar + .avatar) {
    margin-left: -8px;
  }
  .danger-text {
    color: var(--danger);
  }
</style>
