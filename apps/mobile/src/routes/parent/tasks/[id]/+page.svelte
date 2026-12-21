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
  import { longDate, nameList } from '#lib/format.js';
  import { t } from '#lib/i18n.svelte.js';
  import { errorMessage } from '#lib/messages.js';
  import { pending } from '#lib/pending.js';
  import { recurrenceText } from '#lib/recurrence.js';
  import { session } from '#lib/session.svelte.js';
  import { templateBadge } from '#lib/templates.js';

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
      .then((loaded) => (tpl = loaded))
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
  <BackHeader title={tpl?.title ?? t('parent_task.fallback_title')} back="/parent/tasks" />
  {#if error}<div class="error-box">{error}</div>{/if}

  {#if tpl}
    <div class="card head">
      <TaskIcon icon={tpl.icon} size={56} />
      <div class="grow">
        <p class="title">{tpl.title}</p>
        <p class="muted small">
          {t('parent_task.head_meta', {
            recurrence: recurrenceText(tpl.recurrence),
            points: tpl.points,
            due: tpl.dueTime ? t('parent_task.due_suffix', { time: tpl.dueTime }) : '',
          })}
        </p>
        <p class="muted small">{templateBadge(tpl, (id) => session.member(id)?.name, session.today)}</p>
      </div>
    </div>
    {#if tpl.description}<p>{tpl.description}</p>{/if}

    <a class="btn primary block" href="/parent/tasks/{tpl.id}/assign"><Icon name="plus" size={20} /> {t('parent_task.assign_button')}</a>

    {#if tpl.activeSeries.length > 0}
      <section class="section">
        <h2 class="section-title">{t('parent_task.active_series_heading')}</h2>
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
                  <span class="title">{t('parent_task.series_assignees', { names: names(s.assignees) })}</span>
                  <span class="muted small">
                    {t('parent_task.series_meta', {
                      recurrence: recurrenceText(s.recurrence),
                      due: s.dueTime ? t('parent_task.due_suffix', { time: s.dueTime }) : '',
                      points: s.points,
                    })}
                  </span>
                </span>
              </div>
              {#if stopping === s.id}
                <p>{t('parent_task.stop_series_confirm')}</p>
                <div class="inline">
                  <button class="btn small grow" onclick={() => (stopping = null)}>{t('parent_task.cancel_button')}</button>
                  <button class="btn small danger grow" use:pending={busy.on} onclick={() => stop(s)}>{t('parent_task.stop_button')}</button>
                </div>
              {:else}
                <div class="inline">
                  <a class="btn small grow" href="/parent/tasks/edit/{s.id}?back={encodeURIComponent(`/parent/tasks/${tpl.id}`)}"><Icon name="edit" size={18} /> {t('parent_task.change_series_button')}</a>
                  <button class="btn small grow" onclick={() => (stopping = s.id)}>{t('parent_task.stop_button')}</button>
                </div>
              {/if}
            </div>
          {/each}
        </div>
      </section>
    {/if}

    {#if (tpl.upcomingOnce ?? []).length > 0}
      <!-- What children already have from this template: changing the template below doesn't change these. -->
      <section class="section">
        <h2 class="section-title">{t('parent_task.assigned_once_heading')}</h2>
        <div class="stack">
          {#each tpl.upcomingOnce ?? [] as o (o.id)}
            <div class="card stack series">
              <div class="series-head">
                <span class="avatars">
                  {#each o.assignees as id (id)}
                    {@const m = session.member(id)}
                    {#if m}<Avatar name={m.name} url={m.avatarUrl} size={32} />{/if}
                  {/each}
                </span>
                <span class="grow">
                  <span class="title">{t('parent_task.series_assignees', { names: names(o.assignees) })}</span>
                  <span class="muted small">{o.dueTime ? t('occurrence_sheet.date_due', { date: longDate(o.startDate), time: o.dueTime }) : longDate(o.startDate)}</span>
                </span>
              </div>
              {#if !o.hasHistory}
                <a class="btn small" href="/parent/tasks/edit/{o.id}?back={encodeURIComponent(`/parent/tasks/${tpl.id}`)}"><Icon name="edit" size={18} /> {t('parent_task.change_assigned_button')}</a>
              {/if}
            </div>
          {/each}
        </div>
      </section>
    {/if}

    <section class="section">
      {#if pendingEdit}
        <div class="card stack">
          <p>{t('parent_task.apply_to_series_question')}</p>
          <p class="muted small">{t('parent_task.apply_to_series_hint')}</p>
          <button class="btn primary block" use:pending={busy.on} onclick={() => pendingEdit && saveEdit(pendingEdit, true)}>{t('parent_task.apply_yes_button')}</button>
          <button class="btn block" disabled={busy.on} onclick={() => pendingEdit && saveEdit(pendingEdit, false)}>{t('parent_task.apply_template_only_button')}</button>
          <button class="btn ghost block" disabled={busy.on} onclick={() => (pendingEdit = null)}>{t('parent_task.cancel_button')}</button>
        </div>
      {:else if editing}
        <h2 class="section-title">{t('parent_task.edit_template')}</h2>
        <TemplateForm initial={tpl} submitLabel={t('parent_task.save_template_button')} altLabel={t('parent_task.cancel_button')} busy={busy.on} onsubmit={(input, cancel) => (cancel ? (editing = false) : onEdit(input))} />
      {:else}
        <button class="btn block" onclick={() => (editing = true)}><Icon name="edit" size={20} /> {t('parent_task.edit_template')}</button>
      {/if}
    </section>

    {#if !editing && !pendingEdit}
      <section class="section">
        {#if confirmDelete}
          <div class="card stack">
            {#if tpl.activeSeries.length > 0}
              <p>{t('parent_task.end_series_too_question')}</p>
              <p class="muted small">{t('parent_task.end_series_too_hint')}</p>
              <button class="btn danger block" use:pending={busy.on} onclick={() => remove(true)}>{t('parent_task.end_series_yes_button')}</button>
              <button class="btn block" disabled={busy.on} onclick={() => remove(false)}>{t('parent_task.remove_only_button')}</button>
            {:else}
              <p>{t('parent_task.remove_confirm')}</p>
              <button class="btn danger block" use:pending={busy.on} onclick={() => remove(false)}>{t('parent_task.remove_button')}</button>
            {/if}
            <button class="btn ghost block" disabled={busy.on} onclick={() => (confirmDelete = false)}>{t('parent_task.cancel_button')}</button>
          </div>
        {:else}
          <button class="btn ghost block danger-text" onclick={() => (confirmDelete = true)}>
            <Icon name="trash" size={20} />
            {t('parent_task.remove_button')}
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
