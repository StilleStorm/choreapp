import { afterAll, describe, expect, it } from 'vitest';
import { dropPool } from '../src/services/catalog.js';
import { addChild, call, env, registerFamily } from './helpers.js';

const DELUXE = 'builtin-frames-deluxe';
const DUCKS = 'builtin-set-kacze-rasy';
const CHICKENS = 'builtin-set-kurze-rasy';
const DUCK_AVATARS = 'builtin-avatars-kaczki';
const CHICKEN_AVATARS = 'builtin-avatars-kury';
const SEEDED = [DELUXE, DUCKS, CHICKENS, DUCK_AVATARS, CHICKEN_AVATARS];

/** Runs the seed's statements for one pack (the whole seed would flood the shared test DB). */
async function seedPack(packId: string) {
  const lines = env.TEST_BUILTIN_SEED.split('\n').filter((l) => l.startsWith('INSERT') && l.includes(`'${packId}'`));
  await env.DB.batch(lines.map((l) => env.DB.prepare(l)));
  return lines.length;
}

async function addPoints(memberId: string, amount: number) {
  await env.DB.prepare("INSERT INTO points_ledger (id, member_id, amount, reason, created_at) VALUES (?, ?, ?, 'task', ?)")
    .bind(crypto.randomUUID(), memberId, amount, Date.now())
    .run();
}

// Hide the packs again for the other test files (they share the DB; bought items keep their rows).
afterAll(async () => {
  await env.DB.batch(
    SEEDED.flatMap((id) => [
      env.DB.prepare('UPDATE item SET deleted_at = ? WHERE pack_id = ?').bind(Date.now(), id),
      env.DB.prepare('UPDATE pack SET active = 0 WHERE id = ?').bind(id),
    ]),
  );
});

describe('built-in seed: names', () => {
  it('never repeats a sticker name inside one album (Zwierzaki already had Kurka)', () => {
    const seen = new Map<string, string>();
    for (const l of env.TEST_BUILTIN_SEED.split('\n')) {
      const m = /^INSERT INTO item \(id, pack_id, kind, name, album,[^)]*\) VALUES \('([^']+)', '[^']+', 'sticker', '([^']+)', '([^']+)'/.exec(l);
      if (!m) continue;
      const [, id = '', name, album] = m;
      const key = `${album} / ${name}`;
      expect(seen.get(key), `${key}: ${seen.get(key)} and ${id}`).toBeUndefined();
      seen.set(key, id);
    }
    expect(seen.size).toBeGreaterThan(100);
  });
});

describe('built-in seed: Ramki Deluxe', () => {
  it('adds the pack and 18 frames (12 + 6 farm animals, 6 per rarity), idempotently', async () => {
    expect(await seedPack(DELUXE)).toBe(19);
    await seedPack(DELUXE); // the seed is re-run on every deploy
    const pack = await env.DB.prepare('SELECT * FROM pack WHERE id = ?').bind(DELUXE).first<any>();
    expect(pack).toMatchObject({ name: 'Ramki Deluxe', family_id: null, license: 'private', attribution: '© Stille Storm Studio', active: 1 });
    expect(pack.source).toMatch(/gpt-image/);
    const { results } = await env.DB.prepare('SELECT * FROM item WHERE pack_id = ? ORDER BY sort').bind(DELUXE).all<any>();
    expect(results).toHaveLength(18);
    for (const i of results) {
      expect(i.id).toMatch(/^frame-v2_[a-z_]+$/);
      expect(i.kind).toBe('frame');
      expect(i.image_key).toMatch(/^builtin\/frames-v2\/[a-z_]+\.webp$/);
      // Like the first frames: never dropped, sold at the family's price for the rarity.
      expect(i.price).toBe(0);
      expect(i.droppable).toBe(0);
    }
    const count = (r: string) => results.filter((i) => i.rarity === r).length;
    expect([count('common'), count('rare'), count('legendary')]).toEqual([6, 6, 6]);
    // 1.0.20 farm frames, appended after the first 12 (their sort keeps the old order).
    expect(results.slice(12).map((i) => [i.id, i.rarity])).toEqual([
      ['frame-v2_duck_pond', 'common'],
      ['frame-v2_duckling_parade', 'rare'],
      ['frame-v2_royal_pond', 'legendary'],
      ['frame-v2_straw_nest', 'common'],
      ['frame-v2_sunflower_fence', 'rare'],
      ['frame-v2_sunrise_rooster', 'legendary'],
    ]);
    for (const i of results.slice(12)) expect(i.name).toMatch(/^Ramka: \S/);
  });

  it('is in every family shop at the default rarity prices and can be worn after buying', async () => {
    await seedPack(DELUXE);
    const fam = await registerFamily();
    const ola = await addChild(fam, 'Ola');
    const shop = await call('GET', '/v1/shop', { token: ola.token });
    const deluxe = shop.body.items.filter((i: any) => i.packId === DELUXE);
    expect(deluxe).toHaveLength(18);
    const prices = Object.fromEntries(deluxe.map((i: any) => [i.rarity, i.price]));
    expect(prices).toEqual({ common: 30, rare: 80, legendary: 200 });
    for (const i of deluxe) expect(i.imageUrl).toMatch(/\/builtin\/frames-v2\/[a-z_]+\.webp$/);

    await env.DB.prepare("INSERT INTO points_ledger (id, member_id, amount, reason, created_at) VALUES (?, ?, 200, 'task', ?)")
      .bind(crypto.randomUUID(), ola.id, Date.now())
      .run();
    expect((await call('POST', '/v1/shop/items/frame-v2_dragon_coil/buy', { token: ola.token })).status).toBe(200);
    const ap = await call('PUT', '/v1/me/appearance', { token: ola.token, json: { avatarItemId: null, frameItemId: 'frame-v2_dragon_coil' } });
    expect(ap.status).toBe(200);
    expect(ap.body.frameUrl).toMatch(/\/builtin\/frames-v2\/dragon_coil\.webp$/);
  });
});

