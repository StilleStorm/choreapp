import { addDays, localDateAt, seededRng, zonedToEpoch } from '@choreapp/core';
import { afterEach, describe, expect, it } from 'vitest';
import type { FamilyRow } from '../src/lib/rows.js';
import { rewardRng } from '../src/services/rewards.js';
import { memberStreak } from '../src/services/stats.js';
import { addChild, call, env, postTask, registerFamily, type Family } from './helpers.js';

const TZ = 'Europe/Warsaw';
const today = () => localDateAt(Date.now(), TZ);
let op = 0;
const opId = () => `p-${Date.now()}-${op++}`;

afterEach(() => {
  rewardRng.rng = Math.random;
});

/** A family pack with the given number of stickers per rarity. */
async function seedPack(familyId: string, counts: { common?: number; rare?: number; legendary?: number }, prefix = 'S') {
  const packId = crypto.randomUUID();
  await env.DB.prepare(
    "INSERT INTO pack (id, family_id, name, source, license, active, created_at) VALUES (?, ?, 'Test', 'własne', 'private', 1, ?)",
  )
    .bind(packId, familyId, Date.now())
    .run();
  for (const [rarity, n] of Object.entries(counts)) {
    for (let i = 0; i < (n ?? 0); i++) {
      await env.DB.prepare(
        "INSERT INTO item (id, pack_id, kind, name, album, rarity, image_key, price, droppable) VALUES (?, ?, 'sticker', ?, 'Album', ?, 'k', 0, 1)",
      )
        .bind(crypto.randomUUID(), packId, `${prefix}-${rarity}-${i}`, rarity)
        .run();
    }
  }
  return packId;
}

/** Switches off every built-in pack for the family, so only the test's own pack can drop. */
async function isolate(familyId: string) {
  await env.DB.prepare(
    'INSERT OR REPLACE INTO pack_setting (family_id, pack_id, active) SELECT ?, id, 0 FROM pack WHERE family_id IS NULL',
  )
    .bind(familyId)
    .run();
}

async function setup() {
  const fam = await registerFamily();
  await isolate(fam.familyId);
  const ola = await addChild(fam, 'Ola');
  const kuba = await addChild(fam, 'Kuba');
  return { fam, ola, kuba };
}

async function createTask(fam: Family, assignees: string[], extra: Record<string, unknown> = {}) {
  return (
    await postTask(fam.parentToken, { title: 'Zadanie', icon: 'broom', assignees, startDate: today(), recurrence: { kind: 'once' }, points: 10, ...extra })
  ).body;
}

async function reportAndApprove(fam: Family, child: { token: string }, occurrenceId: string) {
  const rep = await call('POST', `/v1/occurrences/${occurrenceId}/report`, { token: child.token, json: { clientOpId: opId() } });
  return call('POST', `/v1/completions/${rep.body.completionId}/approve`, { token: fam.parentToken });
}

/**
 * Writes past days of a daily task as approved on time (what would have happened).
 * The task is dated back to the first day: it existed then (a task added after
 * a day's deadline never counts against the child, see "backdated tasks").
 */
async function backfillDays(taskId: string, memberId: string, reviewerId: string, days: number) {
  await env.DB.prepare('UPDATE task SET created_at = MIN(created_at, ?) WHERE id = ?')
    .bind(zonedToEpoch(addDays(today(), -days), '06:00', TZ), taskId)
    .run();
  for (let d = days; d >= 1; d--) {
    const date = addDays(today(), -d);
    await env.DB.prepare('INSERT OR IGNORE INTO occurrence (id, task_id, date) VALUES (?, ?, ?)').bind(crypto.randomUUID(), taskId, date).run();
    const occId = (await env.DB.prepare('SELECT id FROM occurrence WHERE task_id = ? AND date = ?').bind(taskId, date).first<{ id: string }>())!.id;
    const at = zonedToEpoch(date, '17:00', TZ);
    await env.DB.prepare(
      "INSERT INTO completion (id, occurrence_id, member_id, status, reported_at, reviewed_at, reviewed_by) VALUES (?, ?, ?, 'approved', ?, ?, ?)",
    )
      .bind(crypto.randomUUID(), occId, memberId, at, at + 60_000, reviewerId)
      .run();
  }
}

describe('points', () => {
  it('balance is the sum of the ledger, with labels', async () => {
    const { fam, ola } = await setup();
    rewardRng.rng = () => 0.99; // only the guaranteed first-of-day drop
    await createTask(fam, [ola.id], { title: 'Pościel łóżko', points: 5 });
    await createTask(fam, [ola.id], { title: 'Lekcje', points: 20 });
    const items = (await call('GET', '/v1/agenda', { token: ola.token })).body.items;
    for (const i of items) await reportAndApprove(fam, ola, i.occurrenceId);
    const p = await call('GET', '/v1/members/me/points', { token: ola.token });
    expect(p.status).toBe(200);
    // No sticker pool in this family: the first-of-day drop pays 5 bonus points.
    expect(p.body.balance).toBe(30);
    expect(p.body.earnedTotal).toBe(30);
    const labels = p.body.ledger.map((l: any) => l.label);
    expect(labels).toContain('Pościel łóżko');
    expect(labels).toContain('Lekcje');
    expect(labels).toContain('Bonus: wszystkie naklejki zebrane');
  });

  it('a child cannot see a sibling’s points; a parent can', async () => {
    const { fam, ola, kuba } = await setup();
    expect((await call('GET', `/v1/members/${kuba.id}/points`, { token: ola.token })).status).toBe(403);
    expect((await call('GET', `/v1/members/${kuba.id}/points`, { token: fam.parentToken })).status).toBe(200);
  });
});

