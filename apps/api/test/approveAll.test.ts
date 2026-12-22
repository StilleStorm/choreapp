import { addDays, localDateAt } from '@choreapp/core';
import { afterEach, describe, expect, it } from 'vitest';
import { rewardRng } from '../src/services/rewards.js';
import { addChild, call, env, postTask, registerFamily, type Family } from './helpers.js';

const TZ = 'Europe/Warsaw';
const today = () => localDateAt(Date.now(), TZ);
let op = 0;
const opId = () => `aa-${Date.now()}-${op++}`;

afterEach(() => {
  rewardRng.rng = Math.random;
});

/** A family whose only sticker pool is empty (drops pay fallback points), so results don't depend on chance. */
async function setup() {
  const fam = await registerFamily();
  await env.DB.prepare('INSERT OR REPLACE INTO pack_setting (family_id, pack_id, active) SELECT ?, id, 0 FROM pack WHERE family_id IS NULL').bind(fam.familyId).run();
  const ola = await addChild(fam, 'Ola');
  const kuba = await addChild(fam, 'Kuba');
  return { fam, ola, kuba };
}

async function task(fam: Family, assignees: string[], title: string, extra: Record<string, unknown> = {}) {
  const r = await postTask(fam.parentToken, { title, icon: 'broom', assignees, startDate: today(), recurrence: { kind: 'once' }, points: 10, ...extra });
  expect(r.status).toBe(201);
  return r.body;
}

/** The child reports every task of theirs shown for the range; returns the completion ids in order. */
async function reportAll(child: { token: string }, q = ''): Promise<string[]> {
  const items = (await call('GET', `/v1/agenda${q}`, { token: child.token })).body.items;
  const ids: string[] = [];
  for (const i of items) {
    if (i.children[0].state !== 'todo' && i.children[0].state !== 'overdue') continue;
    const r = await call('POST', `/v1/occurrences/${i.occurrenceId}/report`, { token: child.token, json: { clientOpId: opId() } });
    ids.push(r.body.completionId);
  }
  return ids;
}

async function ledger(memberId: string): Promise<{ amount: number; reason: string }[]> {
  const r = await env.DB.prepare('SELECT amount, reason FROM points_ledger WHERE member_id = ? ORDER BY created_at, rowid').bind(memberId).all<{ amount: number; reason: string }>();
  return r.results;
}

/** Two families with the same tasks and reports: one approves one by one, the other all at once. */
async function twins() {
  const a = await setup();
  const b = await setup();
  for (const f of [a, b]) {
    await task(f.fam, [f.ola.id], 'Pokój');
    await task(f.fam, [f.ola.id], 'Lekcje', { points: 20 });
    await task(f.fam, [f.kuba.id], 'Śmieci', { points: 5 });
    await task(f.fam, [f.ola.id, f.kuba.id], 'Zmywarka', { sharedMode: 'any' });
  }
  return { a, b };
}

