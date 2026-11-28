/**
 * Writing assignments (task rows) and changing series. Shared by the task
 * routes and the template routes.
 *
 * Rules for series:
 *  - an edit never changes the past: the current version ends the day before
 *    the cutoff and a new version (same series_id) starts at it,
 *  - days the parent cancelled or replaced by hand stay as set: cancelled
 *    occurrences are kept as tombstones and generation never adds a second
 *    occurrence of one series on one date (see ensureOccurrences); a day with
 *    one child taken out moves to the new version with its skip.
 */
import { addDays, diffDays, expandOccurrences, localDateAt, parseRRule, startOfIsoWeek, toRRule, type LocalDate, type Recurrence } from '@choreapp/core';
import type { TaskInput } from '@choreapp/shared';
import type { Env } from '../env.js';
import { newId } from '../lib/crypto.js';
import { all, first, placeholders, run } from '../lib/db.js';
import { badRequest, conflict, notFound } from '../lib/http.js';
import type { FamilyRow, TaskRow, TemplateRow } from '../lib/rows.js';
import { generateForTask } from './occurrences.js';

export function todayOf(family: FamilyRow, now = Date.now()): LocalDate {
  return localDateAt(now, family.timezone);
}

export async function validateAssignees(env: Env, familyId: string, ids: string[]): Promise<string[]> {
  const unique = [...new Set(ids)];
  const rows = await all<{ id: string }>(
    env.DB,
    `SELECT id FROM member WHERE family_id = ? AND role = 'child' AND removed_at IS NULL AND id IN (${placeholders(unique.length)})`,
    familyId,
    ...unique,
  );
  if (rows.length !== unique.length) throw badRequest('assignee_not_child');
  return unique;
}

export async function loadTask(env: Env, familyId: string, id: string): Promise<TaskRow> {
  const t = await first<TaskRow>(env.DB, 'SELECT * FROM task WHERE id = ? AND family_id = ? AND archived_at IS NULL', id, familyId);
  if (!t) throw notFound('task_not_found');
  return t;
}

/**
 * The version of a series that is current now. A day the parent opens can
 * belong to an older version (today, after the series was changed from
 * tomorrow); "Zmień serię" and "Zakończ serię" on it mean the series as it is
 * now, not that ended version.
 */
export async function seriesHead(env: Env, t: TaskRow): Promise<TaskRow> {
  if (t.recurrence === null) return t;
  const head = await first<TaskRow>(
    env.DB,
    `SELECT * FROM task WHERE series_id = ? AND family_id = ? AND archived_at IS NULL AND recurrence IS NOT NULL
      ORDER BY start_date DESC, created_at DESC LIMIT 1`,
    t.series_id,
    t.family_id,
  );
  return head && head.start_date > t.start_date ? head : t;
}

/**
 * Deletes occurrences of a task from `from` on that nobody has reported yet.
 * With `keepEdited`, days the parent changed by hand stay: cancelled days (as
 * tombstones) and days with a child taken out, so a regenerated series doesn't
 * bring them back.
 */
export async function dropUnreportedOccurrences(db: D1Database, taskId: string, from: LocalDate | null, keepEdited = false): Promise<void> {
  const args = from ? [taskId, from] : [taskId];
  const where = `task_id = ? ${from ? 'AND date >= ?' : ''}
       AND NOT EXISTS (SELECT 1 FROM completion c WHERE c.occurrence_id = occurrence.id)`;
  if (keepEdited) {
    await run(
      db,
      `DELETE FROM occurrence WHERE ${where} AND cancelled_at IS NULL
         AND NOT EXISTS (SELECT 1 FROM occurrence_skip s WHERE s.occurrence_id = occurrence.id)`,
      ...args,
    );
    return;
  }
  await db.batch([
    db.prepare(`DELETE FROM occurrence_skip WHERE occurrence_id IN (SELECT id FROM occurrence WHERE ${where})`).bind(...args),
    db.prepare(`DELETE FROM occurrence WHERE ${where}`).bind(...args),
  ]);
}

/**
 * After a series edit, the days kept because a child was taken out of them
 * ("only for Ola", or deleted for one child) belong to the new version, so the
 * siblings still on them get the change too; the skips stay. A kept day the
 * new rule no longer has goes. Cancelled days stay as tombstones.
 */