describe('streak', () => {
  it('counts consecutive days done on time', async () => {
    const { fam, ola } = await setup();
    const task = await createTask(fam, [ola.id], { recurrence: { kind: 'daily' }, startDate: addDays(today(), -3) });
    await backfillDays(task.id, ola.id, fam.parentId, 3);
    const p = await call('GET', `/v1/members/${ola.id}/points`, { token: fam.parentToken });
    expect(p.body.streak).toMatchObject({ current: 3, longest: 3, nextPack: { threshold: 7, daysLeft: 4, rarity: 'rare' } });
  });

  it('tells the child how many of today’s tasks are left before the streak grows', async () => {
    const { fam, ola } = await setup();
    const left = async () => (await call('GET', '/v1/members/me/points', { token: ola.token })).body.streak.todayLeft;
    expect(await left()).toBe(0); // no tasks today
    await createTask(fam, [ola.id], { title: 'Pościel łóżko' });
    await createTask(fam, [ola.id], { title: 'Lekcje' });
    expect(await left()).toBe(2);
    const items = (await call('GET', '/v1/agenda', { token: ola.token })).body.items;
    // A report waiting for the parent already counts as done.
    await call('POST', `/v1/occurrences/${items[0].occurrenceId}/report`, { token: ola.token, json: { clientOpId: opId() } });
    expect(await left()).toBe(1);
    await reportAndApprove(fam, ola, items[1].occurrenceId);
    expect(await left()).toBe(0);
  });

  it('a missed day breaks the streak; late work is approved after a move to today, then the old day is as if it never was', async () => {
    const { fam, ola } = await setup();
    const task = await createTask(fam, [ola.id], { recurrence: { kind: 'daily' }, startDate: addDays(today(), -3), points: 20 });
    await backfillDays(task.id, ola.id, fam.parentId, 3);
    // Two days ago (past the 05:00 grace whenever the test runs): undo its completion -> overdue.
    const missed = addDays(today(), -2);
    await env.DB.prepare('DELETE FROM completion WHERE occurrence_id = (SELECT id FROM occurrence WHERE task_id = ? AND date = ?)')
      .bind(task.id, missed)
      .run();
    const streak = async () => (await call('GET', `/v1/members/${ola.id}/points`, { token: fam.parentToken })).body.streak;
    expect((await streak()).current).toBe(1);
    const overdue = (await call('GET', `/v1/agenda?from=${missed}&to=${missed}`, { token: ola.token })).body.items.find((i: any) => i.date === missed);
    const rep = await call('POST', `/v1/occurrences/${overdue.occurrenceId}/report`, { token: ola.token, json: { clientOpId: opId() } });
    // The parent can't approve it on the old day (but could still reject it).
    const no = await call('POST', `/v1/completions/${rep.body.completionId}/approve`, { token: fam.parentToken });
    expect(no.status).toBe(409);
    expect(no.body.error).toBe('move_to_today');
    // "Przenieś na dziś": the waiting report moves along and is approved today, full points.
    const moved = await call('PATCH', `/v1/occurrences/${overdue.occurrenceId}`, {
      token: fam.parentToken,
      json: { memberIds: [ola.id], title: 'Zadanie', icon: 'broom', points: 20, date: today() },
    });
    expect(moved.status).toBe(200);
    const row = await env.DB.prepare('SELECT o.date, c.status FROM completion c JOIN occurrence o ON o.id = c.occurrence_id WHERE c.id = ?')
      .bind(rep.body.completionId)
      .first<any>();
    expect(row).toEqual({ date: today(), status: 'reported' });
    const r = await call('POST', `/v1/completions/${rep.body.completionId}/approve`, { token: fam.parentToken });
    expect(r.status).toBe(200);
    expect(r.body.drop.points).toBe(20);
    // The old day no longer has the task: the streak comes back.
    expect((await streak()).current).toBe(2);
    expect((await call('GET', '/v1/agenda?overdue=1', { token: ola.token })).body.items.filter((i: any) => i.date < today())).toEqual([]);
  });

  describe('a missed day taken away by the parent counts as if the task never existed', () => {
    async function missedDay() {
      const { fam, ola, kuba } = await setup();
      const task = await createTask(fam, [ola.id], { recurrence: { kind: 'daily' }, startDate: addDays(today(), -3) });
      await backfillDays(task.id, ola.id, fam.parentId, 3);
      await env.DB.prepare('DELETE FROM completion WHERE occurrence_id = (SELECT id FROM occurrence WHERE task_id = ? AND date = ?)')
        .bind(task.id, addDays(today(), -2))
        .run();
      const occ = (await call('GET', `/v1/agenda?from=${addDays(today(), -2)}`, { token: ola.token })).body.items.find((i: any) => i.date < today());
      const streak = async () => (await call('GET', `/v1/members/${ola.id}/points`, { token: fam.parentToken })).body.streak.current;
      expect(await streak()).toBe(1);
      return { fam, ola, kuba, occ, streak };
    }
    it('deleted', async () => {
      const { fam, occ, streak } = await missedDay();
      expect((await call('DELETE', `/v1/occurrences/${occ.occurrenceId}`, { token: fam.parentToken })).status).toBe(200);
      expect(await streak()).toBe(2);
    });
    it('taken out for this child only', async () => {
      const { fam, ola, occ, streak } = await missedDay();
      expect((await call('DELETE', `/v1/occurrences/${occ.occurrenceId}?member=${ola.id}`, { token: fam.parentToken })).status).toBe(200);
      expect(await streak()).toBe(2);
    });
    it('moved to today (or later)', async () => {
      const { fam, ola, occ, streak } = await missedDay();
      const r = await call('PATCH', `/v1/occurrences/${occ.occurrenceId}`, {
        token: fam.parentToken,
        json: { memberIds: [ola.id], title: 'Zadanie', icon: 'broom', points: 10, date: addDays(today(), 1) },
      });
      expect(r.status).toBe(200);
      expect(await streak()).toBe(2);
    });
  });

  it('a report sent on time and approved days later counts on time', async () => {
    const { fam, ola } = await setup();
    const task = await createTask(fam, [ola.id], { recurrence: { kind: 'daily' }, startDate: addDays(today(), -3) });
    await backfillDays(task.id, ola.id, fam.parentId, 3);
    const occ = await env.DB.prepare('SELECT id FROM occurrence WHERE task_id = ? AND date = ?').bind(task.id, addDays(today(), -3)).first<any>();
    await env.DB.prepare("UPDATE completion SET status = 'reported', reviewed_at = NULL, reviewed_by = NULL WHERE occurrence_id = ?").bind(occ.id).run();
    await env.DB.prepare("DELETE FROM points_ledger WHERE member_id = ?").bind(ola.id).run();
    const c = await env.DB.prepare('SELECT id FROM completion WHERE occurrence_id = ?').bind(occ.id).first<any>();
    const r = await call('POST', `/v1/completions/${c.id}/approve`, { token: fam.parentToken });
    expect(r.status).toBe(200);
    const s = (await call('GET', `/v1/members/${ola.id}/stats`, { token: fam.parentToken })).body;
    expect(s.streak.current).toBe(3);
    expect(s.history.find((h: any) => h.date === addDays(today(), -3))).toMatchObject({ status: 'approved', late: false });
  });

  it('a shield ("Tarcza") saves the streak after 7 good days; the missed task stays overdue', async () => {
    const { fam, ola } = await setup();
    const task = await createTask(fam, [ola.id], { recurrence: { kind: 'daily' }, startDate: addDays(today(), -8), points: 20 });
    await backfillDays(task.id, ola.id, fam.parentId, 8);
    const before = (await call('GET', `/v1/members/${ola.id}/points`, { token: fam.parentToken })).body;
    expect(before.streak.shields).toEqual({ held: 1, max: 2, progress: 1, every: 7, used: [] });
    await env.DB.prepare('DELETE FROM completion WHERE occurrence_id = (SELECT id FROM occurrence WHERE task_id = ? AND date = ?)')
      .bind(task.id, addDays(today(), -1))
      .run();
    const p = (await call('GET', `/v1/members/${ola.id}/points`, { token: ola.token })).body;
    expect(p.streak.current).toBe(7); // the shielded day keeps the streak but is not counted
    expect(p.streak.shields).toEqual({ held: 0, max: 2, progress: 0, every: 7, used: [addDays(today(), -1)] });
    expect(p.balance).toBe(before.balance);
    const overdue = (await call('GET', '/v1/agenda?overdue=1', { token: ola.token })).body.items.filter((i: any) => i.date < today());
    expect(overdue.map((i: any) => i.date)).toEqual([addDays(today(), -1)]);
    // The parent sees the same on the child's stats.
    const s = (await call('GET', `/v1/members/${ola.id}/stats`, { token: fam.parentToken })).body;
    expect(s.streak.shields.used).toEqual([addDays(today(), -1)]);
  });

  describe('parent "Zrobione"', () => {
    const complete = (fam: Family, occurrenceId: string, memberId: string) =>
      call('POST', `/v1/occurrences/${occurrenceId}/complete`, { token: fam.parentToken, json: { memberId, clientOpId: opId() } });

    it('an older day has to be moved to today first; then it counts on time today and the old day is gone', async () => {
      const { fam, ola } = await setup();
      const task = await createTask(fam, [ola.id], { recurrence: { kind: 'daily' }, startDate: addDays(today(), -3), points: 20 });
      await backfillDays(task.id, ola.id, fam.parentId, 3);
      await env.DB.prepare('DELETE FROM completion WHERE occurrence_id = (SELECT id FROM occurrence WHERE task_id = ? AND date = ?)')
        .bind(task.id, addDays(today(), -2))
        .run();
      const occ = (await call('GET', `/v1/agenda?from=${addDays(today(), -2)}`, { token: ola.token })).body.items.find((i: any) => i.date < today());
      expect((await complete(fam, occ.occurrenceId, ola.id)).body.error).toBe('move_to_today');
      await call('PATCH', `/v1/occurrences/${occ.occurrenceId}`, {
        token: fam.parentToken,
        json: { memberIds: [ola.id], title: 'Zadanie', icon: 'broom', points: 20, date: today() },
      });
      const moved = (await call('GET', '/v1/agenda', { token: ola.token })).body.items.find((i: any) => i.taskId !== task.id);
      expect((await complete(fam, moved.occurrenceId, ola.id)).status).toBe(201);
      const s = (await call('GET', `/v1/members/${ola.id}/stats`, { token: fam.parentToken })).body;
      expect(s.streak.current).toBe(2);
      expect(s.history.find((h: any) => h.date === today())).toMatchObject({ status: 'approved', late: false, points: 20 });
    });

    it('today, before the due time, the real time is kept', async () => {
      const { fam, ola } = await setup();
      await createTask(fam, [ola.id]);
      const item = (await call('GET', '/v1/agenda', { token: ola.token })).body.items[0];
      const before = Date.now();
      const r = await complete(fam, item.occurrenceId, ola.id);
      const row = await env.DB.prepare('SELECT reported_at FROM completion WHERE id = ?').bind(r.body.completionId).first<any>();
      expect(row.reported_at).toBeGreaterThanOrEqual(before);
    });
  });
});

