import { addDays, localDateAt, zonedToEpoch } from '@choreapp/core';
import { afterEach, describe, expect, it } from 'vitest';
import { rewardRng } from '../src/services/rewards.js';
import { topUpOccurrences } from '../src/services/cron.js';
import { addChild, call, env, postTask, registerFamily, type Family } from './helpers.js';

const TZ = 'Europe/Warsaw';
const today = () => localDateAt(Date.now(), TZ);
const day = (n: number) => addDays(today(), n);
let op = 0;
const opId = () => `pz-${Date.now()}-${op++}`;

afterEach(() => {
  rewardRng.rng = Math.random;
});

async function setup() {
  const fam = await registerFamily();
  const ola = await addChild(fam, 'Ola');
  const kuba = await addChild(fam, 'Kuba');
  return { fam, ola, kuba };
}

async function daily(fam: Family, assignees: string[], extra: Record<string, unknown> = {}) {
  const r = await postTask(fam.parentToken, { title: 'Zęby', icon: 'tooth', assignees, startDate: today(), recurrence: { kind: 'daily' }, points: 10, ...extra });
  expect(r.status).toBe(201);
  return r.body;
}

function pause(fam: Family, memberIds: string[], startDate: string, endDate: string, reason: string | null = 'sick') {
  return call('POST', '/v1/pauses', { token: fam.parentToken, json: { memberIds, startDate, endDate, reason } });
}

/** Dates in [from, to] on which the child has the task (as the child's own agenda shows it). */
async function daysOf(token: string, from: string, to: string): Promise<string[]> {
  const r = await call('GET', `/v1/agenda?from=${from}&to=${to}`, { token });
  expect(r.status).toBe(200);
  return r.body.items.map((i: any) => i.date);
}

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => day(a + i));

