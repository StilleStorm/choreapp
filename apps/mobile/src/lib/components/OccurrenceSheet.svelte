<script lang="ts">
  import { lateGraceEnd } from '@choreapp/core';
  import type { AgendaChildDto, AgendaItemDto, OccurrenceEdit, ParentCompleteResultDto } from '@choreapp/shared';
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { api } from '../api.js';
  import { Busy } from '../busy.svelte.js';
  import { longDate } from '../format.js';
  import { t } from '../i18n.svelte.js';
  import { errorMessage } from '../messages.js';
  import { pending } from '../pending.js';
  import { session } from '../session.svelte.js';
  import Avatar from './Avatar.svelte';
  import DayEditForm from './DayEditForm.svelte';
  import Icon from './Icon.svelte';
  import Sheet from './Sheet.svelte';
  import StateBadge, { shownState } from './StateBadge.svelte';
  import TaskIcon from './TaskIcon.svelte';

  let {
    open = $bindable(false),
    item,
    member,
    moveNow = false,
    onchange,
  }: {
    open?: boolean;
    item: AgendaItemDto | null;
    /** Opened from one child's row (Tydzień): the item lists only that child, and deleting takes out only them. */
    member?: string;
    /** Open straight in "Przenieś na dziś" (from a late report in the approvals). */
    moveNow?: boolean;
    onchange: () => void;
  } = $props();

  let confirm = $state<'day' | 'series' | null>(null);
  /** "Edytuj ten dzień" form open. */
  let editingDay = $state(false);
  /** "Przenieś na dziś" form open (the same form, the day set to today). */
  let moving = $state(false);
  /** Children chosen in "Usuń ten dzień" when several haven't finished. */
  let deleteFor = $state<string[]>([]);
  let error = $state('');
  /** "Zrobione" waiting for the parent's confirmation (member id). */
  let doneFor = $state<string | null>(null);
  const busy = new Busy();
  let doneMsg = $state('');
  /** Marked done while the sheet is open (the agenda reloads behind it). */
  let doneNow = $state<Record<string, true>>({});
  /** One idempotency key per child per opening: a double tap or a retry pays once. */
  let opIds: Record<string, string> = {};

  $effect(() => {
    if (open) {
      confirm = null;
      editingDay = false;
      moving = moveNow;
      error = '';
      doneFor = null;
      doneMsg = '';
      doneNow = {};
      opIds = {};
    }
  });

  /**
   * Has to be moved to today before it can be ticked off (1.0.23): a future
   * day, or an older one once its grace is over (05:00 the next morning, see
   * lateGraceEnd); a waiting report too when it came after the grace.
   */
  function mustMove(ch: AgendaChildDto): boolean {
    if (!item || doneNow[ch.memberId]) return false;
    const graceEnd = lateGraceEnd(item.date, session.family?.timezone ?? 'Europe/Warsaw');
    if (ch.state === 'upcoming') return true;
    if (ch.state === 'todo' || ch.state === 'overdue') return Date.now() >= graceEnd;
    if (ch.state === 'reported') return ch.reportedAt !== null && ch.reportedAt >= graceEnd;
    return false;
  }
  const moveKids = $derived(item ? item.children.filter(mustMove).map((c) => c.memberId) : []);
  const moveFuture = $derived(!!item && item.date > session.today);

  /** The parent can tick off today's tasks (yesterday's until 05:00), and approve a waiting report. */
  function canMarkDone(ch: AgendaChildDto): boolean {
    // "Wystarczy jedno": once one child has it, it's closed for the others.
    if (item?.sharedMode === 'any' && Object.keys(doneNow).length > 0) return false;
    return !doneNow[ch.memberId] && ['todo', 'overdue', 'reported'].includes(ch.state) && !mustMove(ch);
  }

  const markDone = (memberId: string) => busy.run(() => doMarkDone(memberId));
  async function doMarkDone(memberId: string) {
    if (!item) return;
    error = '';
    const name = session.member(memberId)?.name ?? '';
    try {
      opIds[memberId] ??= crypto.randomUUID();
      const r = await api.post<ParentCompleteResultDto>(`/v1/occurrences/${item.occurrenceId}/complete`, {
        memberId,
        clientOpId: opIds[memberId],
      });
      doneNow[memberId] = true;
      const extras: string[] = [];
      if (r.drop && r.drop.items.length > 0) extras.push(t('occurrence_sheet.extra_stickers', { count: r.drop.items.length }));
      if (r.drop && r.drop.fallbackPoints > 0) extras.push(t('occurrence_sheet.extra_bonus_points', { count: r.drop.fallbackPoints }));
      const points = r.drop?.points ?? item.points;
      // The catalogue defines {extras} as the pieces joined with ", ".
      doneMsg =
        extras.length > 0
          ? t('occurrence_sheet.done_msg_extras', { name, points, extras: extras.join(', ') })
          : t('occurrence_sheet.done_msg', { name, points });
      doneFor = null;
      onchange();
    } catch (e) {
      error = errorMessage(e);
      doneFor = null;
      onchange();
    }
  }

  /** Children who haven't reported or finished this day: they can still be changed or taken out. */
  const openKids = $derived(
    item ? item.children.filter((c) => !doneNow[c.memberId] && ['upcoming', 'todo', 'overdue'].includes(c.state)).map((c) => c.memberId) : [],
  );
  const canEditDay = $derived(openKids.length > 0);
  /** A day can go unless someone's work on it was already approved (then only the unfinished children). */
  const canDelete = $derived(
    !!item && (openKids.length > 0 || (!member && !item.children.some((c) => doneNow[c.memberId] || c.state === 'approved' || c.state === 'closed'))),
  );

  function askDelete() {
    deleteFor = [...openKids];
    confirm = 'day';
  }
  function toggleDeleteFor(id: string) {
    deleteFor = deleteFor.includes(id) ? deleteFor.filter((d) => d !== id) : [...deleteFor, id];
  }

  const deleteDay = () => busy.run(doDeleteDay);
  async function doDeleteDay() {
    if (!item) return;
    error = '';
    try {
      // The whole day only when nobody has reported it yet and everybody is chosen;
      // otherwise only the chosen children, so a sibling's waiting report stays.
      const chosen = member ? [member] : openKids.length <= 1 ? openKids : deleteFor;
      const allOpen = !member && item.children.every((c) => openKids.includes(c.memberId));
      if (chosen.length === 0 || (allOpen && chosen.length === openKids.length)) await api.del(`/v1/occurrences/${item.occurrenceId}`);
      else for (const m of chosen) await api.del(`/v1/occurrences/${item.occurrenceId}?member=${encodeURIComponent(m)}`);
      open = false;
      onchange();
    } catch (e) {
      error = errorMessage(e);
      onchange();
    }
  }

  const saveDay = (edit: OccurrenceEdit) => busy.run(() => doSaveDay(edit));
  async function doSaveDay(edit: OccurrenceEdit) {
    if (!item) return;
    error = '';
    try {
      await api.patch(`/v1/occurrences/${item.occurrenceId}`, edit);
      open = false;
      onchange();
    } catch (e) {
      error = errorMessage(e);
    }
  }

  /** "Zakończ serię": stops after today; today and the past stay. */
  const endSeries = () => busy.run(doEndSeries);
  async function doEndSeries() {
    if (!item) return;
    error = '';
    try {
      await api.post(`/v1/tasks/${item.taskId}/end`, {});
      open = false;
      onchange();
    } catch (e) {
      error = errorMessage(e);
    }
  }

  function editSeries() {
    if (!item) return;
    open = false;
    void goto(`/parent/tasks/edit/${item.taskId}?back=${encodeURIComponent(page.url.pathname)}`);
  }