async function adoptEditedDays(db: D1Database, fromTaskId: string, next: TaskRow, from: LocalDate): Promise<void> {
  const kept = await all<{ id: string; date: LocalDate }>(
    db,
    `SELECT id, date FROM occurrence WHERE task_id = ? AND date >= ? AND cancelled_at IS NULL
        AND NOT EXISTS (SELECT 1 FROM completion c WHERE c.occurrence_id = occurrence.id)
      ORDER BY date`,
    fromTaskId,
    from,
  );
  if (kept.length === 0) return;
  const onRule = new Set(
    expandOccurrences({ recurrence: parseRRule(next.recurrence), startDate: next.start_date, endDate: next.end_date }, from, kept[kept.length - 1]!.date),
  );
  const stmts = kept.flatMap((o) =>
    onRule.has(o.date)
      ? [db.prepare('UPDATE occurrence SET task_id = ? WHERE id = ?').bind(next.id, o.id)]
      : [db.prepare('DELETE FROM occurrence_skip WHERE occurrence_id = ?').bind(o.id), db.prepare('DELETE FROM occurrence WHERE id = ?').bind(o.id)],
  );
  await db.batch(stmts);
}

export async function hasCompletions(db: D1Database, taskId: string, date?: LocalDate): Promise<boolean> {
  const row = await first(
    db,
    `SELECT 1 FROM completion c JOIN occurrence o ON o.id = c.occurrence_id WHERE o.task_id = ? ${date ? 'AND o.date = ?' : ''} LIMIT 1`,
    ...(date ? [taskId, date] : [taskId]),
  );
  return !!row;
}

/**
 * Keeps the phase of an "every N weeks" rule when a new version starts
 * mid-series: the new version starts in the next week that was "on".
 */
export function alignWeeklyStart(oldStart: LocalDate, rec: Recurrence, cutoff: LocalDate): LocalDate {
  if (rec.kind !== 'weekly' || rec.interval === 1) return cutoff;
  const weeks = diffDays(startOfIsoWeek(cutoff), startOfIsoWeek(oldStart)) / 7;
  const offset = ((weeks % rec.interval) + rec.interval) % rec.interval;
  return offset === 0 ? cutoff : addDays(startOfIsoWeek(cutoff), (rec.interval - offset) * 7);
}

