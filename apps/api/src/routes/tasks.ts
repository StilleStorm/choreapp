/**
 * Assignments (task rows), single days, the agenda and the week grid.
 *
 * Editing a recurring series only changes the future: the current version is
 * ended the day before the cutoff and a new version with the same series_id
 * starts at it. History keeps pointing at the old version, so past points and
 * titles never change. The series editor of 1.0.21+ always cuts off tomorrow
 * (today is changed only as a single day); older apps keep the old cutoff
 * (today, or tomorrow when today already has a report).
 *
 * The parent's menu is in routes/templates.ts. Every assignment links to a
 * template; assignments from older apps get one found or made for them.
 */
import { addDays, diffDays, dueInstant, isLocalDate, startOfIsoWeek, type LocalDate } from '@choreapp/core';
import { occurrenceEdit, taskInput, type AgendaDto, type WeekCellDto, type WeekDto } from '@choreapp/shared';
import { Hono } from 'hono';
import { z } from 'zod';
import type { AppBindings, Env } from '../env.js';
import { requireParent } from '../lib/auth.js';
import { newId } from '../lib/crypto.js';
import { all, first, run } from '../lib/db.js';
import { ApiError, background, badRequest, body, conflict, notFound, query } from '../lib/http.js';
import { loadFamily, taskDtos, type TaskRow } from '../lib/rows.js';
import { buildAgenda } from '../services/agenda.js';
import { plMessage } from '../lib/i18n.js';
import { notifyNewTask } from '../services/notify.js';
import { generateForTask } from '../services/occurrences.js';
import { pausesInRange } from '../services/pauses.js';
import {
  dropUnreportedOccurrences,
  editSeries,
  endSeries,
  hasCompletions,
  loadTask,
  rowFromInput,
  seriesHead,
  templateForLegacy,
  todayOf,
  validateAssignees,
  writeTask,
} from '../services/series.js';

export { alignWeeklyStart } from '../services/series.js';

/** The family's live template with this id, or 404. */
async function requireTemplate(env: Env, familyId: string, id: string): Promise<void> {
  const t = await first(env.DB, 'SELECT 1 FROM task_template WHERE id = ? AND family_id = ? AND archived_at IS NULL', id, familyId);
  if (!t) throw notFound('template_not_found');
}

interface OccurrenceInfo {
  id: string;
  date: LocalDate;
  task_id: string;
  family_id: string;
  template_id: string | null;
  shared_mode: 'each' | 'any';
  description: string | null;
}

/** One live day with who is (still) on it and who has reported or finished. */
async function loadOccurrence(env: Env, familyId: string, id: string) {
  const occ = await first<OccurrenceInfo>(
    env.DB,
    `SELECT o.id, o.date, o.task_id, t.family_id, t.template_id, t.shared_mode, t.description
       FROM occurrence o JOIN task t ON t.id = o.task_id
      WHERE o.id = ? AND t.family_id = ? AND o.cancelled_at IS NULL`,
    id,
    familyId,
  );
  if (!occ) throw notFound('occurrence_not_found');
  const [assignees, skipped, completions] = await Promise.all([
    all<{ member_id: string }>(
      env.DB,
      `SELECT ta.member_id FROM task_assignee ta JOIN member m ON m.id = ta.member_id AND m.removed_at IS NULL WHERE ta.task_id = ?`,
      occ.task_id,
    ),
    all<{ member_id: string }>(env.DB, 'SELECT member_id FROM occurrence_skip WHERE occurrence_id = ?', occ.id),
    all<{ member_id: string; status: string }>(env.DB, 'SELECT member_id, status FROM completion WHERE occurrence_id = ?', occ.id),
  ]);
  const skippedSet = new Set(skipped.map((s) => s.member_id));
  const onIt = assignees.map((a) => a.member_id).filter((m) => !skippedSet.has(m));
  const finished = new Set(completions.filter((c) => c.status === 'approved' || c.status === 'reported').map((c) => c.member_id));
  const approved = new Set(completions.filter((c) => c.status === 'approved').map((c) => c.member_id));
  return { occ, onIt, finished, approved, anyCompletion: completions.length > 0 };
}