describe('random stickers', () => {
  it('first approval of the day always drops a sticker, never a repeat', async () => {
    const { fam, ola } = await setup();
    await seedPack(fam.familyId, { common: 3, rare: 1, legendary: 1 });
    await createTask(fam, [ola.id]);
    rewardRng.rng = seededRng(5);
    const item = (await call('GET', '/v1/agenda', { token: ola.token })).body.items[0];
    const r = await reportAndApprove(fam, ola, item.occurrenceId);
    expect(r.body.drop.items).toHaveLength(1);
    expect(r.body.drop.items[0].imageUrl).toContain('/v1/files/');
    const owned = await env.DB.prepare('SELECT COUNT(*) AS n FROM member_item WHERE member_id = ?').bind(ola.id).first<any>();
    expect(owned.n).toBe(1);
  });

  it('later approvals drop with 1 in 4 chance', async () => {
    const { fam, ola } = await setup();
    await seedPack(fam.familyId, { common: 50 });
    for (let i = 0; i < 3; i++) await createTask(fam, [ola.id], { title: `T${i}` });
    const items = (await call('GET', '/v1/agenda', { token: ola.token })).body.items;
    rewardRng.rng = () => 0.99; // never below 0.25
    const results = [];
    for (const i of items) results.push((await reportAndApprove(fam, ola, i.occurrenceId)).body.drop.items.length);
    expect(results).toEqual([1, 0, 0]);
  });

  it('tells the child why each new sticker came (first task of the day, bonus)', async () => {
    const { fam, ola } = await setup();
    await seedPack(fam.familyId, { common: 10 });
    for (let i = 0; i < 2; i++) await createTask(fam, [ola.id], { title: `T${i}` });
    const items = (await call('GET', '/v1/agenda', { token: ola.token })).body.items;
    rewardRng.rng = () => 0.1; // always drop
    for (const i of items) await reportAndApprove(fam, ola, i.occurrenceId);
    const fresh = (await call('GET', '/v1/collection/new', { token: ola.token })).body;
    expect(fresh.map((f: any) => [f.how, f.reason, f.streakDays])).toEqual([
      ['drop', 'first_task', null],
      ['drop', 'bonus_task', null],
    ]);
    expect(new Set(fresh.map((f: any) => f.bundle)).size).toBe(2);
  });

  it('pays 5 points when every sticker is collected', async () => {
    const { fam, ola } = await setup();
    await seedPack(fam.familyId, { common: 1 });
    await createTask(fam, [ola.id], { title: 'A' });
    await createTask(fam, [ola.id], { title: 'B' });
    const items = (await call('GET', '/v1/agenda', { token: ola.token })).body.items;
    rewardRng.rng = () => 0.1; // always drop
    const a = await reportAndApprove(fam, ola, items[0].occurrenceId);
    expect(a.body.drop.items).toHaveLength(1);
    const b = await reportAndApprove(fam, ola, items[1].occurrenceId);
    expect(b.body.drop.items).toHaveLength(0);
    expect(b.body.drop.fallbackPoints).toBe(5);
  });

  it('switched-off packs are not in the pool', async () => {
    const { fam, ola } = await setup();
    const packId = await seedPack(fam.familyId, { common: 5 });
    await env.DB.prepare('UPDATE pack SET active = 0 WHERE id = ?').bind(packId).run();
    await createTask(fam, [ola.id]);
    const item = (await call('GET', '/v1/agenda', { token: ola.token })).body.items[0];
    const r = await reportAndApprove(fam, ola, item.occurrenceId);
    expect(r.body.drop.items).toHaveLength(0);
    expect(r.body.drop.fallbackPoints).toBe(5);
  });
});

