import { beforeEach, describe, expect, it, vi } from 'vitest';

const prefs = new Map<string, string>();
vi.mock('@capacitor/preferences', () => ({
  Preferences: {
    get: async ({ key }: { key: string }) => ({ value: prefs.get(key) ?? null }),
    set: async ({ key, value }: { key: string; value: string }) => void prefs.set(key, value),
    remove: async ({ key }: { key: string }) => void prefs.delete(key),
  },
}));
vi.mock('$app/navigation', () => ({ goto: vi.fn() }));
vi.mock('./offline.svelte.js', () => ({ offline: { flush: async () => {} } }));

class ApiFailure extends Error {
  constructor(public status: number) {
    super(String(status));
  }
}
type Member = { id: string; role: 'parent' | 'child'; name: string; locale?: string; jaScript?: 'kana' | 'furigana' | 'kanji' };
const meOf = (m: Member) => ({ me: m, family: { id: 'f1', name: 'Kowalscy' }, members: [], now: Date.now(), today: '2026-12-19' });
/** Members by token on the "server"; `online = false` makes every call fail like a dead network. */
const servers = new Map<string, Member>();
let online = true;
let active: string | null = null;
const patches: { path: string; body: unknown }[] = [];
const request = vi.fn(async (_method: string, path: string, opts: { token?: string } = {}) => {
  if (!online) throw new ApiFailure(0);
  if (path === '/v1/auth/logout') return { ok: true };
  const m = servers.get(opts.token ?? active ?? '');
  if (!m) throw new ApiFailure(401);
  return meOf({ ...m });
});
vi.mock('./api.js', () => ({
  ApiFailure,
  api: {
    get: () => request('GET', '/v1/me'),
    post: async (path: string) => {
      const child = /^\/v1\/members\/(.+)\/session$/.exec(path)?.[1];
      if (!child) return {};
      const m = [...servers.values()].find((x) => x.id === child)!;
      servers.set('child-swap', m);
      return { token: 'child-swap', ...meOf(m) };
    },
    patch: async (path: string, body: Partial<Member>) => {
      if (!online) throw new ApiFailure(0);
      patches.push({ path, body });
      const m = path === '/v1/me' ? servers.get(active!)! : [...servers.values()].find((x) => path.endsWith(`/${x.id}`))!;
      Object.assign(m, body);
      return { ...m };
    },
  },
  request,
  hasToken: () => !!active,
  setToken: (t: string | null) => (active = t),
  setUnauthorizedHandler: () => {},
}));

const home = (token: string, m: Member) => ({ token, familyId: 'f1', familyName: 'Kowalscy', memberId: m.id, memberName: m.name });
const holds = (token: string, m: Member) => {
  servers.set(token, m);
  prefs.set('homes', JSON.stringify({ list: [home(token, m)], active: token }));
};

/** A fresh app start: session and language state are module singletons. */
async function start(phoneLanguages: string[]) {
  vi.resetModules();
  vi.stubGlobal('navigator', { languages: phoneLanguages });
  const { session } = await import('./session.svelte.js');
  const { i18n, t } = await import('./i18n.svelte.js');
  await session.init();
  return { session, i18n, t };
}

/** Lets the best-effort save of the writing (not awaited by /me) finish. */
const flush = () => new Promise((r) => setTimeout(r, 0));

beforeEach(() => {
  prefs.clear();
  servers.clear();
  patches.length = 0;
  online = true;
  active = null;
});

describe('language at startup', () => {
  it('an install updated from the Polish-only version stays Polish, even offline on an English phone', async () => {
    holds('tp', { id: 'p1', role: 'parent', name: 'Mama' });
    online = false;
    const { session, i18n, t } = await start(['en-GB', 'pl-PL']);
    expect(session.ready).toBe(true);
    expect(i18n.locale).toBe('pl');
    expect(t('lang.title')).toBe('Język');
    expect(prefs.get('locale')).toBe('pl');
  });

  it('a member from before languages (no locale in /me) is Polish', async () => {
    holds('tp', { id: 'p1', role: 'parent', name: 'Mama' });
    const { i18n } = await start(['de-DE']);
    expect(i18n.locale).toBe('pl');
  });

  it('a new install takes the phone language', async () => {
    const { i18n, session } = await start(['de-AT', 'en-GB']);
    expect(session.me).toBeNull();
    expect(i18n.locale).toBe('de');
  });

  it('a new install on a phone in a language the app does not speak starts in English', async () => {
    const { i18n } = await start(['tr-TR']);
    expect(i18n.locale).toBe('en');
  });

  it('the account language wins over the one remembered on the phone', async () => {
    prefs.set('locale', 'en');
    holds('tp', { id: 'p1', role: 'parent', name: 'Mama', locale: 'sv' });
    const { i18n } = await start(['en-GB']);
    expect(i18n.locale).toBe('sv');
    expect(prefs.get('locale')).toBe('sv');
  });

  it('offline with a session: the language used last on this phone', async () => {
    prefs.set('locale', 'uk');
    holds('tc', { id: 'c1', role: 'child', name: 'Ola', locale: 'uk' });
    online = false;
    const { i18n } = await start(['en-GB']);
    expect(i18n.locale).toBe('uk');
  });
});