describe('pause: taking a child off their tasks', () => {
  it('takes the child out of the days in the range; the child and the adults see the pause', async () => {
    const { fam, ola } = await setup();
    await daily(fam, [ola.id]);
    expect(await daysOf(ola.token, day(0), day(5))).toEqual(range(0, 5));
    const r = await pause(fam, [ola.id], day(1), day(3));
    expect(r.status).toBe(201);
    expect(r.body).toEqual([{ id: expect.any(String), memberId: ola.id, startDate: day(1), endDate: day(3), reason: 'sick' }]);
    expect(await daysOf(ola.token, day(0), day(5))).toEqual([day(0), day(4), day(5)]);

    const child = await call('GET', `/v1/agenda?from=${day(0)}&to=${day(5)}`, { token: ola.token });
    expect(child.body.pauses).toEqual(r.body);
    // The parent's Dziś (today only) doesn't show it, the week does.
    expect((await call('GET', '/v1/agenda?overdue=1', { token: fam.parentToken })).body.pauses).toEqual([]);
    const week = await call('GET', `/v1/week?start=${day(1)}`, { token: fam.parentToken });
    expect(week.body.pauses.map((p: any) => p.memberId)).toEqual([ola.id]);
    expect((await call('GET', '/v1/pauses', { token: fam.parentToken })).body).toEqual(r.body);
    // The skips carry the pause (so cancelling it finds them).
    const skips = await env.DB.prepare('SELECT COUNT(*) AS n FROM occurrence_skip WHERE pause_id = ?').bind(r.body[0].id).first<{ n: number }>();
    expect(skips!.n).toBe(3);
  });

  it('a pause for several children makes one pause each; a child only sees their own', async () => {
    const { fam, ola, kuba } = await setup();
    const r = await pause(fam, [ola.id, kuba.id], day(0), day(2), 'trip');
    expect(r.status).toBe(201);
    expect(r.body.map((p: any) => p.memberId).sort()).toEqual([ola.id, kuba.id].sort());
    const own = await call('GET', `/v1/agenda?from=${day(0)}&to=${day(2)}`, { token: ola.token });
    expect(own.body.pauses.map((p: any) => p.memberId)).toEqual([ola.id]);
    // Asking for the sibling changes nothing for a child.
    const other = await call('GET', `/v1/agenda?from=${day(0)}&to=${day(2)}&member=${kuba.id}`, { token: ola.token });
    expect(other.body.pauses.map((p: any) => p.memberId)).toEqual([ola.id]);
    expect((await call('GET', '/v1/agenda', { token: fam.parentToken })).body.pauses).toHaveLength(2);
  });

  it('on a shared task only the paused child is taken out', async () => {
    const { fam, ola, kuba } = await setup();
    await daily(fam, [ola.id, kuba.id], { sharedMode: 'each' });
    await daily(fam, [ola.id, kuba.id], { title: 'Śmieci', icon: 'broom', sharedMode: 'any' });
    await pause(fam, [ola.id], day(0), day(1));
    expect(await daysOf(ola.token, day(0), day(1))).toEqual([]);
    expect(await daysOf(kuba.token, day(0), day(1))).toEqual([day(0), day(0), day(1), day(1)]);
    const items = (await call('GET', `/v1/agenda?from=${day(0)}&to=${day(0)}`, { token: fam.parentToken })).body.items;
    expect(items).toHaveLength(2);
    for (const i of items) expect(i.children.map((c: any) => c.memberId)).toEqual([kuba.id]);
    // Nothing on these days is cancelled as a whole.
    const cancelled = await env.DB.prepare(
      'SELECT COUNT(*) AS n FROM occurrence o JOIN task t ON t.id = o.task_id WHERE t.family_id = ? AND o.cancelled_at IS NOT NULL',
    )
      .bind(fam.familyId)
      .first<{ n: number }>();
    expect(cancelled!.n).toBe(0);
  });

  it('reported and approved days stay as they are; no points move', async () => {
    const { fam, ola } = await setup();
    rewardRng.rng = () => 0.99;
    await daily(fam, [ola.id], { title: 'A' });
    await daily(fam, [ola.id], { title: 'B', icon: 'broom' });
    const [a, b] = (await call('GET', '/v1/agenda', { token: ola.token })).body.items;
    const repA = await call('POST', `/v1/occurrences/${a.occurrenceId}/report`, { token: ola.token, json: { clientOpId: opId() } });
    await call('POST', `/v1/completions/${repA.body.completionId}/approve`, { token: fam.parentToken });
    await call('POST', `/v1/occurrences/${b.occurrenceId}/report`, { token: ola.token, json: { clientOpId: opId() } });
    const before = (await call('GET', `/v1/members/${ola.id}/points`, { token: fam.parentToken })).body.balance;
    await pause(fam, [ola.id], day(0), day(2));
    const now = (await call('GET', '/v1/agenda', { token: ola.token })).body.items;
    expect(now.map((i: any) => [i.title, i.children[0].state])).toEqual([
      ['A', 'approved'],
      ['B', 'reported'],
    ]);
    expect((await call('GET', `/v1/members/${ola.id}/points`, { token: fam.parentToken })).body.balance).toBe(before);
    // The waiting report can still be approved.
    expect((await call('GET', '/v1/approvals', { token: fam.parentToken })).body).toHaveLength(1);
    expect(await daysOf(ola.token, day(1), day(2))).toEqual([]);
  });

  it('days generated later (cron top-up, reads, new tasks) are paused too', async () => {
    const { fam, ola, kuba } = await setup();
    await daily(fam, [ola.id, kuba.id]);
    // Beyond the two-week horizon: no days exist there yet.
    await pause(fam, [ola.id], day(16), day(18));
    const exist = await env.DB.prepare(
      'SELECT COUNT(*) AS n FROM occurrence o JOIN task t ON t.id = o.task_id WHERE t.family_id = ? AND o.date >= ?',
    )
      .bind(fam.familyId, day(16))
      .first<{ n: number }>();
    expect(exist!.n).toBe(0);
    // The cron of a later day tops the horizon up: days 16 to 19 are new.
    await topUpOccurrences(env.DB, fam.familyId, day(5), day(1));
    const skipped = await env.DB.prepare(
      `SELECT o.date FROM occurrence_skip s JOIN occurrence o ON o.id = s.occurrence_id WHERE s.member_id = ? AND s.pause_id IS NOT NULL ORDER BY o.date`,
    )
      .bind(ola.id)
      .all<{ date: string }>();
    expect(skipped.results.map((r) => r.date)).toEqual(range(16, 18));
    expect(await daysOf(ola.token, day(15), day(19))).toEqual([day(15), day(19)]);
    expect(await daysOf(kuba.token, day(15), day(19))).toEqual(range(15, 19));

    // A task added during a pause, and days filled in by a read.
    await pause(fam, [ola.id], day(0), day(1));
    await postTask(fam.parentToken, { title: 'Nowe', icon: 'broom', assignees: [ola.id], startDate: day(1), recurrence: { kind: 'once' }, points: 5 });
    expect(await daysOf(ola.token, day(0), day(1))).toEqual([]);
    expect(await daysOf(ola.token, day(30), day(32))).toEqual(range(30, 32));
    await pause(fam, [ola.id], day(40), day(41));
    expect(await daysOf(ola.token, day(39), day(42))).toEqual([day(39), day(42)]);
  });

  it('an edited series keeps the pause on its new days', async () => {
    const { fam, ola } = await setup();
    const t = await daily(fam, [ola.id]);
    await pause(fam, [ola.id], day(2), day(4));
    const edited = await call('PATCH', `/v1/tasks/${t.id}`, {
      token: fam.parentToken,
      json: { title: 'Zęby wieczorem', icon: 'tooth', assignees: [ola.id], startDate: today(), recurrence: { kind: 'daily' }, points: 20, fromTomorrow: true },
    });
    expect(edited.status).toBe(200);
    const items = (await call('GET', `/v1/agenda?from=${day(0)}&to=${day(6)}`, { token: ola.token })).body.items;
    expect(items.map((i: any) => i.date)).toEqual([day(0), day(1), day(5), day(6)]);
    expect(items.slice(1).every((i: any) => i.title === 'Zęby wieczorem')).toBe(true);
  });
});

