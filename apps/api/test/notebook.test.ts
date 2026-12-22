import { describe, expect, it } from 'vitest';
import { addChild, call, env, registerFamily } from './helpers.js';

/** A built-in pack with `n` items of a kind. */
async function pack(n: number, kind = 'sticker'): Promise<string[]> {
  const packId = crypto.randomUUID();
  await env.DB.prepare(
    "INSERT INTO pack (id, family_id, name, source, license, attribution, active, created_at) VALUES (?, NULL, 'Wbudowana', 'https://example.org', 'CC0-1.0', NULL, 1, ?)",
  )
    .bind(packId, Date.now())
    .run();
  const ids: string[] = [];
  for (let n_ = 0; n_ < n; n_++) {
    const id = crypto.randomUUID();
    ids.push(id);
    await env.DB.prepare("INSERT INTO item (id, pack_id, kind, name, album, rarity, image_key, price, droppable) VALUES (?, ?, ?, ?, 'Zwierzaki', 'common', ?, NULL, 1)")
      .bind(id, packId, kind, `Item ${n_}`, `builtin/${id}.svg`)
      .run();
  }
  return ids;
}

async function own(memberId: string, itemIds: string[]) {
  for (const itemId of itemIds) {
    await env.DB.prepare("INSERT INTO member_item (id, member_id, item_id, acquired_at, how) VALUES (?, ?, ?, ?, 'drop')")
      .bind(crypto.randomUUID(), memberId, itemId, Date.now())
      .run();
  }
}

async function setup() {
  const fam = await registerFamily();
  const kid = await addChild(fam, 'Ola');
  const ids = await pack(3);
  await own(kid.id, ids);
  return { fam, kid, ids };
}

const sticker = (item: string, over: Record<string, number> = {}) => ({ item, x: 0.5, y: 0.5, w: 0.3, r: 0, ...over });
const put = (token: string, json: unknown) => call('PUT', '/v1/me/notebook', { token, json });