export async function writeTask(env: Env, t: TaskRow, assignees: string[], insert: boolean): Promise<void> {
  const stmts = [
    insert
      ? env.DB.prepare(
          `INSERT INTO task (id, family_id, series_id, title, icon, description, points, shared_mode, start_date, end_date, due_time, recurrence, created_by, created_at, template_id)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        ).bind(
          t.id,
          t.family_id,
          t.series_id,
          t.title,
          t.icon,
          t.description,
          t.points,
          t.shared_mode,
          t.start_date,
          t.end_date,
          t.due_time,
          t.recurrence,
          t.created_by,
          t.created_at,
          t.template_id ?? null,
        )
      : env.DB.prepare(
          `UPDATE task SET title = ?, icon = ?, description = ?, points = ?, shared_mode = ?, start_date = ?, end_date = ?, due_time = ?, recurrence = ?
            WHERE id = ?`,
        ).bind(t.title, t.icon, t.description, t.points, t.shared_mode, t.start_date, t.end_date, t.due_time, t.recurrence, t.id),
    env.DB.prepare('DELETE FROM task_assignee WHERE task_id = ?').bind(t.id),
    ...assignees.map((m) => env.DB.prepare('INSERT INTO task_assignee (task_id, member_id) VALUES (?, ?)').bind(t.id, m)),
  ];
  await env.DB.batch(stmts);
}

export type TaskBase = Pick<TaskRow, 'id' | 'family_id' | 'series_id' | 'created_by' | 'created_at'> & { template_id?: string | null };

export function rowFromInput(input: TaskInput, assignees: string[], base: TaskBase, startDate: LocalDate): TaskRow {
  const recurrence = input.recurrence as Recurrence;
  return {
    ...base,
    template_id: base.template_id ?? null,
    title: input.title,
    icon: input.icon,
    description: input.description?.trim() || null,
    points: input.points,
    shared_mode: assignees.length > 1 ? input.sharedMode : 'each',
    start_date: startDate,
    end_date: null,
    due_time: input.dueTime ?? null,
    recurrence: toRRule(recurrence),
    archived_at: null,
  };
}

/**
 * Changes a recurring series from `cutoff` on. Days before the cutoff keep
 * pointing at the old version; a series that hasn't started by then is simply
 * rewritten. Returns the row that now carries the series.
 */
export async function editSeries(env: Env, old: TaskRow, input: TaskInput, assignees: string[], cutoff: LocalDate, today: LocalDate): Promise<TaskRow> {
  if (old.end_date && old.end_date < cutoff) throw conflict('task_ended');
  const base: TaskBase = { id: old.id, family_id: old.family_id, series_id: old.series_id, created_by: old.created_by, created_at: old.created_at, template_id: old.template_id ?? null };
  if (cutoff <= old.start_date) {
    // The series has not started yet: nothing to preserve (cancelled days stay cancelled).
    const t = rowFromInput(input, assignees, base, input.startDate > cutoff ? input.startDate : cutoff);
    await dropUnreportedOccurrences(env.DB, old.id, null, true);
    await writeTask(env, t, assignees, false);
    await adoptEditedDays(env.DB, old.id, t, cutoff);
    await generateForTask(env.DB, t, today);
    return t;
  }
  const rec = input.recurrence as Recurrence;
  const sameRule = toRRule(rec) === old.recurrence;
  const start = input.startDate > cutoff ? input.startDate : sameRule ? alignWeeklyStart(old.start_date, rec, cutoff) : cutoff;
  await run(env.DB, 'UPDATE task SET end_date = ? WHERE id = ?', addDays(cutoff, -1), old.id);
  await dropUnreportedOccurrences(env.DB, old.id, cutoff, true);
  const next = rowFromInput(input, assignees, { ...base, id: newId(), created_at: Date.now() }, start);
  await writeTask(env, next, assignees, true);
  await adoptEditedDays(env.DB, old.id, next, cutoff);
  await generateForTask(env.DB, next, today);
  return next;
}

/** Ends a series after today ("Zatrzymaj" / "Zakończ serię"). Today and the past stay. */
export async function endSeries(env: Env, t: TaskRow, today: LocalDate): Promise<void> {
  if (t.start_date > today) {
    await run(env.DB, 'UPDATE task SET archived_at = ? WHERE id = ?', Date.now(), t.id);
    await dropUnreportedOccurrences(env.DB, t.id, null);
    return;
  }
  if (t.end_date && t.end_date <= today) return;
  await run(env.DB, 'UPDATE task SET end_date = ? WHERE id = ?', today, t.id);
  await dropUnreportedOccurrences(env.DB, t.id, addDays(today, 1));
}

/** Input for an assignment that starts from a template's defaults. */
export function inputFromTemplate(t: TemplateRow, overrides: Partial<TaskInput> & Pick<TaskInput, 'assignees' | 'startDate'>): TaskInput {
  return {
    title: t.title,
    icon: t.icon,
    description: t.description,
    sharedMode: t.shared_mode,
    dueTime: t.due_time,
    recurrence: parseRRule(t.recurrence) as TaskInput['recurrence'],
    points: t.points as 5 | 10 | 20,
    ...overrides,
  };
}

/**
 * The template an assignment from an old app (no templateId) belongs to: an
 * existing one with the same title, icon and rule, or a new one. Keeps the
 * menu complete while families still have phones on older versions.
 */
export async function templateForLegacy(env: Env, t: TaskRow, assignees: string[]): Promise<string> {
  const found = await first<{ id: string }>(
    env.DB,
    `SELECT id FROM task_template
      WHERE family_id = ? AND archived_at IS NULL AND lower(trim(title)) = lower(trim(?)) AND icon = ? AND COALESCE(recurrence, '') = COALESCE(?, '')
      ORDER BY updated_at DESC LIMIT 1`,
    t.family_id,
    t.title,
    t.icon,
    t.recurrence,
  );
  if (found) return found.id;
  const id = newId();
  const now = Date.now();
  await run(
    env.DB,
    `INSERT INTO task_template (id, family_id, title, icon, description, recurrence, points, shared_mode, due_time, default_assignees, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    id,
    t.family_id,
    t.title,
    t.icon,
    t.description,
    t.recurrence,
    t.points,
    t.shared_mode,
    t.due_time,
    JSON.stringify(assignees),
    now,
    now,
  );
  return id;
}