describe('backdated tasks (older data: added after their day; new ones are refused since 1.0.23)', () => {
  it('never break a streak the child already had and are not shown late; ticking off needs a move to today', async () => {
    const { fam, ola } = await setup();
    const daily = await createTask(fam, [ola.id], { recurrence: { kind: 'daily' }, startDate: addDays(today(), -3) });
    await backfillDays(daily.id, ola.id, fam.parentId, 3);
    const streak = async () => (await call('GET', `/v1/members/${ola.id}/points`, { token: fam.parentToken })).body.streak.current;
    expect(await streak()).toBe(3);

    // A one-off on the day before yesterday that was added only today (as older versions allowed); nobody does it.
    const old = await createTask(fam, [ola.id], { title: 'Zapomniane', startDate: addDays(today(), -2) });
    await env.DB.prepare('UPDATE task SET created_at = ? WHERE id = ?').bind(Date.now(), old.id).run();
    expect(await streak()).toBe(3);
    // Strict mode (streak packs) agrees.
    const family = await env.DB.prepare('SELECT * FROM family WHERE id = ?').bind(fam.familyId).first<FamilyRow>();
    expect((await memberStreak(env.DB, family!, ola.id, Date.now(), true)).current).toBe(3);
    const agenda = (await call('GET', '/v1/agenda?overdue=1', { token: ola.token })).body.items;
    const late = agenda.find((i: any) => i.title === 'Zapomniane');
    expect(late.children[0].state).toBe('overdue'); // older apps still list it to do
    expect(late.addedLate).toBe(true);
    expect(agenda.find((i: any) => i.title !== 'Zapomniane').addedLate).toBe(false);
    const week = (await call('GET', `/v1/week?start=${addDays(today(), -2)}`, { token: fam.parentToken })).body;
    const cells = week.rows.find((r: any) => r.memberId === ola.id).cells;
    expect(cells.find((c: any) => c.date === addDays(today(), -2))).toMatchObject({ overdue: 0 });
    let s = (await call('GET', `/v1/members/${ola.id}/stats`, { token: fam.parentToken })).body;
    expect(s.onTimeRate30).toBe(1);

    // The child reports it now: not "po terminie" for the parent, streak unchanged.
    const rep = await call('POST', `/v1/occurrences/${late.occurrenceId}/report`, { token: ola.token, json: { clientOpId: opId() } });
    const approvals = (await call('GET', '/v1/approvals', { token: fam.parentToken })).body;
    expect(approvals.find((a: any) => a.completionId === rep.body.completionId).late).toBe(false);
    // Approving it on its old day is refused like any older day's work; moved to today it can be approved.
    expect((await call('POST', `/v1/completions/${rep.body.completionId}/approve`, { token: fam.parentToken })).body.error).toBe('move_to_today');
    await call('PATCH', `/v1/occurrences/${late.occurrenceId}`, {
      token: fam.parentToken,
      json: { memberIds: [ola.id], title: 'Zapomniane', icon: 'broom', points: 10, date: today() },
    });
    expect((await call('POST', `/v1/completions/${rep.body.completionId}/approve`, { token: fam.parentToken })).status).toBe(200);
    s = (await call('GET', `/v1/members/${ola.id}/stats`, { token: fam.parentToken })).body;
    expect(s.streak.current).toBe(3);
    expect(s.history.find((h: any) => h.title === 'Zapomniane')).toMatchObject({ status: 'approved', late: false, date: today() });
  });
});