describe('pause: streaks', () => {
  it('a missed day inside a pause is as if the task never existed', async () => {
    const { fam, ola } = await setup();
    const t = await postTask(fam.parentToken, { title: 'Zęby', icon: 'tooth', assignees: [ola.id], startDate: day(-3), recurrence: { kind: 'daily' }, points: 10 });
    // Three past days on time, then the middle one undone (the child was ill).
    await env.DB.prepare('UPDATE task SET created_at = ? WHERE id = ?').bind(zonedToEpoch(day(-3), '06:00', TZ), t.body.id).run();
    for (const n of [-3, -2, -1]) {
      await env.DB.prepare('INSERT OR IGNORE INTO occurrence (id, task_id, date) VALUES (?, ?, ?)').bind(crypto.randomUUID(), t.body.id, day(n)).run();
      if (n === -2) continue;
      const occ = (await env.DB.prepare('SELECT id FROM occurrence WHERE task_id = ? AND date = ?').bind(t.body.id, day(n)).first<{ id: string }>())!;
      const at = zonedToEpoch(day(n), '17:00', TZ);
      await env.DB.prepare(
        "INSERT INTO completion (id, occurrence_id, member_id, status, reported_at, reviewed_at, reviewed_by) VALUES (?, ?, ?, 'approved', ?, ?, ?)",
      )
        .bind(crypto.randomUUID(), occ.id, ola.id, at, at + 60_000, fam.parentId)
        .run();
    }
    const streak = async () => (await call('GET', `/v1/members/${ola.id}/points`, { token: fam.parentToken })).body.streak;
    expect((await streak()).current).toBe(1);
    // The parent catches up: she was ill on day -2 (a pause may start up to a week back).
    expect((await pause(fam, [ola.id], day(-2), day(-2))).status).toBe(201);
    expect((await streak()).current).toBe(2);
    // The overdue day is gone from Dziś too.
    expect((await call('GET', '/v1/agenda?overdue=1', { token: ola.token })).body.items.filter((i: any) => i.date < today())).toEqual([]);
  });

  it('paused days neither extend nor break the streak, and spend no shield', async () => {
    const { fam, ola } = await setup();
    await daily(fam, [ola.id]);
    await pause(fam, [ola.id], day(0), day(3));
    const s = (await call('GET', `/v1/members/${ola.id}/points`, { token: fam.parentToken })).body.streak;
    expect(s.current).toBe(0);
    expect(s.todayLeft).toBe(0);
    expect(s.shields.used).toEqual([]);
  });

  it('a pause that leaves only done tasks on today does not add today to the streak (QA 1.0.31 r1)', async () => {
    const { fam, ola } = await setup();
    rewardRng.rng = () => 0.99;
    await daily(fam, [ola.id], { title: 'A' });
    await daily(fam, [ola.id], { title: 'B', icon: 'broom' });
    const [a] = (await call('GET', '/v1/agenda', { token: ola.token })).body.items;
    const rep = await call('POST', `/v1/occurrences/${a.occurrenceId}/report`, { token: ola.token, json: { clientOpId: opId() } });
    await call('POST', `/v1/completions/${rep.body.completionId}/approve`, { token: fam.parentToken });
    const streak = async () => (await call('GET', `/v1/members/${ola.id}/points`, { token: fam.parentToken })).body.streak;
    expect((await streak()).todayLeft).toBe(1);
    // The pause takes out B, the only open task: A (done) stays, but the day is neutral.
    const created = await pause(fam, [ola.id], day(0), day(2));
    const s = await streak();
    expect(s.current).toBe(0);
    expect(s.longest).toBe(0);
    expect(s.todayLeft).toBe(0);
    expect((await call('GET', `/v1/members/${ola.id}/stats`, { token: fam.parentToken })).body.streak.current).toBe(0);
    // Cancelled: today counts again (A done, B open → not complete yet, the hint is back).
    expect((await call('DELETE', `/v1/pauses/${created.body[0].id}`, { token: fam.parentToken })).status).toBe(200);
    expect((await streak()).todayLeft).toBe(1);
  });

  it('the streak continues across a past pause; done days inside it do not count', async () => {
    const { fam, ola } = await setup();
    const t = await postTask(fam.parentToken, { title: 'Zęby', icon: 'tooth', assignees: [ola.id], startDate: day(-5), recurrence: { kind: 'daily' }, points: 10 });
    await env.DB.prepare('UPDATE task SET created_at = ? WHERE id = ?').bind(zonedToEpoch(day(-5), '06:00', TZ), t.body.id).run();
    // Done on time on -5, -4, -3 (in the pause, before it was entered) and -1; -2 missed (ill).
    for (const n of [-5, -4, -3, -2, -1]) {
      await env.DB.prepare('INSERT OR IGNORE INTO occurrence (id, task_id, date) VALUES (?, ?, ?)').bind(crypto.randomUUID(), t.body.id, day(n)).run();
      if (n === -2) continue;
      const occ = (await env.DB.prepare('SELECT id FROM occurrence WHERE task_id = ? AND date = ?').bind(t.body.id, day(n)).first<{ id: string }>())!;
      const at = zonedToEpoch(day(n), '17:00', TZ);
      await env.DB.prepare(
        "INSERT INTO completion (id, occurrence_id, member_id, status, reported_at, reviewed_at, reviewed_by) VALUES (?, ?, ?, 'approved', ?, ?, ?)",
      )
        .bind(crypto.randomUUID(), occ.id, ola.id, at, at + 60_000, fam.parentId)
        .run();
    }
    const streak = async () => (await call('GET', `/v1/members/${ola.id}/points`, { token: fam.parentToken })).body.streak;
    expect((await streak()).current).toBe(1);
    expect((await pause(fam, [ola.id], day(-3), day(-2))).status).toBe(201);
    // -5, -4, (pause: -3 done, -2 missed), -1: three days, not four, and not broken.
    const s = await streak();
    expect(s.current).toBe(3);
    expect(s.longest).toBe(3);
    expect(s.shields.used).toEqual([]);
  });
});

