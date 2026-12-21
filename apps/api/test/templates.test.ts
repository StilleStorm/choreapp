import { addDays, localDateAt } from '@choreapp/core';
import { describe, expect, it } from 'vitest';
import { addChild, call, env, postTask, registerFamily, type Family } from './helpers.js';

const today = () => localDateAt(Date.now(), 'Europe/Warsaw');
const tomorrow = () => addDays(today(), 1);

async function setup() {
  const fam = await registerFamily();
  const ola = await addChild(fam, 'Ola');
  const zosia = await addChild(fam, 'Zosia');
  return { fam, ola, zosia };
}

function newTemplate(fam: Family, extra: Record<string, unknown> = {}) {
  return call('POST', '/v1/templates', {
    token: fam.parentToken,
    json: { title: 'Umyj zęby', icon: 'tooth', recurrence: { kind: 'daily' }, points: 5, dueTime: '20:00', ...extra },
  });
}

function assign(fam: Family, templateId: string, assignees: string[], extra: Record<string, unknown> = {}) {
  return postTask(fam.parentToken, { title: 'Umyj zęby', icon: 'tooth', recurrence: { kind: 'daily' }, points: 5, dueTime: '20:00', startDate: today(), assignees, templateId, ...extra });
}

async function agenda(token: string, from = today(), to = from) {
  return (await call('GET', `/v1/agenda?from=${from}&to=${to}`, { token })).body.items as any[];
}

async function complete(memberId: string, occurrenceId: string, status = 'approved') {
  await env.DB.prepare('INSERT INTO completion (id, occurrence_id, member_id, status, reported_at) VALUES (?, ?, ?, ?, ?)')
    .bind(crypto.randomUUID(), occurrenceId, memberId, status, Date.now())
    .run();
}