describe('approve all ("Zatwierdź wszystkie")', () => {
  it('gives the same points, drops and ledger as approving one by one', async () => {
    rewardRng.rng = () => 0.99;
    const { a, b } = await twins();
    const single = [...(await reportAll(a.ola)), ...(await reportAll(a.kuba))];
    const batch = [...(await reportAll(b.ola)), ...(await reportAll(b.kuba))];
    for (const id of single) await call('POST', `/v1/completions/${id}/approve`, { token: a.fam.parentToken });
    const r = await call('POST', '/v1/completions/approve-all', { token: b.fam.parentToken, json: { completionIds: batch, clientOpId: opId() } });
    expect(r.status).toBe(200);
    // Kuba's "Zmywarka" was closed when Ola's was approved ("one of you").
    expect(r.body.items.map((i: any) => i.status)).toEqual(['approved', 'approved', 'approved', 'approved', 'gone']);
    // Ola's reports come in the agenda's order: Lekcje (20), Pokój, Zmywarka.
    expect(r.body.items[0]).toMatchObject({ points: 20, drop: { points: 20 } });
    for (const kid of ['ola', 'kuba'] as const) {
      expect(await ledger(b[kid].id)).toEqual(await ledger(a[kid].id));
    }
    const statuses = async (fam: Family) =>
      (
        await env.DB.prepare(
          'SELECT c.status, COUNT(*) AS n FROM completion c JOIN occurrence o ON o.id = c.occurrence_id JOIN task t ON t.id = o.task_id WHERE t.family_id = ? GROUP BY c.status ORDER BY c.status',
        )
          .bind(fam.familyId)
          .all()
      ).results;
    expect(await statuses(b.fam)).toEqual(await statuses(a.fam));
    // The same notifications to the children (one per approval).
    const pushes = async (id: string) =>
      (await env.DB.prepare("SELECT title FROM notification_outbox WHERE member_id = ? AND type = 'approved' ORDER BY rowid").bind(id).all()).results;
    expect(await pushes(b.ola.id)).toEqual(await pushes(a.ola.id));
    expect(await pushes(b.kuba.id)).toEqual(await pushes(a.kuba.id));
    // Streaks too.
    const streak = async (f: { fam: Family; ola: { id: string } }) => (await call('GET', `/v1/members/${f.ola.id}/points`, { token: f.fam.parentToken })).body.streak;
    expect(await streak(b)).toEqual(await streak(a));
    expect((await call('GET', '/v1/approvals', { token: b.fam.parentToken })).body).toEqual([]);
  });

  it('is idempotent: a retry with the same key approves nothing twice and says what the first did', async () => {
    rewardRng.rng = () => 0.99;
    const { fam, ola } = await setup();
    await task(fam, [ola.id], 'Pokój');
    await task(fam, [ola.id], 'Lekcje', { points: 20 });
    const ids = await reportAll(ola);
    const key = opId();
    const first = await call('POST', '/v1/completions/approve-all', { token: fam.parentToken, json: { completionIds: ids, clientOpId: key } });
    const before = await ledger(ola.id);
    const again = await call('POST', '/v1/completions/approve-all', { token: fam.parentToken, json: { completionIds: ids, clientOpId: key } });
    expect(again.status).toBe(200);
    expect(again.body.items).toEqual(first.body.items.map((i: any) => ({ completionId: i.completionId, status: 'approved', points: i.points, drop: null })));
    expect(await ledger(ola.id)).toEqual(before);
    const pushes = await env.DB.prepare("SELECT COUNT(*) AS n FROM notification_outbox WHERE member_id = ? AND type = 'approved'").bind(ola.id).first<{ n: number }>();
    expect(pushes!.n).toBe(2);
    // Another key: those are simply not waiting any more.
    const other = await call('POST', '/v1/completions/approve-all', { token: fam.parentToken, json: { completionIds: ids, clientOpId: opId() } });
    expect(other.body.items.map((i: any) => i.status)).toEqual(['gone', 'gone']);
    expect(await ledger(ola.id)).toEqual(before);
  });

  it('leaves late reports for a decision one by one', async () => {
    rewardRng.rng = () => 0.99;
    const { fam, ola } = await setup();
    // Two days ago, existing before its deadline: reported now = late, past the grace.
    const old = await task(fam, [ola.id], 'Stare', { startDate: addDays(today(), -2) });
    await env.DB.prepare('UPDATE task SET created_at = ? WHERE id = ?').bind(Date.now() - 4 * 86_400_000, old.id).run();
    // Added after its deadline (00:01 today): never late.
    await task(fam, [ola.id], 'Dopisane', { dueTime: '00:01' });
    await task(fam, [ola.id], 'Dzisiaj');
    const ids = await reportAll(ola, `?from=${addDays(today(), -2)}&to=${today()}`);
    expect(ids).toHaveLength(3);
    const approvals = (await call('GET', '/v1/approvals', { token: fam.parentToken })).body;
    const late = approvals.filter((a: any) => a.late).map((a: any) => a.completionId);
    expect(late).toHaveLength(1);
    const r = await call('POST', '/v1/completions/approve-all', { token: fam.parentToken, json: { completionIds: ids, clientOpId: opId() } });
    const byId = new Map(r.body.items.map((i: any) => [i.completionId, i.status]));
    expect(byId.get(late[0])).toBe('late');
    expect([...byId.values()].filter((s) => s === 'approved')).toHaveLength(2);
    const left = (await call('GET', '/v1/approvals', { token: fam.parentToken })).body;
    expect(left.map((a: any) => a.completionId)).toEqual(late);
  });

  it('the praise reaches the child: in the notification and at the done task', async () => {
    rewardRng.rng = () => 0.99;
    const { fam, ola } = await setup();
    await task(fam, [ola.id], 'Pokój');
    const ids = await reportAll(ola);
    const r = await call('POST', '/v1/completions/approve-all', {
      token: fam.parentToken,
      json: { completionIds: ids, clientOpId: opId(), comment: '  Super, dziękuję!  ' },
    });
    expect(r.body.items[0].status).toBe('approved');
    const item = (await call('GET', '/v1/agenda', { token: ola.token })).body.items[0];
    expect(item.children[0]).toMatchObject({ state: 'approved', praise: 'Super, dziękuję!' });
    const push = await env.DB.prepare("SELECT body FROM notification_outbox WHERE member_id = ? AND type = 'approved'").bind(ola.id).first<{ body: string }>();
    expect(push!.body).toBe('Pokój · Super, dziękuję!');
    // Without praise: as before.
    await task(fam, [ola.id], 'Lekcje');
    const more = await reportAll(ola);
    await call('POST', '/v1/completions/approve-all', { token: fam.parentToken, json: { completionIds: more, clientOpId: opId(), comment: '' } });
    const lekcje = (await call('GET', '/v1/agenda', { token: ola.token })).body.items.find((i: any) => i.title === 'Lekcje');
    expect(lekcje.children[0].praise).toBeNull();
  });

  it('only adults, only their own family, within limits', async () => {
    const { fam, ola } = await setup();
    await task(fam, [ola.id], 'Pokój');
    const ids = await reportAll(ola);
    const other = await setup();
    expect((await call('POST', '/v1/completions/approve-all', { token: ola.token, json: { completionIds: ids, clientOpId: opId() } })).status).toBe(403);
    const foreign = await call('POST', '/v1/completions/approve-all', { token: other.fam.parentToken, json: { completionIds: ids, clientOpId: opId() } });
    expect(foreign.body.items).toEqual([{ completionId: ids[0], status: 'gone' }]);
    expect((await call('GET', '/v1/approvals', { token: fam.parentToken })).body).toHaveLength(1);
    const tooMany = Array.from({ length: 16 }, (_, i) => `c-${i}`);
    expect((await call('POST', '/v1/completions/approve-all', { token: fam.parentToken, json: { completionIds: tooMany, clientOpId: opId() } })).status).toBe(400);
    expect((await call('POST', '/v1/completions/approve-all', { token: fam.parentToken, json: { completionIds: ids, clientOpId: opId(), comment: 'x'.repeat(81) } })).status).toBe(400);
    expect((await call('POST', '/v1/completions/approve-all', { token: fam.parentToken, json: { completionIds: ids } })).status).toBe(400);
  });
});