describe('language follows the account', () => {
  it('switches to the child on the parent phone and back', async () => {
    holds('tp', { id: 'p1', role: 'parent', name: 'Mama', locale: 'pl' });
    servers.set('tc', { id: 'c1', role: 'child', name: 'Ola', locale: 'en' });
    const { session, i18n } = await start(['pl-PL']);
    await session.swapToChild('c1');
    expect(session.me?.id).toBe('c1');
    expect(i18n.locale).toBe('en');
    await session.returnToParent();
    expect(session.me?.id).toBe('p1');
    expect(i18n.locale).toBe('pl');
  });

  it('logging in as someone else switches; after logout the phone keeps the last language', async () => {
    const { session, i18n } = await start(['pl-PL']);
    expect(i18n.locale).toBe('pl');
    const dad: Member = { id: 'p2', role: 'parent', name: 'Papa', locale: 'de' };
    servers.set('td', dad);
    await session.signIn({ token: 'td', ...meOf(dad) } as never);
    expect(i18n.locale).toBe('de');
    await session.signOut();
    expect(session.me).toBeNull();
    expect(i18n.locale).toBe('de');
    expect(prefs.get('locale')).toBe('de');
  });

  it('switching homes on a child phone takes that home member language', async () => {
    const a: Member = { id: 'c1', role: 'child', name: 'Ola', locale: 'pl' };
    const b: Member = { id: 'c2', role: 'child', name: 'Ola', locale: 'nb' };
    servers.set('ta', a);
    servers.set('tb', b);
    prefs.set('homes', JSON.stringify({ list: [home('ta', a), home('tb', b)], active: 'ta' }));
    const { session, i18n } = await start(['pl-PL']);
    await session.switchTo('tb');
    expect(i18n.locale).toBe('nb');
  });

  it('own language: saved on the account, then the screen switches', async () => {
    holds('tc', { id: 'c1', role: 'child', name: 'Ola', locale: 'pl' });
    const { session, i18n } = await start(['pl-PL']);
    await session.setLanguage('fr');
    expect(patches).toEqual([{ path: '/v1/me', body: { locale: 'fr' } }]);
    expect(i18n.locale).toBe('fr');
    expect(session.me?.locale).toBe('fr');
  });

  it('own language is not switched when saving fails', async () => {
    holds('tc', { id: 'c1', role: 'child', name: 'Ola', locale: 'pl' });
    const { session, i18n } = await start(['pl-PL']);
    online = false;
    await expect(session.setLanguage('fr')).rejects.toThrow();
    expect(i18n.locale).toBe('pl');
  });

  it("a child's language set by a parent does not change the parent's screen", async () => {
    holds('tp', { id: 'p1', role: 'parent', name: 'Mama', locale: 'pl' });
    const ola: Member = { id: 'c1', role: 'child', name: 'Ola', locale: 'pl' };
    servers.set('tc', ola);
    const { session, i18n } = await start(['pl-PL']);
    await session.setMemberLanguage('c1', 'en');
    expect(patches).toEqual([{ path: '/v1/members/c1', body: { locale: 'en' } }]);
    expect(ola.locale).toBe('en');
    expect(i18n.locale).toBe('pl');
  });
});

