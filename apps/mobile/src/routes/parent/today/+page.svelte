<script lang="ts">
  import { APPROVE_ALL_MAX, PRAISE_MAX, type AgendaDto, type AgendaItemDto, type ApprovalDto, type ApproveAllResultDto, type ApproveResultDto } from '@choreapp/shared';
  import { api } from '#lib/api.js';
  import { Busy } from '#lib/busy.svelte.js';
  import Avatar from '#lib/components/Avatar.svelte';
  import BusyDuck from '#lib/components/BusyDuck.svelte';
  import Icon from '#lib/components/Icon.svelte';
  import OccurrenceSheet from '#lib/components/OccurrenceSheet.svelte';
  import Sheet from '#lib/components/Sheet.svelte';
  import StateBadge, { shownState } from '#lib/components/StateBadge.svelte';
  import TaskIcon from '#lib/components/TaskIcon.svelte';
  import { clockTime, dayMonthShort, longDate, relativeDay } from '#lib/format.js';
  import { intlTag, t } from '#lib/i18n.svelte.js';
  import { errorMessage } from '#lib/messages.js';
  import { pauseOn } from '#lib/pause.js';
  import { pending } from '#lib/pending.js';
  import { session } from '#lib/session.svelte.js';
  import { pendingCounts } from '#lib/badges.svelte.js';

  let approvals = $state<ApprovalDto[]>([]);
  let agenda = $state<AgendaDto | null>(null);
  let error = $state('');
  let toast = $state('');
  /** Approving or rejecting one completion; keyed by completionId. */
  const busy = new Busy();

  async function load() {
    try {
      const [a, g] = await Promise.all([api.get<ApprovalDto[]>('/v1/approvals'), api.get<AgendaDto>('/v1/agenda?overdue=1')]);
      approvals = a;
      agenda = g;
      pendingCounts.approvals = a.length;
      error = '';
    } catch (e) {
      error = errorMessage(e);
    }
  }

  $effect(() => {
    void load();
    const onVisible = () => document.visibilityState === 'visible' && void load();
    document.addEventListener('visibilitychange', onVisible);
    const timer = setInterval(load, 60_000);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      clearInterval(timer);
    };
  });

  function showToast(msg: string) {
    toast = msg;
    setTimeout(() => (toast = ''), 3000);
  }

  const approve = (a: ApprovalDto, points?: number) => busy.run(() => doApprove(a, points), a.completionId);
  async function doApprove(a: ApprovalDto, points?: number) {
    try {
      // "Zalicz za mniej" sends the points; a full approve sends no body (as before 1.0.23).
      const r = await api.post<ApproveResultDto>(`/v1/completions/${a.completionId}/approve`, points === undefined ? undefined : { points });
      lessOpen = false;
      const extras: string[] = [];
      if (r.drop.items.length > 0) extras.push(t('parent_today.toast_extra_stickers', { count: r.drop.items.length }));
      if (r.drop.fallbackPoints > 0) extras.push(t('parent_today.toast_extra_bonus', { points: r.drop.fallbackPoints }));
      const list = extras.join(intlTag().startsWith('ja') ? '、' : ', ');
      showToast(
        t('parent_today.toast_approved', {
          name: a.memberName,
          points: r.drop.points,
          extras: extras.length ? t('parent_today.toast_extras_joiner', { list }) : '',
        }),
      );
      await load();
    } catch (e) {
      showToast(errorMessage(e));
      await load();
    }
  }

  // "Zalicz za mniej" for a late report: fewer points, never more than the task.
  let lessOpen = $state(false);
  let lessFor = $state<ApprovalDto | null>(null);
  let lessPoints = $state(0);
  function openLess(a: ApprovalDto) {
    lessFor = a;
    lessPoints = Math.round(a.points / 2);
    lessOpen = true;
  }
  /** Chips below the task's points: every value for small tasks, else 0, ¼, ½, ¾ and one less. */
  function lessChoices(points: number): number[] {
    if (points <= 6) return Array.from({ length: points }, (_, i) => i);
    const out = [0, Math.round(points / 4), Math.round(points / 2), Math.round((points * 3) / 4), points - 1];
    return out.filter((v, i) => out.indexOf(v) === i && v < points);
  }

  // Reject with comment
  let rejectOpen = $state(false);
  let rejecting = $state<ApprovalDto | null>(null);
  let comment = $state('');
  function openReject(a: ApprovalDto) {
    rejecting = a;
    comment = '';
    rejectOpen = true;
  }
  const reject = () => rejecting && busy.run(() => doReject(rejecting!), rejecting.completionId);
  async function doReject(rejecting: ApprovalDto) {
    try {
      await api.post(`/v1/completions/${rejecting.completionId}/reject`, { comment: comment.trim() || null });
      rejectOpen = false;
      showToast(t('parent_today.toast_sent_back'));
      await load();
    } catch (e) {
      showToast(errorMessage(e));
    }
  }

  // "Zatwierdź wszystkie" (1.0.31): every report on time; late ones need a decision one by one.
  const onTime = $derived(approvals.filter((a) => !a.late));
  const lateCount = $derived(approvals.length - onTime.length);
  let allOpen = $state(false);
  let praise = $state('');
  let allBusy = $state(false);
  /** The batch's idempotency key: made when the sheet opens, so a retried tap approves once. */
  let allOpId = '';
  function openAll() {
    praise = '';
    allOpId = crypto.randomUUID();
    allOpen = true;
  }
  async function approveAll() {
    if (allBusy) return;
    allBusy = true;
    const ids = onTime.map((a) => a.completionId);
    let approved = 0;
    try {
      // The server approves at most APPROVE_ALL_MAX per request: bigger days go in turns.
      for (let i = 0; i < ids.length; i += APPROVE_ALL_MAX) {
        const r = await api.post<ApproveAllResultDto>('/v1/completions/approve-all', {
          completionIds: ids.slice(i, i + APPROVE_ALL_MAX),
          comment: praise.trim() || null,
          clientOpId: `${allOpId}-${i / APPROVE_ALL_MAX}`,
        });
        approved += r.items.filter((x) => x.status === 'approved').length;
      }
      allOpen = false;
      if (approved > 0) showToast(t('parent_today.toast_approved_all', { count: approved }));
    } catch (e) {
      showToast(errorMessage(e));
    } finally {
      allBusy = false;
      await load();
    }
  }

  // Day state per child
  const today = $derived(agenda?.today ?? session.today);
  function childItems(id: string): AgendaItemDto[] {
    // Past days: only what this child still has to do. Their waiting work is under
    // "Do sprawdzenia" and done work belongs to the week view, not to today.
    return (
      agenda?.items.filter((i) => {
        const c = i.children.find((x) => x.memberId === id);
        return c !== undefined && (i.date >= today || c.state === 'overdue');
      }) ?? []
    );
  }
  function stateOf(i: AgendaItemDto, id: string) {
    return i.children.find((c) => c.memberId === id)!.state;
  }

  let occOpen = $state(false);
  let occItem = $state<AgendaItemDto | null>(null);
  /** The sheet opens straight in "Przenieś na dziś". */
  let occMove = $state(false);
  function moveToToday(a: ApprovalDto) {
    const item = agenda?.items.find((i) => i.occurrenceId === a.occurrenceId);
    if (!item) return showToast(t('parent_today.toast_task_not_found'));
    occItem = item;
    occMove = true;
    occOpen = true;
  }
