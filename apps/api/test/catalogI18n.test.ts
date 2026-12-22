import de from '@choreapp/i18n/generated/catalog/de.json';
import ja from '@choreapp/i18n/generated/catalog/ja.json';
import jaKana from '@choreapp/i18n/generated/catalog/ja-kana.json';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { localizeDrop } from '../src/services/catalogNames.js';
import { addChild, call, env, registerFamily, type Family } from './helpers.js';

const DUCKS = 'builtin-set-kacze-rasy';
const ALBUM = 'Kacze rasy';
const BERTA = 'set-kacze-rasy-gruba-berta'; // legendary, shop only
const YELLOW = 'set-kacze-rasy-zolte-kaczatko'; // common, shop only
const CZUBATKA = 'set-kacze-rasy-czubatka'; // its Japanese name needs no kana twin
const DE: Record<string, string> = de;
const JA: Record<string, string> = ja;
const KANA: Record<string, string> = jaKana;

/** What the API sent for an item before the app was multilingual. */
const ITEM_KEYS_1_0_27 = ['album', 'droppable', 'id', 'imageUrl', 'kind', 'name', 'packId', 'price', 'rarity'];

const seedLines = (test: (line: string) => boolean) => env.TEST_BUILTIN_SEED.split('\n').filter(test);
const namesSeed = () => seedLines((l) => /^(INSERT INTO|DELETE FROM) catalog_i18n /.test(l));
const run = (lines: string[]) => env.DB.batch(lines.map((l) => env.DB.prepare(l)));

async function family(locale: string): Promise<{ fam: Family; kid: { token: string; id: string } }> {
  const fam = await registerFamily();
  const kid = await addChild(fam, 'Ola');
  await env.DB.prepare('UPDATE member SET locale = ? WHERE family_id = ?').bind(locale, fam.familyId).run();
  return { fam, kid };
}

async function give(memberId: string, amount: number) {
  await env.DB.prepare("INSERT INTO points_ledger (id, member_id, amount, reason, created_at) VALUES (?, ?, ?, 'task', ?)")
    .bind(crypto.randomUUID(), memberId, amount, Date.now())
    .run();
}

const collection = async (token: string) => (await call('GET', '/v1/members/me/collection', { token })).body;
const duckAlbum = async (token: string) => (await collection(token)).albums.find((a: any) => a.name === ALBUM);

beforeAll(async () => {
  await run(seedLines((l) => l.startsWith('INSERT') && l.includes(`'${DUCKS}'`)));
  await run(namesSeed());
});

// Hide the pack again for the other test files (they share the DB).
afterAll(async () => {
  await env.DB.batch([
    env.DB.prepare('UPDATE item SET deleted_at = ? WHERE pack_id = ?').bind(Date.now(), DUCKS),
    env.DB.prepare('UPDATE pack SET active = 0 WHERE id = ?').bind(DUCKS),
  ]);
});

describe('catalogue names: seed', () => {
  it('stores one row per language (plus Japanese kana), none for Polish, idempotently', async () => {
    await run(namesSeed()); // the seed is re-run on every deploy
    const { results } = await env.DB.prepare('SELECT locale, part, length(names) AS size FROM catalog_i18n ORDER BY locale').all<any>();
    expect(results.map((r) => r.locale)).toEqual(['cs', 'da', 'de', 'en', 'es', 'fi', 'fr', 'it', 'ja', 'ja-kana', 'lt', 'nb', 'nl', 'pt', 'sk', 'sv', 'uk', 'vi']);
    for (const r of results) expect(r.part).toBe(0);
    const row = await env.DB.prepare("SELECT names FROM catalog_i18n WHERE locale = 'de'").first<{ names: string }>();
    expect(JSON.parse(row!.names)).toEqual(DE);
  });

  it('every statement fits D1 (100 KB) and names every seeded item, pack and album', () => {
    const inserts = namesSeed().filter((l) => l.startsWith('INSERT'));
    for (const l of inserts) expect(new TextEncoder().encode(l).length).toBeLessThan(100_000);
    const ids = (re: RegExp) => new Set(seedLines((l) => re.test(l)).map((l) => re.exec(l)!.slice(1)).flat());
    const items = ids(/^INSERT INTO item \([^)]*\) VALUES \('([^']+)'/);
    const packs = ids(/^INSERT INTO pack \([^)]*\) VALUES \('([^']+)'/);
    expect(items.size).toBeGreaterThan(800);
    for (const id of items) expect(DE[`item.${id}`], id).toBeTruthy();
    for (const id of packs) expect(DE[`pack.${id}`], id).toBeTruthy();
  });
});

