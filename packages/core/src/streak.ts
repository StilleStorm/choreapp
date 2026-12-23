/**
 * "Seria bez wpadki": consecutive days on which a child did every task due
 * that day on time. Computed from completion report times, never stored.
 *
 * Rules (spec):
 *  - What counts is when the child reported, not when the parent approved.
 *  - Days without tasks neither extend nor break a streak.
 *  - A task that went overdue breaks it, even if done later (full points).
 *    Except a report late but within the grace (until 05:00 the next
 *    morning, see lateGraceEnd), "the same day" for a child: the parent
 *    decides. While it waits the day is pending; approving it ("Zalicz",
 *    also "za mniej") moves its report time back to the due instant (the API
 *    does that), so it counts on time; a rejection leaves the day failed.
 *  - A rejected report counts only if re-reported before the deadline.
 *  - Shared "any one of you" tasks done on time by a sibling are neutral.
 *  - Days still in progress (something not yet due) neither count nor break.
 *  - A held shield ("Tarcza", below) turns a failed day into a neutral one.
 *  - A day covered by a pause ("Pauza", illness or a trip) is neutral as a
 *    whole: it neither extends nor breaks the streak ("seria czeka"), even
 *    when the tasks the child had already done that day stay on it.
 *  - A task added at or after its due instant (a parent adding a task today
 *    on a past day) never breaks a streak: done on time (a parent's
 *    "Zrobione" vouches the due instant) it counts, otherwise it is neutral.
 */
import type { LocalDate } from './date.js';
import { addedAfterDue, type CompletionRecord } from './status.js';

export interface StreakOccurrence {
  date: LocalDate;
  /** Instant the occurrence becomes overdue (see dueInstant). */
  due: number;
  sharedMode: 'each' | 'any';
  /** Cancelled occurrences are ignored. */
  cancelled?: boolean;
  /**
   * The day is covered by a pause for this child: the whole day is neutral
   * (set on every occurrence of that day; one is enough).
   */
  paused?: boolean;
  /** This child's completions. */
  own: readonly CompletionRecord[];
  /** Siblings' completions (only relevant for "any" tasks). */
  others?: readonly CompletionRecord[];
  /** When the task was created; at/after `due` the occurrence can't fail. */
  addedAt?: number;
  /** lateGraceEnd of the occurrence (05:00 next morning). Reports after `due` but before it wait for the parent. */
  graceEnd?: number;
}

export type DayResult = 'complete' | 'failed' | 'pending' | 'empty';

export interface StreakOptions {
  now: number;
  /**
   * Strict mode counts only approved completions. Used when awarding streak
   * packs, so a reward is never handed out for work that may still be rejected.
   * Display mode also counts reports still waiting for review.
   */
  strict?: boolean;
}

function onTime(c: CompletionRecord, due: number, strict: boolean): boolean {
  if (c.reportedAt > due) return false;
  return c.status === 'approved' || (!strict && c.status === 'reported');
}

/** Same as onTime but pending reports count as "might still succeed". */
function maybeOnTime(c: CompletionRecord, due: number): boolean {
  return c.reportedAt <= due && (c.status === 'approved' || c.status === 'reported');
}

/** A report after the due time but within the grace (lateGraceEnd), waiting for review. */
function sameDayLate(c: CompletionRecord, o: StreakOccurrence): boolean {
  return c.status === 'reported' && c.reportedAt > o.due && o.graceEnd !== undefined && c.reportedAt < o.graceEnd;
}

type OccResult = 'ok' | 'failed' | 'pending' | 'neutral';

function occurrenceResult(o: StreakOccurrence, opts: StreakOptions): OccResult {
  if (o.cancelled) return 'neutral';
  const strict = opts.strict ?? false;
  if (o.own.some((c) => onTime(c, o.due, strict))) return 'ok';
  if (o.sharedMode === 'any' && (o.others ?? []).some((c) => onTime(c, o.due, strict))) return 'neutral';
  // In strict mode an on-time report awaiting review is undecided, not failed.
  if (strict) {
    if (o.own.some((c) => maybeOnTime(c, o.due))) return 'pending';
    if (o.sharedMode === 'any' && (o.others ?? []).some((c) => maybeOnTime(c, o.due))) return 'pending';
  }
  // Late but the same day and waiting for review: the parent decides.
  if (o.graceEnd !== undefined && o.own.some((c) => sameDayLate(c, o))) return 'pending';
  // Added after its deadline: nobody could have done it on time.
  if (addedAfterDue(o.addedAt, o.due)) return 'neutral';
  return opts.now >= o.due ? 'failed' : 'pending';
}

export function dayResults(occurrences: readonly StreakOccurrence[], opts: StreakOptions): Map<LocalDate, DayResult> {
  const byDay = new Map<LocalDate, OccResult[]>();
  for (const o of occurrences) {
    const list = byDay.get(o.date) ?? [];
    list.push(occurrenceResult(o, opts));
    byDay.set(o.date, list);
  }
  const paused = new Set(occurrences.filter((o) => o.paused).map((o) => o.date));
  const out = new Map<LocalDate, DayResult>();
  for (const [date, results] of byDay) {
    const relevant = results.filter((r) => r !== 'neutral');
    let day: DayResult;
    if (relevant.length === 0 || paused.has(date)) day = 'empty';
    else if (relevant.includes('failed')) day = 'failed';
    else if (relevant.includes('pending')) day = 'pending';
    else day = 'complete';
    out.set(date, day);
  }
  return out;
}

