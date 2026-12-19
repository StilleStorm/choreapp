/** member.ja_script: how a Japanese child reads; server texts for that child use the kana spelling. */
import { localDateAt } from '@choreapp/core';
import { describe, expect, it } from 'vitest';
import type { Env } from '../src/env.js';
import { KANA_LOCALE, tr } from '../src/lib/i18n.js';
import { sendReminders } from '../src/services/cron.js';
import { composeForMember } from '../src/services/notify.js';
import { addChild, call, env, registerFamily, type Family } from './helpers.js';

const testEnv = env as unknown as Env;
const today = () => localDateAt(Date.now(), 'Europe/Warsaw');
const noQuiet = (token: string) => call('PATCH', '/v1/family', { token, json: { quietFrom: '00:00', quietTo: '00:00' } });
const scriptOf = async (id: string) => (await env.DB.prepare('SELECT ja_script FROM member WHERE id = ?').bind(id).first<{ ja_script: string | null }>())!.ja_script;

async function outbox(memberId: string): Promise<{ title: string; body: string }[]> {
  const rows = await env.DB.prepare('SELECT title, body FROM notification_outbox WHERE member_id = ? ORDER BY created_at, rowid').bind(memberId).all<{ title: string; body: string }>();
  return rows.results;
}

async function japaneseChild(fam: Family, script?: string): Promise<{ id: string; token: string }> {
  const kid = await addChild(fam);
  const r = await call('PATCH', '/v1/me', { token: kid.token, json: { locale: 'ja', ...(script ? { jaScript: script } : {}) } });
  expect(r.status).toBe(200);
  return kid;
}

const newTask = (fam: Family, kidId: string, title: string) =>
  call('POST', '/v1/tasks', { token: fam.parentToken, json: { title, icon: 'broom', assignees: [kidId], startDate: today(), recurrence: { kind: 'once' } } });

describe('member.ja_script', () => {
  it('is NULL until chosen and absent from the member then (older apps never send it)', async () => {
    const cols = await env.DB.prepare('PRAGMA table_info(member)').all<{ name: string; dflt_value: string | null; notnull: number }>();
    expect(cols.results.find((c) => c.name === 'ja_script')).toMatchObject({ dflt_value: null, notnull: 0 });
    const fam = await registerFamily();
    const kid = await addChild(fam);
    expect(await scriptOf(kid.id)).toBeNull();
    const me = await call('GET', '/v1/me', { token: kid.token });
    expect('jaScript' in me.body.me).toBe(false);
    // A PATCH without the field (an older app changing the name or language) leaves it alone.
    await call('PATCH', '/v1/me', { token: kid.token, json: { jaScript: 'kana' } });
    const renamed = await call('PATCH', '/v1/me', { token: kid.token, json: { name: 'Ola K', locale: 'ja' } });
    expect(renamed.body).toMatchObject({ name: 'Ola K', locale: 'ja', jaScript: 'kana' });
  });

  it('the child sets it, an adult may set it for the child, and it comes back with the member', async () => {
    const fam = await registerFamily();
    const kid = await japaneseChild(fam);
    const mine = await call('PATCH', '/v1/me', { token: kid.token, json: { jaScript: 'furigana' } });
    expect(mine.body).toMatchObject({ id: kid.id, locale: 'ja', jaScript: 'furigana' });
    expect((await call('GET', '/v1/me', { token: kid.token })).body.me.jaScript).toBe('furigana');
    const byParent = await call('PATCH', `/v1/members/${kid.id}`, { token: fam.parentToken, json: { jaScript: 'kana' } });
    expect(byParent.body).toMatchObject({ id: kid.id, jaScript: 'kana' });
    const members = await call('GET', '/v1/members', { token: fam.parentToken });
    expect(members.body.find((m: any) => m.id === kid.id).jaScript).toBe('kana');
    // A new session of the same child (another phone) gets it too.
    const swap = await call('POST', `/v1/members/${kid.id}/session`, { token: fam.parentToken });
    expect(swap.body.me.jaScript).toBe('kana');
  });

  it('refuses a writing that does not exist', async () => {
    const fam = await registerFamily();
    const kid = await japaneseChild(fam);
    expect((await call('PATCH', '/v1/me', { token: kid.token, json: { jaScript: 'romaji' } })).status).toBe(400);
    expect((await call('PATCH', `/v1/members/${kid.id}`, { token: fam.parentToken, json: { jaScript: '' } })).status).toBe(400);
    expect(await scriptOf(kid.id)).toBeNull();
  });
});