</script>

<Sheet bind:open title={item?.title}>
  {#if item}
    <div class="head">
      <TaskIcon icon={item.icon} size={56} />
      <div>
        <p>{item.dueTime ? t('occurrence_sheet.date_due', { date: longDate(item.date), time: item.dueTime }) : longDate(item.date)}</p>
        <p class="muted small">{item.recurring ? t('occurrence_sheet.points_recurring', { points: item.points }) : t('occurrence_sheet.points', { points: item.points })}</p>
      </div>
    </div>
    {#if item.description}<p>{item.description}</p>{/if}

    <div class="list">
      {#each item.children as ch (ch.memberId)}
        {@const m = session.member(ch.memberId)}
        <div class="row">
          <Avatar name={m?.name ?? '?'} url={m?.avatarUrl} size={32} />
          <span class="grow">{m?.name}</span>
          <StateBadge
            state={doneNow[ch.memberId] ? 'approved' : item.sharedMode === 'any' && Object.keys(doneNow).length > 0 ? 'closed' : shownState(ch.state, item.addedLate)}
          />
          {#if canMarkDone(ch) && !confirm}
            <button class="btn small success" disabled={busy.on} onclick={() => (doneFor = ch.memberId)}>
              {ch.state === 'reported' ? t('occurrence_sheet.approve') : t('occurrence_sheet.mark_done')}
            </button>
          {/if}
        </div>
      {/each}
    </div>

    {#if doneMsg}<p class="done-msg">{doneMsg}</p>{/if}

    {#if doneFor}
      {@const name = session.member(doneFor)?.name ?? ''}
      <div class="card stack">
        <p>{t('occurrence_sheet.confirm_done', { name, points: item.points })}</p>
        <div class="inline">
          <button class="btn grow" disabled={busy.on} onclick={() => (doneFor = null)}>{t('occurrence_sheet.cancel')}</button>
          <button class="btn success grow" use:pending={busy.on} onclick={() => doneFor && markDone(doneFor)}>{t('occurrence_sheet.confirm_done_yes')}</button>
        </div>
      </div>
    {/if}

    {#if error}<div class="error-box">{error}</div>{/if}

    {#if moving && moveKids.length > 0}
      <DayEditForm {item} memberIds={moveKids} toToday busy={busy.on} onsubmit={saveDay} oncancel={() => (moving = false)} />
    {:else if editingDay}
      <DayEditForm {item} memberIds={openKids} busy={busy.on} onsubmit={saveDay} oncancel={() => (editingDay = false)} />
    {:else if confirm === 'day'}
      <div class="card stack">
        {#if openKids.length > 1}
          <p>{t('occurrence_sheet.delete_day_choose')}</p>
          <div class="chips">
            {#each openKids as id (id)}
              {@const m = session.member(id)}
              <button type="button" class="chip" aria-pressed={deleteFor.includes(id)} onclick={() => toggleDeleteFor(id)}>
                <Avatar name={m?.name ?? '?'} url={m?.avatarUrl} size={26} />
                {m?.name}
              </button>
            {/each}
          </div>
        {:else}
          <p>{t('occurrence_sheet.delete_day_confirm')}</p>
        {/if}
        <div class="inline">
          <button class="btn grow" onclick={() => (confirm = null)}>{t('occurrence_sheet.cancel')}</button>
          <button class="btn danger grow" disabled={openKids.length > 1 && deleteFor.length === 0} onclick={deleteDay} use:pending={busy.on}>{t('occurrence_sheet.delete')}</button>
        </div>
      </div>
    {:else if confirm === 'series'}
      <div class="card stack">
        <p>{t('occurrence_sheet.end_series_confirm')}</p>
        <div class="inline">
          <button class="btn grow" onclick={() => (confirm = null)}>{t('occurrence_sheet.cancel')}</button>
          <button class="btn danger grow" onclick={endSeries} use:pending={busy.on}>{t('occurrence_sheet.end_series')}</button>
        </div>
      </div>
    {:else if !doneFor}
      <div class="stack">
        {#if moveKids.length > 0}
          <div class="card stack move-hint">
            <p>{moveFuture ? t('occurrence_sheet.move_hint_future') : t('occurrence_sheet.move_hint_late')}</p>
            <button class="btn primary block" onclick={() => (moving = true)}>{t('occurrence_sheet.move_today')}</button>
          </div>
        {/if}
        {#if canEditDay}
          <button class="btn block" onclick={() => (editingDay = true)}>
            <Icon name="edit" size={20} />
            {item.recurring ? t('occurrence_sheet.edit_this_day') : t('occurrence_sheet.edit_task')}
          </button>
        {/if}
        {#if item.recurring}
          <button class="btn block" onclick={editSeries}>
            <Icon name="edit" size={20} />
            {t('occurrence_sheet.edit_series')}
          </button>
        {/if}
        {#if canDelete}
          <button class="btn block danger" onclick={askDelete}>
            <Icon name="trash" size={20} />
            {item.recurring ? t('occurrence_sheet.delete_this_day') : t('occurrence_sheet.delete_task')}
          </button>
        {/if}
        {#if item.recurring}
          <button class="btn ghost block danger-text" onclick={() => (confirm = 'series')}>{t('occurrence_sheet.end_series')}</button>
        {/if}
        {#if item.templateId}
          <button class="btn ghost block" onclick={() => item?.templateId && goto(`/parent/tasks/${item.templateId}`)}>{t('occurrence_sheet.template_link')}</button>
        {/if}
      </div>
    {/if}
  {/if}
</Sheet>

<style>
  .head {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .grow {
    flex: 1;
  }
  .done-msg {
    color: var(--success);
    font-weight: 700;
  }
  .move-hint p {
    font-weight: 600;
  }
  .danger-text {
    color: var(--danger);
  }
</style>