</script>

<main class="screen">
  <header class="screen-header">
    <div>
      <h1>{t('parent_today.title')}</h1>
      <p class="sub">{longDate(today)}</p>
    </div>
  </header>
  {#if error}<div class="error-box">{error}</div>{/if}

  <section class="section">
    <h2 class="section-title">{t('parent_today.section_to_review')} {approvals.length > 0 ? `(${approvals.length})` : ''}</h2>
    {#if !agenda && !error}
      <BusyDuck />
    {:else if approvals.length === 0}
      <p class="card muted small">{t('parent_today.no_approvals')}</p>
    {:else}
      {#if onTime.length >= 2}
        <div class="approve-all">
          <button class="btn success block" onclick={openAll}>
            <Icon name="check" size={20} />
            {t('parent_today.approve_all_button', { count: onTime.length })}
          </button>
          {#if lateCount > 0}<p class="muted small">{t('parent_today.approve_all_late_note', { count: lateCount })}</p>{/if}
        </div>
      {/if}
      {#each approvals as a (a.completionId)}
        {@const m = session.member(a.memberId)}
        <article class="card approval">
          <div class="who">
            <Avatar name={a.memberName} url={m?.avatarUrl} size={36} />
            <div class="grow">
              <strong>{a.memberName}</strong>
              <span class="muted small">
                {t('parent_today.reported_at', { time: clockTime(a.reportedAt, session.family!.timezone) })}{a.date !== today
                  ? t('parent_today.task_from_day', { day: relativeDay(a.date, today) })
                  : ''}
              </span>
            </div>
            {#if a.late}<span class="badge danger">{t('parent_today.late_badge')}</span>{/if}
          </div>
          <div class="what">
            <TaskIcon icon={a.icon} size={40} />
            <span class="grow title">{a.title}</span>
            <span class="badge accent">+{a.points}</span>
          </div>
          {#if a.late && a.lateSameDay === false}
            <!-- Reported after the grace (05:00 the next morning): approve only after a move to today. -->
            <p class="muted small late-hint">{t('parent_today.late_other_day_hint')}</p>
            <div class="actions">
              <button class="btn danger" onclick={() => openReject(a)} disabled={busy.is(a.completionId)}>
                <Icon name="x" size={20} />
                {t('parent_today.reject_button')}
              </button>
              <button class="btn primary" onclick={() => moveToToday(a)}>{t('parent_today.move_to_today_button')}</button>
            </div>
          {:else if a.late}
            {#if a.lateSameDay}<p class="muted small late-hint">{t('parent_today.late_same_day_hint')}</p>{/if}
            <!-- Late: the parent decides. "Zalicz za mniej" gives fewer points. -->
            <div class="actions three">
              <button class="btn danger" onclick={() => openReject(a)} disabled={busy.is(a.completionId)}>
                <Icon name="x" size={20} />
                {t('parent_today.reject_button')}
              </button>
              <button class="btn" onclick={() => openLess(a)} disabled={busy.is(a.completionId)}>{t('parent_today.less_button')}</button>
              <button class="btn success" onclick={() => approve(a)} use:pending={busy.is(a.completionId)}>
                <Icon name="check" size={20} />
                {t('parent_today.pass_button')}
              </button>
            </div>
          {:else}
            <div class="actions">
              <button class="btn danger" onclick={() => openReject(a)} disabled={busy.is(a.completionId)}>
                <Icon name="x" size={20} />
                {t('parent_today.redo_button')}
              </button>
              <button class="btn success" onclick={() => approve(a)} use:pending={busy.is(a.completionId)}>
                <Icon name="check" size={20} />
                {t('parent_today.approve_button')}
              </button>
            </div>
          {/if}
        </article>
      {/each}
    {/if}
  </section>

  {#if agenda}
    {#each session.children as child (child.id)}
      {@const items = childItems(child.id)}
      {@const todays = items.filter((i) => i.date === today)}
      {@const done = todays.filter((i) => ['approved', 'closed'].includes(stateOf(i, child.id))).length}
      {@const paused = pauseOn(agenda.pauses, child.id, today)}
      <section class="section">
        <div class="child-head">
          <Avatar name={child.name} url={child.avatarUrl} frameUrl={child.frameUrl} size={32} />
          <h2>{child.name}</h2>
          {#if paused}<span class="badge accent pause-badge"><Icon name="moon" size={12} /> {t('parent_today.paused_badge', { date: dayMonthShort(paused.endDate) })}</span>{/if}
          <span class="spacer"></span>
          {#if todays.length > 0}<span class="muted small">{t('parent_today.child_done_count', { done, total: todays.length })}</span>{/if}
        </div>
        <div class="list">
          {#each items as item (item.occurrenceId)}
            <button
              class="row item-row"
              onclick={() => {
                occItem = item;
                occMove = false;
                occOpen = true;
              }}
            >
              <TaskIcon icon={item.icon} size={32} />
              <span class="grow">
                <span class="title">{item.title}</span>
                {#if item.date !== today}<span class="meta">{relativeDay(item.date, today)}</span>{/if}
              </span>
              <StateBadge state={shownState(stateOf(item, child.id), item.addedLate)} />
            </button>
          {:else}
            <p class="empty small">{t('parent_today.child_no_tasks')}</p>
          {/each}
        </div>
      </section>
    {/each}
    {#if session.children.length === 0}
      <div class="card empty">
        <p>{t('parent_today.no_children')}</p>
        <a class="btn primary" style="margin-top: 12px" href="/parent/settings">{t('parent_today.go_to_settings_button')}</a>
      </div>
    {/if}
  {/if}
</main>

<!-- "Ola: Odkurzanie" with the name in bold; the dictionary decides the order and the punctuation. -->
{#snippet taskLine(a: ApprovalDto)}
  {@const parts = t('parent_today.sheet_task_line', { name: '\u0000', task: a.title }).split('\u0000')}
  <p>{parts[0]}<strong>{a.memberName}</strong>{parts.slice(1).join('')}</p>
{/snippet}

<Sheet bind:open={rejectOpen} title={t('parent_today.reject_sheet_title')}>
  {#if rejecting}
    {@render taskLine(rejecting)}
    <label class="field">
      <span>{t('parent_today.reject_comment_label')}</span>
      <textarea bind:value={comment} maxlength="300" placeholder={t('parent_today.reject_comment_placeholder')}></textarea>
    </label>
    <button class="btn danger block" onclick={reject} use:pending={!!rejecting && busy.is(rejecting.completionId)}>{t('parent_today.reject_submit_button')}</button>
  {/if}
</Sheet>

<Sheet bind:open={lessOpen} title={t('parent_today.less_sheet_title')}>
  {#if lessFor}
    {@const lf = lessFor}
    {@render taskLine(lf)}
    <p class="muted small">{t('parent_today.less_question', { points: lf.points })}</p>
    <div class="amounts">
      {#each lessChoices(lf.points) as v (v)}
        <button class="chip" aria-pressed={lessPoints === v} onclick={() => (lessPoints = v)}>{t('parent_today.less_chip', { points: v })}</button>
      {/each}
    </div>
    <button class="btn success block" onclick={() => approve(lf, lessPoints)} use:pending={busy.is(lf.completionId)}>
      {t('parent_today.less_submit_button', { points: lessPoints })}
    </button>
  {/if}
</Sheet>

<Sheet bind:open={allOpen} title={t('parent_today.approve_all_sheet_title')}>
  <p>{t('parent_today.approve_all_summary', { count: onTime.length })}</p>
  {#if lateCount > 0}<p class="muted small">{t('parent_today.approve_all_late_note', { count: lateCount })}</p>{/if}
  <label class="field">
    <span>{t('parent_today.praise_label')}</span>
    <input type="text" bind:value={praise} maxlength={PRAISE_MAX} placeholder={t('parent_today.praise_placeholder')} />
    <span class="hint">{t('parent_today.praise_hint')}</span>
  </label>
  <button class="btn success block" onclick={approveAll} use:pending={allBusy}>
    <Icon name="check" size={20} />
    {t('parent_today.approve_all_submit', { count: onTime.length })}
  </button>
</Sheet>

<OccurrenceSheet bind:open={occOpen} item={occItem} moveNow={occMove} onchange={load} />

{#if toast}<div class="toast" role="status">{toast}</div>{/if}

<style>
  .approval {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .who,
  .what {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .who .grow {
    display: flex;
    flex-direction: column;
  }
  .grow {
    flex: 1;
    min-width: 0;
  }
  .actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  .actions.three {
    grid-template-columns: 1fr 1fr 1fr;
  }
  .late-hint {
    margin: 0;
  }
  .approve-all {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .approve-all p {
    margin: 0;
    text-align: center;
  }
  .pause-badge {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    white-space: nowrap;
  }
  .amounts {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 12px 0 16px;
  }
  .actions .btn {
    padding: 0 8px;
    white-space: nowrap;
  }
  .child-head {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .item-row {
    appearance: none;
    border: 0;
    background: none;
    width: 100%;
    font: inherit;
    color: inherit;
    text-align: left;
    cursor: pointer;
  }
  .item-row .grow {
    display: flex;
    flex-direction: column;
  }
  .toast {
    position: fixed;
    left: 16px;
    right: 16px;
    bottom: calc(var(--tabbar-h) + var(--safe-bottom) + 12px);
    z-index: 30;
    background: #20242b;
    color: #fff;
    border-radius: 14px;
    padding: 12px 16px;
    text-align: center;
    font-weight: 600;
  }
</style>
