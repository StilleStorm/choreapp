/** Member language: stored per member, used for push texts, e-mail, labels and the public pages. */
import { localDateAt } from '@choreapp/core';
import { LOCALE_CODES } from '@choreapp/i18n';
import { beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/index.js';
import type { Env } from '../src/env.js';
import { tr } from '../src/lib/i18n.js';
import { pageLocale } from '../src/pages.js';
import { sendReminders } from '../src/services/cron.js';
import { composeForMember, notifyReminder } from '../src/services/notify.js';
import { addChild, call, env, registerFamily, sentEmails, uniqueEmail, type Family } from './helpers.js';

const testEnv = env as unknown as Env;
const today = () => localDateAt(Date.now(), 'Europe/Warsaw');

async function register(locale?: string): Promise<Family> {
  const email = uniqueEmail();
  const r = await call('POST', '/v1/auth/register', {
    json: { familyName: 'Familie', parentName: 'Mama', email, password: 'tajne-haslo-123', ...(locale ? { locale } : {}) },
  });
  expect(r.status).toBe(201);
  return { parentToken: r.body.token, parentId: r.body.me.id, familyId: r.body.family.id, email };
}

async function join(fam: Family, role: 'child' | 'parent', extra: Record<string, unknown>): Promise<{ token: string; id: string; locale: string }> {
  const inv = await call('POST', '/v1/invites', { token: fam.parentToken, json: { role } });
  const form = role === 'parent' ? { name: 'Tata', email: uniqueEmail(), password: 'tajne-haslo-123' } : { name: 'Ola' };
  const r = await call('POST', '/v1/invites/redeem', { json: { token: inv.body.token, ...form, ...extra } });
  expect(r.status).toBe(201);
  return { token: r.body.token, id: r.body.me.id, locale: r.body.me.locale };
}

async function outbox(memberId: string): Promise<{ title: string; body: string }[]> {
  const rows = await env.DB.prepare('SELECT title, body FROM notification_outbox WHERE member_id = ? ORDER BY created_at, rowid').bind(memberId).all<{ title: string; body: string }>();
  return rows.results;
}

const noQuiet = (token: string) => call('PATCH', '/v1/family', { token, json: { quietFrom: '00:00', quietTo: '00:00' } });
const localeOf = async (id: string) => (await env.DB.prepare('SELECT locale FROM member WHERE id = ?').bind(id).first<{ locale: string }>())!.locale;

describe('member.locale', () => {
  it('the column defaults to Polish, so members from before the translations stay Polish', async () => {
    const cols = await env.DB.prepare('PRAGMA table_info(member)').all<{ name: string; dflt_value: string; notnull: number }>();
    expect(cols.results.find((c) => c.name === 'locale')).toMatchObject({ dflt_value: "'pl'", notnull: 1 });
    const fam = await registerFamily();
    await env.DB.prepare("INSERT INTO member (id, family_id, role, name, created_at) VALUES ('legacy-row', ?, 'child', 'Stary', 1)").bind(fam.familyId).run();
    expect(await localeOf('legacy-row')).toBe('pl');
    await env.DB.prepare("DELETE FROM member WHERE id = 'legacy-row'").run();
  });

  it('an app that sends no language registers and joins in Polish', async () => {
    const fam = await registerFamily();
    const me = await call('GET', '/v1/me', { token: fam.parentToken });
    expect(me.body.me.locale).toBe('pl');
    expect((await join(fam, 'child', {})).locale).toBe('pl');
    expect((await join(fam, 'parent', {})).locale).toBe('pl');
  });

  it('registration and joining keep the language the phone sent', async () => {
    const fam = await register('de');
    expect(await localeOf(fam.parentId)).toBe('de');
    expect((await join(fam, 'child', { locale: 'ja' })).locale).toBe('ja');
    expect((await join(fam, 'parent', { locale: 'uk' })).locale).toBe('uk');
    const members = await call('GET', '/v1/members', { token: fam.parentToken });
    expect(members.body.map((m: any) => m.locale).sort()).toEqual(['de', 'ja', 'uk']);
  });

  it('refuses a language the app does not speak', async () => {
    const r = await call('POST', '/v1/auth/register', {
      json: { familyName: 'X', parentName: 'Y', email: uniqueEmail(), password: 'tajne-haslo-123', locale: 'xx' },
    });
    expect(r.status).toBe(400);
    const fam = await registerFamily();
    expect((await call('PATCH', '/v1/me', { token: fam.parentToken, json: { locale: 'PL' } })).status).toBe(400);
  });

  it('a child added without a phone gets the adult’s language unless one is given', async () => {
    const fam = await register('fr');
    const a = await call('POST', '/v1/members', { token: fam.parentToken, json: { name: 'Léa' } });
    expect(a.body.locale).toBe('fr');
    const b = await call('POST', '/v1/members', { token: fam.parentToken, json: { name: 'Tom', locale: 'en' } });
    expect(b.body.locale).toBe('en');
  });

  it('members change their own language; an adult may set a child’s', async () => {
    const fam = await registerFamily();
    const kid = await addChild(fam);
    const mine = await call('PATCH', '/v1/me', { token: kid.token, json: { locale: 'en' } });
    expect(mine.body).toMatchObject({ id: kid.id, locale: 'en', name: 'Ola' });
    const byParent = await call('PATCH', `/v1/members/${kid.id}`, { token: fam.parentToken, json: { locale: 'sv' } });
    expect(byParent.body).toMatchObject({ id: kid.id, locale: 'sv', name: 'Ola' });
    // Children can't edit others; another adult's profile is the administrator's.
    expect((await call('PATCH', `/v1/members/${fam.parentId}`, { token: kid.token, json: { locale: 'en' } })).status).toBe(403);
    const other = await join(fam, 'parent', {});
    expect((await call('PATCH', `/v1/members/${fam.parentId}`, { token: other.token, json: { locale: 'en' } })).status).toBe(403);
    expect(await localeOf(fam.parentId)).toBe('pl');
  });
});

describe('notifications in the recipient’s language', () => {
  it('a German and a Polish parent each read the child’s report in their language', async () => {
    const fam = await register('de');
    await noQuiet(fam.parentToken);
    const tata = await join(fam, 'parent', {});
    const kid = await join(fam, 'child', { locale: 'ja' });
    const task = await call('POST', '/v1/tasks', {
      token: fam.parentToken,
      json: { title: 'Zimmer', icon: 'broom', assignees: [kid.id], startDate: today(), recurrence: { kind: 'once' } },
    });
    expect(task.status).toBe(201);
    // The Japanese child hears about the new task in Japanese.
    expect(await outbox(kid.id)).toEqual([{ title: '新しいミッション', body: 'Zimmer' }]);

    const agenda = await call('GET', `/v1/agenda?from=${today()}&to=${today()}`, { token: kid.token });
    const occurrenceId = agenda.body.items[0].occurrenceId;
    const done = await call('POST', `/v1/occurrences/${occurrenceId}/report`, { token: kid.token, json: { clientOpId: crypto.randomUUID() } });
    expect(done.status).toBeLessThan(300);
    expect(await outbox(fam.parentId)).toEqual([{ title: 'Ola: geschafft!', body: 'Zimmer. Prüfen und bestätigen.' }]);
    expect(await outbox(tata.id)).toEqual([{ title: 'Ola: zrobione!', body: 'Zimmer. Sprawdź i zatwierdź.' }]);

    // The review goes back to the child in Japanese.
    const queue = await call('GET', '/v1/approvals', { token: fam.parentToken });
    const approved = await call('POST', `/v1/completions/${queue.body[0].completionId}/approve`, { token: fam.parentToken });
    expect(approved.status).toBe(200);
    expect((await outbox(kid.id)).at(-1)!.title).toBe(tr('ja', 'notify.approved_title', { points: task.body.points }));
    expect((await outbox(kid.id)).at(-1)!.title).toContain('ポイント');
  });

  it('the reminder uses the plural rules of the child’s language', async () => {
    const fam = await registerFamily();
    await noQuiet(fam.parentToken);
    const family = (await env.DB.prepare('SELECT * FROM family WHERE id = ?').bind(fam.familyId).first<any>())!;
    const pl = await addChild(fam, 'Ola');
    const uk = await join(fam, 'child', { locale: 'uk' });
    for (const n of [1, 2, 5, 12, 22]) await notifyReminder(testEnv, family, { id: pl.id, locale: 'pl' }, n);
    expect((await outbox(pl.id)).map((r) => r.body)).toEqual([
      'Zostało Ci jedno zadanie. Dasz radę!',
      'Zostały Ci 2 zadania. Dasz radę!',
      'Zostało Ci 5 zadań. Dasz radę!',
      'Zostało Ci 12 zadań. Dasz radę!',
      'Zostały Ci 22 zadania. Dasz radę!',
    ]);
    for (const n of [1, 3, 5, 11, 21]) await notifyReminder(testEnv, family, { id: uk.id, locale: 'uk' }, n);
    expect((await outbox(uk.id)).map((r) => r.body)).toEqual([
      'Залишилася 1 місія. У тебе все вийде!',
      'Залишилося 3 місії. У тебе все вийде!',
      'Залишилося 5 місій. У тебе все вийде!',
      'Залишилося 11 місій. У тебе все вийде!',
      'Залишилася 21 місія. У тебе все вийде!',
    ]);
  });

  it('the cron reminder reads the language from the member row', async () => {
    const fam = await registerFamily();
    await noQuiet(fam.parentToken);
    await call('PATCH', '/v1/family', { token: fam.parentToken, json: { reminderTime: '00:00' } });
    const kid = await join(fam, 'child', { locale: 'de' });
    for (const title of ['A', 'B']) {
      await call('POST', '/v1/tasks', { token: fam.parentToken, json: { title, icon: 'books', assignees: [kid.id], startDate: today(), recurrence: { kind: 'once' } } });
    }
    const family = (await env.DB.prepare('SELECT * FROM family WHERE id = ?').bind(fam.familyId).first<any>())!;
    expect(await sendReminders(testEnv, family, Date.now())).toBe(1);
    expect((await outbox(kid.id)).at(-1)).toEqual({ title: tr('de', 'notify.reminder_title'), body: 'Noch 2 Missionen. Du schaffst das!' });
  });

  it('the overnight summary is written in the member’s language', () => {
    const row = (i: number) => ({ id: String(i), member_id: 'm', type: 'task_new', title: `T${i}`, body: '', data: null, created_at: i, deliver_after: 100 });
    expect(composeForMember([1, 2, 3, 4].map(row), 'de')).toMatchObject({ title: 'Du hast 4 Benachrichtigungen', body: 'T1 · T2 · T3 und mehr' });
    expect(composeForMember([1, 2, 3, 4, 5].map(row), 'pl')).toMatchObject({ title: 'Masz 5 powiadomień', body: 'T1 · T2 · T3 i więcej' });
    expect(composeForMember([1, 2].map(row)).title).toBe('Masz 2 powiadomienia');
    expect(composeForMember([1, 2].map(row), 'ja').title).toBe('お知らせが2件あるよ');
  });

  it('every language has every notification text', () => {
    for (const l of LOCALE_CODES) {
      expect(tr(l, 'notify.reminder_body', { count: 0 })).not.toMatch(/[{}]|^notify\./);
      expect(tr(l, 'notify.report_title', { name: 'Ola' })).toContain('Ola');
    }
    // Portuguese: zero is plural ("0 missões"), unlike the CLDR rule for pt-BR.
    expect(tr('pt', 'notify.reminder_body', { count: 0 })).toBe(tr('pt', 'notify.reminder_body', { count: 2 }).replace('2', '0'));
  });
});

describe('e-mail and labels', () => {
  beforeEach(() => {
    sentEmails.length = 0;
  });

  it('the password reset e-mail is in the adult’s language', async () => {
    const fam = await register('de');
    await call('POST', '/v1/auth/forgot', { json: { email: fam.email } });
    const m = sentEmails.at(-1)!;
    expect(m.from).toEqual({ email: 'noreply@stillestormstudio.com', name: 'Missionen' });
    expect(m.subject).toBe('[Missionen] Code zum Ändern deines Passworts');
    expect(m.text).toMatch(/Dein Code: \d{3} \d{3}/);
    expect(m.html).toMatch(/<html lang="de">/);
    expect(m.html).toMatch(/Dein Code: <strong[^>]*>\d{3} \d{3}<\/strong>/);
  });

  it('ledger labels and the licence list follow the reader’s language', async () => {
    const fam = await register('en');
    const kid = await join(fam, 'child', { locale: 'de' });
    const bonus = await call('POST', `/v1/members/${kid.id}/bonus`, { token: fam.parentToken, json: { amount: 5, reason: 'help', clientOpId: crypto.randomUUID() } });
    expect(bonus.body.entry.label).toBe('Bonus from a parent: help');
    const own = await call('GET', `/v1/members/${kid.id}/points`, { token: kid.token });
    expect(own.body.ledger[0].label).toBe('Bonus von den Eltern: help');
    const licenses = await call('GET', '/v1/licenses', { token: kid.token });
    expect(licenses.body[0].pack).toBe('Symbole für Missionen und Belohnungen (eingebaut)');
  });
});

describe('public pages: language', () => {
  const get = async (path: string, acceptLanguage?: string) => {
    const res = await app.request(`http://api.test${path}`, { headers: acceptLanguage ? { 'Accept-Language': acceptLanguage } : {} }, testEnv);
    return { status: res.status, html: await res.text(), headers: res.headers };
  };

  it('picks ?lang=, then Accept-Language, then Polish', () => {
    expect(pageLocale(undefined, undefined)).toBe('pl');
    expect(pageLocale(undefined, 'xx-YY, zh;q=0.9')).toBe('pl');
    expect(pageLocale(undefined, '*')).toBe('pl');
    expect(pageLocale('xx', undefined)).toBe('pl');
    expect(pageLocale('de', 'ja')).toBe('de');
    expect(pageLocale('xx', 'ja')).toBe('ja');
    expect(pageLocale(undefined, 'ja,en-US;q=0.8')).toBe('ja');
    expect(pageLocale(undefined, 'en;q=0.5, de-AT;q=0.9')).toBe('de');
    expect(pageLocale(undefined, 'zh-CN, no;q=0.8, en;q=0.7')).toBe('nb');
    expect(pageLocale(undefined, 'de;q=0, uk')).toBe('uk');
  });

  it('answers in Polish when nothing says otherwise', async () => {
    const r = await get('/privacy');
    expect(r.html).toContain('<html lang="pl">');
    expect(r.html).toContain('<title>Polityka prywatności – Zadania</title>');
    expect(r.headers.get('Content-Language')).toBe('pl');
    expect(r.headers.get('Vary')).toContain('Accept-Language');
  });

  it('answers in the requested language, with a switcher to the others', async () => {
    const de = await get('/privacy?lang=de');
    expect(de.html).toContain('<html lang="de">');
    expect(de.html).toContain('Datenschutzerklärung');
    expect(de.html).toContain('22. Dezember 2026');
    expect(de.html).toContain('hello@stillestormstudio.com');
    expect(de.html).not.toMatch(/\{\w+\}/);
    // Links to the other page keep the language; the switcher offers every language.
    expect(de.html).toContain('href="/delete-account?lang=de"');
    expect(de.html).toContain('<a href="/privacy?lang=pl" lang="pl" hreflang="pl">Polski</a>');
    expect(de.html).toContain('<strong lang="de">Deutsch</strong>');
    for (const l of LOCALE_CODES) if (l !== 'de') expect(de.html).toContain(`href="/privacy?lang=${l}"`);

    // Vietnamese: the app name is filled in, the phone's vi-VN picks the language.
    const vi = await get('/privacy', 'vi-VN,vi;q=0.9');
    expect(vi.html).toContain('<html lang="vi">');
    expect(vi.html).toContain('Xong rồi!');
    expect(vi.html).not.toMatch(/\{\w+\}/);
    expect((await get('/delete-account?lang=vi')).html).toContain('Cách xóa tài khoản trong ứng dụng Xong rồi!');

    const ja = await get('/delete-account', 'ja-JP,ja;q=0.9,en;q=0.8');
    expect(ja.html).toContain('<html lang="ja">');
    expect(ja.html).toContain('href="/privacy?lang=ja"');
    expect(ja.headers.get('Content-Language')).toBe('ja');
  });

  it('renders both pages completely in every language', async () => {
    for (const l of LOCALE_CODES) {
      for (const path of ['/privacy', '/delete-account']) {
        const r = await get(`${path}?lang=${l}`);
        expect(r.status).toBe(200);
        expect(r.html).toContain(`<html lang="${l}">`);
        // No unfilled variable and no key shown instead of a text.
        expect(r.html).not.toMatch(/\{\w+\}|page_(privacy|delete|common)\./);
        expect(r.html).not.toMatch(/<(script|link)\b|src="http/);
      }
    }
  });
});
