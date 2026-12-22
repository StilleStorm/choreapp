/** Reporting "Zrobiłem", the approvals queue, approve and reject. */
import { addedAfterDue, childState, dueInstant, lateGraceEnd, localDateAt, type CompletionRecord } from '@choreapp/core';
import {
  approveAllBody,
  approveBody,
  parentCompleteBody,
  rejectBody,
  reportBody,
  type ApprovalDto,
  type ApproveAllItemDto,
  type ApproveAllResultDto,
  type ApproveResultDto,
  type DropResultDto,
  type ParentCompleteResultDto,
} from '@choreapp/shared';
import { Hono } from 'hono';
import type { AppBindings } from '../env.js';
import { requireChild, requireParent } from '../lib/auth.js';
import { newId } from '../lib/crypto.js';
import { all, allIn, first, isUniqueViolation, run } from '../lib/db.js';
import { ApiError, background, body, notFound } from '../lib/http.js';
import { loadFamily } from '../lib/rows.js';
import type { CompletionRow } from '../services/agenda.js';
import { approve, isLateReport, loadPendingCompletion, moveToToday, moveToTodayFuture, type PendingCompletion } from '../services/approval.js';
import { plMessage } from '../lib/i18n.js';
import { localizeDrop } from '../services/catalogNames.js';
import { notifyParentsOfReport, notifyReviewed } from '../services/notify.js';

/** How far back an offline-queued report may claim to have been made. */
const MAX_OFFLINE_MS = 48 * 3_600_000;

