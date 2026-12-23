/**
 * Points, streaks and statistics for one child. Everything is derived from
 * the ledger and from completions; nothing here is stored.
 */
import {
  addDays,
  addedAfterDue,
  computeStreak,
  dueInstant,
  guaranteedRarityFor,
  lateGraceEnd,
  latestCompletion,
  localDateAt,
  SHIELD_EVERY,
  SHIELD_MAX,
  type CompletionRecord,
  type LocalDate,
  type StreakOccurrence,
  type StreakSummary,
} from '@choreapp/core';
import type { HistoryEntryDto, LedgerEntryDto, StreakDto } from '@choreapp/shared';
import { all, allIn, first } from '../lib/db.js';
import { KANA_LOCALE, translator } from '../lib/i18n.js';
import { catalogName, loadCatalogNames } from './catalogNames.js';
import type { FamilyRow } from '../lib/rows.js';

interface MemberOccRow {
  occurrence_id: string;
  date: string;
  due_time: string | null;
  shared_mode: 'each' | 'any';
  cancelled_at: number | null;
  title: string;
  icon: string;
  points: number;
  /** task.created_at: a task added after an occurrence's due instant never counts against the child. */
  created_at: number;
}

interface ComplRow {
  occurrence_id: string;
  member_id: string;
  status: CompletionRecord['status'];
  reported_at: number;
  reviewed_at: number | null;
  /** Points the approval gave ("Zalicz za mniej" can give fewer), null if none. */
  awarded: number | null;
}

export interface MemberHistory {
  occurrences: (MemberOccRow & { due: number; graceEnd: number; own: ComplRow[]; others: ComplRow[]; paused: boolean })[];
}

/** The child's occurrences up to today (most recent `days` days), with completions. */
export async function loadHistory(db: D1Database, family: FamilyRow, memberId: string, today: LocalDate, days = 400): Promise<MemberHistory> {
  const occs = await all<MemberOccRow>(
    db,
    `SELECT o.id AS occurrence_id, o.date, t.due_time, t.shared_mode, o.cancelled_at, t.title, t.icon, t.points, t.created_at
       FROM occurrence o
       JOIN task t ON t.id = o.task_id
       JOIN task_assignee ta ON ta.task_id = t.id AND ta.member_id = ?
      WHERE t.family_id = ? AND o.date BETWEEN ? AND ?
        AND NOT EXISTS (SELECT 1 FROM occurrence_skip s WHERE s.occurrence_id = o.id AND s.member_id = ta.member_id)
      ORDER BY o.date`,
    memberId,
    family.id,
    addDays(today, -days),
    today,
  );
  const completions = await allIn<ComplRow>(
    db,
    (ph) => `SELECT occurrence_id, member_id, status, reported_at, reviewed_at,
              (SELECT SUM(l.amount) FROM points_ledger l WHERE l.completion_id = completion.id AND l.reason = 'task') AS awarded
         FROM completion WHERE occurrence_id IN (${ph})`,
    occs.map((o) => o.occurrence_id),
  );
  const byOcc = new Map<string, ComplRow[]>();
  for (const c of completions) byOcc.set(c.occurrence_id, [...(byOcc.get(c.occurrence_id) ?? []), c]);
  // Days under a pause ("Pauza") are neutral for the streak, also the tasks
  // done that day before the pause began, which stay on it.
  const pauses = occs.length
    ? await all<{ start_date: string; end_date: string }>(
        db,
        'SELECT start_date, end_date FROM pause WHERE member_id = ? AND cancelled_at IS NULL AND start_date <= ? AND end_date >= ?',
        memberId,
        today,
        addDays(today, -days),
      )
    : [];
  const paused = (date: string) => pauses.some((p) => p.start_date <= date && date <= p.end_date);
  return {
    occurrences: occs.map((o) => {
      const cs = byOcc.get(o.occurrence_id) ?? [];
      return {
        ...o,
        due: dueInstant(o.date, o.due_time, family.timezone),
        graceEnd: lateGraceEnd(o.date, family.timezone),
        own: cs.filter((c) => c.member_id === memberId),
        others: cs.filter((c) => c.member_id !== memberId),
        paused: paused(o.date),
      };
    }),
  };
}

