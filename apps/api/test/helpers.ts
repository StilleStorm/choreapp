import { env } from 'cloudflare:workers';
import { localDateAt, startOfLocalDay } from '@choreapp/core';
import { app } from '../src/index.js';
import { features } from '../src/lib/features.js';

export { env };

/** E-mails "sent" through the fake EMAIL binding; `failEmail` makes the next sends throw. */
export const sentEmails: EmailMessageBuilder[] = [];
export const emailControl = { fail: false };
const fakeEmail = {
  async send(message: EmailMessageBuilder) {
    if (emailControl.fail) throw Object.assign(new Error('send failed'), { code: 'E_TEST' });
    sentEmails.push(message);
    return { messageId: `test-${sentEmails.length}` };
  },
} as unknown as SendEmail;
const testEnv = Object.assign(Object.create(env), { EMAIL: fakeEmail }) as typeof env;

export interface Res<T = any> {
  status: number;
  body: T;
  headers: Headers;
}

export async function call<T = any>(
  method: string,
  path: string,
  opts: { token?: string; json?: unknown; raw?: BodyInit; contentType?: string; ip?: string; headers?: Record<string, string> } = {},
): Promise<Res<T>> {
  const headers = new Headers(opts.headers);
  if (opts.token) headers.set('Authorization', `Bearer ${opts.token}`);
  if (opts.json !== undefined) headers.set('Content-Type', 'application/json');
  if (opts.contentType) headers.set('Content-Type', opts.contentType);
  headers.set('CF-Connecting-IP', opts.ip ?? `10.0.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}`);
  const res = await app.request(
    `http://api.test${path}`,
    { method, headers, body: opts.json !== undefined ? JSON.stringify(opts.json) : opts.raw },
    testEnv,
  );
  const text = await res.text();
  let body: any = text;
  try {
    body = JSON.parse(text);
  } catch {
    /* not JSON */
  }
  return { status: res.status, body, headers: res.headers };
}

let counter = 0;
export function uniqueEmail(): string {
  return `parent${Date.now()}${counter++}@example.com`;
}

export interface Family {
  parentToken: string;
  parentId: string;
  familyId: string;
  email: string;
}

export async function registerFamily(name = 'Kowalscy'): Promise<Family> {
  const email = uniqueEmail();
  const r = await call('POST', '/v1/auth/register', {
    json: { familyName: name, parentName: 'Mama', email, password: 'tajne-haslo-123' },
  });
  if (r.status !== 201) throw new Error(`register failed: ${JSON.stringify(r.body)}`);
  return { parentToken: r.body.token, parentId: r.body.me.id, familyId: r.body.family.id, email };
}

export async function addChild(fam: Family, name = 'Ola'): Promise<{ token: string; id: string }> {
  const inv = await call('POST', '/v1/invites', { token: fam.parentToken, json: { role: 'child' } });
  const r = await call('POST', '/v1/invites/redeem', { json: { token: inv.body.token, name } });
  if (r.status !== 201) throw new Error(`redeem failed: ${JSON.stringify(r.body)}`);
  return { token: r.body.token, id: r.body.me.id };
}

/**
 * A child photo uploaded before 1.0.9, when children could still add photos
 * (now refused). Returns the signed URL path the app was given.
 */
export async function legacyChildPhoto(fam: Family, kid: { id: string; token: string }): Promise<string> {
  const key = `families/${fam.familyId}/avatars/${kid.id}-${Date.now()}.png`;
  await env.FILES.put(key, new Uint8Array([1, 2, 3]), { httpMetadata: { contentType: 'image/png' } });
  await env.DB.prepare('UPDATE member SET avatar_key = ? WHERE id = ?').bind(key, kid.id).run();
  const me = await call('GET', '/v1/me', { token: kid.token });
  return (me.body.me.avatarUrl as string).replace(/^https?:\/\/[^/]+/, '');
}

/** Turns on the family's own packs (off in the free version) for one test. */
export async function withCustomPacks<T>(fn: () => Promise<T>): Promise<T> {
  const was = features.customPacks;
  features.customPacks = true;
  try {
    return await fn();
  } finally {
    features.customPacks = was;
  }
}

/**
 * POST /v1/tasks for tests that need a task that already existed on past days.
 * The API refuses past start dates (1.0.23+), so the task is created for today
 * and then dated back: start date and created_at (the day before it starts,
 * so it was never "added after its deadline"); a one-off's day moves along.
 * Past days of a series are not generated (as when a series is created).
 */
export async function postTask<T = any>(token: string, json: Record<string, any>): Promise<Res<T>> {
  const today = localDateAt(Date.now(), 'Europe/Warsaw');
  const start = json.startDate as string | undefined;
  if (!start || start >= today) return call<T>('POST', '/v1/tasks', { token, json });
  const r = await call<any>('POST', '/v1/tasks', { token, json: { ...json, startDate: today } });
  if (r.status !== 201) return r;
  const created = startOfLocalDay(start, 'Europe/Warsaw') - 3_600_000;
  await env.DB.prepare('UPDATE task SET start_date = ?, created_at = ? WHERE id = ?').bind(start, created, r.body.id).run();
  if (json.recurrence?.kind === 'once' || !json.recurrence) {
    await env.DB.prepare('UPDATE occurrence SET date = ? WHERE task_id = ?').bind(start, r.body.id).run();
  }
  r.body.startDate = start;
  return r;
}