/**
 * Streak hint for the child ("Dzisiaj zostały 2 zadania, a seria urośnie"):
 * how many of `today`'s tasks are still open while the day can still become
 * complete. 0 when today has no tasks, everything is done (or reported), or
 * the day has already failed (then finishing the rest won't grow the streak).
 * Display mode: a report waiting for review counts as done.
 */
export function tasksLeftToday(occurrences: readonly StreakOccurrence[], today: LocalDate, now: number): number {
  const todays = occurrences.filter((o) => o.date === today);
  // A paused day can't grow the streak: nothing is "left" for it.
  if (todays.some((o) => o.paused)) return 0;
  if (todays.some((o) => occurrenceResult(o, { now }) === 'failed')) return 0;
  // A late report waiting for the parent is pending too, but nothing is left to do.
  return todays.filter((o) => occurrenceResult(o, { now }) === 'pending' && !o.own.some((c) => c.status === 'reported')).length;
}

/**
 * "Tarcza" (streak shield). Earned by keeping the streak going, used up
 * automatically on a failed day so the streak survives it.
 *
 * Rules (decided by the parent):
 *  - 1 shield for every SHIELD_EVERY complete days, at most SHIELD_MAX held.
 *  - Progress counts complete days since the last earn or use, so a shield
 *    has to be earned again in full after it is used: 2 days on / 1 day off
 *    can never chain shields. A broken streak (failed day, no shield) also
 *    resets progress. At the cap, progress stays at 0 (nothing to earn).
 *  - A shield protects only the streak. The overdue task stays overdue and
 *    points do not change; this module only decides whether the streak lives.
 *  - A shielded day is NOT a complete day: it keeps the streak alive but
 *    does not add to its length, so it never moves the child closer to a
 *    streak pack (7/14/30...). Packs follow `current`, which counts complete
 *    days only, so no pack is ever handed out for a shielded day.
 *  - Empty (also paused) and pending days never consume (or earn) a shield.
 *  - Computed from history like the streak itself; nothing is stored.
 *
 * Strict vs display mode: shields are computed per mode from that mode's
 * day results. Strict mode has the same failed days and only fewer complete
 * days (unapproved reports are pending), so it never holds more shields than
 * display mode. Approving a pending day can only add shields at every later
 * point (the shield state is monotone in complete days), so a strict streak
 * never gets broken by an approval and its start only moves earlier, which
 * newStreakAwards already handles.
 */
export const SHIELD_EVERY = 7;
export const SHIELD_MAX = 2;

export interface ShieldState {
  /** Shields held now, 0..SHIELD_MAX. */
  held: number;
  /** Complete days towards the next shield, 0..SHIELD_EVERY-1 (0 at the cap). */
  progress: number;
  /** Days a shield saved the streak, oldest first. */
  used: LocalDate[];
}

export interface StreakSummary {
  /** Complete days in the current streak (shielded days are not counted). */
  current: number;
  /** First day of the current streak, or null when it is 0. */
  currentStart: LocalDate | null;
  longest: number;
  shields: ShieldState;
}

export function computeStreak(occurrences: readonly StreakOccurrence[], opts: StreakOptions): StreakSummary {
  const days = dayResults(occurrences, opts);
  const dates = [...days.keys()].sort();

  let run = 0;
  let runStart: LocalDate | null = null;
  let longest = 0;
  let held = 0;
  let progress = 0;
  const used: LocalDate[] = [];
  for (const d of dates) {
    const r = days.get(d)!;
    if (r === 'complete') {
      if (run === 0) runStart = d;
      longest = Math.max(longest, ++run);
      if (held < SHIELD_MAX && ++progress >= SHIELD_EVERY) {
        held++;
        progress = 0;
      }
    } else if (r === 'failed') {
      progress = 0;
      if (held > 0) {
        held--;
        used.push(d);
      } else {
        run = 0;
        runStart = null;
      }
    }
    // 'empty' and 'pending' days change nothing.
  }
  return { current: run, currentStart: runStart, longest, shields: { held, progress, used } };
}

// ---------------------------------------------------------------------------
// Streak packs: 7 and 14 days (guaranteed rare), 30 and every further 30
// (guaranteed legendary).
// ---------------------------------------------------------------------------

export type GuaranteedRarity = 'rare' | 'legendary';

export function streakThresholdsUpTo(length: number): number[] {
  const out: number[] = [];
  if (length >= 7) out.push(7);
  if (length >= 14) out.push(14);
  for (let t = 30; t <= length; t += 30) out.push(t);
  return out;
}

export function guaranteedRarityFor(threshold: number): GuaranteedRarity {
  return threshold >= 30 ? 'legendary' : 'rare';
}

export interface AwardedThreshold {
  threshold: number;
  streakStart: LocalDate;
}

/**
 * Thresholds the current streak has reached that were not yet rewarded during
 * this streak. A streak's start can move earlier when an older pending day is
 * approved later, so an award counts for the streak if it was recorded with a
 * start date inside it.
 */
export function newStreakAwards(
  summary: Pick<StreakSummary, 'current' | 'currentStart'>,
  today: LocalDate,
  awarded: readonly AwardedThreshold[],
): number[] {
  if (!summary.currentStart || summary.current === 0) return [];
  const start = summary.currentStart;
  return streakThresholdsUpTo(summary.current).filter(
    (t) => !awarded.some((a) => a.threshold === t && a.streakStart >= start && a.streakStart <= today),
  );
}