describe('catalogue names: Polish members and old apps', () => {
  it('get exactly what the API sent before: Polish names and no new fields', async () => {
    const { fam, kid } = await family('pl');
    const col = await collection(kid.token);
    const album = col.albums.find((a: any) => a.name === ALBUM);
    expect(Object.keys(album).sort()).toEqual(['items', 'name', 'owned', 'total']);
    expect(album.items.map((i: any) => i.name)).toContain('Gruba Berta');
    for (const i of album.items) expect(Object.keys(i).sort()).toEqual([...ITEM_KEYS_1_0_27, 'isNew', 'owned'].sort());

    const shop = (await call('GET', '/v1/shop', { token: kid.token })).body.items.filter((i: any) => i.packId === DUCKS);
    expect(shop.find((i: any) => i.id === BERTA)).toMatchObject({ name: 'Gruba Berta', album: ALBUM });
    for (const i of shop) expect(Object.keys(i).sort()).toEqual([...ITEM_KEYS_1_0_27, 'owned'].sort());

    const pack = (await call('GET', '/v1/packs', { token: fam.parentToken })).body.find((p: any) => p.id === DUCKS);
    expect(pack).toEqual({
      id: DUCKS,
      name: 'Kacze rasy',
      source: expect.stringMatching(/gpt-image/),
      license: 'private',
      attribution: '© Stille Storm Studio',
      builtIn: true,
      active: true,
      itemCount: 12,
      albums: expect.arrayContaining([ALBUM, 'Zwierzaki']),
    });
    const licenses = (await call('GET', '/v1/licenses', { token: fam.parentToken })).body;
    expect(licenses.map((l: any) => l.pack)).toContain('Kacze rasy');
  });

  it('keeps the Polish order of albums and packs', async () => {
    const { fam, kid } = await family('pl');
    const sorted = (list: string[]) => [...list].sort(); // SQL ORDER BY is by code point
    const albums = (await collection(kid.token)).albums.map((a: any) => a.name);
    expect(albums).toEqual(sorted(albums));
    const packs = (await call('GET', '/v1/packs', { token: fam.parentToken })).body.map((p: any) => p.name);
    expect(packs).toEqual(sorted(packs));
  });
});