describe('late but the same day: the parent decides ("Zalicz", "Zalicz za mniej", "Odrzuć")', () => {
  /** 3 good days of a daily task, plus yesterday's 17:00 one-off reported at `reportedTime` (yesterday, or today with `nextDay`). */
  async function lateReport(reportedTime = '19:30', nextDay = false) {
    const { fam, ola } = await setup();
    const daily = await createTask(fam, [ola.id], { recurrence: { kind: 'daily' }, startDate: addDays(today(), -3) });
    await backfillDays(daily.id, ola.id, fam.parentId, 3);
    const y = addDays(today(), -1);
    const t = await createTask(fam, [ola.id], { title: 'Na 17', startDate: y, dueTime: '17:00', points: 10 });
    await env.DB.prepare('UPDATE task SET created_at = ? WHERE id = ?').bind(zonedToEpoch(y, '08:00', TZ), t.id).run();
    const occ = await env.DB.prepare('SELECT id FROM occurrence WHERE task_id = ?').bind(t.id).first<{ id: string }>();
    const completionId = crypto.randomUUID();
    const at = zonedToEpoch(nextDay ? today() : y, reportedTime, TZ);
    await env.DB.prepare("INSERT INTO completion (id, occurrence_id, member_id, status, reported_at) VALUES (?, ?, ?, 'reported', ?)")
      .bind(completionId, occ!.id, ola.id, at)
      .run();
    return { fam, ola, completionId };
  }
  const streak = async (fam: Family, id: string) => (await call('GET', `/v1/members/${id}/stats`, { token: fam.parentToken })).body;
  const approveWith = (fam: Family, id: string, json?: Record<string, unknown>) =>
    call('POST', `/v1/completions/${id}/approve`, { token: fam.parentToken, ...(json ? { json } : {}) });

  it('waiting: flagged late for the parent, the streak is not broken', async () => {
    const { fam, ola, completionId } = await lateReport();
    const a = (await call('GET', '/v1/approvals', { token: fam.parentToken })).body.find((x: any) => x.completionId === completionId);
    expect(a).toMatchObject({ late: true, lateSameDay: true });
    expect((await streak(fam, ola.id)).streak.current).toBe(2); // yesterday pending: not counted, not broken
  });

  it('"Zalicz" (1.0.22-style approve without a body): full points, counts on time', async () => {
    const { fam, ola, completionId } = await lateReport();
    const r = await approveWith(fam, completionId);
    expect(r.status).toBe(200);
    expect(r.body.drop.points).toBe(10);
    const s = await streak(fam, ola.id);
    expect(s.streak.current).toBe(3);
    expect(s.history.find((h: any) => h.title === 'Na 17')).toMatchObject({ status: 'approved', late: false, points: 10 });
  });

  it('"Zalicz za mniej": the chosen points (0 too) land in the ledger, the streak counts', async () => {
    const a = await lateReport();
    const r = await approveWith(a.fam, a.completionId, { points: 5 });
    expect(r.status).toBe(200);
    expect(r.body.drop.points).toBe(5);
    const row = await env.DB.prepare("SELECT amount FROM points_ledger WHERE completion_id = ? AND reason = 'task'").bind(a.completionId).first<any>();
    expect(row.amount).toBe(5);
    const s = await streak(a.fam, a.ola.id);
    expect(s.streak.current).toBe(3);
    expect(s.history.find((h: any) => h.title === 'Na 17')).toMatchObject({ status: 'approved', points: 5 });
    const pts = (await call('GET', `/v1/members/${a.ola.id}/points`, { token: a.fam.parentToken })).body;
    expect(pts.ledger.find((l: any) => l.label === 'Na 17').amount).toBe(5);

    const b = await lateReport();
    expect((await approveWith(b.fam, b.completionId, { points: 0 })).body.drop.points).toBe(0);
    expect((await streak(b.fam, b.ola.id)).streak.current).toBe(3);
  });

  it('points are checked: never more than the task, never negative or fractional', async () => {
    const { fam, completionId } = await lateReport();
    expect((await approveWith(fam, completionId, { points: 11 })).status).toBe(400);
    expect((await approveWith(fam, completionId, { points: -1 })).status).toBe(400);
    expect((await approveWith(fam, completionId, { points: 2.5 })).status).toBe(400);
    expect((await approveWith(fam, completionId, { points: 10 })).status).toBe(200);
  });

  it('"Odrzuć": the day breaks the streak', async () => {
    const { fam, ola, completionId } = await lateReport();
    await call('POST', `/v1/completions/${completionId}/reject`, { token: fam.parentToken, json: { comment: null } });
    expect((await streak(fam, ola.id)).streak.current).toBe(0);
  });

  it('"the same day" lasts until 05:00 the next morning', async () => {
    const { fam, ola, completionId } = await lateReport('04:59', true);
    const a = (await call('GET', '/v1/approvals', { token: fam.parentToken })).body.find((x: any) => x.completionId === completionId);
    expect(a).toMatchObject({ late: true, lateSameDay: true });
    expect((await approveWith(fam, completionId)).status).toBe(200);
    expect((await streak(fam, ola.id)).streak.current).toBe(3);
  });

  it('from 05:00 the next morning: the day breaks; approving needs a move to today, rejecting is still possible', async () => {
    const { fam, ola, completionId } = await lateReport('05:00', true);
    const a = (await call('GET', '/v1/approvals', { token: fam.parentToken })).body.find((x: any) => x.completionId === completionId);
    expect(a).toMatchObject({ late: true, lateSameDay: false });
    const r = await approveWith(fam, completionId);
    expect(r.status).toBe(409);
    expect(r.body).toMatchObject({ error: 'move_to_today', message: 'Żeby zaliczyć zadanie po terminie, przenieś je na dziś.' });
    expect((await approveWith(fam, completionId, { points: 5 })).status).toBe(409);
    expect((await streak(fam, ola.id)).streak.current).toBe(0);
    const rej = await call('POST', `/v1/completions/${completionId}/reject`, { token: fam.parentToken, json: { comment: null } });
    expect(rej.status).toBe(200);
    expect((await streak(fam, ola.id)).streak.current).toBe(0);
  });
});

