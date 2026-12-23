import { describe, expect, it } from 'vitest';
import { NOTEBOOK } from '@choreapp/core';
import { addChild, call, env, legacyChildPhoto, registerFamily } from './helpers.js';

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
const empty = { bg: { p: 'lines', c: 'theme' }, stickers: [], ink: [], stamps: [], texts: [] };
const page = (over: Record<string, unknown> = {}) => ({ ...empty, ...over });
const P1 = 'page-0001';
const P2 = 'page-0002';
const put = (token: string, id: string, json: unknown) => call('PUT', `/v1/me/notebook/pages/${id}`, { token, json });
const index = (token: string, tag?: string) => call('GET', '/v1/members/me/notebook', { token, headers: tag ? { 'If-None-Match': tag } : {} });
const getPage = (token: string, id: string, tag?: string) =>
  call('GET', `/v1/members/me/notebook/pages/${id}`, { token, headers: tag ? { 'If-None-Match': tag } : {} });

/** A page full of drawing: 200 lines, 3000 points, spread over the whole grid (the longest numbers). */
function fullDrawing() {
  const ink = Array.from({ length: 200 }, (_, li) => ({
    k: li % 2 ? 'brush' : 'crayon',
    c: li % 12,
    s: li % 3,
    p: Array.from({ length: 30 }, (_, i) => (i % 2 ? 1000 + ((li * 7 + i) % 414) : 100 + ((li * 13 + i * 31) % 900))),
    ...(li % 2 ? { w: Array.from({ length: 15 }, (_, i) => 10 + (i % 90)) } : {}),
  }));
  const stamps = Array.from({ length: 60 }, (_, i) => ({ k: `stamp-${i % 20}`, x: 0.123, y: 0.456, s: 0.123, r: -12, c: i % 12 }));
  const texts = Array.from({ length: 20 }, () => ({ t: 'Tạm biệt các bạn! Chúc mừng năm mới 2027', x: 0.5, y: 0.5, s: 0.07, r: 5, c: 3 }));
  return { ink, stamps, texts };
}