describe('server texts for a Japanese child follow the writing', () => {
  it('the kana dictionary is used for kana, with standard Japanese where a text has no kana twin', () => {
    expect(tr(KANA_LOCALE, 'notify.task_new_title')).toBe('あたらしい ミッション');
    expect(tr(KANA_LOCALE, 'notify.reminder_body', { count: 3 })).toBe('ミッションは あと 3こ。きっと できるよ！');
    expect(tr(KANA_LOCALE, 'notify.report_title', { name: 'Ola' })).toBe(tr('ja', 'notify.report_title', { name: 'Ola' })); // written to adults: no kana twin
    expect(tr(KANA_LOCALE, 'notify.digest_title', { count: 2 })).not.toMatch(/[\u4E00-\u9FFF]/);
  });

  it('notifications: kana for かな and 漢字＋ふりがな, standard for 漢字 and for a child who never chose', async () => {
    const fam = await registerFamily();
    await noQuiet(fam.parentToken);
    const expected: [string | undefined, string][] = [
      ['kana', 'あたらしい ミッション'],
      ['furigana', 'あたらしい ミッション'],
      ['kanji', '新しいミッション'],
      [undefined, '新しいミッション'],
    ];
    for (const [script, title] of expected) {
      const kid = await japaneseChild(fam, script);
      expect((await newTask(fam, kid.id, 'へや')).status).toBe(201);
      expect(await outbox(kid.id)).toEqual([{ title, body: 'へや' }]);
    }
  });

  it('only for children whose language is Japanese; an adult always gets standard spelling', async () => {
    const fam = await registerFamily();
    await noQuiet(fam.parentToken);
    // A child who chose kana and then switched to German.
    const kid = await japaneseChild(fam, 'kana');
    await call('PATCH', '/v1/me', { token: kid.token, json: { locale: 'de' } });
    await newTask(fam, kid.id, 'Zimmer');
    expect(await outbox(kid.id)).toEqual([{ title: tr('de', 'notify.task_new_title'), body: 'Zimmer' }]);
    // A Japanese adult with the column set (nothing in the app does that).
    await call('PATCH', '/v1/me', { token: fam.parentToken, json: { locale: 'ja', jaScript: 'kana' } });
    const agenda = await call('GET', `/v1/agenda?from=${today()}&to=${today()}`, { token: kid.token });
    await call('POST', `/v1/occurrences/${agenda.body.items[0].occurrenceId}/report`, { token: kid.token, json: { clientOpId: crypto.randomUUID() } });
    expect((await outbox(fam.parentId)).at(-1)!.title).toBe(tr('ja', 'notify.report_title', { name: 'Ola' }));
  });

  it('the review, the bonus and the cron reminder reach a kana child in kana', async () => {
    const fam = await registerFamily();
    await noQuiet(fam.parentToken);
    await call('PATCH', '/v1/family', { token: fam.parentToken, json: { reminderTime: '00:00' } });
    const kid = await japaneseChild(fam, 'furigana');
    const task = await newTask(fam, kid.id, 'へや');
    await newTask(fam, kid.id, 'ほん');
    const family = (await env.DB.prepare('SELECT * FROM family WHERE id = ?').bind(fam.familyId).first<any>())!;
    expect(await sendReminders(testEnv, family, Date.now())).toBe(1);
    expect((await outbox(kid.id)).at(-1)).toEqual({ title: 'きょうの ミッション', body: 'ミッションは あと 2こ。きっと できるよ！' });

    const agenda = await call('GET', `/v1/agenda?from=${today()}&to=${today()}`, { token: kid.token });
    const occurrenceId = agenda.body.items.find((i: any) => i.title === 'へや').occurrenceId;
    await call('POST', `/v1/occurrences/${occurrenceId}/report`, { token: kid.token, json: { clientOpId: crypto.randomUUID() } });
    const queue = await call('GET', '/v1/approvals', { token: fam.parentToken });
    expect((await call('POST', `/v1/completions/${queue.body[0].completionId}/approve`, { token: fam.parentToken })).status).toBe(200);
    expect((await outbox(kid.id)).at(-1)!.title).toBe(tr(KANA_LOCALE, 'notify.approved_title', { points: task.body.points }));
    expect((await outbox(kid.id)).at(-1)!.title).toContain('でたよ');

    await call('POST', `/v1/members/${kid.id}/bonus`, { token: fam.parentToken, json: { amount: 5, reason: '手伝い', clientOpId: crypto.randomUUID() } });
    expect((await outbox(kid.id)).at(-1)!.body).toBe('りゆう：手伝い'); // the adult's own words stay as typed
  });

  it('the overnight summary is in kana for such a child', () => {
    const row = (i: number) => ({ id: String(i), member_id: 'm', type: 'task_new', title: `T${i}`, body: '', data: null, created_at: i, deliver_after: 100 });
    expect(composeForMember([1, 2].map(row), KANA_LOCALE).title).toBe('おしらせが 2けん あるよ');
  });
});