describe('Japanese writing', () => {
  it("an adult reads standard spelling; the child's kana choice stays on the phone", async () => {
    prefs.set('ja_script', 'kana');
    holds('tp', { id: 'p1', role: 'parent', name: 'Mama', locale: 'ja' });
    servers.set('tc', { id: 'c1', role: 'child', name: 'Ola', locale: 'ja' });
    const { session, i18n, t } = await start(['ja-JP']);
    expect(i18n.locale).toBe('ja');
    expect(i18n.script).toBe('kanji');
    const standard = t('child_layout.tab_today'); // 今日

    await session.swapToChild('c1');
    expect(i18n.script).toBe('kana');
    expect(t('child_layout.tab_today')).toBe(i18n.reading('child_layout.tab_today')); // きょう
    expect(t('child_layout.tab_today')).not.toBe(standard);

    await session.returnToParent();
    expect(i18n.script).toBe('kanji');
    expect(t('child_layout.tab_today')).toBe(standard);
    expect(prefs.get('ja_script')).toBe('kana');
  });

  it("the child's choice is saved and applied at once", async () => {
    holds('tc', { id: 'c1', role: 'child', name: 'Ola', locale: 'ja' });
    const { i18n } = await start(['ja-JP']);
    expect(i18n.script).toBe('kanji');
    await i18n.setScript('furigana');
    expect(i18n.script).toBe('furigana');
    expect(prefs.get('ja_script')).toBe('furigana');
  });

  it('the choice is saved on the account and follows the child to another phone', async () => {
    const ola: Member = { id: 'c1', role: 'child', name: 'Ola', locale: 'ja' };
    holds('tc', ola);
    const first = await start(['ja-JP']);
    await first.session.setJaScript('kana');
    expect(patches).toEqual([{ path: '/v1/me', body: { jaScript: 'kana' } }]);
    expect(ola.jaScript).toBe('kana');
    expect(first.session.me?.jaScript).toBe('kana');
    await first.session.refresh();
    await flush();
    expect(patches.length).toBe(1); // saved once

    // Another phone: nothing stored but the session.
    prefs.clear();
    holds('tc2', ola);
    const second = await start(['ja-JP']);
    expect(second.i18n.script).toBe('kana');
    expect(prefs.get('ja_script')).toBe('kana');
    expect(patches.length).toBe(1);
  });

  it('a choice made on another phone, or by a parent, arrives with the next /me', async () => {
    const ola: Member = { id: 'c1', role: 'child', name: 'Ola', locale: 'ja', jaScript: 'kana' };
    holds('tc', ola);
    const { session, i18n } = await start(['ja-JP']);
    expect(i18n.script).toBe('kana');
    ola.jaScript = 'furigana';
    await session.refresh();
    expect(i18n.script).toBe('furigana');
    expect(prefs.get('ja_script')).toBe('furigana');
    await flush();
    expect(patches).toEqual([]);
  });

  it('a phone updated from a version that kept the choice only on the phone uploads it once', async () => {
    prefs.set('ja_script', 'furigana');
    const ola: Member = { id: 'c1', role: 'child', name: 'Ola', locale: 'ja' };
    holds('tc', ola);
    const { session, i18n } = await start(['ja-JP']);
    await flush();
    expect(i18n.script).toBe('furigana');
    expect(patches).toEqual([{ path: '/v1/me', body: { jaScript: 'furigana' } }]);
    await session.refresh();
    await flush();
    expect(patches.length).toBe(1);
    // The account's value wins from then on.
    ola.jaScript = 'kanji';
    await session.refresh();
    expect(i18n.script).toBe('kanji');
  });

  it('chosen offline: kept on the phone and sent when the server answers again', async () => {
    const ola: Member = { id: 'c1', role: 'child', name: 'Ola', locale: 'ja', jaScript: 'kanji' };
    holds('tc', ola);
    const { session, i18n } = await start(['ja-JP']);
    online = false;
    await session.setJaScript('kana');
    expect(i18n.script).toBe('kana');
    expect(ola.jaScript).toBe('kanji');
    online = true;
    await session.refresh(); // /me still says kanji: the newer choice on this phone is not undone
    await flush();
    expect(i18n.script).toBe('kana');
    expect(ola.jaScript).toBe('kana');

    // The same after the app was closed while offline.
    online = false;
    await session.setJaScript('furigana');
    const again = await start(['ja-JP']);
    expect(again.i18n.script).toBe('furigana');
    online = true;
    await again.session.refresh();
    await flush();
    expect(ola.jaScript).toBe('furigana');
  });

  it('two children on a parent phone each keep their own writing; a child without one reads kanji', async () => {
    holds('tp', { id: 'p1', role: 'parent', name: 'Mama', locale: 'ja' });
    servers.set('ta', { id: 'c1', role: 'child', name: 'Ola', locale: 'ja', jaScript: 'kana' });
    const jan: Member = { id: 'c2', role: 'child', name: 'Jan', locale: 'ja' };
    servers.set('tb', jan);
    const { session, i18n } = await start(['ja-JP']);
    await session.swapToChild('c1');
    expect(i18n.script).toBe('kana');
    await session.returnToParent();
    await session.swapToChild('c2');
    await flush();
    expect(i18n.script).toBe('kanji');
    expect(jan.jaScript).toBeUndefined();
    expect(patches).toEqual([]);
  });
});
