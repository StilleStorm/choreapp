/**
 * Notifications. Every notification goes through the outbox:
 *  - outside quiet hours it is delivered right away,
 *  - inside quiet hours it waits until they end, and everything that waited
 *    for a member is sent as one summary notification in the morning.
 * The cron delivers whatever is due.
 *
 * Texts are in the recipient's language (member.locale; kana spelling for a
 * Japanese child who reads kana or furigana, see `readerLocaleSql`): a
 * notification is rendered when it is queued, the overnight summary when it is sent.
 */
import { isQuietAt, quietEndsAt } from '@choreapp/core';
import type { DropResultDto } from '@choreapp/shared';
import type { Env } from '../env.js';
import { newId } from '../lib/crypto.js';
import { all, allIn, first, placeholders, run } from '../lib/db.js';
import { readerLocaleSql, translator, tr, type Translator } from '../lib/i18n.js';
import type { FamilyRow } from '../lib/rows.js';
import type { PendingCompletion } from './approval.js';
import { sendPush, type PushMessage } from './fcm.js';

export type NotificationType = 'task_new' | 'reminder' | 'report' | 'approved' | 'rejected' | 'reward' | 'bonus';

export interface Notification {
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, string>;
}

interface OutboxRow {
  id: string;
  member_id: string;
  type: string;
  title: string;
  body: string;
  data: string | null;
  created_at: number;
  deliver_after: number;
}

/** Who gets a notification, with the language to write it in (`readerLocaleSql`). */
export interface Recipient {
  id: string;
  locale: string;
}