describe('built-in seed: farm animals (1.0.20)', () => {
  it('adds the Kacze rasy and Kurze rasy sets: 11 album stickers each plus one Zwierzaki sticker, idempotently', async () => {
    for (const [packId, album, legendary, extra] of [
      [DUCKS, 'Kacze rasy', 'Gruba Berta', 'Kaczuszka'],
      [CHICKENS, 'Kurze rasy', 'Kogut Franek', 'Kokoszka'],
    ] as const) {
      expect(await seedPack(packId)).toBe(13);
      await seedPack(packId);
      const pack = await env.DB.prepare('SELECT * FROM pack WHERE id = ?').bind(packId).first<any>();
      expect(pack).toMatchObject({ name: album, family_id: null, license: 'private', attribution: '© Stille Storm Studio', active: 1 });
      const { results } = await env.DB.prepare('SELECT * FROM item WHERE pack_id = ? ORDER BY sort').bind(packId).all<any>();
      const inAlbum = results.filter((i) => i.album === album);
      expect(inAlbum).toHaveLength(11);
      expect(inAlbum.filter((i) => i.rarity === 'legendary').map((i) => i.name)).toEqual([legendary]);
      for (const i of results) {
        expect(i.kind).toBe('sticker');
        expect(i.image_key).toMatch(/^builtin\/stickers\/(kacze|kurze)-rasy\/[a-z-]+\.webp$/);
      }
      // Same rule as the other sets: about two thirds drop, the rest are shop-only.
      expect(inAlbum.some((i) => i.droppable === 1 && i.price === null)).toBe(true);
      expect(inAlbum.some((i) => i.droppable === 0 && i.price === 0)).toBe(true);
      // The general-pool sticker lives in the Zwierzaki album and always drops.
      const pool = results.filter((i) => i.album !== album);
      expect(pool).toHaveLength(1);
      expect(pool[0]).toMatchObject({ name: extra, album: 'Zwierzaki', rarity: 'common', droppable: 1, price: null });
    }
  });

  it('drops them like other built-in stickers and shows the new albums in the collection', async () => {
    await seedPack(DUCKS);
    await seedPack(CHICKENS);
    const fam = await registerFamily();
    const ola = await addChild(fam, 'Ola');
    const ids = new Set((await dropPool(env.DB, fam.familyId, ola.id)).map((i) => i.id));
    for (const id of ['set-kacze-rasy-kaczuszka', 'set-kurze-rasy-kurka']) expect(ids.has(id)).toBe(true);
    const drops = (await env.DB.prepare('SELECT id FROM item WHERE pack_id IN (?, ?) AND droppable = 1').bind(DUCKS, CHICKENS).all<any>()).results;
    for (const { id } of drops) expect(ids.has(id)).toBe(true);

    const col = await call('GET', `/v1/members/${ola.id}/collection`, { token: ola.token });
    expect(col.status).toBe(200);
    const album = (n: string) => col.body.albums.find((a: any) => a.name === n);
    expect(album('Kacze rasy')).toMatchObject({ total: 11, owned: 0 });
    expect(album('Kurze rasy')).toMatchObject({ total: 11, owned: 0 });
    expect(album('Zwierzaki').items.map((i: any) => i.name)).toEqual(expect.arrayContaining(['Kaczuszka', 'Kokoszka']));
  });

  it('adds 6 duck and 6 chicken avatars, sold at the rarity prices, wearable after buying', async () => {
    for (const packId of [DUCK_AVATARS, CHICKEN_AVATARS]) {
      expect(await seedPack(packId)).toBe(7);
      const pack = await env.DB.prepare('SELECT * FROM pack WHERE id = ?').bind(packId).first<any>();
      expect(pack).toMatchObject({ license: 'private', attribution: '© Stille Storm Studio' });
      const { results } = await env.DB.prepare('SELECT * FROM item WHERE pack_id = ? ORDER BY sort').bind(packId).all<any>();
      expect(results).toHaveLength(6);
      for (const i of results) {
        expect(i).toMatchObject({ kind: 'avatar', price: 0, droppable: 0, theme: null });
        expect(i.image_key).toMatch(/^builtin\/avatars\/(kaczki|kury)\/[a-z-]+\.webp$/);
      }
      const count = (r: string) => results.filter((i) => i.rarity === r).length;
      expect([count('common'), count('rare'), count('legendary')]).toEqual([3, 2, 1]);
    }
    const fam = await registerFamily();
    const ola = await addChild(fam, 'Ola');
    const shop = await call('GET', '/v1/shop', { token: ola.token });
    const animals = shop.body.items.filter((i: any) => i.packId === DUCK_AVATARS || i.packId === CHICKEN_AVATARS);
    expect(animals).toHaveLength(12);
    await addPoints(ola.id, 200);
    expect((await call('POST', '/v1/shop/items/avatar-kaczki-berta/buy', { token: ola.token })).status).toBe(200);
    const ap = await call('PUT', '/v1/me/appearance', { token: ola.token, json: { avatarItemId: 'avatar-kaczki-berta', frameItemId: null } });
    expect(ap.status).toBe(200);
    expect(ap.body.avatarUrl).toMatch(/\/builtin\/avatars\/kaczki\/berta\.webp$/);
  });
});