describe('the licences list in Japanese', () => {
  it('names the built-in icons in kana too', async () => {
    const fam = await registerFamily();
    const kid = await japaneseChild(fam, 'kana');
    const licenses = await call('GET', '/v1/licenses', { token: kid.token });
    expect(licenses.body[0].pack).toBe(tr('ja', 'api_label.licenses_builtin_pack'));
    expect(licenses.body[0].packKana).toBe(tr(KANA_LOCALE, 'api_label.licenses_builtin_pack'));
    expect(licenses.body[0].packKana).not.toMatch(/[\u4E00-\u9FFF]/);
    const polish = await call('GET', '/v1/licenses', { token: fam.parentToken });
    expect('packKana' in polish.body[0]).toBe(false);
  });
});

describe('points history labels carry their kana spelling in Japanese', () => {
  it('labelKana next to label, for the child and for the adult who reads the child’s history', async () => {
    const fam = await registerFamily();
    const kid = await japaneseChild(fam);
    await call('POST', `/v1/members/${kid.id}/bonus`, { token: fam.parentToken, json: { amount: 5, reason: 'テスト', clientOpId: crypto.randomUUID() } });
    const p = await call('GET', `/v1/members/${kid.id}/points`, { token: kid.token });
    expect(p.body.ledger[0]).toMatchObject({ reason: 'bonus', label: 'おうちの人からのボーナス：テスト', labelKana: 'おうちの ひとからの ボーナス：テスト' });
    // The Polish adult reads the same entry in Polish, without a kana twin.
    const forParent = await call('GET', `/v1/members/${kid.id}/points`, { token: fam.parentToken });
    expect(forParent.body.ledger[0].label).toBe('Bonus od rodzica: テスト');
    expect('labelKana' in forParent.body.ledger[0]).toBe(false);
  });

  it('no labelKana when the label has no kana twin (a task title is the family’s own text)', async () => {
    const fam = await registerFamily();
    const kid = await japaneseChild(fam, 'kana');
    await env.DB.prepare("INSERT INTO points_ledger (id, member_id, amount, reason, created_at) VALUES (?, ?, 3, 'piggy_in', 1), (?, ?, 2, 'task', 2)")
      .bind(crypto.randomUUID(), kid.id, crypto.randomUUID(), kid.id)
      .run();
    const p = await call('GET', `/v1/members/${kid.id}/points`, { token: kid.token });
    const byReason = Object.fromEntries(p.body.ledger.map((l: any) => [l.reason, l]));
    expect(byReason.piggy_in).toMatchObject({ label: '貯金箱に入れた', labelKana: 'ちょきんばこに いれた' });
    expect(byReason.task.label).toBe('ミッション');
    expect('labelKana' in byReason.task).toBe(false);
  });
});