describe('templates (the "Zadania" menu)', () => {
  it('creates, lists and shows a template with its active series and badges', async () => {
    const { fam, ola, zosia } = await setup();
    const t = await newTemplate(fam, { defaultAssignees: [ola.id] });
    expect(t.status).toBe(201);
    expect(t.body).toMatchObject({ title: 'Umyj zęby', recurrenceText: 'Codziennie', points: 5, dueTime: '20:00', defaultAssignees: [ola.id], activeSeries: [], activeMembers: [] });

    const a = await assign(fam, t.body.id, [ola.id, zosia.id]);
    expect(a.status).toBe(201);
    expect(a.body.templateId).toBe(t.body.id);

    const list = await call('GET', '/v1/templates', { token: fam.parentToken });
    expect(list.body).toHaveLength(1);
    expect(list.body[0].activeMembers.sort()).toEqual([ola.id, zosia.id].sort());
    expect(list.body[0].defaultAssignees.sort()).toEqual([ola.id, zosia.id].sort()); // remembers the last children

    const detail = await call('GET', `/v1/templates/${t.body.id}`, { token: fam.parentToken });
    expect(detail.body.activeSeries.map((s: any) => s.id)).toEqual([a.body.id]);
  });

  it('assigning never changes the template, and one-offs show the last date', async () => {
    const { fam, ola } = await setup();
    const t = await newTemplate(fam, { title: 'Wypuść kaczki', icon: 'duck', recurrence: { kind: 'once' }, points: 10, dueTime: null });
    const day = addDays(today(), 2);
    const a = await assign(fam, t.body.id, [ola.id], { title: 'Wypuść kaczki wcześnie', icon: 'duck', recurrence: { kind: 'once' }, points: 20, startDate: day });
    expect(a.body).toMatchObject({ title: 'Wypuść kaczki wcześnie', points: 20 });
    const detail = (await call('GET', `/v1/templates/${t.body.id}`, { token: fam.parentToken })).body;
    expect(detail).toMatchObject({ title: 'Wypuść kaczki', points: 10, lastDate: day, upcoming: 1, activeMembers: [ola.id] });
    expect((await call('GET', '/v1/templates', { token: fam.parentToken })).body).toHaveLength(1);
  });

  it('the detail lists upcoming one-offs (soonest first) with whether they can still be changed', async () => {
    const { fam, ola, zosia } = await setup();
    const t = (await newTemplate(fam, { recurrence: { kind: 'once' }, dueTime: null })).body;
    const once = { recurrence: { kind: 'once' }, dueTime: null };
    const later = (await assign(fam, t.id, [zosia.id], { ...once, startDate: tomorrow() })).body;
    const now = (await assign(fam, t.id, [ola.id], once)).body;

    let detail = (await call('GET', `/v1/templates/${t.id}`, { token: fam.parentToken })).body;
    expect(detail.upcomingOnce.map((o: any) => [o.id, o.startDate, o.assignees, o.hasHistory])).toEqual([
      [now.id, today(), [ola.id], false],
      [later.id, tomorrow(), [zosia.id], false],
    ]);
    // The list of templates stays light: no tasks in it.
    const listed = (await call('GET', '/v1/templates', { token: fam.parentToken })).body.find((x: any) => x.id === t.id);
    expect(listed.upcomingOnce).toBeUndefined();

    // Once Ola has reported hers it can't be edited any more: the app shows no "Zmień" for it.
    const occ = (await agenda(fam.parentToken)).find((i) => i.taskId === now.id);
    await complete(ola.id, occ.occurrenceId, 'reported');
    detail = (await call('GET', `/v1/templates/${t.id}`, { token: fam.parentToken })).body;
    expect(detail.upcomingOnce.map((o: any) => o.hasHistory)).toEqual([true, false]);
  });

  it('refuses a template of another family', async () => {
    const { fam, ola } = await setup();
    const other = await registerFamily();
    const foreign = await newTemplate(other);
    expect((await assign(fam, foreign.body.id, [ola.id])).status).toBe(404);
    expect((await call('GET', `/v1/templates/${foreign.body.id}`, { token: fam.parentToken })).status).toBe(404);
    expect((await call('GET', '/v1/templates', { token: ola.token })).status).toBe(403);
  });

  it('an old app (no templateId) files its task under a matching template', async () => {
    const { fam, ola } = await setup();
    const t = await newTemplate(fam);
    const legacy = await call('POST', '/v1/tasks', {
      token: fam.parentToken,
      json: { title: 'umyj zęby', icon: 'tooth', recurrence: { kind: 'daily' }, startDate: today(), assignees: [ola.id] },
    });
    expect(legacy.body.templateId).toBe(t.body.id);
    const fresh = await call('POST', '/v1/tasks', {
      token: fam.parentToken,
      json: { title: 'Nakarm psa', icon: 'dog', recurrence: { kind: 'once' }, startDate: today(), assignees: [ola.id] },
    });
    expect(fresh.body.templateId).toBeTruthy();
    expect(fresh.body.templateId).not.toBe(t.body.id);
    const list = (await call('GET', '/v1/templates', { token: fam.parentToken })).body;
    expect(list.map((x: any) => x.title)).toEqual(['Nakarm psa', 'Umyj zęby']);
  });

  it('editing a template changes only defaults unless asked; then the changed fields from tomorrow', async () => {
    const { fam, ola, zosia } = await setup();
    const t = await newTemplate(fam);
    await assign(fam, t.body.id, [ola.id]);
    // Zosia's series has its own time.
    await assign(fam, t.body.id, [zosia.id], { dueTime: '19:00' });

    const onlyTemplate = await call('PATCH', `/v1/templates/${t.body.id}`, {
      token: fam.parentToken,
      json: { title: 'Umyj zęby', icon: 'tooth', recurrence: { kind: 'daily' }, points: 10, dueTime: '20:00' },
    });
    expect(onlyTemplate.body.points).toBe(10);
    expect((await agenda(ola.token, tomorrow()))[0].points).toBe(5);

    const both = await call('PATCH', `/v1/templates/${t.body.id}`, {
      token: fam.parentToken,
      json: { title: 'Myjemy zęby', icon: 'tooth', recurrence: { kind: 'daily' }, points: 20, dueTime: '20:00', applyToSeries: true },
    });
    expect(both.status).toBe(200);
    // Today is untouched.
    expect((await agenda(ola.token))[0]).toMatchObject({ title: 'Umyj zęby', points: 5 });
    // Tomorrow: changed fields only; Zosia keeps 19:00 (the time was not changed).
    expect((await agenda(ola.token, tomorrow()))[0]).toMatchObject({ title: 'Myjemy zęby', points: 20, dueTime: '20:00' });
    expect((await agenda(zosia.token, tomorrow()))[0]).toMatchObject({ title: 'Myjemy zęby', points: 20, dueTime: '19:00' });
    expect(both.body.activeSeries).toHaveLength(2);
  });

  it('deleting a template keeps assignments; with endSeries the series stop after today', async () => {
    const { fam, ola } = await setup();
    const a = await newTemplate(fam, { title: 'A' });
    await assign(fam, a.body.id, [ola.id], { title: 'A' });
    const b = await newTemplate(fam, { title: 'B' });
    await assign(fam, b.body.id, [ola.id], { title: 'B' });

    expect((await call('DELETE', `/v1/templates/${a.body.id}`, { token: fam.parentToken })).status).toBe(200);
    expect((await call('DELETE', `/v1/templates/${b.body.id}?endSeries=1`, { token: fam.parentToken })).status).toBe(200);
    expect((await call('GET', '/v1/templates', { token: fam.parentToken })).body).toEqual([]);
    expect((await agenda(ola.token)).map((i) => i.title).sort()).toEqual(['A', 'B']);
    expect((await agenda(ola.token, tomorrow())).map((i) => i.title)).toEqual(['A']);
    expect((await agenda(ola.token, tomorrow()))[0].templateId).toBeNull();
  });
});