function toRecord(c: ComplRow): CompletionRecord {
  return { memberId: c.member_id, status: c.status, reportedAt: c.reported_at, reviewedAt: c.reviewed_at };
}

export function streakOccurrences(h: MemberHistory): StreakOccurrence[] {
  return h.occurrences.map((o) => ({
    date: o.date,
    due: o.due,
    sharedMode: o.shared_mode,
    cancelled: o.cancelled_at !== null,
    paused: o.paused,
    own: o.own.map(toRecord),
    others: o.others.map(toRecord),
    addedAt: o.created_at,
    graceEnd: o.graceEnd,
  }));
}

export function nextPack(current: number): StreakDto['nextPack'] {
  const threshold = current < 7 ? 7 : current < 14 ? 14 : Math.floor(current / 30) * 30 + 30;
  return { threshold, daysLeft: threshold - current, rarity: guaranteedRarityFor(threshold) };
}

export function streakDto(s: StreakSummary): StreakDto {
  return {
    current: s.current,
    longest: s.longest,
    nextPack: nextPack(s.current),
    shields: {
      held: s.shields.held,
      max: SHIELD_MAX,
      progress: s.shields.progress,
      every: SHIELD_EVERY,
      used: s.shields.used.slice(-10).reverse(),
    },
  };
}

export async function memberStreak(db: D1Database, family: FamilyRow, memberId: string, now: number, strict = false): Promise<StreakSummary> {
  const today = localDateAt(now, family.timezone);
  return computeStreak(streakOccurrences(await loadHistory(db, family, memberId, today)), { now, strict });
}

export async function balances(db: D1Database, memberId: string): Promise<{ balance: number; earned: number; spent: number }> {
  const r = await first<{ balance: number; earned: number; spent: number }>(
    db,
    `SELECT COALESCE(SUM(amount), 0) AS balance,
            COALESCE(SUM(CASE WHEN reason IN ('task', 'drop_fallback', 'streak_fallback', 'bonus', 'piggy_bonus') THEN amount ELSE 0 END), 0) AS earned,
            COALESCE(-SUM(CASE WHEN reason IN ('shop', 'reward', 'reward_refund') THEN amount ELSE 0 END), 0) AS spent
       FROM points_ledger WHERE member_id = ?`,
    memberId,
  );
  return r ?? { balance: 0, earned: 0, spent: 0 };
}

export async function ledger(db: D1Database, memberId: string, locale: string, limit = 50): Promise<LedgerEntryDto[]> {
  const rows = await all<{
    id: string;
    amount: number;
    reason: string;
    created_at: number;
    note: string | null;
    task_title: string | null;
    reward_name: string | null;
    item_name: string | null;
    item_id: string | null;
  }>(
    db,
    `SELECT l.id, l.amount, l.reason, l.created_at, l.note,
            t.title AS task_title, rw.name AS reward_name, i.name AS item_name, i.id AS item_id
       FROM points_ledger l
       LEFT JOIN completion c ON c.id = l.completion_id
       LEFT JOIN occurrence o ON o.id = c.occurrence_id
       LEFT JOIN task t ON t.id = o.task_id
       LEFT JOIN redemption r ON r.id = l.redemption_id
       LEFT JOIN reward rw ON rw.id = r.reward_id
       LEFT JOIN member_item mi ON mi.id = l.member_item_id
       LEFT JOIN item i ON i.id = mi.item_id
      WHERE l.member_id = ?
      ORDER BY l.created_at DESC, l.rowid DESC
      LIMIT ?`,
    memberId,
    limit,
  );
  // Bought built-in items are named in the reader's language.
  const names = rows.some((r) => r.item_id) ? await loadCatalogNames(db, locale) : null;
  return rows.map((r) =>
    ledgerEntry(
      r.item_id ? { ...r, item_name: catalogName(names, `item.${r.item_id}`, r.item_name ?? ''), item_name_kana: names?.kana[`item.${r.item_id}`] } : r,
      locale,
    ),
  );
}

type LedgerRow = {
  id: string;
  amount: number;
  reason: string;
  created_at: number;
  note: string | null;
  task_title?: string | null;
  reward_name?: string | null;
  item_name?: string | null;
  /** Japanese: the bought item's name in kana, when the catalogue has it. */
  item_name_kana?: string;
};