describe('notesik', () => {
  it('starts empty: no pages; 304 while nothing changed', async () => {
    const { kid } = await setup();
    const r = await index(kid.token);
    expect(r.status).toBe(200);
    expect(r.body.pages).toEqual([]);
    const tag = r.headers.get('ETag')!;
    expect(tag).toBe(`"${r.body.tag}"`);
    expect((await index(kid.token, tag)).status).toBe(304);
  });

  it('saves page by page, counts revisions, keeps the order and answers 304 while nothing changed', async () => {
    const { kid, ids } = await setup();
    const p1 = page({ bg: { p: 'grid', c: 'mint' }, stickers: [sticker(ids[0]!), sticker(ids[0]!, { x: 0.2, r: -12 })] });
    const p2 = page({
      bg: { p: 'dots', c: 'theme' },
      stickers: [sticker(ids[1]!, { w: 0.7 })],
      ink: [{ k: 'pen', c: 0, s: 1, p: [10, 20, 30, 40] }, { k: 'brush', c: 5, s: 2, p: [1, 1, 2, 2, 3, 3], w: [10, 12, 14] }],
      stamps: [{ k: 'star', x: 0.1, y: 0.2, s: 0.12, r: 0, c: 4 }, { k: 'face-happy', x: 0.3, y: 0.2, s: 0.12, r: 10 }],
      texts: [{ t: 'Hej!\nTo ja', x: 0.5, y: 0.8, s: 0.07, r: -5, c: 2 }],
    });
    expect((await put(kid.token, P1, { baseRev: 0, page: p1 })).body).toEqual({ rev: 1, replaced: false });
    expect((await put(kid.token, P2, { baseRev: 0, page: p2 })).body).toEqual({ rev: 1, replaced: false });

    const ix = await index(kid.token);
    expect(ix.body.pages).toEqual([
      { id: P1, rev: 1, stickers: 2, ink: 0, stamps: 0, texts: 0 },
      { id: P2, rev: 1, stickers: 1, ink: 5, stamps: 2, texts: 1 },
    ]);
    const tag = ix.headers.get('ETag')!;
    expect((await index(kid.token, tag)).status).toBe(304);

    const g = await getPage(kid.token, P2);
    expect(g.status).toBe(200);
    expect(g.body).toEqual({ id: P2, rev: 1, page: p2 });
    expect(g.headers.get('ETag')).toBe('"1"');
    for (const t of ['"1"', 'W/"1"']) {
      const same = await getPage(kid.token, P2, t);
      expect(same.status).toBe(304);
      expect(same.body).toBe('');
    }
    expect((await getPage(kid.token, P2, '"0"')).status).toBe(200);

    // Saving the first page again changes only its revision; the index tag changes.
    expect((await put(kid.token, P1, { baseRev: 1, page: page() })).body).toEqual({ rev: 2, replaced: false });
    const ix2 = await index(kid.token, tag);
    expect(ix2.status).toBe(200);
    expect(ix2.body.pages.map((p: any) => [p.id, p.rev])).toEqual([[P1, 2], [P2, 1]]);
  });

  it('a page without paper, lines, stamps or texts gets the defaults; extra fields (an image URL) are not stored', async () => {
    const { kid, ids } = await setup();
    await put(kid.token, P1, { baseRev: 0, page: { stickers: [{ ...sticker(ids[0]!), url: 'https://x/y.png' }] } });
    const g = await getPage(kid.token, P1);
    expect(g.body.page).toEqual(page({ stickers: [sticker(ids[0]!)] }));
    const row = await env.DB.prepare('SELECT data FROM notebook_page WHERE member_id = ?').bind(kid.id).first<{ data: string }>();
    expect(row!.data).not.toContain('http');
  });

  it('the last save of a page wins and says it replaced a save from elsewhere', async () => {
    const { kid, ids } = await setup();
    await put(kid.token, P1, { baseRev: 0, page: page({ stickers: [sticker(ids[0]!)] }) });
    // Another phone saves the same page from the same starting point.
    const late = await put(kid.token, P1, { baseRev: 0, page: page({ stickers: [sticker(ids[1]!)] }) });
    expect(late.body).toEqual({ rev: 2, replaced: true });
    expect((await getPage(kid.token, P1)).body.page.stickers[0].item).toBe(ids[1]);
  });

  it('a page taken out leaves the others in order; a new page goes last', async () => {
    const { kid } = await setup();
    for (const id of [P1, P2, 'page-0003']) await put(kid.token, id, { baseRev: 0, page: page() });
    const del = await call('DELETE', `/v1/me/notebook/pages/${P2}`, { token: kid.token });
    expect(del.status).toBe(204);
    expect((await call('DELETE', `/v1/me/notebook/pages/${P2}`, { token: kid.token })).status).toBe(204);
    await put(kid.token, 'page-0004', { baseRev: 0, page: page() });
    expect((await index(kid.token)).body.pages.map((p: any) => p.id)).toEqual([P1, 'page-0003', 'page-0004']);
    expect((await getPage(kid.token, P2)).status).toBe(404);
  });

  it('50 pages at most', async () => {
    const { kid } = await setup();
    // Straight into the table (50 requests would only slow the test).
    for (let i = 0; i < 50; i++) {
      await env.DB.prepare("INSERT INTO notebook_page (member_id, id, pos, data, rev, updated_at) VALUES (?, ?, ?, '{}', 1, 0)")
        .bind(kid.id, `bulk-page-${i}`, i + 1)
        .run();
    }
    const full = await put(kid.token, 'one-too-many', { baseRev: 0, page: page() });
    expect(full.status).toBe(409);
    expect(full.body.error).toBe('notebook_full');
    // A page already there can still be saved.
    expect((await put(kid.token, 'bulk-page-3', { baseRev: 1, page: page() })).body).toEqual({ rev: 2, replaced: false });
  });

  it('only owned stickers, but the same one any number of times (it is not used up)', async () => {
    const { kid, ids } = await setup();
    const [notMine] = await pack(1);
    const [avatar] = await pack(1, 'avatar');
    await own(kid.id, [avatar!]);
    const bad = await put(kid.token, P1, { baseRev: 0, page: page({ stickers: [sticker(ids[0]!), sticker(notMine!)] }) });
    expect(bad.status).toBe(409);
    expect(bad.body.error).toBe('item_not_owned');
    expect((await put(kid.token, P1, { baseRev: 0, page: page({ stickers: [sticker(avatar!)] }) })).status).toBe(409);
    const many = Array.from({ length: 30 }, (_, i) => sticker(ids[0]!, { x: i / 30 }));
    expect((await put(kid.token, P1, { baseRev: 0, page: page({ stickers: many }) })).status).toBe(200);
    // Still in the collection.
    const col = await call('GET', '/v1/members/me/collection', { token: kid.token });
    expect(col.body.albums.flatMap((a: any) => a.items).find((i: any) => i.id === ids[0]).owned).toBe(true);
  });

  it('checks limits and values of stickers, paper and page ids', async () => {
    const { kid, ids } = await setup();
    const status = async (pg: unknown, id = P1, baseRev = 0) => (await put(kid.token, id, { baseRev, page: pg })).status;
    expect(await status(page({ stickers: Array.from({ length: 31 }, () => sticker(ids[0]!)) }))).toBe(400);
    expect(await status(page({ bg: { p: 'stars', c: 'theme' } }))).toBe(400);
    expect(await status(page({ bg: { p: 'lines', c: 'gold' } }))).toBe(400);
    expect(await status(page({ stickers: [sticker(ids[0]!, { w: 0.05 })] }))).toBe(400);
    expect(await status(page({ stickers: [sticker(ids[0]!, { x: 1.5 })] }))).toBe(400);
    expect(await status(page(), P1, -1)).toBe(400);
    expect(await status(page(), 'short')).toBe(400);
    expect(await status(page(), 'bad.id.dots')).toBe(400);
    const broken = await call('PUT', `/v1/me/notebook/pages/${P1}`, { token: kid.token, raw: '{', contentType: 'application/json' });
    expect(broken.status).toBe(400);
  });

  it('checks lines, stamps and texts', async () => {
    const { kid } = await setup();
    const status = async (over: Record<string, unknown>) => (await put(kid.token, P1, { baseRev: 0, page: page(over) })).status;
    const line = (over: Record<string, unknown> = {}) => ({ k: 'pen', c: 0, s: 0, p: [1, 2, 3, 4], ...over });
    expect(await status({ ink: [line()] })).toBe(200);
    for (const bad of [
      line({ k: 'laser' }),
      line({ c: 12 }),
      line({ s: 3 }),
      line({ p: [1, 2, 3] }),
      line({ p: [] }),
      line({ p: [1001, 0] }),
      line({ p: [0, 1415] }),
      line({ p: [1.5, 2] }),
      line({ p: ['1', 2] }),
      line({ w: [5] }),
      line({ w: [5, 0] }),
    ]) {
      expect(await status({ ink: [bad] })).toBe(400);
    }
    expect(await status({ ink: Array.from({ length: 201 }, () => line()) })).toBe(400);
    // 3000 points on a page in all.
    expect(await status({ ink: Array.from({ length: 2 }, () => line({ p: Array.from({ length: 3000 }, () => 5) })) })).toBe(200);
    expect(await status({ ink: [...Array.from({ length: 2 }, () => line({ p: Array.from({ length: 3000 }, () => 5) })), line()] })).toBe(400);

    const stamp = (over: Record<string, unknown> = {}) => ({ k: 'star', x: 0.5, y: 0.5, s: 0.1, r: 0, ...over });
    expect(await status({ stamps: [stamp(), stamp({ k: 'no-such-stamp-yet', c: 11 })] })).toBe(200);
    for (const bad of [stamp({ k: 'Star' }), stamp({ k: 'a'.repeat(25) }), stamp({ s: 0.5 }), stamp({ c: 12 }), stamp({ x: -0.1 })]) {
      expect(await status({ stamps: [bad] })).toBe(400);
    }
    expect(await status({ stamps: Array.from({ length: 61 }, () => stamp()) })).toBe(400);

    const text = (over: Record<string, unknown> = {}) => ({ t: 'Hej', x: 0.5, y: 0.5, s: 0.07, r: 0, c: 0, ...over });
    expect(await status({ texts: [text({ t: 'x'.repeat(40) })] })).toBe(200);
    for (const bad of [text({ t: '' }), text({ t: 'x'.repeat(41) }), text({ t: 'a\u0007b' }), text({ s: 0.5 }), text({ c: undefined })]) {
      expect(await status({ texts: [bad] })).toBe(400);
    }
    expect(await status({ texts: Array.from({ length: 21 }, () => text()) })).toBe(400);
  });

  it('eraser lines (1.0.31) are stored like any line and count towards the limits', async () => {
    const { kid } = await setup();
    const pen = { k: 'pen', c: 3, s: 1, p: [100, 100, 900, 100] };
    const eraser = { k: 'eraser', c: 0, s: 2, p: [500, 50, 500, 150] };
    expect((await put(kid.token, P1, { baseRev: 0, page: page({ ink: [pen, eraser] }) })).status).toBe(200);
    const got = await getPage(kid.token, P1);
    expect(got.body.page.ink).toEqual([pen, eraser]);
    // Same checks as other lines.
    expect((await put(kid.token, P2, { baseRev: 0, page: page({ ink: [{ ...eraser, s: 3 }] }) })).status).toBe(400);
    expect((await put(kid.token, P2, { baseRev: 0, page: page({ ink: [...Array.from({ length: 200 }, () => pen), eraser] }) })).status).toBe(400);
  });

  it('a page full of everything fits the size limit; a bigger body is refused (413)', async () => {
    const { kid, ids } = await setup();
    const fullPage = page({ stickers: Array.from({ length: 30 }, (_, i) => sticker(ids[i % 3]!, { x: 0.123, y: 0.456, w: 0.321, r: -123 })), ...fullDrawing() });
    const body = JSON.stringify({ baseRev: 0, page: fullPage });
    const bytes = new TextEncoder().encode(body).length;
    expect(bytes).toBeLessThan(NOTEBOOK.pageBytes);
    expect(bytes).toBeGreaterThan(20 * 1024);
    const t0 = performance.now();
    const r = await call('PUT', `/v1/me/notebook/pages/${P1}`, { token: kid.token, raw: body, contentType: 'application/json' });
    const ms = performance.now() - t0;
    expect(r.status).toBe(200);
    console.info(`notebook: full page ${(bytes / 1024).toFixed(1)} KB saved in ${ms.toFixed(1)} ms (test, with D1)`);

    const big = await call('PUT', `/v1/me/notebook/pages/${P1}`, {
      token: kid.token,
      raw: JSON.stringify({ baseRev: 0, page: page(), pad: 'x'.repeat(NOTEBOOK.pageBytes) }),
      contentType: 'application/json',
    });
    expect(big.status).toBe(413);
    expect(big.body.error).toBe('notebook_too_big');
  });

  it('a parent may read a child of the family but never write; children only their own', async () => {
    const { fam, kid, ids } = await setup();
    await put(kid.token, P1, { baseRev: 0, page: page({ stickers: [sticker(ids[0]!)] }) });
    const read = await call('GET', `/v1/members/${kid.id}/notebook`, { token: fam.parentToken });
    expect(read.status).toBe(200);
    expect(read.body.pages[0].rev).toBe(1);
    expect((await call('GET', `/v1/members/${kid.id}/notebook/pages/${P1}`, { token: fam.parentToken })).body.rev).toBe(1);
    expect((await call('PUT', `/v1/me/notebook/pages/${P1}`, { token: fam.parentToken, json: { baseRev: 1, page: page() } })).status).toBe(403);
    expect((await call('DELETE', `/v1/me/notebook/pages/${P1}`, { token: fam.parentToken })).status).toBe(403);

    const sister = await addChild(fam, 'Ala');
    expect((await call('GET', `/v1/members/${kid.id}/notebook`, { token: sister.token })).status).toBe(403);
    expect((await call('GET', `/v1/members/${kid.id}/notebook/pages/${P1}`, { token: sister.token })).status).toBe(403);
    // Her own notebook has no such page.
    expect((await getPage(sister.token, P1)).status).toBe(404);
    const other = await registerFamily('Nowakowie');
    expect((await call('GET', `/v1/members/${kid.id}/notebook`, { token: other.parentToken })).status).toBe(404);
    expect((await call('GET', `/v1/members/${fam.parentId}/notebook`, { token: fam.parentToken })).status).toBe(404);
    expect((await call('GET', '/v1/members/me/notebook')).status).toBe(401);
  });

  it('the parent preview (1.0.31): every adult of the family reads; children of other families never do', async () => {
    const { fam, kid, ids } = await setup();
    await put(kid.token, P1, { baseRev: 0, page: page({ stickers: [sticker(ids[0]!)] }) });
    // A second adult (not the administrator) reads the list, the page and the stickers' pictures.
    const inv = await call('POST', '/v1/invites', { token: fam.parentToken, json: { role: 'parent' } });
    const dad = await call('POST', '/v1/invites/redeem', {
      json: { token: inv.body.token, name: 'Tata', email: `tata${Date.now()}@example.com`, password: 'haslo-taty-123' },
    });
    expect(dad.status).toBe(201);
    const list = await call('GET', `/v1/members/${kid.id}/notebook`, { token: dad.body.token });
    expect(list.status).toBe(200);
    expect(list.body.pages.map((p: { id: string }) => p.id)).toEqual([P1]);
    const one = await call('GET', `/v1/members/${kid.id}/notebook/pages/${P1}`, { token: dad.body.token });
    expect(one.body.page.stickers[0].item).toBe(ids[0]);
    const col = await call('GET', `/v1/members/${kid.id}/collection`, { token: dad.body.token });
    expect(col.status).toBe(200);
    // A 304 for the copy the preview already has.
    expect((await call('GET', `/v1/members/${kid.id}/notebook/pages/${P1}`, { token: dad.body.token, headers: { 'If-None-Match': '"1"' } })).status).toBe(304);

    // A child of another family: not by id, and "me" is their own (empty) notebook.
    const other = await registerFamily('Nowakowie');
    const stranger = await addChild(other, 'Zosia');
    expect((await call('GET', `/v1/members/${kid.id}/notebook`, { token: stranger.token })).status).toBe(403);
    expect((await call('GET', `/v1/members/${kid.id}/notebook/pages/${P1}`, { token: stranger.token })).status).toBe(403);
    expect((await getPage(stranger.token, P1)).status).toBe(404);
    expect((await call('GET', `/v1/members/${kid.id}/notebook/pages/${P1}`, { token: other.parentToken })).status).toBe(404);
    // An adult phone switched into the stranger's account is that child: the same.
    const swap = await call('POST', `/v1/members/${stranger.id}/session`, { token: other.parentToken });
    expect((await call('GET', `/v1/members/${kid.id}/notebook`, { token: swap.body.token })).status).toBe(403);
  });

  it('works on an adult phone switched into the child (swap)', async () => {
    const { fam, kid, ids } = await setup();
    const swap = await call('POST', `/v1/members/${kid.id}/session`, { token: fam.parentToken });
    const s = await put(swap.body.token, P1, { baseRev: 0, page: page({ stickers: [sticker(ids[2]!)] }) });
    expect(s.status).toBe(200);
    expect((await getPage(kid.token, P1)).body.page.stickers[0].item).toBe(ids[2]);
  });

  it('CORS lets the app send If-None-Match and read the ETag', async () => {
    const r = await call('OPTIONS', '/v1/members/me/notebook', {
      headers: { Origin: 'https://localhost', 'Access-Control-Request-Method': 'GET', 'Access-Control-Request-Headers': 'if-none-match' },
    });
    expect(r.headers.get('Access-Control-Allow-Headers')?.toLowerCase()).toContain('if-none-match');
  });
});