describe('series from tomorrow and hand-made days', () => {
  it('the series editor changes tomorrow on, never today', async () => {
    const { fam, ola } = await setup();
    const t = await newTemplate(fam);
    const s = await assign(fam, t.body.id, [ola.id], { startDate: addDays(today(), -2) });
    const edited = await call('PATCH', `/v1/tasks/${s.body.id}`, {
      token: fam.parentToken,
      json: { title: 'Nowe', icon: 'tooth', recurrence: { kind: 'daily' }, points: 20, startDate: today(), assignees: [ola.id], fromTomorrow: true },
    });
    expect(edited.body.startDate).toBe(tomorrow());
    expect(edited.body.templateId).toBe(t.body.id);
    expect((await agenda(ola.token, today(), tomorrow())).map((i) => i.title)).toEqual(['Umyj zęby', 'Nowe']);
  });

  it('a day deleted by hand stays deleted after series edits (new and old apps) and the daily top-up', async () => {
    const { fam, ola } = await setup();
    const t = await newTemplate(fam);
    const s = await assign(fam, t.body.id, [ola.id]);
    const day = addDays(today(), 3);
    const occ = (await agenda(ola.token, day))[0];
    expect((await call('DELETE', `/v1/occurrences/${occ.occurrenceId}`, { token: fam.parentToken })).status).toBe(200);

    const e1 = await call('PATCH', `/v1/tasks/${s.body.id}`, {
      token: fam.parentToken,
      json: { title: 'Nowe', icon: 'tooth', recurrence: { kind: 'daily' }, points: 10, startDate: today(), assignees: [ola.id], fromTomorrow: true },
    });
    expect(await agenda(ola.token, day)).toEqual([]);
    // An old app's edit (cutoff today) must not bring it back either.
    await call('PATCH', `/v1/tasks/${e1.body.id}`, {
      token: fam.parentToken,
      json: { title: 'Nowsze', icon: 'tooth', recurrence: { kind: 'daily' }, points: 10, startDate: today(), assignees: [ola.id] },
    });
    expect(await agenda(ola.token, day)).toEqual([]);
    expect((await agenda(ola.token, addDays(day, 1)))[0].title).toBe('Nowsze');
  });

  it('"Zatrzymaj" ends a series after today', async () => {
    const { fam, ola } = await setup();
    const t = await newTemplate(fam);
    const s = await assign(fam, t.body.id, [ola.id]);
    expect((await call('POST', `/v1/tasks/${s.body.id}/end`, { token: fam.parentToken })).status).toBe(200);
    expect(await agenda(ola.token)).toHaveLength(1);
    expect(await agenda(ola.token, tomorrow(), addDays(today(), 5))).toEqual([]);
    const detail = (await call('GET', `/v1/templates/${t.body.id}`, { token: fam.parentToken })).body;
    expect(detail.activeSeries).toEqual([]);
    const once = await assign(fam, t.body.id, [ola.id], { recurrence: { kind: 'once' } });
    expect((await call('POST', `/v1/tasks/${once.body.id}/end`, { token: fam.parentToken })).status).toBe(409);
  });

  it("today's card of a series changed from tomorrow still changes and ends the current series", async () => {
    const { fam, ola } = await setup();
    const t = await newTemplate(fam);
    const s = await assign(fam, t.body.id, [ola.id], { startDate: addDays(today(), -2) });
    const json = { title: 'Umyj zęby', icon: 'tooth', recurrence: { kind: 'daily' }, startDate: tomorrow(), assignees: [ola.id], fromTomorrow: true };
    await call('PATCH', `/v1/tasks/${s.body.id}`, { token: fam.parentToken, json: { ...json, points: 10 } });
    const card = (await agenda(fam.parentToken))[0];
    expect(card.taskId).toBe(s.body.id); // today still belongs to the old version

    // "Zmień serię (od jutra)" from today's card: the form shows and changes the current version.
    expect((await call('GET', `/v1/tasks/${card.taskId}`, { token: fam.parentToken })).body.points).toBe(10);
    expect((await call('PATCH', `/v1/tasks/${card.taskId}`, { token: fam.parentToken, json: { ...json, points: 20 } })).status).toBe(200);
    expect((await agenda(ola.token, tomorrow()))[0].points).toBe(20);
    expect((await agenda(ola.token))[0].points).toBe(5);

    // "Zakończ serię" from today's card: nothing after today.
    expect((await call('POST', `/v1/tasks/${card.taskId}/end`, { token: fam.parentToken })).status).toBe(200);
    expect(await agenda(ola.token)).toHaveLength(1);
    expect(await agenda(ola.token, tomorrow(), addDays(today(), 5))).toEqual([]);
  });
});