describe('pause: shortening and cancelling', () => {
  it('cancelling gives back the days it took, never days the parent took out by hand', async () => {
    const { fam, ola, kuba } = await setup();
    await daily(fam, [ola.id, kuba.id]);
    await daily(fam, [ola.id], { title: 'Sama', icon: 'broom' });
    const days = async () => (await call('GET', `/v1/agenda?from=${day(0)}&to=${day(4)}`, { token: ola.token })).body.items.map((i: any) => `${i.date} ${i.title}`);
    const all = await days();
    // By hand: day 2 of the shared task without Ola; day 3 of her own task deleted.
    const shared2 = (await call('GET', `/v1/agenda?from=${day(2)}&to=${day(2)}`, { token: ola.token })).body.items.find((i: any) => i.title === 'Zęby');
    expect((await call('DELETE', `/v1/occurrences/${shared2.occurrenceId}?member=${ola.id}`, { token: fam.parentToken })).status).toBe(200);
    const own3 = (await call('GET', `/v1/agenda?from=${day(3)}&to=${day(3)}`, { token: ola.token })).body.items.find((i: any) => i.title === 'Sama');
    expect((await call('DELETE', `/v1/occurrences/${own3.occurrenceId}`, { token: fam.parentToken })).status).toBe(200);
    const byHand = await days();

    const p = (await pause(fam, [ola.id], day(0), day(4))).body[0];
    expect(await days()).toEqual([]);
    const del = await call('DELETE', `/v1/pauses/${p.id}`, { token: fam.parentToken });
    expect(del.status).toBe(200);
    expect(del.body.pause).toBeNull();
    expect(await days()).toEqual(byHand);
    expect(byHand).toHaveLength(all.length - 2);
    expect((await call('GET', '/v1/pauses', { token: fam.parentToken })).body).toEqual([]);
    expect((await call('GET', `/v1/agenda?from=${day(0)}&to=${day(4)}`, { token: ola.token })).body.pauses).toEqual([]);
  });

  it('shortening gives back the later days; moving the end out pauses more', async () => {
    const { fam, ola } = await setup();
    await daily(fam, [ola.id]);
    const p = (await pause(fam, [ola.id], day(0), day(5))).body[0];
    const short = await call('PATCH', `/v1/pauses/${p.id}`, { token: fam.parentToken, json: { endDate: day(1) } });
    expect(short.status).toBe(200);
    expect(short.body.endDate).toBe(day(1));
    expect(await daysOf(ola.token, day(0), day(6))).toEqual(range(2, 6));
    const longer = await call('PATCH', `/v1/pauses/${p.id}`, { token: fam.parentToken, json: { endDate: day(3) } });
    expect(longer.status).toBe(200);
    expect(await daysOf(ola.token, day(0), day(6))).toEqual(range(4, 6));
  });

  it('a pause that is on ends yesterday: past days stay paused, today comes back', async () => {
    const { fam, ola } = await setup();
    const t = await postTask(fam.parentToken, { title: 'Zęby', icon: 'tooth', assignees: [ola.id], startDate: day(-2), recurrence: { kind: 'daily' }, points: 10 });
    for (const n of [-2, -1]) {
      await env.DB.prepare('INSERT OR IGNORE INTO occurrence (id, task_id, date) VALUES (?, ?, ?)').bind(crypto.randomUUID(), t.body.id, day(n)).run();
    }
    const p = (await pause(fam, [ola.id], day(-2), day(3))).body[0];
    expect(await daysOf(ola.token, day(-2), day(4))).toEqual([day(4)]);
    // Ending it yesterday by hand, or "Zakończ pauzę": the same.
    const ended = await call('DELETE', `/v1/pauses/${p.id}`, { token: fam.parentToken });
    expect(ended.body.pause).toMatchObject({ startDate: day(-2), endDate: day(-1) });
    expect(await daysOf(ola.token, day(-2), day(4))).toEqual(range(0, 4));
    const s = (await call('GET', `/v1/members/${ola.id}/points`, { token: fam.parentToken })).body.streak;
    expect(s.current).toBe(0);
    expect(s.shields.used).toEqual([]);
    // A finished pause can't be changed.
    expect((await call('PATCH', `/v1/pauses/${p.id}`, { token: fam.parentToken, json: { endDate: day(2) } })).status).toBe(409);
    expect((await call('DELETE', `/v1/pauses/${p.id}`, { token: fam.parentToken })).status).toBe(409);
  });

  it('overlapping pauses: when one goes, the other keeps its days', async () => {
    const { fam, ola } = await setup();
    await daily(fam, [ola.id]);
    const a = (await pause(fam, [ola.id], day(0), day(3))).body[0];
    await pause(fam, [ola.id], day(2), day(5));
    expect(await daysOf(ola.token, day(0), day(6))).toEqual([day(6)]);
    await call('DELETE', `/v1/pauses/${a.id}`, { token: fam.parentToken });
    expect(await daysOf(ola.token, day(0), day(6))).toEqual([day(0), day(1), day(6)]);
  });
});

