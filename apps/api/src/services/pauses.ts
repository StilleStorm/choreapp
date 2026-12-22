/**
 * "Pauza" (1.0.31): illness or a trip. From start to end (both included) the
 * child has no tasks. A paused day is taken out for that child only, with an
 * occurrence_skip row that carries the pause's id (the same mechanism as
 * "only for Ola"): neutral for streaks, siblings on a shared task keep their
 * card. Days the child already reported or finished stay as they are, so no
 * points ever move.
 *
 * Skips are made for every day that exists in the range, and again whenever
 * new days appear (ensureOccurrences calls applyPauses after inserting), so
 * days generated later by the cron or by an edit are paused too. Ending or
 * cancelling a pause deletes only its own skips from today on: days the
 * parent took out by hand, cancelled days and past days stay as they were.
 * Overlapping pauses are fine: each day keeps one skip, and when one pause
 * goes, applying the others again gives the day back to the one still on.
 */
import { addDays, type LocalDate } from '@choreapp/core';
import type { PauseDto } from '@choreapp/shared';
import { all, run } from '../lib/db.js';

export interface PauseRow {
  id: string;
  family_id: string;
  member_id: string;
  start_date: LocalDate;
  end_date: LocalDate;
  reason: PauseDto['reason'];
  created_by: string | null;
  created_at: number;
  cancelled_at: number | null;
}

export function pauseDto(p: PauseRow): PauseDto {
  return { id: p.id, memberId: p.member_id, startDate: p.start_date, endDate: p.end_date, reason: p.reason };
}

/**
 * Takes paused children out of the family's days in [from, to] that are not
 * yet taken out. One statement; does nothing (and writes nothing) when no
 * live pause touches the range.
 */
export async function applyPauses(db: D1Database, familyId: string, from: LocalDate, to: LocalDate, now = Date.now()): Promise<number> {
  if (from > to) return 0;
  const r = await run(
    db,
    `INSERT OR IGNORE INTO occurrence_skip (occurrence_id, member_id, created_at, pause_id)
     SELECT o.id, p.member_id, ?, p.id
       FROM pause p
       JOIN task_assignee ta ON ta.member_id = p.member_id
       JOIN task t ON t.id = ta.task_id AND t.family_id = p.family_id
       JOIN occurrence o ON o.task_id = t.id AND o.date BETWEEN p.start_date AND p.end_date
      WHERE p.family_id = ? AND p.cancelled_at IS NULL AND p.start_date <= ? AND p.end_date >= ?
        AND o.date BETWEEN ? AND ? AND o.cancelled_at IS NULL
        AND NOT EXISTS (SELECT 1 FROM completion c WHERE c.occurrence_id = o.id AND c.member_id = p.member_id
                          AND c.status IN ('reported', 'approved', 'closed'))`,
    now,
    familyId,
    to,
    from,
    from,
    to,
  );
  return r.meta.changes ?? 0;
}

/**
 * Gives back the days of a pause from `from` on (a shortened or cancelled
 * pause): its own skips go, other live pauses then claim their days again.
 */
export async function releasePause(db: D1Database, p: Pick<PauseRow, 'id' | 'family_id' | 'end_date'>, from: LocalDate): Promise<void> {
  await run(
    db,
    'DELETE FROM occurrence_skip WHERE pause_id = ? AND occurrence_id IN (SELECT id FROM occurrence WHERE date >= ?)',
    p.id,
    from,
  );
  if (from <= p.end_date) await applyPauses(db, p.family_id, from, p.end_date);
}

/** Live pauses of the family (or of one child) that touch [from, to], earliest first. */
export async function pausesInRange(db: D1Database, familyId: string, from: LocalDate, to: LocalDate, memberId?: string): Promise<PauseDto[]> {
  const rows = await all<PauseRow>(
    db,
    `SELECT * FROM pause WHERE family_id = ? AND cancelled_at IS NULL AND start_date <= ? AND end_date >= ? ${memberId ? 'AND member_id = ?' : ''}
      ORDER BY start_date, member_id`,
    familyId,
    to,
    from,
    ...(memberId ? [memberId] : []),
  );
  return rows.map(pauseDto);
}

/** Pauses that are on now or still to come. */
export function upcomingPauses(db: D1Database, familyId: string, today: LocalDate, memberId?: string): Promise<PauseDto[]> {
  return pausesInRange(db, familyId, today, addDays(today, 3650), memberId);
}