describe('streak packs', () => {
  it('7 days in a row give a pack of 3 with a guaranteed rare, once', async () => {
    const { fam, ola } = await setup();
    await seedPack(fam.familyId, { common: 20, rare: 5, legendary: 2 });
    const task = await createTask(fam, [ola.id], { recurrence: { kind: 'daily' }, startDate: addDays(today(), -6) });
    await backfillDays(task.id, ola.id, fam.parentId, 6);
    rewardRng.rng = seededRng(11);
    const item = (await call('GET', '/v1/agenda', { token: ola.token })).body.items[0];
    const r = await reportAndApprove(fam, ola, item.occurrenceId);
    expect(r.body.drop.streakPack).toEqual({ threshold: 7 });
    const streakItems = await env.DB.prepare(
      "SELECT i.rarity FROM member_item mi JOIN item i ON i.id = mi.item_id WHERE mi.member_id = ? AND mi.how = 'streak'",
    )
      .bind(ola.id)
      .all<any>();
    expect(streakItems.results).toHaveLength(3);
    expect(streakItems.results.some((i: any) => i.rarity === 'rare')).toBe(true);
    // Drop + pack: 4 distinct stickers in total, no repeats.
    const all = await env.DB.prepare('SELECT COUNT(DISTINCT item_id) AS n, COUNT(*) AS c FROM member_item WHERE member_id = ?').bind(ola.id).first<any>();
    expect(all.n).toBe(all.c);
    expect(all.c).toBe(4);
    const awards = await env.DB.prepare('SELECT * FROM streak_award WHERE member_id = ?').bind(ola.id).all();
    expect(awards.results).toHaveLength(1);
    // The reveal shows the pack with its reason; the 3 stickers share one pack.
    const fresh = (await call('GET', '/v1/collection/new', { token: ola.token })).body;
    const pack = fresh.filter((f: any) => f.reason === 'streak');
    expect(pack).toHaveLength(3);
    expect(pack.every((f: any) => f.streakDays === 7 && f.bundle === pack[0].bundle)).toBe(true);
    expect(fresh.filter((f: any) => f.reason === 'first_task')).toHaveLength(1);
  });

  it('30 days give a guaranteed legendary', async () => {
    const { fam, ola } = await setup();
    await seedPack(fam.familyId, { common: 40, rare: 10, legendary: 3 });
    const task = await createTask(fam, [ola.id], { recurrence: { kind: 'daily' }, startDate: addDays(today(), -29) });
    await backfillDays(task.id, ola.id, fam.parentId, 29);
    // Pretend 7 and 14 were already given during this streak.
    for (const t of [7, 14]) {
      await env.DB.prepare('INSERT INTO streak_award (id, member_id, threshold, streak_start, created_at) VALUES (?, ?, ?, ?, ?)')
        .bind(crypto.randomUUID(), ola.id, t, addDays(today(), -29), Date.now())
        .run();
    }
    rewardRng.rng = seededRng(3);
    const item = (await call('GET', '/v1/agenda', { token: ola.token })).body.items[0];
    const r = await reportAndApprove(fam, ola, item.occurrenceId);
    expect(r.body.drop.streakPack).toEqual({ threshold: 30 });
    const leg = await env.DB.prepare(
      "SELECT COUNT(*) AS n FROM member_item mi JOIN item i ON i.id = mi.item_id WHERE mi.member_id = ? AND mi.how = 'streak' AND i.rarity = 'legendary'",
    )
      .bind(ola.id)
      .first<any>();
    expect(leg.n).toBeGreaterThanOrEqual(1);
  });
});

