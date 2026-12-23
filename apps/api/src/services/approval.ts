/**
 * What happens when a parent approves a report: the completion closes, the
 * points land in the ledger, a shared "any" task closes for the siblings,
 * and rewards (random sticker, streak pack) are evaluated.
 */
import { addedAfterDue, approvedReportTime, dueInstant, lateGraceEnd } from '@choreapp/core';
import type { DropResultDto } from '@choreapp/shared';
import type { Env } from '../env.js';
import { newId } from '../lib/crypto.js';
import { first } from '../lib/db.js';
import { ApiError } from '../lib/http.js';
import { plMessage, readerLocaleSql } from '../lib/i18n.js';
import type { FamilyRow } from '../lib/rows.js';
import { rollRewards } from './rewards.js';

/** Polish texts travel in the error message too: older apps show the server's message for codes they don't know. */
export const MOVE_TO_TODAY = plMessage('api_err.move_to_today');
export const MOVE_TO_TODAY_FUTURE = plMessage('api_err.move_to_today_future');
export const moveToToday = () => new ApiError(409, 'move_to_today', MOVE_TO_TODAY);
export const moveToTodayFuture = () => new ApiError(409, 'move_to_today_future', MOVE_TO_TODAY_FUTURE);

export interface PendingCompletion {
  id: string;
  occurrence_id: string;
  member_id: string;
  status: string;
  reported_at: number;
  points: number;
  shared_mode: 'each' | 'any';
  title: string;
  date: string;
  due_time: string | null;
  /** The language to write to the child in (`readerLocaleSql`), for the notification about the review. */
  locale: string;
  /** When the task was created (a task added after its deadline is never late). */
  task_created_at: number;
}

export async function loadPendingCompletion(env: Env, familyId: string, completionId: string): Promise<PendingCompletion> {
  const c = await first<PendingCompletion>(
    env.DB,
    `SELECT c.id, c.occurrence_id, c.member_id, c.status, c.reported_at, t.points, t.shared_mode, t.title, o.date, t.due_time, ${readerLocaleSql('m')} AS locale, t.created_at AS task_created_at
       FROM completion c JOIN occurrence o ON o.id = c.occurrence_id JOIN task t ON t.id = o.task_id
       JOIN member m ON m.id = c.member_id
      WHERE c.id = ? AND t.family_id = ?`,
    completionId,
    familyId,
  );
  if (!c) throw new ApiError(404, 'not_found');
  if (c.status !== 'reported') throw new ApiError(409, 'not_pending');
  return c;
}

/**
 * Reported after its due time (and not a task added after it): the adult
 * decides one by one ("Zalicz", "Za mniej", "Odrzuć"), so "Zatwierdź
 * wszystkie" leaves it. The same rule as ApprovalDto.late.
 */
export function isLateReport(c: Pick<PendingCompletion, 'reported_at' | 'date' | 'due_time' | 'task_created_at'>, tz: string): boolean {
  const due = dueInstant(c.date, c.due_time, tz);
  return c.reported_at > due && !addedAfterDue(c.task_created_at, due);
}

export async function approve(
  env: Env,
  family: FamilyRow,
  completion: PendingCompletion,
  reviewerId: string,
  origin: string,
  now = Date.now(),
  /** "Zalicz za mniej": 0..task points (checked by the caller). Default: the task's points. */
  points?: number,
  /** "Zatwierdź wszystkie" (1.0.31): the adult's praise for the child and the batch's idempotency key. */
  batch?: { comment: string | null; opId: string },
): Promise<DropResultDto> {
  // Reported after the grace (from 05:00 the next morning): the day is past. The
  // parent may still reject it, but to approve it they move it to today first.
  if (completion.reported_at >= lateGraceEnd(completion.date, family.timezone)) throw moveToToday();
  const amount = points ?? completion.points;
  // A report late but on the occurrence's own day counts on time once approved (the parent decided).
  const reportedAt = approvedReportTime(completion.reported_at, completion.date, completion.due_time, family.timezone);
  // Claim the review atomically so two parents tapping at once can't double-pay.
  const claimed = await (batch
    ? env.DB.prepare(
        "UPDATE completion SET status = 'approved', reviewed_at = ?, reviewed_by = ?, reported_at = ?, comment = ?, approve_op_id = ? WHERE id = ? AND status = 'reported'",
      ).bind(now, reviewerId, reportedAt, batch.comment, batch.opId, completion.id)
    : env.DB.prepare(
        "UPDATE completion SET status = 'approved', reviewed_at = ?, reviewed_by = ?, reported_at = ? WHERE id = ? AND status = 'reported'",
      ).bind(now, reviewerId, reportedAt, completion.id)
  ).run();
  if (claimed.meta.changes !== 1) throw new ApiError(409, 'not_pending');

  const stmts = [
    env.DB.prepare(
      "INSERT INTO points_ledger (id, member_id, amount, reason, completion_id, created_at) VALUES (?, ?, ?, 'task', ?, ?)",
    ).bind(newId(), completion.member_id, amount, completion.id, now),
  ];
  if (completion.shared_mode === 'any') {
    stmts.push(
      env.DB.prepare(
        "UPDATE completion SET status = 'closed', reviewed_at = ?, reviewed_by = ? WHERE occurrence_id = ? AND member_id != ? AND status = 'reported'",
      ).bind(now, reviewerId, completion.occurrence_id, completion.member_id),
    );
  }
  await env.DB.batch(stmts);

  const rewards = await rollRewards(env, family, completion.member_id, completion.id, now, origin);
  return { points: amount, ...rewards };
}
