/**
 * "Pauza" (1.0.31): an adult takes children off their tasks for some days
 * (illness, a trip). How a pause acts on the days: services/pauses.ts.
 *
 *  - POST /pauses: one pause per chosen child, the same dates and reason,
 *  - PATCH /pauses/:id: moves the end (shorter or longer); ending it
 *    yesterday ends it now,
 *  - DELETE /pauses/:id: a pause that hasn't started goes; one that is on
 *    ends yesterday (past days stay paused, today and later come back).
 * Past days never change: a finished pause stays as it was.
 */
import { addDays, diffDays, type LocalDate } from '@choreapp/core';
import { PAUSE_MAX_DAYS, PAUSE_PAST_DAYS, pauseBody, pausePatch, type PauseDto } from '@choreapp/shared';
import { Hono } from 'hono';
import { z } from 'zod';
import type { AppBindings, Env } from '../env.js';
import { requireParent } from '../lib/auth.js';
import { newId } from '../lib/crypto.js';
import { first, run } from '../lib/db.js';
import { badRequest, body, conflict, notFound, query } from '../lib/http.js';
import { loadFamily } from '../lib/rows.js';
import { applyPauses, pauseDto, releasePause, upcomingPauses, type PauseRow } from '../services/pauses.js';
import { todayOf, validateAssignees } from '../services/series.js';

/**
 * Dates the adult may pick: at most PAUSE_MAX_DAYS long, from a week back (a
 * pause may also lie wholly in that past week: "she was ill yesterday"; it is
 * finished then and stays as it is).
 */
function checkRange(start: LocalDate, end: LocalDate, today: LocalDate): void {
  if (end < start || diffDays(end, start) + 1 > PAUSE_MAX_DAYS) throw badRequest('invalid_input');
  if (start < addDays(today, -PAUSE_PAST_DAYS)) throw conflict('past_day');
}

async function loadPause(env: Env, familyId: string, id: string): Promise<PauseRow> {
  const p = await first<PauseRow>(env.DB, 'SELECT * FROM pause WHERE id = ? AND family_id = ? AND cancelled_at IS NULL', id, familyId);
  if (!p) throw notFound();
  return p;
}

export const pauses = new Hono<AppBindings>()
  /** Pauses that are on or still to come (?member= for one child). */
  .get('/pauses', requireParent, async (c) => {
    const q = query(c, z.object({ member: z.string().max(64).optional() }));
    const family = await loadFamily(c.env, c.get('auth').familyId);
    return c.json(await upcomingPauses(c.env.DB, family.id, todayOf(family), q.member));
  })

  .post('/pauses', requireParent, async (c) => {
    const b = await body(c, pauseBody);
    const { familyId, memberId } = c.get('auth');
    const family = await loadFamily(c.env, familyId);
    const today = todayOf(family);
    checkRange(b.startDate, b.endDate, today);
    const children = await validateAssignees(c.env, familyId, b.memberIds);
    const now = Date.now();
    const rows: PauseRow[] = children.map((m) => ({
      id: newId(),
      family_id: familyId,
      member_id: m,
      start_date: b.startDate,
      end_date: b.endDate,
      reason: b.reason ?? null,
      created_by: memberId,
      created_at: now,
      cancelled_at: null,
    }));
    await c.env.DB.batch(
      rows.map((p) =>
        c.env.DB.prepare(
          'INSERT INTO pause (id, family_id, member_id, start_date, end_date, reason, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        ).bind(p.id, p.family_id, p.member_id, p.start_date, p.end_date, p.reason, p.created_by, p.created_at),
      ),
    );
    await applyPauses(c.env.DB, familyId, b.startDate, b.endDate, now);
    const dto: PauseDto[] = rows.map(pauseDto);
    return c.json(dto, 201);
  })

  .patch('/pauses/:id', requireParent, async (c) => {
    const b = await body(c, pausePatch);
    const { familyId } = c.get('auth');
    const family = await loadFamily(c.env, familyId);
    const today = todayOf(family);
    const p = await loadPause(c.env, familyId, c.req.param('id'));
    if (p.end_date < today) throw conflict('past_day');
    const end = b.endDate;
    // Ending it yesterday is the earliest end: past days stay paused.
    if (end < p.start_date || end < addDays(today, -1) || diffDays(end, p.start_date) + 1 > PAUSE_MAX_DAYS) throw badRequest('invalid_input');
    if (end === p.end_date) return c.json(pauseDto(p));
    await run(c.env.DB, 'UPDATE pause SET end_date = ? WHERE id = ?', end, p.id);
    if (end < p.end_date) {
      const from = addDays(end, 1) > today ? addDays(end, 1) : today;
      await releasePause(c.env.DB, p, from);
    } else {
      await applyPauses(c.env.DB, familyId, addDays(p.end_date, 1), end);
    }
    return c.json(pauseDto({ ...p, end_date: end }));
  })

  .delete('/pauses/:id', requireParent, async (c) => {
    const { familyId } = c.get('auth');
    const family = await loadFamily(c.env, familyId);
    const today = todayOf(family);
    const p = await loadPause(c.env, familyId, c.req.param('id'));
    if (p.end_date < today) throw conflict('past_day');
    if (p.start_date >= today) {
      // Not started yet (or starts today): it goes entirely.
      await run(c.env.DB, 'UPDATE pause SET cancelled_at = ? WHERE id = ?', Date.now(), p.id);
      await releasePause(c.env.DB, p, p.start_date);
      return c.json({ ok: true, pause: null });
    }
    // On since an earlier day: it ends yesterday, today and later come back.
    const end = addDays(today, -1);
    await run(c.env.DB, 'UPDATE pause SET end_date = ? WHERE id = ?', end, p.id);
    await releasePause(c.env.DB, p, today);
    return c.json({ ok: true, pause: pauseDto({ ...p, end_date: end }) });
  });