describe('streak packs and shields', () => {
  /** n good days before today, with the day `missDaysAgo` ago missed. */
  async function streakWithMiss(n: number, missDaysAgo: number) {
    const { fam, ola } = await setup();
    await seedPack(fam.familyId, { common: 30, rare: 8, legendary: 2 });
    const task = await createTask(fam, [ola.id], { recurrence: { kind: 'daily' }, startDate: addDays(today(), -n) });
    await backfillDays(task.id, ola.id, fam.parentId, n);
    await env.DB.prepare('DELETE FROM completion WHERE occurrence_id = (SELECT id FROM occurrence WHERE task_id = ? AND date = ?)')
      .bind(task.id, addDays(today(), -missDaysAgo))
      .run();
    // 7 was given during this streak.
    await env.DB.prepare('INSERT INTO streak_award (id, member_id, threshold, streak_start, created_at) VALUES (?, ?, ?, ?, ?)')
      .bind(crypto.randomUUID(), ola.id, 7, addDays(today(), -n), Date.now())
      .run();
    rewardRng.rng = seededRng(5);
    return { fam, ola };
  }

  it('a shielded day does not count towards a pack: 14 calendar days, 13 complete, no pack', async () => {
    const { fam, ola } = await streakWithMiss(13, 6);
    const item = (await call('GET', '/v1/agenda', { token: ola.token })).body.items[0];
    const r = await reportAndApprove(fam, ola, item.occurrenceId);
    expect(r.body.drop.streakPack).toBeNull();
    const p = (await call('GET', `/v1/members/${ola.id}/points`, { token: ola.token })).body;
    expect(p.streak.current).toBe(13);
    expect(p.streak.nextPack).toMatchObject({ threshold: 14, daysLeft: 1 });
    expect(p.streak.shields.used).toEqual([addDays(today(), -6)]);
  });

  it('the 14th complete day across a shielded day gives the 14-day pack', async () => {
    const { fam, ola } = await streakWithMiss(14, 7);
    const item = (await call('GET', '/v1/agenda', { token: ola.token })).body.items[0];
    const r = await reportAndApprove(fam, ola, item.occurrenceId);
    expect(r.body.drop.streakPack).toEqual({ threshold: 14 });
    const awards = await env.DB.prepare('SELECT threshold, streak_start FROM streak_award WHERE member_id = ? ORDER BY threshold').bind(ola.id).all<any>();
    expect(awards.results.map((a: any) => a.threshold)).toEqual([7, 14]);
    expect(awards.results[1].streak_start).toBe(addDays(today(), -14));
  });
});