describe('catalogue names: a German member', () => {
  it('sees German sticker and album names, with the Polish album name still as the identity', async () => {
    const { kid } = await family('de');
    const album = await duckAlbum(kid.token);
    expect(album).toMatchObject({ name: ALBUM, title: 'Entenrassen', total: 11 });
    expect(album.title).toBe(DE[`album.${ALBUM}`]);
    expect(album.titleKana).toBeUndefined();
    for (const i of album.items) {
      expect(i).toMatchObject({ name: DE[`item.${i.id}`], album: ALBUM, albumName: 'Entenrassen' });
      expect(i.nameKana).toBeUndefined();
    }
    const shop = (await call('GET', '/v1/shop', { token: kid.token })).body.items;
    expect(shop.find((i: any) => i.id === BERTA)).toMatchObject({ name: 'Pummelige Berta', album: ALBUM, albumName: 'Entenrassen' });
    // The Zwierzaki sticker of the same pack: its album is translated too.
    const zw = (await collection(kid.token)).albums.find((a: any) => a.name === 'Zwierzaki');
    expect(zw.title).toBe(DE['album.Zwierzaki']);
  });

  it('sees German pack names, licences, bought stickers, piggy goal and ledger', async () => {
    const { fam, kid } = await family('de');
    const pack = (await call('GET', '/v1/packs', { token: fam.parentToken })).body.find((p: any) => p.id === DUCKS);
    expect(pack).toMatchObject({ name: 'Entenrassen', builtIn: true });
    expect(pack.albums).toEqual(expect.arrayContaining([ALBUM, 'Zwierzaki']));
    expect(pack.albumTitles).toEqual(pack.albums.map((a: string) => DE[`album.${a}`]));
    const items = (await call('GET', `/v1/packs/${DUCKS}/items`, { token: fam.parentToken })).body;
    expect(items.find((i: any) => i.id === BERTA).name).toBe('Pummelige Berta');
    const licenses = (await call('GET', '/v1/licenses', { token: fam.parentToken })).body.map((l: any) => l.pack);
    expect(licenses).toContain('Entenrassen');
    expect(licenses).not.toContain('Kacze rasy');

    await give(kid.id, 500);
    const goal = await call('PUT', '/v1/piggy/goal', { token: kid.token, json: { kind: 'item', id: YELLOW } });
    expect(goal.status).toBe(200);
    expect(goal.body.goal).toMatchObject({ id: YELLOW, name: 'Gelbes Entlein' });
    // The parent looks at the child's piggy in the parent's own language.
    await env.DB.prepare("UPDATE member SET locale = 'pl' WHERE id = ?").bind(fam.parentId).run();
    expect((await call('GET', `/v1/members/${kid.id}/piggy`, { token: fam.parentToken })).body.goal.name).toBe('Żółte Kaczątko');
    expect((await call('GET', `/v1/members/${kid.id}/collection`, { token: fam.parentToken })).body.albums.find((a: any) => a.name === ALBUM).title).toBeUndefined();

    expect((await call('POST', `/v1/shop/items/${BERTA}/buy`, { token: kid.token })).status).toBe(200);
    // A sticker from a drop waits to be opened.
    await env.DB.prepare("INSERT INTO member_item (id, member_id, item_id, acquired_at, how) VALUES (?, ?, ?, ?, 'drop')").bind(crypto.randomUUID(), kid.id, CZUBATKA, Date.now()).run();
    const fresh = (await call('GET', '/v1/collection/new', { token: kid.token })).body;
    expect(fresh).toHaveLength(1);
    expect(fresh[0]).toMatchObject({ id: CZUBATKA, name: 'Haubenente', album: ALBUM, albumName: 'Entenrassen', how: 'drop' });
    const ledger = (await call('GET', '/v1/members/me/points', { token: kid.token })).body.ledger;
    expect(ledger.find((l: any) => l.reason === 'shop').label).toContain('Pummelige Berta');
  });

  it('keeps the favourite album working by its Polish name', async () => {
    const { kid } = await family('pl');
    // Chosen while the member was Polish (or by app 1.0.27)...
    expect((await call('PUT', '/v1/me/favorite-album', { token: kid.token, json: { album: ALBUM } })).body).toEqual({ favoriteAlbum: ALBUM });
    // ...and still the favourite after switching to German.
    await env.DB.prepare("UPDATE member SET locale = 'de' WHERE id = ?").bind(kid.id).run();
    const col = await collection(kid.token);
    expect(col.favoriteAlbum).toBe(ALBUM);
    expect(col.albums.find((a: any) => a.name === col.favoriteAlbum).title).toBe('Entenrassen');
    // The translated name is only for display.
    expect((await call('PUT', '/v1/me/favorite-album', { token: kid.token, json: { album: 'Entenrassen' } })).status).toBe(404);
    expect((await call('PUT', '/v1/me/favorite-album', { token: kid.token, json: { album: ALBUM } })).status).toBe(200);
  });

  it("sees a family's own pack and stickers as the family named them", async () => {
    const { fam, kid } = await family('de');
    const packId = crypto.randomUUID();
    const own = crypto.randomUUID();
    const mixed = crypto.randomUUID();
    await env.DB.batch([
      env.DB.prepare("INSERT INTO pack (id, family_id, name, source, license, attribution, active, created_at) VALUES (?, ?, 'Nasze pieski', 'własne', 'private', NULL, 1, ?)").bind(
        packId,
        fam.familyId,
        Date.now(),
      ),
      env.DB.prepare("INSERT INTO item (id, pack_id, kind, name, album, rarity, image_key, price, droppable) VALUES (?, ?, 'sticker', 'Reksio', 'Domowe', 'common', 'x/a.webp', 0, 1)").bind(own, packId),
      // A family sticker put into a built-in album sits there under the album's translated name.
      env.DB.prepare("INSERT INTO item (id, pack_id, kind, name, album, rarity, image_key, price, droppable) VALUES (?, ?, 'sticker', 'Kaczka Zosi', ?, 'common', 'x/b.webp', 0, 1)").bind(mixed, packId, ALBUM),
    ]);
    const col = await collection(kid.token);
    const home = col.albums.find((a: any) => a.name === 'Domowe');
    expect(Object.keys(home).sort()).toEqual(['items', 'name', 'owned', 'total']);
    expect(home.items[0]).toMatchObject({ id: own, name: 'Reksio', album: 'Domowe' });
    expect(home.items[0].albumName).toBeUndefined();
    const ducks = col.albums.find((a: any) => a.name === ALBUM);
    expect(ducks.items.find((i: any) => i.id === mixed)).toMatchObject({ name: 'Kaczka Zosi', albumName: 'Entenrassen' });

    const pack = (await call('GET', '/v1/packs', { token: fam.parentToken })).body.find((p: any) => p.id === packId);
    expect(pack).toMatchObject({ name: 'Nasze pieski', builtIn: false });
    expect((await call('GET', `/v1/packs/${packId}/items`, { token: fam.parentToken })).body.map((i: any) => i.name).sort()).toEqual(['Kaczka Zosi', 'Reksio']);
    expect((await call('GET', '/v1/licenses', { token: fam.parentToken })).body.map((l: any) => l.pack)).toContain('Nasze pieski');
  });

  it('gets dropped stickers named for whoever approved', async () => {
    const drop = { points: 5, fallbackPoints: 0, streakPack: null, items: [{ id: BERTA, name: 'Gruba Berta', album: ALBUM } as any] };
    expect((await localizeDrop(env.DB, 'de', drop)).items[0]).toMatchObject({ name: 'Pummelige Berta', albumName: 'Entenrassen' });
    expect(await localizeDrop(env.DB, 'pl', drop)).toBe(drop);
  });
});