describe('pause: who may do what', () => {
  it('only adults of the family, only for its children, only sensible dates', async () => {
    const { fam, ola } = await setup();
    const other = await registerFamily('Nowakowie');
    const stranger = await addChild(other, 'Zosia');
    expect((await call('POST', '/v1/pauses', { token: ola.token, json: { memberIds: [ola.id], startDate: day(0), endDate: day(1) } })).status).toBe(403);
    expect((await pause(fam, [stranger.id], day(0), day(1))).body.error).toBe('assignee_not_child');
    expect((await pause(fam, [fam.parentId], day(0), day(1))).body.error).toBe('assignee_not_child');
    expect((await pause(fam, [ola.id], day(2), day(1))).status).toBe(400);
    expect((await pause(fam, [ola.id], day(0), day(92))).status).toBe(400);
    expect((await pause(fam, [ola.id], day(0), day(91))).status).toBe(201);
    expect((await pause(fam, [ola.id], day(-8), day(0))).status).toBe(409);
    // Wholly in the past week ("she was ill yesterday") is fine; it is finished at once.
    const past = await pause(fam, [ola.id], day(-3), day(-1));
    expect(past.status).toBe(201);
    expect((await call('DELETE', `/v1/pauses/${past.body[0].id}`, { token: fam.parentToken })).status).toBe(409);
    expect((await call('POST', '/v1/pauses', { token: fam.parentToken, json: { memberIds: [ola.id], startDate: day(0), endDate: day(1), reason: 'party' } })).status).toBe(400);
    const p = (await pause(fam, [ola.id], day(0), day(1), null)).body[0];
    expect(p.reason).toBeNull();
    expect((await call('DELETE', `/v1/pauses/${p.id}`, { token: other.parentToken })).status).toBe(404);
    expect((await call('PATCH', `/v1/pauses/${p.id}`, { token: other.parentToken, json: { endDate: day(0) } })).status).toBe(404);
    expect((await call('DELETE', `/v1/pauses/${p.id}`, { token: ola.token })).status).toBe(403);
    expect((await call('GET', '/v1/pauses', { token: ola.token })).status).toBe(403);
    expect((await call('GET', '/v1/pauses', { token: other.parentToken })).body).toEqual([]);
    // Shorter than its start, or before yesterday: no.
    expect((await call('PATCH', `/v1/pauses/${p.id}`, { token: fam.parentToken, json: { endDate: day(-1) } })).status).toBe(400);
  });
});