describe('notesik', () => {
  it('starts empty: rev 0, one page with the default paper', async () => {
    const { kid } = await setup();
    const r = await call('GET', '/v1/members/me/notebook', { token: kid.token });
    expect(r.status).toBe(200);
    expect(r.body).toEqual({ rev: 0, pages: [{ bg: { p: 'lines', c: 'theme' }, stickers: [] }] });
    expect(r.headers.get('ETag')).toBe('"0"');
    expect((await call('GET', '/v1/members/me/notebook', { token: kid.token, headers: { 'If-None-Match': '"0"' } })).status).toBe(304);
  });

  it('saves the layout, counts revisions and answers 304 while nothing changed', async () => {
    const { kid, ids } = await setup();
    const pages = [
      { bg: { p: 'grid', c: 'mint' }, stickers: [sticker(ids[0]!), sticker(ids[0]!, { x: 0.2, r: -12 })] },
      { bg: { p: 'dots', c: 'theme' }, stickers: [sticker(ids[1]!, { w: 0.7 })] },
    ];
    const s1 = await put(kid.token, { baseRev: 0, pages });
    expect(s1.status).toBe(200);
    expect(s1.body).toEqual({ rev: 1, replaced: false });

    const g = await call('GET', '/v1/members/me/notebook', { token: kid.token, headers: { 'If-None-Match': '"0"' } });
    expect(g.status).toBe(200);
    expect(g.body).toEqual({ rev: 1, pages });
    for (const tag of ['"1"', 'W/"1"']) {
      const same = await call('GET', '/v1/members/me/notebook', { token: kid.token, headers: { 'If-None-Match': tag } });
      expect(same.status).toBe(304);
      expect(same.body).toBe('');
    }
    expect((await put(kid.token, { baseRev: 1, pages: [pages[1]] })).body).toEqual({ rev: 2, replaced: false });
  });

  it('a page without paper gets the default; extra fields (an image URL) are not stored', async () => {
    const { kid, ids } = await setup();
    await put(kid.token, { baseRev: 0, pages: [{ stickers: [{ ...sticker(ids[0]!), url: 'https://x/y.png' }] }] });
    const g = await call('GET', '/v1/members/me/notebook', { token: kid.token });
    expect(g.body.pages).toEqual([{ bg: { p: 'lines', c: 'theme' }, stickers: [sticker(ids[0]!)] }]);
    const row = await env.DB.prepare('SELECT data FROM notebook WHERE member_id = ?').bind(kid.id).first<{ data: string }>();
    expect(row!.data).not.toContain('http');
    expect(JSON.parse(row!.data).v).toBe(1);
  });

  it('the last save wins and says it replaced a save from elsewhere', async () => {
    const { kid, ids } = await setup();
    await put(kid.token, { baseRev: 0, pages: [{ stickers: [sticker(ids[0]!)] }] });
    // Another phone saves from the same starting point.
    const late = await put(kid.token, { baseRev: 0, pages: [{ stickers: [sticker(ids[1]!)] }] });
    expect(late.body).toEqual({ rev: 2, replaced: true });
    const g = await call('GET', '/v1/members/me/notebook', { token: kid.token });
    expect(g.body.pages[0].stickers[0].item).toBe(ids[1]);
  });

  it('only owned stickers, but the same one any number of times (it is not used up)', async () => {
    const { kid, ids } = await setup();
    const [notMine] = await pack(1);
    const [avatar] = await pack(1, 'avatar');
    await own(kid.id, [avatar!]);
    const bad = await put(kid.token, { baseRev: 0, pages: [{ stickers: [sticker(ids[0]!), sticker(notMine!)] }] });
    expect(bad.status).toBe(409);
    expect(bad.body.error).toBe('item_not_owned');
    expect((await put(kid.token, { baseRev: 0, pages: [{ stickers: [sticker(avatar!)] }] })).status).toBe(409);
    const many = Array.from({ length: 30 }, (_, i) => sticker(ids[0]!, { x: i / 30 }));
    expect((await put(kid.token, { baseRev: 0, pages: [{ stickers: many }] })).status).toBe(200);
    // Still in the collection.
    const col = await call('GET', '/v1/members/me/collection', { token: kid.token });
    expect(col.body.albums.flatMap((a: any) => a.items).find((i: any) => i.id === ids[0]).owned).toBe(true);
  });

  it('checks limits and values: 10 pages, 30 a page, 200 in all, size, paper, size and position', async () => {
    const { kid, ids } = await setup();
    const page = (n: number) => ({ stickers: Array.from({ length: n }, () => sticker(ids[0]!)) });
    const status = async (json: unknown) => (await put(kid.token, json)).status;
    expect(await status({ baseRev: 0, pages: Array.from({ length: 11 }, () => page(1)) })).toBe(400);
    expect(await status({ baseRev: 0, pages: [page(31)] })).toBe(400);
    expect(await status({ baseRev: 0, pages: [...Array.from({ length: 6 }, () => page(30)), page(21)] })).toBe(400);
    expect(await status({ baseRev: 0, pages: [...Array.from({ length: 6 }, () => page(30)), page(20)] })).toBe(200);
    expect(await status({ baseRev: 0, pages: [] })).toBe(400);
    expect(await status({ baseRev: 0, pages: [{ bg: { p: 'stars', c: 'theme' }, stickers: [] }] })).toBe(400);
    expect(await status({ baseRev: 0, pages: [{ bg: { p: 'lines', c: 'gold' }, stickers: [] }] })).toBe(400);
    expect(await status({ baseRev: 0, pages: [{ stickers: [sticker(ids[0]!, { w: 0.05 })] }] })).toBe(400);
    expect(await status({ baseRev: 0, pages: [{ stickers: [sticker(ids[0]!, { x: 1.5 })] }] })).toBe(400);
    expect(await status({ baseRev: -1, pages: [page(0)] })).toBe(400);
    const big = await call('PUT', '/v1/me/notebook', {
      token: kid.token,
      raw: JSON.stringify({ baseRev: 0, pages: [page(0)], pad: 'x'.repeat(33 * 1024) }),
      contentType: 'application/json',
    });
    expect(big.status).toBe(413);
    expect(big.body.error).toBe('notebook_too_big');
    const broken = await call('PUT', '/v1/me/notebook', { token: kid.token, raw: '{', contentType: 'application/json' });
    expect(broken.status).toBe(400);
  });

  it('a parent may read a child of the family but never write; children only their own', async () => {
    const { fam, kid, ids } = await setup();
    await put(kid.token, { baseRev: 0, pages: [{ stickers: [sticker(ids[0]!)] }] });
    const read = await call('GET', `/v1/members/${kid.id}/notebook`, { token: fam.parentToken });
    expect(read.status).toBe(200);
    expect(read.body.rev).toBe(1);
    expect((await put(fam.parentToken, { baseRev: 1, pages: [{ stickers: [] }] })).status).toBe(403);

    const sister = await addChild(fam, 'Ala');
    expect((await call('GET', `/v1/members/${kid.id}/notebook`, { token: sister.token })).status).toBe(403);
    const other = await registerFamily('Nowakowie');
    expect((await call('GET', `/v1/members/${kid.id}/notebook`, { token: other.parentToken })).status).toBe(404);
    expect((await call('GET', `/v1/members/${fam.parentId}/notebook`, { token: fam.parentToken })).status).toBe(404);
    expect((await call('GET', '/v1/members/me/notebook')).status).toBe(401);
  });

  it('works on an adult phone switched into the child (swap)', async () => {
    const { fam, kid, ids } = await setup();
    const swap = await call('POST', `/v1/members/${kid.id}/session`, { token: fam.parentToken });
    const s = await put(swap.body.token, { baseRev: 0, pages: [{ stickers: [sticker(ids[2]!)] }] });
    expect(s.status).toBe(200);
    const g = await call('GET', '/v1/members/me/notebook', { token: kid.token });
    expect(g.body.pages[0].stickers[0].item).toBe(ids[2]);
  });

  it('CORS lets the app send If-None-Match', async () => {
    const r = await call('OPTIONS', '/v1/members/me/notebook', {
      headers: { Origin: 'https://localhost', 'Access-Control-Request-Method': 'GET', 'Access-Control-Request-Headers': 'if-none-match' },
    });
    expect(r.headers.get('Access-Control-Allow-Headers')?.toLowerCase()).toContain('if-none-match');
  });
});