describe('catalogue names: a Japanese member', () => {
  it('gets the kana spelling next to the name where the catalogue has one', async () => {
    const { kid } = await family('ja');
    const album = await duckAlbum(kid.token);
    expect(album.title).toBe(JA[`album.${ALBUM}`]);
    expect(album.titleKana).toBe(KANA[`album.${ALBUM}`]);
    const berta = album.items.find((i: any) => i.id === BERTA);
    expect(berta).toMatchObject({ name: JA[`item.${BERTA}`], nameKana: KANA[`item.${BERTA}`], albumName: JA[`album.${ALBUM}`] });
    expect(berta.nameKana).toBeTruthy();
    expect(berta.albumNameKana).toBe(KANA[`album.${ALBUM}`]);
    // No kana twin in the catalogue: no field.
    expect(KANA[`item.${CZUBATKA}`]).toBeUndefined();
    const czubatka = album.items.find((i: any) => i.id === CZUBATKA);
    expect(czubatka.name).toBe(JA[`item.${CZUBATKA}`]);
    expect('nameKana' in czubatka).toBe(false);
  });
});

describe('attribution of the built-in emoji packs', () => {
  const FLUENT = 'builtin-fluent-minki';
  const LORELEI = 'builtin-avatars-lorelei';
  beforeAll(() => run(seedLines((l) => l.startsWith('INSERT INTO pack ') && (l.includes(`'${FLUENT}'`) || l.includes(`'${LORELEI}'`)))));
  afterAll(() => env.DB.prepare('DELETE FROM pack WHERE id IN (?, ?)').bind(FLUENT, LORELEI).run());
  const attributions = async (token: string) => {
    const packs = (await call('GET', '/v1/packs', { token })).body as any[];
    return Object.fromEntries(packs.map((p) => [p.id, p.attribution]));
  };

  it('is stored in Polish and shown in the reader’s language; names of authors stay as stored', async () => {
    const pl = await attributions((await family('pl')).fam.parentToken);
    expect(pl[FLUENT]).toBe('Fluent Emoji © Microsoft Corporation, licencja MIT');
    const german = await family('de');
    const de = await attributions(german.fam.parentToken);
    expect(de[FLUENT]).toBe('Fluent Emoji © Microsoft Corporation, MIT-Lizenz');
    expect(de[DUCKS]).toBe(pl[DUCKS]);
    // A DiceBear remix: the author's name stays, the words in parentheses follow the reader.
    expect(pl[LORELEI]).toBe('Lorelei – Lisa Wischofsky (remiks DiceBear), CC0 1.0');
    expect(de[LORELEI]).toBe('Lorelei – Lisa Wischofsky (Bearbeitung nach DiceBear), CC0 1.0');
    const licenses = (await call('GET', '/v1/licenses', { token: german.fam.parentToken })).body as any[];
    expect(licenses.filter((l) => /Polish|licencja/.test(l.attribution ?? ''))).toEqual([]);
    // The source line of the studio's own packs is a stored Polish sentence: German readers get theirs.
    expect(licenses.filter((l) => /grafiki|ilustracje|własne|zlecenie/.test(l.source))).toEqual([]);
    expect(licenses.some((l) => l.source === 'mit KI generierte Originalgrafiken (OpenAI gpt-image-1.5) im Auftrag von Stille Storm Studio')).toBe(true);
    const germanPacks = (await call('GET', '/v1/packs', { token: german.fam.parentToken })).body as any[];
    expect(germanPacks.filter((p) => p.builtIn && /grafiki|ilustracje|własne|zlecenie/.test(p.source))).toEqual([]);
    expect(licenses.filter((l) => l.attribution === 'Fluent Emoji © Microsoft Corporation, MIT-Lizenz').length).toBe(2); // the icons and this pack
  });
});

describe('catalogue names: a language without rows', () => {
  it('falls back to the Polish catalogue', async () => {
    const { kid } = await family('de');
    await env.DB.prepare("UPDATE catalog_i18n SET locale = 'de-off' WHERE locale = 'de'").run();
    try {
      const album = await duckAlbum(kid.token);
      expect(album.title).toBeUndefined();
      expect(album.items.map((i: any) => i.name)).toContain('Gruba Berta');
    } finally {
      await env.DB.prepare("UPDATE catalog_i18n SET locale = 'de' WHERE locale = 'de-off'").run();
    }
  });
});