describe('sharing notebook pages (an adult decides)', () => {
  it('is off by default; an adult turns it on and off, the child only reads it', async () => {
    const fam = await registerFamily();
    const kid = await addChild(fam, 'Ola');
    const meOf = async (token: string) => (await call('GET', '/v1/me', { token })).body.me;
    const asParent = async () =>
      (await call('GET', '/v1/members', { token: fam.parentToken })).body.find((m: { id: string }) => m.id === kid.id);
    expect((await meOf(kid.token)).notebookShare).toBe(false);
    expect((await asParent()).notebookShare).toBe(false);

    const on = await call('PATCH', `/v1/members/${kid.id}`, { token: fam.parentToken, json: { notebookShare: true } });
    expect(on.status).toBe(200);
    expect(on.body.notebookShare).toBe(true);
    expect((await meOf(kid.token)).notebookShare).toBe(true);
    expect((await asParent()).notebookShare).toBe(true);

    // The child cannot change it: not through the adults' route, not through their own profile.
    expect((await call('PATCH', `/v1/members/${kid.id}`, { token: kid.token, json: { notebookShare: false } })).status).toBe(403);
    const self = await call('PATCH', '/v1/me', { token: kid.token, json: { notebookShare: false } });
    expect(self.status).toBe(200);
    expect((await meOf(kid.token)).notebookShare).toBe(true);
    // Nor on an adult's phone switched into the child's account.
    const swap = await call('POST', `/v1/members/${kid.id}/session`, { token: fam.parentToken });
    expect((await call('PATCH', `/v1/members/${kid.id}`, { token: swap.body.token, json: { notebookShare: false } })).status).toBe(403);
    // A brother or sister does not see it.
    const sister = await addChild(fam, 'Ala');
    const members = (await call('GET', '/v1/members', { token: sister.token })).body as { id: string; notebookShare?: boolean }[];
    expect(members.find((m) => m.id === kid.id)?.notebookShare).toBeUndefined();

    const off = await call('PATCH', `/v1/members/${kid.id}`, { token: fam.parentToken, json: { notebookShare: false } });
    expect(off.body.notebookShare).toBe(false);
    expect((await meOf(kid.token)).notebookShare).toBe(false);
  });

  it('is only for children, takes only true or false, and stays in the family', async () => {
    const fam = await registerFamily();
    const kid = await addChild(fam, 'Ola');
    const adult = await call('PATCH', `/v1/members/${fam.parentId}`, { token: fam.parentToken, json: { name: 'Tata', notebookShare: true } });
    expect(adult.status).toBe(400);
    // Nothing of a refused change is saved.
    expect((await call('GET', '/v1/me', { token: fam.parentToken })).body.me.name).toBe('Mama');
    expect((await call('PATCH', `/v1/members/${kid.id}`, { token: fam.parentToken, json: { notebookShare: 1 } })).status).toBe(400);
    expect((await call('PATCH', `/v1/members/${kid.id}`, { token: fam.parentToken, json: { notebookShare: 'yes' } })).status).toBe(400);
    const other = await registerFamily('Nowakowie');
    expect((await call('PATCH', `/v1/members/${kid.id}`, { token: other.parentToken, json: { notebookShare: true } })).status).toBe(404);
    expect((await call('GET', '/v1/me', { token: kid.token })).body.me.notebookShare).toBe(false);
  });

  it('serves pictures with CORS, so the phone can draw them into the shared image', async () => {
    const fam = await registerFamily();
    const kid = await addChild(fam, 'Ola');
    const path = await legacyChildPhoto(fam, kid);
    const r = await call('GET', path, { headers: { Origin: 'https://localhost' } });
    expect(r.status).toBe(200);
    expect(r.headers.get('Access-Control-Allow-Origin')).toBe('*');
  });
});