describe('editing and deleting one day', () => {
  it('"Edytuj ten dzień" for everybody replaces the day; the series goes on', async () => {
    const { fam, ola } = await setup();
    const t = await newTemplate(fam);
    await assign(fam, t.body.id, [ola.id]);
    const occ = (await agenda(ola.token))[0];
    const r = await call('PATCH', `/v1/occurrences/${occ.occurrenceId}`, {
      token: fam.parentToken,
      json: { memberIds: [ola.id], title: 'Umyj zęby dokładnie', icon: 'tooth', points: 10, dueTime: '21:00' },
    });
    expect(r.status).toBe(200);
    expect(r.body.templateId).toBe(t.body.id);
    expect((await agenda(ola.token)).map((i) => [i.title, i.points, i.dueTime])).toEqual([['Umyj zęby dokładnie', 10, '21:00']]);
    expect((await agenda(ola.token, tomorrow()))[0].title).toBe('Umyj zęby');
  });

  it('an ended series with a hand-changed day still ahead is no longer active', async () => {
    const { fam, ola } = await setup();
    const t = await newTemplate(fam);
    const s = await assign(fam, t.body.id, [ola.id]);
    const occ = (await agenda(ola.token, tomorrow()))[0];
    const day = addDays(today(), 3);
    const moved = await call('PATCH', `/v1/occurrences/${occ.occurrenceId}`, {
      token: fam.parentToken,
      json: { memberIds: [ola.id], title: 'Umyj zęby', icon: 'tooth', points: 5, dueTime: '20:00', date: day },
    });
    expect(moved.status).toBe(200);
    expect((await call('POST', `/v1/tasks/${s.body.id}/end`, { token: fam.parentToken })).status).toBe(200);
    const detail = (await call('GET', `/v1/templates/${t.body.id}`, { token: fam.parentToken })).body;
    expect(detail).toMatchObject({ activeSeries: [], activeMembers: [], upcomingMembers: [ola.id], upcoming: 1, lastDate: day });
  });

  it('a day can be moved to a later day, not to the past', async () => {
    const { fam, ola } = await setup();
    const t = await newTemplate(fam, { recurrence: { kind: 'once' } });
    await assign(fam, t.body.id, [ola.id], { recurrence: { kind: 'once' } });
    const occ = (await agenda(ola.token))[0];
    const body = { memberIds: [ola.id], title: 'Umyj zęby', icon: 'tooth', points: 5 };
    const past = await call('PATCH', `/v1/occurrences/${occ.occurrenceId}`, { token: fam.parentToken, json: { ...body, date: addDays(today(), -1) } });
    expect(past.status).toBe(409);
    const moved = await call('PATCH', `/v1/occurrences/${occ.occurrenceId}`, { token: fam.parentToken, json: { ...body, date: tomorrow() } });
    expect(moved.status).toBe(200);
    expect(await agenda(ola.token)).toEqual([]);
    expect((await agenda(ola.token, tomorrow())).map((i) => i.title)).toEqual(['Umyj zęby']);
  });

  it('"only for Ola": the sibling keeps her approved card and her streak day', async () => {
    const { fam, ola, zosia } = await setup();
    const t = await newTemplate(fam, { title: 'Wypuść kaczki', icon: 'duck' });
    await assign(fam, t.body.id, [ola.id, zosia.id], { title: 'Wypuść kaczki', icon: 'duck' });
    const occ = (await agenda(zosia.token))[0];
    await complete(zosia.id, occ.occurrenceId);

    // Zosia is done, so she can't be changed.
    const refused = await call('PATCH', `/v1/occurrences/${occ.occurrenceId}`, {
      token: fam.parentToken,
      json: { memberIds: [ola.id, zosia.id], title: 'X', icon: 'duck', points: 5 },
    });
    expect(refused.status).toBe(409);

    const r = await call('PATCH', `/v1/occurrences/${occ.occurrenceId}`, {
      token: fam.parentToken,
      json: { memberIds: [ola.id], title: 'Wypuść kaczki o 7', icon: 'duck', points: 10, dueTime: '07:30' },
    });
    expect(r.status).toBe(200);
    expect((await agenda(zosia.token)).map((i) => [i.title, i.children[0].state])).toEqual([['Wypuść kaczki', 'approved']]);
    const olaDay = await agenda(ola.token);
    expect(olaDay.map((i) => i.title)).toEqual(['Wypuść kaczki o 7']);

    // Ola can't report the original day any more.
    const rep = await call('POST', `/v1/occurrences/${occ.occurrenceId}/report`, { token: ola.token, json: { clientOpId: crypto.randomUUID() } });
    expect(rep.status).toBe(403);
    const parentTick = await call('POST', `/v1/occurrences/${occ.occurrenceId}/complete`, {
      token: fam.parentToken,
      json: { memberId: ola.id, clientOpId: crypto.randomUUID() },
    });
    expect(parentTick.status).toBe(403);
  });

  it('deleting a day for one child keeps it for the sibling; the whole day goes for everybody', async () => {
    const { fam, ola, zosia } = await setup();
    const t = await newTemplate(fam);
    await assign(fam, t.body.id, [ola.id, zosia.id]);
    const day = (await agenda(ola.token, tomorrow()))[0];
    expect((await call('DELETE', `/v1/occurrences/${day.occurrenceId}?member=${ola.id}`, { token: fam.parentToken })).status).toBe(200);
    expect(await agenda(ola.token, tomorrow())).toEqual([]);
    expect(await agenda(zosia.token, tomorrow())).toHaveLength(1);
    const week = (await call('GET', `/v1/agenda?from=${tomorrow()}&to=${tomorrow()}`, { token: fam.parentToken })).body.items;
    expect(week[0].children.map((c: any) => c.memberId)).toEqual([zosia.id]);
    // Zosia was the last one: the day is cancelled.
    expect((await call('DELETE', `/v1/occurrences/${day.occurrenceId}?member=${zosia.id}`, { token: fam.parentToken })).status).toBe(200);
    const row = await env.DB.prepare('SELECT cancelled_at FROM occurrence WHERE id = ?').bind(day.occurrenceId).first<{ cancelled_at: number | null }>();
    expect(row?.cancelled_at).not.toBeNull();
  });

  it('a series change reaches siblings on days changed "only for Ola"; Ola stays out', async () => {
    const { fam, ola, zosia } = await setup();
    const t = await newTemplate(fam);
    await assign(fam, t.body.id, [ola.id, zosia.id]);
    const d2 = addDays(today(), 2);
    const d3 = addDays(today(), 3);
    const occ2 = (await agenda(fam.parentToken, d2))[0];
    await call('PATCH', `/v1/occurrences/${occ2.occurrenceId}`, { token: fam.parentToken, json: { memberIds: [ola.id], title: 'Dla Oli', icon: 'tooth', points: 20 } });
    const occ3 = (await agenda(fam.parentToken, d3))[0];
    await call('DELETE', `/v1/occurrences/${occ3.occurrenceId}?member=${zosia.id}`, { token: fam.parentToken });

    const patch = { title: 'Umyj zęby', icon: 'tooth', recurrence: { kind: 'daily' }, points: 10, dueTime: '20:00', defaultAssignees: [], applyToSeries: true };
    expect((await call('PATCH', `/v1/templates/${t.body.id}`, { token: fam.parentToken, json: patch })).status).toBe(200);
    const pts = async (token: string, day: string) => (await agenda(token, day)).map((i) => [i.title, i.points]);
    expect(await pts(zosia.token, d2)).toEqual([['Umyj zęby', 10]]);
    expect(await pts(ola.token, d2)).toEqual([['Dla Oli', 20]]);
    expect(await pts(ola.token, d3)).toEqual([['Umyj zęby', 10]]);
    expect(await pts(zosia.token, d3)).toEqual([]);

    // A rule without that weekday drops the kept day for the sibling too.
    const dow = (d: string) => ((new Date(d + 'T12:00:00Z').getUTCDay() + 6) % 7) + 1; // 1 = Monday
    const others = [1, 2, 3, 4, 5, 6, 7].filter((n) => n !== dow(d3));
    const r = await call('PATCH', `/v1/templates/${t.body.id}`, { token: fam.parentToken, json: { ...patch, recurrence: { kind: 'weekly', interval: 1, days: others } } });
    expect(r.status).toBe(200);
    expect(await agenda(ola.token, d3)).toEqual([]);
    expect(await pts(ola.token, d2)).toEqual([['Dla Oli', 20]]);
  });

  it('deleting a day with an approved sibling takes out only the unfinished child', async () => {
    const { fam, ola, zosia } = await setup();
    const t = await newTemplate(fam);
    await assign(fam, t.body.id, [ola.id, zosia.id]);
    const occ = (await agenda(ola.token))[0];
    await complete(zosia.id, occ.occurrenceId);
    expect((await call('DELETE', `/v1/occurrences/${occ.occurrenceId}`, { token: fam.parentToken })).status).toBe(200);
    expect(await agenda(ola.token)).toEqual([]);
    expect((await agenda(zosia.token))[0].children[0].state).toBe('approved');
    expect((await call('DELETE', `/v1/occurrences/${occ.occurrenceId}`, { token: fam.parentToken })).status).toBe(409);
  });

  it('a skipped child is not counted on that day for the streak; the replacement counts', async () => {
    const { fam, ola } = await setup();
    const t = await newTemplate(fam, { dueTime: null });
    const s = await assign(fam, t.body.id, [ola.id], { dueTime: null, startDate: addDays(today(), -1) });
    // Yesterday (generated as the cron would have), done on time.
    const yId = crypto.randomUUID();
    await env.DB.prepare('INSERT INTO occurrence (id, task_id, date) VALUES (?, ?, ?)').bind(yId, s.body.id, addDays(today(), -1)).run();
    const yNoon = new Date(`${addDays(today(), -1)}T10:00:00Z`).getTime();
    await env.DB.prepare('INSERT INTO completion (id, occurrence_id, member_id, status, reported_at, reviewed_at) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(crypto.randomUUID(), yId, ola.id, 'approved', yNoon, yNoon)
      .run();
    const occ = (await agenda(ola.token))[0];
    const r = await call('PATCH', `/v1/occurrences/${occ.occurrenceId}`, {
      token: fam.parentToken,
      json: { memberIds: [ola.id], title: 'Inaczej', icon: 'tooth', points: 5 },
    });
    const replacement = (await agenda(ola.token))[0];
    expect(replacement.taskId).toBe(r.body.id);
    await complete(ola.id, replacement.occurrenceId);
    const p = await call('GET', `/v1/members/${ola.id}/points`, { token: fam.parentToken });
    expect(p.body.streak.current).toBe(2);
  });

  it('erasing the family removes templates and skips', async () => {
    const { fam, ola, zosia } = await setup();
    const t = await newTemplate(fam);
    await assign(fam, t.body.id, [ola.id, zosia.id]);
    const occ = (await agenda(ola.token, tomorrow()))[0];
    await call('DELETE', `/v1/occurrences/${occ.occurrenceId}?member=${ola.id}`, { token: fam.parentToken });
    const { eraseFamily } = await import('../src/services/erase.js');
    await eraseFamily(env, fam.familyId);
    expect(await env.DB.prepare('SELECT COUNT(*) AS n FROM task_template WHERE family_id = ?').bind(fam.familyId).first('n')).toBe(0);
    expect(await env.DB.prepare('SELECT COUNT(*) AS n FROM occurrence_skip WHERE member_id = ?').bind(ola.id).first('n')).toBe(0);
  });
});