/** Takes children out of one day; cancels the day when nobody is left and nothing was reported. */
async function takeOut(env: Env, occurrenceId: string, memberIds: string[], cancelWhole: boolean): Promise<void> {
  const now = Date.now();
  if (cancelWhole) {
    await env.DB.batch([
      env.DB.prepare('UPDATE occurrence SET cancelled_at = ? WHERE id = ?').bind(now, occurrenceId),
      env.DB.prepare("UPDATE completion SET status = 'closed', reviewed_at = ? WHERE occurrence_id = ? AND status = 'reported'").bind(now, occurrenceId),
    ]);
    return;
  }
  await env.DB.batch(
    memberIds.map((m) =>
      env.DB.prepare('INSERT OR IGNORE INTO occurrence_skip (occurrence_id, member_id, created_at) VALUES (?, ?, ?)').bind(occurrenceId, m, now),
    ),
  );
}

/**
 * No tasks on past days (1.0.23+): add it for today and tick it off there.
 * The message is Polish because older apps show the server's text for codes
 * they don't know.
 */
function assertNotPast(startDate: LocalDate, today: LocalDate): void {
  if (startDate < today) throw new ApiError(409, 'date_in_past', plMessage('api_err.date_in_past'));
}

const agendaQuery = z.object({
  from: z.string().refine(isLocalDate).optional(),
  to: z.string().refine(isLocalDate).optional(),
  member: z.string().optional(),
  overdue: z.enum(['0', '1']).optional(),
});