async function queue(env: Env, family: FamilyRow, items: { memberId: string; n: Notification }[], now: number): Promise<void> {
  if (items.length === 0) return;
  const deliverAfter = quietEndsAt(now, family.timezone, family.quiet_from, family.quiet_to);
  await env.DB.batch(
    items.map(({ memberId, n }) =>
      env.DB.prepare(
        'INSERT INTO notification_outbox (id, member_id, type, title, body, data, created_at, deliver_after) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      ).bind(newId(), memberId, n.type, n.title, n.body, n.data ? JSON.stringify(n.data) : null, now, deliverAfter),
    ),
  );
  if (!isQuietAt(now, family.timezone, family.quiet_from, family.quiet_to)) {
    await deliverDue(
      env,
      now,
      items.map((i) => i.memberId),
    );
  }
}

/** Queues a ready-made notification (same text for everyone). */
export async function enqueue(env: Env, family: FamilyRow, memberIds: string[], n: Notification, now = Date.now()): Promise<void> {
  await queue(
    env,
    family,
    memberIds.map((memberId) => ({ memberId, n })),
    now,
  );
}

/** Queues a notification written for each recipient in their own language. */
async function enqueueFor(env: Env, family: FamilyRow, to: Recipient[], write: (t: Translator) => Notification, now: number): Promise<void> {
  await queue(
    env,
    family,
    to.map((r) => ({ memberId: r.id, n: write(translator(r.locale)) })),
    now,
  );
}

/**
 * Quiet hours changed (shortened or switched off): held notifications follow the
 * new window, so the next cron run sends whatever is no longer quiet.
 */
export async function rescheduleHeld(env: Env, family: FamilyRow, now = Date.now()): Promise<void> {
  await run(
    env.DB,
    `UPDATE notification_outbox SET deliver_after = ?
      WHERE sent_at IS NULL AND deliver_after > ? AND member_id IN (SELECT id FROM member WHERE family_id = ?)`,
    quietEndsAt(now, family.timezone, family.quiet_from, family.quiet_to),
    now,
    family.id,
  );
}

/** One message per member: the notification itself, or a summary of what waited overnight. */
export function composeForMember(rows: OutboxRow[], locale = 'pl'): PushMessage {
  if (rows.length === 1 && rows[0]!.deliver_after === rows[0]!.created_at) {
    const r = rows[0]!;
    return { title: r.title, body: r.body, data: { type: r.type, ...(r.data ? JSON.parse(r.data) : {}) } };
  }
  const titles = rows.map((r) => r.title);
  const shown = titles.slice(0, 3).join(' · ');
  return {
    title: tr(locale, 'notify.digest_title', { count: rows.length }),
    body: titles.length > 3 ? tr(locale, 'notify.digest_body_more', { titles: shown }) : shown,
    data: { type: 'digest' },
    tag: 'digest',
  };
}

/** Rows the cron delivers per run; the rest goes out on the next run. */
export const DELIVER_BATCH = 500;

/** Delivers due outbox rows (optionally only for some members). */
export async function deliverDue(env: Env, now = Date.now(), memberIds?: string[]): Promise<number> {
  const rows = memberIds
    ? await allIn<OutboxRow>(
        env.DB,
        (ph) => `SELECT * FROM notification_outbox WHERE member_id IN (${ph}) AND sent_at IS NULL AND deliver_after <= ? ORDER BY created_at`,
        memberIds,
        now,
      )
    : await all<OutboxRow>(
        env.DB,
        'SELECT * FROM notification_outbox WHERE sent_at IS NULL AND deliver_after <= ? ORDER BY created_at LIMIT ?',
        now,
        DELIVER_BATCH,
      );
  if (rows.length === 0) return 0;

  const byMember = new Map<string, OutboxRow[]>();
  for (const r of rows) byMember.set(r.member_id, [...(byMember.get(r.member_id) ?? []), r]);

  // Mark first so an overlapping cron run can't send twice.
  const ids = rows.map((r) => r.id);
  for (let i = 0; i < ids.length; i += 90) {
    const chunk = ids.slice(i, i + 90);
    await run(env.DB, `UPDATE notification_outbox SET sent_at = ? WHERE sent_at IS NULL AND id IN (${placeholders(chunk.length)})`, now, ...chunk);
  }

  const devices = await allIn<{ member_id: string; push_token: string; locale: string }>(
    env.DB,
    // Every logged-in device of the member; a token whose session has ended gets nothing.
    // The member's language comes along for the summary text.
    (ph) =>
      `SELECT d.member_id, d.push_token, ${readerLocaleSql('m')} AS locale FROM device d JOIN member m ON m.id = d.member_id LEFT JOIN session s ON s.id = d.session_id
        WHERE d.member_id IN (${ph}) AND (d.session_id IS NULL OR (s.revoked_at IS NULL AND s.kind = 'device'))`,
    [...byMember.keys()],
  );
  let sent = 0;
  for (const [memberId, memberRows] of byMember) {
    const own = devices.filter((d) => d.member_id === memberId);
    const tokens = own.map((d) => d.push_token);
    if (tokens.length === 0) continue;
    const results = await sendPush(env, tokens, composeForMember(memberRows, own[0]!.locale), now);
    const invalid = [...results].filter(([, r]) => r === 'invalid_token').map(([t]) => t);
    if (invalid.length > 0) await run(env.DB, `DELETE FROM device WHERE push_token IN (${placeholders(invalid.length)})`, ...invalid);
    sent += [...results.values()].filter((r) => r === 'ok').length;
  }
  return sent;
}

async function parents(env: Env, familyId: string): Promise<Recipient[]> {
  return all<Recipient>(env.DB, "SELECT id, locale FROM member WHERE family_id = ? AND role = 'parent' AND removed_at IS NULL", familyId);
}

async function members(env: Env, ids: string[]): Promise<Recipient[]> {
  return allIn<Recipient>(env.DB, (ph) => `SELECT id, ${readerLocaleSql()} AS locale FROM member WHERE id IN (${ph})`, ids);
}

async function memberName(env: Env, id: string): Promise<string> {
  return (await first<{ name: string }>(env.DB, 'SELECT name FROM member WHERE id = ?', id))?.name ?? '';
}

// ---------------------------------------------------------------------------
// The events from the spec
// ---------------------------------------------------------------------------

export async function notifyNewTask(env: Env, family: FamilyRow, childIds: string[], title: string, now = Date.now()): Promise<void> {
  await enqueueFor(
    env,
    family,
    await members(env, childIds),
    (t) => ({ type: 'task_new', title: t('notify.task_new_title'), body: title, data: { screen: 'today' } }),
    now,
  );
}

export async function notifyParentsOfReport(env: Env, family: FamilyRow, childId: string, title: string, completionId: string, now = Date.now()): Promise<void> {
  const name = await memberName(env, childId);
  await enqueueFor(
    env,
    family,
    await parents(env, family.id),
    (t) => ({
      type: 'report',
      title: t('notify.report_title', { name }),
      body: t('notify.report_body', { title }),
      data: { screen: 'approvals', completionId },
    }),
    now,
  );
}

export async function notifyReviewed(
  env: Env,
  family: FamilyRow,
  c: PendingCompletion,
  approved: boolean,
  comment: string | null,
  drop: DropResultDto | null,
  now = Date.now(),
): Promise<void> {
  await enqueueFor(
    env,
    family,
    [{ id: c.member_id, locale: c.locale }],
    (t) =>
      approved
        ? {
            type: 'approved',
            title: t('notify.approved_title', { points: c.points }),
            // The adult's praise ("Zatwierdź wszystkie") says the most; stickers still open the collection.
            body: comment
              ? t('notify.approved_body_praise', { title: c.title, praise: comment })
              : drop && (drop.items.length > 0 || drop.streakPack)
                ? t('notify.approved_body_new_sticker', { title: c.title })
                : c.title,
            data: { screen: drop && drop.items.length > 0 ? 'collection' : 'points' },
          }
        : {
            type: 'rejected',
            title: t('notify.rejected_title', { title: c.title }),
            body: comment ?? t('notify.rejected_body_default'),
            data: { screen: 'today' },
          },
    now,
  );
}

export async function notifyRewardChosen(env: Env, family: FamilyRow, childId: string, reward: string, cost: number, now = Date.now()): Promise<void> {
  const name = await memberName(env, childId);
  await enqueueFor(
    env,
    family,
    await parents(env, family.id),
    (t) => ({ type: 'reward', title: t('notify.reward_title', { name }), body: t('notify.reward_body', { reward, cost }), data: { screen: 'rewards' } }),
    now,
  );
}

export async function notifyBonus(env: Env, family: FamilyRow, childId: string, amount: number, reason: string, now = Date.now()): Promise<void> {
  await enqueueFor(
    env,
    family,
    await members(env, [childId]),
    (t) => ({ type: 'bonus', title: t('notify.bonus_title', { amount }), body: t('notify.bonus_body', { reason }), data: { screen: 'points' } }),
    now,
  );
}

export async function notifyReminder(env: Env, family: FamilyRow, child: Recipient, left: number, now = Date.now()): Promise<void> {
  await enqueueFor(
    env,
    family,
    [child],
    (t) => ({ type: 'reminder', title: t('notify.reminder_title'), body: t('notify.reminder_body', { count: left }), data: { screen: 'today' } }),
    now,
  );
}