export const reviews = new Hono<AppBindings>()
  .post('/occurrences/:id/report', requireChild, async (c) => {
    const b = await body(c, reportBody);
    const { familyId, memberId } = c.get('auth');

    // Retried request from the offline queue: answer with the original result.
    const existing = await first<{ id: string; status: string }>(c.env.DB, 'SELECT id, status FROM completion WHERE client_op_id = ?', b.clientOpId);
    if (existing) return c.json({ completionId: existing.id, status: existing.status });

    const occ = await first<{ id: string; date: string; due_time: string | null; shared_mode: 'each' | 'any'; title: string }>(
      c.env.DB,
      `SELECT o.id, o.date, t.due_time, t.shared_mode, t.title FROM occurrence o JOIN task t ON t.id = o.task_id
        WHERE o.id = ? AND t.family_id = ? AND o.cancelled_at IS NULL AND t.archived_at IS NULL`,
      c.req.param('id'),
      familyId,
    );
    if (!occ) throw notFound('occurrence_not_found');
    const assigned = await first(
      c.env.DB,
      `SELECT 1 FROM task_assignee ta JOIN occurrence o ON o.task_id = ta.task_id WHERE o.id = ? AND ta.member_id = ?
          AND NOT EXISTS (SELECT 1 FROM occurrence_skip s WHERE s.occurrence_id = o.id AND s.member_id = ta.member_id)`,
      occ.id,
      memberId,
    );
    if (!assigned) throw new ApiError(403, 'not_assigned');

    const family = await loadFamily(c.env, familyId);
    const now = Date.now();
    const reportedAt = b.reportedAt && b.reportedAt <= now && b.reportedAt >= now - MAX_OFFLINE_MS ? b.reportedAt : now;

    const rows = await all<CompletionRow>(c.env.DB, 'SELECT * FROM completion WHERE occurrence_id = ?', occ.id);
    const own: CompletionRecord[] = rows
      .filter((r) => r.member_id === memberId)
      .map((r) => ({ memberId: r.member_id, status: r.status, reportedAt: r.reported_at, reviewedAt: r.reviewed_at, comment: r.comment }));
    const closedBySibling = occ.shared_mode === 'any' && rows.some((r) => r.member_id !== memberId && r.status === 'approved');
    const state = childState({ date: occ.date, dueTime: occ.due_time, tz: family.timezone, now: reportedAt, own, closedBySibling });
    if (state.state === 'upcoming') throw new ApiError(409, 'future_task');
    if (state.state === 'reported') throw new ApiError(409, 'already_reported');
    if (state.state === 'approved' || state.state === 'closed') throw new ApiError(409, 'already_done');

    const id = newId();
    try {
      await run(
        c.env.DB,
        "INSERT INTO completion (id, occurrence_id, member_id, status, reported_at, client_op_id) VALUES (?, ?, ?, 'reported', ?, ?)",
        id,
        occ.id,
        memberId,
        reportedAt,
        b.clientOpId,
      );
    } catch (e) {
      if (isUniqueViolation(e)) {
        const again = await first<{ id: string; status: string }>(c.env.DB, 'SELECT id, status FROM completion WHERE client_op_id = ?', b.clientOpId);
        if (again) return c.json({ completionId: again.id, status: again.status });
      }
      throw e;
    }
    await background(c, notifyParentsOfReport(c.env, family, memberId, occ.title, id, now));
    return c.json({ completionId: id, status: 'reported' }, 201);
  })

  /**
   * "Zrobione" from the parent's occurrence sheet: the parent ticks the task off
   * for a child (with or without a phone). The completion is created and then
   * approved through the same path as a normal approve, so points, stickers,
   * streaks and the child's notification behave the same. A report already
   * waiting for review is simply approved.
   *
   * The parent vouches that the child did it, so it counts on time: the
   * completion's report time is capped at the occurrence's due instant.
   *
   * Only today's tasks, and yesterday's until 05:00 (lateGraceEnd). An older
   * day or a future one has to be moved to today first ("Przenieś na dziś",
   * PATCH /occurrences/:id), then the original day counts as if the task
   * never existed. A report waiting for review is approved like any other
   * (on time stays on time, late within the grace counts on time, later
   * needs the move).
   */
  .post('/occurrences/:id/complete', requireParent, async (c) => {
    const b = await body(c, parentCompleteBody);
    const { familyId, memberId: parentId } = c.get('auth');

    const occ = await first<{ id: string; date: string; due_time: string | null; shared_mode: 'each' | 'any' }>(
      c.env.DB,
      `SELECT o.id, o.date, t.due_time, t.shared_mode FROM occurrence o JOIN task t ON t.id = o.task_id
        WHERE o.id = ? AND t.family_id = ? AND o.cancelled_at IS NULL AND t.archived_at IS NULL`,
      c.req.param('id'),
      familyId,
    );
    if (!occ) throw notFound('occurrence_not_found');

    // Retry or double tap with the same key: answer with the earlier result.
    const existing = await first<{ id: string; status: string; occurrence_id: string }>(
      c.env.DB,
      'SELECT id, status, occurrence_id FROM completion WHERE client_op_id = ?',
      b.clientOpId,
    );
    if (existing) {
      if (existing.occurrence_id !== occ.id || existing.status !== 'approved') throw new ApiError(409, 'already_done');
      const dto: ParentCompleteResultDto = { completionId: existing.id, status: 'approved', drop: null };
      return c.json(dto);
    }

    const assigned = await first(
      c.env.DB,
      `SELECT 1 FROM task_assignee ta JOIN occurrence o ON o.task_id = ta.task_id JOIN member m ON m.id = ta.member_id
        WHERE o.id = ? AND ta.member_id = ? AND m.role = 'child' AND m.removed_at IS NULL
          AND NOT EXISTS (SELECT 1 FROM occurrence_skip s WHERE s.occurrence_id = o.id AND s.member_id = ta.member_id)`,
      occ.id,
      b.memberId,
    );
    if (!assigned) throw new ApiError(403, 'not_assigned');

    const family = await loadFamily(c.env, familyId);
    const now = Date.now();
    const rows = await all<CompletionRow>(c.env.DB, 'SELECT * FROM completion WHERE occurrence_id = ?', occ.id);
    const own: CompletionRecord[] = rows
      .filter((r) => r.member_id === b.memberId)
      .map((r) => ({ memberId: r.member_id, status: r.status, reportedAt: r.reported_at, reviewedAt: r.reviewed_at, comment: r.comment }));
    const closedBySibling = occ.shared_mode === 'any' && rows.some((r) => r.member_id !== b.memberId && r.status === 'approved');
    const state = childState({ date: occ.date, dueTime: occ.due_time, tz: family.timezone, now, own, closedBySibling });
    if (state.state === 'approved' || state.state === 'closed') throw new ApiError(409, 'already_done');
    if (occ.date > localDateAt(now, family.timezone)) throw moveToTodayFuture();

    // On time as vouched by the parent: never later than the occurrence's due instant.
    const vouchedAt = Math.min(now, dueInstant(occ.date, occ.due_time, family.timezone));
    let completionId: string;
    if (state.state === 'reported') {
      // The child already reported it: "Zrobione" approves that report (approve() checks its time).
      const waiting = rows.filter((r) => r.member_id === b.memberId && r.status === 'reported').sort((x, y) => y.reported_at - x.reported_at)[0]!;
      completionId = waiting.id;
    } else {
      if (now >= lateGraceEnd(occ.date, family.timezone)) throw moveToToday();
      completionId = newId();
      // One statement, so two parents tapping at once can't create two completions
      // (nor one for a sibling of an already finished "one of" task).
      const ins = await run(
        c.env.DB,
        `INSERT INTO completion (id, occurrence_id, member_id, status, reported_at, client_op_id)
         SELECT ?, ?, ?, 'reported', ?, ?
          WHERE NOT EXISTS (
            SELECT 1 FROM completion WHERE occurrence_id = ?
               AND ((member_id = ? AND status IN ('reported', 'approved', 'closed')) OR (? = 'any' AND status = 'approved')))`,
        completionId,
        occ.id,
        b.memberId,
        vouchedAt,
        b.clientOpId,
        occ.id,
        b.memberId,
        occ.shared_mode,
      ).catch((e: unknown) => {
        if (isUniqueViolation(e)) throw new ApiError(409, 'already_done');
        throw e;
      });
      if (ins.meta.changes !== 1) throw new ApiError(409, 'already_done');
    }

    const pending = await loadPendingCompletion(c.env, familyId, completionId).catch((e: unknown) => {
      if (e instanceof ApiError && e.code === 'not_pending') throw new ApiError(409, 'already_done');
      throw e;
    });
    const drop = await approve(c.env, family, pending, parentId, new URL(c.req.url).origin, now).catch((e: unknown) => {
      if (e instanceof ApiError && e.code === 'not_pending') throw new ApiError(409, 'already_done');
      throw e;
    });
    await background(c, notifyReviewed(c.env, family, pending, true, null, drop));
    const dto: ParentCompleteResultDto = { completionId, status: 'approved', drop: await localizeDrop(c.env.DB, c.get('auth').locale, drop) };
    return c.json(dto, 201);
  })

  .get('/approvals', requireParent, async (c) => {
    const family = await loadFamily(c.env, c.get('auth').familyId);
    const rows = await all<{
      id: string;
      occurrence_id: string;
      member_id: string;
      member_name: string;
      title: string;
      icon: string;
      points: number;
      date: string;
      due_time: string | null;
      reported_at: number;
      created_at: number;
    }>(
      c.env.DB,
      `SELECT c.id, c.occurrence_id, c.member_id, m.name AS member_name, t.title, t.icon, t.points, o.date, t.due_time, c.reported_at, t.created_at
         FROM completion c
         JOIN occurrence o ON o.id = c.occurrence_id
         JOIN task t ON t.id = o.task_id
         JOIN member m ON m.id = c.member_id
        WHERE t.family_id = ? AND c.status = 'reported' AND m.removed_at IS NULL AND o.cancelled_at IS NULL
        ORDER BY c.reported_at`,
      family.id,
    );
    const dto: ApprovalDto[] = rows.map((r) => {
      const due = dueInstant(r.date, r.due_time, family.timezone);
      return {
      completionId: r.id,
      occurrenceId: r.occurrence_id,
      memberId: r.member_id,
      memberName: r.member_name,
      title: r.title,
      icon: r.icon,
      points: r.points,
      date: r.date,
      reportedAt: r.reported_at,
      // A task added after its deadline is never "po terminie".
      late: r.reported_at > due && !addedAfterDue(r.created_at, due),
      // Late but within the grace (till 05:00 next morning): approving keeps the streak (1.0.23+).
      // Late and not lateSameDay: approving needs a move to today first.
      lateSameDay: r.reported_at > due && r.reported_at < lateGraceEnd(r.date, family.timezone) && !addedAfterDue(r.created_at, due),
      };
    });
    return c.json(dto);
  })

  .post('/completions/:id/approve', requireParent, async (c) => {
    const { familyId, memberId } = c.get('auth');
    const family = await loadFamily(c.env, familyId);
    // Older apps send no body: full points.
    const raw = await c.req.text();
    let b: { points?: number } = {};
    if (raw.trim()) {
      let json: unknown;
      try {
        json = JSON.parse(raw);
      } catch {
        throw new ApiError(400, 'invalid_json');
      }
      const parsed = approveBody.safeParse(json);
      if (!parsed.success) throw new ApiError(400, 'invalid_input', parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '));
      b = parsed.data;
    }
    const pending = await loadPendingCompletion(c.env, familyId, c.req.param('id'));
    // "Zalicz za mniej" never gives more than the task is worth (to give more, edit the task).
    if (b.points !== undefined && b.points > pending.points) throw new ApiError(400, 'points_too_high', plMessage('api_err.points_too_high'));
    const drop = await approve(c.env, family, pending, memberId, new URL(c.req.url).origin, Date.now(), b.points);
    await background(c, notifyReviewed(c.env, family, { ...pending, points: drop.points }, true, null, drop));
    const dto: ApproveResultDto = { completionId: pending.id, drop: await localizeDrop(c.env.DB, c.get('auth').locale, drop) };
    return c.json(dto);
  })

  /**
   * "Zatwierdź wszystkie" (1.0.31): approves the reports the adult saw, one by
   * one through approve() (points, stickers, streak packs, piggy and the
   * child's notification exactly as for single approvals), with an optional
   * praise for all of them. Late reports are left for a decision one by one.
   * Every report gets its own result. A retry with the same clientOpId gives
   * the reports this batch approved as approved again (without their drops:
   * the first answer had them), and approves nothing twice.
   */
  .post('/completions/approve-all', requireParent, async (c) => {
    const b = await body(c, approveAllBody);
    const { familyId, memberId, locale } = c.get('auth');
    const family = await loadFamily(c.env, familyId);
    const origin = new URL(c.req.url).origin;
    const comment = b.comment?.trim() || null;
    const ids = [...new Set(b.completionIds)];
    const earlier = new Map(
      (
        await allIn<{ id: string; points: number | null }>(
          c.env.DB,
          (ph) => `SELECT c.id, (SELECT SUM(l.amount) FROM points_ledger l WHERE l.completion_id = c.id AND l.reason = 'task') AS points
                     FROM completion c JOIN occurrence o ON o.id = c.occurrence_id JOIN task t ON t.id = o.task_id
                    WHERE c.id IN (${ph}) AND c.approve_op_id = ? AND c.status = 'approved' AND t.family_id = ?`,
          ids,
          b.clientOpId,
          familyId,
        )
      ).map((r) => [r.id, r.points ?? 0]),
    );
    const items: ApproveAllItemDto[] = [];
    const approved: { pending: PendingCompletion; drop: DropResultDto }[] = [];
    for (const id of ids) {
      const again = earlier.get(id);
      if (again !== undefined) {
        items.push({ completionId: id, status: 'approved', points: again, drop: null });
        continue;
      }
      try {
        const pending = await loadPendingCompletion(c.env, familyId, id);
        if (isLateReport(pending, family.timezone)) {
          items.push({ completionId: id, status: 'late' });
          continue;
        }
        const drop = await approve(c.env, family, pending, memberId, origin, Date.now(), undefined, { comment, opId: b.clientOpId });
        approved.push({ pending, drop });
        items.push({ completionId: id, status: 'approved', points: drop.points, drop: await localizeDrop(c.env.DB, locale, drop) });
      } catch (e) {
        // Reviewed by another adult meanwhile, or gone: this one is simply not waiting any more.
        if (e instanceof ApiError && (e.code === 'not_found' || e.code === 'not_pending')) items.push({ completionId: id, status: 'gone' });
        else if (e instanceof ApiError && e.code === 'move_to_today') items.push({ completionId: id, status: 'late' });
        else throw e;
      }
    }
    await background(c, Promise.all(approved.map((a) => notifyReviewed(c.env, family, { ...a.pending, points: a.drop.points }, true, comment, a.drop))));
    const dto: ApproveAllResultDto = { items };
    return c.json(dto);
  })

  .post('/completions/:id/reject', requireParent, async (c) => {
    const b = await body(c, rejectBody);
    const { familyId, memberId } = c.get('auth');
    const family = await loadFamily(c.env, familyId);
    const pending = await loadPendingCompletion(c.env, familyId, c.req.param('id'));
    const comment = b.comment?.trim() || null;
    const res = await run(
      c.env.DB,
      "UPDATE completion SET status = 'rejected', reviewed_at = ?, reviewed_by = ?, comment = ? WHERE id = ? AND status = 'reported'",
      Date.now(),
      memberId,
      comment,
      pending.id,
    );
    if (res.meta.changes !== 1) throw new ApiError(409, 'not_pending');
    await background(c, notifyReviewed(c.env, family, pending, false, comment, null));
    return c.json({ ok: true });
  });