export const tasks = new Hono<AppBindings>()
  .get('/tasks', requireParent, async (c) => {
    const family = await loadFamily(c.env, c.get('auth').familyId);
    const today = todayOf(family);
    const rows = await all<TaskRow>(
      c.env.DB,
      `SELECT * FROM task WHERE family_id = ? AND archived_at IS NULL
         AND ((recurrence IS NOT NULL AND (end_date IS NULL OR end_date >= ?))
              OR (recurrence IS NULL AND start_date >= ?))
       ORDER BY title COLLATE NOCASE`,
      family.id,
      today,
      addDays(today, -14),
    );
    return c.json(await taskDtos(c.env, rows, today));
  })

  .get('/tasks/:id', requireParent, async (c) => {
    const family = await loadFamily(c.env, c.get('auth').familyId);
    const t = await seriesHead(c.env, await loadTask(c.env, family.id, c.req.param('id')));
    return c.json((await taskDtos(c.env, [t], todayOf(family)))[0]);
  })

  /**
   * Assigns a task. With templateId (1.0.21+) it is assigned from that menu
   * template (any field may differ) and the template remembers the children as
   * the next suggestion; it never creates a template. Without it (older apps)
   * the assignment is filed under a matching template, made if needed.
   */
  .post('/tasks', requireParent, async (c) => {
    const input = await body(c, taskInput);
    const { familyId, memberId } = c.get('auth');
    const family = await loadFamily(c.env, familyId);
    assertNotPast(input.startDate, todayOf(family));
    const assignees = await validateAssignees(c.env, familyId, input.assignees);
    if (input.templateId) await requireTemplate(c.env, familyId, input.templateId);
    const id = newId();
    const t = rowFromInput(
      input,
      assignees,
      { id, family_id: familyId, series_id: id, created_by: memberId, created_at: Date.now(), template_id: input.templateId ?? null },
      input.startDate,
    );
    if (!t.template_id) t.template_id = await templateForLegacy(c.env, t, assignees);
    else await run(c.env.DB, 'UPDATE task_template SET default_assignees = ? WHERE id = ?', JSON.stringify(assignees), t.template_id);
    await writeTask(c.env, t, assignees, true);
    const today = todayOf(family);
    await generateForTask(c.env.DB, t, today);
    await background(c, notifyNewTask(c.env, family, assignees, t.title));
    return c.json((await taskDtos(c.env, [t], today))[0], 201);
  })

  .patch('/tasks/:id', requireParent, async (c) => {
    const input = await body(c, taskInput);
    const { familyId } = c.get('auth');
    const family = await loadFamily(c.env, familyId);
    const today = todayOf(family);
    const asked = await loadTask(c.env, familyId, c.req.param('id'));
    const old = await seriesHead(c.env, asked);
    if (old.end_date && old.end_date < today) throw conflict('task_ended');
    const assignees = await validateAssignees(c.env, familyId, input.assignees);

    if (old.recurrence === null) {
      // Kept as it was is fine; moving it (or anything new) into the past is not.
      if (input.startDate !== old.start_date) assertNotPast(input.startDate, today);
      // One-off: editable in place until someone has reported it.
      if (await hasCompletions(c.env.DB, old.id)) throw new ApiError(409, 'task_has_history', plMessage('api_err.task_has_history'));
      const t = rowFromInput(
        input,
        assignees,
        { id: old.id, family_id: familyId, series_id: old.series_id, created_by: old.created_by, created_at: old.created_at, template_id: old.template_id ?? null },
        input.startDate,
      );
      await dropUnreportedOccurrences(c.env.DB, old.id, null);
      await writeTask(c.env, t, assignees, false);
      await generateForTask(c.env.DB, t, today);
      return c.json((await taskDtos(c.env, [t], today))[0]);
    }

    // The series editor (1.0.21+) changes only tomorrow on; older apps keep their cutoff.
    let cutoff = input.fromTomorrow || (await hasCompletions(c.env.DB, old.id, today)) ? addDays(today, 1) : today;
    // Asked via an older version's day: the newer version is changed from its own start.
    if (old.id !== asked.id && cutoff < old.start_date) cutoff = old.start_date;
    const next = await editSeries(c.env, old, input, assignees, cutoff, today);
    return c.json((await taskDtos(c.env, [next], today))[0]);
  })

  /**
   * "Zleć ponownie" from older apps: a one-off task that was already reported
   * can't be edited (its history would change), so the parent assigns it
   * again. The old row is archived with its occurrences, completions and
   * points untouched, and a fresh row with the same series_id and template
   * takes its place in the task list.
   */
  .post('/tasks/:id/reassign', requireParent, async (c) => {
    const input = await body(c, taskInput);
    const { familyId, memberId } = c.get('auth');
    const family = await loadFamily(c.env, familyId);
    const today = todayOf(family);
    const old = await loadTask(c.env, familyId, c.req.param('id'));
    if (old.recurrence !== null) throw conflict('not_one_off');
    assertNotPast(input.startDate, today);
    const assignees = await validateAssignees(c.env, familyId, input.assignees);
    const now = Date.now();
    const next = rowFromInput(
      input,
      assignees,
      { id: newId(), family_id: familyId, series_id: old.series_id, created_by: memberId, created_at: now, template_id: old.template_id ?? null },
      input.startDate,
    );
    const archived = await run(c.env.DB, 'UPDATE task SET archived_at = ? WHERE id = ? AND archived_at IS NULL', now, old.id);
    if (archived.meta.changes !== 1) throw notFound('task_not_found');
    // Unfinished old days would show up next to the new one.
    await run(
      c.env.DB,
      `UPDATE occurrence SET cancelled_at = ?
        WHERE task_id = ? AND cancelled_at IS NULL
          AND NOT EXISTS (SELECT 1 FROM completion c WHERE c.occurrence_id = occurrence.id AND c.status IN ('approved', 'reported'))`,
      now,
      old.id,
    );
    await writeTask(c.env, next, assignees, true);
    await generateForTask(c.env.DB, next, today);
    await background(c, notifyNewTask(c.env, family, assignees, next.title));
    return c.json((await taskDtos(c.env, [next], today))[0], 201);
  })

  /** "Zatrzymaj" / "Zakończ serię": the series ends after today. Today and the past stay. */
  .post('/tasks/:id/end', requireParent, async (c) => {
    const { familyId } = c.get('auth');
    const family = await loadFamily(c.env, familyId);
    const t = await seriesHead(c.env, await loadTask(c.env, familyId, c.req.param('id')));
    if (t.recurrence === null) throw conflict('not_recurring');
    await endSeries(c.env, t, todayOf(family));
    return c.json({ ok: true });
  })

  /** Deletes the whole series (older apps' "Usuń całą serię"). Finished history stays; open and future days disappear. */
  .delete('/tasks/:id', requireParent, async (c) => {
    const { familyId } = c.get('auth');
    const t = await loadTask(c.env, familyId, c.req.param('id'));
    const now = Date.now();
    await c.env.DB.batch([
      c.env.DB.prepare(
        `UPDATE occurrence SET cancelled_at = ?
          WHERE cancelled_at IS NULL AND task_id IN (SELECT id FROM task WHERE series_id = ? AND family_id = ?)
            AND NOT EXISTS (SELECT 1 FROM completion c WHERE c.occurrence_id = occurrence.id AND c.status IN ('approved', 'reported'))`,
      ).bind(now, t.series_id, familyId),
      c.env.DB.prepare('UPDATE task SET archived_at = ? WHERE series_id = ? AND family_id = ? AND archived_at IS NULL').bind(now, t.series_id, familyId),
    ]);
    return c.json({ ok: true });
  })

  /**
   * "Edytuj ten dzień": the chosen unfinished children get a changed copy of
   * this one day (a one-off from the same template) and are taken out of the
   * original. When that is everybody and nothing was reported, the original
   * day is cancelled. Nobody else's card, report or points change.
   */
  .patch('/occurrences/:id', requireParent, async (c) => {
    const input = await body(c, occurrenceEdit);
    const { familyId, memberId } = c.get('auth');
    const family = await loadFamily(c.env, familyId);
    const today = todayOf(family);
    const { occ, onIt, finished, approved, anyCompletion } = await loadOccurrence(c.env, familyId, c.req.param('id'));
    const chosen = [...new Set(input.memberIds)];
    const date = input.date ?? occ.date;
    // An overdue day may be moved to today or later; nothing is set in the past.
    if (date < today) throw conflict('past_day');
    // "Przenieś na dziś" (1.0.23+): a child's report waiting for review moves along to
    // today, so the parent can approve it there. Approved work never moves.
    const carry = date === today && date !== occ.date ? chosen.filter((m) => finished.has(m) && !approved.has(m)) : [];
    for (const m of chosen) {
      if (!onIt.includes(m)) throw new ApiError(403, 'not_assigned');
      if (finished.has(m) && !carry.includes(m)) throw new ApiError(409, 'already_reported');
    }
    const everybody = onIt.every((m) => chosen.includes(m));
    await takeOut(c.env, occ.id, chosen, everybody && !anyCompletion);
    const id = newId();
    const t = rowFromInput(
      {
        title: input.title,
        icon: input.icon,
        description: input.description,
        points: input.points,
        dueTime: input.dueTime,
        assignees: chosen,
        sharedMode: occ.shared_mode,
        startDate: date,
        recurrence: { kind: 'once' },
      },
      chosen,
      { id, family_id: familyId, series_id: id, created_by: memberId, created_at: Date.now(), template_id: occ.template_id },
      date,
    );
    await writeTask(c.env, t, chosen, true);
    await generateForTask(c.env.DB, t, today);
    if (carry.length > 0) {
      // Counted for today, on time (the parent moved it to approve it): the old day
      // is skipped for these children, so it counts as if the task never existed.
      const moved = await first<{ id: string }>(c.env.DB, 'SELECT id FROM occurrence WHERE task_id = ? AND date = ?', t.id, date);
      const at = Math.min(Date.now(), dueInstant(date, t.due_time, family.timezone));
      await c.env.DB.batch(
        carry.map((m) =>
          c.env.DB.prepare("UPDATE completion SET occurrence_id = ?, reported_at = ? WHERE occurrence_id = ? AND member_id = ? AND status = 'reported'").bind(
            moved!.id,
            at,
            occ.id,
            m,
          ),
        ),
      );
    }
    return c.json((await taskDtos(c.env, [t], today))[0]);
  })

  /**
   * Deletes a single day. With ?member= (1.0.21+) only that unfinished child
   * is taken out of it. Without it, as before, the whole day goes (a report
   * waiting for review is closed) unless a child's work was already approved;
   * then only the children who haven't finished are taken out, so approved
   * cards stay with their points.
   */
  .delete('/occurrences/:id', requireParent, async (c) => {
    const { familyId } = c.get('auth');
    const member = c.req.query('member');
    const { occ, onIt, finished, approved, anyCompletion } = await loadOccurrence(c.env, familyId, c.req.param('id'));
    if (member) {
      if (!onIt.includes(member)) throw new ApiError(403, 'not_assigned');
      if (finished.has(member)) throw conflict('already_done');
      const rest = onIt.filter((m) => m !== member);
      await takeOut(c.env, occ.id, [member], rest.length === 0 && !anyCompletion);
      return c.json({ ok: true });
    }
    if (approved.size === 0) {
      await takeOut(c.env, occ.id, onIt, true);
      return c.json({ ok: true });
    }
    const open = onIt.filter((m) => !finished.has(m));
    if (open.length === 0) throw conflict('already_done');
    await takeOut(c.env, occ.id, open, false);
    return c.json({ ok: true });
  })

  .get('/agenda', async (c) => {
    const q = query(c, agendaQuery);
    const { familyId, role, memberId } = c.get('auth');
    const family = await loadFamily(c.env, familyId);
    const now = Date.now();
    const today = todayOf(family, now);
    const from = q.from ?? today;
    const to = q.to ?? from;
    if (to < from || diffDays(to, from) > 62) throw badRequest('invalid_range');
    // Children only ever see their own tasks.
    const member = role === 'child' ? memberId : q.member;
    const items = await buildAgenda(c.env.DB, family, {
      from,
      to,
      today,
      now,
      memberId: member,
      includeOverdue: q.overdue === '1',
    });
    const dto: AgendaDto = { today, now, items, pauses: await pausesInRange(c.env.DB, family.id, from, to, member) };
    return c.json(dto);
  })

  .get('/week', requireParent, async (c) => {
    const q = query(c, z.object({ start: z.string().refine(isLocalDate).optional() }));
    const family = await loadFamily(c.env, c.get('auth').familyId);
    const now = Date.now();
    const today = todayOf(family, now);
    const start = startOfIsoWeek(q.start ?? today);
    const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
    const items = await buildAgenda(c.env.DB, family, { from: start, to: days[6]!, today, now });
    const children = await all<{ id: string }>(
      c.env.DB,
      "SELECT id FROM member WHERE family_id = ? AND role = 'child' AND removed_at IS NULL ORDER BY created_at",
      family.id,
    );
    const rows = children.map((child) => ({
      memberId: child.id,
      cells: days.map((date): WeekCellDto => {
        const cell: WeekCellDto = { date, done: 0, waiting: 0, overdue: 0, todo: 0, upcoming: 0 };
        for (const item of items) {
          if (item.date !== date) continue;
          const s = item.children.find((ch) => ch.memberId === child.id)?.state;
          if (!s) continue;
          if (s === 'approved' || s === 'closed') cell.done++;
          else if (s === 'reported') cell.waiting++;
          else if (s === 'overdue' && !item.addedLate) cell.overdue++;
          else if (s === 'todo' || s === 'overdue') cell.todo++;
          else cell.upcoming++;
        }
        return cell;
      }),
    }));
    const dto: WeekDto = { start, days, rows, pauses: await pausesInRange(c.env.DB, family.id, start, days[6]!) };
    return c.json(dto);
  });