describe('stats', () => {
  it('shows history, on-time rate and sticker progress', async () => {
    const { fam, ola } = await setup();
    await seedPack(fam.familyId, { common: 4 });
    const task = await createTask(fam, [ola.id], { recurrence: { kind: 'daily' }, startDate: addDays(today(), -4), title: 'Codzienne' });
    await backfillDays(task.id, ola.id, fam.parentId, 4);
    await env.DB.prepare('DELETE FROM completion WHERE occurrence_id = (SELECT id FROM occurrence WHERE task_id = ? AND date = ?)')
      .bind(task.id, addDays(today(), -2))
      .run();
    const s = await call('GET', `/v1/members/${ola.id}/stats`, { token: fam.parentToken });
    expect(s.status).toBe(200);
    expect(s.body.onTimeRate30).toBeCloseTo(0.75);
    expect(s.body.approvedCount30).toBe(3);
    expect(s.body.history.map((h: any) => h.status)).toEqual(['approved', 'missed', 'approved', 'approved']);
    expect(s.body.stickersTotal).toBe(4);
  });
});

describe('bonus points from a parent ("Daj punkty")', () => {
  const give = (fam: Family, memberId: string, json: Record<string, unknown>, token = fam.parentToken) =>
    call('POST', `/v1/members/${memberId}/bonus`, { token, json: { clientOpId: opId(), ...json } });

  it('adds the points with the reason, shows it in the history and notifies the child', async () => {
    const fam = await registerFamily();
    const kid = await addChild(fam, 'Zosia');
    const r = await give(fam, kid.id, { amount: 20, reason: '  pomoc babci ' });
    expect(r.status).toBe(201);
    expect(r.body.balance).toBe(20);
    expect(r.body.entry).toMatchObject({ amount: 20, reason: 'bonus', note: 'pomoc babci', label: 'Bonus od rodzica: pomoc babci' });
    const p = await call('GET', '/v1/members/me/points', { token: kid.token });
    expect(p.body.balance).toBe(20);
    expect(p.body.earnedTotal).toBe(20);
    expect(p.body.ledger[0]).toMatchObject({ reason: 'bonus', label: 'Bonus od rodzica: pomoc babci', amount: 20 });
    const n = await env.DB.prepare("SELECT title, body FROM notification_outbox WHERE member_id = ? AND type = 'bonus'").bind(kid.id).first<any>();
    expect(n).toMatchObject({ title: 'Bonus! +20 pkt', body: 'Za: pomoc babci' });
  });

  it('is idempotent per key', async () => {
    const fam = await registerFamily();
    const kid = await addChild(fam);
    const key = opId();
    const [a, b] = await Promise.all([
      give(fam, kid.id, { amount: 5, reason: 'x', clientOpId: key }),
      give(fam, kid.id, { amount: 5, reason: 'x', clientOpId: key }),
    ]);
    expect([a.status, b.status].sort()).toEqual([200, 201]);
    expect(a.body.entry.id).toBe(b.body.entry.id);
    const p = await call('GET', `/v1/members/${kid.id}/points`, { token: fam.parentToken });
    expect(p.body.balance).toBe(5);
  });

  it('never subtracts and validates amount and reason', async () => {
    const fam = await registerFamily();
    const kid = await addChild(fam);
    for (const json of [
      { amount: -5, reason: 'kara' },
      { amount: 0, reason: 'nic' },
      { amount: 501, reason: 'dużo' },
      { amount: 2.5, reason: 'pół' },
      { amount: 10, reason: '   ' },
      { amount: 10, reason: 'x'.repeat(61) },
    ]) {
      expect((await give(fam, kid.id, json)).status).toBe(400);
    }
    expect((await give(fam, kid.id, { amount: 500, reason: 'x'.repeat(60) })).status).toBe(201);
  });

  it('only parents, only own family children', async () => {
    const fam = await registerFamily();
    const kid = await addChild(fam);
    const other = await registerFamily('Inni');
    expect((await give(fam, kid.id, { amount: 5, reason: 'x' }, kid.token)).status).toBe(403);
    expect((await give(other, kid.id, { amount: 5, reason: 'x' })).status).toBe(404);
    expect((await give(fam, fam.parentId, { amount: 5, reason: 'x' })).status).toBe(404);
  });
});