/**
 * `label` is in the language of whoever reads the ledger; names and reasons stay as the family wrote them.
 * Japanese: `labelKana` is the same label in kana (the app shows it to a child who reads kana, or
 * puts it above the kanji), left out when the two are the same.
 */
export function ledgerEntry(r: LedgerRow, locale: string): LedgerEntryDto {
  const label = ledgerLabel(r, locale);
  const kana = locale === 'ja' ? ledgerLabel(r.item_name_kana ? { ...r, item_name: r.item_name_kana } : r, KANA_LOCALE) : label;
  return {
    id: r.id,
    amount: r.amount,
    reason: r.reason,
    createdAt: r.created_at,
    ...(r.reason === 'bonus' ? { note: r.note } : {}),
    label,
    ...(kana !== label ? { labelKana: kana } : {}),
  };
}

function ledgerLabel(r: LedgerRow, locale: string): string {
  const t = translator(locale);
  return (
      r.reason === 'bonus'
        ? t('api_label.ledger_bonus', { note: r.note ?? '' })
        : r.reason === 'task'
          ? (r.task_title ?? t('api_label.ledger_task_fallback'))
          : r.reason === 'drop_fallback'
            ? t('api_label.ledger_drop_fallback')
            : r.reason === 'streak_fallback'
              ? t('api_label.ledger_streak_fallback')
              : r.reason === 'shop'
                ? t('api_label.ledger_shop', { item: r.item_name ?? t('api_label.ledger_shop_item_fallback') })
                : r.reason === 'reward'
                  ? t('api_label.ledger_reward', { reward: r.reward_name ?? '' })
                  : r.reason === 'piggy_in'
                    ? t('api_label.ledger_piggy_in')
                    : r.reason === 'piggy_out'
                      ? t('api_label.ledger_piggy_out')
                      : r.reason === 'piggy_bonus'
                        ? t('api_label.ledger_piggy_bonus')
                        : t('api_label.ledger_refund', { reward: r.reward_name ?? '' })
  );
}

/** Last `days` days of tasks for the parent's history view, newest first. */
export function historyEntries(h: MemberHistory, today: LocalDate, now: number, days = 30): HistoryEntryDto[] {
  const from = addDays(today, -days);
  const out: HistoryEntryDto[] = [];
  for (const o of h.occurrences) {
    if (o.date < from || o.cancelled_at !== null) continue;
    const latest = latestCompletion(o.own.map(toRecord));
    const siblingDone = o.shared_mode === 'any' && o.others.some((c) => c.status === 'approved');
    let status: HistoryEntryDto['status'];
    if (latest?.status === 'approved') status = 'approved';
    else if (latest?.status === 'reported') status = 'reported';
    else if (siblingDone || latest?.status === 'closed') status = 'closed';
    else if (latest?.status === 'rejected') status = 'rejected';
    else if (now >= o.due) status = 'missed';
    else continue; // still open today: not history yet
    out.push({
      date: o.date,
      title: o.title,
      icon: o.icon,
      status,
      points: status === 'approved' ? (o.own.find((c) => c.status === 'approved')?.awarded ?? o.points) : 0,
      late: !!latest && latest.reportedAt > o.due && !addedAfterDue(o.created_at, o.due),
      at: latest?.reportedAt ?? null,
    });
  }
  return out.reverse();
}

/** Share of due tasks done on time over the last `days` full days. */
export function onTimeRate(h: MemberHistory, today: LocalDate, days = 30): { rate: number | null; approved: number } {
  const from = addDays(today, -days);
  let due = 0;
  let onTime = 0;
  let approved = 0;
  for (const o of h.occurrences) {
    if (o.date < from || o.date >= today || o.cancelled_at !== null) continue;
    if (o.own.some((c) => c.status === 'approved')) approved++;
    const mine = o.own.some((c) => c.status === 'approved' && c.reported_at <= o.due);
    const sibling = o.shared_mode === 'any' && o.others.some((c) => c.status === 'approved' && c.reported_at <= o.due);
    if (sibling && !mine) continue;
    // Added after its deadline and not done on time: not the child's to miss.
    if (!mine && addedAfterDue(o.created_at, o.due)) continue;
    due++;
    if (mine) onTime++;
  }
  return { rate: due === 0 ? null : onTime / due, approved };
}
