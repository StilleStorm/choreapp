/**
 * Per-child state of a task occurrence. "To do" and "overdue" are never
 * stored: they follow from the absence of an active completion and the clock.
 */
import { type LocalDate, type LocalTime, addDays, localDateAt, startOfLocalDay, zonedToEpoch } from './date.js';

export type CompletionStatus = 'reported' | 'approved' | 'rejected' | 'closed';

export interface CompletionRecord {
  memberId: string;
  status: CompletionStatus;
  reportedAt: number;
  reviewedAt?: number | null;
  comment?: string | null;
}

export type ChildTaskState = 'upcoming' | 'todo' | 'overdue' | 'reported' | 'approved' | 'closed';

/**
 * The instant an occurrence becomes overdue: its due time that day, or the
 * end of the day when no time is set.
 */
export function dueInstant(date: LocalDate, dueTime: LocalTime | null, tz: string): number {
  return dueTime ? zonedToEpoch(date, dueTime, tz) : startOfLocalDay(addDays(date, 1), tz);
}

/** Local time the next morning until which a late report still counts as "late the same day". */
export const LATE_GRACE_TIME: LocalTime = '05:00';

/**
 * End of the grace for late work on an occurrence: 05:00 local time the next
 * morning. A report after the due time but before it is the parent's call
 * ("Zalicz" counts on time); from it on the day is past: the work breaks the
 * streak even if approved, and the parent has to move the task to today to
 * tick it off. The one place this boundary is defined.
 */
export function lateGraceEnd(date: LocalDate, tz: string): number {
  return zonedToEpoch(addDays(date, 1), LATE_GRACE_TIME, tz);
}

/**
 * Report time an approval keeps. A report after the due time but within the
 * grace (see lateGraceEnd) is the parent's call: approving it ("Zalicz", also
 * "Zalicz za mniej") counts it on time, so its time moves back to the due
 * instant (like the parent's "Zrobione"). Earlier reports keep their time.
 */
export function approvedReportTime(reportedAt: number, date: LocalDate, dueTime: LocalTime | null, tz: string): number {
  const due = dueInstant(date, dueTime, tz);
  return reportedAt > due && reportedAt < lateGraceEnd(date, tz) ? due : reportedAt;
}

/**
 * A task added at or after an occurrence's due instant ("backdated": a parent
 * puts today a task on a past day). Such an occurrence was never the child's
 * to miss: it never breaks a streak and is not shown as late or overdue.
 */
export function addedAfterDue(addedAt: number | null | undefined, due: number): boolean {
  return addedAt != null && addedAt >= due;
}

/**
 * The completion that decides the state: an approved one if there is one (it is
 * final; a parent's "Zrobione" may carry an earlier, vouched report time than a
 * rejected late report), otherwise the most recent by report time.
 */
export function latestCompletion<T extends CompletionRecord>(completions: readonly T[]): T | null {
  let best: T | null = null;
  for (const c of completions) {
    if (best?.status === 'approved' && c.status !== 'approved') continue;
    if (!best || (c.status === 'approved' && best.status !== 'approved') || c.reportedAt >= best.reportedAt) best = c;
  }
  return best;
}

export interface ChildStateInput {
  date: LocalDate;
  dueTime: LocalTime | null;
  tz: string;
  now: number;
  /** This child's completions for the occurrence. */
  own: readonly CompletionRecord[];
  /** Shared "any" task already approved for a sibling. */
  closedBySibling: boolean;
}

export interface ChildState {
  state: ChildTaskState;
  /** Set when the latest attempt was rejected: the parent's note. */
  rejection: { comment: string | null; at: number } | null;
  canReport: boolean;
}

export function childState(input: ChildStateInput): ChildState {
  const latest = latestCompletion(input.own);
  if (latest?.status === 'approved') return { state: 'approved', rejection: null, canReport: false };
  if (latest?.status === 'reported') return { state: 'reported', rejection: null, canReport: false };
  if (latest?.status === 'closed' || input.closedBySibling)
    return { state: 'closed', rejection: null, canReport: false };

  const rejection =
    latest?.status === 'rejected'
      ? { comment: latest.comment ?? null, at: latest.reviewedAt ?? latest.reportedAt }
      : null;
  const today = localDateAt(input.now, input.tz);
  if (input.date > today) return { state: 'upcoming', rejection, canReport: false };
  const overdue = input.now >= dueInstant(input.date, input.dueTime, input.tz);
  return { state: overdue ? 'overdue' : 'todo', rejection, canReport: true };
}
